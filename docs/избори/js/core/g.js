/* 240 — ядро: пространство G, случайни числа, събития, модификатори. Работи и в Node, и в браузър. */
var G = (typeof globalThis !== 'undefined' ? globalThis : window).G = {
  VERSION: '1.0', scenes: {}, phases: {}, _h: {}, _mods: [], store: {}
};
(function () {
'use strict';
G.clamp = function (n, a, b) { return n < a ? a : n > b ? b : n; };
G.sum = function (a) { var s = 0; for (var i = 0; i < a.length; i++) s += a[i]; return s; };
G.byId = function (arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; };
G.clone = function (o) { return JSON.parse(JSON.stringify(o)); };

/* ---- случайност: състоянието е в S.rng, затова запазена игра е възпроизводима ---- */
G.rnd = function (S) {
  S.rng = (S.rng + 0x6D2B79F5) | 0;
  var t = Math.imul(S.rng ^ (S.rng >>> 15), 1 | S.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
G.range = function (S, a, b) { return a + (b - a) * G.rnd(S); };
G.int = function (S, a, b) { return Math.floor(G.range(S, a, b + 1)); };
G.chance = function (S, p) { return G.rnd(S) < p; };
G.pick = function (S, arr) { return arr[Math.floor(G.rnd(S) * arr.length)]; };
G.gauss = function (S) { return Math.sqrt(-2 * Math.log(1 - G.rnd(S))) * Math.cos(6.283185307 * G.rnd(S)); };
G.shuffle = function (S, arr) {
  var a = arr.slice();
  for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(G.rnd(S) * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
};
G.weighted = function (S, arr, w) {
  var ws = arr.map(w), t = G.sum(ws), r = G.rnd(S) * t;
  for (var i = 0; i < arr.length; i++) { r -= ws[i]; if (r < 0) return arr[i]; }
  return arr[arr.length - 1];
};

/* Число 0–1 само от семето, кампанията, седмицата и ключа. Не мести общия поток: редът на действията и връщането на запис не го променят. */
G.fate = function (S, key) { var s = [S.seed, S.cycle, S.week, key].join('|'), h = 2166136261, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return G.rnd({ rng: h | 0 }); };

/* ---- „с/със“ и „в/във“ според първата буква или число ---- */
G.first = function (x) { return String(x).replace(/<[^>]*>/g, '').replace(/^[\s„“"+−-]+/, '').toLowerCase(); };
function sSoft(x) { var t = G.first(x), n = /^\d+/.exec(t.replace(/(\d)[\s\u00a0](?=\d{3})/g, '$1')); if (!n) return /^[сз]/.test(t); var v = +n[0], big = v >= 1000 && v < 2000; while (v >= 1000) v = Math.floor(v / 1000); return !big && (v === 7 || v === 17 || (v >= 70 && v < 80) || (v >= 100 && v < 200) || (v >= 700 && v < 800)); }
G.s = function (x) { return (sSoft(x) ? 'със ' : 'с ') + x; }; G.S = function (x) { return (sSoft(x) ? 'Със ' : 'С ') + x; };
G.v = function (x) { return (/^[вф]/.test(G.first(x)) ? 'във ' : 'в ') + x; }; G.V = function (x) { return (/^[вф]/.test(G.first(x)) ? 'Във ' : 'В ') + x; };

/* ---- закачане: G.on('weekStart', fn(S, data)) ---- */
G.on = function (ev, fn, prio) {
  (G._h[ev] = G._h[ev] || []).push({ fn: fn, p: prio || 0 });
  G._h[ev].sort(function (a, b) { return a.p - b.p; });
};
G.emit = function (ev, S, data) { (G._h[ev] || []).forEach(function (h) { h.fn(S, data); }); return data; };

/* ---- модификатори: умения, екип, кандидати, коалиции.
   Доставчик: fn(S, partyId, key, ctx) -> число (умножава се) или undefined. G.mod дава произведението. ---- */
G.addMods = function (fn) { G._mods.push(fn); };
G.mod = function (S, pid, key, ctx) {
  var m = 1;
  G._mods.forEach(function (f) { var v = f(S, pid, key, ctx || {}); if (typeof v === 'number') m *= v; });
  return m;
};
G.m = function (S, name, init) { if (!S.m[name]) S.m[name] = init || {}; return S.m[name]; };

/* ---- форматиране на български ---- */
G.pct = function (n, d) { return n.toFixed(d === undefined ? 1 : d).replace('.', ',') + '%'; };
G.num = function (n) { n = Math.round(n); return Math.abs(n) < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0'); };
G.eur = function (n) {
  var a = Math.abs(n), s = n < 0 ? '−' : '';
  if (a >= 1e6) return s + (a / 1e6).toFixed(2).replace('.', ',') + '\u00a0млн.\u00a0€';
  if (a >= 1e4) return s + Math.round(a / 1e3) + '\u00a0хил.\u00a0€';
  return s + G.num(a) + '\u00a0€';
};
G.sign = function (n, d) { if (!+Math.abs(n).toFixed(d || 0)) n = 0; return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(d || 0).replace('.', ','); };
G.esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;'); };
/* G.pl(3,'мандат','мандата') → „3 мандата“ */
G.pl = function (n, one, many) { return G.num(n) + '\u00a0' + (Math.round(n) === 1 ? one : many); };
})();
