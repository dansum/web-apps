/* Корен – задачи с картинка: Физика и астрономия, 7.–10. клас (v0.7.0). Правила: koren/Рояк-4/Задание-картинки.md. Проверка: node koren/tools/check-figures.js */
(function (K) {
  "use strict";
  /* ---------- числа и избор ---------- */
  function R(n) { return Math.round(n * 10) / 10; }
  function rd(x, d) { var p = Math.pow(10, d == null ? 6 : d); return Math.round(x * p) / p; }
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice(), i, j, t;
    for (i = a.length - 1; i > 0; i--) { j = Math.floor(rng() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // Число за показване: десетична запетая, интервал при 5 и повече цифри.
  function fmt(x) {
    x = rd(x, 6);
    var p = String(Math.abs(x)).split(".");
    if (p[0].length > 4) p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    return (x < 0 ? "−" : "") + p[0] + (p[1] ? "," + p[1] : "");
  }
  /* ---------- чертане ---------- */
  function svg(w, h, s) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">' + s + "</svg>"; }
  function tx(x, y, s, cls) { return '<text class="t ' + (cls == null ? "t-s t-m" : cls) + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function pa(cls, d) { return '<path class="' + cls + '" d="' + d + '"/>'; }
  function ln(cls, x1, y1, x2, y2) { return pa(cls, "M" + R(x1) + " " + R(y1) + " L" + R(x2) + " " + R(y2)); }
  function ci(cls, x, y, r) { return '<circle class="' + cls + '" cx="' + R(x) + '" cy="' + R(y) + '" r="' + R(r) + '"/>'; }
  function el(cls, x, y, rx, ry, rot) { return '<ellipse class="' + cls + '" cx="' + R(x) + '" cy="' + R(y) + '" rx="' + R(rx) + '" ry="' + R(ry) + '"' + (rot ? ' transform="rotate(' + rot + " " + R(x) + " " + R(y) + ')"' : "") + "/>"; }
  function re(cls, x, y, w, h, r) { return '<rect class="' + cls + '" x="' + R(x) + '" y="' + R(y) + '" width="' + R(w) + '" height="' + R(h) + '"' + (r ? ' rx="' + r + '"' : "") + "/>"; }
  // Стрелка с връх в (x2, y2).
  function ar(cls, x1, y1, x2, y2, size) {
    var a = Math.atan2(y2 - y1, x2 - x1), s = size || 9;
    return ln(cls, x1, y1, x2, y2) + pa(cls, "M" + R(x2 - s * Math.cos(a - 0.45)) + " " + R(y2 - s * Math.sin(a - 0.45)) + " L" + R(x2) + " " + R(y2) + " L" + R(x2 - s * Math.cos(a + 0.45)) + " " + R(y2 - s * Math.sin(a + 0.45)));
  }
  // Номер в кръгче; ако са дадени px, py – с водеща линия до частта.
  function bad(n, x, y, px, py) {
    return (px == null ? "" : ln("ln-thin", x, y, px, py) + ci("f-navy", px, py, 2.5)) + ci("ln f-white", x, y, 11) + tx(x, y + 5, n, "t-m t-b");
  }
  /* Мрежа с оси: o = {x0, y0, w, h, xm, xs, ym, ys, xl, yl, y1 (долна граница), x1, xe, ye (надпис на всяко n-то деление)}; връща {s, X, Y}. */
  function grid(o) {
    var x1 = o.x1 || 0, y1 = o.y1 || 0, s = "", i, v;
    function X(q) { return o.x0 + (q - x1) / (o.xm - x1) * o.w; }
    function Y(q) { return o.y0 - (q - y1) / (o.ym - y1) * o.h; }
    for (i = 0; (v = rd(x1 + i * o.xs)) <= o.xm + 1e-9; i++) {
      s += '<g opacity="0.35">' + ln("ln-thin", X(v), o.y0, X(v), o.y0 - o.h) + "</g>";
      if (i % (o.xe || 1) === 0) s += tx(X(v), o.y0 + 16, fmt(v));
    }
    for (i = 0; (v = rd(y1 + i * o.ys)) <= o.ym + 1e-9; i++) {
      s += '<g opacity="0.35">' + ln("ln-thin", o.x0, Y(v), o.x0 + o.w, Y(v)) + "</g>";
      if (i % (o.ye || 1) === 0) s += tx(o.x0 - 7, Y(v) + 4.5, fmt(v), "t-s t-e");
    }
    var ax = y1 < 0 ? Y(0) : o.y0;
    s += ar("ln", o.x0, o.y0, o.x0, o.y0 - o.h - 14) + ar("ln", o.x0, ax, o.x0 + o.w + 14, ax);
    s += tx(o.x0 + 8, o.y0 - o.h - 8, o.yl, "t-s t-b") + tx(o.x0 + o.w + 14, o.y0 + (o.xb || 32), o.xl, "t-s t-b t-e");
    return { s: s, X: X, Y: Y };
  }
  function poly(cls, pts) { return pa(cls, pts.map(function (p, i) { return (i ? "L" : "M") + R(p[0]) + " " + R(p[1]); }).join(" ")); }
  /* ---------- задачи ---------- */
  function num(prompt, answer, unit, alt, pic, hints, why, tol) {
    answer = [].concat(answer).map(function (a) { return rd(a); }); if (answer.length === 1) answer = answer[0];
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: why, fig: { alt: alt, svg: pic } };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol; else if (answer % 1 !== 0) e.tolerance = 0.001;
    return e;
  }
  // Избор: верният отговор и грешните отделно; мястото идва от rng, а при готова задача – от дължината на въпроса.
  function cho(rng, prompt, right, wrong, alt, pic, hints, why) {
    var opts = [String(right)], n;
    wrong.forEach(function (w) { w = String(w); if (opts.length < 4 && opts.indexOf(w) < 0) opts.push(w); });
    if (rng) opts = shuffle(rng, opts);
    else { n = (prompt.length + String(right).length) % opts.length; opts.splice(0, 1); opts.splice(n, 0, String(right)); }
    return { type: "choice", prompt: prompt, choices: opts, answer: opts.indexOf(String(right)), hints: hints, explanation: why, fig: { alt: alt, svg: pic } };
  }
  var GEN = K.registerTaskGenerator, D = Math.PI / 180;

  /* ========== чертежи ========== */
  // Мерителен цилиндър: x – ляв край, скала от 0 до max през step (надпис на всяко второ деление), ниво v; stone – потопено камъче.
  function cylinder(x, max, step, v, stone) {
    var y0 = 225, h = 180, w = 56, s = "", i, q, Y = function (a) { return y0 - a / max * h; };
    s += re("f-sky-soft", x, Y(v), w, y0 - Y(v)) + ln("ln-sky", x, Y(v), x + w, Y(v));
    if (stone) s += pa("ln f-line", "M" + (x + 14) + " " + (y0 - 2) + " l4 -14 l12 -6 l12 7 l2 13 Z");
    s += pa("ln w3", "M" + x + " " + (y0 - h - 18) + " V" + y0 + " H" + (x + w) + " V" + (y0 - h - 18)) + pa("ln w3", "M" + (x - 10) + " " + (y0 + 3) + " H" + (x + w + 3));
    for (i = 0; i * step <= max; i++) {
      q = i * step;
      if (q) s += ln("ln w1", x + w, Y(q), x + w - (i % 2 ? 10 : 18), Y(q));
      if (i % 2 === 0) s += tx(x + w + 6, Y(q) + 4.5, q, "t-s");
    }
    return s + tx(x + w / 2, y0 - h - 26, "ml", "t-s t-m t-b");
  }
  // Термометър: x – ос на тръбичката, скала от a до b през 1 °C, надпис през 5 °C.
  function thermo(x, a, b, t) {
    var top = 24, h = 190, s = "", q, Y = function (v) { return top + (b - v) / (b - a) * h; };
    s += re("ln f-white", x - 7, top - 12, 14, h + 24, 7) + ci("ln f-acc", x, top + h + 24, 15);
    s += re("f-acc", x - 4, Y(t), 8, top + h + 16 - Y(t));
    for (q = a; q <= b; q++) {
      s += ln("ln w1", x + 9, Y(q), x + (q % 5 ? 16 : 24), Y(q));
      if (q % 5 === 0) s += tx(x + 28, Y(q) + 4.5, fmt(q), "t-s" + (q === 0 ? " t-b" : ""));
    }
    return s + tx(x + 28, top - 10, "°C", "t-s t-b");
  }
  // Силомер: скала от 0 до max през step, стрелка на F; долу виси товар.
  function dyn(x, max, step, F) {
    var top = 34, h = 130, s = "", i, q, Y = function (v) { return top + 10 + v / max * h; };
    s += ln("ln w3", x, 6, x, top) + re("ln f-white", x - 24, top, 48, h + 22, 6);
    for (i = 0; i * step <= max + 1e-9; i++) { q = rd(i * step); s += ln("ln w1", x + 2, Y(q), x + (i % 2 ? 10 : 18), Y(q)); if (i % 2 === 0) s += tx(x + 30, Y(q) + 4.5, fmt(q), "t-s"); }
    s += pa("ln-acc", "M" + (x - 16) + " " + R(Y(F)) + " H" + (x + 14)) + ln("ln w1", x - 8, top, x - 8, Y(F)) + ln("ln", x - 8, Y(F), x - 8, top + h + 22) + ln("ln", x - 8, top + h + 22, x - 8, top + h + 38);
    s += re("ln f-acc-soft", x - 28, top + h + 38, 40, 34, 4);
    return s + tx(x + 30, top - 4, "N", "t-s t-b");
  }
  // Елементи на схема: центърът е (x, y), изводите са хоризонтални.
  function batt(x, y) { return ln("ln w3", x - 8, y - 17, x - 8, y + 17) + ln("ln w5", x + 8, y - 9, x + 8, y + 9) + tx(x - 20, y - 8, "+") + tx(x + 20, y - 8, "−"); }
  function resi(x, y, t) { return re("ln f-white", x - 26, y - 9, 52, 18) + tx(x, y - 15, t); }
  function meter(x, y, l) { return ci("ln f-white", x, y, 15) + tx(x, y + 5, l, "t-m t-b"); }
  function lamp(x, y) { return ci("ln f-white", x, y, 15) + ln("ln", x - 10.6, y - 10.6, x + 10.6, y + 10.6) + ln("ln", x - 10.6, y + 10.6, x + 10.6, y - 10.6); }
  // Стрелков уред: скала 0…max през step, стойност v, буква l.
  function dial(cx, cy, r, max, step, v, l) {
    var s = re("ln f-white", cx - r - 26, cy - r - 24, 2 * r + 52, r + 52, 8), i, a, n = Math.round(max / step), A = function (q) { return (200 + 140 * q / max) * D; };
    s += pa("ln w1", "M" + R(cx + r * Math.cos(A(0))) + " " + R(cy + r * Math.sin(A(0))) + " A" + r + " " + r + " 0 0 1 " + R(cx + r * Math.cos(A(max))) + " " + R(cy + r * Math.sin(A(max))));
    for (i = 0; i <= n; i++) { a = A(i * step); s += ln("ln w1", cx + r * Math.cos(a), cy + r * Math.sin(a), cx + (r - (i % 2 ? 6 : 11)) * Math.cos(a), cy + (r - (i % 2 ? 6 : 11)) * Math.sin(a)); if (i % 2 === 0) s += tx(cx + (r + 12) * Math.cos(a), cy + (r + 12) * Math.sin(a) + 5, fmt(i * step)); }
    a = A(v);
    return s + ln("ln-acc", cx, cy, cx + (r - 4) * Math.cos(a), cy + (r - 4) * Math.sin(a)) + ci("f-navy", cx, cy, 4) + tx(cx, cy + 21, l, "t-m t-b");
  }
  // Сили върху тяло: fs = [[дължина в деления, посока ±1, y], …].
  function squares(x0, y0, x1, y1, q) { var s = "", x, y; for (x = x0; x <= x1 + 0.1; x += q) s += ln("ln-thin", x, y0, x, y1); for (y = y0; y <= y1 + 0.1; y += q) s += ln("ln-thin", x0, y, x1, y); return '<g opacity="0.3">' + s + "</g>"; }
  function dly(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ========== 7. клас: електричество ========== */
  GEN("physics.electricity.current", "phyPicDial", function (rng) {
    var U = rng() < 0.5, c = pick(rng, U ? [[10, 1], [5, 0.5], [30, 3], [20, 2]] : [[1, 0.1], [5, 0.5], [2, 0.2], [0.5, 0.05]]), n = 10, k = ri(rng, 1, 9), v = rd(k * c[1], 3);
    return num(U ? "Какво напрежение показва волтметърът?" : "Каква е силата на тока, който показва амперметърът?", v, U ? "V" : "A",
      "Стрелков уред с буква " + (U ? "V" : "A") + ". Скалата е от 0 до " + fmt(c[0]) + " и има " + n + " равни деления. Стрелката е на " + k + "-ото деление.",
      svg(260, 165, dial(130, 118, 78, c[0], c[1], v, U ? "V" : "A")),
      ["Първо намери колко е едно деление: разликата между два надписа, разделена на броя деления между тях.", "Едно деление е " + fmt(c[1]) + ". Преброй деленията от нулата до стрелката."],
      "Едно деление е " + fmt(c[1]) + " " + (U ? "V" : "A") + ". Стрелката е на " + k + "-ото: " + k + " · " + fmt(c[1]) + " = " + fmt(v) + " " + (U ? "V." : "A."));
  });

  GEN("physics.electricity.ohm", "phyPicOhmMeters", function (rng) {
    var I, Rr, U, c;
    do { I = pick(rng, [0.2, 0.4, 0.5, 0.6, 0.8]); Rr = pick(rng, [5, 10, 15, 20, 25, 30]); U = rd(I * Rr); } while (U > 10 || U % 1);
    return num("Амперметърът и волтметърът са свързани към един и същ резистор. Колко е съпротивлението му?", Rr, "Ω",
      "Два стрелкови уреда. Амперметърът има скала от 0 до 1 A с деления през 0,1 A и показва " + fmt(I) + " A. Волтметърът има скала от 0 до 10 V с деления през 1 V и показва " + U + " V.",
      svg(360, 140, dial(88, 94, 52, 1, 0.1, I, "A") + dial(270, 94, 52, 10, 1, U, "V")),
      ["Прочети двата уреда. Едно деление на амперметъра е 0,1 A, а на волтметъра – 1 V.", "R = U / I. Раздели " + U + " на " + fmt(I) + "."],
      "I = " + fmt(I) + " A, U = " + U + " V. R = U / I = " + U + " : " + fmt(I) + " = " + Rr + " Ω.");
  });

  GEN("physics.electricity.circuits", "phyPicTwoResistors", function (rng) {
    var par = rng() < 0.5, p, a, b, Q, s, U, I;
    if (par) { p = pick(rng, [[6, 3], [12, 6], [4, 4], [10, 10], [20, 5], [12, 4], [30, 15], [8, 8], [15, 10], [24, 8]]); if (rng() < 0.5) p = [p[1], p[0]]; } else p = [ri(rng, 1, 12), ri(rng, 1, 12)];
    a = p[0]; b = p[1]; Q = par ? a * b / (a + b) : a + b; I = pick(rng, [1, 2, 3]); U = Q * I;
    s = batt(180, 180) + pa("ln", "M172 180 H40 V60 M188 180 H320 V60");
    if (par) s += pa("ln", "M40 60 V40 H320 V60 M40 60 V105 H320 V60") + resi(180, 40, "R₁ = " + a + " Ω") + resi(180, 105, "R₂ = " + b + " Ω") + ci("f-navy", 40, 105, 4) + ci("f-navy", 320, 105, 4);
    else s += pa("ln", "M40 60 H320") + resi(110, 60, "R₁ = " + a + " Ω") + resi(240, 60, "R₂ = " + b + " Ω");
    var ask = rng() < 0.6, alt = "Схема с батерия и два резистора. R₁ е " + a + " ома, R₂ е " + b + " ома. " + (par ? "Всеки резистор е на отделен клон между две общи точки." : "Резисторите са един след друг на един и същ проводник.") + (ask ? "" : " До батерията пише " + U + " V.");
    if (!ask) s += tx(180, 214, "U = " + U + " V", "t-m t-b");
    var how = par ? "R = R₁ · R₂ / (R₁ + R₂) = " + a + " · " + b + " / (" + a + " + " + b + ") = " + fmt(Q) + " Ω" : "R = R₁ + R₂ = " + a + " + " + b + " = " + Q + " Ω";
    if (ask) return num("Колко е общото съпротивление на веригата?", Q, "Ω", alt, svg(360, 205, s),
      ["Първо виж как са свързани резисторите: един след друг или на отделни клонове.", par ? "При успоредно свързване R = R₁ · R₂ / (R₁ + R₂)." : "При последователно свързване съпротивленията се събират."], (par ? "Свързването е успоредно. " : "Свързването е последователно. ") + how + ".");
    return num("Каква е силата на тока през батерията?", I, "A", alt, svg(360, 222, s),
      ["Първо намери общото съпротивление. Виж дали свързването е последователно, или успоредно.", "Общото съпротивление е " + Q + " Ω. Сега раздели напрежението на него."], how + ". I = U / R = " + U + " : " + Q + " = " + I + " A.");
  });

  GEN("physics.electricity.power", "phyPicMeterReadings", function (rng) {
    var a = ri(rng, 1200, 8900), d = ri(rng, 4, 38), pr = pick(rng, [0.2, 0.25, 0.3]), k = rng() < 0.5;
    function box(x, v, t) { var s = re("ln f-white", x, 20, 150, 90, 8) + tx(x + 75, 42, "електромер") + tx(x + 75, 132, t, "t-m t-b"), c = String(v); c.split("").forEach(function (q, i) { s += re("ln f-sky-soft", x + 18 + i * 21, 56, 20, 30, 2) + tx(x + 28 + i * 21, 77, q, "t-m t-b"); }); return s + tx(x + 124, 77, "kWh", "t-s t-m"); }
    var alt = "Показания на електромер. В началото на седмицата: " + a + " kWh. В края на седмицата: " + (a + d) + " kWh.", pic = svg(340, 145, box(10, a, "начало") + box(180, a + d, "край"));
    if (k) return num("Показани са две отчитания на един електромер – в началото и в края на седмицата. Колко енергия е изразходвана?", d, "kWh", alt, pic,
      ["Електромерът брои непрекъснато нагоре.", "Извади по-старото показание от по-новото."], (a + d) + " − " + a + " = " + d + " kWh.");
    return num("Показани са две отчитания на един електромер. 1 kWh струва " + fmt(pr) + " €. Колко евро струва енергията между двете отчитания?", d * pr, "€", alt, pic,
      ["Първо намери изразходваните киловатчаса – разликата между показанията.", "Изразходвани са " + d + " kWh. Умножи ги по цената на 1 kWh."], (a + d) + " − " + a + " = " + d + " kWh. " + d + " · " + fmt(pr) + " = " + fmt(d * pr) + " €.", 0.001);
  });

  GEN("physics.magnetism.magnets", "phyPicCutMagnet", function (rng) {
    var n = ri(rng, 2, 3), left = rng() < 0.5 ? "N" : "S", o = left === "N" ? "S" : "N", w = n === 2 ? 110 : 84, gap = 26, x = (360 - n * w - (n - 1) * gap) / 2, s = re("ln f-line", 60, 18, 240, 30), i, q = ri(rng, 1, 2 * n), known;
    s += tx(76, 39, left, "t-m t-b") + tx(284, 39, o, "t-m t-b") + ar("ln", 180, 54, 180, 80);
    for (i = 1; i < n; i++) s += ln("ln ln-dash", 60 + 240 * i / n, 12, 60 + 240 * i / n, 54);
    for (i = 0; i < n; i++) { s += re("ln f-line", x + i * (w + gap), 92, w, 34); [0, 1].forEach(function (e) { s += bad(2 * i + e + 1, x + i * (w + gap) + (e ? w - 18 : 18), 109); }); }
    known = q % 2 ? left : o;
    return cho(rng, "Счупваме прав магнит по пунктира. Какъв полюс е на мястото с номер " + q + "?", known === "N" ? "северен (N)" : "южен (S)", ["северен (N)", "южен (S)", "никакъв"],
      "Горе е цял магнит: левият му край е " + left + ", десният е " + o + ". Долу е същият магнит, счупен на " + n + " парчета. Краищата на парчетата са номерирани отляво надясно от 1 до " + 2 * n + ".", svg(360, 140, s),
      ["Всяко парче от магнит е нов магнит с два полюса.", "Полюсите се редуват: ляв край на парче е като левия край на целия магнит."],
      "Всяко парче има N и S в същия ред като целия магнит. Номер " + q + " е " + (q % 2 ? "ляв" : "десен") + " край, затова там е " + known + ".");
  });

  /* ========== 7. клас: светлина ========== */
  GEN("physics.light.propagation", "phyPicShadow", function (rng) {
    var h = pick(rng, [1, 2]), k = pick(rng, [0.5, 1, 1.5, 2, 3]), H = ri(rng, 3, 9), a = rd(h * k), B = rd(H * k), q = Math.min(150 / H, 170 / B, 60 / a), y = 185, s, x0 = 20, x1;
    s = pa("ln", "M6 185 H354"); x1 = x0 + Math.max(a * q, 26) + 60;
    s += ln("ln w5", x0, y, x0, y - h * q) + ln("ln-acc ln-dash", x0, y - h * q, x0 + a * q, y) + ln("ln-grn w5", x1, y, x1, y - H * q) + ln("ln-acc ln-dash", x1, y - H * q, x1 + B * q, y);
    s += tx(x0 + 6, y - h * q - 6, h + " m", "t-s") + tx(Math.max(x0 + a * q / 2, 32), y + 18, fmt(a) + " m") + tx(x1 - 4, y - H * q - 8, "дърво: ?", "t-s t-b") + tx(x1 + B * q / 2, y + 18, fmt(B) + " m");
    return num("Лъчите на Слънцето са успоредни. Колко е високо дървото?", H, "m",
      "Две тела на земята и сенките им надясно. Прът с височина " + h + " m има сянка " + fmt(a) + " m. Дърво с неизвестна височина има сянка " + fmt(B) + " m.", svg(360, 212, s),
      ["Двата триъгълника (тяло, сянка, лъч) са подобни. Отношението височина : сянка е едно и също.", "Сянката на дървото е " + fmt(B) + " : " + fmt(a) + " пъти по-дълга от сянката на пръта. Толкова пъти е по-високо и дървото."],
      fmt(B) + " : " + fmt(a) + " = " + fmt(B / a) + " пъти. Дървото е " + fmt(B / a) + " · " + h + " = " + H + " m високо.");
  });

  GEN("physics.light.reflection", "phyPicMirrorAngle", function (rng) {
    var a = ri(rng, 3, 14) * 5, m = rng() < 0.5, k = ri(rng, 0, 2), s, L = 125, cx = 180, cy = 170, i, sa = Math.sin(a * D), ca = Math.cos(a * D);
    s = pa("ln w3", "M30 170 H330"); for (i = 0; i < 15; i++) s += ln("ln-thin", 40 + i * 20, 171, 32 + i * 20, 181);
    s += ln("ln ln-dash w1", cx, cy, cx, 26) + ln("ln-acc", cx - L * sa, cy - L * ca, cx, cy) + ar("ln-acc", cx - L * sa, cy - L * ca, cx - L * sa * 0.45, cy - L * ca * 0.45) + ar("ln-acc", cx, cy, cx + L * sa, cy - L * ca);
    var given = m ? 90 - a : a, r = 46, g0 = m ? 180 : 270 - a, g1 = m ? 270 - a : 270, mid = (g0 + g1) / 2 * D;
    s += pa("ln", "M" + R(cx + r * Math.cos(g0 * D)) + " " + R(cy + r * Math.sin(g0 * D)) + " A" + r + " " + r + " 0 0 1 " + R(cx + r * Math.cos(g1 * D)) + " " + R(cy + r * Math.sin(g1 * D)));
    s += tx(cx + (r + 20) * Math.cos(mid), cy + (r + 20) * Math.sin(mid) + 5, given + "°", "t-m t-b") + tx(cx, 20, "перпендикуляр") + tx(330, 198, "огледало", "t-s t-e");
    var alt = "Лъч пада върху огледало и се отразява. Отбелязан е ъгълът между падащия лъч и " + (m ? "огледалото" : "перпендикуляра") + ": " + given + " градуса.", pic = svg(360, 206, s);
    if (k === 0) return num("Колко градуса е ъгълът на отражение?", a, "°", alt, pic, ["Ъгълът на отражение е равен на ъгъла на падане. И двата се мерят от перпендикуляра.", m ? "Отбелязаният ъгъл е до огледалото. Извади го от 90°." : "Виж дали отбелязаният ъгъл е до перпендикуляра, или до огледалото."],
      (m ? "Ъгълът на падане е 90° − " + given + "° = " + a + "°. " : "Ъгълът на падане е " + a + "°. ") + "Толкова е и ъгълът на отражение.");
    if (k === 1) return num("Колко градуса е ъгълът между падащия и отразения лъч?", 2 * a, "°", alt, pic, ["Този ъгъл е сбор от ъгъла на падане и ъгъла на отражение.", m ? "Първо намери ъгъла на падане: извади отбелязания ъгъл от 90°. После го удвои." : "Двата ъгъла са равни. Удвои ъгъла на падане."],
      "Ъгълът на падане е " + a + "°, ъгълът на отражение също. " + a + "° + " + a + "° = " + 2 * a + "°.");
    return num("Колко градуса е ъгълът между отразения лъч и огледалото?", 90 - a, "°", alt, pic, ["Картинката е симетрична спрямо перпендикуляра.", m ? "Отразеният лъч сключва с огледалото същия ъгъл като падащия." : "Перпендикулярът и огледалото сключват 90°. Извади ъгъла на отражение."],
      "Ъгълът на отражение е " + a + "°. Ъгълът до огледалото е 90° − " + a + "° = " + (90 - a) + "°.");
  });

  GEN("physics.light.refraction", "phyPicRefract", function (rng) {
    var up = rng() < 0.45, a = up ? ri(rng, 20, 38) : ri(rng, 35, 65), b = up ? Math.asin(1.33 * Math.sin(a * D)) / D : Math.asin(Math.sin(a * D) / 1.33) / D, cx = 180, cy = 120, L = 96, s, no;
    // три възможни лъча: към перпендикуляра, без пречупване, встрани от перпендикуляра
    var small = up ? Math.max(8, a * 0.55) : b, big = up ? b : Math.min(82, a + 17), A = [[small, 1], [a, 2], [big, 3]];
    s = re("f-sky-soft", 0, 120, 360, 120) + pa("ln", "M0 120 H360") + tx(10, 110, "въздух", "t-s") + tx(10, 138, "вода", "t-s") + ln("ln ln-dash w1", cx, 8, cx, 232);
    function dir(ang, sgn, down) { return [cx + sgn * L * Math.sin(ang * D), cy + (down ? 1 : -1) * L * Math.cos(ang * D)]; }
    var p = dir(a, -1, up); s += ln("ln-acc", p[0], p[1], cx, cy) + ar("ln-acc", p[0], p[1], (p[0] * 0.5 + cx * 0.5), (p[1] * 0.5 + cy * 0.5));
    A.forEach(function (q) { var e = dir(q[0], 1, !up), t = 1.13; s += ar("ln ln-dash", cx, cy, e[0], e[1]) + tx(cx + (e[0] - cx) * t, cy + (e[1] - cy) * t + 5, q[1], "t-m t-b"); });
    no = up ? 3 : 1;
    return cho(rng, "Лъчът идва отляво " + (up ? "от водата към въздуха" : "от въздуха към водата") + ". Кой от трите пътя след границата е верен?", "път " + no, ["път 1", "път 2", "път 3"],
      "Граница между въздух (горе) и вода (долу). Лъч идва отляво от " + (up ? "водата" : "въздуха") + ". След границата с пунктир са показани три пътя: 1 е най-близо до перпендикуляра, 2 продължава направо, 3 е най-далеч от перпендикуляра.", svg(360, 240, s),
      ["На границата лъчът сменя посоката си, защото скоростта му се променя.", up ? "Във въздуха светлината е по-бърза. Лъчът се отдалечава от перпендикуляра." : "Във водата светлината е по-бавна. Лъчът се приближава към перпендикуляра."],
      "При преминаване " + (up ? "от вода във въздух лъчът се отдалечава от перпендикуляра" : "от въздух във вода лъчът се приближава към перпендикуляра") + " – това е път " + no + ".");
  });

  GEN("physics.light.lenses", "phyPicLens", function (rng) {
    var div = rng() < 0.35, n = pick(rng, [1, 2, 4, 5, 8, 10]), q = pick(rng, [5, 10, 25]), f = n * q, i, y = 95, cx = 170, s, X, dn;
    // едно деление е q cm; f = n деления, избира се така, че D да е удобно число
    var ok = [[5, 2], [5, 4], [5, 5], [10, 2], [10, 5], [10, 1], [25, 1], [25, 2], [5, 1], [25, 4], [10, 10], [5, 8]], o = pick(rng, ok); q = o[0]; n = o[1]; f = q * n; dn = 100 / f;
    var w = n <= 5 ? 28 : 14, F = cx + (div ? -1 : 1) * n * w;
    s = pa("ln-thin", "M10 95 H350"); for (i = Math.ceil(-(cx - 14) / w); i <= Math.floor((348 - cx) / w); i++) s += ln("ln w1", cx + i * w, 91, cx + i * w, 99);
    s += div ? pa("ln f-sky-soft", "M158 25 H182 Q168 95 182 165 H158 Q172 95 158 25 Z") : pa("ln f-sky-soft", "M170 25 Q192 95 170 165 Q148 95 170 25 Z");
    [-1, 1].forEach(function (z) { var d = z * (div ? 30 : 45); s += ln("ln-acc", 14, y + d, cx, y + d) + ar("ln-acc", 14, y + d, 80, y + d); if (div) { X = Math.min(330, cx + 50 * (cx - F) / 30); s += ar("ln-acc", cx, y + d, X, y + d + d / (cx - F) * (X - cx)); s += ln("ln-thin ln-dash", F, y, cx, y + d); } else { X = Math.min(345, F + (F - cx) * 0.7); s += ln("ln-acc", cx, y + d, F, y) + ar("ln-acc", F, y, X, y - d * (X - F) / (F - cx)); } });
    s += ci("f-navy", F, y, 4) + tx(F, y + 22, "F", "t-m t-b") + ln("ln", 14, 196, 14 + w, 196) + ln("ln", 14, 191, 14, 201) + ln("ln", 14 + w, 191, 14 + w, 201) + tx(22 + w, 201, "= " + q + " cm", "t-s");
    var alt = (div ? "Леща, по-тънка в средата. Успоредните лъчи след нея се разпръскват, а продълженията им назад се събират в точка F пред лещата." : "Леща, по-дебела в средата. Успоредните лъчи след нея се събират в точка F.") + " Оста е разграфена, едно деление е " + q + " cm. От лещата до F има " + dly(n, "деление", "деления") + ".", pic = svg(360, 208, s);
    if (rng() < 0.45) return num("Колко сантиметра е фокусното разстояние на лещата?", f, "cm", alt, pic, ["Фокусното разстояние е от лещата до точка F.", "Преброй деленията от средата на лещата до F. Едно деление е " + q + " cm."], dly(n, "деление", "деления") + " по " + q + " cm: f = " + f + " cm.");
    return cho(rng, "Каква е оптичната сила на лещата?", (div ? "−" : "") + fmt(dn) + " дптр", [(div ? "" : "−") + fmt(dn) + " дптр", (div ? "−" : "") + fmt(f / 100) + " дптр", f + " дптр"], alt, pic,
      ["Прочети фокусното разстояние от разграфената ос и го превърни в метри. D = 1 / f.", "Виж и вида на лещата: при разсейвателната D е със знак минус."],
      "f = " + n + " · " + q + " = " + f + " cm = " + fmt(f / 100) + " m. D = 1 : " + fmt(f / 100) + " = " + fmt(dn) + ". " + (div ? "Лещата е разсейвателна, затова D = −" + fmt(dn) + " дптр." : "Лещата е събирателна, D = " + fmt(dn) + " дптр."));
  });

  /* ========== 8. клас: графики на движението ========== */
  GEN("physics.motion.graphs", "phyPicPathTime", function (rng) {
    var k = ri(rng, 0, 3), ys = pick(rng, [1, 2, 5, 10]), v1, v2, t1, t2, t3, s1, s2, g, s, alt, pic;
    if (k === 3) {
      v1 = ri(rng, 1, 3); do { v2 = ri(rng, 1, 6); } while (v2 === v1 || Math.max(v1, v2) / Math.min(v1, v2) * 2 % 1); var T1 = Math.min(6, Math.floor(8 / v1)), T2 = Math.min(6, Math.floor(8 / v2));
      g = grid({ x0: 46, y0: 200, w: 260, h: 165, xm: 6, xs: 1, ym: 8 * ys, ys: ys, xl: "t, s", yl: "s, m", ye: 2 });
      s = g.s + ln("ln w3", g.X(0), g.Y(0), g.X(T1), g.Y(v1 * T1 * ys)) + ln("ln-acc", g.X(0), g.Y(0), g.X(T2), g.Y(v2 * T2 * ys)) + bad(1, Math.min(338, g.X(T1) + 14), g.Y(v1 * T1 * ys) - 4) + bad(2, Math.min(338, g.X(T2) + 14), g.Y(v2 * T2 * ys) - 4);
      return num("Колко пъти по-бързо е по-бързото от двете тела?", Math.max(v1, v2) / Math.min(v1, v2), "", "Графика път–време с две прави от началото. Права 1 минава през " + T1 + " s и " + v1 * T1 * ys + " m. Права 2 минава през " + T2 + " s и " + v2 * T2 * ys + " m.", svg(350, 240, s),
        ["По-стръмната права е на по-бързото тяло.", "Прочети пътя на двете тела за една и съща секунда и раздели по-големия на по-малкия."], "За 1 s тяло 1 изминава " + v1 * ys + " m, а тяло 2 – " + v2 * ys + " m. " + Math.max(v1, v2) * ys + " : " + Math.min(v1, v2) * ys + " = " + fmt(Math.max(v1, v2) / Math.min(v1, v2)) + ".", 0.05);
    }
    t1 = ri(rng, 1, 3); v1 = ri(rng, 1, Math.floor(5 / t1)); t2 = t1 + ri(rng, 1, 3); t3 = t2 + ri(rng, 1, 2); s1 = v1 * t1; v2 = ri(rng, 1, 2); s2 = Math.min(8, s1 + v2 * (t3 - t2)); v2 = (s2 - s1) / (t3 - t2);
    g = grid({ x0: 46, y0: 200, w: 270, h: 165, xm: 8, xs: 1, ym: 8 * ys, ys: ys, xl: "t, s", yl: "s, m", ye: 2 });
    s = g.s + poly("ln-acc", [[g.X(0), g.Y(0)], [g.X(t1), g.Y(s1 * ys)], [g.X(t2), g.Y(s1 * ys)], [g.X(t3), g.Y(s2 * ys)]]);
    [[0, 0, "A"], [t1, s1, "Б"], [t2, s1, "В"], [t3, s2, "Г"]].forEach(function (p, i) { s += ci("f-navy", g.X(p[0]), g.Y(p[1] * ys), 3.5) + (i ? tx(g.X(p[0]) + (i === 1 ? -9 : 9), g.Y(p[1] * ys) + (i === 1 ? -7 : i === 2 ? 17 : -7), p[2], "t-m t-b") : ""); });
    alt = "Графика път–време от три отсечки. Първата е от началото до точка Б (" + t1 + " s; " + s1 * ys + " m). Втората е хоризонтална до точка В (" + t2 + " s; " + s1 * ys + " m). Третата е до точка Г (" + t3 + " s; " + s2 * ys + " m)."; pic = svg(350, 240, s);
    if (k === 0) return num("С каква скорост се е движило тялото до точка Б?", v1 * ys, "m/s", alt, pic, ["Прочети от графиката времето и пътя в точка Б.", "Раздели пътя на времето: v = s / t."], "До точка Б: s = " + s1 * ys + " m, t = " + t1 + " s. v = " + s1 * ys + " : " + t1 + " = " + v1 * ys + " m/s.");
    if (k === 1) return num("Колко секунди тялото е стояло на място?", t2 - t1, "s", alt, pic, ["Когато тялото стои, пътят не расте.", "Потърси хоризонталната част и прочети началото и края ѝ по оста на времето."], "Между Б и В графиката е хоризонтална: от " + t1 + " s до " + t2 + " s, тоест " + (t2 - t1) + " s.");
    return num("С каква скорост се е движило тялото между точките В и Г?", v2 * ys, "m/s", alt, pic, ["Намери колко се е увеличил пътят от В до Г и за колко време.", "Пътят расте от " + s1 * ys + " m до " + s2 * ys + " m, а времето – от " + t2 + " s до " + t3 + " s. Раздели двете разлики."],
      "Δs = " + s2 * ys + " − " + s1 * ys + " = " + (s2 - s1) * ys + " m, Δt = " + (t3 - t2) + " s. v = " + (s2 - s1) * ys + " : " + (t3 - t2) + " = " + fmt(v2 * ys) + " m/s.");
  });

  GEN("physics.motion.average-speed", "phyPicAvgSpeed", function (rng) {
    var T = pick(rng, [2, 4, 5]), P, S, g, s, a, b, alt;
    do { a = ri(rng, 1, T - 1); b = ri(rng, 1, 6) * 20; S = ri(rng, 3, 8) * 20; } while (S % T || b > S || b / a === S / T || (S - b) / (T - a) > 120 || b / a > 120);
    g = grid({ x0: 50, y0: 200, w: 255, h: 160, xm: 6, xs: 1, ym: 160, ys: 20, xl: "t, h", yl: "s, km", ye: 2 });
    s = g.s + poly("ln-acc", [[g.X(0), g.Y(0)], [g.X(a), g.Y(b)], [g.X(T), g.Y(S)]]) + ci("f-navy", g.X(a), g.Y(b), 3.5) + ci("f-navy", g.X(T), g.Y(S), 3.5);
    alt = "Графика път–време за пътуване с кола. Начупена линия от началото до (" + a + " h; " + b + " km) и после до края (" + T + " h; " + S + " km).";
    return num("Графиката показва пътуване с кола. Колко е средната скорост за цялото пътуване?", S / T, "km/h", alt, svg(350, 240, s),
      ["Средната скорост е целият път, разделен на цялото време. Не е средното на двете скорости.", "Прочети последната точка на графиката: колко е пътят и колко е времето?"], "Целият път е " + S + " km, цялото време е " + T + " h. v = " + S + " : " + T + " = " + S / T + " km/h.");
  });

  // Графика скорост–време от отсечки; pts в деления.
  function vt(pts, tm, vs, marks) {
    var g = grid({ x0: 46, y0: 200, w: 265, h: 165, xm: tm, xs: tm > 10 ? 2 : 1, ym: 8 * vs, ys: vs, xl: "t, s", yl: "v, m/s", ye: 2 }), s = g.s + poly("ln-acc", pts.map(function (p) { return [g.X(p[0]), g.Y(p[1] * vs)]; }));
    pts.forEach(function (p) { s += ci("f-navy", g.X(p[0]), g.Y(p[1] * vs), 3.5); });
    return svg(350, 240, s);
  }
  GEN("physics.kinematics.acceleration", "phyPicAccel", function (rng) {
    var a, t, v0, vs = pick(rng, [1, 2, 5]), v;
    do { t = ri(rng, 2, 8); v0 = ri(rng, 0, 7); v = ri(rng, 0, 8); a = (v - v0) * vs / t; } while (v === v0 || rd(a * 10) % 1 || (v < v0 && rng() < 0.4));
    var up = v > v0;
    return num("Колко е ускорението на тялото?" + (up ? "" : " Внимавай за знака."), a, "m/s²", "Графика скорост–време. Права от (0 s; " + v0 * vs + " m/s) до (" + t + " s; " + v * vs + " m/s).", vt([[0, v0], [t, v]], 8, vs),
      ["Ускорението е промяната на скоростта, разделена на времето: a = Δv / Δt.", "Скоростта се променя от " + v0 * vs + " на " + v * vs + " m/s за " + t + " s."], "a = (" + v * vs + " − " + v0 * vs + ") : " + t + " = " + fmt((v - v0) * vs) + " : " + t + " = " + fmt(a) + " m/s².");
  });
  GEN("physics.kinematics.braking", "phyPicBraking", function (rng) {
    var vs = pick(rng, [2, 5]), v = ri(rng, 2, 8), t = ri(rng, 2, 8), k = rng() < 0.5, a, S;
    do { v = ri(rng, 2, 8); t = ri(rng, 2, 8); a = v * vs / t; } while (rd(a * 10) % 1 || a > 10); S = v * vs * t / 2;
    var alt = "Графика скорост–време при спиране. Права от (0 s; " + v * vs + " m/s) надолу до (" + t + " s; 0 m/s).", pic = vt([[0, v], [t, 0]], 8, vs);
    if (k) return num("Кола спира. Колко метра е спирачният ѝ път?", S, "m", alt, pic, ["Пътят е лицето под графиката.", "Фигурата е правоъгълен триъгълник с катети " + t + " и " + v * vs + ". Намери лицето му."], "s = " + v * vs + " · " + t + " : 2 = " + fmt(S) + " m.");
    return num("Кола спира. С колко m/s намалява скоростта ѝ всяка секунда?", a, "m/s²", alt, pic, ["Прочети началната скорост и времето до спирането.", "Раздели " + v * vs + " m/s на " + t + " s."], "a = " + v * vs + " : " + t + " = " + fmt(a) + " m/s². Всяка секунда скоростта намалява с " + fmt(a) + " m/s.");
  });
  GEN("physics.kinematics.velocity-graph", "phyPicVelocityGraph", function (rng) {
    var vs = pick(rng, [1, 2, 5]), t1 = ri(rng, 2, 4), t2 = t1 + ri(rng, 1, 4), v = ri(rng, 2, 8), k = ri(rng, 0, 2), S1 = v * vs * t1 / 2, S2 = v * vs * (t2 - t1);
    while (rd(v * vs / t1 * 10) % 1) v = ri(rng, 2, 8); S1 = v * vs * t1 / 2; S2 = v * vs * (t2 - t1);
    var alt = "Графика скорост–време. Права от (0 s; 0 m/s) до (" + t1 + " s; " + v * vs + " m/s), после хоризонтална права до (" + t2 + " s; " + v * vs + " m/s).", pic = vt([[0, 0], [t1, v], [t2, v]], 8, vs);
    if (k === 0) return num("С какво ускорение тръгва тялото?", v * vs / t1, "m/s²", alt, pic, ["Ускорението е само в наклонената част на графиката.", "Скоростта расте от 0 до " + v * vs + " m/s за " + t1 + " s."], "a = " + v * vs + " : " + t1 + " = " + fmt(v * vs / t1) + " m/s².");
    if (k === 1) return num("Колко метра изминава тялото, докато се движи равномерно?", S2, "m", alt, pic, ["Равномерно движение значи постоянна скорост – хоризонталната част на графиката.", "Скоростта там е " + v * vs + " m/s, а времето е от " + t1 + " s до " + t2 + " s. Умножи ги."], "s = " + v * vs + " · (" + t2 + " − " + t1 + ") = " + v * vs + " · " + (t2 - t1) + " = " + S2 + " m.");
    return num("Колко метра изминава тялото за цялото време?", S1 + S2, "m", alt, pic, ["Пътят е лицето под графиката. Раздели фигурата на триъгълник и правоъгълник.", "Триъгълник: " + t1 + " · " + v * vs + " : 2. Правоъгълник: " + (t2 - t1) + " · " + v * vs + ". Събери ги."], "s = " + fmt(S1) + " + " + S2 + " = " + fmt(S1 + S2) + " m.");
  });

  /* ========== 8. клас: сили ========== */
  GEN("physics.forces.force", "phyPicForces", function (rng) {
    var u = pick(rng, [1, 2, 5, 10, 100]), a = ri(rng, 1, 7), b = ri(rng, 1, 7), c = rng() < 0.5 ? ri(rng, 1, 4) : 0, q = 18, s = squares(18, 24, 342, 132, q), F, dir;
    while (a === b + c || a + 0 > 7) a = ri(rng, 1, 7);
    F = b + c - a; dir = F > 0 ? "надясно" : "наляво";
    s += re("ln f-sky-soft", 162, 60, 36, 36, 4) + ar("ln w4", 162, 78, 162 - a * q, 78, 11) + (c ? ar("ln-acc w4", 198, 69, 198 + b * q, 69, 11) + ar("ln-acc w4", 198, 87, 198 + c * q, 87, 11) : ar("ln-acc w4", 198, 78, 198 + b * q, 78, 11));
    s += ln("ln w3", 18, 152, 18 + q, 152) + tx(44, 157, "= " + u + " N", "t-s");
    var alt = "Тяло върху квадратна мрежа, едно квадратче е " + u + " N. Наляво действа сила с дължина " + dly(a, "квадратче", "квадратчета") + ". Надясно " + (c ? "действат две сили: " + dly(b, "квадратче", "квадратчета") + " и " + dly(c, "квадратче", "квадратчета") : "действа сила " + dly(b, "квадратче", "квадратчета")) + ".", pic = svg(360, 166, s);
    if (rng() < 0.65) return num("Колко нютона е равнодействащата на силите?", Math.abs(F) * u, "N", alt, pic, ["Силите в една посока се събират, а в противоположни посоки се изваждат.", "Надясно са общо " + dly(b + c, "квадратче", "квадратчета") + ", наляво – " + a + ". Намери разликата и умножи по " + u + " N."], "Надясно: " + (b + c) * u + " N, наляво: " + a * u + " N. Равнодействащата е " + Math.max(a, b + c) * u + " − " + Math.min(a, b + c) * u + " = " + Math.abs(F) * u + " N " + dir + ".");
    return cho(rng, "Каква е равнодействащата на силите?", Math.abs(F) * u + " N " + dir, [Math.abs(F) * u + " N " + (F > 0 ? "наляво" : "надясно"), (a + b + c) * u + " N " + dir, (a + b + c) * u + " N " + (F > 0 ? "наляво" : "надясно")], alt, pic, ["Силите в една посока се събират, а в противоположни посоки се изваждат.", "Равнодействащата сочи по посока на по-големия сбор."], "Надясно: " + (b + c) * u + " N, наляво: " + a * u + " N. Разликата е " + Math.abs(F) * u + " N и е " + dir + ".");
  });

  GEN("physics.forces.mass-weight", "phyPicDynMass", function (rng) {
    var c = pick(rng, [[10, 1], [5, 0.5], [20, 2], [50, 5], [100, 10]]), F = rd(ri(rng, 1, 10) * c[1], 2);
    return num("Товарът виси неподвижно на силомера. Колко килограма е масата му? (g = 10 N/kg)", F / 10, "kg", "Силомер с товар. Скалата е от 0 до " + c[0] + " N през " + fmt(c[1]) + " N. Стрелката показва " + fmt(F) + " N.", svg(200, 245, dyn(90, c[0], c[1], F)),
      ["Прочети силата по скалата. Едно деление е " + fmt(c[1]) + " N.", "G = m · g, значи m = G / g. Раздели показанието " + fmt(F) + " N на 10 N/kg."], "Силомерът показва " + fmt(F) + " N. m = " + fmt(F) + " : 10 = " + fmt(F / 10) + " kg.");
  });

  GEN("physics.dynamics.newton2", "phyPicNewton2", function (rng) {
    var m = pick(rng, [1, 2, 4, 5, 10, 20]), a = ri(rng, 1, 6), f = ri(rng, 1, 8) * (m > 4 ? 10 : 2), F = m * a + f, q, s, two = rng() < 0.65;
    if (!two) { F = m * a; f = 0; } q = 110 / F;
    s = pa("ln w3", "M10 122 H350") + re("ln f-sky-soft", 145, 72, 70, 50, 4) + tx(180, 102, m + " kg", "t-m t-b") + ar("ln-acc w4", 215, 90, 215 + F * q, 90, 11) + tx(215 + F * q / 2 + 4, 78, F + " N", "t-m t-b") + (two ? ar("ln w4", 145, 108, 145 - Math.max(16, f * q), 108, 11) + tx(145 - Math.max(16, f * q) / 2 - 12, 96, f + " N", "t-m t-b") : "");
    return num("Тялото се плъзга по пода надясно. Силите по хоризонталата са на чертежа. Колко е ускорението му?", a, "m/s²", "Тяло с маса " + m + " kg на хоризонтален под. Надясно действа сила " + F + " N." + (two ? " Наляво действа сила " + f + " N." : " Други хоризонтални сили няма."), svg(360, 140, s),
      [two ? "Първо намери равнодействащата: двете сили са в противоположни посоки." : "Вторият принцип на механиката: a = F / m.", "Раздели " + (two ? "равнодействащата " + (F - f) : "силата " + F) + " N на масата " + m + " kg."], (two ? "F = " + F + " − " + f + " = " + (F - f) + " N. " : "") + "a = F / m = " + (F - f) + " : " + m + " = " + a + " m/s².");
  });

  GEN("physics.dynamics.friction", "phyPicFrictionGraph", function (rng) {
    var k = ri(rng, 1, 8) / 10, two = rng() < 0.5, g = grid({ x0: 46, y0: 200, w: 260, h: 165, xm: 100, xs: 10, ym: 80, ys: 10, xl: "реакция на опората, N", yl: "Fтр, N", ye: 2, xe: 2 }), s = g.s + ln("ln-acc", g.X(0), g.Y(0), g.X(100), g.Y(100 * k)), n = ri(rng, 2, 9) * 10;
    var alt = "Графика на силата на триене според реакцията на опората. Права от началото до точката (100 N; " + 100 * k + " N).";
    if (two) return num("Графиката показва силата на триене при различна реакция на опората. Колко е коефициентът на триене?", k, "", alt, svg(350, 240, s), ["Fтр = k · N, значи k = Fтр / N.", "Вземи удобна точка от правата, например при N = 100 N, и раздели."], "При N = 100 N силата на триене е " + 100 * k + " N. k = " + 100 * k + " : 100 = " + fmt(k) + ".");
    return num("Тяло с маса " + n / 10 + " kg се плъзга по хоризонтален под. Колко е силата на триене? (g = 10 N/kg)", k * n, "N", alt, svg(350, 240, s), ["На хоризонтален под реакцията на опората е N = m · g.", "N = " + n + " N. Намери тази стойност на хоризонталната ос и се качи до правата."], "N = " + n / 10 + " · 10 = " + n + " N. От графиката Fтр = " + fmt(k * n) + " N.");
  });

  GEN("physics.statics.support", "phyPicTilt", function (rng) {
    var P = [], s = pa("ln w3", "M10 190 H350"), k = ri(rng, 0, 2), i, alt = "Три наклонени тела върху хоризонтален под. С точка е отбелязан центърът на тежестта, а с пунктир – вертикалата през него.";
    for (i = 0; i < 3; i++) {
      var h = pick(rng, [90, 110, 130]), w = 44, x = 12 + i * 116, fall = i === k, sh = fall ? w * (1.35 + rng() * 0.25) : w * (0.25 + rng() * 0.45), cx = x + w / 2 + sh / 2, cy = 190 - h / 2;
      s += pa("ln f-sky-soft", "M" + R(x) + " 190 H" + (x + w) + " L" + R(x + w + sh) + " " + (190 - h) + " H" + R(x + sh) + " Z") + ci("f-acc", cx, cy, 4.5) + ln("ln ln-dash w1", cx, cy, cx, 190) + bad(i + 1, x + w / 2, 210);
      alt += " Тяло " + (i + 1) + ": вертикалата " + (fall ? "минава извън основата." : "минава през основата.");
    }
    return cho(rng, "С точка е отбелязан центърът на тежестта. Кое тяло ще падне, ако го пуснем?", "тяло " + (k + 1), ["тяло 1", "тяло 2", "тяло 3", "нито едно"], alt, svg(360, 226, s),
      ["Проследи пунктира от центъра на тежестта надолу.", "Тялото остава изправено, ако пунктирът минава през основата му."], "При тяло " + (k + 1) + " вертикалата през центъра на тежестта излиза извън основата, затова то пада.");
  });

  /* ========== 8. клас: енергия и налягане ========== */
  GEN("physics.energy.work", "phyPicWorkGraph", function (rng) {
    var F = ri(rng, 2, 8) * 10, x = ri(rng, 2, 8), F2, x2, two = rng() < 0.5, A, s, g = grid({ x0: 46, y0: 200, w: 265, h: 165, xm: 10, xs: 1, ym: 80, ys: 10, xl: "s, m", yl: "F, N", ye: 2 });
    if (two) { x = ri(rng, 2, 5); x2 = x + ri(rng, 1, 5); do { F2 = ri(rng, 1, 8) * 10; } while (F2 === F); A = F * x + F2 * (x2 - x); } else A = F * x;
    s = pa("f-acc-soft", "M" + R(g.X(0)) + " 200 V" + R(g.Y(F)) + " H" + R(g.X(x)) + (two ? " V" + R(g.Y(F2)) + " H" + R(g.X(x2)) : "") + " V200 Z") + g.s + poly("ln-acc", [[g.X(0), g.Y(F)], [g.X(x), g.Y(F)]].concat(two ? [[g.X(x), g.Y(F2)], [g.X(x2), g.Y(F2)]] : []));
    return num("Силата действа по посока на движението. Колко джаула работа е извършена?", A, "J", "Графика на силата според пътя. От 0 до " + x + " m силата е " + F + " N." + (two ? " От " + x + " до " + x2 + " m силата е " + F2 + " N." : ""), svg(350, 240, s),
      ["A = F · s. На графиката това е лицето на оцветената фигура.", two ? "Раздели фигурата на два правоъгълника: " + F + " · " + x + " и " + F2 + " · " + (x2 - x) + ". Събери ги." : "Умножи силата " + F + " N по пътя " + x + " m."], "A = " + F + " · " + x + (two ? " + " + F2 + " · " + (x2 - x) : "") + " = " + A + " J.");
  });

  GEN("physics.energy.conservation", "phyPicHill", function (rng) {
    var h = [ri(rng, 6, 9), ri(rng, 0, 3), ri(rng, 3, 5), ri(rng, 0, 4)], m = pick(rng, [1, 2, 5]), q = 17, y0 = 190, xs = [30, 120, 210, 310], Y = function (i) { return y0 - h[i] * q; }, s = "", i, k;
    while (h[3] === h[1] || h[3] === h[2]) h[3] = ri(rng, 0, 5);
    for (i = 0; i <= 9; i += 1) s += '<g opacity="0.35">' + ln("ln-thin", 30, y0 - i * q, 340, y0 - i * q) + "</g>" + (i % 1 === 0 ? tx(22, y0 - i * q + 5, i, "t-s t-e") : "");
    s += tx(4, 14, "h, m", "t-s t-b") + pa("ln w4", "M34 " + Y(0) + xs.slice(1).map(function (x, j) { var p = j ? xs[j] : 34, d = (x - p) / 2; return " C" + (p + d) + " " + Y(j) + " " + (p + d) + " " + Y(j + 1) + " " + x + " " + Y(j + 1); }).join(""));
    ["А", "Б", "В", "Г"].forEach(function (l, j) { var x = j ? xs[j] : 34; s += ci("ln f-acc", x, Y(j) - 7, 6) + tx(x + (j ? 0 : 18), Y(j) - (j ? 18 : 6), l, "t-m t-b"); });
    var alt = "Релса без триене с четири точки. Височините са: А – " + h[0] + " m, Б – " + h[1] + " m, В – " + h[2] + " m, Г – " + h[3] + " m.", pic = svg(350, 205, s);
    if (rng() < 0.4) { k = h[1] < h[3] ? (h[1] <= h[2] ? 1 : 2) : (h[3] < h[2] ? 3 : 2); return cho(rng, "Топче тръгва от покой от точка А и се търкаля без триене. В коя точка скоростта му е най-голяма?", "в точка " + ["А", "Б", "В", "Г"][k], ["в точка А", "в точка Б", "в точка В", "в точка Г"], alt, pic, ["Без триене сборът от кинетичната и потенциалната енергия не се променя.", "Най-голяма скорост има там, където потенциалната енергия е най-малка."], "Най-ниската точка е " + ["А", "Б", "В", "Г"][k] + " (" + h[k] + " m). Там потенциалната енергия е най-малка, а кинетичната – най-голяма."); }
    k = ri(rng, 1, 3);
    return num("Топче с маса " + m + " kg тръгва от покой от точка А и се движи без триене. Колко джаула е кинетичната му енергия в точка " + ["А", "Б", "В", "Г"][k] + "? (g = 10 N/kg)", m * 10 * (h[0] - h[k]), "J", alt, pic, ["Кинетичната енергия е толкова, колкото е намаляла потенциалната: Eк = m · g · Δh.", "Топчето слиза от " + h[0] + " m до " + h[k] + " m. Намери разликата и умножи по " + m + " · 10."], "Δh = " + h[0] + " − " + h[k] + " = " + (h[0] - h[k]) + " m. Eк = " + m + " · 10 · " + (h[0] - h[k]) + " = " + m * 10 * (h[0] - h[k]) + " J.");
  });

  GEN("physics.forces.density", "phyPicMassVolume", function (rng) {
    var r = shuffle(rng, [1, 2, 3, 4, 5, 8]).slice(0, 2), g = grid({ x0: 46, y0: 200, w: 265, h: 165, xm: 100, xs: 10, ym: 400, ys: 50, xl: "V, cm³", yl: "m, g", ye: 2, xe: 2 }), s = g.s, k = ri(rng, 0, 1), alt = "Графика на масата според обема за две вещества.", P;
    P = r.map(function (d, i) { var V = Math.min(100, 400 / d); s += ln(i ? "ln-acc" : "ln w3", g.X(0), g.Y(0), g.X(V), g.Y(V * d)); s += bad(i + 1, Math.min(336, g.X(V) + (V === 100 ? 15 : 13)), g.Y(V * d) + (V === 100 ? 0 : 4)); alt += " Права " + (i + 1) + " минава през (" + fmt(V) + " cm³; " + V * d + " g)."; return V; });
    if (rng() < 0.7) return num("Колко е плътността на вещество " + (k + 1) + "? Запиши отговора в g/cm³.", r[k], "g/cm³", alt, svg(350, 240, s), ["ρ = m / V. Избери точка от права " + (k + 1) + ", която лежи точно върху мрежата.", "При V = " + fmt(P[k]) + " cm³ масата е " + P[k] * r[k] + " g. Раздели ги."], "ρ = " + P[k] * r[k] + " : " + fmt(P[k]) + " = " + r[k] + " g/cm³.");
    var big = r[0] > r[1] ? 1 : 2;
    return cho(rng, "Кое от двете вещества има по-голяма плътност?", "вещество " + big, ["вещество 1", "вещество 2", "плътностите са равни"], alt, svg(350, 240, s), ["Избери един и същ обем за двете вещества и сравни масите.", "По-стръмната права значи повече маса в същия обем."], "При еднакъв обем вещество " + big + " има по-голяма маса, значи плътността му е по-голяма.");
  });

  GEN("physics.fluids.pascal", "phyPicPress", function (rng) {
    var S1 = pick(rng, [1, 2, 4, 5]), k = pick(rng, [2, 3, 5, 10, 20]), F1 = pick(rng, [10, 20, 50, 100]), S2 = S1 * k, F2 = F1 * k, ask = rng() < 0.6, s;
    s = pa("f-sky-soft", "M51 90 H89 V160 H221 V90 H319 V199 H51 Z") + pa("ln w3", "M50 60 V200 H320 V60 M90 60 V160 H220 V60") + re("ln f-line", 51, 80, 38, 12) + re("ln f-line", 221, 80, 98, 12);
    s += ar("ln-acc w4", 70, 32, 70, 78, 11) + ar("ln w4", 270, 78, 270, 32, 11) + tx(70, 22, (ask ? F1 : "?") + (ask ? " N" : ""), "t-m t-b") + tx(270, 22, ask ? "?" : fmt(F2) + " N", "t-m t-b") + tx(70, 118, S1 + " cm²") + tx(270, 118, S2 + " cm²");
    return num(ask ? "Каква сила повдига голямото бутало?" : "С каква сила натискаме малкото бутало?", ask ? F2 : F1, "N", "Хидравлична преса с две бутала. Малкото е с площ " + S1 + " cm² " + (ask ? "и сила " + F1 + " N надолу" : "и неизвестна сила надолу") + ". Голямото е с площ " + S2 + " cm² " + (ask ? "и неизвестна сила нагоре." : "и сила " + F2 + " N нагоре."), svg(370, 212, s),
      ["Налягането под двете бутала е едно и също: F₁ / S₁ = F₂ / S₂.", "Намери колко пъти голямата площ е по-голяма от малката. Толкова пъти е по-голяма и силата."], S2 + " : " + S1 + " = " + k + " пъти. " + (ask ? "F₂ = " + F1 + " · " + k + " = " + F2 : "F₁ = " + F2 + " : " + k + " = " + F1) + " N.");
  });

  GEN("physics.fluids.hydrostatic", "phyPicHydro", function (rng) {
    var u = pick(rng, [1, 2, 5]), h = ri(rng, 1, 5), L = pick(rng, [["вода", 1000], ["спирт", 800], ["олио", 900]]), s = re("f-sky-soft", 61, 40, 188, 154) + ln("ln-sky", 61, 40, 249, 40) + pa("ln w3", "M60 20 V195 H250 V20"), i, x = ri(rng, 90, 210);
    for (i = 0; i <= 5; i++) s += ln("ln w1", 250, 40 + i * 30, 259, 40 + i * 30) + tx(264, 45 + i * 30, i * u + " m", "t-s");
    s += ci("f-navy", x, 40 + h * 30, 4.5) + tx(x, 60 + h * 30 > 190 ? 30 + h * 30 : 60 + h * 30, "A", "t-m t-b") + tx(80, 34, L[0], "t-s");
    return num("Колко килопаскала е хидростатичното налягане в точка A? Плътността на течността е " + L[1] + " kg/m³, g = 10 N/kg.", L[1] * 10 * h * u / 1000, "kPa", "Съд с " + L[0] + ". Отдясно е скала на дълбочината от 0 до " + 5 * u + " m. Точка A е на дълбочина " + h * u + " m.", svg(330, 210, s),
      ["Прочети дълбочината на точка A по скалата. p = ρ · g · h.", "p = " + L[1] + " · 10 · " + h * u + " Pa. После раздели на 1000, за да получиш kPa."], "h = " + h * u + " m. p = " + L[1] + " · 10 · " + h * u + " = " + fmt(L[1] * 10 * h * u) + " Pa = " + fmt(L[1] * h * u / 100) + " kPa.");
  });

  GEN("physics.fluids.vessels", "phyPicManometer", function (rng) {
    var a = ri(rng, 1, 7), d = ri(rng, 1, Math.min(8 - a, 6)), left = rng() < 0.5, q = 17, y0 = 185, yl = y0 - (left ? a : a + d) * q, yr = y0 - (left ? a + d : a) * q, s = "", i;
    s += pa("f-sky-soft", "M121 " + yl + " V200 Q121 219 140 219 H200 Q219 219 219 200 V" + yr + " H191 V191 H149 V" + yl + " Z") + pa("ln w3", "M120 30 V200 Q120 220 140 220 H200 Q220 220 220 200 V30 M150 30 V190 H190 V30") + ln("ln-sky", 121, yl, 149, yl) + ln("ln-sky", 191, yr, 219, yr);
    for (i = 0; i <= 8; i++) s += ln("ln w1", 222, y0 - i * q, 232, y0 - i * q) + (i % 2 ? "" : tx(236, y0 - i * q + 5, i, "t-s"));
    for (i = 0; i <= 8; i++) s += '<g opacity="0.35">' + ln("ln-thin", 120, y0 - i * q, 222, y0 - i * q) + "</g>";
    s += tx(236, 30, "cm", "t-s t-b") + re("ln f-line", 20, 14, 70, 40, 8) + tx(55, 39, "газ", "t-m t-b") + pa("ln w3", "M90 34 H120 M120 30 H150") + tx(292, 60, "отворен край", "t-s t-m");
    var hi = left; // газът натиска повече, когато лявото ниво е по-ниско
    var alt = "Воден манометър: U-образна тръба с вода. Левият край е свързан със съд с газ, десният е отворен. Нивото вляво е " + (left ? a : a + d) + " cm, нивото вдясно е " + (left ? a + d : a) + " cm.", pic = svg(350, 230, s);
    if (rng() < 0.5) return cho(rng, "Какво е налягането на газа в съда?", hi ? "по-голямо от атмосферното" : "по-малко от атмосферното", ["по-голямо от атмосферното", "по-малко от атмосферното", "равно на атмосферното"], alt, pic, ["Вдясно върху водата натиска атмосферата, вляво – газът.", "По-голямото налягане избутва водата надолу. От коя страна нивото е по-ниско?"], "Нивото " + (hi ? "вляво е по-ниско – газът натиска по-силно от атмосферата." : "вдясно е по-ниско – атмосферата натиска по-силно от газа."));
    return num("С колко паскала налягането на газа се различава от атмосферното? 1 cm воден стълб е 100 Pa.", d * 100, "Pa", alt, pic, ["Прочети двете нива на водата по скалата и намери разликата.", "Разликата е " + (a + d) + " − " + a + " cm. Умножи я по 100 Pa."], "Разликата в нивата е " + (a + d) + " − " + a + " = " + d + " cm. " + d + " · 100 = " + d * 100 + " Pa.");
  });

  GEN("physics.fluids.archimedes", "phyPicBuoyancy", function (rng) {
    var c = pick(rng, [[10, 1], [5, 0.5], [20, 2]]), a = ri(rng, 4, 10), b = ri(rng, 1, a - 1), P = rd(a * c[1]), Q = rd(b * c[1]), FA = rd(P - Q), V = rd(FA / 10, 4), s;
    s = dyn(74, c[0], c[1], P) + pa("f-sky-soft", "M190 196 H300 V262 H190 Z") + dyn(250, c[0], c[1], Q) + pa("ln w3", "M188 180 V263 H302 V180") + ln("ln-sky", 190, 196, 222, 196) + ln("ln-sky", 262, 196, 300, 196);
    s = s.replace(/height="34" rx="4"/g, 'height="30" rx="4"');
    var alt = "Един и същ товар виси на силомер. Вляво, във въздуха, силомерът показва " + fmt(P) + " N. Вдясно, потопен във вода, показва " + fmt(Q) + " N.", pic = svg(340, 268, s);
    if (rng() < 0.6) return num("Колко нютона е изтласкващата сила на водата?", FA, "N", alt, pic, ["Прочети двата силомера: във въздуха и във водата.", "Водата „олекотява“ тялото. Извади " + fmt(Q) + " N от " + fmt(P) + " N."], "FA = " + fmt(P) + " − " + fmt(Q) + " = " + fmt(FA) + " N.");
    return num("Колко кубични дециметра е обемът на потопеното тяло? 1 dm³ вода тежи 10 N.", V, "dm³", alt, pic, ["Първо намери изтласкващата сила – разликата между двата силомера.", "Изтласкващата сила е равна на теглото на изместената вода. Раздели " + fmt(FA) + " N на 10 N."], "FA = " + fmt(P) + " − " + fmt(Q) + " = " + fmt(FA) + " N. V = " + fmt(FA) + " : 10 = " + fmt(V) + " dm³.");
  });

  GEN("physics.fluids.floating", "phyPicFloatFraction", function (rng) {
    var k = ri(rng, 2, 9), q = 12, x = 130, wl = Math.max(90, 8 + (10 - k) * q), top = wl - (10 - k) * q, s, i;
    s = re("f-sky-soft", 41, wl, 278, 218 - wl) + ln("ln-sky", 41, wl, 319, wl) + pa("ln w3", "M40 40 V220 H320 V40") + re("ln f-acc-soft", x, top, 100, 10 * q);
    for (i = 1; i < 10; i++) s += ln("ln w1", x, top + i * q, x + 100, top + i * q);
    s += ln("ln-sky ln-dash", x, wl, x + 100, wl);
    var alt = "Тяло плава във вода. То е разделено на 10 равни слоя. Под водата са " + k + " слоя, над водата – " + (10 - k) + ".", pic = svg(360, 230, s.replace(/ y="-[\d.]+"/g, ' y="0"'));
    if (rng() < 0.65) return num("Тялото плава във вода с плътност 1000 kg/m³. То е разделено на 10 равни слоя. Колко е плътността му?", k * 100, "kg/m³", alt, pic, ["Частта под водата показва какъв дял е плътността на тялото от плътността на водата.", "Преброй слоевете под водата. Те са " + k + " от 10."], "Под водата са " + k + " от 10 слоя. ρ = " + fmt(k / 10) + " · 1000 = " + k * 100 + " kg/m³.");
    return num("Колко процента от обема на тялото е под водата?", k * 10, "%", alt, pic, ["Тялото е разделено на 10 равни слоя. Един слой е 10 %.", "Преброй слоевете под повърхността на водата."], "Под водата са " + k + " от 10 слоя – " + k * 10 + " %.");
  });

  /* ========== 8. клас: топлина ========== */
  GEN("physics.heat.temperature", "phyPicCelsiusKelvin", function (rng) {
    var t = ri(rng, -14, 24), k = rng() < 0.55;
    var alt = "Термометър със скала в градуси Целзий от −15 до 25, една чертичка е 1 градус. Показва " + fmt(t) + " градуса.";
    return num(k ? "Колко келвина е температурата? (0 °C = 273 K)" : "С колко градуса трябва да се затопли въздухът, за да стане 300 K? (0 °C = 273 K)", k ? t + 273 : 27 - t, k ? "K" : "°C", alt, svg(170, 260, thermo(65, -15, 25, t)),
      k ? ["Първо прочети температурата в градуси Целзий. Едно деление е 1 °C.", "T = t + 273. Добави 273 към " + fmt(t) + "."] : ["Превърни 300 K в градуси Целзий: извади 273.", "300 K е 27 °C. Колко градуса има от " + fmt(t) + " °C до 27 °C?"],
      k ? "t = " + fmt(t) + " °C. T = " + fmt(t) + " + 273 = " + (t + 273) + " K." : "300 K = 27 °C. 27 − " + (t < 0 ? "(" + fmt(t) + ")" : t) + " = " + (27 - t) + " градуса.");
  });

  GEN("physics.heat.phase", "phyPicHeatingCurve", function (rng) {
    var a = ri(rng, 1, 3), b = a + ri(rng, 2, 4), c = b + ri(rng, 1, 3), d = Math.min(12, c + ri(rng, 2, 3)), M = pick(rng, [[-20, 20, 60, 100, "лед"]]), m = 0, B = 100, k = ri(rng, 0, 4), g, s, alt, pic;
    var melt = pick(rng, [0, 20, 40]), boil = pick(rng, [80, 100, 120]), start = melt - 20;
    g = grid({ x0: 50, y0: 200, w: 260, h: 165, xm: 12, xs: 1, ym: 140, ys: 20, y1: -20, xl: "време, min", yl: "t, °C", xe: 2 });
    s = g.s + poly("ln-acc", [[0, start], [a, melt], [b, melt], [c, boil], [d, boil]].map(function (p) { return [g.X(p[0]), g.Y(p[1])]; }));
    [["А", 0, start, 12, 12], ["Б", a, melt, -4, -9], ["В", b, melt, 5, 18], ["Г", c, boil, -5, -9], ["Д", d, boil, 8, -8]].forEach(function (p) { s += ci("f-navy", g.X(p[1]), g.Y(p[2]), 3.5) + tx(g.X(p[1]) + p[3], g.Y(p[2]) + p[4], p[0], "t-m t-b"); });
    alt = "Графика на температурата при нагряване на твърдо вещество. А – Б: от " + fmt(start) + " до " + melt + " градуса, до минута " + a + ". Б – В: постоянно " + melt + " градуса до минута " + b + ". В – Г: до " + boil + " градуса, до минута " + c + ". Г – Д: постоянно " + boil + " градуса до минута " + d + "."; pic = svg(350, 240, s);
    if (k === 0) return num("Нагряваме твърдо вещество. Каква е температурата му на топене?", melt, "°C", alt, pic, ["Докато веществото се топи, температурата му не се променя.", "Потърси първата хоризонтална част на графиката."], "Първата хоризонтална част (Б – В) е на " + melt + " °C. Там веществото се топи.");
    if (k === 1) return num("Нагряваме твърдо вещество. Колко минути продължава топенето?", b - a, "min", alt, pic, ["Топенето е първата хоризонтална част – между Б и В.", "Прочети началото и края ѝ по оста на времето и извади."], "Топенето е от " + a + ". до " + b + ". минута: " + b + " − " + a + " = " + (b - a) + " min.");
    if (k === 2) return num("Нагряваме твърдо вещество. При колко градуса кипи то?", boil, "°C", alt, pic, ["При кипене температурата не се променя.", "Кипенето е втората хоризонтална част."], "Втората хоризонтална част (Г – Д) е на " + boil + " °C.");
    k = ri(rng, 0, 2);
    return cho(rng, "Нагряваме твърдо вещество. В какво състояние е то между точките " + ["А и Б", "Б и В", "В и Г"][k] + "?", ["твърдо", "твърдо и течно едновременно", "течно"][k], ["твърдо", "течно", "твърдо и течно едновременно", "газообразно"], alt, pic, ["В началото веществото е твърдо. Първата хоризонтална част е топенето.", ["Стигнало ли е веществото до топенето?", "По време на топенето една част още не е разтопена.", "Топенето е свършило, а кипенето още не е започнало."][k]], ["Преди точка Б топенето не е започнало – веществото е твърдо.", "Между Б и В веществото се топи: част е твърда, част е течна.", "След В всичко е разтопено, а до Г още не кипи – веществото е течно."][k]);
  });

  GEN("physics.thermo.gas-work", "phyPicPV", function (rng) {
    var p = ri(rng, 1, 7) * 50, a = ri(rng, 1, 5), b = a + ri(rng, 1, 9 - a), g = grid({ x0: 50, y0: 200, w: 260, h: 165, xm: 10, xs: 1, ym: 400, ys: 50, xl: "V, l", yl: "p, kPa", ye: 2 });
    var s = pa("f-acc-soft", "M" + R(g.X(a)) + " 200 V" + R(g.Y(p)) + " H" + R(g.X(b)) + " V200 Z") + g.s + ar("ln-acc", g.X(a), g.Y(p), g.X(b), g.Y(p)) + ci("f-navy", g.X(a), g.Y(p), 3.5) + tx(g.X(a), g.Y(p) - 8, "1", "t-m t-b") + tx(g.X(b), g.Y(p) - 8, "2", "t-m t-b");
    return num("Газът преминава от състояние 1 в състояние 2. Колко джаула работа извършва?", p * (b - a), "J", "Графика налягане–обем. Хоризонтална отсечка при " + p + " kPa от обем " + a + " l до обем " + b + " l. Лицето под нея е оцветено.", svg(350, 240, s),
      ["При постоянно налягане A' = p · ΔV – това е лицето на оцветения правоъгълник.", "Обемът расте от " + a + " l до " + b + " l. Удобно е, че 1 kPa · 1 l = 1 J."], "ΔV = " + b + " − " + a + " = " + (b - a) + " l. A' = " + p + " · " + (b - a) + " = " + p * (b - a) + " J.");
  });

  GEN("physics.gas.isothermal", "phyPicIsotherm", function (rng) {
    var C = pick(rng, [800, 1200, 1600, 400]), g = grid({ x0: 50, y0: 200, w: 260, h: 165, xm: 10, xs: 1, ym: 400, ys: 50, xl: "V, l", yl: "p, kPa", ye: 2 }), i, pts = [], v, s, V1, V2, L;
    for (v = Math.max(1, C / 400); v <= 10.001; v += 0.1) pts.push([g.X(v), g.Y(C / v)]);
    L = [1, 2, 4, 8].filter(function (x) { return C / x <= 400 && (C / x) % 50 === 0; }); V1 = pick(rng, L); do { V2 = pick(rng, [1, 2, 4, 5, 8, 10, 16, 20]); } while (V2 === V1 || L.indexOf(V2) >= 0 && L.length > 2 && rng() < 0.7);
    s = g.s + poly("ln-acc", pts) + ci("f-navy", g.X(V1), g.Y(C / V1), 4) + tx(g.X(V1) + (V1 < 3 ? 15 : 4), g.Y(C / V1) + (V1 < 3 ? 12 : -9), "A", "t-m t-b");
    return num("Газът се " + (V2 < V1 ? "свива" : "разширява") + " при постоянна температура от състояние A до обем " + V2 + " l. Колко kPa става налягането му?", C / V2, "kPa", "Графика налягане–обем при постоянна температура – крива, която се спуска надясно. Точка A е при обем " + V1 + " l и налягане " + C / V1 + " kPa.", svg(350, 240, s),
      ["При изотермен процес p₁ · V₁ = p₂ · V₂. Прочети p₁ и V₁ в точка A.", "p₁ · V₁ = " + C / V1 + " · " + V1 + ". Раздели произведението на " + V2 + "."], "p₂ = " + C / V1 + " · " + V1 + " : " + V2 + " = " + fmt(C) + " : " + V2 + " = " + fmt(C / V2) + " kPa.");
  });

  function gasLine(id, name, isV) {
    GEN(id, name, function (rng) {
      var u = isV ? 50 : 1, k = ri(rng, 1, 4) * u, T1 = ri(rng, 1, 3) * 100, T2, g = grid({ x0: 50, y0: 200, w: 260, h: 165, xm: 500, xs: 100, ym: 8 * u, ys: u, xl: "T, K", yl: isV ? "p, kPa" : "V, l", ye: 2 }), top = Math.min(500, 8 * u / k * 100), s;
      do { T2 = pick(rng, [100, 200, 300, 400, 500, 600, 800]); } while (T2 === T1);
      if (T1 > top) T1 = 100;  if (T2 === T1) T2 = T1 * 2;
      s = g.s + ln("ln ln-dash w1", g.X(0), g.Y(0), g.X(60), g.Y(0.6 * k)) + ln("ln-acc", g.X(60), g.Y(0.6 * k), g.X(top), g.Y(k * top / 100)) + ci("f-navy", g.X(T1), g.Y(k * T1 / 100), 4) + tx(g.X(T1) - 10, g.Y(k * T1 / 100) - 8, "A", "t-m t-b");
      var q = isV ? "налягането" : "обемът", un = isV ? "kPa" : "l", l = isV ? "p" : "V", y1 = k * T1 / 100, y2 = k * T2 / 100;
      return num((isV ? "Газът е в затворен съд с постоянен обем." : "Газът е при постоянно налягане.") + " От състояние A температурата му става " + T2 + " K. Колко " + (isV ? "kPa" : "литра") + " става " + q + "?", y2, un, "Права през началото: " + q + " според температурата в келвини. Точка A е при " + T1 + " K и " + y1 + " " + un + ".", svg(350, 240, s),
        ["Отношението " + l + " / T е постоянно. Прочети стойностите в точка A.", "В точка A: " + y1 + " " + un + " при " + T1 + " K. Раздели новата температура " + T2 + " K на старата и умножи по " + y1 + "."], l + "₂ = " + l + "₁ · T₂ / T₁ = " + y1 + " · " + T2 + " : " + T1 + " = " + fmt(y2) + " " + un + ".");
    });
  }
  gasLine("physics.gas.isochoric", "phyPicIsochore", true);
  gasLine("physics.gas.isobaric", "phyPicIsobar", false);

  GEN("physics.engines.efficiency", "phyPicEngineFlow", function (rng) {
    var Q = pick(rng, [100, 200, 400, 500, 800, 1000]), e = pick(rng, [20, 25, 30, 35, 40, 50]), A = Q * e / 100, Q2 = Q - A, k = ri(rng, 0, 1), w = 80, wa = w * e / 100, w2 = w - wa, s;
    s = pa("f-red-soft", "M20 " + 60 + " H130 V" + (60 + w) + " H20 Z") + pa("f-sky-soft", "M200 " + (60 + wa) + " H316 V50 l0 0 V" + (60 + wa) + " V" + (60 + w) + " H200 Z") + pa("f-grn-soft", "M200 60 H316 V" + R(60 + wa) + " H200 Z") + ci("ln f-white", 165, 100, 48) + tx(165, 97, "топлинна", "t-s t-m t-b") + tx(165, 113, "машина", "t-s t-m t-b");
    s += ar("ln-acc w4", 24, 100, 112, 100, 11) + ar("ln-grn w4", 216, 60 + wa / 2, 312, 60 + wa / 2, 11) + ar("ln-sky w4", 210, 60 + wa + w2 / 2, 312, 60 + wa + w2 / 2, 11);
    s += tx(56, 34, "от нагревателя") + tx(56, 52, Q + " J", "t-m t-b") + tx(276, 34, "работа") + tx(276, 52, k ? "?" : A + " J", "t-m t-b") + tx(276, 160, k ? Q2 + " J" : "?", "t-m t-b") + tx(276, 178, "към охладителя");
    var alt = "Схема на топлинна машина. От нагревателя идват " + Q + " J. Работата е " + (k ? "неизвестна" : A + " J") + ", към охладителя отиват " + (k ? Q2 + " J." : "неизвестно количество.");
    return num("Колко процента е КПД на машината?", e, "%", alt, svg(360, 190, s), ["КПД = A / Q₁. Коя величина е работата и коя идва от нагревателя?", k ? "Първо намери работата: A = Q₁ − Q₂ = " + Q + " − " + Q2 + " J." : "Раздели " + A + " на " + Q + " и превърни в проценти."], (k ? "A = " + Q + " − " + Q2 + " = " + A + " J. " : "") + "η = " + A + " : " + Q + " = " + fmt(e / 100) + " = " + e + " %.");
  });

  /* ========== 9. клас ========== */
  GEN("physics.circuits.ohm-graph", "phyPicIU", function (rng) {
    var P = shuffle(rng, [[8, 0.8], [8, 0.4], [4, 0.8], [5, 0.2], [8, 0.2], [2, 0.8], [4, 0.1], [6, 0.6], [6, 0.3]]).slice(0, 2), r = P.map(function (p) { return rd(p[0] / p[1]); }), g, s, k = ri(rng, 0, 1), alt = "Графика на тока според напрежението за два проводника.";
    while (r[0] === r[1]) { P[1] = pick(rng, [[8, 0.8], [8, 0.4], [8, 0.2], [2, 0.8]]); r = P.map(function (p) { return rd(p[0] / p[1]); }); }
    g = grid({ x0: 50, y0: 200, w: 250, h: 165, xm: 10, xs: 1, ym: 0.8, ys: 0.1, xl: "U, V", yl: "I, A", ye: 2, xe: 2 }); s = g.s;
    P.forEach(function (p, i) { var e = Math.min(10 / p[0], 0.8 / p[1]); s += ln(i ? "ln-acc" : "ln w3", g.X(0), g.Y(0), g.X(p[0] * e), g.Y(p[1] * e)) + ci("f-navy", g.X(p[0]), g.Y(p[1]), 4) + bad(i + 1, Math.min(336, g.X(p[0] * e) + 15), g.Y(p[1] * e) + (p[0] * e === 10 ? 0 : 3)); alt += " Права " + (i + 1) + " минава през (" + p[0] + " V; " + fmt(p[1]) + " A)."; });
    if (rng() < 0.7) return num("Колко ома е съпротивлението на проводник " + (k + 1) + "?", r[k], "Ω", alt, svg(350, 240, s), ["R = U / I. Прочети координатите на отбелязаната точка върху права " + (k + 1) + ".", "Там U = " + P[k][0] + " V, а I = " + fmt(P[k][1]) + " A. Раздели ги."], "R = " + P[k][0] + " : " + fmt(P[k][1]) + " = " + fmt(r[k]) + " Ω.");
    k = r[0] > r[1] ? 1 : 2;
    return cho(rng, "Кой от двата проводника има по-голямо съпротивление?", "проводник " + k, ["проводник 1", "проводник 2", "равни са"], alt, svg(350, 240, s), ["Избери едно и също напрежение и сравни токовете.", "При едно и също напрежение по-малък ток значи по-голямо съпротивление."], "При еднакво напрежение през проводник " + k + " тече по-малък ток, затова съпротивлението му е по-голямо.");
  });

  GEN("physics.circuits.distribution", "phyPicBranchCurrents", function (rng) {
    var a = ri(rng, 1, 9) / 10, b = ri(rng, 1, 9) / 10, t = rd(a + b), k = ri(rng, 0, 2), v = [a, b, t], s, l = ["A₁", "A₂", "A"], f = function (i) { return k === i ? "?" : fmt(v[i]) + " A"; };
    s = pa("ln", "M40 180 V40 H320 V180 M40 105 H320") + batt(150, 180) + pa("ln", "M142 180 H40 M158 180 H320") + meter(250, 180, "A") + resi(130, 40, "R₁") + resi(130, 105, "R₂") + meter(240, 40, "A₁") + meter(240, 105, "A₂") + ci("f-navy", 40, 105, 4) + ci("f-navy", 320, 105, 4);
    s += tx(280, 30, f(0), "t-m t-b") + tx(280, 95, f(1), "t-m t-b") + tx(290, 170, f(2), "t-m t-b");
    return num("Какъв ток показва амперметърът с въпросителната?", v[k], "A", "Два резистора на два отделни клона. Амперметър A₁ в клона на R₁: " + f(0) + ". Амперметър A₂ в клона на R₂: " + f(1) + ". Амперметър A до батерията: " + f(2) + ".", svg(360, 205, s),
      ["При успоредно свързване токът до батерията се разделя между клоновете: I = I₁ + I₂.", k === 2 ? "Събери токовете в двата клона." : "Извади познатия клон от общия ток."], k === 2 ? "I = " + fmt(a) + " + " + fmt(b) + " = " + fmt(t) + " A." : l[k].replace("A", "I") + " = " + fmt(t) + " − " + fmt(v[1 - k]) + " = " + fmt(v[k]) + " A.");
  });

  GEN("physics.circuits.mixed", "phyPicMixed", function (rng) {
    var p = pick(rng, [[6, 3], [12, 6], [4, 4], [10, 10], [20, 5], [12, 4], [3, 6], [8, 8], [10, 15]]), c = ri(rng, 1, 10), g = p[0] * p[1] / (p[0] + p[1]), s;
    s = pa("ln", "M172 185 H30 V75 H150 M150 75 V40 H290 V75 M150 75 V110 H290 V75 H330 V185 H188") + batt(180, 185) + resi(90, 75, "R₁ = " + c + " Ω") + resi(220, 40, "R₂ = " + p[0] + " Ω") + resi(220, 110, "R₃ = " + p[1] + " Ω") + ci("f-navy", 150, 75, 4) + ci("f-navy", 290, 75, 4);
    return num("Колко е общото съпротивление на веригата?", c + g, "Ω", "Батерия и три резистора. R₁ = " + c + " Ω е сам на общия проводник. След него проводникът се разделя на два клона: в единия е R₂ = " + p[0] + " Ω, в другия R₃ = " + p[1] + " Ω. После клоновете се събират.", svg(360, 210, s),
      ["Първо намери кои резистори са успоредни и ги замести с един.", "R₂ и R₃ са успоредни: R₂ · R₃ / (R₂ + R₃) = " + p[0] * p[1] + " : " + (p[0] + p[1]) + ". После добави R₁."], "R₂₃ = " + p[0] + " · " + p[1] + " : (" + p[0] + " + " + p[1] + ") = " + g + " Ω. R = " + c + " + " + g + " = " + (c + g) + " Ω.");
  });

  GEN("physics.circuits.ohm-full", "phyPicUI", function (rng) {
    var E = pick(rng, [6, 8, 10, 12]), r = pick(rng, [0.5, 1, 2]), g, s, k = rng() < 0.5, x1, y1;
    while ((E / r) % 1 || E - r * 4 < 0) r = 1; x1 = pick(rng, [2, 4]); y1 = E - r * x1;
    g = grid({ x0: 50, y0: 200, w: 250, h: 165, xm: 8, xs: 1, ym: 14, ys: 2, xl: "I, A", yl: "U, V" });
    var end = Math.min(8, E / r); s = g.s + ln("ln-acc", g.X(0), g.Y(E), g.X(end), g.Y(E - r * end)) + ci("f-navy", g.X(x1), g.Y(y1), 4) + tx(g.X(x1) + 10, g.Y(y1) - 8, "A", "t-m t-b") + ci("f-navy", g.X(0), g.Y(E), 4);
    var alt = "Графика на напрежението на полюсите на батерия според тока. Права, която започва от " + E + " V при ток 0 A и минава през точка A (" + x1 + " A; " + fmt(y1) + " V).";
    if (k) return num("Графиката показва напрежението на полюсите на батерия при различен ток. Колко волта е ЕДН на батерията?", E, "V", alt, svg(350, 240, s), ["U = ε − I · r. Какво става, когато токът е 0?", "Прочети напрежението там, където правата пресича вертикалната ос."], "При I = 0 напрежението е равно на ЕДН: ε = " + E + " V.");
    return num("Графиката показва напрежението на полюсите на батерия при различен ток. Колко ома е вътрешното ѝ съпротивление?", r, "Ω", alt, svg(350, 240, s), ["U = ε − I · r. Наклонът на правата показва r.", "При ток " + x1 + " A напрежението пада от " + E + " V на " + fmt(y1) + " V. Раздели спада на тока."], "r = (" + E + " − " + fmt(y1) + ") : " + x1 + " = " + fmt(r) + " Ω.");
  });

  // Синусоида върху мрежа: амплитуда A и период T в единиците на осите.
  function wave(o, A, T, cls) { var g = grid(o), pts = [], i, n = 160; for (i = 0; i <= n; i++) { var x = o.xm * i / n; pts.push([g.X(x), g.Y(A * Math.sin(2 * Math.PI * x / T))]); } return g.s + poly(cls || "ln-acc", pts); }
  GEN("physics.osc.harmonic", "phyPicOscillation", function (rng) {
    var A = ri(rng, 1, 4), u = pick(rng, [1, 2, 5]), T = pick(rng, [2, 4, 5, 8]), f = pick(rng, [1, 0.1]), k = ri(rng, 0, 2), P = rd(T * f), s = wave({ x0: 50, y0: 200, w: 255, h: 165, xm: 10 * f, xs: f, ym: 4 * u, y1: -4 * u, ys: u, xl: "t, s", yl: "x, cm", xe: 2 }, A * u, P);
    var alt = "Графика на трептене – синусоида. Най-голямото отклонение е " + A * u + " cm. Едно пълно трептене започва от 0 s и завършва в " + fmt(P) + " s.", pic = svg(350, 240, s);
    if (k === 0) return num("Колко сантиметра е амплитудата на трептенето?", A * u, "cm", alt, pic, ["Амплитудата е най-голямото отклонение от равновесието.", "Прочети височината на един връх спрямо нулата, а не разликата между върха и дъното."], "Върховете са на " + A * u + " cm от нулата. Амплитудата е " + A * u + " cm.");
    if (k === 1) return num("Колко секунди е периодът на трептенето?", P, "s", alt, pic, ["Периодът е времето за едно пълно трептене: нагоре, надолу и пак до нулата.", "Намери кога графиката отново минава през нулата, като върви нагоре."], "Едно пълно трептене завършва в " + fmt(P) + " s, значи T = " + fmt(P) + " s.");
    return num("Колко херца е честотата на трептенето?", 1 / P, "Hz", alt, pic, ["Първо прочети периода T – времето за едно пълно трептене.", "ν = 1 / T. Раздели 1 на " + fmt(P) + "."], "T = " + fmt(P) + " s. ν = 1 : " + fmt(P) + " = " + fmt(1 / P) + " Hz.");
  });

  GEN("physics.waves.speed", "phyPicWave", function (rng) {
    var L = pick(rng, [2, 4, 5]), q = pick(rng, [0.5, 1, 2, 10]), A = ri(rng, 1, 4), nu = pick(rng, [2, 5, 10, 20]), k = ri(rng, 0, 1), la = rd(L * q), s = wave({ x0: 50, y0: 200, w: 255, h: 165, xm: 10 * q, xs: q, ym: 4, y1: -4, ys: 1, xl: "разстояние, m", yl: "x, cm", xe: 2 }, A, la);
    var alt = "Моментна снимка на вълна – синусоида. По хоризонталата е разстоянието в метри. Една пълна вълна започва от 0 m и завършва на " + fmt(la) + " m.", pic = svg(350, 240, s);
    if (k) return num("Това е моментна снимка на вълна. Колко метра е дължината на вълната?", la, "m", alt, pic, ["Дължината на вълната е разстоянието между два съседни гребена.", "Прочети местата на първите два гребена и ги извади."], "Една пълна вълна заема " + fmt(la) + " m. λ = " + fmt(la) + " m.");
    return num("Това е моментна снимка на вълна с честота " + nu + " Hz. Каква е скоростта на вълната?", la * nu, "m/s", alt, pic, ["Първо прочети дължината на вълната λ – разстоянието между два съседни гребена.", "u = λ · ν. Умножи " + fmt(la) + " m по " + nu + " Hz."], "λ = " + fmt(la) + " m. u = " + fmt(la) + " · " + nu + " = " + fmt(la * nu) + " m/s.");
  });

  GEN("physics.sound.characteristics", "phyPicSounds", function (rng) {
    var n = shuffle(rng, [2, 4, 7]), A = shuffle(rng, [8, 16, 25]), k = ri(rng, 0, 3), s = "", best = 0, V = k < 2 ? n : A, mx = k % 2 === 0, i, j, pts, alt = "Три записа на звук за едно и също време.";
    for (i = 0; i < 3; i++) { pts = []; for (j = 0; j <= 240; j++) pts.push([60 + j * 1.15, 40 + i * 66 - A[i] * Math.sin(2 * Math.PI * n[i] * j / 240)]); s += ln("ln-thin", 56, 40 + i * 66, 340, 40 + i * 66) + poly("ln-acc", pts) + bad(i + 1, 28, 40 + i * 66); alt += " Звук " + (i + 1) + ": " + n[i] + " трептения с " + (A[i] === 8 ? "малка" : A[i] === 16 ? "средна" : "голяма") + " амплитуда."; if (mx ? V[i] > V[best] : V[i] < V[best]) best = i; }
    return cho(rng, "Кой звук е най-" + ["висок", "нисък", "силен", "тих"][k] + "? Записите са за едно и също време.", "звук " + (best + 1), ["звук 1", "звук 2", "звук 3"], alt, svg(350, 212, s),
      [k < 2 ? "Височината на звука зависи от честотата – от броя на трептенията за едно и също време." : "Силата на звука зависи от амплитудата – от височината на гребените.", k < 2 ? "Преброй трептенията във всеки запис." : "Сравни колко високи са гребените."], "Звук " + (best + 1) + " има най-" + (mx ? (k ? "голяма амплитуда" : "много трептения") : (k === 1 ? "малко трептения" : "малка амплитуда")) + ", затова е най-" + ["висок", "нисък", "силен", "тих"][k] + ".");
  });

  GEN("physics.semi.devices", "phyPicDiode", function (rng) {
    var a = rng() < 0.5, b = rng() < 0.5, s;
    // диод: триъгълникът сочи посоката, в която пропуска; right = токът може да тече надясно
    function diode(x, y, right) { var d = right ? 1 : -1; return pa("ln f-white", "M" + (x - 9 * d) + " " + (y - 11) + " V" + (y + 11) + " L" + (x + 9 * d) + " " + y + " Z") + ln("ln w3", x + 9 * d, y - 11, x + 9 * d, y + 11); }
    s = pa("ln", "M172 185 H40 V40 H320 V185 H188 M40 112 H320") + batt(180, 185) + diode(110, 40, a) + diode(110, 112, b) + lamp(240, 40) + lamp(240, 112) + tx(240, 18, "Л1", "t-m t-b") + tx(240, 90, "Л2", "t-m t-b") + ci("f-navy", 40, 112, 4) + ci("f-navy", 320, 112, 4);
    // плюсът е вляво: токът излиза от +, качва се вляво и тече надясно
    return cho(rng, "Кои лампи светят?", a && b ? "и двете" : a ? "само Л1" : b ? "само Л2" : "нито една", ["само Л1", "само Л2", "и двете", "нито една"], "Батерия с плюс вляво и два успоредни клона. На горния клон са диод и лампа Л1, на долния – диод и лампа Л2. Триъгълникът на горния диод сочи " + (a ? "надясно" : "наляво") + ", на долния – " + (b ? "надясно." : "наляво."), svg(360, 210, s),
      ["Диодът пропуска ток само в посоката, в която сочи триъгълникът.", "Токът излиза от плюса на батерията. Проследи накъде тече в двата клона."], "Токът излиза от плюса вляво и в клоновете тече надясно. Горният диод " + (a ? "го пропуска" : "го спира") + ", долният " + (b ? "го пропуска." : "го спира."));
  });

  /* ========== 10. клас ========== */
  GEN("physics.efield.capacitor", "phyPicCapacitor", function (rng) {
    var C = pick(rng, [1, 2, 4, 5]), g = grid({ x0: 50, y0: 200, w: 255, h: 165, xm: 10, xs: 1, ym: 40, ys: 5, xl: "U, V", yl: "q, µC", ye: 2, xe: 2 }), U = Math.min(10, 40 / C), u1 = pick(rng, [5, 10].filter(function (x) { return x <= U; })), s = g.s + ln("ln-acc", g.X(0), g.Y(0), g.X(U), g.Y(C * U)) + ci("f-navy", g.X(u1), g.Y(C * u1), 4);
    return num("Колко микрофарада е капацитетът на кондензатора?", C, "µF", "Графика на заряда на кондензатор според напрежението. Права от началото през отбелязана точка (" + u1 + " V; " + C * u1 + " µC).", svg(350, 240, s), ["C = q / U. Прочети координатите на отбелязаната точка.", "Там U = " + u1 + " V, а q = " + C * u1 + " µC. Раздели ги."], "C = q / U = " + C * u1 + " µC : " + u1 + " V = " + C + " µF.");
  });

  GEN("physics.emi.faraday", "phyPicFlux", function (rng) {
    var a = ri(rng, 1, 3), b = a + ri(rng, 1, 3), c = b + ri(rng, 1, 2), h = ri(rng, 1, 8), k = ri(rng, 0, 1), g, s;
    while (rd(h / a * 10) % 1 || rd(h / (c - b) * 10) % 1) h = ri(rng, 1, 8);
    g = grid({ x0: 50, y0: 200, w: 255, h: 165, xm: 8, xs: 1, ym: 8, ys: 1, xl: "t, s", yl: "Φ, Wb", ye: 2 }); s = g.s + poly("ln-acc", [[0, 0], [a, h], [b, h], [c, 0]].map(function (p) { return [g.X(p[0]), g.Y(p[1])]; }));
    [["А", 0, 0, 10, -10], ["Б", a, h, 10, 17], ["В", b, h, 11, -4], ["Г", c, 0, 12, -8]].forEach(function (p) { s += ci("f-navy", g.X(p[1]), g.Y(p[2]), 3.5) + tx(g.X(p[1]) + p[3], g.Y(p[2]) + p[4], p[0], "t-m t-b"); });
    var alt = "Графика на магнитния поток през една навивка. А – Б: расте от 0 до " + h + " Wb за първите " + a + " s. Б – В: постоянен до " + b + " s. В – Г: намалява до 0 в " + c + " s.";
    if (rng() < 0.3) return cho(rng, "В коя част от графиката в навивката няма индуцирано напрежение?", "Б – В", ["А – Б", "В – Г", "никъде"], alt, svg(350, 240, s), ["Напрежение се индуцира само когато магнитният поток се променя.", "Къде графиката е хоризонтална?"], "Между Б и В потокът не се променя, затова индуцираното напрежение е 0.");
    return num("Колко волта е индуцираното напрежение в една навивка между точките " + (k ? "В и Г" : "А и Б") + "? (без знак)", h / (k ? c - b : a), "V", alt, svg(350, 240, s), ["U = ΔΦ / Δt. Прочети с колко се променя потокът и за колко време.", "ΔΦ е " + h + " Wb, а времето е " + (k ? "от " + b + " s до " + c : "от 0 s до " + a) + " s."], "U = " + h + " : " + (k ? c - b : a) + " = " + fmt(h / (k ? c - b : a)) + " V.");
  });

  GEN("physics.emi.ac", "phyPicAC", function (rng) {
    var U = pick(rng, [10, 20, 100, 300]), A = ri(rng, 1, 3), ym = 4 * U / 4, T = pick(rng, [2, 4, 5, 8]), u = pick(rng, [1, 5]), P = T * u, k = ri(rng, 0, 2), us = U / 4;
    us = pick(rng, [5, 10, 100]); U = (A + 1) * us;
    var s = wave({ x0: 54, y0: 200, w: 250, h: 165, xm: 10 * u, xs: u, ym: 4 * us, y1: -4 * us, ys: us, xl: "t, ms", yl: "u, V", xe: 2 }, U, P), alt = "Графика на променливо напрежение – синусоида. Най-голямата стойност е " + U + " V. Едно пълно трептене трае от 0 до " + P + " ms.", pic = svg(350, 240, s);
    if (k === 0) return num("Колко волта е амплитудата на напрежението?", U, "V", alt, pic, ["Амплитудата е най-голямата стойност, мерена от нулата.", "Прочети височината на един връх."], "Върхът е на " + U + " V. Umax = " + U + " V.");
    if (k === 1) return num("Колко милисекунди е периодът на напрежението?", P, "ms", alt, pic, ["Периодът е времето за едно пълно трептене.", "Намери кога графиката отново тръгва нагоре през нулата."], "Едно пълно трептене трае " + P + " ms.");
    return num("Колко херца е честотата на напрежението?", 1000 / P, "Hz", alt, pic, ["Прочети периода и го превърни в секунди: 1 ms = 0,001 s.", "ν = 1 / T = 1000 : T, когато T е в милисекунди. Тук T = " + P + " ms."], "T = " + P + " ms = " + fmt(P / 1000) + " s. ν = 1 : " + fmt(P / 1000) + " = " + fmt(1000 / P) + " Hz.", 0.01);
  });

  GEN("physics.emi.transformer", "phyPicTransformer", function (rng) {
    var a = pick(rng, [4, 6, 8, 10, 12]), b, U1 = pick(rng, [12, 24, 60, 120, 240]), U2, s, i, k = rng() < 0.3;
    do { b = pick(rng, [2, 3, 4, 5, 6, 8, 10, 12]); U2 = U1 * b / a; } while (a === b || U2 % 1);
    s = re("ln f-line", 110, 25, 140, 170) + re("ln f-white", 142, 57, 76, 106);
    function coil(x, n, side) { var q = "", y; for (var j = 0; j < n; j++) { y = 110 - (n - 1) * 4 + j * 8; q += pa(side < 0 ? "ln-acc" : "ln-sky", "M" + (x - 21) + " " + y + " L" + (x + 21) + " " + (y + 3)); } y = 110 - (n - 1) * 4; var y2 = y + (n - 1) * 8 + 3, e = x + side * 21; return q + pa(side < 0 ? "ln-acc" : "ln-sky", "M" + e + " " + (side < 0 ? y : y + 3) + " H" + (e + side * 42) + " M" + e + " " + (side < 0 ? y2 - 3 : y2) + " H" + (e + side * 42)); }
    s += coil(126, a, -1) + coil(234, b, 1) + tx(34, 115, U1 + " V", "t-m t-b") + tx(324, 115, "?", "t-m t-b") + tx(60, 215, "първична") + tx(300, 215, "вторична");
    var alt = "Трансформатор: желязна рамка с две намотки. Първичната, вляво, има " + a + " навивки и е свързана към " + U1 + " V. Вторичната, вдясно, има " + b + " навивки.", pic = svg(360, 225, s);
    if (k) return cho(rng, "Какъв е този трансформатор?", b > a ? "повишаващ" : "понижаващ", ["повишаващ", "понижаващ", "не променя напрежението"], alt, pic, ["Преброй навивките на двете намотки.", "Ако вторичната има повече навивки, напрежението в нея е по-голямо."], "Вторичната намотка има " + b + " навивки, а първичната – " + a + ". Трансформаторът е " + (b > a ? "повишаващ." : "понижаващ."));
    return num("Колко волта е напрежението на вторичната намотка? Преброй навивките.", U2, "V", alt, pic, ["U₁ / U₂ = N₁ / N₂. Преброй навивките: по една черта за всяка.", "N₁ = " + a + ", N₂ = " + b + ". U₂ = U₁ · N₂ / N₁."], "U₂ = " + U1 + " · " + b + " : " + a + " = " + U2 + " V.");
  });

  GEN("physics.optics.refraction-law", "phyPicSnell", function (rng) {
    var p = pick(rng, [[6, 4], [6, 5], [8, 5], [8, 4], [9, 6], [6, 3], [5, 4], [8, 6]]), a = p[0], b = p[1], r = 10, q = 10.5, cx = 180, cy = 120, s = re("f-sky-soft", 0, 120, 360, 118) + squares(cx - 10 * q, cy - 10 * q, cx + 10 * q, cy + 10 * q, q) + ln("ln", 0, 120, 360, 120), x1 = cx - a * q, y1 = cy - Math.sqrt(r * r - a * a) * q, x2 = cx + b * q, y2 = cy + Math.sqrt(r * r - b * b) * q;
    s += ci("ln-thin", cx, cy, r * q) + ln("ln ln-dash w1", cx, 8, cx, 232) + ln("ln-acc", x1, y1, cx, cy) + ar("ln-acc", x1, y1, (x1 + cx) / 2, (y1 + cy) / 2) + ar("ln-acc", cx, cy, x2, y2) + ln("ln w3", x1, y1, cx, y1) + ln("ln w3", cx, y2, x2, y2) + tx((x1 + cx) / 2, y1 - 6, "a", "t-m t-b") + tx((x2 + cx) / 2, y2 + 15 > 234 ? y2 - 6 : y2 + 15, "b", "t-m t-b") + tx(8, 110, "въздух", "t-s") + tx(8, 140, "вещество", "t-s");
    return num("Окръжността е с радиус 10 деления, затова sin α = a / 10, а sin β = b / 10. Намери показателя на пречупване на веществото (до стотните).", a / b, "", "Лъч преминава от въздух във вещество през центъра на окръжност с радиус 10 деления. Отсечката a от падащия лъч до перпендикуляра е " + a + " деления. Отсечката b от пречупения лъч до перпендикуляра е " + b + " деления.", svg(360, 238, s),
      ["Преброй деленията на отсечките a и b. За въздуха n ≈ 1.", "n = sin α / sin β = a / b. Раздели " + a + " на " + b + "."], "n = sin α / sin β = " + fmt(a / 10) + " : " + fmt(b / 10) + (Math.abs(rd(a / b, 2) - a / b) > 1e-9 ? " ≈ " : " = ") + fmt(rd(a / b, 2)) + ".", 0.02);
  });

  GEN("physics.optics.photon", "phyPicPhotoGraph", function (rng) {
    var A = pick(rng, [2, 2.5, 3, 4]), k = rng() < 0.5, E = pick(rng, [5, 6]), g = grid({ x0: 50, y0: 200, w: 255, h: 160, xm: 8, xs: 0.5, ym: 6, ys: 0.5, xl: "h · ν, eV", yl: "Eк, eV", ye: 2, xe: 2 }), s = g.s + ln("ln-acc", g.X(A), g.Y(0), g.X(8), g.Y(8 - A)) + ci("f-navy", g.X(A), g.Y(0), 4);
    var alt = "Графика при фотоефект: най-голямата енергия на избитите електрони според енергията на фотона. Правата започва от хоризонталната ос при " + fmt(A) + " eV и расте с наклон 1.";
    if (k) return num("Графиката е за фотоефект. Колко електронволта е отделителната работа на метала?", A, "eV", alt, svg(350, 240, s), ["h · ν = A + Eк. Какво става, когато Eк = 0?", "Прочети мястото, от което започва правата на хоризонталната ос."], "При Eк = 0 енергията на фотона е равна на отделителната работа: A = " + fmt(A) + " eV.");
    return num("Металът се осветява с фотони с енергия " + E + " eV. Колко електронволта е най-голямата енергия на избитите електрони?", E - A, "eV", alt, svg(350, 240, s), ["Намери " + E + " eV на хоризонталната ос и се качи до правата.", "Провери с уравнението: Eк = h · ν − A, а A е началото на правата."], "Eк = " + E + " − " + fmt(A) + " = " + fmt(E - A) + " eV.");
  });

  GEN("physics.atom.spectra", "phyPicLevels", function (rng) {
    var E = [-13.6, -3.4, -1.51, -0.85], hi = ri(rng, 1, 3), lo = ri(rng, 0, hi - 1), up = rng() < 0.4, y = [200, 115, 75, 45], s = "", w = rd(E[hi] - E[lo], 2), i;
    for (i = 0; i < 4; i++) s += ln("ln", 70, y[i], 250, y[i]) + tx(60, y[i] + 5, "n = " + (i + 1), "t-s t-e") + tx(258, y[i] + 5, fmt(E[i]) + " eV", "t-s");
    s += up ? ar("ln-acc", 160, y[lo], 160, y[hi] + 1) : ar("ln-acc", 160, y[hi], 160, y[lo] - 1);
    return num("Показан е преход на електрона във водородния атом. Колко електронволта е енергията на " + (up ? "погълнатия" : "излъчения") + " фотон?", w, "eV", "Енергетични нива на водорода: n = 1: −13,6 eV; n = 2: −3,4 eV; n = 3: −1,51 eV; n = 4: −0,85 eV. Стрелка сочи от ниво " + (up ? lo + 1 : hi + 1) + " към ниво " + (up ? hi + 1 : lo + 1) + ". Разстоянията не са в мащаб.", svg(340, 220, s),
      ["Енергията на фотона е разликата между двете нива, свързани със стрелката.", "От по-високото ниво извади по-ниското: " + fmt(E[hi]) + " − (" + fmt(E[lo]) + ")."], "h · ν = " + fmt(E[hi]) + " − (" + fmt(E[lo]) + ") = " + fmt(w) + " eV.", 0.005);
  });

  GEN("physics.nucleus.radioactivity", "phyPicDecay", function (rng) {
    var T = pick(rng, [1, 2, 4]), u = pick(rng, [1, 5, 10]), dn = T * u === 1 ? " ден" : " дни", N = pick(rng, [80, 160, 400, 800]), k = ri(rng, 0, 1), g = grid({ x0: 54, y0: 200, w: 250, h: 165, xm: 10 * u, xs: u, ym: N, ys: N / 8, xl: "t, дни", yl: "m, g", ye: 2, xe: 2 }), pts = [], i, s, n;
    for (i = 0; i <= 100; i++) pts.push([g.X(i * u / 10), g.Y(N * Math.pow(0.5, i / 10 / T))]);
    s = g.s + poly("ln-acc", pts) + ci("f-navy", g.X(T * u), g.Y(N / 2), 4);
    var alt = "Графика на масата на радиоактивно вещество. Кривата започва от " + N + " g и се спуска все по-бавно. Отбелязаната точка е при " + T * u + dn + " и " + N / 2 + " g.", pic = svg(350, 240, s);
    if (k) return num("Колко дни е периодът на полуразпадане?", T * u, dn.trim(), alt, pic, ["Прочети началната маса – при t = 0.", "Намери кога масата става два пъти по-малка."], "В началото масата е " + N + " g. Половината, " + N / 2 + " g, остава след " + T * u + dn + ".");
    n = ri(rng, 3, 4);
    return num("Колко грама от веществото ще останат след " + n * T * u + " дни?", N / Math.pow(2, n), "g", alt, pic, ["От графиката намери периода на полуразпадане: кога остава половината?", "Периодът е " + T * u + dn + ". За " + n * T * u + " дни минават " + n + " периода. Раздели началната маса на 2 толкова пъти."], n + " периода: " + [0, 1, 2, 3, 4].slice(0, n + 1).map(function (j) { return fmt(N / Math.pow(2, j)); }).join(" → ") + " g.");
  });

  GEN("physics.nucleus.structure", "phyPicNucleus", function (rng) {
    var E = pick(rng, [["He", "хелий", 2, [2, 1]], ["Li", "литий", 3, [4, 3]], ["Be", "берилий", 4, [5]], ["B", "бор", 5, [6, 5]], ["C", "въглерод", 6, [6, 7, 8]], ["N", "азот", 7, [7, 8]], ["H", "водород", 1, [1, 2]]]), Z = E[2], n = pick(rng, E[3]), A = Z + n, s = "", pos, i, a, kinds = [], cx = 105, cy = 105, k = rng() < 0.5;
    for (i = 0; i < Z; i++) kinds.push(1); for (i = 0; i < n; i++) kinds.push(0); kinds = shuffle(rng, kinds);
    pos = A <= 1 ? [[0, 0]] : A <= 7 ? kinds.map(function (_, j) { return j === 0 && A > 5 ? [0, 0] : [26, (A > 5 ? j - 1 : j) * 360 / (A > 5 ? A - 1 : A)]; }) : kinds.map(function (_, j) { var inn = A > 10 ? 4 : 2; return j < inn ? [15, j * 360 / inn] : [A > 10 ? 46 : 40, (j - inn) * 360 / (A - inn)]; });
    pos.forEach(function (p, j) { a = p[1] * D; var x = cx + p[0] * Math.cos(a), y = cy + p[0] * Math.sin(a); s += ci("ln " + (kinds[j] ? "f-acc-soft" : "f-line"), x, y, 12) + (kinds[j] ? tx(x, y + 5, "+", "t-m t-b") : ""); });
    s += ci("ln f-acc-soft", 205, 85, 12) + tx(205, 90, "+", "t-m t-b") + tx(224, 90, "протон", "t-s") + ci("ln f-line", 205, 120, 12) + tx(224, 125, "неутрон", "t-s");
    var alt = "Модел на атомно ядро: " + dly(Z, "протон", "протона") + " със знак плюс и " + dly(n, "неутрон", "неутрона") + " без знак.", pic = svg(300, 200, s);
    if (k) return num("Колко е масовото число A на това ядро?", A, "", alt, pic, ["Масовото число е общият брой на протоните и неутроните.", "Преброй всички кръгчета в ядрото."], Z + " + " + n + " = " + A + ".");
    return cho(rng, "Кое ядро е показано? A е масовото число, Z – зарядното.", E[0] + ": A = " + A + ", Z = " + Z, [E[0] + ": A = " + n + ", Z = " + (Z === n ? A : Z), E[0] + ": A = " + Z + ", Z = " + A, E[0] + ": A = " + (A + 1) + ", Z = " + Z], alt, pic, ["Z е броят на протоните – кръгчетата със знак плюс.", "A е броят на всички частици в ядрото."], "Протоните са " + Z + ", неутроните – " + n + ". Z = " + Z + ", A = " + Z + " + " + n + " = " + A + " (" + E[1] + ").");
  });

  /* ========== готови задачи ========== */
  var scheme = (function () {
    var s = pa("ln", "M162 190 H40 V50 H84 M116 50 H205 M235 50 H320 V190 H255 M225 190 H178 M190 50 V100 H205 M235 100 H255 V50") + batt(170, 190) + ln("ln", 84, 50, 86, 50) + ci("ln f-white", 86, 50, 3) + ci("ln f-white", 114, 50, 3) + ln("ln w3", 86, 50, 109, 32) + lamp(220, 50) + meter(220, 100, "") + meter(240, 190, "") + ci("f-navy", 190, 50, 3.5) + ci("f-navy", 255, 50, 3.5);
    return svg(360, 245, s + bad(1, 170, 230, 170, 208) + bad(2, 100, 85, 100, 54) + bad(3, 220, 14) + bad(4, 220, 138, 220, 116) + bad(5, 290, 160, 252, 181));
  })();
  var schemeAlt = "Схема на верига с пет номера. 1: дълга и къса черта една срещу друга. 2: прекъсната линия с „вратичка“. 3: кръг с кръстче. 4: празен кръг, свързан на отделен клон успоредно на елемент 3. 5: празен кръг на общия проводник, последователно с другите.";
  var prism = svg(350, 210, pa("ln f-sky-soft", "M160 30 L230 170 H90 Z") + ar("ln-acc", 10, 140, 122, 106) + pa("ln-thin", "M122 106 L190 92 M122 106 L200 112") + ar("ln-red", 190, 92, 318, 96) + ar("ln", 200, 112, 306, 168) + tx(50, 116, "бяла", "t-s t-m") + tx(50, 160, "светлина", "t-s t-m") + bad(1, 335, 97) + bad(2, 322, 178));
  var prismAlt = "Бяла светлина пада върху стъклена призма с връх нагоре и излиза разложена. Лъч 1 е най-горният, той е отклонен най-малко. Лъч 2 е най-долният, той е отклонен най-много към основата на призмата.";
  function eye(where, lens) {
    var fx = where === "front" ? 215 : where === "back" ? 292 : 262, s = ci("ln f-white", 200, 95, 62) + el("ln f-sky-soft", 150, 95, 9, 26) + pa("ln w5", "M240 47 A62 62 0 0 1 240 143"), x0 = 150;
    [-20, 20].forEach(function (d) { s += ln("ln-acc", 20, 95 + d, x0, 95 + d) + (where === "back" ? ln("ln-acc", x0, 95 + d, 262, 95 + d * (fx - 262) / (fx - x0)) + ln("ln-acc ln-dash", 262, 95 + d * (fx - 262) / (fx - x0), fx, 95) : ln("ln-acc", x0, 95 + d, fx, 95) + (where === "front" ? ln("ln-acc", fx, 95, 262, 95 - d * (262 - fx) / (fx - x0)) : "")); });
    s += ci("f-navy", fx, 95, 4) + tx(150, 178, "очна леща") + tx(282, 32, "ретина") + ln("ln-thin", 272, 38, 252, 55);
    return svg(350, 188, s);
  }
  var eyeAlt = function (w) { return "Разрез на око. Успоредни лъчи минават през очната леща и се събират в точка " + (w === "front" ? "вътре в окото, преди ретината." : w === "back" ? "зад ретината (продължени с пунктир)." : "точно върху ретината."); };
  var equil = (function () {
    var s = pa("ln", "M10 100 Q60 170 110 100") + ci("ln f-acc", 60, 124, 11) + pa("ln", "M130 150 Q180 60 230 150") + ci("ln f-acc", 180, 94, 11) + pa("ln", "M250 134 H350") + ci("ln f-acc", 300, 123, 11);
    return svg(360, 200, s + bad(1, 60, 180) + bad(2, 180, 180) + bad(3, 300, 180));
  })();
  var equilAlt = "Три топчета. 1 е на дъното на вдлъбнатина. 2 е на върха на изпъкналост. 3 е върху хоризонтална плоскост.";
  var otto = (function () {
    var s = "";
    // [ниво на буталото, посока, отворен ляв клапан (смес), отворен десен клапан (газове), искра]
    [[118, 1, 1, 0, 0], [96, -1, 0, 0, 0], [112, 1, 0, 0, 1], [100, -1, 0, 1, 0]].forEach(function (p, i) {
      var x = 12 + i * 88, y = p[0];
      s += pa("ln w3", "M" + x + " 160 V60 M" + (x + 66) + " 60 V160 M" + x + " 60 H" + (x + 8) + " M" + (x + 24) + " 60 H" + (x + 42) + " M" + (x + 58) + " 60 H" + (x + 66)) + ln("ln", x + 33, 48, x + 33, 66);
      s += p[2] ? ln("ln w4", x + 8, 74, x + 24, 74) + ar("ln-sky", x + 16, 36, x + 16, 68) : ln("ln w4", x + 7, 60, x + 25, 60);
      s += p[3] ? ln("ln w4", x + 42, 74, x + 58, 74) + ar("ln-acc", x + 50, 68, x + 50, 34) : ln("ln w4", x + 41, 60, x + 59, 60);
      if (p[4]) s += pa("ln-acc", "M" + (x + 33) + " 70 l-6 10 h12 l-6 10");
      s += re("ln f-line", x + 2, y, 62, 18) + (p[1] > 0 ? ar("ln", x + 33, y + 22, x + 33, y + 44) : ar("ln", x + 33, y + 46, x + 33, y + 22)) + bad(i + 1, x + 33, 184);
    });
    return svg(360, 200, s);
  })();
  var ottoAlt = "Четири рисунки на цилиндър с бутало и два клапана. 1: левият клапан е отворен, през него влиза смес, буталото слиза. 2: двата клапана са затворени, буталото се качва. 3: двата клапана са затворени, свещта дава искра, буталото слиза. 4: десният клапан е отворен, през него излизат газове, буталото се качва.";
  var waves2 = (function () {
    var s = "", i, pts = []; for (i = 0; i <= 120; i++) pts.push([40 + i * 2.2, 50 - 22 * Math.sin(i / 120 * 6 * Math.PI)]); s += poly("ln-acc", pts) + ar("ln", 320, 50, 350, 50) + ar("ln-sky", 88, 50, 88, 22) + ar("ln-sky", 88, 50, 88, 80);
    for (i = 0; i <= 44; i++) { var u = i / 44, x = 40 + 264 * u + 11 * Math.sin(u * 6 * Math.PI); s += ln("ln w1", x, 120, x, 156); } s += ar("ln", 320, 138, 350, 138) + ar("ln-sky", 150, 172, 178, 172) + ar("ln-sky", 150, 172, 122, 172);
    return svg(360, 186, s + bad(1, 18, 50) + bad(2, 18, 138));
  })();
  var waves2Alt = "Две вълни, които се движат надясно. Вълна 1 е с гребени и падини, частиците ѝ се движат нагоре и надолу. Вълна 2 е от сгъстявания и разреждания, частиците ѝ се движат наляво и надясно.";
  var spectrum = (function () { var s = "", i; for (i = 0; i < 7; i++) s += re("ln f-white", 8 + i * 49, 60, 49, 44) + bad(i + 1, 32 + i * 49, 82); return svg(360, 160, s + tx(32, 48, "радио") + tx(327, 48, "гама") + ar("ln", 20, 130, 340, 130) + tx(180, 150, "честотата расте →")); })();
  var spectrumAlt = "Електромагнитният спектър, разделен на 7 части по растяща честота. Част 1, най-вляво, е радиовълните. Част 7, най-вдясно, е гама-лъчите. Частите от 2 до 6 са без надпис.";
  function field(sign) { var s = "", i, a; for (i = 0; i < 8; i++) { a = i * 45 * D; s += sign > 0 ? ar("ln-sky", 120 + 20 * Math.cos(a), 95 + 20 * Math.sin(a), 120 + 78 * Math.cos(a), 95 + 78 * Math.sin(a)) : ar("ln-sky", 120 + 78 * Math.cos(a), 95 + 78 * Math.sin(a), 120 + 20 * Math.cos(a), 95 + 20 * Math.sin(a)); } s += ci("ln f-white", 120, 95, 17) + tx(120, 101, "?", "t-m t-b"); return svg(240, 190, s); }

  K.registerTasks({
    "physics.electricity.circuit": [
      cho(null, "Кой номер отбелязва източника на ток?", "1", ["2", "3", "4"], schemeAlt, scheme, ["Източникът е батерията.", "Нейният знак е дълга и къса черта."], "Дългата и късата черта (1) са знакът за батерия – източникът на ток."),
      cho(null, "Какъв уред е на мястото с номер 4?", "волтметър", ["амперметър", "ключ", "батерия"], schemeAlt, scheme, ["Виж дали уредът е на общия проводник, или на отделен клон до лампата.", "Успоредно се свързва уредът, който мери напрежение."], "Уред 4 е свързан успоредно на лампата. Така се свързва волтметърът."),
      cho(null, "Какво мери уредът с номер 5?", "силата на тока", ["напрежението на лампата", "съпротивлението на проводника", "мощността на батерията"], schemeAlt, scheme, ["Уредът е на общия проводник, последователно с лампата.", "Последователно се свързва амперметърът."], "Уред 5 е свързан последователно – това е амперметър. Той мери силата на тока."),
      cho(null, "Свети ли лампата с номер 3?", "не, защото ключът е отворен", ["да, защото има батерия", "да, защото веригата е затворена", "не, защото няма батерия"], schemeAlt, scheme, ["Ток тече само в затворена верига.", "Виж елемента с номер 2."], "Ключът (2) е отворен и веригата е прекъсната. Лампата не свети.")
    ],
    "physics.light.colors": [
      cho(null, "Какъв цвят е лъч 2?", "виолетов", ["червен", "зелен", "жълт"], prismAlt, prism, ["Различните цветове се пречупват различно.", "Лъч 2 е отклонен най-много към основата на призмата. Кой цвят се пречупва най-силно?"], "Виолетовата светлина се пречупва най-силно, затова е най-долу – лъч 2."),
      cho(null, "Какъв цвят е лъч 1?", "червен", ["виолетов", "син", "зелен"], prismAlt, prism, ["Лъч 1 е отклонен най-малко.", "Кой цвят се пречупва най-слабо?"], "Червената светлина се пречупва най-слабо – това е лъч 1.")
    ],
    "physics.light.eye": [
      cho(null, "Какъв недостатък на зрението е показан?", "късогледство", ["далекогледство", "няма недостатък"], eyeAlt("front"), eye("front"), ["Виж къде се събират лъчите: преди ретината, върху нея или зад нея.", "При този недостатък човек не вижда ясно далечните предмети."], "Лъчите се събират пред ретината. Това е късогледство."),
      cho(null, "Какви очила помагат на това око?", "със събирателни лещи (+)", ["с разсейвателни лещи (−)", "с обикновени стъкла", "не са нужни очила"], eyeAlt("back"), eye("back"), ["Лъчите се събират зад ретината.", "Очилата трябва да помогнат на лъчите да се съберат по-рано."], "Образът е зад ретината – това е далекогледство. Събирателните лещи събират лъчите по-рано."),
      cho(null, "Как вижда това око далечните предмети?", "ясно", ["размазано, защото образът е пред ретината", "размазано, защото образът е зад ретината"], eyeAlt("ok"), eye("ok"), ["Успоредните лъчи идват от далечен предмет.", "Виж къде се събират спрямо ретината."], "Лъчите се събират точно върху ретината, затова образът е ясен.")
    ],
    "physics.statics.center-of-gravity": [
      cho(null, "Кое топче е в устойчиво равновесие?", "1", ["2", "3"], equilAlt, equil, ["Побутни мислено всяко топче малко встрани.", "Кое ще се върне на мястото си?"], "Топче 1 е на дъното на вдлъбнатината. Ако го побутнем, то се връща – равновесието е устойчиво."),
      cho(null, "Какво е равновесието на топче 2?", "неустойчиво", ["устойчиво", "безразлично"], equilAlt, equil, ["Топчето е на върха.", "Какво ще стане, ако го побутнем съвсем малко?"], "При малко отклонение топче 2 се търкулва надолу. Равновесието му е неустойчиво."),
      cho(null, "Кое топче остава в равновесие там, където го преместим?", "3", ["1", "2"], equilAlt, equil, ["Побутни мислено всяко топче малко встрани.", "Потърси мястото, където височината не се променя."], "На хоризонталната плоскост топче 3 е в равновесие навсякъде. Това е безразлично равновесие.")
    ],
    "physics.engines.otto": [
      cho(null, "Кой такт е работният ход?", "3", ["1", "2", "4"], ottoAlt, otto, ["При работния ход газовете бутат буталото надолу.", "Сместа първо трябва да се запали. Къде има искра?"], "На рисунка 3 искрата запалва сместа и газовете бутат буталото надолу. Това е работният ход."),
      cho(null, "Кой такт е показан на рисунка 4?", "изпускане", ["всмукване", "сгъстяване", "работен ход"], ottoAlt, otto, ["Буталото се качва.", "Виж десния клапан: отворен ли е и накъде сочи стрелката?"], "Буталото се качва и изтласква газовете през отворения клапан – това е изпускането."),
      cho(null, "Какво става на рисунка 2?", "сместа се сгъстява", ["влиза нова смес", "газовете излизат навън", "сместа изгаря"], ottoAlt, otto, ["Двата клапана са затворени.", "Буталото се качва. Какво става с обема на сместа?"], "Клапаните са затворени, а буталото се качва. Обемът намалява – сместа се сгъстява.")
    ],
    "physics.waves.basics": [
      cho(null, "Коя вълна е напречна?", "1", ["2", "и двете", "нито една"], waves2Alt, waves2, ["При напречната вълна частиците трептят перпендикулярно на посоката на вълната.", "Вълните се движат надясно. Къде малките стрелки сочат нагоре и надолу?"], "При вълна 1 частиците се движат нагоре и надолу, а вълната – надясно. Тя е напречна."),
      cho(null, "На коя рисунка вълната е като звука във въздуха?", "на рисунка 2", ["на рисунка 1", "и на двете", "на нито една"], waves2Alt, waves2, ["Звукът във въздуха е надлъжна вълна.", "Той е редуване на сгъстявания и разреждания."], "Звукът във въздуха е надлъжна вълна от сгъстявания и разреждания – като вълна 2.")
    ],
    "physics.emwaves.spectrum": [
      cho(null, "Кой номер е видимата светлина?", "4", ["2", "3", "5"], spectrumAlt, spectrum, ["Редът по растяща честота е: радио, микровълни, инфрачервени, …", "Веднага след инфрачервените лъчи идва видимата светлина."], "Редът е: радиовълни (1), микровълни (2), инфрачервени (3), видима светлина (4), ултравиолетови (5), рентгенови (6), гама (7)."),
      cho(null, "Какви лъчи са отбелязани с 6?", "рентгенови", ["ултравиолетови", "инфрачервени", "микровълни"], spectrumAlt, spectrum, ["Те са точно преди гама-лъчите.", "С тях се правят снимки на кости."], "По растяща честота редът е: радиовълни, микровълни, инфрачервени, видима светлина, ултравиолетови, рентгенови, гама. Шестото място, точно преди гама-лъчите, е на рентгеновите."),
      cho(null, "Кой номер са лъчите от дистанционното и от топлия радиатор?", "3", ["2", "5", "6"], spectrumAlt, spectrum, ["Това са инфрачервените лъчи.", "Честотата им е малко по-малка от тази на видимата светлина."], "Инфрачервените лъчи са точно преди видимата светлина – номер 3.")
    ],
    "physics.efield.intensity": [
      cho(null, "Какъв е зарядът с въпросителната?", "положителен", ["отрицателен", "няма заряд"], "Силовите линии са прави, които излизат от заряда навън във всички посоки.", field(1), ["Виж накъде сочат стрелките: навън или навътре.", "Силовите линии излизат от положителните и влизат в отрицателните заряди."], "Линиите излизат от заряда, значи той е положителен."),
      cho(null, "Какъв е зарядът с въпросителната?", "отрицателен", ["положителен", "няма заряд"], "Силовите линии са прави, които влизат към заряда от всички посоки.", field(-1), ["Виж накъде сочат стрелките: навън или навътре.", "Силовите линии излизат от положителните и влизат в отрицателните заряди."], "Линиите влизат в заряда, значи той е отрицателен.")
    ]
  });
})(window.KOREN);
