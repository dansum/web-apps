#!/usr/bin/env node
/* Корен — сменя само обясненията на готови задачи.
 *   node koren/tools/set-explanations.js --export файл[,файл] [--from 9 --to 12] > задачи.jsonl   (само празните обяснения)
 *   node koren/tools/set-explanations.js --check поправки.jsonl    (проверява, не пише)
 *   node koren/tools/set-explanations.js --apply поправки.jsonl    (пише; после сверява, че нищо друго не е променено)
 * Ред в поправките: {"id":"math.g9.x","n":3,"key":"...","explanation":"..."}; id, n и key се преписват от --export. */
"use strict";
var fs = require("fs"), path = require("path"), cp = require("child_process"), crypto = require("crypto");
var R = require("./explain-report.js"), A = process.argv.slice(2), byId = {}; R.K.content.skills.forEach(function (s) { byId[s.id] = s; });
function opt(n, d) { var i = A.indexOf(n); return i >= 0 ? A[i + 1] : d; }
function key(e) { return crypto.createHash("md5").update(JSON.stringify([e.type, e.prompt, e.choices, e.answer])).digest("hex").slice(0, 8); }
function snap() { return R.K.content.skills.map(function (s) { return [s.id, s.lesson, (s.exercises || []).map(function (e) { return JSON.stringify(e); })]; }); }
if (A[0] === "--snap") { fs.writeSync(1, ""); fs.writeFileSync(A[1], JSON.stringify(snap())); process.exit(0); }
if (A[0] === "--export") {
  var files = A[1].split(","), lo = +opt("--from", 1), hi = +opt("--to", 12);
  R.K.content.skills.forEach(function (s) { if (s.grade < lo || s.grade > hi) return; (s.exercises || []).forEach(function (e, i) {
    if (e.type === "generated" || files.indexOf(R.efrom.get(e)) < 0 || !R.hollow(e)) return;
    console.log(JSON.stringify({ id: s.id, n: i + 1, key: key(e), grade: s.grade, skill: s.title, type: e.type, prompt: e.prompt, choices: e.choices, correct: R.answers(e), unit: e.unit, hints: e.hints, old: e.explanation })); }); });
  process.exit(0);
}
var apply = A[0] === "--apply", err = [], jobs = {}, seen = {}, ok = 0, skip = 0;
A.slice(1).forEach(function (pf) { fs.readFileSync(pf, "utf8").split("\n").forEach(function (line, li) {
  if (!line.trim()) return; var where = path.basename(pf) + ":" + (li + 1), r; try { r = JSON.parse(line); } catch (x) { return err.push(where + " не е JSON"); }
  var s = byId[r.id], e = s && s.exercises[r.n - 1]; where += " " + r.id + " #" + r.n;
  if (!e) return err.push(where + " няма такава задача"); if (key(e) !== r.key) return err.push(where + " key не съвпада (друга задача)");
  if (seen[r.id + "#" + r.n]) return err.push(where + " се повтаря"); seen[r.id + "#" + r.n] = 1;
  var x = String(r.explanation || "").trim(), plain = x.replace(/<[^>]*>/g, "");
  if (x === e.explanation) { skip++; return; }
  if (plain.length < 12) return err.push(where + " твърде кратко"); if (plain.length > 260) return err.push(where + " твърде дълго (" + plain.length + " знака, до 260)");
  if (/["”“](?=[а-я]|$)/i.test("") || /"/.test(plain)) return err.push(where + " прави кавички; ползвай „…“");
  if (/(първи|втори|трети|четвърти|последни)ят? (отговор|избор)|отговор [АБВГ]\b|[^а-я]по-горе|по-долу/i.test(plain)) return err.push(where + " сочи реда на изборите");
  var bad = (x.match(/<\/?([a-z]+)[^>]*>/g) || []).filter(function (t) { return !/^<\/?(b|i|sub|sup)>$/.test(t); }); if (bad.length) return err.push(where + " непозволен таг " + bad[0]);
  ["b", "i", "sub", "sup"].forEach(function (t) { if (x.split("<" + t + ">").length !== x.split("</" + t + ">").length) err.push(where + " незатворен <" + t + ">"); });
  if (R.hollow(Object.assign({}, e, { explanation: x }))) return err.push(where + " пак само повтаря отговора");
  (jobs[R.efrom.get(e)] = jobs[R.efrom.get(e)] || []).push({ e: e, x: x, where: where });
}); });
function lits(s) { var j = JSON.stringify(s); return [j, j.replace(/\u00a0/g, "\\u00a0"), "'" + s.replace(/'/g, "\\'") + "'"]; }
var out = {};
Object.keys(jobs).forEach(function (f) {
  var p = path.join(R.DATA, f), src = fs.readFileSync(p, "utf8"), edits = [];
  jobs[f].forEach(function (j) {
    var pl = lits(j.e.prompt), ol = lits(String(j.e.explanation)), hits = [];
    pl.forEach(function (q) { var a = -1; while ((a = src.indexOf(q, a + 1)) >= 0) { var from = a + q.length, best = null;
      var lim = src.slice(from, from + 6000), cut = lim.search(/\n\s*(?:C|M|T|N|cho|num|txt|choice|multi|text|number|c|m|t|n)\("|\bprompt:/); if (cut > 0) lim = lim.slice(0, cut);
      ol.forEach(function (o) { var b = lim.lastIndexOf(o); if (b >= 0 && (!best || b > best[0])) best = [b, o.length]; });
      if (best && !hits.some(function (h) { return h[0] === from + best[0]; })) hits.push([from + best[0], best[1]]); } });
    hits = hits.filter(function (h) { return !edits.some(function (d) { return d[0] === h[0]; }); });
    if (!hits.length) return err.push(j.where + " не намирам текста в " + f + " (правена с код) – отбележи го в бележките");
    if (hits.length > 1) return err.push(j.where + " среща се " + hits.length + " пъти в " + f + " – отбележи го в бележките");
    edits.push([hits[0][0], hits[0][1], JSON.stringify(j.x)]); ok++;
  });
  edits.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (d) { src = src.slice(0, d[0]) + d[2] + src.slice(d[0] + d[1]); }); out[f] = src;
});
console.log("Готови за смяна: " + ok + " · без промяна: " + skip + " · проблеми: " + err.length); if (err.length) console.log(err.join("\n"));
if (!apply) process.exit(err.length ? 1 : 0);
// Записваме и сверяваме в нов процес: сменени са само обясненията от списъка.
var before = snap(), want = {}, old = {}; Object.keys(jobs).forEach(function (f) { jobs[f].forEach(function (j) { want[j.where.split(" ").slice(1).join(" ")] = j.x; }); });
Object.keys(out).forEach(function (f) { var p = path.join(R.DATA, f); old[f] = fs.readFileSync(p, "utf8"); fs.writeFileSync(p, out[f]); });
var tmp = path.join(require("os").tmpdir(), "koren-snap-" + process.pid + ".json"), wrong = [];
try { cp.execFileSync(process.execPath, [__filename, "--snap", tmp]); var after = JSON.parse(fs.readFileSync(tmp, "utf8")); fs.unlinkSync(tmp);
  before = JSON.parse(JSON.stringify(before)); if (after.length !== before.length) wrong.push("брой умения");
  before.forEach(function (b, i) { var a = after[i]; if (a[0] !== b[0] || JSON.stringify(a[1]) !== JSON.stringify(b[1]) || a[2].length !== b[2].length) return wrong.push(b[0]);
    b[2].forEach(function (s, k) { var w = b[0] + " #" + (k + 1), o = JSON.parse(s); if (want[w] && !err.some(function (x) { return x.indexOf(w + " ") >= 0; })) o.explanation = want[w]; if (JSON.stringify(o) !== a[2][k]) wrong.push(w); }); });
} catch (x) { wrong.push(String(x.message).slice(0, 300)); }
if (wrong.length) { Object.keys(old).forEach(function (f) { fs.writeFileSync(path.join(R.DATA, f), old[f]); }); console.log("ВЪРНАТО: променено е и друго:\n" + wrong.slice(0, 20).join("\n")); process.exit(1); }
console.log("УСПЕХ: сменени " + ok + " обяснения, друго не е променено.");
