#!/usr/bin/env node
/* Корен — отчет за качеството на задачите (не спира нищо, само брои).
 * Пускане: node koren/tools/quality-report.js [файл.js | предмет] [--list]
 * Брои: умения с под 9 готови (или --min N) задачи и без генератор; подсказки, които съдържат отговора;
 * задачи с избор, в които верният отговор е единствен най-дълъг; задачи с картинка. */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var DATA = path.join(__dirname, "..", "..", "docs", "koren", "data"), JS = path.join(DATA, "..", "js");
var arg = process.argv.slice(2).filter(function (a) { return /[a-z]/.test(a) && a[0] !== "-"; })[0], LIST = process.argv.indexOf("--list") > 0;
var mi = process.argv.indexOf("--min"), MIN = mi > 0 ? +process.argv[mi + 1] : 9;
var ctx = { console: console, setTimeout: setTimeout }; ctx.window = ctx; ctx.localStorage = { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };
vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(JS, "registry.js"), "utf8"), ctx);
var from = {}, K = ctx.KOREN;
fs.readdirSync(DATA).filter(function (f) { return /\.js$/.test(f) && !/^(catalog|figures|tasks-|exams|branches|resources|rewards|experiences|textbooks)/.test(f); })
  .sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); }).forEach(function (f) {
    var n = K.content.skills.length; vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), ctx, { filename: f });
    K.content.skills.slice(n).forEach(function (s) { from[s.id] = f; });
  });
// Допълнителните задачи (tasks-*.js) се броят към файла на умението.
fs.readdirSync(DATA).filter(function (f) { return /^tasks-/.test(f); }).sort().forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(DATA, f), "utf8"), ctx, { filename: f }); });
function norm(s) { return String(s).replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim().toLowerCase(); }
function leak(ex, h) { // подсказка, която съдържа целия отговор
  var a = ex.type === "choice" ? [ex.choices[ex.answer]] : [].concat(ex.answer); h = " " + norm(h).replace(/[„“".,;:!?()]/g, " ").replace(/\s+/g, " ") + " ";
  return a.some(function (x) { x = norm(x).replace(/[„“".,;:!?()]/g, " ").replace(/\s+/g, " ").trim(); return x.length > 0 && !(x.length < 2 && !/\d/.test(x)) && h.indexOf(" " + x + " ") >= 0; });
}
var T = {}, lists = { few: [], hint: [], long: [] };
K.content.skills.forEach(function (s) {
  var f = from[s.id]; if (arg && f !== arg && s.subject !== arg) return;
  var t = T[f] || (T[f] = { skills: 0, few: 0, tasks: 0, choice: 0, longest: 0, shortest: 0, over60: 0, hint: 0, fig: 0 }), ex = s.exercises || [], ch = 0, lo = 0, sh = 0;
  t.skills++; t.tasks += ex.length;
  if (!s.generator && !(s.generators || []).length && ex.length < MIN && !ex.some(function (e) { return e.type === "generated" || e.generator; })) { t.few++; lists.few.push(s.id + " (" + ex.length + ")"); }
  ex.forEach(function (e, i) {
    if (e.fig) t.fig++;
    if (e.type === "choice" && e.choices) {
      ch++; var L = e.choices.map(function (c) { return norm(c).length; }), m = L[e.answer];
      if (L.every(function (l, k) { return k === e.answer || l < m; })) { lo++; }
      if (L.every(function (l, k) { return k === e.answer || l > m; })) sh++;
    }
    if (e.type !== "order" && e.type !== "multi" && (e.hints || []).some(function (h) { return leak(e, h); })) { t.hint++; lists.hint.push(s.id + " #" + (i + 1)); }
  });
  t.choice += ch; t.longest += lo; t.shortest += sh;
  if (ch >= 4 && lo / ch >= 0.6) { t.over60++; lists.long.push(s.id + " (" + lo + "/" + ch + ")"); }
});
console.log("файл | умения | под " + MIN + " задачи без генератор | задачи | с избор | верният най-дълъг % | верният най-къс % | умения ≥60 % | подсказка с отговора | с картинка");
var S = null; Object.keys(T).sort().forEach(function (f) { var t = T[f]; if (!S) S = {}; for (var k in t) S[k] = (S[k] || 0) + t[k];
  console.log([f, t.skills, t.few, t.tasks, t.choice, t.choice ? Math.round(100 * t.longest / t.choice) : 0, t.choice ? Math.round(100 * t.shortest / t.choice) : 0, t.over60, t.hint, t.fig].join(" | ")); });
if (S) console.log(["ОБЩО", S.skills, S.few, S.tasks, S.choice, Math.round(100 * S.longest / S.choice), Math.round(100 * S.shortest / S.choice), S.over60, S.hint, S.fig].join(" | "));
if (LIST) { console.log("\nПод " + MIN + " задачи:\n" + lists.few.join("\n")); console.log("\nВерният най-дълъг в ≥60 %:\n" + lists.long.join("\n")); console.log("\nПодсказка с отговора:\n" + lists.hint.join("\n")); }
