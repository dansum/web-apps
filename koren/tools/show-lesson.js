#!/usr/bin/env node
/* Корен — показва урока на умение (номерата на блоковете са за полето after в data/figures-*.js).
 * node koren/tools/show-lesson.js <id на умение>      – урокът
 * node koren/tools/show-lesson.js --find "дума|друга"  – умения, в чието заглавие има думата */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..", "..", "docs", "koren");
var ctx = { console: console, navigator: {}, setTimeout: setTimeout };
var st = {}; ctx.localStorage = ctx.sessionStorage = { getItem: function (k) { return st[k] || null; }, setItem: function (k, v) { st[k] = v; }, removeItem: function (k) { delete st[k]; } };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "js", "registry.js"), "utf8"), ctx);
["math.js", "math-hs.js", "nature.js", "physics.js", "chemistry.js", "biology.js", "history.js", "bulgarian.js", "bulgarian-hs.js", "bulgarian-works7.js", "bulgarian-works7b.js", "bulgarian-works12.js", "bulgarian-works12b.js", 
  "geography.js", "world.js", "society.js", "it.js", "tech.js", "philosophy.js", "arts.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(path.join(ROOT, "data", f), "utf8"), ctx, { filename: f });
});
var S = ctx.KOREN.content.skills, a = process.argv[2], b = process.argv[3];
function strip(h) { return String(h || "").replace(/<br\s*\/?>/g, "\n").replace(/<\/(p|li|tr)>/g, "\n").replace(/<[^>]+>/g, "").replace(/\n{2,}/g, "\n").trim(); }
if (a === "--find") {
  var re = new RegExp(b, "i");
  S.filter(function (s) { return re.test(s.title) || re.test(s.id); }).forEach(function (s) { console.log(s.id + " | " + s.subject + " " + s.grade + " кл. | " + s.title + " | блокове: " + (s.lesson || []).length); });
} else {
  var s = S.filter(function (x) { return x.id === a; })[0];
  if (!s) { console.log("Няма такова умение."); process.exit(1); }
  console.log(s.title + " (" + s.subject + ", " + s.grade + " клас)\n" + (s.summary || ""));
  (s.lesson || []).forEach(function (bl, i) { console.log("\n[блок " + i + " · " + (bl.type || "text") + "]\n" + strip(bl.html)); });
}
