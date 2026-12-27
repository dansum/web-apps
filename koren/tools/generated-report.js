#!/usr/bin/env node
/* Корен — отчет за съставените задачи (генераторите): колко обяснения само повтарят отговора.
 * Пускане: node koren/tools/generated-report.js [файл.js | генератор] [--n 80] [--list] [--from 1] [--to 12] [--min 5] [--json]
 * --min: показва само генераторите с поне толкова процента празни обяснения. Случайните числа са с постоянно начало, затова резултатът се повтаря. */
"use strict";
var fs = require("fs"), path = require("path"), R = require("./explain-report.js"), K = R.K, A = process.argv.slice(2);
function opt(n, d) { var i = A.indexOf(n); return i >= 0 ? +A[i + 1] : d; }
var N = opt("--n", 80), FROM = opt("--from", 1), TO = opt("--to", 12), MIN = opt("--min", 5), LIST = A.indexOf("--list") >= 0, JSON_OUT = A.indexOf("--json") >= 0;
var arg = A.filter(function (a, i) { return a[0] !== "-" && !(/^--(n|from|to|min)$/.test(A[i - 1] || "")); })[0];
var G = K.content.generators, src = {};
fs.readdirSync(R.DATA).filter(function (f) { return /\.js$/.test(f) && !/^catalog/.test(f); }).forEach(function (f) { src[f] = fs.readFileSync(path.join(R.DATA, f), "utf8"); });
function fileOf(g) { return Object.keys(src).filter(function (f) { return src[f].indexOf('"' + g + '"') >= 0 && new RegExp('(?:G|gen|registerGenerator|registerTaskGenerator|pf|hsGen)?\\([^\\n]{0,80}"' + g + '"\\s*,').test(src[f]); })[0] || ""; }
var use = {};
K.content.skills.forEach(function (s) { [].concat(s.generators || [], s.generator || []).forEach(function (g) { g = typeof g === "string" ? g : (g && g.name) || ""; if (g) (use[g] = use[g] || []).push(s); }); });
// „mix:умение“ редува няколко генератора – имената им са в parts.
Object.keys(use).forEach(function (m) { (function walk(n) { ((G[n] || {}).parts || []).forEach(function (g) { use[g] = (use[g] || []).concat(use[m]); walk(g); }); })(m); });
var rows = [], tot = [0, 0];
Object.keys(G).filter(function (g) { return typeof G[g] === "function" && !/^mix:/.test(g); }).forEach(function (g) {
  var sk = use[g] || [], gr = sk.map(function (s) { return +s.grade; }), lo = Math.min.apply(null, gr), f = fileOf(g);
  if (arg && f !== arg && g !== arg) return;
  if (gr.length && (lo > TO || Math.max.apply(null, gr) < FROM)) return;
  var x = 12345, rng = function () { x = (x * 48271) % 2147483647; return x / 2147483647; }, seen = {}, all = 0, bad = 0, calc = 0, ex = [], i, e, err = "";
  for (i = 0; i < N; i++) { try { e = G[g](rng); } catch (z) { err = z.message; break; } if (!e || !e.prompt) continue; all++; if (A.indexOf("--dump") >= 0) console.log(JSON.stringify([g, i, e.type, e.prompt, e.answer, e.choices || null, e.unit || null, e.tolerance || null, e.hints || null, e.explanation])); if (e.explanation && /\d/.test(e.explanation) && K.isBareExplanation(e.explanation) && !K.explanationRule(e)) calc++; if (R.hollow(e)) { bad++; if (!seen[e.prompt]) { seen[e.prompt] = 1; ex.push(e); } } }
  tot[0]++; if (bad) tot[1]++;
  rows.push({ g: g, f: f, lo: gr.length ? lo : 0, skills: sk.map(function (s) { return s.id; }), all: all, bad: bad, calc: calc, pct: all ? Math.round(100 * bad / all) : 0, ex: ex, err: err });
});
// --dump: всяка съставена задача на свой ред – за сравнение преди и след промяна (вж. generated-compare.js).
if (A.indexOf("--dump") >= 0) return;
rows.sort(function (a, b) { return a.f < b.f ? -1 : a.f > b.f ? 1 : b.pct - a.pct; });
if (JSON_OUT) { console.log(JSON.stringify(rows.map(function (r) { return { g: r.g, f: r.f, lo: r.lo, skills: r.skills, pct: r.pct, ex: r.ex.slice(0, 4).map(function (e) { return e.prompt + " => " + e.explanation; }) }; }))); return; }
var per = {};
rows.forEach(function (r) {
  var p = per[r.f] = per[r.f] || [0, 0, 0]; p[0]++; if (r.pct >= MIN) p[1]++; if (r.pct >= 50) p[2]++;
  if (r.err) console.log("ГРЕШКА", r.g, r.err);
  if (LIST && r.pct >= MIN) r.ex.slice(0, 3).forEach(function (e, i) { console.log(i ? "      " : [r.f, r.lo + " кл.", r.g, r.pct + " %"].join(" | "), "\n      " + String(e.prompt).replace(/<svg[\s\S]*?<\/svg>/g, "[схема]").replace(/\s+/g, " ").slice(0, 170), "\n      ⇒ " + e.explanation); });
});
console.log("файл | генератори | с празни обяснения (≥ " + MIN + " %) | повечето празни (≥ 50 %)");
Object.keys(per).sort().forEach(function (f) { console.log([f || "?"].concat(per[f]).join(" | ")); });
console.log("ОБЩО генератори: " + rows.length + "; с празни (≥ " + MIN + " %): " + rows.filter(function (r) { return r.pct >= MIN; }).length + "; без нито едно празно: " + rows.filter(function (r) { return !r.bad; }).length);
// само сметка („32 : 4 = 8.“), без правило, формула или причина – кандидати за преглед на око
var cs = rows.filter(function (r) { return r.calc > r.all * 0.05; });
console.log("Само сметка без думи: " + cs.length + (LIST ? "\n  " + cs.map(function (r) { return r.g; }).join(", ") : ""));
