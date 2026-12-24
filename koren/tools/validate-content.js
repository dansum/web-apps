#!/usr/bin/env node
/* Корен — проверка на съдържанието.
 * Пускане:  node koren/tools/validate-content.js            (всичко)
 *           node koren/tools/validate-content.js physics    (само съобщенията за един предмет)
 * Зарежда registry.js, engine.js и docs/koren/data/*.js в изолиран vm контекст
 * (фалшив window/localStorage) и проверява всичко по спецификацията.
 * Изход с код 1 при грешки (във всички предмети, и с филтър). Собственик: агент Ядро. */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = process.env.KOREN_DOCS ? path.resolve(process.env.KOREN_DOCS) : path.join(__dirname, "..", "..", "docs", "koren");   // KOREN_DOCS — само за тестове на валидатора
var DATA = path.join(ROOT, "data");
var errors = [], warnings = [];
var FILTER = (process.argv[2] || "").replace(/\.js$/, "").toLowerCase();
// Файл → предмети в него. Някои файлове (v0.4) носят по два предмета.
var FILE_SUBJECTS = {
  "math.js": ["math"], "math-hs.js": ["math"], "nature.js": ["nature"], "physics.js": ["physics"], "chemistry.js": ["chemistry"],
  "biology.js": ["biology"], "history.js": ["history"], "bulgarian.js": ["bulgarian"], "bulgarian-hs.js": ["bulgarian"], "bulgarian-works7.js": ["bulgarian"], "bulgarian-works7b.js": ["bulgarian"], "bulgarian-works12.js": ["bulgarian"], "bulgarian-works12b.js": ["bulgarian"], "geography.js": ["geography"],
  "world.js": ["homeland"], "society.js": ["society"], "it.js": ["it"], "tech.js": ["tech"],
  "philosophy.js": ["philosophy", "civics"], "arts.js": ["music", "art"]
};
// Втори файл на предмета (8.–12. клас): НЕ вика registerSubject — предметът идва от основния файл.
var SECOND_FILE = { "math-hs.js": "math.js", "bulgarian-hs.js": "bulgarian.js", "bulgarian-works7.js": "bulgarian.js", "bulgarian-works7b.js": "bulgarian.js", "bulgarian-works12.js": "bulgarian.js", "bulgarian-works12b.js": "bulgarian.js" };
var SUBJECT_FILE = {}; Object.keys(FILE_SUBJECTS).forEach(function (f) { if (!SECOND_FILE[f]) FILE_SUBJECTS[f].forEach(function (s) { SUBJECT_FILE[s] = f; }); });
// Имената са по спецификацията. Цветът и иконата на предмета в интерфейса идват от style.css (--subj-<id>) и ui.js
// (раздел 13.4), затова цветът в registerSubject не се сравнява със спецификацията.
var SPEC_SUBJECTS = {
  math: { name: "Математика" }, physics: { name: "Физика и астрономия" }, chemistry: { name: "Химия и опазване на околната среда" }, biology: { name: "Биология и здравно образование" },
  history: { name: "История и цивилизации" }, bulgarian: { name: "Български език и литература" }, geography: { name: "География и икономика" },
  nature: { name: "Човекът и природата" },
  world: { name: "Околен свят" }, homeland: { name: "Родинознание" }, society: { name: "Човекът и обществото" },
  it: { name: "Компютърно моделиране и ИТ" }, tech: { name: "Технологии и предприемачество" },
  philosophy: { name: "Философия" }, civics: { name: "Гражданско образование" },
  music: { name: "Музика" }, art: { name: "Изобразително изкуство" }
};
// Ред в таблиците (както в интерфейса) и кратки имена.
// Стари id-та, запазени при сливане на предмети (иначе учениците губят напредъка си):
// „Околен свят“ (world.*) е слят в „Родинознание“.
var LEGACY_PREFIX = { homeland: ["world"] };
function prefixOk(id, subject) {
  var p = String(id).split(".")[0];
  return p === subject || (LEGACY_PREFIX[subject] || []).indexOf(p) >= 0;
}
var ORDER = ["math", "bulgarian", "homeland", "nature", "society", "physics", "chemistry", "biology", "history", "geography", "philosophy", "civics", "it", "tech", "music", "art"];
var SHORT = { math: "Математика", nature: "Чов. и природа", physics: "Физика", chemistry: "Химия", biology: "Биология", history: "История", bulgarian: "БЕЛ", geography: "География",
  world: "Околен свят", homeland: "Родинознание", society: "Чов. и общество", it: "КМ и ИТ", tech: "Технологии", philosophy: "Философия", civics: "Гражданско",
  music: "Музика", art: "Изобр. изкуство" };
// Цветовете на предметите в интерфейса (style.css, :root, --subj-<id>).
var UI_COLORS = {};
try {
  var css = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8"), cm, cre = /--subj-([a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{3,6})/g;
  while ((cm = cre.exec(css))) UI_COLORS[cm[1]] = cm[2].toUpperCase();
} catch (e) { /* няма style.css — проверката се пропуска */ }
var GEN_RUNS = 200;   // пускания на всеки генератор

// ---- Източници на МОН (за проверка на source.page) ----
// Наредба 5 (ДОС): index.json → [page_from, page_to] на предмета. Учебни програми: math.json и
// other-subjects.json → 1..pages_total за предмета и класа. Непроверима страница → предупреждение.
var SRC_DIR = path.join(__dirname, "..", "sources", "mon");
var SRC = { naredba: [], programs: [], topics: {} };   // topics: "предмет|клас" → [мин., макс. страница на темите]
(function () {
  function readJson(f) { try { return JSON.parse(fs.readFileSync(path.join(SRC_DIR, f), "utf8")); } catch (e) { return null; } }
  var idx = readJson("index.json");
  if (Array.isArray(idx)) idx.forEach(function (e) {
    if (e && typeof e.page_from === "number") SRC.naredba.push({ name: String(e.subject || "").replace(/\s+/g, " ").toUpperCase(), appendix: e.appendix, from: e.page_from, to: e.page_to });
  });
  // topics.jsonl: страниците на темите във всяка програма. Страница на тема е в [мин − 1, макс + 2].
  try {
    fs.readFileSync(path.join(SRC_DIR, "topics.jsonl"), "utf8").split("\n").forEach(function (line) {
      if (!line.trim()) return;
      var o; try { o = JSON.parse(line); } catch (e) { return; }
      if (!o || !Array.isArray(o.pages) || !o.pages.length) return;
      var k = String(o.subject || "").toLowerCase() + "|" + o.grade, r = SRC.topics[k] || [Infinity, -Infinity];
      o.pages.forEach(function (pg) { if (typeof pg === "number") { r[0] = Math.min(r[0], pg); r[1] = Math.max(r[1], pg); } });
      SRC.topics[k] = r;
    });
  } catch (e) { /* няма файл — проверката по теми се пропуска */ }
  ["math.json", "other-subjects.json"].forEach(function (f) {
    var arr = readJson(f);
    if (Array.isArray(arr)) arr.forEach(function (e) {
      if (e && typeof e.pages_total === "number") SRC.programs.push({ name: String(e.subject || "").toLowerCase(), grade: e.grade, pages: e.pages_total, file: f });
    });
  });
})();
// Предмет в Корен → начало на името в документите на МОН.
var SRC_NAMES = {
  math: ["математика"], nature: ["човекът и природата"], physics: ["физика и астрономия", "физика"],
  chemistry: ["химия"], biology: ["биология"], history: ["история"], geography: ["география"],
  bulgarian: ["български език"],
  world: ["околен свят"], homeland: ["родинознание"], society: ["човекът и обществото"],
  it: ["компютърно моделиране и информационни технологии", "компютърно моделиране", "информационни технологии", "информатика"],
  tech: ["технологии и предприемачество"], philosophy: ["философия"], civics: ["гражданско образование", "философия"],
  music: ["по музика", "музика"], art: ["изобразително изкуство"]
};
var ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
// → null (няма какво да се каже) | {level:"warn"|"aggr", msg}
function checkSourcePage(skill) {
  var src = skill.source, page = src && src.page;
  if (typeof page !== "number") return null;
  var doc = String(src.doc || ""), low = doc.toLowerCase();
  var names = SRC_NAMES[skill.subject] || [];
  if (/наредба|(^|[\s(„])дос([\s,.)“]|$)/i.test(doc)) {
    var m = /прил(?:ожение)?\.?\s*(?:№\s*)?(\d+)/i.exec(doc), ent = null;
    if (m) ent = SRC.naredba.filter(function (e) { return e.appendix === +m[1]; })[0] || null;
    // Първо документът, чието име се среща в source.doc (най-дългото — „Компютърно моделиране и ИТ“ преди „Компютърно моделиране“),
    // после първото по имената на предмета.
    if (!ent) ent = SRC.naredba.filter(function (e) { return low.indexOf(e.name.toLowerCase()) >= 0; })
      .sort(function (a, b) { return b.name.length - a.name.length; })[0] || null;
    if (!ent) names.some(function (x) {
      ent = SRC.naredba.filter(function (e) { return e.name.toLowerCase().indexOf(x) === 0; })[0] || null;
      return !!ent;
    });
    if (!ent) return { level: "aggr", msg: "със source.page, който не може да се провери (предметът не е в sources/mon/index.json; ако няма страница — махнете page)" };
    if (page < ent.from || page > ent.to) return { level: "warn", msg: "source.page " + page + " е извън Наредба 5, прил. " + ent.appendix + " (" + ent.name + "): страници " + ent.from + "–" + ent.to };
    return null;
  }
  if (/(^|[\s(„])уп([\s,.)“]|$)|учебна програма|учебната програма/i.test(doc)) {
    var g = null, gm = /(\d{1,2})\s*\.?\s*(?:-?ти\s*)?кл/i.exec(doc) || /\b(\d{1,2})\s*\.?\s*клас/i.exec(doc);
    if (gm) g = +gm[1];
    else { var rm = /(?:^|[\s,(])(xii|xi|x|ix|viii|vii|vi|v|iv|iii|ii|i)\s*\.?\s*кл/i.exec(doc); if (rm) g = ROMAN[rm[1].toLowerCase()]; }
    if (g == null) g = skill.grade;
    var progs = SRC.programs.filter(function (e) { return e.grade === g && low.indexOf(e.name) >= 0; });
    if (!progs.length) progs = SRC.programs.filter(function (e) { return e.grade === g && names.some(function (x) { return e.name.indexOf(x) === 0; }); });
    if (!progs.length) return { level: "aggr", msg: "със source.page, който не може да се провери (няма такава учебна програма в sources/mon — при „клас по памет“ не давайте страница)" };
    var max = Math.max.apply(null, progs.map(function (e) { return e.pages; }));
    if (page > max) return { level: "warn", msg: "source.page " + page + " е извън „" + doc + "“: програмата (" + progs[0].file + ", " + g + ". клас) има " + max + " страници" };
    var tr = SRC.topics[progs[0].name + "|" + g];
    if (tr && isFinite(tr[0]) && (page < tr[0] - 1 || page > tr[1] + 2))
      return { level: "warn", msg: "source.page " + page + " е извън темите на „" + doc + "“: темите са на стр. " + tr[0] + "–" + tr[1] + " (topics.jsonl), позволено " + Math.max(1, tr[0] - 1) + "–" + (tr[1] + 2) };
    return null;
  }
  return { level: "aggr", msg: "със source.page, но source.doc не е нито Наредба 5, нито УП — страницата не се проверява" };
}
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
    var line = "";
    var m = new RegExp(rel.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&") + ":(\\d+)").exec(String(e.stack || ""));
    if (m) line = " (ред " + m[1] + ")";
    var hint = "";
    if (/already been declared/.test(e.message)) hint = " — друг data-файл вече обявява същото глобално име. Оградете целия файл в (function () { ... })();";
    else if (e && e.name === "SyntaxError") hint = " — синтактична грешка" + line + ": проверете кавички, запетаи и скоби";
    else hint = line;
    err(rel, "грешка при зареждане — " + e.message + hint);
    return false;
  }
}

load("js/registry.js");
if (!load("js/engine.js")) { report(); }

// Ред на зареждане както в index.html; останалите файлове след тях по азбучен ред.
var known = ["math.js", "math-hs.js", "nature.js", "physics.js", "chemistry.js", "biology.js", "history.js", "bulgarian.js", "bulgarian-hs.js", "bulgarian-works7.js", "bulgarian-works7b.js", "bulgarian-works12.js", "bulgarian-works12b.js", "geography.js",
  "world.js", "society.js", "it.js", "tech.js", "philosophy.js", "arts.js", "textbooks.js", "branches.js",
  "exams.js", "experiences.js", "resources.js", "rewards.js"];
// catalog.js е производен файл (koren/tools/build-catalog.js): проверяваме само дали е актуален, не го зареждаме.
var dataFiles = fs.existsSync(DATA) ? fs.readdirSync(DATA).filter(function (f) { return /\.js$/.test(f) && f !== "catalog.js"; }) : [];
if (!process.env.KOREN_DOCS && fs.existsSync(path.join(DATA, "catalog.js"))) {
  try { require("child_process").execFileSync(process.execPath, [path.join(__dirname, "build-catalog.js"), "--check"], { stdio: "pipe" }); }
  catch (e) { err("data/catalog.js", "каталогът е стар (сменени са умения, раздели или предмети). Пусни: node koren/tools/build-catalog.js"); }
}
dataFiles.sort(function (a, b) {
  var ia = known.indexOf(a), ib = known.indexOf(b);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1);
});
known.forEach(function (f) { if (dataFiles.indexOf(f) < 0) wrn("data/" + f, "файлът още липсва"); });
var origin = {}; // id → файл
// Генератор с вече заето име тихо подменя чуждия — засичаме го.
var genOrigin = {}, curFile = null;
(function () {
  var reg = win.KOREN.registerGenerator;
  win.KOREN.registerGenerator = function (name, fn) {
    if (genOrigin[name] && genOrigin[name] !== curFile) err("data/" + curFile, "генераторът „" + name + "“ вече е регистриран от " + genOrigin[name] + " и ще го подмени. Сложете префикс на предмета в името");
    else if (genOrigin[name]) err("data/" + curFile, "генераторът „" + name + "“ е регистриран два пъти");
    genOrigin[name] = curFile;
    return reg.apply(this, arguments);
  };
})();
// Клончета (v0.5): от кой файл идва всяко клонче.
var branchOrigin = {};
(function () {
  var reg = win.KOREN.registerBranch;
  if (typeof reg !== "function") return;
  win.KOREN.registerBranch = function (b) {
    if (b && typeof b.id === "string" && !branchOrigin[b.id]) branchOrigin[b.id] = curFile;
    return reg.apply(this, arguments);
  };
})();
var globalsBy = {}; // глобално име → файл
dataFiles.forEach(function (f) {
  var c = win.KOREN.content;
  var before = { u: c.units.length, s: c.skills.length, sub: c.subjects.length };
  var keysBefore = {}; Object.keys(ctx).forEach(function (k) { keysBefore[k] = ctx[k]; });
  curFile = f;
  var src = "";
  try { src = fs.readFileSync(path.join(DATA, f), "utf8"); } catch (e) { /* load() ще съобщи */ }
  if (load("data/" + f)) {
    c.units.slice(before.u).forEach(function (u) { origin["u:" + (u && u.id)] = f; });
    c.skills.slice(before.s).forEach(function (s) { origin["k:" + (s && s.id)] = f; });
    c.subjects.slice(before.sub).forEach(function (s) { origin["s:" + (s && s.id)] = f; });
    // Изтекли глобални имена: в браузъра всички файлове делят едно глобално пространство.
    Object.keys(ctx).forEach(function (k) {
      if (!(k in keysBefore)) {
        globalsBy[k] = f;
        wrn("data/" + f, "глобално име „" + k + "“ излиза извън файла. Оградете файла в (function () { ... })();");
      } else if (keysBefore[k] !== ctx[k] && k !== "KOREN") {
        err("data/" + f, "подменя глобалното име „" + k + "“" + (globalsBy[k] ? " от " + globalsBy[k] : "") + " — генераторите на другия файл ще се счупят. Оградете файла в (function () { ... })();");
      }
    });
    var top = /^(let|const|class)\s+([A-Za-z_$][\w$]*)/gm, mm;
    while ((mm = top.exec(src))) wrn("data/" + f, "глобално „" + mm[1] + " " + mm[2] + "“ на първо ниво — сблъсък с друг файл ще спре зареждането. Оградете файла в (function () { ... })();");
    var subjs = FILE_SUBJECTS[f];
    if (subjs) {
      var forWhat = subjs.map(function (x) { return "„" + x + "“"; }).join(" и ");
      c.skills.slice(before.s).forEach(function (s) { if (s && subjs.indexOf(s.subject) < 0) err("data/" + f, "умението " + (s && s.id) + " е от предмет „" + (s && s.subject) + "“, а файлът е за " + forWhat); });
      c.units.slice(before.u).forEach(function (u) { if (u && subjs.indexOf(u.subject) < 0) err("data/" + f, "разделът " + (u && u.id) + " е от предмет „" + (u && u.subject) + "“, а файлът е за " + forWhat); });
      c.subjects.slice(before.sub).forEach(function (x) { if (x && subjs.indexOf(x.id) < 0) err("data/" + f, "регистрира предмет „" + x.id + "“, а файлът е за " + forWhat); });
      if (c.skills.length === before.s) err("data/" + f, "файлът не регистрира нито едно умение");
      if (SECOND_FILE[f] && c.subjects.length > before.sub) err("data/" + f, "не викайте registerSubject — предметът „" + subjs[0] + "“ се регистрира в " + SECOND_FILE[f]);
    }
  }
});
curFile = null;

var K = win.KOREN, E = K.engine, C = K.content;
function where(id) { return origin["k:" + id] ? origin["k:" + id] + " › " + id : id; }

// ---- 2. Предмети и раздели ----
var SUBJECTS = SPEC_SUBJECTS;
var subjIds = {};
C.subjects.forEach(function (s) {
  if (!s || !s.id) return err("предмети", "предмет без id");
  if (subjIds[s.id]) err("предмети", "повтарящ се предмет " + s.id);
  subjIds[s.id] = 1;
  if (!SUBJECTS[s.id]) wrn("предмети", "непознат предмет " + s.id + " (не е в спецификацията)");
  if (!s.name || !s.color || !s.icon) err("предмет " + s.id, "липсва name, color или icon");
  var spec = SPEC_SUBJECTS[s.id];
  if (spec && s.name !== spec.name) wrn("предмет " + s.id, "името е „" + s.name + "“, а по спецификацията е „" + spec.name + "“");
  if (s.color && !/^#[0-9A-Fa-f]{6}$/.test(String(s.color))) err("предмет " + s.id, "цветът трябва да е #RRGGBB (сега „" + s.color + "“)");
  if (Object.keys(UI_COLORS).length && !UI_COLORS[s.id]) wrn("предмет " + s.id, "няма цвят --subj-" + s.id + " в css/style.css (за Интерфейс)");
});
Object.keys(FILE_SUBJECTS).forEach(function (f) {
  if (SECOND_FILE[f] || dataFiles.indexOf(f) < 0) return;
  FILE_SUBJECTS[f].forEach(function (subj) {
    if (!subjIds[subj]) err("data/" + f, "липсва KOREN.registerSubject({ id: \"" + subj + "\", ... })");
  });
});
var unitIds = {};
C.units.forEach(function (u) {
  var w = (origin["u:" + (u && u.id)] || "?") + " › " + (u && u.id);
  if (!u || !u.id) return err(w, "раздел без id");
  if (unitIds[u.id]) err(w, "повтарящ се раздел");
  unitIds[u.id] = u;
  if (!subjIds[u.subject]) err(w, "непознат предмет „" + u.subject + "“");
  if (!prefixOk(u.id, u.subject)) err(w, "id трябва да започва с предмета „" + u.subject + ".“");
  if (!u.title) err(w, "липсва title");
  if (!(u.grade >= 1 && u.grade <= 12)) err(w, "grade трябва да е 1–12");
  if (typeof u.order !== "number") wrn(w, "липсва числово order");
});

// ---- 3. Умения ----
var ID_RE = /^[a-z]+\.[a-z0-9-]+\.[a-z0-9-]+$/;
var skillIds = {}, totalEx = 0, perSubject = {}, generatorUse = {};
var perGrade = {};      // предмет → клас → {ready, planned}
var orderSeen = {};     // предмет|клас|order → id (повтарящ се order)
var aggregated = {};    // файл|съобщение → [id] — едно предупреждение на файл вместо стотици
function aggr(msg, id) { var k = (origin["k:" + id] || "?") + "|" + msg; (aggregated[k] = aggregated[k] || []).push(id); }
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
  if (!prefixOk(s.id, s.subject)) err(w, "id не започва с предмета „" + s.subject + "“");
  if (!subjIds[s.subject]) err(w, "непознат предмет „" + s.subject + "“");
  var u = unitIds[s.unitId];
  if (!u) err(w, "несъществуващ unitId „" + s.unitId + "“");
  else if (u.subject !== s.subject) err(w, "разделът „" + s.unitId + "“ е от друг предмет");
  if (!(s.grade >= 1 && s.grade <= 12) || s.grade % 1 !== 0) err(w, "grade трябва да е цяло число 1–12");
  if (!s.title) err(w, "липсва title");
  var planned = s.planned === true;
  if (s.planned != null && typeof s.planned !== "boolean") err(w, "planned трябва да е true или да липсва");
  if (planned && (typeof s.summary !== "string" || !s.summary.trim())) err(w, "planned умение без summary — едно изречение какво ще научи ученикът");
  else if (!s.summary) wrn(w, "липсва summary");
  if (typeof s.summary === "string" && s.summary.length > 220) wrn(w, "summary е дълго (" + s.summary.length + " знака) — едно кратко изречение");
  // Източник (раздел 12.2): {doc, page?, topic?, note?}
  if (s.source == null) {
    if (planned) err(w, "липсва source: { doc: \"УП Математика, 5 кл.\", page: 4, topic: \"1.2\" }");
    else aggr("без source (задължително от v0.3: { doc, page, topic, note })", s.id);
  } else if (!isPlainObj(s.source)) err(w, "source трябва да е обект { doc, page, topic, note }");
  else {
    if (typeof s.source.doc !== "string" || !s.source.doc.trim()) err(w, "source.doc трябва да е непразен текст (напр. „УП Математика, 5 кл.“ или „Наредба 5, прил. 3“)");
    if (s.source.page === null) {
      // page: null — „няма страница“; разрешено само с обяснение в note (раздел 13.1).
      if (typeof s.source.note !== "string" || !s.source.note.trim()) err(w, "source.page е null без source.note — напишете защо няма страница (напр. „няма файл на стандарта в koren/sources — за проверка“)");
    } else if (s.source.page !== undefined && !(typeof s.source.page === "number" && s.source.page >= 1 && s.source.page % 1 === 0)) err(w, "source.page трябва да е цяло число ≥ 1, null с note, или да липсва — не измисляйте страници");
    if (s.source.topic != null && typeof s.source.topic !== "string" && typeof s.source.topic !== "number") err(w, "source.topic трябва да е текст");
    if (s.source.note != null && typeof s.source.note !== "string") err(w, "source.note трябва да е текст");
    Object.keys(s.source).forEach(function (k) { if (["doc", "page", "topic", "note", "info"].indexOf(k) < 0) wrn(w, "непознато поле source." + k); });
    var pc = checkSourcePage(s);
    if (pc && pc.level === "warn") wrn(w, pc.msg);
    else if (pc) aggr(pc.msg, s.id);
  }
  // Ред в годината (път „Учебна програма на МОН“)
  if (s.order == null) aggr("без order (ред в годината по програмата)", s.id);
  else if (typeof s.order !== "number" || !isFinite(s.order)) err(w, "order трябва да е число");
  else {
    var ok = s.subject + "|" + s.grade + "|" + s.order;
    if (orderSeen[ok]) wrn(w, "същият order " + s.order + " като " + orderSeen[ok] + " (" + s.grade + ". клас) — пътят ще ги подреди по реда на регистриране");
    else orderSeen[ok] = s.id;
  }
  if (u && u.grade !== s.grade && /\.g\d+\./.test(s.unitId + ".")) wrn(w, "умението е за " + s.grade + ". клас, а разделът " + s.unitId + " — за " + u.grade + ".");
  var pg = (perGrade[s.subject] = perGrade[s.subject] || {});
  var pgg = (pg[s.grade] = pg[s.grade] || { ready: 0, planned: 0 });
  if (planned) pgg.planned++; else pgg.ready++;
  if (!Array.isArray(s.prereqs)) err(w, "prereqs трябва да е масив");
  (s.prereqs || []).forEach(function (p) {
    if (!skillIds[p]) {
      var pf = SUBJECT_FILE[String(p).split(".")[0]];
      var near = closest(p);
      var tip = near ? " Може би „" + near + "“?" : "";
      if (pf && dataFiles.indexOf(pf) < 0) wrn(w, "предпоставката „" + p + "“ още я няма (" + pf + " липсва)");
      else err(w, "несъществуваща предпоставка „" + p + "“" + (pf ? " (няма такова умение в " + pf + ")" : "") + "." + tip);
    }
    else if (skillIds[p].grade > s.grade) wrn(w, "предпоставката „" + p + "“ е от по-горен клас (" + skillIds[p].grade + " > " + s.grade + ")");
  });
  if (planned) {
    // Каталог: без урок и задачи. Ако вече има — значи е готово и planned трябва да се махне.
    if ((Array.isArray(s.exercises) && s.exercises.length) || (Array.isArray(s.lesson) && s.lesson.length) || s.generator)
      err(w, "planned умение с урок/задачи/генератор — ако е готово, махнете planned: true; ако не е, махнете lesson/exercises/generator");
    perSubject[s.subject] = perSubject[s.subject] || { skills: 0, exercises: 0, generators: 0, planned: 0 };
    perSubject[s.subject].skills++;
    perSubject[s.subject].planned++;
    return;
  }
  // Урок
  if (!Array.isArray(s.lesson) || s.lesson.length < 2 || s.lesson.length > 5) err(w, "урокът трябва да има 2–5 блока (има " + (Array.isArray(s.lesson) ? s.lesson.length : 0) + ")");
  (s.lesson || []).forEach(function (b, i) {
    if (!b || ["text", "example", "tip"].indexOf(b.type) < 0) err(w, "урок, блок " + (i + 1) + ": тип трябва да е text/example/tip");
    if (!b || typeof b.html !== "string" || !b.html.trim()) err(w, "урок, блок " + (i + 1) + ": празен html");
    else E.checkHtml(b.html).concat(cyrUnits(s.grade, s.subject, [b.html])).forEach(function (m) { err(w, "урок, блок " + (i + 1) + ": " + m); });
  });
  // Задачи
  var ex = Array.isArray(s.exercises) ? s.exercises : [];
  if (!Array.isArray(s.exercises)) err(w, "exercises трябва да е масив");
  var min = s.generator ? 3 : 6;
  if (ex.length < min) err(w, "твърде малко задачи: " + ex.length + " (минимум " + min + (s.generator ? " при генератор" : "") + ")");
  var prompts = {}, types = {}, choiceIdx = [];
  if (s.generator && typeof C.generators[s.generator] === "function") {
    try { var gx = C.generators[s.generator](E.makeRng(1)); if (gx && gx.type) types[gx.type] = 1; } catch (e) { /* виж раздел 5 */ }
  }
  ex.forEach(function (e, i) {
    E.validateExercise(e).forEach(function (m) { err(w, "задача " + (i + 1) + ": " + m); });
    if (!e) return;
    types[e.type] = 1;
    if (e.type === "choice" && typeof e.answer === "number") choiceIdx.push(e.answer);
    badText(e).concat(cyrUnits(s.grade, s.subject, exTexts(e), e.unit)).forEach(function (m) { err(w, "задача " + (i + 1) + ": " + m); });
    if (e.type === "text") {
      (Array.isArray(e.answer) ? e.answer : [e.answer]).forEach(function (a) {
        if (typeof a === "string" && a.trim().split(/\s+/).length > 3) wrn(w, "задача " + (i + 1) + ": текстовият отговор „" + a + "“ е над 3 думи — трудно се въвежда точно");
      });
    }
    // У-34: подсказка, която е самият верен отговор („265.“, „Март.“, „Земно …“), не помага да се сетиш.
    var given = hintGives(e);
    if (given) err(w, "задача " + (i + 1) + ": подсказката „" + given + "“ е самият отговор");
    // М-36: 112 никога не е „грешен“ избор, а въпросът за 116 111 казва ясно, че е за телефона за деца.
    var sosText = [].concat(e.answer).join(" ").replace(/ /g, ""), phone = /номер|телефон|звън|обад/i.test(e.prompt || "");
    if (phone && e.type === "choice" && (e.choices || []).some(function (c, k) { return k !== e.answer && /^(112|116 ?111)$/.test(String(c).trim()); })) err(w, "задача " + (i + 1) + ": истински номер за помощ е даден като грешен отговор (М-36)");
    if (/116111/.test(sosText) && !/(телефон|линия)[^?]* за деца/i.test(e.prompt || "")) err(w, "задача " + (i + 1) + ": въпросът не казва ясно, че пита за телефона за деца (М-36)");
    if (Array.isArray(e.hints) && e.hints.length > 4) wrn(w, "задача " + (i + 1) + ": " + e.hints.length + " подсказки (препоръка: 2–3)");
    var firstNum = e && e.type === "number" ? [].concat(e.answer)[0] : null;
    if (e && e.type === "number" && e.unit && typeof firstNum === "number" &&
        !E.checkAnswer(e, String(firstNum).replace(".", ",") + " " + e.unit).correct) {
      err(w, "задача " + (i + 1) + ": верен отговор с единицата „" + e.unit + "“ не се приема");
    }
    var k = e && e.type + "|" + E.normalizeText(e.prompt) + "|" + (e.choices || []).join("|");
    if (k && prompts[k]) wrn(w, "задача " + (i + 1) + " повтаря задача " + prompts[k]);
    else if (k) prompts[k] = i + 1;
  });
  if (Object.keys(types).length < 2) wrn(w, "задачите са само от тип „" + Object.keys(types).join(", ") + "“ — нужни са поне 2 типа");
  if (choiceIdx.length >= 4 && choiceIdx.every(function (a) { return a === choiceIdx[0]; })) wrn(w, "всички " + choiceIdx.length + " задачи с избор имат верен отговор на място " + (choiceIdx[0] + 1) + " — разместете избора");
  if (s.generator) {
    if (typeof C.generators[s.generator] !== "function") err(w, "несъществуващ генератор „" + s.generator + "“" + (genOrigin[s.generator] ? "" : " (никой файл не го регистрира)"));
    else [s.generator].concat(C.generators[s.generator].parts || []).forEach(function (g) { generatorUse[g] = (generatorUse[g] || []).concat(s.id); });
  }
  perSubject[s.subject] = perSubject[s.subject] || { skills: 0, exercises: 0, generators: 0, planned: 0 };
  perSubject[s.subject].skills++;
  perSubject[s.subject].exercises += ex.length;
  if (s.generator) perSubject[s.subject].generators++;
  totalEx += ex.length;
});

Object.keys(aggregated).forEach(function (k) {
  var f = k.split("|")[0], msg = k.slice(f.length + 1), ids = aggregated[k];
  wrn(f, ids.length + " умения " + msg + ": " + ids.slice(0, 4).join(", ") + (ids.length > 4 ? ", …" : ""));
});

// ---- 3б. Учебници (data/textbooks.js) ----
var tbIds = {};
(C.textbooks || []).forEach(function (tb, i) {
  var w = "textbooks.js › " + (tb && tb.id ? tb.id : "учебник " + (i + 1));
  if (!isPlainObj(tb)) return err(w, "учебникът трябва да е обект");
  if (typeof tb.id !== "string" || !/^tb\.[a-z]+\.\d{1,2}\.[a-z0-9-]+$/.test(tb.id)) err(w, "id трябва да е tb.<предмет>.<клас>.<име> (латиница, малки букви, цифри, тирета)");
  else if (tbIds[tb.id]) err(w, "повтарящо се id");
  tbIds[tb.id] = 1;
  if (!subjIds[tb.subject]) err(w, "непознат предмет „" + tb.subject + "“");
  if (!(tb.grade >= 1 && tb.grade <= 12 && tb.grade % 1 === 0)) err(w, "grade трябва да е цяло число 1–12");
  if (typeof tb.id === "string" && tb.id.split(".")[1] !== tb.subject) err(w, "id трябва да започва с tb." + tb.subject + ".");
  if (typeof tb.id === "string" && +tb.id.split(".")[2] !== tb.grade) err(w, "класът в id не съвпада с grade");
  if (typeof tb.title !== "string" || !tb.title.trim()) err(w, "липсва title");
  if (!tb.publisher) wrn(w, "липсва publisher");
  if (!tb.note) wrn(w, "липсва note — откъде е взето съдържанието на учебника");
  if (!Array.isArray(tb.chapters) || !tb.chapters.length) return err(w, "нужна е поне една глава (chapters)");
  var inTb = {};
  tb.chapters.forEach(function (ch, ci) {
    var cw = w + " › глава " + (ci + 1);
    if (!isPlainObj(ch)) return err(cw, "главата трябва да е обект { title, skills }");
    if (typeof ch.title !== "string" || !ch.title.trim()) err(cw, "липсва title");
    if (!Array.isArray(ch.skills)) return err(cw, "skills трябва да е масив");
    ch.skills.forEach(function (id) {
      if (!skillIds[id]) { var near = closest(String(id)); return err(cw, "несъществуващо умение „" + id + "“." + (near ? " Може би „" + near + "“?" : "")); }
      if (inTb[id]) err(cw, "умението " + id + " вече е в глава " + inTb[id]);
      inTb[id] = ci + 1;
      if (skillIds[id].subject !== tb.subject || skillIds[id].grade !== tb.grade) wrn(cw, id + " е от " + skillIds[id].subject + ", " + skillIds[id].grade + ". клас");
    });
  });
});

// ---- 3в. Клончета (data/branches.js, раздел 14) ----
var branchSummary = null;
(function () {
  if (typeof E.validateBranches !== "function") return err("ядро", "липсва engine.validateBranches");
  function bw(id) { return (branchOrigin[id] || "branches.js") + " › " + id; }
  var vb = E.validateBranches();
  vb.errors.forEach(function (e) { err(bw(e.id), e.msg); });
  vb.warnings.forEach(function (e) { wrn(bw(e.id), e.msg); });
  var raw = C.branches || [];
  raw.forEach(function (b) {
    if (!b || typeof b.id !== "string") return;
    if (b.kind === "exam" && !b.note) wrn(bw(b.id), "изпит без note (напр. „по учебните програми; изпитните програми на МОН не са сверени – за проверка“)");
    if (b.kind === "standard" && b.link && typeof b.link.url === "string" && !/^https:\/\/mon\.bg\//.test(b.link.url)) wrn(bw(b.id), "връзката към стандарта не е към mon.bg — проверете адреса");
  });
  // Ядрото върху всяко клонче: умения, процент, тест за ниво, следващо умение.
  var byKind = {};
  E.branches().forEach(function (b) {
    byKind[b.kind] = (byKind[b.kind] || 0) + 1;
    var ids = E.branchSkills(b.id), m = E.branchMastery(b.id);
    if (!m || m.total !== ids.length) err("ядро", "branchMastery(" + b.id + ") не брои уменията на клончето");
    if (ids.some(function (id) { return !skillIds[id]; })) err("ядро", "branchSkills(" + b.id + ") връща несъществуващо умение");
    if (!b.auto && !ids.length) return;
    var hasReady = ids.some(function (id) { return E.isPracticable(id); });
    var pl = E.startPlacement({ branch: b.id }, { seed: 5 });
    if (hasReady && !pl.items.length) err("ядро", "тестът за ниво за клончето " + b.id + " е празен");
    if (pl.items.some(function (it) { return ids.indexOf(it.skillId) < 0 || !E.isPracticable(it.skillId); })) err("ядро", "тестът за ниво за клончето " + b.id + " има умение извън клончето или planned");
    if (hasReady && !E.branchNext(b.id, 1).length) err("ядро", "branchNext(" + b.id + ") не дава умение при нулев напредък");
  });
  ["all", "grade", "subject"].forEach(function (k) { if (!byKind[k]) err("ядро", "няма автоматични клончета от вид „" + k + "“"); });
  branchSummary = byKind;
})();

// ---- 3г. v0.6: истински изпити, видеа и статии, 3D преживявания (раздели 15.2, 15.3, 16.1) ----
// Всеки skill id съществува; адресите са https или относителни към ../chp/ и ../history/; изпитите имат източник.
var extraSummary = null;
(function () {
  if (typeof E.validateExtras !== "function") return err("ядро", "липсва engine.validateExtras (v0.6)");
  var FILE = { exams: "exams.js", resources: "resources.js", experiences: "experiences.js" };
  var vx = E.validateExtras();
  vx.errors.forEach(function (e) { err(FILE[e.where] + (e.id ? " › " + e.id : ""), e.msg); });
  vx.warnings.forEach(function (e) { wrn(FILE[e.where] + (e.id ? " › " + e.id : ""), e.msg); });
  var papers = E.examPapers ? E.examPapers() : [];
  // А-19: „в“/„с“ пред дума със същия звук – „във вода“, „със Сърбия“. Генераторите ги оправя ядрото (prep); тук са готовите текстове.
  // По БЕЛ има примери за грешки и задачи точно за тези предлози, затова там не проверяваме.
  Object.keys(skillIds).forEach(function (id) {
    var s = skillIds[id];
    if (s.subject === "bulgarian") return;
    var bits = [s.title, s.summary].concat((s.lesson || []).map(function (l) { return l.html; }));
    (s.exercises || []).forEach(function (x) { bits = bits.concat([x.prompt, x.explanation], x.hints || [], x.choices || []); });
    bits.forEach(function (t) {
      if (typeof t !== "string") return;
      var p = E._prep(t);
      if (p !== t) { var i = 0; while (p[i] === t[i]) i++; err(id, "предлог: „…" + t.slice(Math.max(0, i - 10), i + 20) + "…“ → „във“/„със“"); }
      var rev = /(^|[\s(])(във (?=[„(]?[а-я])(?![„(]?[вф])|със (?=[„(]?[а-я])(?![„(]?[сз]))/i.exec(t);
      if (rev && !/^\W*със или без/.test(t.slice(rev.index))) err(id, "предлог: „" + t.slice(rev.index, rev.index + 25) + "“ → „в“/„с“");
    });
  });
  // А-30: урок или задача, в които се говори за самоубийство, иска предупреждение и насока за помощ (SENSITIVE в js/ui.js).
  // Търсим думите без HTML; „жертва живота си“ и „слага край на робството“ не са това. Генераторите не се проверяват.
  var SUI = new RegExp("самоуби|самоубий|уби[а-я]*[^.!?]{0,30}себе си|себе си[^.!?]{0,15}уби|кра[йя] на живота (?:си|ѝ|му)|посяг[а-я]* на живота си|отне(?:ма|л)?[а-я]* (?:сам[а-я]* )?живота си" +
    "|(?:пробожда|пробод|прониз|обес|застрел|удав|отров|хвърл)[а-я]* се (?:сам|от|в |под|с )|(?<![а-я])се (?:пробожда|пробод|прониз|обесва|обеси|застрел|удав|отрови|самоуби)[а-я]*" +
    "|хвърл[а-я]* се (?:от|под)|изпи(?:ва)? отрова|не намира сили да живее|не иска да живее|избира смъртта", "i");
  var uiFile = path.join(ROOT, "js/ui.js"), uiSrc = fs.readFileSync(fs.existsSync(uiFile) ? uiFile : path.join(__dirname, "../../docs/koren/js/ui.js"), "utf8"), sens = (/var SENSITIVE = \{([\s\S]*?)\n  \};/.exec(uiSrc) || [])[1] || "";
  if (!sens) err("ui.js", "не намирам SENSITIVE (А-30)");
  function suiHit(t) { return SUI.exec(String(t).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")); }
  ["Бунтовникът го убива, а после убива и себе си.", "сам е сложил край на живота си", "Героят се самоубива.", "Момата хвърля се от скалата.", "Хемон се пробожда с меча си.", "изпива отрова"]
    .forEach(function (t) { if (!suiHit(t)) err("А-30", "правилото за самоубийство не лови: " + t); });
  Object.keys(skillIds).forEach(function (id) {
    var s = skillIds[id], bits = [s.title, s.summary].concat((s.lesson || []).map(function (l) { return l.html; }));
    (s.exercises || []).forEach(function (x) { bits = bits.concat([x.prompt, x.explanation], x.hints || [], x.choices || []); });
    var m = null; bits.some(function (t) { m = typeof t === "string" ? suiHit(t) : null; return m; });
    if (m && sens.indexOf('"' + id + '":') < 0) err(id, "говори за самоубийство („" + m[0] + "“), а няма предупреждение – добави умението в SENSITIVE (js/ui.js)");
  });
  // А-07: бележката „Още липсва“ в клончето трябва да е вярна – творба от нея да не е вече в уменията.
  var bgText = Object.keys(skillIds).filter(function (id) { return skillIds[id].subject === "bulgarian"; }).map(function (id) { return JSON.stringify(skillIds[id]); }).join("\n");
  // „Отделни уроци за …“ (А-25): творбата може да се споменава, но да няма свое умение в класовете на клончето.
  (C.branches || []).forEach(function (b) {
    if (b && /^Отделни уроци/.test(b.missing || "")) {
      var g = (b.select && b.select.grades) || [1, 12];
      (b.missing.split(" тук още няма")[0].match(/„[^“]+“/g) || []).forEach(function (t) {
        Object.keys(skillIds).forEach(function (id) {
          var s = skillIds[id];
          if (s.subject === "bulgarian" && s.grade >= g[0] && s.grade <= g[1] && String(s.title).indexOf(t.slice(0, -1)) >= 0) err("branches.js › " + b.id, "„Още липсва“ сочи " + t + ", а вече има умение " + id);
        });
      });
      return;
    }
    var first = b && typeof b.missing === "string" ? b.missing.split(". ")[0] : "";
    (first.match(/„[^“]+“/g) || []).forEach(function (t) { if (bgText.indexOf(t) >= 0) err("branches.js › " + b.id, "„Още липсва“ сочи " + t + ", а вече го има в уменията"); });
  });
  // Ядрото върху всеки изпит: сесия с всички задачи, без промяна на нивата; бележките за сверка не стигат до ученика.
  papers.forEach(function (p) {
    var ses = E.startExam(p.id, { seed: 3 });
    if (!ses || ses.items.length !== p.taskCount) err("ядро", "startExam(" + p.id + ") не дава всички задачи");
    if (!p.source || !p.source.publisher || !p.source.title) err("exams.js › " + p.id, "липсва официален източник");
    // Връзка към документа се показва само към mon.bg. Без връзка страницата на изпита го казва (А-27).
    if (/един и същ файл/.test((C.examPapers.filter(function (x) { return x.id === p.id; })[0] || {}).note || "") && p.verified) err("exams.js › " + p.id, "копията са един и същ файл – verified трябва да е false, а sameCopy – true");
    if (JSON.stringify(p).indexOf("mirrors") >= 0) err("ядро", "examPapers показва mirrors за " + p.id);
    // А-01, А-10: точките тук + точките на пропуснатите = целият изпит. Така се хваща сбъркана точка или забравена задача.
    var omPts = p.omitted.reduce(function (a, o) { return a + o.points; }, 0), all = Math.round(100 * (p.maxPoints + omPts)) / 100;
    if (p.officialMaxPoints && all !== p.officialMaxPoints) err("exams.js › " + p.id, "точките тук (" + p.maxPoints + ") + пропуснатите (" + omPts + ") = " + all + ", а изпитът е " + p.officialMaxPoints);
    var omTxt = {};
    p.omitted.forEach(function (o) {
      var m = /^(\d+)[А-Г]?(?:–(\d+)[А-Г]?)?$/.exec(o.n);
      if (m) for (var q = +m[1]; q <= +(m[2] || m[1]); q++) omTxt[q] = 1;
      if (!{ draw: 1, solve: 1, read: 1, edit: 1, free: 1, essay: 1, retell: 1, expr: 1, poem: 1 }[o.why]) err("exams.js › " + p.id, "непозната причина „" + o.why + "“ за пропусната задача " + o.n);
    });
    p.missing.forEach(function (q) { if (!omTxt[parseInt(q, 10)]) err("exams.js › " + p.id, "задача " + q + " липсва, но не е в omitted"); });
    var b = E.branch(p.branchId);
    if (b && /огледал|сверено с две/i.test(b.note || "")) err("ядро", "клончето " + p.branchId + " показва бележка за сверка на ученика");
  });
  var c = C, nRes = 0, skillsRes = {};
  (c.resources || []).forEach(function (m) { if (isPlainObj(m)) Object.keys(m).forEach(function (k) { skillsRes[k] = 1; nRes += Array.isArray(m[k]) ? m[k].length : 0; }); });
  extraSummary = { papers: papers.length, tasks: papers.reduce(function (a, p) { return a + p.taskCount; }, 0),
    unverified: papers.filter(function (p) { return !p.verified; }).length,
    resources: nRes, resSkills: Object.keys(skillsRes).length, experiences: (c.experiences || []).length };
})();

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

// ---- 5. Генератори: всеки по GEN_RUNS пъти ----
// Най-ниският клас, в който се ползва генераторът (името на генератора → умение).
var GEN_GRADE = {};
C.skills.forEach(function (s) { [].concat(s.generator || []).forEach(function (g) { if (!GEN_GRADE[g] || +s.grade < +GEN_GRADE[g].grade) GEN_GRADE[g] = s; }); });
var genStats = {};
Object.keys(C.generators).forEach(function (name) {
  var fn = C.generators[name], w = (genOrigin[name] ? genOrigin[name] + " › " : "") + "генератор " + name, bad = 0, seen = {};
  if (typeof fn !== "function") return err(w, "не е функция");
  // Еднакъв seed → еднаква задача (иначе генераторът ползва Math.random).
  try {
    var a1 = JSON.stringify(fn(E.makeRng(777))), a2 = JSON.stringify(fn(E.makeRng(777)));
    if (a1 !== a2) wrn(w, "дава различни задачи при еднакъв seed — ползвайте само rng(), не Math.random()");
  } catch (e) { /* грешката ще излезе по-долу */ }
  for (var i = 0; i < GEN_RUNS; i++) {
    var rng = E.makeRng(1000 + i * 7919);
    try {
      var ex = fn(rng);
      var m = E.validateExercise(ex).concat(badText(ex), cyrUnits(GEN_GRADE[name] && GEN_GRADE[name].grade, GEN_GRADE[name] && GEN_GRADE[name].subject, exTexts(ex), ex.unit));
      if (m.length) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + ": " + m.join("; ")); }
      else {
        seen[ex.prompt] = 1;
        // Самопроверка: верният отговор трябва да минава през checkAnswer.
        var ua = ex.type === "text" ? (Array.isArray(ex.answer) ? ex.answer[0] : ex.answer) : ex.answer;
        if (ex.type === "number") ua = String([].concat(ex.answer)[0]).replace(".", ",");
        if (!E.checkAnswer(ex, ua).correct) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + ": верният отговор не минава проверката"); }
        else if (ex.type === "number" && ex.unit && !E.checkAnswer(ex, ua + " " + ex.unit).correct) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + ": верен отговор с единицата „" + ex.unit + "“ не се приема"); }
      }
    } catch (e) { bad++; if (bad <= 2) err(w, "пускане " + (i + 1) + " хвърли грешка: " + e.message); }
  }
  var uniq = Object.keys(seen).length;
  genStats[name] = uniq;
  if (bad > 2) err(w, "общо " + bad + " лоши задачи от " + GEN_RUNS + " пускания");
  if (!bad && uniq < 5) wrn(w, "само " + uniq + " различни задачи от " + GEN_RUNS + " пускания");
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
var ANCHOR_FILE = SUBJECT_FILE;
Object.keys(ANCHORS).forEach(function (id) {
  var file = ANCHOR_FILE[id.split(".")[0]];
  if (!skillIds[id] && dataFiles.indexOf(file) < 0) return wrn("котви", "липсва " + id + " (файлът " + file + " още го няма)");
  if (!skillIds[id]) return err("котви", "липсва задължителното умение " + id + " (трябва да е в " + file + ")");
  ANCHORS[id].forEach(function (p) {
    if ((skillIds[id].prereqs || []).indexOf(p) < 0) err("котви", id + " трябва да зависи от " + p);
  });
});

if (!Object.keys(skillIds).length) err("съдържание", "няма нито едно умение");

// ---- 6б. Обем и връзки между предметите (задачи за v0.2, раздел 11) ----
var cross = {};   // предмет → [„умение ← предпоставка“]
Object.keys(skillIds).forEach(function (id) {
  var s = skillIds[id];
  (s.prereqs || []).forEach(function (p) {
    if (skillIds[p] && skillIds[p].subject !== s.subject) (cross[s.subject] = cross[s.subject] || []).push(id + " ← " + p);
  });
});
Object.keys(subjIds).forEach(function (subj) {
  var f = SUBJECT_FILE[subj] || subj;
  var nUnits = Object.keys(unitIds).filter(function (k) { return unitIds[k].subject === subj; }).length;
  var nSkills = perSubject[subj] ? perSubject[subj].skills : 0;
  // v0.3: каталогът покрива всички класове — старите граници (3–4 раздела, 12–16 умения, 5.–10. клас) отпадат.
  if (subj !== "math" && nSkills >= 6 && (cross[subj] || []).length < 2) wrn(f, (cross[subj] || []).length + " връзки към други предмети (нужни са поне 2)");
});

// ---- 7. Двигателят върху реалното съдържание ----
try {
  var r = E.init();
  // r.errors повтарят проверките по-горе (граф) — не ги отпечатваме втори път.
  // Предпоставка към предмет, чийто файл още липсва, вече е предупреждение по-горе.
  if (r.errors.length && !errors.length) r.errors.forEach(function (m) {
    var pm = /несъществуваща предпоставка „([a-z]+)\./.exec(m);
    if (pm && SUBJECT_FILE[pm[1]] && dataFiles.indexOf(SUBJECT_FILE[pm[1]]) < 0) return;
    err("ядро", m);
  });
  var L = E.layout(null);
  if (L.nodes.length !== Object.keys(skillIds).length) err("ядро", "layout върна " + L.nodes.length + " възела вместо " + Object.keys(skillIds).length);
  Object.keys(skillIds).forEach(function (id) {
    if (skillIds[id].planned === true) {
      if (E.isPracticable && E.isPracticable(id)) err(where(id), "ядрото смята planned умението за упражнимо");
      return;
    }
    var ses = E.startPractice(id, 7, { seed: 1 });
    if (!ses.items.length) err(where(id), "не може да се направи упражнение (няма валидни задачи)");
  });
  E.getUnits().forEach(function (u) {
    if (!E.getSkills({ unitId: u.id }).length) return wrn((origin["u:" + u.id] || "?") + " › раздел " + u.id, "няма умения");
    var ready = E.getSkills({ unitId: u.id }).filter(function (s) { return s.planned !== true; });
    if (!ready.length) return;   // само planned — тест на раздела още няма
    var q = E.startQuiz(u.id, { seed: 2 });
    var need = ready.length * 2;
    if (q.items.length < need) wrn((origin["u:" + u.id] || "?") + " › раздел " + u.id, "тестът на раздела има " + q.items.length + " задачи вместо " + need + " (повтарящи се задачи?)");
  });
  E.getSubjects().forEach(function (sub) {
    var ch = E.startCourseChallenge(sub.id, { seed: 3 });
    var anyReady = E.getSkills({ subject: sub.id }).some(function (s) { return s.planned !== true; });
    if (!ch.items.length && anyReady) err("предмет " + sub.id, "предизвикателството за курса е празно");
    var Ls = E.layout(sub.id);
    var bad = false;
    Ls.nodes.forEach(function (a) { Ls.nodes.forEach(function (b) {
      if (a !== b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) bad = true;
    }); });
    if (bad) err("ядро", "layout(" + sub.id + ") има застъпени възли");
    E.grades(sub.id).forEach(function (g) {
      var hasReady = E.getSkills({ subject: sub.id, grade: g }).some(function (s) { return E.isPracticable(s.id); });
      var pl = E.startPlacement({ subject: sub.id, grade: g }, { seed: 4 });
      if (hasReady && !pl.items.length) err("ядро", "тестът за ниво за " + sub.id + ", " + g + ". клас е празен");
      if (pl.items.some(function (it) { return !E.isPracticable(it.skillId); })) err("ядро", "тестът за ниво за " + sub.id + ", " + g + ". клас съдържа planned умение");
      var mp = E.paths(sub.id, g)[0];
      var inPath = mp.chapters.reduce(function (n, c) { return n + c.skills.length; }, 0);
      if (inPath !== E.getSkills({ subject: sub.id, grade: g }).length) err("ядро", "пътят МОН за " + sub.id + ", " + g + ". клас не съдържа всички умения");
    });
    var cm = E.courseMastery(sub.id);
    var nReady = E.getSkills({ subject: sub.id }).filter(function (s) { return s.planned !== true; }).length;
    if (cm.percent !== 0 || cm.skills !== nReady) err("ядро", "courseMastery(" + sub.id + ") е неправилно в началото");
  });
} catch (e) { err("ядро", "грешка при пускане върху съдържанието: " + e.message); }

report();

function report() {
  errors = errors.filter(function (e, i) { return errors.indexOf(e) === i; });
  warnings = warnings.filter(function (e, i) { return warnings.indexOf(e) === i; });
  var allErrors = errors.length;
  if (FILTER) {
    // Филтър по предмет или по файл: „arts“ хваща и music, и art; „music“ хваща и arts.js.
    var toks = [FILTER].concat(FILE_SUBJECTS[FILTER + ".js"] || []);
    if (SUBJECT_FILE[FILTER]) toks.push(SUBJECT_FILE[FILTER].replace(/\.js$/, ""));
    var mine = function (m) {
      var l = m.toLowerCase();
      return toks.some(function (t) { return l.indexOf(t + ".js") >= 0 || l.indexOf(t + ".") >= 0 || l.indexOf(" " + t + ")") >= 0 || l.indexOf("(" + t + ")") >= 0 || l.indexOf("предмет " + t) >= 0 || l.indexOf("--subj-" + t) >= 0; });
    };
    errors = errors.filter(mine); warnings = warnings.filter(mine);
  }
  var names = SHORT;
  console.log("Корен — проверка на съдържанието");
  console.log("Файлове с данни: " + (dataFiles.length ? dataFiles.join(", ") : "няма"));
  console.log("");
  console.log("Предмет         Умения  Planned Задачи  С генератор");
  Object.keys(perSubject).sort(function (a, b) { var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1); }).forEach(function (k) {
    var p = perSubject[k];
    console.log(pad(names[k] || k, 16).slice(0, 16) + pad(String(p.skills), 8) + pad(String(p.planned || 0), 8) + pad(String(p.exercises), 8) + p.generators);
  });
  var nPlanned = Object.keys(perSubject).reduce(function (a, k) { return a + (perSubject[k].planned || 0); }, 0);
  console.log(pad("ОБЩО", 16) + pad(String(Object.keys(skillIds).length), 8) + pad(String(nPlanned), 8) + pad(String(totalEx), 8) + Object.keys(C.generators).length + " генератора");
  // С урок / планирани по предмет и клас
  if (typeof perGrade !== "undefined" && Object.keys(perGrade).length) {
    console.log("");
    console.log("С урок / планирани по клас:");
    var gl = "                "; for (var g = 1; g <= 12; g++) gl += pad(g + ".", 8);
    console.log(gl);
    Object.keys(perGrade).sort(function (a, b) { var ia = ORDER.indexOf(a), ib = ORDER.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib) || (a < b ? -1 : 1); }).forEach(function (k) {
      if (FILTER && !inFilter(k)) return;
      var line = pad(names[k] || k, 16).slice(0, 16);
      for (var g2 = 1; g2 <= 12; g2++) { var c = perGrade[k][g2]; line += pad(c ? c.ready + "/" + c.planned : "·", 8); }
      console.log(line);
    });
  }
  console.log("Раздели: " + Object.keys(unitIds).length);
  if (typeof extraSummary !== "undefined" && extraSummary) {
    console.log("v0.6: изпити " + extraSummary.papers + " (" + extraSummary.tasks + " задачи, несверени " + extraSummary.unverified + ") · видеа и статии " +
      extraSummary.resources + " за " + extraSummary.resSkills + " умения · 3D преживявания " + extraSummary.experiences);
  }
  if (typeof branchSummary !== "undefined" && branchSummary) {
    console.log("Клончета: " + (E.BRANCH_KINDS || []).map(function (k) { return k.title + " " + (branchSummary[k.id] || 0); }).join(" · "));
  }
  if (typeof cross !== "undefined") {
    var cs = Object.keys(cross).filter(function (k) { return !FILTER || inFilter(k); }).sort();
    if (cs.length) {
      console.log("Връзки към други предмети:");
      cs.forEach(function (k) { console.log("  " + pad(names[k] || k, 13) + cross[k].length + ": " + cross[k].join("; ")); });
    }
  }
  if (FILTER) console.log("Филтър: само съобщенията за „" + FILTER + "“ (" + allErrors + " грешки общо във всички предмети).");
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
  if (FILTER && allErrors) { console.log("Резултат: няма грешки за „" + FILTER + "“, но има " + allErrors + " в другите предмети."); process.exit(1); }
  console.log("Резултат: УСПЕХ — няма грешки.");
  process.exit(0);
}

// А-03: в 5.–12. клас мерните единици са с латиница (cm, kg, m/s, N, J…); в 1.–4. клас – с кирилица.
// БЕЛ и историята не се проверяват: там има „1 л. ед. ч.“, „10 ч.“ и години. Приетите текстови отговори може да са и с кирилица.
var CYR_UNIT = "мкм|мм|см|дм|км|нм|мкг|мг|кг|мл|кН|мН|Дж|кДж|МДж|мДж|Вт|кВт|МВт|кВт[.·]ч|Па|кПа|хПа|МПа|Хц|кХц|МХц|мА|мВ|кВ|Ом|кОм|Кл|мкКл|Тл|Вб|еВ|МеВ|ккал|ха|мин";
function cyrUnits(grade, subject, texts, unit) {
  if (!(+grade >= 5) || /^(bulgarian|history|music|philosophy)$/.test(subject)) return [];
  var out = [], end = "(?![а-яА-Яa-zA-Zѝ])", ab = "м|Н|В|А|К|л|ч(?!\\.)|т(?!\\.\\s?[а-я])";
  var num = new RegExp("\\d\\s?(?:" + CYR_UNIT + "|" + ab + ")(?:[²³]|\\d)?" + end), frac = new RegExp("(^|[^а-яА-Я])(?:" + CYR_UNIT + "|м|г|т|л|Н|В|А)[²³]?\\s?/\\s?(?:" + CYR_UNIT + "|м|с|ч|л|г|Кл)[²³]?" + end);
  texts.forEach(function (t) {
    var s = String(t == null ? "" : t).replace(/<[^>]*>/g, " "), m = num.exec(s) || frac.exec(s);
    if (m) out.push("мерна единица с кирилица („" + m[0].trim() + "“) в " + grade + ". клас: " + s.slice(Math.max(0, m.index - 30), m.index + 25));
  });
  if (unit && new RegExp("^(?:" + CYR_UNIT + "|м|г|т|л|с|ч|Н|В|А|К)[²³]?(?:/.*)?$").test(unit)) out.push("полето unit е с кирилица: „" + unit + "“");
  return out;
}
function hintNorm(t) { return String(t).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/−/g, "-").toLowerCase().replace(/[„“"'.!?…]/g, "").replace(/,(?=\s)/g, "").replace(/\s+/g, " ").trim(); }
function hintGives(e) {
  var a = e.type === "choice" ? [(e.choices || [])[e.answer]] : e.type === "text" ? [].concat(e.answer) : e.type === "number" ? [] : null;
  if (!a) return null;
  if (e.type === "number") [].concat(e.answer).forEach(function (x) { var c = String(x).replace(".", ","); a.push(c, c + " " + (e.unit || ""), c.replace(/\B(?=(\d{3})+(?!\d))/g, " ")); });
  a = a.map(function (x) { return hintNorm(x == null ? "" : x); }).filter(Boolean);
  return (e.hints || []).filter(function (h) { return a.indexOf(hintNorm(h)) >= 0; })[0] || null;
}
function exTexts(ex) { return ex ? [ex.prompt, ex.explanation].concat(ex.hints || [], ex.choices || []) : []; }

// Текст, който издава бъг в данните: undefined, NaN, null, [object Object].
function badText(ex) {
  var out = [];
  if (!ex || typeof ex !== "object") return out;
  var parts = [ex.prompt, ex.explanation, ex.unit].concat(ex.hints || [], ex.choices || [], ex.type === "text" ? [].concat(ex.answer) : []);
  parts.forEach(function (t) {
    if (t == null) return;
    var m = /\b(undefined|NaN|null)\b|\[object Object\]|Infinity/.exec(String(t));
    if (m) out.push("текстът съдържа „" + m[0] + "“: " + String(t).slice(0, 60));
  });
  function strip2(s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, ""); }
  // Г-12: изборите се разбъркват при показване, затова „Верни са първото и третото“ сочи друг отговор.
  if (ex.type === "choice" || ex.type === "multi") {
    var ORD = "(?:първ|втор|трет|четвърт|последн)", strip = function (s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, ""); };
    var bare = new RegExp("(?:^|[.!?] |вярн[а-я]+ (?:са|е) |верн[а-я]+ (?:са|е) |само |остава(?:т)? |сочи )" + ORD + "(?:(?:ото|ите|ият)\\s*(?:\\.|,\\s*" + ORD + "|и\\s+" + ORD + ")|(?:ото|ите)\\s+(?:са|е|не)\\s|(?:ите)\\s+(?:две|три)(?:\\.|\\s+(?:са|твърден|изречен|двойки|отговор))|(?:ото|ите)\\s+(?:изречени|твърдени|отговор))", "i");
    // Във въпроса има номерирани неща (две тела, изречения от цитат) → редът е от въпроса, а не от изборите.
    var numbered = new RegExp("(?:първ|втор|трет|последн)|“[^„]*„|\\. [А-Я].*“|: [а-я]", "i").test(strip(ex.prompt)) || /първ|втор/i.test((ex.choices || []).map(strip).join(" "));
    [ex.explanation].concat(ex.hints || []).forEach(function (t) { var m = bare.exec(strip(t)); if (m && !numbered && !/от двете|\bдвете части/.test(strip(t))) out.push("сочи избор по ред („" + m[0].trim() + "“), а изборите се разбъркват: " + strip(t).slice(0, 70)); });
  }
  // Г-19: и „Верни са 1, 3 и 4“, „Верни са първата, втората и…“, „последното твърдение“, „отговор 2“, „А)“ – каквото и да има във въпроса.
  if (ex.type === "choice" || ex.type === "multi") {
    var bareQ = strip2(ex.prompt), inQ = /(^|\s)([1-6]|[А-Га-г])\)|(^|\s)[1-6]\. /.test(bareQ);
    [ex.explanation].concat(ex.hints || []).forEach(function (t) {
      var s = strip2(t), O2 = "(?:първ|втор|трет|четвърт|пет|последн|предпоследн)(?:ото|ата|ите|ият|ия)";
      if ((new RegExp("(?:верн|вярн|грешн|правилн)[а-я]* (?:е|са) (?:само )?(?:твърдени[ея]та? )?(?:[1-6](?:, [1-6])* и [1-6](?![\\d,])|" + O2 + "(?=,| и |:|\\.|$))|(?:^|[^а-я])" + O2 + " (?:твърдени|отговор|вариант|избор)|(?:^|[^а-я])(?:твърдение|отговор|вариант|избор) (?:номер |№ ?)?(?:[1-6]|[А-Г])(?![а-яА-Я\\d,])|(?:^|[.!?] )" + O2 + " (?:е|са) (?:измислен|грешн|вярн|верн|невярн|неверн)", "i").test(s) || /(^|\s)[А-Г]\)/.test(s.replace(/\([^)]{2,}\)/g, ""))) && !inQ)
        out.push("сочи избор по номер, а изборите се разбъркват: " + s.slice(0, 80));
    });
  }
  if (ex.type === "number" && [].concat(ex.answer).some(function (a) { return typeof a === "number" && !isFinite(a); })) out.push("отговорът не е крайно число");
  if (ex.type === "number" && Array.isArray(ex.answer) && ex.answer.length > 1) {
    var tl = typeof ex.tolerance === "number" ? ex.tolerance : 0;
    ex.answer.forEach(function (a, i) { ex.answer.forEach(function (b, j) { if (i < j && Math.abs(a - b) <= tl) out.push("отговорите " + a + " и " + b + " се припокриват при tolerance " + tl + " — махнете единия"); }); });
  }
  return out;
}

// Най-близкото съществуващо id (за съобщенията „Може би …?“).
function closest(id) {
  var best = null, bd = 1e9;
  Object.keys(skillIds).forEach(function (k) {
    var d = lev(String(id), k);
    if (d < bd) { bd = d; best = k; }
  });
  return bd <= Math.max(3, Math.floor(String(id).length / 4)) ? best : null;
}
function lev(a, b) {
  var prev = [], cur, i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur = [i];
    for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}
// Предметът k попада ли във филтъра (по id на предмет или по име на файл)?
function inFilter(k) { return k === FILTER || SUBJECT_FILE[k] === FILTER + ".js" || FILTER.indexOf(k) === 0 || (FILE_SUBJECTS[FILTER + ".js"] || []).indexOf(k) >= 0; }
function isPlainObj(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
function pad(s, n) { s = String(s); while (s.length < n) s += " "; return s; }
