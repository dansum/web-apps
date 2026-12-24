/* Корен – картинки и схеми в уроците: математика, трета част (8.–12. клас: вектори, окръжност, подобие,
   тригонометрия, стереометрия, графики на функции).
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js
   Координатите са пресметнати от мерките в урока. Точка на екрана е [x, y]; ъглите са в градуси,
   обратно на часовниковата стрелка, 0° = надясно. */
(function () {
  "use strict";
  /* ---------- Помощни функции: само сглобяват SVG текста ---------- */
  var R = function (n) { return Math.round(n * 100) / 100; };
  var rad = function (a) { return a * Math.PI / 180; }, deg = function (a) { return a * 180 / Math.PI; };
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };
  var ACC = 'f-acc" fill-opacity="0.45', GRN = 'f-grn" fill-opacity="0.3', SKY = 'f-sky" fill-opacity="0.25';
  function at(P, r, a) { return [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))]; }
  function mix(P, Q, t) { return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; }
  function mid(P, Q) { return mix(P, Q, 0.5); }
  function dist(P, Q) { return Math.hypot(P[0] - Q[0], P[1] - Q[1]); }
  function ang(V, P) { return deg(Math.atan2(V[1] - P[1], P[0] - V[0])); }
  // пресечна точка на правите AB и CD; пета на перпендикуляра от P към AB
  function cross(A, B, C, D) {
    var x = B[0] - A[0], y = B[1] - A[1], u = D[0] - C[0], v = D[1] - C[1];
    return mix(A, B, ((C[0] - A[0]) * v - (C[1] - A[1]) * u) / (x * v - y * u));
  }
  function foot(P, A, B) { var x = B[0] - A[0], y = B[1] - A[1]; return mix(A, B, ((P[0] - A[0]) * x + (P[1] - A[1]) * y) / (x * x + y * y)); }
  // точка от страната BC, в която я пресича ъглополовящата от A; центрове на вписаната и описаната окръжност
  function bis(A, B, C) { return mix(B, C, dist(A, B) / (dist(A, B) + dist(A, C))); }
  function incenter(A, B, C) { return cross(A, bis(A, B, C), B, bis(B, A, C)); }
  function perp(A, B) { var M = mid(A, B); return [M, [M[0] + B[1] - A[1], M[1] - B[0] + A[0]]]; }
  function circum(A, B, C) { var p = perp(A, B), q = perp(A, C); return cross(p[0], p[1], q[0], q[1]); }
  // триъгълник ABC с дадени страни: A е даденa точка, AB е хоризонтална и дълга c, C е отгоре
  function sss(A, a, b, c) { var x = (b * b + c * c - a * a) / (2 * c); return [A, [A[0] + c, A[1]], [A[0] + x, A[1] - Math.sqrt(b * b - x * x)]]; }

  function T(x, y, s, c) { return '<text class="t' + (c ? " " + c : "") + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function sub(s) { return '<tspan dy="4" font-size="13">' + s + "</tspan>"; }
  function sup(s, rest) { return '<tspan dy="-6" font-size="13">' + s + "</tspan>" + (rest ? '<tspan dy="6">' + rest + "</tspan>" : ""); }
  function L(P, Q, c, extra) { return '<path class="' + c + '" d="M' + R(P[0]) + " " + R(P[1]) + " L" + R(Q[0]) + " " + R(Q[1]) + '"' + (extra || "") + "/>"; }
  function poly(pts, c) { return '<polygon class="' + c + '" points="' + pts.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" ") + '"/>'; }
  function line(pts, c) { return '<polyline class="' + c + '" points="' + pts.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" ") + '"/>'; }
  function rect(x, y, w, h, c) { return '<rect class="' + c + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"/>'; }
  function circ(P, r, c) { return '<circle class="' + c + '" cx="' + R(P[0]) + '" cy="' + R(P[1]) + '" r="' + R(r) + '"/>'; }
  function dot(P, r, c) { return circ(P, r || 4, c || "f-navy"); }
  function dots(list) { return list.map(function (p) { return dot(p, 3.5); }).join(""); }
  function arcD(V, r, a1, a2) {
    var p = at(V, r, a1), q = at(V, r, a2);
    return R(p[0]) + " " + R(p[1]) + " A" + R(r) + " " + R(r) + " 0 " + (a2 - a1 > 180 ? 1 : 0) + " 0 " + R(q[0]) + " " + R(q[1]);
  }
  function arc(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + arcD(V, r, a1, a2) + '"/>'; }
  function sector(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + R(V[0]) + " " + R(V[1]) + " L" + arcD(V, r, a1, a2) + ' Z"/>'; }
  function angle(V, P, Q, r, c) {
    var a = ang(V, P), b = ang(V, Q);
    if ((b - a + 360) % 360 > 180) { var t = a; a = b; b = t; }
    return sector(V, r, a, a + (b - a + 360) % 360, c);
  }
  // надпис вътре в ъгъла PVQ, на разстояние d от върха
  function inAngle(V, P, Q, d, s, c) {
    var a = ang(V, P), b = ang(V, Q), w = (b - a + 360) % 360, p = at(V, d, w > 180 ? b + (360 - w) / 2 : a + w / 2);
    return T(p[0], p[1] + 5, s, "t-m " + (c || "t-b"));
  }
  function right(V, P, Q, s) {
    var u = at(V, s || 10, ang(V, P)), v = at(V, s || 10, ang(V, Q));
    return '<path class="ln-thin" d="M' + R(u[0]) + " " + R(u[1]) + " L" + R(u[0] + v[0] - V[0]) + " " + R(u[1] + v[1] - V[1]) + " L" + R(v[0]) + " " + R(v[1]) + '"/>';
  }
  function tick(P, Q, n) {
    var a = ang(P, Q), m = mid(P, Q), s = "", i, c;
    for (i = 0; i < (n || 1); i++) { c = at(m, (i - ((n || 1) - 1) / 2) * 4, a); s += L(at(c, 5, a + 90), at(c, 5, a - 90), "ln"); }
    return s;
  }
  // име на точка: в посока a (градуси), на разстояние d
  function N(P, s, a, d, c) { var p = at(P, d || 14, a); return T(p[0], p[1] + 5, s, "t-m " + (c || "t-b")); }
  // име на точка V в най-широкия просвет между лъчите към точките Ps
  function gap(V, s, Ps, d) {
    var a = Ps.map(function (p) { return (ang(V, p) + 360) % 360; }).sort(function (x, y) { return x - y; }), best = 0, dir = 0;
    a.forEach(function (x, i) { var w = (a[(i + 1) % a.length] - x + 360) % 360; if (w > best) { best = w; dir = x + w / 2; } });
    return N(V, s, dir, d);
  }
  // бял фон под надписите, които стоят върху мрежата
  function halo(svg) {
    return svg.replace(/<text class="([^"]*)" x="([^"]*)" y="([^"]*)">(.*?)<\/text>/g, function (m, c, x, y, t) {
      var z = /t-s/.test(c) ? 13 : 15, w = t.replace(/<[^>]+>/g, "").length * z * 0.52 + 2;
      return rect(/t-m/.test(c) ? x - w / 2 : /t-e/.test(c) ? x - w : +x - 1, y - z * 0.74 - 1, w, z * 0.74 + 4, "f-white") + m;
    });
  }
  // надпис до средата на PQ, от страната, която е по-далеч от точката X; w – ширина на текста
  function E(P, Q, X, s, c, w, d) {
    var m = mid(P, Q), l = dist(P, Q), x = -(Q[1] - P[1]) / l, y = (Q[0] - P[0]) / l;
    if (x * (X[0] - m[0]) + y * (X[1] - m[1]) > 0) { x = -x; y = -y; }
    w = w || s.replace(/<[^>]+>/g, "").length * 8; d = d || 5;
    var k = d + Math.abs(x) * w / 2 + Math.abs(y) * 6;
    return T(m[0] + x * k, m[1] + y * k + 5, s, "t-m " + (c || ""));
  }
  function arrowDef(id, fill) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path class="' + fill + '" d="M0 0 L10 5 L0 10 Z"/></marker>';
  }
  var DEFS = "<defs>" + arrowDef("n", "f-navy") + arrowDef("a", "f-acc") + arrowDef("s", "f-sky") + arrowDef("g", "f-grn") + "</defs>";
  // вектор: клас ln-acc, ln-sky или ln-grn
  function vec(P, Q, c) { return L(P, Q, c, ' marker-end="url(#' + (c.indexOf("acc") > 0 ? "a" : c.indexOf("sky") > 0 ? "s" : "g") + ')"'); }
  function key(x, y, c, s, tc) { return L([x, y - 5], [x + 24, y - 5], c) + T(x + 31, y, s, tc || "t"); }
  function minus(n) { return n < 0 ? "−" + (-n) : String(n); }
  // координатна система: g = {u: px за 1, ox, oy, x: [от, до], y: [от, до], grid, vy: px за 1 по y}
  function axes(g) {
    var u = g.u, v = g.v || u, s = "", n;
    var X = g.X = function (x) { return g.ox + u * x; }, Y = g.Y = function (y) { return g.oy - v * y; };
    g.P = function (x, y) { return [X(x), Y(y)]; };
    if (g.grid) {
      for (n = Math.ceil(g.x[0]); n <= g.x[1]; n++) if (n) s += L([X(n), Y(g.y[0])], [X(n), Y(g.y[1])], "ln-thin", ' opacity="0.3"');
      for (n = Math.ceil(g.y[0]); n <= g.y[1]; n++) if (n) s += L([X(g.x[0]), Y(n)], [X(g.x[1]), Y(n)], "ln-thin", ' opacity="0.3"');
    }
    s += L([X(g.x[0]) - 6, Y(0)], [X(g.x[1]) + 16, Y(0)], "ln", ' marker-end="url(#n)"') + L([X(0), Y(g.y[0]) + 6], [X(0), Y(g.y[1]) - 16], "ln", ' marker-end="url(#n)"');
    s += T(X(g.x[1]) + 12, Y(0) + 18, "x", "t-b t-m") + T(X(0) + 13, Y(g.y[1]) - 7, "y", "t-b t-m");
    if (!g.noO) s += T(X(0) - 7, Y(0) + 17, "O", "t-b t-e");
    if (g.unit) s += T(X(1) + (g.dx || 0), Y(0) + 17, "1", "t-s t-m") + T(X(0) + (g.dy || -6), Y(1) + 4.5, "1", "t-s" + (g.dy ? "" : " t-e"));
    return s;
  }
  function plot(g, f, a, b, c) { for (var p = [], i = 0; i <= 80; i++) { var x = a + (b - a) * i / 80; p.push(g.P(x, f(x))); } return line(p, c); }

  var F = [];
  // формулите в подписа не се пренасят по средата
  function glue(s) { return s.replace(/ (?=[=−+·:<>] )/g, "\u00a0").replace(/(\u00a0[=−+·:<>]) /g, "$1\u00a0").replace(/(\([^() ]+;) /g, "$1\u00a0"); }
  function add(id, skill, after, title, alt, caption, svg) {
    F.push({ id: "math3-" + id, skills: [{ id: "math." + skill, after: after }], title: title, alt: alt, caption: glue(caption), svg: (svg.indexOf(' opacity="0.3"') > 0 ? halo(svg) : svg) + "</svg>" });
  }

  /* ================= 8. клас: вектори, отсечки, трапец ================= */

  (function () {
    var s = SVG(340, 304) + DEFS, A = [22, 112], B = [72, 40], C = [150, 88];
    s += vec(A, B, "ln-acc") + vec(B, C, "ln-sky") + vec(A, C, "ln-grn") + N(A, "A", 225, 13) + N(B, "B", 90, 13) + N(C, "C", 0, 13) + T(86, 142, "AB + BC = AC", "t-b t-m");
    A = [196, 104]; B = [286, 104]; var D = [222, 34]; C = [312, 34];
    s += L(B, C, "ln-thin ln-dash") + L(D, C, "ln-thin ln-dash") + vec(A, B, "ln-acc") + vec(A, D, "ln-sky") + vec(A, C, "ln-grn");
    s += N(A, "A", 225, 13) + N(B, "B", 315, 13) + N(C, "C", 60, 13) + N(D, "D", 120, 13) + T(254, 142, "AB + AD = AC", "t-b t-m");
    A = [100, 256]; B = [232, 256]; C = [148, 182];
    s += vec(A, B, "ln-acc") + vec(A, C, "ln-sky") + vec(C, B, "ln-grn") + N(A, "A", 180, 13) + N(B, "B", 0, 13) + N(C, "C", 90, 13) + T(166, 290, "AB − AC = CB", "t-b t-m");
    add("vector-sum", "g8.vectors-add-sub", 1, "Събиране и изваждане на вектори",
      "Три чертежа със стрелки. Първи: AB тръгва от A до B, BC продължава от B до C, а сборът AC отива направо от A до C. Втори: успоредник ABCD, от A тръгват AB и AD, а сборът им е диагоналът AC. Трети: AB и AC имат общо начало A, а разликата AB − AC е векторът CB от C до B.",
      "Сборът и разликата са зелени.", s);
  })();

  (function () {
    var s = SVG(340, 216) + DEFS, x0 = 190, u = 60;
    s += L([x0, 14], [x0, 204], "ln-thin ln-dash");
    [["a", 1], ["2a", 2], ["½a", 0.5], ["−a", -1], ["−½a", -0.5]].forEach(function (v, i) {
      var y = 28 + i * 40;
      s += T(20, y + 5, v[0], "t-b") + vec([x0, y], [x0 + u * v[1], y], i ? "ln-sky" : "ln-acc") + dot([x0, y], 3);
    });
    add("vector-scalar", "g8.vectors-scalar", 0, "Векторът a, умножен с различни числа",
      "Пет успоредни вектора, които тръгват от една и съща вертикална линия. Векторът a сочи надясно. 2a сочи надясно и е два пъти по-дълъг. ½a сочи надясно и е наполовина къс. −a е дълъг колкото a, но сочи наляво. −½a сочи наляво и е наполовина къс.",
      "При k > 0 посоката се запазва, при k < 0 се обръща.", s);
  })();

  (function () {
    var s = SVG(340, 262) + DEFS, A = [48, 146], B = [236, 146], D = [92, 38], C = [280, 38], O = mid(A, C);
    s += L(B, C, "ln-thin") + L(D, C, "ln-thin") + vec(A, B, "ln-acc") + vec(A, D, "ln-sky") + vec(A, C, "ln-grn") + L(B, D, "ln-red ln-dash") + dot(O);
    s += N(A, "A", 215) + N(B, "B", 325) + N(C, "C", 45) + N(D, "D", 135) + N(O, "O", 100, 16) + E(A, B, O, "a", "t-b t-acc", 8) + E(A, D, O, "b", "t-b t-sky", 8);
    s += key(60, 196, "ln-grn", "AC = a + b", "t-b") + key(60, 221, "ln-red ln-dash", "BD = −a + b", "t-b") + T(91, 246, "AO = ½(a + b)", "t-b");
    add("vector-combination", "g8.vectors-linear-combination", 1, "Диагоналите на успоредник чрез a и b",
      "Успоредник ABCD. Векторът AB е a, векторът AD е b. Диагоналът AC е стрелка от A до C: AC = a + b. Диагоналът BD е с пунктир: BD = −a + b. Диагоналите се пресичат в O и AO = ½(a + b).",
      "Двата „основни“ вектора са a и b, а диагоналите се изразяват чрез тях.", s);
  })();

  (function () {
    var s = SVG(340, 116), A = [20, 50], B = [320, 50], M = [200, 50], i;
    s += L(A, M, "ln-acc w4") + L(M, B, "ln-sky w4");
    for (i = 0; i <= 5; i++) { if (i < 5) s += T(50 + 60 * i, 34, "4 cm", "t-s t-m"); if (i % 5 && i !== 3) s += L([20 + 60 * i, 43], [20 + 60 * i, 57], "ln"); }
    s += dots([A, M, B]) + T(20, 76, "A", "t-b t-m") + T(200, 76, "M", "t-b t-m") + T(320, 76, "B", "t-b t-m");
    s += T(110, 78, "12 cm", "t-b t-acc t-m") + T(260, 78, "8 cm", "t-b t-sky t-m") + T(170, 106, "AM : MB = 3 : 2", "t-b t-m");
    add("segment-ratio", "g8.triangles-segments-ratio", 1, "Точка M дели отсечката AB в отношение 3 : 2",
      "Отсечка AB, разделена на 5 равни части по 4 cm. Точка M е след третата част. AM е 3 части, тоест 12 cm. MB е 2 части, тоест 8 cm. Отдолу пише AM : MB = 3 : 2.",
      "3 + 2 = 5 равни части: три до M и две след M.", s);
  })();

  (function () {
    var s = SVG(340, 246), A = [34, 178], B = [306, 178], C = [120, 34], M = mid(B, C), K = mid(A, C), P = mid(A, B), G = mix(A, M, 2 / 3);
    s += L(B, K, "ln-thin") + L(C, P, "ln-thin") + poly([A, B, C], "ln") + L(A, G, "ln-acc") + L(G, M, "ln-sky") + dot(mid(A, G), 3) + dot(G, 4.5) + dot(M);
    s += tick(B, M, 1) + tick(M, C, 1) + N(A, "A", 225) + N(B, "B", 315) + N(C, "C", 90) + N(M, "M", 40) + N(G, "G", 68, 17);
    s += key(40, 216, "ln-acc", "AG = 8 cm", "t-b") + key(184, 216, "ln-sky", "GM = 4 cm", "t-b") + T(170, 240, "AG : GM = 2 : 1", "t-m");
    add("centroid", "g8.triangles-centroid", 1, "Медицентърът G дели медианата 2 : 1",
      "Триъгълник ABC с трите му медиани. Те се пресичат в една точка G. Медианата AM стига до средата M на BC. Тя е разделена на три равни части: две от A до G и една от G до M. AG = 8 cm, GM = 4 cm.",
      "От върха A до G има две равни части, от G до M – една.", s);
  })();

  (function () {
    var u = 18, y = 128, t = 40, A = [44, y], B = [44 + 14 * u, y], D = [44 + 3 * u, t], C = [44 + 11 * u, t], H = [D[0], y], K = [C[0], y], s = SVG(340, 196);
    s += angle(A, B, D, 20, ACC) + angle(B, A, C, 20, ACC) + right(H, B, D) + right(K, A, C) + L(D, H, "ln-sky ln-dash") + L(C, K, "ln-sky ln-dash") + poly([A, B, C, D], "ln") + tick(A, D) + tick(B, C);
    s += N(A, "A", 180) + N(B, "B", 0) + N(C, "C", 45) + N(D, "D", 135) + N(H, "H", 270, 16) + T(170, 30, "8 cm", "t-m");
    s += T(68, y + 21, "3 cm", "t-b t-acc t-m") + T(170, y + 21, "8 cm", "t-m") + T(272, y + 21, "3 cm", "t-b t-acc t-m") + T(170, 182, "AB = 14 cm = 3 + 8 + 3", "t-b t-m");
    add("isosceles-trapezoid", "g8.triangles-isosceles-trapezoid", 1, "Равнобедрен трапец с основи 14 cm и 8 cm",
      "Равнобедрен трапец ABCD. Горната основа CD е 8 cm, долната AB е 14 cm. Бедрата AD и BC са отбелязани като равни, ъглите при A и B са оцветени еднакво. Височините от D и C са с пунктир и делят AB на 3 cm, 8 cm и 3 cm. Петата на височината от D е H, AH = 3 cm.",
      "Двете височини отсичат от AB равни отсечки: (14 − 8) : 2 = 3.", s);
  })();

  (function () {
    var u = 26, A = [40, 146], B = [300, 146], D = [70, 36], C = [70 + 6 * u, 36], M = mid(A, D), K = mid(B, C), s = SVG(340, 176);
    s += poly([A, B, C, D], "ln") + L(M, K, "ln-acc") + tick(A, M, 1) + tick(M, D, 1) + tick(B, K, 2) + tick(K, C, 2) + dot(M) + dot(K);
    s += T(148, 26, "b = 6 cm", "t-m") + T(159, 84, "m = 8 cm", "t-b t-acc t-m") + T(170, 167, "a = 10 cm", "t-m");
    add("trapezoid-midline", "g8.triangles-trapezoid-midline", 1, "Средна отсечка в трапец",
      "Трапец с долна основа a = 10 cm и горна основа b = 6 cm. Средната отсечка m = 8 cm свързва средите на двете бедра и е успоредна на основите. Двете половини на всяко бедро са отбелязани с еднакви чертички.",
      "m = (10 + 6) : 2 = 8 cm – по средата между двете основи.", s);
  })();

  /* ================= 8. клас: окръжност ================= */

  (function () {
    var u = 5.6, s = SVG(340, 292);
    [[9, "външни една", "за друга"], [8, "допират се", "външно"], [4, "пресичат се", ""], [2, "допират се", "вътрешно"], [1, "малката е вътре", "в голямата"], [0, "концентрични", ""]].forEach(function (p, i) {
      var cx = 58 + 112 * (i % 3), y = 36 + 146 * Math.floor(i / 3), d = p[0] * u, w = Math.max(d + 8 * u, 10 * u), P = [cx - w / 2 + 5 * u, y], Q = [P[0] + d, y];
      s += circ(P, 5 * u, "f-sky-soft ln") + circ(Q, 3 * u, ACC) + circ(Q, 3 * u, "ln-acc") + (d ? L(P, Q, "ln-grn") : "") + dot(P, 3) + dot(Q, 3);
      if (p[0] === 8 || p[0] === 2) s += dot([P[0] + 5 * u, y], 4);
      if (p[0] === 4) { var x = (d * d + 16 * u * u) / (2 * d), h = Math.sqrt(25 * u * u - x * x); s += dot([P[0] + x, y - h], 4) + dot([P[0] + x, y + h], 4); }
      s += T(cx, y + 50, "d = " + p[0], "t-b t-grn t-m") + T(cx, y + 70, p[1], "t-s t-m") + (p[2] ? T(cx, y + 86, p[2], "t-s t-m") : "");
    });
    add("two-circles", "g8.circle-two-circles", 1, "Взаимно положение на две окръжности с R = 5 и r = 3",
      "Шест рисунки на голяма окръжност с R = 5 и малка с r = 3; d е разстоянието между центровете. d = 9: външни една за друга, без общи точки. d = 8: допират се външно в 1 точка. d = 4: пресичат се в 2 точки. d = 2: допират се вътрешно в 1 точка. d = 1: малката е вътре в голямата. d = 0: концентрични, с общ център.",
      "R = 5, r = 3. Когато d намалява, малката окръжност влиза в голямата.", s);
  })();

  (function () {
    var s = SVG(340, 236), r = 66, P = [70, 116], O = [70 + 2 * r, 116], A = at(O, r, 120), B = at(O, r, 240);
    s += angle(P, A, B, 26, ACC) + angle(O, A, B, 20, GRN) + circ(O, r, "ln") + right(A, O, P) + right(B, O, P);
    s += L(P, at(P, 178, 30), "ln-acc") + L(P, at(P, 178, -30), "ln-acc") + L(O, A, "ln-sky") + L(O, B, "ln-sky") + L(P, O, "ln-thin ln-dash") + tick(P, A) + tick(P, B) + dots([P, O, A, B]);
    s += N(P, "P", 180) + N(O, "O", 0) + N(A, "A", 100, 15) + N(B, "B", 260, 15) + T(P[0] + 48, 108, "60°", "t-b t-acc t-m") + T(O[0] - 34, 104, "120°", "t-b t-grn t-m");
    add("tangents", "g8.circle-tangent", 1, "Допирателни от външна точка P",
      "Окръжност с център O и външна точка P вляво. От P има две допирателни, които се допират до окръжността в A и B. Радиусите OA и OB са перпендикулярни на допирателните. Отсечките PA и PB са отбелязани като равни. Ъгълът APB е 60°, ъгълът AOB е 120°. Правата PO, с пунктир, дели и двата ъгъла наполовина.",
      "Радиусът до допирната точка е перпендикулярен на допирателната, а PA = PB.", s);
  })();

  (function () {
    var u = 19, s = SVG(340, 226), O = [170, 110], M = [170, 110 + 3 * u], A = [170 - 4 * u, M[1]], B = [170 + 4 * u, M[1]];
    s += circ(O, 5 * u, "f-sky-soft ln") + L([170, 110 - 5 * u], [170, 110 + 5 * u], "ln-grn") + right(M, B, O) + L(A, B, "ln-acc") + L(O, A, "ln-sky ln-dash") + tick(A, M) + tick(M, B) + dots([O, A, B, M]);
    s += N(O, "O", 45) + N(A, "A", 200) + N(B, "B", 340) + N(M, "M", 225, 16);
    s += E(O, A, M, "5 cm", "t-b t-sky", 34) + T(178, 142, "3 cm", "t-b t-grn") + T(206, M[1] + 19, "4 cm", "t-b t-acc t-m");
    add("chord-diameter", "g8.circle-chords-arcs", 1, "Диаметър, перпендикулярен на хорда",
      "Окръжност с център O и радиус 5 cm. Хордата AB е хоризонтална, под центъра. Вертикалният диаметър я пресича под прав ъгъл в точка M и я разполовява: AM = MB. OA = 5 cm, OM = 3 cm, AM = 4 cm. Триъгълникът OMA е правоъгълен.",
      "Диаметърът дели хордата на две равни части. Цялата хорда е 8 cm.", s);
  })();

  (function () {
    var s = SVG(340, 208), r = 70, O = [86, 92], A = at(O, r, 220), B = at(O, r, 320), C = at(O, r, 105);
    s += sector(O, 22, 220, 320, ACC) + angle(C, A, B, 28, GRN) + circ(O, r, "ln") + arc(O, r, 220, 320, "ln-acc w5") + L(O, A, "ln") + L(O, B, "ln") + L(C, A, "ln-grn") + L(C, B, "ln-grn") + dots([O, A, B, C]);
    s += N(A, "A", 220) + N(B, "B", 320) + N(C, "C", 105) + N(O, "O", 165, 14) + inAngle(O, A, B, 37, "100°", "t-b t-acc") + inAngle(C, A, B, 43, "50°", "t-b t-grn");
    s += T(86, 200, "вписан = ½ централен", "t-s t-m");
    O = [254, 92]; A = at(O, r, 180); B = at(O, r, 0); C = at(O, r, 118);
    s += circ(O, r, "ln") + L(A, B, "ln-acc") + right(C, A, B, 11) + L(C, A, "ln-grn") + L(C, B, "ln-grn") + dots([O, A, B, C]);
    s += N(A, "A", 240, 15) + N(B, "B", 300, 15) + N(C, "C", 118) + N(O, "O", 270, 15) + T(C[0] + 16, C[1] + 35, "90°", "t-b t-grn t-m") + T(254, 200, "AB е диаметър", "t-s t-m");
    add("central-inscribed", "g8.circle-central-inscribed", 2, "Централен и вписан ъгъл към една и съща дъга",
      "Два чертежа. Вляво: централният ъгъл AOB е 100° и загражда долната дъга AB. Вписаният ъгъл ACB има връх C на окръжността, загражда същата дъга и е 50°. Вдясно: AB е диаметър през центъра O, а вписаният ъгъл ACB, който се опира на него, е прав – 90°.",
      "Вписаният ъгъл е половината от централния. Ако се опира на диаметър, е прав.", s);
  })();

  (function () {
    var s = SVG(340, 334), r = 56, O = [86, 78], K = at(O, r, 270), B = at(O, r, 20), t = [K[0] + 72, K[1]];
    s += angle(K, t, B, 26, ACC) + circ(O, r, "ln") + arc(O, r, 270, 380, "ln-acc w5") + L([K[0] - 66, K[1]], t, "ln") + L(K, B, "ln") + dots([K, B]);
    s += T(86, 160, "между допирателна", "t-s t-m") + T(86, 176, "и хорда: ½ от дъгата", "t-s t-m");
    O = [254, 78];
    var p = [55, 125, 245, 295].map(function (a) { return at(O, r, a); }), M = cross(p[0], p[2], p[1], p[3]);
    s += sector(M, 20, ang(M, p[0]), ang(M, p[1]), ACC) + circ(O, r, "ln") + arc(O, r, 55, 125, "ln-acc w5") + arc(O, r, 245, 295, "ln-sky w5") + L(p[0], p[2], "ln") + L(p[1], p[3], "ln") + dots(p.concat([M]));
    s += N(O, "70°", 90, r + 13, "t-b t-acc") + N(O, "50°", 270, r + 14, "t-b t-sky") + inAngle(M, p[0], p[1], 34, "60°") + T(254, 176, "(70° + 50°) : 2 = 60°", "t-s t-m");
    O = [214, 254];
    p = [165, 50, 195, -50].map(function (a) { return at(O, r, a); }); var P = cross(p[0], p[1], p[2], p[3]);
    s += angle(P, p[0], p[2], 26, ACC) + circ(O, r, "ln") + arc(O, r, -50, 50, "ln-acc w5") + arc(O, r, 165, 195, "ln-sky w5") + L(P, p[1], "ln") + L(P, p[3], "ln") + dots(p.concat([P]));
    s += N(O, "100°", 0, r + 24, "t-b t-acc") + N(O, "30°", 180, r - 19, "t-b t-sky") + T(P[0] - 24, 259, "35°", "t-b t-m") + T(170, 330, "(100° − 30°) : 2 = 35°", "t-s t-m");
    add("circle-angles", "g8.circle-other-angles", 2, "Периферен ъгъл и ъгли с връх вътре и вън от окръжността",
      "Три чертежа. Първи: ъгъл между допирателна и хорда с връх в допирната точка; той е половината от заградената дъга. Втори: две хорди се пресичат вътре в окръжността; дъгите между тях са 70° и 50°, а ъгълът е (70° + 50°) : 2 = 60°. Трети: две секущи от външна точка заграждат дъги 100° и 30°, а ъгълът е (100° − 30°) : 2 = 35°.",
      "Връх на окръжността – половин дъга, вътре – полусбор, вън – полуразлика.", s);
  })();

  (function () {
    var s = SVG(340, 306), H = 26, h = 15;
    // обща допирателна: v = 1 външна, v = −1 вътрешна; e – колко да стърчи след допирните точки
    function tan(P, d, v, sg, e) {
      var a = sg * deg(Math.acos((H - v * h) / d)), Q = [P[0] + d, P[1]], A = at(P, H, a), B = at(Q, v * h, a), k = e / dist(A, B);
      return L(mix(A, B, -k), mix(A, B, 1 + k), "ln-acc");
    }
    function panel(cx, y, d, n, t1, t2) {
      var w = Math.max(d + H + h, 2 * H), P = [cx - w / 2 + H, y], o = "", i;
      o += circ(P, H, "f-sky-soft ln") + circ([P[0] + d, y], h, "f-sky-soft ln");
      if (n === 4) o += tan(P, d, -1, 1, 18) + tan(P, d, -1, -1, 18);
      if (n >= 2) o += tan(P, d, 1, 1, 18) + tan(P, d, 1, -1, 18);
      if (n === 3 || n === 1) { i = P[0] + H; o += L([i, y - 38], [i, y + 38], "ln-acc") + dot([i, y], 3.5); }
      return o + T(cx, y + 62, String(n), "t-b t-acc t-m") + T(cx, y + 80, t1, "t-s t-m") + (t2 ? T(cx, y + 96, t2, "t-s t-m") : "");
    }
    s += panel(92, 50, 68, 4, "външни една", "за друга") + panel(252, 50, H + h, 3, "допират се", "външно");
    s += panel(60, 204, 28, 2, "пресичат се", "") + panel(170, 204, H - h, 1, "допират се", "вътрешно") + panel(280, 204, 5, 0, "едната е", "вътре в другата");
    add("common-tangents", "g8.circle-common-tangents", 0, "Общи допирателни на две окръжности",
      "Пет рисунки на голяма и малка окръжност с общите им допирателни. Външни една за друга: 4 допирателни – две отвън и две, които се кръстосват между окръжностите. Допират се външно: 3. Пресичат се: 2. Допират се вътрешно: 1, през допирната точка. Едната е вътре в другата: 0.",
      "Числото под всяка рисунка показва колко са общите допирателни.", s);
  })();

  (function () {
    var s = SVG(340, 158), r = 46;
    [[58, [215, 325, 80], "остроъгълен"], [170, [180, 0, 118], "правоъгълен"], [282, [160, 20, 75], "тъпоъгълен"]].forEach(function (p, k) {
      var O = [p[0], 62], V = p[1].map(function (a) { return at(O, r, a); });
      s += circ(O, r, "ln-sky") + poly(V, "ln");
      [[0, 1], [1, 2], [2, 0]].forEach(function (e) {
        var M = mid(V[e[0]], V[e[1]]);
        if (dist(M, O) > 1) s += L(O, M, "ln-acc ln-dash") + (dist(M, O) > 12 ? right(M, V[e[0]], O, 6) : "");
      });
      s += dot(O, 4.5, "f-acc") + dots(V) + N(O, "O", k === 0 ? 325 : 270, 16) + T(p[0], 144, p[2], "t-s t-m");
    });
    add("circumcircle", "g8.inscribed-circumcircle", 0, "Къде е центърът на описаната окръжност",
      "Три триъгълника, вписани в окръжности с център O. От O тръгват пунктирани отсечки от симетралите до средите на страните. При остроъгълния триъгълник O е вътре в него. При правоъгълния O е в средата на хипотенузата, която е диаметър. При тъпоъгълния O е вън от триъгълника, от другата страна на най-дългата страна.",
      "O е на равни разстояния от трите върха. Пунктирът е от симетралите.", s);
  })();

  (function () {
    var u = 36, V = sss([44, 186], 5 * u, 6 * u, 7 * u), A = V[0], B = V[1], C = V[2], I = incenter(A, B, C), K = foot(I, A, B), M = foot(I, B, C), Q = foot(I, C, A), s = SVG(340, 216);
    s += circ(I, dist(I, K), "f-sky-soft ln-sky") + L(A, I, "ln-thin ln-dash") + L(B, I, "ln-thin ln-dash") + L(C, I, "ln-thin ln-dash") + poly([A, B, C], "ln") + L(A, K, "ln-acc w4") + L(A, Q, "ln-acc w4");
    s += L(I, K, "ln-sky") + L(I, M, "ln-sky") + L(I, Q, "ln-sky") + right(K, I, B, 8) + right(M, I, B, 8) + right(Q, I, C, 8) + dots([I, K, M, Q]);
    s += N(A, "A", 200) + N(B, "B", 340) + N(C, "C", 90) + gap(I, "I", [A, B, C, K, M, Q], 20) + E(A, K, C, "4", "t-b t-acc", 8) + E(A, Q, B, "4", "t-b t-acc", 8);
    s += T(258, 104, "BC = 5", "t") + T(24, 40, "CA = 6", "t") + T(228, 207, "AB = 7", "t");
    add("incircle", "g8.inscribed-incircle", 1, "Вписана окръжност в триъгълник със страни 5, 6 и 7",
      "Триъгълник ABC с AB = 7, BC = 5 и CA = 6. Вътре е вписаната окръжност с център I. Ъглополовящите от трите върха, с пунктир, се пресичат в I. Радиусите от I са перпендикулярни на страните в допирните точки. Двете допирателни отсечки от върха A са равни на 4.",
      "Двете допирателни отсечки от A са равни: 9 − 5 = 4.", s);
  })();

  (function () {
    var s = SVG(340, 292);
    [["G", "медиани"], ["H", "височини"], ["I", "ъглополовящи"], ["O", "симетрали"]].forEach(function (p, k) {
      var x = 16 + 170 * (k % 2), y = 112 + 146 * Math.floor(k / 2), V = [[x, y], [x + 138, y], [x + 52, y - 92]], o = "", X, i;
      if (k === 0) X = mix(V[0], mid(V[1], V[2]), 2 / 3);
      if (k === 1) X = cross(V[0], foot(V[0], V[1], V[2]), V[1], foot(V[1], V[0], V[2]));
      if (k === 2) X = incenter(V[0], V[1], V[2]);
      if (k === 3) X = circum(V[0], V[1], V[2]);
      for (i = 0; i < 3; i++) {
        var A = V[i], B = V[(i + 1) % 3], C = V[(i + 2) % 3], E1 = k === 0 ? mid(B, C) : k === 1 ? foot(A, B, C) : k === 2 ? bis(A, B, C) : mid(B, C);
        if (k === 1) o += right(E1, A, C, 7);
        if (k === 3) o += right(E1, X, B, 7);
        o += L(k === 3 ? X : A, E1, ["ln-acc", "ln-sky", "ln-grn", "ln-red"][k]);
      }
      s += o + poly(V, "ln") + dot(X, 4.5);
      s += [N(X, "G", 72, 17), N(X, "H", 302, 20), gap(X, "I", V.concat([bis(V[0], V[1], V[2]), bis(V[1], V[0], V[2]), bis(V[2], V[0], V[1])]), 21), N(X, "O", 330, 17)][k] + T(x + 69, y + 24, p[0] + " – " + p[1], "t-m");
    });
    add("triangle-centers", "g8.inscribed-orthocenter", 1, "Четирите забележителни точки на един триъгълник",
      "Един и същ остроъгълен триъгълник е начертан четири пъти. Първи: трите медиани се пресичат в медицентъра G. Втори: трите височини се пресичат в ортоцентъра H. Трети: трите ъглополовящи се пресичат в I. Четвърти: симетралите на трите страни се пресичат в O. Във всеки случай трите линии минават през една точка.",
      "Триъгълникът е един и същ, а четирите точки са на различни места.", s);
  })();

  (function () {
    var u = 28, A = [24, 186], V = sss(A, 4 * u, 5 * u, 6 * u), B = V[1], C = V[2], p = 7.5 * u, a = ang(A, C);
    var K = [A[0] + p, A[1]], Q = at(A, p, a), J = cross(K, [K[0], K[1] - 10], Q, at(Q, 10, a - 90)), M = foot(J, B, C), s = SVG(340, 246);
    s += circ(J, dist(J, K), "f-sky-soft ln-sky") + L(A, J, "ln-thin ln-dash") + L(B, J, "ln-thin ln-dash") + L(C, J, "ln-thin ln-dash");
    s += L(A, [A[0] + 10.6 * u, A[1]], "ln") + L(A, at(A, 8.9 * u, a), "ln") + L(B, C, "ln") + poly([A, B, C], ACC) + L(J, K, "ln-sky") + L(J, Q, "ln-sky") + L(J, M, "ln-sky") + right(K, J, A, 8) + right(Q, J, A, 8);
    s += dots([J, K, Q, M]) + N(A, "A", 180, 13) + N(B, "B", 270, 16) + N(C, "C", 110, 15);
    s += L([24, 220], [K[0], 220], "ln-acc") + L([24, 214], [24, 226], "ln-acc") + L([K[0], 214], [K[0], 226], "ln-acc") + T((24 + K[0]) / 2, 238, "p", "t-b t-acc t-m");
    s += T(40, 46, "p – полупериметър", "t-s");
    add("excircle", "g8.inscribed-excircle", 1, "Външновписана окръжност срещу върха A",
      "Триъгълник ABC. Окръжност вън от него се допира до страната BC и до продълженията на AB и AC. Радиусите до допирните точки са перпендикулярни на правите. Центърът ѝ е пресечната точка на ъглополовящата на ъгъл A и на ъглополовящите на външните ъгли при B и C, начертани с пунктир. Отсечката от A до допирната точка върху продължението на AB е p – полупериметърът.",
      "Окръжността се допира до BC и до продълженията на другите две страни.", s);
  })();

  (function () {
    var s = SVG(340, 226), r = 80, O = [170, 98], A = at(O, r, 185), B = at(O, r, 290), C = at(O, r, 12), D = at(O, r, 290 + 140); // дъгата BCD е 140°, затова ∠A = 70°
    s += circ(O, r, "ln-sky") + angle(A, B, D, 28, ACC) + angle(C, B, D, 24, GRN) + poly([A, B, C, D], "ln") + dots([A, B, C, D]);
    s += N(A, "A", 185) + N(B, "B", 290) + N(C, "C", 12) + N(D, "D", 70) + inAngle(A, B, D, 44, "70°", "t-b t-acc") + inAngle(C, B, D, 42, "110°", "t-b t-grn") + T(170, 218, "∠A + ∠C = 70° + 110° = 180°", "t-b t-m");
    add("cyclic-quad", "g8.inscribed-cyclic-quad", 1, "Вписан четириъгълник ABCD",
      "Четириъгълник ABCD, четирите върха на който лежат на окръжност. Ъгълът при A е 70°, а срещуположният ъгъл при C е 110°. Отдолу пише ∠A + ∠C = 70° + 110° = 180°.",
      "Във вписания четириъгълник срещуположните ъгли имат сбор 180°.", s);
  })();

  (function () {
    // допирателни отсечки от A, B, C, D: 3, 4, 5, 3; радиусът се намира от сбора на ъглите 360°
    var t = [3, 4, 5, 3], lo = 1, hi = 10, i, r, u = 17, s = SVG(340, 224), O = [160, 112], V = [], Q = [], a;
    for (i = 0; i < 60; i++) { r = (lo + hi) / 2; if (t.reduce(function (z, x) { return z + 2 * deg(Math.atan(x / r)); }, 0) > 360) lo = r; else hi = r; }
    a = 270; // допирната точка на AB е най-долу
    [1, 2, 3, 0].forEach(function (k) { var h = deg(Math.atan(t[k] / r)); Q.push(at(O, r * u, a)); V[k] = at(O, Math.sqrt(r * r + t[k] * t[k]) * u, a + h); a += 2 * h; });
    s += circ(O, r * u, "f-sky-soft ln-sky") + poly(V, "ln") + dots(Q);
    s += E(V[0], V[1], O, "7", "t-b t-acc", 8) + E(V[1], V[2], O, "9", "t-b t-grn", 8) + E(V[2], V[3], O, "8", "t-b t-acc", 8) + E(V[3], V[0], O, "6", "t-b t-grn", 8);
    V.forEach(function (p, k) { s += N(p, "ABCD"[k], ang(O, p), 14); });
    s += T(170, 212, "AB + CD = BC + AD:  7 + 8 = 9 + 6", "t-b t-m");
    add("tangential-quad", "g8.inscribed-tangential-quad", 1, "Описан четириъгълник ABCD",
      "Четириъгълник ABCD, в който е вписана окръжност. Тя се допира до четирите страни. AB = 7, BC = 9, CD = 8, AD = 6. Отдолу пише AB + CD = BC + AD: 7 + 8 = 9 + 6.",
      "Сборовете на срещуположните страни са равни: 15 = 15.", s);
  })();

  /* ================= 9. клас: функции и неравенства ================= */

  (function () {
    var g = { u: 34, ox: 150, oy: 172, x: [-3, 3], y: [-1.5, 3.8], grid: 1, unit: 1, dx: 9, dy: 6 }, s = SVG(340, 240) + DEFS + axes(g), f = function (x) { return x * x - 1; };
    s += L(g.P(-1, 1), g.P(-1, 0), "ln-red ln-dash") + L(g.P(-1, 1), g.P(0, 1), "ln-red ln-dash");
    s += plot(g, f, -2.18, 2.18, "ln-acc") + dot(g.P(2, 3), 5, "f-navy") + circ(g.P(-1, 1), 5, "ln-red f-white");
    s += T(g.X(2) + 11, g.Y(3) + 5, "M(2; 3)", "t-b") + T(g.X(-1) + 2, g.Y(1) - 11, "N", "t-b t-m") + T(g.X(-1) - 8, g.Y(0) + 17, "−1", "t-s t-e") + T(218, 212, "y = x² − 1", "t-b t-acc");
    add("graph-point", "g9.functions-graph-point", 1, "Точки M(2; 3) и N(−1; 1) и графиката на y = x² − 1",
      "Координатна система с параболата y = x² − 1. Плътната точка M(2; 3) лежи точно на параболата. Празната точка N(−1; 1) е над точката (−1; 0) от параболата и не лежи на графиката. Пунктири от N показват координатите ѝ −1 и 1.",
      "M е върху графиката, а N – не.", s);
  })();

  (function () {
    var g = { u: 32, ox: 56, oy: 170, x: [-1, 7], y: [-1, 4.5], grid: 1, unit: 1, dx: 9 }, s = SVG(340, 220) + DEFS + axes(g), f = function (x) { return -x * x + 6 * x - 5; };
    s += L(g.P(0, 4), g.P(3, 4), "ln-sky ln-dash") + L(g.P(3, 4), g.P(3, 0), "ln-sky ln-dash") + plot(g, f, 0.76, 5.24, "ln-acc") + dot(g.P(3, 4), 5);
    s += T(g.X(0) - 7, g.Y(4) + 5, "4", "t-b t-e") + T(g.X(3), g.Y(0) + 18, "3", "t-b t-m") + T(g.X(3) + 12, g.Y(4) - 6, "връх (3; 4)", "t-b") + T(212, 112, "y = −x² + 6x − 5", "t-b t-acc");
    add("extremum", "g9.functions-extremum", 1, "Най-голямата стойност на y = −x² + 6x − 5",
      "Координатна система с параболата y = −x² + 6x − 5, отворена надолу. Най-високата ѝ точка е върхът (3; 4). Пунктири от върха сочат числото 3 на оста Ox и числото 4 на оста Oy. Надолу параболата продължава без край.",
      "„Рогата“ са надолу, затова най-голямата стойност е във върха: 4.", s);
  })();

  (function () {
    var g = { u: 34, ox: 140, oy: 190, x: [-3, 3], y: [-0.5, 4.5], grid: 1 }, s = SVG(340, 236) + DEFS + axes(g);
    s += L(g.P(-1, 1), g.P(-1, 0), "ln-grn ln-dash") + L(g.P(2, 4), g.P(2, 0), "ln-grn ln-dash") + plot(g, function (x) { return x * x; }, -2.12, 2.12, "ln-acc") + L(g.P(-2.4, -0.4), g.P(2.6, 4.6), "ln-sky") + dot(g.P(-1, 1), 5) + dot(g.P(2, 4), 5);
    s += T(g.X(-1), g.Y(0) + 18, "−1", "t-b t-grn t-m") + T(g.X(2), g.Y(0) + 18, "2", "t-b t-grn t-m") + T(g.X(2) + 13, g.Y(4) + 8, "(2; 4)", "t-b t-s") + T(g.X(-1) - 10, g.Y(1) - 8, "(−1; 1)", "t-b t-s t-e");
    s += T(12, 60, "y = x²", "t-b t-acc") + T(g.X(2) + 12, g.Y(2.4) + 5, "y = x + 2", "t-b t-sky");
    add("graphical-solve", "g9.functions-graphical-solve", 1, "Графично решение на x² = x + 2",
      "Параболата y = x² и правата y = x + 2 се пресичат в точките (−1; 1) и (2; 4). Пунктири от двете точки слизат до оста Ox и показват абсцисите им: −1 и 2.",
      "Корените са абсцисите на общите точки: −1 и 2.", s);
  })();

  (function () {
    var s = SVG(340, 160) + DEFS;
    [["пресичат се", "1 решение"], ["успоредни са", "няма решение"], ["съвпадат", "безброй решения"]].forEach(function (p, k) {
      var x = 6 + 114 * k, O = [x + 24, 90];
      s += L([x + 4, 90], [x + 100, 90], "ln w1", ' marker-end="url(#n)"') + L([O[0], 110], [O[0], 12], "ln w1", ' marker-end="url(#n)"');
      if (k === 0) s += L([x + 12, 34], [x + 94, 100], "ln-sky") + L([x + 14, 104], [x + 88, 20], "ln-acc") + dot(cross([x + 12, 34], [x + 94, 100], [x + 14, 104], [x + 88, 20]), 5);
      if (k === 1) s += L([x + 10, 52], [x + 94, 102], "ln-sky") + L([x + 10, 24], [x + 94, 74], "ln-acc");
      if (k === 2) s += L([x + 10, 34], [x + 94, 84], "ln-sky w5") + L([x + 10, 34], [x + 94, 84], "ln-acc ln-dash");
      s += T(x + 52, 132, p[0], "t-s t-m") + T(x + 52, 151, p[1], "t-s t-b t-m");
    });
    add("system-solutions", "g9.linear-systems-solutions-count", 0, "Две прави и броят на решенията на системата",
      "Три малки координатни системи с по две прави. В първата правите се пресичат в една точка: 1 решение. Във втората са успоредни и нямат обща точка: няма решение. В третата двете прави съвпадат: безброй решения.",
      "Всяка обща точка на двете прави е решение на системата.", s);
  })();

  (function () {
    var g = { u: 34, ox: 50, oy: 212, x: [0, 7], y: [0, 5.4], grid: 1 }, s = SVG(340, 240) + DEFS + axes(g);
    s += L(g.P(2, 0), g.P(2, 3), "ln-grn ln-dash") + L(g.P(0, 3), g.P(2, 3), "ln-grn ln-dash") + L(g.P(3, 0), g.P(3, 2), "ln-grn ln-dash") + L(g.P(0, 2), g.P(3, 2), "ln-grn ln-dash");
    s += plot(g, function (x) { return 6 / x; }, 1.12, 7, "ln-acc") + L(g.P(-0.3, 5.3), g.P(5.4, -0.4), "ln-sky") + dot(g.P(2, 3), 5) + dot(g.P(3, 2), 5);
    s += T(g.X(2) + 9, g.Y(3) - 7, "(2; 3)", "t-b") + T(g.X(3) + 9, g.Y(2) - 7, "(3; 2)", "t-b");
    s += T(g.X(2), g.Y(0) + 17, "2", "t-s t-m") + T(g.X(3), g.Y(0) + 17, "3", "t-s t-m") + T(g.X(0) - 7, g.Y(2) + 5, "2", "t-s t-e") + T(g.X(0) - 7, g.Y(3) + 5, "3", "t-s t-e");
    s += key(196, 52, "ln-acc", "xy = 6", "t-b t-acc") + key(196, 78, "ln-sky", "x + y = 5", "t-b t-sky");
    add("system-graph", "g9.quadratic-systems-linear-quadratic", 1, "Системата x + y = 5, xy = 6 на графика",
      "Първи квадрант на координатна система. Правата x + y = 5 слиза надясно. Кривата xy = 6 също слиза, но се извива. Те се пресичат в две точки: (2; 3) и (3; 2). Пунктири показват координатите им по осите.",
      "Двете общи точки са двете решения: (2; 3) и (3; 2).", s);
  })();

  (function () {
    var s = SVG(340, 196), X = function (n) { return 90 + 29 * n; }, rows = [[28, 1, 5, 0, 1, "(1; 5]", "ln-acc"], [64, 3, 7, 1, 0, "[3; 7)", "ln-sky"], [100, 3, 5, 1, 1, "сечение", "ln-grn"], [136, 1, 7, 0, 0, "обединение", "ln-grn"]];
    [1, 3, 5, 7].forEach(function (n) { s += L([X(n), 16], [X(n), 166], "ln-thin ln-dash", ' opacity="0.6"') + T(X(n), 188, String(n), "t-b t-m"); });
    rows.forEach(function (r) {
      s += L([X(r[1]), r[0]], [X(r[2]), r[0]], r[6] + " w4") + circ([X(r[1]), r[0]], 5, r[3] ? "ln f-navy" : "ln f-white") + circ([X(r[2]), r[0]], 5, r[4] ? "ln f-navy" : "ln f-white") + T(12, r[0] + 5, r[5], r[5].length > 8 ? "t-s t-b" : "t-b");
    });
    s += DEFS + L([X(0), 166], [X(8) + 6, 166], "ln", ' marker-end="url(#n)"');
    add("intervals", "g9.inequalities-intervals", 1, "Сечение и обединение на (1; 5] и [3; 7)",
      "Числова ос с числата 1, 3, 5 и 7. Над нея има четири ленти. Интервалът (1; 5] започва с празна точка при 1 и завършва с плътна при 5. Интервалът [3; 7) започва с плътна точка при 3 и завършва с празна при 7. Сечението е от плътна точка при 3 до плътна при 5. Обединението е от празна точка при 1 до празна при 7.",
      "Плътна точка – краят влиза. Празна точка – краят не влиза.", s);
  })();

  (function () {
    var u = 72, X = function (x) { return 170 + u * (x - 2.5); }, Y = function (y) { return 142 - u * y; }, pts = [], i, x, s = SVG(340, 196) + DEFS;
    s += L([12, 142], [326, 142], "ln", ' marker-end="url(#n)"') + T(324, 162, "x", "t-b t-m");
    for (i = 0; i <= 80; i++) { x = 0.78 + 3.44 * i / 80; pts.push([X(x), Y(x * x - 5 * x + 6)]); }
    s += line(pts, "ln-acc") + L([X(2), 142], [X(3), 142], "ln-grn w5") + circ([X(2), 142], 5, "ln f-white") + circ([X(3), 142], 5, "ln f-white");
    s += T(X(2) - 12, 164, "2", "t-b t-m") + T(X(3) + 12, 164, "3", "t-b t-m") + T(52, 130, "+", "t-b t-m") + T(288, 130, "+", "t-b t-m") + T(170, 182, "−", "t-b t-m") + T(170, 40, "y = x² − 5x + 6", "t-b t-acc t-m");
    add("quadratic-inequality", "g9.inequalities-quadratic", 1, "Знакът на x² − 5x + 6",
      "Оста Ox и параболата y = x² − 5x + 6, отворена нагоре. Тя пресича оста при 2 и 3. Вляво от 2 и вдясно от 3 параболата е над оста – знак плюс. Между 2 и 3 тя е под оста – знак минус. Отсечката между 2 и 3 е отбелязана със зелено, а краищата ѝ са празни точки.",
      "Решението на x² − 5x + 6 < 0 е зелената част: (2; 3).", s);
  })();

  (function () {
    var s = SVG(340, 124) + DEFS, X = { "−3": 78, "0": 168, "2": 252 };
    s += rect(78, 40, 90, 32, GRN) + rect(252, 40, 68, 32, GRN);
    s += '<path class="ln-acc" d="M26 104 Q50 94 78 72 C104 30 142 30 168 72 C190 106 230 106 252 72 Q270 46 312 20"/>';
    s += L([12, 72], [328, 72], "ln", ' marker-end="url(#n)"');
    Object.keys(X).forEach(function (k) { s += circ([X[k], 72], 5, "ln f-white"); });
    s += T(66, 60, "−3", "t-b t-m") + T(182, 62, "0", "t-b t-m") + T(240, 62, "2", "t-b t-m") + T(36, 62, "−", "t-b t-m") + T(123, 62, "+", "t-b t-m") + T(210, 87, "−", "t-b t-m") + T(294, 62, "+", "t-b t-m");
    add("interval-method", "g9.inequalities-interval-method", 1, "Знаците на x(x − 2)(x + 3)",
      "Числова ос с нули −3, 0 и 2, отбелязани с празни точки. Вълнообразна линия минава през тях и показва знаците. Отляво надясно те са: минус до −3, плюс между −3 и 0, минус между 0 и 2, плюс след 2. Частите с плюс са оцветени.",
      "Решението на x(x − 2)(x + 3) > 0 са оцветените интервали.", s);
  })();

  /* ================= 9. клас: подобие и метрични зависимости ================= */

  (function () {
    var s = SVG(340, 208), u = 19, y = 158;
    [[24, 1, "ABC", "", ["3", "4", "5"]], [156, 2, "ABC", "₁", ["6", "8", "10"]]].forEach(function (t) {
      var C = [t[0], y], A = [t[0] + 4 * u * t[1], y], B = [t[0], y - 3 * u * t[1]], G = mix(C, mid(A, B), 2 / 3);
      s += right(C, A, B, 9) + poly([A, B, C], "f-sky-soft") + angle(A, B, C, 22, ACC) + angle(B, A, C, 16, GRN) + poly([A, B, C], "ln");
      s += N(C, "C" + t[3], 235, 15) + N(A, "A" + t[3], 305, 15) + N(B, "B" + t[3], 100, 14) + E(C, B, G, t[4][0], "", 8) + E(C, A, G, t[4][1], "", 8) + E(A, B, G, t[4][2], "", t[4][2].length * 8);
    });
    s += T(170, 202, "6 : 3 = 8 : 4 = 10 : 5 = 2", "t-b t-m");
    add("similar-triangles", "g9.similarity-concept", 1, "Подобни триъгълници с коефициент k = 2",
      "Два правоъгълни триъгълника с еднаква форма. Малкият ABC има страни 3, 4 и 5, големият A₁B₁C₁ – страни 6, 8 и 10. Съответните ъгли са оцветени еднакво. Отдолу пише 6 : 3 = 8 : 4 = 10 : 5 = 2.",
      "Ъглите са равни, а всяка страна е 2 пъти по-дълга. Коефициентът е k = 2.", s);
  })();

  (function () {
    var s = SVG(340, 214), A = [36, 164], B = [304, 164], H = [36 + 268 * 9 / 25, 164], C = [H[0], 164 - 268 * 12 / 25];
    s += angle(A, B, C, 28, ACC) + angle(C, H, B, 28, ACC) + angle(B, A, C, 34, GRN) + angle(C, A, H, 34, GRN) + right(H, B, C) + right(C, A, B, 9) + poly([A, B, C], "ln") + L(C, H, "ln-sky") + dots([H]);
    s += N(A, "A", 225) + N(B, "B", 315) + N(C, "C", 90) + N(H, "H", 270, 16) + T(170, 207, "△ABC ~ △ACH ~ △CBH", "t-b t-m");
    add("similar-altitude", "g9.similarity-criteria", 1, "Височината към хипотенузата дава подобни триъгълници",
      "Правоъгълен триъгълник ABC с прав ъгъл при C и височина CH към хипотенузата AB. Ъгълът при A и ъгълът BCH са оцветени в един цвят – равни са. Ъгълът при B и ъгълът ACH са в друг цвят и също са равни. Триъгълниците ABC, ACH и CBH са подобни.",
      "Ъглите с един и същ цвят са равни.", s);
  })();

  (function () {
    var s = SVG(340, 188), a = 56, x = 132, y = 154, d = [20, 48], i, j;
    var P = function (i, j) { return [x + a * i + d[0] * j, y - d[1] * j]; };
    s += poly([[24, y], [24 + a, y], [24 + d[0], y - d[1]]], ACC) + poly([[24, y], [24 + a, y], [24 + d[0], y - d[1]]], "ln");
    s += poly([P(0, 0), P(3, 0), P(0, 3)], ACC);
    for (i = 1; i < 3; i++) s += L(P(0, i), P(3 - i, i), "ln-thin") + L(P(i, 0), P(i, 3 - i), "ln-thin") + L(P(i, 0), P(0, i), "ln-thin");
    s += poly([P(0, 0), P(3, 0), P(0, 3)], "ln") + T(24 + a / 2, 176, "S", "t-b t-m") + T(x + 1.5 * a, 176, "9S", "t-b t-m") + T(238, 40, "k = 3, k² = 9", "t-b t-acc");
    add("similar-areas", "g9.similarity-areas", 1, "При k = 3 лицето е 9 пъти по-голямо",
      "Вляво е малък триъгълник с лице S. Вдясно е подобен на него триъгълник, чиито страни са 3 пъти по-дълги. Той е разделен на 9 триъгълника, всеки еднакъв с малкия: 5 в долния ред, 3 в средния и 1 горе. Лицето му е 9S.",
      "Страните са 3 пъти по-дълги, а малките триъгълници са 3² = 9.", s);
  })();

  (function () {
    var u = 26, V = sss([40, 176], 9 * u, 6 * u, 10 * u), A = V[0], B = V[1], C = V[2], K = [40 + 4 * u, 176], s = SVG(340, 234);
    s += angle(C, A, K, 28, GRN) + angle(C, K, B, 28, GRN) + poly([A, B, C], "ln") + L(A, K, "ln-acc w4") + L(K, B, "ln-sky w4") + L(C, K, "ln-grn") + dots([K]);
    s += N(A, "A", 225) + N(B, "B", 315) + N(C, "C", 90) + N(K, "L", 270, 17) + E(A, C, B, "6", "", 8) + E(C, B, A, "9", "", 8) + T(40 + 2 * u, 196, "4", "t-b t-acc t-m") + T(40 + 7 * u, 196, "6", "t-b t-sky t-m") + T(170, 226, "AL : LB = AC : BC,  4 : 6 = 6 : 9", "t-m");
    add("bisector-ratio", "g9.similarity-bisector", 1, "Ъглополовящата дели AB в отношение на другите две страни",
      "Триъгълник ABC с AC = 6, BC = 9 и AB = 10. От върха C е прекарана ъглополовящата CL. Тя дели ъгъла при C на два равни ъгъла, а страната AB – на AL = 4 и LB = 6. Отдолу пише AL : LB = AC : BC, 4 : 6 = 6 : 9.",
      "По-дългата част LB е до по-дългата страна BC.", s);
  })();

  (function () {
    var u = 21, A = [34, 164], H = [34 + 4 * u, 164], B = [34 + 13 * u, 164], C = [H[0], 164 - 6 * u], s = SVG(340, 208);
    s += right(H, B, C) + right(C, A, B, 9) + poly([A, B, C], "ln") + L(A, H, "ln-acc w4") + L(H, B, "ln-sky w4") + L(C, H, "ln-grn") + dots([H]);
    s += N(A, "A", 225) + N(B, "B", 315) + N(C, "C", 90) + N(H, "H", 270, 17) + E(A, C, B, "b", "t-b", 9) + E(C, B, A, "a", "t-b", 9) + T(H[0] + 8, 114, "h = 6", "t-b t-grn") + T(34 + 2 * u, 184, "p = 4", "t-b t-acc t-m") + T(34 + 8.5 * u, 184, "q = 9", "t-b t-sky t-m") + T(252, 40, "h² = p · q", "t-b t-m") + T(252, 62, "36 = 4 · 9", "t-m");
    add("altitude-right-triangle", "g9.metric-right-triangle", 1, "Височина към хипотенузата: p = 4, q = 9, h = 6",
      "Правоъгълен триъгълник ABC с прав ъгъл при C. Катетите са b = AC и a = BC. Височината CH = h = 6 дели хипотенузата AB на две части: p = AH = 4 и q = HB = 9. Горе вдясно пише h² = p · q, 36 = 4 · 9.",
      "p е до катета b, q е до катета a. Цялата хипотенуза е c = 13.", s);
  })();

  (function () {
    var u = 11, y = 122, A = [16, y], B = [16 + 12 * u, y], H = mid(A, B), C = [H[0], y - 8 * u], s = SVG(340, 172);
    s += right(H, B, C) + poly([A, B, C], "ln") + L(C, H, "ln-acc") + tick(A, H, 2) + tick(H, B, 2) + E(A, C, B, "10", "", 18) + E(B, C, A, "10", "", 18) + T(H[0] + 7, 88, "8", "t-b t-acc") + T(mid(A, H)[0], y + 20, "6", "t-m") + T(mid(H, B)[0], y + 20, "6", "t-m") + T(H[0], 166, "равнобедрен триъгълник", "t-s t-m");
    A = [184, y]; B = [324, y]; var D = [220, 44], K = [288, 44], P = [220, y], Q = [288, y];
    s += right(P, B, D) + poly([A, B, K, D], "ln") + L(D, P, "ln-acc") + L(K, Q, "ln-acc ln-dash") + L(A, P, "ln-sky w4") + tick(A, D) + tick(B, K) + T(254, 36, "b", "t-b t-m") + T(227, 90, "h", "t-b t-acc") + T(204, y + 20, "(a − b)/2", "t-s t-b t-sky t-m") + T(290, y + 20, "a", "t-b t-m") + T(254, 166, "равнобедрен трапец", "t-s t-m");
    add("metric-figures", "g9.metric-figures", 1, "Височина в равнобедрен триъгълник и в равнобедрен трапец",
      "Два чертежа. Вляво: равнобедрен триъгълник с бедра 10. Височината 8 дели основата 12 на две части по 6. Вдясно: равнобедрен трапец с голяма основа a и малка основа b. Височината h отсича от голямата основа отсечка (a − b)/2. И в двата случая височината образува правоъгълен триъгълник.",
      "Височината отделя правоъгълен триъгълник: 10² = 8² + 6².", s);
  })();

  (function () {
    var u = 11, s = SVG(340, 214), M = [70, 84], a = 8, b = a + 78, A = at(M, 4 * u, a + 180), B = at(M, 6 * u, a), C = at(M, 3 * u, b), D = at(M, 8 * u, b + 180), O = circum(A, B, C);
    var dx = 86 - O[0], dy = 92 - O[1]; [M, A, B, C, D, O].forEach(function (p) { p[0] += dx; p[1] += dy; });
    s += circ(O, dist(O, A), "ln-sky") + L(A, B, "ln") + L(C, D, "ln-acc") + dots([A, B, C, D, M]) + N(A, "A", 190) + N(B, "B", 10) + N(C, "C", 90) + N(D, "D", 270) + N(M, "M", 320, 17);
    s += E(A, M, C, "4", "", 8, 3) + E(M, B, D, "6", "", 8, 3) + E(M, C, A, "3", "t-acc", 8, 4) + E(M, D, B, "8", "t-acc", 8, 4) + T(86, 206, "4 · 6 = 3 · 8", "t-b t-m");
    // допирателна PT = 6 и секуща PA = 4, PB = 9; радиус 3,6
    var w = 13.5, r = 3.6, d = Math.sqrt(36 + r * r), P = [186, 62], g = -8, al = deg(Math.acos(6.5 / d)); O = at(P, d * w, g);
    A = at(P, 4 * w, g - al); B = at(P, 9 * w, g - al); var K = at(P, 6 * w, g + deg(Math.asin(r / d)));
    s += circ(O, r * w, "ln-sky") + L(P, B, "ln") + L(P, at(P, 7.6 * w, ang(P, K)), "ln-acc") + dots([P, A, B, K]) + N(P, "P", 100) + N(A, "A", 245, 15) + N(B, "B", 330, 15) + N(K, "T", 105, 15);
    s += E(P, K, A, "6", "t-acc", 8, 5) + E(P, A, K, "4", "", 8, 5) + T(254, 206, "PT² = PA · PB,  6² = 4 · 9", "t-s t-b t-m") + T(254, 184, "PB = 9", "t-m");
    add("circle-metric", "g9.metric-circle", 1, "Пресичащи се хорди; допирателна и секуща",
      "Два чертежа. Вляво: хордите AB и CD се пресичат в M; AM = 4, MB = 6, CM = 3, MD = 8 и 4 · 6 = 3 · 8. Вдясно: от външна точка P излизат допирателна до точка T и секуща, която пресича окръжността първо в A, после в B. PT = 6, PA = 4, PB = 9 и 6² = 4 · 9.",
      "PB е цялата отсечка от P до по-далечната точка B.", s);
  })();

  (function () {
    var g = { u: 32, ox: 72, oy: 222, x: [0, 6], y: [0, 6], grid: 1 }, s = SVG(340, 252) + DEFS + axes(g), A = g.P(1, 2), B = g.P(4, 6), C = g.P(4, 2);
    s += right(C, A, B) + L(A, C, "ln-sky") + L(C, B, "ln-grn") + L(A, B, "ln-acc") + dot(A, 5) + dot(B, 5) + T(A[0] - 22, A[1] + 22, "A(1; 2)", "t-b") + T(B[0] + 11, B[1] + 5, "B(4; 6)", "t-b");
    s += T((A[0] + C[0]) / 2 + 12, C[1] + 19, "4 − 1 = 3", "t-b t-sky") + T(C[0] + 9, (B[1] + C[1]) / 2 + 5, "6 − 2 = 4", "t-b t-grn") + T((A[0] + B[0]) / 2 - 12, (A[1] + B[1]) / 2 - 2, "5", "t-b t-acc t-e");
    add("distance", "g9.metric-distance", 1, "Разстоянието между A(1; 2) и B(4; 6)",
      "Координатна система с точките A(1; 2) и B(4; 6). От A хоризонтална отсечка с дължина 4 − 1 = 3 и после вертикална с дължина 6 − 2 = 4 водят до B. Те са катети на правоъгълен триъгълник, а хипотенузата AB е 5.",
      "Разликите на координатите са катети, а AB е хипотенуза: 3² + 4² = 5².", s);
  })();

  /* ================= 9. клас: тригонометрия ================= */

  (function () {
    var u = 42, C = [232, 152], A = [232 - 4 * u, 152], B = [232, 152 - 3 * u], s = SVG(340, 196);
    s += angle(A, C, B, 42, ACC) + right(C, A, B) + L(A, C, "ln-sky w4") + L(C, B, "ln-grn w4") + L(A, B, "ln w4") + inAngle(A, C, B, 56, "α", "t-b t-acc");
    s += T(148, 173, "прилежащ катет 4", "t-b t-sky t-m") + T(134, 74, "хипотенуза 5", "t-b t-e") + T(241, 86, "срещулежащ", "t-b t-grn") + T(241, 105, "катет 3", "t-b t-grn");
    add("trig-ratios", "g9.trig-definitions", 1, "Катети и хипотенуза спрямо ъгъла α",
      "Правоъгълен триъгълник с катети 3 и 4 и хипотенуза 5. Ъгълът α е долу вляво. Срещу него е катетът 3 – срещулежащ катет. До него е катетът 4 – прилежащ катет. Най-дългата страна, срещу правия ъгъл, е хипотенузата 5.",
      "За α: sin α = 3/5, cos α = 4/5, tg α = 3/4, cotg α = 4/3.", s);
  })();

  (function () {
    var s = SVG(340, 200), y = 164, a = 76, A = [28, y], C = [28 + a, y], B = [28 + a, y - a * Math.sqrt(3)], G = mix(C, mid(A, B), 2 / 3);
    s += angle(A, C, B, 22, ACC) + angle(B, A, C, 30, GRN) + right(C, A, B) + poly([A, B, C], "ln") + inAngle(A, C, B, 35, "60°") + T(B[0] - 17, B[1] + 68, "30°", "t-b t-m") + E(A, C, G, "1", "", 8) + E(C, B, G, "√3", "", 16) + E(A, B, G, "2", "", 8);
    a = 100; A = [186, y]; C = [286, y]; B = [286, y - a]; G = mix(C, mid(A, B), 2 / 3);
    s += angle(A, C, B, 26, ACC) + angle(B, A, C, 26, ACC) + right(C, A, B) + poly([A, B, C], "ln") + inAngle(A, C, B, 41, "45°") + inAngle(B, A, C, 42, "45°") + E(A, C, G, "1", "", 8) + E(C, B, G, "1", "", 8) + E(A, B, G, "√2", "", 16);
    add("special-angles", "g9.trig-special-angles", 1, "Триъгълниците, от които идват стойностите за 30°, 45° и 60°",
      "Два правоъгълни триъгълника. Левият има ъгли 30° и 60°: хипотенузата е 2, катетът срещу 30° е 1, а катетът срещу 60° е √3. Десният има два ъгъла по 45°: катетите са по 1, а хипотенузата е √2.",
      "От двата триъгълника можеш да прочетеш всички стойности в таблицата.", s);
  })();

  (function () {
    var C = [250, 146], A = [58, 146], B = [250, 146 - 192 * 0.62], s = SVG(340, 226), G = mix(C, mid(A, B), 2 / 3);
    s += angle(A, C, B, 38, ACC) + angle(B, A, C, 30, GRN) + right(C, A, B) + poly([A, B, C], "ln") + inAngle(A, C, B, 50, "α", "t-b t-acc") + T(B[0] - 32, B[1] + 50, "90° − α", "t-b t-grn t-m");
    s += E(C, B, G, "a", "t-b", 9) + E(A, C, G, "b", "t-b", 9) + E(A, B, G, "c", "t-b", 9) + T(170, 194, "sin α = a/c = cos(90° − α)", "t-m") + T(170, 217, "cos α = b/c = sin(90° − α)", "t-m");
    add("complementary", "g9.trig-identities", 0, "Ъгли α и 90° − α в един триъгълник",
      "Правоъгълен триъгълник с катети a и b и хипотенуза c. Ъгълът α е срещу катета a, а другият остър ъгъл е 90° − α и е срещу катета b. Отдолу пише: sin α = a/c = cos(90° − α) и cos α = b/c = sin(90° − α).",
      "Катетът срещу единия остър ъгъл е прилежащ на другия.", s);
  })();

  (function () {
    var u = 27, A = [40, 164], C = [40 + 5 * Math.sqrt(3) * u, 164], B = [C[0], 164 - 5 * u], s = SVG(340, 196), G = mix(C, mid(A, B), 2 / 3);
    s += angle(A, C, B, 40, ACC) + angle(B, A, C, 24, GRN) + right(C, A, B) + poly([A, B, C], "ln") + inAngle(A, C, B, 60, "30°") + inAngle(B, A, C, 40, "60°") + E(A, B, G, "c = 10", "t-b", 46) + T(C[0] + 9, 100, "a = 5", "t-b t-acc") + T((A[0] + C[0]) / 2, 185, "b = 5√3 ≈ 8,66", "t-b t-m");
    add("solve-right", "g9.trig-solve-right", 1, "Правоъгълен триъгълник с c = 10 и α = 30°",
      "Правоъгълен триъгълник с хипотенуза c = 10. Острите ъгли са α = 30° долу вляво и β = 60° горе. Катетът срещу 30° е a = 5, а катетът до него е b = 5√3, приблизително 8,66.",
      "a е срещу α: 10 · sin 30°. b е до α: 10 · cos 30°.", s);
  })();

  (function () {
    var u = 15.5, y = 104, h = 5 * Math.sqrt(3) * u, A = [170 - h, y], B = [170 + h, y], H = [170, y], C = [170, y - 5 * u], s = SVG(340, 268);
    s += angle(A, B, C, 32, ACC) + angle(B, A, C, 32, ACC) + right(H, B, C) + poly([A, B, C], "ln") + L(C, H, "ln-acc") + inAngle(A, B, C, 52, "30°") + E(A, C, B, "10", "", 18) + E(B, C, A, "10", "", 18) + T(177, y - 24, "5", "t-b t-acc") + T(170 - h / 2, y + 20, "5√3", "t-m") + T(170 + h / 2, y + 20, "5√3", "t-m");
    u = 16; y = 236; var t = 3 * Math.sqrt(3) * u; A = [68, y]; B = [272, y]; var D = [68 + 3 * u, y - t], K = [272 - 3 * u, y - t], P = [D[0], y];
    s += angle(A, B, D, 20, ACC) + right(P, B, D, 9) + poly([A, B, K, D], "ln") + L(D, P, "ln-acc") + inAngle(A, B, D, 34, "60°", "t-b t-s") + E(A, D, B, "6", "", 8) + E(B, K, A, "6", "", 8) + T(D[0] + 8, y - 34, "h = 3√3", "t-b t-acc") + T(68 + 1.5 * u, y + 20, "3", "t-m");
    add("trig-applications", "g9.trig-applications", 1, "Височина в равнобедрен триъгълник и в равнобедрен трапец",
      "Два чертежа. Горе: равнобедрен триъгълник с бедра 10 и ъгъл 30° при основата. Височината е 5 и дели основата на две части по 5√3. Долу: равнобедрен трапец с бедра 6 и ъгъл 60° при голямата основа. Височината е h = 3√3 и отсича от голямата основа отсечка 3.",
      "И двата пъти височината дава правоъгълен триъгълник с известен ъгъл.", s);
  })();

  /* ================= 10. клас ================= */

  (function () {
    var r = 118, O = [170, 150], s = SVG(340, 226) + DEFS, P = at(O, r, 30), Q = at(O, r, 150);
    s += sector(O, 42, 0, 30, ACC) + arc(O, 26, 0, 150, "ln-grn") + arc(O, r, 0, 180, "ln w3");
    s += L([28, 150], [322, 150], "ln", ' marker-end="url(#n)"') + L([170, 160], [170, 14], "ln", ' marker-end="url(#n)"') + T(320, 168, "x", "t-b t-m") + T(183, 22, "y", "t-b t-m");
    s += L(O, P, "ln") + L(O, Q, "ln") + L(P, [P[0], 150], "ln-acc w4") + L(Q, [Q[0], 150], "ln-acc w4") + L(P, Q, "ln-thin ln-dash") + dots([P, Q]);
    s += T(235, 142, "30°", "t-b t-acc t-m") + T(147, 114, "150°", "t-b t-grn t-m") + T(P[0] - 6, 126, "½", "t-b t-acc t-e") + T(Q[0] + 7, 126, "½", "t-b t-acc") + T(288, 168, "1", "t-s t-m") + T(52, 168, "−1", "t-s t-m") + T(170, 176, "O", "t-b t-m");
    s += T(170, 212, "sin 150° = sin 30° = 1/2", "t-b t-m");
    add("semicircle", "g10.triangle-solving-trig-0-180", 1, "sin 30° и sin 150° върху единичната полуокръжност",
      "Полуокръжност с радиус 1 и център O в началото на координатната система. Радиусът под ъгъл 30° е вдясно, а под ъгъл 150° – вляво, симетрично спрямо оста Oy. Крайните им точки са на една и съща височина ½ над оста Ox, затова синусите са равни. Лявата точка има отрицателна абсциса, затова cos 150° е отрицателен.",
      "Височината над оста Ox е синусът. Вляво от O косинусът е отрицателен.", s);
  })();

  (function () {
    var r = 88, O = [170, 106], A = at(O, r, 205), B = at(O, r, 335), C = at(O, r, 110), D = at(O, r, 25), s = SVG(340, 214), G = mix(C, mid(A, B), 2 / 3);
    s += angle(A, B, C, 24, ACC) + angle(B, A, C, 24, GRN) + angle(C, A, B, 24, SKY) + circ(O, r, "ln-sky") + poly([A, B, C], "ln") + L(O, D, "ln-red ln-dash") + dots([O, A, B, C]);
    s += N(A, "A", 205) + N(B, "B", 335) + N(C, "C", 110) + N(O, "O", 225) + inAngle(A, B, C, 36, "α", "t-b t-acc") + inAngle(B, A, C, 36, "β", "t-b t-grn") + inAngle(C, A, B, 36, "γ", "t-b t-sky") + N(mix(O, D, 0.78), "R", 295, 13);
    s += E(B, C, A, "a", "t-b", 9, 4) + E(A, C, B, "b", "t-b", 9, 4) + E(A, B, C, "c", "t-b", 9, 4);
    add("sine-law", "g10.triangle-solving-sine-law", 0, "Триъгълник, описаната му окръжност и означенията",
      "Триъгълник ABC, вписан в окръжност с център O и радиус R. Страната a е срещу върха A и ъгъла α, страната b – срещу B и β, страната c – срещу C и γ.",
      "Всяка страна е срещу ъгъла със съответната гръцка буква: a срещу α.", s);
  })();

  (function () {
    var u = 38, A = [36, 116], V = sss(A, 3 * u, 5 * u, 7 * u), B = V[1], C = V[2], s = SVG(340, 176);
    s += angle(C, A, B, 26, ACC) + poly([A, B, C], "ln") + L(A, B, "ln-acc w4") + inAngle(C, A, B, 40, "120°", "t-b t-acc") + N(A, "A", 210) + N(B, "B", 330) + N(C, "C", 90) + E(A, C, B, "b = 5", "", 38) + E(C, B, A, "a = 3", "", 38) + T(169, 138, "c = 7", "t-b t-acc t-m");
    s += T(170, 168, "7² = 3² + 5² − 2 · 3 · 5 · cos 120°", "t-m");
    add("cosine-law", "g10.triangle-solving-cosine-law", 1, "Триъгълник със страни 3 и 5 и ъгъл 120° между тях",
      "Тъпоъгълен триъгълник ABC. Страните a = BC = 3 и b = AC = 5 сключват при C ъгъл 120°. Срещу него е най-дългата страна c = AB = 7. Отдолу пише 7² = 3² + 5² − 2 · 3 · 5 · cos 120°.",
      "Знаем две страни и ъгъла между тях – намираме третата.", s);
  })();

  (function () {
    var u = 12, V = sss([14, 124], 10 * u, 10 * u, 12 * u), A = V[0], B = V[1], C = V[2], M = mid(A, B), s = SVG(340, 176);
    s += poly([A, B, C], "ln") + L(C, M, "ln-acc") + tick(A, M) + tick(M, B) + dots([M]) + E(A, C, B, "10", "", 18) + E(B, C, A, "10", "", 18) + T(M[0] + 7, 90, "8", "t-b t-acc") + T(M[0], 144, "c = 12", "t-m") + N(C, "C", 90) + T(M[0], 168, "медиана m" + sub("c"), "t-b t-m");
    u = 22; V = sss([176, 124], 6 * u, 3 * u, 7 * u); A = V[0]; B = V[1]; C = V[2]; var K = bis(C, A, B);
    s += angle(C, A, K, 18, GRN) + angle(C, K, B, 18, GRN) + poly([A, B, C], "ln") + L(C, K, "ln-grn") + dots([K]) + E(A, C, B, "3", "", 8) + E(B, C, A, "6", "", 8) + T(K[0] + 12, 106, "8/3", "t-b t-grn") + T(mid(A, B)[0], 144, "c = 7", "t-m") + N(C, "C", 90) + T(mid(A, B)[0], 168, "ъглополовяща l" + sub("c"), "t-b t-m");
    add("median-bisector-length", "g10.triangle-solving-medians-bisectors", 1, "Медиана и ъглополовяща към страната c",
      "Два триъгълника. Вляво: бедрата са по 10, страната c е 12, а медианата от C дели c на две равни части и е 8. Вдясно: страните са 3 и 6, страната c е 7. Ъглополовящата от C дели ъгъла на два равни ъгъла и е дълга 8/3.",
      "И двете тръгват от върха C и стигат до страната c.", s);
  })();

  (function () {
    var u = 14, V = sss([170 - 7 * u, 0], 13 * u, 15 * u, 14 * u), R0 = 8.125 * u, dy = 130 - circum(V[0], V[1], V[2])[1], s = SVG(340, 262);
    V.forEach(function (p) { p[1] += dy; });
    var A = V[0], B = V[1], C = V[2], O = circum(A, B, C), I = incenter(A, B, C), K = foot(I, A, B);
    s += circ(O, R0, "ln-sky") + poly([A, B, C], "f-sky-soft ln") + circ(I, dist(I, K), "ln-acc") + L(O, at(O, R0, 180), "ln-sky ln-dash") + L(I, K, "ln-acc") + right(K, I, B, 8) + dots([O, I]);
    s += T(O[0] - 66, O[1] - 7, "R", "t-b t-sky t-m") + T(I[0] + 7, (I[1] + K[1]) / 2 + 8, "r = 4", "t-b t-acc") + E(A, B, C, "14", "t-b", 18) + E(B, C, A, "13", "t-b", 18, 4) + E(A, C, B, "15", "t-b", 18, 4) + N(O, "O", 110, 14) + N(I, "I", 30, 15);
    add("triangle-area", "g10.triangle-solving-area", 1, "Триъгълник 13, 14, 15 с вписаната и описаната му окръжност",
      "Триъгълник със страни 13, 14 и 15. Вътре е вписаната окръжност с център I и радиус r = 4, която се допира до страните. Отвън е описаната окръжност с център O и радиус R, която минава през трите върха.",
      "r е радиусът на вписаната, R – на описаната окръжност. S = p · r = 21 · 4 = 84.", s);
  })();

  // наклонена проекция: x надясно, y навътре, z нагоре
  function space(O, u, kx, ky) { return function (x, y, z) { return [O[0] + u * (x + kx * y), O[1] - u * (z + ky * y)]; }; }

  (function () {
    var p = space([46, 176], 116, 0.42, 0.3), s = SVG(340, 260);
    var A = p(0, 0, 0), B = p(1, 0, 0), C = p(1, 1, 0), D = p(0, 1, 0), A1 = p(0, 0, 1), B1 = p(1, 0, 1), C1 = p(1, 1, 1), D1 = p(0, 1, 1);
    s += L(D, A, "ln-thin ln-dash") + L(D, D1, "ln-thin ln-dash") + L(D, C, "ln-sky ln-dash") + L(B, C, "ln") + L(A, A1, "ln") + poly([A1, B1, C1, D1], "ln") + L(A, B, "ln-acc w4") + L(B, B1, "ln-grn w4") + L(C, C1, "ln-red w4") + dots([A, B, C, D, A1, B1, C1, D1]);
    s += N(A, "A", 225) + N(B, "B", 300) + N(C, "C", 340, 15) + N(D, "D", 145) + N(A1, "A₁", 170, 17) + N(B1, "B₁", 215, 17) + N(C1, "C₁", 30, 17) + N(D1, "D₁", 120, 16);
    s += T(244, 60, "AB и DC", "t-b t-sky") + T(244, 77, "успоредни", "t-s") + T(244, 108, "AB и BB₁", "t-b t-grn") + T(244, 125, "пресичат се", "t-s") + T(20, 222, "AB и CC₁", "t-b") + T(98, 222, "кръстосани: не се пресичат", "t-s") + T(98, 239, "и не са успоредни", "t-s");
    add("cube-lines", "g10.stereometry-lines-planes", 1, "Взаимно положение на прави в куба",
      "Куб ABCDA₁B₁C₁D₁ с долна основа ABCD. Невидимите ръбове са с пунктир. Отбелязани са четири ръба: AB отпред долу, DC отзад долу – успореден на AB, BB₁ – вертикален и пресича AB в точка B, CC₁ – вертикален отзад вдясно. AB и CC₁ са кръстосани: не се пресичат и не са успоредни.",
      "Правата AB спрямо три други ръба на куба.", s);
  })();

  (function () {
    var s = SVG(340, 326), u = 17, A = [64, 116], h = 10 * Math.cos(rad(30)) * u, H = [64 + h, 116], B = [H[0], 116 - 5 * u];
    s += poly([[12, 142], [262, 142], [322, 88], [72, 88]], "f-sky-soft ln-thin") + sector(A, 38, 0, 30, ACC) + right(H, A, B) + L(A, B, "ln-acc") + L(B, H, "ln-grn ln-dash") + L(A, H, "ln-sky") + dots([A, B, H]);
    s += N(A, "A", 200) + N(B, "B", 90) + E(A, B, H, "10", "t-b t-acc", 18) + T(H[0] + 8, 74, "5", "t-b t-grn") + T((A[0] + H[0]) / 2 + 10, 134, "проекция ≈ 8,66", "t-s t-m") + inAngle(A, H, B, 56, "30°") + T(170, 162, "ъгъл между права и равнина", "t-s t-m");
    // двустенен ъгъл 60°: ръбът E0E1 сочи навътре, двата перпендикуляра са в равнината на листа
    var f = 60, E0 = [140, 294], E1 = [92, 246], M = mid(E0, E1), w1 = [110, 0], w2 = [78 * Math.cos(rad(f)), -78 * Math.sin(rad(f))];
    var go = function (P, w) { return [P[0] + w[0], P[1] + w[1]]; }, P = go(M, w1), Q = go(M, w2);
    s += poly([E0, E1, go(E1, w1), go(E0, w1)], "f-sky-soft ln-thin") + poly([E0, E1, go(E1, w2), go(E0, w2)], ACC) + poly([E0, E1, go(E1, w2), go(E0, w2)], "ln-thin");
    s += sector(M, 24, 0, f, GRN) + L(E0, E1, "ln w4") + L(M, P, "ln-grn") + L(M, Q, "ln-grn") + dots([M]) + T(38, 290, "ръб", "t-b") + L([69, 285], [E0[0] - 14, E0[1] - 11], "ln-thin");
    s += T(170, 318, "линеен ъгъл на двустенен ъгъл", "t-s t-m");
    add("space-angles", "g10.stereometry-angles", 1, "Ъгъл между права и равнина и двустенен ъгъл",
      "Два чертежа. Горе: точка A е в равнината, отсечката AB = 10 излиза от нея под ъгъл 30°. Перпендикулярът от B до равнината е 5, а проекцията на AB в равнината е приблизително 8,66. Долу: две стени с общ ръб. От една точка на ръба във всяка стена е прекаран перпендикуляр към ръба. Ъгълът между двата перпендикуляра е линейният ъгъл.",
      "Ъгълът се мери между AB и проекцията ѝ; при две стени – между перпендикуляри към ръба.", s);
  })();

  (function () {
    var u = 13, H = [116, 146], M = [116, 146 - 8 * u], A = [116 + 6 * u, 146], s = SVG(340, 214), e = [0.7, -0.5], q = function (P, t) { return [P[0] + e[0] * t, P[1] + e[1] * t]; };
    s += poly([[14, 184], [258, 184], [326, 106], [82, 106]], "f-sky-soft ln-thin") + L(q(A, -44), q(A, 44), "ln-red") + right(H, A, M);
    // прав ъгъл между проекцията и правата в равнината (наклонена проекция)
    s += L(q(A, 14), [q(A, 14)[0] - 11, q(A, 14)[1]], "ln-thin") + L([q(A, 14)[0] - 11, q(A, 14)[1]], [A[0] - 11, A[1]], "ln-thin");
    s += L(M, H, "ln-grn") + L(H, A, "ln-sky") + L(M, A, "ln-acc") + dots([M, H, A]) + N(M, "M", 90) + T(H[0] - 8, 98, "8", "t-b t-grn t-e") + T((M[0] + A[0]) / 2 + 9, 92, "10", "t-b t-acc") + T(148, 164, "6", "t-b t-sky t-m");
    s += T(252, 62, "права в", "t-s") + T(252, 78, "равнината", "t-s") + L([262, 84], [229, 119], "ln-thin") + T(170, 206, "10² = 8² + 6²", "t-b t-m");
    add("projection", "g10.stereometry-projection", 1, "Перпендикуляр, наклонена и проекция",
      "Равнина, а над нея точка M. Перпендикулярът от M до равнината е 8. Наклонената от M до друга точка на равнината е 10, а проекцията ѝ в равнината е 6. Трите отсечки образуват правоъгълен триъгълник: 10² = 8² + 6². През края на наклонената минава права в равнината, която е перпендикулярна на проекцията, затова е перпендикулярна и на наклонената.",
      "Перпендикулярът и проекцията са катети, наклонената е хипотенуза.", s);
  })();

  (function () {
    var p = space([92, 206], 15, 0.55, 0.4), v = function (x, y, z) { return p(x, y, z); }, s = SVG(340, 236);
    var A = v(0, 0, 0), B = v(4, 0, 0), C = v(4, 3, 0), D = v(0, 3, 0), A1 = v(0, 0, 12), B1 = v(4, 0, 12), C1 = v(4, 3, 12), D1 = v(0, 3, 12);
    s += poly([A, B, B1, A1], "f-sky-soft") + poly([B, C, C1, B1], SKY) + poly([A1, B1, C1, D1], SKY) + L(D, A, "ln ln-dash w1") + L(D, C, "ln ln-dash w1") + L(D, D1, "ln ln-dash w1") + L(A, C1, "ln-acc ln-dash");
    s += poly([A, B, B1, A1], "ln") + poly([B, C, C1, B1], "ln") + poly([A1, B1, C1, D1], "ln") + dots([A, C1]);
    s += T((A[0] + B[0]) / 2, A[1] + 20, "4", "t-b t-m") + T((B[0] + C[0]) / 2 + 10, (B[1] + C[1]) / 2 + 13, "3", "t-b t-m") + T(C[0] + 9, 110, "12", "t-b");
    s += T(216, 60, "диагонал", "t") + T(216, 82, "d² = 3² + 4² + 12²", "t-s") + T(216, 104, "d = 13", "t-b t-acc") + T(216, 140, "обем", "t") + T(216, 162, "V = 3 · 4 · 12 = 144", "t-s t-b");
    add("cuboid", "g10.stereometry-prism", 1, "Правоъгълен паралелепипед 3 × 4 × 12",
      "Правоъгълен паралелепипед с ръбове 4 и 3 на основата и височина 12. Невидимите ръбове са с пунктир. Диагоналът d свързва долния преден ляв връх с горния заден десен връх и минава през вътрешността. Вдясно пише d² = 3² + 4² + 12², d = 13 и V = 3 · 4 · 12 = 144.",
      "Диагоналът минава през вътрешността на тялото, а не по стена.", s);
  })();

  (function () {
    var u = 20, q = 0.275, O = [118, 122], K = [118, 122 - 3 * u * Math.sqrt(1 - q * q)], P = [118 + 4 * u, K[1]], s = SVG(340, 236);
    function ell(c, rx, ry, cl) { return '<path class="' + cl + ' ln-dash" d="M' + R(c[0] - rx) + " " + R(c[1]) + " A" + rx + " " + ry + " 0 0 1 " + R(c[0] + rx) + " " + R(c[1]) + '"/><path class="' + cl + '" d="M' + R(c[0] - rx) + " " + R(c[1]) + " A" + rx + " " + ry + " 0 0 0 " + R(c[0] + rx) + " " + R(c[1]) + '"/>'; }
    s += circ(O, 5 * u, "f-sky-soft ln") + '<ellipse class="' + ACC + '" cx="118" cy="' + R(K[1]) + '" rx="' + 4 * u + '" ry="' + 4 * u * q + '"/>' + ell(K, 4 * u, 4 * u * q, "ln-acc");
    s += right(K, P, O, 9) + L(O, K, "ln-grn") + L(K, P, "ln-acc") + L(O, P, "ln") + dots([O, K, P]) + N(O, "O", 235);
    s += T(110, 104, "3", "t-b t-grn t-e") + T(167, 104, "5", "t-b") + T(152, K[1] - 5, "4", "t-b t-acc t-m");
    s += T(234, 60, "R = 5", "t-b") + T(234, 84, "d = 3", "t-b t-grn") + T(234, 108, "r = 4", "t-b t-acc") + T(234, 146, "r² = R² − d²", "t") + T(234, 170, "16 = 25 − 9", "t");
    add("sphere-section", "g10.stereometry-sphere", 1, "Сечение на кълбо с равнина",
      "Кълбо с център O и радиус R = 5. Равнина на разстояние d = 3 над центъра го пресича в кръг с радиус r = 4. Отсечките d, r и R образуват правоъгълен триъгълник с прав ъгъл в центъра на сечението. Вдясно пише r² = R² − d², 16 = 25 − 9.",
      "Радиусът на кълбото е хипотенуза, а d и r са катети.", s);
  })();

  /* ================= 11. клас ================= */

  (function () {
    var g = { u: 46, ox: 160, oy: 148, x: [-2.5, 2.5], y: [-2.6, 2.6], grid: 1, noO: 1 }, s = SVG(340, 290) + DEFS + axes(g), c = [], i, t;
    for (i = 0; i <= 80; i++) { t = -1.36 + 2.72 * i / 80; c.push(g.P(t * t * t, t)); }
    s += L(g.P(-2.4, -2.4), g.P(2.4, 2.4), "ln-thin ln-dash") + plot(g, function (x) { return x * x * x; }, -1.36, 1.36, "ln-acc") + line(c, "ln-sky") + dots([g.P(1, 1), g.P(-1, -1), g.P(0, 0)]);
    s += T(g.X(1.36) - 12, g.Y(2.3), "y = x³", "t-b t-acc t-e") + T(g.X(1.7), g.Y(0.75) + 5, "y = ∛x", "t-b t-sky") + T(g.X(0) + 13, g.Y(0) + 18, "O", "t-b t-m") + T(g.X(2.4) + 2, g.Y(2.4) + 14, "y = x", "t-b") + T(g.X(0) + 6, g.Y(1) - 10, "(1; 1)", "t-s") + T(g.X(-1) - 6, g.Y(-1) - 9, "(−1; −1)", "t-s t-e");
    add("power-graphs", "g11.powers-logs-power-graphs", 0, "Графиките на y = x, y = x³ и y = ∛x",
      "Координатна система с три графики през началото O и точките (1; 1) и (−1; −1). Правата y = x е с пунктир. Графиката на y = x³ става все по-стръмна надясно от 1. Графиката на y = ∛x става все по-полегата. Двете криви са огледални една на друга спрямо правата y = x.",
      "Ако сгънеш листа по правата y = x, двете криви съвпадат.", s);
  })();

  (function () {
    var g = { u: 40, ox: 166, oy: 222, x: [-3, 3], y: [0, 4.6], grid: 1, unit: 0 }, s = SVG(340, 250) + DEFS + axes(g), k = Math.log(4.6) / Math.LN2;
    s += plot(g, function (x) { return Math.pow(2, x); }, -3, k, "ln-acc") + plot(g, function (x) { return Math.pow(0.5, x); }, -k, 3, "ln-sky") + dot(g.P(0, 1), 5);
    s += T(g.X(0) - 17, g.Y(1) + 5, "(0; 1)", "t-b t-s t-e") + T(g.X(2.3), g.Y(3.4), "y = 2" + sup("x"), "t-b t-acc") + T(g.X(-2.15), g.Y(3.4), "y = (½)" + sup("x"), "t-b t-sky t-e") + T(g.X(1), g.Y(0) + 17, "1", "t-s t-m");
    add("exponential", "g11.powers-logs-exponential-function", 0, "Растяща и намаляваща показателна функция",
      "Координатна система с две криви над оста Ox. Кривата y = 2 на степен x расте надясно. Кривата y = ½ на степен x намалява надясно. И двете минават през точката (0; 1) и никога не стигат до оста Ox.",
      "При a > 1 функцията расте, при 0 < a < 1 намалява.", s);
  })();

  (function () {
    var g = { u: 33, ox: 32, oy: 136, x: [0, 8.3], y: [-3, 3.4], grid: 1 }, s = SVG(340, 256) + DEFS + axes(g), l = function (x) { return Math.log(x) / Math.LN2; };
    var c = [], d = [], i, t; for (i = 0; i <= 80; i++) { t = -3 + 6.05 * i / 80; c.push(g.P(Math.pow(2, t), t)); d.push(g.P(Math.pow(2, t), -t)); }
    s += line(d, "ln-sky") + line(c, "ln-acc") + dot(g.P(1, 0), 5) + dot(g.P(2, 1), 4) + dot(g.P(8, 3), 5) + L(g.P(8, 3), g.P(8, 0), "ln-thin ln-dash") + L(g.P(0, 3), g.P(8, 3), "ln-thin ln-dash");
    s += T(g.X(1) + 18, g.Y(0) - 5, "(1; 0)", "t-b t-s") + T(g.X(8), g.Y(0) + 18, "8", "t-b t-m") + T(g.X(0) - 7, g.Y(3) + 5, "3", "t-b t-e") + T(g.X(4.6), g.Y(1.45), "y = log" + sub("2") + '<tspan dy="-4"> x</tspan>', "t-b t-acc") + T(g.X(4.6), g.Y(-1.35), "y = log" + sub("0,5") + '<tspan dy="-4"> x</tspan>', "t-b t-sky");
    add("logarithm", "g11.powers-logs-logarithm", 1, "Графиките на логаритмичната функция при основи 2 и 0,5",
      "Координатна система с две криви вдясно от оста Oy. Логаритъм при основа 2 от x расте и минава през (1; 0), (2; 1) и (8; 3): пунктири показват, че логаритъм при основа 2 от 8 е 3. Логаритъм при основа 0,5 от x намалява. И двете криви минават през (1; 0). Вляво от оста Oy няма графика.",
      "При основа, по-голяма от 1, расте; при основа между 0 и 1 намалява.", s);
  })();

  (function () {
    var A = [40, 146], B = [236, 146], D = at(A, 122, 58), C = [D[0] + 196, D[1]], s = SVG(340, 214), O = mid(A, C);
    s += angle(A, B, D, 28, ACC) + poly([A, B, C, D], "ln") + L(B, D, "ln-sky") + L(A, C, "ln-grn") + N(A, "α", 40, 44, "t-b t-acc") + E(A, B, O, "a", "t-b", 9) + E(A, D, O, "b", "t-b", 9);
    s += T(O[0] + 48, O[1] + 26, "d₁", "t-b t-sky") + T(O[0] + 46, O[1] - 32, "d₂", "t-b t-grn");
    s += T(170, 186, "S = a · b · sin α", "t-b t-m") + T(170, 208, "d₁² + d₂² = 2(a² + b²)", "t-m");
    add("parallelogram-solve", "g11.plane-figures-parallelogram", 0, "Успоредник със страни a и b, ъгъл α и диагонали d₁ и d₂",
      "Успоредник с долна страна a и лява страна b, които сключват остър ъгъл α. По-късият диагонал d₁ е срещу ъгъла α. По-дългият диагонал d₂ излиза от върха на ъгъла α. Отдолу пише S = a · b · sin α и d₁² + d₂² = 2(a² + b²).",
      "d₁ е срещу острия ъгъл α, а d₂ излиза от неговия връх.", s);
  })();

  (function () {
    var u = 27, y = 128, A = [35, y], B = [35 + 10 * u, y], D = [35 + 3 * u, y - 3 * u], C = [35 + 7 * u, y - 3 * u], H = [D[0], y], K = [C[0], y], s = SVG(340, 188);
    s += angle(A, B, D, 28, ACC) + right(H, B, D) + poly([A, B, C, D], "ln") + L(D, H, "ln-acc") + L(C, K, "ln-acc ln-dash") + tick(A, D) + tick(B, C) + inAngle(A, B, D, 43, "45°");
    s += T(170, y - 3 * u - 9, "b = 4", "t-b t-m") + T(H[0] + 8, y - 38, "h = 3", "t-b t-acc") + T(35 + 1.5 * u, y + 20, "3", "t-m") + T(170, y + 20, "4", "t-m") + T(35 + 8.5 * u, y + 20, "3", "t-m") + T(170, 176, "a = 10 = 3 + 4 + 3", "t-b t-m");
    add("trapezoid-solve", "g11.plane-figures-trapezoid", 1, "Равнобедрен трапец с основи 10 и 4 и ъгъл 45°",
      "Равнобедрен трапец с долна основа a = 10 и горна основа b = 4. Ъгълът при долната основа е 45°. Височината h = 3 отсича от долната основа отсечка 3. Двете височини делят долната основа на 3, 4 и 3.",
      "При 45° височината е равна на отсечката до нея: h = 3.", s);
  })();

  (function () {
    var u = 27, X = [150, 92], f = 30, A = at(X, 3.4 * u, 180), C = at(X, 4.6 * u, 0), B = at(X, 2.8 * u, f + 180), D = at(X, 3.2 * u, f), s = SVG(340, 186);
    // d₂ = 8 (хоризонталният), d₁ = 6
    s += sector(X, 34, 0, f, ACC) + L(A, C, "ln-sky") + L(B, D, "ln-grn") + poly([A, B, C, D], "ln") + dots([X]) + inAngle(X, C, D, 53, "30°") + T(C[0] + 8, C[1] + 5, "d₂ = 8", "t-b t-sky") + T(D[0], D[1] - 11, "d₁ = 6", "t-b t-grn t-m");
    s += T(170, 172, "S = ½ · 6 · 8 · sin 30° = 12", "t-b t-m");
    add("quadrilateral-diagonals", "g11.plane-figures-quadrilateral", 1, "Четириъгълник с диагонали 6 и 8 и ъгъл 30° между тях",
      "Изпъкнал четириъгълник с двата си диагонала: d₁ = 6 и d₂ = 8. Те се пресичат под ъгъл 30°. Отдолу пише S = ½ · 6 · 8 · sin 30° = 12.",
      "За лицето стигат двата диагонала и ъгълът между тях.", s);
  })();

  (function () {
    var O = [128, 112], r = 92, V = [0, 60, 120, 180, 240, 300].map(function (a) { return at(O, r, a); }), M = mid(V[4], V[5]), s = SVG(340, 224), i;
    s += circ(O, r, "ln-sky") + poly([O, V[4], V[5]], ACC) + poly(V, "ln");
    for (i = 0; i < 6; i++) s += L(O, V[i], i === 0 ? "ln-sky" : "ln-thin");
    s += L(O, M, "ln-grn") + right(M, V[5], O, 9) + dots(V.concat([O])) + T(182, 129, "R", "t-b t-sky t-m") + T(121, 160, "r", "t-b t-grn t-e") + T(106, 187, "a", "t-b t-m");
    s += arc(O, 20, 0, 60, "ln-thin") + inAngle(O, V[0], V[1], 35, "60°", "t-b t-s") + T(234, 66, "a = 2", "t-b") + T(234, 90, "R = a = 2", "t-b t-sky") + T(234, 114, "r = √3", "t-b t-grn") + T(234, 150, "S = 6 · √3", "t") + T(234, 172, "≈ 10,4", "t");
    add("regular-hexagon", "g11.plane-figures-regular-polygon", 1, "Правилен шестоъгълник със страна 2",
      "Правилен шестоъгълник, вписан в окръжност с център O. Отсечките от O до върховете го делят на 6 равностранни триъгълника, като един е оцветен. Радиусът R на описаната окръжност е 2, колкото страната a. Радиусът r на вписаната окръжност е перпендикулярен на страната и е √3. Ъгълът между два съседни радиуса е 60°. S = 6 · √3 ≈ 10,4.",
      "Шестте триъгълника са равностранни, затова R = a.", s);
  })();

  // окръжност с оси: център O, радиус r
  function unit(O, r, e) {
    return L([O[0] - r - e, O[1]], [O[0] + r + e, O[1]], "ln w1", ' marker-end="url(#n)"') + L([O[0], O[1] + r + e], [O[0], O[1] - r - e], "ln w1", ' marker-end="url(#n)"') + circ(O, r, "ln");
  }

  (function () {
    var O = [80, 92], r = 58, s = SVG(340, 192) + DEFS, w = 180 / Math.PI, a = at(O, r, w), Q = [256, 92];
    s += sector(O, 20, 0, w, ACC) + circ(O, r, "ln") + L(O, at(O, r, 0), "ln-acc") + L(O, a, "ln-acc") + arc(O, r, 0, w, "ln-acc w5") + dots([O, a, at(O, r, 0)]);
    s += T(O[0] + 30, O[1] + 18, "r", "t-b t-acc t-m") + N(O, "r", w / 2, r + 13, "t-b t-acc") + T(80, 180, "1 радиан", "t-m");
    s += unit(Q, r, 16);
    [[45, "I", "sin +", "cos +"], [135, "II", "sin +", "cos −"], [225, "III", "sin −", "cos −"], [315, "IV", "sin −", "cos +"]].forEach(function (q) {
      var c = [Q[0] + (Math.cos(rad(q[0])) > 0 ? 22 : -22), Q[1] + (Math.sin(rad(q[0])) > 0 ? -24 : 22)];
      s += T(c[0], c[1] - 2, q[2], "t-s t-m") + T(c[0], c[1] + 14, q[3], "t-s t-m");
      s += T(Q[0] + (Math.cos(rad(q[0])) > 0 ? 58 : -58), Q[1] + (Math.sin(rad(q[0])) > 0 ? -48 : 60), q[1], "t-b t-m");
    });
    s += T(256, 187, "квадранти", "t-m");
    add("radian", "g11.trig-radian", 0, "Радиан и знаци на синус и косинус в квадрантите",
      "Два чертежа. Вляво: централен ъгъл 1 радиан – дъгата между раменете му е дълга колкото радиуса r. Вдясно: окръжност, разделена от осите на четири квадранта. I квадрант: синус плюс, косинус плюс. II: синус плюс, косинус минус. III: синус минус, косинус минус. IV: синус минус, косинус плюс.",
      "Ъгълът е 1 радиан, когато дъгата е дълга колкото радиуса.", s);
  })();

  (function () {
    var O = [170, 126], r = 90, s = SVG(340, 246) + DEFS, P = [O[0] - 0.8 * r, O[1] - 0.6 * r], a = ang(O, P), K = [P[0], O[1]];
    s += sector(O, 26, 0, a, ACC) + unit(O, r, 22) + right(K, O, P, 9) + L(P, K, "ln-grn w4") + L(O, K, "ln-sky w4") + L(O, P, "ln-acc") + dots([P, O]);
    s += T(P[0] - 14, P[1] - 5, "P", "t-b t-m") + T(O[0] + 24, O[1] - 26, "α", "t-b t-acc t-m") + T(P[0] + 8, O[1] - 13, "3/5", "t-b t-grn") + T((P[0] + O[0]) / 2, O[1] + 19, "−4/5", "t-b t-sky t-m") + T(143, 86, "1", "t-b t-acc t-m") + T(294, 146, "x", "t-b t-m") + T(184, 22, "y", "t-b t-m");
    add("second-quadrant", "g11.trig-identities", 1, "sin α = 3/5 във II квадрант",
      "Единична окръжност с координатни оси. Радиусът с дължина 1 сключва с положителната посока на оста Ox тъп ъгъл α и краят му P е във II квадрант. Ординатата на P е sin α = 3/5, а абсцисата е cos α = −4/5, защото P е вляво от оста Oy.",
      "Във II квадрант точката е вляво от оста Oy, затова cos α < 0.", s);
  })();

  (function () {
    var O = [140, 118], r = 90, f = 40, s = SVG(340, 236) + DEFS, P = at(O, r, f), Q = at(O, r, -f), K = [P[0], O[1]];
    s += sector(O, 30, 0, f, ACC) + sector(O, 30, -f, 0, GRN) + unit(O, r, 18) + L(O, P, "ln-acc") + L(O, Q, "ln-grn") + L(P, K, "ln-acc ln-dash") + L(K, Q, "ln-grn ln-dash") + L(O, K, "ln-sky w4") + dots([P, Q]);
    s += inAngle(O, P, K, 43, "α", "t-b t-acc") + inAngle(O, K, Q, 45, "−α", "t-b t-grn") + T(P[0] + 10, P[1] - 4, "(cos α; sin α)", "t-s t-b t-acc") + T(Q[0] + 10, Q[1] + 14, "(cos α; −sin α)", "t-s t-b t-grn") + T(262, 112, "x", "t-b t-m") + T(154, 16, "y", "t-b t-m");
    add("parity", "g11.trig-parity-period", 0, "Ъглите α и −α върху единичната окръжност",
      "Единична окръжност. Ъгълът α се мери нагоре от оста Ox, а ъгълът −α – надолу. Крайните точки на двата радиуса са една под друга, симетрични спрямо оста Ox. Абсцисите им са равни: cos(−α) = cos α. Ординатите им са противоположни: sin(−α) = −sin α.",
      "Двете точки имат равни абсциси и противоположни ординати.", s);
  })();

  (function () {
    var k = 0.75, X = function (d) { return 34 + k * d; }, s = SVG(340, 372) + DEFS, A = 46, y1 = 76, y2 = 262, d, S = [], C = [];
    s += L([14, y1], [330, y1], "ln", ' marker-end="url(#n)"') + L([34, 140], [34, 12], "ln", ' marker-end="url(#n)"') + T(326, y1 + 18, "x", "t-b t-m") + T(47, 20, "y", "t-b t-m");
    s += L([34, y1 - A], [X(370), y1 - A], "ln-thin ln-dash", ' opacity="0.6"') + L([34, y1 + A], [X(370), y1 + A], "ln-thin ln-dash", ' opacity="0.6"') + T(26, y1 - A + 5, "1", "t-s t-e") + T(26, y1 + A + 5, "−1", "t-s t-e");
    for (d = 0; d <= 370; d += 5) { S.push([X(d), y1 - A * Math.sin(rad(d))]); C.push([X(d), y1 - A * Math.cos(rad(d))]); }
    s += line(C, "ln-sky") + line(S, "ln-acc");
    [90, 180, 270, 360].forEach(function (q) { s += L([X(q), y1 - 4], [X(q), y1 + 4], "ln") + L([X(q), y2 - 4], [X(q), y2 + 4], "ln"); });
    s += T(X(90) - 4, y1 + 18, "90°", "t-s t-e") + T(X(180) - 4, y1 + 18, "180°", "t-s t-e") + T(X(270) - 5, y1 - 8, "270°", "t-s t-e") + T(X(360) - 5, y1 - 8, "360°", "t-s t-e");
    s += key(70, 160, "ln-acc", "y = sin x", "t-b t-acc") + key(200, 160, "ln-sky", "y = cos x", "t-b t-sky");
    s += L([14, y2], [330, y2], "ln", ' marker-end="url(#n)"') + L([34, 344], [34, 182], "ln", ' marker-end="url(#n)"') + T(326, y2 + 18, "x", "t-b t-m") + T(47, 190, "y", "t-b t-m");
    s += L([X(90), 190], [X(90), 340], "ln-thin ln-dash") + L([X(270), 190], [X(270), 340], "ln-thin ln-dash");
    [[0, 72], [108, 252], [288, 370]].forEach(function (e) { for (var p = [], i = 0; i <= 60; i++) { d = e[0] + (e[1] - e[0]) * i / 60; p.push([X(d), y2 - 23 * Math.tan(rad(d))]); } s += line(p, "ln-grn"); });
    s += T(X(90) + 5, y2 + 18, "90°", "t-s") + T(X(180) + 6, y2 + 18, "180°", "t-s") + T(X(270) + 5, y2 + 18, "270°", "t-s") + T(170, 366, "y = tg x", "t-b t-grn t-m");
    add("trig-graphs", "g11.trig-graphs", 0, "Графиките на y = sin x, y = cos x и y = tg x",
      "Два чертежа. Горе: синусът започва от 0, стига 1 при 90°, минава през 0 при 180°, стига −1 при 270° и се връща в 0 при 360°. Косинусът започва от 1, минава през 0 при 90°, стига −1 при 180°, 0 при 270° и 1 при 360°. Долу: тангенсът расте във всяка своя част, минава през 0 при 0°, 180° и 360°. При 90° и 270° не е дефиниран – там има пунктирани вертикални линии.",
      "Синусът и косинусът са между −1 и 1, а тангенсът приема всички стойности.", s);
  })();

  (function () {
    var s = SVG(340, 86), X = function (n) { return 30 + 28 * n; }, i;
    s += L([X(0), 40], [X(10), 40], "ln w3") + L([X(2), 40], [X(5), 40], "ln-acc w5") + dots([[X(2), 40], [X(5), 40]]);
    for (i = 0; i <= 10; i++) s += L([X(i), 34], [X(i), 46], "ln") + (i === 0 || i === 2 || i === 5 || i === 10 ? T(X(i), 64, String(i), "t-b t-m") : "");
    s += T(X(3.5), 24, "l = 3", "t-b t-acc t-m") + T(X(7.5), 24, "L = 10", "t-b t-m");
    add("probability-line", "g11.probability-geometric-line", 1, "Интервалът [2; 5] в [0; 10]",
      "Отсечка от 0 до 10 с деления през 1. Частта от 2 до 5 е оцветена и има дължина l = 3. Цялата отсечка има дължина L = 10.",
      "Оцветената част е 3 от 10 равни части.", s);
  })();

  (function () {
    var s = SVG(340, 196), O = [88, 82], r = 66, Q = [250, 82];
    s += circ(O, r, "f-sky-soft ln") + circ(O, r / 2, ACC) + circ(O, r / 2, "ln-acc") + L(O, at(O, r, 0), "ln ln-dash") + L(O, at(O, r / 2, 125), "ln-acc") + dots([O]) + T(134, 76, "10", "t-b t-m") + T(94, 66, "5", "t-b t-acc") + T(88, 172, "P = 25π/100π = 1/4", "t-s t-b t-m");
    s += rect(Q[0] - r, Q[1] - r, 2 * r, 2 * r, "f-sky-soft ln") + circ(Q, r, ACC) + circ(Q, r, "ln-acc") + L(Q, at(Q, r, 0), "ln ln-dash") + dots([Q]) + T(283, 76, "5", "t-b t-m") + T(250, 164, "10", "t-b t-m") + T(250, 188, "P = 25π/100 = π/4", "t-s t-b t-m");
    add("probability-area", "g11.probability-geometric-plane", 1, "Вероятност като отношение на лица",
      "Два чертежа. Вляво: мишена – кръг с радиус 10, а в средата му оцветен кръг с радиус 5; P = 25π/100π = 1/4. Вдясно: квадрат със страна 10 и вписан в него оцветен кръг с радиус 5; P = 25π/100 = π/4.",
      "Вероятността е лицето на оцветената част, разделено на цялото лице.", s);
  })();

  /* ================= 12. клас ================= */

  (function () {
    var s = SVG(340, 256) + DEFS, X = function (n) { return 34 + 50 * n; }, c = [2, 3, 4, 1], u = 42, y = 206, i;
    for (i = 1; i <= 4; i++) s += L([34, y - u * i], [290, y - u * i], "ln-thin", ' opacity="0.4"') + T(26, y - u * i + 5, String(i), "t-s t-e");
    c.forEach(function (f, k) { s += rect(X(k + 0.5), y - u * f, 50, u * f, "f-sky-soft ln"); });
    s += line(c.map(function (f, k) { return [X(k + 1), y - u * f]; }), "ln-acc");
    c.forEach(function (f, k) { s += dot([X(k + 1), y - u * f], 4.5, "f-acc"); });
    s += L([34, y], [308, y], "ln", ' marker-end="url(#n)"') + L([34, y], [34, 16], "ln", ' marker-end="url(#n)"') + T(46, 20, "честота", "t-s");
    for (i = 1; i <= 5; i++) s += T(X(i - 0.5), y + 18, String(i * 10), "t-s t-m");
    s += rect(70, 235, 14, 14, "f-sky-soft ln") + T(92, 247, "хистограма", "t-s") + L([190, 242], [214, 242], "ln-acc") + dot([202, 242], 4, "f-acc") + T(222, 247, "полигон", "t-s");
    add("histogram", "g12.statistics-grouping", 1, "Хистограма и полигон на честотите 2, 3, 4, 1",
      "Хистограма с четири правоъгълника, долепени един до друг. Над интервала от 10 до 20 височината е 2, от 20 до 30 е 3, от 30 до 40 е 4 и от 40 до 50 е 1. Полигонът е начупена линия, която свързва средите на горните страни на правоъгълниците.",
      "Полигонът минава през средите на горните страни.", s);
  })();

  (function () {
    var s = SVG(340, 196) + DEFS, r = 56, O = [92, 88], Q = [264, 88], P = at(O, r, 30), K = at(O, r, 150), M = at(Q, r, 120), W = at(Q, r, 240);
    s += unit(O, r, 16) + L([O[0] - r - 12, P[1]], [O[0] + r + 12, P[1]], "ln-grn ln-dash") + L(O, P, "ln-acc") + L(O, K, "ln-acc") + dot(P, 5) + dot(K, 5) + T(P[0] + 5, P[1] - 7, "30°", "t-b") + T(K[0] - 5, K[1] - 7, "150°", "t-b t-e") + T(O[0] + 7, P[1] - 6, "½", "t-b t-grn") + T(92, 188, "sin x = 1/2", "t-b t-m");
    s += unit(Q, r, 16) + L([M[0], 14], [M[0], 162], "ln-grn ln-dash") + L(Q, M, "ln-acc") + L(Q, W, "ln-acc") + dot(M, 5) + dot(W, 5) + T(M[0] - 9, M[1] - 6, "120°", "t-b t-e") + T(W[0] - 9, W[1] + 17, "240°", "t-b t-e") + T(M[0] - 4, Q[1] - 6, "−½", "t-s t-b t-grn t-e") + T(264, 188, "cos x = −1/2", "t-b t-m");
    add("equation-sin-cos", "g12.equations-trig-sin-cos", 1, "Решенията на sin x = 1/2 и cos x = −1/2 върху окръжността",
      "Две единични окръжности. Вляво: хоризонталната права на височина ½ пресича окръжността в две точки – при 30° и 150°. Вдясно: вертикалната права през −½ пресича окръжността в две точки – при 120° и 240°.",
      "Синусът се чете по вертикалната ос, косинусът – по хоризонталната.", s);
  })();

  (function () {
    var O = [140, 122], r = 82, s = SVG(340, 244) + DEFS, P = at(O, r, 45), Q = at(O, r, 225), K = [O[0] + r, O[1] - r];
    s += sector(O, 26, 0, 45, ACC) + unit(O, r, 22) + L([O[0] + r, 226], [O[0] + r, 14], "ln-grn") + L(at(O, r + 18, 225), mix(O, K, 1.12), "ln-acc") + dot(P, 5) + dot(Q, 5) + dot(K, 5, "f-grn") + right([O[0] + r, O[1]], O, K, 8);
    s += N(O, "45°", 64, r + 20) + T(Q[0] - 13, Q[1] + 1, "225°", "t-b t-e") + T(K[0] + 11, K[1] + 12, "tg x = 1", "t-b t-grn") + T(238, O[1] + 18, "1", "t-s") + T(153, O[1] + 18, "O", "t-b t-m");
    add("equation-tan", "g12.equations-trig-tan", 1, "Решенията на tg x = 1 върху окръжността",
      "Единична окръжност и вертикална допирателна към нея отдясно – оста на тангенсите. На нея на височина 1 е отбелязана точка. Правата през тази точка и центъра O пресича окръжността в две срещуположни точки: при 45° и 225°.",
      "Двете точки са на една права през O, затова периодът е 180°.", s);
  })();

  (function () {
    var u = 21, s = SVG(340, 186), y = 126, h = 4 * u * Math.sin(rad(60));
    [[12, 60], [196, 120]].forEach(function (p, k) {
      var C = [p[0], y], B = [p[0] + 6 * u, y], A = at(C, 4 * u, p[1]), H = [A[0], y];
      s += poly([A, B, C], "f-sky-soft") + angle(C, B, A, 17, ACC) + (k ? L(H, C, "ln-thin ln-dash") : "") + L(A, H, "ln-grn ln-dash") + right(H, k ? C : B, A, 8) + poly([A, B, C], "ln");
      s += inAngle(C, B, A, k ? 34 : 31, p[1] + "°", "t-b t-s") + T(mid(C, B)[0], y + 20, "6", "t-m") + (k ? T(mid(A, C)[0] + 9, mid(A, C)[1] + 2, "4", "t") : E(A, C, B, "4", "", 8));
    });
    s += T(170, 176, "S = 6√3 и в двата случая", "t-b t-m");
    add("two-angles", "g12.equations-trig-geometry", 1, "Два триъгълника със страни 4 и 6 и лице 6√3",
      "Два триъгълника с основа 6 и втора страна 4. В левия ъгълът между тях е 60°, в десния е 120°. Височините към основата, с пунктир, са равни, затова и лицата са равни: S = 6√3.",
      "Основите и височините са равни, затова и двата ъгъла са решение.", s);
  })();

  (function () {
    var s = SVG(340, 176) + DEFS, X = function (n) { return 98 + 25 * n; }, y = 58, n;
    s += L([X(-3), y], [X(9) + 12, y], "ln", ' marker-end="url(#n)"') + dots([[X(3), y]]);
    [[-2, 3], [3, 8]].forEach(function (e) { s += '<path class="ln-acc" d="M' + X(e[0]) + " " + (y - 8) + " Q" + X((e[0] + e[1]) / 2) + " " + (y - 38) + " " + X(e[1]) + " " + (y - 8) + '"/>' + T(X((e[0] + e[1]) / 2), y - 30, "5", "t-b t-acc t-m"); });
    s += dot([X(-2), y], 5, "f-grn") + dot([X(8), y], 5, "f-grn") + T(X(-2), y + 20, "−2", "t-b t-m") + T(X(3), y + 20, "3", "t-b t-m") + T(X(8), y + 20, "8", "t-b t-m") + T(170, 106, "|x − 3| = 5", "t-b t-m");
    s = s.replace('viewBox="0 0 340 176"', 'viewBox="0 0 340 114"');
    add("modulus-equation", "g12.equations-modulus", 1, "Решенията на |x − 3| = 5 на числовата ос",
      "Числова ос с точки −2, 3 и 8. От 3 до −2 разстоянието е 5, от 3 до 8 също е 5. Отдолу пише |x − 3| = 5.",
      "Модулът е разстояние: решенията са на 5 единици от 3.", s);
  })();

  (function () {
    var s = SVG(340, 196) + DEFS, X = function (n) { return 158 + 23 * n; };
    function ax(y) { return L([X(-6) - 6, y], [X(6) + 24, y], "ln", ' marker-end="url(#n)"'); }
    s += ax(42) + L([X(-1), 42], [X(5), 42], "ln-acc w5") + dots([[X(2), 42]]);
    [-1, 5].forEach(function (n) { s += circ([X(n), 42], 5, "ln f-white") + T(X(n), 64, minus(n), "t-b t-m"); });
    s += T(X(2), 64, "2", "t-m") + T(X(0.5), 30, "3", "t-acc t-b t-m") + T(X(3.5), 30, "3", "t-acc t-b t-m") + T(170, 86, "|x − 2| &lt; 3", "t-b t-m");
    s += ax(142) + L([X(-6) - 6, 142], [X(-4), 142], "ln-acc w5") + L([X(4), 142], [X(6) + 12, 142], "ln-acc w5") + dots([[X(0), 142]]);
    [-4, 4].forEach(function (n) { s += dot([X(n), 142], 5.5) + T(X(n), 164, minus(n), "t-b t-m"); });
    s += T(X(0), 164, "0", "t-m") + T(X(-2), 130, "4", "t-m") + T(X(2), 130, "4", "t-m") + T(170, 188, "|x| ≥ 4", "t-b t-m");
    add("modulus-inequality", "g12.inequalities-modulus", 1, "Решенията на |x − 2| < 3 и |x| ≥ 4 на числовата ос",
      "Две числови оси. Горе, |x − 2| < 3: оцветена е частта между −1 и 5, краищата са празни точки, а средата е 2 – на разстояние 3 от всеки край. Долу, |x| ≥ 4: оцветени са частите наляво от −4 и надясно от 4, краищата са плътни точки.",
      "По-малко от 3 – близо до 2. Поне 4 – далеч от 0.", s);
  })();

  (function () {
    var g = { u: 40, v: 25, ox: 60, oy: 182, x: [-1, 6], y: [-3.4, 6.4], grid: 0 }, s = SVG(340, 284) + DEFS + axes(g), f = function (x) { return x * x - 4 * x + 1; };
    s += L(g.P(5, 6), g.P(5, 0), "ln-thin ln-dash") + L(g.P(2, 0), g.P(2, -3), "ln-thin ln-dash") + L(g.P(0, 0), g.P(5, 0), "ln-grn w5") + plot(g, f, 0, 5, "ln-acc") + dot(g.P(0, 1), 5) + dot(g.P(2, -3), 5) + dot(g.P(5, 6), 5);
    s += T(g.X(0) + 11, g.Y(1) - 5, "(0; 1)", "t-b t-s") + T(g.X(2), g.Y(-3) + 21, "(2; −3) – най-малка", "t-b t-s t-m") + T(g.X(5) - 11, g.Y(6) + 3, "най-голяма – (5; 6)", "t-b t-s t-e") + T(g.X(5), g.Y(0) + 19, "5", "t-b t-m") + T(g.X(2), g.Y(0) - 8, "2", "t-b t-m");
    add("extremum-interval", "g12.extremal-linear-quadratic", 1, "y = x² − 4x + 1 в интервала [0; 5]",
      "Част от парабола над интервала от 0 до 5, който е отбелязан на оста Ox. Кривата тръгва от (0; 1), слиза до върха (2; −3) – най-малката стойност, и се изкачва до (5; 6) – най-голямата стойност.",
      "Сравняваме само три точки: двата края и върха.", s);
  })();

  (function () {
    var s = SVG(340, 128), u = 13, x = 20;
    [[9, 1], [7, 3], [5, 5]].forEach(function (p) {
      s += rect(x, 80 - u * p[1], u * p[0], u * p[1], p[0] === 5 ? ACC : "f-sky-soft") + rect(x, 80 - u * p[1], u * p[0], u * p[1], p[0] === 5 ? "ln-acc" : "ln");
      s += T(x + u * p[0] / 2, 98, p[0] + " × " + p[1], "t-m") + T(x + u * p[0] / 2, 118, "S = " + p[0] * p[1], "t-b t-m" + (p[0] === 5 ? " t-acc" : ""));
      x += u * p[0] + 14;
    });
    add("same-perimeter", "g12.extremal-planimetry", 1, "Три правоъгълника с обиколка 20",
      "Три фигури с еднаква обиколка 20. Правоъгълник 9 × 1 с лице 9, правоъгълник 7 × 3 с лице 21 и квадрат 5 × 5 с лице 25. Квадратът има най-голямо лице.",
      "Обиколката навсякъде е 20, а лицето е най-голямо при квадрата.", s);
  })();

  (function () {
    var g = { u: 40, ox: 78, oy: 190, x: [0, 5], y: [0, 4.2] }, s = SVG(340, 236) + DEFS + poly([[78, 190], [238, 190], [78, 30]], SKY) + axes({ u: 40, ox: 78, oy: 190, x: [0, 5], y: [0, 4.2], noO: 1 });
    axes(g);
    s += L(g.P(0, 4), g.P(4.5, -0.5), "ln-acc") + dot(g.P(0, 0), 5) + dot(g.P(4, 0), 6, "f-acc") + dot(g.P(0, 4), 5);
    s += T(66, 209, "(0; 0)", "t-s t-b t-m") + T(66, 226, "z = 0", "t-s t-m") + T(222, 211, "(4; 0)", "t-s t-b t-m") + T(222, 229, "z = 8", "t-b t-acc t-m") + T(66, 28, "(0; 4)", "t-s t-b t-e") + T(66, 45, "z = 4", "t-s t-e") + T(172, 92, "x + y = 4", "t-b t-acc") + T(172, 40, "z = 2x + y", "t-b");
    add("linear-program", "g12.extremal-graphical", 1, "Най-голямата стойност на z = 2x + y в триъгълник",
      "Оцветен триъгълник в първи квадрант, ограничен от осите и правата x + y = 4. Върховете му са (0; 0), (4; 0) и (0; 4). До всеки връх пише стойността на z = 2x + y: 0 в (0; 0), 8 в (4; 0) и 4 в (0; 4). Най-голямата стойност е 8.",
      "Проверяваме само върховете: най-голямата стойност е 8.", s);
  })();

  window.KOREN.registerFigures(F);
})();
