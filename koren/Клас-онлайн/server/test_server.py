#!/usr/bin/env python3
"""Проверки за „Клас онлайн“. Пуска сървъра на свободен порт с временна база.

    python3 test_server.py
"""
import json
import os
import sys
import tempfile
import threading
import time
import unittest
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import server  # noqa: E402

ORIGIN = "https://dansum.github.io"


def progress(n_wrong=7):
    hist = [{"t": 1764900000000 + i, "kind": "practice", "correct": False, "ms": 9000, "hint": i == 0, "conf": 2,
             "secret": "не трябва да мине"} for i in range(n_wrong)]
    return {"version": 1, "created": 1, "points": 50, "ext": {"x": 1},
            "skills": {"math.g3.add": {"level": 1, "attempts": n_wrong, "correct": 0, "lastPracticed": 1764900000000,
                                       "history": hist, "userAnswer": "Иван"},
                       "<script>": {"level": 4}},
            "activity": {"2026-12-05": {"attempts": n_wrong, "correct": 0, "ms": 63000}, "лошо": {"attempts": 1}}}


class T(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.TemporaryDirectory()
        cls.httpd, cls.store = server.serve(db=os.path.join(cls.tmp.name, "t.db"), host="127.0.0.1", port=0,
                                            origins=[ORIGIN])
        cls.base = "http://127.0.0.1:%d" % cls.httpd.server_address[1]
        threading.Thread(target=cls.httpd.serve_forever, daemon=True).start()
        server.LIMITS["create"] = (1000, 3600)
        server.LIMITS["join"] = (1000, 600)

    @classmethod
    def tearDownClass(cls):
        cls.httpd.shutdown()
        cls.httpd.server_close()
        cls.tmp.cleanup()

    def req(self, method, path, body=None, auth=None, origin=ORIGIN, raw=None):
        data = raw if raw is not None else (json.dumps(body).encode() if body is not None else None)
        r = urllib.request.Request(self.base + path, data=data, method=method)
        if data is not None:
            r.add_header("Content-Type", "application/json")
        if auth:
            r.add_header("Authorization", "Bearer " + auth)
        if origin:
            r.add_header("Origin", origin)
        try:
            with urllib.request.urlopen(r, timeout=10) as res:
                txt = res.read().decode()
                return res.status, (json.loads(txt) if txt else None), dict(res.headers)
        except urllib.error.HTTPError as e:
            txt = e.read().decode()
            return e.code, (json.loads(txt) if txt else None), dict(e.headers)

    def new_class(self, label="5 б", grade=5):
        s, b, _ = self.req("POST", "/api/classes", {"label": label, "grade": grade})
        self.assertEqual(s, 201, b)
        return b

    def test_health_and_cors(self):
        s, b, h = self.req("GET", "/api/health")
        self.assertEqual((s, b["ok"]), (200, True))
        self.assertEqual(h.get("Access-Control-Allow-Origin"), ORIGIN)
        s, _, h = self.req("GET", "/api/health", origin="https://evil.example")
        self.assertNotIn("Access-Control-Allow-Origin", h)
        s, _, h = self.req("OPTIONS", "/api/progress")
        self.assertEqual(s, 204)
        self.assertIn("Authorization", h.get("Access-Control-Allow-Headers", ""))

    def test_create_validation(self):
        s, b, _ = self.req("POST", "/api/classes", {"label": "  "})
        self.assertEqual(s, 400)
        k = self.new_class("<b>7 а</b>", 99)
        self.assertNotIn("<", k["label"])
        self.assertIsNone(k["grade"])
        self.assertRegex(k["code"], r"^[A-Z0-9]{6}$")
        self.assertTrue(k["teacherKey"].startswith("T-"))

    def test_full_flow(self):
        k = self.new_class()
        code = k["code"][:3] + "-" + k["code"][3:].lower()   # тире и малки букви се приемат
        s, j, _ = self.req("POST", "/api/join", {"code": code, "number": 7, "pin": "1234"})
        self.assertEqual(s, 200, j)
        self.assertTrue(j["new"])
        tok = j["token"]
        s, b, _ = self.req("PUT", "/api/progress", {"progress": progress()}, auth=tok)
        self.assertEqual(s, 200, b)
        # учителят вижда само разрешените полета
        s, v, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(s, 200, v)
        self.assertEqual([x["number"] for x in v["students"]], [7])
        p = v["students"][0]["progress"]
        self.assertEqual(set(p.keys()), {"version", "skills", "activity"})
        self.assertEqual(list(p["skills"].keys()), ["math.g3.add"])
        sk = p["skills"]["math.g3.add"]
        self.assertNotIn("userAnswer", sk)
        self.assertNotIn("secret", sk["history"][0])
        self.assertTrue(sk["history"][0]["hint"])
        self.assertEqual(sk["history"][0]["conf"], 2)
        self.assertEqual(sk["history"][0]["ms"], 9000)
        self.assertEqual(list(p["activity"].keys()), ["2026-12-05"])
        # второ устройство: същият номер с верен ПИН
        s, j2, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 7, "pin": "1234"})
        self.assertEqual(s, 200)
        self.assertFalse(j2["new"])
        s, g, _ = self.req("GET", "/api/progress", auth=j2["token"])
        self.assertEqual((s, g["number"]), (200, 7))
        self.assertIsNotNone(g["progress"])
        # ученикът трие данните си → всички ключове на мястото спират
        s, _, _ = self.req("DELETE", "/api/progress", auth=tok)
        self.assertEqual(s, 200)
        s, _, _ = self.req("GET", "/api/progress", auth=j2["token"])
        self.assertEqual(s, 401)
        s, v, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(v["students"], [])

    def test_pin_lock(self):
        k = self.new_class()
        self.req("POST", "/api/join", {"code": k["code"], "number": 3, "pin": "1111"})
        for i in range(server.PIN_TRIES):
            s, b, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 3, "pin": "9999"})
            self.assertEqual(s, 403)
        s, b, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 3, "pin": "1111"})
        self.assertEqual(s, 429, b)   # заключено и за верния ПИН
        # учителят освобождава мястото → ученикът влиза с нов ПИН
        s, b, _ = self.req("DELETE", "/api/teacher/seat/3", auth=k["teacherKey"])
        self.assertEqual((s, b["deleted"]), (200, True))
        s, b, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 3, "pin": "2222"})
        self.assertEqual(s, 200)

    def test_join_validation(self):
        k = self.new_class()
        for body, code in [({"code": "ABC", "number": 1, "pin": "1234"}, 400),
                           ({"code": k["code"], "number": 41, "pin": "1234"}, 400),
                           ({"code": k["code"], "number": True, "pin": "1234"}, 400),
                           ({"code": k["code"], "number": 1, "pin": "12"}, 400),
                           ({"code": "ZZZZZZ", "number": 1, "pin": "1234"}, 404)]:
            s, b, _ = self.req("POST", "/api/join", body)
            self.assertEqual(s, code, (body, b))

    def test_full_class(self):
        k = self.new_class()
        for n in range(1, server.MAX_SEATS + 1):
            s, _, _ = self.req("POST", "/api/join", {"code": k["code"], "number": n, "pin": "1234"})
            self.assertEqual(s, 200)
        s, _, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 5, "pin": "1234"})
        self.assertEqual(s, 200)   # съществуващо място – наред

    def test_bad_auth_and_bodies(self):
        k = self.new_class()
        s, _, _ = self.req("GET", "/api/teacher", auth="T-" + "x" * 40)
        self.assertEqual(s, 401)
        s, _, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"].replace("T-", "S-"))
        self.assertEqual(s, 401)
        s, j, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 1, "pin": "1234"})
        s, _, _ = self.req("GET", "/api/teacher", auth=j["token"])   # ключ на ученик не е ключ на учител
        self.assertEqual(s, 401)
        s, _, _ = self.req("PUT", "/api/progress", {"progress": {"version": 2}}, auth=j["token"])
        self.assertEqual(s, 400)
        s, _, _ = self.req("PUT", "/api/progress", raw=b"{nope", auth=j["token"])
        self.assertEqual(s, 400)
        # твърде голямо тяло: сървърът отказва още по заглавката, без да чете тялото
        import http.client
        c = http.client.HTTPConnection("127.0.0.1", self.httpd.server_address[1], timeout=10)
        c.putrequest("PUT", "/api/progress")
        c.putheader("Authorization", "Bearer " + j["token"])
        c.putheader("Content-Type", "application/json")
        c.putheader("Content-Length", str(server.MAX_BODY + 1))
        c.endheaders()
        self.assertEqual(c.getresponse().status, 413)
        c.close()

    def test_teacher_delete_class(self):
        k = self.new_class()
        s, j, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 1, "pin": "1234"})
        s, _, _ = self.req("DELETE", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(s, 200)
        s, _, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(s, 401)
        s, _, _ = self.req("PUT", "/api/progress", {"progress": progress()}, auth=j["token"])
        self.assertEqual(s, 401)
        s, _, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 1, "pin": "1234"})
        self.assertEqual(s, 404)

    def test_expiry(self):
        k = self.new_class()
        n = self.store.purge(t=k["expires"] + 1)
        self.assertGreaterEqual(n, 1)
        s, _, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(s, 401)

    def test_school_year_end(self):
        import datetime as d
        f = lambda y, m: server.school_year_end(int(d.datetime(y, m, 15, tzinfo=d.timezone.utc).timestamp()))
        end = lambda y: int(d.datetime(y, 8, 31, 23, 59, 59, tzinfo=d.timezone.utc).timestamp())
        self.assertEqual(f(2026, 12), end(2027))
        self.assertEqual(f(2027, 3), end(2027))
        self.assertEqual(f(2027, 7), end(2028))

    def test_rate_limit(self):
        old = server.LIMITS["create"]
        server.LIMITS["create"] = (2, 3600)
        try:
            lim = server.RateLimiter()
            self.assertTrue(lim.allow("1.2.3.4", "create"))
            self.assertTrue(lim.allow("1.2.3.4", "create"))
            self.assertFalse(lim.allow("1.2.3.4", "create"))
            self.assertTrue(lim.allow("5.6.7.8", "create"))
        finally:
            server.LIMITS["create"] = old

    def test_assignments(self):
        k = self.new_class()
        s, j, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 4, "pin": "1234"})
        hw = [{"id": "hw1abc", "title": "Дроби <b>", "due": "2026-12-12", "created": 1796500000,
               "skills": ["math.g5.frac", "math.g5.frac", "BAD ID"]}]
        s, b, _ = self.req("PUT", "/api/teacher/assignments", {"assignments": hw}, auth=k["teacherKey"])
        self.assertEqual(s, 200, b)
        self.assertEqual(b["assignments"][0]["skills"], ["math.g5.frac"])
        self.assertNotIn("<", b["assignments"][0]["title"])
        s, a, _ = self.req("GET", "/api/assignments", auth=j["token"])
        self.assertEqual((s, a["assignments"][0]["due"]), (200, "2026-12-12"))
        s, v, _ = self.req("GET", "/api/teacher", auth=k["teacherKey"])
        self.assertEqual(len(v["assignments"]), 1)
        s, _, _ = self.req("PUT", "/api/teacher/assignments", {"assignments": [{"id": "x", "skills": ["a.b"]}]}, auth=k["teacherKey"])
        self.assertEqual(s, 400)
        s, _, _ = self.req("PUT", "/api/teacher/assignments", {"assignments": []}, auth=j["token"])
        self.assertEqual(s, 401)
        s, a, _ = self.req("PUT", "/api/teacher/assignments", {"assignments": []}, auth=k["teacherKey"])
        self.assertEqual(a["assignments"], [])

    def test_two_devices_merge(self):
        k = self.new_class()
        s, j1, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 5, "pin": "1234"})
        s, j2, _ = self.req("POST", "/api/join", {"code": k["code"], "number": 5, "pin": "1234"})
        a = {"version": 1, "skills": {"math.g1.a": {"level": 2, "attempts": 10, "correct": 8, "lastPracticed": 100,
                                                     "history": [{"t": 100, "correct": True}]}},
             "activity": {"2026-12-05": {"attempts": 10, "correct": 8, "ms": 1000}}}
        b = {"version": 1, "skills": {"math.g1.a": {"level": 1, "attempts": 4, "correct": 2, "lastPracticed": 50,
                                                     "history": [{"t": 50, "correct": False}]},
                                       "math.g1.b": {"level": 2, "attempts": 3, "correct": 3, "lastPracticed": 200}},
             "activity": {"2026-12-05": {"attempts": 4, "correct": 2, "ms": 3000}, "2026-12-06": {"attempts": 3, "correct": 3, "ms": 500}}}
        self.req("PUT", "/api/progress", {"progress": a}, auth=j1["token"])
        self.req("PUT", "/api/progress", {"progress": b}, auth=j2["token"])
        self.req("PUT", "/api/progress", {"progress": a}, auth=j1["token"])
        s, g, _ = self.req("GET", "/api/progress", auth=j1["token"])
        sk = g["progress"]["skills"]
        self.assertEqual(set(sk), {"math.g1.a", "math.g1.b"})
        self.assertEqual((sk["math.g1.a"]["level"], sk["math.g1.a"]["attempts"], len(sk["math.g1.a"]["history"])), (2, 10, 2))
        self.assertEqual(g["progress"]["activity"]["2026-12-05"], {"attempts": 10, "correct": 8, "ms": 3000})

    def test_old_db_upgrade(self):
        import sqlite3
        path = os.path.join(self.tmp.name, "old.db")
        c = sqlite3.connect(path)
        c.executescript("""CREATE TABLE classes (id TEXT PRIMARY KEY, code TEXT UNIQUE NOT NULL, teacher_hash TEXT UNIQUE NOT NULL,
              label TEXT NOT NULL, grade INTEGER, created INTEGER NOT NULL, expires INTEGER NOT NULL);""")
        c.close()
        st = server.Store(path)
        self.assertTrue(st.create_class("x", None)["code"])

    def test_no_ip_in_db(self):
        k = self.new_class()
        self.req("POST", "/api/join", {"code": k["code"], "number": 2, "pin": "1234"})
        with open(os.path.join(self.tmp.name, "t.db"), "rb") as f:
            self.assertNotIn(b"127.0.0.1", f.read())


if __name__ == "__main__":
    unittest.main(verbosity=1)
