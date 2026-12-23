#!/usr/bin/env node
/* Корен — проверки за каталога и зареждането при нужда (v0.6.12).
 *   node koren/tools/catalog-selftest.js
 * 1) зарежда registry + engine + catalog.js: уменията са „празни“, но се упражняват според каталога;
 * 2) после зарежда файла на всеки предмет: същите обекти се допълват, броят не се мени, всичко съвпада с пълното зареждане. */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..", "..", "docs", "koren");
var pass = 0, fail = 0;
function ok(c, m) { if (c) pass++; else { fail++; console.log("НЕ МИНА: " + m); } }
function ctx() {
  var store = {}, ls = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
  var c = { console: { log: function () {}, warn: function () {}, error: function () {} }, setTimeout: setTimeout, clearTimeout: clearTimeout, localStorage: ls, sessionStorage: ls, navigator: {} };
  c.window = c; c.self = c; vm.createContext(c); return c;
}
function run(c, f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), c, { filename: f }); }

// Пълно зареждане (както в проверките)
var full = ctx();
run(full, "js/registry.js"); run(full, "js/engine.js");
var FILES = ["math.js", "math-hs.js", "nature.js", "physics.js", "chemistry.js", "biology.js", "history.js", "bulgarian.js",
  "bulgarian-hs.js", "bulgarian-works7.js", "bulgarian-works7b.js", "bulgarian-works12.js", "bulgarian-works12b.js", "geography.js", "world.js", "society.js", "it.js", "tech.js", "philosophy.js", "arts.js"];
FILES = FILES.concat(fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /^tasks-[a-z0-9-]+\.js$/.test(f); }).sort());
FILES.forEach(function (f) { run(full, "data/" + f); });
var FE = full.KOREN.engine;

// С каталог
var cat = ctx();
run(cat, "js/registry.js"); run(cat, "js/engine.js"); run(cat, "data/catalog.js");
var K = cat.KOREN, E = K.engine;
ok(K.catalogMode === true && K.loader.active(), "каталогът включва зареждане при нужда");
ok(E.getSkills().length === FE.getSkills().length, "същият брой умения: " + E.getSkills().length + " / " + FE.getSkills().length);
ok(E.getUnits().length === FE.getUnits().length && E.getSubjects().length === FE.getSubjects().length, "същите раздели и предмети");
ok(!K.loader.allLoaded(), "в началото предметите не са заредени");
var sample = E.getSkills()[0];
ok(sample.stub === true && !sample.exercises && !sample.lesson, "уменията от каталога са без задачи и уроци");
var diff = FE.getSkills().filter(function (s) { return E.isPracticable(s.id) !== FE.isPracticable(s.id); });
ok(!diff.length, "„може да се упражнява“ съвпада с пълното зареждане (" + diff.length + " разлики)");
var order = E.getSkills().map(function (s) { return s.id; }).join(",") === FE.getSkills().map(function (s) { return s.id; }).join(",");
ok(order, "същият ред на уменията");
var files = K.catalog.files;
FE.getSubjects().forEach(function (s) { ok(Array.isArray(files[s.id]) && files[s.id].length > 0, "предметът " + s.id + " има файл в каталога"); });

// Зареждаме файловете на предметите един по един
var before = {}; E.getSkills().forEach(function (s) { before[s.id] = s; });
var n0 = K.content.skills.length;
FILES.forEach(function (f) { run(cat, "data/" + f); });
ok(K.content.skills.length === n0, "след зареждане няма двойни умения (" + K.content.skills.length + ")");
var same = E.getSkills().every(function (s) { return before[s.id] === s; });
ok(same, "същите обекти се допълват (връзките не се губят)");
var mismatch = FE.getSkills().filter(function (s) {
  var c = E.getSkill(s.id);
  return !c || c.stub !== false || JSON.stringify(c.exercises || []) !== JSON.stringify(s.exercises || []) ||
    JSON.stringify(c.lesson || []) !== JSON.stringify(s.lesson || []) || (c.generator || null) !== (s.generator || null);
});
ok(!mismatch.length, "уроците, задачите и генераторите съвпадат (" + mismatch.length + " разлики, напр. " + (mismatch[0] && mismatch[0].id) + ")");
ok(Object.keys(K.content.generators).length === Object.keys(full.KOREN.content.generators).length, "всички генератори са регистрирани");
var s0 = E.getSkills().filter(function (s) { return E.isPracticable(s.id); })[0];
var ses = E.startPractice(s0.id, 5);
ok(ses && ses.items && ses.items.length > 0, "упражнение след зареждане: " + (ses && ses.items && ses.items.length) + " задачи");

console.log((fail ? "НЕУСПЕХ" : "УСПЕХ") + ": " + pass + " проверки минаха, " + fail + " не минаха.");
process.exit(fail ? 1 : 0);
