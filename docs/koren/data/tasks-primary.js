/* Корен – задачи с картинка, математика 1.–4. клас (v0.7.0). Правила: koren/Рояк-4/Задание-картинки.md. Проверка: node koren/tools/check-figures.js
   Във всеки генератор чертежът и верният отговор се смятат от едни и същи числа. */
(function (K) {
  "use strict";
  /* ---------- числа и избори ---------- */
  function mnogo(m) { return m === "цветя" ? "цветята" : m + "те"; }
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function rep(n, f) { var s = "", i; for (i = 0; i < n; i++) s += f(i); return s; }
  function sp(n) { return n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function num(prompt, answer, hints, explanation, unit) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    return e;
  }
  // избор: верният + до 3 различни грешни, разбъркани
  function cho(rng, prompt, right, wrong, hints, explanation) {
    var o = [String(right)];
    wrong.forEach(function (w) { w = String(w); if (o.length < 4 && o.indexOf(w) < 0) o.push(w); });
    o = shuffle(rng, o);
    return { type: "choice", prompt: prompt, choices: o, answer: o.indexOf(String(right)), hints: hints, explanation: explanation };
  }
  function pic(ex, alt, svg) { ex.fig = { alt: alt, svg: svg }; return ex; }
  function gen(id, name, fn) { K.registerTaskGenerator(id, name, fn); }
  function noCarry(fn) { return function (rng) { return (K.noCarry ? K.noCarry(fn) : fn)(rng); }; }  // определена е в math.js

  /* ---------- рисуване ---------- */
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };
  function R(n) { return Math.round(n * 100) / 100; }
  function T(x, y, s, c) { return '<text class="t ' + (c == null ? "t-m" : c) + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function L(x1, y1, x2, y2, c) { return '<path class="' + (c || "ln") + '" d="M' + R(x1) + " " + R(y1) + " L" + R(x2) + " " + R(y2) + '"/>'; }
  function P(d, c) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function rect(x, y, w, h, c, rx) { return '<rect class="' + c + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"' + (rx ? ' rx="' + rx + '"' : "") + "/>"; }
  function circ(x, y, r, c) { return '<circle class="' + c + '" cx="' + R(x) + '" cy="' + R(y) + '" r="' + R(r) + '"/>'; }
  function ell(x, y, a, b, c) { return '<ellipse class="' + c + '" cx="' + R(x) + '" cy="' + R(y) + '" rx="' + R(a) + '" ry="' + R(b) + '"/>'; }
  function poly(pts, c) { return '<polygon class="' + c + '" points="' + pts.map(function (p) { return R(p[0]) + "," + R(p[1]); }).join(" ") + '"/>'; }
  function at(cx, cy, r, deg) { var a = deg * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; }
  function arrow(x1, y1, x2, y2, c, f) {
    var a = Math.atan2(y2 - y1, x2 - x1), q = function (d, s) { return [x2 - d * Math.cos(a) + s * Math.sin(a), y2 - d * Math.sin(a) - s * Math.cos(a)]; };
    return L(x1, y1, x2 - 6 * Math.cos(a), y2 - 6 * Math.sin(a), c || "ln") + poly([[x2, y2], q(10, 5), q(10, -5)], f || "f-navy");
  }
  function cross(x, y, r) { return L(x - r, y - r, x + r, y + r, "ln-red w3") + L(x - r, y + r, x + r, y - r, "ln-red w3"); }
  function centroid(p) { var x = 0, y = 0; p.forEach(function (a) { x += a[0]; y += a[1]; }); return [x / p.length, y / p.length]; }
  // надпис до средата на страна AB, навън от центъра C
  function sideLabel(A, B, C, d, s, c) {
    var mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, dx = B[0] - A[0], dy = B[1] - A[1], l = Math.sqrt(dx * dx + dy * dy), nx = -dy / l, ny = dx / l;
    if (nx * (C[0] - mx) + ny * (C[1] - my) > 0) { nx = -nx; ny = -ny; }
    return T(mx + nx * (d + 12 * Math.abs(nx)), my + ny * d + 5, s, c || "t-m");
  }
  // завърта и мащабира точки, така че да се съберат в правоъгълник w × h с център (cx; cy)
  function fit(pts, rot, w, h, cx, cy) {
    var a = rot * Math.PI / 180, q = pts.map(function (p) { return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; });
    var xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys), k = Math.min(w / (x1 - x0), h / (y1 - y0));
    return q.map(function (p) { return [cx + (p[0] - (x0 + x1) / 2) * k, cy + (p[1] - (y0 + y1) / 2) * k]; });
  }
  // триъгълник по три страни: a, b, c (c е основата)
  function triBySides(a, b, c) { var x = (b * b + c * c - a * a) / (2 * c); return [[0, 0], [c, 0], [x, -Math.sqrt(b * b - x * x)]]; }

  /* ---------- предмети за броене (център x, y; побират се в радиус 14) ---------- */
  var THINGS = [
    { one: "ябълка", many: "ябълки", add: "Слагат още", sub: "Изяждат", draw: function (x, y) { return circ(x, y + 2, 11, "ln-red f-red-soft") + P("M" + x + " " + (y - 9) + " q1 -5 5 -6", "ln"); } },
    { one: "рибка", many: "рибки", add: "Идват още", sub: "Отплуват", draw: function (x, y) { return P("M" + (x + 5) + " " + y + " L" + (x + 14) + " " + (y - 7) + " V" + (y + 7) + " Z", "ln-sky f-sky-soft") + ell(x - 3, y, 11, 7, "ln-sky f-sky-soft") + circ(x - 8, y - 1.5, 1.5, "f-navy"); } },
    { one: "звезда", many: "звезди", add: "Рисуват още", sub: "Изтриват", draw: function (x, y) { var p = [], i; for (i = 0; i < 10; i++) p.push(at(x, y, i % 2 ? 6 : 14, 90 + i * 36)); return poly(p, "ln-acc f-acc-soft w1"); } },
    { one: "топка", many: "топки", add: "Носят още", sub: "Прибират", draw: function (x, y) { return circ(x, y, 12, "ln f-grn-soft") + P("M" + (x - 12) + " " + y + " Q" + x + " " + (y - 8) + " " + (x + 12) + " " + y + " M" + (x - 12) + " " + y + " Q" + x + " " + (y + 8) + " " + (x + 12) + " " + y, "ln-thin"); } },
    { one: "цвете", many: "цветя", add: "Садят още", sub: "Откъсват", draw: function (x, y) { return rep(5, function (i) { var p = at(x, y, 7, 90 + i * 72); return circ(p[0], p[1], 5.5, "ln-acc f-acc-soft w1"); }) + circ(x, y, 4, "f-acc"); } }
  ];
  function words(n, w) { return n ? rep(n, function (i) { return (i ? ", " : "") + w; }) : "нищо"; }
  // ред(ове) предмети; crossed – колко от последните са зачеркнати
  function things(th, n, x, y, per, step, crossed) {
    return rep(n, function (i) {
      var cx = x + (i % per) * step, cy = y + Math.floor(i / per) * 36;
      return th.draw(cx, cy) + (crossed && i >= n - crossed ? cross(cx, cy, 11) : "");
    });
  }
  // рамка с 10 места: n1 плътни кръгчета, след тях n2 празни; crossed – зачеркнати от края
  function frame(x, y, n1, n2, crossed) {
    var c = 30, n = n1 + (n2 || 0);
    return rect(x, y, 5 * c, 2 * c, "ln f-white") + rep(4, function (i) { return L(x + (i + 1) * c, y, x + (i + 1) * c, y + 2 * c, "ln-thin"); }) + L(x, y + c, x + 5 * c, y + c, "ln-thin") +
      rep(n, function (i) {
        var cx = x + c / 2 + (i % 5) * c, cy = y + c / 2 + (i > 4 ? c : 0);
        return circ(cx, cy, 10, i < n1 ? "ln f-sky" : "ln-acc f-white") + (crossed && i >= n - crossed ? cross(cx, cy, 11) : "");
      });
  }
  // десетици (пръчки от 10 кубчета) и единици; crT, crU – зачеркнати
  function rodsW(t, u) { return t * 15 + (t && u ? 5 : 0) + (u ? (u > 5 ? 26 : 12) : 0); }
  function rods(x, y, t, u, crT, crU) {
    var s = rep(t, function (i) {
      var xx = x + i * 15;
      return rect(xx, y, 11, 110, "ln w1 f-sky-soft") + rep(9, function (j) { return L(xx, y + (j + 1) * 11, xx + 11, y + (j + 1) * 11, "ln-thin"); }) + (crT && i >= t - crT ? L(xx - 2, y + 112, xx + 13, y - 2, "ln-red w3") : "");
    });
    var x0 = x + t * 15 + (t ? 5 : 0);
    return s + rep(u, function (i) {
      var xx = x0 + Math.floor(i / 5) * 14, yy = y + 99 - (i % 5) * 14;
      return rect(xx, yy, 11, 11, "ln w1 f-acc-soft") + (crU && i >= u - crU ? L(xx - 2, yy + 13, xx + 13, yy - 2, "ln-red w3") : "");
    });
  }
  // часовник: точните ъгли на стрелките се смятат от часа и минутите
  function clock(h, m, nums) {
    var s = SVG(220, 220) + circ(110, 110, 100, "ln f-white w3"), i, a, b;
    for (i = 0; i < 60; i++) { a = at(110, 110, 98, i * 6); b = at(110, 110, i % 5 ? 93 : 88, i * 6); s += L(a[0], a[1], b[0], b[1], i % 5 ? "ln-thin" : "ln"); }
    for (i = 1; i <= 12; i++) { a = at(110, 110, 74, 90 - i * 30); s += T(a[0], a[1] + 5.5, nums ? nums[i - 1] : i, "t-b t-m"); }
    if (h != null) {
      a = at(110, 110, 46, 90 - ((h % 12) * 30 + m / 2)); s += L(110, 110, a[0], a[1], "ln w5");
      a = at(110, 110, 66, 90 - m * 6); s += L(110, 110, a[0], a[1], "ln-acc");
      s += circ(110, 110, 5, "f-navy");
    }
    return s + "</svg>";
  }
  function h12(n) { return ((n - 1) % 12 + 12) % 12 + 1; }
  // везна в равновесие: вляво торба или пакет, вдясно теглилки с надписи
  function balance(name, labels, kg) {
    labels.kg = kg;
    var s = SVG(350, 215) + P("M130 205 H210 L180 190 H160 Z", "ln f-line") + L(170, 60, 170, 190, "ln w4") + L(75, 60, 265, 60, "ln w4") + circ(170, 60, 6, "f-navy");
    s += P("M75 60 L30 150 M75 60 L120 150 M265 60 L195 150 M265 60 L335 150", "ln-thin") + P("M25 150 H125 L112 164 H38 Z", "ln f-line") + P("M190 150 H340 L327 164 H203 Z", "ln f-line");
    s += P("M46 150 Q40 118 64 108 L60 98 H90 L86 108 Q110 118 104 150 Z", "ln f-acc-soft") + T(75, 138, "?", "t-b t-m") + T(75, 184, name, "t-m");
    var w = 46, x = 265 - labels.length * w / 2;
    labels.forEach(function (l, i) { var g = parseFloat(l) * (/кг/.test(l) ? 1000 : 1), hh = Math.min(44, 26 + (g >= 1000 ? (labels.kg ? g / 1000 * 3.5 : 18) : g / 40)); s += rect(x + i * w + 1, 150 - hh, w - 2, hh, "ln f-sky-soft", 4) + T(x + i * w + w / 2, 150 - hh / 2 + 5, l, "t-s t-m"); });
    return s + "</svg>";
  }
  // линийка: k деления по px, вдясно от x; label(i) – надпис на делението
  function ruler(x, y, n, px, sub, lab) {
    var s = rect(x - 12, y, n * px + 24, 44, "ln w1 f-acc-soft", 3);
    for (var i = 0; i <= n * sub; i++) { var xx = x + i * px / sub, big = i % sub === 0; s += L(xx, y, xx, y + (big ? 16 : i % sub === sub / 2 ? 12 : 7), big ? "ln" : "ln-thin"); if (big) s += T(xx, y + 33, lab(i / sub), "t-s t-m"); }
    return s;
  }
  // схема с отсечки: равни или различни части в правоъгълник, с надписи
  function bar(x, y, w, h, s, c) { return rect(x, y, w, h, "ln " + (c || "f-sky-soft")) + (s === "" ? "" : T(x + w / 2, y + h / 2 + 5, s, "t-b t-m")); }
  // скоба над или под отсечка, с надпис
  function brace(x1, x2, y, s, up) {
    var d = up ? -1 : 1, m = (x1 + x2) / 2;
    return P("M" + R(x1) + " " + y + " v" + 7 * d + " H" + R(x2) + " v" + -7 * d + " M" + R(m) + " " + (y + 7 * d) + " v" + 5 * d, "ln-thin") + T(m, up ? y - 17 : y + 26, s, "t-b t-m");
  }

  /* =====================  1. клас  ===================== */

  gen("math.g1.numbers-to-5", "mathFigCountTo5", function (rng) {
    var th = pick(rng, THINGS), n = ri(rng, 0, 5), x0 = 150 - (n - 1) * 22;
    return pic(num("Колко " + th.many + " има в чинията?", n, ["Сочи с пръст и брой на глас.", "Последното число, което кажеш, е отговорът. Ако чинията е празна, мисли как пишем „нищо“."],
      n ? "Броим: " + rep(n, function (i) { return (i ? ", " : "") + (i + 1); }) + ". В чинията има " + pl(n, th.one, th.many) + "." : "Чинията е празна. „Нищо“ пишем с 0."),
      "Чиния. В нея има: " + words(n, th.one) + ".", SVG(300, 110) + ell(150, 62, 140, 40, "ln f-white") + ell(150, 60, 118, 28, "ln-thin f-bg") + things(th, n, x0, 58, 5, 44) + "</svg>");
  });

  gen("math.g1.compare-to-5", "mathFigCompareTo5", function (rng) {
    var th = pick(rng, THINGS), k = ri(rng, 0, 2), a = ri(rng, 1, 5), b = a;
    while (k && b === a) b = ri(rng, 1, 5);
    var sg = a > b ? "&gt;" : a < b ? "&lt;" : "=";
    function side(x, n) { return rect(x, 10, 120, 96, "ln f-white", 8) + things(th, n, x + (n === 1 ? 60 : 28), n > 3 ? 40 : 58, 3, 32); }
    return pic(cho(rng, "Кой знак е на мястото на „?“?", sg, ["&gt;", "&lt;", "="], ["Преброй вляво. После преброй вдясно.", "Отворената страна на знака гледа към по-голямото число. Ако са еднакво, знакът е с две чертички."],
      "Вляво има " + a + ", вдясно има " + b + ". " + a + " " + sg + " " + b + "."),
      "Две кутии и въпросителна между тях. Вляво: " + words(a, th.one) + ". Вдясно: " + words(b, th.one) + ".",
      SVG(320, 116) + side(8, a) + circ(160, 58, 18, "ln-acc f-white") + T(160, 63, "?", "t-b t-m") + side(192, b) + "</svg>");
  });

  gen("math.g1.add-sub-5", "mathFigAddSub5", function (rng) {
    var th = pick(rng, THINGS), a, b, s = SVG(320, 76);
    if (rng() < 0.5) {
      a = ri(rng, 1, 4); b = ri(rng, 1, 5 - a);
      return pic(num("Колко са всички " + th.many + "?", a + b, ["Преброй " + mnogo(th.many) + " от едната страна.", "Продължи да броиш с тези от другата страна."], "Събираме двете групи: " + a + " + " + b + " = " + (a + b) + "."),
        "Отляво: " + words(a, th.one) + ". После знак плюс. Отдясно: " + words(b, th.one) + ".",
        s + things(th, a, 160 - (a + b) * 20, 38, 5, 40) + T(160 + (a - b) * 20, 44, "+", "t-b t-m") + things(th, b, 200 + (a - b) * 20, 38, 5, 40) + "</svg>");
    }
    a = ri(rng, 2, 5); b = ri(rng, 1, a);
    return pic(num("Колко " + th.many + " не са зачеркнати?", a - b, ["Зачеркнатите ги няма. Не ги брой.", "Брой само тези без кръстче. Няма ли такива, помисли как пишем „нищо“."], "Имало е " + a + ". Махаме зачеркнатите: " + a + " − " + b + " = " + (a - b) + "."),
      "На един ред: " + words(a, th.one) + ". С кръстче са зачеркнати последните: " + words(b, th.one) + ".",
      s + things(th, a, 160 - (a - 1) * 24, 38, 5, 48, b) + "</svg>");
  });

  // числова линия от a до b през step; hide – скритото число (кутийка с „?“)
  function numLine(a, b, step, hide, y, extra) {
    var n = (b - a) / step, px = 304 / n, s = SVG(340, y + 40) + arrow(12, y, 334, y);
    for (var i = 0; i <= n; i++) {
      var x = 18 + i * px, v = a + i * step; s += L(x, y - 6, x, y + 6);
      s += v === hide ? rect(x - 12, y + 10, 24, 24, "ln-acc f-acc-soft", 4) + T(x, y + 27, "?", "t-b t-m") : T(x, y + 27, v, "t-m");
    }
    return s + (extra ? extra(function (v) { return 18 + (v - a) / step * px; }) : "") + "</svg>";
  }

  gen("math.g1.numbers-to-10", "mathFigNumbersTo10", function (rng) {
    var n;
    if (rng() < 0.5) {
      n = ri(rng, 1, 9);
      return pic(num("Кое число е на мястото на „?“?", n, ["Виж числото вляво от въпросителната.", "Брой нататък с едно."], "Преди него е " + (n - 1) + ", а след него е " + (n + 1) + ". Числото е " + n + "."),
        "Числова линия от 0 до 10. Въпросителната е между " + (n - 1) + " и " + (n + 1) + ".", numLine(0, 10, 1, n, 20));
    }
    n = ri(rng, 4, 10);
    var up = Math.min(5, n);
    return pic(num("Колко кръгчета има?", n, ["Сочи с пръст и брой едно по едно.", "Първо изброй горния ред. После продължи с долния."], n > 5 ? "Горе са 5, долу " + (n === 6 ? "е " : "са ") + (n - 5) + ". Общо са " + n + "." : "Броим: " + [1, 2, 3, 4, 5].slice(0, n).join(", ") + ". Последното число показва колко са всички."),
      "Рамка с два реда по 5 места. Горе има " + up + ", долу – " + (n - up) + ".", SVG(170, 80) + frame(10, 10, n) + "</svg>");
  });

  gen("math.g1.add-sub-10", "mathFigJumpsTo10", function (rng) {
    var plus = rng() < 0.5, k = ri(rng, 2, 5), a = plus ? ri(rng, 1, 10 - k) : ri(rng, k, 10), b = plus ? a + k : a - k;
    return pic(num("От " + a + " стрелката прави скокове. Къде спира?", b, ["Преброй скоковете. Всеки скок е едно число.", plus ? "Скоковете са надясно. Значи събираме." : "Скоковете са наляво. Значи изваждаме."],
      "Скоковете са " + k + ". " + a + (plus ? " + " : " − ") + k + " = " + b + "."),
      "Числова линия от 0 до 10. От числото " + a + " тръгват " + k + " скока по едно число " + (plus ? "надясно" : "наляво") + ". Там, където спират, има въпросителна.",
      numLine(0, 10, 1, b, 50, function (X) {
        return circ(X(a), 50, 5, "f-navy") + rep(k, function (i) { var p = X(a + (plus ? i : -i)), q = X(a + (plus ? i + 1 : -i - 1)); return P("M" + R(p) + " 44 Q" + R((p + q) / 2) + " 8 " + R(q) + " 40", "ln-acc") + poly([[q, 45], [q - 5 + (plus ? 0 : 3), 36], [q + 5 - (plus ? 3 : 0), 36]], "f-acc"); });
      }));
  });

  gen("math.g1.kilogram", "mathFigScaleKg", function (rng) {
    var sets = [[1, 1], [2, 1], [2, 2], [5, 1], [5, 2], [2, 1, 1], [2, 2, 1], [5, 1, 1], [5, 2, 1], [5, 2, 2], [5, 5]], w = shuffle(rng, pick(rng, sets)), n = w.reduce(function (a, b) { return a + b; }, 0);
    var th = pick(rng, [["торбата", "торба"], ["чувалът", "чувал"], ["пакетът", "пакет"]]);
    return pic(num("Колко килограма тежи " + th[0] + "?", n, ["Везната е изправена. Двете страни тежат еднакво.", "Събери килограмите отдясно."], "Везната е изправена, значи двете страни тежат еднакво: " + w.join(" + ") + " = " + n + " кг.", "кг"),
      "Везна в равновесие. Отляво е " + th[1] + " с въпросителна. Отдясно са теглилки: " + w.map(function (x) { return x + " кг"; }).join(", ") + ".", balance(th[1], w.map(function (x) { return x + " кг"; }), true));
  });

  gen("math.g1.money", "mathFigMoney", function (rng) {
    var sets = [[1, 2], [2, 2], [1, 1, 2], [1, 2, 2], [2, 2, 2], [1, 1, 1], [1, 2, 2, 2], [5, 1], [5, 2], [5, 1, 1], [5, 2, 1], [5, 2, 2], [5, 5], [5, 1, 1, 1], [5, 2, 1, 1], [2, 2, 2, 2]];   // сборът е до 10
    var m = pick(rng, sets), n = m.reduce(function (a, b) { return a + b; }, 0), x = 3, s = "";
    m.forEach(function (v) {
      if (v >= 5) { s += rect(x, 18, 92, 50, "ln f-sky-soft", 3) + T(x + 46, 48, v + " евро", "t-b t-m"); x += 100; }
      else { s += circ(x + 28, 43, 27, "ln-acc f-acc-soft") + T(x + 28, 41, v, "t-b t-m") + T(x + 28, 56, "евро", "t-s t-m"); x += 64; }
    });
    return pic(num("Колко евро са това?", n, [m.every(function (v) { return v === m[0]; }) ? "Всички са по " + m[0] + " евро. Преброй ги." : "Започни от най-голямото число.", "Прибавяй другите едно по едно."], m.join(" + ") + " = " + n + " евро.", "евро"),
      "Пари: " + m.map(function (v) { return (v >= 5 ? "банкнота от " : "монета от ") + v + " евро"; }).join(", ") + ".", SVG(x + 4, 86).replace('viewBox="0 0 ' + (x + 4), 'viewBox="0 0 ' + Math.max(x + 4, 230)) + s + "</svg>");
  });

  gen("math.g1.word-problems", "mathFigStory", function (rng) {
    var th = pick(rng, THINGS), plus = rng() < 0.5, k = ri(rng, 2, 4), a = plus ? ri(rng, 2, 10 - k) : ri(rng, k + 1, 10);
    return pic(num((plus ? th.add : th.sub) + " " + k + " " + th.many + ". Колко " + (plus ? "стават?" : "остават?"), plus ? a + k : a - k, ["Преброй колко са на картинката.", plus ? "Идват нови. Значи събираме." : "Стават по-малко. Значи изваждаме."],
      "На картинката са " + a + ". " + a + (plus ? " + " : " − ") + k + " = " + (plus ? a + k : a - k) + "."),
      "На картинката, на редове по 5: " + words(a, th.one) + ".", SVG(260, a > 5 ? 96 : 60) + rect(4, 4, 252, a > 5 ? 88 : 52, "ln-thin f-white", 8) + things(th, a, 34, 30, 5, 48) + "</svg>");
  });

  gen("math.g1.segment-cm", "mathFigRulerCm", function (rng) {
    var a = rng() < 0.7 ? 0 : ri(rng, 1, 3), n = ri(rng, 2, 10 - a), px = 30;
    return pic(num("Колко сантиметра е отсечката AB?", n, [a ? "Отсечката не започва от нулата. Внимавай!" : "Отсечката започва от нулата.", a ? "Брой сантиметрите от A до B." : "Виж до кое число стига точка B."],
      a ? "Точка A е на " + a + ", а точка B е на " + (a + n) + ". Между тях има " + (a + n) + " − " + a + " = " + n + " деления по 1 см." : "Точка A е на 0, а точка B е на " + n + ". Между тях има " + n + " деления по 1 см.", "см"),
      "Линийка с числа от 0 до 10. Отсечката AB е над нея. Точка A е над " + a + ", а точка B е " + (a ? "над " + (a + n) : "между " + (n - 1) + " и " + (n + 1 > 10 ? "края на линийката" : n + 1) + ", точно на делението") + ".",
      SVG(340, 100) + L(20 + a * px, 30, 20 + (a + n) * px, 30, "ln-acc w4") + circ(20 + a * px, 30, 5, "f-navy") + circ(20 + (a + n) * px, 30, 5, "f-navy") + T(20 + a * px, 18, "A", "t-b t-m") + T(20 + (a + n) * px, 18, "B", "t-b t-m") +
      L(20 + a * px, 36, 20 + a * px, 48, "ln-thin ln-dash") + L(20 + (a + n) * px, 36, 20 + (a + n) * px, 48, "ln-thin ln-dash") + ruler(20, 48, 10, px, 2, function (i) { return i; }) + "</svg>");
  });

  gen("math.g1.round-tens", "mathFigBundles", function (rng) {
    var n = ri(rng, 2, 10), px = 32, x0 = 170 - (n - 1) * px / 2;
    return pic(num("Колко пръчици са всички?", n * 10, ["Във всяка връзка има 10 пръчици.", "Брой връзките по десет: десет, двадесет, …"], "Връзките са " + n + ". " + n + " десетици са " + n * 10 + "."),
      "Връзки от по 10 пръчици. Броят на връзките е " + n + ".",
      SVG(340, 118) + rep(n, function (i) { var x = x0 + i * px; return rep(10, function (j) { return L(x - 9 + j * 2, 12, x - 9 + j * 2, 84, "ln w1"); }) + rect(x - 12, 42, 24, 10, "ln-acc f-acc-soft w1", 2) + T(x, 106, "10", "t-m"); }) + "</svg>");
  });

  gen("math.g1.add-sub-20-simple", "mathFigFrames20", function (rng) {
    var u, k;
    if (rng() < 0.5) {
      u = ri(rng, 1, 7); k = ri(rng, 1, 9 - u);
      return pic(num("Колко са всички кръгчета?", 10 + u + k, ["Първата рамка е пълна. Тя е една десетица.", "Преброй кръгчетата във втората рамка – сини и бели."], "10 + " + u + " + " + k + " = " + (10 + u + k) + "."),
        "Две рамки с по 10 места. Първата е пълна със сини кръгчета. Във втората има сини – " + u + ", и бели – " + k + ".", SVG(330, 80) + frame(10, 10, 10) + frame(170, 10, u, k) + "</svg>");
    }
    u = ri(rng, 2, 9); k = ri(rng, 1, u - 1);
    return pic(num("Колко кръгчета не са зачеркнати?", 10 + u - k, ["Първата рамка е пълна. Тя е една десетица.", "Виж колко остават във втората рамка."], (10 + u) + " − " + k + " = " + (10 + u - k) + "."),
      "Две рамки с по 10 места. Първата е пълна. Във втората кръгчетата са " + u + ", а зачеркнатите от тях са " + k + ".", SVG(330, 80) + frame(10, 10, 10) + frame(170, 10, u, 0, k) + "</svg>");
  });

  gen("math.numbers.count-to-20", "mathFigCount20", function (rng) {
    var n = ri(rng, 11, 20);
    return pic(num("Колко кръгчета има?", n, ["Първата рамка е пълна. В нея са 10.", "Продължи да броиш след десет."], n === 20 ? "Две пълни десетици са 20." : "10 и още " + (n - 10) + " са " + n + "."),
      "Две рамки с по 10 места. Първата е пълна с кръгчета. Във втората кръгчетата са " + (n - 10) + ".", SVG(330, 80) + frame(10, 10, 10) + frame(170, 10, n - 10) + "</svg>");
  });

  gen("math.arith.add-sub-20", "mathFigAddSub20", function (rng) {
    var a, b;
    if (rng() < 0.5) {
      a = ri(rng, 6, 9); b = ri(rng, 11 - a, 9);
      return pic(num("Колко са всички кръгчета?", a + b, ["Виж колко места са празни в първата рамка.", "Премести наум кръгчета, за да я напълниш. После брой след 10."], a + " + " + b + ": първо " + a + " + " + (10 - a) + " = 10, после 10 + " + (a + b - 10) + " = " + (a + b) + "."),
        "Две рамки с по 10 места. В първата сините кръгчета са " + a + ". Във втората белите кръгчета са " + b + ".", SVG(330, 80) + frame(10, 10, a) + frame(170, 10, 0, b) + "</svg>");
    }
    a = ri(rng, 1, 8); b = ri(rng, a + 1, 9);
    var left = 10 + a - b;
    return pic(num("Колко кръгчета не са зачеркнати?", left, ["Зачеркни наум първо всички от втората рамка.", "После виж колко остават в първата рамка."], (10 + a) + " − " + b + ": първо " + (10 + a) + " − " + a + " = 10, после 10 − " + (b - a) + " = " + left + "."),
      "Две рамки с по 10 места. Първата е пълна, а зачеркнатите в нея са " + (b - a) + ". Във втората кръгчетата са " + a + " и всички са зачеркнати.", SVG(330, 80) + frame(10, 10, 10, 0, b - a) + frame(170, 10, a, 0, a) + "</svg>");
  });

  /* Фигури: център (x; y), побират се в квадрат 56 × 56 */
  var SHAPES = {
    circle: { name: "кръг", many: "кръга", draw: function (x, y, rng, c) { return circ(x, y, ri(rng, 18, 26), c); } },
    square: { name: "квадрат", many: "квадрата", draw: function (x, y, rng, c) { var a = ri(rng, 34, 46); return poly(fit([[0, 0], [a, 0], [a, a], [0, a]], 0, a, a, x, y), c); } },
    rect: { name: "правоъгълник", many: "правоъгълника", draw: function (x, y, rng, c) { var t = rng() < 0.6, w = t ? 54 : 26, h = t ? 26 : 54; return rect(x - w / 2, y - h / 2, w, h, c); } },
    tri: { name: "триъгълник", many: "триъгълника", draw: function (x, y, rng, c) { return poly(fit(pick(rng, [[[0, 0], [10, 0], [5, -9]], [[0, 0], [10, 0], [0, -9]], [[0, 0], [10, 0], [8, -8]], [[0, 0], [10, 0], [5, 9]]]), 0, 52, 46, x, y), c); } }
  };
  gen("math.geometry.shapes", "mathFigShapes", function (rng) {
    var q = pick(rng, ["circle", "square", "tri"]), S = SHAPES[q], c = "ln f-sky-soft", i, list, s = SVG(330, 190), names;
    function cell(k, i) { var x = 60 + (i % 3) * 105, y = 40 + Math.floor(i / 3) * 95; return SHAPES[k].draw(x, y, rng, c) + T(x, y + 46, i + 1, "t-b t-m"); }
    if (rng() < 0.5) {
      list = shuffle(rng, ["circle", "square", "tri", "rect"].concat(q === "circle" ? ["rect", "tri"] : q === "square" ? ["tri", "rect"] : ["circle", "rect"]));
      i = list.indexOf(q);
      return pic(num("Кой номер е " + S.name + "ът?", i + 1, [q === "circle" ? "Търси фигура без ъгли." : q === "square" ? "Търси 4 еднакво дълги страни." : "Търси фигура с 3 страни.", "Прочети числото под нея."], { circle: "Кръгът няма ъгли и страни.", square: "Квадратът има 4 еднакво дълги страни.", tri: "Триъгълникът има 3 страни и 3 ъгъла." }[q] + " Такава е фигурата с номер " + (i + 1) + "."),
        "Шест фигури с номера. " + list.map(function (k, j) { return (j + 1) + ": " + { circle: "без ъгли, кръгла", square: "4 еднакви страни", rect: "4 страни – две дълги и две къси", tri: "3 страни" }[k]; }).join("; ") + ".", s + list.map(cell).join("") + "</svg>");
    }
    var n = ri(rng, 2, 4), o = Object.keys(SHAPES).filter(function (k) { return k !== q && !(q === "square" && k === "rect"); });
    list = []; for (i = 0; i < 6; i++) list.push(i < n ? q : pick(rng, o));
    list = shuffle(rng, list); names = { circle: "без ъгли, кръгла", square: "4 еднакви страни", rect: "4 страни – две дълги и две къси", tri: "3 страни" };
    return pic(num("Колко " + S.many + " има?", n, [q === "circle" ? "Кръгът няма ъгли." : q === "square" ? "Квадратът има 4 еднакви страни." : "Триъгълникът има 3 страни.", "Сочи с пръст и брой само тях."], "Търсим фигури " + { circle: "без ъгли", square: "с 4 еднакви страни", tri: "с 3 страни" }[q] + ". Такива са " + n + ": номера " + list.map(function (k, j) { return k === q ? j + 1 : 0; }).filter(Boolean).join(", ") + "."),
      "Шест фигури с номера. " + list.map(function (k, j) { return (j + 1) + ": " + names[k]; }).join("; ") + ".", s + list.map(cell).join("") + "</svg>");
  });

  gen("math.g1.rectangle", "mathFigSidesVertices", function (rng) {
    var f = pick(rng, [
      [3, "Фигура с прави страни и остър връх горе", [[0, 0], [10, 0], [5, -8]]], [3, "Фигура с прави страни, наклонена надясно", [[0, 0], [10, 0], [11, -7]]],
      [4, "Фигура с прави страни, като лист хартия", [[0, 0], [12, 0], [12, -7], [0, -7]]], [4, "Фигура с прави и равни страни, като плочка", [[0, 0], [8, 0], [8, -8], [0, -8]]],
      [4, "Фигура с прави страни, по-тясна горе", [[0, 0], [12, 0], [9, -7], [3, -7]]], [5, "Фигура с прави страни, като къщичка с покрив", [[0, 0], [9, 0], [9, -5], [4.5, -9], [0, -5]]],
      [6, "Фигура с прави страни, като килийка от пчелна пита", [[0, 0], [5, 0], [7.5, -4.33], [5, -8.66], [0, -8.66], [-2.5, -4.33]]]]);
    var side = rng() < 0.5, p = fit(f[2], ri(rng, -20, 20), 170, 120, 130, 75), i0 = ri(rng, 0, f[0] - 1);
    return pic(num(side ? "Колко страни има фигурата?" : "Колко върха има фигурата?", f[0], [side ? "Страните са правите линии наоколо." : "Върхът е там, където се срещат две страни.", "Започни от точката и обиколи веднъж с пръст."],
      "Обикаляме фигурата веднъж и броим. " + (side ? "Страните" : "Върховете") + " са " + f[0] + "."),
      f[1] + ". Като я обиколиш, минаваш по " + rep(f[0], function (i) { return (i ? ", " : "") + "права"; }) + ".", SVG(260, 150) + poly(p, "ln w3 f-sky-soft") + circ(p[i0][0], p[i0][1], 5, "f-acc") + "</svg>");
  });

  gen("math.g1.terms", "mathFigTerms", function (rng) {
    var plus = rng() < 0.4, a = plus ? ri(rng, 3, 12) : ri(rng, 8, 19), b = plus ? ri(rng, 2, 7) : ri(rng, 2, 6), v = [a, b, plus ? a + b : a - b], i = ri(rng, 0, 2);
    var nm = (plus ? ["събираемо", "събираемо", "сбор"] : ["умаляемо", "умалител", "разлика"])[i], xs = [60, 150, 240];
    return pic(cho(rng, "Как се казва числото в оранжевата кутийка?", nm, shuffle(rng, plus ? ["събираемо", "сбор", "разлика", "умалител"] : ["умаляемо", "умалител", "разлика", "сбор"]),
      [plus ? "Знакът е плюс. Значи събираме." : "Знакът е минус. Значи изваждаме.", plus ? "Двете числа, които събираме, имат едно и също име. Резултатът има друго." : "Преди знака е числото, което намалява. След знака пише с колко намалява. След равното е резултатът."],
      v[0] + (plus ? " + " : " − ") + v[1] + " = " + v[2] + ". Числото " + v[i] + " е " + nm + "."),
      "Равенство: " + v[0] + (plus ? " плюс " : " минус ") + v[1] + " е равно на " + v[2] + ". Оранжева кутийка има около " + ["числото преди знака", "числото след знака", "числото след равното"][i] + ".",
      SVG(300, 70) + rect(xs[i] - 24, 15, 48, 40, "ln-acc f-acc-soft", 5) + v.map(function (n, j) { return T(xs[j], 40, n, "t-b t-m"); }).join("") + T(105, 40, plus ? "+" : "−", "t-b t-m") + T(195, 40, "=", "t-b t-m") + "</svg>");
  });

  gen("math.g1.more-less", "mathFigMoreLess", function (rng) {
    var a = ri(rng, 4, 9), b = ri(rng, 1, a - 1), top = rng() < 0.5, more = rng() < 0.5, c = top ? a : b, q = top ? b : a;
    var big = top ? "кръгчетата" : "квадратчетата", sm = top ? "квадратчетата" : "кръгчетата";
    return pic(num("С колко " + (more ? big + " са повече?" : sm + " са по-малко?"), a - b, ["Сравни двата реда едно под друго.", "Брой само тези, които нямат другарче."], "Другарче " + (b === 1 ? "има само 1" : "имат " + b) + " от " + big + ". Без другарче остават " + a + " − " + b + " = " + (a - b) + "."),
      "Два реда един под друг. Горе кръгчетата са " + c + ". Долу квадратчетата са " + q + ".",
      SVG(330, 90) + rep(c, function (i) { return circ(24 + i * 35, 24, 12, "ln f-sky"); }) + rep(q, function (i) { return rect(12 + i * 35, 52, 24, 24, "ln-acc f-acc-soft"); }) + "</svg>");
  });

  gen("math.g1.clock", "mathFigClockHours", function (rng) {
    var h = ri(rng, 1, 12), k = rng() < 0.3 && h < 11 ? ri(rng, 1, Math.min(3, 12 - h)) : 0;
    return pic(num(k ? "Колко ще е часът след " + pl(k, "час", "часа") + "?" : "Колко часа показва часовникът?", h + k, ["Голямата стрелка сочи 12. Значи часът е точен.", k ? "Прочети часа. После прибави." : "Виж кое число сочи малката дебела стрелка."],
      "Малката стрелка сочи " + h + ". Часът е " + h + (k ? ". След " + pl(k, "час", "часа") + ": " + h + " + " + k + " = " + (h + k) : "") + ".", "ч"),
      "Часовник със стрелки. Голямата стрелка сочи право нагоре, към 12. Малката сочи числото, което е между " + h12(h - 1) + " и " + h12(h + 1) + ".", clock(h, 0));
  });

  /* =====================  2. клас  ===================== */

  gen("math.numbers.to-100", "mathFigRods", function (rng) {
    var t = ri(rng, 1, 9), u = ri(rng, 0, 9), n = t * 10 + u, w = rodsW(t, u);
    return pic(num("Кое число е показано?", n, ["Дългата пръчка е 10. Малкото кубче е 1.", "Преброй пръчките. После преброй кубчетата."], pl(t, "десетица", "десетици") + " и " + pl(u, "единица", "единици") + ": " + t * 10 + " + " + u + " = " + n + "."),
      "Пръчки от по 10 кубчета – " + t + ", и отделни кубчета – " + u + ".", SVG(200, 130) + rods(100 - w / 2, 10, t, u) + "</svg>");
  });

  gen("math.numbers.compare", "mathFigCompareRods", function (rng) {
    var m = ri(rng, 0, 3), a = ri(rng, 11, 79), b = m === 0 ? a : m === 1 ? (a % 10) * 10 + Math.floor(a / 10) : Math.floor(a / 10) * 10 + ri(rng, 0, 9);
    if (b < 11 || b > 79) b = a > 45 ? a - 9 : a + 9;
    var sg = a > b ? "&gt;" : a < b ? "&lt;" : "=", ta = Math.floor(a / 10), tb = Math.floor(b / 10), wa = rodsW(ta, a % 10), wb = rodsW(tb, b % 10);
    return pic(cho(rng, "Кой знак е на мястото на „?“?", sg, ["&lt;", "&gt;", "="], ["Първо сравни дългите пръчки. Те са десетиците.", "Ако десетиците са равни, сравни малките кубчета."], "Вляво е " + a + ", вдясно е " + b + ". " + a + " " + sg + " " + b + "."),
      "Вляво: пръчки от по 10 – " + ta + ", кубчета – " + a % 10 + ". Вдясно: пръчки от по 10 – " + tb + ", кубчета – " + b % 10 + ".",
      SVG(350, 130) + rods(76 - wa / 2, 10, ta, a % 10) + circ(175, 65, 17, "ln-acc f-white") + T(175, 70, "?", "t-b t-m") + rods(274 - wb / 2, 10, tb, b % 10) + "</svg>");
  });

  gen("math.arith.add-sub-100", "mathFigTwoJumps", function (rng) {
    var plus = rng() < 0.5, t = ri(rng, 2, 4), u = ri(rng, 3, 9), k = t * 10 + u, a = plus ? ri(rng, 11, 95 - k) : ri(rng, k + 5, 98), m = plus ? a + t * 10 : a - t * 10, b = plus ? m + u : m - u, px = 5.4;
    var lo = Math.min(a, b), x = function (v) { return 34 + (v - lo) * Math.min(px, 272 / k); }, sg = plus ? "+" : "−";
    function hop(p, q, h, s) { var d = q > p ? -1 : 1; return P("M" + R(p) + " 74 Q" + R((p + q) / 2) + " " + (74 - h * 2) + " " + R(q + d * 2) + " 68", "ln-acc") + poly([[q, 75], [q + d * 9, 66], [q + d * 1, 63]], "f-acc") + T((p + q) / 2, 74 - h - 7, s, "t-b t-m t-acc"); }
    return pic(num("Кое число е на мястото на „?“?", b, ["Тръгни от " + a + ". Първо направи големия скок.", "После направи малкия скок от новото място."], a + " " + sg + " " + t * 10 + " = " + m + ", " + m + " " + sg + " " + u + " = " + b + "."),
      "Числова линия. От " + a + " има скок " + (plus ? "надясно с плюс " : "наляво с минус ") + t * 10 + ", после още един скок с " + (plus ? "плюс " : "минус ") + u + ". Там, където спира, има въпросителна.",
      SVG(340, 116) + L(10, 76, 330, 76) + hop(x(a), x(m), 38, sg + t * 10) + hop(x(m), x(b), 16, sg + u) + [a, m, b].map(function (v) { return L(x(v), 70, x(v), 82); }).join("") + T(x(a), 101, a, "t-b t-m") + rect(x(b) - 12, 86, 24, 22, "ln-acc f-acc-soft", 4) + T(x(b), 102, "?", "t-b t-m") + "</svg>");
  });

  gen("math.arith.multiplication-table", "mathFigArray", function (rng) {
    var r = ri(rng, 2, 9), c = ri(rng, 2, 9), px = 24;
    return pic(num("Колко точки има?", r * c, ["Преброй точките на един ред. После преброй редовете.", "Умножи двете числа. Няма нужда да броиш всички."], pl(r, "ред", "реда") + " по " + pl(c, "точка", "точки") + ": " + r + " · " + c + " = " + r * c + "."),
      "Точки в равни редове. Редовете са " + r + ", а на всеки ред точките са " + c + ".", SVG(230, r * px + 14) + rep(r, function (i) { return rep(c, function (j) { return circ(115 - (c - 1) * px / 2 + j * px, 19 + i * px, 8, "ln w1 f-sky"); }); }) + "</svg>");
  });

  gen("math.arith.division", "mathFigShare", function (rng) {
    var th = pick(rng, THINGS), k = ri(rng, 2, 5), q = ri(rng, 2, Math.floor(20 / k)), n = k * q, rows = Math.ceil(n / 7), y = rows * 36 + 14, bx = 320 / k;
    return pic(num("Раздели ги поравно в кутиите. По колко " + th.many + " има във всяка?", q, ["Преброй " + mnogo(th.many) + ". После преброй кутиите.", "Раздели първото число на второто."], "Всички са " + n + ", а кутиите са " + k + ". Делим поравно: " + n + " : " + k + " = " + q + "."),
      "Горе, на редове по 7, има " + n + " " + th.many + ". Долу има празни кутии: " + k + ".", SVG(330, y + 56) + things(th, n, 165 - 3 * 42, 24, 7, 42) + rep(k, function (i) { var x = 5 + i * bx + bx / 2 - 26; return P("M" + R(x) + " " + (y + 8) + " l5 40 h42 l5 -40 Z", "ln f-acc-soft"); }) + "</svg>");
  });

  gen("math.geometry.perimeter", "mathFigPerimeter", noCarry(function (rng) {
    var m = ri(rng, 0, 3), a, b, c, p, C, alt, sum, P0, s = SVG(320, 200);
    if (m === 0) { a = ri(rng, 3, 12); p = fit([[0, 0], [1, 0], [1, -1], [0, -1]], 0, 120, 120, 160, 98); P0 = 4 * a; sum = a + " + " + a + " + " + a + " + " + a; alt = "Квадрат. До едната страна пише " + a + " см."; }
    else if (m < 3) { a = ri(rng, 5, 14); b = ri(rng, 3, a - 1); p = fit([[0, 0], [a, 0], [a, -b], [0, -b]], 0, 210, 130, 160, 92); P0 = 2 * (a + b); sum = a + " + " + b + " + " + a + " + " + b; alt = "Правоъгълник. Долната страна е " + a + " см, а дясната е " + b + " см."; }
    else { a = ri(rng, 5, 11); b = ri(rng, 5, 11); c = ri(rng, Math.max(5, Math.abs(a - b) + 2), Math.min(14, a + b - 3)); p = fit(triBySides(a, b, c), 0, 200, 130, 160, 95); P0 = a + b + c; sum = c + " + " + a + " + " + b; alt = "Триъгълник. До страните му пише " + c + " см, " + a + " см и " + b + " см."; }
    C = centroid(p); s += poly(p, "ln w3 f-sky-soft") + sideLabel(p[0], p[1], C, 18, (m === 0 ? a : m < 3 ? a : c) + " см");
    if (m) s += sideLabel(p[1], p[2], C, 16, (m < 3 ? b : a) + " см");
    if (m === 3) s += sideLabel(p[2], p[0], C, 16, b + " см");
    return pic(num("Колко сантиметра е обиколката?", P0, ["Обиколката е сборът на всички страни.", m === 0 ? "Четирите страни на квадрата са равни." : m < 3 ? "Срещуположните страни на правоъгълника са равни." : "Триъгълникът има три страни. Събери ги."], "P = " + sum + " = " + P0 + " см.", "см"), alt, s + "</svg>");
  }));

  gen("math.g2.dm-m", "mathFigDm", function (rng) {
    var n = ri(rng, 11, 39), px = 7.2, d = Math.floor(n / 10), c = n % 10, x = 27, s = SVG(340, 92);
    s += rect(x, 14, n * px, 18, "ln f-grn-soft") + L(x + n * px, 32, x + n * px, 44, "ln-thin ln-dash") + rect(x - 21, 44, 40 * px + 42, 42, "ln w1 f-acc-soft", 3);
    for (var i = 0; i <= 40; i++) s += L(x + i * px, 44, x + i * px, 44 + (i % 10 === 0 ? 17 : i % 5 === 0 ? 12 : 7), i % 10 ? "ln-thin" : "ln");
    s += rep(5, function (i) { return T(x + i * 10 * px, 78, i ? i + " дм" : "0", "t-s t-m"); });
    return pic(num("Колко сантиметра е дълга зелената летва?", n, ["1 дм е 10 см. Едно малко деление е 1 см.", "Виж целите дециметри. После преброй малките деления след тях."], d + " дм" + (c ? " и " + c + " см" : "") + " = " + d * 10 + (c ? " + " + c + " = " + n : "") + " см.", "см"),
      "Линийка, на която са отбелязани 0, 1 дм, 2 дм, 3 дм и 4 дм. Между тях има малки деления по 1 см. Зелената летва започва от нулата и свършва " + (c ? c + " малки деления след " + d + " дм." : "точно на " + d + " дм."), s + "</svg>");
  });

  gen("math.g2.add-sub-no-carry", "mathFigRodsSum", function (rng) {
    var t1 = ri(rng, 1, 6), u1 = ri(rng, 1, 7), t2, u2, a, b, w1, w2;
    if (rng() < 0.5) {
      t2 = ri(rng, 1, 7 - t1); u2 = ri(rng, 1, 9 - u1); a = t1 * 10 + u1; b = t2 * 10 + u2; w1 = rodsW(t1, u1); w2 = rodsW(t2, u2);
      return pic(num("Колко е сборът?", a + b, ["Дългата пръчка е 10, малкото кубче е 1.", "Събери пръчките с пръчките и кубчетата с кубчетата."], a + " + " + b + " = " + (t1 + t2) * 10 + " + " + (u1 + u2) + " = " + (a + b) + "."),
        "Вляво: пръчки от по 10 – " + t1 + ", кубчета – " + u1 + ". Знак плюс. Вдясно: пръчки от по 10 – " + t2 + ", кубчета – " + u2 + ".", SVG(330, 130) + rods(142 - w1, 10, t1, u1) + T(165, 70, "+", "t-b t-m") + rods(188, 10, t2, u2) + "</svg>");
    }
    t1 = ri(rng, 3, 9); u1 = ri(rng, 2, 9); t2 = ri(rng, 1, t1 - 1); u2 = ri(rng, 1, u1); a = t1 * 10 + u1; b = t2 * 10 + u2; w1 = rodsW(t1, u1);
    return pic(num("Колко остава без зачеркнатото?", a - b, ["Дългата пръчка е 10, малкото кубче е 1.", "Брой само незачеркнатите пръчки и кубчета."], a + " − " + b + " = " + (a - b) + "."),
      "Пръчки от по 10 – " + t1 + ", от тях зачеркнати – " + t2 + ". Кубчета – " + u1 + ", от тях зачеркнати – " + u2 + ".", SVG(210, 130) + rods(105 - w1 / 2, 10, t1, u1, t2, u2) + "</svg>");
  });

  gen("math.g2.unknown-addend", "mathFigUnknownAddend", noCarry(function (rng) {
    var a = ri(rng, 12, 60), x = ri(rng, 11, 95 - a), S = a + x, w = 300, first = rng() < 0.5, wa = w * a / S, p = first ? [x, a] : [a, x], wp = [w * p[0] / S, w * p[1] / S];
    return pic(num("Колко е x?", x, ["Двете части заедно са " + S + ".", "От цялото извади известната част."], "x = " + S + " − " + a + " = " + x + ". Проверка: " + x + " + " + a + " = " + S + "."),
      "Лента, разделена на две части. Цялата лента е " + S + ". Едната част е " + a + ", а другата е x.",
      SVG(330, 100) + brace(15, 315, 36, S, true) + bar(15, 42, wp[0], 38, first ? "x" : a, first ? "f-acc-soft" : "") + bar(15 + wp[0], 42, wp[1], 38, first ? a : "x", first ? "" : "f-acc-soft") + "</svg>");
  }));

  // две ленти: горната a, долната b; delta – надписът на разликата
  function twoBars(n1, n2, a, b, l1, l2, dl) {
    var k = 250 / Math.max(a, b), x = 72, d = Math.min(a, b) * k, e = Math.max(a, b) * k, up = a < b;
    return SVG(340, 130) + T(x - 8, 47, n1, "t-e t-b") + T(x - 8, 97, n2, "t-e t-b") + bar(x, 24, a * k, 36, l1) + bar(x, 74, b * k, 36, l2, "f-acc-soft") +
      rect(x + d, up ? 24 : 74, e - d, 36, "ln-thin ln-dash") + T(x + (d + e) / 2, up ? 47 : 97, dl, "t-m t-b t-acc") + "</svg>";
  }

  gen("math.g2.two-step-problems", "mathFigTwoStep", noCarry(function (rng) {
    var more = rng() < 0.5, d = ri(rng, 7, 16), a = more ? ri(rng, 12, 35) : ri(rng, d + 10, 45), b = more ? a + d : a - d;
    return pic(num("Колко топчета имат двамата заедно?", a + b, ["Първо намери колко топчета има Боби.", "После събери топчетата на Ани и на Боби."], "Боби има " + a + (more ? " + " : " − ") + d + " = " + b + ". Заедно: " + a + " + " + b + " = " + (a + b) + "."),
      "Две ленти. Лентата на Ани е " + a + " топчета. Лентата на Боби е " + (more ? "по-дълга с " : "по-къса с ") + d + " топчета.",
      more ? twoBarsMore(a, d) : twoBars("Ани", "Боби", a, b, a, "?", "−" + d));
  }));
  function twoBarsMore(a, d) {
    var k = 250 / (a + d), x = 72;
    return SVG(340, 130) + T(x - 8, 47, "Ани", "t-e t-b") + T(x - 8, 97, "Боби", "t-e t-b") + bar(x, 24, a * k, 36, a) + bar(x, 74, a * k, 36, "", "f-acc-soft") + bar(x + a * k, 74, d * k, 36, "+" + d, "f-white") + L(x + a * k, 60, x + a * k, 74, "ln-thin ln-dash") + "</svg>";
  }

  gen("math.g2.triangle-types", "mathFigTriangleTypes", function (rng) {
    var k = ri(rng, 0, 2), a = ri(rng, 4, 9), b, c, nm = ["равностранен", "равнобедрен", "разностранен"][k];
    if (k === 0) b = c = a; else if (k === 1) { b = a; do { c = ri(rng, 3, Math.min(12, 2 * a - 2)); } while (c === a); } else { do { b = ri(rng, 4, 10); c = ri(rng, 4, 12); } while (b === a || c === a || c === b || a + b < c + 2 || a + c < b + 2 || b + c < a + 2); }
    var p = fit(triBySides(a, b, c), k === 1 ? pick(rng, [0, 0, 100, 250]) : ri(rng, 0, 359), 170, 120, 160, 92), C = centroid(p);
    var ls = shuffle(rng, [a, b, c]);
    return pic(cho(rng, "Кое е най-точното име на триъгълника според страните?", nm, ["равностранен", "равнобедрен", "разностранен"], ["Прочети дължините на трите страни.", "Преброй колко от страните са равни."], "Страните са " + ls.join(" см, ") + " см. " + ["И трите са равни", "Само две от тях са равни", "И трите са различни"][k] + ", затова е " + nm + "."),
      "Триъгълник. До страните му пише: " + ls.join(" см, ") + " см.", SVG(320, 185) + poly(p, "ln w3 f-sky-soft") + sideLabel(p[0], p[1], C, 17, c + " см") + sideLabel(p[1], p[2], C, 17, a + " см") + sideLabel(p[2], p[0], C, 17, b + " см") + "</svg>");
  });

  gen("math.g2.missing-side", "mathFigMissingSide", function (rng) {
    var a = ri(rng, 5, 13), b = ri(rng, 5, 13), c = ri(rng, Math.max(4, Math.abs(a - b) + 2), Math.min(16, a + b - 3)), P0 = a + b + c, p = fit(triBySides(a, b, c), 0, 200, 115, 165, 78), C = centroid(p), q = ri(rng, 0, 2), v = [c, a, b], x = v[q], o = v.filter(function (n, i) { return i !== q; });
    function lb(i) { return i === q ? "?" : v[i] + " см"; }
    return pic(num("Колко сантиметра е страната с „?“?", x, ["Обиколката е сборът на трите страни.", "Събери двете известни страни. Извади сбора от обиколката."], P0 + " − (" + o[0] + " + " + o[1] + ") = " + P0 + " − " + (o[0] + o[1]) + " = " + x + " см.", "см"),
      "Триъгълник. Две от страните са " + o[0] + " см и " + o[1] + " см, а третата е с въпросителна. Под него пише: обиколка " + P0 + " см.",
      SVG(330, 200) + poly(p, "ln w3 f-sky-soft") + sideLabel(p[0], p[1], C, 17, lb(0), q === 0 ? "t-m t-b t-acc" : 0) + sideLabel(p[1], p[2], C, 17, lb(1), q === 1 ? "t-m t-b t-acc" : 0) + sideLabel(p[2], p[0], C, 17, lb(2), q === 2 ? "t-m t-b t-acc" : 0) + T(165, 188, "Обиколка: " + P0 + " см", "t-b t-m") + "</svg>");
  });

  gen("math.g2.even-odd", "mathFigEvenOdd", function (rng) {
    var n = ri(rng, 5, 19), k = Math.ceil(n / 2), ev = n % 2 === 0;
    return pic(cho(rng, "Четен или нечетен е броят на точките?", ev ? "четен" : "нечетен", ["четен", "нечетен"], ["Точките са подредени по двойки.", "Виж дали някоя точка остава без другарче."], ev ? "Точките са " + n + ". Всяка има другарче, затова броят е четен." : "Точките са " + n + ". Една остава без другарче, затова броят е нечетен."),
      "Точки в два реда една под друга. Горе има " + k + ", долу – " + (n - k) + ".", SVG(330, 84) + rep(n, function (i) { var c = Math.floor(i / 2); return circ(165 - (k - 1) * 15 + c * 30, i % 2 ? 58 : 26, 10, "ln f-sky"); }) + "</svg>");
  });

  gen("math.g2.unknown-factor", "mathFigUnknownFactor", function (rng) {
    var k = ri(rng, 2, 7), x = ri(rng, 3, 9), S = k * x, w = 300 / k;
    return pic(num("Колко е x?", x, ["Преброй равните части на лентата.", "Раздели цялото на броя на частите."], k + " · x = " + S + ". x = " + S + " : " + k + " = " + x + "."),
      "Лента, дълга " + S + ". Разделена е на равни части с надпис x. Частите са " + k + ".", SVG(330, 100) + brace(15, 315, 36, S, true) + rep(k, function (i) { return bar(15 + i * w, 42, w, 38, "x", "f-acc-soft"); }) + "</svg>");
  });

  gen("math.g2.times-more", "mathFigTimesMore", function (rng) {
    var k = ri(rng, 2, 6), a = ri(rng, 2, 9), w = 250 / k, back = rng() < 0.4, x = 72;
    var s = SVG(340, 140) + T(x - 8, 37, "Ани", "t-e t-b") + T(x - 8, 87, "Боби", "t-e t-b") + bar(x, 14, w, 36, back ? "?" : a) + rep(k, function (i) { return bar(x + i * w, 64, w, 36, "", "f-acc-soft"); }) + brace(x, x + 250, 104, back ? k * a : "?") + "</svg>";
    return pic(num("Колко лепенки има " + (back ? "Ани?" : "Боби?"), back ? a : k * a, ["Преброй колко пъти частта на Ани се побира при Боби.", back ? "Частта на Ани е една от равните части. Раздели." : "Всички части са равни. Умножи."], back ? "Боби има " + k + " пъти повече. " + k * a + " : " + k + " = " + a + "." : "Боби има " + k + " пъти повече. " + k + " · " + a + " = " + k * a + "."),
      "Две ленти. Лентата на Ани е една част" + (back ? " с въпросителна" : " и пише " + a) + ". Лентата на Боби е от " + k + " такива части" + (back ? " и цялата е " + k * a : " и цялата е с въпросителна") + ".", s);
  });

  gen("math.g2.time-units", "mathFigClockMinutes", function (rng) {
    var h = ri(rng, 1, 12), m = pick(rng, [30, 30, 15, 45, 5, 10, 20, 25, 35, 40, 50, 55]), n = m / 5;
    function f(a, b) { return pl(h12(a), "час", "часа") + " и " + pl(b, "минута", "минути"); }
    var hh = h, long = h12(n || 12);
    return pic(cho(rng, "Колко е часът?", f(h, m), [f(h + 1, m), f(h, n), m === 30 ? f(h, 45) : f(h, 60 - m), f(long, h12(h) * 5 % 60 || 30)], ["Малката стрелка показва часа. Тя е минала покрай него и отива към следващия.", "Голямата стрелка показва минутите. От едно число до друго са 5 минути."],
      "Малката стрелка е между " + h + " и " + h12(h + 1) + ". Голямата сочи " + n + ": " + n + " · 5 = " + m + " минути. Часът е " + f(hh, m) + "."),
      "Часовник със стрелки. Голямата стрелка сочи числото " + n + ". Малката стрелка е между " + h + " и " + h12(h + 1) + ".", clock(h, m));
  });

  /* =====================  3. клас  ===================== */

  gen("math.numbers.to-1000", "mathFigTokens", function (rng) {
    var h = ri(rng, 1, 9), t = ri(rng, 0, 9), u = ri(rng, 0, 9), n = h * 100 + t * 10 + u, c = [["100", h, "f-acc-soft"], ["10", t, "f-sky-soft"], ["1", u, "f-white"]];
    return pic(num("Кое число е показано?", n, ["Преброй стотиците, десетиците и единиците.", "Ако от нещо няма, на неговото място пишем нула."], pl(h, "стотица", "стотици") + ", " + pl(t, "десетица", "десетици") + " и " + pl(u, "единица", "единици") + ": " + n + "."),
      "Кръгчета с числа. С надпис 100 са " + h + ", с надпис 10 са " + t + ", с надпис 1 са " + u + ".",
      SVG(340, 124) + c.map(function (g, k) { return rect(4 + k * 112, 4, 108, 116, "ln-thin f-white", 6) + rep(g[1], function (i) { var x = 24 + k * 112 + (i % 3) * 34, y = 25 + Math.floor(i / 3) * 37; return circ(x, y, 16, "ln " + g[2]) + T(x, y + 5, g[0], "t-s t-m"); }); }).join("") + "</svg>");
  });

  gen("math.arith.division-remainder", "mathFigRemainder", function (rng) {
    var d = ri(rng, 3, 8), n; do { n = ri(rng, 11, 38); } while (n % d === 0 || Math.floor(n / d) > 9);
    var full = Math.floor(n / 10), q = Math.floor(n / d), r = n % d, ask = rng() < 0.65;
    return pic(num("Слагаме топчетата по " + d + " в кутия. " + (ask ? "Колко остават извън пълните кутии?" : "Колко пълни кутии стават?"), ask ? r : q, ["На всеки пълен ред има 10 топчета. Намери колко са всички.", "Раздели броя им на " + d + ". " + (ask ? "Търсим остатъка." : "Остатъкът не пълни кутия.")], q + " · " + d + " = " + q * d + ", а " + n + " − " + q * d + " = " + r + ". Затова " + n + " : " + d + " = " + q + " (остатък " + r + ")."),
      "Топчета на редове по 10. Пълните редове са " + full + ", а на последния ред топчетата са " + n % 10 + ".", SVG(300, Math.ceil(n / 10) * 29 + 10) + rep(n, function (i) { return circ(20 + (i % 10) * 29, 19 + Math.floor(i / 10) * 29, 10, "ln f-sky"); }) + "</svg>");
  });

  function vDen(x) { return (x === "вторник" ? "във " : "в ") + x; }
  var CHARTS = [
    { t: "Любим плод на децата", c: ["ябълка", "круша", "банан", "диня"], one: function (x) { return "Колко деца са избрали „" + x + "“?"; }, dif: function (x, y) { return "С колко повече деца са избрали „" + x + "“, отколкото „" + y + "“?"; }, sum: function (x, y) { return "Колко деца общо са избрали „" + x + "“ и „" + y + "“?"; }, max: "Кой плод са избрали най-много деца?", min: "Кой плод са избрали най-малко деца?" },
    { t: "Продадени сладоледи", c: ["вторник", "сряда", "петък", "събота"], one: function (x) { return "Колко сладоледа са продадени " + vDen(x) + "?"; }, dif: function (x, y) { return "С колко повече сладоледа са продадени " + vDen(x) + ", отколкото " + vDen(y) + "?"; }, sum: function (x, y) { return "Колко сладоледа общо са продадени " + vDen(x) + " и " + vDen(y) + "?"; }, max: "В кой ден са продадени най-много сладоледи?", min: "В кой ден са продадени най-малко сладоледи?" },
    { t: "Засадени дръвчета", c: ["3 а", "3 б", "3 в", "3 г"], one: function (x) { return "Колко дръвчета е засадил " + x + " клас?"; }, dif: function (x, y) { return "С колко повече дръвчета е засадил " + x + " клас от " + y + " клас?"; }, sum: function (x, y) { return "Колко дръвчета общо са засадили " + x + " и " + y + " клас?"; }, max: "Кой клас е засадил най-много дръвчета?", min: "Кой клас е засадил най-малко дръвчета?" }
  ];
  gen("math.graphs.charts", "mathFigBarChart", function (rng) {
    var D = pick(rng, CHARTS), st = pick(rng, [2, 5, 10]), k = shuffle(rng, [1, 2, 3, 4, 5, 6]).slice(0, 4), v = k.map(function (x) { return x * st; }), q = ri(rng, 0, 4), i = ri(rng, 0, 3), j = (i + ri(rng, 1, 3)) % 4, ex, e;
    if (v[i] < v[j]) { var t = i; i = j; j = t; }
    var h1 = "Едно деление на скалата е " + st + ".";
    if (q === 0) ex = num(D.one(D.c[i]), v[i], [h1, "Намери стълба „" + D.c[i] + "“. Виж наляво до кое число стига."], "Стълбът „" + D.c[i] + "“ стига до " + v[i] + ".");
    else if (q === 1) ex = num(D.dif(D.c[i], D.c[j]), v[i] - v[j], [h1, "Прочети двата стълба. Извади по-малкото от по-голямото."], v[i] + " − " + v[j] + " = " + (v[i] - v[j]) + ".");
    else if (q === 2) ex = num(D.sum(D.c[i], D.c[j]), v[i] + v[j], [h1, "Прочети двата стълба и събери."], v[i] + " + " + v[j] + " = " + (v[i] + v[j]) + ".");
    else { e = q === 3 ? Math.max.apply(null, v) : Math.min.apply(null, v); ex = cho(rng, q === 3 ? D.max : D.min, D.c[v.indexOf(e)], D.c, [q === 3 ? "Търси най-високия стълб." : "Търси най-ниския стълб.", "Прочети надписа под него."], "Стълбът „" + D.c[v.indexOf(e)] + "“ е " + (q === 3 ? "най-висок" : "най-нисък") + ": " + e + "."); }
    var s = SVG(340, 230) + T(170, 18, D.t, "t-b t-m"), y0 = 196, u = 26;
    for (var g = 0; g <= 6; g++) s += L(40, y0 - g * u, 332, y0 - g * u, g ? "ln-thin" : "ln") + T(33, y0 - g * u + 5, g * st, "t-s t-e");
    s += L(40, y0, 40, y0 - 6 * u - 6) + k.map(function (x, m) { return rect(58 + m * 70, y0 - x * u, 42, x * u, "ln f-sky"); }).join("") + D.c.map(function (c, m) { return T(79 + m * 70, y0 + 20, c, "t-m"); }).join("");
    return pic(ex, "Стълбовидна диаграма „" + D.t + "“. Едно деление на скалата е " + st + ". Височина на стълбовете в деления: " + D.c.map(function (c, m) { return c + " – " + k[m]; }).join(", ") + ".", s + "</svg>");
  });

  gen("math.g3.lines", "mathFigLines", function (rng) {
    var N = { line: ["правата", "Правата няма начало и край.", "Пунктирът в двата края показва, че правата няма начало и край."], ray: ["лъчът", "Лъчът има начало, но няма край.", "Точката е началото на лъча, а пунктирът показва, че той няма край."], seg: ["отсечката", "Отсечката има два края.", "Точките в двата края показват къде започва и къде свършва отсечката."], curve: ["кривата линия", "Кривата линия не е права.", "Кривата линия се извива, а другите три са прави."] };
    var ks = shuffle(rng, ["line", "ray", "seg", "curve"]), q = pick(rng, ks), n = ks.indexOf(q) + 1, s = SVG(330, 200), al = [];
    ks.forEach(function (k, i) {
      var y = 26 + i * 48, a = ri(rng, -9, 9), flip = k === "ray" && rng() < 0.5, x1 = 70, x2 = 300, ya = y - a, yb = y + a, yy = function (x) { return ya + (yb - ya) * (x - x1) / (x2 - x1); };
      s += circ(22, y, 13, "ln-acc f-white") + T(22, y + 5, i + 1, "t-b t-m");
      if (k === "curve") { s += P("M70 " + (y + 8) + " Q105 " + (y - 30) + " 145 " + y + " T220 " + y + " T300 " + (y - 6), "ln w3"); al.push((i + 1) + ": вълниста линия"); return; }
      var l = k === "line" || flip, r = k === "line" || (k === "ray" && !flip);
      s += L(l ? 100 : x1, yy(l ? 100 : x1), r ? 270 : x2, yy(r ? 270 : x2), "ln w3");
      if (l) s += L(x1, ya, 94, yy(94), "ln w3 ln-dash"); else s += circ(x1, ya, 5, "f-acc");
      if (r) s += L(276, yy(276), x2, yb, "ln w3 ln-dash"); else s += circ(x2, yb, 5, "f-acc");
      al.push((i + 1) + ": линийка без извивки, " + (k === "line" ? "с пунктир в двата края" : k === "seg" ? "с точка в двата края" : "с точка в единия край и пунктир в другия"));
    });
    return pic(num("Кой номер е " + N[q][0] + "?", n, ["Точката показва край. Пунктирът показва, че линията продължава.", N[q][1]], N[q][2] + " Това е номер " + n + "."), "Четири линии с номера. " + al.join("; ") + ".", s + "</svg>");
  });

  // ъгъл с връх (x; y): рамо под ъгъл r и рамо под ъгъл r + a
  function angleFig(x, y, r, a, len, arc) {
    var p = at(x, y, len, r), q = at(x, y, len, r + a), u = at(x, y, 26, r), v = at(x, y, 26, r + a), s = "";
    if (arc) s += a === 90 ? P("M" + R(at(x, y, 16, r)[0]) + " " + R(at(x, y, 16, r)[1]) + " L" + R(at(x, y, 22.6, r + 45)[0]) + " " + R(at(x, y, 22.6, r + 45)[1]) + " L" + R(at(x, y, 16, r + 90)[0]) + " " + R(at(x, y, 16, r + 90)[1]), "ln-thin") : P("M" + x + " " + y + " L" + R(u[0]) + " " + R(u[1]) + " A26 26 0 0 0 " + R(v[0]) + " " + R(v[1]) + " Z", "f-acc-soft no-stroke");
    return s + P("M" + R(p[0]) + " " + R(p[1]) + " L" + x + " " + y + " L" + R(q[0]) + " " + R(q[1]), "ln w3") + circ(x, y, 4, "f-navy");
  }

  gen("math.g3.angle", "mathFigAngleName", function (rng) {
    var ls = shuffle(rng, "A B C D K M O P E".split(" ")).slice(0, 3), V = ls[0], A = ls[1], B = ls[2], a = ri(rng, 40, 130), r = ri(rng, 0, 40), x = a + r > 100 ? 160 : 90, y = 150, p = at(x, y, 104, r), q = at(x, y, 104, r + a), n = rng() < 0.5, ex;
    if (n) ex = cho(rng, "Коя буква е върхът на ъгъла?", V, [A, B], ["Върхът е общото начало на двата лъча.", "Намери точката, от която тръгват двете рамене."], "Двата лъча тръгват от " + V + ". Това е върхът.");
    else ex = cho(rng, "Как се записва ъгълът на чертежа?", "∠" + A + V + B, ["∠" + V + A + B, "∠" + A + B + V, "∠" + B + A + V], ["В записа на ъгъл буквата на върха е в средата.", "Намери от коя точка тръгват двете рамене."], "Върхът е " + V + ", затова " + V + " е в средата: ∠" + A + V + B + ".");
    return pic(ex, "Ъгъл. Едното рамо минава през " + V + " и " + A + ", а другото – през " + V + " и " + B + ".",
      SVG(300, 180) + angleFig(x, y, r, a, 124, true) + circ(p[0], p[1], 4, "f-acc") + circ(q[0], q[1], 4, "f-acc") + T(x - 8, y + 20, V, "t-b t-m") + T(at(p[0], p[1], 18, r - 90)[0], at(p[0], p[1], 18, r - 90)[1] + 5, A, "t-b t-m") + T(at(q[0], q[1], 18, r + a + 90)[0], at(q[0], q[1], 18, r + a + 90)[1] + 5, B, "t-b t-m") + "</svg>");
  });

  gen("math.g3.angle-types", "mathFigAngleTypes", function (rng) {
    var k = ri(rng, 0, 2), a = k === 0 ? ri(rng, 20, 68) : k === 1 ? 90 : ri(rng, 112, 160), r = pick(rng, [0, 0, 15, 180, 200, 330]), nm = ["остър", "прав", "тъп"][k];
    if (r + a > 380) r = 0;
    var q = [at(0, 0, 1, r), at(0, 0, 1, r + a), [0, 0]], xs = q.map(function (p) { return p[0]; }), ys = q.map(function (p) { return p[1]; }), x0 = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2 * 125, y0 = (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2 * 125;
    return pic(cho(rng, "Какъв е ъгълът?", nm, ["остър", "прав", "тъп"], ["Сравни го с ъгъла на лист хартия.", "По-малък ли е от него, по-голям ли е, или е точно същият?"], k === 1 ? "Ъгълът е колкото ъгъла на лист хартия. Той е прав." : "Ъгълът е " + (k ? "по-голям" : "по-малък") + " от правия. Той е " + nm + "."),
      "Ъгъл. Разтворът му е " + ["по-малък от ъгъла", "точно колкото ъгъла", "по-голям от ъгъла"][k] + " на лист хартия. " + (k === 1 ? "" : "Двете рамене са на " + a + " градуса едно от друго."), SVG(290, 170) + angleFig(R(145 - x0), R(85 - y0), r, a, 125) + "</svg>");
  });

  gen("math.g3.triangle-angles", "mathFigTriangleAngles", function (rng) {
    var k = ri(rng, 0, 2), A, B, nm = ["остроъгълен", "правоъгълен", "тъпоъгълен"][k];
    if (k === 0) { A = ri(rng, 50, 75); B = ri(rng, Math.max(50, 105 - A), Math.min(78, 130 - A)); } else if (k === 1) { A = 90; B = ri(rng, 28, 62); } else { A = ri(rng, 108, 135); B = ri(rng, 20, 155 - A); }
    var c = 10, tA = Math.tan(A * Math.PI / 180), C = 180 - A - B, b = c * Math.sin(B * Math.PI / 180) / Math.sin(C * Math.PI / 180), p = [[0, 0], [c, 0], [b * Math.cos(A * Math.PI / 180), -b * Math.sin(A * Math.PI / 180)]];
    if (rng() < 0.5) p = p.map(function (q) { return [-q[0], q[1]]; });
    p = fit(p, ri(rng, 0, 359), 230, 140, 150, 85);
    return pic(cho(rng, "Какъв е триъгълникът според ъглите?", nm, ["остроъгълен", "правоъгълен", "тъпоъгълен"], ["Намери най-големия ъгъл.", "Сравни го с ъгъла на лист хартия."], ["Най-големият ъгъл е по-малък от правия. Всички ъгли са остри", "Има ъгъл колкото ъгъла на лист хартия – прав", "Най-големият ъгъл е по-голям от правия"][k] + ". Триъгълникът е " + nm + "."),
      "Триъгълник. Най-големият му ъгъл е " + ["по-малък от ъгъла", "точно колкото ъгъла", "по-голям от ъгъла"][k] + " на лист хартия. Другите два са " + (k === 0 ? [A, B, C].sort().slice(0, 2) : [B, C]).join(" и ") + " градуса.", SVG(300, 170) + poly(p, "ln w3 f-sky-soft") + "</svg>");
  });

  gen("math.g3.mm-km", "mathFigRulerMm", function (rng) {
    var n = ri(rng, 12, 59), px = 50, x = 20, X = x + n * px / 10, c = Math.floor(n / 10), m = n % 10;
    return pic(num("Колко милиметра е дълга отсечката?", n, ["1 см е 10 мм. Едно малко деление е 1 мм.", "Виж целите сантиметри. После преброй малките деления след тях."], c + " см" + (m ? " и " + m + " мм" : "") + " = " + c * 10 + (m ? " + " + m + " = " + n : "") + " мм.", "мм"),
      "Линийка с числа от 0 до 6 сантиметра и малки деления по 1 милиметър. Отсечката започва от нулата и свършва " + (m ? pl(m, "малко деление", "малки деления") + " след " + c + "." : "точно на " + c + "."),
      SVG(340, 92) + L(x, 20, X, 20, "ln-acc w4") + circ(x, 20, 4, "f-navy") + circ(X, 20, 4, "f-navy") + L(x, 26, x, 40, "ln-thin ln-dash") + L(X, 26, X, 40, "ln-thin ln-dash") + ruler(x, 40, 6, px, 10, function (i) { return i; }) + "</svg>");
  });

  gen("math.g3.gram-ton", "mathFigScaleG", function (rng) {
    var sets = [[1000, 500], [1000, 200], [1000, 100], [500, 200], [500, 100], [500, 200, 200], [500, 200, 100], [1000, 500, 200], [1000, 500, 100], [1000, 200, 200], [1000, 200, 100], [1000, 1000, 500], [200, 200, 100]];
    var w = shuffle(rng, pick(rng, sets)), n = w.reduce(function (a, b) { return a + b; }, 0), lb = w.map(function (x) { return x === 1000 ? "1 кг" : x + " г"; }), kg = w.indexOf(1000) >= 0, nm = pick(rng, [["пакетът", "пакет"], ["торбата", "торба"], ["пликът", "плик"]]);
    return pic(num("Колко грама тежи " + nm[0] + "?", n, ["Везната е в равновесие. Двете страни тежат еднакво.", kg ? "1 кг е 1000 г. Превърни го и събери." : "Събери теглилките отдясно."], w.join(" + ") + " = " + n + " г.", "г"),
      "Везна в равновесие. Отляво е " + nm[1] + " с въпросителна. Отдясно са теглилки: " + lb.join(", ") + ".", balance(nm[1], lb));
  });

  gen("math.g3.unit-fractions", "mathFigUnitFraction", function (rng) {
    var k = pick(rng, [2, 3, 4, 10]), nm = { 2: "половинка (1/2)", 3: "третинка (1/3)", 4: "четвъртинка (1/4)", 10: "десетинка (1/10)" }, i0, s, n, q;
    if (rng() < 0.5) {
      i0 = ri(rng, 0, k - 1); s = SVG(320, 150);
      if (k !== 10 && rng() < 0.5) s += rep(k, function (i) { var p = at(160, 75, 65, 90 - i * 360 / k), z = at(160, 75, 65, 90 - (i + 1) * 360 / k); return P("M160 75 L" + R(p[0]) + " " + R(p[1]) + " A65 65 0 0 1 " + R(z[0]) + " " + R(z[1]) + " Z", "ln " + (i === i0 ? "f-acc" : "f-white")); });
      else s += rep(k, function (i) { return rect(20 + i * 280 / k, 45, 280 / k, 60, "ln " + (i === i0 ? "f-acc" : "f-white")); });
      return pic(cho(rng, "Каква част от фигурата е оцветена?", nm[k], [nm[2], nm[3], nm[4], nm[10]], ["Преброй на колко равни части е разделена фигурата.", "Оцветена е една от тях."], "Равните части са " + k + ". Оцветена е една: " + nm[k] + "."),
        "Фигура, разделена на равни части: " + rep(k, function (i) { return (i ? ", " : "") + (i === i0 ? "оцветена" : "бяла"); }) + ".", s + "</svg>");
    }
    q = ri(rng, 2, k === 10 ? 4 : 6); n = k * q;
    return pic(num("Колко точки са една " + nm[k] + " от всички?", q, ["Преброй всички точки.", "Раздели броя им на " + k + "."], "Точките са " + n + ". " + n + " : " + k + " = " + q + "."),
      "Точки на редове по 8. Пълни редове: " + Math.floor(n / 8) + ". На последния ред след тях: " + n % 8 + ".", SVG(280, Math.ceil(n / 8) * 32 + 10) + rep(n, function (i) { return circ(28 + (i % 8) * 32, 21 + Math.floor(i / 8) * 32, 10, "ln f-sky"); }) + "</svg>");
  });

  gen("math.g3.indirect-problems", "mathFigIndirect", function (rng) {
    var more = rng() < 0.5, d = ri(rng, 6, 15), b = ri(rng, d + 6, 40), a = more ? b + d : b - d, k = 250 / Math.max(a, b), x = 72, s;
    if (more) s = twoBars("Ани", "Боби", a, b, a, "?", d);
    else s = SVG(340, 130) + T(x - 8, 47, "Ани", "t-e t-b") + T(x - 8, 97, "Боби", "t-e t-b") + bar(x, 24, a * k, 36, a) + rect(x + a * k, 24, d * k, 36, "ln-thin ln-dash") + T(x + a * k + d * k / 2, 47, d, "t-m t-b t-acc") + bar(x, 74, b * k, 36, "?", "f-acc-soft") + "</svg>";
    return pic(num("Колко стикера има Боби?", b, ["Виж чия лента е по-дълга.", more ? "Боби има по-малко от Ани. Извади разликата." : "Боби има повече от Ани. Прибави разликата."], (more ? "Ани има с " + d + " повече, значи Боби има с " + d + " по-малко: " + a + " − " + d : "Ани има с " + d + " по-малко, значи Боби има с " + d + " повече: " + a + " + " + d) + " = " + b + "."),
      "Две ленти. Лентата на Ани е " + a + ". Лентата на Боби е с въпросителна и е " + (more ? "по-къса" : "по-дълга") + ". Разликата, отбелязана с пунктир, е " + d + ".", s);
  });

  gen("math.g3.add-sub-1000", "mathFigRoad", function (rng) {
    var a = ri(rng, 105, 480), b = ri(rng, 105, 480), S = a + b, m = ri(rng, 0, 2), w = 290, xb = 25 + w * a / S, v = [a, b, S], o = shuffle(rng, ["градове", "села", "хижи"])[0];
    function lb(i) { return i === m ? "?" : v[i] + " км"; }
    var ex = m === 2 ? num("Колко километра е целият път от А до В?", S, ["Пътят от А до В минава през Б.", "Събери двете части."], "Целият път е от двете части заедно: " + a + " + " + b + " = " + S + " км.", "км")
      : num("Колко километра е пътят от " + (m ? "Б до В?" : "А до Б?"), v[m], ["Знаеш целия път и едната му част.", "От целия път извади известната част."], "От целия път махаме другата част: " + S + " − " + v[1 - m] + " = " + v[m] + " км.", "км");
    return pic(ex, "Път през три " + o + ": А, Б и В. От А до Б: " + (m === 0 ? "въпросителна" : a + " км") + ". От Б до В: " + (m === 1 ? "въпросителна" : b + " км") + ". От А до В: " + (m === 2 ? "въпросителна" : S + " км") + ".",
      SVG(340, 124) + L(25, 58, 315, 58, "ln w4") + [[25, "А"], [xb, "Б"], [315, "В"]].map(function (p) { return circ(p[0], 58, 7, "ln f-acc") + T(p[0], 84, p[1], "t-b t-m"); }).join("") + T((25 + xb) / 2, 46, lb(0), m === 0 ? "t-m t-b t-acc" : "t-m") + T((xb + 315) / 2, 46, lb(1), m === 1 ? "t-m t-b t-acc" : "t-m") + brace(25, 315, 90, lb(2)) + "</svg>");
  });

  gen("math.g3.three-step-problems", "mathFigShop", function (rng) {
    var G = shuffle(rng, [["топка", "топки", 5, 9], ["книга", "книги", 6, 11], ["кукла", "кукли", 8, 14], ["количка", "колички", 7, 13], ["раница", "раници", 15, 19], ["тетрадка", "тетрадки", 2, 3]]).slice(0, 3), p = G.map(function (g) { return ri(rng, g[2], g[3]); }), n = ri(rng, 2, 4), c = p[0] * n, S = c + p[1], M = S < 48 ? 50 : 100, ord = shuffle(rng, [0, 1, 2]);
    return pic(num("Купуваш " + n + " " + G[0][1] + " и 1 " + G[1][0] + ". Плащаш с " + M + " евро. Колко евро ти връщат?", M - S, ["Прочети цените, които ти трябват. Едната от трите е излишна.", "Намери колко струва всичко. После извади от " + M + "."], n + " · " + p[0] + " = " + c + "; " + c + " + " + p[1] + " = " + S + "; " + M + " − " + S + " = " + (M - S) + " евро.", "евро"),
      "Рафт с цени: " + ord.map(function (i) { return G[i][0] + " – " + p[i] + " евро"; }).join(", ") + ".", SVG(340, 96) + ord.map(function (i, k) { var x = 6 + k * 112; return rect(x, 8, 104, 78, "ln f-white", 8) + T(x + 52, 36, G[i][0], "t-m") + rect(x + 14, 48, 76, 28, "ln-acc f-acc-soft", 4) + T(x + 52, 67, p[i] + " евро", "t-b t-m"); }).join("") + "</svg>");
  });

  /* =====================  4. клас  ===================== */

  gen("math.numbers.rounding", "mathFigRounding", function (rng) {
    var h = rng() < 0.5, st = h ? 100 : 10, a = ri(rng, 11, 98) * st, i = ri(rng, 1, 9), n = a + i * st / 10, r = i < 5 ? a : a + st, x = 26 + i * 29;
    return pic(num("Закръгли числото в точка A до " + (h ? "стотици." : "десетици."), r, ["Разстоянието е разделено на 10 равни части. Прочети числото в точка A.", "Към кой край е по-близо? Ако е точно в средата, закръгли нагоре."], "Точка A е на " + sp(n) + ". " + (i === 5 ? "Тя е точно в средата, а тогава закръгляме нагоре: " + sp(r) + "." : "По-близо е до " + sp(r) + ", отколкото до " + sp(i < 5 ? a + st : a) + ", затова закръгляме " + (i < 5 ? "надолу" : "нагоре") + ": " + sp(r) + ".")),
      "Числова линия от " + sp(a) + " до " + sp(a + st) + ", разделена на 10 равни части. Точка A е на " + i + (i === 1 ? " деление" : " деления") + " след " + sp(a) + ".",
      SVG(342, 92) + L(26, 46, 316, 46, "ln w3") + rep(11, function (j) { return L(26 + j * 29, j % 5 ? 41 : 37, 26 + j * 29, j % 5 ? 51 : 55, j % 10 ? "ln-thin" : "ln"); }) + T(28, 76, sp(a)) + T(312, 76, sp(a + st)) + circ(x, 46, 6, "f-acc") + T(x, 28, "A", "t-b t-m") + "</svg>");
  });

  gen("math.multidigit.place-value", "mathFigAbacus", function (rng) {
    var d = [ri(rng, 1, 9), ri(rng, 0, 9), ri(rng, 0, 9), ri(rng, 0, 9), ri(rng, 0, 9)], z = ri(rng, 0, 5); if (z) d[z > 4 ? 2 : z] = 0;
    var n = +d.join(""), nm = [["дес.", "хиляди"], ["хиляди", ""], ["стотици", ""], ["десетици", ""], ["единици", ""]];
    return pic(num("Кое число показва сметалото?", n, ["На всяка пръчка е по една цифра. Преброй топчетата отляво надясно.", "Празната пръчка е нула. Не я пропускай."], "Цифрите са " + d.join(", ") + ". Числото е " + sp(n) + "."),
      "Сметало с пет пръчки. Топчета: десетици хиляди – " + d[0] + ", хиляди – " + d[1] + ", стотици – " + d[2] + ", десетици – " + d[3] + ", единици – " + d[4] + ".",
      SVG(350, 210) + d.map(function (v, i) { var x = 37 + i * 69; return L(x, 12, x, 160, "ln-thin") + rep(v, function (j) { return ell(x, 152 - j * 15.5, 16, 7, "ln w1 f-acc"); }) + T(x, 184, nm[i][0], "t-s t-m") + (nm[i][1] ? T(x, 200, nm[i][1], "t-s t-m") : ""); }).join("") + rect(6, 160, 338, 8, "ln f-line") + "</svg>");
  });

  gen("math.multidigit.add-sub", "mathFigMissingDigit", function (rng) {
    var plus = rng() < 0.5, a = ri(rng, 1200, 4900), b = ri(rng, 1100, 4900), S = a + b, rows = plus ? [a, b, S] : [S, b, a], r = ri(rng, 0, 2), c = ri(rng, 0, 3), v = String(rows[r]), ans = +v[c], x0 = 70, px = 30;
    return pic(num("Коя цифра е на мястото на „?“?", ans, ["Смятай отдясно наляво, колона по колона.", plus ? "Внимавай кога се пренася към следващата колона." : "Внимавай кога се заема от следващата колона."], sp(rows[0]) + (plus ? " + " : " − ") + sp(rows[1]) + " = " + sp(rows[2]) + ". Липсва цифрата " + ans + "."),
      "Писмено " + (plus ? "събиране" : "изваждане") + ". " + rows.map(function (n, i) { return ["Първо число: ", "Второ число: ", "Резултат: "][i] + String(n).split("").map(function (d, j) { return i === r && j === c ? "въпросителна" : d; }).join(" "); }).join(". ") + ".",
      SVG(230, 146) + rect(x0 + c * px - 13, 14 + r * 44 + (r === 2 ? 4 : 0), 26, 28, "ln-acc f-acc-soft", 4) + rows.map(function (n, i) { return String(n).split("").map(function (d, j) { return T(x0 + j * px, 34 + i * 44 + (i === 2 ? 4 : 0), i === r && j === c ? "?" : d, "t-b t-m"); }).join(""); }).join("") + T(36, 60, plus ? "+" : "−", "t-b t-m") + L(28, 98, 180, 98) + "</svg>");
  });

  gen("math.multidigit.multiply", "mathFigAreaModel", function (rng) {
    var a1 = ri(rng, 2, 4) * 10, a2 = ri(rng, 4, 8), b1 = ri(rng, 1, 2) * 10, b2 = ri(rng, 4, 8), a = a1 + a2, b = b1 + b2, k = Math.min(260 / a, 150 / b), x = Math.max(46, 170 - a * k / 2), y = 34, w1 = a1 * k, w2 = a2 * k, h1 = b1 * k, h2 = b2 * k;
    return pic(num("Мерките са в сантиметри. Колко е лицето на целия правоъгълник?", a * b, ["Намери лицето на всяка от четирите части.", "Събери четирите лица."], a + " · " + b + " = " + a1 * b1 + " + " + a2 * b1 + " + " + a1 * b2 + " + " + a2 * b2 + " = " + a * b + " см².", "см²"),
      "Правоъгълник, разделен на четири части. Горната страна е разделена на " + a1 + " и " + a2 + ". Лявата страна е разделена на " + b1 + " и " + b2 + ".",
      SVG(330, R(y + b * k + 10)) + rect(x, y, w1, h1, "ln f-sky-soft") + rect(x + w1, y, w2, h1, "ln f-acc-soft") + rect(x, y + h1, w1, h2, "ln f-acc-soft") + rect(x + w1, y + h1, w2, h2, "ln f-white") + T(x + w1 / 2, y - 10, a1, "t-b t-m") + T(x + w1 + w2 / 2, y - 10, a2, "t-b t-m") + T(x - 10, y + h1 / 2 + 5, b1, "t-b t-e") + T(x - 10, y + h1 + h2 / 2 + 5, b2, "t-b t-e") + "</svg>");
  });

  gen("math.geometry.area-rectangle", "mathFigAreaGrid", function (rng) {
    var W = 12, H = 8, px = 26, a = ri(rng, 4, 10), b = ri(rng, 3, 7), x = ri(rng, 1, W - a - 1), y = ri(rng, 0, H - b), l = rng() < 0.45, c = l ? ri(rng, 1, a - 2) : 0, d = l ? ri(rng, 1, b - 2) : 0, S = a * b - c * d;
    var X = function (i) { return 9 + i * px; }, p = l ? [[x, y], [x + a - c, y], [x + a - c, y + d], [x + a, y + d], [x + a, y + b], [x, y + b]] : [[x, y], [x + a, y], [x + a, y + b], [x, y + b]];
    p = p.map(function (q) { return [X(q[0]), X(q[1])]; });
    return pic(num("Едно квадратче е 1 см². Колко е лицето на фигурата?", S, [l ? "Раздели фигурата на два правоъгълника." : "Преброй квадратчетата на един ред и редовете.", l ? "Намери лицето на всеки от тях и ги събери." : "Умножи двете числа."],
      l ? a + " · " + (b - d) + " + " + (a - c) + " · " + d + " = " + a * (b - d) + " + " + (a - c) * d + " = " + S + " см²." : a + " · " + b + " = " + S + " см².", "см²"),
      l ? "Фигура в мрежа от квадратчета, като стъпало. Горните редове са " + d + " с по " + pl(a - c, "квадратче", "квадратчета") + ". Долните редове са " + (b - d) + " с по " + a + " квадратчета." : "Правоъгълник в мрежа от квадратчета. Редовете са " + b + ", на всеки ред квадратчетата са " + a + ".",
      SVG(330, 226) + poly(p, "f-sky-soft no-stroke") + rep(W + 1, function (i) { return L(X(i), 9, X(i), 9 + H * px, "ln-thin"); }) + rep(H + 1, function (i) { return L(9, X(i), 9 + W * px, X(i), "ln-thin"); }) + poly(p, "ln w4") + "</svg>");
  });

  gen("math.g4.circle", "mathFigCircle", function (rng) {
    var r = 80, cx = 150, cy = 104, ls = shuffle(rng, "A B C D E K M".split(" ")), t = ri(rng, 0, 359), s, ex, P1, n, px, i;
    if (rng() < 0.35) {
      n = ri(rng, 2, 5); px = 20; var gx = function (i) { return 10 + i * px; };
      s = SVG(300, 220) + rep(15, function (i) { return L(gx(i), 10, gx(i), 210, "ln-thin"); }) + rep(11, function (i) { return L(10, gx(i), 290, gx(i), "ln-thin"); }) + circ(150, 110, n * px, "ln w3") + L(150, 110, 150 + n * px, 110, "ln-acc w4") + circ(150, 110, 4, "f-navy") + T(142, 104, "O", "t-b t-e");
      return pic(num("Страната на едно квадратче е 1 см. Колко сантиметра е радиусът?", n, ["Радиусът е отсечката от центъра O до окръжността.", "Преброй квадратчетата по оранжевата отсечка."], "Радиусът тръгва от центъра O и стига до окръжността. Дълъг е колкото страните на " + n + " квадратчета по 1 см, затова е " + n + " см.", "см"),
        "Окръжност с център O в мрежа от квадратчета. От O надясно до окръжността има " + words(n, "квадратче") + ".", s + "</svg>");
    }
    // A – край на радиуса; BC – хорда; D – точка вътре; E – точка извън окръжността
    var A = at(cx, cy, r, t), B = at(cx, cy, r, t + 80), C = at(cx, cy, r, t + 160), D = at(cx, cy, 46, t + 230), E = at(cx, cy, r, t + 300), n1 = function (p, q) { return T(cx + (p[0] - cx) * q, cy + (p[1] - cy) * q + 5, ls[i++], "t-b t-m"); };
    i = 0;
    s = SVG(300, 208) + circ(cx, cy, r, "ln w3 f-white") + L(cx, cy, A[0], A[1]) + L(B[0], B[1], C[0], C[1]) + L(cx, cy, D[0], D[1]) + L(E[0], E[1], A[0], A[1]) + [A, B, C, D, E].map(function (p) { return circ(p[0], p[1], 4, "f-acc"); }).join("") + circ(cx, cy, 4, "f-navy") + n1(A, 1.18) + n1(B, 1.18) + n1(C, 1.18) + n1(D, 1.42) + n1(E, 1.18);
    var o = at(cx, cy, 16, t + 140); s += T(o[0], o[1] + 5, "O", "t-b t-m");
    return pic(cho(rng, "Точка O е центърът. Коя отсечка е радиус?", "O" + ls[0], [ls[1] + ls[2], "O" + ls[3], ls[4] + ls[0]], ["Радиусът започва от центъра.", "Радиусът стига точно до окръжността."], "O" + ls[0] + " тръгва от центъра и стига до окръжността. O" + ls[3] + " спира вътре в кръга, а другите две отсечки не тръгват от центъра."),
      "Окръжност с център O. Точките " + [ls[0], ls[1], ls[2], ls[4]].join(", ") + " са върху нея, а " + ls[3] + " е вътре. Начертани са отсечките от O до " + ls[0] + ", от " + ls[1] + " до " + ls[2] + ", от O до " + ls[3] + " и от " + ls[4] + " до " + ls[0] + ".", s + "</svg>");
  });

  gen("math.g4.degrees", "mathFigProtractor", function (rng) {
    var a = ri(rng, 2, 34) * 5, cx = 170, cy = 164, s = SVG(340, 186) + P("M20 164 A150 150 0 0 1 320 164 Z", "ln f-sky-soft"), i, p, q, near = Math.floor(a / 20) * 20;
    for (i = 0; i <= 180; i += 5) { p = at(cx, cy, 150, i); q = at(cx, cy, i % 10 ? 143 : 136, i); s += L(p[0], p[1], q[0], q[1], i % 10 ? "ln-thin" : "ln w1"); }
    for (i = 0; i <= 180; i += 20) { p = at(cx, cy, 121, i); s += T(p[0], p[1] + (i % 180 ? 5 : -2), i, "t-s t-m"); }
    p = at(cx, cy, 104, a); s += L(cx, cy, cx + 160, cy, "ln-acc w4") + L(cx, cy, p[0], p[1], "ln-acc w4");
    p = at(cx, cy, 134, a); q = at(cx, cy, 160, a); s += L(p[0], p[1], q[0], q[1], "ln-acc w4") + circ(cx, cy, 5, "f-navy");
    return pic(num("Колко градуса е ъгълът?", a, ["Едното рамо е на 0. Виж къде сочи другото.", "От една дълга чертичка до друга са 10°. Късата чертичка е 5°."], "Второто рамо сочи " + a + "°. Ъгълът е " + (a < 90 ? "остър" : a === 90 ? "прав" : "тъп") + ".", "°"),
      "Транспортир с числа 0, 20, 40 и така до 180. Едното рамо сочи 0. Другото рамо е " + (a === near ? "точно на " + near : (a - near) + " градуса след " + near) + ".", s + "</svg>");
  });

  var SOLIDS = {
    cube: { n: "кубът", h: "Кубът има 6 еднакви квадратни стени.", a: "тяло с 6 еднакви квадратни стени", d: function (x, y) { return P("M" + (x - 32) + " " + (y - 14) + " h46 v46 h-46 Z M" + (x - 32) + " " + (y - 14) + " l18 -18 h46 l-18 18 Z M" + (x + 14) + " " + (y + 32) + " l18 -18 v-46 l-18 18 Z", "ln f-sky-soft"); } },
    box: { n: "правоъгълният паралелепипед", h: "Той е като кутия за обувки.", a: "тяло като кутия за обувки", d: function (x, y) { return P("M" + (x - 44) + " " + (y - 6) + " h66 v32 h-66 Z M" + (x - 44) + " " + (y - 6) + " l20 -16 h66 l-20 16 Z M" + (x + 22) + " " + (y + 26) + " l20 -16 v-32 l-20 16 Z", "ln f-sky-soft"); } },
    cyl: { n: "цилиндърът", h: "Той е като консерва.", a: "тяло като консерва", d: function (x, y) { return P("M" + (x - 26) + " " + (y - 24) + " v48 a26 9 0 0 0 52 0 v-48", "ln f-sky-soft") + ell(x, y - 24, 26, 9, "ln f-white"); } },
    cone: { n: "конусът", h: "Той е като фунийка: кръгла основа и един връх.", a: "тяло с кръгла основа и остър връх, като фунийка", d: function (x, y) { return P("M" + (x - 28) + " " + (y + 24) + " L" + x + " " + (y - 34) + " L" + (x + 28) + " " + (y + 24) + " a28 9 0 0 1 -56 0", "ln f-sky-soft") + P("M" + (x - 28) + " " + (y + 24) + " a28 9 0 0 1 56 0", "ln-thin ln-dash"); } },
    ball: { n: "кълбото", h: "То е кръгло като топка.", a: "тяло като топка", d: function (x, y) { return circ(x, y, 32, "ln f-sky-soft") + P("M" + (x - 32) + " " + y + " a32 10 0 0 0 64 0", "ln-thin") + P("M" + (x - 32) + " " + y + " a32 10 0 0 1 64 0", "ln-thin ln-dash"); } },
    pyr: { n: "пирамидата", h: "Околните ѝ стени са триъгълници, които се събират в един връх.", a: "тяло, чиито стени са триъгълници с общ връх", d: function (x, y) { return P("M" + (x - 36) + " " + (y + 28) + " L" + (x - 4) + " " + (y - 34) + " L" + (x + 14) + " " + (y + 28) + " Z M" + (x - 4) + " " + (y - 34) + " L" + (x + 38) + " " + (y + 10) + " L" + (x + 14) + " " + (y + 28) + " Z", "ln f-sky-soft") + P("M" + (x - 36) + " " + (y + 28) + " L" + (x - 10) + " " + (y + 10) + " H" + (x + 38) + " M" + (x - 10) + " " + (y + 10) + " L" + (x - 4) + " " + (y - 34), "ln-thin ln-dash"); } }
  };
  gen("math.g4.solids", "mathFigSolids", function (rng) {
    var ks = shuffle(rng, Object.keys(SOLIDS)), q = pick(rng, ks), n = ks.indexOf(q) + 1, roll = rng() < 0.25, s = SVG(330, 224) + ks.map(function (k, i) { var x = 58 + (i % 3) * 107, y = 42 + Math.floor(i / 3) * 110; return SOLIDS[k].d(x, y) + T(x, y + 58, i + 1, "t-b t-m"); }).join("") + "</svg>";
    var alt = "Шест тела с номера. " + ks.map(function (k, i) { return (i + 1) + ": " + SOLIDS[k].a; }).join("; ") + ".", ok = [];
    if (roll) {
      ks.forEach(function (k, i) { if (k === "cyl" || k === "cone" || k === "ball") ok.push(i); });
      return pic({ type: "multi", prompt: "Кои тела могат да се търкалят?", choices: ["1", "2", "3", "4", "5", "6"], answer: ok, hints: ["Телата с крива повърхнина се търкалят.", "Търси тела, които имат и извита повърхнина, не само плоски стени."], explanation: "Търкалят се цилиндърът, конусът и кълбото: номера " + ok.map(function (i) { return i + 1; }).join(", ") + "." }, alt, s);
    }
    return pic(num("Кой номер е " + SOLIDS[q].n + "?", n, [SOLIDS[q].h, "Прочети числото под това тяло."], SOLIDS[q].h + " Това е номер " + n + "."), alt, s);
  });

  gen("math.g4.side-from-area", "mathFigSideFromArea", function (rng) {
    var a = ri(rng, 6, 15), b = ri(rng, 4, a - 1), S = a * b, up = rng() < 0.5, k = Math.min(220 / a, 130 / b), w = a * k, h = b * k, x = 150 - w / 2 + 10, kn = up ? a : b, an = up ? b : a;
    return pic(num("Колко сантиметра е страната с „?“?", an, ["Лицето е дължината, умножена по ширината.", "Раздели лицето на известната страна."], "Лицето е произведение на двете страни. Затова го делим на известната страна: " + S + " : " + kn + " = " + an + " см.", "см"),
      "Правоъгълник. Вътре пише: лице " + S + " см². " + (up ? "Долната страна е " + a + " см, а дясната е с въпросителна." : "Дясната страна е " + b + " см, а долната е с въпросителна."),
      SVG(330, 180) + rect(x, 12, w, h, "ln w3 f-sky-soft") + T(x + w / 2, 12 + h / 2 + 5, "S = " + S + " см²", "t-b t-m") + T(x + w / 2, 12 + h + 22, up ? a + " см" : "?", up ? "t-m" : "t-m t-b t-acc") + T(x + w + 10, 12 + h / 2 + 5, up ? "?" : b + " см", up ? "t-b t-acc" : "") + "</svg>");
  });

  var ROM = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
  var ROMBAD = { 1: ["V", "X", "II"], 2: ["V", "IV", "III"], 3: ["IV", "VI", "II"], 4: ["VI", "IX", "III"], 5: ["X", "IIIII", "VI"], 6: ["IV", "IX", "VII"], 7: ["VI", "XII", "IIV"], 8: ["IIX", "XIII", "VII"], 9: ["VIIII", "XI", "IV"], 10: ["V", "IX", "VV"], 11: ["IX", "XII", "VI"], 12: ["VII", "XI", "IIX"] };
  gen("math.g4.roman", "mathFigRomanClock", function (rng) {
    var h = ri(rng, 1, 12), nums = ROM.slice(), ask = rng() < 0.5;
    if (ask) {
      nums[h - 1] = "?";
      return pic(cho(rng, "Кое число липсва на циферблата?", ROM[h - 1], ROMBAD[h], ["Виж числата преди и след въпросителната.", "I е 1, V е 5, X е 10. По-малка цифра отпред се изважда, а отзад се прибавя."], "Между " + ROM[h12(h - 1) - 1] + " и " + ROM[h12(h + 1) - 1] + " е " + h + ". Записваме " + ROM[h - 1] + "."),
        "Циферблат с римски цифри без стрелки. Едно число липсва. То е между " + ROM[h12(h - 1) - 1] + " и " + ROM[h12(h + 1) - 1] + ".", clock(null, 0, nums));
    }
    return pic(num("Колко часа показва часовникът с римски цифри?", h, ["Голямата стрелка сочи XII. Часът е точен.", "Прочети римското число, което сочи малката стрелка."], "Малката стрелка сочи " + ROM[h - 1] + ". Това е " + h + ".", "ч"),
      "Часовник с римски цифри. Голямата стрелка сочи XII, а малката сочи " + ROM[h - 1] + ".", clock(h, 0, nums));
  });

  gen("math.g4.compare-big", "mathFigTableBig", function (rng) {
    var b = ri(rng, 12, 87) * 1000, d = [ri(rng, 1, 8), ri(rng, 1, 8)], v = shuffle(rng, [b + d[0] * 100 + d[1] * 10 + 5, b + d[1] * 100 + d[0] * 10 + (d[0] === d[1] ? 7 : 4), b + 1000 + d[0] * 10, Math.floor(b / 10) + 900 + d[1]]), nm = ["Град А", "Град Б", "Град В", "Град Г"], big = rng() < 0.6, e = big ? Math.max.apply(null, v) : Math.min.apply(null, v), i = v.indexOf(e), y0 = 10;
    return pic(cho(rng, big ? "Къде живеят най-много хора?" : "Къде живеят най-малко хора?", nm[i], nm, ["Число с повече цифри е по-голямо.", "При еднакъв брой цифри сравнявай отляво надясно."], "Числото " + sp(e) + " е " + (big ? "най-голямото" : "най-малкото") + ". Това е " + nm[i] + "."),
      "Таблица с броя на жителите. " + v.map(function (n, k) { return nm[k] + ": " + sp(n); }).join("; ") + ".",
      SVG(300, 172) + rect(20, y0, 260, 30, "ln f-sky-soft") + T(85, y0 + 20, "Град", "t-b t-m") + T(215, y0 + 20, "Жители", "t-b t-m") + v.map(function (n, k) { return rect(20, y0 + 30 + k * 30, 260, 30, "ln w1 f-white") + T(85, y0 + 50 + k * 30, nm[k]) + T(250, y0 + 50 + k * 30, sp(n), "t-e"); }).join("") + L(150, y0, 150, y0 + 150, "ln w1") + "</svg>");
  });

  gen("math.g4.word-problems", "mathFigStock", function (rng) {
    var t = ["сутрин", "на обед", "вечер"], a = [ri(rng, 6, 18) * 10, ri(rng, 6, 18) * 10, ri(rng, 6, 18) * 10], S = a[0] + a[1] + a[2], M = Math.ceil(S / 100) * 100 + pick(rng, [50, 100, 150]), fr = pick(rng, ["ябълки", "картофи", "круши", "домати"]);
    return pic(num("Колко килограма " + fr + " остават в магазина?", M - S, ["Намери колко са продадени общо.", "Извади продаденото от това, което е имало."], "Продадени са " + a.join(" + ") + " = " + S + " кг. Изваждаме ги от всичко: " + M + " − " + S + " = " + (M - S) + " кг.", "кг"),
      "Таблица. В началото има " + M + " кг. Продадени: " + t.map(function (x, i) { return x + " – " + a[i] + " кг"; }).join(", ") + ".",
      SVG(310, 172) + rect(20, 10, 270, 30, "ln f-acc-soft") + T(34, 30, "Има в началото", "t-b") + T(276, 30, M + " кг", "t-b t-e") + t.map(function (x, i) { return rect(20, 40 + i * 30, 270, 30, "ln w1 f-white") + T(34, 60 + i * 30, "Продадени " + x, "") + T(276, 60 + i * 30, a[i] + " кг", "t-e"); }).join("") + rect(20, 130, 270, 30, "ln f-white") + T(34, 150, "Остават", "t-b") + T(276, 150, "?", "t-b t-acc t-e") + "</svg>");
  });

  /* ---------- готови задачи ---------- */
  K.registerTasks({
    "math.g1.clock": [
      pic(num("Колко часа показва часовникът?", 4, ["Дългата оранжева стрелка сочи 12. Значи часът е точен.", "Виж кое число сочи малката дебела стрелка."],
        "Голямата стрелка сочи 12, а малката сочи 4. Часът е 4.", "ч"),
        "Часовник със стрелки. Голямата стрелка сочи право нагоре, а малката сочи числото между 3 и 5.", clock(4, 0))
    ]
  });
})(window.KOREN);
