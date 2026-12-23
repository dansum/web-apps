/* Корен — картинки и схеми в уроците: математика.
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js
   Малките помощни функции отдолу само сглобяват SVG текста (точки, дъги, надписи). */
(function () {
  "use strict";
  var R = function (n) { return Math.round(n * 10) / 10; };
  var rad = function (a) { return a * Math.PI / 180; };
  // точка на разстояние r от (cx; cy) под ъгъл a (в градуси, обратно на часовника, 0° = надясно)
  function at(cx, cy, r, a) { return [cx + r * Math.cos(rad(a)), cy - r * Math.sin(rad(a))]; }
  function T(x, y, s, c) { return '<text class="t' + (c ? " " + c : "") + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function L(x1, y1, x2, y2, c, extra) { return '<path class="' + c + '" d="M' + R(x1) + " " + R(y1) + " L" + R(x2) + " " + R(y2) + '"' + (extra || "") + "/>"; }
  function poly(pts, c) { return '<polygon class="' + c + '" points="' + pts.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" ") + '"/>'; }
  function rect(x, y, w, h, c) { return '<rect class="' + c + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"/>'; }
  function dot(x, y, r, c) { return '<circle class="' + (c || "f-navy") + '" cx="' + R(x) + '" cy="' + R(y) + '" r="' + r + '"/>'; }
  function circ(x, y, r, c) { return '<circle class="' + c + '" cx="' + R(x) + '" cy="' + R(y) + '" r="' + r + '"/>'; }
  // кръгов сектор от ъгъл a1 до a2 (обратно на часовника)
  function sector(cx, cy, r, a1, a2, c) {
    var p = at(cx, cy, r, a1), q = at(cx, cy, r, a2), big = ((a2 - a1 + 360) % 360) > 180 ? 1 : 0;
    return '<path class="' + c + '" d="M' + R(cx) + " " + R(cy) + " L" + R(p[0]) + " " + R(p[1]) + " A" + r + " " + r + " 0 " + big + " 0 " + R(q[0]) + " " + R(q[1]) + ' Z"/>';
  }
  function ang(v, p) { return Math.atan2(-(p[1] - v[1]), p[0] - v[0]) * 180 / Math.PI; }
  // сектор във върха V на ъгъла между лъчите VA и VB (по-малкия от двата)
  function angleMark(V, A, B, r, c) {
    var a1 = ang(V, A), a2 = ang(V, B);
    if (((a2 - a1 + 360) % 360) > 180) { var t = a1; a1 = a2; a2 = t; }
    return sector(V[0], V[1], r, a1, a2, c);
  }
  // надпис до средата на страна PQ, навън от точката C (центъра на фигурата)
  function sideLabel(P, Q, C, d, s, c) {
    var mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, dx = Q[0] - P[0], dy = Q[1] - P[1], len = Math.sqrt(dx * dx + dy * dy);
    var nx = -dy / len, ny = dx / len;
    if (nx * (C[0] - mx) + ny * (C[1] - my) > 0) { nx = -nx; ny = -ny; }
    return T(mx + d * nx, my + d * ny + 5, s, "t-m" + (c ? " " + c : ""));
  }
  // чертичка за равни страни в средата на PQ
  function tick(P, Q) {
    var mx = (P[0] + Q[0]) / 2, my = (P[1] + Q[1]) / 2, dx = Q[0] - P[0], dy = Q[1] - P[1], len = Math.sqrt(dx * dx + dy * dy);
    var nx = -dy / len * 6, ny = dx / len * 6;
    return L(mx - nx, my - ny, mx + nx, my + ny, "ln");
  }
  function centroid(pts) { var x = 0, y = 0; pts.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; }
  // стрелка (marker) с даден id и цвят на пълнежа
  function arrowDef(id, fill) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" markerUnits="userSpaceOnUse" orient="auto"><path class="' + fill + '" d="M0 0 L10 5 L0 10 Z"/></marker>';
  }
  // часовник: център, радиус, кой час (кръгъл), с всички числа
  function clock(cx, cy, r, hour, small) {
    var s = circ(cx, cy, r, "ln w3 f-white"), i, p, q;
    for (i = 0; i < 12; i++) {
      p = at(cx, cy, r - (small ? 5 : 9), 90 - i * 30); q = at(cx, cy, r, 90 - i * 30);
      s += L(p[0], p[1], q[0], q[1], "ln");
      p = at(cx, cy, r * (small ? 0.75 : 0.76), 90 - (i + 1) * 30);
      s += T(p[0], p[1] + (small ? 4.5 : 5), String(i + 1), "t-m" + (small ? " t-s" : ""));
    }
    return s;
  }
  function hands(cx, cy, r, hour, small) {
    var m = at(cx, cy, r * (small ? 0.58 : 0.7), 90), h = at(cx, cy, r * (small ? 0.46 : 0.47), 90 - hour * 30);
    return L(cx, cy, m[0], m[1], "ln " + (small ? "w3" : "w4")) + L(cx, cy, h[0], h[1], "ln-acc " + (small ? "w4" : "w5")) + dot(cx, cy, small ? 3.5 : 5);
  }
  function polyline(f, x1, x2, step, X, Y) {
    var pts = [], x;
    for (x = x1; x <= x2 + 1e-9; x += step) pts.push(R(X(x)) + "," + R(Y(f(x))));
    return pts.join(" ");
  }
  // заметен, но мек пълнеж: основният цвят с прозрачност (цветът пак идва от класа)
  var ACC = 'f-acc" fill-opacity="0.45', GRN = 'f-grn" fill-opacity="0.3', SKY = 'f-sky" fill-opacity="0.25';
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };

  /* ---------- 1 клас: часовник ---------- */
  var clock3 = (function () {
    var cx = 105, cy = 110, r = 95, s = SVG(340, 220) + clock(cx, cy, r) + hands(cx, cy, r, 3);
    // легенда вдясно: образец на всяка стрелка и какво показва
    s += L(218, 40, 278, 40, "ln w4") + T(218, 64, "голяма стрелка", "t-s t-b") + T(218, 82, "показва минутите", "t-s");
    s += L(218, 136, 256, 136, "ln-acc w5") + T(218, 160, "малка стрелка", "t-s t-b t-acc") + T(218, 178, "показва часа", "t-s");
    return s + "</svg>";
  })();

  /* ---------- 3 клас: ъглите между стрелките ---------- */
  var clockAngles = (function () {
    var s = SVG(340, 160), list = [[58, 1, "1 час", "остър"], [170, 3, "3 часа", "прав"], [282, 5, "5 часа", "тъп"]];
    list.forEach(function (c) {
      var cx = c[0], cy = 56, r = 48;
      s += clock(cx, cy, r, c[1], true);
      if (c[1] === 3) s += rect(cx, cy - 13, 13, 13, ACC) + '<path class="ln-thin" d="M' + cx + " " + (cy - 13) + " H" + (cx + 13) + " V" + cy + '"/>';
      else s += sector(cx, cy, 18, 90 - c[1] * 30, 90, ACC);
      s += hands(cx, cy, r, c[1], true);
      s += T(cx, 128, c[2], "t-s t-m") + T(cx, 148, c[3], "t-b t-m");
    });
    return s + "</svg>";
  })();

  /* ---------- 2 клас: десетици и единици ---------- */
  var tensOnes = (function () {
    var s = SVG(340, 250), i, j, x;
    for (i = 0; i < 4; i++) {
      x = 24 + i * 26;
      s += rect(x, 28, 16, 160, "f-sky-soft ln");
      for (j = 1; j < 10; j++) s += L(x, 28 + j * 16, x + 16, 28 + j * 16, "ln-thin");
      s += T(x + 8, 20, "10", "t-s t-m");
    }
    for (i = 0; i < 7; i++) s += rect(160 + i * 22, 172, 16, 16, ACC) + rect(160 + i * 22, 172, 16, 16, "ln");
    s += T(75, 212, "4 десетици", "t-m") + T(237, 212, "7 единици", "t-m");
    s += T(170, 240, "47 = 40 + 7", "t-b t-m");
    return s + "</svg>";
  })();

  /* ---------- 1 клас: геометрични фигури ---------- */
  var shapes = (function () {
    var s = SVG(340, 232);
    s += L(25, 56, 95, 56, "ln w3") + dot(25, 56, 4.5) + dot(95, 56, 4.5) + T(60, 116, "отсечка", "t-m");
    s += poly([[130, 92], [210, 92], [170, 20]], "f-sky-soft ln") + T(170, 116, "триъгълник", "t-m");
    s += circ(285, 56, 36, "f-sky-soft ln") + T(285, 116, "кръг", "t-m");
    s += rect(30, 138, 140, 58, "f-sky-soft ln") + T(100, 220, "правоъгълник", "t-m");
    s += rect(218, 131, 65, 65, "f-sky-soft ln") + T(250.5, 220, "квадрат", "t-m");
    // чертички: четирите страни на квадрата са равни
    s += tick([218, 131], [283, 131]) + tick([283, 131], [283, 196]) + tick([283, 196], [218, 196]) + tick([218, 196], [218, 131]);
    return s + "</svg>";
  })();

  /* ---------- 2 клас: обиколка ---------- */
  var perimeter = (function () {
    var s = SVG(340, 218);
    s += rect(65, 32, 210, 120, "f-sky-soft ln-acc w4");
    s += T(170, 24, "7 см", "t-m") + T(170, 174, "7 см", "t-m") + T(58, 97, "4 см", "t-e") + T(282, 97, "4 см");
    s += T(170, 206, "P = 7 + 4 + 7 + 4 = 22 см", "t-b t-m");
    return s + "</svg>";
  })();

  /* ---------- 2 клас: видове триъгълници според страните (мащаб 17 px за 1 см) ---------- */
  var triSides = (function () {
    var k = 17, Y = 96, s = SVG(340, 152);
    var eq = [[16, Y], [16 + 5 * k, Y], [16 + 2.5 * k, Y - 2.5 * Math.sqrt(3) * k]];
    var iso = [[119, Y], [119 + 6 * k, Y], [119 + 3 * k, Y - Math.sqrt(7) * k]];
    var sca = [[239, Y], [239 + 5 * k, Y], [239 + 1.8 * k, Y - 2.4 * k]];
    [[eq, ["5", "5", "5"]], [iso, ["6", "4", "4"]], [sca, ["5", "4", "3"]]].forEach(function (t) {
      var p = t[0], c = centroid(p);
      s += poly(p, "f-sky-soft ln");
      s += sideLabel(p[0], p[1], c, 17, t[1][0]) + sideLabel(p[1], p[2], c, 17, t[1][1]) + sideLabel(p[2], p[0], c, 17, t[1][2]);
    });
    s += tick(eq[0], eq[1]) + tick(eq[1], eq[2]) + tick(eq[2], eq[0]) + tick(iso[1], iso[2]) + tick(iso[2], iso[0]);
    s += T(58.5, 142, "равностранен", "t-m") + T(170, 142, "равнобедрен", "t-m") + T(281.5, 142, "разностранен", "t-m");
    return s + "</svg>";
  })();

  /* ---------- 4 и 7 клас: видове ъгли ---------- */
  var angleTypes = (function () {
    var s = SVG(340, 272);
    function panel(ox, oy, kind) {
      var o = "", V, A, B;
      if (kind === "acute") { V = [ox + 30, oy + 80]; A = [ox + 150, oy + 80]; B = at(V[0], V[1], 90, 50); o += sector(V[0], V[1], 26, 0, 50, ACC); }
      if (kind === "right") { V = [ox + 45, oy + 80]; A = [ox + 150, oy + 80]; B = [ox + 45, oy + 8]; o += rect(V[0], V[1] - 16, 16, 16, ACC) + rect(V[0], V[1] - 16, 16, 16, "ln-thin"); }
      if (kind === "obtuse") { V = [ox + 100, oy + 80]; A = [ox + 160, oy + 80]; B = at(V[0], V[1], 90, 130); o += sector(V[0], V[1], 26, 0, 130, ACC); }
      if (kind === "straight") { V = [ox + 85, oy + 80]; A = [ox + 155, oy + 80]; B = [ox + 15, oy + 80]; o += sector(V[0], V[1], 26, 0, 180, ACC); }
      o += L(V[0], V[1], A[0], A[1], "ln") + L(V[0], V[1], B[0], B[1], "ln") + dot(V[0], V[1], 3.5);
      return o;
    }
    s += panel(0, 6, "acute") + T(85, 110, "остър", "t-b t-m") + T(85, 128, "по-малък от 90°", "t-s t-m");
    s += panel(170, 6, "right") + T(255, 110, "прав", "t-b t-m") + T(255, 128, "точно 90°", "t-s t-m");
    s += panel(0, 142, "obtuse") + T(85, 246, "тъп", "t-b t-m") + T(85, 264, "между 90° и 180°", "t-s t-m");
    s += panel(170, 142, "straight") + T(255, 246, "изправен", "t-b t-m") + T(255, 264, "точно 180°", "t-s t-m");
    return s + "</svg>";
  })();

  /* ---------- 3 клас: видове триъгълници според ъглите ---------- */
  var triAngles = (function () {
    var s = SVG(340, 158);
    var rt = [[18, 118], [103, 118], [18, 40]], ac = [[125, 118], [215, 118], [178, 36]], ob = [[262, 118], [330, 118], [230, 50]];
    s += poly(rt, "f-sky-soft") + rect(18, 104, 14, 14, ACC) + rect(18, 104, 14, 14, "ln-thin") + poly(rt, "ln");
    s += poly(ac, "f-sky-soft") + angleMark(ac[0], ac[1], ac[2], 16, ACC) + angleMark(ac[1], ac[2], ac[0], 16, ACC) + angleMark(ac[2], ac[0], ac[1], 16, ACC) + poly(ac, "ln");
    s += poly(ob, "f-sky-soft") + angleMark(ob[0], ob[1], ob[2], 16, ACC) + poly(ob, "ln");
    s += T(60, 146, "правоъгълен", "t-m") + T(170, 146, "остроъгълен", "t-m") + T(278, 146, "тъпоъгълен", "t-m");
    return s + "</svg>";
  })();

  /* ---------- 3 клас: половинка, третинка, четвъртинка, десетинка ---------- */
  var unitFractions = (function () {
    var s = SVG(340, 190), rows = [[2, "половинка", "1/2"], [3, "третинка", "1/3"], [4, "четвъртинка", "1/4"], [10, "десетинка", "1/10"]];
    rows.forEach(function (rw, i) {
      var y = 12 + i * 46, n = rw[0], w = 200 / n, j;
      s += rect(100, y, 200, 28, "f-white") + rect(100, y, w, 28, ACC);
      for (j = 1; j < n; j++) s += L(100 + j * w, y, 100 + j * w, y + 28, "ln");
      s += rect(100, y, 200, 28, "ln");
      s += T(4, y + 19, rw[1]) + T(336, y + 19, rw[2], "t-b t-e");
    });
    return s + "</svg>";
  })();

  /* ---------- 4 и 6 клас: окръжност и кръг ---------- */
  var circle = (function () {
    var cx = 135, cy = 115, r = 88, s = SVG(340, 228), p = at(cx, cy, r, 55), q = at(cx, cy, r, 35), lr = at(cx, cy, r / 2, 55);
    s += circ(cx, cy, r, "f-sky-soft ln w3");
    s += L(cx - r, cy, cx + r, cy, "ln-grn w3") + L(cx, cy, p[0], p[1], "ln-acc w3") + dot(cx, cy, 4.5);
    s += T(lr[0] - 11, lr[1] - 3, "r", "t-b t-acc t-m") + T(90, 134, "d", "t-b t-grn t-m") + T(cx, 136, "O", "t-b t-m");
    s += L(234, 36, q[0] + 2, q[1] - 1, "ln-thin") + T(238, 40, "окръжност", "t-s");
    s += L(234, 210, 172, 172, "ln-thin") + T(238, 214, "кръг", "t-s");
    s += T(238, 100, "O — център", "t-s") + T(238, 122, "r — радиус", "t-s t-acc") + T(238, 144, "d — диаметър", "t-s t-grn");
    s += T(238, 174, "d = 2 · r", "t-b");
    return s + "</svg>";
  })();

  /* ---------- 4 клас: лице с квадратчета ---------- */
  var area = (function () {
    var s = SVG(340, 232), k = 34, x0 = 68, y0 = 30, i;
    s += rect(x0, y0, 6 * k, 4 * k, "f-sky-soft") + rect(x0 + 5 * k, y0, k, k, ACC);
    for (i = 1; i < 6; i++) s += L(x0 + i * k, y0, x0 + i * k, y0 + 4 * k, "ln-thin");
    for (i = 1; i < 4; i++) s += L(x0, y0 + i * k, x0 + 6 * k, y0 + i * k, "ln-thin");
    s += rect(x0, y0, 6 * k, 4 * k, "ln");
    s += T(170, 22, "6 см", "t-m") + T(60, 103, "4 см", "t-e") + T(279, 52, "1 см²", "t-s t-acc");
    s += T(170, 196, "S = 6 · 4 = 24 см²", "t-b t-m") + T(170, 220, "4 реда по 6 квадратчета", "t-s t-m");
    return s + "</svg>";
  })();

  /* ---------- 5 клас: дроб ---------- */
  var fraction = (function () {
    var cx = 95, cy = 100, r = 78, s = SVG(340, 190);
    function q(a1, a2, c) { return sector(cx, cy, r, a1, a2, c); }
    s += q(0, 90, "f-white") + q(270, 360, ACC) + q(180, 270, ACC) + q(90, 180, ACC);
    s += L(cx - r, cy, cx + r, cy, "ln") + L(cx, cy - r, cx, cy + r, "ln") + circ(cx, cy, r, "ln w3");
    s += T(226, 62, "3", "t-b t-m") + L(212, 70, 240, 70, "ln") + T(226, 90, "4", "t-b t-m");
    s += T(252, 62, "числител") + T(252, 90, "знаменател");
    s += rect(200, 128, 16, 16, ACC) + rect(200, 128, 16, 16, "ln-thin") + T(224, 141, "изядени 3/4");
    s += rect(200, 158, 16, 16, "f-white ln-thin") + T(224, 171, "остава 1/4");
    return s + "</svg>";
  })();

  /* ---------- 5 клас: развивка на кутия 5 × 3 × 2 см (мащаб 21 px за 1 см) ---------- */
  var boxNet = (function () {
    var s = SVG(340, 218), xs = [34, 76, 181, 223, 328], ys = [28, 70, 133, 175];
    function face(x1, y1, x2, y2, fill, txt) { return rect(x1, y1, x2 - x1, y2 - y1, fill) + rect(x1, y1, x2 - x1, y2 - y1, "ln") + T((x1 + x2) / 2, (y1 + y2) / 2 + 5, txt, "t-b t-m"); }
    s += face(xs[1], ys[0], xs[2], ys[1], ACC, "10");
    s += face(xs[0], ys[1], xs[1], ys[2], GRN, "6") + face(xs[1], ys[1], xs[2], ys[2], SKY, "15");
    s += face(xs[2], ys[1], xs[3], ys[2], GRN, "6") + face(xs[3], ys[1], xs[4], ys[2], SKY, "15");
    s += face(xs[1], ys[2], xs[2], ys[3], ACC, "10");
    s += T(128.5, 20, "5 см", "t-s t-m") + T(55, 62, "2 см", "t-s t-m") + T(28, 106, "3 см", "t-s t-e");
    s += T(170, 206, "S = 2 · (15 + 6 + 10) = 62 см²", "t-b t-m");
    return s + "</svg>";
  })();

  /* ---------- 4 и 6 клас: геометрични тела ---------- */
  var solids = (function () {
    var s = SVG(340, 286), H = "ln-thin ln-dash";
    // куб
    s += poly([[24, 42], [74, 42], [74, 92], [24, 92]], "f-sky-soft") + poly([[24, 42], [46, 24], [96, 24], [74, 42]], "f-white") + poly([[74, 42], [96, 24], [96, 74], [74, 92]], "f-sky-soft");
    s += '<path class="' + H + '" d="M24 92 L46 74 L96 74 M46 74 L46 24"/>';
    s += '<path class="ln" d="M24 42 H74 V92 H24 Z M24 42 L46 24 H96 L74 42 M96 24 V74 L74 92"/>';
    s += T(60, 118, "куб", "t-m");
    // правоъгълен паралелепипед
    s += poly([[128, 52], [200, 52], [200, 92], [128, 92]], "f-sky-soft") + poly([[128, 52], [154, 32], [226, 32], [200, 52]], "f-white") + poly([[200, 52], [226, 32], [226, 72], [200, 92]], "f-sky-soft");
    s += '<path class="' + H + '" d="M128 92 L154 72 L226 72 M154 72 L154 32"/>';
    s += '<path class="ln" d="M128 52 H200 V92 H128 Z M128 52 L154 32 H226 L200 52 M226 32 V72 L200 92"/>';
    s += T(177, 118, "правоъгълен", "t-m") + T(177, 136, "паралелепипед", "t-m");
    // пирамида
    s += poly([[244, 92], [304, 92], [285, 20]], "f-sky-soft") + poly([[304, 92], [326, 74], [285, 20]], "f-white");
    s += '<path class="' + H + '" d="M244 92 L266 74 L326 74 M266 74 L285 20"/>';
    s += '<path class="ln" d="M244 92 H304 L326 74 L285 20 Z M304 92 L285 20"/>';
    s += T(285, 118, "пирамида", "t-m");
    // цилиндър
    s += '<path class="f-sky-soft" d="M23 168 L23 240 A34 10 0 0 0 91 240 L91 168 Z"/>';
    s += '<path class="' + H + '" d="M23 240 A34 10 0 0 1 91 240"/>';
    s += '<path class="ln" d="M23 168 L23 240 A34 10 0 0 0 91 240 L91 168"/>' + '<ellipse class="f-white ln" cx="57" cy="168" rx="34" ry="10"/>';
    s += T(57, 274, "цилиндър", "t-m");
    // конус
    s += '<path class="f-sky-soft" d="M170 156 L132 240 A38 10 0 0 0 208 240 Z"/>';
    s += '<path class="' + H + '" d="M132 240 A38 10 0 0 1 208 240"/>';
    s += '<path class="ln" d="M170 156 L132 240 A38 10 0 0 0 208 240 Z"/>';
    s += T(170, 274, "конус", "t-m");
    // кълбо
    s += circ(283, 200, 46, "f-sky-soft ln");
    s += '<path class="' + H + '" d="M237 200 A46 13 0 0 1 329 200"/>' + '<path class="ln-thin" d="M237 200 A46 13 0 0 0 329 200"/>';
    s += T(283, 274, "кълбо", "t-m");
    return s + "</svg>";
  })();

  /* ---------- 5 клас: процент ---------- */
  var percent = (function () {
    var s = SVG(340, 166), i;
    s += rect(20, 54, 300, 40, "f-white") + rect(20, 54, 60, 40, ACC);
    for (i = 1; i < 10; i++) s += L(20 + i * 30, 54, 20 + i * 30, 94, i === 2 ? "ln" : "ln-thin");
    s += rect(20, 54, 300, 40, "ln");
    s += T(20, 44, "0%", "t-s t-m") + T(80, 44, "20%", "t-s t-m t-acc") + T(320, 44, "100%", "t-s t-m");
    s += T(20, 114, "0", "t-s t-m") + T(80, 114, "30", "t-s t-m t-acc") + T(320, 114, "150", "t-s t-m");
    s += T(170, 150, "20% от 150 = 30", "t-b t-m");
    return s + "</svg>";
  })();

  /* ---------- 6 клас: отрицателни числа на числовата ос ---------- */
  var integers = (function () {
    var s = SVG(340, 238), u = 21, x0 = 170;
    var X = function (n) { return x0 + n * u; };
    s += "<defs>" + arrowDef("ar", "f-navy") + arrowDef("ar-s", "f-sky") + "</defs>";
    function axis(y) {
      var o = L(10, y, 332, y, "ln", ' marker-end="url(#ar)"'), n;
      for (n = -7; n <= 7; n++) o += L(X(n), y - 6, X(n), y + 6, n === 0 ? "ln w3" : "ln") + T(X(n), y + 22, n < 0 ? "−" + (-n) : String(n), "t-s t-m");
      return o;
    }
    // ос 1: −5 и 5 са на еднакво разстояние от 0
    s += '<path class="ln-acc w1" d="M170 82 A52.5 32 0 0 0 65 82"/><path class="ln-acc w1" d="M170 82 A52.5 32 0 0 1 275 82"/>';
    s += axis(90) + dot(X(-5), 90, 5.5, "f-acc") + dot(X(5), 90, 5.5, "f-acc");
    s += T(117.5, 42, "|−5| = 5", "t-s t-m t-acc") + T(222.5, 42, "|5| = 5", "t-s t-m t-acc");
    s += T(96, 136, "отрицателни", "t-s t-m") + T(244, 136, "положителни", "t-s t-m");
    // ос 2: −3 е вдясно от −7
    s += axis(200) + dot(X(-7), 200, 5.5, "f-sky") + dot(X(-3), 200, 5.5, "f-sky");
    s += L(X(-7) + 8, 184, X(-3) - 6, 184, "ln-sky", ' marker-end="url(#ar-s)"') + T(X(-5), 174, "−3 &gt; −7", "t-b t-m");
    return s + "</svg>";
  })();

  /* ---------- 6 клас: координатна система ---------- */
  var coord = (function () {
    var s = SVG(340, 300), u = 26, ox = 170, oy = 150, n;
    var X = function (x) { return ox + x * u; }, Y = function (y) { return oy - y * u; };
    s += "<defs>" + arrowDef("ar", "f-navy") + arrowDef("ar-a", "f-acc") + "</defs>";
    for (n = -5; n <= 5; n++) {
      if (n === 0) continue;
      s += L(X(n), Y(5), X(n), Y(-5), "ln-thin", ' opacity="0.45"') + L(X(-5), Y(n), X(5), Y(n), "ln-thin", ' opacity="0.45"');
      s += T(X(n), oy - 7, n < 0 ? "−" + (-n) : String(n), "t-s t-m") + T(ox - 6, Y(n) + 4.5, n < 0 ? "−" + (-n) : String(n), "t-s t-e");
    }
    s += L(30, oy, 318, oy, "ln", ' marker-end="url(#ar)"') + L(ox, 290, ox, 8, "ln", ' marker-end="url(#ar)"');
    s += T(326, oy + 18, "x", "t-b t-m") + T(184, 18, "y", "t-b t-m") + T(ox - 7, oy + 15, "O", "t-b t-e");
    s += T(230, 60, "I", "t-b t-m") + T(230, 78, "(+; +)", "t-s t-m") + T(110, 60, "II", "t-b t-m") + T(110, 78, "(−; +)", "t-s t-m");
    s += T(110, 252, "III", "t-b t-m") + T(110, 270, "(−; −)", "t-s t-m") + T(230, 252, "IV", "t-b t-m") + T(230, 270, "(+; −)", "t-s t-m");
    // от O: 3 надясно и 2 надолу
    s += L(ox, oy, X(3) - 2, oy, "ln-acc", ' marker-end="url(#ar-a)"') + L(X(3), oy, X(3), Y(-2) - 6, "ln-acc ln-dash", ' marker-end="url(#ar-a)"');
    s += dot(X(3), Y(-2), 5.5, "f-acc") + T(X(3) + 9, Y(-2) + 22, "A(3; −2)", "t-b");
    return s + "</svg>";
  })();

  /* ---------- 6 и 9 клас: множества (диаграма на Вен) ---------- */
  var venn = (function () {
    var s = SVG(340, 232);
    s += circ(130, 95, 70, "f-sky-soft") + circ(210, 95, 70, "f-sky-soft");
    s += '<path class="' + ACC + '" d="M170 37.6 A70 70 0 0 1 170 152.4 A70 70 0 0 1 170 37.6 Z"/>';
    s += circ(130, 95, 70, "ln") + circ(210, 95, 70, "ln");
    s += T(66, 36, "A", "t-b t-m") + T(274, 36, "B", "t-b t-m");
    s += T(100, 90, "1", "t-b t-m") + T(100, 118, "2", "t-b t-m") + T(170, 90, "3", "t-b t-m") + T(170, 118, "4", "t-b t-m") + T(240, 104, "5", "t-b t-m");
    s += T(170, 196, "A ∩ B = {3, 4}", "t-m t-acc t-b") + T(170, 220, "A ∪ B = {1, 2, 3, 4, 5}", "t-m");
    return s + "</svg>";
  })();

  /* ---------- 7 клас: успоредни прави и секуща ---------- */
  var parallel = (function () {
    var s = SVG(340, 262), k = Math.cos(rad(72)) / Math.sin(rad(72)), P1 = [190, 70], P2 = [190 - 90 * k, 160];
    s += sector(P1[0], P1[1], 26, 180, 252, ACC) + sector(P1[0], P1[1], 26, 252, 360, GRN) + sector(P2[0], P2[1], 26, 0, 72, ACC);
    s += L(20, 70, 320, 70, "ln") + L(20, 160, 320, 160, "ln") + L(P2[0] - 45 * k, 205, P1[0] + 48 * k, 22, "ln");
    s += dot(P1[0], P1[1], 3.5) + dot(P2[0], P2[1], 3.5);
    var a = at(P1[0], P1[1], 42, 216), b = at(P1[0], P1[1], 42, 306), c = at(P2[0], P2[1], 42, 36);
    s += T(a[0], a[1] + 5, "72°", "t-s t-m t-b t-acc") + T(b[0], b[1] + 5, "108°", "t-s t-m t-b t-grn") + T(c[0], c[1] + 5, "72°", "t-s t-m t-b t-acc");
    s += T(26, 62, "a", "t-b") + T(26, 152, "b", "t-b") + T(P1[0] + 48 * k + 8, 32, "c", "t-b") + T(320, 40, "a ∥ b", "t-e");
    s += rect(20, 211, 14, 14, ACC) + T(42, 223, "кръстни ъгли: 72° = 72°", "t-s");
    s += rect(20, 235, 14, 14, GRN) + T(42, 247, "прилежащи ъгли: 72° + 108° = 180°", "t-s");
    return s + "</svg>";
  })();

  /* ---------- 6 и 9 клас: Питагорова теорема (катети 6 и 8, хипотенуза 10; 14 px за 1) ---------- */
  var pythagoras = (function () {
    var u = 14, X = function (x) { return 114 + u * x; }, Y = function (y) { return 216 - u * y; };
    var C = [X(0), Y(0)], A = [X(0), Y(6)], B = [X(8), Y(0)], s = SVG(340, 340);
    s += poly([C, A, [X(-6), Y(6)], [X(-6), Y(0)]], SKY) + poly([C, A, [X(-6), Y(6)], [X(-6), Y(0)]], "ln");
    s += poly([C, B, [X(8), Y(-8)], [X(0), Y(-8)]], GRN) + poly([C, B, [X(8), Y(-8)], [X(0), Y(-8)]], "ln");
    s += poly([A, B, [X(14), Y(8)], [X(6), Y(14)]], ACC) + poly([A, B, [X(14), Y(8)], [X(6), Y(14)]], "ln");
    s += poly([C, A, B], "f-white ln w3") + '<path class="ln-thin" d="M' + C[0] + " " + (C[1] - 12) + " H" + (C[0] + 12) + " V" + C[1] + '"/>';
    s += T(X(-3), Y(3) - 6, "a = 6", "t-s t-m") + T(X(-3), Y(3) + 15, "a² = 36", "t-m");
    s += T(X(4), Y(-4) - 6, "b = 8", "t-s t-m") + T(X(4), Y(-4) + 15, "b² = 64", "t-m");
    s += T(X(7), Y(11) - 6, "c = 10", "t-s t-m") + T(X(7), Y(11) + 15, "c² = 100", "t-m");
    var cc = centroid([C, A, B]);
    s += sideLabel(C, A, cc, -11, "a", "t-b") + sideLabel(C, B, cc, -11, "b", "t-b") + sideLabel(A, B, cc, -12, "c", "t-b");
    s += T(X(-6) + 52, 58, "a² + b² = c²", "t-b t-m") + T(X(-6) + 52, 82, "36 + 64 = 100", "t-m");
    return s + "</svg>";
  })();

  /* ---------- 9 клас: линейна функция y = −2x + 4 ---------- */
  var linear = (function () {
    var u = 28, X = function (x) { return 60 + u * (x + 3); }, Y = function (y) { return 20 + u * (6 - y); }, s = SVG(340, 290), n;
    s += "<defs>" + arrowDef("ar", "f-navy") + "</defs>";
    for (n = -3; n <= 5; n++) if (n) s += L(X(n), Y(6), X(n), Y(-3), "ln-thin", ' opacity="0.4"');
    for (n = -3; n <= 6; n++) if (n) s += L(X(-3), Y(n), X(5), Y(n), "ln-thin", ' opacity="0.4"');
    s += L(X(-3) - 10, Y(0), X(5) + 18, Y(0), "ln", ' marker-end="url(#ar)"') + L(X(0), Y(-3) + 10, X(0), Y(6) - 12, "ln", ' marker-end="url(#ar)"');
    s += T(X(5) + 22, Y(0) + 18, "x", "t-b t-m") + T(X(0) + 13, 14, "y", "t-b t-m") + T(X(0) - 6, Y(0) + 17, "O", "t-b t-e");
    s += T(X(1), Y(0) + 17, "1", "t-s t-m") + T(X(0) - 6, Y(1) + 4.5, "1", "t-s t-e");
    s += L(X(-1), Y(6), X(3.5), Y(-3), "ln-acc");
    s += dot(X(0), Y(4), 5) + dot(X(2), Y(0), 5);
    s += T(X(0) + 10, Y(4) - 6, "(0; 4)", "t-s t-b") + T(X(2) + 10, Y(0) - 8, "(2; 0)", "t-s t-b");
    s += T(X(1.5), Y(5.4), "y = −2x + 4", "t-b t-acc");
    return s + "</svg>";
  })();

  /* ---------- 9 клас: парабола y = ax² ---------- */
  var parabola = (function () {
    var u = 22, X = function (x) { return 170 + u * x; }, Y = function (y) { return 20 + u * (9 - y); }, s = SVG(340, 340), n;
    s += "<defs>" + arrowDef("ar", "f-navy") + "</defs>";
    for (n = -3; n <= 3; n++) if (n) s += L(X(n), Y(9), X(n), Y(-5), "ln-thin", ' opacity="0.4"');
    for (n = -5; n <= 9; n++) if (n) s += L(X(-3), Y(n), X(3), Y(n), "ln-thin", ' opacity="0.4"');
    s += L(X(-3) - 26, Y(0), X(3) + 30, Y(0), "ln", ' marker-end="url(#ar)"') + L(X(0), Y(-5) + 8, X(0), 6, "ln", ' marker-end="url(#ar)"');
    s += T(X(3) + 34, Y(0) + 18, "x", "t-b t-m") + T(X(0) + 13, 16, "y", "t-b t-m");
    s += '<polyline class="ln-sky w3" points="' + polyline(function (x) { return 2 * x * x; }, -2.1, 2.1, 0.05, X, Y) + '"/>';
    s += '<polyline class="ln-acc" points="' + polyline(function (x) { return -x * x; }, -2.2, 2.2, 0.05, X, Y) + '"/>';
    [[1, 2], [-1, 2], [2, 8], [-2, 8]].forEach(function (p) { s += dot(X(p[0]), Y(p[1]), 4.5, "f-sky"); });
    [[1, -1], [-1, -1], [2, -4], [-2, -4]].forEach(function (p) { s += dot(X(p[0]), Y(p[1]), 4.5, "f-acc"); });
    s += dot(X(0), Y(0), 4.5);
    s += T(X(1) + 9, Y(2) + 5, "(1; 2)", "t-s") + T(X(2) + 9, Y(8) + 5, "(2; 8)", "t-s");
    s += T(X(1) + 9, Y(-1) + 6, "(1; −1)", "t-s") + T(X(2) + 9, Y(-4) + 5, "(2; −4)", "t-s");
    s += T(X(-2) - 14, Y(6.6), "y = 2x²", "t-b t-sky t-e") + T(X(-2) - 14, Y(-3.6), "y = −x²", "t-b t-acc t-e");
    return s + "</svg>";
  })();

  KOREN.registerFigures([
    {
      id: "math-clock-3",
      skills: [{ id: "math.g1.clock", after: 1 }],
      title: "Часовник, който показва 3 часа",
      alt: "Кръгъл часовник с числата от 1 до 12. Голямата стрелка сочи 12, а малката стрелка сочи 3. Часът е точно 3. Вдясно е обяснено: голямата стрелка показва минутите, малката стрелка показва часа.",
      caption: "Голямата стрелка сочи 12, малката – 3: часът е точно 3.",
      svg: clock3
    },
    {
      id: "math-clock-angles",
      skills: [{ id: "math.g3.angle-types", after: 1 }],
      title: "Ъгълът между стрелките на часовника",
      alt: "Три часовника. В 1 час стрелките сочат 12 и 1 и образуват остър ъгъл. В 3 часа сочат 12 и 3 и образуват прав ъгъл, отбелязан с квадратче. В 5 часа сочат 12 и 5 и образуват тъп ъгъл. Ъгълът между стрелките е оцветен.",
      caption: "В 1 час ъгълът е остър, в 3 часа – прав, в 5 часа – тъп.",
      svg: clockAngles
    },
    {
      id: "math-tens-ones-47",
      skills: [{ id: "math.numbers.to-100", after: 1 }],
      title: "Числото 47: десетици и единици",
      alt: "Четири пръчици по 10 кубчета – това са 4 десетици. До тях има 7 отделни кубчета – 7 единици. Отдолу пише: 47 = 40 + 7.",
      caption: "47 = 4 десетици и 7 единици = 40 + 7.",
      svg: tensOnes
    },
    {
      id: "math-shapes",
      skills: ["math.geometry.shapes"],
      title: "Геометрични фигури",
      alt: "Пет фигури с надписи. Отсечка – права линия между две точки. Триъгълник – 3 страни и 3 върха. Кръг – кръгла фигура без ъгли. Правоъгълник – 4 страни, по-дълъг, отколкото е висок. Квадрат – 4 равни страни, отбелязани с чертички.",
      caption: "Отсечка, триъгълник, кръг, правоъгълник и квадрат.",
      svg: shapes
    },
    {
      id: "math-perimeter-7-4",
      skills: [{ id: "math.geometry.perimeter", after: 1 }],
      title: "Обиколка на правоъгълник 7 см на 4 см",
      alt: "Правоъгълник с дълги страни 7 см и къси страни 4 см. Контурът на правоъгълника е оцветен, защото обиколката е дължината на целия контур. Отдолу пише: P = 7 + 4 + 7 + 4 = 22 см.",
      caption: "Обиколката е сборът от дължините на четирите страни.",
      svg: perimeter
    },
    {
      id: "math-triangle-sides",
      skills: [{ id: "math.g2.triangle-types", after: 1 }],
      title: "Видове триъгълници според страните",
      alt: "Три триъгълника. Равностранен със страни 5, 5 и 5 см – трите страни са отбелязани с чертички като равни. Равнобедрен със страни 4, 4 и 6 см – двете страни по 4 см са отбелязани като равни. Разностранен със страни 3, 4 и 5 см – няма равни страни.",
      caption: "Чертичките показват равните страни. Дължините са в сантиметри.",
      svg: triSides
    },
    {
      id: "math-angle-types",
      skills: ["math.g4.degrees", "math.geometry.angles"],
      title: "Видове ъгли",
      alt: "Четири ъгъла. Остър ъгъл – по-малък от 90°. Прав ъгъл – точно 90°, отбелязан с квадратче. Тъп ъгъл – между 90° и 180°. Изправен ъгъл – точно 180°, двете му рамене лежат на една права.",
      caption: "Остър, прав, тъп и изправен ъгъл.",
      svg: angleTypes
    },
    {
      id: "math-triangle-angles",
      skills: ["math.g3.triangle-angles"],
      title: "Видове триъгълници според ъглите",
      alt: "Три триъгълника. Правоъгълен – има прав ъгъл, отбелязан с квадратче. Остроъгълен – трите му ъгъла са остри и са оцветени. Тъпоъгълен – има един тъп ъгъл, който е оцветен.",
      caption: "Правоъгълен, остроъгълен и тъпоъгълен триъгълник.",
      svg: triAngles
    },
    {
      id: "math-unit-fractions",
      skills: ["math.g3.unit-fractions"],
      title: "Половинка, третинка, четвъртинка, десетинка",
      alt: "Четири еднакво дълги ленти. Първата е разделена на 2 равни части, втората на 3, третата на 4, четвъртата на 10. Във всяка лента е оцветена една част: половинка 1/2, третинка 1/3, четвъртинка 1/4 и десетинка 1/10. Колкото повече са частите, толкова по-малка е оцветената част.",
      caption: "Колкото повече са равните части, толкова по-малка е всяка.",
      svg: unitFractions
    },
    {
      id: "math-circle",
      skills: ["math.g4.circle", "math.geometry.circle"],
      title: "Окръжност, кръг, център, радиус и диаметър",
      alt: "Окръжност с център O. Линията е окръжността, а оцветената част вътре е кръгът. От центъра O до окръжността е начертан радиусът r. През центъра минава диаметърът d, който е два пъти по-дълъг от радиуса: d = 2 · r.",
      caption: "Радиусът r е от центъра до окръжността, диаметърът d = 2 · r.",
      svg: circle
    },
    {
      id: "math-area-6x4",
      skills: [{ id: "math.geometry.area-rectangle", after: 1 }],
      title: "Лице на правоъгълник 6 см на 4 см",
      alt: "Правоъгълник 6 см на 4 см, разделен на квадратчета по 1 см². Има 4 реда по 6 квадратчета, общо 24. Едно квадратче е оцветено и надписано 1 см². Отдолу пише: S = 6 · 4 = 24 см².",
      caption: "Лицето показва колко квадратчета по 1 см² покриват фигурата.",
      svg: area
    },
    {
      id: "math-fraction-3-4",
      skills: [{ id: "math.fractions.intro", after: 1 }],
      title: "Дробта 3/4",
      alt: "Пица, разрязана на 4 равни парчета. 3 парчета са оцветени – те са изядени, а 1 парче е бяло – то остава. Вдясно е дробта 3/4: горе е числителят 3, долу е знаменателят 4. Изядени са 3/4, остава 1/4.",
      caption: "Знаменателят 4 казва на колко части е разделено цялото, числителят 3 – колко взимаме.",
      svg: fraction
    },
    {
      id: "math-box-net",
      skills: [{ id: "math.g5.surface-area", after: 1 }],
      title: "Развивка на кутия 5 см × 3 см × 2 см",
      alt: "Развивка на правоъгълен паралелепипед с измерения 5 см, 3 см и 2 см. Шестте стени са по двойки еднакви: две стени с лице 15 см² (5 на 3), две с лице 6 см² (2 на 3) и две с лице 10 см² (5 на 2). Еднаквите стени са в един цвят. Отдолу пише: S = 2 · (15 + 6 + 10) = 62 см².",
      caption: "Лицето на повърхнината е сборът от лицата на шестте стени.",
      svg: boxNet
    },
    {
      id: "math-solids",
      skills: ["math.g4.solids", "math.g6.solids"],
      title: "Геометрични тела",
      alt: "Шест тела. Горе са телата със стени, ръбове и върхове: куб, правоъгълен паралелепипед и пирамида. Долу са телата с крива повърхнина: цилиндър, конус и кълбо. Невидимите ръбове и линии са начертани с прекъсната линия.",
      caption: "Горе – тела със стени и ръбове. Долу – тела с крива повърхнина.",
      svg: solids
    },
    {
      id: "math-percent-bar",
      skills: [{ id: "math.percent.intro", after: 1 }],
      title: "20% от 150",
      alt: "Лента, разделена на 10 равни части по 10%. Цялата лента е 100% и отговаря на числото 150. Първите две части са оцветени: това са 20%, и под тях пише 30. Отдолу пише: 20% от 150 = 30.",
      caption: "Цялото е 100%. 20% от 150 са 30.",
      svg: percent
    },
    {
      id: "math-integers-line",
      skills: [{ id: "math.integers.intro", after: 1 }],
      title: "Отрицателни числа на числовата ос",
      alt: "Две числови оси с числата от −7 до 7. На горната ос са отбелязани −5 и 5. Дъгите показват, че и двете числа са на разстояние 5 от 0: |−5| = 5 и |5| = 5. Вляво от 0 са отрицателните числа, вдясно – положителните. На долната ос са отбелязани −7 и −3, а стрелка надясно показва, че −3 > −7.",
      caption: "−5 и 5 са противоположни числа. Колкото по-надясно, толкова по-голямо.",
      svg: integers
    },
    {
      id: "math-coordinate-a",
      skills: [{ id: "math.graphs.coordinate-plane", after: 1 }],
      title: "Точката A(3; −2) в координатната система",
      alt: "Правоъгълна координатна система с оси x и y, пресичат се в O. Числата по осите са от −5 до 5. Квадрантите са отбелязани: I (+; +) горе вдясно, II (−; +) горе вляво, III (−; −) долу вляво, IV (+; −) долу вдясно. От O стрелка води 3 надясно, после 2 надолу до точката A(3; −2), която е в IV квадрант.",
      caption: "За A(3; −2): от O вървим 3 надясно и 2 надолу.",
      svg: coord
    },
    {
      id: "math-venn",
      skills: [{ id: "math.g6.sets", after: 1 }, { id: "math.g9.probability-sets", after: 1 }],
      title: "Сечение и обединение на две множества",
      alt: "Два кръга, които се застъпват: множество A и множество B. Само в A са 1 и 2. В общата част са 3 и 4. Само в B е 5. Общата част е оцветена. Отдолу пише: A ∩ B = {3, 4} и A ∪ B = {1, 2, 3, 4, 5}.",
      caption: "Сечението е общата част, обединението – всичко в двата кръга.",
      svg: venn
    },
    {
      id: "math-parallel-secant",
      skills: [{ id: "math.g7.parallel-lines", after: 1 }],
      title: "Успоредни прави и секуща",
      alt: "Две успоредни прави a и b, пресечени от правата c. Два кръстни ъгъла по 72° са оцветени в един цвят: единият е под правата a вляво от c, другият е над правата b вдясно от c. До втория, от същата страна на c, е прилежащият ъгъл 108°. Отдолу пише: кръстни ъгли 72° = 72°, прилежащи ъгли 72° + 108° = 180°.",
      caption: "Кръстните ъгли са равни, прилежащите имат сбор 180°.",
      svg: parallel
    },
    {
      id: "math-pythagoras",
      skills: [{ id: "math.g9.metric-pythagoras", after: 1 }, { id: "math.g6.pythagorean-triples", after: 1 }],
      title: "Питагорова теорема: катети 6 и 8, хипотенуза 10",
      alt: "Правоъгълен триъгълник с катети a = 6 и b = 8 и хипотенуза c = 10. Правият ъгъл е отбелязан. Върху всяка страна е построен квадрат: върху a с лице 36, върху b с лице 64, върху c с лице 100. Горе вляво пише: a² + b² = c², 36 + 64 = 100.",
      caption: "Квадратите върху катетите заедно са колкото квадрата върху хипотенузата.",
      svg: pythagoras
    },
    {
      id: "math-linear-graph",
      skills: [{ id: "math.g9.functions-linear", after: 1 }],
      title: "Графика на y = −2x + 4",
      alt: "Координатна система с мрежа. Правата y = −2x + 4 минава през точките (0; 4) на оста Oy и (2; 0) на оста Ox. Правата слиза надясно, защото k = −2 е отрицателно – функцията намалява.",
      caption: "Две точки стигат, за да начертаеш правата.",
      svg: linear
    },
    {
      id: "math-parabola",
      skills: [{ id: "math.g9.functions-quadratic-basic", after: 1 }],
      title: "Параболите y = 2x² и y = −x²",
      alt: "Координатна система с две параболи с връх в O(0; 0) и ос на симетрия Oy. Параболата y = 2x² е с „рогата“ нагоре и минава през (1; 2), (−1; 2), (2; 8) и (−2; 8). Параболата y = −x² е с „рогата“ надолу и минава през (1; −1), (−1; −1), (2; −4) и (−2; −4).",
      caption: "При a > 0 „рогата“ са нагоре, при a < 0 – надолу.",
      svg: parabola
    }
  ]);
})();
