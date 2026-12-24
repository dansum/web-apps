#!/usr/bin/env node
/* Корен — отчет за обясненията, които само повтарят отговора (не спира нищо, само брои).
 * Пускане: node koren/tools/explain-report.js [файл.js | предмет | умение] [--list] [--from 9] [--to 12]
 * Обяснението е „празно“, когато извън думите на верния отговор и на условието в него има под 2 нови смислени думи
 * и няма сметка или формула (=, →, <, >) с нещо повече от самия отговор. */
"use strict";
(function () {
var fs = require("fs"), path = require("path"), vm = require("vm");
var DATA = path.join(__dirname, "..", "..", "docs", "koren", "data"), JS = path.join(DATA, "..", "js"), A = require.main === module ? process.argv.slice(2) : [];
function opt(n, d) { var i = A.indexOf(n); return i >= 0 ? +A[i + 1] : d; }
var LIST = A.indexOf("--list") >= 0, FROM = opt("--from", 1), TO = opt("--to", 12), arg = A.filter(function (a) { return a[0] !== "-" && /[a-z]/.test(a); })[0];
var ctx = { console: console, setTimeout: setTimeout }; ctx.window = ctx; ctx.localStorage = { getItem: function () { return null; }, setItem: function () {}, removeItem: function () {} };
vm.createContext(ctx);
var K, from = {}, efrom = new Map(), run = function (f) { vm.runInContext(fs.readFileSync(f, "utf8"), ctx, { filename: f }); };
run(path.join(JS, "registry.js")); K = ctx.KOREN;
var all = fs.readdirSync(DATA).filter(function (f) { return /\.js$/.test(f) && !/^(catalog|figures|exams|branches|resources|rewards|experiences|textbooks)/.test(f); });
function mark(f) { K.content.skills.forEach(function (s) { if (!from[s.id]) from[s.id] = f; (s.exercises || []).forEach(function (e) { if (!efrom.has(e)) efrom.set(e, f); }); }); }
all.filter(function (f) { return !/^tasks-/.test(f); }).sort(function (a, b) { return a.length - b.length || (a < b ? -1 : 1); }).concat(all.filter(function (f) { return /^tasks-/.test(f); }).sort()).forEach(function (f) { run(path.join(DATA, f)); mark(f); });
var STOP = /^(това|този|тази|тези|онова|което|който|която|които|защото|затова|така|също|само|всеки|всяка|всяко|всички|отговорът|отговор|верният|вярно|вярното|верен|нарича|нарича|наричат|казва|значи|през|след|преди|като|както|когато|къде|кога|една|един|едно|едни|най|при|със|във|без|над|под|пред|има|няма|беше|бяха|били|била|било|може|трябва|техен|негов|неговата|неговият|нейният|нейната|техните)$/;
function txt(s) { return String(s == null ? "" : s).replace(/<[^>]*>/g, " ").replace(/&[a-z]+;/g, " ").toLowerCase(); }
function words(s) { return (txt(s).match(/[a-zа-яѝ]+|\d+(?:[.,]\d+)?/g) || []).filter(function (w) { return (/\d/.test(w) || w.length > 2) && !STOP.test(w); }); }
function stem(w) { return /\d/.test(w) ? w : w.slice(0, Math.max(3, Math.min(5, w.length - 1))); }
function answers(e) { if (e.type === "choice") return [e.choices[e.answer]]; if (e.type === "multi") return [].concat(e.answer).map(function (i) { return e.choices[i]; }); if (e.type === "order") return e.items || e.choices || []; return [].concat(e.answer); }
function hollow(e) {
  var x = txt(e.explanation).trim(); if (!x) return "няма";
  var known = {}; answers(e).concat([e.prompt, e.unit]).forEach(function (a) { words(a).forEach(function (w) { known[stem(w)] = 1; }); });
  var fresh = {}; words(x).forEach(function (w) { if (!known[stem(w)]) fresh[stem(w)] = 1; });
  var n = Object.keys(fresh).length; if (n >= 2) return "";
  if (/[=→<>≈·:⇒√]\s*\S/.test(x.replace(/&lt;/g, "<")) && (n >= 1 || (x.match(/[=→≈·⇒+−]/g) || []).length >= 2)) return "";
  return "празно";
}
module.exports = { K: K, efrom: efrom, hollow: hollow, answers: answers, DATA: DATA };
if (require.main !== module) return;
var T = {}, rows = [];
K.content.skills.forEach(function (s) {
  if (s.grade < FROM || s.grade > TO) return;
  (s.exercises || []).forEach(function (e, i) {
    if (e.type === "generated") return; var f = efrom.get(e); if (arg && f !== arg && s.subject !== arg && s.id !== arg) return;
    var t = T[f] || (T[f] = { all: 0, bad: 0, sk: {} }), h = hollow(e); t.all++;
    if (h) { t.bad++; t.sk[s.id] = 1; rows.push([f, s.id, "#" + (i + 1), e.type, txt(e.prompt).replace(/\s+/g, " ").trim(), "ОТГ: " + answers(e).map(txt).join(" | "), "ОБЯСН: " + txt(e.explanation).replace(/\s+/g, " ").trim()].join(" ¦ ")); }
  });
});
var S = [0, 0]; console.log("файл | задачи | празни обяснения | % | умения");
Object.keys(T).sort().forEach(function (f) { var t = T[f]; S[0] += t.all; S[1] += t.bad; console.log([f, t.all, t.bad, Math.round(100 * t.bad / t.all), Object.keys(t.sk).length].join(" | ")); });
console.log(["ОБЩО", S[0], S[1], S[0] ? Math.round(100 * S[1] / S[0]) : 0].join(" | ")); if (LIST) console.log("\n" + rows.join("\n"));
})();
