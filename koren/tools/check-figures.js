#!/usr/bin/env node
/* Корен — проверка на картинките в уроците (docs/koren/data/figures-*.js), v0.6.13.
 * Пускане:  node koren/tools/check-figures.js            – проверява всички
 *           node koren/tools/check-figures.js --png DIR [част от id] – и снима всяка картинка в DIR/<id>.png (390 px, с Playwright)
 * Правила:
 *  - id е уникален; skills сочат съществуващи умения; after е цяло число ≥ 0;
 *  - title, alt (пълно описание за незрящи) и caption са на български;
 *  - svg започва с <svg xmlns=… viewBox=…>; ширина на viewBox до 400;
 *  - само елементите и атрибутите, които интерфейсът пуска (виж safeSvg в js/ui.js); без style, без цветове (#…, rgb, имена);
 *  - цветът идва само от класовете в css/style.css (.lesson-fig …);
 *  - текстът в SVG е поне 13 px (класът .t-s) и не излиза от viewBox (грубо по броя знаци). */
"use strict";
var fs = require("fs"), path = require("path"), vm = require("vm");
var ROOT = path.join(__dirname, "..", "..", "docs", "koren");
var TAGS = "svg g path rect circle ellipse line polyline polygon text tspan defs marker title desc linearGradient radialGradient stop clipPath pattern".split(" ");
var ATTRS = /^(viewBox|width|height|x|y|x1|x2|y1|y2|cx|cy|r|rx|ry|d|points|transform|class|id|text-anchor|dominant-baseline|font-size|font-weight|font-style|offset|stop-opacity|opacity|fill-opacity|stroke-dasharray|marker-start|marker-end|marker-mid|markerWidth|markerHeight|refX|refY|orient|markerUnits|gradientUnits|gradientTransform|patternUnits|clip-path|dx|dy|preserveAspectRatio|role|aria-hidden|xmlns|letter-spacing)$/;
var css = fs.readFileSync(path.join(ROOT, "css", "style.css"), "utf8");
var CLASSES = {};
(css.match(/\.lesson-fig \.([a-z0-9-]+)/g) || []).forEach(function (m) { CLASSES[m.replace(".lesson-fig .", "")] = 1; });

var store = {};
var ls = { getItem: function (k) { return k in store ? store[k] : null; }, setItem: function (k, v) { store[k] = String(v); }, removeItem: function (k) { delete store[k]; } };
var ctx = { console: console, localStorage: ls, sessionStorage: ls, navigator: {}, setTimeout: setTimeout };
ctx.window = ctx; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, "js", "registry.js"), "utf8"), ctx);
var cat = fs.readFileSync(path.join(ROOT, "data", "catalog.js"), "utf8");
vm.runInContext(cat, ctx);
var K = ctx.KOREN, skills = {};
K.content.skills.forEach(function (s) { skills[s.id] = s; });
var files = fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /^figures-[a-z0-9-]+\.js$/.test(f); }).sort();
var errs = [], warn = [], all = [], seenIds = {};
// Проверка на един SVG (за уроците и за задачите).
function checkSvg(where, raw) {
    var svg = String(raw || "");
    var head = svg.match(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)">/);
    if (!head) { errs.push(where + ': svg трябва да започва с <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 W H">'); return; }
    var W = +head[1], H = +head[2];
    if (W > 400) errs.push(where + ": viewBox е по-широк от 400 – на телефон текстът става дребен");
    if (!/<\/svg>$/.test(svg)) errs.push(where + ": svg не завършва на </svg>");
    var tagRe = /<\/?([a-zA-Z]+)([^>]*)>/g, m, opened = [];
    while ((m = tagRe.exec(svg))) {
      var tag = m[1];
      if (TAGS.indexOf(tag) < 0) errs.push(where + ": непозволен елемент <" + tag + ">");
      var attrRe = /([a-zA-Z:-]+)="([^"]*)"/g, a;
      while ((a = attrRe.exec(m[2]))) {
        if (!ATTRS.test(a[1])) errs.push(where + ": непозволен атрибут " + a[1] + " в <" + tag + ">");
        if (/^(fill|stroke|color)$/.test(a[1])) errs.push(where + ": цвят в атрибут – ползвай класовете");
        if (a[1] === "class") a[2].split(/\s+/).filter(Boolean).forEach(function (c) { if (!CLASSES[c]) errs.push(where + ": непознат клас ." + c); });
        if (tag === "text" && (a[1] === "x" || a[1] === "y")) {
          var v = +a[2];
          if (a[1] === "x" && (v < 0 || v > W)) errs.push(where + ": текст извън viewBox (x=" + v + ")");
          if (a[1] === "y" && (v < 8 || v > H)) errs.push(where + ": текст извън viewBox (y=" + v + ")");
        }
      }
      if (tag === "text" && m[0][1] !== "/" && m[0].indexOf("class=") < 0) errs.push(where + ": <text> без клас .t");
    }
    if (/style=|#[0-9a-fA-F]{3,6}\b(?![^<]*url)|rgb\(/.test(svg.replace(/url\(#[^)]*\)/g, ""))) errs.push(where + ": има style или цвят в SVG");
}

files.forEach(function (f) {
  var before = Object.keys(K.content.figures || {});
  var raw = [];
  var orig = K.registerFigures;
  K.registerFigures = function (arr) { raw = raw.concat(arr || []); orig(arr); };
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, "data", f), "utf8"), ctx, { filename: f }); }
  catch (e) { errs.push(f + ": " + e.message); }
  K.registerFigures = orig;
  raw.forEach(function (fg) {
    var where = f + " › " + (fg && fg.id);
    if (!fg || !fg.id || !/^[a-z0-9-]+$/.test(fg.id)) { errs.push(where + ": id трябва да е с малки латински букви, цифри и тире"); return; }
    if (seenIds[fg.id]) errs.push(where + ": повторен id (и в " + seenIds[fg.id] + ")");
    seenIds[fg.id] = f;
    all.push({ file: f, fig: fg });
    ["title", "alt", "caption"].forEach(function (k) {
      if (typeof fg[k] !== "string" || !/[а-яА-Я]/.test(fg[k])) errs.push(where + ": липсва " + k + " на български");
    });
    if (fg.alt && fg.alt.length < 40) warn.push(where + ": alt е много кратък – опиши какво се вижда");
    if (!Array.isArray(fg.skills) || !fg.skills.length) errs.push(where + ": няма skills");
    (fg.skills || []).forEach(function (x) {
      var sid = typeof x === "string" ? x : x && x.id;
      if (!skills[sid]) errs.push(where + ": непознато умение " + sid);
      if (x && typeof x === "object" && x.after != null && !(x.after >= 0 && x.after % 1 === 0)) errs.push(where + ": after трябва да е цяло число ≥ 0");
    });
    checkSvg(where, fg.svg);
  });
});
console.log("Картинки: " + all.length + " във " + files.length + " файла; умения с картинка: " +
  Object.keys(all.reduce(function (o, x) { (x.fig.skills || []).forEach(function (s) { o[typeof s === "string" ? s : s.id] = 1; }); return o; }, {})).length);

// v0.7.0: картинките в задачите (data/tasks-*.js): готовите и по 60 от всеки генератор. Описанието (alt) не бива да казва отговора.
var norm = function (t) { return " " + String(t).toLowerCase().replace(/<[^>]*>/g, "").replace(/[^а-яa-z0-9,]+/g, " ").trim() + " "; };
var nTask = 0, nGen = 0, taskSkills = {};
function checkTask(where, id, ex, isGen) {
  if (!ex || !ex.fig) { if (!isGen) warn.push(where + ": задача без картинка"); return; }
  taskSkills[id] = 1;
  if (!/[а-яА-Я]/.test(ex.fig.alt || "") || ex.fig.alt.length < 15) errs.push(where + ": fig.alt трябва да описва картинката на български");
  checkSvg(where, ex.fig.svg);
  var a = ex.type === "choice" ? [ex.choices[ex.answer]] : ex.type === "multi" ? [] : [].concat(ex.answer);
  a.forEach(function (x) { x = norm(String(x).replace(".", ",")); if (x.trim().length > 1 && norm(ex.fig.alt).indexOf(x) >= 0) warn.push(where + ": описанието съдържа отговора „" + x.trim() + "“ – нужно ли е?"); });
}
var rng0 = function (seed) { return function () { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }; };
fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /^tasks-[a-z0-9-]+\.js$/.test(f); }).sort().forEach(function (f) {
  var rt = K.registerTasks, rg = K.registerTaskGenerator;
  K.registerTasks = function (m) {
    Object.keys(m).forEach(function (id) {
      if (!skills[id]) return errs.push(f + ": непознато умение " + id);
      m[id].forEach(function (ex, i) { nTask++; checkTask(f + " › " + id + " #" + (i + 1), id, ex); if (ex.fig) all.push({ file: f, fig: { id: "t-" + id.replace(/[^a-z0-9]+/g, "-") + "-" + (i + 1), svg: ex.fig.svg, caption: ex.prompt, skills: [] } }); });
    });
  };
  K.registerTaskGenerator = function (id, name, gen) {
    nGen++; if (!skills[id]) return errs.push(f + ": непознато умение " + id);
    for (var i = 0; i < 60; i++) {
      var ex; try { ex = gen(rng0(i * 7919 + 11)); } catch (e) { errs.push(f + " › " + name + ": " + e.message); break; }
      checkTask(f + " › " + name + " (пускане " + (i + 1) + ")", id, ex, true);
      if (i < 4 && ex.fig) all.push({ file: f, fig: { id: "g-" + name.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + (i + 1), svg: ex.fig.svg, caption: ex.prompt, skills: [] } });
    }
  };
  try { vm.runInContext(fs.readFileSync(path.join(ROOT, "data", f), "utf8"), ctx, { filename: f }); } catch (e) { errs.push(f + ": " + e.message); }
  K.registerTasks = rt; K.registerTaskGenerator = rg;
});
console.log("Задачи с картинка: " + nTask + " готови и " + nGen + " генератора, в " + Object.keys(taskSkills).length + " умения");
warn.forEach(function (w) { console.log("  ⚠ " + w); });
errs.forEach(function (e) { console.log("  ✗ " + e); });
var i = process.argv.indexOf("--png");
if (i > 0 && !errs.length) {
  var out = process.argv[i + 1] || ".";
  fs.mkdirSync(out, { recursive: true });
  var only = process.argv[i + 2];
  (async function () {
    var pw = require("playwright"), browser = await pw.chromium.launch(), page = await browser.newPage({ viewport: { width: 390, height: 800 }, deviceScaleFactor: 1 });
    var font = path.join(ROOT, "fonts");
    for (var j = 0; j < all.length; j++) {
      var fg = all[j].fig;
      if (only && fg.id.indexOf(only) < 0) continue;
      var html = "<!doctype html><meta charset=utf-8><style>" + css + "body{margin:0;padding:12px;background:var(--bg);font-family:Lato,sans-serif}</style>" +
        '<figure class="lesson-fig"><div class="fig-svg">' + fg.svg + "</div><figcaption>" + fg.caption + "</figcaption></figure>";
      await page.setContent(html.replace(/url\((['"]?)\.\.\/fonts\//g, "url($1file://" + font + "/"));
      var el = await page.$("figure");
      await el.screenshot({ path: path.join(out, fg.id + ".png") });
    }
    await browser.close();
    console.log("Снимките са в " + out);
  })().catch(function (e) { console.error(e); process.exit(1); });
}
if (errs.length) { console.log("НЕУСПЕХ: " + errs.length + " грешки."); process.exitCode = 1; }
else console.log("УСПЕХ.");
