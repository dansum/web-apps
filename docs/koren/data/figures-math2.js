/* Корен – картинки и схеми в уроците: математика, втора част (диаграми, 1.–3. клас, геометрия 7.–10. клас).
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js
   Координатите са пресметнати от мерките в урока (отсечки, ъгли, проценти), а не „на око“.
   Точка на екрана е [x, y]; ъглите са в градуси, обратно на часовниковата стрелка, 0° = надясно. */
(function () {
  "use strict";
  var R = function (n) { return Math.round(n * 100) / 100; };
  var rad = function (a) { return a * Math.PI / 180; };
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };
  // заметен, но мек пълнеж: основният цвят с прозрачност (цветът идва от класа)
  var ACC = 'f-acc" fill-opacity="0.45', GRN = 'f-grn" fill-opacity="0.3', SKY = 'f-sky" fill-opacity="0.25';

  function at(P, r, a) { return [P[0] + r * Math.cos(rad(a)), P[1] - r * Math.sin(rad(a))]; }
  function mix(P, Q, t) { return [P[0] + (Q[0] - P[0]) * t, P[1] + (Q[1] - P[1]) * t]; }
  function mid(P, Q) { return mix(P, Q, 0.5); }
  function ang(V, P) { return Math.atan2(V[1] - P[1], P[0] - V[0]) * 180 / Math.PI; }
  function T(x, y, s, c) { return '<text class="t' + (c ? " " + c : "") + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function L(P, Q, c, extra) { return '<path class="' + c + '" d="M' + R(P[0]) + " " + R(P[1]) + " L" + R(Q[0]) + " " + R(Q[1]) + '"' + (extra || "") + "/>"; }
  function poly(pts, c) { return '<polygon class="' + c + '" points="' + pts.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" ") + '"/>'; }
  function rect(x, y, w, h, c) { return '<rect class="' + c + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"/>'; }
  function circ(P, r, c) { return '<circle class="' + c + '" cx="' + R(P[0]) + '" cy="' + R(P[1]) + '" r="' + r + '"/>'; }
  function dot(P, r, c) { return circ(P, r || 4, c || "f-navy"); }
  // дъга с център V и радиус r от a1 до a2; sector – същото, но затворено до центъра
  function arcD(V, r, a1, a2) {
    var p = at(V, r, a1), q = at(V, r, a2);
    return R(p[0]) + " " + R(p[1]) + " A" + R(r) + " " + R(r) + " 0 " + (a2 - a1 > 180 ? 1 : 0) + " 0 " + R(q[0]) + " " + R(q[1]);
  }
  function arc(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + arcD(V, r, a1, a2) + '"/>'; }
  function sector(V, r, a1, a2, c) { return '<path class="' + c + '" d="M' + R(V[0]) + " " + R(V[1]) + " L" + arcD(V, r, a1, a2) + ' Z"/>'; }
  // оцветен ъгъл PVQ (по-малкият от двата)
  function angle(V, P, Q, r, c) {
    var a = ang(V, P), b = ang(V, Q);
    if ((b - a + 360) % 360 > 180) { var t = a; a = b; b = t; }
    return sector(V, r, a, a + (b - a + 360) % 360, c);
  }
  // знак за прав ъгъл във V към P и Q
  function right(V, P, Q, s) {
    s = s || 11;
    var p = at(V, s, ang(V, P)), q = at(V, s, ang(V, Q)), m = [p[0] + q[0] - V[0], p[1] + q[1] - V[1]];
    return '<path class="ln-thin" d="M' + R(p[0]) + " " + R(p[1]) + " L" + R(m[0]) + " " + R(m[1]) + " L" + R(q[0]) + " " + R(q[1]) + '"/>';
  }
  // n чертички за равни отсечки в средата на PQ
  function tick(P, Q, n) {
    var a = ang(P, Q), m = mid(P, Q), s = "", i, c;
    for (i = 0; i < (n || 1); i++) { c = at(m, (i - ((n || 1) - 1) / 2) * 4, a); s += L(at(c, 5, a + 90), at(c, 5, a - 90), "ln"); }
    return s;
  }
  function arrowDef(id, fill) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path class="' + fill + '" d="M0 0 L10 5 L0 10 Z"/></marker>';
  }
  function arrow(P, Q, c, id) { return L(P, Q, c, ' marker-end="url(#' + id + ')"'); }

  /* ================= 1.–2. клас ================= */

  var compare = (function () {
    var s = SVG(340, 170), rows = [[4, 2, ">"], [1, 3, "<"], [5, 5, "="]];
    rows.forEach(function (r, k) {
      var y = 32 + k * 52, i;
      for (i = 0; i < r[0]; i++) s += dot([140 - i * 23, y], 9, "f-sky");
      for (i = 0; i < r[1]; i++) s += dot([200 + i * 23, y], 9, "f-acc");
      s += T(20, y + 5, String(r[0]), "t-b t-m") + T(320, y + 5, String(r[1]), "t-b t-m");
      if (r[2] === "=") s += L([160, y - 5], [180, y - 5], "ln w4") + L([160, y + 5], [180, y + 5], "ln w4");
      else {
        var a = r[2] === ">" ? 160 : 180, b = 340 - a;
        s += '<path class="ln w4" d="M' + a + " " + (y - 11) + " L" + b + " " + y + " L" + a + " " + (y + 11) + '"/>';
      }
    });
    return s + "</svg>";
  })();

  // пари: само схема, а не изображение на истински монети и банкноти
  var money = (function () {
    var s = SVG(340, 268);
    function coin(x, y, n) { return circ([x, y], 26, "f-acc-soft ln-acc") + T(x, y + 1, n, "t-b t-m") + T(x, y + 16, "евро", "t-s t-m"); }
    function note(x, y, n) { return rect(x, y, 92, 48, "f-sky-soft ln") + T(x + 46, y + 29, n + " евро", "t-b t-m"); }
    s += T(16, 20, "Монети", "t") + coin(46, 58, "1") + coin(116, 58, "2");
    s += T(16, 116, "Банкноти", "t") + note(16, 126, "5") + note(124, 126, "10") + note(232, 126, "20");
    s += L([16, 192], [324, 192], "ln-thin", ' opacity="0.5"');
    s += note(16, 206, "5") + T(127, 236, "+", "t-b t-m") + coin(172, 230, "2") + T(217, 236, "=", "t-b t-m") + T(236, 236, "7 евро", "t-b t-acc");
    return s + "</svg>";
  })();

  // линийка: 28 px за 1 см, нулата е на 18 px от края ѝ
  var ruler = (function () {
    var s = SVG(340, 178), u = 28, X = function (n) { return 30 + u * n; }, i;
    s += rect(12, 76, 316, 50, "f-acc-soft ln");
    for (i = 0; i <= 10; i++) {
      s += L([X(i), 76], [X(i), 92], "ln") + T(X(i), 111, String(i), "t-s t-m");
      if (i < 10) s += L([X(i + 0.5), 76], [X(i + 0.5), 84], "ln-thin");
    }
    s += L([X(0), 46], [X(0), 74], "ln-thin ln-dash") + L([X(5), 46], [X(5), 74], "ln-thin ln-dash");
    s += L([X(0), 46], [X(5), 46], "ln-acc w4") + dot([X(0), 46], 5) + dot([X(5), 46], 5);
    s += T(X(0), 32, "A", "t-b t-m") + T(X(5), 32, "B", "t-b t-m") + T(X(2.5), 32, "5 см", "t-b t-acc t-m");
    s += "<defs>" + arrowDef("up", "f-navy") + "</defs>" + arrow([X(0), 154], [X(0), 131], "ln", "up") + T(18, 170, "Мерим от нулата.", "t-s");
    return s + "</svg>";
  })();

  var sides = (function () {
    var s = SVG(340, 214);
    s += dot([70, 16], 5.5, "f-acc") + T(82, 21, "връх", "t") + L([170, 16], [205, 16], "ln w3") + T(214, 21, "страна", "t");
    var figs = [
      [[[16, 122], [104, 122], [60, 48]], 60, "триъгълник", "3 страни", "3 върха"],
      [[[126, 118], [230, 118], [230, 54], [126, 54]], 178, "правоъгълник", "4 страни", "4 върха"],
      [[[254, 122], [326, 122], [326, 50], [254, 50]], 290, "квадрат", "4 равни страни", "4 върха"]
    ];
    figs.forEach(function (f) {
      s += poly(f[0], "f-sky-soft ln w3");
      f[0].forEach(function (p) { s += dot(p, 5.5, "f-acc"); });
      s += T(f[1], 152, f[2], "t-s t-b t-m") + T(f[1], 174, f[3], "t-s t-m") + T(f[1], 194, f[4], "t-s t-m");
    });
    var q = figs[2][0];
    s += tick(q[0], q[1]) + tick(q[1], q[2]) + tick(q[2], q[3]) + tick(q[3], q[0]);
    return s + "</svg>";
  })();

  // рамка за десет: 2 реда по 5 места (стъпка 27 px); fills – цвят на всяко място
  function frame(x, y, fills) {
    var s = rect(x, y, 139, 58, "f-white ln"), i;
    for (i = 0; i < 10; i++) if (fills[i]) s += dot([x + 15.5 + (i % 5) * 27, y + 16 + Math.floor(i / 5) * 27], 10, fills[i]);
    return s;
  }
  function loose(x, y, n, c) { for (var s = "", i = 0; i < n; i++) s += dot([x + 15.5 + (i % 5) * 27, y + 16 + Math.floor(i / 5) * 27], 10, c); return s; }
  function rep(c, n) { for (var a = [], i = 0; i < n; i++) a.push(c); return a; }

  var seventeen = SVG(340, 142) + frame(16, 14, rep("f-sky", 10)) + loose(185, 14, 7, "f-acc") +
    T(85.5, 94, "1 десетица", "t-m") + T(254.5, 94, "7 единици", "t-m") + T(170, 126, "17 = 10 + 7", "t-b t-m") + "</svg>";

  var makeTen = SVG(340, 142) + frame(16, 14, rep("f-sky", 8).concat(rep("f-acc", 2))) + loose(185, 14, 3, "f-acc") +
    T(85.5, 94, "8 + 2 = 10", "t-m") + T(225, 94, "остават 3", "t-m") + T(170, 126, "8 + 5 = 10 + 3 = 13", "t-b t-m") + "</svg>";

  var moreLess = (function () {
    var s = SVG(340, 196), i, X = function (n) { return 27 + n * 31; };
    var rows = [["Ани: 7 ябълки", 34], ["Боби с 3 повече: 7 + 3 = 10", 98], ["Боби с 3 по-малко: 7 − 3 = 4", 162]];
    rows.forEach(function (r, k) {
      s += T(16, r[1] - 15, r[0], "t-b");
      for (i = 0; i < [7, 10, 7][k]; i++) {
        if (k === 1 && i >= 7) s += dot([X(i), r[1] + 6], 11, "f-acc");
        else if (k === 2 && i >= 4) s += circ([X(i), r[1] + 6], 11, "ln-red ln-dash") + L([X(i) - 6, r[1] + 12], [X(i) + 6, r[1]], "ln-red");
        else s += dot([X(i), r[1] + 6], 11, "f-grn");
      }
    });
    return s + "</svg>";
  })();

  var array = (function () {
    var s = SVG(340, 172), i, j;
    for (j = 0; j < 3; j++) {
      s += rect(72, 10 + j * 42, 148, 34, "f-sky-soft ln-thin");
      for (i = 0; i < 4; i++) s += dot([92 + i * 36, 27 + j * 42], 10, "f-sky");
      s += T(240, 32 + j * 42, "4", "t-b t-m");
      if (j) s += T(240, 11 + j * 42, "+", "t-m");
    }
    s += T(170, 160, "4 + 4 + 4 = 3 · 4 = 12", "t-b t-m");
    return s + "</svg>";
  })();

  var baskets = (function () {
    var s = SVG(340, 150), k;
    for (k = 0; k < 4; k++) {
      var c = 44 + k * 84;
      [[-18, 34], [0, 34], [18, 34], [-9, 51], [9, 51]].forEach(function (p) { s += dot([c + p[0], p[1]], 8, "f-grn"); });
      s += '<path class="ln-acc" d="M' + (c - 36) + " 24 L" + (c - 25) + " 66 H" + (c + 25) + " L" + (c + 36) + ' 24"/>';
      s += T(c, 90, "5 ябълки", "t-s t-m");
    }
    s += T(170, 130, "20 : 4 = 5", "t-b t-m");
    return s + "</svg>";
  })();

  // 1 м = 10 дм (30 px за 1 дм); първият дециметър е увеличен и разделен на 10 см
  var dm = (function () {
    var s = SVG(340, 224), i;
    s += T(170, 20, "1 м = 10 дм", "t-b t-m");
    s += rect(20, 50, 300, 24, "f-sky-soft ln") + rect(20, 50, 30, 24, ACC) + T(35, 43, "1 дм", "t-s t-m");
    for (i = 1; i < 10; i++) s += L([20 + 30 * i, 50], [20 + 30 * i, 74], "ln");
    s += L([20, 74], [20, 140], "ln-thin ln-dash") + L([50, 74], [320, 140], "ln-thin ln-dash");
    s += T(214, 98, "увеличено", "t-s");
    s += rect(20, 140, 300, 24, ACC) + rect(20, 140, 300, 24, "ln") + T(25, 133, "1 см", "t-s");
    for (i = 1; i < 10; i++) s += L([20 + 30 * i, 140], [20 + 30 * i, 164], "ln");
    s += T(170, 186, "1 дм = 10 см", "t-b t-m") + T(170, 210, "1 м = 100 см", "t-b t-m");
    return s + "</svg>";
  })();

  /* ================= 3. клас ================= */

  // 8 px за 1 страница; таблицата е под стълбовете, колона под стълб
  var charts = (function () {
    var s = SVG(340, 268), x0 = 100, w = 72, base = 202, u = 8, days = [["Пон", 12], ["Вт", 20], ["Ср", 8]], n;
    s += T(16, 20, "Прочетени страници", "t-b");
    for (n = 0; n <= 20; n += 4) s += (n ? L([x0, base - u * n], [316, base - u * n], "ln-thin", ' opacity="0.5"') : "") + T(x0 - 8, base - u * n + (n ? 4.5 : -4), String(n), "t-s t-e");
    s += L([x0, base - u * 20 - 6], [x0, base], "ln");
    days.forEach(function (d, i) { s += rect(x0 + w * i + 16, base - u * d[1], 40, u * d[1], "f-sky"); });
    s += rect(16, base, 300, 54, "ln") + L([16, base + 27], [316, base + 27], "ln");
    for (n = 0; n < 3; n++) s += L([x0 + w * n, base], [x0 + w * n, base + 54], "ln");
    s += T(24, base + 19, "Ден", "t-s") + T(24, base + 46, "Страници", "t-s");
    days.forEach(function (d, i) { s += T(x0 + w * (i + 0.5), base + 19, d[0], "t-m") + T(x0 + w * (i + 0.5), base + 46, String(d[1]), "t-b t-m"); });
    return s + "</svg>";
  })();

  var lines = (function () {
    var s = SVG(340, 250), y = [32, 92, 152, 212], k;
    var names = [["права", "няма начало и край"], ["лъч OA", "има начало, няма край"], ["отсечка AB", "има два края"], ["крива линия", "не е права"]];
    for (k = 0; k < 4; k++) {
      s += T(12, y[k] - 2, names[k][0], "t-b") + T(12, y[k] + 16, names[k][1], "t-s");
      if (k) s += L([12, y[k] - 30], [328, y[k] - 30], "ln-thin", ' opacity="0.3"');
    }
    s += L([196, y[0]], [302, y[0]], "ln w3") + L([170, y[0]], [190, y[0]], "ln w3 ln-dash") + L([308, y[0]], [330, y[0]], "ln w3 ln-dash");
    s += L([184, y[1]], [302, y[1]], "ln w3") + L([308, y[1]], [330, y[1]], "ln w3 ln-dash") + dot([184, y[1]], 5, "f-acc") + dot([256, y[1]], 5);
    s += T(184, y[1] + 23, "O", "t-b t-m") + T(256, y[1] + 23, "A", "t-b t-m");
    s += L([184, y[2]], [316, y[2]], "ln w3") + dot([184, y[2]], 5, "f-acc") + dot([316, y[2]], 5, "f-acc");
    s += T(184, y[2] + 23, "A", "t-b t-m") + T(316, y[2] + 23, "B", "t-b t-m");
    s += '<path class="ln w3" d="M176 218 C205 176 225 190 246 212 S300 244 328 200"/>';
    return s + "</svg>";
  })();

  var angleParts = (function () {
    var s = SVG(340, 236), O = [62, 184], A = at(O, 170, 0), B = at(O, 160, 50);
    s += sector(O, 42, 0, 50, ACC);
    s += L(O, at(O, 212, 0), "ln w3") + L(at(O, 220, 0), at(O, 250, 0), "ln w3 ln-dash");
    s += L(O, at(O, 196, 50), "ln w3") + L(at(O, 204, 50), at(O, 226, 50), "ln w3 ln-dash");
    s += dot(O, 6, "f-acc") + dot(A, 4.5) + dot(B, 4.5);
    s += T(O[0] - 12, O[1] - 4, "O", "t-b t-e") + T(A[0], A[1] + 24, "A", "t-b t-m") + T(B[0] - 12, B[1] - 4, "B", "t-b t-e");
    s += T(O[0], O[1] + 24, "връх", "t-acc t-b t-m") + T(146, 208, "рамо", "t-m") + T(100, 112, "рамо", "t-e") + T(118, 166, "∠AOB", "t-b");
    return s + "</svg>";
  })();

  /* ================= 7. клас ================= */

  // четвърт кръг е 90°; секторите вървят по часовниковата стрелка от 12 часа
  var pie = (function () {
    var s = SVG(340, 286), O = [170, 112], r = 100, a = 90;
    [[25, ACC], [20, GRN], [55, SKY]].forEach(function (p) {
      var d = p[0] * 3.6, c = at(O, p[0] > 50 ? 56 : 64, a - d / 2);
      s += sector(O, r, a - d, a, p[1]) + sector(O, r, a - d, a, "ln");
      if (d !== 90) s += arc(O, 20, a - d, a, "ln-thin");
      s += T(c[0], c[1] - 3, p[0] + " %", "t-b t-m") + T(c[0], c[1] + 15, R(d) + "°", "t-m");
      a -= d;
    });
    s += right(O, at(O, 50, 90), at(O, 50, 0), 14);
    s += T(170, 242, "25 % + 20 % + 55 % = 100 %", "t-b t-m") + T(170, 268, "90° + 72° + 198° = 360°", "t-m");
    return s + "</svg>";
  })();

  var anglePairs = (function () {
    var s = SVG(340, 250), P = [170, 98], a = 65;
    s += sector(P, 30, 0, a, ACC) + sector(P, 30, a, 180, GRN) + sector(P, 30, 180, 180 + a, ACC) + sector(P, 30, 180 + a, 360, GRN);
    s += L([20, 98], [320, 98], "ln") + L(at(P, 96, a), at(P, 96, a + 180), "ln") + dot(P, 3.5);
    [[a / 2, "65°", "t-acc"], [a + 57.5, "115°", "t-grn"], [180 + a / 2, "65°", "t-acc"], [180 + a + 57.5, "115°", "t-grn"]].forEach(function (q) {
      var c = at(P, 50, q[0]); s += T(c[0], c[1] + 5, q[1], "t-b t-m " + q[2]);
    });
    s += rect(20, 203, 14, 14, ACC) + rect(38, 203, 14, 14, ACC) + T(62, 215, "връхни ъгли: 65° = 65°", "t-s");
    s += rect(20, 227, 14, 14, ACC) + rect(38, 227, 14, 14, GRN) + T(62, 239, "съседни ъгли: 65° + 115° = 180°", "t-s");
    return s + "</svg>";
  })();

  var triAngles = (function () {
    var s = SVG(340, 282), A = [58, 200], B = [268, 200], C = at(A, 210 * Math.sin(rad(60)) / Math.sin(rad(70)), 50), E = at(C, 48, 50);
    s += sector(A, 30, 0, 50, ACC) + sector(B, 30, 120, 180, GRN) + sector(C, 28, 230, 300, SKY);
    // външният ъгъл при C е съставен от ъгъл 60° (колкото при B) и ъгъл 50° (колкото при A)
    s += sector(C, 28, -60, 0, GRN) + sector(C, 28, 0, 50, ACC);
    s += poly([A, B, C], "ln") + L(C, E, "ln ln-dash");
    var a = at(A, 48, 25), b = at(B, 48, 150), c = at(C, 46, 265), e = at(C, 52, -5);
    s += T(a[0], a[1] + 5, "50°", "t-b t-m") + T(b[0], b[1] + 5, "60°", "t-b t-m") + T(c[0], c[1] + 5, "70°", "t-b t-m") + T(e[0], e[1] + 5, "110°", "t-b t-m t-acc");
    s += T(A[0] - 6, A[1] + 18, "A", "t-b t-e") + T(B[0] + 6, B[1] + 18, "B", "t-b") + T(C[0] - 14, C[1] - 4, "C", "t-b t-e");
    s += T(170, 240, "50° + 60° + 70° = 180°", "t-m") + T(170, 266, "външен ъгъл при C: 50° + 60° = 110°", "t-s t-m");
    return s + "</svg>";
  })();

  // ъгъл 48°; дъгите с радиус 78 са еднакви, MN = 2 · 78 · sin 24°
  var construct = (function () {
    var s = SVG(340, 250), a = 48, r = 78, d = 2 * r * Math.sin(rad(a / 2));
    [[[26, 146], "O", "M", "N"], [[196, 146], "O₁", "M₁", "N₁"]].forEach(function (p, k) {
      var O = p[0], M = at(O, r, 0), N = at(O, r, a), t = ang(M, N);
      s += L(O, at(O, 124, 0), "ln") + L(O, at(O, 128, a), k ? "ln-grn" : "ln");
      s += arc(O, r, -10, a + 9, "ln-sky");
      s += L(M, N, "ln-acc ln-dash");
      if (k) s += arc(M, d, t - 16, t + 16, "ln-acc");
      s += dot(O, 4) + dot(M, 4) + dot(N, 4);
      s += T(O[0] - 6, O[1] + 18, p[1], "t-b t-m") + T(M[0] + 9, M[1] + 18, p[2], "t-b") + T(N[0] - 13, N[1] - 9, p[3], "t-b t-e");
      if (!k) s += T(at(O, 124, 0)[0], O[1] + 18, "A", "t-b t-m") + T(at(O, 128, a)[0] + 8, at(O, 128, a)[1] + 8, "B", "t-b");
      s += T(O[0] + 58, 28, k ? "нов ъгъл" : "даден ъгъл", "t-m");
    });
    s += L([20, 196], [46, 196], "ln-sky") + T(56, 201, "дъги с равни радиуси: OM = O₁M₁", "t-s");
    s += L([20, 224], [46, 224], "ln-acc ln-dash") + T(56, 229, "пренесено с пергела: MN = M₁N₁", "t-s");
    return s + "</svg>";
  })();

  var congruent = (function () {
    var s = SVG(340, 218);
    [[18, "A", "B", "C"], [194, "M", "N", "P"]].forEach(function (t) {
      var A = [t[0], 126], B = [t[0] + 128, 126], C = at(B, 104, 180 - 55);
      s += poly([A, B, C], "f-sky-soft") + angle(B, A, C, 24, ACC) + poly([A, B, C], "ln");
      s += tick(A, B, 1) + tick(B, C, 2);
      s += T(A[0], A[1] + 20, t[1], "t-b t-m") + T(B[0], B[1] + 20, t[2], "t-b t-m") + T(C[0], C[1] - 9, t[3], "t-b t-m");
    });
    s += T(170, 180, "AB = MN, BC = NP, ∠B = ∠N", "t-m") + T(170, 204, "△ABC ≅ △MNP (I признак)", "t-b t-m");
    return s + "</svg>";
  })();

  // ъгъл при върха 40°, при основата 70°
  var isosceles = (function () {
    var s = SVG(340, 256), h = 58 / Math.tan(rad(20)), y = 192;
    [82, 258].forEach(function (cx, k) {
      var A = [cx - 58, y], B = [cx + 58, y], C = [cx, y - h], D = [cx, y], p;
      if (!k) {
        s += angle(C, A, B, 30, GRN) + angle(A, B, C, 24, ACC) + angle(B, A, C, 24, ACC) + poly([A, B, C], "ln");
        p = at(A, 41, 32); s += T(p[0] + 1, p[1] + 5, "70°", "t-b t-s t-m");
        p = at(B, 41, 148); s += T(p[0] - 1, p[1] + 5, "70°", "t-b t-s t-m");
        s += T(cx, C[1] + 50, "40°", "t-b t-s t-m");
        s += T(cx - 36, 104, "бедро", "t-s t-e") + T(cx + 36, 104, "бедро", "t-s") + T(cx, y + 20, "основа", "t-s t-m");
      } else {
        s += angle(C, A, D, 32, GRN) + angle(C, D, B, 32, GRN) + right(D, B, C) + poly([A, B, C], "ln") + L(C, D, "ln-acc");
        s += tick(A, D, 2) + tick(D, B, 2);
      }
      s += tick(A, C, 1) + tick(B, C, 1);
    });
    s += L([24, 236], [52, 236], "ln-acc") + T(62, 241, "медиана, ъглополовяща и височина", "t-s");
    return s + "</svg>";
  })();

  // хипотенуза 12 cm, 22 px за 1 cm
  var rightTri = (function () {
    var s = SVG(340, 212), u = 22, A = [36, 144], B = [36 + 12 * u, 144], C = at(A, 12 * u * Math.cos(rad(30)), 30), M = mid(A, B), p;
    s += sector(A, 36, 0, 30, ACC) + right(C, A, B, 12);
    s += poly([A, B, C], "ln") + L(C, M, "ln-acc") + L(B, C, "ln-grn w4");
    s += tick(A, M) + tick(M, B) + tick(C, M) + tick(B, C) + dot(M, 4);
    p = at(A, 54, 14); s += T(p[0], p[1] + 5, "30°", "t-b t-m");
    p = mid(C, M); s += T(p[0] - 12, p[1] + 2, "6 cm", "t-b t-acc t-e");
    p = mid(C, B); s += T(p[0] + 12, p[1] + 2, "6 cm", "t-b t-grn");
    s += T(A[0] - 4, A[1] + 20, "A", "t-b t-m") + T(B[0] + 4, B[1] + 20, "B", "t-b t-m") + T(C[0], C[1] - 9, "C", "t-b t-m") + T(M[0], M[1] + 20, "M", "t-b t-m");
    s += T(mid(A, M)[0], 164, "6 cm", "t-m") + T(mid(M, B)[0], 164, "6 cm", "t-m") + T(170, 196, "хипотенуза AB = 12 cm", "t-m");
    return s + "</svg>";
  })();

  var bisectors = (function () {
    var s = SVG(340, 222);
    // симетрала
    var A = [24, 164], B = [144, 164], S = mid(A, B), M = [84, 56], p;
    s += right(S, B, M) + L([84, 26], [84, 184], "ln-acc") + L(A, B, "ln w3") + L(M, A, "ln-sky ln-dash") + L(M, B, "ln-sky ln-dash") + tick(A, S, 2) + tick(S, B, 2);
    s += dot(A) + dot(B) + dot(M);
    s += T(20, 184, "A", "t-b t-m") + T(148, 184, "B", "t-b t-m") + T(94, 50, "M", "t-b");
    s += T(46, 106, "9 cm", "t-e") + T(122, 106, "9 cm", "t");
    // ъглополовяща: ъгъл 60°, K е на 4 cm (52 px) от двете рамене
    var O = [190, 164], K = at(O, 104, 30), F = [K[0], 164], G = at(O, 104 * Math.cos(rad(30)), 60);
    s += sector(O, 28, 0, 30, GRN) + sector(O, 34, 30, 60, GRN) + right(F, O, K, 10) + right(G, O, K, 10);
    s += L(O, [330, 164], "ln w3") + L(O, at(O, 142, 60), "ln w3") + L(O, at(O, 146, 30), "ln-acc") + L(K, F, "ln-sky ln-dash") + L(K, G, "ln-sky ln-dash") + dot(O) + dot(K);
    s += T(186, 184, "O", "t-b t-m") + T(K[0] + 7, K[1] + 14, "K", "t-b") + T(F[0] + 7, 154, "4 cm", "t");
    p = mid(K, G); s += T(p[0] + 4, p[1] - 9, "4 cm", "t");
    s += T(84, 210, "симетрала на AB", "t-s t-m") + T(256, 210, "ъглополовяща на ∠O", "t-s t-m");
    return s + "</svg>";
  })();

  // ъгъл A = 65°, страни 190 и 92 px
  var parallelogram = (function () {
    var s = SVG(340, 276);
    [112, 248].forEach(function (y, k) {
      var A = [54, y], B = [244, y], D = at(A, 92, 65), C = [D[0] + 190, D[1]], O = mid(A, C), p;
      if (!k) {
        s += angle(A, B, D, 26, ACC) + angle(C, D, B, 26, ACC) + angle(B, A, C, 22, GRN) + angle(D, A, C, 22, GRN);
        [[A, 32.5, "65°", "t-acc", 43], [C, 212.5, "65°", "t-acc", 43], [B, 122.5, "115°", "t-grn", 38], [D, 302.5, "115°", "t-grn", 38]].forEach(function (q) {
          p = at(q[0], q[4], q[1]); s += T(p[0], p[1] + 5, q[2], "t-s t-b t-m " + q[3]);
        });
        s += tick(A, B, 2) + tick(D, C, 2) + tick(A, D, 1) + tick(B, C, 1);
      } else {
        s += L(A, C, "ln-acc") + L(B, D, "ln-sky") + tick(A, O, 1) + tick(O, C, 1) + tick(B, O, 2) + tick(O, D, 2) + dot(O) + T(O[0], O[1] - 12, "O", "t-b t-m");
      }
      s += poly([A, B, C, D], "ln");
      s += T(A[0] - 10, y + 14, "A", "t-b t-m") + T(B[0] + 8, y + 16, "B", "t-b t-m") + T(C[0] + 11, C[1] + 2, "C", "t-b t-m") + T(D[0] - 11, D[1] + 2, "D", "t-b t-m");
    });
    return s + "</svg>";
  })();

  var special = (function () {
    var s = SVG(340, 326);
    function names(P, d) { var n = "ABCD"; return P.map(function (p, i) { return T(p[0] + d[i][0], p[1] + d[i][1], n[i], "t-b t-m"); }).join(""); }
    var box = [[-9, 14], [9, 14], [9, 0], [-9, 0]];
    // правоъгълник 8 × 6 с диагонал 10 cm (15 px за 1 cm)
    var P = [[30, 116], [150, 116], [150, 26], [30, 26]], Q = [[212, 116], [302, 116], [302, 26], [212, 26]];
    [P, Q].forEach(function (V, k) {
      var O = mid(V[0], V[2]);
      s += right(V[0], V[1], V[3], 9) + L(V[0], V[2], "ln-acc") + L(V[1], V[3], "ln-acc");
      V.forEach(function (v) { s += tick(v, O, 1); });
      if (k) s += right(O, V[1], V[2], 9);
      s += poly(V, "ln") + dot(O, 3.5) + names(V, box);
    });
    s += T(90, 146, "правоъгълник", "t-b t-m") + T(90, 166, "AC = BD = 10 cm", "t-s t-m");
    s += T(257, 146, "квадрат", "t-b t-m") + T(257, 166, "AC = BD, AC ⊥ BD", "t-s t-m");
    // ромб: ∠A = 70°, страна 96 px
    var c = [122, 250], p = 96 * Math.cos(rad(35)), q = 96 * Math.sin(rad(35));
    var Z = [[c[0] - p, c[1]], [c[0], c[1] + q], [c[0] + p, c[1]], [c[0], c[1] - q]], e;
    s += sector(Z[0], 28, -35, 0, GRN) + sector(Z[0], 28, 0, 35, GRN) + right(c, Z[2], Z[3], 10);
    s += L(Z[0], Z[2], "ln-acc") + L(Z[1], Z[3], "ln-acc") + poly(Z, "ln") + dot(c, 3.5);
    for (e = 0; e < 4; e++) s += tick(Z[e], Z[(e + 1) % 4], 2);
    s += names(Z, [[-10, 5], [0, 18], [11, 5], [0, -8]]);
    var u = at(Z[0], 46, 15), v = at(Z[0], 46, -15);
    s += T(u[0], u[1] + 4, "35°", "t-s t-m") + T(v[0], v[1] + 7, "35°", "t-s t-m");
    s += T(228, 232, "ромб", "t-b") + T(228, 254, "AC ⊥ BD", "t-s") + T(228, 274, "35° + 35° = 70°", "t-s");
    return s + "</svg>";
  })();

  var triLines = (function () {
    var s = SVG(340, 214), y = 136;
    var B = [18, y], C = [154, y], A = [52, 30], M = mid(B, C);
    s += poly([A, B, C], "ln") + L(A, M, "ln-acc") + tick(B, M) + tick(M, C) + dot(M);
    s += T(A[0], A[1] - 9, "A", "t-b t-m") + T(B[0] - 4, y + 20, "B", "t-b t-m") + T(C[0] + 2, y + 20, "C", "t-b t-m") + T(M[0], y + 20, "M", "t-b t-m");
    s += T(mid(B, M)[0] + 2, y + 20, "5 cm", "t-s t-m") + T(mid(M, C)[0] - 1, y + 20, "5 cm", "t-s t-m");
    // ∠A = 80°, ∠B = 68°, ∠C = 32°; ъглополовящата дели BC така, че BL : LC = AB : AC
    B = [186, y]; C = [326, y]; A = at(B, 140 * Math.sin(rad(32)) / Math.sin(rad(80)), 68);
    var AB = Math.hypot(A[0] - B[0], A[1] - B[1]), AC = Math.hypot(A[0] - C[0], A[1] - C[1]), K = mix(B, C, AB / (AB + AC));
    s += angle(A, B, K, 26, ACC) + angle(A, K, C, 26, ACC) + poly([A, B, C], "ln") + L(A, K, "ln-acc") + dot(K);
    s += T(A[0], A[1] - 9, "A", "t-b t-m") + T(B[0] - 4, y + 20, "B", "t-b t-m") + T(C[0] + 2, y + 20, "C", "t-b t-m") + T(K[0], y + 20, "L", "t-b t-m");
    s += T(86, 184, "медиана AM", "t-s t-b t-m") + T(256, 184, "ъглополовяща AL", "t-s t-b t-m");
    s += T(86, 204, "BM = MC", "t-s t-m") + T(256, 204, "∠BAL = ∠LAC = 40°", "t-s t-m");
    return s + "</svg>";
  })();

  /* ================= 8. клас ================= */

  var vectorPairs = (function () {
    var s = SVG(340, 236) + "<defs>" + arrowDef("va", "f-acc") + arrowDef("vs", "f-sky") + "</defs>";
    // [дължина на втория, посока на втория, име, пояснение]; първият е дълъг 120
    [[72, 1, "еднопосочни", "една и съща посока"], [72, -1, "противопосочни", "обратни посоки"],
      [120, 1, "равни", "същата посока и дължина"], [120, -1, "противоположни", "обратни, с равни дължини"]].forEach(function (v, k) {
      var y = 26 + k * 58;
      s += arrow([16, y - 8], [136, y - 8], "ln-acc", "va");
      s += v[1] > 0 ? arrow([16, y + 12], [16 + v[0], y + 12], "ln-sky", "vs") : arrow([16 + v[0], y + 12], [16, y + 12], "ln-sky", "vs");
      s += T(160, y - 2, v[2], "t-b") + T(160, y + 16, v[3], "t-s");
      if (k) s += L([16, y - 30], [324, y - 30], "ln-thin", ' opacity="0.3"');
    });
    return s + "</svg>";
  })();

  var vectorPar = (function () {
    var s = SVG(340, 166) + "<defs>" + arrowDef("va", "f-acc") + arrowDef("vs", "f-sky") + "</defs>";
    [22, 190].forEach(function (x, k) {
      var A = [x, 108], B = [x + 100, 108], D = [x + 28, 36], C = [x + 128, 36];
      s += L(A, D, "ln-thin") + L(B, C, "ln-thin") + arrow(A, B, "ln-acc", "va") + (k ? arrow(C, D, "ln-sky", "vs") : arrow(D, C, "ln-acc", "va"));
      s += T(A[0] - 4, 126, "A", "t-m") + T(B[0] + 4, 126, "B", "t-m") + T(C[0] + 2, 26, "C", "t-m") + T(D[0] - 2, 26, "D", "t-m");
      s += T(x + 64, 152, k ? "CD = −AB" : "AB = DC", "t-b t-m");
    });
    return s + "</svg>";
  })();

  // страни 10, 8 и 6 cm, 26 px за 1 cm
  var midline = (function () {
    var s = SVG(340, 222), u = 26, A = [40, 166], B = [300, 166], C = [40 + 6.4 * u, 166 - 4.8 * u], M = mid(A, C), N = mid(B, C), P = mid(A, B);
    s += poly([M, N, P], "f-sky-soft") + poly([A, B, C], "ln") + L(M, P, "ln-sky") + L(N, P, "ln-sky") + L(M, N, "ln-acc w4");
    s += tick(A, M, 1) + tick(M, C, 1) + tick(B, N, 2) + tick(N, C, 2) + tick(A, P, 3) + tick(P, B, 3) + dot(M) + dot(N) + dot(P);
    s += T(A[0] - 6, 184, "A", "t-b t-m") + T(B[0] + 6, 184, "B", "t-b t-m") + T(C[0], C[1] - 9, "C", "t-b t-m") + T(M[0] - 10, M[1] - 3, "M", "t-b t-e") + T(N[0] + 10, N[1] - 3, "N", "t-b");
    s += T(150, 62, "AC = 8 cm", "t-e") + T(242, 62, "BC = 6 cm", "t") + T(170, 206, "AB = 10 cm", "t-m");
    s += T(192, M[1] - 7, "5 cm", "t-b t-acc t-m") + T(147, 126, "3 cm", "t-s") + T(218, 126, "4 cm", "t-s t-e");
    return s + "</svg>";
  })();

  // r = 5 cm, 8 px за 1 cm
  var circlePos = (function () {
    var s = SVG(340, 210), u = 8, r = 5 * u;
    s += T(170, 18, "r = 5 cm", "t-b t-m");
    [[58, 3, "2 общи точки", "секуща"], [170, 5, "1 обща точка", "допирателна"], [282, 7, "няма общи точки", ""]].forEach(function (p) {
      var O = [p[0], 74], F = [p[0], 74 + p[1] * u], h = Math.sqrt(Math.max(0, 25 - p[1] * p[1])) * u;
      s += circ(O, r, "f-sky-soft ln") + right(F, [F[0] + 40, F[1]], O, 8) + L(O, F, "ln-acc");
      s += L([p[0] - 50, F[1]], [p[0] + 50, F[1]], "ln-grn");
      s += dot(O, 3.5);
      if (h) s += dot([p[0] - h, F[1]], 4.5) + dot([p[0] + h, F[1]], 4.5); else if (p[1] === 5) s += dot(F, 4.5);
      s += T(p[0], 66, "O", "t-b t-m") + T(p[0], 158, "d = " + p[1] + " cm", "t-b t-acc t-m") + T(p[0], 180, p[2], "t-s t-m") + (p[3] ? T(p[0], 199, p[3], "t-s t-b t-m") : "");
    });
    return s + "</svg>";
  })();

  /* ================= 9.–10. клас ================= */

  // y = x² − 4x + 3, 44 px за 1
  var quadratic = (function () {
    var u = 44, X = function (x) { return 68 + u * x; }, Y = function (y) { return 212 - u * y; }, s = SVG(340, 300), n, x, pts = [];
    var f = function (t) { return t * t - 4 * t + 3; };
    s += "<defs>" + arrowDef("ar", "f-navy") + "</defs>";
    for (n = 1; n <= 5; n++) s += L([X(n), Y(4)], [X(n), Y(-1)], "ln-thin", ' opacity="0.35"');
    for (n = -1; n <= 4; n++) if (n) s += L([X(0), Y(n)], [X(5), Y(n)], "ln-thin", ' opacity="0.35"');
    s += arrow([X(-1) - 10, Y(0)], [X(5) + 34, Y(0)], "ln", "ar") + arrow([X(0), Y(-1)], [X(0), 14], "ln", "ar");
    s += T(X(5) + 28, Y(0) + 20, "x", "t-b t-m") + T(X(0) + 14, 20, "y", "t-b t-m") + T(X(0) - 7, Y(0) + 17, "O", "t-b t-e");
    s += L([X(2), Y(4.25)], [X(2), Y(-1.3)], "ln-sky ln-dash") + T(X(2) + 8, Y(4) + 16, "x = 2", "t-b t-sky");
    for (x = -0.25; x <= 4.2501; x += 0.05) pts.push(R(X(x)) + "," + R(Y(f(x))));
    s += '<polyline class="ln-acc" points="' + pts.join(" ") + '"/>';
    [[0, 3], [1, 0], [3, 0], [2, -1]].forEach(function (p) { s += dot([X(p[0]), Y(p[1])], 5); });
    s += T(X(0) - 10, Y(3) + 5, "(0; 3)", "t-b t-s t-e") + T(X(0.5) - 1, Y(0) + 21, "(1; 0)", "t-b t-s t-m") + T(X(3) + 8, Y(0) + 19, "(3; 0)", "t-b t-s");
    s += T(X(2) + 10, Y(-1) + 19, "връх (2; −1)", "t-b t-s") + T(12, Y(-1) + 32, "y = x² − 4x + 3", "t-b t-acc");
    return s + "</svg>";
  })();

  // CA = 10, CB = 15, AB = 16; 14 px за 1; CM : CA = CN : CB = 2 : 5
  var thales = (function () {
    var u = 14, A = [58, 172], B = [58 + 16 * u, 172], cx = (100 + 256 - 225) / 32, C = [58 + cx * u, 172 - Math.sqrt(100 - cx * cx) * u];
    var M = mix(C, A, 0.4), N = mix(C, B, 0.4), s = SVG(340, 238), p;
    s += poly([A, B, C], "ln") + L(A, B, "ln-acc") + L(M, N, "ln-acc") + dot(M) + dot(N);
    s += T(A[0] - 6, 190, "A", "t-b t-m") + T(B[0] + 6, 190, "B", "t-b t-m") + T(C[0], C[1] - 9, "C", "t-b t-m") + T(M[0] - 10, M[1] + 5, "M", "t-b t-e") + T(N[0] + 8, N[1] - 5, "N", "t-b");
    p = mid(C, M); s += T(p[0] - 9, p[1] + 3, "4", "t-e");
    p = mid(M, A); s += T(p[0] - 9, p[1] + 3, "6", "t-e");
    p = mid(C, N); s += T(p[0] + 8, p[1] - 5, "6", "t");
    p = mid(N, B); s += T(p[0] + 8, p[1] - 5, "9", "t");
    s += T(330, 30, "MN ∥ AB", "t-b t-acc t-e") + T(170, 224, "CM : MA = CN : NB,  4 : 6 = 6 : 9", "t-m");
    return s + "</svg>";
  })();

  // правилна четириъгълна пирамида a = 6, h = 4, k = 5; 30 px за 1.
  // Наклонена проекция: точка (x, y, z) → (x + 0,4y; z + 0,28y). Триъгълникът с h, a/2 и k е в истински мащаб.
  var pyramid = (function () {
    var u = 30, O = [160, 150], s = SVG(340, 236);
    var pr = function (x, y, z) { return [O[0] + u * (x + 0.4 * y), O[1] - u * (z + 0.28 * y)]; };
    var FL = pr(-3, -3, 0), FR = pr(3, -3, 0), BR = pr(3, 3, 0), BL = pr(-3, 3, 0), S = pr(0, 0, 4), M = pr(3, 0, 0);
    s += poly([S, FR, BR], "f-sky-soft") + poly([S, FL, FR], SKY);
    s += L(FL, BL, "ln ln-dash w1") + L(BL, BR, "ln ln-dash w1") + L(BL, S, "ln ln-dash w1");
    s += L(S, O, "ln-grn ln-dash") + L(O, M, "ln-sky ln-dash") + right(O, M, S, 11);
    s += L(FL, FR, "ln") + L(FR, BR, "ln") + L(S, FL, "ln") + L(S, FR, "ln") + L(S, BR, "ln") + L(S, M, "ln-acc");
    s += dot(O, 3.5) + dot(M, 3.5);
    s += T(O[0] - 7, 100, "h", "t-b t-grn t-e") + T(219, 96, "k", "t-b t-acc t-m") + T(182, 167, "a/2", "t-s t-b t-sky t-m") + T((FL[0] + FR[0]) / 2, FL[1] + 20, "a = 6", "t-b t-m");
    s += L([22, 219], [46, 219], "ln-grn ln-dash") + T(53, 224, "h = 4", "t-b t-grn") + L([124, 219], [148, 219], "ln-sky ln-dash") + T(155, 224, "a/2 = 3", "t-b t-sky") + L([236, 219], [260, 219], "ln-acc") + T(267, 224, "k = 5", "t-b t-acc");
    return s + "</svg>";
  })();

  // конус r = 3, h = 4, l = 5; 28 px за 1. Триъгълникът с r, h и l е в истински мащаб.
  var solids = (function () {
    var u = 28, s = SVG(340, 228), y = 152, C = [78, y], K = [238, y], t = y - 4 * u, r = 56, R3 = 3 * u;
    function base(c, rx) {
      return '<path class="ln ln-dash" d="M' + R(c[0] - rx) + " " + y + " A" + rx + " 22 0 0 1 " + R(c[0] + rx) + " " + y + '"/>' +
        '<path class="ln" d="M' + R(c[0] - rx) + " " + y + " A" + rx + " 22 0 0 0 " + R(c[0] + rx) + " " + y + '"/>';
    }
    s += '<path class="' + SKY + '" d="M22 ' + t + " V" + y + " A" + r + " 22 0 0 0 134 " + y + " V" + t + " A" + r + ' 22 0 0 1 22 ' + t + ' Z"/>';
    s += '<ellipse class="f-sky-soft ln" cx="78" cy="' + t + '" rx="' + r + '" ry="22"/>';
    s += base(C, r) + L([22, t], [22, y], "ln") + L([134, t], [134, y], "ln");
    s += L([78, t], C, "ln-grn ln-dash") + L(C, [134, y], "ln-sky") + right(C, [134, y], [78, t]) + dot(C, 3.5) + dot([78, t], 3.5);
    s += T(70, 104, "h", "t-b t-grn t-e") + T(106, y + 13, "r", "t-b t-sky t-m");
    s += '<path class="' + SKY + '" d="M' + (K[0] - R3) + " " + y + " L" + K[0] + " " + t + " L" + (K[0] + R3) + " " + y + " A" + R3 + " 22 0 0 1 " + (K[0] - R3) + " " + y + ' Z"/>';
    s += base(K, R3) + L([K[0], t], [K[0] - R3, y], "ln");
    s += L([K[0], t], K, "ln-grn ln-dash") + L(K, [K[0] + R3, y], "ln-sky") + right(K, [K[0] + R3, y], [K[0], t]) + L([K[0], t], [K[0] + R3, y], "ln-acc") + dot(K, 3.5) + dot([K[0], t], 3.5);
    s += T(K[0] - 7, 126, "h = 4", "t-b t-grn t-e") + T(K[0] + 36, y + 14, "r = 3", "t-b t-sky t-m") + T(K[0] + 50, 88, "l = 5", "t-b t-acc");
    s += T(78, 204, "цилиндър", "t-m") + T(238, 204, "конус", "t-m");
    return s + "</svg>";
  })();

  window.KOREN.registerFigures([
    {
      id: "math2-compare-to-5",
      skills: [{ id: "math.g1.compare-to-5", after: 1 }],
      title: "Сравняване на 4 и 2, 1 и 3, 5 и 5",
      alt: "Три реда с точки и знак по средата. Ред 1: 4 точки вляво, знак „по-голямо“, 2 точки вдясно. Ред 2: 1 точка вляво, знак „по-малко“, 3 точки вдясно. Ред 3: 5 точки вляво, знак „равно“, 5 точки вдясно. Отворената страна на знака винаги е към групата с повече точки.",
      caption: "Знакът е отворен към групата с повече точки.",
      svg: compare
    },
    {
      id: "math2-money",
      skills: [{ id: "math.g1.money", after: 1 }],
      title: "Монети и банкноти в евро",
      alt: "Схема с пари. Монетите са нарисувани като кръгове: 1 евро и 2 евро. Банкнотите са нарисувани като правоъгълници: 5 евро, 10 евро и 20 евро. Отдолу: банкнота от 5 евро плюс монета от 2 евро е 7 евро.",
      caption: "Монетите са кръгли, банкнотите – правоъгълни. Това е схема: истинските пари изглеждат по друг начин.",
      svg: money
    },
    {
      id: "math2-segment-ruler",
      skills: [{ id: "math.g1.segment-cm", after: 1 }],
      title: "Отсечка AB, измерена с линийка",
      alt: "Линийка с деления от 0 до 10 сантиметра. Нулата не е в самия край на линийката, а малко навътре. Над линийката е отсечката AB: точка A е точно над 0, а точка B е точно над 5. Над отсечката пише 5 см. Стрелка сочи нулата: „Мерим от нулата.“",
      caption: "A е при 0, B е при 5. Отсечката AB е 5 см.",
      svg: ruler
    },
    {
      id: "math2-sides-vertices",
      skills: ["math.g1.rectangle"],
      title: "Страни и върхове на триъгълник, правоъгълник и квадрат",
      alt: "Три фигури. Страните са тъмни линии, а върховете са оранжеви точки в ъглите. Триъгълник: 3 страни и 3 върха. Правоъгълник: 4 страни и 4 върха. Квадрат: 4 равни страни, отбелязани с еднакви чертички, и 4 върха.",
      caption: "Точките са върхове, а линиите между тях – страни.",
      svg: sides
    },
    {
      id: "math2-seventeen",
      skills: [{ id: "math.numbers.count-to-20", after: 1 }],
      title: "Числото 17: една десетица и 7 единици",
      alt: "Вляво в рамка има 10 сини точки, наредени в 2 реда по 5: това е 1 десетица. Вдясно без рамка има 7 оранжеви точки: 7 единици. Отдолу пише 17 = 10 + 7.",
      caption: "Числото 17 е една десетица и седем единици.",
      svg: seventeen
    },
    {
      id: "math2-more-less",
      skills: [{ id: "math.g1.more-less", after: 1 }],
      title: "С 3 повече и с 3 по-малко",
      alt: "Три реда с кръгчета ябълки, подредени едно под друго. Ани има 7 ябълки. Когато Боби има с 3 повече, редът му е със същите 7 и още 3 оранжеви: 7 + 3 = 10. Когато Боби има с 3 по-малко, последните 3 от 7 са зачеркнати и остават 4: 7 − 3 = 4.",
      caption: "С 3 повече – добавяме 3. С 3 по-малко – махаме 3.",
      svg: moreLess
    },
    {
      id: "math2-make-ten",
      skills: [{ id: "math.arith.add-sub-20", after: 1 }],
      title: "8 + 5: допълваме до 10",
      alt: "Рамка с 10 места в 2 реда по 5. В нея има 8 сини точки и 2 оранжеви, които я допълват: 8 + 2 = 10. Извън рамката остават още 3 оранжеви точки. Отдолу пише 8 + 5 = 10 + 3 = 13.",
      caption: "От петте оранжеви две допълват рамката до 10, а три остават.",
      svg: makeTen
    },
    {
      id: "math2-array",
      skills: ["math.arith.multiplication-table"],
      title: "3 реда по 4 точки: 3 · 4 = 12",
      alt: "Три реда един под друг, във всеки има по 4 точки. До всеки ред пише 4, а между тях има знак плюс. Отдолу пише 4 + 4 + 4 = 3 · 4 = 12.",
      caption: "3 реда по 4 точки са 12 точки.",
      svg: array
    },
    {
      id: "math2-division-baskets",
      skills: [{ id: "math.arith.division", after: 1 }],
      title: "20 ябълки в 4 кошници",
      alt: "Четири еднакви кошници една до друга. Във всяка има по 5 ябълки. Отдолу пише 20 : 4 = 5.",
      caption: "20 ябълки, разделени поравно в 4 кошници – по 5 във всяка.",
      svg: baskets
    },
    {
      id: "math2-dm-m",
      skills: [{ id: "math.g2.dm-m", after: 1 }],
      title: "Метър, дециметър и сантиметър",
      alt: "Горе има лента с дължина 1 метър, разделена на 10 равни части по 1 дециметър. Първият дециметър е оцветен. От него тръгват пунктири към втора лента отдолу, която го показва увеличен: той е разделен на 10 равни части по 1 сантиметър. Пише: 1 м = 10 дм, 1 дм = 10 см, 1 м = 100 см.",
      caption: "В метъра има 10 дециметра, а във всеки дециметър – 10 сантиметра.",
      svg: dm
    },
    {
      id: "math2-bar-chart",
      skills: [{ id: "math.graphs.charts", after: 1 }],
      title: "Таблица и стълбовидна диаграма за прочетените страници",
      alt: "Стълбовидна диаграма „Прочетени страници“. Вляво е скалата: 0, 4, 8, 12, 16, 20. Стълбът за понеделник стига до 12, за вторник – до 20 и е най-висок, за сряда – до 8 и е най-нисък. Под стълбовете е таблица със същите данни: Пон 12, Вт 20, Ср 8.",
      caption: "Едни и същи данни в таблица и като стълбове. Едно деление на скалата е 4 страници.",
      svg: charts
    },
    {
      id: "math2-lines",
      skills: [{ id: "math.g3.lines", after: 1 }],
      title: "Права, лъч, отсечка и крива линия",
      alt: "Четири чертежа един под друг. Права: линия, която и в двата края продължава с пунктир, защото няма начало и край. Лъч OA: започва от точка O, минава през A и продължава с пунктир надясно. Отсечка AB: линия точно между точките A и B, има два края. Крива линия: извита като вълна.",
      caption: "Пунктирът показва накъде линията продължава без край.",
      svg: lines
    },
    {
      id: "math2-angle-parts",
      skills: [{ id: "math.g3.angle", after: 1 }],
      title: "Ъгъл AOB: връх и рамене",
      alt: "Два лъча тръгват от точка O. Единият върви надясно и минава през A, другият върви нагоре надясно и минава през B. При O пише „връх“, а при всеки от лъчите – „рамо“. Частта между лъчите е оцветена и до нея пише ∠AOB. Раменете продължават с пунктир.",
      caption: "Върхът е O, раменете са лъчите OA и OB.",
      svg: angleParts
    },
    {
      id: "math2-pie-chart",
      skills: [{ id: "math.g7.pie-charts", after: 1 }],
      title: "Кръгова диаграма с три сектора",
      alt: "Кръг, разделен на три сектора. Първият е 25 % и ъгълът му е 90°, отбелязан като прав – четвърт от кръга. Вторият е 20 % с ъгъл 72°. Третият е 55 % с ъгъл 198° – малко повече от половината кръг. Отдолу пише: 25 % + 20 % + 55 % = 100 % и 90° + 72° + 198° = 360°.",
      caption: "За всеки 1 % секторът е 3,6°. Всички сектори заедно правят целия кръг.",
      svg: pie
    },
    {
      id: "math2-angle-pairs",
      skills: [{ id: "math.g7.angle-pairs", after: 1 }],
      title: "Връхни и съседни ъгли при две пресичащи се прави",
      alt: "Две прави се пресичат и образуват четири ъгъла. Двата ъгъла един срещу друг, горе вдясно и долу вляво, са по 65°. Другите два, горе вляво и долу вдясно, са по 115°. Отдолу пише: връхни ъгли 65° = 65°, съседни ъгли 65° + 115° = 180°.",
      caption: "Ъглите с един и същ цвят са връхни, а два ъгъла един до друг са съседни.",
      svg: anglePairs
    },
    {
      id: "math2-triangle-angles",
      skills: [{ id: "math.g7.triangle-angles", after: 1 }],
      title: "Ъгли на триъгълник и външен ъгъл при C",
      alt: "Триъгълник ABC с ъгли 50° при A, 60° при B и 70° при C. Страната AC е продължена с пунктир след C. Между продължението и страната CB е външният ъгъл при C: 110°. Той е съставен от две части с цветовете на ъглите A и B. Отдолу пише: 50° + 60° + 70° = 180° и външен ъгъл при C: 50° + 60° = 110°.",
      caption: "Външният ъгъл при C е колкото ∠A и ∠B заедно.",
      svg: triAngles
    },
    {
      id: "math2-construct-angle",
      skills: [{ id: "math.g7.constructions", after: 1 }],
      title: "Построяване на ъгъл, равен на даден",
      alt: "Два чертежа един до друг. Вляво е даденият ъгъл AOB. Дъга с център O пресича рамото OA в M и рамото OB в N, а отсечката MN е с пунктир. Вдясно е новият ъгъл с връх O₁. Дъга със същия радиус пресича първия лъч в M₁. Втора малка дъга с център M₁ и радиус MN пресича първата дъга в N₁. През N₁ минава второто рамо на новия ъгъл. OM = O₁M₁ и MN = M₁N₁.",
      caption: "Новият ъгъл с връх O₁ е равен на ∠AOB.",
      svg: construct
    },
    {
      id: "math2-congruent",
      skills: [{ id: "math.g7.congruent", after: 1 }],
      title: "Еднакви триъгълници ABC и MNP по I признак",
      alt: "Два еднакви триъгълника един до друг: ABC и MNP. Страните AB и MN са отбелязани с по една чертичка, страните BC и NP – с по две. Ъглите при B и N, които са между тези страни, са оцветени еднакво. Отдолу пише: AB = MN, BC = NP, ∠B = ∠N, значи триъгълник ABC е еднакъв с триъгълник MNP по I признак.",
      caption: "Две страни и ъгълът между тях са равни – I\u00a0признак.",
      svg: congruent
    },
    {
      id: "math2-isosceles",
      skills: [{ id: "math.g7.isosceles", after: 1 }],
      title: "Свойства на равнобедрения триъгълник",
      alt: "Два еднакви равнобедрени триъгълника. На левия двете равни страни са означени „бедро“, а долната – „основа“. Ъгълът при върха е 40°, а двата ъгъла при основата са по 70°. На десния от върха до основата е прекарана една отсечка. Тя дели основата на две равни части, дели ъгъла при върха на два равни ъгъла и е перпендикулярна на основата.",
      caption: "Една отсечка е едновременно медиана, ъглополовяща и височина към основата.",
      svg: isosceles
    },
    {
      id: "math2-right-triangle",
      skills: [{ id: "math.g7.right-triangle", after: 1 }],
      title: "Правоъгълен триъгълник с ъгъл 30°",
      alt: "Правоъгълен триъгълник ABC с прав ъгъл при C и ъгъл 30° при A. Хипотенузата AB е 12 cm и M е средата ѝ: AM = MB = 6 cm. Медианата CM е 6 cm. Катетът BC срещу ъгъла от 30° също е 6 cm. Четирите равни отсечки са отбелязани с еднакви чертички.",
      caption: "Медианата CM и катетът BC срещу 30° са по половината от хипотенузата.",
      svg: rightTri
    },
    {
      id: "math2-bisectors",
      skills: [{ id: "math.g7.bisector", after: 1 }],
      title: "Точка от симетралата и точка от ъглополовящата",
      alt: "Два чертежа. Вляво: отсечка AB и нейната симетрала – права през средата, перпендикулярна на AB. Точка M е на симетралата, а разстоянията MA и MB са по 9 cm. Вдясно: ъгъл с връх O и неговата ъглополовяща. Точка K е на ъглополовящата, а перпендикулярите от K до двете рамене са по 4 cm.",
      caption: "M е на равни разстояния от A и B, а K – от двете рамене на ъгъла.",
      svg: bisectors
    },
    {
      id: "math2-parallelogram",
      skills: [{ id: "math.g7.parallelogram", after: 1 }],
      title: "Успоредник ABCD: страни, ъгли и диагонали",
      alt: "Успоредникът ABCD е начертан два пъти. Горе: ъглите при A и C са по 65°, а при B и D – по 115°. Страните AB и DC са отбелязани с по две чертички, AD и BC – с по една, защото срещуположните страни са равни. Долу: диагоналите AC и BD се пресичат в O. AO и OC са отбелязани с по една чертичка, BO и OD – с по две, защото O е средата на двата диагонала.",
      caption: "Горе – равни страни и ъгли, долу – диагоналите се разполовяват в O.",
      svg: parallelogram
    },
    {
      id: "math2-rect-rhombus",
      skills: [{ id: "math.g7.rect-rhombus", after: 1 }],
      title: "Диагоналите на правоъгълника, квадрата и ромба",
      alt: "Три фигури ABCD с начертани диагонали. Правоъгълник: диагоналите са равни, AC = BD = 10 cm, и пресечната им точка ги дели на четири равни части. Квадрат: диагоналите са равни и перпендикулярни. Ромб: диагоналите са перпендикулярни, а диагоналът AC дели ъгъла от 70° при A на два ъгъла по 35°.",
      caption: "Квадратът има свойствата и на правоъгълника, и на ромба.",
      svg: special
    },
    {
      id: "math2-median-bisector",
      skills: [{ id: "math.g7.triangle-lines", after: 1 }],
      title: "Медиана AM и ъглополовяща AL",
      alt: "Два триъгълника ABC. На левия от върха A е прекарана медианата AM до средата на BC: BM = MC = 5 cm. На десния от върха A е прекарана ъглополовящата AL до точка L на BC. Тя дели ъгъла от 80° при A на два равни ъгъла: ∠BAL = ∠LAC = 40°. Точката L не е средата на BC.",
      caption: "Медианата дели страната на две равни части, ъглополовящата – ъгъла.",
      svg: triLines
    },
    {
      id: "math2-vector-pairs",
      skills: [{ id: "math.g8.vectors-concept", after: 1 }],
      title: "Двойки колинеарни вектори",
      alt: "Четири двойки успоредни стрелки. Еднопосочни: и двете сочат надясно, но втората е по-къса. Противопосочни: първата сочи надясно, втората е по-къса и сочи наляво. Равни: и двете сочат надясно и са еднакво дълги. Противоположни: еднакво дълги са, но първата сочи надясно, а втората – наляво.",
      caption: "Във всяка двойка векторите са колинеарни – лежат на успоредни прави.",
      svg: vectorPairs
    },
    {
      id: "math2-vector-parallelogram",
      skills: [{ id: "math.g8.vectors-concept", after: 2 }],
      title: "Равни и противоположни вектори в успоредник",
      alt: "Успоредникът ABCD е начертан два пъти. Вляво стрелките AB и DC сочат надясно и са еднакво дълги: вектор AB = вектор DC. Вдясно стрелката AB сочи надясно, а стрелката CD – наляво, от C към D: вектор CD = минус вектор AB.",
      caption: "Редът на буквите показва посоката: DC и CD са противоположни вектори.",
      svg: vectorPar
    },
    {
      id: "math2-midline",
      skills: [{ id: "math.g8.triangles-midline", after: 1 }],
      title: "Средни отсечки в триъгълник със страни 6, 8 и 10 cm",
      alt: "Триъгълник ABC с AB = 10 cm, AC = 8 cm и BC = 6 cm. M е средата на AC, N е средата на BC. Средната отсечка MN е успоредна на AB и е 5 cm. Другите две средни отсечки започват от средата на AB и са 3 cm (успоредна на BC) и 4 cm (успоредна на AC). Половинките на всяка страна са отбелязани с еднакви чертички.",
      caption: "MN ∥ AB и MN = 10 : 2 = 5 cm.",
      svg: midline
    },
    {
      id: "math2-line-circle",
      skills: [{ id: "math.g8.circle-positions", after: 1 }],
      title: "Положения на права и окръжност с радиус 5 cm",
      alt: "Три окръжности с център O и радиус r = 5 cm. Разстоянието d от O до правата е отбелязано с перпендикуляр. Първа: d = 3 cm, правата пресича окръжността в 2 точки – секуща. Втора: d = 5 cm, правата има 1 обща точка с окръжността – допирателна. Трета: d = 7 cm, правата минава извън окръжността и няма общи точки с нея.",
      caption: "Сравняваме d с r: d < r, d = r или d > r.",
      svg: circlePos
    },
    {
      id: "math2-quadratic",
      skills: [{ id: "math.g9.functions-quadratic", after: 1 }],
      title: "Графика на y = x² − 4x + 3",
      alt: "Координатна система с параболата y = x² − 4x + 3, отворена нагоре. Върхът е в точката (2; −1). Оста на симетрия x = 2 е вертикална пунктирана права през върха. Параболата пресича оста Oy в (0; 3) и оста Ox в (1; 0) и (3; 0). Двете точки върху Ox са на равни разстояния от оста на симетрия.",
      caption: "Пресечните точки с Ox са симетрични спрямо правата x = 2.",
      svg: quadratic
    },
    {
      id: "math2-thales",
      skills: [{ id: "math.g9.similarity-thales", after: 1 }],
      title: "Теорема на Талес в △ABC",
      alt: "Триъгълник ABC с връх C горе. Точка M е на страната AC, точка N е на страната BC, а отсечката MN е успоредна на AB. CM = 4, MA = 6, CN = 6, NB = 9. Отдолу пише: CM : MA = CN : NB, 4 : 6 = 6 : 9.",
      caption: "MN ∥ AB, затова отсечките върху двете страни са пропорционални.",
      svg: thales
    },
    {
      id: "math2-pyramid",
      skills: [{ id: "math.g10.stereometry-pyramid", after: 1 }],
      title: "Правилна четириъгълна пирамида с a = 6, h = 4, k = 5",
      alt: "Правилна четириъгълна пирамида с квадратна основа и основен ръб a = 6. Невидимите ръбове са с пунктир. Височината h = 4 слиза от върха до центъра на основата. Отсечката от центъра до средата на десния основен ръб е половината от a. Апотемата k = 5 е височината на дясната околна стена и стига до същата среда. Отбелязано е: h = 4, a/2 = 3, k = 5. Трите отсечки образуват правоъгълен триъгълник с хипотенуза k.",
      caption: "По Питагоровата теорема 5² = 4² + 3², затова k\u00a0=\u00a05.",
      svg: pyramid
    },
    {
      id: "math2-cylinder-cone",
      skills: [{ id: "math.g10.stereometry-cylinder-cone", after: 1 }],
      title: "Цилиндър и конус",
      alt: "Вляво – прав кръгов цилиндър. Височината h свързва центровете на двете основи, а r е радиусът на основата. Вдясно – прав кръгов конус с радиус на основата r = 3, височина h = 4 от върха до центъра на основата и образуваща l = 5 от върха до точка от окръжността на основата. При конуса r, h и l образуват правоъгълен триъгълник с хипотенуза l.",
      caption: "При конуса l² = r² + h²: 5² = 3² + 4².",
      svg: solids
    }
  ]);
})();
