#!/usr/bin/env node
/* Корен — проверка на съдържанието. Пускане: node tools/validate-content.js
 * Зарежда registry.js, engine.js и app/data/*.js в изолиран vm контекст
 * (фалшив window/localStorage) и проверява всичко по спецификацията.
 * Изход с код 1 при грешки. Собственик: агент Ядро. */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = path.join(__dirname, "..", "..", "docs", "koren");
var DATA = path.join(ROOT, "data");
var errors = [], warnings = [];
function err(where, msg) { errors.push((where ? where + ": " : "") + msg); }
function wrn(where, msg) { warnings.push((where ? where + ": " : "") + msg); }

// ---- 1. Контекст ----
var store = {};
var fakeLS = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem: function (k, v) { store[k] = String(v); },
  removeItem: function (k) { delete store[k]; }
};
var consoleWarnings = [];
// Глобалният обект на контекста е самият window (както в браузъра), за да
// работят и `KOREN.…`, и `window.KOREN.…`.
var ctx = {
  localStorage: fakeLS, location: { hash: "" }, addEventListener: function () {},
  Math: Math, JSON: JSON, Date: Date,
  console: { log: function () {}, info: function () {}, error: function (m) { consoleWarnings.push(String(m)); }, warn: function (m) { consoleWarnings.push(String(m)); } }
};
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
var win = ctx;
vm.createContext(ctx);

function load(rel) {
  var file = path.join(ROOT, rel);
  try {
    vm.runInContext(fs.readFileSync(file, "utf8"), ctx, { filename: rel, timeout: 5000 });
    return true;
  } catch (e) {
    err(rel, "грешка при зареждане — " + e.message);
    return false;
  }
}

load("js/registry.js");
if (!load("js/engine.js")) { report(); }

// Ред на зареждане както в index.html; останалите файлове след тях по азбучен ред.
var known = ["math.js", "physics.js", "chemistry.js", "biology.js", "history.js", "bulgarian.js", "geography.js"];
var dataFiles = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter(function (f) { return /\.js$/.test(f); }) : [];
dataFiles.sort(function (a, b) {
  var ia = known.indexOf(a), ib = known.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1);
});
known.forEach(function (f) { if (dataFiles.indexOf(f) < 0) wrn("data/" + f, "файлът още липсва"); });
var origin = {}; // id → файл
dataFiles.forEach(function (f) {
  var c = win.KOREN.content;
  var before = { u: c.units.length, s: c.skills.length, g: Object.keys(c.generators).length };
  if (load("data/" + f)) {
    c.units.slice(before.u).forEach(function (u) { origin["u:" + (u && u.id)] = f; });
    c.skills.slice(before.s).forEach(function (s) { origin["k:" + (s && s.id)] = f; });
  }
});

var K = win.KOREN, E = K.engine, C = K.content;
function where(id) { return origin["k:" + id] ? origin["k:" + id] + " › " + id : id; }

// ---- 2. Предмети и раздели ----
var SUBJECTS = { math: 1, physics: 1, chemistry: 1, biology: 1, history: 1, bulgarian: 1, geography: 1 };
var subjIds = {};
C.subjects.forEach(function (s) {
  if (!s || !s.id) return err("предмети", "предмет без id");
  if (subjIds[s.id]) err("предмети", "повтарящ се предмет " + s.id);
  subjIds[s.id] = 1;
  if (!SUBJECTS[s.id]) wrn("предмети", "непознат предмет " + s.id + " (не е в спецификацията)");
  if (!s.name || !s.color || !s.icon) err("предмет " + s.id, "липсва name, color или icon");
});
var unitIds = {};
C.units.forEach(function (u) {
  var w = (origin["u:" + (u && u.id)] || "?") + " › " + (u && u.id);
  if (!u || !u.id) return err(w, "раздел без id");
  if (unitIds[u.id]) err(w, "повтарящ се раздел");
  unitIds[u.id] = u;
  if (!subjIds[u.subject]) err(w, "непознат предмет „" + u.subject + "“");
  if (u.id.split(".")[0] !== u.subject) err(w, "id трябва да започва с предмета „" + u.subject + ".“");
  if (!u.title) err(w, "липсва title");
  if (!(u.grade >= 1 && u.grade <= 12)) err(w, "grade трябва да е 1–12");
  if (typeof u.order !== "number") wrn(w, "липсва числово order");
});

// ---- 3. Умения ----
var ID_RE = /^[a-z]+\.[a-z0-9-]+\.[a-z0-9-]+$/;
var skillIds = {}, totalEx = 0, perSubject = {}, generatorUse = {};
C.skills.forEach(function (s) {
  if (!s || !s.id) return err("умения", "умение без id");
  var w = where(s.id);
  if (skillIds[s.id]) err(w, "повтарящо се id");
  skillIds[s.id] = s;
});
C.skills.forEach(function (s) {
  if (!s || !s.id) return;
  var w = where(s.id);
  if (!ID_RE.test(s.id)) err(w, "id не е във формат <предмет>.<раздел>.<име> (латиница, малки букви, тирета)");
  if (s.id.split(".")[0] !== s.subject) err(w, "id не започва с предмета „" + s.subject + "“");
  if (!subjIds[s.subject]) err(w, "непознат предмет „" + s.subject + "“");
  var u = unitIds[s.unitId];
  if (!u) err(w, "несъществуващ unitId „" + s.unitId + "“");
  else if (u.subject !== s.subject) err(w, "разделът „" + s.unitId + "“ е от друг предмет");
  if (!(s.grade >= 1 && s.grade <= 12)) err(w, "grade трябва да е 1–12");
  if (!s.title) err(w, "липсва title");
  if (!s.summary) wrn(w, "липсва summary");
  if (!Array.isArray(s.prereqs)) err(w, "prereqs трябва да е масив");
  (s.prereqs || []).forEach(function (p) {
    if (!skillIds[p]) err(w, "несъществуваща предпоставка „" + p + "“");
    else if (skillIds[p].grade > s.grade) wrn(w, "предпоставката „" + p + "“ е от по-горен клас (" + skillIds[p].grade + " > " + s.grade + ")");
  });
  // Урок
  if (!Array.isArray(s.lesson) || s.lesson.length < 2 || s.lesson.length > 5) err(w, "урокът трябва да има 2–5 блока (има " + (Array.isArray(s.lesson) ? s.lesson.length : 0) + ")");
  (s.lesson || []).forEach(function (b, i) {
    if (!b || ["text", "example", "tip"].indexOf(b.type) < 0) err(w, "урок, блок " + (i + 1) + ": тип трябва да е text/example/tip");
    if (!b || typeof b.html !== "string" || !b.html.trim()) err(w, "урок, блок " + (i + 1) + ": празен html");
    else E.checkHtml(b.html).forEach(function (m) { err(w, "урок, блок " + (i + 1) + ": " + m); });
  });
  // Задачи
  var ex = Array.isArray(s.exercises) ? s.exercises : [];
  if (!Array.isArray(s.exercises)) err(w, "exercises трябва да е масив");
  var min = s.generator ? 3 : 6;
  if (ex.length < min) err(w, "твърде малко задачи: " + ex.length + " (минимум " + min + (s.generator ? " при генератор" : "") + ")");
  var prompts = {};
  ex.forEach(function (e, i) {
    E.validateExercise(e).forEach(function (m) { err(w, "задача " + (i + 1) + ": " + m); });
    if (e && e.type === "number" && e.unit && typeof e.answer === "number" &&
        !E.checkAnswer(e, String(e.answer).replace(".", ",") + " " + e.unit).correct) {
      err(w, "задача " + (i + 1) + ": верен отговор с единицата „" + e.unit + "“ не се приема");
    }
    var k = e && e.type + "|" + E.normalizeText(e.prompt) + "|" + (e.choices || []).join("|");
    if (k && prompts[k]) wrn(w, "задача " + (i + 1) + " повтаря задача " + prompts[k]);
    else if (k) prompts[k] = i + 1;
  });
  if (s.generator) {
    if (typeof C.generators[s.generator] !== "function") err(w, "несъществуващ генератор „" + s.generator + "“");
    else generatorUse[s.generator] = (generatorUse[s.generator] || []).concat(s.id);
  }
  perSubject[s.subject] = perSubject[s.subject] || { skills: 0, exercises: 0, generators: 0 };
  perSubject[s.subject].skills++;
  perSubject[s.subject].exercises += ex.length;
  if (s.generator) perSubject[s.subject].generators++;
  totalEx += ex.length;
});

// ---- 4. Цикли ----
var color = {}, stack = [];
function dfs(id) {
  color[id] = 1; stack.push(id);
  (skillIds[id].prereqs || []).forEach(function (p) {
    if (!skillIds[p]) return;
    if (color[p] === 1) err("граф", "цикъл: " + stack.slice(stack.indexOf(p)).concat(p).join(" → "));
    else if (!color[p]) dfs(p);
  });
  stack.pop(); color[id] = 2;
}
Object.keys(skillIds).forEach(function (id) { if (!color[id]) dfs(id); });

// ---- 5. Генератори: всеки по 20 пъти ----
var genStats = {};
Object.keys(C.generators).forEach(function (name) {
  var fn = C.generators[name], w = "генератор " + name, bad = 0, seen = {};
  if (typeof fn !== "function") return err(w, "не е функция");
  for (var i = 0; i < 20; i++) {
    var rng = E.makeRng(1000 + i * 7919);
    try {
      var ex = fn(rng);
      var m = E.validateExercise(ex);
      if (m.length) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + ": " + m.join("; ")); }
      else {
        seen[ex.prompt] = 1;
        // Самопроверка: верният отговор трябва да минава през checkAnswer.
        var ua = ex.type === "text" ? (Array.isArray(ex.answer) ? ex.answer[0] : ex.answer) : ex.answer;
        if (ex.type === "number") ua = String(ex.answer).replace(".", ",");
        if (!E.checkAnswer(ex, ua).correct) { bad++; err(w, "пускане " + (i + 1) + ": верният отговор не минава проверката"); }
        else if (ex.type === "number" && ex.unit && !E.checkAnswer(ex, ua + " " + ex.unit).correct) { bad++; err(w, "пускане " + (i + 1) + ": верен отговор с единицата „" + ex.unit + "“ не се приема"); }
      }
    } catch (e) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + " хвърли грешка: " + e.message); }
  }
  var uniq = Object.keys(seen).length;
  genStats[name] = uniq;
  if (!bad && uniq < 5) wrn(w, "само " + uniq + " различни задачи от 20 пускания");
  if (!generatorUse[name]) wrn(w, "не се ползва от нито едно умение");
});

// ---- 6. Котви от раздел 5 ----
var ANCHORS = {
  "math.arith.multiplication-table": [], "math.arith.division": [], "math.fractions.intro": [],
  "math.decimals.intro": [], "math.percent.intro": [], "math.ratio.proportion": [],
  "math.equations.linear-one-step": [], "math.geometry.area-rectangle": [], "math.stats.mean": [],
  "math.graphs.coordinate-plane": [],
  "bulgarian.reading.main-idea": [], "geography.maps.scale": ["math.ratio.proportion"],
  "physics.motion.speed": ["math.arith.division"], "biology.cells.cell": []
};
// Котва от файл, който още липсва (напр. спрян агент), е предупреждение, не грешка.
var ANCHOR_FILE = { math: "math.js", physics: "physics.js", biology: "biology.js", bulgarian: "bulgarian.js", geography: "geography.js" };
Object.keys(ANCHORS).forEach(function (id) {
  var file = ANCHOR_FILE[id.split(".")[0]];
  if (!skillIds[id] && dataFiles.indexOf(file) < 0) return wrn("котви", "липсва " + id + " (файлът " + file + " още го няма)");
  if (!skillIds[id]) return err("котви", "липсва задължителното умение " + id + " (трябва да е в " + file + ")");
  ANCHORS[id].forEach(function (p) {
    if ((skillIds[id].prereqs || []).indexOf(p) < 0) err("котви", id + " трябва да зависи от " + p);
  });
});

if (!Object.keys(skillIds).length) err("съдържание", "няма нито едно умение");

// ---- 7. Двигателят върху реалното съдържание ----
try {
  var r = E.init();
  // r.errors повтарят проверките по-горе (граф) — не ги отпечатваме втори път.
  if (r.errors.length && !errors.length) r.errors.forEach(function (m) { err("ядро", m); });
  var L = E.layout(null);
  if (L.nodes.length !== Object.keys(skillIds).length) err("ядро", "layout върна " + L.nodes.length + " възела вместо " + Object.keys(skillIds).length);
  Object.keys(skillIds).forEach(function (id) {
    var ses = E.startPractice(id, 7, { seed: 1 });
    if (!ses.items.length) err(where(id), "не може да се направи упражнение (няма валидни задачи)");
  });
  E.getUnits().forEach(function (u) { if (!E.getSkills({ unitId: u.id }).length) wrn("раздел " + u.id, "няма умения"); });
} catch (e) { err("ядро", "грешка при пускане върху съдържанието: " + e.message); }

report();

function report() {
  errors = errors.filter(function (e, i) { return errors.indexOf(e) === i; });
  warnings = warnings.filter(function (e, i) { return warnings.indexOf(e) === i; });
  var names = { math: "Математика", physics: "Физика", chemistry: "Химия", biology: "Биология", history: "История", bulgarian: "БЕЛ", geography: "География" };
  console.log("Корен — проверка на съдържанието");
  console.log("Файлове с данни: " + (dataFiles.length ? dataFiles.join(", ") : "няма"));
  console.log("");
  console.log("Предмет        Умения  Задачи  С генератор");
  Object.keys(perSubject).sort().forEach(function (k) {
    var p = perSubject[k];
    console.log(pad(names[k] || k, 15) + pad(String(p.skills), 8) + pad(String(p.exercises), 8) + p.generators);
  });
  console.log(pad("ОБЩО", 15) + pad(String(Object.keys(skillIds).length), 8) + pad(String(totalEx), 8) + Object.keys(C.generators).length + " генератора");
  console.log("Раздели: " + Object.keys(unitIds).length);
  console.log("");
  if (warnings.length) {
    console.log("ПРЕДУПРЕЖДЕНИЯ (" + warnings.length + "):");
    warnings.forEach(function (w) { console.log("  ⚠ " + w); });
    console.log("");
  }
  if (errors.length) {
    console.log("ГРЕШКИ (" + errors.length + "):");
    errors.forEach(function (e) { console.log("  ✗ " + e); });
    console.log("");
    console.log("Резултат: НЕУСПЕХ — " + errors.length + " грешки.");
    process.exit(1);
  }
  console.log("Резултат: УСПЕХ — няма грешки.");
  process.exit(0);
}
function pad(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
