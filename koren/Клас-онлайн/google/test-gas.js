/* Проверки за Code.gs (вариант с Google Drive) с имитация на Google.
     node test-gas.js */
"use strict";
const assert = require("assert");
const { load } = require("./gas-mock");

let pass = 0, fail = 0;
function t(name, fn) {
  try { fn(); pass++; } catch (e) { fail++; console.log("НЕ МИНА:", name, "\n  ", e.message); }
}
function progress(n) {
  n = n || 7;
  const hist = Array.from({ length: n }, (_, i) => ({ t: 1764900000000 + i, kind: "practice", correct: false, ms: 9000, hint: i === 0, conf: 2, secret: "не трябва да мине" }));
  return { version: 1, points: 50, ext: { x: 1 },
    skills: { "math.g3.add": { level: 1, attempts: n, correct: 0, lastPracticed: 1764900000000, history: hist, userAnswer: "Иван" }, "<script>": { level: 4 } },
    activity: { "2026-12-05": { attempts: n, correct: 0, ms: 63000 }, "лошо": { attempts: 1 } } };
}

const G = load();
const call = G.call;
const newClass = (label, grade) => { const r = call({ action: "createClass", label: label || "5 б", grade: grade == null ? 5 : grade }); assert.strictEqual(r.status, 201, JSON.stringify(r)); return r.data; };

t("здраве и непознато действие", () => {
  assert.strictEqual(call({ action: "health" }).data.ok, true);
  assert.strictEqual(call({ action: "nope" }).status, 404);
  assert.strictEqual(call("{nope").status, 400);
  assert.strictEqual(call("[]").status, 400);
  assert.strictEqual(JSON.parse(G.doGet().getContent()).data.ok, true);
});

t("създаване на клас", () => {
  assert.strictEqual(call({ action: "createClass", label: "  " }).status, 400);
  const k = newClass("<b>7 а</b>", 99);
  assert.ok(!k.label.includes("<"));
  assert.strictEqual(k.grade, null);
  assert.match(k.code, /^[A-Z0-9]{6}$/);
  assert.match(k.teacherKey, /^T-[0-9a-f]{64}$/);
});

t("цял път: влизане, запис, учител, второ устройство, триене", () => {
  const k = newClass();
  const code = k.code.slice(0, 3) + "-" + k.code.slice(3).toLowerCase();
  const j = call({ action: "join", code, number: 7, pin: "1234" });
  assert.strictEqual(j.status, 200, JSON.stringify(j));
  assert.strictEqual(j.data.new, true);
  assert.strictEqual(call({ action: "putProgress", token: j.data.token, progress: progress() }).status, 200);
  const v = call({ action: "teacher", key: k.teacherKey });
  assert.strictEqual(v.status, 200);
  assert.deepStrictEqual(v.data.students.map(s => s.number), [7]);
  const p = v.data.students[0].progress;
  assert.deepStrictEqual(Object.keys(p).sort(), ["activity", "skills", "version"]);
  assert.deepStrictEqual(Object.keys(p.skills), ["math.g3.add"]);
  const h = p.skills["math.g3.add"].history[0];
  assert.ok(!("secret" in h) && !("userAnswer" in p.skills["math.g3.add"]));
  assert.strictEqual(h.hint, true); assert.strictEqual(h.conf, 2); assert.strictEqual(h.ms, 9000);
  assert.deepStrictEqual(Object.keys(p.activity), ["2026-12-05"]);
  // второ запазване презаписва същия файл
  const nFiles = Object.keys(G._state.files).length;
  call({ action: "putProgress", token: j.data.token, progress: progress(3) });
  assert.strictEqual(Object.keys(G._state.files).length, nFiles);
  const j2 = call({ action: "join", code: k.code, number: 7, pin: "1234" });
  assert.strictEqual(j2.data.new, false);
  const g = call({ action: "getProgress", token: j2.data.token });
  assert.strictEqual(g.data.number, 7);
  assert.strictEqual(g.data.progress.skills["math.g3.add"].attempts, 7);   // сливане (g1.2): по-големият брой опити
  const fileId = Object.keys(G._state.files).pop();
  assert.strictEqual(call({ action: "deleteProgress", token: j.data.token }).status, 200);
  assert.ok(G._state.trashed[fileId], "файлът е в кошчето");
  assert.strictEqual(call({ action: "getProgress", token: j2.data.token }).status, 401);
  assert.deepStrictEqual(call({ action: "teacher", key: k.teacherKey }).data.students, []);
});

t("грешен ПИН и заключване", () => {
  const k = newClass();
  call({ action: "join", code: k.code, number: 3, pin: "1111" });
  for (let i = 0; i < 5; i++) assert.strictEqual(call({ action: "join", code: k.code, number: 3, pin: "9999" }).status, 403);
  assert.strictEqual(call({ action: "join", code: k.code, number: 3, pin: "1111" }).status, 429);
  const d = call({ action: "teacherDeleteSeat", key: k.teacherKey, number: 3 });
  assert.strictEqual(d.data.deleted, true);
  assert.strictEqual(call({ action: "join", code: k.code, number: 3, pin: "2222" }).status, 200);
  assert.strictEqual(call({ action: "teacherDeleteSeat", key: k.teacherKey, number: 9 }).data.deleted, false);
});

t("проверка на полетата при влизане", () => {
  const k = newClass();
  [[{ code: "ABC", number: 1, pin: "1234" }, 400], [{ code: k.code, number: 41, pin: "1234" }, 400],
   [{ code: k.code, number: true, pin: "1234" }, 400], [{ code: k.code, number: 1.5, pin: "1234" }, 400],
   [{ code: k.code, number: 1, pin: "12" }, 400], [{ code: "ZZZZZZ", number: 1, pin: "1234" }, 404]]
    .forEach(([b, s]) => assert.strictEqual(call(Object.assign({ action: "join" }, b)).status, s, JSON.stringify(b)));
});

t("пълен клас", () => {
  const k = newClass();
  for (let n = 1; n <= 40; n++) assert.strictEqual(call({ action: "join", code: k.code, number: n, pin: "1234" }).status, 200);
  assert.strictEqual(call({ action: "join", code: k.code, number: 5, pin: "1234" }).status, 200);
});

t("лоши ключове и данни", () => {
  const k = newClass();
  assert.strictEqual(call({ action: "teacher", key: "T-" + "x".repeat(40) }).status, 401);
  assert.strictEqual(call({ action: "teacher", key: k.teacherKey.replace("T-", "S-") }).status, 401);
  const j = call({ action: "join", code: k.code, number: 1, pin: "1234" });
  assert.strictEqual(call({ action: "teacher", key: j.data.token }).status, 401);
  assert.strictEqual(call({ action: "putProgress", token: j.data.token, progress: { version: 2 } }).status, 400);
  assert.strictEqual(call({ action: "putProgress", token: "S-bad", progress: progress() }).status, 401);
  assert.strictEqual(call(" ".repeat(600 * 1024 + 1)).status, 413);
});

t("учителят трие класа", () => {
  const k = newClass();
  const j = call({ action: "join", code: k.code, number: 1, pin: "1234" });
  call({ action: "putProgress", token: j.data.token, progress: progress() });
  assert.strictEqual(call({ action: "teacherDeleteClass", key: k.teacherKey }).status, 200);
  assert.strictEqual(call({ action: "teacher", key: k.teacherKey }).status, 401);
  assert.strictEqual(call({ action: "putProgress", token: j.data.token, progress: progress() }).status, 401);
  assert.strictEqual(call({ action: "join", code: k.code, number: 1, pin: "1234" }).status, 404);
});

t("таблицата не обърква текста: кодове от цифри и имена като дата", () => {
  const k = newClass("5/1", 5);
  const row = G._state.sheets.classes._data.find(r => r[2] === G.sha(k.teacherKey));
  assert.strictEqual(row[3], "5/1");
  // ръчно правим кода само от цифри
  row[1] = 234567;   // както би го пазила таблицата без апостроф
  assert.strictEqual(call({ action: "join", code: "234-567", number: 1, pin: "1234" }).status, 200);
  assert.strictEqual(call({ action: "teacher", key: k.teacherKey }).data.label, "5/1");
});

t("изтичане на 31 август и ежедневното чистене", () => {
  const k = newClass();
  const n = G.purge(k.expires + 1);
  assert.ok(n >= 1);
  assert.strictEqual(call({ action: "teacher", key: k.teacherKey }).status, 401);
  assert.strictEqual(typeof G.purge({ triggerUid: "x" }), "number");   // от тригера идва обект
  const e = (y, m) => G.schoolYearEnd(Date.UTC(y, m - 1, 15) / 1000), end = y => Date.UTC(y, 7, 31, 23, 59, 59) / 1000;
  assert.strictEqual(e(2026, 12), end(2027)); assert.strictEqual(e(2027, 3), end(2027)); assert.strictEqual(e(2027, 7), end(2028));
});

t("ограничение на новите класове", () => {
  const H = load();
  for (let i = 0; i < 30; i++) assert.strictEqual(H.call({ action: "createClass", label: "k" + i }).status, 201);
  assert.strictEqual(H.call({ action: "createClass", label: "още" }).status, 429);
});

t("setup", () => {
  const H = load();
  assert.strictEqual(H.setup(), "Готово");
  assert.deepStrictEqual(Object.keys(H._state.sheets).sort(), ["classes", "seats", "tokens"]);
  assert.strictEqual(H._state.triggers.length, 1);
});

t("в таблицата няма ключове и ПИН-ове в чист вид", () => {
  const H = load();
  const k = H.call({ action: "createClass", label: "x" }).data;
  const j = H.call({ action: "join", code: k.code, number: 2, pin: "4321" }).data;
  const all = JSON.stringify(Object.values(H._state.sheets).map(s => s._data));
  assert.ok(!all.includes(k.teacherKey) && !all.includes(j.token) && !all.includes("4321"));
});

t("домашни: учителят задава, ученикът ги вижда", () => {
  const k = newClass();
  const j = call({ action: "join", code: k.code, number: 4, pin: "1234" });
  const hw = [{ id: "hw1abc", title: "Дроби <b>", due: "2026-12-12", created: 1796500000, skills: ["math.g5.frac", "math.g5.frac", "BAD ID"] }];
  const r = call({ action: "teacherSetAssignments", key: k.teacherKey, assignments: hw });
  assert.strictEqual(r.status, 200, JSON.stringify(r));
  assert.deepStrictEqual(r.data.assignments[0].skills, ["math.g5.frac"]);
  assert.ok(!r.data.assignments[0].title.includes("<"));
  const a = call({ action: "assignments", token: j.data.token });
  assert.strictEqual(a.status, 200);
  assert.strictEqual(a.data.assignments[0].due, "2026-12-12");
  assert.strictEqual(call({ action: "teacher", key: k.teacherKey }).data.assignments.length, 1);
  assert.strictEqual(call({ action: "teacherSetAssignments", key: k.teacherKey, assignments: [{ id: "x", skills: ["a.b"] }] }).status, 400);
  assert.strictEqual(call({ action: "teacherSetAssignments", key: k.teacherKey, assignments: Array.from({ length: 21 }, (_, i) => ({ id: "hwid" + (10 + i), skills: ["a.b"] })) }).status, 400);
  assert.strictEqual(call({ action: "teacherSetAssignments", key: j.data.token, assignments: [] }).status, 401);
  assert.strictEqual(call({ action: "assignments", token: "S-nope" }).status, 401);
  assert.strictEqual(call({ action: "teacherSetAssignments", key: k.teacherKey, assignments: [] }).data.assignments.length, 0);
  assert.deepStrictEqual(call({ action: "assignments", token: j.data.token }).data.assignments, []);
});

t("две устройства на един номер: сливане (доклад 16)", () => {
  const k = newClass();
  const j1 = call({ action: "join", code: k.code, number: 5, pin: "1234" }), j2 = call({ action: "join", code: k.code, number: 5, pin: "1234" });
  const a = { version: 1, skills: { "math.g1.a": { level: 2, attempts: 10, correct: 8, lastPracticed: 100, history: [{ t: 100, correct: true }] } },
    activity: { "2026-12-05": { attempts: 10, correct: 8, ms: 1000 } } };
  const b = { version: 1, skills: { "math.g1.a": { level: 1, attempts: 4, correct: 2, lastPracticed: 50, history: [{ t: 50, correct: false }] },
    "math.g1.b": { level: 2, attempts: 3, correct: 3, lastPracticed: 200 } }, activity: { "2026-12-05": { attempts: 4, correct: 2, ms: 3000 } } };
  call({ action: "putProgress", token: j1.data.token, progress: a });
  call({ action: "putProgress", token: j2.data.token, progress: b });
  call({ action: "putProgress", token: j1.data.token, progress: a });
  const sk = call({ action: "getProgress", token: j1.data.token }).data.progress.skills;
  assert.deepStrictEqual(Object.keys(sk).sort(), ["math.g1.a", "math.g1.b"]);
  assert.deepStrictEqual([sk["math.g1.a"].level, sk["math.g1.a"].attempts, sk["math.g1.a"].history.length], [2, 10, 2]);
});

console.log((fail ? "НЕУСПЕХ" : "УСПЕХ") + ": " + pass + " минаха, " + fail + " не минаха.");
process.exit(fail ? 1 : 0);
