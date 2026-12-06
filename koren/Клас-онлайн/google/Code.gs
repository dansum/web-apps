/* „Клас онлайн“ за „Корен“ – вариант с Google Drive (Google Apps Script).
   Прави същото като server/server.py, но данните са в Google:
   - таблицата, в която е този скрипт: класове, места, ключове (само хешове);
   - папка „Корен – Клас онлайн“ в Google Drive: по един JSON файл с напредъка на ученик.
   Как се пуска: Пускане-в-Google.md. Проверки: node test-gas.js (с имитация на Google). */

var VERSION = "g1.2";
var MAX_BODY = 600 * 1024;
var MAX_SEATS = 40;
var MAX_SKILLS = 2500;
var MAX_HISTORY = 50;
var MAX_DAYS = 400;
var PIN_TRIES = 5;
var PIN_LOCK_SEC = 15 * 60;
var CREATE_PER_HOUR = 30;          // нови класове на час (общо – скриптът не вижда адреса на устройството)
var JOIN_PER_10MIN = 200;          // опити за влизане в един клас за 10 минути
var CODE_ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";   // без 0/O, 1/I/L
var SKILL_RE = /^[a-z0-9._-]{1,120}$/;
var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
var KINDS = { practice: 1, quiz: 1, challenge: 1, review: 1, retest: 1, placement: 1, exam: 1, checkup: 1 };
var SHEETS = {
  classes: ["id", "code", "teacher_hash", "label", "grade", "created", "expires", "assignments"],
  seats: ["class_id", "number", "pin", "fails", "locked_until", "file_id", "updated"],
  tokens: ["token_hash", "class_id", "number", "created"]
};
var FOLDER_NAME = "Корен – Клас онлайн (напредък)";

/* ---------- Вход ---------- */
function doGet() { return out(200, { ok: true, version: VERSION }); }

function doPost(e) {
  var raw = e && e.postData && typeof e.postData.contents === "string" ? e.postData.contents : "";
  if (raw.length > MAX_BODY) return out(413, { error: "Заявката е твърде голяма." });
  var b;
  try { b = JSON.parse(raw || "{}"); } catch (x) { return out(400, { error: "Невалиден JSON." }); }
  if (!b || typeof b !== "object" || Array.isArray(b)) return out(400, { error: "Невалиден JSON." });
  try {
    maybePurge();
    var r = route(b);
    return out(r[0], r[1]);
  } catch (x) {
    console.error(x && x.stack || x);   // без данни от заявката
    return out(500, { error: "Грешка на сървъра. Опитай пак след малко." });
  }
}

function out(status, data) {
  return ContentService.createTextOutput(JSON.stringify({ status: status, data: data })).setMimeType(ContentService.MimeType.JSON);
}

function route(b) {
  switch (b.action) {
    case "health": return [200, { ok: true, version: VERSION }];
    case "createClass": return createClass(b);
    case "join": return join(b);
    case "getProgress": return getProgress(b);
    case "putProgress": return putProgress(b);
    case "deleteProgress": return deleteProgress(b);
    case "teacher": return teacherView(b);
    case "teacherDeleteSeat": return teacherDeleteSeat(b);
    case "teacherDeleteClass": return teacherDeleteClass(b);
    case "teacherSetAssignments": return teacherSetAssignments(b);
    case "assignments": return studentAssignments(b);
  }
  return [404, { error: "Няма такова действие." }];
}

/* ---------- Помощни ---------- */
function now() { return Math.floor(Date.now() / 1000); }
function hex(bytes) { return bytes.map(function (x) { return ((x + 256) % 256 + 0x100).toString(16).slice(1); }).join(""); }
function sha(s) { return "h" + hex(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8)); }
function randHex(n) { var s = ""; while (s.length < n) s += Utilities.getUuid().replace(/-/g, ""); return s.slice(0, n); }
function randToken(prefix) { return prefix + randHex(64); }
function newCode() {
  var c = "";
  while (c.length < 6) {
    var hx = randHex(32);
    for (var i = 0; i < hx.length && c.length < 6; i += 2) {
      var v = parseInt(hx.substr(i, 2), 16);
      if (v < 248) c += CODE_ABC.charAt(v % 31);   // 248 = 31 × 8: без изкривяване
    }
  }
  return c;
}
function pinHash(pin, salt) {
  salt = salt || randHex(32);
  var h = String(pin);
  for (var i = 0; i < 300; i++) h = hex(Utilities.computeHmacSha256Signature(h, salt + ":" + pin));
  return salt + "$" + h;
}
function pinOk(pin, stored) {
  var p = String(stored || "").split("$");
  if (p.length !== 2) return false;
  var a = pinHash(pin, p[0]), d = 0;
  for (var i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ String(stored).charCodeAt(i);
  return d === 0 && a.length === String(stored).length;
}
function schoolYearEnd(t) {
  var d = new Date(t * 1000), y = d.getUTCFullYear();
  if (d.getUTCMonth() >= 6) y++;          // от юли нататък – до 31 август следващата година
  return Math.floor(Date.UTC(y, 7, 31, 23, 59, 59) / 1000);
}
function num(v, lo, hi) {
  lo = lo == null ? 0 : lo; hi = hi == null ? 1e13 : hi;
  if (typeof v !== "number" || !isFinite(v) || v < lo || v > hi) return null;
  return Math.floor(v);
}
function intIn(v, lo, hi) { return typeof v === "number" && Math.floor(v) === v && v >= lo && v <= hi; }
function bump(key, sec, max) {
  var c = CacheService.getScriptCache(), n = +(c.get(key) || 0);
  if (n >= max) return false;
  c.put(key, String(n + 1), sec);
  return true;
}

/* ---------- Таблица ---------- */
function book() { return SpreadsheetApp.getActiveSpreadsheet(); }
function sheet(name) {
  var b = book(), s = b.getSheetByName(name);
  if (!s) { s = b.insertSheet(name); s.appendRow(SHEETS[name]); s.setFrozenRows(1); }
  return s;
}
function rows(name) {
  var s = sheet(name), n = s.getLastRow();
  if (n < 2) return [];
  var cols = SHEETS[name].length;
  return s.getRange(2, 1, n - 1, cols).getValues().map(function (r, i) {
    var o = { _row: i + 2 };
    SHEETS[name].forEach(function (k, j) { o[k] = r[j]; });
    return o;
  });
}
function add(name, o) { sheet(name).appendRow(SHEETS[name].map(function (k) { return o[k] == null ? "" : o[k]; })); }
function setCells(name, row, o) {
  var s = sheet(name);
  Object.keys(o).forEach(function (k) { s.getRange(row, SHEETS[name].indexOf(k) + 1).setValue(o[k]); });
}
function delRows(name, list) {
  var s = sheet(name);
  list.map(function (r) { return r._row; }).sort(function (a, b) { return b - a; }).forEach(function (r) { s.deleteRow(r); });
}
function withLock(fn) {
  var l = LockService.getScriptLock();
  l.waitLock(20000);
  try { return fn(); } finally { l.releaseLock(); }
}

/* ---------- Файлове с напредъка ---------- */
function folder() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("folderId");
  if (id) { try { return DriveApp.getFolderById(id); } catch (x) { /* изтрита – правим нова */ } }
  var f = DriveApp.createFolder(FOLDER_NAME);
  p.setProperty("folderId", f.getId());
  return f;
}
function readFile(id) {
  if (!id) return null;
  try { return JSON.parse(DriveApp.getFileById(id).getBlob().getDataAsString("UTF-8")); } catch (x) { return null; }
}
function removeFile(id) {
  if (!id) return;
  try { DriveApp.getFileById(id).setTrashed(true); } catch (x) { /* вече я няма */ }
}

/* ---------- Чистене на напредъка (само разрешените полета) ---------- */
function cleanProgress(p) {
  if (!p || typeof p !== "object" || p.version !== 1 || !p.skills || typeof p.skills !== "object" || Array.isArray(p.skills))
    return [null, "Това не е напредък от „Корен“."];
  var skills = {};
  Object.keys(p.skills).slice(0, MAX_SKILLS).forEach(function (sid) {
    var s = p.skills[sid];
    if (!SKILL_RE.test(sid) || !s || typeof s !== "object") return;
    var att = num(s.attempts, 0, 1e6) || 0;
    var o = { level: Math.max(0, Math.min(4, num(s.level, 0, 4) || 0)), attempts: att, correct: Math.min(att, num(s.correct, 0, 1e6) || 0) };
    ["lastPracticed", "nextReview", "practicedAt"].forEach(function (k) { var v = num(s[k]); if (v != null) o[k] = v; });
    if (s.inferred === true) o.inferred = true;
    var hist = [];
    (Array.isArray(s.history) ? s.history.slice(-MAX_HISTORY) : []).forEach(function (h) {
      if (!h || typeof h !== "object") return;
      var e = { t: num(h.t) || 0, correct: h.correct === true };
      if (KINDS[h.kind] === 1 && typeof h.kind === "string") e.kind = h.kind;
      if (h.hint === true) e.hint = true;
      var ms = num(h.ms, 0, 24 * 3600 * 1000); if (ms) e.ms = ms;
      if (h.conf === 1 || h.conf === 2 || h.conf === 3) e.conf = h.conf;
      if (typeof h.g === "number" && isFinite(h.g) && h.g >= 0 && h.g <= 1) e.g = Math.round(h.g * 1000) / 1000;
      hist.push(e);
    });
    if (hist.length) o.history = hist;
    skills[sid] = o;
  });
  var act = {}, raw = p.activity && typeof p.activity === "object" && !Array.isArray(p.activity) ? p.activity : {};
  Object.keys(raw).sort().slice(-MAX_DAYS).forEach(function (k) {
    var a = raw[k];
    if (!DATE_RE.test(k) || !a || typeof a !== "object") return;
    var at = num(a.attempts, 0, 1e6) || 0;
    act[k] = { attempts: at, correct: Math.min(at, num(a.correct, 0, 1e6) || 0), ms: num(a.ms, 0, 24 * 3600 * 1000) || 0 };
  });
  return [{ version: 1, skills: skills, activity: act }, null];
}

// Доклад 16, т. 2: един номер от две устройства. Всяко праща целия си напредък, затова сливаме, а не заменяме:
// за всяко умение – по-новият запис (по последно упражнение), най-големият брой опити и верни, общата история;
// за всеки ден – най-голямото от двете.
function mergeProgress(old, cur) {
  if (!old || typeof old !== "object" || !old.skills) return cur;
  var out = { version: 1, skills: {}, activity: {} }, os = old.skills || {}, ns = cur.skills || {};
  Object.keys(os).concat(Object.keys(ns)).forEach(function (id) {
    if (out.skills[id]) return;
    var a = os[id], b = ns[id];
    if (!a || !b) { out.skills[id] = b || a; return; }
    var newer = (+b.lastPracticed || 0) >= (+a.lastPracticed || 0) ? b : a, o = {};
    Object.keys(newer).forEach(function (k) { if (k !== "history") o[k] = newer[k]; });
    o.attempts = Math.max(+a.attempts || 0, +b.attempts || 0);
    o.correct = Math.min(o.attempts, Math.max(+a.correct || 0, +b.correct || 0));
    var seen = {}, hist = [];
    (a.history || []).concat(b.history || []).forEach(function (h) {
      var k = h.t + "|" + (h.correct ? 1 : 0);
      if (!seen[k]) { seen[k] = 1; hist.push(h); }
    });
    hist.sort(function (x, y) { return x.t - y.t; });
    if (hist.length) o.history = hist.slice(-MAX_HISTORY);
    out.skills[id] = o;
  });
  var oa = old.activity || {}, na = cur.activity || {};
  Object.keys(oa).concat(Object.keys(na)).sort().slice(-MAX_DAYS).forEach(function (d) {
    var x = oa[d] || {}, y = na[d] || {};
    out.activity[d] = { attempts: Math.max(+x.attempts || 0, +y.attempts || 0), correct: Math.max(+x.correct || 0, +y.correct || 0), ms: Math.max(+x.ms || 0, +y.ms || 0) };
  });
  return out;
}

/* ---------- Търсене ---------- */
function liveClass(pred) {
  var t = now();
  return rows("classes").filter(function (k) { return +k.expires >= t && pred(k); })[0] || null;
}
function byTeacher(key) {
  key = String(key || "");
  if (!/^T-[A-Za-z0-9_-]{20,90}$/.test(key)) return null;
  var h = sha(key);
  return liveClass(function (k) { return k.teacher_hash === h; });
}
function seatByToken(tok) {
  tok = String(tok || "");
  if (!/^S-[A-Za-z0-9_-]{20,90}$/.test(tok)) return null;
  var h = sha(tok), t = rows("tokens").filter(function (x) { return x.token_hash === h; })[0];
  if (!t) return null;
  var k = liveClass(function (c) { return c.id === t.class_id; });
  if (!k) return null;
  var s = rows("seats").filter(function (x) { return x.class_id === k.id && +x.number === +t.number; })[0];
  return s ? { cls: k, seat: s } : null;
}

/* ---------- Действия ---------- */
function createClass(b) {
  var label = String(b.label == null ? "" : b.label).replace(/[\u0000-\u001f<>"'`\\]/g, " ").trim().slice(0, 30);
  var grade = intIn(b.grade, 1, 12) ? b.grade : null;
  if (!label) return [400, { error: "Напиши име на класа, напр. „5 б“." }];
  if (!bump("create", 3600, CREATE_PER_HOUR)) return [429, { error: "Твърде много нови класове. Опитай след час." }];
  return withLock(function () {
    var t = now(), exp = schoolYearEnd(t), key = randToken("T-"), code;
    var codes = {}; rows("classes").forEach(function (k) { codes[String(k.code)] = 1; });
    do { code = newCode(); } while (codes[code]);
    // Апостроф отпред: таблицата пази текста като текст (иначе „5/1“ става дата, а „234567“ – число).
    add("classes", { id: "k" + randHex(24), code: "'" + code, teacher_hash: sha(key), label: "'" + label, grade: grade, created: t, expires: exp });
    return [201, { code: code, teacherKey: key, label: label, grade: grade, expires: exp }];
  });
}

function join(b) {
  var code = String(b.code || "").replace(/[\s-]/g, "").toUpperCase(), number = b.number, pin = String(b.pin == null ? "" : b.pin);
  if (!/^[A-Z0-9]{6}$/.test(code)) return [400, { error: "Кодът на класа е 6 знака." }];
  if (!intIn(number, 1, MAX_SEATS)) return [400, { error: "Номерът в класа е от 1 до 40." }];
  if (!/^\d{4,6}$/.test(pin)) return [400, { error: "ПИН-ът е от 4 до 6 цифри." }];
  if (!bump("join:" + code, 600, JOIN_PER_10MIN)) return [429, { error: "Твърде много опити. Опитай след малко." }];
  return withLock(function () {
    var t = now(), k = liveClass(function (c) { return String(c.code) === code; });
    if (!k) return [404, { error: "Няма клас с този код. Провери кода при учителя." }];
    var seats = rows("seats").filter(function (s) { return s.class_id === k.id; });
    var s = seats.filter(function (x) { return +x.number === number; })[0], isNew;
    if (!s) {
      if (seats.length >= MAX_SEATS) return [409, { error: "Класът е пълен." }];
      add("seats", { class_id: k.id, number: number, pin: pinHash(pin), fails: 0, locked_until: 0, file_id: "", updated: "" });
      isNew = true;
    } else {
      if (+s.locked_until > t) return [429, { error: "Твърде много грешни ПИН-ове. Опитай пак след 15 минути или помоли учителя." }];
      if (!pinOk(pin, s.pin)) {
        var fails = (+s.fails || 0) + 1, lock = fails >= PIN_TRIES ? t + PIN_LOCK_SEC : 0;
        setCells("seats", s._row, { fails: lock ? 0 : fails, locked_until: lock });
        return [403, { error: "Този номер вече е зает и ПИН-ът не е верен." }];
      }
      setCells("seats", s._row, { fails: 0, locked_until: 0 });
      isNew = false;
    }
    var tok = randToken("S-");
    add("tokens", { token_hash: sha(tok), class_id: k.id, number: number, created: t });
    return [200, { token: tok, label: String(k.label), grade: k.grade === "" ? null : k.grade, number: number, expires: +k.expires, "new": isNew }];
  });
}

function getProgress(b) {
  var x = seatByToken(b.token);
  if (!x) return [401, { error: "Не си в клас или класът е изтрит." }];
  return [200, { label: String(x.cls.label), grade: x.cls.grade === "" ? null : x.cls.grade, expires: +x.cls.expires, number: +x.seat.number,
    progress: readFile(x.seat.file_id), updated: x.seat.updated === "" ? null : +x.seat.updated }];
}

function putProgress(b) {
  var c = cleanProgress(b.progress);
  if (c[1]) return [400, { error: c[1] }];
  return withLock(function () {
    var x = seatByToken(b.token);
    if (!x) return [401, { error: "Не си в клас или класът е изтрит." }];
    var t = now(), id = x.seat.file_id;
    var text = JSON.stringify(mergeProgress(id ? readFile(id) : null, c[0]));
    var ok = false;
    if (id) { try { DriveApp.getFileById(id).setContent(text); ok = true; } catch (e) { ok = false; } }
    if (!ok) id = folder().createFile(String(x.cls.code) + "-" + x.seat.number + ".json", text, "application/json").getId();
    setCells("seats", x.seat._row, { file_id: id, updated: t });
    return [200, { updated: t }];
  });
}

function dropSeat(classId, number) {
  delRows("tokens", rows("tokens").filter(function (r) { return r.class_id === classId && +r.number === +number; }));
  var s = rows("seats").filter(function (r) { return r.class_id === classId && +r.number === +number; });
  s.forEach(function (r) { removeFile(r.file_id); });
  delRows("seats", s);
  return s.length > 0;
}

function deleteProgress(b) {
  return withLock(function () {
    var x = seatByToken(b.token);
    if (!x) return [401, { error: "Не си в клас или данните вече са изтрити." }];
    dropSeat(x.cls.id, x.seat.number);
    return [200, { deleted: true }];
  });
}

function teacherView(b) {
  var k = byTeacher(b.key);
  if (!k) return [401, { error: "Ключът на учителя не е верен или класът е изтрит." }];
  var st = rows("seats").filter(function (s) { return s.class_id === k.id; }).sort(function (a, c) { return a.number - c.number; });
  return [200, { code: String(k.code), label: String(k.label), assignments: readAssignments(k), grade: k.grade === "" ? null : k.grade, expires: +k.expires,
    students: st.map(function (s) { return { number: +s.number, updated: s.updated === "" ? null : +s.updated, progress: readFile(s.file_id) }; }) }];
}

function teacherDeleteSeat(b) {
  if (!intIn(b.number, 1, MAX_SEATS)) return [400, { error: "Номерът е от 1 до 40." }];
  return withLock(function () {
    var k = byTeacher(b.key);
    if (!k) return [401, { error: "Ключът на учителя не е верен." }];
    return [200, { deleted: dropSeat(k.id, b.number) }];
  });
}

function deleteClassRows(k) {
  rows("seats").filter(function (s) { return s.class_id === k.id; }).forEach(function (s) { removeFile(s.file_id); });
  delRows("seats", rows("seats").filter(function (s) { return s.class_id === k.id; }));
  delRows("tokens", rows("tokens").filter(function (r) { return r.class_id === k.id; }));
  delRows("classes", rows("classes").filter(function (r) { return r.id === k.id; }));
}

function teacherDeleteClass(b) {
  return withLock(function () {
    var k = byTeacher(b.key);
    if (!k) return [401, { error: "Ключът на учителя не е верен." }];
    deleteClassRows(k);
    return [200, { deleted: true }];
  });
}

/* ---------- Домашни от учителя ----------
   [{ id, title, due: "ГГГГ-ММ-ДД", created: секунди, skills: [id на умения] }] – най-много 20, по 30 умения. */
var MAX_ASSIGN = 20, MAX_ASSIGN_SKILLS = 30;
function cleanAssignments(list) {
  if (!Array.isArray(list)) return [null, "Домашните трябва да са списък."];
  if (list.length > MAX_ASSIGN) return [null, "Най-много " + MAX_ASSIGN + " домашни."];
  var outList = [], ids = {};
  for (var i = 0; i < list.length; i++) {
    var a = list[i];
    if (!a || typeof a !== "object") return [null, "Невалидна домашна."];
    var id = String(a.id || "");
    if (!/^[a-z0-9]{6,16}$/.test(id) || ids[id]) return [null, "Невалидна домашна."];
    ids[id] = 1;
    var skills = (Array.isArray(a.skills) ? a.skills : []).filter(function (x) { return typeof x === "string" && SKILL_RE.test(x); });
    skills = skills.filter(function (x, j) { return skills.indexOf(x) === j; }).slice(0, MAX_ASSIGN_SKILLS);
    if (!skills.length) return [null, "Домашната няма умения."];
    var title = String(a.title == null ? "" : a.title).replace(/[\u0000-\u001f<>"'`\\]/g, " ").trim().slice(0, 60);
    var due = typeof a.due === "string" && DATE_RE.test(a.due) ? a.due : "";
    outList.push({ id: id, title: title, due: due, created: num(a.created) || now(), skills: skills });
  }
  return [outList, null];
}
function readAssignments(k) {
  try { var a = JSON.parse(String(k.assignments || "[]")); return Array.isArray(a) ? a : []; } catch (x) { return []; }
}
function teacherSetAssignments(b) {
  var c = cleanAssignments(b.assignments);
  if (c[1]) return [400, { error: c[1] }];
  return withLock(function () {
    var k = byTeacher(b.key);
    if (!k) return [401, { error: "Ключът на учителя не е верен." }];
    setCells("classes", k._row, { assignments: "'" + JSON.stringify(c[0]) });
    return [200, { assignments: c[0] }];
  });
}
function studentAssignments(b) {
  var x = seatByToken(b.token);
  if (!x) return [401, { error: "Не си в клас или класът е изтрит." }];
  return [200, { assignments: readAssignments(x.cls) }];
}

/* ---------- Трием изтеклите класове (31 август) ---------- */
function purge(t) {
  t = typeof t === "number" ? t : now();   // от ежедневното чистене идва обект, не число
  return withLock(function () {
    var old = rows("classes").filter(function (k) { return +k.expires < t; });
    old.forEach(deleteClassRows);
    return old.length;
  });
}
function maybePurge() {
  var c = CacheService.getScriptCache();
  if (c.get("purged")) return;
  c.put("purged", "1", 3600);
  purge();
}

/* Пусни веднъж ръчно от редактора: създава листовете, папката и ежедневно чистене. */
function setup() {
  Object.keys(SHEETS).forEach(sheet);
  folder();
  ScriptApp.getProjectTriggers().forEach(function (tr) { if (tr.getHandlerFunction() === "purge") ScriptApp.deleteTrigger(tr); });
  ScriptApp.newTrigger("purge").timeBased().everyDays(1).atHour(3).create();
  return "Готово";
}
