#!/usr/bin/env python3
"""„Клас онлайн“ за „Корен“: малък сървър без външни библиотеки (Python 3.10+, SQLite).

Учителят създава клас → код на класа + ключ на учителя.
Ученикът влиза с код + номер в класа (1–40) + ПИН → получава ключ на устройството.
Устройството праща напредъка (само разрешените полета). Учителят чете напредъка на класа.

Не пазим имена, имейли и IP адреси. IP се държи само в паметта до 1 час – за ограничение на заявките.
Всичко се трие на 31 август (край на учебната година) или по-рано, когато учителят или ученикът го изтрие.

Настройки (променливи на средата):
  KOREN_DB        път до базата (по подразбиране ./koren-class.db)
  KOREN_HOST      адрес (по подразбиране 127.0.0.1 – отпред стои Caddy с HTTPS)
  KOREN_PORT      порт (по подразбиране 8787)
  KOREN_ORIGINS   разрешени произходи за CORS, със запетая
                  (по подразбиране https://dansum.github.io)

Пускане:  python3 server.py
Проверки: python3 test_server.py
"""
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse

VERSION = "1.2"
MAX_ASSIGN = 20                # домашни в клас
MAX_ASSIGN_SKILLS = 30         # умения в домашна
MAX_BODY = 600 * 1024          # байта на заявка
MAX_SEATS = 40                 # ученици в клас
MAX_SKILLS = 2500
MAX_HISTORY = 50               # опита на умение
MAX_DAYS = 400                 # дни активност
PIN_TRIES = 5                  # грешни ПИН-а, после заключване
PIN_LOCK_SEC = 15 * 60
CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"   # без 0/O, 1/I/L
SKILL_RE = re.compile(r"^[a-z0-9._-]{1,120}$")
DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")
KINDS = {"practice", "quiz", "challenge", "review", "retest", "placement", "exam", "checkup"}
CONFS = {1, 2, 3}                # 1 „Предполагам“, 2 „Мисля, че знам“, 3 „Знам го“

# Ограничения на заявките: (брой, секунди) по вид и IP.
LIMITS = {"create": (5, 3600), "join": (30, 600), "other": (900, 600)}


def now():
    return int(time.time())


def sha(s):
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def pin_hash(pin, salt=None):
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pin.encode("utf-8"), bytes.fromhex(salt), 120_000).hex()
    return salt + "$" + h


def pin_ok(pin, stored):
    try:
        salt, _ = stored.split("$", 1)
    except ValueError:
        return False
    return hmac.compare_digest(pin_hash(pin, salt), stored)


def school_year_end(ts):
    """31 август 23:59:59 UTC на текущата учебна година. Създаден през юли–август → следващата година."""
    d = datetime.fromtimestamp(ts, timezone.utc)
    year = d.year if d.month <= 6 else d.year + 1
    return int(datetime(year, 8, 31, 23, 59, 59, tzinfo=timezone.utc).timestamp())


def num(v, lo=0, hi=10**13):
    if isinstance(v, bool) or not isinstance(v, (int, float)):
        return None
    if v != v or v < lo or v > hi:
        return None
    return int(v)


def clean_progress(p):
    """Само разрешените полета. Връща (чист обект, грешка)."""
    if not isinstance(p, dict) or p.get("version") != 1 or not isinstance(p.get("skills"), dict):
        return None, "Това не е напредък от „Корен“."
    skills = {}
    for sid, s in list(p["skills"].items())[:MAX_SKILLS]:
        if not isinstance(sid, str) or not SKILL_RE.match(sid) or not isinstance(s, dict):
            continue
        att = num(s.get("attempts"), 0, 10**6) or 0
        cor = min(att, num(s.get("correct"), 0, 10**6) or 0)
        o = {"level": max(0, min(4, num(s.get("level"), 0, 4) or 0)), "attempts": att, "correct": cor}
        for k in ("lastPracticed", "nextReview", "practicedAt"):
            v = num(s.get(k))
            if v is not None:
                o[k] = v
        if s.get("inferred") is True:
            o["inferred"] = True
        hist = []
        for h in (s.get("history") or [])[-MAX_HISTORY:] if isinstance(s.get("history"), list) else []:
            if not isinstance(h, dict):
                continue
            e = {"t": num(h.get("t")) or 0, "correct": h.get("correct") is True}
            if h.get("kind") in KINDS:
                e["kind"] = h["kind"]
            if h.get("hint") is True:
                e["hint"] = True
            ms = num(h.get("ms"), 0, 24 * 3600 * 1000)
            if ms:
                e["ms"] = ms
            cf = h.get("conf")
            if isinstance(cf, int) and not isinstance(cf, bool) and cf in CONFS:
                e["conf"] = cf
            g = h.get("g")
            if isinstance(g, (int, float)) and not isinstance(g, bool) and 0 <= g <= 1:
                e["g"] = round(float(g), 3)
            hist.append(e)
        if hist:
            o["history"] = hist
        skills[sid] = o
    act = {}
    raw = p.get("activity") if isinstance(p.get("activity"), dict) else {}
    for k in sorted(raw.keys())[-MAX_DAYS:]:
        a = raw[k]
        if not isinstance(k, str) or not DATE_RE.match(k) or not isinstance(a, dict):
            continue
        at = num(a.get("attempts"), 0, 10**6) or 0
        act[k] = {"attempts": at, "correct": min(at, num(a.get("correct"), 0, 10**6) or 0),
                  "ms": num(a.get("ms"), 0, 24 * 3600 * 1000) or 0}
    return {"version": 1, "skills": skills, "activity": act}, None


def clean_assignments(lst):
    """Домашни: [{id, title, due, created, skills}]. Връща (списък, грешка)."""
    if not isinstance(lst, list):
        return None, "Домашните трябва да са списък."
    if len(lst) > MAX_ASSIGN:
        return None, "Най-много %d домашни." % MAX_ASSIGN
    out, ids = [], set()
    for a in lst:
        if not isinstance(a, dict):
            return None, "Невалидна домашна."
        aid = str(a.get("id") or "")
        if not re.fullmatch(r"[a-z0-9]{6,16}", aid) or aid in ids:
            return None, "Невалидна домашна."
        ids.add(aid)
        sk = []
        for x in a.get("skills") if isinstance(a.get("skills"), list) else []:
            if isinstance(x, str) and SKILL_RE.match(x) and x not in sk:
                sk.append(x)
        sk = sk[:MAX_ASSIGN_SKILLS]
        if not sk:
            return None, "Домашната няма умения."
        title = re.sub(r"[\x00-\x1f<>\"'`\\]", " ", str(a.get("title") or "")).strip()[:60]
        due = a.get("due") if isinstance(a.get("due"), str) and DATE_RE.match(a.get("due")) else ""
        out.append({"id": aid, "title": title, "due": due, "created": num(a.get("created")) or now(), "skills": sk})
    return out, None


def merge_progress(old, cur):
    """Доклад 16, т. 2: един номер от две устройства. Сливаме, а не заменяме (както в Code.gs)."""
    if not isinstance(old, dict) or not isinstance(old.get("skills"), dict):
        return cur
    out = {"version": 1, "skills": {}, "activity": {}}
    os_, ns = old.get("skills") or {}, cur.get("skills") or {}
    for sid in list(os_.keys()) + [k for k in ns.keys() if k not in os_]:
        a, b = os_.get(sid), ns.get(sid)
        if not a or not b:
            out["skills"][sid] = b or a
            continue
        newer = b if (b.get("lastPracticed") or 0) >= (a.get("lastPracticed") or 0) else a
        o = {k: v for k, v in newer.items() if k != "history"}
        o["attempts"] = max(a.get("attempts") or 0, b.get("attempts") or 0)
        o["correct"] = min(o["attempts"], max(a.get("correct") or 0, b.get("correct") or 0))
        seen, hist = set(), []
        for h in (a.get("history") or []) + (b.get("history") or []):
            k = (h.get("t"), bool(h.get("correct")))
            if k not in seen:
                seen.add(k)
                hist.append(h)
        hist.sort(key=lambda h: h.get("t") or 0)
        if hist:
            o["history"] = hist[-MAX_HISTORY:]
        out["skills"][sid] = o
    oa, na = old.get("activity") or {}, cur.get("activity") or {}
    for d in sorted(set(oa) | set(na))[-MAX_DAYS:]:
        x, y = oa.get(d) or {}, na.get(d) or {}
        out["activity"][d] = {f: max(x.get(f) or 0, y.get(f) or 0) for f in ("attempts", "correct", "ms")}
    return out


class Store:
    def __init__(self, path):
        self.path = path
        self.lock = threading.Lock()
        with self.conn() as c:
            c.executescript("""
            PRAGMA journal_mode=WAL;
            CREATE TABLE IF NOT EXISTS classes (
              id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, teacher_hash TEXT UNIQUE NOT NULL,
              label TEXT NOT NULL, grade INTEGER, created INTEGER NOT NULL, expires INTEGER NOT NULL);
            CREATE TABLE IF NOT EXISTS seats (
              class_id TEXT NOT NULL, number INTEGER NOT NULL, pin TEXT NOT NULL,
              progress TEXT, updated INTEGER, fails INTEGER NOT NULL DEFAULT 0, locked_until INTEGER NOT NULL DEFAULT 0,
              PRIMARY KEY (class_id, number));
            CREATE TABLE IF NOT EXISTS tokens (
              token_hash TEXT PRIMARY KEY, class_id TEXT NOT NULL, number INTEGER NOT NULL, created INTEGER NOT NULL);
            """)
            cols = [r[1] for r in c.execute("PRAGMA table_info(classes)")]
            if "assignments" not in cols:   # v1.1: домашни
                c.execute("ALTER TABLE classes ADD COLUMN assignments TEXT")

    @contextmanager
    def conn(self):
        c = sqlite3.connect(self.path, timeout=10, isolation_level=None)
        try:
            c.execute("PRAGMA busy_timeout=10000")
            yield c
        finally:
            c.close()

    def purge(self, t=None):
        t = t or now()
        with self.lock, self.conn() as c:
            ids = [r[0] for r in c.execute("SELECT id FROM classes WHERE expires < ?", (t,))]
            for cid in ids:
                self._delete_class(c, cid)
            return len(ids)

    @staticmethod
    def _delete_class(c, cid):
        c.execute("DELETE FROM tokens WHERE class_id=?", (cid,))
        c.execute("DELETE FROM seats WHERE class_id=?", (cid,))
        c.execute("DELETE FROM classes WHERE id=?", (cid,))

    def create_class(self, label, grade):
        t = now()
        key = "T-" + secrets.token_urlsafe(32)
        with self.lock, self.conn() as c:
            for _ in range(20):
                code = "".join(secrets.choice(CODE_ABC) for _ in range(6))
                if not c.execute("SELECT 1 FROM classes WHERE code=?", (code,)).fetchone():
                    break
            cid = secrets.token_hex(12)
            exp = school_year_end(t)
            c.execute("INSERT INTO classes (id, code, teacher_hash, label, grade, created, expires) VALUES (?,?,?,?,?,?,?)", (cid, code, sha(key), label, grade, t, exp))
        return {"code": code, "teacherKey": key, "label": label, "grade": grade, "expires": exp}

    def class_by_code(self, c, code):
        return c.execute("SELECT id, label, grade, expires FROM classes WHERE code=? AND expires>=?", (code, now())).fetchone()

    def class_by_teacher(self, c, key):
        return c.execute("SELECT id, code, label, grade, expires FROM classes WHERE teacher_hash=? AND expires>=?",
                         (sha(key), now())).fetchone()

    def join(self, code, number, pin):
        t = now()
        with self.lock, self.conn() as c:
            row = self.class_by_code(c, code)
            if not row:
                return None, (404, "Няма клас с този код. Провери кода при учителя.")
            cid, label, grade, exp = row
            seat = c.execute("SELECT pin, fails, locked_until FROM seats WHERE class_id=? AND number=?", (cid, number)).fetchone()
            if seat is None:
                n = c.execute("SELECT COUNT(*) FROM seats WHERE class_id=?", (cid,)).fetchone()[0]
                if n >= MAX_SEATS:
                    return None, (409, "Класът е пълен.")
                c.execute("INSERT INTO seats (class_id, number, pin) VALUES (?,?,?)", (cid, number, pin_hash(pin)))
                is_new = True
            else:
                stored, fails, locked = seat
                if locked > t:
                    return None, (429, "Твърде много грешни ПИН-ове. Опитай пак след 15 минути или помоли учителя.")
                if not pin_ok(pin, stored):
                    fails += 1
                    lock = t + PIN_LOCK_SEC if fails >= PIN_TRIES else 0
                    c.execute("UPDATE seats SET fails=?, locked_until=? WHERE class_id=? AND number=?",
                              (0 if lock else fails, lock, cid, number))
                    return None, (403, "Този номер вече е зает и ПИН-ът не е верен.")
                c.execute("UPDATE seats SET fails=0, locked_until=0 WHERE class_id=? AND number=?", (cid, number))
                is_new = False
            tok = "S-" + secrets.token_urlsafe(32)
            c.execute("INSERT INTO tokens VALUES (?,?,?,?)", (sha(tok), cid, number, t))
            return {"token": tok, "label": label, "grade": grade, "number": number, "expires": exp, "new": is_new}, None

    def seat_by_token(self, c, tok):
        return c.execute("""SELECT t.class_id, t.number FROM tokens t JOIN classes k ON k.id=t.class_id
                            WHERE t.token_hash=? AND k.expires>=?""", (sha(tok), now())).fetchone()

    def put_progress(self, tok, prog):
        with self.lock, self.conn() as c:
            s = self.seat_by_token(c, tok)
            if not s:
                return None
            t = now()
            old = c.execute("SELECT progress FROM seats WHERE class_id=? AND number=?", (s[0], s[1])).fetchone()
            if old and old[0]:
                try:
                    prog = merge_progress(json.loads(old[0]), prog)
                except ValueError:
                    pass
            c.execute("UPDATE seats SET progress=?, updated=? WHERE class_id=? AND number=?",
                      (json.dumps(prog, ensure_ascii=False, separators=(",", ":")), t, s[0], s[1]))
            return t

    def get_progress(self, tok):
        with self.conn() as c:
            s = self.seat_by_token(c, tok)
            if not s:
                return None
            r = c.execute("""SELECT k.label, k.grade, k.expires, s.progress, s.updated FROM seats s JOIN classes k ON k.id=s.class_id
                             WHERE s.class_id=? AND s.number=?""", (s[0], s[1])).fetchone()
            if not r:
                return None
            return {"label": r[0], "grade": r[1], "expires": r[2], "number": s[1],
                    "progress": json.loads(r[3]) if r[3] else None, "updated": r[4]}

    def delete_seat_by_token(self, tok):
        with self.lock, self.conn() as c:
            s = self.seat_by_token(c, tok)
            if not s:
                return False
            c.execute("DELETE FROM tokens WHERE class_id=? AND number=?", s)
            c.execute("DELETE FROM seats WHERE class_id=? AND number=?", s)
            return True

    def teacher_view(self, key):
        with self.conn() as c:
            k = self.class_by_teacher(c, key)
            if not k:
                return None
            cid, code, label, grade, exp = k
            rows = c.execute("SELECT number, progress, updated FROM seats WHERE class_id=? ORDER BY number", (cid,)).fetchall()
            return {"code": code, "label": label, "grade": grade, "expires": exp, "assignments": self._assignments(c, cid),
                    "students": [{"number": n, "updated": u, "progress": json.loads(p) if p else None} for n, p, u in rows]}

    def _assignments(self, c, cid):
        r = c.execute("SELECT assignments FROM classes WHERE id=?", (cid,)).fetchone()
        try:
            a = json.loads(r[0]) if r and r[0] else []
        except ValueError:
            a = []
        return a if isinstance(a, list) else []

    def set_assignments(self, key, lst):
        with self.lock, self.conn() as c:
            k = self.class_by_teacher(c, key)
            if not k:
                return False
            c.execute("UPDATE classes SET assignments=? WHERE id=?", (json.dumps(lst, ensure_ascii=False), k[0]))
            return True

    def student_assignments(self, tok):
        with self.conn() as c:
            s = self.seat_by_token(c, tok)
            return None if not s else self._assignments(c, s[0])

    def teacher_delete_seat(self, key, number):
        with self.lock, self.conn() as c:
            k = self.class_by_teacher(c, key)
            if not k:
                return None
            c.execute("DELETE FROM tokens WHERE class_id=? AND number=?", (k[0], number))
            cur = c.execute("DELETE FROM seats WHERE class_id=? AND number=?", (k[0], number))
            return cur.rowcount > 0

    def teacher_delete_class(self, key):
        with self.lock, self.conn() as c:
            k = self.class_by_teacher(c, key)
            if not k:
                return False
            self._delete_class(c, k[0])
            return True


class RateLimiter:
    """В паметта: IP → времена на заявките. Нищо не се записва на диска."""

    def __init__(self):
        self.lock = threading.Lock()
        self.hits = {}

    def allow(self, ip, kind):
        n, win = LIMITS[kind]
        t = time.time()
        with self.lock:
            key = (ip, kind)
            q = [x for x in self.hits.get(key, []) if t - x < win]
            if len(q) >= n:
                self.hits[key] = q
                return False
            q.append(t)
            self.hits[key] = q
            if len(self.hits) > 50_000:   # чистим старите
                self.hits = {k: v for k, v in self.hits.items() if v and t - v[-1] < 3600}
            return True


def make_handler(store, origins):
    limiter = RateLimiter()
    state = {"purged": 0}

    class H(BaseHTTPRequestHandler):
        server_version = "KorenClass/" + VERSION
        sys_version = ""

        def log_message(self, fmt, *args):   # без IP адреси в дневника
            pass

        # --- помощни ---
        def cors(self):
            o = self.headers.get("Origin")
            if o and o in origins:
                self.send_header("Access-Control-Allow-Origin", o)
                self.send_header("Vary", "Origin")
                self.send_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS")
                self.send_header("Access-Control-Allow-Headers", "Content-Type, Authorization")
                self.send_header("Access-Control-Max-Age", "600")

        def send(self, code, obj=None):
            body = b"" if obj is None else json.dumps(obj, ensure_ascii=False).encode("utf-8")
            self.send_response(code)
            self.cors()
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-Content-Type-Options", "nosniff")
            self.send_header("Referrer-Policy", "no-referrer")
            if obj is not None:
                self.send_header("Content-Type", "application/json; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            if body:
                self.wfile.write(body)

        def err(self, code, msg):
            self.send(code, {"error": msg})

        def body(self):
            try:
                n = int(self.headers.get("Content-Length") or 0)
            except ValueError:
                n = -1
            if n < 0 or n > MAX_BODY:
                return None, "Твърде голяма заявка."
            raw = self.rfile.read(n) if n else b""
            try:
                return (json.loads(raw.decode("utf-8")) if raw else {}), None
            except (ValueError, UnicodeDecodeError):
                return None, "Заявката не е JSON."

        def bearer(self, prefix):
            a = self.headers.get("Authorization") or ""
            if not a.startswith("Bearer "):
                return None
            tok = a[7:].strip()
            return tok if tok.startswith(prefix) and 10 < len(tok) < 100 else None

        def ip(self):
            # Зад Caddy истинският адрес е в X-Forwarded-For (само ако сме на 127.0.0.1).
            fwd = self.headers.get("X-Forwarded-For")
            if fwd and self.client_address[0] in ("127.0.0.1", "::1"):
                return fwd.split(",")[-1].strip()   # последният е добавен от Caddy; първите може да са подправени
            return self.client_address[0]

        def guard(self, kind):
            if not limiter.allow(self.ip(), kind):
                self.err(429, "Твърде много заявки. Опитай след малко.")
                return False
            if now() - state["purged"] > 3600:
                state["purged"] = now()
                store.purge()
            return True

        def path_only(self):
            return urlparse(self.path).path.rstrip("/") or "/"

        # --- маршрути ---
        def do_OPTIONS(self):
            self.send(204)

        def do_GET(self):
            p = self.path_only()
            if p == "/api/health":
                return self.send(200, {"ok": True, "version": VERSION})
            if not self.guard("other"):
                return
            if p == "/api/progress":
                tok = self.bearer("S-")
                r = store.get_progress(tok) if tok else None
                return self.send(200, r) if r else self.err(401, "Не си в клас или класът е изтрит.")
            if p == "/api/assignments":
                tok = self.bearer("S-")
                r = store.student_assignments(tok) if tok else None
                return self.send(200, {"assignments": r}) if r is not None else self.err(401, "Не си в клас или класът е изтрит.")
            if p == "/api/teacher":
                key = self.bearer("T-")
                r = store.teacher_view(key) if key else None
                return self.send(200, r) if r else self.err(401, "Ключът на учителя не е верен или класът е изтрит.")
            self.err(404, "Няма такъв адрес.")

        def do_POST(self):
            p = self.path_only()
            if p == "/api/classes":
                if not self.guard("create"):
                    return
                b, e = self.body()
                if e:
                    return self.err(400, e)
                label = re.sub(r"[\x00-\x1f<>\"'`\\]", " ", str(b.get("label") or "")).strip()[:30]
                grade = b.get("grade")
                grade = grade if isinstance(grade, int) and not isinstance(grade, bool) and 1 <= grade <= 12 else None
                if not label:
                    return self.err(400, "Напиши име на класа, напр. „5 б“.")
                return self.send(201, store.create_class(label, grade))
            if p == "/api/join":
                if not self.guard("join"):
                    return
                b, e = self.body()
                if e:
                    return self.err(400, e)
                code = re.sub(r"[\s-]", "", str(b.get("code") or "")).upper()
                number, pin = b.get("number"), str(b.get("pin") or "")
                if not re.fullmatch(r"[A-Z0-9]{6}", code):
                    return self.err(400, "Кодът на класа е 6 знака.")
                if not (isinstance(number, int) and not isinstance(number, bool) and 1 <= number <= MAX_SEATS):
                    return self.err(400, "Номерът в класа е от 1 до 40.")
                if not re.fullmatch(r"\d{4,6}", pin):
                    return self.err(400, "ПИН-ът е от 4 до 6 цифри.")
                r, e2 = store.join(code, number, pin)
                return self.send(200, r) if r else self.err(*e2)
            self.err(404, "Няма такъв адрес.")

        def do_PUT(self):
            p = self.path_only()
            if not self.guard("other"):
                return
            if p == "/api/teacher/assignments":
                key = self.bearer("T-")
                if not key:
                    return self.err(401, "Ключът на учителя не е верен.")
                b, e = self.body()
                if e:
                    return self.err(400 if "JSON" in e else 413, e)
                lst, e2 = clean_assignments(b.get("assignments"))
                if e2:
                    return self.err(400, e2)
                return self.send(200, {"assignments": lst}) if store.set_assignments(key, lst) else self.err(401, "Ключът на учителя не е верен.")
            if p == "/api/progress":
                tok = self.bearer("S-")
                if not tok:
                    return self.err(401, "Не си в клас.")
                b, e = self.body()
                if e:
                    return self.err(400 if "JSON" in e else 413, e)
                prog, e2 = clean_progress(b.get("progress"))
                if e2:
                    return self.err(400, e2)
                t = store.put_progress(tok, prog)
                return self.send(200, {"updated": t}) if t else self.err(401, "Не си в клас или класът е изтрит.")
            self.err(404, "Няма такъв адрес.")

        def do_DELETE(self):
            p = self.path_only()
            if not self.guard("other"):
                return
            if p == "/api/progress":
                tok = self.bearer("S-")
                ok = store.delete_seat_by_token(tok) if tok else False
                return self.send(200, {"deleted": True}) if ok else self.err(401, "Не си в клас или данните вече са изтрити.")
            if p == "/api/teacher":
                key = self.bearer("T-")
                ok = store.teacher_delete_class(key) if key else False
                return self.send(200, {"deleted": True}) if ok else self.err(401, "Ключът на учителя не е верен.")
            m = re.fullmatch(r"/api/teacher/seat/(\d{1,2})", p)
            if m:
                key = self.bearer("T-")
                r = store.teacher_delete_seat(key, int(m.group(1))) if key else None
                if r is None:
                    return self.err(401, "Ключът на учителя не е верен.")
                return self.send(200, {"deleted": r})
            self.err(404, "Няма такъв адрес.")

    return H


def serve(db=None, host=None, port=None, origins=None):
    db = db or os.environ.get("KOREN_DB", "koren-class.db")
    host = host or os.environ.get("KOREN_HOST", "127.0.0.1")
    port = int(port if port is not None else os.environ.get("KOREN_PORT", "8787"))
    if origins is None:
        origins = [o.strip() for o in os.environ.get("KOREN_ORIGINS", "https://dansum.github.io").split(",") if o.strip()]
    store = Store(db)
    store.purge()
    httpd = ThreadingHTTPServer((host, port), make_handler(store, set(origins)))
    httpd.daemon_threads = True
    return httpd, store


if __name__ == "__main__":
    srv, _ = serve()
    print("„Клас онлайн“ слуша на http://%s:%d" % srv.server_address[:2])
    srv.serve_forever()
