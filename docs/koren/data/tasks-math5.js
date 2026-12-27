/* Корен – задачи с чертеж по математика, 5.–7. клас (v0.7.0). Правила: koren/Рояк-4/Задание-картинки.md.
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
  // кръгова диаграма: parts = [{name, val (дял), text}]; името е отвън, text – вътре в сектора
  function pie(parts, start) {
    var W = 360, C = [180, 122], r = 88, tot = sum(parts.map(function (p) { return p.val; })), a = start || 90, s = SVG(W, 244), cl = ["f-sky-soft", "f-acc-soft", "f-grn-soft", "f-white", "f-red-soft"];
    parts.forEach(function (p, i) {
      var w = 360 * p.val / tot, m = a - w / 2, q = at(C, r + 9, m), z = at(C, r * (w < 50 ? 0.72 : 0.6), m), cx = Math.cos(rad(m));
      s += sector(C, r, a - w, a, "ln " + cl[i % 5]);
      s += T(q[0], q[1] + 5 - 5 * Math.sin(rad(m)), p.name, Math.abs(cx) < 0.25 ? "t-m" : cx < 0 ? "t-e" : "");
      if (p.text) s += T(z[0], z[1] + 5, p.text, "t-b t-m");
      a -= w;
    });
    return s + "</svg>";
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
    for (n = Math.ceil(g.x[0]); n <= g.x[1]; n++) if (n) { s += L([X(n), Y(g.y[0])], [X(n), Y(g.y[1])], "ln-thin", FAINT); if (n % e === 0 && !(g.noX && g.noX(n))) { var a = g.xl ? g.xl(n) : fmt(n); t += T(X(n) - (n === -1 ? 7 : n < 0 ? 3 : 0), Y(0) + 17, a, "t-s t-m"); lab.push([a, [X(n) - (n === -1 ? 7 : n < 0 ? 3 : 0), Y(0) + 17], [X(n) - (n === -1 ? 7 : n < 0 ? 3 : 0), Y(0) - 7]]); } }
    for (n = Math.ceil(g.y[0]); n <= g.y[1]; n++) if (n) { s += L([X(g.x[0]), Y(n)], [X(g.x[1]), Y(n)], "ln-thin", FAINT); if (n % ey === 0) { t += T(X(0) - 5, Y(n) + 4.5, fmt(n), "t-s t-e"); var w = fmt(n).length * 3.7; lab.push([fmt(n), [X(0) - 5 - w, Y(n) + 4.5], [X(0) + 7 + w, Y(n) + 4.5]]); } }
    s += L([X(g.x[0]) - 8, Y(0)], [X(g.x[1]) + 16, Y(0)], "ln", ' marker-end="url(#n)"') + L([X(0), Y(g.y[0]) + 8], [X(0), Y(g.y[1]) - 16], "ln", ' marker-end="url(#n)"');
    var xy = T(X(g.x[1]) + 17, Y(0) - 9, "x", "t-b t-m") + T(X(0) + 13, Y(g.y[1]) - 9, "y", "t-b t-m");
    g.base = s + xy; g.lab = lab; if (!g.noO) lab.push(["O", [X(0) - 10, Y(0) + 16], [X(0) + 10, Y(0) + 16], [X(0) - 10, Y(0) - 7], [X(0) + 10, Y(0) - 7]]);
    s += halo(t) + xy + (g.noO ? "" : T(X(0) - 5, Y(0) + 16, "O", "t-s t-b t-e"));
    g.s = s; return g;
  }
  // графика в рамките на мрежата; при прекъсване линията се дели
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
  function spinner(lab) {
    var C = [110, 116], r = 94, n = lab.length, s = SVG(220, 218), i, q;
    for (i = 0; i < n; i++) { q = at(C, r * 0.7, 90 - 360 * (i + 0.5) / n); s += sector(C, r, 90 - 360 * (i + 1) / n, 90 - 360 * i / n, "ln " + (i % 2 ? "f-white" : "f-sky-soft")) + T(q[0], q[1] + 5, lab[i], "t-b t-m"); }
    return s + poly([[C[0] - 6, C[1]], [C[0], C[1] - 34], [C[0] + 6, C[1]]], "f-acc") + dot(C, 6) + "</svg>";
  }
  function spinAlt(lab) { return "Колело с " + lab.length + " еднакви сектора. Числата в тях са: " + lab.join(", ") + "."; }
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
  function roundSolid(k) {
    if (k === "кълбо") return SVG(240, 214) + circ([120, 107], 88, "ln f-sky-soft") + ell([120, 107], 88, 26, "ln", "ln ln-dash w1") + "</svg>";
    if (k === "цилиндър") return SVG(240, 214) + '<ellipse class="ln f-sky-soft" cx="120" cy="42" rx="72" ry="22"/>' + L([48, 42], [48, 170], "ln") + L([192, 42], [192, 170], "ln") + ell([120, 170], 72, 22, "ln", "ln ln-dash w1") + "</svg>";
    return SVG(240, 214) + L([120, 16], [44, 176], "ln") + L([120, 16], [196, 176], "ln") + ell([120, 176], 76, 22, "ln", "ln ln-dash w1") + "</svg>";
  }
  function G(id, name, fn) { K.registerTaskGenerator("math." + id, name, fn); }

  /* ================= 5. клас: дроби, проценти, десетични дроби ================= */

  // лента от n равни части; on[i] – дали част i е оцветена
  function strip(x, y, w, h, n, on) { var s = "", i; for (i = 0; i < n; i++) s += rect(x + w * i / n, y, w / n, h, "ln w1 " + (on[i] ? SKY : "f-white")); return s + rect(x, y, w, h, "ln"); }
  function first(n, k) { var a = [], i; for (i = 0; i < n; i++) a.push(i < k); return a; }
  function some(g, n, k) { return shuffle(g, first(n, k)); }
  function wheel(C, r, n, on) { var s = "", i; for (i = 0; i < n; i++) s += on[i] ? sector(C, r, 90 - 360 * (i + 1) / n, 90 - 360 * i / n, SKY + '" stroke-dasharray="0') : ""; for (i = 0; i < n; i++) s += L(C, at(C, r, 90 - 360 * i / n), "ln w1"); return s + circ(C, r, "ln"); }
  function cells(x, y, n, m, u, on) { var s = "", i; for (i = 0; i < n * m; i++) s += rect(x + (i % n) * u, y + Math.floor(i / n) * u, u, u, "ln w1 " + (on[i] ? SKY : "f-white")); return s + rect(x, y, n * u, m * u, "ln"); }
  var PART = function (n) { return pl(n, "част", "части"); };

  G("fractions.intro", "picFractionPart", function (g) {
    var kind = ri(g, 0, 2), n = kind === 1 ? pick(g, [6, 8, 10, 12]) : ri(g, 3, 9), k = ri(g, 1, n - 1), on = some(g, n, k), left = g() < 0.4, q = left ? n - k : k, s, m = n / 2;
    if (kind === 0) s = SVG(220, 200) + wheel([110, 100], 88, n, on);
    else if (kind === 1) s = SVG(300, 110) + cells((300 - m * 45) / 2, 10, m, 2, 45, on);
    else s = SVG(330, 80) + strip(10, 15, 310, 50, n, on);
    return pic(txt("Каква част от фигурата " + (left ? "<b>не</b> е оцветена" : "е оцветена") + "? Запиши дроб, например 1/2.", fracs(q, n),
      ["Преброй на колко равни части е разделена фигурата. Това е знаменателят.", "Сега преброй само " + (left ? "неоцветените" : "оцветените") + " части. Това е числителят."],
      "Равните части са " + n + ", а " + (q === 1 ? (left ? "неоцветената" : "оцветената") + " е " : (left ? "неоцветените" : "оцветените") + " са ") + q + ". Дробта е " + q + "/" + n + "."),
      (kind === 0 ? "Кръг, разделен" : kind === 1 ? "Правоъгълник, разделен" : "Лента, разделена") + " на " + n + " равни части. Оцветени: " + k + ".", s + "</svg>");
  });

  G("fractions.equivalent", "picFractionReduce", function (g) {
    var d = pick(g, [2, 3, 4, 5]), a = ri(g, 1, d - 1), m = ri(g, 2, 4), i, on = [], byRow = g() < 0.5;
    while (gcd(a, d) !== 1) a = ri(g, 1, d - 1);
    for (i = 0; i < d * m; i++) on.push(i % d < a);
    if (!byRow) on = some(g, d * m, a * m);
    var u = 40, n = d * m, k = a * m;
    return pic(ch(g, "Каква част от правоъгълника е оцветена? Избери съкратената докрай дроб.", a + "/" + d, [a + "/" + (d - a), (d - a) + "/" + d, a + "/" + (d + 1), (a + 1) + "/" + (d + 1), "1/" + n, a + "/" + (d + 2)].filter(function (f) { var p = f.split("/"); return Math.abs(p[0] / p[1] - a / d) > 1e-9; }),
      ["Преброй оцветените квадратчета и всички квадратчета.", "Дробта е " + k + "/" + n + ". Раздели числителя и знаменателя на най-големия им общ делител."],
      k + "/" + n + " = " + a + "/" + d + " (разделихме на " + m + ")."),
      "Правоъгълник от " + m + " реда по " + d + " квадратчета. Оцветени са " + k + " от тях.", SVG(d * u + 80, m * u + 20) + cells(40, 10, d, m, u, on) + "</svg>");
  });

  // две еднакви ленти една под друга
  function twoStrips(a, b, c, d) { return SVG(330, 150) + T(10, 20, "Лента А", "t-b") + strip(10, 28, 310, 34, b, first(b, a)) + T(10, 92, "Лента Б", "t-b") + strip(10, 100, 310, 34, d, first(d, c)) + "</svg>"; }
  function twoAlt(a, b, c, d) { return "Две еднакво дълги ленти. Лента А е от " + b + " равни части, оцветени " + a + ". Лента Б е от " + d + " равни части, оцветени " + c + "."; }

  G("fractions.compare", "picFractionCompare", function (g) {
    var b = ri(g, 2, 8), d = ri(g, 2, 8), a, c;
    do { b = ri(g, 2, 8); d = ri(g, 2, 8); a = ri(g, 1, b - 1); c = ri(g, 1, d - 1); } while (b === d || a * d === b * c || Math.abs(a / b - c / d) < 0.05);
    var up = a * d > b * c, less = g() < 0.5, A1 = less ? !up : up, n = A1 ? a : c, m = A1 ? b : d;
    return pic(txt("Двете ленти са еднакво дълги. Запиши с дроб оцветената част, която е <b>по-" + (less ? "малка" : "голяма") + "</b>.", fracs(n, m),
      ["Сравни на око докъде стига оцветеното в двете ленти.", "В избраната лента преброй оцветените части и всички части."],
      "Привеждаме към общ знаменател: А е " + a + "/" + b + (b * d / gcd(b, d) === b ? "" : " = " + a * d / gcd(b, d) + "/" + b * d / gcd(b, d)) + ", а Б е " + c + "/" + d + (b * d / gcd(b, d) === d ? "" : " = " + c * b / gcd(b, d) + "/" + b * d / gcd(b, d)) + ". По-" + (less ? "малкият" : "големият") + " числител е на " + (A1 ? "А" : "Б") + ", затова отговорът е " + n + "/" + m + "."), twoAlt(a, b, c, d), twoStrips(a, b, c, d));
  });

  G("fractions.add-sub", "picFractionSum", function (g) {
    var p = pick(g, [[2, 4], [2, 6], [3, 6], [4, 8], [2, 8], [5, 10], [2, 3], [3, 4], [2, 5], [6, 4]]), b, d, a, c, minus = g() < 0.5, q = p;
    if (g() < 0.5) q = [p[1], p[0]];
    b = q[0]; d = q[1]; do { a = ri(g, 1, b - 1); c = ri(g, 1, d - 1); } while (a * d === b * c);
    var l = b * d / gcd(b, d), x = a * l / b, y = c * l / d;
    if (minus && x < y) { q = [a, b, x]; a = c; b = d; x = y; c = q[0]; d = q[1]; y = q[2]; }
    var r = minus ? x - y : x + y, sg = minus ? " − " : " + ";
    return pic(txt((minus ? "Лентите са еднакво дълги. С каква част от лентата оцветеното в А е по-дълго от оцветеното в Б?" : "Лентите са еднакво дълги. Колко е сборът на двете оцветени части?") + " Запиши дроб.", fracs(r, l).concat(r > l ? [Math.floor(r / l) + " " + red(r % l, l), Math.floor(r / l) + " " + r % l + "/" + l] : []),
      ["Запиши всяка оцветена част с дроб.", "Приведи двете дроби към знаменател " + l + " и " + (minus ? "извади" : "събери") + " числителите."],
      a + "/" + b + sg + c + "/" + d + " = " + x + "/" + l + sg + y + "/" + l + " = " + r + "/" + l + (red(r, l) !== r + "/" + l ? " = " + red(r, l) : "") + "."), twoAlt(a, b, c, d), twoStrips(a, b, c, d));
  });

  G("fractions.of-number", "picFractionTape", function (g) {
    var n = ri(g, 3, 8), k = ri(g, 2, n - 1), u = ri(g, 2, 12), whole = g() < 0.5, x = 15, w = 310, s, xk = x + w * k / n;
    s = SVG(340, 122) + strip(x, 44, w, 36, n, first(n, k));
    if (whole) s += L([x, 92], [xk, 92], "ln-acc") + L([x, 86], [x, 98], "ln-acc") + L([xk, 86], [xk, 98], "ln-acc") + T((x + xk) / 2, 115, k * u + " cm", "t-b t-m") + T(x + w / 2, 30, "?", "t-b t-m");
    else s += L([x, 34], [x + w, 34], "ln-acc") + L([x, 28], [x, 40], "ln-acc") + L([x + w, 28], [x + w, 40], "ln-acc") + T(x + w / 2, 21, n * u + " cm", "t-b t-m") + T((x + xk) / 2, 102, "?", "t-b t-m");
    return pic(num(whole ? "Лентата е разделена на равни части. Дадена е дължината на оцветеното. Колко сантиметра е цялата лента?" : "Лентата е разделена на равни части. Дадена е цялата ѝ дължина. Колко сантиметра е оцветеното?", whole ? n * u : k * u,
      ["Намери първо колко сантиметра е една част.", whole ? "Една част е " + k * u + " : " + k + " = " + u + " cm. Умножи по броя на всички части." : "Една част е " + n * u + " : " + n + " = " + u + " cm. Умножи по броя на оцветените части."],
      "Една част е " + u + " cm. " + (whole ? n + " · " + u + " = " + n * u : k + " · " + u + " = " + k * u) + " cm.", "cm"),
      "Лента от " + n + " равни части, оцветени са " + k + ". " + (whole ? "Оцветеното е " + k * u + " cm, дължината на цялата лента не е дадена." : "Цялата лента е " + n * u + " cm."), s + "</svg>");
  });

  G("decimals.intro", "picDecimalPoint", function (g) {
    if (g() < 0.4) {
      var k = ri(g, 3, 97); if (k % 10 === 0) k += 3;
      return pic(num("Големият квадрат е едно цяло. Запиши оцветената част с десетична дроб.", k / 100,
        ["Квадратчетата са 100. Едно квадратче е една стотна.", "Преброй пълните редове по 10 и отделните квадратчета. Това са стотните."], "Оцветени са " + k + " от 100 квадратчета: " + k + "/100 = " + fmt(k / 100) + "."),
        "Квадрат от 10 реда по 10 квадратчета. Пълно оцветени редове: " + Math.floor(k / 10) + ". В следващия ред оцветени квадратчета: " + k % 10 + ".", SVG(220, 214) + cells(10, 7, 10, 10, 20, first(100, k)) + "</svg>");
    }
    var fine = g() < 0.5, st = fine ? 0.01 : 0.1, a = fine ? ri(g, 0, 60) / 10 : ri(g, 0, 12), i = ri(g, 1, 9), v = round(a + i * st, 2), b = round(a + 10 * st, 2);
    if (i === 5) { i = 6; v = round(a + 6 * st, 2); }
    var x = axis({ a: a, b: b, step: st, lab: function (n, j) { return j % 10 ? null : fmt(n); } });
    return pic(num("Кое число е отбелязано с точка K?", v, ["Между двете числа отсечката е разделена на 10 равни части. Намери колко е една част.", "Една част е " + fmt(st) + ". Преброй частите от " + fmt(a) + " до K."],
      "Една част е " + fmt(st) + ", а K е на " + PART(i) + " след " + fmt(a) + ": " + fmt(v) + "."),
      "Числова ос от " + fmt(a) + " до " + fmt(b) + ", разделена на 10 равни части. K е на деление номер " + i + " след " + fmt(a) + ".", SVG(360, 96) + x.s + dot([x.X(v), 60], 5.5, "f-acc") + T(x.X(v), 42, "K", "t-b t-m") + "</svg>");
  });

  G("percent.intro", "picPercentGrid", function (g) {
    var k = ri(g, 6, 94), left = g() < 0.4, q; if (k % 10 === 0) k += 4;
    q = left ? 100 - k : k;
    return pic(num("Колко процента от квадрата " + (left ? "<b>не</b> са оцветени" : "са оцветени") + "?", q,
      ["1 % е една стотна. Преброй на колко квадратчета е разделен квадратът.", left ? "Намери оцветените квадратчета и ги извади от всичките 100." : "Преброй пълните редове по 10 и добави отделните квадратчета."],
      left ? "Оцветени са " + k + " от 100. Остават 100 − " + k + " = " + q + ", тоест " + q + " %." : "Оцветени са " + k + " от 100 квадратчета, тоест " + k + " %.", "%"),
      "Квадрат от 10 реда по 10 квадратчета. Пълно оцветени редове: " + Math.floor(k / 10) + ". В следващия ред оцветени квадратчета: " + k % 10 + ".", SVG(220, 214) + cells(10, 7, 10, 10, 20, first(100, k)) + "</svg>");
  });

  G("percent.problems", "picPercentPrice", function (g) {
    var a, p, up, b, t = pick(g, ["Маратонки", "Раница", "Билет", "Яке", "Топка", "Книга"]);
    do { a = pick(g, [20, 40, 50, 60, 80]); p = pick(g, [5, 10, 20, 25, 30, 40, 50, 75]); up = g() < 0.5; b = a * (up ? 100 + p : 100 - p) / 100; } while (b > 100 || b % 5);
    return pic(num("Диаграмата показва цената на една стока преди и сега. С колко процента се е " + (up ? "увеличила" : "намалила") + " цената?", p,
      ["Прочети двете цени и намери разликата им.", "Разликата е " + Math.abs(b - a) + " евро. Раздели я на старата цена и умножи по 100."],
      "Разликата е " + Math.abs(b - a) + " евро. Сравняваме я със старата цена: " + Math.abs(b - a) + " : " + a + " · 100% = " + p + "%.", "%"),
      "Стълбовидна диаграма „" + t + ", цена в евро“. Преди: " + a + ". Сега: " + b + ".", bars({ names: ["преди", "сега"], v: [a, b], step: 20, minor: 5, max: 100, title: t + ", цена в евро" }));
  });

  G("g5.mixed-numbers", "picMixedCircles", function (g) {
    var d = pick(g, [3, 4, 5, 6, 8]), q = ri(g, 1, 3), r = ri(g, 1, d - 1), n = q + 1, u = 84, s = SVG(n * u + 12, 100), i, t = q * d + r, k = gcd(r, d);
    for (i = 0; i < n; i++) s += wheel([48 + i * u, 50], 36, d, first(d, i < q ? d : r));
    var ans = [q + " " + r + "/" + d, t + "/" + d]; if (k > 1) ans.push(q + " " + r / k + "/" + d / k, t / k + "/" + d / k);
    if (d !== 3 && d !== 6 || r === 3) ans.push(fmt(q + r / d));
    return pic(txt("Един кръг е едно цяло. Запиши с една дроб или със смесено число колко е оцветено общо.", ans,
      ["Преброй напълно оцветените кръгове. Това е цялата част.", "В последния кръг преброй всички части и оцветените части. Това е дробната част."],
      "Цели кръгове: " + q + ", от последния: " + r + "/" + d + ". Общо " + q + " " + r + "/" + d + " = " + t + "/" + d + "."),
      n + " еднакви кръга, всеки разделен на " + d + " равни части. Изцяло оцветени кръгове: " + q + ". В последния " + (r === 1 ? "е оцветена " : "са оцветени ") + PART(r) + ".", s + "</svg>");
  });

  G("g5.fraction-decimal", "picFractionDecimal", function (g) {
    var d = pick(g, [2, 4, 5, 10, 20]), k = ri(g, 1, d - 1), m = d === 20 ? 10 : d, on = first(d, k), left = d > 2 && g() < 0.3, q = left ? d - k : k, s;
    s = d === 20 ? SVG(330, 86) + cells(10, 10, 10, 2, 31, on) : SVG(330, 70) + strip(10, 12, 310, 46, m, on);
    return pic(num("Правоъгълникът е едно цяло. Запиши " + (left ? "неоцветената" : "оцветената") + " част с <b>десетична</b> дроб.", q / d,
      ["Първо запиши частта с обикновена дроб.", "Дробта е " + q + "/" + d + ". " + (d === 10 ? "Това са десети." : "Разшири я до знаменател " + (d === 2 || d === 5 ? 10 : 100) + " или раздели " + q + " на " + d + ".")],
      q + "/" + d + " = " + fmt(q / d) + "."), "Правоъгълник, разделен на " + d + " равни части. Оцветени: " + k + ".", s + "</svg>");
  });

  G("g5.decimal-round", "picRoundPoint", function (g) {
    var a = ri(g, 10, 95), h = pick(g, [1, 2, 3, 4, 6, 7, 8, 9]), v = round(a / 10 + h / 100, 2), x = axis({ a: a / 10, b: (a + 1) / 10, step: 0.01, lab: function (n, i) { return i % 10 ? null : fmt(n); } }), r = round(h > 5 ? (a + 1) / 10 : a / 10, 1);
    return pic(num("Точка M отбелязва число. Закръгли го до десети.", r, ["Двата края на отсечката са съседни десети. Към кой край е по-близо M?", "Преброй деленията от M до левия и до десния край. Избери по-близкия."],
      "M е числото " + fmt(v) + ". То е по-близо до " + fmt(r) + "."),
      "Числова ос от " + fmt(a / 10) + " до " + fmt((a + 1) / 10) + ", разделена на 10 равни части. M е на деление номер " + h + " отляво надясно.", SVG(360, 96) + x.s + dot([x.X(v), 60], 5.5, "f-acc") + T(x.X(v), 42, "M", "t-b t-m") + "</svg>");
  });

  /* ================= 5. клас: диаграми, движение, мерки ================= */

  var BAR = [
    ["Книги в библиотеката", ["Пн", "Вт", "Ср", "Чт", "Пт"], "Диаграмата показва колко книги са заети всеки ден.", "книги", "заетите книги"],
    ["Гости в музея", ["Пн", "Вт", "Ср", "Чт", "Пт"], "Диаграмата показва колко гости е имало всеки ден.", "гости", "гостите"],
    ["Продадени билети", ["Пн", "Вт", "Ср", "Чт", "Пт"], "Диаграмата показва колко билета са продадени всеки ден.", "билета", "продадените билети"]
  ], DAY = { "Пн": "понеделник", "Вт": "вторник", "Ср": "сряда", "Чт": "четвъртък", "Пт": "петък", "Сб": "събота" };
  function ve(d) { return (d === "Вт" ? "във " : "в ") + DAY[d]; }

  G("g5.data-diagrams", "picDataDiagram", function (g) {
    var i, v, a, b, st = pick(g, [2, 5, 10]), m = st === 5 ? 5 : st / 2, d = shuffle(g, [0, 1, 2, 3, 4]);
    if (g() < 0.5) {   // температура през деня – линейна диаграма
      var h = ["6 ч", "9 ч", "12 ч", "15 ч", "18 ч"], t = ri(g, 2, 12); v = [t]; for (i = 1; i < 5; i++) v.push(Math.max(0, Math.min(23, v[i - 1] + (i < 4 ? ri(g, 1, 5) : -ri(g, 1, 5)))));
      a = Math.max.apply(null, v); b = Math.min.apply(null, v);
      var hi = Math.ceil((a + 1) / 5) * 5, svg = lines({ names: h, v: v, lo: 0, hi: hi, step: 5, minor: 1, title: "Температура, °C" }), alt = "Линейна диаграма на температурата: " + h.map(function (x, j) { return "в " + x + ". – " + v[j] + "°"; }).join(", ") + ".";
      if (g() < 0.5) return pic(num("С колко градуса се различават най-високата и най-ниската отбелязана температура?", a - b, ["Намери най-високата и най-ниската точка на линията.", "Най-високата температура е " + a + "°, най-ниската е " + b + "°. Намери разликата."], a + " − " + b + " = " + (a - b) + "°.", "°"), alt, svg);
      i = ri(g, 1, 4);
      return pic(num("С колко градуса се е променила температурата от " + h[i - 1] + ". до " + h[i] + ".? Запиши само броя градуси.", Math.abs(v[i] - v[i - 1]), ["Прочети двете точки. Всяко малко деление е 1°.", "В " + h[i - 1] + ". е " + v[i - 1] + "°, а в " + h[i] + ". е " + v[i] + "°. Намери разликата."],
        "От " + v[i - 1] + "° до " + v[i] + "° – разликата е " + Math.abs(v[i] - v[i - 1]) + "°.", "°"), alt, svg);
    }
    var B = pick(g, BAR); v = B[1].map(function () { return ri(g, 1, 10) * m; });
    while (v[d[0]] === v[d[1]]) v[d[0]] = ri(g, 1, 10) * m;
    var S = bars({ names: B[1], v: v, step: m === 5 ? 10 : st, minor: m, max: 10 * m, title: B[0] }), al = barAlt(B[0], B[1], v);
    if (v[d[0]] < v[d[1]]) d = [d[1], d[0]];
    a = B[1][d[0]]; b = B[1][d[1]];
    if (g() < 0.5) return pic(num(B[2] + " С колко " + ve(a) + " са повече, отколкото " + ve(b) + "?", v[d[0]] - v[d[1]], ["Прочети височината на двата стълба по числата отляво. Пунктирът е по средата между две числа.", "Стойностите са " + v[d[0]] + " и " + v[d[1]] + ". Намери разликата."],
      v[d[0]] + " − " + v[d[1]] + " = " + (v[d[0]] - v[d[1]]) + "."), al, S);
    return pic(num(B[2] + " Колко са общо " + ve(a) + " и " + ve(b) + "?", v[d[0]] + v[d[1]], ["Прочети височината на двата стълба по числата отляво. Пунктирът е по средата между две числа.", "Стойностите са " + v[d[0]] + " и " + v[d[1]] + ". Събери ги."],
      v[d[0]] + " + " + v[d[1]] + " = " + (v[d[0]] + v[d[1]]) + "."), al, S);
  });

  G("g5.motion-problems", "picMotionGraph", function (g) {
    var v1 = pick(g, [10, 20, 30, 40]), v2 = pick(g, [10, 20, 30, 40]), t1, r, t2, v = [0], i, mode = ri(g, 0, 2);
    do { t1 = ri(g, 1, 3); r = ri(g, 1, 2); t2 = ri(g, 1, 3); } while (t1 + r + t2 > 6 || v1 * t1 + v2 * t2 > 160);
    while (v2 === v1 && mode === 1) { v2 = pick(g, [10, 20, 30]); if (v2 === v1) v1 = 10; if (v2 === v1) v2 = 20; }
    for (i = 0; i < t1; i++) v.push(v[v.length - 1] + v1); for (i = 0; i < r; i++) v.push(v[v.length - 1]); for (i = 0; i < t2; i++) v.push(v[v.length - 1] + v2);
    var tot = v[v.length - 1], hi = Math.ceil(tot / 40) * 40, n = v.map(function (_, j) { return String(j); });
    var svg = lines({ names: n, v: v, lo: 0, hi: hi, step: hi > 80 ? 20 : 10, minor: 10, title: "Път, km", xt: "Време, часове", zero: true }), alt = "Графика на пътя на колоездач по часове: " + v.map(function (y, j) { return "след " + pl(j, "час", "часа") + " – " + y + " km"; }).join(", ") + ".";
    if (mode === 0) return pic(num("Графиката показва пътя на колоездач. С каква скорост (в km/h) се движи той през първия час?", v1, ["Прочети колко километра е изминал след 1 час.", "Скоростта е пътят, разделен на времето: v = s : t. Тук t = 1 h."], "За 1 час е изминал " + v1 + " km, значи скоростта е " + v1 + " km/h.", "km/h"), alt, svg);
    if (mode === 1) return pic(num("Графиката показва пътя на колоездач. С каква скорост (в km/h) се движи той след почивката?", v2, ["Почивката е там, където линията е хоризонтална. Гледай частта след нея.", "След почивката изминава " + v2 * t2 + " km за " + pl(t2, "час", "часа") + ". Раздели пътя на времето."], v2 * t2 + " : " + t2 + " = " + v2 + " km/h.", "km/h"), alt, svg);
    return pic(num("Графиката показва пътя на колоездач. Колко часа е почивал?", r, ["Когато човек почива, пътят не се променя.", "Намери хоризонталната част на линията и прочети кога започва и кога свършва."], "Почива от " + t1 + "-ия до " + (t1 + r) + "-ия час: " + pl(r, "час", "часа") + ".", "h"), alt, svg);
  });

  G("g5.units-convert", "picRuler", function (g) {
    var a = g() < 0.5 ? 0 : ri(g, 1, 3), l = ri(g, 31, 78), b = a * 10 + l, u = 32, x0 = 16, X = function (mm) { return x0 + u * mm / 10; }, s = SVG(352, 112), i, mm = g() < 0.5;
    if (l % 10 === 0) { l += 3; b += 3; } if (b > 99) { l -= 10; b -= 10; }
    s += rect(4, 52, 344, 52, "ln f-bg");
    for (i = 0; i <= 100; i++) s += L([X(i), 52], [X(i), 52 + (i % 10 ? i % 5 ? 9 : 14 : 20)], i % 10 ? "ln-thin" : "ln");
    for (i = 0; i <= 10; i++) s += T(X(i * 10), 91, String(i), "t-m t-s");
    s += rect(X(a * 10), 26, u * l / 10, 16, "ln " + ACC) + L([X(a * 10), 20], [X(a * 10), 52], "ln-acc ln-dash w1") + L([X(b), 20], [X(b), 52], "ln-acc ln-dash w1") + T(X(a * 10) + u * l / 20, 17, "лента", "t-m");
    return pic(num("Линийката е в сантиметри. Колко " + (mm ? "милиметра" : "сантиметра") + " е дълга лентата?" + (mm ? "" : " Запиши десетична дроб."), mm ? l : l / 10,
      [a ? "Лентата не започва от нулата. Прочети двата ѝ края." : "Лентата започва от 0. Прочети къде свършва.", (a ? "От " + a + " cm до " : "До ") + Math.floor(b / 10) + " cm и още " + b % 10 + " mm. " + (mm ? "1 cm = 10 mm." : "1 mm = 0,1 cm.")],
      (a ? "От " + a + " до " + fmt(b / 10) + ": " + fmt(b / 10) + " − " + a + " = " : "Краят е на ") + fmt(l / 10) + " cm = " + l + " mm.", mm ? "mm" : "cm"),
      "Линийка от 0 до 10 cm с милиметри. Лента над нея започва от " + a + " cm и свършва " + pl(b % 10, "милиметър", "милиметра") + " след " + Math.floor(b / 10) + " cm.", s + "</svg>");
  });

  /* ================= 5. клас: геометрия ================= */

  G("g5.perpendicular", "picDistancePoint", function (g) {
    var S = pick(g, [[12, [5, 13], [9, 15], [16, 20]], [8, [6, 10], [15, 17]], [4, [3, 5], [7.5, 8.5]], [6, [8, 10], [2.5, 6.5], [4.5, 7.5]], [24, [18, 30], [10, 26], [32, 40]]]), h = S[0], o = shuffle(g, S.slice(1)).slice(0, 2), sg = g() < 0.5 ? 1 : -1;
    if (h === 12 && o[1][0] !== 9 && o[0][0] !== 9) sg = -sg;
    var X = [-sg * o[0][0], 0, sg * o[1][0]], Ls = [o[0][1], h, o[1][1]], p, s, nm = shuffle(g, ["K", "M", "T"]), i, q;
    if (X[0] > X[2]) { X.reverse(); Ls.reverse(); }
    p = fit([[0, h]].concat(X.map(function (x) { return [x, 0]; })), 340, 230, [40, 28, 40, 34]);
    s = SVG(340, p.H) + L([12, p[1][1]], [322, p[1][1]], "ln") + T(330, p[1][1] - 6, "a", "t-b t-m");
    for (i = 1; i < 4; i++) s += L(p[0], p[i], i === 2 ? "ln" : "ln w1") + dot(p[i], 3.5) + T(p[i][0], p[i][1] + 21, nm[i - 1], "t-b t-m");
    s += right(p[2], p[0], p[3]) + dot(p[0]) + N(p[0], "P", 90);
    [1, 2, 3].forEach(function (j) { q = mix(p[0], p[j], j === 2 ? 0.6 : 0.6); s += halo(T(q[0], q[1] + 5, fmt(Ls[j - 1]) + " cm", "t-s t-m")); });
    return pic(num("Колко сантиметра е разстоянието от точка P до правата a?", h, ["Разстоянието от точка до права се мери по перпендикуляра.", "Намери отсечката, която сключва прав ъгъл с правата a. Прочети нейната дължина."],
      "Перпендикулярът е P" + nm[1] + " и е дълъг " + fmt(h) + " cm. Другите отсечки са наклонени и са по-дълги.", "cm"),
      "Точка P е над правата a. От P до a са начертани три отсечки: P" + nm[0] + " = " + fmt(Ls[0]) + " cm, P" + nm[1] + " = " + fmt(Ls[1]) + " cm, P" + nm[2] + " = " + fmt(Ls[2]) + " cm. Знак за прав ъгъл има при " + nm[1] + ".", s + "</svg>");
  });

  G("g5.triangles-quads", "picShapeKind", function (g) {
    var k = ri(g, 0, 2), p, s, a, b, c, r, al;
    if (k === 0) {
      r = pick(g, ["остроъгълен", "правоъгълен", "тъпоъгълен"]);
      if (r === "правоъгълен") { a = 90; b = ri(g, 6, 12) * 5; } else if (r === "тъпоъгълен") { a = ri(g, 20, 24) * 5; b = ri(g, 6, 8) * 5; if (b === 180 - a - b) b -= 5; } else { a = ri(g, 10, 16) * 5; b = ri(g, 10, 16) * 5; while (180 - a - b < 35 || 180 - a - b > 85) b = ri(g, 10, 16) * 5; }
      c = 180 - a - b; var q = shuffle(g, [a, b, c]); p = fit(aas(q[0], q[1]), 330, 220);
      s = SVG(330, p.H) + poly(p, "ln f-white") + A(p[0], p[1], p[2], q[0] + "°") + A(p[1], p[2], p[0], q[1] + "°") + A(p[2], p[0], p[1], q[2] + "°") + names(p, "ABC");
      return pic(chFixed("Какъв е триъгълникът според ъглите си?", ["остроъгълен", "правоъгълен", "тъпоъгълен"], r, ["Гледай само най-големия ъгъл.", "Прав, остър или тъп е той? Правият ъгъл е 90°."],
        "Най-големият ъгъл е " + Math.max(a, b, c) + "°" + (r === "правоъгълен" ? ", тоест прав ъгъл" : r === "тъпоъгълен" ? " – по-голям от 90°" : " – по-малък от 90°, значи и трите ъгъла са остри") + ". Затова триъгълникът е " + r + "."), "Триъгълник ABC с ъгли " + q[0] + "°, " + q[1] + "° и " + q[2] + "°.", s + "</svg>");
    }
    if (k === 1) {
      r = pick(g, ["разностранен", "равнобедрен", "равностранен"]);
      p = fit(r === "равностранен" ? sss(5, 5, 5) : r === "равнобедрен" ? pick(g, [sss(6, 6, 4), sss(5, 5, 7), sss(4, 6, 6), sss(6, 3, 6)]) : pick(g, [sss(4, 6, 7), sss(5, 3, 7), sss(6, 8, 7)]), 300, 210);
      s = SVG(300, p.H) + poly(p, "ln f-white"); al = [];
      [[0, 1, "AB"], [1, 2, "BC"], [2, 0, "CA"]].forEach(function (e, i, all) {
        var l = Math.round(dist(p[e[0]], p[e[1]])), m = 1; if (r === "разностранен") m = i + 1; else { var same = all.filter(function (f) { return Math.abs(dist(p[f[0]], p[f[1]]) - l) < 1.5; }).length; m = same > 1 ? 1 : 2; }
        s += tick(p[e[0]], p[e[1]], m); al.push(e[2] + " – " + pl(m, "чертичка", "чертички"));
      });
      return pic(chFixed("Еднакъв брой чертички показва равни страни. Какъв е триъгълникът според страните си?", ["разностранен", "равнобедрен", "равностранен"], r, ["Преброй колко страни имат еднакъв брой чертички.", "Две равни страни, три равни страни или нито една – как се нарича такъв триъгълник?"],
        r === "разностранен" ? "Трите страни са с различен брой чертички, значи няма две равни. Затова триъгълникът е разностранен." : (r === "равностранен" ? "И трите страни имат по една чертичка, значи са равни. Затова" : "Две от страните имат по една чертичка, значи са равни, а третата е различна. Затова") + " триъгълникът е " + r + "."), "Триъгълник ABC. Знаци по страните: " + al.join(", ") + ".", s + names(p, "ABC") + "</svg>");
    }
    var Q = {
      "квадрат": [[0, 0], [4, 0], [4, 4], [0, 4]], "правоъгълник": [[0, 0], [6, 0], [6, 3.4], [0, 3.4]], "ромб": [[0, 0], [5, 0], [7, 4.58], [2, 4.58]],
      "успоредник": [[0, 0], [6, 0], [7.8, 3.2], [1.8, 3.2]], "трапец": [[0, 0], [7, 0], [5.4, 3.2], [1.4, 3.2]]
    }, D = { "квадрат": "Четириъгълник с четири прави ъгъла. На всяка страна има по една чертичка.", "правоъгълник": "Четириъгълник с четири прави ъгъла. На двете дълги страни има по една чертичка, на двете къси – по две.", "ромб": "Четириъгълник без прав ъгъл. На всяка страна има по една чертичка.",
      "успоредник": "Четириъгълник без прав ъгъл. На двете дълги страни има по една чертичка, на двете къси – по две.", "трапец": "Четириъгълник без прав ъгъл и без равни страни. Горната и долната страна са успоредни и са отбелязани със стрелки, другите две не са успоредни." };
    r = pick(g, Object.keys(Q)); p = fit(Q[r], 320, 200); s = SVG(320, p.H) + poly(p, "ln f-white");
    if (r === "квадрат" || r === "правоъгълник") p.forEach(function (P, i) { s += right(P, p[(i + 1) % 4], p[(i + 3) % 4]); });
    if (r === "трапец") s += [[p[0], p[1]], [p[3], p[2]]].map(function (e) { var m = mid(e[0], e[1]); return line([[m[0] - 5, m[1] - 6], [m[0] + 3, m[1]], [m[0] - 5, m[1] + 6]], "ln"); }).join("");
    else p.forEach(function (P, i) { s += tick(P, p[(i + 1) % 4], i % 2 && (r === "правоъгълник" || r === "успоредник") ? 2 : 1); });
    var why = { "квадрат": "И четирите ъгъла са прави, а чертичките показват, че всички страни са равни. Правоъгълник с равни страни е квадрат.", "правоъгълник": "Ъглите са прави, но съседните страни не са равни.", "ромб": "Чертичките показват, че четирите страни са равни. Няма знак за прав ъгъл, затова не е квадрат.", "успоредник": "Срещуположните страни са равни, но съседните не са равни и няма прав ъгъл.", "трапец": "Стрелките показват, че горната и долната страна са успоредни. Другите две не са успоредни." }[r];
    return pic(ch(g, "Знаците на чертежа показват равни страни, прави ъгли и успоредни страни. Кое е най-точното име на фигурата?", r, Object.keys(Q), ["Виж първо дали има прави ъгли.", "После провери дали всички страни са равни, или само срещуположните, или само две са успоредни."], why + " Най-точното име е " + r + "."), D[r], s + names(p, "ABCD") + "</svg>");
  });

  // фигура върху квадратна мрежа, 1 квадратче = 1 cm²; pt са в квадратчета, y нагоре
  function onGrid(w, h, pt, extra) {
    var u = Math.min(30, Math.floor(330 / (w + 2))), P = pt.map(function (q) { return [10 + (q[0] + 1) * u, 10 + (h + 1 - q[1]) * u]; });
    return SVG(20 + (w + 2) * u, 20 + (h + 2) * u) + poly(P, "ln " + SKY) + grid(10, 10, w + 2, h + 2, u) + (extra ? extra(P, u) : "") + poly(P, "ln") + "</svg>";
  }

  G("geometry.area-triangle", "picGridTriangle", function (g) {
    var a = ri(g, 3, 9), h = ri(g, 2, 6), x, tri = g() < 0.65;
    if (tri && a * h % 2) a++;
    if (tri) {
      x = pick(g, [0, a, ri(g, 1, a - 1), ri(g, 1, a - 1)]); var dn = g() < 0.3, y = function (v) { return dn ? h - v : v; };
      return pic(num("Едно квадратче е 1 cm². Колко квадратни сантиметра е лицето на триъгълника?", a * h / 2, ["Преброй квадратчетата по хоризонталната страна и по височината към нея.", "Страната е " + a + " cm, височината е " + h + " cm. Умножи ги и раздели на 2."], "S = " + a + " · " + h + " : 2 = " + a * h / 2 + " cm².", "cm²"),
        "Триъгълник върху квадратна мрежа. Хоризонталната му страна е " + a + " квадратчета. Срещуположният връх е на " + h + " квадратчета от нея.", onGrid(a, h, [[0, y(0)], [a, y(0)], [x, y(h)]]));
    }
    var s = ri(g, 1, 3), b = Math.min(a, 7), mir = g() < 0.5;
    return pic(num("Едно квадратче е 1 cm². Колко квадратни сантиметра е лицето на успоредника?", b * h, ["Преброй квадратчетата по долната страна и по височината.", "Страната е " + b + " cm, височината е " + h + " cm. Лицето на успоредник е страна по височина."], "S = " + b + " · " + h + " = " + b * h + " cm².", "cm²"),
      "Успоредник върху квадратна мрежа. Долната и горната страна са по " + b + " квадратчета. Разстоянието между тях е " + h + " квадратчета.", onGrid(b + s, h, mir ? [[s, 0], [b + s, 0], [b, h], [0, h]] : [[0, 0], [b, 0], [b + s, h], [s, h]]));
  });

  G("g5.area-trapezoid", "picGridTrapezoid", function (g) {
    if (g() < 0.35) {
      var d = 2 * ri(g, 1, 4), e = 2 * ri(g, 1, 3); if (d === e) d += 2;
      return pic(num("Едно квадратче е 1 cm². Колко квадратни сантиметра е лицето на ромба?", d * e / 2, ["Преброй квадратчетата по двата диагонала.", "Диагоналите са " + d + " cm и " + e + " cm. Умножи ги и раздели на 2."], "S = " + d + " · " + e + " : 2 = " + d * e / 2 + " cm².", "cm²"),
        "Ромб върху квадратна мрежа. Хоризонталният диагонал е " + d + " квадратчета, вертикалният – " + e + ".", onGrid(d, e, [[0, e / 2], [d / 2, 0], [d, e / 2], [d / 2, e]], function (P) { return L(P[0], P[2], "ln ln-dash w1") + L(P[1], P[3], "ln ln-dash w1"); }));
    }
    var a = ri(g, 4, 9), b = ri(g, 1, a - 1), h = ri(g, 2, 5), x = ri(g, 0, a - b); if ((a + b) * h % 2) h++;
    var up = g() < 0.4, y = function (v) { return up ? h - v : v; };
    return pic(num("Едно квадратче е 1 cm². Колко квадратни сантиметра е лицето на трапеца?", (a + b) * h / 2, ["Преброй квадратчетата по двете основи и по височината.", "Основите са " + a + " cm и " + b + " cm, височината е " + h + " cm. Лицето е (a + b) · h : 2."], "S = (" + a + " + " + b + ") · " + h + " : 2 = " + (a + b) * h / 2 + " cm².", "cm²"),
      "Трапец върху квадратна мрежа. Основите му са " + a + " и " + pl(b, "квадратче", "квадратчета") + ", разстоянието между тях е " + h + " квадратчета.", onGrid(a, h, [[0, y(0)], [a, y(0)], [x + b, y(h)], [x, y(h)]]));
  });

  G("g5.perimeter-quads", "picPerimeterMarks", function (g) {
    var k = ri(g, 0, 2), a = ri(g, 6, 14), b = ri(g, 4, 10), p, s, x, P, al, h2, t;
    if (k === 0) {
      if (a === b) a += 2; x = b * Math.cos(rad(65)); p = fit([[0, 0], [a, 0], [a + x, b * Math.sin(rad(65))], [x, b * Math.sin(rad(65))]], 320, 210, [44, 24, 44, 34]);
      s = tick(p[0], p[1], 1) + tick(p[2], p[3], 1) + tick(p[1], p[2], 2) + tick(p[3], p[0], 2) + E(p[0], p[1], p[2], a + " cm", "t-b", 9) + E(p[1], p[2], p[0], b + " cm", "t-b", 9); P = 2 * (a + b);
      t = "успоредника"; h2 = "Две страни са по " + a + " cm и две – по " + b + " cm. Събери четирите."; al = "Успоредник. Дългите страни са " + (a > b ? a : b) + " cm, късите – " + (a > b ? b : a) + " cm. Равните страни са отбелязани с еднакви чертички.";
    } else if (k === 1) {
      b = pick(g, [55, 65, 75]); p = fit([[0, 0], [1, 0], [1 + Math.cos(rad(b)), Math.sin(rad(b))], [Math.cos(rad(b)), Math.sin(rad(b))]], 300, 210, [30, 24, 30, 34]);
      s = p.map(function (q, i) { return tick(q, p[(i + 1) % 4], 1); }).join("") + E(p[0], p[1], p[2], a + " cm", "t-b", 9); P = 4 * a; t = "ромба"; h2 = "И четирите страни са по " + a + " cm."; al = "Ромб. Една от страните е " + a + " cm. На всяка страна има по една чертичка.";
    } else {
      var c = ri(g, 3, 7), l = pick(g, [[3, 5], [2, 6], [1, 4], [4, 7]]); a = c + 2 * l[0]; b = l[1]; p = fit([[0, 0], [a, 0], [a - l[0], Math.sqrt(b * b - l[0] * l[0])], [l[0], Math.sqrt(b * b - l[0] * l[0])]], 320, 210, [40, 32, 40, 34]);
      s = tick(p[1], p[2], 1) + tick(p[3], p[0], 1) + E(p[0], p[1], p[2], a + " cm") + E(p[2], p[3], p[0], c + " cm") + E(p[1], p[2], p[0], b + " cm", "t-b", 9); P = a + c + 2 * b; t = "трапеца"; h2 = "Двете бедра са по " + b + " cm. Събери ги с основите " + a + " cm и " + c + " cm."; al = "Трапец с основи " + a + " cm и " + c + " cm. Едното бедро е " + b + " cm. На двете бедра има по една чертичка.";
    }
    return pic(num("Колко сантиметра е обиколката на " + t + "? Еднаквите чертички показват равни страни.", P, ["Намери дължината на всяка страна. Равните страни имат еднакви чертички.", h2], "P = " + (k === 0 ? "2 · (" + a + " + " + b + ")" : k === 1 ? "4 · " + a : a + " + " + c + " + 2 · " + b) + " = " + P + " cm.", "cm"), al, SVG(k === 1 ? 300 : 320, p.H) + poly(p, "ln f-white") + s + "</svg>");
  });

  G("g5.find-side", "picFindHeight", function (g) {
    var tri = g() < 0.5, a = ri(g, 5, 12), h = ri(g, 3, 8), x = ri(g, 1, 3), askH = g() < 0.6, p, H, s, S, q = tri ? 2 : 1;
    if (tri && a - x < 4) x = 1; if (tri && a * h % 2) h++; S = a * h / q;
    p = fit(tri ? [[0, 0], [a, 0], [x, h]] : [[0, 0], [a, 0], [a + x, h], [x, h]], 330, 236, [30, 38, 30, 38]);
    var top = tri ? p[2] : p[3]; H = foot(top, p[0], p[1]);
    s = SVG(330, p.H) + poly(p, "ln f-sky-soft") + L(top, H, "ln-acc") + right(H, top, p[1]) + T(H[0] + 8, mix(top, H, 0.7)[1] + 2, askH ? "h = ?" : h + " cm", "t-b") + E(p[0], p[1], top, askH ? a + " cm" : "a = ?", "t-b", 9);
    s += T(165, 20, "S = " + S + " cm²", "t-b t-m");
    var w = tri ? "триъгълника" : "успоредника", kn = askH ? a : h;
    return pic(num("Над чертежа е дадено лицето S на " + w + ". Колко сантиметра е " + (askH ? "височината h" : "страната a") + "?", askH ? h : a, ["Лицето на " + w + " е S = a · h" + (tri ? " : 2" : "") + ". Кои две числа знаеш?", (tri ? "Първо удвои лицето: " + 2 * S + ". " : "") + "Раздели " + a * h + " на " + kn + "."],
      (tri ? "2 · " + S + " : " : S + " : ") + kn + " = " + (askH ? h : a) + " cm.", "cm"), (tri ? "Триъгълник" : "Успоредник") + " с лице " + S + " cm². " + (askH ? "Страната му a е " + a + " cm, височината h към нея се търси." : "Височината му е " + h + " cm, страната a, към която е тя, се търси."), s + "</svg>");
  });

  G("geometry.volume", "picUnitCubes", function (g) {
    var a = ri(g, 2, 6), b = ri(g, 1, 4), c = ri(g, 1, 4); if (b === 1 && c === 1) c = 3;
    var u = 34, dx = 15, dy = 10, x0 = (330 - a * u - b * dx) / 2, H = c * u + b * dy + 20, y0 = H - 10, s = SVG(330, H), i;
    function P(x, y, z) { return [x0 + x * u + y * dx, y0 - z * u - y * dy]; }
    s += poly([P(0, 0, 0), P(a, 0, 0), P(a, 0, c), P(0, 0, c)], "ln f-sky-soft") + poly([P(0, 0, c), P(a, 0, c), P(a, b, c), P(0, b, c)], "ln f-white") + poly([P(a, 0, 0), P(a, b, 0), P(a, b, c), P(a, 0, c)], "ln " + SKY);
    for (i = 1; i < a; i++) s += line([P(i, 0, 0), P(i, 0, c), P(i, b, c)], "ln w1"); for (i = 1; i < c; i++) s += line([P(0, 0, i), P(a, 0, i), P(a, b, i)], "ln w1"); for (i = 1; i < b; i++) s += line([P(0, i, c), P(a, i, c), P(a, i, 0)], "ln w1");
    return pic(num("Тялото е плътно и е наредено от кубчета с ръб 1 cm. Колко кубични сантиметра е обемът му?", a * b * c, ["Преброй кубчетата по дължина, по ширина (навътре) и по височина.", "По дължина са " + a + ", по ширина – " + b + ", по височина – " + c + ". Умножи трите числа."], "V = " + a + " · " + b + " · " + c + " = " + a * b * c + " cm³.", "cm³"),
      "Паралелепипед от еднакви кубчета. По дължина са " + a + ", по ширина – " + b + ", по височина – " + c + ".", s + "</svg>");
  });

  // паралелепипед с надписи на трите ръба
  function boxFig(a, b, c, la, lb, lc) { var p = boxPts(a, b, c, 330, 220, [44, 14, 50, 32]); return SVG(330, p.H) + boxDraw(p) + E(p[0], p[1], p[6], la) + E(p[1], p[2], p[0], lb) + E(p[0], p[4], p[1], lc) + "</svg>"; }
  function boxAlt(a, b, c) { return "Правоъгълен паралелепипед с дължина " + a + " cm, ширина " + b + " cm и височина " + c + " cm."; }

  G("g5.box", "picBoxEdges", function (g) {
    var a = ri(g, 4, 10), b = ri(g, 2, 8), c = ri(g, 2, 8), k = ri(g, 0, 2), svg = boxFig(a, b, c, a + " cm", b + " cm", c + " cm"), al = boxAlt(a, b, c);
    if (k === 0) return pic(num("Колко сантиметра е сборът от дължините на всички ръбове на паралелепипеда?", 4 * (a + b + c), ["Паралелепипедът има 12 ръба: по 4 от всеки вид.", "Събери трите измерения: " + a + " + " + b + " + " + c + " = " + (a + b + c) + ". Умножи по 4."], "4 · (" + a + " + " + b + " + " + c + ") = " + 4 * (a + b + c) + " cm.", "cm"), al, svg);
    if (k === 1) return pic(num("Колко квадратни сантиметра е лицето на <b>предната</b> стена на паралелепипеда?", a * c, ["Предната стена е правоъгълник. Кои два ръба са негови страни?", "Страните са " + a + " cm и " + c + " cm. Ширината навътре не участва."], a + " · " + c + " = " + a * c + " cm².", "cm²"), al, svg);
    return pic(num("Колко квадратни сантиметра е лицето на <b>горната</b> стена на паралелепипеда?", a * b, ["Горната стена е еднаква с долната. Кои два ръба са нейни страни?", "Страните са " + a + " cm и " + b + " cm. Височината не участва."], a + " · " + b + " = " + a * b + " cm².", "cm²"), al, svg);
  });

  G("g5.surface-area", "picBoxNet", function (g) {
    var a = ri(g, 3, 7), b = ri(g, 2, 4), c = ri(g, 2, 5), cube = g() < 0.2; if (cube) a = b = c = ri(g, 2, 6);
    // развивка: ред от четири стени с височина c и дъно и капак a × b
    var p = fit([[0, 0], [2 * a + 2 * b, 2 * b + c]], 360, 250, [52, 10, 12, 10]), f = p.f, s = SVG(360, p.H);
    function B(x, y, w, h, t) { var q = f([x, y + h]); return rect(q[0], q[1], w * p.k, h * p.k, "ln " + t); }
    s += B(b, 0, a, b, SKY) + B(b, b + c, a, b, SKY) + B(0, b, b, c, "f-white") + B(b, b, a, c, "f-sky-soft") + B(b + a, b, b, c, "f-white") + B(2 * b + a, b, a, c, "f-sky-soft");
    var q = f([b + a / 2, b]), r = f([0, b + c / 2]), t = f([b + a, b / 2]);
    s += T(q[0], q[1] - 7, a + " cm", "t-b t-m") + T(r[0] - 7, r[1] + 5, c + " cm", "t-b t-e") + T(t[0] + 6, t[1] + 5, b + " cm", "t-b");
    return pic(num("Това е развивка на " + (cube ? "куб" : "правоъгълен паралелепипед") + ". Колко квадратни сантиметра е лицето на повърхнината му?", 2 * (a * b + b * c + a * c),
      ["Повърхнината се състои от 6 стени – намери ги в развивката.", cube ? "Всяка стена е квадрат с лице " + a * a + " cm². Стените са 6." : "Стените са по две еднакви, с лица " + a * b + ", " + b * c + " и " + a * c + " cm². Събери ги и умножи по 2."],
      cube ? "S = 6 · " + a * a + " = " + 6 * a * a + " cm²." : "S = 2 · (" + a * b + " + " + b * c + " + " + a * c + ") = " + 2 * (a * b + b * c + a * c) + " cm².", "cm²"),
      "Развивка от шест " + (cube ? "квадрата" : "правоъгълника") + ". Измеренията са " + a + " cm, " + b + " cm и " + c + " cm.", s + "</svg>");
  });

  /* ================= Уравнения: везна и отсечка ================= */

  // везна в равновесие: отляво k кутии с x и тежест m, отдясно тежест n
  function balance(k, m, n) {
    var s = SVG(340, 122), y = 58, x = 86 - (k * 34 + (m ? 48 : 0)) / 2, i;
    s += L([12, y], [328, y], "ln w4") + poly([[170, y], [148, 110], [192, 110]], "ln f-acc-soft") + L([120, 110], [220, 110], "ln");
    for (i = 0; i < k; i++) s += rect(x + i * 34, y - 34, 32, 32, "ln " + SKY) + T(x + i * 34 + 16, y - 13, "x", "t-b t-m");
    if (m) s += rect(x + k * 34 + 2, y - 28, 44, 26, "ln f-white") + T(x + k * 34 + 24, y - 10, m + " kg", "t-s t-m");
    return s + rect(224, y - 32, 60, 30, "ln f-white") + T(254, y - 12, n + " kg", "t-b t-m") + "</svg>";
  }
  function balAlt(k, m, n) { return "Везна в равновесие. Отляво: " + pl(k, "кутия", "кутии") + " x" + (m ? " и тежест " + m + " kg" : "") + ". Отдясно: тежест " + n + " kg."; }

  G("equations.linear-one-step", "picBalanceOne", function (g) {
    if (g() < 0.5) { var x = ri(g, 3, 20), m = ri(g, 2, 15); return pic(num("Везната е в равновесие. Колко килограма е кутията x?", x, ["Запиши уравнение: това отляво е равно на това отдясно.", "x + " + m + " = " + (x + m) + ". Извади " + m + " от двете страни."], "x = " + (x + m) + " − " + m + " = " + x + " kg.", "kg"), balAlt(1, m, x + m), balance(1, m, x + m)); }
    var k = ri(g, 2, 4), y = ri(g, 2, 15);
    return pic(num("Везната е в равновесие, а кутиите са еднакви. Колко килограма е една кутия x?", y, ["Кутиите са " + k + ". Запиши уравнение.", k + "x = " + k * y + ". Раздели двете страни на " + k + "."], "x = " + k * y + " : " + k + " = " + y + " kg.", "kg"), balAlt(k, 0, k * y), balance(k, 0, k * y));
  });

  G("equations.linear-two-step", "picBalanceTwo", function (g) {
    var k = ri(g, 2, 3), x = ri(g, 2, 15), m = ri(g, 1, 15), n = k * x + m;
    return pic(num("Везната е в равновесие, а кутиите са еднакви. Колко килограма е една кутия x?", x, ["Запиши уравнение: " + k + "x + " + m + " = " + n + ".", "Извади " + m + " от двете страни: " + k + "x = " + (n - m) + ". После раздели на " + k + "."], k + "x = " + n + " − " + m + " = " + (n - m) + ", x = " + x + " kg.", "kg"), balAlt(k, m, n), balance(k, m, n));
  });

  // отсечка от парчета: parts = [{l: дължина, t: надпис}], отгоре – цялото
  function segs(parts, whole) {
    var W = 340, x = 16, tot = sum(parts.map(function (p) { return p.l; })), k = 308 / tot, s = SVG(W, 104) + L([16, 62], [324, 62], "ln w3");
    parts.forEach(function (p, i) { if (i) s += L([x, 54], [x, 70], "ln"); s += T(x + p.l * k / 2, 91, p.t, "t-b t-m"); x += p.l * k; });
    return s + L([16, 50], [16, 74], "ln") + L([324, 50], [324, 74], "ln") + L([16, 36], [324, 36], "ln-acc") + L([16, 30], [16, 42], "ln-acc") + L([324, 30], [324, 42], "ln-acc") + T(170, 25, whole, "t-b t-m") + "</svg>";
  }

  G("equations.expressions", "picSegmentExpr", function (g) {
    var k = ri(g, 2, 4), m = ri(g, 3, 9), x = ri(g, 2, 9), i, p = [];
    for (i = 0; i < k; i++) p.push({ l: 4, t: "x" }); p.splice(ri(g, 0, k), 0, { l: 3, t: m + " cm" });
    var al = "Отсечка от " + k + " равни части, всяка с дължина x, и още една част от " + m + " cm.";
    if (g() < 0.5) return pic(ch(g, "Кой израз показва дължината на цялата отсечка в сантиметри?", k + "x + " + m, [k + "x · " + m, "x + " + m, k + "(x + " + m + ")", m + "x + " + k, "x<sup>" + k + "</sup> + " + m], ["Преброй колко пъти се повтаря частта x.", "Сборът на еднаквите части е " + k + "x. Добави и другата част."], "Частта x се повтаря " + k + " пъти, а това е " + k + " · x = " + k + "x. Остава още една част от " + m + " cm и я прибавяме: " + k + "x + " + m + "."), al, segs(p, "?"));
    return pic(num("Колко сантиметра е цялата отсечка при x = " + x + " cm? Чертежът не е в мащаб.", k * x + m, ["Запиши дължината с израз: колко пъти има x и какво още?", "Изразът е " + k + "x + " + m + ". Замести x с " + x + "."], "Отсечката е от " + k + " части по x и още " + m + " cm, тоест " + k + "x + " + m + ". Заместваме x с " + x + ": " + k + " · " + x + " + " + m + " = " + (k * x + m) + " cm.", "cm"), al, segs(p, "?"));
  });

  G("equations.word-problems", "picSegmentEquation", function (g) {
    var x = ri(g, 4, 15), m = ri(g, 2, 9), k = ri(g, 2, 3), i, p = [], tot = k * x + m, big = g() < 0.4;
    for (i = 0; i < k - 1; i++) p.push({ l: x, t: "x" }); p.push({ l: x + m, t: "x + " + m });
    if (x * 308 / tot < 24) { x += 6; tot = k * x + m; p.forEach(function (q, j) { q.l = j < k - 1 ? x : x + m; }); }
    return pic(num("Отсечката е разделена на части. Дължините са в сантиметри. " + (big ? "Колко сантиметра е <b>най-дългата</b> част?" : "Намери x."), big ? x + m : x,
      ["Сборът на частите е равен на цялата отсечка. Запиши уравнение.", k + "x + " + m + " = " + tot + ", значи " + k + "x = " + (tot - m) + "." + (big ? " Намери x и добави " + m + "." : "")],
      "x = " + (tot - m) + " : " + k + " = " + x + (big ? ", най-дългата част е " + x + " + " + m + " = " + (x + m) : "") + " cm.", "cm"),
      "Отсечка с дължина " + tot + " cm. Частите ѝ са " + p.map(function (q) { return q.t; }).join(", ") + ".", segs(p, tot + " cm"));
  });

  /* ================= 6. клас: числа върху ос, координати ================= */

  G("integers.intro", "picIntegerAxis", function (g) {
    var st = pick(g, [1, 1, 2, 5, 10]), lo = -ri(g, 4, 8) * st, n = 12, x, i = shuffle(g, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), L3 = ["K", "M", "P"], v, j = 0;
    do { i = shuffle(g, i); v = i.slice(0, 3).map(function (q) { return lo + q * st; }); } while (v.indexOf(0) >= 0 || v.indexOf(st) >= 0 || v[0] > 0 && v[1] > 0 && v[2] > 0);
    x = axis({ a: lo, b: lo + n * st, step: st, lab: function (q) { return q === 0 || q === st ? fmt(q) : null; } });
    var s = SVG(360, 96) + x.s + v.map(function (q, r) { return dot([x.X(q), 60], 5.5, "f-acc") + T(x.X(q), 42, L3[r], "t-b t-m"); }).join("") + "</svg>";
    var al = "Числова ос, надписани са само 0 и " + st + ". " + v.map(function (q, r) { return L3[r] + " е на " + pl(Math.abs(q / st), "деление", "деления") + (q < 0 ? " наляво" : " надясно") + " от 0"; }).join("; ") + ".";
    j = v[0] < 0 ? 0 : v[1] < 0 ? 1 : 2;
    if (g() < 0.65) return pic(num("Кое число е отбелязано с точка " + L3[j] + "?", v[j], ["Едно деление е толкова, колкото е от 0 до " + st + ".", "Преброй деленията от 0 до " + L3[j] + ". Наляво от нулата числата са отрицателни."], L3[j] + " е на " + pl(-v[j] / st, "деление", "деления") + " наляво от 0: " + fmt(v[j]) + "."), al, s);
    var far = L3[v.indexOf(v.slice().sort(function (a, b) { return Math.abs(b) - Math.abs(a); })[0])], ab = v.map(Math.abs);
    if (ab[0] === ab[1] || ab[1] === ab[2] || ab[0] === ab[2]) { var mn = Math.min.apply(null, v); return pic(num("Кое число е най-малкото от отбелязаните?", mn, ["На числовата ос по-малкото число е по-наляво.", "Намери най-лявата точка и преброй деленията до 0. Едно деление е " + st + "."], "Най-наляво е " + L3[v.indexOf(mn)] + " = " + fmt(mn) + "."), al, s); }
    return pic(chFixed("Коя от точките отбелязва числото с най-голям модул?", L3, far, ["Модулът на число е разстоянието му до 0.", "Преброй деленията от всяка точка до 0 и ги сравни."], "Най-далеч от 0 е " + far + ": |" + fmt(v[L3.indexOf(far)]) + "| = " + Math.abs(v[L3.indexOf(far)]) + "."), al, s);
  });

  G("integers.add-sub", "picIntegerJump", function (g) {
    var a, b, x; do { a = ri(g, -7, 7); b = ri(g, -7, 7); } while (Math.abs(a - b) < 3 || a === 0 || b === 0 || Math.abs(a) === Math.abs(b));
    var d = b - a, k = Math.abs(d); x = axis({ a: -7, b: 7, step: 1, y: 92, x0: 20, x1: 336, small: true });
    var p = [x.X(a), 86], q = [x.X(b), 84], h = 30 + k * 2, s = SVG(368, 126) + DEFS + x.s + '<path class="ln-acc" d="M' + R(p[0]) + " " + p[1] + " Q" + R((p[0] + q[0]) / 2) + " " + R(86 - h * 1.7) + " " + R(q[0]) + " " + q[1] + '" marker-end="url(#a)"/>' + dot([x.X(a), 92], 5) + "</svg>";
    var ok = fmt(a) + (d > 0 ? " + " : " − ") + k + " = " + fmt(b);
    return pic(ch(g, "Стрелката тръгва от точката и показва пресмятане. Кое е то?", ok, [fmt(a) + (d > 0 ? " − " : " + ") + k + " = " + fmt(a - d), fmt(b) + (d > 0 ? " + " : " − ") + k + " = " + fmt(b + d), fmt(-a) + (d > 0 ? " + " : " − ") + k + " = " + fmt(-a + d), fmt(a) + (d > 0 ? " + " : " − ") + (k + 1) + " = " + fmt(b + (d > 0 ? 1 : -1))],
      ["Започваме от числото при точката. Надясно се събира, наляво се изважда.", "Преброй деленията, които прескача стрелката."], "От " + fmt(a) + " вървим " + k + " деления " + (d > 0 ? "надясно" : "наляво") + ": " + ok + "."),
      "Числова ос от −7 до 7. Стрелка започва от " + fmt(a) + " и стига до " + fmt(b) + ".", s);
  });

  function farPts(g, n, m) { var o = [], p, t = 0; while (o.length < n && t++ < 400) { p = [ri(g, -m, m), ri(g, -m, m)]; if (p[0] && p[1] && Math.abs(p[0]) !== Math.abs(p[1]) && o.every(function (q) { return Math.abs(q[0] - p[0]) > 1 || Math.abs(q[1] - p[1]) > 1; })) o.push(p); } return o; }
  function mark(P, s, q) { return dot(P, 4.5, "f-acc") + halo(T(P[0] + (q[0] < 0 ? -11 : 11), P[1] + (q[1] < 0 ? 16 : -7), s, "t-b t-m")); }
  function co(p) { return "(" + fmt(p[0]) + "; " + fmt(p[1]) + ")"; }
  function ptsAlt(p, l) { return "Координатна система. Точките са: " + p.map(function (q, i) { return l[i] + " – от O " + Math.abs(q[0]) + (q[0] < 0 ? " наляво" : " надясно") + " и " + Math.abs(q[1]) + (q[1] < 0 ? " надолу" : " нагоре"); }).join("; ") + "."; }

  G("graphs.coordinate-plane", "picPlanePoints", function (g) {
    var p = farPts(g, 4, 4), l = ["A", "B", "C", "D"], f = plane({ x: [-5, 5], y: [-5, 5], u: 23, everyY: 1, every: 1 }), i = ri(g, 0, 3), q = p[i], k = ri(g, 0, 3);
    var s = SVG(f.W, f.H) + f.s + p.map(function (r, j) { return mark(f.P(r[0], r[1]), l[j], r); }).join("") + "</svg>", al = ptsAlt(p, l);
    if (k === 0) return pic(ch(g, "Кои са координатите на точка " + l[i] + "?", co(q), [co([q[1], q[0]]), co([-q[0], q[1]]), co([q[0], -q[1]]), co([-q[1], -q[0]])], ["Първата координата се чете по оста x, втората – по оста y.", "Тръгни от O: първо наляво или надясно, после нагоре или надолу."], "От O до " + l[i] + " вървим " + Math.abs(q[0]) + (q[0] < 0 ? " наляво" : " надясно") + ", затова x = " + fmt(q[0]) + ". После вървим " + Math.abs(q[1]) + (q[1] < 0 ? " надолу" : " нагоре") + ", затова y = " + fmt(q[1]) + "."), al, s);
    if (k === 1) return pic(chFixed("Коя точка има координати " + co(q) + "?", l, l[i], ["Първото число е по оста x: " + (q[0] < 0 ? "отрицателно – наляво" : "положително – надясно") + " от O.", "После върви " + (q[1] < 0 ? "надолу" : "нагоре") + ", защото второто число е " + (q[1] < 0 ? "отрицателно" : "положително") + "."], "Първата координата е " + fmt(q[0]) + ": от O вървим " + Math.abs(q[0]) + (q[0] < 0 ? " наляво" : " надясно") + ". Втората е " + fmt(q[1]) + ": вървим " + Math.abs(q[1]) + (q[1] < 0 ? " надолу" : " нагоре") + ". Така стигаме до " + l[i] + "."), al, s);
    var x = k === 2;
    return pic(num("Колко е " + (x ? "абсцисата" : "ординатата") + " на точка " + l[i] + "?", q[x ? 0 : 1], [x ? "Абсцисата е първата координата. Чете се по хоризонталната ос x." : "Ординатата е втората координата. Чете се по вертикалната ос y.", "Тръгни от " + l[i] + " " + (x ? "отвесно" : "водоравно") + " до оста и прочети числото. Внимавай за знака."], (x ? "Абсцисата показва колко надясно или наляво от O е точката. " + l[i] + " е на " + Math.abs(q[0]) + (q[0] < 0 ? " наляво, затова знакът е минус: " : " надясно: ") : "Ординатата показва колко нагоре или надолу от O е точката. " + l[i] + " е на " + Math.abs(q[1]) + (q[1] < 0 ? " надолу, затова знакът е минус: " : " нагоре: ")) + fmt(q[x ? 0 : 1]) + "."), al, s);
  });

  G("g6.symmetric-points", "picSymmetricPoint", function (g) {
    var q = farPts(g, 1, 4)[0], f = plane({ x: [-5, 5], y: [-5, 5], u: 23, everyY: 1, every: 1 }), k = ri(g, 0, 2), to = [" спрямо оста Ox", " спрямо оста Oy", " спрямо началото O"][k], r = [[q[0], -q[1]], [-q[0], q[1]], [-q[0], -q[1]]][k];
    return pic(ch(g, "Кои са координатите на точката, симетрична на A" + to + "?", co(r), [co(q), co([-q[0], -q[1]]), co([-q[0], q[1]]), co([q[0], -q[1]]), co([q[1], q[0]])],
      ["Първо прочети координатите на A.", ["Спрямо Ox абсцисата остава същата, а ординатата сменя знака си.", "Спрямо Oy ординатата остава същата, а абсцисата сменя знака си.", "Спрямо O и двете координати сменят знака си."][k]], "Точка A е " + co(q) + ". " + ["Другата точка е на същото разстояние от Ox, но от другата ѝ страна. Затова се сменя само знакът на ординатата: ", "Другата точка е на същото разстояние от Oy, но от другата ѝ страна. Затова се сменя само знакът на абсцисата: ", "O е средата на отсечката между двете точки. Затова се сменят знаците и на двете координати: "][k] + co(r) + "."),
      ptsAlt([q], ["A"]).replace("Точките са", "Отбелязана е"), SVG(f.W, f.H) + f.s + mark(f.P(q[0], q[1]), "A", q) + "</svg>");
  });

  /* ================= 6. клас: отношения, проценти, множества ================= */

  G("ratio.ratios", "picRatioTiles", function (g) {
    var m, n, k; do { m = ri(g, 1, 5); n = ri(g, 1, 5); k = ri(g, 2, 4); } while (m === n || gcd(m, n) !== 1 || (m + n) * k > 24 || (m + n) * k < 8);
    var t = (m + n) * k, c = t % 6 === 0 ? 6 : t % 5 === 0 ? 5 : t % 4 === 0 ? 4 : t % 7 === 0 ? 7 : t % 8 === 0 ? 8 : 3, r = t / c, on = some(g, t, m * k), u = Math.min(40, 320 / c), s, i;
    if (c === 3) { c = t / 3; r = 3; u = 36; }
    s = SVG(c * u + 20, r * u + 20); for (i = 0; i < t; i++) s += rect(10 + (i % c) * u, 10 + Math.floor(i / c) * u, u, u, "ln w1 " + (on[i] ? SKY : "f-white")) + T(10 + (i % c + 0.5) * u, 15 + (Math.floor(i / c) + 0.5) * u, on[i] ? "С" : "Б", "t-m");
    var rev = g() < 0.5, a = rev ? n : m, b = rev ? m : n;
    return pic(ch(g, "Буквата С означава сините плочки, а Б – белите. Какво е отношението на " + (rev ? "белите към сините" : "сините към белите") + ", съкратено докрай?", a + " : " + b, [b + " : " + a, a + " : " + (a + b), b + " : " + (a + b), (a + 1) + " : " + b, a + " : " + (b + 1)].filter(function (z) { var y = z.split(" : "); return y[0] * b !== y[1] * a; }),
      ["Преброй плочките от двата вида. Пази реда: " + (rev ? "първо белите" : "първо сините") + ".", "Отношението е " + a * k + " : " + b * k + ". Съкрати на " + k + "."], a * k + " : " + b * k + " = " + a + " : " + b + "."),
      "Правоъгълник от " + t + " плочки. Сините са " + m * k + ", белите са " + n * k + ".", s + "</svg>");
  });

  G("ratio.proportion", "picScaledPhoto", function (g) {
    var P, a, b, k; do { P = pick(g, [[2, 3], [3, 2], [3, 4], [4, 3], [3, 5], [5, 3], [4, 5], [5, 4], [1, 2], [2, 1]]); k = ri(g, 2, 5); a = ri(g, 1, 3); } while (k <= a + 0 || P[0] * k > 20);
    var x1 = P[0] * a, y1 = P[1] * a, x2 = P[0] * k, y2 = P[1] * k; b = Math.min(200 / x2, 170 / y2); if (x1 * b < 24) { a = k - 1; x1 = P[0] * a; y1 = P[1] * a; b = Math.min(150 / x2, 150 / y2); }
    b = Math.min(b, 210 / (x1 + x2)); var H = y2 * b + 44, X = 52, X2 = X + x1 * b + 74, s = SVG(X2 + x2 * b + 14, H);
    s += rect(X, H - 30 - y1 * b, x1 * b, y1 * b, "ln " + SKY) + T(X + x1 * b / 2, H - 10, x1 + " cm", "t-b t-m") + T(X - 6, H - 25 - y1 * b / 2, y1 + " cm", "t-b t-e");
    s += rect(X2, H - 30 - y2 * b, x2 * b, y2 * b, "ln " + SKY) + T(X2 + x2 * b / 2, H - 10, x2 + " cm", "t-b t-m") + T(X2 - 6, H - 25 - y2 * b / 2, "?", "t-b t-e");
    return pic(num("Дясната снимка е увеличение на лявата: страните им са пропорционални. Колко сантиметра е височината на голямата снимка?", y2, ["Запиши пропорция: ширина към ширина = височина към височина.", "x : " + y1 + " = " + x2 + " : " + x1 + ". Умножи " + y1 + " по " + x2 + " и раздели на " + x1 + "."], "x = " + y1 + " · " + x2 + " : " + x1 + " = " + y2 + " cm.", "cm"),
      "Два правоъгълника. Малкият е широк " + x1 + " cm и висок " + y1 + " cm. Големият е широк " + x2 + " cm, височината му не е дадена.", s + "</svg>");
  });

  G("g6.direct-inverse", "picProportionGraph", function (g) {
    var k = pick(g, [0.5, 1, 1.5, 2, 2.5, 3]), v = [], i, hi, st, n, th = pick(g, [["ябълки", "Цена, евро", "Количество, kg", "евро", "kg", "струват"], ["вода", "Вода, литри", "Време, минути", "литра", "минути", "изтичат за"]]), wa = th[0] === "вода";
    for (i = 0; i <= 5; i++) v.push(k * i); hi = Math.ceil(5 * k / 5) * 5; n = ri(g, 4, 10) * 2;
    var svg = lines({ names: ["0", "1", "2", "3", "4", "5"], v: v, lo: 0, hi: hi, step: hi > 10 ? 5 : hi > 5 ? 2 : 1, minor: hi > 5 ? 1 : 0.5, title: th[1], xt: th[2], zero: true });
    var al = "Графика – права през началото. " + v.slice(1).map(function (y, j) { return pl(j + 1, wa ? "минута" : "kg", wa ? "минути" : "kg") + " – " + fmt(y); }).join(", ") + " (" + th[3] + ").";
    return pic(num(wa ? "Графиката показва колко вода изтича от чешма. Колко литра изтичат за " + n + " минути?" : "Графиката показва цената на ябълки. Колко евро струват " + n + " kg?", k * n, ["Двете величини са правопропорционални: графиката е права през началото.", "Прочети стойността за 1 " + (wa ? "минута" : "kg") + ". Умножи я по " + n + "."],
      (wa ? "За 1 минута " + (k === 1 ? "изтича " : "изтичат ") + fmt(k) + (k === 1 ? " литър" : k % 1 ? " литра" : " литра") + ". За " + n + " минути: " : "От графиката 1 kg струва " + fmt(k) + " евро. " + n + " kg струват ") + n + " · " + fmt(k) + " = " + fmt(k * n) + (wa ? " литра." : " евро."), wa ? "литра" : "евро"), al, svg);
  });

  G("g6.ratio-percent", "picPercentParts", function (g) {
    var d = pick(g, [4, 5, 10, 20, 25]), k = ri(g, 1, d - 1), left = g() < 0.35, q = left ? d - k : k, on = some(g, d, k), s, c = d === 25 ? 5 : d === 20 ? 5 : d === 10 ? 5 : d, r = d / c, u = d <= 5 ? 56 : 36;
    s = g() < 0.4 && d <= 5 ? SVG(200, 190) + wheel([100, 95], 84, d, on) : SVG(c * u + 20, r * u + 20) + cells(10, 10, c, r, u, on);
    return pic(num("Колко процента от фигурата " + (left ? "<b>не</b> са оцветени" : "са оцветени") + "?", 100 * q / d, ["Преброй " + (left ? "неоцветените" : "оцветените") + " части и всички части. Запиши дроб.", "Дробта е " + q + "/" + d + ". Разшири я до знаменател 100."], q + "/" + d + " = " + 100 * q / d + "/100 = " + 100 * q / d + " %.", "%"),
      "Фигура от " + d + " равни части. Оцветени: " + k + ".", s + "</svg>");
  });

  // диаграма на Вен с числа: само A, общо, само B, вън (или null)

  G("g6.sets", "picVennCount", function (g) {
    var a = ri(g, 2, 15), c = ri(g, 1, 9), b = ri(g, 2, 15), k = ri(g, 0, 2); if (a === b) b++;
    var q = [["A ∪ B", a + b + c, "Обединението A ∪ B включва всичко, което е в поне едното множество.", "Събери трите числа: само A, общата част и само B.", a + " + " + c + " + " + b], ["A", a + c, "В A влизат и елементите от общата част.", "Събери числото само в A и числото в общата част.", a + " + " + c], ["B", b + c, "В B влизат и елементите от общата част.", "Събери числото само в B и числото в общата част.", b + " + " + c]][k];
    return pic(num("Числата показват броя на елементите във всяка част на диаграмата. Колко елемента има множеството " + q[0] + "?", q[1], [q[2], q[3]], q[4] + " = " + q[1] + "."), vennAlt(a, c, b), venn(a, c, b));
  });

  /* ================= 6. клас: диаграми и вероятност ================= */

  G("g6.bar-charts", "picGradeBars", function (g) {
    var n = ["2", "3", "4", "5", "6"], v = [ri(g, 1, 4), ri(g, 2, 7), ri(g, 3, 10), ri(g, 3, 12), ri(g, 2, 10)], k = ri(g, 0, 2), tot = sum(v), t = "Брой ученици по оценки", hi = Math.max.apply(null, v) > 10 ? 12 : 10, svg = bars({ names: n, v: v, step: 2, minor: 1, max: hi, title: t }), al = "Стълбовидна диаграма „" + t + "“. " + n.map(function (x, i) { return "Оценка " + x + ": " + v[i]; }).join(", ") + ".";
    if (k === 0) return pic(num("Диаграмата показва оценките от едно контролно. Колко ученици са го писали общо?", tot, ["Всеки стълб показва колко ученици имат тази оценка.", "Прочети петте стълба и събери: " + v.join(" + ") + "."], v.join(" + ") + " = " + tot + "."), al, svg);
    if (k === 1) return pic(num("Диаграмата показва оценките от едно контролно. Колко ученици имат оценка 5 или по-висока?", v[3] + v[4], ["Кои оценки са 5 или по-високи?", "Прочети стълбовете за 5 и 6 и ги събери: " + v[3] + " + " + v[4] + "."], v[3] + " + " + v[4] + " = " + (v[3] + v[4]) + "."), al, svg);
    var i = ri(g, 0, 3), a = v[i], b = v[4]; if (a === b) { i = 0; a = v[0]; if (a === b) { v[4]++; return pic(num("Диаграмата показва оценките от едно контролно. Колко ученици имат оценка <b>под</b> 5?", v[0] + v[1] + v[2], ["Кои оценки са под 5?", "Прочети стълбовете за 2, 3 и 4 и ги събери."], v[0] + " + " + v[1] + " + " + v[2] + " = " + (v[0] + v[1] + v[2]) + "."), al.replace(/Оценка 6: \d+/, "Оценка 6: " + v[4]), bars({ names: n, v: v, step: 2, minor: 1, max: hi, title: t })); } }
    return pic(num("Диаграмата показва оценките от едно контролно. С колко учениците с оценка " + (a > b ? n[i] : "6") + " са повече от учениците с оценка " + (a > b ? "6" : n[i]) + "?", Math.abs(a - b), ["Прочети двата стълба. Пунктирната линия е нечетно число.", "Стълбовете са " + Math.max(a, b) + " и " + Math.min(a, b) + ". Извади по-малкото число."], Math.max(a, b) + " − " + Math.min(a, b) + " = " + Math.abs(a - b) + "."), al, svg);
  });

  G("stats.mean", "picMeanBars", function (g) {
    var n = pick(g, [["Ани", "Боби", "Вера", "Гого"], ["Пн", "Вт", "Ср", "Чт", "Пт"]]), v, m, j; do { v = n.map(function () { return ri(g, 1, 10); }); m = sum(v) / v.length; } while (m % 1 || Math.max.apply(null, v) === Math.min.apply(null, v));
    var t = n.length === 4 ? "Решени задачи" : "Прочетени страници", svg = bars({ names: n, v: v, step: 2, minor: 1, max: 10, title: t });
    return pic(num(n.length === 4 ? "Диаграмата показва решените задачи. Колко задачи е решило средно едно дете?" : "Диаграмата показва колко страници е прочел Иво всеки ден. По колко страници е чел средно на ден?", m, ["Средното аритметично е сборът, разделен на броя.", "Сборът е " + v.join(" + ") + " = " + sum(v) + ". Стълбовете са " + v.length + "."], sum(v) + " : " + v.length + " = " + m + "."), barAlt(t, n, v), svg);
  });

  // колело с n равни сектора и надписи

  G("stats.probability", "picSpinner", function (g) {
    var n = pick(g, [5, 6, 8, 10]), l = [], i, c, ev, k = ri(g, 0, 2), t; do { l = []; for (i = 0; i < n; i++) l.push(ri(g, 1, 6)); t = pick(g, l); ev = k === 0 ? function (x) { return x === t; } : k === 1 ? function (x) { return x % 2 === 0; } : function (x) { return x > 3; }; c = l.filter(ev).length; } while (!c || c === n || k === 0 && c < 2);
    var w = ["числото " + t, "четно число", "число, по-голямо от 3"][k];
    return pic(txt("Завъртаме стрелката. Секторите са еднакви. Каква е вероятността да спре на " + w + "? Запиши дроб.", fracs(c, n), ["Преброй всички сектори. Това са възможните изходи.", "Преброй секторите, в които има " + w + ". Раздели техния брой на броя на всички."], (c === 1 ? "Благоприятният сектор е 1 от " : "Благоприятните сектори са " + c + " от ") + n + ": P = " + c + "/" + n + (red(c, n) !== c + "/" + n ? " = " + red(c, n) : "") + "."), spinAlt(l), spinner(l));
  });

  G("g7.chance", "picBallsBag", function (g) {
    var n = pick(g, [8, 9, 10, 12]), l = [], i, k = ri(g, 0, 2), c, w; for (i = 0; i < n; i++) l.push(ri(g, 1, 20)); l = l.filter(function (x, j) { return l.indexOf(x) === j; }); while (l.length < n) { i = ri(g, 1, 20); if (l.indexOf(i) < 0) l.push(i); }
    var ev = [function (x) { return x % 2 === 1; }, function (x) { return x % 3 === 0; }, function (x) { return x > 10; }][k]; w = ["нечетно число", "число, което се дели на 3", "число, по-голямо от 10"][k]; c = l.filter(ev).length;
    if (!c) { l[0] = [7, 9, 13][k]; if (l.lastIndexOf(l[0]) > 0) l[0] = [11, 15, 17][k]; c = l.filter(ev).length; }
    if (c === n) { l[0] = 4; c = l.filter(ev).length; }
    var m = Math.ceil(n / 2), s = SVG(20 + m * 52, 122); l.forEach(function (x, j) { var P = [36 + (j % m) * 52, 34 + Math.floor(j / m) * 54]; s += circ(P, 22, "ln f-acc-soft") + T(P[0], P[1] + 5, x, "t-b t-m"); });
    return pic(txt("Топките на картинката са в торба. Изваждаме една, без да гледаме. Каква е вероятността на нея да има " + w + "? Запиши дроб.", fracs(c, n), ["Преброй всички топки.", "Преброй топките, на които има " + w + ". Раздели на броя на всички топки."], (c === 1 ? "Благоприятната топка е 1 (" : "Благоприятните топки са " + c + " (") + "" + l.filter(ev).sort(function (a, b) { return a - b; }).join(", ") + ") от " + n + ": P = " + c + "/" + n + (red(c, n) !== c + "/" + n ? " = " + red(c, n) : "") + "."), n + " еднакви топки с числата " + l.join(", ") + ".", s + "</svg>");
  });

  G("g7.pie-charts", "picPieRead", function (g) {
    var S = pick(g, [["Любим спорт", ["футбол", "тенис", "плуване", "танци"], "ученици"], ["Как идват на училище", ["пеша", "с автобус", "с кола", "с колело"], "ученици"], ["Любим плод", ["ябълка", "банан", "ягода", "круша"], "деца"]]), k = ri(g, 0, 2), p, i, tot;
    do { p = [ri(g, 2, 9) * 5, ri(g, 2, 7) * 5, ri(g, 2, 6) * 5]; p.push(100 - sum(p)); } while (p[3] < 10 || p[3] > 45);
    i = ri(g, 0, 3); tot = pick(g, [40, 60, 80, 100, 120, 200, 240]); while (p[i] * tot % 100) tot = pick(g, [40, 60, 80, 100, 120, 200, 240]);
    var hid = k === 0 ? i : -1, svg = pie(S[1].map(function (n, j) { return { name: n, val: p[j], text: j === hid ? "?" : p[j] + " %" }; })), al = "Кръгова диаграма „" + S[0] + "“: " + S[1].map(function (n, j) { return n + " – " + (j === hid ? "не е написано" : p[j] + " %"); }).join(", ") + ".";
    if (k === 0) return pic(num("Диаграма „" + S[0] + "“. Колко процента е секторът с въпросителния знак?", p[i], ["Целият кръг е 100 %.", "Събери трите дадени процента и извади сбора от 100."], "100 − " + p.filter(function (_, j) { return j !== i; }).join(" − ") + " = " + p[i] + " %.", "%"), al, svg);
    if (k === 1) return pic(num("Диаграма „" + S[0] + "“. Колко градуса е централният ъгъл на сектора „" + S[1][i] + "“?", p[i] * 3.6, ["Целият кръг е 360° и 100 %. Значи 1 % е 3,6°.", "Секторът е " + p[i] + " %. Умножи по 3,6°."], p[i] + " · 3,6° = " + fmt(p[i] * 3.6) + "°.", "°"), al, svg);
    return pic(num("Диаграма „" + S[0] + "“. Анкетирани са " + tot + " " + S[2] + ". Колко от тях са в сектора „" + S[1][i] + "“?", p[i] * tot / 100, ["Прочети процента в сектора „" + S[1][i] + "“.", "Намери " + p[i] + " % от " + tot + "."], "Един процент от " + tot + " е " + tot + " : 100 = " + fmt(tot / 100) + ". Секторът е " + p[i] + " %, затова умножаваме: " + p[i] + " · " + fmt(tot / 100) + " = " + p[i] * tot / 100 + " " + S[2] + "."), al, svg);
  });

  /* ================= 6. клас: окръжност, многоъгълник, тела ================= */

  G("geometry.circle", "picCircleMeasure", function (g) {
    var r = ri(g, 1, 12), dia = g() < 0.5, area = g() < 0.5, C = [130, 112], v = area ? 3.14 * r * r : 6.28 * r, e = at(C, 88, 0), w = at(C, 88, 180), s = SVG(260, 214) + circ(C, 88, "ln f-sky-soft") + (dia ? L(w, e, "ln-acc") : L(C, e, "ln-acc")) + dot(C) + T(C[0], C[1] + 21, "O", "t-b t-m") + T(dia ? C[0] : C[0] + 44, C[1] - 9, (dia ? 2 * r : r) + " cm", "t-b t-m") + "</svg>";
    return pic(num("Колко " + (area ? "квадратни сантиметра е лицето на кръга" : "сантиметра е дължината на окръжността") + "? Използвай π ≈ 3,14.", round(v, 2), [(dia ? "На чертежа е даден диаметърът. Първо намери радиуса." : "На чертежа е даден радиусът r.") + (area ? " Лицето е π · r<sup>2</sup>." : " Дължината е 2 · π · r."), (area ? "Пресметни 3,14 · " + r + " · " + r + "." : "Пресметни 2 · 3,14 · " + r + ".")],
      area ? "S = 3,14 · " + r * r + " = " + fmt(round(v, 2)) + " cm²." : "C = 2 · 3,14 · " + r + " = " + fmt(round(v, 2)) + " cm.", area ? "cm²" : "cm", 0.01), "Кръг с център O. " + (dia ? "Отсечката през центъра от край до край е " + 2 * r : "Отсечката от O до окръжността е " + r) + " cm.", s);
  });

  function ngon(n, r) { var p = [], i; for (i = 0; i < n; i++) p.push(at([0, 0], r, -90 + 180 / n + 360 * i / n)); return p.map(function (q) { return [q[0], -q[1]]; }); }

  G("g6.polygons", "picRegularPolygon", function (g) {
    var n = pick(g, [5, 6, 8, 9, 10]), a = ri(g, 2, 15), k = ri(g, 0, 2), p = fit(ngon(n, 1), 250, 230, [20, 12, 20, 34]), C = p.f([0, 0]), s = SVG(250, p.H) + poly(p, "ln f-sky-soft") + E(p[n - 1], p[0], C, a + " cm", "t-b", 6), cen = 360 / n;
    if (k === 1) { s += L(C, p[1], "ln-acc") + L(C, p[2], "ln-acc") + A(C, p[1], p[2], "?", 16) + dot(C); return pic(num("Многоъгълникът е правилен, а отсечките тръгват от центъра му. Колко градуса е отбелязаният ъгъл?", cen, ["Централните ъгли на правилен многоъгълник са равни. Сборът им е 360°.", "Преброй страните: " + n + ". Раздели 360° на този брой."], "360° : " + n + " = " + cen + "°.", "°"), "Правилен многоъгълник с " + n + " страни. От центъра са начертани отсечки до два съседни върха, ъгълът между тях е отбелязан с въпросителен знак.", s + "</svg>"); }
    if (k === 2) return pic(num("Многоъгълникът е правилен. Колко градуса е сборът на всичките му ъгли?", (n - 2) * 180, ["Преброй страните. Сборът на ъглите е (n − 2) · 180°.", "Страните са " + n + ". Пресметни " + (n - 2) + " · 180°."], (n - 2) + " · 180° = " + (n - 2) * 180 + "°.", "°"), "Правилен многоъгълник с " + n + " страни. Едната страна е " + a + " cm.", s + "</svg>");
    return pic(num("Многоъгълникът е правилен. Колко сантиметра е обиколката му?", n * a, ["При правилния многоъгълник всички страни са равни. Преброй ги.", "Страните са " + n + ", всяка е " + a + " cm."], "P = " + n + " · " + a + " = " + n * a + " cm.", "cm"), "Правилен многоъгълник с " + n + " страни. Едната страна е " + a + " cm.", s + "</svg>");
  });

  // призма или пирамида с n-ъгълна основа (n = 3…6), невидимите ръбове са с пунктир
  function solid(n, pyr) {
    var C = [120, 172], rx = 84, ry = 30, h = 128, b = [], i, s = "", off = { 3: 200, 4: 205, 5: 198, 6: 190 }[n];
    for (i = 0; i < n; i++) b.push([C[0] + rx * Math.cos(rad(off + 360 * i / n)), C[1] - ry * Math.sin(rad(off + 360 * i / n))]);
    var top = [C[0], C[1] - h - 14], hid = [], U = b.map(function (p) { return [p[0], p[1] - h + 10]; });
    for (i = 0; i < n; i++) { var m = mid(b[i], b[(i + 1) % n]); hid.push(m[1] < C[1] - 1); }   // задна страна на основата
    for (i = 0; i < n; i++) s += L(b[i], b[(i + 1) % n], hid[i] ? "ln ln-dash w1" : "ln");
    for (i = 0; i < n; i++) { var back = hid[i] && hid[(i + n - 1) % n]; s += L(b[i], pyr ? top : U[i], back ? "ln ln-dash w1" : "ln"); }
    if (!pyr) s += poly(U, "ln f-sky-soft");
    return SVG(240, 214) + s + "</svg>";
  }

  G("g6.solids", "picSolidParts", function (g) {
    var n = ri(g, 3, 6), pyr = g() < 0.5, bn = ["триъгълник", "четириъгълник", "петоъгълник", "шестоъгълник"][n - 3], k = ri(g, 0, 3);
    if (k === 0) {
      var N5 = ["цилиндър", "конус", "кълбо", "призма", "пирамида"], w = pick(g, N5), al = { "цилиндър": "Тяло с две еднакви кръгли основи и извита околна повърхнина.", "конус": "Тяло с една кръгла основа и един връх отгоре.", "кълбо": "Кръгло тяло без основи и без върхове.", "призма": "Тяло с две еднакви основи – " + bn + " – и околни стени правоъгълници.", "пирамида": "Тяло с една основа – " + bn + ". Околните стени са триъгълници с общ връх." }[w];
      return pic(ch(g, "Как се нарича това тяло?", w, N5, ["Виж основите: кръгли ли са, или са многоъгълници? Една ли е, или са две?", "Виж дали тялото завършва с връх."], al.replace("Тяло с", "Има").replace("Кръгло тяло", "То е кръгло,") + " Това е " + w + "."), al, w === "призма" || w === "пирамида" ? solid(n, w === "пирамида") : roundSolid(w));
    }
    var a = pyr ? { "ръба": 2 * n, "върха": n + 1, "стени": n + 1 } : { "ръба": 3 * n, "върха": 2 * n, "стени": n + 2 }, w2 = ["ръба", "върха", "стени"][k - 1];
    var h = { "ръба": pyr ? "Преброй ръбовете на основата и ръбовете към върха." : "Преброй ръбовете на двете основи и ръбовете между тях.", "върха": pyr ? "Преброй върховете на основата и добави връх отгоре." : "Преброй върховете на едната основа. Другата има още толкова.", "стени": pyr ? "Преброй околните стени и добави основата." : "Преброй околните стени и добави двете основи." }[w2];
    return pic(num("Колко " + w2 + " има това тяло? Пунктирът показва невидимите ръбове.", a[w2], ["Виж каква е основата: " + bn + ".", h], (pyr ? "Пирамида" : "Призма") + " с основа " + bn + ": " + { "ръба": pyr ? n + " ръба на основата + " + n + " околни ръба" : "по " + n + " ръба на двете основи + " + n + " околни ръба", "върха": pyr ? n + " върха на основата + 1 връх отгоре" : "по " + n + " върха на двете основи", "стени": pyr ? "1 основа + " + n + " околни стени" : "2 основи + " + n + " околни стени" }[w2] + ". Общо " + a[w2] + "."), (pyr ? "Пирамида" : "Права призма") + " с основа " + bn + ".", solid(n, pyr));
  });

  G("g6.prism", "picTrianglePrism", function (g) {
    var t = pick(g, [[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 6, 10], [4, 3, 5]]), h = ri(g, 5, 12), a = t[0], b = t[1], c = t[2], v = g() < 0.5;
    // лежаща призма: правоъгълна основа отпред, височината е навътре
    var x = h * 0.55, y = h * 0.36, p = fit([[0, 0], [b, 0], [0, a], [x, y], [b + x, y], [x, a + y]], 340, 230, [48, 14, 40, 32]);
    var s = SVG(340, p.H) + poly([p[0], p[1], p[2]], "ln f-sky-soft") + L(p[1], p[4], "ln") + L(p[2], p[5], "ln") + L(p[4], p[5], "ln") + L(p[0], p[3], "ln ln-dash w1") + L(p[3], p[4], "ln ln-dash w1") + L(p[3], p[5], "ln ln-dash w1") + right(p[0], p[1], p[2]) + E(p[0], p[1], p[2], b + " cm") + E(p[0], p[2], p[1], a + " cm") + halo(E(p[2], p[1], p[0], c + " cm", "t-b", -7)) + E(p[1], p[4], p[0], h + " cm");
    var al = "Права призма, легнала на една страна. Основата е правоъгълен триъгълник с катети " + b + " cm и " + a + " cm и хипотенуза " + c + " cm. Височината на призмата е " + h + " cm.";
    if (v) return pic(num("Основата на призмата е оцветеният правоъгълен триъгълник. Колко кубични сантиметра е обемът ѝ?", a * b / 2 * h, ["V = B · h, където B е лицето на основата. Височината е ръбът навътре.", "B = " + a + " · " + b + " : 2 = " + a * b / 2 + " cm². Умножи по " + h + "."], "V = " + a * b / 2 + " · " + h + " = " + a * b / 2 * h + " cm³.", "cm³"), al, s + "</svg>");
    return pic(num("Основата на призмата е оцветеният правоъгълен триъгълник. Колко квадратни сантиметра е околната ѝ повърхнина?", (a + b + c) * h, ["S = P · h, където P е обиколката на основата. Височината е ръбът навътре.", "P = " + a + " + " + b + " + " + c + " = " + (a + b + c) + " cm. Умножи по " + h + "."], "S = " + (a + b + c) + " · " + h + " = " + (a + b + c) * h + " cm².", "cm²"), al, s + "</svg>");
  });

  // цилиндър или конус в мащаб; tr и th са надписите за радиуса и височината, tl – за образуващата

  G("g6.cylinder", "picCylinder", function (g) {
    var r = ri(g, 2, 7), h = ri(g, 3, Math.min(12, 3 * r)), v = g() < 0.5, x = v ? 3.14 * r * r * h : 6.28 * r * h;
    return pic(num("Колко " + (v ? "кубични сантиметра е обемът" : "квадратни сантиметра е околната повърхнина") + " на цилиндъра? Използвай π ≈ 3,14.", round(x, 2), [v ? "V = π · r<sup>2</sup> · h." : "S = 2 · π · r · h.", "На чертежа r = " + r + " cm и h = " + h + " cm. Пресметни " + (v ? "3,14 · " + r * r + " · " + h : "2 · 3,14 · " + r + " · " + h) + "."], (v ? "V = 3,14 · " + r * r + " · " + h : "S = 2 · 3,14 · " + r + " · " + h) + " = " + fmt(round(x, 2)) + (v ? " cm³." : " cm²."), v ? "cm³" : "cm²", 0.01),
      "Цилиндър с радиус на основата " + r + " cm и височина " + h + " cm.", rot(false, r, h, r + " cm", h + " cm"));
  });

  // правилна четириъгълна пирамида: a – основен ръб, h – височина; ta, th, tk – надписи (за апотемата tk)

  G("g6.pyramid-cone", "picPyramidCone", function (g) {
    if (g() < 0.5) { var a = ri(g, 3, 9), h = ri(g, 3, Math.min(12, Math.floor(a * 1.5))); while (a * a * h % 3) h++; return pic(num("Пирамидата е с основа квадрат. Колко кубични сантиметра е обемът ѝ?", a * a * h / 3, ["V = B · h : 3, където B е лицето на основата.", "B = " + a + " · " + a + " = " + a * a + " cm², h = " + h + " cm. Умножи и раздели на 3."], "V = " + a * a + " · " + h + " : 3 = " + a * a * h / 3 + " cm³.", "cm³"), "Правилна пирамида с основа квадрат. Основният ръб е " + a + " cm, височината е " + h + " cm.", pyramid(a, h, a + " cm", h + " cm")); }
    var r = ri(g, 3, 9), H = pick(g, [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15].filter(function (q) { return q >= 1.15 * r && q <= 1.7 * r && r * r * q % 3 === 0; })); var v = round(3.14 * r * r * H / 3, 2);
    return pic(num("Колко кубични сантиметра е обемът на конуса? Използвай π ≈ 3,14.", v, ["V = π · r<sup>2</sup> · h : 3.", "На чертежа r = " + r + " cm и h = " + H + " cm. Пресметни 3,14 · " + r * r + " · " + H + " : 3."], "V = 3,14 · " + r * r + " · " + H + " : 3 = " + fmt(v) + " cm³.", "cm³", 0.01), "Конус с радиус на основата " + r + " cm и височина " + H + " cm.", rot(true, r, H, r + " cm", H + " cm"));
  });

  G("g6.sphere", "picSphere", function (g) {
    var dia = g() < 0.5, v = g() < 0.4, r = v ? pick(g, [3, 6, 9]) : ri(g, 1, 10), x = round(v ? 4 * 3.14 * r * r * r / 3 : 12.56 * r * r, 2), C = [130, 108];
    var s = SVG(260, 214) + circ(C, 90, "ln f-sky-soft") + ell(C, 90, 26, "ln w1", "ln ln-dash w1") + (dia ? L([40, 108], [220, 108], "ln-acc") : L(C, [220, 108], "ln-acc")) + dot(C) + T(130, 126, "O", "t-b t-m") + halo(T(dia ? 130 : 175, 98, (dia ? 2 * r : r) + " cm", "t-b t-m")) + "</svg>";
    return pic(num("Колко " + (v ? "кубични сантиметра е обемът на кълбото" : "квадратни сантиметра е лицето на сферата") + "? Използвай π ≈ 3,14.", x, [(dia ? "Даден е диаметърът. Раздели го на 2, за да намериш r. " : "Даден е радиусът r. ") + (v ? "V = 4 · π · r<sup>3</sup> : 3." : "S = 4 · π · r<sup>2</sup>."), "r = " + r + " cm. Пресметни 4 · 3,14 · " + (v ? r * r * r + " : 3" : r * r) + "."],
      (v ? "V = 4 · 3,14 · " + r * r * r + " : 3" : "S = 4 · 3,14 · " + r * r) + " = " + fmt(x) + (v ? " cm³." : " cm²."), v ? "cm³" : "cm²", 0.01), "Кълбо с център O. " + (dia ? "Диаметърът му е " + 2 * r : "Радиусът му е " + r) + " cm.", s);
  });

  G("g6.pythagorean-triples", "picPythagorasSquares", function (g) {
    var t = pick(g, [[3, 4, 5], [4, 3, 5], [6, 8, 10], [8, 6, 10], [5, 12, 13], [9, 12, 15], [12, 9, 15], [12, 5, 13], [8, 15, 17]]), a = t[0], b = t[1], c = t[2], k = ri(g, 0, 2), side = g() < 0.4, u = [a * a, b * b, c * c];
    // C(0;0), B(b;0), A(0;a); квадратите са навън
    var p = fit([[0, 0], [b, 0], [0, a], [0, -b], [b, -b], [-a, 0], [-a, a], [a, a + b], [a + b, b]], 330, 270, [10, 10, 10, 10]), l = u.map(function (x, i) { return i === k ? "?" : x + " cm²"; });
    var s = SVG(330, p.H) + poly([p[0], p[1], p[4], p[3]], "ln f-sky-soft") + poly([p[0], p[2], p[6], p[5]], "ln f-acc-soft") + poly([p[2], p[1], p[8], p[7]], "ln f-grn-soft") + poly([p[0], p[1], p[2]], "ln f-white") + right(p[0], p[1], p[2], 9);
    [[p[0], p[6], 0], [p[0], p[4], 1], [p[2], p[8], 2]].forEach(function (q) { var m = mid(q[0], q[1]); s += T(m[0], m[1] + 5, l[q[2]], "t-m " + (q[2] === 0 && a * p.k < 58 ? "t-s" : "t-b")); });
    var ex = k === 2 ? u[0] + " + " + u[1] + " = " + u[2] : u[2] + " − " + u[1 - k] + " = " + u[k];
    var pr = "Върху страните на правоъгълен триъгълник са построени квадрати. Лицата на два от тях са дадени.", al = "Правоъгълен триъгълник с квадрати върху страните. Лицата: върху единия катет – " + (k === 0 ? "неизвестно" : u[0] + " cm²") + ", върху другия катет – " + (k === 1 ? "неизвестно" : u[1] + " cm²") + ", върху хипотенузата – " + (k === 2 ? "неизвестно" : u[2] + " cm²") + ".";
    var h = ["По Питагоровата теорема лицето върху хипотенузата е сборът от другите две.", k === 2 ? "Събери " + u[0] + " и " + u[1] + "." : "Извади " + u[1 - k] + " от " + u[2] + "."];
    if (side) return pic(num(pr + " Колко сантиметра е <b>страната</b> на третия квадрат?", t[k], [h[0], h[1] + " После намери кое число, умножено по себе си, дава този резултат."], ex + " = " + t[k] + "<sup>2</sup>, страната е " + t[k] + " cm.", "cm"), al, s + "</svg>");
    return pic(num(pr + " Колко квадратни сантиметра е лицето на третия?", u[k], h, ex + " cm².", "cm²"), al, s + "</svg>");
  });

  /* ================= 7. клас: ъгли ================= */

  G("geometry.angles", "picProtractor", function (g) {
    var a = ri(g, 3, 33) * 5, C = [190, 182], r = 168, s = SVG(380, 204), i, q, rev = g() < 0.35; if (a === 90) a = 85;
    s += '<path class="ln f-bg" d="M' + arcD(C, r, 0, 180) + ' Z"/>';
    for (i = 0; i <= 180; i += 5) { s += L(at(C, r, i), at(C, r - (i % 10 ? 8 : 14), i), i % 10 ? "ln-thin" : "ln w1"); if (i % 10 === 0) { q = at(C, r - 26, i); s += T(q[0] + (i === 0 ? -4 : i === 180 ? 4 : 0), q[1] + (i % 180 ? 4.5 : -3), rev ? 180 - i : i, "t-s t-m"); } }
    var d = rev ? 180 - a : a; s += L(C, at(C, r - 44, rev ? 180 : 0), "ln-acc") + L(C, at(C, r - 44, d), "ln-acc") + L(at(C, r - 14, d), at(C, r + 9, d), "ln-acc") + dot(C) + arc(C, 28, rev ? d : 0, rev ? 180 : d, "ln-acc w1") + "</svg>";
    if (g() < 0.3) { var kd = a < 90 ? "остър" : "тъп"; return pic(num("Ъгълът е измерен с транспортир. Колко градуса е <b>съседният</b> му ъгъл?", 180 - a, ["Прочети ъгъла там, където второто рамо пресича скалата.", "Ъгълът е " + a + "°, " + kd + ". Съседните ъгли имат сбор 180°."], "180° − " + a + "° = " + (180 - a) + "°.", "°"), "Транспортир. Едното рамо на ъгъла сочи 0°, другото – " + a + "°.", s); }
    return pic(num("Колко градуса е ъгълът, измерен с транспортира?", a, ["Едното рамо сочи 0. Чети числата от него нататък.", "Малките деления са през 5°. Виж между кои две числа минава второто рамо."], "Второто рамо сочи " + a + "°.", "°"), "Транспортир с деления през 5°. Едното рамо на ъгъла сочи 0°. Другото е " + (a % 10 ? "по средата между " + (a - 5) + "° и " + (a + 5) + "°." : "точно на делението " + a + "°."), s);
  });

  G("g7.angle-pairs", "picAnglePairs", function (g) {
    var a = ri(g, 32, 148), k = ri(g, 0, 2), C = [170, 104], s, x, b; if (a > 80 && a < 100) a = 115;
    if (k < 2) {   // две пресичащи се прави
      var t = ri(g, -8, 8), P = [at(C, 150, t), at(C, 98, t + a), at(C, 150, t + 180), at(C, 98, t + 180 + a)], ver = k === 0; x = ver ? a : 180 - a;
      s = SVG(340, 208) + L(P[0], P[2], "ln") + L(P[1], P[3], "ln") + A(C, P[0], P[1], a + "°", 22) + (ver ? A(C, P[2], P[3], "x", 22, "ln f-sky-soft") : A(C, P[1], P[2], "x", 26, "ln f-sky-soft")) + dot(C, 3.5) + "</svg>";
      return pic(num("Две прави се пресичат. Колко градуса е ъгълът x?", x, [ver ? "Двата отбелязани ъгъла са един срещу друг. Как се наричат?" : "Двата отбелязани ъгъла имат общо рамо, а другите им рамене образуват права.", ver ? "Това са връхни ъгли. Какво знаеш за големините им?" : "Това са съседни ъгли със сбор 180°. Извади " + a + "°."], ver ? "Връхните ъгли са равни: x = " + a + "°." : "x = 180° − " + a + "° = " + x + "°.", "°"),
        "Две прави се пресичат. Един ъгъл е " + a + "°. Ъгълът x е " + (ver ? "точно срещу него, от другата страна на пресечната точка." : "до него и двата заедно лежат от едната страна на права."), s);
    }
    a = ri(g, 32, 85); b = ri(g, 32, 85); if (180 - a - b < 32) b = 60; x = 180 - a - b; C = [170, 170];
    s = SVG(340, 192) + L(at(C, 152, 180), at(C, 152, 0), "ln") + L(C, at(C, 140, a), "ln") + L(C, at(C, 140, a + b), "ln") + A(C, at(C, 9, 0), at(C, 9, a), a + "°", 26) + A(C, at(C, 9, a), at(C, 9, a + b), "x", 34, "ln f-sky-soft") + A(C, at(C, 9, a + b), at(C, 9, 180), x + "°", 26) + dot(C, 3.5) + "</svg>";
    return pic(num("Три ъгъла лежат от едната страна на права и имат общ връх. Колко градуса е ъгълът x?", b, ["Трите ъгъла заедно образуват изправен ъгъл.", "Сборът им е 180°. Извади от него " + a + "° и " + x + "°."], "x = 180° − " + a + "° − " + x + "° = " + b + "°.", "°"), "От точка върху права излизат два лъча нагоре. Получават се три ъгъла: " + a + "°, x и " + x + "°. x е между другите два.", s);
  });

  G("g7.parallel-lines", "picParallelAngles", function (g) {
    var a = ri(g, 40, 140), k = ri(g, 0, 2); if (a > 78 && a < 102) a = 112;
    var y1 = 62, y2 = 164, dx = (y2 - y1) / Math.tan(rad(a)), P = [180 + dx / 2, y1], Q = [180 - dx / 2, y2], x, nm = ["съответни", "кръстни", "прилежащи"][k], up = at(P, 52, a), dn = at(Q, 44, a + 180), Lf = function (V) { return [V[0] - 60, V[1]]; }, Rt = function (V) { return [V[0] + 60, V[1]]; };
    var s = SVG(360, 216) + L([14, y1], [330, y1], "ln") + L([14, y2], [330, y2], "ln") + L(up, dn, "ln-acc") + T(342, y1 + 5, "a", "t-b t-m") + T(342, y2 + 5, "b", "t-b t-m") + N(up, "c", a > 90 ? 180 : 0, 12);
    s += A(Q, Rt(Q), P, a + "°", 20);   // дадения ъгъл: при b, над правата, отдясно
    if (k === 0) { s += A(P, Rt(P), up, "x", 20, "ln f-sky-soft"); x = a; } else if (k === 1) { s += A(P, Lf(P), Q, "x", 20, "ln f-sky-soft"); x = a; } else { s += A(P, Rt(P), Q, "x", 20, "ln f-sky-soft"); x = 180 - a; }
    var where = ["над правата a, отдясно на c", "под правата a, отляво на c", "под правата a, отдясно на c"][k];
    return pic(num("Правите a и b са успоредни, а c ги пресича. Колко градуса е ъгълът x?", x, ["Определи вида на двойката ъгли: кръстни, съответни или прилежащи.", k < 2 ? "Това са " + nm + " ъгли. Какво знаеш за тях, когато правите са успоредни?" : "Това са прилежащи ъгли. При успоредни прави сборът им е 180°."], k < 2 ? "При успоредни прави " + nm + "те ъгли са равни: x = " + a + "°." : "x = 180° − " + a + "° = " + x + "°.", "°"),
      "Успоредни прави a (горе) и b (долу), пресечени от правата c. При b ъгълът над правата, отдясно на c, е " + a + "°. При a ъгълът x е " + where + ".", s + "</svg>");
  });

  function triAngles(g) { var a, b; do { a = ri(g, 34, 104); b = ri(g, 34, 104); } while (180 - a - b < 34 || a === b); return [a, b, 180 - a - b]; }

  G("g7.triangle-angles", "picTriangleAngles", function (g) {
    var k = ri(g, 0, 2), t = triAngles(g), p, s, D, x;
    if (k === 0) {
      var i = ri(g, 0, 2), l = t.map(function (v, j) { return j === i ? "x" : v + "°"; }), o = t.filter(function (_, j) { return j !== i; }); p = fit(aas(t[0], t[1]), 330, 220);
      s = SVG(330, p.H) + poly(p, "ln f-white") + [0, 1, 2].map(function (j) { return A(p[j], p[(j + 1) % 3], p[(j + 2) % 3], l[j], 18, j === i ? "ln f-sky-soft" : null); }).join("") + names(p, "ABC") + "</svg>";
      return pic(num("Колко градуса е ъгълът x?", t[i], ["Сборът на ъглите в триъгълник е 180°.", "Събери дадените ъгли: " + o[0] + "° + " + o[1] + "° = " + (o[0] + o[1]) + "°. Извади от 180°."], "x = 180° − " + (o[0] + o[1]) + "° = " + t[i] + "°.", "°"), "Триъгълник ABC. Ъгълът при A е " + l[0] + ", при B – " + l[1] + ", при C – " + l[2] + ".", s);
    }
    if (k === 1) {
      p = fit(aas(t[0], t[1]).concat([[1.42, 0]]), 340, 220); D = p[3]; x = t[0] + t[2];
      s = SVG(340, p.H) + poly(p.slice(0, 3), "ln f-white") + L(p[1], D, "ln") + A(p[0], p[1], p[2], t[0] + "°") + A(p[2], p[0], p[1], t[2] + "°") + A(p[1], D, p[2], "x", 18, "ln f-sky-soft") + gap(p[0], "A", [p[1], p[2]]) + T(p[1][0], p[1][1] + 19, "B", "t-b t-m") + N(p[2], "C", 90) + "</svg>";
      return pic(num("Ъгълът x е външен за триъгълника. Колко градуса е той?", x, ["Външният ъгъл е равен на сбора от двата несъседни вътрешни ъгъла.", "Несъседните на x ъгли са " + t[0] + "° и " + t[2] + "°. Събери ги."], "x = " + t[0] + "° + " + t[2] + "° = " + x + "°.", "°"), "Триъгълник ABC с ъгъл " + t[0] + "° при A и " + t[2] + "° при C. Страната AB е продължена след B. Ъгълът x е между продължението и страната BC.", s);
    }
    var a, b, c, d, B; do { a = ri(g, 60, 110); b = ri(g, 60, 110); d = ri(g, 60, 120); c = 360 - a - b - d; } while (c < 55 || c > 135 || a + d < 125 || a + b < 125 || Math.abs(c - a) < 4);
    B = [1.35, 0]; D = [Math.cos(rad(a)), Math.sin(rad(a))]; var e = [D[0] + Math.cos(rad(a + 180 + d)), D[1] + Math.sin(rad(a + 180 + d))], f = [B[0] + Math.cos(rad(180 - b)), B[1] + Math.sin(rad(180 - b))], q = cross(D, e, B, f);
    if (q[1] < 0.3 || q[1] > 2.6 || q[0] < 0 || q[0] > 3.2 || (q[0] - D[0]) * (e[0] - D[0]) + (q[1] - D[1]) * (e[1] - D[1]) < 0) { a = 80; b = 95; d = 100; c = 85; D = [Math.cos(rad(a)), Math.sin(rad(a))]; e = [D[0] + Math.cos(rad(a + 180 + d)), D[1] + Math.sin(rad(a + 180 + d))]; f = [B[0] + Math.cos(rad(180 - b)), B[1] + Math.sin(rad(180 - b))]; q = cross(D, e, B, f); }
    p = fit([[0, 0], B, q, D], 320, 230); s = SVG(320, p.H) + poly(p, "ln f-white") + [a, b, null, d].map(function (v, j) { return A(p[j], p[(j + 1) % 4], p[(j + 3) % 4], v == null ? "x" : v + "°", 18, v == null ? "ln f-sky-soft" : null); }).join("") + names(p, "ABCD") + "</svg>";
    return pic(num("Колко градуса е ъгълът x в четириъгълника?", c, ["Сборът на ъглите в четириъгълник е 360°.", "Събери трите дадени ъгъла: " + (a + b + d) + "°. Извади от 360°."], "x = 360° − " + (a + b + d) + "° = " + c + "°.", "°"), "Четириъгълник ABCD с ъгли " + a + "° при A, " + b + "° при B и " + d + "° при D. Ъгълът при C е x.", s);
  });

  G("g7.isosceles", "picIsoscelesAngles", function (g) {
    var b = ri(g, 32, 76), t = 180 - 2 * b, k = ri(g, 0, 2), p, s, x, rt; p = fit(aas(b, b), 300, 220);
    s = SVG(300, p.H) + poly(p, "ln f-white") + tick(p[0], p[2], 1) + tick(p[1], p[2], 1) + names(p, "ABC");
    if (k === 0) return pic(num("Чертичките показват равни страни. Колко градуса е ъгълът x?", b, ["Триъгълникът е равнобедрен. Ъглите при основата му са равни.", "Двата ъгъла при основата са общо 180° − " + t + "° = " + (180 - t) + "°. Раздели на 2."], "x = (180° − " + t + "°) : 2 = " + b + "°.", "°"), "Триъгълник ABC, в който AC и BC са отбелязани с по една чертичка. Ъгълът при C е " + t + "°, ъгълът при A е x.", s + A(p[2], p[0], p[1], t + "°") + A(p[0], p[1], p[2], "x", 18, "ln f-sky-soft") + "</svg>");
    if (k === 1) return pic(num("Чертичките показват равни страни. Колко градуса е ъгълът x?", t, ["Триъгълникът е равнобедрен. Колко е другият ъгъл при основата?", "Двата ъгъла при основата са по " + b + "°. Извади ги от 180°."], "x = 180° − 2 · " + b + "° = " + t + "°.", "°"), "Триъгълник ABC, в който AC и BC са отбелязани с по една чертичка. Ъгълът при A е " + b + "°, ъгълът при C е x.", s + A(p[0], p[1], p[2], b + "°") + A(p[2], p[0], p[1], "x", 18, "ln f-sky-soft") + "</svg>");
    var a = ri(g, 3, 15), c = ri(g, 4, 2 * a - 1), H; p = fit(sss(a, a, c), 300, 220); s = SVG(300, p.H) + poly(p, "ln f-white") + names(p, "ABC") + A(p[0], p[1], p[2], "", 16) + A(p[1], p[2], p[0], "", 16) + E(p[0], p[2], p[1], a + " cm") + E(p[0], p[1], p[2], c + " cm");
    return pic(num("Двата отбелязани ъгъла са равни. Колко сантиметра е обиколката на триъгълника?", 2 * a + c, ["Ако два ъгъла са равни, триъгълникът е равнобедрен. Срещу равни ъгли лежат равни страни.", "Страната BC е равна на AC. Събери трите страни."], "BC = AC = " + a + " cm. P = " + a + " + " + a + " + " + c + " = " + (2 * a + c) + " cm.", "cm"), "Триъгълник ABC с AB = " + c + " cm и AC = " + a + " cm. Ъглите при A и B са отбелязани с еднакви дъги.", s + "</svg>");
  });

  G("g7.right-triangle", "picRightTriangle", function (g) {
    var k = ri(g, 0, 2), p, s, c = 2 * ri(g, 3, 15), a, M;
    if (k === 0) { a = ri(g, 26, 64); p = fit([[0, 0], [1, 0], [0, Math.tan(rad(a))]], 300, 220); s = SVG(300, p.H) + poly(p, "ln f-white") + right(p[0], p[1], p[2]) + A(p[1], p[2], p[0], a + "°") + A(p[2], p[0], p[1], "x", 18, "ln f-sky-soft") + names(p, "CAB") + "</svg>";
      return pic(num("Колко градуса е ъгълът x?", 90 - a, ["Един от ъглите е прав. Сборът на другите два е 90°.", "Извади " + a + "° от 90°."], "x = 90° − " + a + "° = " + (90 - a) + "°.", "°"), "Триъгълник ABC с прав ъгъл при C. Ъгълът при A е " + a + "°, ъгълът при B е x.", s); }
    if (k === 1) { var hy = g() < 0.5; p = fit([[0, 0], [Math.sqrt(3), 0], [0, 1]], 330, 220, [46, 24, 30, 26]); s = SVG(330, p.H) + poly(p, "ln f-white") + right(p[0], p[1], p[2]) + A(p[1], p[2], p[0], "30°") + names(p, "CAB") + E(p[1], p[2], p[0], hy ? c + " cm" : "x") + E(p[0], p[2], p[1], hy ? "x" : c / 2 + " cm") + "</svg>";
      return pic(num("Колко сантиметра е страната x?", hy ? c / 2 : c, ["Кой катет лежи срещу ъгъла от 30°? Какво знаеш за него и хипотенузата?", hy ? "Катетът срещу 30° е половината от хипотенузата " + c + " cm." : "Катетът срещу 30° е " + c / 2 + " cm. Хипотенузата е два пъти по-дълга."], hy ? "x = " + c + " : 2 = " + c / 2 + " cm." : "x = 2 · " + c / 2 + " = " + c + " cm.", "cm"), "Триъгълник ABC с прав ъгъл при C и ъгъл 30° при A. " + (hy ? "Хипотенузата AB е " + c + " cm, катетът BC е x." : "Катетът BC е " + c / 2 + " cm, хипотенузата AB е x."), s); }
    a = ri(g, 32, 58); p = fit([[0, 0], [1, 0], [0, Math.tan(rad(a))]], 310, 220, [40, 24, 34, 26]); M = mid(p[1], p[2]); var g2 = g() < 0.5;
    s = SVG(310, p.H) + poly(p, "ln f-white") + right(p[0], p[1], p[2]) + L(p[0], M, "ln-acc") + dot(M, 3.5) + tick(p[1], M, 1) + tick(M, p[2], 1) + names(p, "CAB") + gap(M, "M", [p[1], p[2], p[0]]) + halo(T(mix(p[0], M, 0.62)[0], mix(p[0], M, 0.62)[1] + 5, g2 ? c / 2 + " cm" : "x", "t-b t-m")) + "</svg>";
    return pic(num(g2 ? "CM е медиана към хипотенузата. Колко сантиметра е хипотенузата AB?" : "CM е медиана към хипотенузата, а AB = " + c + " cm. Колко сантиметра е x?", g2 ? c : c / 2, ["В правоъгълен триъгълник медианата към хипотенузата е половината от хипотенузата.", g2 ? "CM = " + c / 2 + " cm. Удвои я." : "Раздели AB на 2."], g2 ? "AB = 2 · " + c / 2 + " = " + c + " cm." : "x = " + c + " : 2 = " + c / 2 + " cm.", "cm"), "Триъгълник ABC с прав ъгъл при C. M е средата на AB. Отсечката CM е " + (g2 ? c / 2 + " cm." : "x."), s);
  });

  G("g7.triangle-lines", "picMedianBisector", function (g) {
    var t = triAngles(g), k = g() < 0.5, p, s, D, a, r;
    if (k) { t = triAngles(g); while (t[2] < 56) t = triAngles(g); if (t[2] % 2) { t[2]--; t[0]++; } p = fit(aas(t[0], t[1]), 330, 230); D = mix(p[0], p[1], dist(p[0], p[2]) / (dist(p[0], p[2]) + dist(p[1], p[2])));
      r = t[2] / 2; s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[2], D, "ln-acc") + A(p[2], p[0], D, r + "°", 24) + A(p[2], D, p[1], "", 24) + A(p[0], p[1], p[2], t[0] + "°") + A(p[1], p[2], p[0], "x", 18, "ln f-sky-soft") + names(p, "ABC") + T(D[0], D[1] + 20, "L", "t-b t-m") + "</svg>";
      return pic(num("CL е ъглополовяща. Колко градуса е ъгълът x?", t[1], ["Ъглополовящата дели ъгъла при C на два равни ъгъла. Колко е целият ъгъл при C?", "Целият ъгъл при C е " + t[2] + "°. Извади го и " + t[0] + "° от 180°."], "∠C = 2 · " + r + "° = " + t[2] + "°. x = 180° − " + t[2] + "° − " + t[0] + "° = " + t[1] + "°.", "°"), "Триъгълник ABC с ъглополовяща CL. Ъгълът ACL е " + r + "°, ъгълът при A е " + t[0] + "°, ъгълът при B е x.", s); }
    a = 2 * ri(g, 3, 10); var b = ri(g, a - 2, a + 3), c = ri(g, Math.max(4, a - 3), a + 2), m = a / 2; p = fit(sss(b, c, a), 330, 230); D = mid(p[0], p[1]); var per = g() < 0.5;
    s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[2], D, "ln-acc") + tick(p[0], D, 1) + tick(D, p[1], 1) + T((p[0][0] + D[0]) / 2, D[1] + 21, m + " cm", "t-b t-m") + E(p[1], p[2], p[0], b + " cm") + E(p[0], p[2], p[1], c + " cm") + names(p, "ABC") + T(D[0], D[1] + 20, "M", "t-b t-m") + "</svg>";
    return pic(num(per ? "CM е медиана. Колко сантиметра е обиколката на △ABC?" : "CM е медиана. Колко сантиметра е страната AB?", per ? a + b + c : a, ["Медианата минава през средата на страната: AM = MB.", per ? "AB е два пъти по " + m + " cm. Добави " + b + " cm и " + c + " cm." : "AM = " + m + " cm. AB е два пъти по-дълга."], per ? "AB = " + a + " cm, P = " + a + " + " + b + " + " + c + " = " + (a + b + c) + " cm." : "AB = 2 · " + m + " = " + a + " cm.", "cm"), "Триъгълник ABC с медиана CM. AM = " + m + " cm, BC = " + b + " cm, AC = " + c + " cm.", s);
  });

  G("g7.triangle-inequality", "picLongestSide", function (g) {
    var t = triAngles(g); while (Math.abs(t[0] - t[1]) < 6 || Math.abs(t[1] - t[2]) < 6 || Math.abs(t[0] - t[2]) < 6) t = triAngles(g);
    var h = ri(g, 0, 2), p = fit(aas(t[0], t[1]), 330, 220), big = g() < 0.5, S = ["BC", "AC", "AB"], v = big ? Math.max.apply(null, t) : Math.min.apply(null, t), i = t.indexOf(v), V = "ABC";
    return pic(chFixed("Ъгълът x не е даден. Коя страна на триъгълника е най-" + (big ? "дълга" : "къса") + "?", ["AB", "BC", "AC"], S[i], ["Първо намери x. Срещу по-голям ъгъл лежи по-голяма страна.", "x = " + t[h] + "°. Намери най-" + (big ? "големия" : "малкия") + " ъгъл и виж страната срещу него."], "x = " + t[h] + "°. Най-" + (big ? "голям" : "малък") + " е ъгълът при " + V[i] + " (" + v + "°), а срещу него е " + S[i] + "."),
      "Триъгълник ABC. Ъгли: " + t.map(function (a, j) { return "при " + V[j] + " – " + (j === h ? "x" : a + "°"); }).join(", ") + ".", SVG(330, p.H) + poly(p, "ln f-white") + [0, 1, 2].map(function (j) { return A(p[j], p[(j + 1) % 3], p[(j + 2) % 3], j === h ? "x" : t[j] + "°", 18, j === h ? "ln f-sky-soft" : null); }).join("") + names(p, "ABC") + "</svg>");
  });

  function para(a, b, al, w, h, m) { return fit([[0, 0], [a, 0], [a + b * Math.cos(rad(al)), b * Math.sin(rad(al))], [b * Math.cos(rad(al)), b * Math.sin(rad(al))]], w, h, m); }

  G("g7.parallelogram", "picParallelogram", function (g) {
    var k = ri(g, 0, 2), al = ri(g, 48, 78), a = ri(g, 7, 14), b = ri(g, 4, 6), p, s, O, r;
    if (k === 0) { var opp = g() < 0.4; p = para(a, b, al, 330, 200); s = SVG(330, p.H) + poly(p, "ln f-white") + A(p[0], p[1], p[3], al + "°") + (opp ? A(p[2], p[3], p[1], "x", 18, "ln f-sky-soft") : A(p[1], p[2], p[0], "x", 18, "ln f-sky-soft")) + names(p, "ABCD") + "</svg>";
      return pic(num("ABCD е успоредник. Колко градуса е ъгълът x?", opp ? al : 180 - al, [opp ? "Двата ъгъла са срещуположни." : "Двата ъгъла са при една страна.", opp ? "Какво знаеш за срещуположните ъгли на успоредника?" : "Съседните ъгли в успоредника имат сбор 180°. Извади " + al + "°."], opp ? "Срещуположните ъгли са равни: x = " + al + "°." : "x = 180° − " + al + "° = " + (180 - al) + "°.", "°"), "Успоредник ABCD. Ъгълът при A е " + al + "°, ъгълът при " + (opp ? "C" : "B") + " е x.", s); }
    if (k === 1) { p = para(a, b, al, 330, 210, [44, 24, 44, 34]); s = SVG(330, p.H) + poly(p, "ln f-white") + E(p[0], p[1], p[2], a + " cm") + E(p[1], p[2], p[0], b + " cm") + names(p, "ABCD") + "</svg>";
      return pic(num("ABCD е успоредник. Колко сантиметра е обиколката му?", 2 * (a + b), ["Срещуположните страни на успоредника са равни.", "Страните са " + a + ", " + b + ", " + a + " и " + b + " cm. Събери ги."], "P = 2 · (" + a + " + " + b + ") = " + 2 * (a + b) + " cm.", "cm"), "Успоредник ABCD с AB = " + a + " cm и BC = " + b + " cm.", s); }
    p = para(8, 5, al, 330, 220); O = mid(p[0], p[2]); var ac = Math.sqrt(64 + 25 + 80 * Math.cos(rad(al))), bd = Math.sqrt(89 - 80 * Math.cos(rad(al))), z = pick(g, [1, 1.5, 2]); r = [round(ac * z / 2), round(bd * z / 2)]; var c = g() < 0.5;
    s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[0], p[2], "ln w1") + L(p[1], p[3], "ln w1") + L(c ? p[0] : p[3], O, "ln-acc") + names(p, "ABCD") + gap(O, "O", [p[0], p[1], p[2], p[3]], 15) + halo(T(mix(c ? p[0] : p[3], O, 0.5)[0], mix(c ? p[0] : p[3], O, 0.5)[1] + 5, r[c ? 0 : 1] + " cm", "t-b t-m")) + "</svg>";
    r = r[c ? 0 : 1];
    return pic(num("ABCD е успоредник. Колко сантиметра е диагоналът " + (c ? "AC" : "BD") + "?", 2 * r, ["Диагоналите на успоредника се разполовяват от пресечната си точка.", (c ? "AO" : "DO") + " = " + r + " cm е половината от диагонала."], (c ? "AC" : "BD") + " = 2 · " + r + " = " + 2 * r + " cm.", "cm"), "Успоредник ABCD, диагоналите му се пресичат в O. " + (c ? "AO" : "DO") + " = " + r + " cm.", s);
  });

  G("g7.rect-rhombus", "picRectRhombus", function (g) {
    var p, s, O, x, a;
    if (g() < 0.5) { a = ri(g, 26, 42); p = fit([[0, 0], [1, 0], [1, Math.tan(rad(a))], [0, Math.tan(rad(a))]], 320, 220); O = mid(p[0], p[2]); var k = g() < 0.5; x = k ? 90 - a : 180 - 2 * a;
      s = SVG(320, p.H) + poly(p, "ln f-white") + L(p[0], p[2], "ln") + L(p[1], p[3], "ln") + right(p[1], p[0], p[2]) + A(p[0], p[1], p[2], a + "°", 26) + (k ? A(p[2], p[0], p[1], "x", 18, "ln f-sky-soft") : A(O, p[0], p[1], "x", 16, "ln f-sky-soft")) + names(p, "ABCD") + N(O, "O", 90, 17) + "</svg>";
      return pic(num("ABCD е правоъгълник. Колко градуса е ъгълът x?", x, k ? ["Гледай △ABC. Какъв е ъгълът при B?", "Острите ъгли на правоъгълен триъгълник имат сбор 90°. Извади " + a + "°."] : ["Диагоналите на правоъгълника са равни и се разполовяват. Затова AO = BO.", "△ABO е равнобедрен с два ъгъла по " + a + "°. Извади ги от 180°."], k ? "x = 90° − " + a + "° = " + x + "°." : "x = 180° − 2 · " + a + "° = " + x + "°.", "°"), "Правоъгълник ABCD с диагонали, пресечени в O. Ъгълът CAB е " + a + "°. x е ъгълът " + (k ? "ACB." : "AOB."), s); }
    a = ri(g, 26, 40); p = fit([[-1, 0], [0, -Math.tan(rad(a))], [1, 0], [0, Math.tan(rad(a))]], 330, 230); O = mid(p[0], p[2]); var m = ri(g, 0, 1); x = m ? 90 - a : 180 - 2 * a;
    s = SVG(330, p.H) + poly(p, "ln f-white") + L(p[0], p[2], "ln") + L(p[1], p[3], "ln") + A(p[0], p[1], p[2], a + "°", 26) + (m ? A(p[1], p[2], p[3], "x", 20, "ln f-sky-soft") : A(p[1], p[2], p[0], "", 18, "ln f-sky-soft") + halo(T(p[1][0] + 13, p[1][1] - 28, "x", "t-b t-m"))) + names(p, "ABCD") + "</svg>";
    return pic(num("ABCD е ромб. Колко градуса е ъгълът x" + (m ? "" : " (целият ъгъл при B)") + "?", x, ["Диагоналите на ромба са перпендикулярни и са ъглополовящи на ъглите му.", m ? "В триъгълника с прав ъгъл между диагоналите другите два ъгъла имат сбор 90°." : "Ъгълът при A е 2 · " + a + "° = " + 2 * a + "°. Съседните ъгли имат сбор 180°."], m ? "x = 90° − " + a + "° = " + x + "°." : "x = 180° − " + 2 * a + "° = " + x + "°.", "°"), "Ромб ABCD с двата диагонала. Ъгълът между AB и диагонала AC е " + a + "°. x е " + (m ? "ъгълът между BC и диагонала BD." : "целият ъгъл при B."), s);
  });

  // признаци за еднаквост: два еднакви триъгълника с еднакви знаци, вторият е обърнат
  G("g7.congruent", "picCongruentSigns", function (g) {
    var z = pick(g, [[5, 6, 7], [6, 5, 7], [5, 7, 6], [7, 5, 8], [7, 9, 8], [9, 7, 10], [8, 9, 11], [6, 8, 9]]), q = sss(z[0], z[1], z[2]), k = g() < 0.16 ? 3 : ri(g, 0, 2), r = ri(g, 0, 2), w = z[2], ask = k < 3 && g() < 0.5, i, p, X, Y, s, sg = ["I признак", "II признак", "III признак", "не може да се каже"];
    var m = q.map(function (v) { return [2 * w - v[0] + w * 0.38, v[1]]; }); p = fit(q.concat(m), ask ? 380 : 360, 200, [30, 24, 30, 34]); X = p.slice(0, 3); Y = p.slice(3); s = SVG(ask ? 380 : 360, p.H) + poly(X, "ln f-white") + poly(Y, "ln f-white");
    function side(j, n) { return [X, Y].map(function (Z) { return tick(Z[(j + 1) % 3], Z[(j + 2) % 3], n); }).join(""); } function angl(j, n) { return [X, Y].map(function (Z) { return A(Z[j], Z[(j + 1) % 3], Z[(j + 2) % 3], "", 15) + (n > 1 ? A(Z[j], Z[(j + 1) % 3], Z[(j + 2) % 3], "", 20, "ln") : ""); }).join(""); }
    var V = "ABC", Vn = function (j) { return V[j]; }, Sn = function (j) { return [["BC"], ["AC"], ["AB"]][j][0]; }, al;
    if (k === 0) { s += angl(r, 1) + side((r + 1) % 3, 1) + side((r + 2) % 3, 2); al = "две страни (" + Sn((r + 1) % 3) + ", " + Sn((r + 2) % 3) + ") и ъгълът при " + Vn(r) + " между тях"; }
    else if (k === 1) { s += side(r, 1) + angl((r + 1) % 3, 1) + angl((r + 2) % 3, 2); al = "страната " + Sn(r) + " и ъглите при " + Vn((r + 1) % 3) + " и " + Vn((r + 2) % 3); }
    else if (k === 2) { s += side(0, 1) + side(1, 2) + side(2, 3); al = "трите страни"; } else { s += angl(0, 1) + angl(1, 2) + [X, Y].map(function (Z) { return A(Z[2], Z[0], Z[1], "", 11) + A(Z[2], Z[0], Z[1], "", 15, "ln") + A(Z[2], Z[0], Z[1], "", 19, "ln"); }).join(""); al = "трите ъгъла"; }
    if (ask) s += E(X[1], X[2], X[0], z[0], "t-b", 9) + E(X[2], X[0], X[1], z[1], "t-b", 9) + E(X[0], X[1], X[2], z[2], "t-b", 11);
    s += names(X, "ABC") + names(Y, "MNP") + "</svg>";
    if (ask) { i = ri(g, 0, 2); return pic(num("Еднаквите знаци показват равни елементи. Страните на △ABC са дадени в сантиметри. Колко сантиметра е страната " + ["NP", "MP", "MN"][i] + "?", z[i], ["Знаците стигат, за да са еднакви двата триъгълника. Кой връх на кого съответства?", "На A съответства M, на B – N, на C – P. Коя страна на △ABC съответства на " + ["NP", "MP", "MN"][i] + "?"], "△ABC ≅ △MNP по " + sg[k] + ". " + ["NP = BC", "MP = AC", "MN = AB"][i] + " = " + z[i] + " cm.", "cm"), "Два триъгълника ABC и MNP. BC = " + z[0] + " cm, AC = " + z[1] + " cm, AB = " + z[2] + " cm. С еднакви знаци са отбелязани: " + al + " и съответните им елементи: на A съответства M, на B – N, на C – P.", s); }
    return pic(chFixed("Еднаквите знаци показват равни елементи. По кой признак △ABC и △MNP са еднакви?", sg, sg[k], ["Преброй отбелязаните страни и ъгли в единия триъгълник.", ["Отбелязани са две страни и ъгъл. Къде е ъгълът спрямо тях?", "Отбелязани са една страна и два ъгъла. Къде са ъглите спрямо страната?", "Отбелязани са само страни. Колко са?", "Отбелязани са само ъгли. Малък и голям триъгълник може ли да имат еднакви ъгли?"][k]],
      ["Две страни и ъгълът между тях – I признак.", "Страна и двата ъгъла към нея – II признак.", "Три страни – III признак.", "Само ъглите не стигат: триъгълниците може да са с различна големина."][k]), "Два триъгълника ABC и MNP. С еднакви знаци са отбелязани: " + al + ".", s);
  });

  G("g7.bisector", "picPerpBisector", function (g) {
    var h, a, l, p, s, k = ri(g, 0, 1), O, B, X;
    if (k === 0) { a = ri(g, 3, 12); l = ri(g, Math.ceil(a * 1.25), Math.floor(a * 1.9)); h = Math.sqrt(l * l - a * a); p = fit([[-a, 0], [a, 0], [0, h], [0, -h * 0.28], [0, h * 1.18]], 300, 240, [40, 10, 40, 10]); O = mid(p[0], p[1]);
      s = SVG(300, p.H) + L(p[3], p[4], "ln-acc") + L(p[0], p[1], "ln") + L(p[0], p[2], "ln") + L(p[1], p[2], "ln") + right(O, p[1], p[2]) + tick(p[0], O, 1) + tick(O, p[1], 1) + dot(p[2]) + N(p[0], "A", 200) + N(p[1], "B", 340) + T(p[2][0] + 13, p[2][1] - 3, "M", "t-b t-m") + E(p[0], p[2], p[1], l + " cm") + T((O[0] + p[1][0]) / 2 + 4, O[1] + 23, a + " cm", "t-b t-m") + "</svg>";
      return pic(num("M е на симетралата на AB. Колко сантиметра е обиколката на △ABM?", 2 * l + 2 * a, ["Точките от симетралата са на равни разстояния от A и B: MB = MA.", "MB = " + l + " cm, а AB = 2 · " + a + " = " + 2 * a + " cm. Събери трите страни."], "P = " + l + " + " + l + " + " + 2 * a + " = " + (2 * l + 2 * a) + " cm.", "cm"), "Отсечка AB и нейната симетрала. Половината от AB е " + a + " cm. Точка M е на симетралата и MA = " + l + " cm.", s); }
    var al = ri(g, 24, 38), d = ri(g, 2, 25); O = [26, 190]; X = at(O, 210, al); B = foot(X, O, at(O, 100, 2 * al)); var F = foot(X, O, [300, 190]);
    s = SVG(330, 212) + L(O, [312, 190], "ln") + L(O, at(O, Math.min(262, 180 / Math.sin(rad(2 * al))), 2 * al), "ln") + L(O, at(O, 262, al), "ln-acc") + L(X, F, "ln w1") + L(X, B, "ln w1") + right(F, X, O) + right(B, X, O) + dot(X) + A(O, [300, 190], X, "", 30) + A(O, X, B, "", 30) + N(X, "K", al - 60, 15) + N(O, "O", 200, 13) + T(F[0] + 7, (F[1] + X[1]) / 2 + 5, d + " cm", "t-b") + halo(T(mid(X, B)[0], mid(X, B)[1] + 5, "x", "t-b t-m")) + "</svg>";
    return pic(num("K е на ъглополовящата на ъгъла с връх O. Колко сантиметра е x?", d, ["Двете отсечки от K са перпендикулярни на раменете на ъгъла. Те са разстоянията от K до раменете.", "Какво знаеш за разстоянията от точка на ъглополовящата до двете рамене?"], "Точка от ъглополовящата е на равни разстояния от раменете: x = " + d + " cm.", "cm"), "Ъгъл с връх O и неговата ъглополовяща. От точка K върху нея са спуснати перпендикуляри към двете рамене. Единият е " + d + " cm, другият е x.", s);
  });

  /* ================= 7. клас: изрази, уравнения и неравенства ================= */

  function area4(a, b, ta, tb, c, d) {   // правоъгълник (a + b)(c + d) от четири части; ta/tb – надписи
    var w = 250, h = 180, k = Math.min(w / (a + b), h / (c + d)), x = 60, y = 30, X = x + a * k, Y = y + c * k, x2 = x + (a + b) * k, y2 = y + (c + d) * k, s = SVG(x2 + 20, y2 + 12);
    s += rect(x, y, a * k, c * k, "ln " + SKY) + rect(X, y, b * k, c * k, "ln f-white") + rect(x, Y, a * k, d * k, "ln f-white") + rect(X, Y, b * k, d * k, "ln " + ACC);
    return s + T((x + X) / 2, y - 9, ta[0], "t-b t-m") + T((X + x2) / 2, y - 9, ta[1], "t-b t-m") + T(x - 12, (y + Y) / 2 + 5, tb[0], "t-b t-e") + T(x - 12, (Y + y2) / 2 + 5, tb[1], "t-b t-e") + "</svg>";
  }
  function trin(b, c) { return "x<sup>2</sup> + " + (b === 1 ? "" : b) + "x + " + c; }

  G("g7.special-products", "picSquareArea", function (g) {
    var n = ri(g, 2, 9), svg = area4(5, 1.4 + n * 0.3, ["x", String(n)], ["x", String(n)], 5, 1.4 + n * 0.3), al = "Квадрат, разделен на четири части. Всяка негова страна се състои от отсечка x и отсечка " + n + ".";
    if (g() < 0.5) return pic(ch(g, "Кой израз е равен на лицето на <b>целия</b> квадрат?", trin(2 * n, n * n), ["x<sup>2</sup> + " + n * n, trin(n, n * n), trin(2 * n, 2 * n), "2x + " + 2 * n].filter(function (x) { return n !== 2 || x !== trin(2 * n, 2 * n); }), ["Страната на квадрата е x + " + n + ". Лицето е страната, умножена по себе си.", "Събери четирите части: x · x, два правоъгълника x · " + n + " и " + n + " · " + n + "."], "(x + " + n + ")<sup>2</sup> = " + trin(2 * n, n * n) + "."), al, svg);
    return pic(num("Двете бели части са еднакви. Сборът от лицата им е kx. Колко е k?", 2 * n, ["Всяка бяла част е правоъгълник. Прочети страните ѝ.", "Лицето на една бяла част е " + n + "x. Частите са две."], n + "x + " + n + "x = " + 2 * n + "x. Това е членът 2ab от формулата."), al + " Белите части са двата правоъгълника със страни x и " + n + ".", svg);
  });

  G("g7.poly-multiply", "picRectArea", function (g) {
    var m = ri(g, 2, 8), n = ri(g, 1, 7); if (m === n) n = m === 2 ? 5 : m - 1;
    return pic(ch(g, "Кой израз е равен на лицето на целия правоъгълник?", trin(m + n, m * n), [trin(m * n, m + n), "x<sup>2</sup> + " + m * n, trin(m + n, m + n), trin(m, m * n), trin(m + n + 1, m * n)].filter(function (z) { return z !== trin(m + n, m * n); }), ["Страните са x + " + m + " и x + " + n + ". Умножи всеки член по всеки.", "Лицата на частите са x<sup>2</sup>, " + m + "x, " + (n === 1 ? "" : n) + "x и " + m * n + ". Събери ги и направи приведение."], "(x + " + m + ")(x + " + n + ") = " + trin(m + n, m * n) + "."),
      "Правоъгълник от четири части. Горната страна е разделена на x и " + m + ", лявата – на x и " + n + ".", area4(5, 1.4 + m * 0.32, ["x", String(m)], ["x", String(n)], 5, 1.4 + n * 0.32));
  });

  G("g7.abs-equations", "picAbsDistance", function (g) {
    var c, d; do { c = ri(g, -4, 5); d = ri(g, 2, 6); } while (c - d < -8 || c + d > 8 || c === 0);
    var a = c - d, b = c + d, x = axis({ a: -8, b: 8, step: 1, y: 76, x0: 22, x1: 336, small: true }), f = function (q, e) { return "|x " + (q < 0 ? "+ " + -q : "− " + q) + "| = " + e; };
    var s = SVG(368, 112) + x.s + [a, b].map(function (v) { return dot([x.X(v), 76], 5.5, "f-acc"); }).join("") + L([x.X(c), 66], [x.X(c), 32], "ln ln-dash w1") + L([x.X(a), 46], [x.X(c), 46], "ln-sky") + L([x.X(c), 46], [x.X(b), 46], "ln-sky") + tick([x.X(a), 46], [x.X(c), 46], 1) + tick([x.X(c), 46], [x.X(b), 46], 1) + T(x.X(c), 25, "среда", "t-m") + "</svg>";
    return pic(ch(g, "Двете точки са корените на уравнение с модул. Кое е то?", f(c, d), [f(-c, d), f(c, 2 * d), f(c, d + 1), f(-c, 2 * d)], ["|x − c| = d означава: x е на разстояние d от c. Числото c е по средата между корените.", "Средата е " + fmt(c) + ". Преброй деленията от нея до единия корен."], "Средата е " + fmt(c) + ", разстоянието до корените е " + d + ": " + f(c, d) + "."), "Числова ос с две отбелязани точки: " + fmt(a) + " и " + fmt(b) + ". Показана е и средата между тях.", s);
  });

  // решение върху оста: края a; right – надясно; inc – влиза ли краят
  G("g7.linear-inequalities", "picInequalityRay", function (g) {
    var a = ri(g, -5, 5), rt = g() < 0.5, inc = g() < 0.5, x = axis({ a: -7, b: 7, step: 1, y: 60, x0: 22, x1: 334, small: true }), P = [x.X(a), 60], e = rt ? 346 : 10, sg = function (r, i) { return "x " + (r ? i ? "≥" : ">" : i ? "≤" : "&lt;") + " " + fmt(a); };
    var s = SVG(368, 96) + DEFS + x.s + rect(Math.min(P[0], e), 48, Math.abs(e - P[0]), 12, ACC) + L([P[0], 48], [e, 48], "ln-acc", ' marker-end="url(#a)"') + circ(P, 6, inc ? "ln f-navy" : "ln f-white") + "</svg>";
    return pic(ch(g, "Оцветената част показва решенията на едно неравенство. Кое е то?", sg(rt, inc), [sg(rt, !inc), sg(!rt, inc), sg(!rt, !inc)], ["Виж накъде от " + fmt(a) + " са решенията: надясно са по-големите числа, наляво – по-малките.", "Плътната точка значи, че краят е решение, а празната – че не е."], "Решенията са " + (rt ? "надясно" : "наляво") + ", а точката е " + (inc ? "плътна" : "празна") + ": " + sg(rt, inc) + "."),
      "Числова ос. При " + fmt(a) + " има " + (inc ? "плътна" : "празна") + " точка. Оцветена е частта " + (rt ? "надясно" : "наляво") + " от нея.", s);
  });

  G("g7.numeric-inequalities", "picSignsOnAxis", function (g) {
    var a, b; do { a = ri(g, -6, 5); b = ri(g, a + 2, 6); } while (a === 0 || b === 0 || a + b === 0 || b <= a || b > 6);
    var x = axis({ a: -6, b: 6, step: 1, lab: function (n) { return n === 0 ? "0" : null; } }), s = SVG(360, 96) + x.s + dot([x.X(a), 60], 5.5, "f-acc") + dot([x.X(b), 60], 5.5, "f-acc") + T(x.X(a), 42, "a", "t-b t-m") + T(x.X(b), 42, "b", "t-b t-m") + "</svg>";
    var T1 = [["a &lt; b", true], ["−a > −b", true], [a * b < 0 ? "ab &lt; 0" : "ab > 0", true], [a + b < 0 ? "a + b &lt; 0" : "a + b > 0", true]], F1 = [["a > b", 0], ["−a &lt; −b", 0], [a * b < 0 ? "ab > 0" : "ab &lt; 0", 0], [a + b < 0 ? "a + b > 0" : "a + b &lt; 0", 0], ["a − b > 0", 0], ["b − a &lt; 0", 0], [Math.abs(a) > Math.abs(b) ? "|a| &lt; |b|" : "|a| > |b|", 0]];
    if (Math.abs(a) !== Math.abs(b)) T1.push([Math.abs(a) > Math.abs(b) ? "|a| > |b|" : "|a| &lt; |b|", true]);
    T1 = T1.slice(1); var t = pick(g, T1)[0];
    return pic(ch(g, "Точките показват числата a и b. Кое неравенство е вярно?", t, shuffle(g, F1).slice(0, 3).map(function (q) { return q[0]; }), ["По-дясното число е по-голямо. Виж и от коя страна на 0 е всяко число.", "Преброй деленията от 0 до a и до b. Замести с тези числа във всеки избор."], "a = " + fmt(a) + ", b = " + fmt(b) + ". Вярно е само " + t + "."),
      "Числова ос с деления през 1, надписана е само 0. a е на " + pl(Math.abs(a), "деление", "деления") + (a < 0 ? " наляво" : " надясно") + " от 0, b е на " + pl(Math.abs(b), "деление", "деления") + (b < 0 ? " наляво" : " надясно") + ".", s);
  });
})(window.KOREN);
