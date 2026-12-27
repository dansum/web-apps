/* Корен – задачи с чертеж по математика, 8.–12. клас (v0.7.0). Правила: koren/Рояк-4/Задание-картинки.md.
   Проверка: node koren/tools/check-figures.js. Всичко е генератори: чертежът и отговорът идват от едни и същи числа. */
(function (K) {
  "use strict";
  /* ---------- Числа, избор, задачи ---------- */
  var ri = function (g, a, b) { return a + Math.floor(g() * (b - a + 1)); };
  var pick = function (g, a) { return a[Math.floor(g() * a.length)]; };
  function shuffle(g, a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(g() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function round(n, d) { var p = Math.pow(10, d || 0); return Math.round((n + 1e-12) * p) / p; }
  function fmt(n) { n = round(n, 6); return (n < 0 ? "−" : "") + String(Math.abs(n)).replace(".", ","); }
  function par(n) { return n < 0 ? "(" + fmt(n) + ")" : fmt(n); }
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function num(prompt, answer, hints, expl, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: expl };
    if (unit) e.unit = unit; if (tol) e.tolerance = tol; return e;
  }
  function txt(prompt, answers, hints, expl) { return { type: "text", prompt: prompt, answer: answers, hints: hints, explanation: expl }; }
  // избор: верният и до 3 различни грешни, разбъркани; order = true пази реда
  function ch(g, prompt, right, wrong, hints, expl) {
    var w = []; wrong.forEach(function (x) { if (x !== right && w.indexOf(x) < 0) w.push(x); });
    var c = shuffle(g, [right].concat(shuffle(g, w).slice(0, 3)));
    return { type: "choice", prompt: prompt, choices: c, answer: c.indexOf(right), hints: hints, explanation: expl };
  }
  function chFixed(prompt, choices, right, hints, expl) { return { type: "choice", prompt: prompt, choices: choices, answer: choices.indexOf(right), hints: hints, explanation: expl }; }
  function pic(ex, alt, svg) { ex.fig = { alt: alt, svg: svg }; return ex; }
  function red(n, d) { var k = gcd(n, d); return d / k === 1 ? String(n / k) : n / k + "/" + d / k; }
  // всички начини да се напише дробта n/d: съкратена, разширена до 24-ти и като крайна десетична
  function fracs(n, d) {
    var k = gcd(n, d), a = n / k, b = d / k, out = [n + "/" + d], i;
    if (b === 1) out.unshift(String(a));
    for (i = 1; b * i <= Math.max(24, d); i++) if (out.indexOf(a * i + "/" + b * i) < 0) out.push(a * i + "/" + b * i);
    if (Math.abs(n / d * 1000 - Math.round(n / d * 1000)) < 1e-9) out.push(fmt(n / d));
    return out;
  }

  /* ---------- Чертане: точка на екрана е [x, y]; ъглите са в градуси, обратно на часовника, 0° = надясно ---------- */
  var R = function (n) { return Math.round(n * 100) / 100; };
  var rad = function (a) { return a * Math.PI / 180; }, deg = function (a) { return a * 180 / Math.PI; };
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + R(h) + '">'; };
  var ACC = 'f-acc" fill-opacity="0.45', SKY = 'f-sky" fill-opacity="0.4', FAINT = ' opacity="0.3"';
  function at(P, r, a) { return [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))]; }
  function mix(P, Q, t) { return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; }
  function mid(P, Q) { return mix(P, Q, 0.5); }
  function dist(P, Q) { return Math.hypot(P[0] - Q[0], P[1] - Q[1]); }
  function ang(V, P) { return deg(Math.atan2(V[1] - P[1], P[0] - V[0])); }
  function cross(A, B, C, D) {
    var x = B[0] - A[0], y = B[1] - A[1], u = D[0] - C[0], v = D[1] - C[1];
    return mix(A, B, ((C[0] - A[0]) * v - (C[1] - A[1]) * u) / (x * v - y * u));
  }
  function foot(P, A, B) { var x = B[0] - A[0], y = B[1] - A[1]; return mix(A, B, ((P[0] - A[0]) * x + (P[1] - A[1]) * y) / (x * x + y * y)); }
  function plain(s) { return String(s).replace(/<[^>]+>/g, ""); }
  function T(x, y, s, c) { return '<text class="t' + (c ? " " + c : "") + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function sup(s, rest) { return '<tspan dy="-6" font-size="13">' + s + "</tspan>" + (rest ? '<tspan dy="6">' + rest + "</tspan>" : ""); }
  function L(P, Q, c, extra) { return '<path class="' + c + '" d="M' + R(P[0]) + " " + R(P[1]) + " L" + R(Q[0]) + " " + R(Q[1]) + '"' + (extra || "") + "/>"; }
  function pts(a) { return a.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" "); }
  function poly(p, c) { return '<polygon class="' + c + '" points="' + pts(p) + '"/>'; }
  function line(p, c) { return '<polyline class="' + c + '" points="' + pts(p) + '"/>'; }
  function rect(x, y, w, h, c) { return '<rect class="' + c + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"/>'; }
  function circ(P, r, c) { return '<circle class="' + c + '" cx="' + R(P[0]) + '" cy="' + R(P[1]) + '" r="' + R(r) + '"/>'; }
  function dot(P, r, c) { return circ(P, r || 4, c || "f-navy"); }
  function arcD(V, r, a1, a2) {
    var p = at(V, r, a1), q = at(V, r, a2);
    return R(p[0]) + " " + R(p[1]) + " A" + R(r) + " " + R(r) + " 0 " + (a2 - a1 > 180 ? 1 : 0) + " 0 " + R(q[0]) + " " + R(q[1]);
  }
  function arc(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + arcD(V, r, a1, a2) + '"/>'; }
  function sector(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + R(V[0]) + " " + R(V[1]) + " L" + arcD(V, r, a1, a2) + ' Z"/>'; }
  function between(V, P, Q) { var a = ang(V, P), w = (ang(V, Q) - a + 360) % 360; return w > 180 ? [a + w, 360 - w] : [a, w]; }   // [начало, големина]
  // ъгъл PVQ с дъга и надпис; надписът се отдалечава, докато се побере между раменете
  function A(V, P, Q, s, r, c, tc) {
    var b = between(V, P, Q), w = plain(s || "").length * 4 + 3, d = Math.max((r || 18) + (w > 18 ? 18 : 14), w / Math.sin(rad(Math.min(b[1] / 2, 90))) + 3), p = at(V, d, b[0] + b[1] / 2);
    return sector(V, r || 18, b[0], b[0] + b[1], c || "ln " + ACC) + (s ? T(p[0], p[1] + 5, s, "t-m " + (tc || "t-b")) : "");
  }
  function right(V, P, Q, s) {
    var u = at(V, s || 11, ang(V, P)), v = at(V, s || 11, ang(V, Q));
    return '<path class="ln-thin" d="M' + R(u[0]) + " " + R(u[1]) + " L" + R(u[0] + v[0] - V[0]) + " " + R(u[1] + v[1] - V[1]) + " L" + R(v[0]) + " " + R(v[1]) + '"/>';
  }
  function tick(P, Q, n) {
    var a = ang(P, Q), m = mid(P, Q), s = "", i, c;
    for (i = 0; i < (n || 1); i++) { c = at(m, (i - ((n || 1) - 1) / 2) * 4, a); s += L(at(c, 6, a + 90), at(c, 6, a - 90), "ln"); }
    return s;
  }
  function N(P, s, a, d, c) { var p = at(P, d || 14, a); return T(p[0], p[1] + 5, s, "t-m " + (c || "t-b")); }
  // име на точка V в най-широкия просвет между лъчите към точките Ps
  function gap(V, s, Ps, d) {
    var a = Ps.map(function (p) { return (ang(V, p) + 360) % 360; }).sort(function (x, y) { return x - y; }), best = -1, dir = 0;
    a.forEach(function (x, i) { var w = (a[(i + 1) % a.length] - x + 360) % 360 || 360; if (w > best) { best = w; dir = x + w / 2; } });
    return N(V, s, dir, d);
  }
  // надпис s около точка P там, където е най-далеч от отсечките segs = [[A, B], …]
  function best(P, s, segs, d, c) {
    var i, b = -1, dir = 90, w = plain(s).length * 4;
    for (i = 0; i < 24; i++) {
      var q = at(P, d || 16, i * 15), m = 1e9;
      segs.forEach(function (z) { for (var t = 0; t <= 40; t++) { var u = mix(z[0], z[1], t / 40); m = Math.min(m, Math.hypot(Math.max(0, Math.abs(u[0] - q[0]) - w), Math.max(0, Math.abs(u[1] - q[1]) - 5))); } });
      if (m > b + 0.5) { b = m; dir = i * 15; }
    }
    return N(P, s, dir, d || 16, c);
  }
  function names(p, s) { return p.map(function (P, i) { return gap(P, s[i], [p[(i + 1) % p.length], p[(i + p.length - 1) % p.length]]); }).join(""); }
  // надпис до средата на PQ, от страната, която е по-далеч от точката X (d < 0: от същата страна)
  function E(P, Q, X, s, c, d) {
    var m = mid(P, Q), l = dist(P, Q), x = -(Q[1] - P[1]) / l, y = (Q[0] - P[0]) / l;
    if (x * (X[0] - m[0]) + y * (X[1] - m[1]) > 0) { x = -x; y = -y; }
    if (d < 0) { x = -x; y = -y; d = -d; }
    var k = (d || 5) + Math.abs(x) * plain(s).length * 4 + Math.abs(y) * 7;
    return T(m[0] + x * k, m[1] + y * k + 5, s, "t-m " + (c || "t-b"));
  }
  // бял фон под един надпис, който стои върху линии
  function halo(t) {
    return t.replace(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)">(.*?)<\/text>/g, function (m, c, x, y, s) {
      var z = /t-s/.test(c) ? 13 : 15, w = plain(s).length * z * 0.56 + 4;
      return rect(/t-m/.test(c) ? x - w / 2 : /t-e/.test(c) ? x - w + 2 : +x - 2, y - z * 0.74 - 2, w, z * 0.74 + 5, "f-white") + m;
    });
  }
  // побира точки (y нагоре) в поле с ширина w и най-голяма височина h; m = полета [ляво, горе, дясно, долу]; .H е височината
  function fit(p, w, h, m) {
    var xs = p.map(function (q) { return q[0]; }), ys = p.map(function (q) { return q[1]; }), a = Math.min.apply(null, xs), b = Math.max.apply(null, xs), c = Math.min.apply(null, ys), d = Math.max.apply(null, ys);
    m = m || [26, 24, 26, 26];
    var k = Math.min((w - m[0] - m[2]) / (b - a), (h - m[1] - m[3]) / (d - c)), ox = m[0] + (w - m[0] - m[2] - k * (b - a)) / 2;
    var f = function (q) { return [ox + k * (q[0] - a), m[1] + k * (d - q[1])]; }, o = p.map(f);
    o.k = k; o.f = f; o.H = m[1] + k * (d - c) + m[3]; return o;
  }
  // триъгълник по страни a = BC, b = CA, c = AB; триъгълник по ъгли при A и B (c = 1); y нагоре, C отгоре
  function sss(a, b, c) { var x = (b * b + c * c - a * a) / (2 * c); return [[0, 0], [c, 0], [x, Math.sqrt(b * b - x * x)]]; }
  function aas(a, b) { var g = 180 - a - b, q = Math.sin(rad(b)) / Math.sin(rad(g)); return [[0, 0], [1, 0], [q * Math.cos(rad(a)), q * Math.sin(rad(a))]]; }
  function arrowDef(id, fill) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path class="' + fill + '" d="M0 0 L10 5 L0 10 Z"/></marker>';
  }
  var DEFS = "<defs>" + arrowDef("n", "f-navy") + arrowDef("a", "f-acc") + arrowDef("s", "f-sky") + arrowDef("g", "f-grn") + "</defs>";
  function vec(P, Q, c) { return L(P, Q, c, ' marker-end="url(#' + (c.indexOf("acc") > 0 ? "a" : c.indexOf("sky") > 0 ? "s" : c.indexOf("grn") > 0 ? "g" : "n") + ')"'); }

  /* ---------- Диаграми и оси ---------- */
  // стълбове: o = {names, v, step, max, minor, title, join (хистограма)}; числата не се пишат над стълбовете
  function bars(o) {
    var W = o.join ? 370 : 360, x0 = 40, x1 = 350, y0 = 206, y1 = 40, k = (y0 - y1) / o.max, w = (x1 - x0) / o.v.length, s = SVG(W, 236), n;
    for (n = 0; n <= o.max + 1e-9; n += o.minor || o.step) {
      var big = Math.abs(n / o.step - Math.round(n / o.step)) < 1e-9;
      s += L([x0, y0 - k * n], [x1, y0 - k * n], "ln-thin", big ? ' opacity="0.7"' : ' opacity="0.35" stroke-dasharray="3 4"');
      if (big) s += T(x0 - 7, y0 - k * n + 4.5, fmt(n), "t-s t-e");
    }
    s += T(x0 - 30, 18, o.title, "t-b");
    o.v.forEach(function (v, i) {
      var b = o.join ? w : w * 0.58;
      if (v) s += rect(x0 + w * i + (w - b) / 2, y0 - k * v, b, k * v, "ln " + SKY);
      if (!o.join) s += T(x0 + w * (i + 0.5), y0 + 18, o.names[i], (w < 50 || o.small ? "t-s " : "") + "t-m");
    });
    if (o.join) o.names.forEach(function (a, i) { s += T(x0 + w * i, y0 + 18, a, "t-s t-m"); });
    return s + L([x0, y1 - 8], [x0, y0], "ln") + L([x0, y0], [x1, y0], "ln") + "</svg>";
  }
  function barAlt(title, names, v) { return "Стълбовидна диаграма „" + title + "“. " + names.map(function (a, i) { return a + " – " + fmt(v[i]); }).join(", ") + "."; }
  // линейна диаграма: o = {names, v, lo, hi, step, minor, title, xt}; names са под точките
  function lines(o) {
    var W = 360, x0 = 44, x1 = 340, y0 = 200, y1 = 40, k = (y0 - y1) / (o.hi - o.lo), w = (x1 - x0) / (o.v.length - (o.zero ? 1 : 0)), s = SVG(W, o.xt ? 252 : 234), n, p;
    for (n = o.lo; n <= o.hi + 1e-9; n += o.minor || o.step) {
      var big = Math.abs((n - o.lo) / o.step - Math.round((n - o.lo) / o.step)) < 1e-9, y = y0 - k * (n - o.lo);
      s += L([x0, y], [x1, y], "ln-thin", big ? ' opacity="0.7"' : ' opacity="0.35" stroke-dasharray="3 4"');
      if (big) s += T(x0 - 7, y + 4.5, fmt(n), "t-s t-e");
    }
    p = o.v.map(function (v, i) { return [x0 + w * (i + (o.zero ? 0 : 0.5)), y0 - k * (v - o.lo)]; });
    o.names.forEach(function (a, i) { s += L([p[i][0], y0], [p[i][0], y1], "ln-thin", FAINT) + T(p[i][0], y0 + 18, a, "t-s t-m"); });
    s += T(x0 - 34, 18, o.title, "t-b") + (o.xt ? T((x0 + x1) / 2, y0 + 40, o.xt, "t-m") : "");
    return s + L([x0, y1 - 8], [x0, y0], "ln") + L([x0, y0], [x1 + 8, y0], "ln") + line(p, "ln-acc") + p.map(function (q) { return dot(q); }).join("") + "</svg>";
  }
  // числова ос: o = {a, b, step, lab(n) → надпис или null, y, x0, x1}; връща {s, X}
  function axis(o) {
    var x0 = o.x0 || 24, x1 = o.x1 || 330, y = o.y || 60, n = Math.round((o.b - o.a) / o.step), X = function (v) { return x0 + (x1 - x0) * (v - o.a) / (o.b - o.a); }, s, i, v, t;
    s = L([x0 - 14, y], [x1 + 18, y], "ln", ' marker-end="url(#n)"');
    for (i = 0; i <= n; i++) {
      v = round(o.a + i * o.step, 6); t = o.lab ? o.lab(v, i) : fmt(v);
      s += L([X(v), y - (t == null ? 5 : 8)], [X(v), y + (t == null ? 5 : 8)], "ln");
      if (t != null) s += T(X(v), y + 25, t, (o.small ? "t-s " : "") + "t-m");
    }
    return { s: s, X: X, y: y };
  }
  // координатна система: g = {x: [от, до], y: [от, до], u: px за 1, every: през колко числата, grid}; после g.P(x, y)
  function plane(g) {
    var u = g.u, v = g.v || u, s = DEFS, t = "", lab = [], n, e = g.every || (u < 22 ? 2 : 1), ey = g.everyY || (v < 18 ? 2 : 1);
    var ox = (g.l || 14) - g.x[0] * u, oy = 24 + g.y[1] * v;
    g.W = R(ox + g.x[1] * u + 26); g.H = R(oy - g.y[0] * v + 12);
    var X = function (x) { return ox + u * x; }, Y = function (y) { return oy - v * y; };
    g.P = function (x, y) { return [X(x), Y(y)]; };
    for (n = Math.ceil(g.x[0]); n <= g.x[1]; n++) if (n) { s += L([X(n), Y(g.y[0])], [X(n), Y(g.y[1])], "ln-thin", FAINT); if (n % e === 0 && !(g.noX && g.noX(n))) { var a = g.xl ? g.xl(n) : fmt(n); t += T(X(n) - (n < 0 ? 3 : 0), Y(0) + 17, a, "t-s t-m"); lab.push([a, [X(n) - (n < 0 ? 3 : 0), Y(0) + 17], [X(n) - (n < 0 ? 3 : 0), Y(0) - 7]]); } }
    for (n = Math.ceil(g.y[0]); n <= g.y[1]; n++) if (n) { s += L([X(g.x[0]), Y(n)], [X(g.x[1]), Y(n)], "ln-thin", FAINT); if (n % ey === 0) { t += T(X(0) - 7, Y(n) + 4.5, fmt(n), "t-s t-e"); var w = fmt(n).length * 3.7; lab.push([fmt(n), [X(0) - 7 - w, Y(n) + 4.5], [X(0) + 7 + w, Y(n) + 4.5]]); } }
    s += L([X(g.x[0]) - 8, Y(0)], [X(g.x[1]) + 16, Y(0)], "ln", ' marker-end="url(#n)"') + L([X(0), Y(g.y[0]) + 8], [X(0), Y(g.y[1]) - 16], "ln", ' marker-end="url(#n)"');
    var xy = T(X(g.x[1]) + 17, Y(0) - 9, "x", "t-b t-m") + T(X(0) + 13, Y(g.y[1]) - 9, "y", "t-b t-m");
    g.base = s + xy; g.lab = lab; if (!g.noO) lab.push(["O", [X(0) - 10, Y(0) + 16], [X(0) + 10, Y(0) + 16], [X(0) - 10, Y(0) - 7], [X(0) + 10, Y(0) - 7]]);
    s += halo(t) + xy + (g.noO ? "" : T(X(0) - 5, Y(0) + 16, "O", "t-s t-b t-e"));
    g.s = s; return g;
  }
  // графика в рамките на мрежата; при прекъсване линията се дели
  function plot(g, f, c, a, b) {
    var out = "", run = [], i, x, y, x0 = a == null ? g.x[0] : a, x1 = b == null ? g.x[1] : b, m = 0.35;
    for (i = 0; i <= 240; i++) {
      x = x0 + (x1 - x0) * i / 240; y = f(x);
      if (isFinite(y) && y >= g.y[0] - m && y <= g.y[1] + m) run.push(g.P(x, y)); else { if (run.length > 1) out += line(run, c); run = []; }
    }
    return out + (run.length > 1 ? line(run, c) : "");
  }
  function grid(x, y, n, m, u) { var s = "", i; for (i = 0; i <= n; i++) s += L([x + i * u, y], [x + i * u, y + m * u], "ln-thin", ' opacity="0.45"'); for (i = 0; i <= m; i++) s += L([x, y + i * u], [x + n * u, y + i * u], "ln-thin", ' opacity="0.45"'); return s; }

  /* ---------- Тела (успоредно проектиране: предната стена е в мащаб, дълбочината е скъсена) ---------- */
  // паралелепипед a × b × c (дължина, дълбочина, височина); връща точките A B C D A1 B1 C1 D1 и поле
  function boxPts(a, b, c, w, h, m) { var d = b * 0.5, x = d * 0.82, y = d * 0.57; return fit([[0, 0], [a, 0], [a + x, y], [x, y], [0, c], [a, c], [a + x, y + c], [x, y + c]], w, h, m); }
  function boxDraw(p, fill) {
    return (fill === false ? "" : poly([p[0], p[1], p[2], p[6], p[7], p[4]], "f-sky-soft")) + L(p[3], p[0], "ln ln-dash w1") + L(p[3], p[2], "ln ln-dash w1") + L(p[3], p[7], "ln ln-dash w1") +
      poly([p[0], p[1], p[5], p[4]], "ln") + line([p[1], p[2], p[6], p[5]], "ln") + line([p[4], p[7], p[6]], "ln");
  }
  function ell(C, rx, ry, front, back) {
    var a = R(C[0] - rx) + " " + R(C[1]), b = R(C[0] + rx) + " " + R(C[1]), q = " A" + R(rx) + " " + R(ry) + " 0 0 ";
    return '<path class="' + back + '" d="M' + a + q + "1 " + b + '"/><path class="' + front + '" d="M' + a + q + "0 " + b + '"/>';
  }

  function venn(a, c, b, out) {
    return SVG(330, 196) + (out == null ? "" : rect(6, 6, 318, 184, "ln")) + circ([125, 104], 72, "ln " + 'f-sky" fill-opacity="0.18') + circ([207, 104], 72, "ln " + 'f-acc" fill-opacity="0.18') + T(66, 38, "A", "t-b t-m") + T(266, 38, "B", "t-b t-m") + T(94, 110, a, "t-b t-m") + T(166, 110, c, "t-b t-m") + T(238, 110, b, "t-b t-m") + (out == null ? "" : T(306, 178, out, "t-b t-m")) + "</svg>";
  }
  function vennAlt(a, c, b, out) { return "Две пресичащи се фигури A и B. Само в A: " + a + ". В общата част: " + c + ". Само в B: " + b + "." + (out == null ? "" : " Извън двете: " + out + "."); }
  function rot(cone, r, h, tr, th, tl) {
    var k = Math.min(100 / r, 170 / (h + 0.5 * r)), a = r * k, H = h * k, e = a * (cone ? 0.3 : 0.26), y1 = 16 + (cone ? 0 : e), C = [150, y1 + H], T0 = [150, y1], s = SVG(300, y1 + H + e + 10);
    if (cone) s += L(T0, [150 - a, C[1]], "ln") + L(T0, [150 + a, C[1]], "ln"); else s += '<ellipse class="ln f-sky-soft" cx="150" cy="' + R(y1) + '" rx="' + R(a) + '" ry="' + R(e) + '"/>' + L([150 - a, y1], [150 - a, C[1]], "ln") + L([150 + a, y1], [150 + a, C[1]], "ln");
    s += ell(C, a, e, "ln", "ln ln-dash w1") + L(C, [150 + a, C[1]], "ln-acc") + dot(C, 3.5);
    if (cone) { s += L(T0, C, "ln-acc") + right(C, [150 + a, C[1]], T0, 9) + T(144, C[1] - e - 6, th, "t-b t-e") + (tl ? T(150 + a / 2 + 12, y1 + H / 2, tl, "t-b") : ""); } else s += T(150 + a + 8, y1 + H / 2 + 5, th, "t-b");
    return s + (cone ? T(150 + a * 0.36, C[1] + 17, tr, "t-b t-m") : halo(T(150 + a / 2, C[1] - 7, tr, "t-b t-m"))) + "</svg>";
  }
  function pyramid(a, h, ta, th, tk) {
    var d = a * 0.5, x = d * 0.82, y = d * 0.57, p = fit([[0, 0], [a, 0], [a + x, y], [x, y], [(a + x) / 2, y / 2 + h], [(a + x) / 2, y / 2], [a / 2, 0]], 320, 236, [30, 16, 40, 32]), s = SVG(320, p.H);
    s += L(p[3], p[0], "ln ln-dash w1") + L(p[3], p[2], "ln ln-dash w1") + L(p[3], p[4], "ln ln-dash w1") + line([p[0], p[1], p[2]], "ln") + L(p[0], p[4], "ln") + L(p[1], p[4], "ln") + L(p[2], p[4], "ln");
    s += L(p[4], p[5], "ln-acc") + dot(p[5], 3) + (tk ? L(p[4], p[6], "ln-sky") + L(p[5], p[6], "ln-thin ln-dash") + halo(T(mid(p[4], p[6])[0] - 5, mid(p[4], p[6])[1] + 8, tk, "t-b t-e")) : "");
    return s + halo(T(p[5][0] + 6, mix(p[4], p[5], tk ? 0.62 : 0.72)[1], th, "t-b")) + E(p[0], p[1], p[4], ta) + E(p[1], p[2], p[4], ta) + "</svg>";
  }
  function G(id, name, fn) { K.registerTaskGenerator("math." + id, name, fn); }
  var X1 = "ln f-sky-soft";   // цвят на търсения ъгъл
  // част k/m от надпис: коефициент пред буква или корен
  function coef(k, s) { return (k === 1 ? "" : k === -1 ? "−" : fmt(k)) + s; }

  /* ================= 8. клас: вектори ================= */

  // мрежа без оси; колко квадратчета, страна u
  function sheet(w, h, u) { return SVG(w * u + 16, h * u + 16) + DEFS + grid(8, 8, w, h, u); }
  function hv(P, Q, s, c) { return vec(P, Q, c) + halo(E(P, Q, at(mid(P, Q), 40, ang(P, Q) - 90), s, "t-b", 7)); }

  G("g8.vectors-concept", "picVectorEqual", function (g) {
    if (g() < 0.35) {
      var t = pick(g, [[3, 4], [4, 3], [6, 8], [8, 6], [5, 12], [12, 5]]), u = t[0] + t[1] > 15 ? 18 : 24, sx = g() < 0.5, sy = g() < 0.5, W = t[0] + 2, H = t[1] + 2, A1 = [8 + (sx ? 1 : W - 1) * u, 8 + (sy ? 1 : H - 1) * u], B1 = [8 + (sx ? W - 1 : 1) * u, 8 + (sy ? H - 1 : 1) * u], l = Math.hypot(t[0], t[1]);
      return pic(num("Страната на едно квадратче е 1. Колко е дължината на вектора <b>AB</b>?", l, ["Построй правоъгълен триъгълник по линиите на мрежата. <b>AB</b> е хипотенузата.", "Катетите са " + t[0] + " и " + t[1] + ". Приложи Питагоровата теорема."], "|<b>AB</b>|² = " + t[0] + "² + " + t[1] + "² = " + l * l + ", |<b>AB</b>| = " + l + "."),
        "Вектор AB върху квадратна мрежа. От A до B: " + t[0] + " квадратчета " + (sx ? "надясно" : "наляво") + " и " + t[1] + " квадратчета " + (sy ? "надолу" : "нагоре") + ".", sheet(W, H, u) + vec(A1, B1, "ln-acc") + dot(A1, 3.5) + halo(T(A1[0] + (sx ? -10 : 10), A1[1] + (sy ? -5 : 15), "A", "t-b t-m") + T(B1[0] + (sx ? 11 : -11), B1[1] + (sy ? 14 : -5), "B", "t-b t-m")) + "</svg>");
    }
    var a = pick(g, [[2, 1], [1, 2], [2, -1], [-1, 2], [-2, 1], [1, -2], [-2, -1], [-1, -2]]), k = ri(g, 0, 1), v = [a, a, [-a[0], -a[1]], [2 * a[0], 2 * a[1]], [a[1], a[0]], [a[0], -a[1]]], o = shuffle(g, [1, 2, 3, 4, 5]), L5 = ["b", "c", "d", "e", "f"], al = [], s = sheet(15, 10, 23), ok;
    [0].concat(o).forEach(function (j, i) {
      var c = [8 + 23 * (2.5 + 5 * (i % 3)), 8 + 23 * (i < 3 ? 2.5 : 7.5)], w = v[j], S0 = [c[0] - w[0] * 11.5, c[1] + w[1] * 11.5], n = i ? L5[i - 1] : "a"; S0 = [8 + 23 * Math.round((S0[0] - 8) / 23), 8 + 23 * Math.round((S0[1] - 8) / 23)];
      s += hv(S0, [S0[0] + w[0] * 23, S0[1] - w[1] * 23], n, i ? "ln-sky" : "ln-acc"); al.push(n + ": " + Math.abs(w[0]) + (w[0] > 0 ? " надясно, " : " наляво, ") + Math.abs(w[1]) + (w[1] > 0 ? " нагоре" : " надолу")); if (j === k + 1) ok = n;
    });
    var bad = L5.filter(function (n) { return n !== ok; });
    return pic(ch(g, "Кой вектор е " + (k ? "противоположен на" : "равен на") + " <b>a</b>?", ok, bad, [k ? "Противоположните вектори са противопосочни и имат равни дължини." : "Равните вектори са еднопосочни и имат равни дължини.", "Запиши отместването на <b>a</b> по мрежата: колко наляво или надясно, колко нагоре или надолу. Търси " + (k ? "същите числа с обратни посоки." : "същото отместване.")],
      "<b>" + ok + "</b> е " + (k ? "с обратното" : "със същото") + " отместване като <b>a</b>."), "Шест вектора върху квадратна мрежа. Отместванията им: " + al.join("; ") + ".", s + "</svg>");
  });

  G("g8.vectors-add-sub", "picVectorSumPoint", function (g) {
    var a, b, k = ri(g, 0, 1), c, ok = false, t = 0;
    while (!ok && t++ < 300) {
      a = [ri(g, -3, 3), ri(g, -2, 2)]; b = [ri(g, -3, 3), ri(g, -2, 2)]; if (!(a[0] * b[1] - a[1] * b[0])) continue;
      c = [[a[0] + b[0], a[1] + b[1]], [a[0] - b[0], a[1] - b[1]], [b[0] - a[0], b[1] - a[1]], [-a[0] - b[0], -a[1] - b[1]]];
      ok = c.every(function (p, i) { return Math.abs(p[0]) < 7 && Math.abs(p[1]) < 5 && c.concat([a, b, [0, 0], [a[0] / 2, a[1] / 2], [b[0] / 2, b[1] / 2]]).every(function (q, j) { return j === i || Math.hypot(p[0] - q[0], p[1] - q[1]) > (j > 5 ? 1.7 : 1.3); }); }) && Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) > 2 && Math.min(Math.hypot(a[0], a[1]), Math.hypot(b[0], b[1])) > 1.4;
    }
    if (!ok) { a = [3, 1]; b = [1, 2]; c = [[4, 3], [2, -1], [-2, 1], [-4, -3]]; }
    var u = 25, P = function (p) { return [8 + (p[0] + 7) * u, 8 + (5 - p[1]) * u]; }, l = shuffle(g, ["K", "L", "M", "N"]), O = P([0, 0]), dir = function (p) { return (p[0] ? Math.abs(p[0]) + (p[0] > 0 ? " надясно" : " наляво") : "") + (p[0] && p[1] ? " и " : "") + (p[1] ? Math.abs(p[1]) + (p[1] > 0 ? " нагоре" : " надолу") : ""); };
    var s = sheet(14, 10, u) + hv(O, P(a), "a", "ln-acc") + hv(O, P(b), "b", "ln-sky") + dot(O) + halo(T(O[0] - 9, O[1] + 16, "O", "t-b t-m")) + c.map(function (p, i) { var q = P(p); return dot(q, 4.5) + halo(T(q[0] + 11, q[1] - 6, l[i], "t-b t-m")); }).join("") + "</svg>";
    return pic(chFixed("За коя точка X е вярно, че <b>OX</b> = <b>a</b> " + (k ? "− <b>b</b>" : "+ <b>b</b>") + "?", ["K", "L", "M", "N"], l[k], [k ? "<b>a</b> − <b>b</b> = <b>a</b> + (−<b>b</b>). Обърни посоката на <b>b</b>." : "Нанеси <b>b</b> от края на <b>a</b>.", "Тръгни от края на <b>a</b> и направи отместването на " + (k ? "−<b>b</b>" : "<b>b</b>") + " по квадратчетата."],
      "От края на <b>a</b> с отместване " + (k ? "−<b>b</b>" : "<b>b</b>") + " стигаме до " + l[k] + "."), "Квадратна мрежа. От O тръгват a – " + dir(a) + ", и b – " + dir(b) + ". Точки: " + c.map(function (p, i) { return l[i] + " – " + dir(p) + " от O"; }).join("; ") + ".", s);
  });

  G("g8.vectors-scalar", "picVectorTimes", function (g) {
    var m, n; do { m = ri(g, 1, 4); n = ri(g, 1, 8); } while (m === n || (n / m * 4) % 1);
    var neg = g() < 0.5, k = (neg ? -1 : 1) * n / m, u = 32, w = Math.max(m, n) + 2, x = 1, s = sheet(w, 5, u), a = [8 + u * x, 8 + u * 1.5], b0 = [8 + u * (neg ? x + n : x), 8 + u * 3.5];
    a[1] = 8 + u * 2; b0[1] = 8 + u * 4; s += hv(a, [a[0] + m * u, a[1]], "a", "ln-acc") + hv(b0, [b0[0] + (neg ? -n : n) * u, b0[1]], "b", "ln-sky") + "</svg>";
    return pic(num("<b>b</b> = k · <b>a</b>. Намери k.", k, ["Сравни дължините: |k| = |<b>b</b>| : |<b>a</b>|.", "<b>b</b> е дълъг " + pl(n, "квадратче", "квадратчета") + ", а <b>a</b> – " + pl(m, "квадратче", "квадратчета") + ". Знакът на k зависи от посоките."], "|k| = " + n + " : " + m + " = " + fmt(n / m) + ". Векторите са " + (neg ? "противопосочни, k е отрицателно" : "еднопосочни, k е положително") + ": k = " + fmt(k) + "."),
      "Два хоризонтални вектора върху мрежа. a е дълъг " + pl(m, "квадратче", "квадратчета") + " и сочи надясно. b е дълъг " + pl(n, "квадратче", "квадратчета") + " и сочи " + (neg ? "наляво." : "надясно."), s);
  });

  G("g8.vectors-linear-combination", "picVectorLattice", function (g) {
    var m, n; do { m = ri(g, -3, 4); n = ri(g, -1, 3); } while (!m || !n || (m === 1 && n === 1) || m === n);
    var F = function (m, n) { return coef(m, "<b>a</b>") + (n < 0 ? " − " : " + ") + coef(Math.abs(n), "<b>b</b>"); }, P = function (i, j) { return [156 + 40 * i + 15 * j, 146 - 34 * j]; }, s = SVG(386, 194) + DEFS, i, L2 = function (A, B) { return L(A, B, "ln-thin", ' opacity="0.5"'); };
    for (i = -1; i <= 3; i++) s += L2(P(-3, i), P(4, i)); for (i = -3; i <= 4; i++) s += L2(P(i, -1), P(i, 3));
    s += vec(P(0, 0), P(m, n), "ln-grn") + vec(P(0, 0), P(1, 0), "ln-acc") + halo(T(P(0.6, 0)[0], P(0, 0)[1] + 17, "a", "t-b t-m")) + vec(P(0, 0), P(0, 1), "ln-sky") + halo(T(P(0, 1)[0] + (m > 0 ? -10 : 13), P(0, 1)[1] + (m > 0 ? 6 : 8), "b", "t-b t-m")) + dot(P(0, 0)) + halo(T(P(0, 0)[0] - 8, P(0, 0)[1] + 17, "O", "t-b t-m") + T(P(m, n)[0] + (m > 0 ? 13 : -13), P(m, n)[1] - 5, "P", "t-b t-m")) + "</svg>";
    return pic(ch(g, "Изрази вектора <b>OP</b> чрез <b>a</b> и <b>b</b>.", F(m, n), [F(n, m), F(-m, n), F(m, -n), F(m + 1 || 2, n), F(-m, -n)], ["Стигни от O до P по линиите: първо по посоката на <b>a</b>, после по посоката на <b>b</b>.", "Преброй стъпките. Стъпка в обратна посока е с минус."], "По <b>a</b>: " + fmt(m) + ", по <b>b</b>: " + fmt(n) + ". <b>OP</b> = " + F(m, n) + "."),
      "Мрежа от успоредници. a е една стъпка надясно, b е една стъпка нагоре по наклонените линии. От O до P: " + Math.abs(m) + (Math.abs(m) === 1 ? " стъпка" : " стъпки") + (m > 0 ? " по посока на a" : " обратно на a") + " и " + Math.abs(n) + (n > 0 ? " по посока на b." : " обратно на b."), s);
  });

  /* ================= 8. клас: отсечки, трапец ================= */

  G("g8.triangles-segments-ratio", "picSegmentRatio", function (g) {
    var m, n; do { m = ri(g, 1, 6); n = ri(g, 1, 6); } while (m === n || m + n > 10 || gcd(m, n) > 1);
    var t = m + n, u = ri(g, 2, 9), k = g() < 0.5, x = 20, w = 300, X = function (i) { return x + w * i / t; }, s = SVG(340, k ? 74 : 96), y = k ? 34 : 56, i;
    s += L([x, y], [x + w, y], "ln w3"); for (i = 0; i <= t; i++) s += L([X(i), y - 7], [X(i), y + 7], "ln");
    s += dot([X(m), y], 5, "f-acc") + T(x, y + 27, "A", "t-b t-m") + T(X(m), y + 27, "M", "t-b t-m") + T(x + w, y + 27, "B", "t-b t-m");
    if (k) return pic(ch(g, "Отсечката AB е разделена на равни части. Колко е AM : MB?", m + " : " + n, [n + " : " + m, m + " : " + t, n + " : " + t, m + " : " + (n + 1)], ["Преброй частите от A до M и частите от M до B.", "Запиши ги в реда AM, MB. Не дели на цялата отсечка."], "Всички части са равни, затова сравняваме броя им. От A до M има " + pl(m, "част", "части") + ", а от M до B – " + pl(n, "част", "части") + ". AM : MB = " + m + " : " + n + "."), "Отсечка AB от " + t + " равни части. M е " + pl(m, "част", "части") + " след A.", s + "</svg>");
    s += L([x, 26], [x + w, 26], "ln-acc") + L([x, 20], [x, 32], "ln-acc") + L([x + w, 20], [x + w, 32], "ln-acc") + T(170, 16, t * u + " cm", "t-b t-m"); var q = g() < 0.5;
    return pic(num("Отсечката AB е разделена на равни части. Колко сантиметра е " + (q ? "AM" : "MB") + "?", (q ? m : n) * u, ["Преброй на колко равни части е разделена AB и намери една част.", "Една част е " + t * u + " : " + t + " = " + u + " cm. Преброй частите в " + (q ? "AM" : "MB") + "."], "Цялата отсечка има " + t + " равни части, значи една е " + t * u + " : " + t + " = " + u + " cm. В " + (q ? "AM" : "MB") + " има " + pl(q ? m : n, "такава част", "такива части") + ": " + (q ? m : n) + " · " + u + " = " + (q ? m : n) * u + " cm.", "cm"), "Отсечка AB с дължина " + t * u + " cm, разделена на " + t + " равни части. M е " + pl(m, "част", "части") + " след A.", s + "</svg>");
  });

  function someTri(g) { return pick(g, [aas(50, 65), aas(62, 48), aas(70, 55), aas(44, 72), aas(58, 80)]); }

  G("g8.triangles-midline", "picMidline", function (g) {
    var p = fit(someTri(g), 320, 220, [30, 24, 30, 34]), M = mid(p[0], p[2]), Q = mid(p[1], p[2]), v = ri(g, 3, 20), k = ri(g, 0, 2), s = SVG(320, p.H) + poly(p, "ln f-white") + L(M, Q, "ln-acc") + tick(p[0], M, 1) + tick(M, p[2], 1) + tick(p[1], Q, 2) + tick(Q, p[2], 2) + dot(M, 3.5) + dot(Q, 3.5) + names(p, "ABC") + T(M[0] - 13, M[1] - 2, "M", "t-b t-m") + T(Q[0] + 13, Q[1] - 2, "N", "t-b t-m");
    if (k === 2) { var al = Math.round(between(p[0], p[1], p[2])[1]); return pic(num("Колко градуса е ъгълът x при M?", al, ["M и N са среди. MN е средна отсечка, значи е успоредна на AB.", "Ъглите при A и при M са съответни за успоредните прави AB и MN."], "MN ∥ AB, ъглите са съответни: x = " + al + "°.", "°"), "Триъгълник ABC. M е средата на AC, N е средата на BC. Ъгълът при A е " + al + "°. x е ъгълът CMN.", s + A(p[0], p[1], p[2], al + "°") + A(M, Q, p[2], "x", 18, X1) + "</svg>"); }
    s += E(p[0], p[1], p[2], k ? 2 * v + " cm" : "x", "t-b", 8) + T(mid(M, Q)[0], M[1] + 19, k ? "x" : v + " cm", "t-b t-m") + "</svg>";
    return pic(num("Еднаквите чертички показват равни отсечки. Колко сантиметра е x?", k ? v : 2 * v, ["M и N са средите на две страни. Как се нарича отсечката MN?", k ? "Средната отсечка е половината от третата страна. Раздели " + 2 * v + " на 2." : "Третата страна е два пъти по-дълга от средната отсечка MN."], k ? "x = " + 2 * v + " : 2 = " + v + " cm." : "x = 2 · " + v + " = " + 2 * v + " cm.", "cm"), "Триъгълник ABC. M е средата на AC, N е средата на BC. " + (k ? "AB = " + 2 * v + " cm, MN е x." : "MN = " + v + " cm, AB е x."), s);
  });

  G("g8.triangles-centroid", "picCentroid", function (g) {
    var p = fit(pick(g, [aas(50, 62), aas(62, 48), aas(55, 72)]), 320, 236), a = p[0], M = mid(p[1], p[2]), Q = mid(p[0], p[1]), O = mix(a, M, 2 / 3), t = ri(g, 2, 12), k = ri(g, 0, 2), s;
    s = SVG(320, p.H) + poly(p, "ln f-white") + L(p[2], Q, "ln w1") + L(a, O, "ln-acc") + L(O, M, "ln-sky") + tick(p[1], M, 1) + tick(M, p[2], 1) + tick(p[0], Q, 2) + tick(Q, p[1], 2) + dot(O, 4.5) + names(p, "ABC") + gap(M, "M", [p[1], p[2], a]) + best(O, "G", [[a, M], [p[2], Q], [mix(O, M, 0.3), at(mix(O, M, 0.6), 12, 90)]], 17);
    var on1 = function (P, Q, f, x) { var c = mix(P, Q, f); return halo(T(c[0], c[1] + 5, x, "t-b t-m")); }; s += on1(a, O, 0.55, k === 1 ? "?" : 2 * t + " cm") + (k === 1 ? on1(O, M, 0.6, t + " cm") : "") + "</svg>";
    var q = [["GM", t, "GM е 1 част, AG е 2 части. Раздели " + 2 * t + " на 2.", "GM = " + 2 * t + " : 2 = " + t], ["AG", 2 * t, "AG е 2 части, GM е 1 част. Удвои " + t + ".", "AG = 2 · " + t + " = " + 2 * t], ["AM", 3 * t, "AG е 2 части, а AM е 3 части. Една част е " + 2 * t + " : 2 cm.", "Една част е " + t + " cm, AM = 3 · " + t + " = " + 3 * t]][k];
    return pic(num("G е медицентърът на △ABC. Колко сантиметра е " + q[0] + "?", q[1], ["Медицентърът дели медианата в отношение 2 : 1, броено от върха.", q[2]], q[3] + " cm.", "cm"), "Триъгълник ABC с две медиани, които се пресичат в G. M е средата на BC. " + (k === 1 ? "GM = " + t + " cm." : "AG = " + 2 * t + " cm."), s);
  });

  // равнобедрен трапец ABCD с основи a и b и височина h
  function isoT(a, b, h, w, H, m) { return fit([[0, 0], [a, 0], [(a + b) / 2, h], [(a - b) / 2, h]], w, H, m); }

  G("g8.triangles-isosceles-trapezoid", "picIsoTrapezoid", function (g) {
    var b = ri(g, 4, 9), x = ri(g, 2, 5), a = b + 2 * x, h = ri(g, 4, 6), k = ri(g, 0, 2), p = isoT(a, b, h, 330, 220, [30, 32, 30, 34]), H = foot(p[3], p[0], p[1]), s = SVG(330, p.H) + poly(p, "ln f-white") + tick(p[1], p[2], 1) + tick(p[3], p[0], 1) + names(p, "ABCD");
    if (k === 0) return pic(num("DH е височина, а чертичките показват равни страни. Колко сантиметра е AH?", x, ["Трапецът е равнобедрен. Ако спуснеш височина и от C, отляво и отдясно остават равни отсечки.", "Двете отсечки заедно са " + a + " − " + b + " = " + 2 * x + " cm."], "AH = (" + a + " − " + b + ") : 2 = " + x + " cm.", "cm"), "Равнобедрен трапец ABCD с основи AB = " + a + " cm и CD = " + b + " cm. От D е спусната височина DH към AB.", s + L(p[3], H, "ln-acc") + right(H, p[3], p[1]) + T(H[0], H[1] + 20, "H", "t-b t-m") + T((H[0] + p[1][0]) / 2, H[1] + 21, "AB = " + a + " cm", "t-m") + E(p[3], p[2], p[0], b + " cm") + "</svg>");
    var al = ri(g, 45, 78); p = isoT(6 + 12 / Math.tan(rad(al)), 6, 6, 330, 220, [30, 26, 30, 28]); s = SVG(330, p.H) + poly(p, "ln f-white") + tick(p[1], p[2], 1) + tick(p[3], p[0], 1) + names(p, "ABCD") + A(p[0], p[1], p[3], al + "°") + (k === 1 ? A(p[1], p[2], p[0], "x", 18, X1) : A(p[2], p[3], p[1], "x", 18, X1)) + "</svg>";
    return pic(num("ABCD е трапец с основи AB и CD, а чертичките показват равни страни. Колко градуса е ъгълът x?", k === 1 ? al : 180 - al, ["Бедрата са равни – трапецът е равнобедрен. Какво знаеш за ъглите при една основа?", k === 1 ? "Ъглите при A и при B са при голямата основа." : "Ъгълът при B е " + al + "°. Ъглите при едно бедро имат сбор 180°."], k === 1 ? "Ъглите при една основа са равни: x = " + al + "°." : "x = 180° − " + al + "° = " + (180 - al) + "°.", "°"), "Равнобедрен трапец ABCD с голяма основа AB. Ъгълът при A е " + al + "°. x е ъгълът при " + (k === 1 ? "B." : "C."), s);
  });

  G("g8.triangles-trapezoid-midline", "picTrapMidline", function (g) {
    var b = ri(g, 3, 9), a = b + 2 * ri(g, 1, 5), m = (a + b) / 2, sh = ri(g, 0, 2) * (a - b) / 4, h = ri(g, 5, 7), k = ri(g, 0, 2), p = fit([[0, 0], [a, 0], [sh + b, h], [sh, h]], 330, 230, [34, 32, 34, 34]), M = mid(p[0], p[3]), Q = mid(p[1], p[2]), v = [["AB", a], ["CD", b], ["MN", m]], l = v.map(function (q, i) { return i === k ? "x" : q[1] + " cm"; });
    var s = SVG(330, p.H) + poly(p, "ln f-white") + L(M, Q, "ln-acc") + tick(p[0], M, 1) + tick(M, p[3], 1) + tick(p[1], Q, 2) + tick(Q, p[2], 2) + names(p, "ABCD") + T(M[0] - 14, M[1] - 1, "M", "t-b t-m") + T(Q[0] + 14, Q[1] - 4, "N", "t-b t-m") + E(p[0], p[1], p[2], l[0]) + E(p[2], p[3], p[0], l[1]) + T(mid(M, Q)[0], M[1] - 8, l[2], "t-b t-m") + "</svg>";
    return pic(num("M и N са средите на бедрата на трапеца. Колко сантиметра е x?", v[k][1], ["Средната отсечка е половината от сбора на основите.", k === 2 ? "Сборът на основите е " + (a + b) + " cm." : "Сборът на основите е 2 · " + m + " = " + 2 * m + " cm. Извади известната основа."], k === 2 ? "x = (" + a + " + " + b + ") : 2 = " + m + " cm." : "x = 2 · " + m + " − " + (k ? a : b) + " = " + v[k][1] + " cm.", "cm"), "Трапец ABCD, M и N са средите на бедрата. " + v.map(function (q, i) { return q[0] + (i === k ? " е x" : " = " + q[1] + " cm"); }).join(", ") + ".", s);
  });

  G("g8.sqrt-approx", "picRootAxis", function (g) {
    var k = ri(g, 1, 9), n = ri(g, k * k + 1, (k + 1) * (k + 1) - 1), f0 = 0, a = Math.max(0, k - 1), x = axis({ a: a, b: a + 4, step: 1 }), v = Math.sqrt(n), w; while ((v % 1 < 0.1 || v % 1 > 0.9) && f0++ < 40) { n = ri(g, k * k + 1, (k + 1) * (k + 1) - 1); v = Math.sqrt(n); } w = [ri(g, (k + 1) * (k + 1) + 1, (k + 2) * (k + 2) - 1), ri(g, (k + 2) * (k + 2) + 1, (k + 3) * (k + 3) - 1), k > 1 ? ri(g, (k - 1) * (k - 1) + 1, k * k - 1) : 14];
    return pic(ch(g, "Кое число може да е отбелязано с точка K?", "√" + n, w.map(function (q) { return "√" + q; }), ["Виж между кои две цели числа е K.", "K е между " + k + " и " + (k + 1) + ". Квадратът му е между " + k * k + " и " + (k + 1) * (k + 1) + "."], k * k + " &lt; " + n + " &lt; " + (k + 1) * (k + 1) + ", значи √" + n + " е между " + k + " и " + (k + 1) + " (≈ " + fmt(round(v, 2)) + ")."),
      "Числова ос с целите числа от " + a + " до " + (a + 4) + ". K е между " + k + " и " + (k + 1) + ", на около " + fmt(round(v, 1)) + ".", SVG(360, 96) + x.s + dot([x.X(v), 60], 5.5, "f-acc") + T(x.X(v), 42, "K", "t-b t-m") + "</svg>");
  });

  G("g8.combinatorics-sum-product-rule", "picRoads", function (g) {
    var m = ri(g, 2, 5), n = ri(g, 2, 5), k = ri(g, 0, 3), y = 78, s = SVG(340, k ? 152 + k * 9 : 152), P = [36, y], Q = [170, y], S = [304, y], i;
    function road(A, B, j, c) { var h = (j - (c - 1) / 2) * (c > 4 ? 30 : 34); return '<path class="ln" d="M' + A[0] + " " + A[1] + " Q" + (A[0] + B[0]) / 2 + " " + R(y + h) + " " + B[0] + " " + B[1] + '"/>'; }
    for (i = 0; i < m; i++) s += road(P, Q, i, m); for (i = 0; i < n; i++) s += road(Q, S, i, n);
    for (i = 0; i < k; i++) s += '<path class="ln-acc" d="M36 ' + y + " C70 " + (160 + i * 24) + " 270 " + (160 + i * 24) + " 304 " + y + '"/>';
    [[P, "A"], [Q, "B"], [S, "C"]].forEach(function (q) { s += circ(q[0], 14, "ln f-white") + T(q[0][0], q[0][1] + 5, q[1], "t-b t-m"); });
    return pic(num("Линиите са пътища между градовете A, B и C. По колко начина може да се стигне от A до C, без да се минава два пъти през един град?", m * n + k, ["Първо намери пътищата през B: избираш път от A до B, после път от B до C.", "През B има " + m + " · " + n + " начина." + (k ? " Добави и преките пътища от A до C." : "")], m + " · " + n + (k ? " + " + k : "") + " = " + (m * n + k) + "."),
      "Схема с градовете A, B и C. Между A и B има " + m + " пътя, между B и C – " + n + ". Преки пътища от A до C: " + k + ".", s + "</svg>");
  });

  /* ================= 8. клас: окръжност ================= */

  var CO = [150, 120], CR = 92;   // общо място на окръжността
  function cir() { return SVG(300, 240) + circ(CO, CR, "ln f-white"); }
  function on(t) { return at(CO, CR, t); }
  function pt(t, s) { return dot(on(t), 3.5) + N(on(t), s, t, 15); }
  function rot0(g) { return ri(g, 0, 11) * 30; }

  G("g8.circle-positions", "picLineDistance", function (g) {
    var d = ri(g, 3, 12), k = ri(g, 0, 2), r = k === 0 ? d : k === 1 ? d + ri(g, 1, 5) : ri(g, 2, d - 1), O = [170, 62], u = 110 / 17, H = [170, 62 + d * u], lf = g() < 0.5, Rr = at(O, r * u, lf ? 155 : 25), s;
    s = SVG(340, H[1] + 40) + L([16, H[1]], [312, H[1]], "ln") + T(326, H[1] + 5, "a", "t-b t-m") + L(O, H, "ln-acc") + right(H, O, [312, H[1]]) + L(O, Rr, "ln-sky") + dot(O) + dot(Rr, 3) + T(O[0] + (lf ? 14 : -14), O[1] + 3, "O", "t-b t-m") + halo(T(H[0] + 7, mix(O, H, 0.62)[1] + 5, d + " cm", "t-b")) + T(Rr[0] + (lf ? -8 : 8), Rr[1] + 5, "r = " + r + " cm", lf ? "t-b t-e" : "t-b") + "</svg>";
    return pic(num("Окръжността с център O и радиус r не е начертана. Колко общи точки има тя с правата a?", k === 0 ? 1 : k === 1 ? 2 : 0, ["Сравни радиуса с разстоянието от центъра до правата.", "Разстоянието е " + d + " cm, радиусът е " + r + " cm. Какво следва: допирателна, секуща или външна права?"], k === 0 ? "d = r: правата е допирателна, една обща точка." : k === 1 ? "d &lt; r: правата е секуща, две общи точки." : "d > r: правата е външна, няма общи точки."),
      "Точка O и права a. Перпендикулярът от O до a е " + d + " cm. Отсечка от O с дължина радиуса: r = " + r + " cm.", s);
  });

  G("g8.circle-two-circles", "picTwoCircles", function (g) {
    var k = ri(g, 0, 2), r = ri(g, 2, 6), Rr = ri(g, r + 1, 10), q = ri(g, 1, 4), d = k === 0 ? Rr + r : k === 1 ? Rr - r : Rr + r + q, p, a, b, s, w = k === 1 ? 2 * Rr : Rr + d + r, u;
    if (k === 1 && Rr - r < 3) { Rr = r + 3; d = 3; w = 2 * Rr; } u = Math.min(300 / w, 100 / Rr); a = [(340 - w * u) / 2 + Rr * u, 24 + Rr * u]; b = [a[0] + d * u, a[1]];
    var e = at(a, Rr * u, 125), f = k === 1 ? at(b, r * u, 90) : at(b, r * u, 55);
    s = SVG(340, 48 + 2 * Rr * u) + circ(a, Rr * u, "ln f-white") + circ(b, r * u, "ln " + (k === 1 ? "f-sky-soft" : "f-white")) + L(a, b, "ln-acc") + L(a, e, "ln w1") + L(b, f, "ln w1") + dot(a, 3.5) + dot(b, 3.5) + halo(T(mix(a, e, 0.55)[0], mix(a, e, 0.55)[1] + 5, Rr + "", "t-b t-m") + T(mix(b, f, 0.58)[0], mix(b, f, 0.58)[1] + 5, r + "", "t-b t-m")) + halo(T(a[0] - 6, a[1] + 19, "O₁", "t-b t-m") + T(b[0] + 6, b[1] + 19, "O₂", "t-b t-m")) + (k === 2 ? T(a[0] + (Rr + q / 2) * u, a[1] - 9, q + "", "t-b t-m") : "") + "</svg>";
    return pic(num("Мерките са в сантиметри. Колко сантиметра е централата O₁O₂?", d, [["Окръжностите се допират външно.", "Окръжностите се допират вътрешно.", "Между двете окръжности има разстояние. Централата минава през три отсечки."][k], ["Допирната точка дели централата на двата радиуса.", "Големият радиус се състои от централата и малкия радиус.", "Централата е радиус + разстояние + радиус."][k]], ["O₁O₂ = " + Rr + " + " + r, "O₁O₂ = " + Rr + " − " + r, "O₁O₂ = " + Rr + " + " + q + " + " + r][k] + " = " + d + " cm.", "cm"),
      "Две окръжности с радиуси " + Rr + " и " + r + ". " + ["Те се допират външно.", "Малката е вътре в голямата и се допира до нея.", "Те са една до друга, разстоянието между тях по централата е " + q + "."][k], s);
  });

  G("g8.circle-tangent", "picTangents", function (g) {
    var k = ri(g, 0, 2), x = ri(g, 20, 34), O = [100, 112], r, d, P, a, b, s, t;
    if (k === 2) {
      t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [9, 12, 15], [8, 15, 17], [12, 9, 15], [7, 24, 25]]); var p = fit([[0, 0], [t[2], 0], [-t[0], 0], [0, t[0]], [0, -t[0]]], 340, 236, [14, 27, 34, 14]); O = p[0]; P = p[1]; r = t[0] * p.k; a = at(O, r, deg(Math.acos(t[0] / t[2])));
      s = SVG(340, p.H) + circ(O, r, "ln f-white") + L(O, P, "ln w1") + L(O, a, "ln") + L(P, a, "ln-acc") + right(a, O, P) + dot(O) + dot(P) + dot(a, 3.5) + N(O, "O", 220) + N(P, "P", 0) + N(a, "T", ang(O, a), 14) + halo(T(mid(O, a)[0], mid(O, a)[1] + 5, t[0] + "", "t-b t-m")) + T(O[0] + r * 0.62, O[1] + 20, t[2] + "", "t-b t-m") + "</svg>";
      return pic(num("PT е допирателна. Мерките са в сантиметри. Колко сантиметра е PT?", t[1], ["Радиусът към допирната точка е перпендикулярен на допирателната.", "△OTP е правоъгълен с хипотенуза OP. PT² = " + t[2] + "² − " + t[0] + "²."], "PT² = " + t[2] * t[2] + " − " + t[0] * t[0] + " = " + t[1] * t[1] + ", PT = " + t[1] + " cm.", "cm"), "Окръжност с център O и радиус OT = " + t[0] + ". От точка P е прекарана допирателна PT. OP = " + t[2] + ". Ъгълът при T е прав.", s);
    }
    r = 78; d = r / Math.sin(rad(x)); if (d > 218) { x = 24; d = r / Math.sin(rad(x)); } P = [O[0] + d, O[1]]; a = at(O, r, 90 - x); b = at(O, r, x - 90);
    s = SVG(340, 224) + circ(O, r, "ln f-white") + L(P, a, "ln-acc") + L(P, b, "ln-acc") + L(O, a, "ln") + L(O, b, "ln") + right(a, O, P) + right(b, O, P) + dot(O) + dot(a, 3.5) + dot(b, 3.5) + dot(P, 3.5) + N(O, "O", 180) + N(P, "P", 0) + N(a, "A", 100) + N(b, "B", 260) + (k ? A(P, a, b, 2 * x + "°", 24) + A(O, a, b, "x", 18, X1) : A(O, a, b, 180 - 2 * x + "°", 18) + A(P, a, b, "x", 24, X1)) + "</svg>";
    return pic(num("PA и PB са допирателни. Колко градуса е ъгълът x?", k ? 180 - 2 * x : 2 * x, ["Радиусите към допирните точки са перпендикулярни на допирателните.", "В четириъгълника OAPB два ъгъла са по 90°. Другите два имат сбор 180°."], "x = 180° − " + (k ? 2 * x : 180 - 2 * x) + "° = " + (k ? 180 - 2 * x : 2 * x) + "°.", "°"), "Окръжност с център O. От P са прекарани допирателни PA и PB. " + (k ? "Ъгълът APB е " + 2 * x + "°, ъгълът AOB е x." : "Ъгълът AOB е " + (180 - 2 * x) + "°, ъгълът APB е x."), s);
  });

  G("g8.circle-chords-arcs", "picChordDistance", function (g) {
    var t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [12, 5, 13], [9, 12, 15], [8, 15, 17], [15, 8, 17], [12, 16, 20]]), d = t[0], h = t[1], r = t[2], u = CR / r, y = CO[1] + d * u, a = [CO[0] - h * u, y], b = [CO[0] + h * u, y], M = [CO[0], y], k = ri(g, 0, 1), s;
    s = cir() + L(a, b, "ln-acc") + L(CO, M, "ln") + L(CO, b, "ln") + right(M, CO, b) + dot(CO) + dot(a, 3.5) + dot(b, 3.5) + T(CO[0], CO[1] - 10, "O", "t-b t-m") + N(a, "A", 200) + N(b, "B", 340) + T(M[0], CR - d * u < 17 ? CO[1] + CR + 17 : M[1] + 15, "M", "t-b t-m") + E(CO, b, M, r + "", "t-b") + (k ? T(CO[0] - 7, mix(CO, M, 0.55)[1] + 5, d + "", "t-b t-e") : T((a[0] + M[0]) / 2, y - 7, h + "", "t-b t-m")) + "</svg>";
    return pic(num(k ? "Мерките са в сантиметри. OM е перпендикулярна на хордата AB. Колко сантиметра е AB?" : "Мерките са в сантиметри. OM е перпендикулярна на хордата AB. Колко сантиметра е OM?", k ? 2 * h : d, ["Перпендикулярът от центъра към хорда я разполовява. △OMB е правоъгълен.", k ? "MB² = " + r + "² − " + d + "². AB е два пъти по-дълга от MB." : "MB = AM = " + h + " cm. OM² = " + r + "² − " + h + "²."], k ? "MB = √(" + r * r + " − " + d * d + ") = " + h + ", AB = 2 · " + h + " = " + 2 * h + " cm." : "OM = √(" + r * r + " − " + h * h + ") = " + d + " cm.", "cm"),
      "Окръжност с център O и радиус OB = " + r + ". Хорда AB. От O е спуснат перпендикуляр OM към нея. " + (k ? "OM = " + d + "." : "AM = " + h + "."), s);
  });

  G("g8.circle-central-inscribed", "picInscribed", function (g) {
    var k = ri(g, 0, 2), c = 2 * ri(g, 28, 72), m = 270 + ri(g, -2, 2) * 12, a = m - c / 2, b = m + c / 2, e = m + 180 + ri(g, -2, 2) * 12, Pa = on(a), Pb = on(b), Pc = on(e), s, x;
    if (k === 2) { x = ri(g, 24, 66); Pc = on(180 - 2 * x + 0); a = 180; Pa = on(180); Pb = on(0); Pc = on(2 * x); s = cir() + L(Pa, Pb, "ln") + L(Pa, Pc, "ln") + L(Pb, Pc, "ln") + dot(CO) + T(CO[0], CO[1] + 20, "O", "t-b t-m") + pt(180, "A") + pt(0, "B") + pt(2 * x, "C") + A(Pa, Pb, Pc, x + "°", 24) + A(Pb, Pc, Pa, "x", 20, X1) + "</svg>";
      return pic(num("AB е диаметър. Колко градуса е ъгълът x?", 90 - x, ["Ъгълът при C е вписан и се опира на диаметър. Колко градуса е той?", "Ъгълът при C е прав. Острите ъгли на △ABC имат сбор 90°."], "∠C = 90°, x = 90° − " + x + "° = " + (90 - x) + "°.", "°"), "Окръжност с център O и диаметър AB. C е точка от окръжността. Ъгълът CAB е " + x + "°, ъгълът CBA е x.", s); }
    s = cir() + L(CO, Pa, "ln") + L(CO, Pb, "ln") + L(Pc, Pa, "ln-acc") + L(Pc, Pb, "ln-acc") + dot(CO) + pt(a, "A") + pt(b, "B") + pt(e, "C") + A(CO, Pa, Pb, k ? "x" : c + "°", 18, k ? X1 : null) + A(Pc, Pa, Pb, k ? c / 2 + "°" : "x", 22, k ? null : X1) + best(CO, "O", [[CO, Pa], [CO, Pb], [Pc, Pa], [Pc, Pb], [CO, at(CO, 30, m)]], 16) + "</svg>";
    return pic(num("O е центърът на окръжността. Колко градуса е ъгълът x?", k ? c : c / 2, ["Двата ъгъла се опират на една и съща дъга AB. Единият е централен, другият – вписан.", k ? "Централният ъгъл е два пъти по-голям от вписания." : "Вписаният ъгъл е половината от централния."], k ? "x = 2 · " + c / 2 + "° = " + c + "°." : "x = " + c + "° : 2 = " + c / 2 + "°.", "°"), "Окръжност с център O. Точките A, B и C са на окръжността. " + (k ? "Вписаният ъгъл ACB е " + c / 2 + "°, централният ъгъл AOB е x." : "Централният ъгъл AOB е " + c + "°, вписаният ъгъл ACB е x."), s);
  });

  G("g8.circle-other-angles", "picArcAngles", function (g) {
    var k = ri(g, 0, 2), a, b, s, x, q;
    if (k === 0) { a = ri(g, 25, 60) * 2; b = ri(g, 20, 50) * 2; x = (a + b) / 2; var c1 = (360 - a - b) / 2, t = 90 - a / 2 + pick(g, [-10, 0, 10]), p = [t, t + a, t + a + c1, t + a + c1 + b], M = cross(on(p[0]), on(p[2]), on(p[1]), on(p[3]));
      s = cir() + L(on(p[0]), on(p[2]), "ln") + L(on(p[1]), on(p[3]), "ln") + arc(CO, CR, p[0], p[1], "ln-acc") + arc(CO, CR, p[2], p[3], "ln-acc") + pt(p[0], "B") + pt(p[1], "A") + pt(p[2], "D") + pt(p[3], "C") + N(CO, a + "°", t + a / 2, CR + 12 + 10 * Math.abs(Math.cos(rad(t + a / 2)))) + N(CO, b + "°", p[2] + b / 2, CR + 12 + 10 * Math.abs(Math.cos(rad(p[2] + b / 2)))) + A(M, on(p[0]), on(p[1]), "x", 16, X1) + "</svg>";
      return pic(num("Хордите се пресичат вътре в окръжността. Дадени са дъгите AB и CD. Колко градуса е ъгълът x?", x, ["Върхът на ъгъла е вътре в окръжността. Ъгълът е полусборът на двете дъги.", "Събери " + a + "° и " + b + "° и раздели на 2."], "x = (" + a + "° + " + b + "°) : 2 = " + x + "°.", "°"), "Две хорди AD и BC се пресичат вътре в окръжност. Дъгата AB е " + a + "°, срещуположната ѝ дъга CD е " + b + "°. x е ъгълът между хордите срещу дъгата AB.", s); }
    if (k === 1) { b = ri(g, 10, 24) * 2; a = b + ri(g, 22, 36) * 2; if (a > 150) a = 150; x = (a - b) / 2; q = fit([[-1, 1], [-1, -1], [Math.cos(rad(a / 2)) * -1, Math.sin(rad(a / 2))]].concat([(function () { var u = [-Math.cos(rad(a / 2)), Math.sin(rad(a / 2))], v = [Math.cos(rad(b / 2)), Math.sin(rad(b / 2))]; return [v[0] + (v[0] - u[0]) * v[1] / (u[1] - v[1]), 0]; })()]), 350, 230, [44, 14, 28, 14]);
      var O = q.f([0, 0]), r = q.k, P = q[3], A1 = at(O, r, 180 - a / 2), A2 = at(O, r, 180 + a / 2), B1 = at(O, r, b / 2), B2 = at(O, r, -b / 2);
      s = SVG(350, q.H) + circ(O, r, "ln f-white") + L(P, A1, "ln") + L(P, A2, "ln") + arc(O, r, 180 - a / 2, 180 + a / 2, "ln-acc") + arc(O, r, -b / 2, b / 2, "ln-acc") + dot(P, 3.5) + N(P, "P", 0) + [A1, A2, B1, B2].map(function (z) { return dot(z, 3); }).join("") + T(O[0] - r - 6, O[1] + 5, a + "°", "t-b t-e") + T(O[0] + r - 8, O[1] + 5, b + "°", "t-b t-e") + A(P, A1, A2, "x", 24, X1) + "</svg>";
      return pic(num("Две секущи тръгват от точка P вън от окръжността. Дадени са двете дъги между тях. Колко градуса е ъгълът x?", x, ["Върхът е вън от окръжността. Ъгълът е полуразликата на двете дъги.", "Извади по-малката дъга от по-голямата и раздели на 2."], "x = (" + a + "° − " + b + "°) : 2 = " + x + "°.", "°"), "Окръжност и точка P вън от нея. От P тръгват две секущи. Далечната дъга между тях е " + a + "°, близката е " + b + "°. x е ъгълът при P.", s); }
    a = ri(g, 50, 80) * 2; x = a / 2; q = 270; b = q + a; s = SVG(300, 240) + circ(CO, CR, "ln f-white") + L([28, 212], [272, 212], "ln") + L(on(270), on(b), "ln") + arc(CO, CR, 270, b, "ln-acc") + dot(on(270), 3.5) + T(150, 231, "A", "t-b t-m") + pt(b, "B") + N(CO, a + "°", 270 + a / 2, CR + 24) + A(on(270), [272, 212], on(b), "x", 24, X1) + "</svg>";
    return pic(num("Правата е допирателна в точка A, а AB е хорда. Дадена е дъгата AB. Колко градуса е ъгълът x?", x, ["Ъгълът между допирателна и хорда е периферен ъгъл.", "Той е половината от дъгата, която огражда."], "x = " + a + "° : 2 = " + x + "°.", "°"), "Окръжност с допирателна в точка A и хорда AB. Дъгата AB вътре в ъгъла е " + a + "°. x е ъгълът между допирателната и хордата.", s);
  });

  G("g8.circle-common-tangents", "picCommonTangents", function (g) {
    var k = ri(g, 0, 4), r = ri(g, 2, 5), Rr = r + ri(g, 2, 5), d = [Rr + r + ri(g, 1, 3), Rr + r, ri(g, Rr - r + 1, Rr + r - 1), Rr - r, Rr - r - 1][k], n = [4, 3, 2, 1, 0][k], w = Math.max(2 * Rr, Rr + d + r), u = Math.min(312 / w, 104 / Rr), a = [(340 - w * u) / 2 + Rr * u, 14 + Rr * u], b = [a[0] + d * u, a[1]];
    b = [a[0] + d * u, a[1]];
    var nm = ["външни една за друга", "допират се външно", "пресичат се в две точки", "допират се вътрешно", "едната е вътре в другата, без обща точка"][k];
    return pic(num("Колко общи допирателни имат двете окръжности?", n, ["Определи взаимното положение: колко общи точки имат и едната вътре ли е в другата?", "Окръжностите " + ["нямат обща точка и са една до друга. Има външни и вътрешни общи допирателни.", "се допират външно. Една от допирателните минава през общата точка.", "се пресичат. Има само външни общи допирателни.", "се допират вътрешно. Търси права през общата точка.", "нямат обща точка, а малката е вътре. Може ли права да докосне и двете отвън?"][k]], ["Окръжностите са външни една за друга. Две допирателни минават от една и съща страна на двете, а други две минават между тях. Общо са 4.", "Окръжностите се допират външно. Две допирателни минават от една и съща страна на двете, а третата е през общата им точка. Общо са 3.", "Окръжностите се пресичат, затова между тях не минава допирателна. Остават двете, които са от една и съща страна на двете окръжности.", "Окръжностите се допират вътрешно. Само правата през общата им точка докосва и двете. Допирателната е 1.", "Едната окръжност е вътре в другата, без обща точка. Права, която докосва малката, пресича голямата. Общи допирателни няма."][k]),
      "Две окръжности с радиуси " + Rr + " cm и " + r + " cm, разстояние между центровете " + d + " cm: " + nm + ".", SVG(340, 28 + 2 * Rr * u) + circ(a, Rr * u, "ln f-white") + circ(b, r * u, "ln " + 'f-sky" fill-opacity="0.2') + dot(a, 3) + dot(b, 3) + "</svg>");
  });

  // триъгълник ABC, вписан в окръжността: дъгите срещу A и B са 2a и 2b
  function inTri(a, b) { var t = 270 - (180 - a - b); return [on(t), on(t + 2 * (180 - a - b)), on(t + 2 * (180 - a - b) + 2 * a)].concat([[t, t + 2 * (180 - a - b), t + 2 * (180 - a - b) + 2 * a]]); }

  G("g8.inscribed-circumcircle", "picCircumcircle", function (g) {
    var k = ri(g, 0, 2), a, b, p, s, r;
    if (k === 0) { r = ri(g, 3, 20); var t = ri(g, 50, 130), h = g() < 0.5; s = cir() + poly([on(180), on(0), on(t)], "ln") + right(on(t), on(180), on(0)) + dot(CO) + L(CO, on(t), "ln-acc") + T(CO[0], CO[1] + 20, "O", "t-b t-m") + pt(180, "A") + pt(0, "B") + pt(t, "C") + (h ? halo(T(mid(CO, on(t))[0], mid(CO, on(t))[1] + 5, r + " cm", "t-b t-m")) : T(CO[0] + 45, CO[1] + 20, "AB = " + 2 * r + " cm", "t-m").replace(/x="[\d.]+"/, 'x="' + (CO[0] + 0) + '"').replace(/y="[\d.]+"/, 'y="' + (CO[1] + 38) + '"')) + "</svg>";
      return pic(num("Около правоъгълния △ABC е описана окръжност с център O. Колко сантиметра е " + (h ? "хипотенузата AB" : "радиусът OC") + "?", h ? 2 * r : r, ["Центърът на описаната окръжност е средата на хипотенузата.", h ? "AB е диаметър, а OC е радиус." : "OC е радиус, AB е диаметър. Раздели " + 2 * r + " на 2."], h ? "AB = 2 · " + r + " = " + 2 * r + " cm." : "OC = " + 2 * r + " : 2 = " + r + " cm.", "cm"), "Окръжност с център O, в нея правоъгълен триъгълник ABC с прав ъгъл при C. AB минава през O. " + (h ? "OC = " + r + " cm." : "AB = " + 2 * r + " cm."), s); }
    a = ri(g, 45, 75); b = ri(g, 45, 75); while (180 - a - b < 42) b--; while (180 - a - b > 66) b++; p = inTri(a, b); var c = 180 - a - b, x = k === 1 ? 2 * c : 90 - c;
    s = cir() + poly(p.slice(0, 3), "ln") + L(CO, p[0], "ln-acc") + L(CO, p[1], "ln-acc") + dot(CO) + N(CO, "O", 90) + pt(p[3][0], "A") + pt(p[3][1], "B") + pt(p[3][2], "C") + A(p[2], p[0], p[1], c + "°", 20) + (k === 1 ? A(CO, p[0], p[1], "x", 16, X1) : A(p[0], p[1], CO, "x", 28, X1)) + "</svg>";
    return pic(num("O е центърът на описаната около △ABC окръжност. Колко градуса е ъгълът x?", x, ["∠AOB е централен, а ∠ACB е вписан към същата дъга.", k === 1 ? "Централният ъгъл е два пъти по-голям от вписания." : "∠AOB = 2 · " + c + "° = " + 2 * c + "°. △AOB е равнобедрен, защото OA и OB са радиуси."], k === 1 ? "x = 2 · " + c + "° = " + x + "°." : "x = (180° − " + 2 * c + "°) : 2 = " + x + "°.", "°"), "Остроъгълен триъгълник ABC, вписан в окръжност с център O. Ъгълът при C е " + c + "°. Начертани са радиусите OA и OB. x е ъгълът " + (k === 1 ? "AOB." : "OAB."), s);
  });

  G("g8.inscribed-incircle", "picIncircle", function (g) {
    var x, y, z; do { x = ri(g, 2, 9); y = ri(g, 2, 9); z = ri(g, 2, 9); } while (Math.max(x, y, z) > 2.6 * Math.min(x, y, z) || Math.min(x, y, z) < 2);
    var a = y + z, b = x + z, c = x + y, p = fit(sss(a, b, c), 330, 236, [30, 24, 30, 34]), P = x + y + z, r = Math.sqrt(x * y * z / P) * p.k, F = mix(p[0], p[1], x / c), D = mix(p[1], p[2], y / a), Q = mix(p[2], p[0], z / b), I = [F[0], F[1] - r], k = ri(g, 0, 2);
    var s = SVG(330, p.H) + poly(p, "ln f-white") + circ(I, r, "ln-acc") + dot(I, 3) + [F, D, Q].map(function (q) { return dot(q, 3.5); }).join("") + names(p, "ABC") + E(p[0], F, p[2], x + "", "t-b", 8) + E(p[1], D, p[0], y + "", "t-b", 8) + E(p[2], Q, p[1], z + "", "t-b", 8) + "</svg>";
    var q = [["обиколката на △ABC", 2 * P, "Страните са " + c + ", " + a + " и " + b + " cm. Събери ги.", "P = 2 · (" + x + " + " + y + " + " + z + ") = " + 2 * P], ["страната AB", c, "Отсечката от B до допирната точка на AB е " + y + " cm.", "AB = " + x + " + " + y + " = " + c], ["страната BC", a, "Отсечката от C до допирната точка на BC е " + z + " cm.", "BC = " + y + " + " + z + " = " + a]][k];
    return pic(num("В △ABC е вписана окръжност. Мерките са в сантиметри. Колко сантиметра е " + q[0] + "?", q[1], ["Допирателните отсечки от един връх са равни.", q[2]], q[3] + " cm.", "cm"), "Триъгълник ABC с вписана окръжност. Допирателните отсечки: от A – " + x + ", от B – " + y + ", от C – " + z + ".", s);
  });

  G("g8.inscribed-orthocenter", "picSpecialPoints", function (g) {
    var t = pick(g, [[58, 68], [66, 56], [70, 60], [54, 72], [62, 64], [72, 58]]), p = fit(aas(t[0], t[1]), 320, 230), k = ri(g, 0, 5), s = SVG(320, p.H) + poly(p, "ln f-white"), i, O, nm = ["медицентър", "ортоцентър", "център на вписаната окръжност", "център на описаната окръжност"], cs = [];
    for (i = 0; i < 3; i++) cs.push([p[i], p[(i + 1) % 3], p[(i + 2) % 3]]);
    if (k > 3) { var c = 180 - t[0] - t[1], H1 = foot(p[0], p[1], p[2]), H2 = foot(p[1], p[0], p[2]); O = cross(p[0], H1, p[1], H2); s += L(p[0], H1, "ln-acc") + L(p[1], H2, "ln-acc") + right(H1, p[0], p[1]) + right(H2, p[1], p[0]) + A(p[2], p[0], p[1], c + "°") + A(O, p[0], p[1], "x", 14, X1) + dot(O) + names(p, "ABC") + N(O, "H", 90, 15) + "</svg>";
      return pic(num("H е пресечната точка на две височини. Колко градуса е ъгълът x?", 180 - c, ["Гледай четириъгълника с върхове C, H и двете основи на височините.", "В него два ъгъла са прави. Другите два – при C и при H – имат сбор 180°. x е връхен на ъгъла при H."], "x = 180° − " + c + "° = " + (180 - c) + "°.", "°"), "Триъгълник ABC с височини от A и от B, които се пресичат в H. Ъгълът при C е " + c + "°. x е ъгълът AHB.", s); }
    if (k === 0) { cs.forEach(function (q, i) { var M = mid(q[1], q[2]); s += L(q[0], M, "ln-acc w1") + tick(q[1], M, i + 1) + tick(M, q[2], i + 1); }); O = cross(p[0], mid(p[1], p[2]), p[1], mid(p[0], p[2])); }
    if (k === 1) { cs.forEach(function (q) { var F = foot(q[0], q[1], q[2]); s += L(q[0], F, "ln-acc w1") + right(F, q[0], q[1], 9); }); O = cross(p[0], foot(p[0], p[1], p[2]), p[1], foot(p[1], p[0], p[2])); }
    var B = function (q) { return mix(q[1], q[2], dist(q[0], q[1]) / (dist(q[0], q[1]) + dist(q[0], q[2]))); };
    if (k === 2) { cs.forEach(function (q, i) { var F = B(q); s += A(q[0], q[1], F, "", 20 + i * 2, "ln w1") + A(q[0], F, q[2], "", 20 + i * 2, "ln w1") + (i ? A(q[0], q[1], F, "", 24 + i * 2, "ln w1") + A(q[0], F, q[2], "", 24 + i * 2, "ln w1") : "") + (i > 1 ? A(q[0], q[1], F, "", 32, "ln w1") + A(q[0], F, q[2], "", 32, "ln w1") : "") + L(q[0], F, "ln-acc w1"); }); O = cross(p[0], B(cs[0]), p[1], B(cs[1])); }
    if (k === 3) { var pb = function (a, b) { var m = mid(a, b); return [m, [m[0] + b[1] - a[1], m[1] - b[0] + a[0]]]; }, u = pb(p[0], p[1]), v = pb(p[0], p[2]); O = cross(u[0], u[1], v[0], v[1]); cs.forEach(function (q, i) { var M = mid(q[1], q[2]); s += L(O, mix(O, M, 1 + 14 / dist(O, M)), "ln-acc w1") + right(M, O, q[1], 9) + tick(q[1], M, i + 1) + tick(M, q[2], i + 1); }); }
    s += dot(O, 5) + names(p, "ABC") + "</svg>";
    var w = ["Линиите минават през средите на страните и през върховете.", "Линиите от върховете сключват прав ъгъл със страните.", "Линиите делят ъглите на равни части.", "Линиите минават през средите на страните и са перпендикулярни на тях."][k], ln = ["медианите", "височините", "ъглополовящите", "симетралите на страните"][k];
    return pic(chFixed("Знаците по чертежа показват какви са трите линии. Коя точка на триъгълника е отбелязана?", nm, nm[k], ["Виж знаците: среди, прави ъгли или равни ъгли. Какви са линиите?", w + " Коя забележителна точка е пресечната им точка?"], "Това е пресечната точка на " + ln + " – " + nm[k] + "."), "Триъгълник ABC с ъгли " + t[0] + "° при A и " + t[1] + "° при B. Три линии се пресичат в една точка. " + w, s);
  });

  G("g8.inscribed-cyclic-quad", "picCyclicQuad", function (g) {
    var d, i; do { d = [ri(g, 30, 65), ri(g, 30, 65), ri(g, 30, 65)]; d.push(180 - sum(d)); } while (d[3] < 28 || d[3] > 70 || Math.abs(d[0] + d[1] - 90) < 4);
    // половинките на дъгите AB, BC, CD, DA
    var t = [225 - 0]; for (i = 0; i < 3; i++) t.push(t[i] + 2 * d[i]); var P = t.map(on), al = d[1] + d[2], be = d[2] + d[3], k = g() < 0.5, x = k ? 180 - al : 180 - be, s = cir() + poly(P, "ln") + t.map(function (q, i) { return pt(q, "ABCD"[i]); }).join("") + A(P[0], P[1], P[3], al + "°") + A(P[1], P[2], P[0], be + "°") + (k ? A(P[2], P[3], P[1], "x", 18, X1) : A(P[3], P[0], P[2], "x", 18, X1)) + "</svg>";
    return pic(num("Четириъгълникът ABCD е вписан в окръжност. Колко градуса е ъгълът x?", x, ["Срещуположните ъгли на вписан четириъгълник имат сбор 180°.", "Ъгълът x е срещу ъгъла при " + (k ? "A" : "B") + ". Не го бъркай със съседния."], "x = 180° − " + (k ? al : be) + "° = " + x + "°.", "°"), "Четириъгълник ABCD, вписан в окръжност. Ъгълът при A е " + al + "°, при B – " + be + "°. x е ъгълът при " + (k ? "C." : "D."), s);
  });

  G("g8.inscribed-tangential-quad", "picTangentialQuad", function (g) {
    var t, lo = 0.01, hi = 60, r, i; do { t = [ri(g, 2, 8), ri(g, 2, 8), ri(g, 2, 8), ri(g, 2, 8)]; } while (Math.max.apply(null, t) > 2.5 * Math.min.apply(null, t));
    for (i = 0; i < 60; i++) { r = (lo + hi) / 2; if (sum(t.map(function (q) { return 2 * deg(Math.atan(r / q)); })) > 360) hi = r; else lo = r; }
    // посоки към допирните точки: между AB, BC, CD, DA; върхът i е между DA и AB (i = 0) и т.н.
    var u = [270], V = [], S; for (i = 1; i < 4; i++) u.push(u[i - 1] + 2 * deg(Math.atan(t[i] / r))); u.unshift(u[3]);
    for (i = 0; i < 4; i++) { var h = deg(Math.atan(t[i] / r)), dr = (i === 0 ? 270 - h : u[i] + h); S = Math.hypot(r, t[i]); V.push([S * Math.cos(rad(dr)), S * Math.sin(rad(dr))]); }
    var p = fit(V, 330, 250, [40, 30, 40, 36]), O = p.f([0, 0]), a = [t[0] + t[1], t[1] + t[2], t[2] + t[3], t[3] + t[0]], k = ri(g, 0, 3), nm = ["AB", "BC", "CD", "DA"], op = (k + 2) % 4, s = SVG(330, p.H) + poly(p, "ln f-white") + circ(O, r * p.k, "ln-acc") + names(p, "ABCD");
    a.forEach(function (v, i) { s += E(p[i], p[(i + 1) % 4], O, i === k ? "x" : v + "", "t-b", 7); });
    return pic(num("Четириъгълникът е описан около окръжност. Мерките са в сантиметри. Колко сантиметра е x?", a[k], ["При описан четириъгълник сборовете на срещуположните страни са равни.", "Другите две срещуположни страни имат сбор " + a[(k + 1) % 4] + " + " + a[(k + 3) % 4] + " = " + (a[(k + 1) % 4] + a[(k + 3) % 4]) + ". Извади страната срещу x."], "x = " + a[(k + 1) % 4] + " + " + a[(k + 3) % 4] + " − " + a[op] + " = " + a[k] + " cm.", "cm"), "Четириъгълник ABCD, описан около окръжност. " + nm.map(function (n, i) { return n + (i === k ? " е x" : " = " + a[i]); }).join(", ") + ".", s + "</svg>");
  });


  /* ================= 9. клас: вероятности ================= */

  // двете окръжности на Вен с оцветена част; k: 0 – сечение, 1 – A без B, 2 – B без A
  function lens(k) {
    var P = "166 44.8", Q = "166 163.2", a = " A72 72 0 ", d = k === 0 ? "M" + P + a + "0 1 " + Q + a + "0 1 " + P : k === 1 ? "M" + P + a + "1 0 " + Q + a + "0 1 " + P : "M" + P + a + "1 1 " + Q + a + "0 0 " + P;
    return '<path class="no-stroke f-acc" fill-opacity="0.55" d="' + d + ' Z"/>';
  }

  G("g9.probability-sets", "picSetShade", function (g) {
    var a = ri(g, 2, 14), c = ri(g, 1, 9), b = ri(g, 2, 14), o = ri(g, 1, 9), k = ri(g, 0, 4), on = [[0, 1, 2], [0], [0, 1], [0, 2], [2]][k], v = on.map(function (i) { return [c, a, b][i]; }), nm = ["обединението A ∪ B", "сечението A ∩ B", "множеството A", "множеството B", "разликата „B без A“"][k];
    var s = SVG(330, 196) + rect(6, 6, 318, 184, "ln") + on.map(lens).join("") + circ([125, 104], 72, "ln") + circ([207, 104], 72, "ln") + T(66, 38, "A", "t-b t-m") + T(266, 38, "B", "t-b t-m") + T(24, 28, "U", "t-b t-m") + T(94, 110, a, "t-b t-m") + T(166, 110, c, "t-b t-m") + T(238, 110, b, "t-b t-m") + T(304, 178, o, "t-b t-m") + "</svg>", al = "Диаграма на Вен. " + vennAlt(a, c, b, o) + " Оцветената част е " + nm + ".";
    if (k < 4 && g() < 0.4) return pic(ch(g, "Кое множество е оцветено?", ["A ∪ B", "A ∩ B", "A", "B"][k], ["A ∪ B", "A ∩ B", "A", "B", "допълнението на A"].filter(function (x) { return x !== ["A ∪ B", "A ∩ B", "A", "B"][k]; }), ["Виж кои части са оцветени: само A, общата част, само B.", ["Оцветено е всичко, което е в поне едното множество.", "Оцветена е само частта, която е и в A, и в B.", "Оцветен е целият кръг A заедно с общата част.", "Оцветен е целият кръг B заедно с общата част."][k]], ["Оцветено е всичко, което е в A, в B или и в двете. Това е обединението A ∪ B.", "Оцветено е само общото за двата кръга. Това е сечението A ∩ B.", "Оцветен е целият кръг A заедно с общата част, а от B няма друго. Това е множеството A.", "Оцветен е целият кръг B заедно с общата част, а от A няма друго. Това е множеството B."][k]), al.replace(/ Оцветената.*/, " Оцветени са: " + on.map(function (i) { return ["общата част", "частта само в A", "частта само в B"][i]; }).join(", ") + "."), s);
    if (g() < 0.4) return pic(num("U е множеството на всички елементи. Числата показват колко елемента има във всяка част. Колко елемента има допълнението на A?", b + o, ["Допълнението на A са всички елементи от U, които не са в A.", "Събери елементите само в B и елементите извън двете множества."], "В допълнението на A влиза всичко извън кръга A: " + b + " само в B и " + o + " извън двата кръга. " + b + " + " + o + " = " + (b + o) + "."), al.replace(/ Оцветената.*/, ""), s.replace(/<path class="no-stroke.*?\/>/g, ""));
    return pic(num("Числата показват колко елемента има във всяка част. Колко елемента има оцветеното множество?", sum(v), ["Виж кои части са оцветени.", v.length > 1 ? "Събери числата в оцветените части." : "Прочети числото в оцветената част. Не добавяй съседните."], (k === 4 ? "Оцветена е " : "Оцветено е ") + nm + ". " + ["То включва и трите части на двата кръга", "Това е само общата част", "То включва и общата част", "То включва и общата част", "Това е частта от B без общото с A"][k] + ": " + (v.length > 1 ? v.join(" + ") + " = " + sum(v) : v[0]) + "."), al, s);
  });

  // дробта и съкратеният ѝ вид: 6/40 = 3/20
  function frac(m, n) { return m + "/" + n + (red(m, n) !== m + "/" + n ? " = " + red(m, n) : ""); }
  function P1(m, n) { return "P = " + m + "/" + n + (red(m, n) !== m + "/" + n ? " = " + red(m, n) : ""); }

  G("g9.probability-classical", "picCards", function (g) {
    var n = pick(g, [8, 10, 12]), c = n / 2, all = [], i, x, y; for (i = 1; i <= 30; i++) all.push(i); all = shuffle(g, all).slice(0, n);
    var T1 = [["е четно", function (v) { return v % 2 === 0; }, "Четните числа завършват на 0, 2, 4, 6 или 8."], ["е просто", function (v) { for (var q = 2; q * q <= v; q++) if (v % q === 0) return false; return v > 1; }, "Простото число е по-голямо от 1 и се дели само на 1 и на себе си."], ["се дели на 3", function (v) { return v % 3 === 0; }, "Провери сбора на цифрите."], ["е по-голямо от 20", function (v) { return v > 20; }, "Числото 20 не е по-голямо от 20."], ["е едноцифрено", function (v) { return v < 10; }, "Едноцифрените числа се пишат с една цифра."]].filter(function (q) { var m = all.filter(q[1]).length; return m > 0 && m < n; }), q = pick(g, T1), m = all.filter(q[1]).length, u = 300 / c, s = SVG(320, 150);
    all.forEach(function (v, i) { x = 12 + u * (i % c); y = 10 + 68 * Math.floor(i / c); s += rect(x, y, u - 8, 60, "ln f-white") + T(x + u / 2 - 4, y + 36, v, "t-b t-m"); });
    return pic(txt("Теглим наслепо една от картите. Каква е вероятността числото върху нея да " + q[0] + "? Запиши дроб.", fracs(m, n), ["Всички карти са равновъзможни. Преброй ги.", q[2] + " Преброй картите с това свойство и раздели на броя на всички."], (m === 1 ? "Подходяща е " : "Подходящи са ") + pl(m, "карта", "карти") + " (" + all.filter(q[1]).join(", ") + ") от " + n + ". " + P1(m, n) + "."), n + " карти с числата " + all.join(", ") + ".", s + "</svg>");
  });

  G("g9.probability-union", "picVennProb", function (g) {
    var c = ri(g, 1, 6), a = ri(g, 2, 9), b = ri(g, 2, 9), n = [20, 25, 30, 40].filter(function (x) { return x > a + b + c; })[0], o = n - a - b - c, k = ri(g, 0, 1), m = k ? a + b : a + b + c;
    return pic(txt("Числата показват колко ученици от един клас има във всяка част. В A са учещите английски, в B – немски. Избираме случайно един ученик. Каква е вероятността да учи " + (k ? "<b>точно един</b> от двата езика" : "<b>поне един</b> от двата езика") + "? Запиши дроб.", fracs(m, n), ["Намери броя на всички ученици: събери четирите числа.", "Всички са " + n + ". Събери учениците " + (k ? "само в A и само в B." : "само в A, в общата част и само в B.")], "Подходящи са " + (k ? a + " + " + b : a + " + " + c + " + " + b) + " = " + m + " от " + n + " ученици. " + P1(m, n) + "."), vennAlt(a, c, b, o), venn(a, c, b, o));
  });

  G("g9.probability-complement", "picBallsNot", function (g) {
    var n = ["бели", "сини", "жълти", "зелени"], v = n.map(function () { return ri(g, 1, 9); }), t = sum(v), k = ri(g, 0, 3), m = t - v[k];
    return pic(txt("Диаграмата показва топките в една кутия. Теглим наслепо една топка. Каква е вероятността тя да <b>не е</b> " + ["бяла", "синя", "жълта", "зелена"][k] + "? Запиши дроб.", fracs(m, t), ["Първо намери вероятността на противоположното събитие.", "Всички топки са " + t + ", от тях " + n[k] + " – " + v[k] + ". Извади P на противоположното събитие от 1."], "P = 1 − " + v[k] + "/" + t + " = " + m + "/" + t + (red(m, t) !== m + "/" + t ? " = " + red(m, t) : "") + "."), barAlt("Брой топки", n, v), bars({ names: n, v: v, step: 2, minor: 1, max: 10, title: "Брой топки" }));
  });

  /* ================= 9. клас: функции ================= */

  function GP(x0, x1, y0, y1, u) { var w = x1 - x0, h = y1 - y0; return plane({ x: [x0, x1], y: [y0, y1], u: u || Math.min(30, 320 / w, 214 / h), every: 1, everyY: 1 }); }
  // чертеж върху координатна система: числата по осите се местят от другата страна на оста, ако графиката минава през тях
  function done(p, s) {
    var ob = [], t = "";
    s.replace(/points="([^"]*)"|d="M([\d.-]+) ([\d.-]+) L([\d.-]+) ([\d.-]+)"|<circle class="ln[^"]*" cx="([\d.-]+)" cy="([\d.-]+)" r="([\d.-]+)"|<circle[^>]*cx="([\d.-]+)" cy="([\d.-]+)"/g, function (m, q, a, b, c, d, e, f, z, x, y) {
      var P = q ? q.split(" ").map(function (v) { return v.split(",").map(Number); }) : a ? [[+a, +b], [+c, +d]] : e && +z > 9 ? [] : [[+(e || x) - 3, +(f || y)], [+(e || x) + 3, +(f || y)]], i, j;
      if (e && +z > 9) for (j = 0; j < 72; j++) ob.push(at([+e, +f], +z, j * 5));
      for (i = 1; i < P.length; i++) { m = Math.ceil(dist(P[i - 1], P[i]) / 3); for (j = 0; j <= m; j++) ob.push(mix(P[i - 1], P[i], m ? j / m : 0)); }
      return "";
    });
    var bx = []; (p.base + s).replace(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)">(.*?)<\/text>/g, function (m, c, x, y, w) { w = plain(w).length * 4.4; bx.push([+x + (/t-m/.test(c) ? 0 : /t-e/.test(c) ? -w : w), y - 5, w, 6]); return m; });
    p.lab.forEach(function (l) {
      var w = plain(l[0]).length * 3.7, k, q, bad, free = function (z) { return !ob.some(function (o) { return Math.abs(o[0] - z[0]) < w + 2 && Math.abs(o[1] - z[1] + 4.5) < 7; }) && !bx.some(function (b) { return Math.abs(b[0] - z[0]) < b[2] + w + 1 && Math.abs(b[1] - z[1] + 4.5) < b[3] + 5.5; }); };
      for (k = 1; k < l.length; k++) if (free(l[k])) { q = l[k]; bx.push([q[0], q[1] - 4.5, w, 5.5]); t += T(q[0], q[1], l[0], "t-s t-m" + (l[0] === "O" ? " t-b" : "")); return; }
    });
    return SVG(p.W, p.H) + p.base + halo(t) + s + "</svg>";
  }
  // линеен израз kx + n и квадратен ax² + bx + c
  function lin(k, n) { return (k === 1 ? "" : k === -1 ? "−" : fmt(k)) + "x" + (n ? (n < 0 ? " − " : " + ") + fmt(Math.abs(n)) : ""); }
  function quad(a, b, c) { return (a === 1 ? "" : a === -1 ? "−" : fmt(a)) + "x²" + (b ? (b < 0 ? " − " : " + ") + (Math.abs(b) === 1 ? "" : fmt(Math.abs(b))) + "x" : "") + (c ? (c < 0 ? " − " : " + ") + fmt(Math.abs(c)) : ""); }

  G("g9.functions-concept", "picMapping", function (g) {
    var x = shuffle(g, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4).sort(function (a, b) { return a - b; }), y = shuffle(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, 4), m = x.map(function (q, i) { return i < 3 ? i : ri(g, 0, 2); }), k = ri(g, 0, 2); while (y.every(function (v) { return x.indexOf(v) >= 0; })) y[ri(g, 0, 3)] = 9; var Y = function (i) { return 62 + 36 * i; }, s = SVG(320, 206) + DEFS + T(74, 18, "x", "t-b t-m") + T(246, 18, "f(x)", "t-b t-m") + '<ellipse class="ln f-white" cx="74" cy="114" rx="42" ry="88"/><ellipse class="ln f-white" cx="246" cy="114" rx="42" ry="88"/>', i;
    m = shuffle(g, m); x.forEach(function (q, j) { s += T(66, Y(j) + 5, q, "t-b t-m") + T(256, Y(j) + 5, y[j], "t-b t-m") + vec([82, Y(j)], [240, Y(m[j])], "ln"); });
    var al = "Две множества със стрелки между тях. " + x.map(function (q, j) { return q + " → " + y[m[j]]; }).join(", ") + ". Вдясно има и числото " + y.filter(function (q, j) { return m.indexOf(j) < 0; }).join(", ") + ", към което няма стрелка."; s += "</svg>"; i = ri(g, 0, 3);
    if (k === 0) return pic(num("Стрелките задават функцията f. Колко е f(" + x[i] + ")?", y[m[i]], ["f(" + x[i] + ") е стойността, която функцията дава за x = " + x[i] + ".", "Намери " + x[i] + " вляво и проследи стрелката до десния овал."], "Лявото число е x, а стрелката сочи стойността f(x). От " + x[i] + " тя води до " + y[m[i]] + ", затова f(" + x[i] + ") = " + y[m[i]] + "."), al, s);
    if (k === 1) { var o = [0, 1, 2].filter(function (j) { return m.filter(function (z) { return z === j; }).length === 1; }), j = pick(g, o); return pic(num("Стрелките задават функцията f. За кое x е вярно, че f(x) = " + y[j] + "?", x[m.indexOf(j)], ["Сега знаеш стойността на функцията и търсиш x.", "Намери " + y[j] + " вдясно и тръгни назад по стрелката."], "Търсим x, чиято стрелка стига до " + y[j] + ". Такава е само една и тя тръгва от " + x[m.indexOf(j)] + ", затова f(" + x[m.indexOf(j)] + ") = " + y[j] + "."), al, s); }
    return pic(chFixed("Стрелките задават функцията f. Кое е вярно?", ["Дефиниционното множество е {" + x.join("; ") + "}.", "Дефиниционното множество е {" + y.slice().sort(function (a, b) { return a - b; }).join("; ") + "}.", "Това не е функция: две стрелки сочат към " + y[m.filter(function (z, i) { return m.indexOf(z) !== i; })[0]] + "."], "Дефиниционното множество е {" + x.join("; ") + "}.", ["Дефиниционното множество е множеството на всички стойности на x.", "От всяко x излиза точно една стрелка. Две различни x може да имат еднаква стойност."], "Стойностите на x са вляво: " + x.join(", ") + ". От всяка излиза точно една стрелка, значи f е функция."), al, s);
  });

  G("g9.functions-graph-point", "picBrokenGraph", function (g) {
    var y, ok; do { y = [0, 0, 0, 0, 0, 0, 0].map(function () { return ri(g, -3, 4); }); ok = y.every(function (v, i) { return !i || (Math.abs(v - y[i - 1]) < 5 && v * y[i - 1] >= 0 && (v || y[i - 1])); }); var z = y.filter(function (v) { return v === 0; }).length, mx = Math.max.apply(null, y); ok = ok && z > 0 && z < 4 && y.filter(function (v) { return v === mx; }).length === 1; } while (!ok);
    var p = GP(-3, 3, -3, 4, 28), Q = y.map(function (v, i) { return p.P(i - 3, v); }), s = done(p, line(Q, "ln-acc") + Q.map(function (q) { return dot(q, 3.5); }).join("")), al = "Графика – начупена линия през точките " + y.map(function (v, i) { return "(" + fmt(i - 3) + "; " + fmt(v) + ")"; }).join(", ") + ".", k = ri(g, 0, 3), i = pick(g, [0, 1, 2, 4, 5, 6]);
    if (k === 0) return pic(num("На чертежа е графиката на функцията f. Колко е f(" + fmt(i - 3) + ")?", y[i], ["Намери x = " + fmt(i - 3) + " върху хоризонталната ос.", "Върви отвесно до графиката и прочети y. Внимавай за знака."], "Графиката минава през (" + fmt(i - 3) + "; " + fmt(y[i]) + "), значи f(" + fmt(i - 3) + ") = " + fmt(y[i]) + "."), al, s);
    if (k === 1) return pic(num("Колко нули има функцията f, чиято графика е на чертежа?", z, ["Нула на функцията е x, за което f(x) = 0.", "Преброй общите точки на графиката с оста x."], "Графиката има " + pl(z, "обща точка", "общи точки") + " с оста x."), al, s);
    if (k === 2) return pic(num("Коя е най-голямата стойност на функцията f от чертежа?", mx, ["Най-голямата стойност е във високата част на графиката.", "Намери най-високата точка и прочети нейното y, а не x."], "Най-високата точка е (" + fmt(y.indexOf(mx) - 3) + "; " + fmt(mx) + "). Най-голямата стойност е " + fmt(mx) + "."), al, s);
    var w = [[i - 3, y[i] + 1], [i - 3, -y[i] || 2], [y[i], i - 3 === y[i] ? 4 : i - 3], [-(i - 3), y[i] + 2]].filter(function (q) { return !(Math.abs(q[0]) <= 3 && y[q[0] + 3] === q[1]); }).map(function (q) { return "(" + fmt(q[0]) + "; " + fmt(q[1]) + ")"; });
    return pic(ch(g, "Коя точка лежи на графиката от чертежа?", "(" + fmt(i - 3) + "; " + fmt(y[i]) + ")", w, ["Първото число е x, второто е y.", "За всяка точка намери x по хоризонталната ос и виж колко е y на графиката."], "При x = " + fmt(i - 3) + " графиката е на височина y = " + fmt(y[i]) + "."), al, s);
  });

  // графика на права в квадрат −5…5
  function linePlot(p, k, n, c) { return plot(p, function (x) { return k * x + n; }, c || "ln-acc"); }

  G("g9.functions-linear", "picLinearRead", function (g) {
    var k, n; do { k = pick(g, [-3, -2, -1, 1, 2, 3, 0.5, -0.5]); n = ri(g, -3, 3); } while (k === n || k === -n);
    var p = GP(-4, 4, -4, 4, 27), d = k % 1 ? 2 : 1, q = [d, n + k * d]; if (Math.abs(q[1]) > 4) { q = [-d, n - k * d]; } var s = done(p, linePlot(p, k, n) + dot(p.P(0, n)) + dot(p.P(q[0], q[1]))), al = "Права в координатна система. Минава през (0; " + fmt(n) + ") и (" + fmt(q[0]) + "; " + fmt(q[1]) + ").", t = ri(g, 0, 2), st = "Мини от (0; " + fmt(n) + ") до (" + fmt(q[0]) + "; " + fmt(q[1]) + "). Раздели промяната на y на промяната на x.";
    if (t === 0) return pic(num("Правата е графика на y = kx + n. Колко е k?", k, ["k показва с колко се променя y, когато x нарасне с 1.", st], "k = (" + fmt(q[1]) + " − " + par(n) + ") : " + par(q[0]) + " = " + fmt(k) + "."), al, s);
    if (t === 1) return pic(num("Правата е графика на y = kx + n. Колко е n?", n, ["n е стойността на y при x = 0.", "Виж къде правата пресича вертикалната ос."], "Правата пресича оста y в (0; " + fmt(n) + "), значи n = " + fmt(n) + "."), al, s);
    return pic(ch(g, "Коя функция има тази графика?", "y = " + lin(k, n), ["y = " + lin(-k, n), "y = " + lin(k, -n || 1), "y = " + lin(n || k + 1, k), "y = " + lin(-k, -n || -1), "y = " + lin(1 / k === k ? 2 * k : round(1 / k, 2) === 1 / k ? 1 / k : k + 1, n)], ["Намери n – там, където правата пресича оста y. После намери наклона k.", st], "n = " + fmt(n) + ", k = " + fmt(k) + ": y = " + lin(k, n) + "."), al, s);
  });

  G("g9.functions-quadratic-basic", "picParabolaBasic", function (g) {
    var a = pick(g, [1, 2, 3, 0.5, 0.25, -1, -2, -3, -0.5, -0.25]), x = Math.abs(a) < 0.3 ? 4 : Math.abs(a) < 0.6 ? 2 : 1, y = a * x * x, u = a > 0, p = GP(x > 3 ? -5 : -4, x > 3 ? 5 : 4, u ? -2 : -7, u ? 7 : 2, 23), s, t = g() < 0.5, sg = g() < 0.5 ? -1 : 1; x *= sg;
    s = done(p, plot(p, function (z) { return a * z * z; }, "ln-acc") + dot(p.P(x, y)) + halo(T(p.P(x, y)[0] + 15 * sg, p.P(x, y)[1] + (u ? 14 : -5), "M", "t-b t-m")));
    var al = "Парабола с връх в началото O, отворена " + (u ? "нагоре" : "надолу") + ". Минава през M(" + fmt(x) + "; " + fmt(y) + ").", h = ["Точката M е на графиката. Прочети координатите ѝ.", "M(" + fmt(x) + "; " + fmt(y) + "): " + fmt(y) + " = a · " + par(x) + "². Намери a."], e = fmt(y) + " = a · " + x * x + ", a = " + fmt(a) + ".";
    if (t) return pic(num("На чертежа е графиката на y = ax². Колко е a?", a, h, e), al, s);
    return pic(ch(g, "Коя функция има тази графика?", "y = " + quad(a, 0, 0), [-a, 2 * a, a / 2, -2 * a, 1 / a].filter(function (z) { return round(z, 3) === z; }).map(function (z) { return "y = " + quad(z, 0, 0); }), h, e.replace(/\.$/, ": y = " + quad(a, 0, 0) + ".")), al, s);
  });

  function parab(g) { var a = pick(g, [1, -1, 1, -1, 0.5, -0.5, 2, -2]), q = ri(g, -3, 3), m = ri(g, 1, 4) * (g() < 0.8 ? -Math.sign(a) : Math.sign(a)); if (g() < 0.12) m = 0; return { a: a, p: q, q: m, f: function (x) { return a * (x - q) * (x - q) + m; } }; }
  function parSvg(o, x) { var p = GP(-5, 5, -5, 5, 21.5); return done(p, plot(p, o.f, "ln-acc") + (x || dot)(p.P(o.p, o.q), 4)); }

  G("g9.functions-quadratic", "picVertexRead", function (g) {
    var o = parab(g), k = ri(g, 0, 2), al = "Парабола, отворена " + (o.a > 0 ? "нагоре" : "надолу") + ". Минава през " + [-1, 0, 1].map(function (d) { return "(" + fmt(o.p + d) + "; " + fmt(o.f(o.p + d)) + ")"; }).join(", ") + ".", s = parSvg(o), V = function (a, b) { return "(" + fmt(a) + "; " + fmt(b) + ")"; };
    if (k === 0) return pic(ch(g, "Кои са координатите на върха на параболата?", V(o.p, o.q), [V(o.q, o.p), V(-o.p, o.q), V(o.p, -o.q), V(-o.p, -o.q), V(o.p + 1, o.q), V(o.p, o.q + 1)], ["Върхът е най-ниската или най-високата точка на параболата.", "Първо прочети x по хоризонталната ос, после y по вертикалната."], "Върхът е в точката " + V(o.p, o.q) + "."), al, s);
    if (k === 1) return pic(num("Оста на симетрия на параболата е права x = m. Колко е m?", o.p, ["Оста на симетрия е отвесна и минава през върха.", "Прочети само първата координата на върха."], "Върхът е " + V(o.p, o.q) + ", оста е x = " + fmt(o.p) + "."), al, s);
    var D = o.q === 0 ? 0 : o.a * o.q < 0 ? 1 : -1, F = function (a, d) { return "a " + (a > 0 ? ">" : "&lt;") + " 0, D " + (d > 0 ? ">" : d < 0 ? "&lt;" : "=") + " 0"; };
    return pic(ch(g, "На чертежа е графиката на y = ax² + bx + c. Какви са знаците на a и на дискриминантата D?", F(o.a, D), [F(-o.a, D), F(o.a, D ? -D : 1), F(-o.a, D ? -D : -1), F(o.a, D ? 0 : -1)], ["Посоката на параболата показва знака на a.", "Броят на общите точки с оста x показва знака на D. Преброй ги."], "Параболата е отворена " + (o.a > 0 ? "нагоре: a > 0" : "надолу: a &lt; 0") + ". " + (D > 0 ? "С оста x има две общи точки: D > 0" : D ? "Няма общи точки с оста x: D &lt; 0" : "С оста x има една обща точка: D = 0") + "."), al, s);
  });

  G("g9.functions-extremum", "picExtremum", function (g) {
    var o, l, r, t = 0; do { o = parab(g); l = ri(g, -5, o.p); r = ri(g, Math.max(o.p, l + 2), 5); } while ((Math.abs(o.f(l)) > 5 || Math.abs(o.f(r)) > 5 || (o.p > l && o.p < r ? false : g() < 0.7) || Math.abs(o.a) < 1) && t++ < 500);
    if (t > 499) { o = { a: 1, p: 1, q: -3, f: function (x) { return (x - 1) * (x - 1) - 3; } }; l = 0; r = 3; }
    var big = g() < 0.5, v = [l, r].concat(o.p >= l && o.p <= r ? [o.p] : []).map(function (x) { return [x, o.f(x)]; }), b = v.slice().sort(function (x, y) { return big ? y[1] - x[1] : x[1] - y[1]; })[0], p = GP(-5, 5, -5, 5, 21.5);
    return pic(num("На чертежа е графиката на квадратна функция в интервала [" + fmt(l) + "; " + fmt(r) + "]. Коя е <b>най-" + (big ? "голямата" : "малката") + "</b> ѝ стойност в него?", b[1], ["Търси " + (big ? "най-високата" : "най-ниската") + " точка от начертаната част.", "Тя е при x = " + fmt(b[0]) + ". Прочети нейното y."], (big ? "Най-високата" : "Най-ниската") + " точка е (" + fmt(b[0]) + "; " + fmt(b[1]) + "). Най-" + (big ? "голямата" : "малката") + " стойност е " + fmt(b[1]) + "."),
      "Част от парабола с краища (" + fmt(l) + "; " + fmt(o.f(l)) + ") и (" + fmt(r) + "; " + fmt(o.f(r)) + "). Върхът на параболата е (" + fmt(o.p) + "; " + fmt(o.q) + ").", done(p, plot(p, o.f, "ln-acc", l, r) + v.map(function (q) { return dot(p.P(q[0], q[1])); }).join("")));
  });

  G("g9.functions-graphical-solve", "picParabolaLine", function (g) {
    var x1, x2, a, p0, q0, k, n, t = 0, f; do { a = pick(g, [1, -1]); p0 = ri(g, -3, 3); q0 = ri(g, -4, 4); f = function (x) { return a * (x - p0) * (x - p0) + q0; }; x1 = ri(g, -4, 3); x2 = ri(g, x1 + 1, 4); k = f(x2) - f(x1); } while ((Math.abs(f(x1)) > 4 || Math.abs(f(x2)) > 4 || k % (x2 - x1) || Math.abs(k / (x2 - x1)) > 2) && t++ < 2000);
    k = k / (x2 - x1); n = f(x1) - k * x1; var big = g() < 0.5, p = GP(-5, 5, -5, 5, 21.5), x = big ? x2 : x1;
    return pic(num("Начертани са параболата y = f(x) и правата y = g(x). Кой е <b>по-" + (big ? "големият" : "малкият") + "</b> корен на уравнението f(x) = g(x)?", x, ["Корените са абсцисите на общите точки на двете графики.", "Намери " + (big ? "дясната" : "лявата") + " обща точка и прочети нейното x, а не y."], "Общите точки са (" + fmt(x1) + "; " + fmt(f(x1)) + ") и (" + fmt(x2) + "; " + fmt(f(x2)) + "). Търсеният корен е " + fmt(x) + "."),
      "Парабола и права се пресичат в точките (" + fmt(x1) + "; " + fmt(f(x1)) + ") и (" + fmt(x2) + "; " + fmt(f(x2)) + ").", done(p, plot(p, f, "ln-acc") + linePlot(p, k, n, "ln-sky") + dot(p.P(x1, f(x1))) + dot(p.P(x2, f(x2)))));
  });

  G("g9.linear-systems-solutions-count", "picTwoLines", function (g) {
    var x = ri(g, -3, 3), y = ri(g, -3, 3), k1, k2, p = GP(-5, 5, -5, 5, 21.5), m = ri(g, 0, 3), KS = [-2, -1, 0, 1, 2, 0.5, -0.5], V = function (a, b) { return "(" + fmt(a) + "; " + fmt(b) + ")"; };
    if (x === y) y = x > 0 ? x - 1 : x + 1; k1 = pick(g, KS); do { k2 = pick(g, KS); } while (Math.abs(k1 - k2) < 1);
    if (m) return pic(ch(g, "Правите са графики на двете уравнения на една система. Кое е решението (x; y) на системата?", V(x, y), [V(y, x), V(-x, y), V(x, -y), V(-x, -y), V(y, -x)].concat(x && y ? [] : [V(x + 1, y), V(x, y - 1)]), ["Решението е точката, която лежи и на двете прави.", "Намери пресечната точка. Прочети първо x, после y."], "Правите се пресичат в " + V(x, y) + ". Това е единственото решение."), "Две пресичащи се прави. Едната минава през " + [k1, k2].map(function (k) { return V(x - 2, y - 2 * k) + " и " + V(x + 2, y + 2 * k); }).join(", другата – през ") + ".", done(p, linePlot(p, k1, y - k1 * x) + linePlot(p, k2, y - k2 * x, "ln-sky") + dot(p.P(x, y))));
    var n = ri(g, -2, 0), d = ri(g, 2, 3), c = ["нито едно", "точно едно", "точно две", "безброй много"]; k1 = pick(g, [-1, 1, 2, -2, 0.5]);
    return pic(chFixed("Правите са графики на двете уравнения на една система. Те имат еднакъв наклон. Колко решения има системата?", c, c[0], ["Всяко решение е обща точка на двете прави.", "Правите са успоредни. Колко общи точки имат успоредни прави, които не съвпадат?"], "Успоредните прави нямат обща точка. Системата няма решение."), "Две успоредни прави с наклон " + fmt(k1) + ". Пресичат оста y в " + fmt(n) + " и " + fmt(n + d) + ".", done(p, linePlot(p, k1, n) + linePlot(p, k1, n + d, "ln-sky")));
  });

  G("g9.linear-systems-two-var-eq", "picLineEquation", function (g) {
    var a, b, c, x1, y1, x2, y2; do { a = pick(g, [1, 2, 3]); b = pick(g, [1, -1, 2, -2, 3]); x1 = ri(g, -3, 1); y1 = ri(g, -4, 4); c = a * x1 + b * y1; x2 = x1 + Math.abs(b); y2 = y1 - a * Math.sign(b); } while (gcd(a, b) > 1 || Math.abs(y2) > 4 || c === 0 || (a === 1 && b === 1 && c === 1) || x1 === y1);
    var F = function (a, b, c) { return coef(a, "x") + (b < 0 ? " − " : " + ") + coef(Math.abs(b), "y") + " = " + fmt(c); }, ok = function (a, b, c) { return a * x1 + b * y1 === c && a * x2 + b * y2 === c; }, p = GP(-5, 5, -5, 5, 21.5), V = function (a, b) { return "(" + fmt(a) + "; " + fmt(b) + ")"; };
    var w = [[a, -b, c], [a, b, -c], [a, b, c + 1], [Math.abs(b), a, c], [a, -b, -c], [a, b, c - 1]].filter(function (q) { return !ok(q[0], q[1], q[2]); }).map(function (q) { return F(q[0], q[1], q[2]); }), P = [p.P(x1, y1), p.P(x2, y2)];
    return pic(ch(g, "На кое уравнение са решения <b>всички</b> точки от правата?", F(a, b, c), w, ["Прочети координатите на двете отбелязани точки.", "Точките са " + V(x1, y1) + " и " + V(x2, y2) + ". Замести ги в уравненията. И двете трябва да дават вярно равенство."], "За " + F(a, b, c) + ": точката " + V(x1, y1) + " дава " + fmt(a) + " · " + par(x1) + " + " + par(b) + " · " + par(y1) + " = " + fmt(c) + ". И " + V(x2, y2) + " е решение."),
      "Права през точките " + V(x1, y1) + " и " + V(x2, y2) + ".", done(p, linePlot(p, -a / b, c / b) + P.map(function (q) { return dot(q); }).join("")));
  });

  /* ================= 9. клас: подобие ================= */

  G("g9.similarity-thales", "picThales", function (g) {
    var m, n, a, b, t; do { m = ri(g, 2, 8); n = ri(g, 2, 8); a = ri(g, 1, 6); b = ri(g, 1, 6); t = m / (m + n); } while (a === b || t < 0.3 || t > 0.72 || m * a % b || a / b > 1.6 || b / a > 1.6 || n * a % b || m * a / b > 14 || n * a / b > 14 || m * a / b < 2 || n * a / b < 2);
    var v = [["CM", m], ["MA", n], ["CN", m * a / b], ["NB", n * a / b]], k = ri(g, 0, 3), q = fit(sss((m + n) * a / b, m + n, (m + n) * Math.sqrt(1 + a * a / b / b - 0.8 * a / b)), 320, 236, [34, 26, 34, 34]), C = q[2], M = mix(C, q[0], t), Q = mix(C, q[1], t), sg = [[C, M, q[1]], [M, q[0], q[1]], [C, Q, q[0]], [Q, q[1], q[0]]];
    var s = SVG(320, q.H) + poly(q, "ln f-white") + L(M, Q, "ln-acc") + dot(M, 3.5) + dot(Q, 3.5) + names(q, "ABC") + best(M, "M", [[q[0], C], [M, Q], [M, at(M, 30, 0)]], 15) + best(Q, "N", [[q[1], C], [M, Q], [Q, at(Q, 30, 180)]], 15);
    sg.forEach(function (z, i) { s += E(z[0], z[1], z[2], i === k ? "x" : v[i][1] + "", "t-b", 7); });
    return pic(num("MN ∥ AB. Мерките са в сантиметри. Колко сантиметра е x?", v[k][1], ["По теоремата на Талес CM : MA = CN : NB.", "x е " + v[k][0] + ". Състави пропорцията и умножи на кръст: " + ["CM · NB = MA · CN", "MA · CN = CM · NB", "CN · MA = CM · NB", "NB · CM = MA · CN"][k] + "."], "x = " + [v[1][1] + " · " + v[2][1] + " : " + v[3][1], v[0][1] + " · " + v[3][1] + " : " + v[2][1], v[0][1] + " · " + v[3][1] + " : " + v[1][1], v[1][1] + " · " + v[2][1] + " : " + v[0][1]][k] + " = " + v[k][1] + " cm.", "cm"),
      "Триъгълник ABC. M е на AC, N е на BC, MN ∥ AB. " + v.map(function (z, i) { return z[0] + (i === k ? " е x" : " = " + z[1]); }).join(", ") + ".", s + "</svg>");
  });

  // два подобни триъгълника един до друг: q – триъгълник [A, B, C], k – коефициент (вторият е по-голям)
  function twin(q, k, w, hh, m) {
    var W = q[1][0], n = q.map(function (z) { return [z[0] * k + W + 0.22 * W * (1 + k), z[1] * k]; }), p = fit(q.concat(n), w, hh, m || [30, 24, 32, 32]);
    return { H: p.H, a: p.slice(0, 3), b: p.slice(3) };
  }
  function marks(p) { return A(p[0], p[1], p[2], "", 15) + A(p[1], p[2], p[0], "", 15) + A(p[1], p[2], p[0], "", 19, "ln"); }

  G("g9.similarity-concept", "picSimilarPair", function (g) {
    var z = pick(g, [[4, 5, 6], [5, 6, 8], [6, 7, 8], [4, 6, 7], [6, 8, 9], [5, 4, 7], [8, 6, 10]]), k = pick(g, [1.5, 2, 2.5, 1.5, 3]); if (z.some(function (v) { return v * k % 1; })) k = 2;
    var t = twin(sss(z[0], z[1], z[2]), k, 384, 210, [28, 22, 28, 32]), i = ri(g, 0, 2), j = (i + 1 + ri(g, 0, 1)) % 3, up = g() < 0.65, sd = [[1, 2, 0], [2, 0, 1], [0, 1, 2]], nm = ["BC", "AC", "AB"], n1 = ["B₁C₁", "A₁C₁", "A₁B₁"], l = function (p, i, v) { return E(p[sd[i][0]], p[sd[i][1]], p[sd[i][2]], v, "t-b", 7); }, x = up ? z[i] * k : z[i];
    var s = SVG(384, t.H) + poly(t.a, "ln f-white") + poly(t.b, "ln f-white") + marks(t.a) + marks(t.b) + names(t.a, "ABC") + names(t.b, ["A₁", "B₁", "C₁"]) + l(t.a, j, z[j] + "") + l(t.b, j, z[j] * k + "") + l(t.a, i, up ? z[i] + "" : "x") + l(t.b, i, up ? "x" : z[i] * k + "") + "</svg>";
    return pic(num("Еднаквите знаци показват равни ъгли. Мерките са в сантиметри. Колко сантиметра е x?", x, ["Триъгълниците са подобни. Намери съответни страни, които са дадени и в двата.", nm[j] + " и " + n1[j] + " са съответни: k = " + z[j] * k + " : " + z[j] + " = " + fmt(k) + ". Приложи същото отношение за " + nm[i] + " и " + n1[i] + "."], up ? "x = " + z[i] + " · " + fmt(k) + " = " + x + " cm." : "x = " + z[i] * k + " : " + fmt(k) + " = " + x + " cm.", "cm"),
      "Два подобни триъгълника ABC и A₁B₁C₁ с равни ъгли при A и A₁ и при B и B₁. " + nm[j] + " = " + z[j] + ", " + n1[j] + " = " + z[j] * k + ", " + nm[i] + (up ? " = " + z[i] + ", " + n1[i] + " е x." : " е x, " + n1[i] + " = " + z[i] * k + "."), s);
  });

  G("g9.similarity-criteria", "picSimilarWhy", function (g) {
    var z = pick(g, [[8, 10, 12], [10, 12, 14], [12, 14, 16], [8, 12, 14], [12, 16, 18], [10, 14, 12], [6, 8, 8], [14, 16, 20]]), k = 1.5, q = sss(z[0], z[1], z[2]), t = twin(q, k, 384, 210, [28, 22, 28, 32]), i = ri(g, 0, 3), an = [between(q[0], q[1], q[2])[1], between(q[1], q[2], q[0])[1]].map(Math.round), l = function (p, a, b, c, v) { return E(p[a], p[b], p[c], v + "", "t-b", 7); };
    var C = ["равни са по два ъгъла", "две страни са пропорционални и ъглите между тях са равни", "трите страни са пропорционални", "дадените мерки не стигат"], s = SVG(384, t.H) + poly(t.a, "ln f-white") + poly(t.b, "ln f-white") + names(t.a, "ABC") + names(t.b, ["A₁", "B₁", "C₁"]), al = "Триъгълници ABC и A₁B₁C₁. ";
    [[t.a, 1, ""], [t.b, k, "₁"]].forEach(function (u) { var p = u[0], m = u[1], I = u[2], nn = function (w) { return w.split("").join(I) + I; };
      if (i < 2 || i === 3) s += A(p[0], p[1], p[2], an[0] + "°"); if (i === 0) s += A(p[1], p[2], p[0], an[1] + "°"); if (i > 0) { s += l(p, 0, 1, 2, z[2] * m); al += nn("AB") + " = " + z[2] * m + ", "; } if (i === 1 || i === 2) { s += l(p, 0, 2, 1, z[1] * m); al += nn("AC") + " = " + z[1] * m + ", "; } if (i === 2) { s += l(p, 1, 2, 0, z[0] * m); al += nn("BC") + " = " + z[0] * m + ", "; }
      if (i !== 2) al += "ъгъл " + nn("A") + " = " + an[0] + "°" + (i === 0 ? ", ъгъл " + nn("B") + " = " + an[1] + "°" : "") + ", "; });
    var e = ["Равни са ъглите при A и A₁ и при B и B₁. Сборът на ъглите е 180°, затова и третите ъгли са равни. Два равни ъгъла стигат.", "Ъгълът при A е равен на ъгъла при A₁. Страните до него са пропорционални: " + z[2] + " : " + z[2] * k + " = " + z[1] + " : " + z[1] * k + " = 2 : 3.", "Дадени са само страни, без ъгли. И трите отношения са равни: " + z[2] + " : " + z[2] * k + " = " + z[1] + " : " + z[1] * k + " = " + z[0] + " : " + z[0] * k + " = 2 : 3.", "Известни са само един равен ъгъл и една двойка страни. Това не е признак за подобност: трябва още един равен ъгъл или отношението на другите страни до този ъгъл – AC и A₁C₁."][i];
    return pic(chFixed("Можем ли само по мерките от чертежа да докажем, че △ABC и △A₁B₁C₁ са подобни? По кой признак?", C, C[i], ["Преброй колко ъгли и колко страни са дадени във всеки триъгълник.", i === 0 ? "Дадени са само ъгли, по два във всеки триъгълник." : i === 1 ? "Дадени са две страни и ъгълът между тях. Сравни отношенията." : i === 2 ? "Дадени са само страни. Сравни трите отношения." : "Дадени са една страна и един ъгъл. Има ли такъв признак?"], e), al.replace(/, $/, "."), s + "</svg>");
  });

  G("g9.similarity-areas", "picSimilarArea", function (g) {
    var a = ri(g, 2, 5), b = ri(g, a + 1, 9); while (gcd(a, b) > 1) b++; var u = ri(g, 1, a > 3 ? 2 : 4), S1 = a * a * u, S2 = b * b * u, up = g() < 0.6, q = pick(g, [aas(50, 62), aas(62, 48), aas(55, 70)]), kk = Math.min(b / a, 2.4), t = twin(q, kk, 384, 210, [24, 22, 24, 32]), true_ = b / a <= 2.4, s = SVG(384, t.H + (true_ ? 0 : 20)) + poly(t.a, "ln f-sky-soft") + poly(t.b, "ln f-sky-soft") + marks(t.a) + marks(t.b);
    var c = function (p, v, d) { return T((p[0][0] + p[1][0] + p[2][0]) / 3, p[0][1] + d, v, "t-b t-m"); };
    s += E(t.a[0], t.a[1], t.a[2], a + " cm", "t-b", 7) + E(t.b[0], t.b[1], t.b[2], b + " cm", "t-b", 7) + c(t.b, up ? "S = ?" : "S = " + S2 + " cm²", -(t.b[0][1] - t.b[2][1]) * 0.24) + T((t.a[0][0] + t.a[1][0]) / 2, t.a[2][1] - 14, up ? "S = " + S1 + " cm²" : "S = ?", "t-b t-m") + (true_ ? "" : T(192, t.H + 12, "Чертежът не е в мащаб", "t-s t-m")) + "</svg>";
    return pic(num("Триъгълниците са подобни. Колко квадратни сантиметра е непознатото лице?", up ? S2 : S1, ["Отношението на лицата е равно на квадрата на коефициента на подобие.", "k = " + b + " : " + a + ", отношението на лицата е " + b * b + " : " + a * a + "."], up ? "S = " + S1 + " · " + b * b + " : " + a * a + " = " + S2 + " cm²." : "S = " + S2 + " · " + a * a + " : " + b * b + " = " + S1 + " cm².", "cm²"),
      "Два подобни триъгълника. Съответните им страни са " + a + " cm и " + b + " cm. Лицето на " + (up ? "малкия е " + S1 : "големия е " + S2) + " cm².", s);
  });

  G("g9.similarity-bisector", "picBisector", function (g) {
    var x, y, k, b, a, c; do { x = ri(g, 2, 8); y = ri(g, 2, 8); k = pick(g, [1.5, 2, 2.5, 1, 3]); b = x * k; a = y * k; c = x + y; } while (x === y || b % 1 || a % 1 || Math.abs(a - b) > c - 2 || a + b < c + 2 || x / y > 2.2 || y / x > 2.2);
    var p = fit(sss(a, b, c), 330, 226, [30, 24, 30, 36]), Q = mix(p[0], p[1], x / c), i = ri(g, 0, 3), v = [x, y, b, a], h = between(p[2], p[0], p[1]), nm = ["AL", "LB", "AC", "BC"], s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[2], Q, "ln-acc") + A(p[2], p[0], Q, "", 24, "ln f-acc-soft") + A(p[2], Q, p[1], "", 28, "ln f-acc-soft") + names(p, "ABC") + T(Q[0], Q[1] + 19, "L", "t-b t-m");
    [[p[0], Q, p[2]], [Q, p[1], p[2]], [p[0], p[2], p[1]], [p[1], p[2], p[0]]].forEach(function (z, j) { s += E(z[0], z[1], z[2], j === i ? "x" : v[j] + "", "t-b", 8); });
    return pic(num("CL е ъглополовяща на △ABC. Мерките са в сантиметри. Колко сантиметра е x?", v[i], ["Ъглополовящата дели срещуположната страна в отношението на другите две страни.", "AL : LB = AC : BC. x е " + nm[i] + ". Замести и умножи на кръст."], "x = " + [b + " · " + y + " : " + a, x + " · " + a + " : " + b, x + " · " + a + " : " + y, y + " · " + b + " : " + x][i] + " = " + v[i] + " cm.", "cm"),
      "Триъгълник ABC с ъглополовяща CL. " + nm.map(function (n, j) { return n + (j === i ? " е x" : " = " + v[j]); }).join(", ") + ".", s + "</svg>");
  });

  /* ================= 9. клас: неравенства ================= */

  // част от оста между l и r (null = безкрайност); lc, rc – влиза ли краят; dy – на каква височина
  function inter(x, l, r, lc, rc, c, dy) {
    var y = x.y - (dy || 0), a = l == null ? x.X0 : x.X(l), b = r == null ? x.X1 : x.X(r), e = function (v, on) { return circ([x.X(v), y], 5.5, on ? "ln f-navy" : "ln f-white"); };
    return L([a, y], [b, y], c + " w5") + (dy ? (l == null ? "" : L([a, y + 6], [a, x.y], "ln-thin ln-dash")) + (r == null ? "" : L([b, y + 6], [b, x.y], "ln-thin ln-dash")) : "") + (l == null ? "" : e(l, lc)) + (r == null ? "" : e(r, rc));
  }
  function ax10(y, a, b) { var x = axis({ a: a == null ? -5 : a, b: b == null ? 5 : b, step: 1, y: y, small: true }); x.X0 = 8; x.X1 = 346; return x; }
  function iv(l, r, lc, rc) { return (l == null ? "(−∞" : (lc ? "[" : "(") + fmt(l)) + "; " + (r == null ? "+∞)" : fmt(r) + (rc ? "]" : ")")); }
  function ivAlt(l, r, lc, rc) { return (l == null ? "без ляв край" : "ляв край " + fmt(l) + (lc ? " (плътен кръг)" : " (празен кръг)")) + ", " + (r == null ? "без десен край" : "десен край " + fmt(r) + (rc ? " (плътен кръг)" : " (празен кръг)")); }

  function endWhy(side, v, on) { return side + " край " + fmt(v) + " е с " + (on ? "плътен кръг – влиза, затова скобата е квадратна. " : "празен кръг – не влиза, затова скобата е кръгла. "); }
  G("g9.inequalities-intervals", "picIntervalName", function (g) {
    var l = ri(g, -4, 1), r = ri(g, l + 2, 4), lc = g() < 0.5, rc = g() < 0.5, k = ri(g, 0, 3), x;
    if (k < 2) { if (k === 1) { if (g() < 0.5) l = null; else r = null; } x = ax10(44); x.X1 = 336; var w = [iv(l, r, !lc, rc), iv(l, r, lc, !rc), iv(l, r, !lc, !rc)]; if (k === 1) w = [iv(l, r, !lc, !rc), l == null ? iv(r, null, rc, rc) : iv(null, l, lc, lc), l == null ? iv(r, null, !rc, rc) : iv(null, l, lc, !lc)];
      return pic(ch(g, "Кой интервал е отбелязан върху оста?", iv(l, r, lc, rc), w, ["Плътният кръг значи, че краят влиза. Празният – че не влиза.", "Край, който влиза, се пише с квадратна скоба. Край, който не влиза, и ∞ – с кръгла."], (l == null ? "Наляво частта няма край, затова пишем (−∞. " : endWhy("Левият", l, lc)) + (r == null ? "Надясно частта няма край, затова пишем +∞). " : endWhy("Десният", r, rc)) + "Интервалът е " + iv(l, r, lc, rc) + "."), "Числова ос от −5 до 5. Оцветена част: " + ivAlt(l, r, lc, rc) + ".", SVG(360, 84) + x.s + inter(x, l, r, lc, rc, "ln-acc") + "</svg>"); }
    var a, b, c, d, un = k === 3; a = ri(g, -5, -1); b = ri(g, a + 3, 4); c = ri(g, a + 1, b - 1); d = ri(g, b + 1, 5); x = ax10(86); if (c === b) c--;
    var I = [a, b, lc, rc], J = [c, d, g() < 0.5, g() < 0.5], res = un ? [a, d, lc, J[3]] : [c, b, J[2], rc], oth = un ? [c, b, J[2], rc] : [a, d, lc, J[3]], f = function (z) { return iv(z[0], z[1], z[2], z[3]); };
    return pic(ch(g, "Кое е " + (un ? "<b>обединението</b>" : "<b>сечението</b>") + " на двата интервала над оста?", f(res), [f(oth), f([res[0], res[1], !res[2], res[3]]), f([res[0], res[1], res[2], !res[3]]), f(I)], [un ? "Обединението е всичко, което е в поне единия интервал." : "Сечението е само частта, която е и в двата интервала.", un ? "Вземи най-левия и най-десния край. Виж кръговете им." : "Общата част започва от по-десния ляв край и свършва в по-левия десен край."], (un ? "Обединението е всичко, което е поне в единия интервал: от най-левия край " + fmt(a) + " до най-десния " + fmt(d) : "Сечението е само общата част: от по-десния ляв край " + fmt(c) + " до по-левия десен край " + fmt(b)) + ". " + f(I) + (un ? " ∪ " : " ∩ ") + f(J) + " = " + f(res) + "."),
      "Числова ос с два интервала над нея. Първи: " + ivAlt(a, b, lc, rc) + ". Втори: " + ivAlt(c, d, J[2], J[3]) + ".", SVG(360, 126) + x.s + inter(x, a, b, lc, rc, "ln-acc", 54) + inter(x, c, d, J[2], J[3], "ln-sky", 28) + "</svg>");
  });

  G("g9.inequalities-linear-systems", "picSystemAxis", function (g) {
    var a = ri(g, -4, 1), b = ri(g, a + 2, 4), k = ri(g, 0, 3), ac = g() < 0.5, bc = g() < 0.5, x = ax10(86), I, J, res, f = function (z) { return z ? iv(z[0], z[1], z[2], z[3]) : "няма решение"; };
    if (k === 0) { I = [a, null, ac, 0]; J = [null, b, 0, bc]; res = [a, b, ac, bc]; } if (k === 1) { I = [a, null, ac, 0]; J = [b, null, bc, 0]; res = J; } if (k === 2) { I = [null, b, 0, bc]; J = [null, a, 0, ac]; res = J; } if (k === 3) { I = [null, a, 0, ac]; J = [b, null, bc, 0]; res = null; }
    var w = [[a, b, ac, bc], [a, b, !ac, !bc], [a, null, ac, 0], [b, null, bc, 0], [null, a, 0, ac], [null, b, 0, bc], null].map(f);
    var c = res ? ch(g, "Над оста са решенията на двете неравенства от една система. Кое е решението на системата?", f(res), w.slice(0, 6).filter(function (z, i) { return i !== 1 || k === 0; }), ["Решението на системата е сечението на двете решения.", "Намери частта от оста, над която има и двете линии. Виж дали краищата влизат."], "Общата част е " + f(res) + ".") : ch(g, "Над оста са решенията на двете неравенства от една система. Кое е решението на системата?", f(null), [f([a, b, ac, bc]), f([null, a, 0, ac]), f([b, null, bc, 0])], ["Решението на системата е сечението на двете решения.", "Намери частта от оста, над която има и двете линии. Има ли такава?"], "Двете линии нямат обща част. Системата няма решение.");
    return pic(c, "Числова ос с две решения над нея. Първото: " + ivAlt(I[0], I[1], I[2], I[3]) + ". Второто: " + ivAlt(J[0], J[1], J[2], J[3]) + ".", SVG(360, 126) + x.s + inter(x, I[0], I[1], I[2], I[3], "ln-acc", 54) + inter(x, J[0], J[1], J[2], J[3], "ln-sky", 28) + "</svg>");
  });

  G("g9.inequalities-quadratic", "picParabolaSign", function (g) {
    var p1 = ri(g, -4, 1), p2 = ri(g, p1 + 2, 4), a = g() < 0.5 ? 1 : -1, op = ri(g, 0, 3), sy = ["> 0", "&lt; 0", "≥ 0", "≤ 0"][op], cl = op > 1, pos = op % 2 === 0, inn = pos === (a < 0), m = (p1 + p2) / 2, q = 3.4 / Math.pow((p2 - p1) / 2, 2), f = function (x) { return a * q * (x - p1) * (x - p2); };
    var p = plane({ x: [-5, 5], y: a > 0 ? [-4, 3] : [-3, 4], u: 28, v: 22, every: 1, everyY: 99, noO: true }), I = iv(p1, p2, cl, cl), O = function (c) { return iv(null, p1, 0, c) + " ∪ " + iv(p2, null, c, 0); }, r = inn ? I : O(cl);
    return pic(ch(g, "На чертежа е графиката на квадратната функция f. Кое е решението на неравенството f(x) " + sy + "?", r, [iv(p1, p2, !cl, !cl), I, O(cl), O(!cl)].filter(function (z) { return z !== r; }), ["Търсиш онези x, за които графиката е " + (pos ? "над" : "под") + " оста x.", "Нулите са " + fmt(p1) + " и " + fmt(p2) + ". Виж дали графиката е " + (pos ? "над" : "под") + " оста между тях или извън тях. " + (cl ? "Нулите влизат." : "Нулите не влизат.")], "Графиката е " + (pos ? "над" : "под") + " оста " + (inn ? "между нулите" : "извън нулите") + ": x ∈ " + r + "."),
      "Парабола, отворена " + (a > 0 ? "нагоре" : "надолу") + ", която пресича оста x в " + fmt(p1) + " и " + fmt(p2) + ".", done(p, plot(p, f, "ln-acc") + dot(p.P(p1, 0)) + dot(p.P(p2, 0))));
  });

  G("g9.inequalities-interval-method", "picSignAxis", function (g) {
    var z = shuffle(g, [-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 3).sort(function (a, b) { return a - b; }), t = 0; while ((z[1] - z[0] < 2 || z[2] - z[1] < 2) && t++ < 200) z = shuffle(g, [-4, -3, -2, -1, 0, 1, 2, 3, 4]).slice(0, 3).sort(function (a, b) { return a - b; }); if (t > 199) z = [-3, 0, 2];
    var up = g() < 0.5, sg = up ? ["−", "+", "−", "+"] : ["+", "−", "+", "−"], op = ri(g, 0, 3), cl = op > 1, pos = op % 2 === 0, x = ax10(70), S = function (w, c) { return w ? iv(z[0], z[1], c, c) + " ∪ " + iv(z[2], null, c, 0) : iv(null, z[0], 0, c) + " ∪ " + iv(z[1], z[2], c, c); }, w = pos === up, s = SVG(360, 110) + x.s, i, P = [x.X0].concat(z.map(x.X), [x.X1]);
    for (i = 0; i < 4; i++) s += '<path class="ln-acc" d="M' + R(P[i]) + " " + (i === 0 ? 44 : 70) + (i === 0 ? " Q" + R(P[1] - 8) + " 48 " : i === 3 ? " Q" + R(P[3] + 8) + " 48 " : " Q" + R((P[i] + P[i + 1]) / 2) + " 14 ") + R(P[i + 1]) + " " + (i === 3 ? 44 : 70) + '"/>' + T(i === 0 ? Math.max(18, (P[0] + P[1]) / 2 - 6) : i === 3 ? Math.min(340, (P[3] + P[4]) / 2 + 6) : (P[i] + P[i + 1]) / 2, 34, sg[i], "t-b t-m");
    s += z.map(function (v) { return circ([x.X(v), 70], 5, cl ? "ln f-navy" : "ln f-white"); }).join("") + "</svg>";
    return pic(ch(g, "Знаците показват къде P(x) е положително и къде е отрицателно. Кое е решението на P(x) " + ["> 0", "&lt; 0", "≥ 0", "≤ 0"][op] + "?", S(w, cl), [S(!w, cl), S(w, !cl), S(!w, !cl)], ["Вземи интервалите със знак „" + (pos ? "+" : "−") + "“.", "Нулите са " + z.map(fmt).join(", ") + ". " + (cl ? "Плътните кръгове значат, че влизат в решението." : "Празните кръгове значат, че не влизат в решението.")], "P(x) е " + (pos ? "положително" : "отрицателно") + " в интервалите със знак „" + (pos ? "+" : "−") + "“. " + (cl ? "Неравенството позволява и P(x) = 0, затова нулите влизат – скобите при тях са квадратни: " : "При нулите P(x) = 0, а неравенството е строго. Затова те не влизат и скобите са кръгли: ") + S(w, cl) + "."),
      "Числова ос с нули " + z.map(fmt).join(", ") + " (" + (cl ? "плътни" : "празни") + " кръгове). Знаците на P(x) отляво надясно: " + sg.map(function (q) { return q === "+" ? "плюс" : "минус"; }).join(", ") + ".", s);
  });


  /* ================= 9. клас: метрични зависимости ================= */

  var TRI = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20], [15, 20, 25], [7, 24, 25], [10, 24, 26], [20, 21, 29]];
  // правоъгълен триъгълник с прав ъгъл при C долу вляво: a = BC хоризонтално, b = AC отвесно
  function rightTri(a, b, w, h) { return fit([[0, b], [a, 0], [0, 0]], w || 330, h || 214, [48, 28, 40, 34]); }

  G("g9.metric-pythagoras", "picPythagoras", function (g) {
    var t = pick(g, TRI.slice(0, 9)), a = t[0], b = t[1], c = t[2], i = ri(g, 0, 2), p, s, v; if (g() < 0.5) { a = t[1]; b = t[0]; } if (Math.min(a, b) / Math.max(a, b) < 0.4) { a = t[1]; b = t[0]; } p = rightTri(a, b); v = [a, b, c];
    s = SVG(330, p.H) + poly(p, "ln f-white") + right(p[2], p[0], p[1]) + names(p, "ABC") + [[p[2], p[1], p[0]], [p[0], p[2], p[1]], [p[0], p[1], p[2]]].map(function (z, j) { return E(z[0], z[1], z[2], j === i ? "x" : v[j] + "", "t-b", 7); }).join("") + "</svg>";
    var o = [0, 1, 2].filter(function (j) { return j !== i; }).map(function (j) { return v[j]; });
    return pic(num("Мерките са в сантиметри. Колко сантиметра е x?", v[i], ["Триъгълникът е правоъгълен. x е " + (i === 2 ? "хипотенуза." : "катет."), i === 2 ? "x² = " + a + "² + " + b + "² = " + (a * a + b * b) + ". Намери корена." : "x² = " + c + "² − " + o[0] + "² = " + v[i] * v[i] + ". Намери корена."], "x = √" + v[i] * v[i] + " = " + v[i] + " cm.", "cm"), "Правоъгълен триъгълник ABC с прав ъгъл при C. " + ["BC", "AC", "AB"].map(function (n, j) { return n + (j === i ? " е x" : " = " + v[j]); }).join(", ") + ".", s);
  });

  G("g9.metric-right-triangle", "picAltitude", function (g) {
    var z = pick(g, [[4, 9], [1, 4], [2, 8], [9, 16], [4, 16], [3, 12], [8, 18], [1, 9], [5, 20], [16, 9], [9, 4], [4, 1], [8, 2], [12, 3], [18, 8], [16, 4]]), p = z[0], q = z[1], h = Math.sqrt(p * q), k = ri(g, 0, 2), f = fit([[0, 0], [p + q, 0], [p, h]], 340, 200, [28, 26, 28, 42]), H = [f[2][0], f[0][1]], s = SVG(340, f.H) + poly(f, "ln f-white") + L(f[2], H, "ln-acc") + right(H, f[2], f[1], 10) + right(f[2], f[0], f[1], 10) + names(f, "ABC") + T(H[0], H[1] + 18, "H", "t-b t-m"), sq = Math.sqrt(p * (p + q));
    if (k === 2 && sq % 1) k = 0; var Lb = function (u, v, x) { return T((u[0] + v[0]) / 2, H[1] + (dist(u, v) < 50 ? 36 : 18), x, "t-b t-m"); };
    var tH = function (x) { return p < q ? T(H[0] + 7, mix(f[2], H, 0.6)[1] + 5, x, "t-b") : T(H[0] - 7, mix(f[2], H, 0.6)[1] + 5, x, "t-b t-e"); };
    if (k === 0) return pic(num("Мерките са в сантиметри. Колко сантиметра е височината CH?", h, ["Височината към хипотенузата е средно геометрично на двете проекции.", "CH² = AH · HB = " + p + " · " + q + "."], "CH = √" + p * q + " = " + h + " cm.", "cm"), "Правоъгълен триъгълник ABC с прав ъгъл при C и височина CH. AH = " + p + ", HB = " + q + ".", s + tH("?") + Lb(f[0], H, p) + Lb(H, f[1], q) + "</svg>");
    if (k === 1) return pic(num("Мерките са в сантиметри. Колко сантиметра е HB?", q, ["CH² = AH · HB.", h + "² = " + p + " · HB, тоест " + h * h + " = " + p + " · HB."], "HB = " + h * h + " : " + p + " = " + q + " cm.", "cm"), "Правоъгълен триъгълник ABC с прав ъгъл при C и височина CH. AH = " + p + ", CH = " + h + ", HB се търси.", s + tH(h) + Lb(f[0], H, p) + Lb(H, f[1], "?") + "</svg>");
    return pic(num("Мерките са в сантиметри. Колко сантиметра е катетът AC?", sq, ["Катетът е средно геометрично на хипотенузата и проекцията си върху нея.", "AB = " + p + " + " + q + " = " + (p + q) + " cm. AC² = AB · AH."], "AC² = " + (p + q) + " · " + p + " = " + sq * sq + ", AC = " + sq + " cm.", "cm"), "Правоъгълен триъгълник ABC с прав ъгъл при C и височина CH. AH = " + p + ", HB = " + q + ", AC се търси.", s + E(f[0], f[2], f[1], "?", "t-b", 8) + Lb(f[0], H, p) + Lb(H, f[1], q) + "</svg>");
  });

  G("g9.metric-figures", "picFigureHeight", function (g) {
    var t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17], [12, 5, 13]]), x = t[0], h = t[1], c = t[2], k = ri(g, 0, 2), p, s, H;
    if (k === 0) { p = fit([[0, 0], [2 * x, 0], [x, h]], 330, 220, [30, 24, 30, 36]); H = mid(p[0], p[1]); s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[2], H, "ln-acc") + right(H, p[2], p[1]) + tick(p[0], p[2], 1) + tick(p[1], p[2], 1) + names(p, "ABC") + T(H[0], H[1] + 20, 2 * x + " cm", "t-b t-m") + E(p[0], p[2], p[1], c + " cm", "t-b", 9) + T(H[0] - 6, mix(p[2], H, 0.68)[1], "h", "t-b t-e") + "</svg>";
      return pic(num("Триъгълникът е равнобедрен. Колко сантиметра е височината h?", h, ["Височината към основата я разполовява. Получава се правоъгълен триъгълник.", "Катетът е " + 2 * x + " : 2 = " + x + " cm, хипотенузата е " + c + " cm. h² = " + c + "² − " + x + "²."], "h = √(" + c * c + " − " + x * x + ") = " + h + " cm.", "cm"), "Равнобедрен триъгълник ABC с основа AB = " + 2 * x + " cm и бедра " + c + " cm. h е височината към AB.", s); }
    if (k === 1) { var b = ri(g, 5, 12), a = b + 2 * x; p = fit([[0, 0], [a, 0], [a - x, h], [x, h]], 340, 220, [30, 34, 30, 38]); H = [p[3][0], p[0][1]]; s = SVG(340, p.H) + poly(p, "ln f-white") + L(p[3], H, "ln-acc") + right(H, p[3], p[1]) + tick(p[0], p[3], 1) + tick(p[1], p[2], 1) + names(p, "ABCD") + T((p[0][0] + p[1][0]) / 2, p[0][1] + 20, a + " cm", "t-b t-m") + E(p[2], p[3], p[0], b + " cm") + E(p[1], p[2], p[0], c + " cm", "t-b", 9) + T(H[0] + 7, mix(p[3], H, 0.55)[1] + 5, "h", "t-b") + "</svg>";
      return pic(num("Трапецът е равнобедрен. Колко сантиметра е височината h?", h, ["Височината отсича от голямата основа катет, равен на полуразликата на основите.", "Катетът е (" + a + " − " + b + ") : 2 = " + x + " cm, бедрото е " + c + " cm. Приложи Питагоровата теорема."], "h = √(" + c * c + " − " + x * x + ") = " + h + " cm.", "cm"), "Равнобедрен трапец ABCD с основи " + a + " cm и " + b + " cm и бедра " + c + " cm. h е височината.", s); }
    p = fit([[0, 0], [x, -h], [2 * x, 0], [x, h]], 340, 236, [30, 24, 30, 26]); if (h > 2 * x) p = fit([[0, 0], [h, -x], [2 * h, 0], [h, x]], 340, 236, [30, 24, 30, 26]); var hh = h > 2 * x, O = mid(p[0], p[2]), d1 = hh ? 2 * h : 2 * x, d2 = hh ? 2 * x : 2 * h;
    s = SVG(340, p.H) + poly(p, "ln f-white") + L(p[0], p[2], "ln-acc") + L(p[1], p[3], "ln-sky") + right(O, p[2], p[3], 9) + names(p, "ABCD") + E(p[3], p[2], O, "?", "t-b", 8) + "</svg>";
    return pic(num("ABCD е ромб. AC = " + d1 + " cm, BD = " + d2 + " cm. Колко сантиметра е страната му?", c, ["Диагоналите на ромба са перпендикулярни и се разполовяват.", "Половините са " + d1 / 2 + " cm и " + d2 / 2 + " cm. Страната е хипотенуза."], "a = √(" + d1 * d1 / 4 + " + " + d2 * d2 / 4 + ") = " + c + " cm.", "cm"), "Ромб ABCD с диагонали AC = " + d1 + " cm и BD = " + d2 + " cm, които се пресичат под прав ъгъл. Търси се страната.", s);
  });

  G("g9.metric-circle", "picChordProduct", function (g) {
    var a, b, c, d, t = 0; do { a = ri(g, 2, 9); b = ri(g, 2, 9); c = ri(g, 2, 9); d = a * b / c; } while ((d % 1 || d > 12 || d < 2 || a === c || a === d || a + b < 7 || c + d < 7 || Math.min(a, b, c, d) * 6 < Math.max(a + b, c + d) || Math.max(a, b) / Math.min(a, b) > 3 || Math.max(c, d) / Math.min(c, d) > 3) && t++ < 999); if (t > 998) { a = 4; b = 6; c = 3; d = 8; }
    // хордите: AB хоризонтална, M в началото; центърът е (b − a)/2 по x; ъгълът между хордите е w
    var w = 62, u = [Math.cos(rad(w)), Math.sin(rad(w))], ox = (b - a) / 2, m = (d - c) / 2, oy = (m - ox * u[0]) / u[1], r = Math.hypot(ox + a, oy), q = fit([[ox - r, oy - r], [ox + r, oy + r], [-a, 0], [b, 0], [-c * u[0], -c * u[1]], [d * u[0], d * u[1]], [0, 0], [ox, oy]], 320, 236, [30, 26, 30, 26]), k = ri(g, 0, 3), v = [a, b, c, d], nm = ["AM", "MB", "CM", "MD"], P = q.slice(2, 6), M = q[6], O = q[7], s = SVG(320, q.H) + circ(O, r * q.k, "ln f-white") + L(P[0], P[1], "ln-acc") + L(P[2], P[3], "ln-sky") + dot(M);
    P.forEach(function (z, i) { s += dot(z, 3.5) + N(z, "ABCD"[i], ang(O, z), 14) + halo(E(z, M, P[(i + 2) % 4], i === k ? "x" : v[i] + "", "t-b", 4)); }); s += N(M, "M", 180 + w / 2, 21) + "</svg>";
    return pic(num("Хордите AB и CD се пресичат в M. Мерките са в сантиметри. Колко сантиметра е x?", v[k], ["Произведенията от отсечките на двете хорди са равни: AM · MB = CM · MD.", "Едното произведение е " + (k < 2 ? c + " · " + d : a + " · " + b) + " = " + a * b + ". Раздели го на другата отсечка от хордата с x."], "x = " + a * b + " : " + v[k ^ 1] + " = " + v[k] + " cm.", "cm"), "Окръжност с хорди AB и CD, които се пресичат в M. " + nm.map(function (n, i) { return n + (i === k ? " е x" : " = " + v[i]); }).join(", ") + ".", s);
  });

  G("g9.metric-distance", "picDistance", function (g) {
    var t, sx, x, y, A0, B0, nr = function (q) { return Math.abs(q[0]) < 2 && Math.abs(q[1]) < 2; }; do { t = pick(g, [[3, 4], [4, 3], [6, 8], [8, 6]]); sx = g() < 0.5 ? 1 : -1; x = ri(g, -5, 5 - t[0]); y = ri(g, -4, 4 - t[1]); A0 = [x, sx > 0 ? y : y + t[1]]; B0 = [x + t[0], sx > 0 ? y + t[1] : y]; } while (nr(A0) || nr(B0)); var p = GP(-5, 5, -5, 5, 21.5), a = p.P(A0[0], A0[1]), b = p.P(B0[0], B0[1]), V = function (q) { return "(" + fmt(q[0]) + "; " + fmt(q[1]) + ")"; }, d = Math.hypot(t[0], t[1]);
    return pic(num("Колко е разстоянието между точките A и B? Едно деление е 1.", d, ["Прочети координатите: A" + V(A0) + ", B" + V(B0) + ".", "Разликите са " + t[0] + " по x и " + t[1] + " по y. Те са катети, а AB е хипотенуза."], "AB = √(" + t[0] + "² + " + t[1] + "²) = √" + d * d + " = " + d + "."), "Точките A" + V(A0) + " и B" + V(B0) + " в координатна система.", done(p, L(a, b, "ln-acc") + dot(a) + dot(b) + halo(T(a[0], a[1] + (sx > 0 ? 19 : -9), "A", "t-b t-m") + T(b[0], b[1] + (sx > 0 ? -9 : 19), "B", "t-b t-m"))));
  });

  /* ================= 9. клас: тригонометрия в правоъгълен триъгълник ================= */

  G("g9.trig-definitions", "picTrigRatio", function (g) {
    var t = pick(g, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [20, 21, 29], [9, 12, 15]]), a = t[0], b = t[1], c = t[2]; if (g() < 0.5) { a = t[1]; b = t[0]; } var p = rightTri(a, b), at_ = g() < 0.5, f = ri(g, 0, 3), op = at_ ? a : b, ad = at_ ? b : a, F = [["sin", op, c, "срещулежащ катет : хипотенуза"], ["cos", ad, c, "прилежащ катет : хипотенуза"], ["tg", op, ad, "срещулежащ катет : прилежащ катет"], ["cotg", ad, op, "прилежащ катет : срещулежащ катет"]][f], gr = at_ ? "α" : "β";
    var s = SVG(330, p.H) + poly(p, "ln f-white") + right(p[2], p[0], p[1]) + names(p, "ABC") + (at_ ? A(p[0], p[1], p[2], "α", 22) : A(p[1], p[0], p[2], "β", 22)) + E(p[2], p[1], p[0], a + "", "t-b", 7) + E(p[0], p[2], p[1], b + "", "t-b", 7) + E(p[0], p[1], p[2], c + "", "t-b", 7) + "</svg>";
    return pic(txt("Колко е " + F[0] + " " + gr + "? Запиши дроб.", fracs(F[1], F[2]), ["По определение " + F[0] + " " + gr + " = " + F[3] + ".", "За ъгъла " + gr + ": срещулежащият катет е " + op + ", прилежащият е " + ad + ", хипотенузата е " + c + "."], F[0] + " " + gr + " = " + F[3] + ". За " + gr + (F[0] === "cos" || F[0] === "cotg" ? " прилежащият катет е " + ad : " срещулежащият катет е " + op) + (f < 2 ? ", а хипотенузата е " + c : f === 2 ? ", а прилежащият е " + ad : ", а срещулежащият е " + op) + ". Затова " + F[0] + " " + gr + " = " + frac(F[1], F[2]) + "."), "Правоъгълен триъгълник ABC с прав ъгъл при C. BC = " + a + ", AC = " + b + ", AB = " + c + ". Ъгълът при " + (at_ ? "A е α." : "B е β."), s);
  });

  G("g9.trig-special-angles", "picSpecialTriangle", function (g) {
    var m = ri(g, 2, 15), k = ri(g, 0, 4), p, s, an = k === 4 ? 45 : g() < 0.5 ? 30 : 60, X, w = k === 4 ? fit([[0, 1], [1, 0], [0, 0]], 330, 200, [60, 28, 60, 34]) : an === 30 ? fit([[0, 1], [Math.sqrt(3), 0], [0, 0]], 330, 200, [60, 28, 40, 34]) : fit([[0, Math.sqrt(3)], [1, 0], [0, 0]], 330, 220, [70, 28, 60, 34]); p = w;
    // ъгълът е при B; AC е срещу него, BC – прилежащ
    var sh = an === 30 ? "AC" : "BC", lo = an === 30 ? "BC" : "AC", base = SVG(330, p.H) + poly(p, "ln f-white") + right(p[2], p[0], p[1]) + names(p, "ABC") + A(p[1], p[0], p[2], an + "°", 22), side = function (n, v) { return n === "AC" ? E(p[0], p[2], p[1], v, "t-b", 7) : n === "BC" ? E(p[2], p[1], p[0], v, "t-b", 7) : E(p[0], p[1], p[2], v, "t-b", 7); }, al = "Правоъгълен триъгълник ABC с прав ъгъл при C и ъгъл " + an + "° при B. ";
    if (k === 4) return pic(num("Мерките са в сантиметри. Колко сантиметра е AC?", m, ["Острите ъгли имат сбор 90°. Колко е другият остър ъгъл?", "И двата остри ъгъла са по 45°. Триъгълникът е равнобедрен."], "AC = BC = " + m + " cm.", "cm"), al + "BC = " + m + ".", base + side("BC", m + "") + side("AC", "x") + "</svg>");
    var why = "Срещу ъгъл 30° лежи катет, равен на половината от хипотенузата.";
    if (k === 0) return pic(num("Мерките са в сантиметри. Колко сантиметра е x?", m, [why, "x е катетът срещу 30°. Раздели " + 2 * m + " на 2."], "x = " + 2 * m + " : 2 = " + m + " cm.", "cm"), al + "AB = " + 2 * m + ", " + sh + " е x.", base + side("AB", 2 * m + "") + side(sh, "x") + "</svg>");
    if (k === 1) return pic(num("Мерките са в сантиметри. Колко сантиметра е x?", 2 * m, [why, "Даден е катетът срещу 30°: " + m + " cm. Хипотенузата е два пъти по-голяма."], "x = 2 · " + m + " = " + 2 * m + " cm.", "cm"), al + sh + " = " + m + ", AB е x.", base + side(sh, m + "") + side("AB", "x") + "</svg>");
    return pic(ch(g, "Мерките са в сантиметри. Колко сантиметра е x?", m + "√3", [2 * m + "√3", m + "√2", 2 * m + "", m + ""], [an === 60 ? "x е срещу ъгъла 60°. sin 60° = √3/2." : "x е до ъгъла 30°. cos 30° = √3/2.", "x = " + 2 * m + " · √3/2. Съкрати."], "x = " + 2 * m + " · √3/2 = " + m + "√3 cm."), al + "AB = " + 2 * m + ", " + lo + " е x.", base + side("AB", 2 * m + "") + side(lo, "x") + "</svg>");
  });

  G("g9.trig-solve-right", "picSolveRight", function (g) {
    var an = ri(g, 25, 62), k = ri(g, 0, 3), c = pick(g, [10, 20, 30, 40, 50]), p = rightTri(Math.cos(rad(an)), Math.sin(rad(an))), f = ["sin", "cos", "tg"][k], v = round([Math.sin(rad(an)), Math.cos(rad(an)), Math.tan(rad(an))][k] || 0, 2), al = "Правоъгълен триъгълник ABC с прав ъгъл при C. Ъгълът при B е " + an + "°. ", s = SVG(330, p.H) + poly(p, "ln f-white") + right(p[2], p[0], p[1]) + names(p, "ABC") + A(p[1], p[0], p[2], an + "°", 22), SD = { AC: E(p[0], p[2], p[1], "@", "t-b", 7), BC: E(p[2], p[1], p[0], "@", "t-b", 7), AB: E(p[0], p[1], p[2], "@", "t-b", 7) }, sd = function (n, v) { return (n === "AC" ? E(p[0], p[2], p[1], v, "t-b", 7) : n === "BC" ? E(p[2], p[1], p[0], v, "t-b", 7) : E(p[0], p[1], p[2], v, "t-b", 7)); };
    if (k === 3) return pic(num("Колко градуса е ъгълът x?", 90 - an, ["Сборът на двата остри ъгъла в правоъгълен триъгълник е 90°.", "Извади " + an + "° от 90°."], "x = 90° − " + an + "° = " + (90 - an) + "°.", "°"), al + "Ъгълът при A е x.", s + A(p[0], p[1], p[2], "x", 18, X1) + "</svg>");
    var gv = k === 2 ? "BC" : "AB", un = k === 1 ? "BC" : "AC", x = round(c * v, 2);
    return pic(num("Мерките са в сантиметри. Колко сантиметра е x? Използвай " + f + " " + an + "° ≈ " + fmt(v) + ".", x, [["x е катетът срещу ъгъла, дадена е хипотенузата.", "x е катетът до ъгъла, дадена е хипотенузата.", "x е катетът срещу ъгъла, даден е прилежащият катет."][k], f + " " + an + "° = x : " + c + ", значи x = " + c + " · " + f + " " + an + "°."], "x ≈ " + c + " · " + fmt(v) + " = " + fmt(x) + " cm.", "cm", 0.05), al + gv + " = " + c + ", " + un + " е x.", s + sd(gv, c + "") + sd(un, "x") + "</svg>");
  });

  G("g9.trig-applications", "picLadder", function (g) {
    var k = ri(g, 0, 2), an = ri(g, 28, 62), d = pick(g, [10, 15, 20, 25, 30, 40, 50]), v = round(Math.tan(rad(an)), 2), x = round(d * v, 2), p, H, s;
    if (k === 0) { p = fit([[0, 0], [1, 0], [1, Math.tan(rad(an))]], 330, 230, [30, 20, 70, 38]); s = SVG(330, p.H) + L([8, p[0][1]], [322, p[0][1]], "ln") + L(p[1], p[2], "ln w4") + L(p[0], p[2], "ln-acc ln-dash") + A(p[0], p[1], p[2], an + "°", 26) + right(p[1], p[0], p[2]) + T((p[0][0] + p[1][0]) / 2, p[0][1] + 21, d + " m", "t-b t-m") + T(p[1][0] + 9, mid(p[1], p[2])[1] + 5, "x", "t-b") + dot(p[0]) + "</svg>";
      return pic(num("От точка на земята върхът на кула се вижда под дадения ъгъл. Колко метра е висока кулата? Използвай tg " + an + "° ≈ " + fmt(v) + ".", x, ["Кулата, земята и линията на погледа образуват правоъгълен триъгълник.", "tg " + an + "° = x : " + d + ". Умножи " + d + " по " + fmt(v) + "."], "x ≈ " + d + " · " + fmt(v) + " = " + fmt(x) + " m.", "m", 0.05), "Отвесна кула с височина x. На " + d + " m от основата ѝ има точка, от която върхът се вижда под ъгъл " + an + "° спрямо земята.", s); }
    var c = pick(g, [10, 20, 30, 40]), al = ri(g, 40, 68), si = round(Math.sin(rad(al)), 2), co = round(Math.cos(rad(al)), 2); p = fit([[0, 0], [2 * Math.cos(rad(al)), 0], [Math.cos(rad(al)), Math.sin(rad(al))]], 330, 220, [34, 24, 34, 36]); H = mid(p[0], p[1]); s = SVG(330, p.H) + poly(p, "ln f-white") + tick(p[0], p[2], 1) + tick(p[1], p[2], 1) + names(p, "ABC") + A(p[0], p[1], p[2], al + "°", 20) + E(p[1], p[2], p[0], c + " cm", "t-b", 9);
    if (k === 1) return pic(num("Колко сантиметра е височината h? Използвай sin " + al + "° ≈ " + fmt(si) + ".", round(c * si, 2), ["Триъгълникът е равнобедрен: AC = BC. Гледай правоъгълния триъгълник с катет h.", "sin " + al + "° = h : " + c + ". Умножи " + c + " по " + fmt(si) + "."], "h ≈ " + c + " · " + fmt(si) + " = " + fmt(round(c * si, 2)) + " cm.", "cm", 0.05), "Равнобедрен триъгълник ABC с бедро " + c + " cm и ъгъл при основата " + al + "°. h е височината към основата.", s + L(p[2], H, "ln-acc") + right(H, p[2], p[1]) + T(H[0] + 7, mix(p[2], H, 0.62)[1] + 5, "h", "t-b") + "</svg>");
    return pic(num("Колко сантиметра е основата AB? Използвай cos " + al + "° ≈ " + fmt(co) + ".", round(2 * c * co, 2), ["Триъгълникът е равнобедрен. Височината от C разполовява AB.", "Половината основа е " + c + " · cos " + al + "° ≈ " + fmt(round(c * co, 2)) + " cm."], "AB ≈ 2 · " + fmt(round(c * co, 2)) + " = " + fmt(round(2 * c * co, 2)) + " cm.", "cm", 0.05), "Равнобедрен триъгълник ABC с бедро " + c + " cm и ъгъл при основата " + al + "°. Търси се основата AB.", s + T(H[0], H[1] + 21, "?", "t-b t-m") + "</svg>");
  });

  /* ================= 10. клас ================= */

  G("g10.progressions-sequences", "picDotPattern", function (g) {
    var k = ri(g, 0, 3), a = ri(g, 1, 3), d = ri(g, 2, 4), F = [function (n) { return n * (n + 1) / 2; }, function (n) { return n * n; }, function (n) { return n * (n + 1); }, function (n) { return a + d * (n - 1); }][k], n = ri(g, 5, 8), s = SVG(350, 134), i, r, c, x = 14, u = 15, y0 = 100;
    for (i = 1; i <= 4; i++) { var w = k === 3 ? a + d * 0 : i, W; if (k === 3) { W = i; for (r = 0; r < a; r++) s += dot([x, y0 - r * u], 5, "f-acc"); for (c = 1; c < i; c++) for (r = 0; r < d; r++) s += dot([x + c * u, y0 - r * u], 5, "f-navy"); } else { W = k === 2 ? i + 1 : i; for (r = 0; r < i; r++) for (c = 0; c < (k === 0 ? r + 1 : W); c++) s += dot([x + c * u, y0 - (k === 0 ? i - 1 - r : r) * u], 5, "f-navy"); } s += T(x + (W - 1) * u / 2, y0 + 26, i + "", "t-m"); x += W * u + 30; }
    var v = [1, 2, 3, 4].map(F), h = ["Във фигура n редовете са n: 1, 2, 3, … точки. Събери ги.", "Във фигура n има n реда по n точки.", "Във фигура n има n реда по n + 1 точки.", "Всяка следваща фигура има с " + d + " точки повече."][k];
    return pic(num("Редицата от фигури продължава по същото правило. Колко точки има във фигура номер " + n + "?", F(n), ["Преброй точките: " + v.join(", ") + ". Как се получава следващото число?", h], ["Всеки ред има с 1 точка повече от горния. Във фигура " + n + " събираме 1 + 2 + … + " + n + " = ", "Във фигура n има n реда по n точки. Затова точките са " + n + " · " + n + " = ", "Във фигура n има n реда по n + 1 точки. Затова точките са " + n + " · " + (n + 1) + " = ", "Всяка следваща фигура има с " + d + " точки повече. До фигура " + n + " има " + (n - 1) + " стъпки: " + a + " + " + (n - 1) + " · " + d + " = "][k] + F(n) + "."), "Редица от фигури с точки. Фигури 1, 2, 3, 4 имат " + v.join(", ") + " точки.", s + "</svg>");
  });

  G("g10.progressions-arithmetic", "picSequencePlot", function (g) {
    var d, a; do { d = pick(g, [-2, -1, 1, 2, 3, -3]); a = ri(g, -3, 9); } while (a + 3 * d < -3 || a + 3 * d > 9 || (d > 0 ? a > 4 : a < 3)); var v = [0, 1, 2, 3].map(function (i) { return a + i * d; }), p = plane({ x: [0, 5], y: [-3, 9], l: 36, u: 42, v: 17.5, every: 1, everyY: 1 }), k = ri(g, 0, 2), n = ri(g, 8, 20), s = done(p, v.map(function (y, i) { return dot(p.P(i + 1, y), 4.5, "f-acc"); }).join("")).replace(/>x<\/text>/, ">n</text>").replace(/>y<\/text>/, ">aₙ</text>"), al = "Точки в координатна система: по хоризонтала е номерът n, по вертикала – членът на редицата. a₁ = " + fmt(v[0]) + ", a₂ = " + fmt(v[1]) + ", a₃ = " + fmt(v[2]) + ", a₄ = " + fmt(v[3]) + ".";
    if (k === 0) return pic(num("Точките показват първите четири члена на аритметична прогресия. Колко е разликата d?", d, ["Разликата е с колко се променя всеки следващ член.", "a₁ = " + fmt(v[0]) + ", a₂ = " + fmt(v[1]) + ". Извади първото от второто."], "d = " + fmt(v[1]) + " − " + par(v[0]) + " = " + fmt(d) + "."), al, s);
    return pic(num("Точките показват първите четири члена на аритметична прогресия. Колко е a<sub>" + n + "</sub>?", a + (n - 1) * d, ["Прочети a₁ и намери разликата d.", "a₁ = " + fmt(a) + ", d = " + fmt(d) + ". До член номер " + n + " има " + (n - 1) + " стъпки."], fmt(a) + " + " + (n - 1) + " · " + par(d) + " = " + fmt(a + (n - 1) * d) + "."), al, s);
  });

  G("g10.statistics-central", "picMedianBars", function (g) {
    var B = pick(g, [["Брой ученици според часовете спорт на седмица", ["0", "1", "2", "3", "4", "5"]], ["Брой семейства според броя на децата", ["0", "1", "2", "3", "4"]], ["Брой мачове според вкараните голове", ["0", "1", "2", "3", "4", "5"]]]), v, k = ri(g, 0, 2), n, a, med, mo, t = 0;
    do { v = B[1].map(function () { return ri(g, 1, 9); }); n = sum(v); a = []; v.forEach(function (c, i) { for (var j = 0; j < c; j++) a.push(i); }); mo = v.indexOf(Math.max.apply(null, v)); } while ((v.filter(function (c) { return c === v[mo]; }).length > 1 || n % 2 === 0 || (k === 2 && (sum(a) / n * 10) % 1) || (k === 1 && a[(n - 1) / 2] === mo)) && t++ < 3000); med = a[(n - 1) / 2];
    if (k === 2 && (sum(a) / n * 10) % 1) k = 0;
    var svg = bars({ names: B[1], v: v, step: 2, minor: 1, max: 10, title: B[0] }), al = "Стълбовидна диаграма „" + B[0] + "“. " + v.map(function (c, i) { return "Стойност " + i + ": " + c + (c === 1 ? " път" : " пъти"); }).join(", ") + ".";
    if (k === 0) return pic(num("Коя е модата на данните?", mo, ["Модата е най-често срещаната стойност.", "Намери най-високия стълб. Отговорът е числото под него, а не височината му."], "Най-висок е стълбът за " + mo + " (" + v[mo] + " пъти). Модата е " + mo + "."), al, svg);
    if (k === 1) return pic(num("Коя е медианата на данните?", med, ["Събери височините на стълбовете, за да намериш броя на данните.", "Данните са " + n + ". Медианата е тази с номер " + (n + 1) / 2 + ". Брой натам от най-малката стойност."], "Натрупано отляво: " + v.map(function (c, i) { return sum(v.slice(0, i + 1)); }).slice(0, med + 1).join(", ") + ". Стойността с номер " + (n + 1) / 2 + " е " + med + "."), al, svg);
    return pic(num("Колко е средното аритметично на данните?", round(sum(a) / n, 2), ["Умножи всяка стойност по височината на стълба ѝ и събери.", "Сборът е " + sum(a) + ", а данните са " + n + "."], "Умножаваме всяка стойност по броя ѝ и събираме: " + sum(a) + ". Данните са " + n + ", затова делим: " + sum(a) + " : " + n + " = " + fmt(sum(a) / n) + "."), al, svg);
  });

  G("g10.triangle-solving-trig-0-180", "picHalfCircle", function (g) {
    var O = [200, 128], r = 90, k = ri(g, 0, 2), a = ri(g, 40, 68), b = 180 - a, s = SVG(400, 164) + DEFS + L([84, 128], [326, 128], "ln", ' marker-end="url(#n)"') + L([200, 138], [200, 10], "ln", ' marker-end="url(#n)"') + arc(O, r, 0, 180, "ln") + T(326, 120, "x", "t-b t-m") + T(212, 18, "y", "t-b t-m") + T(200, 155, "O", "t-b t-m") + T(290, 147, "1", "t-m") + T(110, 147, "−1", "t-m"), P = at(O, r, a), Q = at(O, r, b);
    if (k === 0) return pic(num("Точките P и Q са на единичната полуокръжност. PQ е успоредна на оста x. Колко градуса е ъгълът β?", b, ["P и Q са симетрични спрямо оста y. Затова ъглите " + a + "° и β имат равни синуси.", "Сборът на два такива ъгъла е 180°."], "β = 180° − " + a + "° = " + b + "°.", "°"), "Единична полуокръжност. Точка P е на ъгъл α = " + a + "° от оста x, точка Q е симетрична на P спрямо оста y. β е ъгълът от оста x до Q.", s + L(P, Q, "ln-thin ln-dash") + L(O, P, "ln-acc") + L(O, Q, "ln-sky") + A(O, [300, 128], P, a + "°", 26) + arc(O, 62, 0, b, "ln") + N(O, "β", 102, 48) + dot(P) + dot(Q) + N(P, "P", a) + N(Q, "Q", b) + "</svg>");
    var c = pick(g, [[0.6, 0.8], [0.8, 0.6], [0.28, 0.96], [0.96, 0.28]]), ob = g() < 0.6, x = ob ? -c[0] : c[0], t = deg(Math.acos(x)), M = at(O, r, t), sn = k === 1;
    return pic(num("Точката M е на единичната полуокръжност. Колко е " + (sn ? "sin α" : "cos α") + "?", sn ? c[1] : x, ["За точка от единичната окръжност x = cos α, y = sin α.", "Прочети координатите на M. Търсиш " + (sn ? "втората." : "първата.")], (sn ? "sin α = " : "cos α = ") + fmt(sn ? c[1] : x) + "."), "Единична полуокръжност с точка M(" + fmt(x) + "; " + fmt(c[1]) + "). α е ъгълът от оста x до OM.", s + L(O, M, "ln-acc") + A(O, [300, 128], M, "", 26) + N(O, "α", ob ? 42 : t / 2, 42) + dot(M) + T(M[0] + (ob ? -9 : 9), M[1] - 3, "M(" + fmt(x) + "; " + fmt(c[1]) + ")", ob ? "t-b t-e" : "t-b") + "</svg>");
  });

  G("g10.triangle-solving-sine-law", "picSineLaw", function (g) {
    var k = ri(g, 0, 2), m = ri(g, 2, 12), p, s, an = [[30, 45], [30, 90], [30, 105]];
    if (k === 0) { // sin 30 и sin 45
      p = fit(aas(45, 30), 340, 200, [30, 26, 30, 32]); s = SVG(340, p.H) + poly(p, "ln f-white") + names(p, "ABC") + A(p[0], p[1], p[2], "45°", 22) + A(p[1], p[0], p[2], "30°", 24) + E(p[0], p[2], p[1], m + "", "t-b", 7) + E(p[1], p[2], p[0], "x", "t-b", 7) + "</svg>";
      return pic(ch(g, "Мерките са в сантиметри. Колко сантиметра е x?", m + "√2", [2 * m + "", m + "√3", m + "", 2 * m + "√2"], ["Синусова теорема: страна : синус на срещуположния ъгъл е едно и също число.", "x : sin 45° = " + m + " : sin 30° = " + 2 * m + "."], "По синусовата теорема x : sin 45° = " + m + " : sin 30° = " + m + " : (1/2) = " + 2 * m + ". Затова x = " + 2 * m + " · √2/2 = " + m + "√2 cm."), "Триъгълник ABC с ъгли 45° при A и 30° при B. AC = " + m + ", BC е x.", s); }
    var a = ri(g, 44, 72), b = ri(g, 40, 70), sa = round(Math.sin(rad(a)), 4), sb, c = pick(g, [10, 20, 30]); while (a === b) b++; sb = round(Math.sin(rad(b)), 4); p = fit(aas(a, b), 330, 220); s = SVG(330, p.H) + poly(p, "ln f-white") + names(p, "ABC") + A(p[0], p[1], p[2], a + "°", 22) + A(p[1], p[0], p[2], b + "°", 22) + E(p[1], p[2], p[0], c + "", "t-b", 7) + E(p[0], p[2], p[1], "x", "t-b", 7) + "</svg>"; var x = round(c * sb / sa, 1);
    return pic(num("Мерките са в сантиметри. Колко сантиметра е x? Използвай sin " + a + "° ≈ " + fmt(sa) + " и sin " + b + "° ≈ " + fmt(sb) + ". Закръгли до десети.", x, ["Синусова теорема: BC : sin A = AC : sin B.", "x = " + c + " · " + fmt(sb) + " : " + fmt(sa) + "."], "По синусовата теорема x : sin " + b + "° = " + c + " : sin " + a + "°. Затова x ≈ " + c + " · " + fmt(sb) + " : " + fmt(sa) + " ≈ " + fmt(x) + " cm.", "cm", 0.11), "Триъгълник ABC с ъгли " + a + "° при A и " + b + "° при B. BC = " + c + ", AC е x.", s);
  });

  G("g10.triangle-solving-cosine-law", "picCosineLaw", function (g) {
    var z = pick(g, [[3, 8, 7, 60], [5, 8, 7, 60], [8, 5, 7, 60], [8, 15, 13, 60], [15, 8, 13, 60], [7, 15, 13, 60], [3, 5, 7, 120], [5, 3, 7, 120], [7, 8, 13, 120], [8, 7, 13, 120], [5, 16, 19, 120], [7, 40, 37, 60], [16, 21, 19, 60]].slice(0, 11)), u = pick(g, [1, 1, 2]), b = z[0] * u, c = z[1] * u, a = z[2] * u, an = z[3], p = fit([[0, 0], [c, 0], [b * Math.cos(rad(an)), b * Math.sin(rad(an))]], 340, 200, [30, 28, 34, 34]), sg = an === 60 ? " − " : " + ";
    return pic(num("Мерките са в сантиметри. Колко сантиметра е x?", a, ["Дадени са две страни и ъгълът между тях. Приложи косинусовата теорема.", "x² = " + b + "² + " + c + "² − 2 · " + b + " · " + c + " · cos " + an + "°, а cos " + an + "° = " + (an === 60 ? "1/2" : "−1/2") + "."], "x² = " + b * b + " + " + c * c + sg + b * c + " = " + a * a + ", x = " + a + " cm.", "cm"), "Триъгълник ABC. AC = " + b + ", AB = " + c + ", ъгълът при A е " + an + "°. BC е x.", SVG(340, p.H) + poly(p, "ln f-white") + names(p, "ABC") + A(p[0], p[1], p[2], an + "°", 20) + E(p[0], p[2], p[1], b + "", "t-b", 7) + E(p[0], p[1], p[2], c + "", "t-b", 6) + E(p[1], p[2], p[0], "x", "t-b", 7) + "</svg>");
  });

  G("g10.triangle-solving-area", "picAreaSine", function (g) {
    var an = pick(g, [30, 150, 30, 150]), b, c, p, k = g() < 0.6; do { b = ri(g, 3, 12); c = ri(g, 4, 14); } while (b * c % 4 || (an > 90 ? b / c < 1.4 || b / c > 2.2 : b / c > 1.6 || c / b > 2.4));
    if (k) { p = fit([[0, 0], [c, 0], [b * Math.cos(rad(an)), b * Math.sin(rad(an))]], 340, 200, [30, 28, 34, 34]); return pic(num("Мерките са в сантиметри. Колко квадратни сантиметра е лицето на триъгълника?", b * c / 4, ["Лицето е половината от произведението на две страни и синуса на ъгъла между тях.", "sin " + an + "° = 1/2. Пресметни ½ · " + b + " · " + c + " · ½."], "Лицето е половината от произведението на две страни и синуса на ъгъла между тях: S = ½ · " + b + " · " + c + " · sin " + an + "° = ½ · " + b + " · " + c + " · ½ = " + fmt(b * c / 4) + " cm².", "cm²"), "Триъгълник ABC. AC = " + b + ", AB = " + c + ", ъгълът при A е " + an + "°.", SVG(340, p.H) + poly(p, "ln f-white") + names(p, "ABC") + (an > 90 ? A(p[0], p[1], p[2], "", 20) + T(16, p[0][1] + 16, "∠A = " + an + "°", "t-b") : A(p[0], p[1], p[2], an + "°", 22)) + E(p[0], p[2], p[1], b + "", "t-b", 7) + E(p[0], p[1], p[2], c + "", "t-b", 6) + "</svg>"); }
    var h = pick(g, [[13, 14, 15, 84, 4], [5, 12, 13, 30, 2], [6, 8, 10, 24, 2], [9, 12, 15, 54, 3], [10, 13, 13, 60, 0], [8, 15, 17, 60, 3], [12, 16, 20, 96, 4], [20, 15, 25, 150, 5], [13, 20, 21, 126, 0], [10, 17, 21, 84, 3.5]].filter(function (q) { return q[4]; })), S = h[3], r = h[4], P = h[0] + h[1] + h[2]; p = fit(sss(h[0], h[1], h[2]), 330, 220, [30, 24, 30, 34]); var I = [0, 0], w = [h[0], h[1], h[2]]; [0, 1].forEach(function (j) { I[j] = (w[0] * p[0][j] + w[1] * p[1][j] + w[2] * p[2][j]) / P; }); var F = [I[0], p[0][1]];
    return pic(num("Мерките са в сантиметри. Колко сантиметра е радиусът r на вписаната окръжност, ако лицето на триъгълника е " + S + " cm²?", r, ["S = p · r, където p е половината от обиколката.", "p = (" + w.join(" + ") + ") : 2 = " + P / 2 + " cm. Раздели " + S + " на " + P / 2 + "."], "r = " + S + " : " + P / 2 + " = " + fmt(r) + " cm.", "cm"), "Триъгълник със страни BC = " + w[0] + ", AC = " + w[1] + ", AB = " + w[2] + " и вписана окръжност с радиус r.", SVG(330, p.H) + poly(p, "ln f-white") + circ(I, F[1] - I[1], "ln-acc") + L(I, F, "ln-sky") + dot(I, 3.5) + T(I[0] + 7, mid(I, F)[1] + 5, "r", "t-b") + names(p, "ABC") + E(p[1], p[2], p[0], w[0] + "", "t-b", 7) + E(p[0], p[2], p[1], w[1] + "", "t-b", 7) + E(p[0], p[1], p[2], w[2] + "", "t-b", 6) + "</svg>");
  });


  G("g10.stereometry-projection", "picProjection", function (g) {
    var t = pick(g, [[6, 8, 10], [8, 6, 10], [3, 4, 5], [4, 3, 5], [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17]]), h = t[0], q = t[1], c = t[2], k = ri(g, 0, 2), u = Math.min(130 / h, 170 / q), H = [90, 176], M = [90, 176 - h * u], B = [90 + q * u, 176], s = SVG(340, 216) + poly([[14, 204], [270, 204], [326, 146], [70, 146]], "ln-thin f-sky-soft") + T(284, 172, "α", "t-b t-m") + L(M, H, "ln-acc") + L(H, B, "ln-sky") + L(M, B, "ln") + right(H, M, B) + dot(M, 3.5) + dot(H, 3.5) + dot(B, 3.5) + T(M[0] - 13, M[1] + 3, "M", "t-b t-m") + T(H[0] - 13, H[1] + 6, "H", "t-b t-m") + T(B[0] + 13, B[1] + 6, "B", "t-b t-m"), v = [h, q, c], nm = ["MH", "HB", "MB"];
    s += T(82, (M[1] + H[1]) / 2 + 5, k === 0 ? "x" : h, "t-b t-e") + T((H[0] + B[0]) / 2, 194, k === 1 ? "x" : q, "t-b t-m") + E(M, B, H, k === 2 ? "x" : c + "", "t-b", 6) + "</svg>";
    return pic(num("MH е перпендикуляр към равнината α. Мерките са в сантиметри. Колко сантиметра е x?", v[k], ["HB е проекцията на MB върху равнината. △MHB е правоъгълен, правият ъгъл е при H.", k === 2 ? "x² = " + h + "² + " + q + "²." : "x² = " + c + "² − " + (k ? h : q) + "²."], "x = √" + v[k] * v[k] + " = " + v[k] + " cm.", "cm"), "Точка M над равнина α. MH е перпендикуляр към равнината, MB е наклонена, B е в равнината. " + nm.map(function (n, i) { return n + (i === k ? " е x" : " = " + v[i]); }).join(", ") + ".", s);
  });

  G("g10.stereometry-prism", "picBoxDiagonal", function (g) {
    var t = pick(g, [[1, 2, 2, 3], [2, 3, 6, 7], [2, 4, 4, 6], [1, 4, 8, 9], [4, 4, 7, 9], [3, 4, 12, 13], [2, 6, 9, 11], [6, 6, 7, 11], [3, 6, 6, 9], [4, 6, 12, 14], [2, 6, 3, 7]]), o = t.slice(0, 3), k = ri(g, 0, 2); if (k) o = [ri(g, 3, 9), ri(g, 2, 8), ri(g, 2, 9)]; o.sort(function (a, b) { return b - a; }); if (g() < 0.5) o = [o[0], o[2], o[1]]; var a = o[0], b = o[1], c = o[2], p = boxPts(a, b, c, 330, 220, [26, 16, 60, 32]);
    var s = SVG(330, p.H) + boxDraw(p, k === 0 ? false : undefined) + (k === 0 ? L(p[0], p[6], "ln-acc") + halo(T(mix(p[0], p[6], 0.5)[0], mix(p[0], p[6], 0.5)[1] + 5, "d", "t-b t-m")) : "") + T((p[0][0] + p[1][0]) / 2, p[0][1] + 19, a + " cm", "t-b t-m") + T((p[1][0] + p[2][0]) / 2 + 8, (p[1][1] + p[2][1]) / 2 + 14, b + " cm", "t-b") + T(p[2][0] + 7, (p[2][1] + p[6][1]) / 2 + 5, c + " cm", "t-b") + "</svg>", al = "Правоъгълен паралелепипед с ръбове " + a + " cm, " + b + " cm и " + c + " cm.";
    if (k === 0) return pic(num("Колко сантиметра е диагоналът d на правоъгълния паралелепипед?", t[3], ["Диагоналът се намира с d² = a² + b² + c².", "d² = " + a * a + " + " + b * b + " + " + c * c + " = " + t[3] * t[3] + "."], "d = √" + t[3] * t[3] + " = " + t[3] + " cm.", "cm"), al + " d е диагоналът му.", s);
    if (k === 1) return pic(num("Колко квадратни сантиметра е пълната повърхнина на правоъгълния паралелепипед?", 2 * (a * b + b * c + a * c), ["Стените са 6, по две еднакви. S₁ = 2(ab + bc + ac).", "Сборът на трите различни стени е " + a * b + " + " + b * c + " + " + a * c + " = " + (a * b + b * c + a * c) + " cm²."], "S₁ = 2 · " + (a * b + b * c + a * c) + " = " + 2 * (a * b + b * c + a * c) + " cm².", "cm²"), al, s);
    return pic(num("Долната стена е основа. Колко квадратни сантиметра е околната повърхнина на тази призма?", 2 * (a + b) * c, ["S = P · h, където P е обиколката на основата.", "P = 2 · (" + a + " + " + b + ") = " + 2 * (a + b) + " cm, h = " + c + " cm."], "S = " + 2 * (a + b) + " · " + c + " = " + 2 * (a + b) * c + " cm².", "cm²"), al + " Височината е " + c + " cm.", s);
  });

  G("g10.stereometry-pyramid", "picPyramidApothem", function (g) {
    var t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 16, 20]]), a = 2 * t[0], h = t[1], k = t[2], q = ri(g, 0, 2), v = [k, 2 * a * k, a * a * h / 3]; if (q === 2 && v[2] % 1) q = 1;
    return pic(num("Пирамидата е правилна, с основа квадрат. Мерките са в сантиметри. " + ["Колко сантиметра е апотемата k?", "Апотемата е k = " + k + ". Колко квадратни сантиметра е околната повърхнина?", "Колко кубични сантиметра е обемът?"][q], v[q], [["Височината, апотемата и половината основен ръб образуват правоъгълен триъгълник.", "Околните стени са 4 еднакви триъгълника с основа a и височина k.", "V = B · h : 3, където B е лицето на основата."][q], ["k² = " + h + "² + " + t[0] + "².", "Една околна стена има лице " + a + " · " + k + " : 2 = " + a * k / 2 + " cm².", "B = " + a + "² = " + a * a + " cm², h = " + h + " cm."][q]], ["k = √(" + h * h + " + " + t[0] * t[0] + ") = " + k + " cm.", "S = 4 · " + a * k / 2 + " = " + v[1] + " cm².", "V = " + a * a + " · " + h + " : 3 = " + v[2] + " cm³."][q], ["cm", "cm²", "cm³"][q]),
      "Правилна четириъгълна пирамида с основен ръб " + a + (q === 1 ? "" : ", височина " + h) + (q === 1 ? " и апотема k = " + k : q === 0 ? ". Апотемата k се търси" : "") + ".", pyrK(a, h, a + "", q === 1 ? null : h + "", q < 2 ? "k" : null));
  });
  // пирамида с апотема към дясната стена, за да не се застъпват надписите
  function pyrK(a, h, ta, th, tk) {
    var d = a * 0.5, x = d * 0.82, y = d * 0.57, p = fit([[0, 0], [a, 0], [a + x, y], [x, y], [(a + x) / 2, y / 2 + h], [(a + x) / 2, y / 2], [a / 2, 0]], 330, 230, [30, 16, 40, 32]), s = SVG(330, p.H);
    s += L(p[3], p[0], "ln ln-dash w1") + L(p[3], p[2], "ln ln-dash w1") + L(p[3], p[4], "ln ln-dash w1") + line([p[0], p[1], p[2]], "ln") + L(p[0], p[4], "ln") + L(p[1], p[4], "ln") + L(p[2], p[4], "ln");
    if (th) s += L(p[4], p[5], "ln-acc") + dot(p[5], 3) + halo(T(p[5][0] + 6, mix(p[4], p[5], 0.66)[1] + 5, th, "t-b"));
    if (tk) s += L(p[4], p[6], "ln-sky") + right(p[6], p[4], p[0], 9) + halo(T(mix(p[4], p[6], 0.6)[0] - 7, mix(p[4], p[6], 0.6)[1] + 5, tk, "t-b t-e"));
    return s + E(p[0], p[1], p[4], ta) + E(p[1], p[2], p[4], ta) + "</svg>";
  }

  G("g10.stereometry-cylinder-cone", "picRoundVolume", function (g) {
    var cone = g() < 0.5, r, h, l, v, k = ri(g, 0, 1), t;
    if (cone) { t = pick(g, [[3, 4, 5], [6, 8, 10], [9, 12, 15], [12, 16, 20], [15, 20, 25], [18, 24, 30], [20, 21, 29]].concat(k ? [] : [[3, 5], [5, 6], [6, 7], [6, 9], [6, 10], [9, 11], [9, 13], [9, 14]])); if (!k && t[0] === 20) t = [6, 10]; r = t[0]; h = t[1]; l = t[2]; } else { r = ri(g, 2, 9); h = ri(g, 3, Math.min(14, 3 * r)); }
    var L1 = cone ? (k ? [r * l, "S = π · r · l, където l е образуващата.", "l² = " + r + "² + " + h + "², l = " + l + ".", "S = π · " + r + " · " + l] : [r * r * h / 3, "V = π · r² · h : 3.", "r² = " + r * r + ", h = " + h + ".", "V = π · " + r * r + " · " + h + " : 3"]) : (k ? [2 * r * h, "S = 2 · π · r · h.", "r = " + r + ", h = " + h + ".", "S = 2 · π · " + r + " · " + h] : [r * r * h, "V = π · r² · h.", "r² = " + r * r + ", h = " + h + ".", "V = π · " + r * r + " · " + h]);
    return pic(num("Мерките са в сантиметри. " + (k ? "Околната повърхнина" : "Обемът") + " на " + (cone ? "конуса" : "цилиндъра") + " е kπ " + (k ? "cm²" : "cm³") + ". Колко е k?", L1[0], [L1[1], L1[2] + " Замести във формулата. π остава като буква."], L1[3] + " = " + L1[0] + "π. k = " + L1[0] + "."), (cone ? "Конус" : "Цилиндър") + " с радиус на основата " + r + " и височина " + h + ".", rot(cone, r, h, r + "", h + ""));
  });

  G("g10.stereometry-sphere", "picSphereCut", function (g) {
    var k = ri(g, 0, 2), r, C = [130, 108], q = 92, t, s, d; s = SVG(260, 216) + circ(C, q, "ln f-white") + ell(C, q, 24, "ln-thin", "ln-thin ln-dash");
    if (k < 2) { r = k ? pick(g, [3, 6, 9, 12]) : ri(g, 2, 12); d = g() < 0.5; s += (d ? L([C[0] - q, C[1]], [C[0] + q, C[1]], "ln-acc") : L(C, [C[0] + q, C[1]], "ln-acc")) + dot(C) + T(C[0] - 6, C[1] - 9, "O", "t-b t-m") + (d ? T(C[0], C[1] + 17, "d = " + 2 * r + " cm", "t-b t-m") : T(C[0] + 46, C[1] + 16, "r = " + r + " cm", "t-b t-m")) + "</svg>";
      return pic(num((k ? "Обемът на кълбото е kπ cm³." : "Повърхнината на сферата е kπ cm².") + " Колко е k?", k ? 4 * r * r * r / 3 : 4 * r * r, [k ? "V = 4/3 · π · r³." : "S = 4 · π · r².", (d ? "На чертежа е даден диаметърът. r = " + r + " cm. " : "r = " + r + " cm. ") + (k ? "r³ = " + r * r * r + "." : "r² = " + r * r + ".")], k ? "V = 4/3 · " + r * r * r + " · π = " + 4 * r * r * r / 3 + "π." : "S = 4 · " + r * r + " · π = " + 4 * r * r + "π."), (k ? "Кълбо" : "Сфера") + " с център O и " + (d ? "диаметър " + 2 * r : "радиус " + r) + " cm.", s); }
    t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [8, 15, 17]]); var R1 = t[2], y = C[1] - q * t[0] / R1, x = q * t[1] / R1, S = [C[0], y], B = [C[0] + x, y];
    s = SVG(260, 216) + circ(C, q, "ln f-white") + '<ellipse class="ln-thin f-sky-soft" cx="130" cy="' + R(y) + '" rx="' + R(x) + '" ry="' + R(x * 0.24) + '"/>' + L(C, S, "ln-acc") + L(S, B, "ln-sky") + L(C, B, "ln") + right(S, C, B, 9) + dot(C) + dot(S, 3) + dot(B, 3) + T(C[0], C[1] + 19, "O", "t-b t-m") + T(C[0] - 7, (C[1] + y + x * 0.24) / 2 + 6, t[0] + "", "t-b t-e") + E(C, B, S, R1 + "", "t-b", 5) + T(C[0] + x * 0.42, y - 3, "r", "t-s t-b t-m") + "</svg>";
    return pic(num("Равнина пресича сферата с център O. Мерките са в сантиметри. Колко сантиметра е радиусът r на сечението?", t[1], ["Отсечката от O до центъра на сечението е перпендикулярна на равнината.", "Радиусът на сферата е хипотенуза: r² = " + R1 + "² − " + t[0] + "²."], "r = √(" + R1 * R1 + " − " + t[0] * t[0] + ") = " + t[1] + " cm.", "cm"), "Сфера с център O и радиус " + R1 + ". Равнина на разстояние " + t[0] + " от O я пресича в окръжност с радиус r.", s);
  });

  /* ================= 11. клас ================= */

  G("g11.trig-radian", "picRadianAngle", function (g) {
    var q = pick(g, [[30, "π/6"], [45, "π/4"], [60, "π/3"], [90, "π/2"], [120, "2π/3"], [135, "3π/4"], [150, "5π/6"], [180, "π"], [210, "7π/6"], [225, "5π/4"], [240, "4π/3"], [270, "3π/2"], [300, "5π/3"], [315, "7π/4"], [330, "11π/6"]]), d = q[0], k = ri(g, 0, 2), O = [170, 116], r = 92, M = at(O, r, d), rd = g() < 0.5, lb = k === 1 ? q[1] : d + "°", z = d / 2, s = SVG(340, 232) + DEFS + circ(O, r, "ln f-white") + L([58, 116], [286, 116], "ln", ' marker-end="url(#n)"') + L([170, 228], [170, 8], "ln", ' marker-end="url(#n)"') + T(286, 108, "x", "t-b t-m") + T(182, 17, "y", "t-b t-m") + L(O, M, "ln-acc") + arc(O, 30, 0, d, "ln-acc") + dot(M) + halo(N(O, lb, d <= 45 ? z : d < 91 ? z : Math.abs(z - 90) < 12 ? 72 : z, d <= 60 ? 62 : 48)) + "</svg>", al = "Единична окръжност. Ъгълът от оста x обратно на часовниковата стрелка до радиуса OM е " + (k === 1 ? q[1] + " радиана." : d + "°.");
    if (k === 0) return pic(ch(g, "Колко радиана е отбелязаният ъгъл?", q[1], ["π/6", "π/4", "π/3", "π/2", "2π/3", "3π/4", "5π/6", "7π/6", "5π/4", "4π/3", "3π/2", "5π/3"], ["180° са π радиана.", "Раздели " + d + " на 180 и съкрати. Умножи по π."], d + "° = " + d + "/180 · π = " + q[1] + "."), al, s);
    if (k === 1) return pic(num("Ъгълът на чертежа е даден в радиани. Колко градуса е той?", d, ["π радиана са 180°.", "Замести π със 180° в " + q[1] + " и пресметни."], q[1] + " = " + d + "°.", "°"), al, s);
    var S = Math.round(Math.sin(rad(d)) * 1e6), C = Math.round(Math.cos(rad(d)) * 1e6); if (!S || !C) { S = C = null; }
    if (S === null) return pic(num("Ъгълът α е отбелязан на чертежа. Колко е cos α?", Math.round(Math.cos(rad(d))), ["cos е първата координата на точката от единичната окръжност.", "Точката лежи върху една от осите. Прочети нейното x."], "cos " + d + "° = " + fmt(Math.round(Math.cos(rad(d)))) + "."), al, s);
    var F = function (a, b) { return "sin α " + (a > 0 ? ">" : "&lt;") + " 0, cos α " + (b > 0 ? ">" : "&lt;") + " 0"; };
    return pic(chFixed("Какви са знаците на sin α и cos α за отбелязания ъгъл α?", [F(1, 1), F(1, -1), F(-1, -1), F(-1, 1)], F(S, C), ["sin α е координатата по y, а cos α – по x.", "Точката е " + (C > 0 ? "вдясно" : "вляво") + " от оста y и " + (S > 0 ? "над" : "под") + " оста x."], "Точката е " + ["в I", "във II", "в III", "в IV"][Math.floor(d / 90)] + " квадрант: " + F(S, C) + "."), al, s);
  });

  // графика на тригонометрична функция; оста x е в градуси от a до b
  function trigPlot(f, a, b, y0, y1, st) {
    var n = (b - a) / st, p = plane({ x: [a / st, b / st], y: [y0, y1], l: 34, u: 300 / n, v: Math.min(40, 170 / (y1 - y0)), every: 1, everyY: 1, xl: function (i) { return i % (n > 6 ? 2 : 1) ? "" : fmt(i * st) + "°"; } });
    var yb = p.P(0, y0)[1] + 20;
    // градусите са под цялата графика, за да не ги закрива вълната
    p.lab = p.lab.filter(function (l) { return l[0] !== ""; }).map(function (l) { return /°/.test(l[0]) ? [l[0], [l[1][0], yb]] : l; }); p.H = Math.max(p.H, yb + 8);
    p.g = function (x) { return f(x * st); }; return p;
  }

  G("g11.trig-graphs", "picWave", function (g) {
    var a = ri(g, 1, 3), m = pick(g, [1, 2, 3]), d = ri(g, -1, 1), c = g() < 0.4, k = ri(g, 0, 2); if (k === 2) { a = pick(g, [1, 1, 2, 3]); d = 0; c = false; }
    var f = function (x) { return a * (c ? Math.cos : Math.sin)(rad(m * x)) + d; }, p = trigPlot(f, 0, 360, Math.min(-1, d - a), Math.max(1, d + a), 30), s = done(p, plot(p, p.g, "ln-acc")), T0 = 360 / m, al = "Вълнообразна графика за x от 0° до 360°. Най-голямата стойност е " + fmt(d + a) + ", най-малката е " + fmt(d - a) + ". Има " + (m === 1 ? "една цяла вълна" : m + " цели вълни") + ". При x = 0° стойността е " + fmt(f(0)) + ".";
    if (k === 0) return pic(num("Колко градуса е периодът на функцията от чертежа?", T0, ["Периодът е дължината на една цяла вълна: от един връх до следващия.", "От 0° до 360° има " + (m === 1 ? "една цяла вълна." : m + " цели вълни. Раздели 360° на " + m + ".")], "Периодът е дължината на една цяла вълна. " + (m === 1 ? "От 0° до 360° се побира точно една вълна, затова периодът е 360°." : "От 0° до 360° се побират " + m + " цели вълни: 360° : " + m + " = " + T0 + "°."), "°"), al, s);
    if (k === 1) { var big = g() < 0.5; return pic(num("Коя е най-" + (big ? "голямата" : "малката") + " стойност на функцията от чертежа?", big ? d + a : d - a, ["Стойностите се четат по вертикалната ос.", "Намери най-" + (big ? "високата" : "ниската") + " точка на вълната и прочети нейното y."], "Стойността на функцията е y, затова гледаме височината. Вълната се движи между y = " + fmt(d - a) + " и y = " + fmt(d + a) + ". Най-" + (big ? "високата" : "ниската") + " точка е при y = " + fmt(big ? d + a : d - a) + "."), al, s); }
    var N1 = function (a, m, w) { return "y = " + (a === 1 ? "" : a) + (w || "sin") + " " + (m === 1 ? "" : m) + "x"; };
    return pic(ch(g, "Коя функция има тази графика?", N1(a, m), [N1(m, a), N1(a, m, "cos"), N1(a, m === 1 ? 2 : 1), N1(a === 1 ? 2 : 1, m), N1(a + 1, m + 1)], ["Виж най-голямата стойност и броя на вълните от 0° до 360°. Къде е графиката при x = 0°?", "Най-голямата стойност е " + a + (m === 1 ? ", има една цяла вълна" : ", целите вълни са " + m) + ", а графиката тръгва от 0."], "При x = 0° графиката е в 0, затова е синус. Най-голямата стойност е " + a + " – това е числото пред sin. До 360° има " + (m === 1 ? "1 цяла вълна" : m + " цели вълни") + " – това е числото пред x. Функцията е " + N1(a, m) + "."), al, s);
  });

  G("g11.trig-parity-period", "picParity", function (g) {
    var k = pick(g, [0, 0, 1, 1, 1, 2, 2]), y; do { y = [ri(g, -3, 3), ri(g, -3, 3), ri(g, -3, 3), ri(g, -3, 3)]; if (k === 1) y[0] = 0; } while (y[1] === y[2] && y[2] === y[3] || !y[1] || !y[2]);
    var l = k === 0 ? [y[3], y[2], y[1]] : k === 1 ? [-y[3], -y[2], -y[1]] : [ri(g, -3, 3), y[2] === 3 ? 1 : y[2] + 1, y[1] === -2 ? 1 : -y[1] + 1], v = l.concat(y); if (k === 2 && Math.abs(l[1]) === Math.abs(y[2])) v[1] = 0; var p = GP(-3, 3, -3, 3, 32), Q = v.map(function (q, i) { return p.P(i - 3, q); }), C = ["четна", "нечетна", "нито четна, нито нечетна"];
    return pic(chFixed("На чертежа е графиката на една функция. Каква е тя?", C, C[k], ["При четна функция графиката е симетрична спрямо оста y, а при нечетна – спрямо точката O.", "Сравни стойностите при x = 2 и x = −2: те са " + fmt(v[5]) + " и " + fmt(v[1]) + ". Провери така и при 1 и −1, при 3 и −3."], ["f(−x) = f(x) за всяко x: графиката е симетрична спрямо оста y.", "f(−x) = −f(x) за всяко x: графиката е симетрична спрямо O.", "Стойностите при 2 и −2 не са нито равни, нито противоположни."][k]), "Графика – начупена линия през точките " + v.map(function (q, i) { return "(" + fmt(i - 3) + "; " + fmt(q) + ")"; }).join(", ") + ".", done(p, line(Q, "ln-acc") + Q.map(function (q) { return dot(q, 3.5); }).join("")));
  });

  G("g11.powers-logs-power-graphs", "picPowerGraph", function (g) {
    var F = [["y = x", function (x) { return x; }, 1, 1], ["y = x²", function (x) { return x * x; }, 2, 4], ["y = x³", function (x) { return x * x * x; }, 2, 8], ["y = ∛x", Math.cbrt, 8, 2]], k = pick(g, [0, 1, 2, 2, 3, 3]), sg = g() < 0.5 ? 1 : -1, f = F[k], tall = k === 1 || k === 2, r = k === 0 ? ri(g, 2, 5) : 0, x = (r || f[2]) * sg, y = f[1](x), p = tall ? plane({ x: [-4, 4], y: k === 1 ? [-1, 9] : [-8, 8], u: 36, v: k === 1 ? 20 : 13.5, every: 1, everyY: 2 }) : plane({ x: [-9, 9], y: k ? [-3, 3] : [-6, 6], u: 17, v: k ? 24 : 17, every: 1, everyY: k ? 1 : 2, xl: function (n) { return n % 2 ? "" : fmt(n); } }); p.lab = p.lab.filter(function (l) { return l[0] !== ""; });
    var M = p.P(x, y);
    return pic(chFixed("Коя функция има тази графика?", F.map(function (q) { return q[0]; }), f[0], ["Прочети координатите на отбелязаната точка.", "Точката е (" + fmt(x) + "; " + fmt(y) + "). За коя функция от x = " + fmt(x) + " се получава y = " + fmt(y) + "? Виж и формата на линията."], "При x = " + fmt(x) + " функцията " + f[0] + " дава " + fmt(y) + "."), "Графика, която минава през O, (1; 1) и (" + fmt(x) + "; " + fmt(y) + "). " + ["Тя е права.", "Тя е парабола.", "Расте бързо, симетрична спрямо O.", "Расте бавно, симетрична спрямо O."][k], done(p, plot(p, f[1], "ln-acc") + dot(M) + dot(p.P(1, 1), 3)));
  });

  G("g11.powers-logs-exponential-function", "picExponent", function (g) {
    var B = pick(g, [[2, "2", 2, 4], [3, "3", 1, 3], [4, "4", 1, 4], [0.5, "(1/2)", -2, 4], [1 / 3, "(1/3)", -1, 3], [0.25, "(1/4)", -1, 4]]), k = ri(g, 0, 2), p = plane({ x: [-4, 4], y: [-1, 8], u: 36, v: 23, every: 1, everyY: 1 }), M = p.P(B[2], B[3]), up = B[0] > 1, s = done(p, plot(p, function (x) { return Math.pow(B[0], x); }, "ln-acc") + dot(M) + dot(p.P(0, 1), 3) + halo(T(M[0] + (up ? 15 : -15), M[1] + 5, "M", "t-b t-m"))), al = "Графика на показателна функция, " + (up ? "растяща" : "намаляваща") + ". Минава през (0; 1) и M(" + fmt(B[2]) + "; " + B[3] + ").";
    if (k === 2) { var z = pick(g, B[0] === 2 ? [1, 2, 3] : B[0] === 0.5 ? [-1, -2, -3] : [up ? 1 : -1]), yz = Math.round(Math.pow(B[0], z)); return pic(num("На чертежа е графиката на y = " + B[1] + "<sup>x</sup>. За кое x стойността ѝ е " + yz + "?", z, ["Стойността е y. Намери " + yz + " по вертикалната ос.", "Върви водоравно до графиката, после отвесно до хоризонталната ос. Внимавай за знака."], "На височина " + yz + " графиката е при x = " + fmt(z) + ". Проверка: " + B[1] + "<sup>" + fmt(z) + "</sup> = " + yz + "."), al, s); }
    if (k && up) return pic(num("На чертежа е графиката на y = a<sup>x</sup>. Колко е a?", B[0], ["Точката M е на графиката. Прочети координатите ѝ.", "a на степен " + B[2] + " е " + B[3] + ". Намери a > 0."], "Точката M(" + fmt(B[2]) + "; " + B[3] + ") е на графиката, затова a<sup>" + B[2] + "</sup> = " + B[3] + ". Основата е положителна, значи a = " + B[1] + "."), al, s);
    var all = ["2", "3", "4", "(1/2)", "(1/3)", "(1/4)"], N1 = function (b) { return "y = " + b + "<sup>x</sup>"; }, inv = up ? "(1/" + B[1] + ")" : B[1].slice(3, 4), oth = all.filter(function (b) { return b !== B[1] && b !== inv; });
    return pic(ch(g, "Коя функция има тази графика?", N1(B[1]), [N1(inv), N1(oth[0]), N1(oth[2])], ["Растяща графика значи основа, по-голяма от 1. Намаляваща – основа между 0 и 1.", "Графиката " + (up ? "расте" : "намалява") + " и минава през M(" + fmt(B[2]) + "; " + B[3] + "). Замести x = " + fmt(B[2]) + " във функциите."], "Графиката " + (up ? "расте, затова основата е по-голяма от 1" : "намалява, затова основата е между 0 и 1") + ". Минава през M(" + fmt(B[2]) + "; " + B[3] + "), а " + B[1] + "<sup>" + fmt(B[2]) + "</sup> = " + B[3] + "."), al, s);
  });

  G("g11.powers-logs-logarithm", "picLogGraph", function (g) {
    var b = pick(g, [2, 3, 4]), p = plane({ x: [-1, 9], y: [-3, 4], u: 31, v: 28, every: 1, everyY: 1 }), f = function (x) { return x > 0 ? Math.log(x) / Math.log(b) : NaN; }, k = ri(g, 0, 2), x = b === 2 ? pick(g, [2, 4, 8]) : b === 3 ? pick(g, [3, 9]) : 4, y = Math.round(f(x)), P = b === 2 ? [2, 4, 8] : b === 3 ? [3, 9] : [4], s = done(p, plot(p, f, "ln-acc", 0.001, 9) + dot(p.P(1, 0), 3.5) + P.map(function (q) { return dot(p.P(q, Math.round(f(q)))); }).join("")), al = "Графика на логаритмична функция. Минава през (1; 0)" + P.map(function (q) { return ", (" + q + "; " + Math.round(f(q)) + ")"; }).join("") + ".";
    if (k === 0) return pic(num("На чертежа е графиката на y = log<sub>a</sub> x. Колко е a?", b, ["log<sub>a</sub> a = 1. Търси точката с y = 1.", "Намери върху графиката точката на височина 1 и прочети нейното x."], "log<sub>a</sub> x = 1 точно когато x = a. Графиката е на височина 1 при x = " + b + ", значи a = " + b + "."), al, s);
    if (k === 1) return pic(num("На чертежа е графиката на y = log<sub>a</sub> x. Колко е log<sub>a</sub> " + x + "?", y, ["log<sub>a</sub> " + x + " е стойността на функцията при x = " + x + ".", "Намери x = " + x + " по хоризонталната ос, върви отвесно до графиката и прочети y."], "Логаритъмът е стойността y при x = " + x + ". Там графиката е на височина " + y + ". Проверка: a = " + b + " и " + b + "<sup>" + y + "</sup> = " + x + "."), al, s);
    return pic(chFixed("Кое е дефиниционното множество на функцията от чертежа?", ["(0; +∞)", "[0; +∞)", "(1; +∞)", "(−∞; +∞)"], "(0; +∞)", ["Дефиниционното множество са онези x, над или под които има графика.", "Графиката се приближава до оста y, но не я докосва. Наляво от нея няма графика."], "Графиката е само вдясно от оста y и не я докосва. Причината е, че логаритъм има само за положителни числа: x > 0."), al, s);
  });

  G("g11.plane-figures-regular-polygon", "picPolygonAngles", function (g) {
    var n = pick(g, [3, 4, 5, 6, 8, 9, 10, 12]), k = ri(g, 0, 2), a = 360 / n, q = [], i, t0 = 270 - a / 2; for (i = 0; i < n; i++) q.push(at(CO, CR, t0 + i * a)); var P = q[0], Q = q[1], s = SVG(300, 226) + circ(CO, CR, "ln-thin f-white") + poly(q, "ln"), al = "Правилен многоъгълник с " + n + " страни, вписан в окръжност с център O.";
    if (k === 0) return pic(num("Многоъгълникът е правилен. Колко градуса е ъгълът x?", a, ["Радиусите към върховете делят пълния ъгъл 360° на равни части.", "Преброй страните: " + n + ". Раздели 360° на броя им."], "x = 360° : " + n + " = " + a + "°.", "°"), al + " x е ъгълът между радиусите към два съседни върха.", s + L(CO, P, "ln-acc") + L(CO, Q, "ln-acc") + A(CO, P, Q, "x", n > 9 ? 34 : 24, X1) + dot(CO) + T(CO[0], CO[1] - 10, "O", "t-b t-m") + "</svg>");
    if (k === 1) return pic(num("Многоъгълникът е правилен. Колко градуса е ъгълът x?", 180 - a, ["Външният ъгъл на правилен n-ъгълник е 360° : n.", "Страните са " + n + ". Външният ъгъл е " + a + "°. Вътрешният го допълва до 180°."], "x = 180° − " + a + "° = " + (180 - a) + "°.", "°"), al + " x е вътрешният му ъгъл.", s + A(P, Q, q[n - 1], "x", 18, X1) + "</svg>");
    var r = ri(g, 2, 15); n = 6; q = []; for (i = 0; i < 6; i++) q.push(at(CO, CR, 240 + i * 60)); s = SVG(300, 226) + circ(CO, CR, "ln-thin f-white") + poly(q, "ln") + L(CO, q[1], "ln-acc") + dot(CO) + T(CO[0], CO[1] - 10, "O", "t-b t-m") + E(CO, q[1], q[0], r + " cm", "t-b", 5) + "</svg>";
    return pic(num("Шестоъгълникът е правилен. Колко сантиметра е обиколката му?", 6 * r, ["Радиусите към върховете го делят на 6 равностранни триъгълника.", "Страната е равна на радиуса на описаната окръжност: " + r + " cm."], "P = 6 · " + r + " = " + 6 * r + " cm.", "cm"), "Правилен шестоъгълник, вписан в окръжност с център O и радиус " + r + " cm.", s);
  });

  G("g11.probability-geometric-line", "picSegmentChance", function (g) {
    var b = pick(g, [6, 8, 10, 12]), l = ri(g, 0, b - 2), r = ri(g, l + 1, b - (l === 0 ? 1 : 0)), x = axis({ a: 0, b: b, step: 1, y: 46, x1: 326, small: true }), out = g() < 0.35, m = out ? b - (r - l) : r - l;
    return pic(txt("Избираме случайна точка от отсечката [0; " + b + "]. Каква е вероятността тя да " + (out ? "<b>не е</b>" : "е") + " в оцветената част? Запиши дроб.", fracs(m, b), ["Вероятността е дължината на подходящата част, разделена на цялата дължина.", "Оцветената част е от " + l + " до " + r + ". " + (out ? "Извади дължината ѝ от " + b + "." : "Намери дължината ѝ. Цялата отсечка е " + b + ".")], "Подходящата част е дълга " + m + ". " + P1(m, b) + "."), "Отсечка от 0 до " + b + " върху числова ос. Оцветена е частта от " + l + " до " + r + ".", SVG(360, 86) + x.s + L([x.X(l), 46], [x.X(r), 46], "ln-acc w5") + "</svg>");
  });

  G("g11.probability-geometric-plane", "picAreaChance", function (g) {
    if (g() < 0.5) { var n = ri(g, 4, 8), m = ri(g, 3, 6), a = ri(g, 1, n - 1), b = ri(g, 1, m), x = ri(g, 0, n - a), y = ri(g, 0, m - b), u = Math.min(38, 200 / m), tr = a * b % 2 === 0 && g() < 0.5, s1 = tr ? a * b / 2 : a * b, X = 10 + x * u, Y = 10 + y * u;
      return pic(txt("Избираме случайна точка от правоъгълника. Каква е вероятността тя да е в оцветената фигура? Запиши дроб.", fracs(s1, n * m), ["Вероятността е лицето на оцветената фигура, разделено на лицето на целия правоъгълник.", "Правоъгълникът има " + n + " · " + m + " = " + n * m + " квадратчета. " + (tr ? "Оцветеният триъгълник е половината от правоъгълник " + a + " на " + b + "." : "Преброй оцветените.")], "Сравняваме лицата. Целият правоъгълник е " + n + " · " + m + " = " + n * m + " квадратчета, а оцветената фигура е " + a + " · " + b + (tr ? " : 2" : "") + " = " + s1 + ". " + P1(s1, n * m) + "."), "Правоъгълник " + n + " на " + m + " квадратчета. В него е оцветен " + (tr ? "правоъгълен триъгълник с катети " : "правоъгълник ") + a + (tr ? " и " : " на ") + b + " квадратчета.", SVG(n * u + 20, m * u + 20) + grid(10, 10, n, m, u) + rect(10, 10, n * u, m * u, "ln") + (tr ? poly([[X, Y], [X, Y + b * u], [X + a * u, Y + b * u]], "ln " + ACC) : rect(X, Y, a * u, b * u, "ln " + ACC)) + "</svg>"); }
    var R1 = ri(g, 2, 8), r = ri(g, 1, R1 - 1), rg = g() < 0.4, k = 92 / R1, C = [150, 106], q = rg ? R1 * R1 - r * r : r * r, B = at(C, 92, 35), D = at(C, r * k, 215);
    return pic(txt("Стрела попада на случайно място в голямата мишена. Мерките са в сантиметри. Каква е вероятността да попадне " + (rg ? "<b>извън</b> малкия кръг" : "в малкия кръг") + "? Запиши дроб.", fracs(q, R1 * R1), ["Вероятността е отношение на лица. Лицата на кръгове се отнасят като квадратите на радиусите.", "Квадратите на радиусите са " + r * r + " и " + R1 * R1 + "." + (rg ? " За пръстена извади първото от второто." : "")], "Сравняваме лицата. Голямата мишена е π · " + R1 + "² = " + R1 * R1 + "π, а малкият кръг е π · " + r + "² = " + (r > 1 ? r * r : "") + "π. " + (rg ? "Извън него остават " + R1 * R1 + "π − " + (r > 1 ? r * r : "") + "π = " + q + "π. " : "") + "Числото π се съкращава: " + P1(q, R1 * R1) + "."), "Мишена от два кръга с общ център. Радиусът на малкия е " + r + " cm, на големия – " + R1 + " cm.", SVG(300, 214) + circ(C, 92, "ln " + (rg ? ACC : "f-white")) + circ(C, r * k, "ln " + (rg ? "f-white" : ACC)) + L(C, B, "ln-sky") + (r * k > 40 ? L(C, D, "ln-sky") + halo(T(mix(C, D, 0.6)[0], mix(C, D, 0.6)[1] + 5, r + "", "t-b t-m")) : L(C, [150, 106 + r * k], "ln-sky") + T(150, 106 + r * k + 17, r + "", "t-b t-m")) + dot(C, 3) + halo(T(mix(C, B, r * k > 62 ? 0.5 : 0.78)[0], mix(C, B, r * k > 62 ? 0.5 : 0.78)[1] + 5, R1 + "", "t-b t-m")) + "</svg>");
  });

  G("g11.probability-distributions", "picDistribution", function (g) {
    var v, i, t = 0; do { v = [ri(g, 1, 8), ri(g, 1, 8), ri(g, 1, 8)]; v.push(20 - sum(v)); } while ((v[3] < 1 || v[3] > 8) && t++ < 500); v = shuffle(g, v).map(function (q) { return round(q * 0.05, 2); }); var k = ri(g, 0, 2), n = ["0", "1", "2", "3"], j = ri(g, 0, 3), w = v.map(function (q, i) { return k === 0 && i === j ? 0 : q; }), ex = round(v[1] + 2 * v[2] + 3 * v[3], 2), al = "Стълбовидна диаграма на вероятностите на стойностите 0, 1, 2, 3: " + v.map(function (q, i) { return i + " – " + (k === 0 && i === j ? "липсва" : fmt(q)); }).join(", ") + ".", s = bars({ names: n, v: w, step: 0.1, minor: 0.05, max: 0.4, title: "Вероятност на всяка стойност" });
    if (k === 0) { s = s.replace("</svg>", T(40 + 310 / 4 * (j + 0.5), 196, "?", "t-b t-m") + "</svg>"); return pic(num("Диаграмата показва разпределението на случайна величина. Един стълб липсва. Колко е вероятността на стойността " + j + "?", v[j], ["Сборът на всички вероятности е 1.", "Другите три имат сбор " + fmt(1 - v[j]) + "."], "1 − " + fmt(1 - v[j]) + " = " + fmt(v[j]) + "."), al, s); }
    if (k === 1) { var m = ri(g, 1, 3); return pic(num("Диаграмата показва разпределението на случайна величина. Каква е вероятността стойността да е " + m + (m === 3 ? "" : " или повече") + "?", round(sum(v.slice(m)), 2), ["Вероятностите на отделните стойности се четат от височината на стълбовете.", m === 3 ? "Прочети стълба за 3. Едно деление е 0,05." : "Събери стълбовете за " + n.slice(m).join(", ").replace(/, (\d)$/, " и $1") + ". Едно деление е 0,05."], (m === 3 ? "Вероятността е височината на стълба за 3. Той стига до " : "Стойностите " + n.slice(m).join(", ").replace(/, (\d)$/, " и $1") + " отговарят на условието, затова събираме вероятностите им: " + v.slice(m).map(fmt).join(" + ") + " = ") + fmt(sum(v.slice(m))) + "."), al, s); }
    return pic(num("Диаграмата показва разпределението на случайна величина. Колко е математическото ѝ очакване?", ex, ["Умножи всяка стойност по вероятността ѝ и събери.", "0 · " + fmt(v[0]) + " + 1 · " + fmt(v[1]) + " + 2 · " + fmt(v[2]) + " + 3 · " + fmt(v[3]) + ". Пресметни."], "Очакването е сборът от всяка стойност по вероятността ѝ. Стойността 0 не добавя нищо, а другите дават " + fmt(v[1]) + " + " + fmt(2 * v[2]) + " + " + fmt(3 * v[3]) + " = " + fmt(ex) + "."), al, s);
  });

  G("g11.probability-conditional", "picConditional", function (g) {
    var a = ri(g, 1, 9), c = ri(g, 1, 8), b = ri(g, 1, 9), o = ri(g, 1, 9), k = g() < 0.5, d = k ? c + b : c + a;
    return pic(txt("Числата показват броя на изходите. Всички са равновъзможни. Колко е P(" + (k ? "A | B" : "B | A") + ")? Запиши дроб.", fracs(c, d), ["Условието значи, че вече знаем: сбъднало се е " + (k ? "B" : "A") + ". Гледай само този кръг.", "В " + (k ? "B" : "A") + " има " + c + " + " + (k ? b : a) + " = " + d + " изхода. Колко от тях са и в " + (k ? "A" : "B") + "?"], "Знаем, че " + (k ? "B" : "A") + " се е сбъднало, затова броим само изходите в " + (k ? "B" : "A") + ": " + c + " + " + (k ? b : a) + " = " + d + ". От тях " + c + (c === 1 ? " е" : " са") + " и в " + (k ? "A" : "B") + ". P(" + (k ? "A | B" : "B | A") + ") = " + frac(c, d) + "."), vennAlt(a, c, b, o), venn(a, c, b, o));
  });

  /* ================= 12. клас ================= */

  G("g12.statistics-grouping", "picHistogram", function (g) {
    var n = 5, st = pick(g, [5, 10, 20]), a0 = pick(g, [0, 10, 20, 100].filter(function (q) { return q % st === 0; })), v = [0, 1, 2, 3, 4].map(function () { return ri(g, 1, 9); }), k = ri(g, 0, 2), i = ri(g, 1, 3), E1 = [0, 1, 2, 3, 4, 5].map(function (q) { return a0 + q * st; }), t = "Честота", s = bars({ names: E1.map(String), v: v, join: true, step: 2, minor: 1, max: 10, title: t }), I = function (i) { return "[" + E1[i] + "; " + E1[i + 1] + ")"; }, al = "Хистограма. Честоти: " + v.map(function (q, i) { return I(i) + " – " + q; }).join(", ") + ".", N0 = sum(v);
    if (k === 0) return pic(num("Колко данни са <b>по-малки от " + E1[i + 1] + "</b>?", sum(v.slice(0, i + 1)), ["Стълбът над всеки интервал показва колко данни има в него.", "Събери честотите на интервалите вляво от " + E1[i + 1] + "."], "По-малки от " + E1[i + 1] + " са данните в първите " + (i + 1) + " интервала. Събираме честотите им: " + v.slice(0, i + 1).join(" + ") + " = " + sum(v.slice(0, i + 1)) + "."), al, s);
    if (k === 1) return pic(num("Колко са всички данни в хистограмата?", N0, ["Всяка стойност е в точно един интервал.", "Прочети височините на петте стълба и ги събери."], "Височината на всеки стълб е броят на данните в неговия интервал. Събираме петте честоти: " + v.join(" + ") + " = " + N0 + "."), al, s);
    return pic(txt("Колко е относителната честота на интервала " + I(i) + "? Запиши дроб.", fracs(v[i], N0), ["Относителна честота = честота : брой на всички данни.", "Всички данни са " + N0 + ". Прочети стълба над " + I(i) + "."], "В интервала " + (v[i] === 1 ? "има 1 стойност" : "има " + v[i] + " стойности") + ", а всички са " + N0 + ". Относителната честота е " + v[i] + " : " + N0 + " = " + frac(v[i], N0) + "."), al, s);
  });

  G("g12.statistics-cumulative", "picCumulative", function (g) {
    var f = [0, 1, 2, 3, 4].map(function () { return ri(g, 1, 6); }), c = f.map(function (q, i) { return sum(f.slice(0, i + 1)); }), hi = Math.ceil(c[4] / 5) * 5, n = ["10", "20", "30", "40", "50"], k = ri(g, 0, 2), i = ri(g, 1, 4), s = lines({ names: ["0"].concat(n), v: [0].concat(c), lo: 0, hi: hi, step: 5, minor: 1, title: "Брой данни, по-малки от x", xt: "x", zero: true }), al = "Линейна диаграма на натрупаните честоти: " + n.map(function (q, j) { return "по-малки от " + q + " – " + c[j]; }).join(", ") + ".";
    if (k === 0) return pic(num("Колко данни са в интервала [" + (i ? n[i - 1] : 0) + "; " + n[i] + ")?", f[i], ["Диаграмата показва натрупания брой. Честотата на интервала е разлика на две натрупани честоти.", "При " + n[i - 1] + " са " + c[i - 1] + ", при " + n[i] + " са " + c[i] + ". Извади."], c[i] + " − " + c[i - 1] + " = " + f[i] + "."), al, s);
    if (k === 1) { i = ri(g, 1, 3); return pic(num("Колко данни са <b>поне " + n[i] + "</b>?", c[4] - c[i], ["Намери колко са всички данни и колко са по-малки от " + n[i] + ".", "Всички са " + c[4] + ", по-малки от " + n[i] + " са " + c[i] + ". Извади."], c[4] + " − " + c[i] + " = " + (c[4] - c[i]) + "."), al, s); }
    return pic(num("Колко са всички данни?", c[4], ["Последната натрупана честота брои всички данни.", "Прочети стойността при x = 50. Едно деление е 1."], "Последната точка е на височина " + c[4] + "."), al, s);
  });

  G("g12.statistics-dispersion", "picSpread", function (g) {
    var k = ri(g, 0, 2), S = [[2, 4, 4, 4, 5, 5, 7, 9], [1, 3, 5, 7, 9], [3, 3, 7, 7], [2, 2, 4, 4], [1, 5, 9], [2, 4, 6, 8, 10, 6], [4, 4, 4, 8], [1, 1, 5, 5, 3], [2, 6, 6, 10], [1, 7, 4, 4], [3, 5, 5, 7]].filter(function (a) { var m = sum(a) / a.length, d = sum(a.map(function (x) { return (x - m) * (x - m); })) / a.length; return m % 1 === 0 && round(d, 2) === d; }), a = pick(g, S), t = ri(g, 0, 2), i; a = a.map(function (x) { return Math.min(x + t, 12); }); if (k === 0) { a = []; for (i = 0; i < 8; i++) a.push(ri(g, 1, 11)); } a = a.slice().sort(function (x, y) { return x - y; }); if (a[a.length - 1] === 12) a = a.map(function (x) { return x - 1; });
    var m = sum(a) / a.length, d = round(sum(a.map(function (x) { return (x - m) * (x - m); })) / a.length, 2), c = {}, top; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; }); top = Math.max.apply(null, a.map(function (x) { return c[x]; })) * 16 + 28; var ax = axis({ a: 0, b: 12, step: 1, y: top, small: true }), s = SVG(360, top + 38) + ax.s; c = {}; a.forEach(function (x) { c[x] = (c[x] || 0) + 1; s += dot([ax.X(x), top - 6 - 16 * c[x]], 6, "f-acc"); }); s += "</svg>"; var al = "Точкова диаграма върху ос от 0 до 12. Данните са " + a.join(", ") + ".";
    if (k === 0 || m % 1) return pic(num("Всяка точка е една стойност. Колко е размахът на данните?", a[a.length - 1] - a[0], ["Размахът е най-голямата минус най-малката стойност.", "Най-малката стойност е " + a[0] + ", най-голямата е " + a[a.length - 1] + "."], a[a.length - 1] + " − " + a[0] + " = " + (a[a.length - 1] - a[0]) + "."), al, s);
    return pic(num("Всяка точка е една стойност. Колко е дисперсията σ² на данните?", d, ["Дисперсията е средното аритметично на квадратите на отклоненията от средното.", "Данните са " + a.length + ", средното е " + m + ". Сборът на квадратите на отклоненията е " + fmt(sum(a.map(function (x) { return (x - m) * (x - m); }))) + "."], "σ² = " + fmt(sum(a.map(function (x) { return (x - m) * (x - m); }))) + " : " + a.length + " = " + fmt(d) + "."), al, s);
  });

  G("g12.statistics-frequency", "picFrequency", function (g) {
    var n = [1, 2, 3, 4, 5, 6].map(String), v = n.map(function () { return ri(g, 2, 11); }), T0 = sum(v), w = 40 - T0; for (var i = 0, t = 0; w && t < 200; t++, i = (i + 1) % 6) { if (w > 0 && v[i] < 12) { v[i]++; w--; } else if (w < 0 && v[i] > 1) { v[i]--; w++; } } T0 = sum(v); var once = function (x) { return v.filter(function (y) { return y === x; }).length === 1; }, k = ri(g, 0, once(Math.max.apply(null, v)) && once(Math.min.apply(null, v)) ? 2 : 1), j = ri(g, 0, 5), s = bars({ names: n, v: v, step: 2, minor: 1, max: 12, title: "Паднали се точки при " + T0 + " хвърляния на зар" }), al = "Стълбовидна диаграма за " + T0 + " хвърляния на зар: " + v.map(function (q, i) { return pl(i + 1, "точка", "точки") + " – " + q + (q === 1 ? " път" : " пъти"); }).join(", ") + ".";
    if (k === 0) return pic(txt("Колко е относителната честота на това да се " + (j ? "паднат " + (j + 1) + " точки" : "падне 1 точка") + "? Запиши дроб.", fracs(v[j], T0), ["Относителна честота = брой на сбъдванията : брой на опитите.", "Хвърлянията са " + T0 + ". Прочети височината на стълба за " + (j + 1) + "."], (j ? j + 1 + " точки са се паднали " : "1 точка се е паднала ") + pl(v[j], "път", "пъти") + " при " + T0 + " хвърляния. Относителната честота е " + v[j] + " : " + T0 + " = " + frac(v[j], T0) + "."), al, s);
    if (k === 1) { var ev = v[1] + v[3] + v[5]; return pic(txt("Колко е относителната честота на това да се падне четен брой точки? Запиши дроб.", fracs(ev, T0), ["Четен брой точки са 2, 4 и 6.", "Събери " + v[1] + ", " + v[3] + " и " + v[5] + ". Раздели на броя на хвърлянията."], "Четен брой точки са 2, 4 и 6. Паднали са се общо " + v[1] + " + " + v[3] + " + " + v[5] + " = " + ev + " пъти при " + T0 + " хвърляния. Относителната честота е " + ev + " : " + T0 + " = " + frac(ev, T0) + "."), al, s); }
    return pic(num("Намери най-често и най-рядко падналата се стойност. С колко повече пъти се е паднала първата?", Math.max.apply(null, v) - Math.min.apply(null, v), ["Намери най-високия и най-ниския стълб.", "Те са " + Math.max.apply(null, v) + " и " + Math.min.apply(null, v) + ". Извади."], "Най-високият стълб стига до " + Math.max.apply(null, v) + ", а най-ниският – до " + Math.min.apply(null, v) + ". Толкова пъти са се паднали най-честата и най-рядката стойност. Разликата е " + Math.max.apply(null, v) + " − " + Math.min.apply(null, v) + " = " + (Math.max.apply(null, v) - Math.min.apply(null, v)) + "."), al, s);
  });

  G("g12.equations-trig-sin-cos", "picSineLine", function (g) {
    var c = g() < 0.5, k = ri(g, 0, 1), nm = c ? "cos" : "sin", q, f = function (x) { return (c ? Math.cos : Math.sin)(rad(x)); }, S;
    if (k === 0) { q = pick(g, [[-0.5, "−1/2"], [0.5, "1/2"], [0, "0"], [1, "1"], [-1, "−1"], [1.5, "1,5"], [-1.5, "−1,5"], [0.8, "0,8"], [-0.8, "−0,8"]]); S = 0; for (var x = 1; x <= 540; x++) if (Math.abs(q[0]) <= 1) { var u = f(x - 1) - q[0], w = f(x) - q[0]; if (Math.abs(u) < 1e-9 ? true : Math.abs(w) > 1e-9 && u * w < 0) S++; } if (Math.abs(f(540) - q[0]) < 1e-9) S++;
      var xs = [], x1, ap = Math.abs(Math.abs(q[0]) - 0.8) < 1e-9, why; if (Math.abs(q[0]) <= 1) for (x1 = 0; x1 <= 540; x1++) { var d0 = Math.abs(f(x1) - q[0]); if (ap ? d0 < Math.abs(f(x1 - 1) - q[0]) && d0 < Math.abs(f(x1 + 1) - q[0]) && d0 < 0.02 : d0 < 1e-9) xs.push(x1 + "°"); }
      why = !xs.length ? nm + " x е винаги между −1 и 1. Правата y = " + q[1] + " минава извън графиката, затова няма решение." : xs.length === 1 ? "Общата точка е само една: при x = " + xs[0] + "." : "Общите точки са при x " + (ap ? "≈ " : "= ") + xs.slice(0, -1).join(", ") + " и " + xs[xs.length - 1] + " – общо " + xs.length + ".";
      var p = trigPlot(f, 0, 540, -2, 2, 45); return pic(num("Начертани са y = " + nm + " x и правата y = " + q[1] + ". Колко решения има уравнението " + nm + " x = " + q[1] + " в интервала [0°; 540°]?", S, ["Всяко решение е обща точка на графиката и правата.", "Преброй общите точки от 0° до 540°. Провери и двата края."], why), "Графика на y = " + nm + " x от 0° до 540° и хоризонтална права y = " + q[1] + ".", done(p, plot(p, p.g, "ln-acc") + L(p.P(0, q[0]), p.P(12, q[0]), "ln-sky"))); }
    var a = c ? pick(g, [30, 45, 60, 120, 135, 150]) : pick(g, [30, 45, 60, 20, 70]), b = c ? 360 - a : 180 - a, p2 = trigPlot(f, 0, 360, -1, 1, 45), M = p2.P(a / 45, f(a)), N2 = p2.P(b / 45, f(b)), y0 = p2.P(0, 0)[1];
    return pic(num("Правата пресича графиката на y = " + nm + " x в двете отбелязани точки. Първата е при x = " + a + "°. Колко градуса е x при втората?", b, [c ? "Графиката на cos x е симетрична спрямо x = 180°." : "От 0° до 180° графиката на sin x е симетрична спрямо x = 90°.", c ? "cos(360° − x) = cos x. Замести x = " + a + "°." : "sin(180° − x) = sin x. Замести x = " + a + "°."], "x = " + (c ? 360 : 180) + "° − " + a + "° = " + b + "°.", "°"), "Графика на y = " + nm + " x от 0° до 360° и хоризонтална права. Пресичат се при x = " + a + "° и при търсеното x.", done(p2, plot(p2, p2.g, "ln-acc") + L(p2.P(0, f(a)), p2.P(8, f(a)), "ln-sky") + L(M, [M[0], y0], "ln-thin ln-dash") + L(N2, [N2[0], y0], "ln-thin ln-dash") + dot(M) + dot(N2)));
  });

  function vee(p, a, b) { return plot(p, function (x) { return Math.abs(x - a) + b; }, "ln-acc"); }

  G("g12.equations-modulus", "picModulusEq", function (g) {
    var a = ri(g, -2, 2), m = ri(g, 0, 4), k = g() < 0.6, p = GP(-6, 6, -1, 6, 25), S = "|x" + (a ? (a > 0 ? " − " : " + ") + Math.abs(a) : "") + "|", big; if (!m && k) m = 3; big = g() < 0.5; if (!k && g() < 0.4) m = 0;
    if (a - m < -5 || a + m > 5) m = 3; var s = done(p, vee(p, a, 0) + linePlot(p, 0, m, "ln-sky") + (m ? dot(p.P(a - m, m)) : "") + dot(p.P(a + m, m))), al = "Графика на y = " + S + " с връх (" + fmt(a) + "; 0) и хоризонтална права y = " + m + ". " + (m ? "Общите точки са" : "Общата точка е") + " при x = " + (m ? fmt(a - m) + " и " : "") + fmt(a + m) + ".";
    if (k) return pic(num("Начертани са y = " + S + " и правата y = " + m + ". Кой е <b>по-" + (big ? "големият" : "малкият") + "</b> корен на уравнението " + S + " = " + m + "?", big ? a + m : a - m, ["Корените са абсцисите на общите точки.", "Намери " + (big ? "дясната" : "лявата") + " обща точка. Прочети нейното x."], "Модулът е " + m + ", когато изразът в него е " + m + " или −" + m + ". Затова графиките се пресичат при x = " + fmt(a - m) + " и x = " + fmt(a + m) + ". По-" + (big ? "големият" : "малкият") + " корен е " + fmt(big ? a + m : a - m) + "."), al, s);
    return pic(num("Начертани са y = " + S + " и правата y = " + m + ". Колко корена има уравнението " + S + " = " + m + "?", m ? 2 : 1, ["Броят на корените е броят на общите точки.", m ? "Правата минава над върха. Преброй пресичанията отляво и отдясно на него." : "Правата съвпада с оста x. Къде я докосва графиката?"], m ? "Всяка обща точка дава един корен. Правата пресича графиката при x = " + fmt(a - m) + " и x = " + fmt(a + m) + ", затова корените са два." : "Модулът е 0 само когато изразът в него е 0. Общата точка е само върхът, x = " + fmt(a) + ", затова има един корен."), al, s);
  });

  G("g12.inequalities-modulus", "picModulusAxis", function (g) {
    var a, m; do { a = ri(g, -3, 3); m = ri(g, 1, 4); } while (a - m < -5 || a + m > 5 || a === 0 || Math.abs(a) === m); var inn = g() < 0.6, cl = g() < 0.5, F = function (a, m, i, c) { return "|x " + (a > 0 ? "− " : "+ ") + Math.abs(a) + "| " + (i ? (c ? "≤ " : "&lt; ") : (c ? "≥ " : "> ")) + m; }, x = ax10(46), s = SVG(360, 86) + x.s + (inn ? inter(x, a - m, a + m, cl, cl, "ln-acc") : inter(x, null, a - m, 0, cl, "ln-acc") + inter(x, a + m, null, cl, 0, "ln-acc")) + "</svg>";
    return pic(ch(g, "Решенията на кое неравенство са оцветени върху оста?", F(a, m, inn, cl), [F(-a, m, inn, cl), F(a, m, !inn, cl), F(m, Math.abs(a), inn, cl), F(-a, m, !inn, cl)], ["|x − c| е разстоянието от x до c. Намери средата между двата края.", "Краищата са " + fmt(a - m) + " и " + fmt(a + m) + ". Средата е " + fmt(a) + ", а разстоянието до краищата е " + m + "."], "Оцветени са точките, чието разстояние до " + fmt(a) + " е " + (inn ? (cl ? "най-много " : "по-малко от ") : (cl ? "поне " : "по-голямо от ")) + m + ": " + F(a, m, inn, cl) + "."), "Числова ос. Оцветено е " + (inn ? "между " + fmt(a - m) + " и " + fmt(a + m) : "наляво от " + fmt(a - m) + " и надясно от " + fmt(a + m)) + ". Кръговете са " + (cl ? "плътни." : "празни."), s);
  });

  G("g12.extremal-linear-quadratic", "picClosedExtremum", function (g) {
    var a = pick(g, [1, -1]), x0 = ri(g, -2, 2), q = ri(g, 1, 3) * -a, l, r, f = function (x) { return a * (x - x0) * (x - x0) + q; }, t = 0; do { l = ri(g, -4, 3); r = ri(g, l + 1, 4); } while ((Math.abs(f(l)) > 6 || Math.abs(f(r)) > 6 || r - l < 2 || Math.abs(f(l)) === Math.abs(f(r))) && t++ < 400); if (t > 399) { l = x0 - 1; r = x0 + 2; }
    var inn = x0 > l && x0 < r, vs = [f(l), f(r)].concat(inn ? [q] : []), big = g() < 0.5, v = big ? Math.max.apply(null, vs) : Math.min.apply(null, vs), p = GP(-5, 5, -6, 6, 18.5), P = p.P(l, f(l)), Q = p.P(r, f(r)), e = quad(a, -2 * a * x0, a * x0 * x0 + q);
    p = plane({ x: [-5, 5], y: [-6, 6], u: 30, v: 18, every: 1, everyY: 1 }); P = p.P(l, f(l)); Q = p.P(r, f(r));
    return pic(num("На чертежа е y = " + e + ". Удебелена е частта в интервала [" + fmt(l) + "; " + fmt(r) + "]. Колко е <b>най-" + (big ? "голямата" : "малката") + "</b> стойност в този интервал?", v, ["Гледай само удебелената част. Провери двата края" + (inn ? " и върха." : ". Върхът не е между тях."), "Прочети y при x = " + fmt(l) + " и x = " + fmt(r) + (inn ? ", а за върха – при x = " + fmt(x0) : "") + ". Избери най-" + (big ? "голямото." : "малкото.")], "В краищата y(" + fmt(l) + ") = " + fmt(f(l)) + " и y(" + fmt(r) + ") = " + fmt(f(r)) + ". " + (inn ? "Върхът е вътре в интервала: y(" + fmt(x0) + ") = " + fmt(q) + ". " : x0 === l || x0 === r ? "Върхът е в единия край. " : "Върхът е извън интервала и не се брои. ") + "Най-" + (big ? "голямата" : "малката") + " от тези стойности е " + fmt(v) + "."), "Парабола с връх (" + fmt(x0) + "; " + fmt(q) + "), отворена " + (a > 0 ? "нагоре" : "надолу") + ". Удебелена е частта от (" + fmt(l) + "; " + fmt(f(l)) + ") до (" + fmt(r) + "; " + fmt(f(r)) + ").", done(p, plot(p, f, "ln-thin") + plot(p, f, "ln-acc w5", l, r) + dot(P) + dot(Q)));
  });

  G("g12.extremal-graphical", "picPolygonMax", function (g) {
    var a, b, c, d, V, z, best_, k, l, vals, t = 0; do { a = ri(g, 3, 8); b = ri(g, 3, 6); c = ri(g, 1, a - 1); d = ri(g, 1, b - 1); V = [[0, 0], [a, 0], [a, d], [c, b], [0, b]]; k = ri(g, 1, 4); l = ri(g, 1, 4); vals = V.map(function (q) { return k * q[0] + l * q[1]; }); best_ = Math.max.apply(null, vals); } while ((vals.filter(function (q) { return q === best_; }).length > 1 || k === l) && t++ < 500);
    var p = plane({ x: [0, 9], y: [0, 7], l: 34, u: 32, v: 28, every: 1, everyY: 1 }), Q = V.map(function (q) { return p.P(q[0], q[1]); }), i = vals.indexOf(best_), n = "OABCD"; p.H += 14; p.lab = p.lab.filter(function (q) { return q[0] !== "O"; }).concat([["O", [Q[0][0] - 10, Q[0][1] + 16]]]);
    return pic(num("Точката (x; y) е в оцветения многоъгълник. Коя е най-голямата стойност на z = " + (k === 1 ? "" : k) + "x + " + (l === 1 ? "" : l) + "y?", best_, ["Линейна функция достига най-голямата си стойност във връх на многоъгълника.", "Върховете са " + V.map(function (q) { return "(" + q[0] + "; " + q[1] + ")"; }).join(", ") + ". Пресметни z във всеки."], "Във върховете z е " + vals.join(", ") + ". Най-голямата стойност е " + best_ + " в (" + V[i][0] + "; " + V[i][1] + ")."), "Многоъгълник с върхове " + V.map(function (q) { return "(" + q[0] + "; " + q[1] + ")"; }).join(", ") + ".", done(p, poly(Q, "ln " + ACC) + Q.map(function (q) { return dot(q, 3.5); }).join("")));
  });

  G("g12.extremal-practical", "picProfit", function (g) {
    var x0 = ri(g, 2, 6), h = ri(g, 3, 8), w = ri(g, 2, Math.min(x0, 4, 9 - x0)), f = function (x) { return h - (x - x0) * (x - x0) * h / (w * w); }, p = plane({ x: [0, 10], y: [0, 9], l: 40, u: 28, v: 20, every: 1, everyY: 1 }), k = ri(g, 0, 2), s; p.H += 12;
    s = done(p, plot(p, f, "ln-acc", x0 - w, x0 + w) + dot(p.P(x0, h)) + dot(p.P(x0 - w, 0)) + dot(p.P(x0 + w, 0))).replace(/>x<\/text>/, ">цена</text>").replace(/ x="([\d.]+)"( y="[\d.]+">y<\/text>)/, function (m, x, r) { return ' x="' + (+x + 26) + '"' + r; }).replace(/>y<\/text>/, ">печалба</text>").replace(/ x="([\d.]+)"( y="[\d.]+">цена<\/text>)/, function (m, x, r) { return ' x="' + (+x - 9) + '"' + r; });
    var q = [["При каква цена в евро печалбата е най-голяма?", x0, "Търси x на най-високата точка, а не нейното y.", "Печалбата е най-голяма в най-високата точка – върха. Цената под него е " + x0 + " евро."], ["Колко хиляди евро е най-голямата печалба?", h, "Търси y на най-високата точка.", "Най-голямата печалба е височината на върха. По вертикалната ос тя е " + h + ", тоест " + h + " хиляди евро."], ["При каква цена <b>над " + x0 + " евро</b> печалбата става нула?", x0 + w, "Нулева печалба значи точка върху хоризонталната ос. Избери дясната.", "Печалбата е 0, когато графиката е върху хоризонталната ос: при " + (x0 - w) + " и при " + (x0 + w) + " евро. Над " + x0 + " е само " + (x0 + w) + "."]][k];
    return pic(num("Графиката показва печалбата в хиляди евро според цената на един билет в евро. " + q[0], q[1], ["Цената се чете по хоризонталната ос, печалбата – по вертикалната.", q[2]], q[3]), "Парабола, отворена надолу. Печалбата е 0 при цена " + (x0 - w) + " и при цена " + (x0 + w) + " евро. Върхът е при цена " + x0 + " евро и печалба " + h + " хиляди евро.", s);
  });
})(window.KOREN);
