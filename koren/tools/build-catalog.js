#!/usr/bin/env node
/* Корен — каталог на уменията за бърз старт (v0.6.12).
 * Пускане:  node koren/tools/build-catalog.js           (пише docs/koren/data/catalog.js)
 *           node koren/tools/build-catalog.js --check   (само проверява дали каталогът е актуален; код 1, ако не е)
 * Каталогът съдържа предметите, разделите и уменията без уроци, задачи и генератори. index.html зарежда само него,
 * а файловете на предметите идват при нужда (K.loader в js/registry.js).
 * Пускай го след всяка промяна в id, заглавие, клас, раздел, ред, предпоставки или източник на умение. */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");
var crypto = require("crypto");

var ROOT = path.join(__dirname, "..", "..", "docs", "koren");
var OUT = path.join(ROOT, "data", "catalog.js");
// Файловете на предметите (в този ред се зареждат и сега). Другите data/*.js остават в index.html.
var FILES = ["math.js", "math-hs.js", "nature.js", "physics.js", "chemistry.js", "biology.js", "history.js", "bulgarian.js",
  "bulgarian-hs.js", "bulgarian-works7.js", "bulgarian-works7b.js", "bulgarian-works12.js", "bulgarian-works12b.js", "geography.js", "world.js", "society.js", "it.js", "tech.js", "philosophy.js", "arts.js"];
var HEAVY = { lesson: 1, exercises: 1, generator: 1 };

function build() {
  var store = {};
  var ls = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
  var ctx = { console: console, setTimeout: setTimeout, clearTimeout: clearTimeout, localStorage: ls, sessionStorage: ls, navigator: {} };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js", "registry.js"), "utf8"), ctx, { filename: "registry.js" });
  var K = ctx.KOREN, files = {}, hash = crypto.createHash("sha1");
  FILES.forEach(function (f) {
    var before = K.content.skills.length;
    var src = fs.readFileSync(path.join(ROOT, "data", f), "utf8");
    hash.update(src);
    vm.runInContext(src, ctx, { filename: f });
    K.content.skills.slice(before).forEach(function (s) {
      (files[s.subject] = files[s.subject] || []);
      if (files[s.subject].indexOf(f) < 0) files[s.subject].push(f);
    });
  });
  // v0.6.13: картинките (data/figures-*.js) идват с предметите на уменията, към които са.
  var bySkill = {};
  c0().skills.forEach(function (s) { bySkill[s.id] = s; });
  fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /^figures-[a-z0-9-]+\.js$/.test(f); }).sort().forEach(function (f) {
    var src = fs.readFileSync(path.join(ROOT, "data", f), "utf8");
    hash.update(src);
    var before = Object.keys(K.content.figureSkills || {}).length, fig = {};
    vm.runInContext(src, ctx, { filename: f });
    Object.keys(K.content.figures || {}).forEach(function (id) {
      var F = K.content.figures[id];
      if (fig[id] || F._file) return;
      F._file = f;
      (F.skills || []).forEach(function (x) {
        var sid = typeof x === "string" ? x : x && x.id, sk = bySkill[sid];
        if (!sk) throw new Error(f + ": картинката „" + id + "“ сочи непознато умение " + sid);
        (files[sk.subject] = files[sk.subject] || []);
        if (files[sk.subject].indexOf(f) < 0) files[sk.subject].push(f);
      });
    });
  });
  // v0.7.0: допълнителните задачи (data/tasks-*.js) идват с предметите на уменията си.
  fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /^tasks-[a-z0-9-]+\.js$/.test(f); }).sort().forEach(function (f) {
    var src = fs.readFileSync(path.join(ROOT, "data", f), "utf8"), rt = K.registerTasks, rg = K.registerTaskGenerator;
    hash.update(src);
    function note(id) {
      var sk = bySkill[id];
      if (!sk) throw new Error(f + ": непознато умение " + id);
      if (files[sk.subject].indexOf(f) < 0) files[sk.subject].push(f);
    }
    K.registerTasks = function (m) { Object.keys(m).forEach(note); rt(m); };
    K.registerTaskGenerator = function (id, n, fn) { note(id); rg(id, n, fn); };
    vm.runInContext(src, ctx, { filename: f });
    K.registerTasks = rt; K.registerTaskGenerator = rg;
  });
  function c0() { return K.content; }
  var c = K.content;
  var skills = c.skills.map(function (s) {
    var o = {};
    Object.keys(s).forEach(function (k) { if (!HEAVY[k]) o[k] = s[k]; });
    o.practicable = !s.planned && ((Array.isArray(s.exercises) && s.exercises.length > 0) || !!s.generator);
    o.hasLesson = Array.isArray(s.lesson) && s.lesson.length > 0;
    o.stub = true;
    return o;
  });
  var data = { files: files, subjects: c.subjects, units: c.units, skills: skills };
  return { data: data, v: hash.digest("hex").slice(0, 10) };
}

function render(b) {
  var d = b.data;
  return "/* Корен — каталог на уменията. Създаден от koren/tools/build-catalog.js – НЕ го пиши на ръка.\n" +
    "   Без уроци, задачи и генератори: те идват с файловете на предметите при нужда (K.loader в js/registry.js). */\n" +
    "(function (K) {\n" +
    "  K.catalogMode = true;\n" +
    "  K.catalog = { v: " + JSON.stringify(b.v) + ", files: " + JSON.stringify(d.files) + ", extra: [\"resources.js\"] };\n" +
    "  " + JSON.stringify(d.subjects) + ".forEach(K.registerSubject);\n" +
    "  K.registerUnits(" + JSON.stringify(d.units) + ");\n" +
    "  K.registerSkills(" + JSON.stringify(d.skills) + ");\n" +
    "})(window.KOREN);\n";
}

// Сравняваме само съдържанието (без v – той се мени при всяка нова задача).
function core(text) { return String(text).replace(/v: "[0-9a-f]+", /, ""); }

var b = build();
var out = render(b);
if (process.argv.indexOf("--check") >= 0) {
  var cur = fs.existsSync(OUT) ? fs.readFileSync(OUT, "utf8") : "";
  if (core(cur) !== core(out)) { console.log("Каталогът е стар: пусни node koren/tools/build-catalog.js"); process.exit(1); }
  console.log("Каталогът е актуален.");
} else {
  fs.writeFileSync(OUT, out);
  console.log("Записан " + path.relative(process.cwd(), OUT) + ": " + b.data.skills.length + " умения, " + Math.round(out.length / 1024) + " KB.");
}
