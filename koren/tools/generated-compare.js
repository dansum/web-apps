#!/usr/bin/env node
/* Корен — сравнява съставените задачи преди и след промяна. Обясненията може да са различни, условията и отговорите – не.
 * 1) node koren/tools/generated-report.js [файл.js] --n 60 --dump > преди.txt   2) промяната   3) същото > след.txt
 * 4) node koren/tools/generated-compare.js преди.txt след.txt */
"use strict";
var fs = require("fs"), N = ["генератор", "номер", "вид", "условие", "отговор", "избори", "мярка", "допуск", "подсказки", "обяснение"];
function load(f) { var m = {}; fs.readFileSync(f, "utf8").split("\n").forEach(function (l) { if (l[0] !== "[") return; var r = JSON.parse(l); m[r[0] + "#" + r[1]] = r; }); return m; }
var a = load(process.argv[2]), b = load(process.argv[3]), bad = {}, hints = {}, expl = 0, n = 0;
Object.keys(a).forEach(function (k) {
  n++; if (!b[k]) { (bad[a[k][0]] = bad[a[k][0]] || []).push(k + ": липсва"); return; }
  for (var i = 2; i < 10; i++) if (JSON.stringify(a[k][i]) !== JSON.stringify(b[k][i])) {
    if (i === 9) expl++; else if (i === 8) hints[a[k][0]] = 1; else (bad[a[k][0]] = bad[a[k][0]] || []).push(k + " " + N[i] + ": " + JSON.stringify(a[k][i]).slice(0, 110) + " → " + JSON.stringify(b[k][i]).slice(0, 110));
  }
});
Object.keys(bad).forEach(function (g) { console.log("✗ " + bad[g].length + " разлики – " + bad[g][0]); });
console.log(n + " задачи: сменени обяснения " + expl + "; сменени подсказки в: " + (Object.keys(hints).join(", ") || "–") + "; други разлики в генератори: " + Object.keys(bad).length);
process.exit(Object.keys(bad).length ? 1 : 0);
