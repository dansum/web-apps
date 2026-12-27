/* Корен – Математика, 1.–7. клас. Собственик: агент Математика 1–7.
   Дърво на знанието: раздели, умения, уроци, статични задачи и генератори.
   Генераторите получават rng() → [0,1) от ядрото (seeded) и връщат нова задача. */
(function (K) {
  "use strict";
  var S = "math";

  /* ---------- помощни функции за статичните задачи ---------- */
  function N(prompt, answer, hints, explanation, unit, tolerance) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tolerance != null) e.tolerance = tolerance;
    else if (answer % 1 !== 0) e.tolerance = 0.001;
    return e;
  }
  function C(prompt, choices, answer, hints, explanation) {
    return { type: "choice", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function M(prompt, choices, answer, hints, explanation) {
    return { type: "multi", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function T(prompt, answer, hints, explanation) {
    return { type: "text", prompt: prompt, answer: Array.isArray(answer) ? answer : [answer], hints: hints, explanation: explanation };
  }

  /* ---------- помощни функции за генераторите ---------- */
  function ri(rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); }
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function round(x, d) { var p = Math.pow(10, d == null ? 4 : d); return Math.round(x * p) / p; }
  /* число за показване: десетична запетая и знак „−“ */
  function fmt(x) { var s = String(round(x, 6)).replace(".", ","); return s.charAt(0) === "-" ? "−" + s.slice(1) : s; }
  /* отрицателно число в скоби, когато е след знак за действие */
  function par(x) { return x < 0 ? "(" + fmt(x) + ")" : fmt(x); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  function factorize(n) {
    var f = [], d = 2;
    while (n > 1) { while (n % d === 0) { f.push(d); n /= d; } d++; }
    return f.length ? f.join(" · ") : "1";
  }
  /* несъкратима дроб като текст */
  function fr(n, d) {
    var g = gcd(n, d) || 1; n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    return d === 1 ? String(n) : n + "/" + d;
  }
  /* задача с избор: верният отговор + различни грешни, разбъркани */
  function choiceEx(rng, prompt, correct, wrong, hints, explanation) {
    var opts = [String(correct)];
    for (var i = 0; i < wrong.length && opts.length < 4; i++) {
      var w = String(wrong[i]);
      if (opts.indexOf(w) < 0) opts.push(w);
    }
    var sh = shuffle(rng, opts);
    return { type: "choice", prompt: prompt, choices: sh, answer: sh.indexOf(String(correct)), hints: hints, explanation: explanation };
  }
  /* грешни дроби с различна стойност от верната */
  function fracWrong(n, d, cands) {
    var out = [], v = n / d;
    cands.forEach(function (c) {
      if (c[1] === 0 || c[0] <= 0 || c[1] <= 0) return;
      if (Math.abs(c[0] / c[1] - v) < 1e-9 || c[0] % c[1] === 0) return;
      var s = fr(c[0], c[1]);
      if (out.indexOf(s) < 0) out.push(s);
    });
    return out;
  }
  function num(prompt, answer, hints, explanation, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol;
    return e;
  }

  /* число + съществително в правилно число: pl(1, "единица", "единици") → „1 единица“ */
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ---------- помощни функции за обясненията ---------- */
  // броене напред или назад (1. клас)
  function countWhy(a, b, up) {
    var o = [], i;
    for (i = 1; i <= b; i++) o.push(up ? a + i : a - i);
    return b ? "Броим " + b + " " + (up ? "напред" : "назад") + " от " + a + ": " + o.join(", ") + "." : "С 0 числото не се променя. Остава " + a + ".";
  }
  // 436 → [400, 30, 6]
  function digitParts(n) { return String(n).split("").map(function (d, i, s) { return +d * Math.pow(10, s.length - 1 - i); }).filter(Boolean); }
  // мерки: 1 едра мярка = k дребни
  function toSmall(n, big1, k, small) { return big1 + " е " + k + " " + small + ". " + n + " · " + k + " = " + n * k + " " + small + "."; }
  // „ = 1/2“, когато дробта n/d се съкращава

  K.registerSubject({ id: "math", name: "Математика", color: "#2E7D32", icon: "➗" });

  /* Раздели = теми от учебните програми по математика за 1.–7. клас (МОН, 2026). order = клас · 10 + № на темата. */
  var UNITS = [
    { id: "math.g1.to5", grade: 1, t: 1, title: "Числата от 0 до 5. Събиране и изваждане до 5" },
    { id: "math.g1.to10", grade: 1, t: 2, title: "Числата от 6 до 10. Събиране и изваждане до 10" },
    { id: "math.g1.to20", grade: 1, t: 3, title: "Числата от 11 до 20" },
    { id: "math.g1.add20", grade: 1, t: 4, title: "Събиране и изваждане до 20 без преминаване" },
    { id: "math.g1.add20-carry", grade: 1, t: 5, title: "Събиране и изваждане до 20 с преминаване" },
    { id: "math.g2.to100", grade: 2, t: 1, title: "Числата до 100" },
    { id: "math.g2.add100", grade: 2, t: 2, title: "Събиране и изваждане до 100 без преминаване" },
    { id: "math.g2.add100-carry", grade: 2, t: 3, title: "Събиране и изваждане до 100 с преминаване" },
    { id: "math.g2.multiplication", grade: 2, t: 4, title: "Таблично умножение и деление" },
    { id: "math.g3.to1000", grade: 3, t: 1, title: "Числата до 1000" },
    { id: "math.g3.add1000", grade: 3, t: 2, title: "Събиране и изваждане до 1000" },
    { id: "math.g3.add1000-carry", grade: 3, t: 3, title: "Събиране и изваждане с преминаване" },
    { id: "math.g3.multiply", grade: 3, t: 4, title: "Умножение с едноцифрено число" },
    { id: "math.g3.divide", grade: 3, t: 5, title: "Деление с едноцифрено число" },
    { id: "math.g4.big-numbers", grade: 4, t: 1, title: "Числата над 1000" },
    { id: "math.g4.add-sub", grade: 4, t: 2, title: "Събиране и изваждане на многоцифрени числа без преминаване" },
    { id: "math.g4.add-sub-carry", grade: 4, t: 3, title: "Събиране и изваждане на многоцифрени числа с преминаване" },
    { id: "math.g4.multiply", grade: 4, t: 4, title: "Умножение на многоцифрено число с едноцифрено" },
    { id: "math.g4.divide", grade: 4, t: 5, title: "Деление на многоцифрено число с едноцифрено" },
    { id: "math.g5.divisibility", grade: 5, t: 1, title: "Делимост" },
    { id: "math.g5.fractions", grade: 5, t: 2, title: "Обикновени дроби" },
    { id: "math.g5.decimals", grade: 5, t: 3, title: "Десетични дроби" },
    { id: "math.g5.geometry", grade: 5, t: 4, title: "Основни геометрични фигури" },
    { id: "math.g5.solids", grade: 5, t: 5, title: "Геометрични тела" },
    { id: "math.g5.reasoning", grade: 5, t: 6, title: "Логически знания" },
    { id: "math.g6.rational", grade: 6, t: 1, title: "Рационални числа" },
    { id: "math.g6.powers", grade: 6, t: 2, title: "Степенуване" },
    { id: "math.g6.equations", grade: 6, t: 3, title: "Уравнения" },
    { id: "math.g6.proportions", grade: 6, t: 4, title: "Пропорции" },
    { id: "math.g6.stats", grade: 6, t: 5, title: "Елементи от вероятности и статистика" },
    { id: "math.g6.geometry", grade: 6, t: 6, title: "Геометрични фигури и тела" },
    { id: "math.g7.expressions", grade: 7, t: 1, title: "Цели изрази" },
    { id: "math.g7.equations", grade: 7, t: 2, title: "Уравнения" },
    { id: "math.g7.geometry", grade: 7, t: 3, title: "Основни геометрични фигури" },
    { id: "math.g7.congruent", grade: 7, t: 4, title: "Еднакви триъгълници" },
    { id: "math.g7.inequalities", grade: 7, t: 5, title: "Неравенства" },
    { id: "math.g7.parallelogram", grade: 7, t: 6, title: "Успоредник" },
    { id: "math.g7.stats", grade: 7, t: 7, title: "Елементи от вероятности и статистика" }
  ];
  K.registerUnits(UNITS.map(function (u) {
    return { id: u.id, subject: S, title: u.title, grade: u.grade, order: u.grade * 10 + u.t };
  }));

  /* =================== ГЕНЕРАТОРИ =================== */
  var G = K.registerGenerator;

  /* --- числа --- */
  function compareWhy(a, b) {
    if (a === b) return "Цифрите на двете числа са еднакви.";
    var A = String(a), B = String(b), lo = Math.min(a, b), hi = Math.max(a, b), t = Math.floor(a / 10), u = Math.floor(b / 10);
    if (A.length !== B.length) return hi + " има повече цифри от " + lo + ".";
    if (a < 10) return "Когато броим, " + lo + " идва преди " + hi + ".";
    if (t !== u) return "Сравняваме десетиците. " + Math.max(t, u) + " е повече от " + Math.min(t, u) + ".";
    return "Десетиците са равни. Сравняваме единиците: " + hi % 10 + " е повече от " + lo % 10 + ".";
  }
  G("mathCompareNumbers", function (rng) {
    var max = pick(rng, [20, 100]);
    var a = ri(rng, 1, max), b = rng() < 0.15 ? a : ri(rng, 1, max);
    var sign = a < b ? "<" : (a > b ? ">" : "=");
    return { type: "choice", prompt: "Кой знак е верен? " + a + " ? " + b, choices: ["<", ">", "="], answer: ["<", ">", "="].indexOf(sign),
      hints: ["Сравни първо броя на цифрите. После сравнявай цифрите отляво надясно.", "Кое число е по-далеч от нулата на числовата ос? То е по-голямото."],
      explanation: compareWhy(a, b) + " Затова " + a + " " + (sign === "=" ? sign : sign === "<" ? LT : GT) + " " + b + "." };
  });

  G("mathTensOnes", function (rng) {
    var t = ri(rng, 1, 9), u = ri(rng, 0, 9), n = t * 10 + u;
    if (rng() < 0.5) {
      var T1 = pl(t, "десетица", "десетици"), U1 = pl(u, "единица", "единици");
      return num("Кое число има " + T1 + " и " + U1 + "?", n,
        ["Всяка десетица е десет единици. Първо намери колко правят десетиците, после добави единиците.", u === 0 ? "Брой по десет: 10, 20, 30… Спри, когато кажеш толкова числа, колкото са десетиците." : T1 + (t === 1 ? " е " : " са ") + (t * 10) + ". " + (t * 10) + " и още " + U1 + " правят ?"],
        T1 + " и " + U1 + " = " + (t * 10) + " + " + u + " = " + n + ".");
    }
    var askT = rng() < 0.5;
    return num("Колко " + (askT ? "десетици" : "единици") + " има в числото " + n + "?", askT ? t : u,
      ["В двуцифреното число лявата цифра показва десетиците, а дясната – единиците.", "Числото " + n + " се пише с цифрите " + t + " и " + u + "."],
      n + " = " + pl(t, "десетица", "десетици") + " и " + pl(u, "единица", "единици") + ".");
  });

  G("mathPlaceValue1000", function (rng) {
    var h = ri(rng, 1, 9), t = ri(rng, 0, 9), u = ri(rng, 0, 9), n = h * 100 + t * 10 + u;
    var k = ri(rng, 0, 2);
    if (k === 0) {
      return num("Кое число има " + pl(h, "стотица", "стотици") + ", " + pl(t, "десетица", "десетици") + " и " + pl(u, "единица", "единици") + "?", n,
        ["Една стотица е 100, а една десетица е 10. Пресметни всяка част и ги събери.", pl(h, "стотица", "стотици") + " = " + (h * 100) + ", " + pl(t, "десетица", "десетици") + " = " + (t * 10) + ". Събери: " + (h * 100) + " + " + (t * 10) + " + " + u + "."],
        h * 100 + " + " + t * 10 + " + " + u + " = " + n + ".");
    }
    var names = ["стотиците", "десетиците", "единиците"], vals = [h, t, u], p = ri(rng, 0, 2);
    return num("Коя е цифрата на " + names[p] + " в числото " + n + "?", vals[p],
      ["В трицифреното число цифрите са (отляво надясно): стотици, десетици, единици.", "Числото " + n + " се пише с цифрите " + h + ", " + t + ", " + u + "."],
      "В " + n + ": стотици " + h + ", десетици " + t + ", единици " + u + ". Цифрата на " + names[p] + " е " + vals[p] + ".");
  });

  G("mathRounding", function (rng) {
    var n = ri(rng, 101, 9999), to = pick(rng, [10, 100]);
    if (n % to === 0) n += 3;
    var r = Math.round(n / to) * to, digit = to === 10 ? n % 10 : Math.floor(n / 10) % 10;
    return num("Закръгли " + n + " до " + (to === 10 ? "десетици" : "стотици") + ".", r,
      ["Виж цифрата вдясно от мястото, до което закръгляш: тук тя е " + digit + ".", digit >= 5 ? "Цифрата е 5 или повече – закръгляш нагоре." : "Цифрата е по-малка от 5 – закръгляш надолу."],
      n + " ≈ " + r + ", защото решаващата цифра е " + digit + (digit >= 5 ? " (≥ 5, нагоре)." : " (< 5, надолу)."));
  });

  /* --- събиране и изваждане --- */
  G("mathAddSub20", function (rng) {
    var a, b, h2;
    if (rng() < 0.5) {
      a = ri(rng, 1, 15); b = ri(rng, 1, 20 - a);
      h2 = (a < 10 && a + b > 10) ? "Допълни до 10: " + a + " + " + (10 - a) + " = 10. " + (b - (10 - a) === 1 ? "Остава още 1." : "Остават още " + (b - (10 - a)) + ".")
        : "Отговорът е между " + Math.max(0, a + b - 2) + " и " + Math.min(20, a + b + 2) + ".";
      var q20 = "Колко е " + a + " + " + b + "?"; if (a < 10 && b >= 10) { h2 = "Местата се разменят: " + b + " + " + a + "."; var sw = a; a = b; b = sw; }
      return num(q20, a + b, ["Започни от " + a + " и брой напред " + pl(b, "път", "пъти") + ".",h2], a >= 10 ? (a === 10 ? "Десет и още " + b + " са " + (a + b) + "." : "Събираме единиците: " + (a - 10) + " + " + b + " = " + (a - 10 + b) + ". С десетицата стават " + (a + b) + ".") : a + b > 10 ? "Допълваме до 10: " + a + " + " + (10 - a) + " = 10. После добавяме останалите " + (a + b - 10) + ": 10 + " + (a + b - 10) + " = " + (a + b) + "." : countWhy(a, b, true));
    }
    a = ri(rng, 5, 20); b = ri(rng, 1, a);
    h2 = (a > 10 && a - b < 10) ? "Първо извади до 10: " + a + " − " + (a - 10) + " = 10. После извади още " + (b - (a - 10)) + "."
      : "Провери със събиране: ? + " + b + " = " + a + ".";
    return num("Колко е " + a + " − " + b + "?", a - b, ["Започни от " + a + " и брой назад " + pl(b, "път", "пъти") + ".", h2], a + " − " + b + " = " + (a - b) + ", защото " + (a - b) + " + " + b + " = " + a + ".");
  });

  G("mathAddSub100", function (rng) {
    var a, b;
    if (rng() < 0.5) {
      a = ri(rng, 10, 89); b = ri(rng, 2, 99 - a);
      var ta = a - a % 10, tb = b - b % 10;
      return num("Колко е " + a + " + " + b + "?", a + b,
        ["Събери поотделно десетиците и единиците.", "Десетици: " + ta + " + " + tb + " = " + (ta + tb) + ". Единици: " + (a % 10) + " + " + (b % 10) + " = " + (a % 10 + b % 10) + ". Сега събери двата резултата."],
        a + " + " + b + " = " + (a === ta + tb && b === a % 10 + b % 10 ? "" : (ta + tb) + " + " + (a % 10 + b % 10) + " = ") + (a + b) + ".");
    }
    a = ri(rng, 20, 99); b = ri(rng, 11, a - 1);
    var tb2 = b - b % 10, step = a - tb2;
    return num("Колко е " + a + " − " + b + "?", a - b,
      ["Извади първо десетиците, после единиците.", a + " − " + tb2 + " = " + step + ". После " + step + " − " + (b % 10) + " = ?"],
      a + " − " + b + " = " + (a - b) + ". Проверка: " + (a - b) + " + " + b + " = " + a + ".");
  });

  G("mathBigAddSub", function (rng) {
    var a, b;
    if (rng() < 0.5) {
      a = ri(rng, 1000, 59999); b = ri(rng, 1000, 39999);
      return num("Пресметни писмено: " + big(a) + " + " + big(b), a + b,
        ["Подреди числата едно под друго: единици под единици, десетици под десетици.", "Събирай отдясно наляво. Когато сборът в колонка е 10 или повече, пиши единиците и пренеси 1 в следващата колонка."],
        "Хилядите са " + big(a - a % 1000) + " + " + big(b - b % 1000) + " = " + big(a - a % 1000 + b - b % 1000) + ". Останалото е " + a % 1000 + " + " + b % 1000 + " = " + (a % 1000 + b % 1000) + ". Общо: " + big(a + b) + ".");
    }
    a = ri(rng, 5000, 99999); b = ri(rng, 1000, a - 1);
    return num("Пресметни писмено: " + big(a) + " − " + big(b), a - b,
      ["Подреди числата едно под друго: умаляемото горе, умалителят долу.", "Изваждай отдясно наляво. Ако горната цифра е по-малка, „заеми“ 1 от съседната колонка вляво."],
      "Изваждаме на части. Хилядите: " + big(a) + " − " + big(b - b % 1000) + " = " + big(a - b + b % 1000) + "." + (b % 1000 ? " После останалите " + b % 1000 + ": " + big(a - b + b % 1000) + " − " + b % 1000 + " = " + big(a - b) + "." : "") + " Проверка: " + big(a - b) + " + " + big(b) + " = " + big(a) + ".");
  });

  /* --- умножение и деление --- */
  G("mathMultTable", function (rng) {
    var a = ri(rng, 2, 10), b = ri(rng, 1, 10), p = a * b;
    if (rng() < 0.3) {
      return num("Кое число липсва? " + a + " · ? = " + p, b,
        ["Търсиш колко пъти по " + a + " прави " + p + ".", b === 1 ? "Второто число е същото като първото. Кое число не променя другото при умножение?" : "Казвай таблицата на " + a + ": " + a + (b > 2 ? ", " + 2 * a : "") + (b > 3 ? ", " + 3 * a : "") + "… Спри на " + p + ". Колко числа каза?"],
        a + " · " + b + " = " + p + ", значи липсва " + b + ".");
    }
    var h2 = b > 1 ? a + " · " + (b - 1) + " = " + (a * (b - 1)) + ". Добави още " + a + "." : "Всяко число, умножено по 1, си остава същото.";
    return num("Колко е " + a + " · " + b + "?", p,
      [a + " · " + b + " значи " + a + " пъти по " + b + (a === b ? "." : ". Същото е и " + pl(b, "път", "пъти") + " по " + a + "."), h2],
      b > 1 ? a + " · " + (b - 1) + " = " + a * (b - 1) + ". Още веднъж по " + a + ": " + a * (b - 1) + " + " + a + " = " + p + "." : "Числото, взето 1 път, си остава същото: " + a + " · 1 = " + a + ".");
  });

  G("mathDivision", function (rng) {
    var b = ri(rng, 2, 10), q = ri(rng, 1, 10), a = b * q;
    if (rng() < 0.35) {
      if (q < 2) { q = 2; a = b * q; }   // отговор поне 2: „по 2 бонбона“
      return num(a + " бонбона се разделят поравно между " + b + " деца. По колко бонбона получава всяко дете?", q,
        ["Делим " + a + " на " + b + " равни части.", "Кое число, умножено по " + b + ", дава " + a + "?"],
        a + " : " + b + " = " + q + ", защото " + q + " · " + b + " = " + a + ".", "бонбона");
    }
    return num("Колко е " + a + " : " + b + "?", q,
      ["Делението е обратно на умножението: " + b + " · ? = " + a + ".", "Казвай таблицата на " + b + ", докато стигнеш " + a + ". Колко стъпки направи?"],
      a + " : " + b + " = " + q + ", защото " + q + " · " + b + " = " + a + ".");
  });

  G("mathDivRemainder", function (rng) {
    var d = ri(rng, 2, 9), q = ri(rng, 1, 10), r = ri(rng, 1, d - 1), a = d * q + r;
    var askR = rng() < 0.5;
    return num("Раздели " + a + " на " + d + ". " + (askR ? "Колко е остатъкът?" : "Колко е частното (без остатъка)?"), askR ? r : q,
      ["Намери най-голямото число от таблицата на " + d + ", което не е по-голямо от " + a + ".", askR ? d + " · " + q + " = " + (d * q) + ". До " + a + " остават " + a + " − " + (d * q) + "." : q === 1 ? d + " · 2 = " + (d * 2) + " вече е повече от " + a + "." : d + " · " + (q - 1) + " = " + (d * (q - 1)) + ". Побира ли се още едно " + d + " до " + a + "?"],
      a + " : " + d + " = " + q + " (остатък " + r + "), защото " + d + " · " + q + " + " + r + " = " + a + ". Остатъкът винаги е по-малък от делителя.");
  });

  G("mathOrderOps", function (rng) {
    var k = ri(rng, 0, 4), a, b, c, d, v, p, h2;
    if (k === 0) { a = ri(rng, 2, 30); b = ri(rng, 2, 9); c = ri(rng, 2, 9); v = a + b * c; p = a + " + " + b + " · " + c; h2 = b + " · " + c + " = " + (b * c) + ". После " + a + " + " + (b * c) + "."; }
    else if (k === 1) { a = ri(rng, 2, 9); b = ri(rng, 2, 9); c = ri(rng, 1, a * b); v = a * b - c; p = a + " · " + b + " − " + c; h2 = a + " · " + b + " = " + (a * b) + ". После " + (a * b) + " − " + c + "."; }
    else if (k === 2) { a = ri(rng, 2, 9); b = ri(rng, 1, 9); c = ri(rng, 2, 9); v = (a + b) * c; p = "(" + a + " + " + b + ") · " + c; h2 = "В скобите: " + a + " + " + b + " = " + (a + b) + ". После " + (a + b) + " · " + c + "."; }
    else if (k === 3) { c = ri(rng, 2, 9); d = ri(rng, 2, 9); b = c * d; a = ri(rng, d, 60); v = a - b / c; p = a + " − " + b + " : " + c; h2 = b + " : " + c + " = " + d + ". После " + a + " − " + d + "."; }
    else { a = ri(rng, 2, 9); b = ri(rng, 2, 9); c = ri(rng, 2, 9); d = ri(rng, 2, 9); v = a * b + c * d; p = a + " · " + b + " + " + c + " · " + d; h2 = a + " · " + b + " = " + (a * b) + " и " + c + " · " + d + " = " + (c * d) + ". После ги събери."; }
    return num("Пресметни: " + p, v,
      ["Ред на действията: първо скобите, после умножение и деление, накрая събиране и изваждане.", h2],
      (k === 0 ? "Умножението е преди събирането: " + b + " · " + c + " = " + b * c + ". После " + a + " + " + b * c
        : k === 1 ? "Умножението е преди изваждането: " + a + " · " + b + " = " + a * b + ". После " + a * b + " − " + c
        : k === 2 ? "Скобите са първи: " + a + " + " + b + " = " + (a + b) + ". После " + (a + b) + " · " + c
        : k === 3 ? "Делението е преди изваждането: " + b + " : " + c + " = " + d + ". После " + a + " − " + d
        : "Двете умножения са преди събирането: " + a + " · " + b + " = " + a * b + " и " + c + " · " + d + " = " + c * d + ". После " + a * b + " + " + c * d) + " = " + v + ".");
  });

  G("mathBigMultiply", function (rng) {
    var a, b;
    if (rng() < 0.6) {
      a = ri(rng, 102, 999); b = ri(rng, 2, 9);
      var h = Math.floor(a / 100) * 100, t = Math.floor(a / 10) % 10 * 10, u = a % 10;
      var ps = [h, t, u].filter(Boolean);   // без нулевите събираеми
      if (ps.length === 1) return num("Пресметни: " + a + " · " + b, a * b,
        ["Умножи първо стотиците: " + (a / 100) + " · " + b + ".", "Допиши двете нули накрая."],
        (a / 100) + " · " + b + " = " + (a / 100 * b) + ", значи " + a + " · " + b + " = " + (a * b) + ".");
      return num("Пресметни: " + a + " · " + b, a * b,
        ["Разложи " + a + " = " + ps.join(" + ") + " и умножи всяко събираемо по " + b + ".", ps.map(function (x) { return x + " · " + b + " = " + (x * b); }).join(", ") + ". Събери ги."],
        a + " · " + b + " = " + ps.map(function (x) { return x * b; }).join(" + ") + " = " + (a * b) + ".");
    }
    a = ri(rng, 12, 99); b = ri(rng, 12, 99);
    var bt = Math.floor(b / 10) * 10, bu = b % 10;
    if (bu === 0) return num("Пресметни: " + a + " · " + b, a * b,
      ["Умножи първо по " + (b / 10) + ", а после по 10.", a + " · " + (b / 10) + " = " + (a * b / 10) + ". Допиши една нула."],
      a + " · " + (b / 10) + " = " + (a * b / 10) + ", значи " + a + " · " + b + " = " + (a * b) + ".");
    return num("Пресметни: " + a + " · " + b, a * b,
      ["Разложи втория множител: " + b + " = " + bt + " + " + bu + ".", a + " · " + bt + " = " + (a * bt) + " и " + a + " · " + bu + " = " + (a * bu) + ". Събери двете произведения."],
      a + " · " + b + " = " + (a * bt) + " + " + (a * bu) + " = " + (a * b) + ".");
  });

  G("mathBigDivide", function (rng) {
    var d = ri(rng, 2, 9), q = ri(rng, 12, 400), a = d * q, step = q >= 100 ? 100 : 10, lo = Math.floor(q / step) * step;
    return num("Пресметни: " + a + " : " + d, q,
      ["Дели отляво надясно: започни с толкова от първите цифри, че да се получи число, не по-малко от " + d + ".", lo === q ? "Раздели " + (a / step) + " на " + d + " и допиши " + (step === 100 ? "двете нули." : "нулата.") : d + " · " + lo + " = " + (d * lo) + ". Раздели на " + d + " и останалото: " + a + " − " + (d * lo) + "."],
      lo === q ? (a / step) + " : " + d + " = " + (q / step) + ", затова " + a + " : " + d + " = " + q + ". Проверка: " + q + " · " + d + " = " + a + "." : "Делим на части: " + d * lo + " : " + d + " = " + lo + " и " + (a - d * lo) + " : " + d + " = " + (q - lo) + ". Общо " + lo + " + " + (q - lo) + " = " + q + ". Проверка: " + q + " · " + d + " = " + a + ".");
  });

  G("mathDivisibility", function (rng) {
    var n = ri(rng, 12, 999) * pick(rng, [2, 3, 5, 9, 10]);
    var ds = [2, 3, 5, 9, 10], ans = [], s = String(n).split("").reduce(function (x, y) { return x + Number(y); }, 0);
    ds.forEach(function (d, i) { if (n % d === 0) ans.push(i); });
    return { type: "multi", prompt: "На кои от тези числа се дели " + n + "? Избери всички верни.", choices: ["на 2", "на 3", "на 5", "на 9", "на 10"], answer: ans,
      hints: ["На 2 – ако последната цифра е четна; на 5 – ако е 0 или 5; на 10 – ако е 0.", "На 3 и на 9 гледай сбора от цифрите. Тук той е " + s + "."],
      explanation: "Последната цифра е " + n % 10 + ", затова " + (n % 10 === 0 ? "се дели на 2, 5 и 10" : n % 10 === 5 ? "се дели на 5, но не на 2 и 10" : n % 2 === 0 ? "се дели на 2, но не на 5 и 10" : "не се дели на 2, 5 и 10") + ". Сборът от цифрите е " + s + ", затова " + (s % 9 === 0 ? "се дели на 3 и на 9" : s % 3 === 0 ? "се дели на 3, но не на 9" : "не се дели на 3 и 9") + "." };
  });

  G("mathGcdLcm", function (rng) {
    var g = ri(rng, 2, 8), m = ri(rng, 1, 7), n = ri(rng, 2, 9);
    while (n === m || gcd(m, n) !== 1) n = ri(rng, 2, 9);
    var a = g * m, b = g * n, askG = rng() < 0.5, L = lcm(a, b);
    return num((askG ? "Намери НОД(" : "Намери НОК(") + a + ", " + b + ").", askG ? g : L,
      ["Разложи на прости множители: " + a + " = " + factorize(a) + ", " + b + " = " + factorize(b) + ".",
        askG ? "НОД е произведението на общите множители (взети толкова пъти, колкото се срещат и в двете)." : "НОК е най-малкото число, което се дели и на " + a + ", и на " + b + ". Пробвай кратните на " + Math.max(a, b) + "."],
      askG ? a + " = " + g + " · " + m + ", а " + b + " = " + g + " · " + n + ". Числата " + m + " и " + n + " нямат общ делител, по-голям от 1, затова най-големият общ делител е " + g + "."
        : L === Math.max(a, b) ? L + " се дели и на " + Math.min(a, b) + ", и на себе си. По-малко общо кратно няма, затова НОК е " + L + "."
        : "Вземаме кратните на по-голямото число: " + Array.apply(null, { length: L / Math.max(a, b) }).map(function (_, i) { return Math.max(a, b) * (i + 1); }).join(", ") + ". " + L + " е първото, което се дели и на " + Math.min(a, b) + ".");
  });

  /* --- дроби --- */
  G("mathFractionOfNumber", function (rng) {
    var d = ri(rng, 2, 10), k = ri(rng, 1, d - 1);
    while (gcd(k, d) !== 1) k--;
    var w = d * ri(rng, 2, 12), one = w / d, v = one * k;
    var p = rng() < 0.5 ? "Колко е " + k + "/" + d + " от " + w + "?" : (w > 30 ? "В лагера има " : "В класа има ") + w + " ученици. " + k + "/" + d + " от тях са момичета. Колко са момичетата?";
    return num(p, v, k === 1 ? ["1/" + d + " от числото е числото, разделено на " + d + ".", w + " : " + d + " = ?"] : ["Първо намери 1/" + d + " от " + w + ": раздели " + w + " на " + d + ".", "1/" + d + " от " + w + " е " + one + ". Сега умножи по " + k + "."],
      (k === 1 ? "Знаменателят " + d + " показва на колко равни части делим. " : "") + "1/" + d + " от " + w + " е " + w + " : " + d + " = " + one + "." + (k === 1 ? "" : " " + k + "/" + d + " са " + k + " такива части: " + one + " · " + k + " = " + v + "."));
  });

  G("mathSimplifyFraction", function (rng) {
    var d = ri(rng, 2, 12), n = ri(rng, 1, d - 1);
    while (gcd(n, d) !== 1) n = ri(rng, 1, d - 1);
    var g = ri(rng, 2, 9), N0 = n * g, D0 = d * g;
    return choiceEx(rng, "Съкрати докрай дробта " + N0 + "/" + D0 + ".", n + "/" + d,
      fracWrong(n, d, [[n, d + 1], [n + 1, d], [N0 - g, D0], [n, d * 2 + 1], [n + 2, d + 1]]),
      ["Намери най-големия общ делител на " + N0 + " и " + D0 + ".", "НОД(" + N0 + ", " + D0 + ") = " + g + ". Раздели числителя и знаменателя на " + g + "."],
      N0 + "/" + D0 + " = " + n + "/" + d + " (делим на " + g + ").");
  });

  G("mathFracCompare", function (rng) {
    var b = ri(rng, 2, 12), d = ri(rng, 2, 12), a = ri(rng, 1, b - 1), c = ri(rng, 1, d - 1);
    if (a * d === b * c && a === c) c = c > 1 ? c - 1 : (d = d === 3 ? 4 : 3, 2);
    var L = lcm(b, d), x = a * L / b, y = c * L / d, sign = x < y ? "<" : (x > y ? ">" : "=");
    return { type: "choice", prompt: "Сравни дробите: " + a + "/" + b + " ? " + c + "/" + d, choices: ["<", ">", "="], answer: ["<", ">", "="].indexOf(sign),
      hints: b === d ? ["Знаменателите са равни.", "При равни знаменатели по-голяма е дробта с по-голям числител: сравни " + a + " и " + c + "."]
        : ["Приведи дробите към общ знаменател. Най-малкият общ знаменател е " + L + ".", a + "/" + b + " = " + x + "/" + L + ", а " + c + "/" + d + " = " + y + "/" + L + ". Сравни числителите."],
      explanation: b === d ? "Частите са еднакво големи, затова сравняваме колко са: " + a + " " + sign + " " + c + ", значи " + a + "/" + b + " " + sign + " " + c + "/" + d + "."
        : "Привеждаме към общ знаменател " + L + ": " + [b === L ? "" : a + "/" + b + " = " + x + "/" + L, d === L ? "" : c + "/" + d + " = " + y + "/" + L].filter(Boolean).join(" и ") + ". " + x + "/" + L + " " + sign + " " + y + "/" + L + ", значи " + a + "/" + b + " " + sign + " " + c + "/" + d + "." };
  });

  G("mathFracAddSub", function (rng) {
    var b = ri(rng, 2, 10), d = rng() < 0.4 ? b : ri(rng, 2, 10), a = ri(rng, 1, b - 1), c = ri(rng, 1, d - 1);
    var L = lcm(b, d), x = a * L / b, y = c * L / d, add = rng() < 0.5 || x === y;
    if (!add && x < y) { var t1 = a; a = c; c = t1; t1 = b; b = d; d = t1; t1 = x; x = y; y = t1; }
    var rn = add ? x + y : x - y, res = fr(rn, L), op = add ? " + " : " − ";
    var wrong = fracWrong(rn, L, [[add ? a + c : Math.abs(a - c), b + d], [rn + 1, L], [rn, L + 1], [add ? a + c : Math.abs(a - c), L], [rn + 2, L]]);
    return choiceEx(rng, "Пресметни и съкрати докрай: " + a + "/" + b + op + c + "/" + d, res, wrong,
      [b === d ? "Знаменателите са равни – " + (add ? "събери" : "извади") + " само числителите." : "Приведи към общ знаменател " + L + ".",
        (b === L ? "" : a + "/" + b + " = " + x + "/" + L + ". ") + (d === L ? "" : c + "/" + d + " = " + y + "/" + L + ". ") + "Числителят е " + x + op + y + ", а знаменателят остава " + L + ". Съкрати, ако може."],
      a + "/" + b + op + c + "/" + d + " = " + (b === L && d === L ? "" : x + "/" + L + op + y + "/" + L + " = ") + rn + "/" + L + (res !== rn + "/" + L ? " = " + res : "") + ".");
  });

  G("mathFracMulDiv", function (rng) {
    var b = ri(rng, 2, 10), d = ri(rng, 2, 10), a = ri(rng, 1, b - 1), c = ri(rng, 1, d - 1), mul = rng() < 0.5;
    while (gcd(a, b) !== 1) a--;
    while (gcd(c, d) !== 1) c--;
    var rn = mul ? a * c : a * d, rd = mul ? b * d : b * c, res = fr(rn, rd);
    var wrong = mul ? fracWrong(rn, rd, [[a * d, b * c], [a + c, b + d], [rn + 1, rd], [rn, rd + 1]])
      : fracWrong(rn, rd, [[a * c, b * d], [b * c, a * d], [rn + 1, rd], [rn, rd + 1]]);
    return choiceEx(rng, "Пресметни и съкрати докрай: " + a + "/" + b + (mul ? " · " : " : ") + c + "/" + d, res, wrong,
      [mul ? "Умножи числител по числител и знаменател по знаменател." : "Делението на дроб е умножение по обратната ѝ дроб: " + c + "/" + d + " → " + d + "/" + c + ".",
        "Числителят е " + a + " · " + (mul ? c : d) + ", а знаменателят – " + b + " · " + (mul ? d : c) + ". Съкрати, ако може."],
      (mul ? "Умножаваме числител по числител и знаменател по знаменател: " + a + "/" + b + " · " + c + "/" + d : "Вместо да делим на " + c + "/" + d + ", умножаваме по обратната дроб " + d + "/" + c + ": " + a + "/" + b + " · " + d + "/" + c) + " = " + rn + "/" + rd + "." + (res !== rn + "/" + rd ? " Съкращаваме на " + gcd(rn, rd) + ": " + res + "." : ""));
  });

  /* --- десетични дроби --- */
  // две различни десетични дроби под 10: първата разлика отляво надясно
  function decWhy(p, q) {
    var len = Math.max.apply(null, [p, q].map(function (x) { return (String(x).split(".")[1] || "").length; })), A = p.toFixed(len), B = q.toFixed(len), i = 0;
    while (A.charAt(i) === B.charAt(i)) i++;
    return (A.length !== String(p).length || B.length !== String(q).length ? "Допълваме с нули: " + A.replace(".", ",") + " и " + B.replace(".", ",") + ". " : "") + "Отляво надясно първата разлика е при " + ["целите", "", "десетите", "стотните", "хилядните"][i] + ": " + A.charAt(i) + " " + (p < q ? LT : GT) + " " + B.charAt(i) + ".";
  }
  G("mathDecimalsIntro", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) { var n = ri(rng, 1, 99), d = n < 10 && rng() < 0.5 ? 10 : 100; if (d === 10 && n > 9) d = 100;
      return num("Запиши " + n + "/" + d + " като десетична дроб.", n / d,
        [d === 10 ? "Знаменател 10 → една цифра след запетаята." : "Знаменател 100 → две цифри след запетаята.", d === 100 && n < 10 ? "Цифрата " + n + " е на мястото на стотните, затова пред нея има 0: 0,0…" : (n < 10 ? "Цифрата " + n + " отива" : "Цифрите " + n + " отиват") + " след запетаята."],
        (d === 10 ? "Десетите стоят на първото място след запетаята: " + n + "/10 = " + fmt(n / 10) + "." : "Стотните стоят на второто място след запетаята: " + n + "/100 = 0," + (n < 10 ? "0" : "") + n + (n % 10 ? "." : " = " + fmt(n / 100) + ".") + (n < 10 ? " Десети няма, затова там пишем 0." : "")), null, 0.0001); }
    if (k === 1) { var w = ri(rng, 0, 20), t = ri(rng, 1, 9), h = ri(rng, 0, 9), x = round(w + t / 10 + h / 100, 2);
      var askT = rng() < 0.5;
      return num("Коя е цифрата на " + (askT ? "десетите" : "стотните") + " в числото " + fmt(x) + "?", askT ? t : h,
        ["След запетаята първата цифра е за десетите, втората – за стотните.", "Числото " + fmt(x) + " има след запетаята цифрите " + t + " и " + h + "."],
        (h ? "" : fmt(x) + " е същото като " + fmt(x) + "0. ") + "Първата цифра след запетаята показва десетите, а втората – стотните. Десетите са " + t + ", а стотните – " + h + "."); }
    var p = ri(rng, 10, 99) / 100, q = round(p + pick(rng, [-1, 1]) * ri(rng, 1, 9) / 10 * (rng() < 0.5 ? 1 : 0.1), 3);
    if (q <= 0 || q === p) q = round(p + 0.05, 3);
    var sign = p < q ? "<" : ">";
    return { type: "choice", prompt: "Сравни: " + fmt(p) + " ? " + fmt(q), choices: ["<", ">", "="], answer: ["<", ">", "="].indexOf(sign),
      hints: ["Изравни броя на цифрите след запетаята, като допишеш нули.", "Сравни цифрите отляво надясно: първо цели, после десети, стотни, хилядни."],
      explanation: decWhy(p, q) + " Затова " + fmt(p) + " " + (p < q ? LT : GT) + " " + fmt(q) + "." };
  });

  function decSumWhy(a, b, add, v) {
    var len = Math.max.apply(null, [a, b].map(function (x) { return (String(x).split(".")[1] || "").length; })), p = Math.pow(10, len), w = len === 2 ? "стотни" : "десети";
    var A = Math.round(a * p), B = Math.round(b * p), op = add ? " + " : " − ", R = A + op + B + " = " + Math.round(v * p);
    if (!len) return "Двете числа са цели, затова смятаме направо: " + R + ".";
    return "Превръщаме числата в " + w + ": " + fmt(a) + " = " + A + " " + w + ", а " + fmt(b) + " = " + B + " " + w + ". " + R + " " + w + ", тоест " + fmt(v) + ".";
  }
  G("mathDecAddSub", function (rng) {
    var a = ri(rng, 11, 999) / 10, b = ri(rng, 11, 999) / 100, add = rng() < 0.5;
    if (!add && b > a) { var t = a; a = b; b = t; }
    var v = round(add ? a + b : a - b, 3);
    return num("Пресметни: " + fmt(a) + (add ? " + " : " − ") + fmt(b), v,
      ["Подреди числата така, че запетаите да са една под друга.", "Допиши нули отзад, за да имат двете числа еднакъв брой цифри след запетаята (напр. 3,5 = 3,50)."],
      decSumWhy(a, b, add, v), null, 0.001);
  });

  G("mathDecMulDiv", function (rng) {
    var k = ri(rng, 0, 3), A = ri(rng, 11, 999), a = A / 10, v, p, h1, h2, why;
    if (k === 0) { var m = ri(rng, 2, 9); v = round(A * m / 10, 3); p = fmt(a) + " · " + m; h1 = "Умножи както при естествените числа: " + A + " · " + m + " = " + (A * m) + "."; h2 = "Множителят " + fmt(a) + " има 1 цифра след запетаята – отдели 1 цифра в резултата.";
      why = "Умножаваме без запетая: " + A + " · " + m + " = " + A * m + ". " + fmt(a) + " е " + A + " десети, затова и отговорът е в десети: " + fmt(v) + ".";
      if (A % 10 === 0) { h1 = "Двата множителя са цели числа: " + a + " и " + m + "."; h2 = "Умножи ги направо."; why = "Двата множителя са цели числа, затова в отговора няма запетая: " + p + " = " + fmt(v) + "."; } }
    else if (k === 1) { var z = pick(rng, [10, 100, 1000]); v = round(A * z / 10, 3); p = fmt(a) + " · " + z; h1 = "При умножение по " + z + " запетаята се мести надясно с толкова позиции, колкото нули има."; h2 = "Премести запетаята надясно с " + pl(String(z).length - 1, "позиция", "позиции") + "."; why = "Умножаваме по " + z + ", затова числото става " + z + " пъти по-голямо. Запетаята се мести надясно с " + pl(String(z).length - 1, "място", "места") + ": " + (v >= 10000 ? big(v) : fmt(v)) + "."; }
    else if (k === 2) { var z2 = pick(rng, [10, 100]); v = round(A / 10 / z2, 5); p = fmt(a) + " : " + z2; h1 = "При деление на " + z2 + " запетаята се мести наляво."; h2 = "Премести запетаята наляво с " + pl(String(z2).length - 1, "позиция", "позиции") + "; допиши нули отпред, ако трябва."; why = "Делим на " + z2 + ", затова числото става " + z2 + " пъти по-малко. Запетаята се мести наляво с " + pl(String(z2).length - 1, "място", "места") + ": " + fmt(v) + "."; }
    else { var dv = ri(rng, 2, 9), q = ri(rng, 11, 199); while ((q * dv) % 10 === 0) q++; A = q * dv; a = A / 10; v = round(q / 10, 3); p = fmt(a) + " : " + dv; h1 = "Дели както при естествените числа: " + A + " : " + dv + " = " + q + "."; h2 = "Сложи запетаята в частното, когато стигнеш до запетаята в делимото – тук 1 цифра след нея."; why = "Делим без запетая: " + A + " : " + dv + " = " + q + ". " + fmt(a) + " е " + A + " десети, затова и отговорът е в десети: " + fmt(v) + "."; }
    return num("Пресметни: " + p, v, [h1, h2], why, null, 0.0001);
  });

  /* --- проценти --- */
  G("mathPercentOf", function (rng) {
    var p = pick(rng, [1, 5, 10, 15, 20, 25, 30, 40, 50, 60, 75]), step = 100 / gcd(p, 100), w = step * ri(rng, 1, Math.max(2, Math.floor(1000 / step / 2)));
    var v = w * p / 100;
    return num("Колко е " + p + "% от " + w + "?", v,
      [p + "% означава " + p + "/100, т.е. " + pl(p, "част", "части") + " от 100.", p === 1 ? w + " : 100 = ?" : "1% от " + w + " е " + fmt(w / 100) + ". Умножи по " + p + "."],
      p + "% от " + w + " = " + w + " · " + p + " : 100 = " + fmt(v) + ".");
  });

  G("mathPercentChange", function (rng) {
    var k = ri(rng, 0, 2), p = pick(rng, [10, 20, 25, 30, 40, 50]), w = pick(rng, [20, 40, 60, 80, 100, 120, 160, 200, 240, 300, 400]);
    var ch = w * p / 100;
    if (k === 0) return num("Яке струва " + w + " евро. Намаляват цената му с " + p + "%. Колко струва сега?", w - ch,
      [p + "% от " + w + " = " + fmt(ch) + " евро – с толкова намалява цената.", "Нова цена = " + w + " − " + fmt(ch) + "."],
      "Намалението е " + fmt(ch) + " евро; новата цена е " + w + " − " + fmt(ch) + " = " + fmt(w - ch) + " евро.", "евро", 0.01);
    if (k === 1) return num("Спестяванията на Ива са " + w + " евро. За един месец се увеличават с " + p + "%. Колко евро стават?", w + ch,
      [p + "% от " + w + " = " + fmt(ch) + ".", "Нова стойност = " + w + " + " + fmt(ch) + "."],
      w + " + " + fmt(ch) + " = " + fmt(w + ch) + " евро.", "евро", 0.01);
    return num("Колко процента е " + fmt(ch) + " от " + w + "?", p,
      ["Раздели частта на цялото: " + fmt(ch) + " : " + w + ".", "Получената дроб умножи по 100, за да я запишеш в проценти."],
      fmt(ch) + " : " + w + " = " + fmt(p / 100) + " = " + p + "%.", "%");
  });

  /* --- отношения и пропорции --- */
  G("mathRatio", function (rng) {
    var m = ri(rng, 1, 7), n = ri(rng, 1, 7);
    while (n === m || gcd(m, n) !== 1) n = ri(rng, 1, 7);
    var g = ri(rng, 2, 6), a = m * g, b = n * g;
    return choiceEx(rng, "В отбора има " + a + " момчета и " + b + " момичета. Какво е отношението на момчетата към момичетата (съкратено докрай)?",
      m + " : " + n, [n + " : " + m, a + " : " + (a + b), (m + 1) + " : " + n, m + " : " + (n + 1)],
      ["Отношението се записва в реда, в който е казано: момчета : момичета = " + a + " : " + b + ".", "Раздели двата члена на НОД(" + a + ", " + b + ") = " + g + "."],
      "Делим двете числа на най-големия им общ делител " + g + ": " + a + " : " + g + " = " + m + " и " + b + " : " + g + " = " + n + ". Първо пишем момчетата, после момичетата: " + m + " : " + n + ".");
  });

  G("mathProportion", function (rng) {
    var a = ri(rng, 2, 9), b = ri(rng, 2, 12), k = ri(rng, 2, 9), c = a * k, x = b * k;
    if (rng() < 0.5) {
      return num("Намери x от пропорцията " + a + " : " + b + " = " + c + " : x", x,
        ["В пропорция произведението на крайните членове е равно на произведението на средните: " + a + " · x = " + b + " · " + c + ".", a + " · x = " + (b * c) + ". Раздели на " + a + "."],
        "x = " + b + " · " + c + " : " + a + " = " + x + ".");
    }
    return num(a + " тетрадки струват " + b + " евро. Колко евро струват " + c + " такива тетрадки?", x,
      ["Повече тетрадки → по-висока цена (права пропорционалност): " + a + " : " + b + " = " + c + " : x.", c + " е " + k + " пъти повече от " + a + ", значи и цената е " + k + " пъти по-голяма."],
      "x = " + b + " · " + c + " : " + a + " = " + x + " евро.", "евро");
  });

  /* --- цели числа --- */
  function intSumWhy(a, b) {
    var x = Math.abs(a), y = Math.abs(b);
    if (!a) return "Нулата не променя сбора.";
    if (a > 0 === b > 0) return "Знаците са еднакви. Събираме модулите: " + x + " + " + y + " = " + (x + y) + ", и пазим знака.";
    if (x === y) return "Двете числа са противоположни, затова сборът им е 0.";
    return "Знаците са различни. Изваждаме модулите: " + Math.max(x, y) + " − " + Math.min(x, y) + " = " + Math.abs(x - y) + ". Знакът е като на " + fmt(x > y ? a : b) + ", защото неговият модул е по-голям.";
  }
  G("mathIntAddSub", function (rng) {
    var a = ri(rng, -20, 20), b = ri(rng, -20, 20), add = rng() < 0.5;
    if (b === 0) b = -7;
    var v = add ? a + b : a - b, p = fmt(a) + (add ? " + " : " − ") + par(b);
    return num("Пресметни: " + p, v,
      [add ? "Еднакви знаци: събери модулите и запази знака. Различни знаци: извади по-малкия модул от по-големия и вземи знака на по-големия." : "Изваждането е събиране с противоположното число: " + fmt(a) + " − " + par(b) + " = " + fmt(a) + " + " + par(-b) + ".",
        "Представи си числовата ос: тръгни от " + fmt(a) + " и се придвижи " + (add ? (b > 0 ? "надясно" : "наляво") : (b > 0 ? "наляво" : "надясно")) + " с " + Math.abs(b) + "."],
      add ? intSumWhy(a, b) + " " + p + " = " + fmt(v) + "." : "Да извадиш число е същото като да прибавиш противоположното му: " + p + " = " + fmt(a) + " + " + par(-b) + " = " + fmt(v) + ".");
  });

  G("mathIntMulDiv", function (rng) {
    var a = ri(rng, 1, 12) * (rng() < 0.5 ? -1 : 1), b = ri(rng, 1, 12) * (rng() < 0.5 ? -1 : 1), mul = rng() < 0.5;
    var v, p;
    if (a > 0 && b > 0) a = -a;
    if (mul) { v = a * b; p = fmt(a) + " · " + par(b); } else { v = a; p = fmt(a * b) + " : " + par(b); }
    return num("Пресметни: " + p, v,
      ["Еднакви знаци дават „+“, различни знаци дават „−“.", "Пресметни с модулите: " + (mul ? Math.abs(a) + " · " + Math.abs(b) : Math.abs(a * b) + " : " + Math.abs(b)) + ". После сложи знака."],
      "Знаците са " + (v > 0 ? "еднакви, затова резултатът е положителен" : "различни, затова резултатът е отрицателен") + ". Модулът му е " + (mul ? Math.abs(a) + " · " + Math.abs(b) : Math.abs(a * b) + " : " + Math.abs(b)) + " = " + Math.abs(v) + ". Получаваме " + fmt(v) + ".");
  });

  /* --- степени --- */
  G("mathPowers", function (rng) {
    var a, n;
    var k = ri(rng, 0, 2);
    if (k === 0) { a = ri(rng, 2, 15); n = 2; } else if (k === 1) { a = ri(rng, 2, 6); n = 3; } else { a = pick(rng, [2, 10, 3]); n = a === 2 ? ri(rng, 4, 7) : (a === 10 ? ri(rng, 2, 5) : 4); }
    var v = Math.pow(a, n), f = [];
    for (var i = 0; i < n; i++) f.push(a);
    return num("Пресметни: " + a + "<sup>" + n + "</sup>", v,
      ["Показателят " + n + " казва, че умножаваме " + n + " множителя, всеки равен на " + a + ".", a + "<sup>" + n + "</sup> = " + f.join(" · ") + "."],
      a + "<sup>" + n + "</sup> = " + f.join(" · ") + " = " + v + ".");
  });

  G("mathPowerRules", function (rng) {
    var a = pick(rng, [2, 3, 5, 7, 10, "a", "x"]), m = ri(rng, 2, 9), n = ri(rng, 2, 6), k = ri(rng, 0, 2), v, p, rule;
    if (k === 0) { v = m + n; p = a + "<sup>" + m + "</sup> · " + a + "<sup>" + n + "</sup>"; rule = "При умножение на степени с равни основи показателите се събират."; }
    else if (k === 1) { if (n > m) { var t = m; m = n; n = t; } if (n === m) m++; v = m - n; p = a + "<sup>" + m + "</sup> : " + a + "<sup>" + n + "</sup>"; rule = "При деление на степени с равни основи показателите се изваждат."; }
    else { n = ri(rng, 2, 4); m = ri(rng, 2, 5); v = m * n; p = "(" + a + "<sup>" + m + "</sup>)<sup>" + n + "</sup>"; rule = "При степенуване на степен показателите се умножават."; }
    return num(p + " = " + a + "<sup>?</sup>. Намери показателя.", v,
      [rule, k === 0 ? m + " + " + n + " = ?" : (k === 1 ? m + " − " + n + " = ?" : m + " · " + n + " = ?")],
      (k === 0 ? "В първата степен множителят " + a + " се среща " + m + " пъти, а във втората – още " + n + " пъти. Общо са " + m + " + " + n + " = " + v + ", затова събираме показателите."
        : k === 1 ? "В делимото множителят " + a + " се среща " + m + " пъти. При делението " + n + " от тях се съкращават: " + m + " − " + n + " = " + v + ". Затова изваждаме показателите."
        : "В скобите множителят " + a + " се среща " + m + " пъти, а скобите се повтарят " + n + " пъти. Общо са " + m + " · " + n + " = " + v + ", затова умножаваме показателите."));
  });

  /* --- изрази и уравнения --- */
  G("mathEvalExpression", function (rng) {
    var x = ri(rng, 1, 12), a = ri(rng, 2, 9), b = ri(rng, 1, 30), k = ri(rng, 0, 2), v, p, h2;
    if (k === 0) { v = a * x + b; p = a + " · x + " + b; h2 = a + " · " + x + " = " + (a * x) + ". После прибави " + b + "."; }
    else if (k === 1) { if (x <= 1) x = 5; b = ri(rng, 1, x - 1); v = a * (x - b); p = a + " · (x − " + b + ")"; h2 = "В скобите: " + x + " − " + b + " = " + (x - b) + ". После умножи по " + a + "."; }
    else { b = ri(rng, 1, a * x); v = a * x - b + x; p = a + " · x − " + b + " + x"; h2 = a + " · " + x + " = " + (a * x) + "; " + (a * x) + " − " + b + " = " + (a * x - b) + "; после + " + x + "."; }
    return num("Намери стойността на израза " + p + " при x = " + x + ".", v,
      ["Замести x с " + x + " навсякъде в израза.", h2],
      "При x = " + x + ": " + p.replace(/x/g, String(x)) + " = " + v + ".");
  });

  G("mathOneStepEq", function (rng) {
    var x = ri(rng, 1, 20), a = ri(rng, 2, 15), k = ri(rng, 0, 3), p, h1, h2, chk;
    if (k === 0) { p = "x + " + a + " = " + (x + a); h1 = "Неизвестно събираемо = сбор − известно събираемо."; h2 = "x = " + (x + a) + " − " + a + "."; chk = x + " + " + a + " = " + (x + a); }
    else if (k === 1) { p = "x − " + a + " = " + x; x = x + a; h1 = "Неизвестно умаляемо = разлика + умалител."; h2 = "x = " + (x - a) + " + " + a + "."; chk = x + " − " + a + " = " + (x - a); }
    else if (k === 2) { a = ri(rng, 2, 10); p = a + " · x = " + (a * x); h1 = "Неизвестен множител = произведение : известен множител."; h2 = "x = " + (a * x) + " : " + a + "."; chk = a + " · " + x + " = " + (a * x); }
    else { a = ri(rng, 2, 10); var q = x; x = q * a; p = "x : " + a + " = " + q; h1 = "Неизвестно делимо = частно · делител."; h2 = "x = " + q + " · " + a + "."; chk = x + " : " + a + " = " + q; }
    return num("Реши уравнението: " + p, x, [h1, h2], "x = " + x + ". Проверка: " + chk + ".");
  });

  G("mathTwoStepEq", function (rng) {
    var a = ri(rng, 2, 9), x = ri(rng, -10, 12), b = ri(rng, -20, 20);
    if (b === 0) b = 4;
    var c = a * x + b, p = a + "x " + (b < 0 ? "− " + (-b) : "+ " + b) + " = " + fmt(c);
    return num("Реши уравнението: " + p, x,
      ["Първо премести " + fmt(Math.abs(b)) + " от другата страна с обратния знак: " + a + "x = " + fmt(c) + (b < 0 ? " + " + (-b) : " − " + b) + ".", a + "x = " + fmt(c - b) + ". Раздели двете страни на " + a + "."],
      a + "x = " + fmt(c - b) + ", x = " + fmt(x) + ". Проверка: " + a + " · " + par(x) + (b < 0 ? " − " + (-b) : " + " + b) + " = " + fmt(c) + ".");
  });

  G("mathThinkNumber", function (rng) {
    var x = ri(rng, 2, 20), a = ri(rng, 2, 6), b = ri(rng, 1, 25), c = a * x + b;
    return num("Намислих число. Умножих го по " + a + " и прибавих " + b + ". Получих " + c + ". Кое е числото?", x,
      ["Означи числото с x и запиши уравнение: " + a + "x + " + b + " = " + c + ".", "Върни се назад: " + c + " − " + b + " = " + (c - b) + ", после " + (c - b) + " : " + a + "."],
      "Записваме условието с x: " + a + "x + " + b + " = " + c + ". Оттук " + a + "x = " + (c - b) + " и x = " + x + ".");
  });

  /* --- геометрия --- */
  // 2. клас: само събиране до 100 (умножение и деление още не са учени).
  G("mathPerimeter", function (rng) { return K.noCarry(perimeterTask)(rng); });
  function perimeterTask(rng) {
    var k = ri(rng, 0, 2), a = ri(rng, 2, 30), b = ri(rng, 2, 30), c;
    if (k === 0) { a = ri(rng, 3, 30); b = ri(rng, 2, Math.min(a - 1, 50 - a)); return num("Правоъгълник има страни " + a + " см и " + b + " см. Колко е обиколката (периметърът) му?", 2 * (a + b),
      ["Обиколката е сборът от дължините на всички страни. Правоъгълникът има две страни по " + a + " см и две по " + b + " см.", a + " + " + b + " + " + a + " + " + b + " = ?"],
      "P = " + a + " + " + b + " + " + a + " + " + b + " = " + 2 * (a + b) + " см.", "см"); }
    if (k === 1) { a = ri(rng, 2, 25); return num("Квадрат има страна " + a + " см. Колко е обиколката му?", 4 * a,
      ["Квадратът има 4 равни страни.", a + " + " + a + " + " + a + " + " + a + " = ?"], "P = " + a + " + " + a + " + " + a + " + " + a + " = " + 4 * a + " см.", "см"); }
    a = ri(rng, 2, 40); b = ri(rng, 2, Math.min(40, 99 - a));
    c = ri(rng, Math.abs(a - b) + 1, Math.min(a + b - 1, 100 - a - b));
    return num("Триъгълник има страни " + a + " см, " + b + " см и " + c + " см. Колко е обиколката му?", a + b + c,
      ["Събери дължините на трите страни.", a + " + " + b + " = " + (a + b) + ". Добави " + c + "."], "P = " + a + " + " + b + " + " + c + " = " + (a + b + c) + " см.", "см");
  }

  G("mathAreaRect", function (rng) {
    var b = ri(rng, 2, 17), a = ri(rng, b + 1, 20), k = ri(rng, 0, 2);
    if (k === 0) return num("Правоъгълник има дължина " + a + " см и ширина " + b + " см. Колко е лицето му?", a * b,
      ["Лицето на правоъгълник = дължина · ширина.", "S = " + a + " · " + b + "."], "S = " + a + " · " + b + " = " + a * b + " см².", "см²");
    if (k === 1) return num("Квадрат има страна " + a + " см. Колко е лицето му?", a * a,
      ["Лицето на квадрат = страна · страна.", "S = " + a + " · " + a + "."], "S = " + a + " · " + a + " = " + a * a + " см².", "см²");
    return num("Правоъгълник има лице " + a * b + " см² и дължина " + a + " см. Колко е ширината му?", b,
      ["S = дължина · ширина, значи ширина = S : дължина.", "Ширина = " + a * b + " : " + a + "."], "Ширина = " + a * b + " : " + a + " = " + b + " см.", "см");
  });

  G("mathAreaTriangle", function (rng) {
    var a = ri(rng, 2, 20), h = ri(rng, 2, 20);
    if (rng() < 0.6) {
      if ((a * h) % 2 === 1) a++;
      return num("Триъгълник има страна " + a + " cm и височина към нея " + h + " cm. Колко е лицето му?", a * h / 2,
        ["Лицето на триъгълник = (страна · височина към нея) : 2.", a + " · " + h + " = " + (a * h) + ". Раздели на 2."], "S = " + a + " · " + h + " : 2 = " + (a * h / 2) + " cm².", "cm²");
    }
    return num("Успоредник има страна " + a + " cm и височина към нея " + h + " cm. Колко е лицето му?", a * h,
      ["Лицето на успоредник = страна · височина към нея.", "S = " + a + " · " + h + "."], "S = " + a + " · " + h + " = " + a * h + " cm².", "cm²");
  });

  G("mathAngles", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) { var x = ri(rng, 20, 100), y = ri(rng, 20, 150 - x);
      return num("Два от ъглите на триъгълник са " + x + "° и " + y + "°. Колко градуса е третият ъгъл?", 180 - x - y,
        ["Сборът от ъглите в триъгълник е 180°.", "180° − " + x + "° − " + y + "° = ?"], "Трите ъгъла имат сбор 180°. Изваждаме двата известни: 180° − " + x + "° − " + y + "° = " + (180 - x - y) + "°.", "°"); }
    if (k === 1) { var z = ri(rng, 15, 165);
      return num("Два съседни ъгъла образуват изправен ъгъл. Единият е " + z + "°. Колко е другият?", 180 - z,
        ["Изправеният ъгъл е 180°.", "180° − " + z + "° = ?"], "Двата ъгъла заедно правят изправен ъгъл, тоест 180°. Другият е 180° − " + z + "° = " + (180 - z) + "°.", "°"); }
    var w = ri(rng, 10, 170);
    if (w === 90) w = 95;
    var kind = w < 90 ? "остър" : "тъп";
    return { type: "choice", prompt: "Какъв е ъгъл от " + w + "°?", choices: ["остър", "прав", "тъп", "изправен"], answer: w < 90 ? 0 : 2,
      hints: ["Прав ъгъл = 90°, изправен ъгъл = 180°.", "Остър е по-малък от 90°, тъп е между 90° и 180°."], explanation: w + (w < 90 ? "° е по-малко от 90°, тоест от прав ъгъл. Затова ъгълът е остър." : "° е между 90° (прав ъгъл) и 180° (изправен ъгъл). Затова ъгълът е тъп.") };
  });

  G("mathVolume", function (rng) {
    var a = ri(rng, 2, 12), b = ri(rng, 2, 10), c = ri(rng, 2, 10);
    if (rng() < 0.3) return num("Куб има ръб " + a + " cm. Колко е обемът му?", a * a * a,
      ["Обемът на куб = ръб · ръб · ръб = a<sup>3</sup>.", a + " · " + a + " = " + (a * a) + ". Умножи още веднъж по " + a + "."], "V = " + a + "<sup>3</sup> = " + a * a * a + " cm³.", "cm³");
    return num("Кутия (правоъгълен паралелепипед) има размери " + a + " cm, " + b + " cm и " + c + " cm. Колко е обемът ѝ?", a * b * c,
      ["Обем = дължина · ширина · височина.", a + " · " + b + " = " + (a * b) + ". Умножи по " + c + "."], "V = " + a + " · " + b + " · " + c + " = " + a * b * c + " cm³.", "cm³");
  });

  G("mathCircle", function (rng) {
    var r = ri(rng, 1, 15), k = ri(rng, 0, 2);
    if (k === 0) { var C1 = round(2 * 3.14 * r, 2); return num("Окръжност има радиус " + r + " cm. Колко е дължината ѝ? Използвай π ≈ 3,14.", C1,
      ["Дължина на окръжност: C = 2 · π · r.", "C = 2 · 3,14 · " + r + " = 6,28 · " + r + "."], "C = 2 · 3,14 · " + r + " = " + fmt(C1) + " cm.", "cm", 0.01); }
    if (k === 1) { var S1 = round(3.14 * r * r, 2); return num("Кръг има радиус " + r + " cm. Колко е лицето му? Използвай π ≈ 3,14.", S1,
      ["Лице на кръг: S = π · r<sup>2</sup>.", "r<sup>2</sup> = " + (r * r) + ". Умножи по 3,14."], "S = 3,14 · " + (r * r) + " = " + fmt(S1) + " cm².", "cm²", 0.01); }
    return num("Диаметърът на кръг е " + (2 * r) + " cm. Колко е радиусът?", r,
      ["Радиусът е половината от диаметъра.", (2 * r) + " : 2 = ?"], "r = " + (2 * r) + " : 2 = " + r + " cm.", "cm");
  });

  /* --- координати, статистика, вероятност --- */
  G("mathCoordQuadrant", function (rng) {
    var x = ri(rng, 1, 9) * (rng() < 0.5 ? -1 : 1), y = ri(rng, 1, 9) * (rng() < 0.5 ? -1 : 1);
    if (rng() < 0.4) {
      var askX = rng() < 0.5;
      return num("Каква е " + (askX ? "абсцисата" : "ординатата") + " на точката A(" + fmt(x) + "; " + fmt(y) + ")?", askX ? x : y,
        ["Точката се записва като A(абсциса; ордината), т.е. A(x; y).", (askX ? "Абсцисата е първото" : "Ординатата е второто") + " число в скобите."],
        "В скобите първо се пише абсцисата, а след нея – ординатата. " + (askX ? "Първото" : "Второто") + " число в A(" + fmt(x) + "; " + fmt(y) + ") е " + fmt(askX ? x : y) + ".");
    }
    var q = x > 0 ? (y > 0 ? 0 : 3) : (y > 0 ? 1 : 2);
    return { type: "choice", prompt: "В кой квадрант лежи точката A(" + fmt(x) + "; " + fmt(y) + ")?", choices: ["I", "II", "III", "IV"], answer: q,
      hints: ["Квадрантите се номерират обратно на часовниковата стрелка, като I е горе вдясно.", "Знаци: I (+; +), II (−; +), III (−; −), IV (+; −)."],
      explanation: "x е " + (x > 0 ? "положително" : "отрицателно") + ", y е " + (y > 0 ? "положително" : "отрицателно") + " → квадрант " + ["I", "II", "III", "IV"][q] + "." };
  });

  G("mathMean", function (rng) {
    var n = ri(rng, 3, 5), m = ri(rng, 3, 20), xs = [], s = 0, i;
    for (var tries = 0; tries < 50; tries++) {
      xs = []; s = 0;
      for (i = 0; i < n - 1; i++) { var v = ri(rng, Math.max(1, m - 6), m + 6); xs.push(v); s += v; }
      var last = n * m - s;
      if (last >= 1 && last <= m + 12) { xs.push(last); s += last; break; }
    }
    if (xs.length !== n) { xs = []; for (i = 0; i < n; i++) xs.push(m); s = n * m; }
    return num("Намери средното аритметично на числата " + xs.join("; ") + ".", m,
      ["Средно аритметично = сборът на числата : броя им.", "Сборът е " + s + ", а числата са " + n + "."],
      "(" + xs.join(" + ") + ") : " + n + " = " + s + " : " + n + " = " + m + ".");
  });

  G("mathProbability", function (rng) {
    if (rng() < 0.5) {
      var r = ri(rng, 1, 8), b = ri(rng, 1, 8), g = ri(rng, 1, 8), tot = r + b + g;
      var col = pick(rng, [["червена", r], ["синя", b], ["зелена", g]]);
      return choiceEx(rng, "В торба има " + pl(r, "червена", "червени") + ", " + pl(b, "синя", "сини") + " и " + g + (g === 1 ? " зелена топка" : " зелени топки") + ". Изваждаме една, без да гледаме. Каква е вероятността тя да е " + col[0] + "?",
        fr(col[1], tot), fracWrong(col[1], tot, [[col[1], tot - col[1]], [1, 3], [col[1] + 1, tot], [tot - col[1], tot]]),
        ["Вероятност = брой благоприятни : брой всички възможни.", "Всички топки са " + tot + ", а броят на " + col[0].replace(/а$/, "и") + "те е " + col[1] + "."],
        "Всички топки са " + tot + ", а " + (col[1] === 1 ? col[0] + "та е само 1" : col[0].replace(/а$/, "и") + "те са " + col[1]) + ". Шансът на всяка топка е еднакъв, затова P = " + col[1] + "/" + tot + (fr(col[1], tot) !== col[1] + "/" + tot ? " = " + fr(col[1], tot) : "") + ".");
    }
    var ev = pick(rng, [["четно число", 3, "четните числа", "2, 4 и 6"], ["число, по-голямо от 4", 2, "числата, по-големи от 4", "5 и 6"], ["число, по-малко от 3", 2, "числата, по-малки от 3", "1 и 2"], ["шестица", 1, "шестиците", "6"], ["число, което се дели на 3", 2, "числата, които се делят на 3", "3 и 6"], ["нечетно число", 3, "нечетните числа", "1, 3 и 5"]]);
    return choiceEx(rng, "Хвърляме зар (числата от 1 до 6). Каква е вероятността да се падне " + ev[0] + "?",
      fr(ev[1], 6), fracWrong(ev[1], 6, [[ev[1], 5], [1, 2], [1, 3], [1, 6], [2, 3], [5, 6]]),
      ["Възможните резултати са 6: 1, 2, 3, 4, 5, 6.", "Преброй сред тях " + ev[2] + ". Броят им е " + ev[1] + "."],
      "Зарът има 6 еднакво възможни страни. " + (ev[1] === 1 ? "Подходяща е само " + ev[3] : "Подходящи са " + ev[3] + " – общо " + ev[1]) + ". P = " + ev[1] + "/6" + (fr(ev[1], 6) !== ev[1] + "/6" ? " = " + fr(ev[1], 6) : "") + ".");
  });

  G("mathCharts", function (rng) {
    var names = ["Ани", "Боби", "Вики", "Гошо"], vals = names.map(function () { return ri(rng, 2, 15); });
    var i1 = ri(rng, 0, 3), i2 = (i1 + ri(rng, 1, 3)) % 4, k = ri(rng, 0, 1);
    if (k === 1 && Math.abs(vals[i1] - vals[i2]) < 2) vals[i2] = vals[i1] + (vals[i1] <= 13 ? 2 : -2);   // разлика поне 2
    var tbl = names.map(function (n, i) { return n + " – " + vals[i]; }).join("; ");
    if (k === 0) return num("Таблицата показва колко книги е прочел всеки: " + tbl + ". Колко книги общо са прочели " + names[i1] + " и " + names[i2] + "?", vals[i1] + vals[i2],
      ["Намери в таблицата числата за " + names[i1] + " и " + names[i2] + ".", vals[i1] + " + " + vals[i2] + " = ?"], vals[i1] + " + " + vals[i2] + " = " + (vals[i1] + vals[i2]) + ".", "книги");
    var hi = Math.max(vals[i1], vals[i2]), lo = Math.min(vals[i1], vals[i2]);
    return num("Таблицата показва колко книги е прочел всеки: " + tbl + ". С колко прочетени книги повече има " + (vals[i1] >= vals[i2] ? names[i1] : names[i2]) + " от " + (vals[i1] >= vals[i2] ? names[i2] : names[i1]) + "?", hi - lo,
      ["„С колко повече“ се намира с изваждане.", hi + " − " + lo + " = ?"], hi + " − " + lo + " = " + (hi - lo) + ".", "книги");
  });

  /* =================== УМЕНИЯ =================== */
  var skills = [];
  function add(s) { s.subject = S; skills.push(s); }

  /* ---------- Числата до 1000 ---------- */
  add({
    id: "math.numbers.count-to-20", unitId: "math.numbers", grade: 1, title: "Числата до 20",
    summary: "Броиш, подреждаш и записваш числата до 20.", prereqs: ["math.g1.numbers-to-10"],
    lesson: [
      { type: "text", html: "<p>Числата от 11 до 20 са съставени от <b>една десетица</b> и единици. Например 13 = 10 + 3 („три на десет“ → тринадесет).</p>" },
      { type: "example", html: "<p>17 = 10 + 7 – една десетица и седем единици. След 17 идва 18, а преди него е 16.</p>" },
      { type: "tip", html: "<p>Да броиш напред с 1 е като да събираш 1. Да броиш назад с 1 е като да изваждаш 1.</p>" }
    ],
    exercises: [
      N("Кое число идва веднага след 14?", 15, ["Брои напред: 12, 13, 14, …", "След 14 идва 14 + 1."], "14 е 10 и още 4. С едно повече става 10 и 5, това е 15."),
      N("Кое число е точно преди 20?", 19, ["Брои назад от 20.", "Преди 20 е 20 − 1."], "Когато броим, казваме 18, 19, 20. Точно преди 20 чуваме 19."),
      N("Допълни: 16 = 10 + ?", 6, ["16 е една десетица и няколко единици.", "Махни 10 от 16. Колко остава?"], "16 = 10 + 6."),
      C("Кое число е „една десетица и осем единици“?", ["108", "18", "81", "80"], 1, ["Една десетица е 10.", "10 + 8 = ?"], "10 + 8 = 18."),
      M("Кои числа са между 11 и 15?", ["10", "12", "13", "14", "15"], [1, 2, 3], ["„Между“ означава, че не броим самите 11 и 15.", "Кажи числата едно по едно след 11 и спри преди 15."], "След 11 броим 12, 13, 14 и стигаме 15. Самото 15 е краят, а 10 е преди 11."),
      C("Как се чете числото 12?", ["единадесет", "двадесет", "дванадесет", "двадесет и едно"], 2, ["12 е „две на десет“.", "Една десетица и две единици."], "„Два-на-десет“ значи 2 върху 10, тоест 12. А „двадесет“ е два пъти по десет."),
      N("На две ръце има 10 пръста. Колко пръста има на две ръце и един крак общо?", 15, ["На един крак има 5 пръста.", "10 + 5 = ?"], "10 + 5 = 15."),
      T("Напиши с думи числото 15.", ["петнадесет", "петнайсет"], ["15 е една десетица и 5 единици.", "13 е „три на десет“ – тринадесет. Кажи по същия начин 15."], "15 е „пет на десет“ – петнадесет (или петнайсет)."),
      N("Броиш назад: 18, 17, 16, … Кое число е следващото?", 15, ["Всяко следващо число е с 1 по-малко.", "Махни 1 от 16."], "16 − 1 = 15."),
      N("Ели брои: 11, 12, 13, 15, 16. Кое число е пропуснала?", 14, ["Кажи числата едно по едно от 11 нататък.", "Кое число идва веднага след 13?"], "Всяко число е с 1 по-голямо от предишното. От 13 до 15 скокът е 2, значи липсва 14."),
      C("Как са подредени числата 12, 20, 9 и 17 от най-малкото към най-голямото?", ["9, 17, 12, 20", "20, 17, 12, 9", "12, 17, 20, 9", "9, 12, 17, 20"], 3, ["Първо намери най-малкото число.", "Едно от числата няма десетици. От него започваш."], "9 е най-малкото, после идват 12, 17 и 20."),
      C("Иво е единадесети на опашката. Кое поред е детето веднага след него?", ["дванадесето", "десето", "тринадесето", "двадесето"], 0, ["Броим напред от 11.", "Детето след Иво е с едно място по-назад."], "След 11 идва 12, затова детето е дванадесето."),
      M("Кои числа имат точно една десетица?", ["5", "13", "20", "18", "9"], [1, 3], ["Една десетица и няколко единици: 10 + ?", "Провери числата, които се пишат с две цифри."], "13 = 10 + 3 и 18 = 10 + 8. Числото 20 има две десетици, а 5 и 9 са само единици.")
    ]
  });

  add({
    id: "math.numbers.to-100", unitId: "math.numbers", grade: 1, title: "Числата до 100: десетици и единици",
    summary: "Разбираш как се образуват двуцифрените числа.", prereqs: ["math.numbers.count-to-20"],
    lesson: [
      { type: "text", html: "<p>Двуцифреното число има цифра на <b>десетиците</b> (вляво) и цифра на <b>единиците</b> (вдясно). 10 единици = 1 десетица.</p>" },
      { type: "example", html: "<p>47 = 4 десетици и 7 единици = 40 + 7.</p>" },
      { type: "tip", html: "<p>100 = 10 десетици. Това е първото трицифрено число.</p>" }
    ],
    exercises: [
      N("Кое число има 6 десетици и 2 единици?", 62, ["6 десетици са 60.", "60 + 2 = ?"], "60 + 2 = 62."),
      N("Колко десетици има в числото 90?", 9, ["Цифрата на десетиците е лявата цифра.", "Брой по десет: 10, 20, 30, … 90. Колко пъти броиш?"], "90 е 9 пъти по 10. Цифрата 9 брои десетиците, а 0 показва, че няма отделни единици."),
      C("Как се записва числото „петдесет и три“?", ["35", "503", "53", "50"], 2, ["„Петдесет“ = 5 десетици.", "5 десетици и 3 единици."], "Първо чуваме десетиците: петдесет е 50. Още 3 правят 53. В 35 цифрите са разменени."),
      N("Кое е най-голямото двуцифрено число?", 99, ["Двуцифреното число има две цифри.", "Най-голямата цифра е 9."], "С 9 десетици и 9 единици няма накъде повече. Прибавиш ли 1, става 100, а то има три цифри."),
      M("Кои числа имат 4 десетици?", ["14", "40", "47", "74", "49"], [1, 2, 4], ["Цифрата на десетиците е лявата.", "Търси числа, които започват с 4."], "40, 47 и 49 имат 4 десетици. 14 има 1 десетица, 74 – 7."),
      T("Напиши с думи числото 70.", ["седемдесет"], ["7 десетици.", "седем + десет → …"], "Седем десетици се казват „седемдесет“. Двете думи „седем“ и „десет“ се пишат слято."),
      N("Кое число е с 10 по-голямо от 36?", 46, ["Като добавиш 10, растат само десетиците.", "3 десетици + 1 десетица = 4 десетици."], "36 + 10 = 46.")
    ],
    generator: "mathTensOnes"
  });

  add({
    id: "math.numbers.compare", unitId: "math.numbers", grade: 1, title: "Сравняване на числа",
    summary: "Сравняваш числа със знаците <, > и =.", prereqs: ["math.numbers.count-to-20"],
    lesson: [
      { type: "text", html: "<p>Знаци: <b>&lt;</b> „по-малко“, <b>&gt;</b> „по-голямо“, <b>=</b> „равно“. Сравняваме първо десетиците, а ако са равни – единиците.</p>" },
      { type: "example", html: "<p>35 &lt; 53, защото 3 десетици са по-малко от 5 десетици.<br>48 &gt; 45, защото десетиците са равни, а 8 &gt; 5.</p>" },
      { type: "tip", html: "<p>Отворената страна на знака винаги гледа към по-голямото число.</p>" }
    ],
    exercises: [
      C("Кой знак е верен? 17 ? 71", ["<", ">", "="], 0, ["Сравни десетиците: 1 и 7.", "1 десетица е по-малко от 7 десетици."], "17 има 1 десетица, а 71 – цели 7. Затова отворената страна на знака гледа към 71."),
      C("Кое е най-голямото число?", ["58", "85", "49", "80"], 1, ["Виж първо десетиците.", "Две от числата имат най-много десетици. Сравни единиците им."], "85 и 80 имат по 8 десетици, повече от другите. При единиците 5 е повече от 0, затова печели 85."),
      M("Кои числа са по-малки от 40?", ["39", "41", "14", "40", "4"], [0, 2, 4], ["40 не е по-малко от себе си.", "Числата с по-малко от 4 десетици са по-малки от 40."], "39 и 14 имат по-малко от 4 десетици, а 4 има само единици. 41 е с 1 повече от 40."),
      N("Кое е най-малкото двуцифрено число?", 10, ["Двуцифреното число има две цифри.", "Преди него е 9 – едноцифрено."], "Числата от 0 до 9 се пишат с една цифра. При 10 за пръв път ни трябват две."),
      C("Кой знак е верен? 60 ? 59", ["<", ">", "="], 1, ["Сравни десетиците: 6 и 5.", "6 десетици са повече от 5."], "60 идва веднага след 59, затова е с 1 по-голямо. Цифрата 9 подвежда: тя брои само единици."),
      C("Как са подредени числата 31, 13 и 30 от най-малкото към най-голямото?", ["31, 30, 13", "13, 30, 31", "13, 31, 30", "30, 13, 31"], 1, ["Най-малко десетици има 13.", "30 и 31 имат по 3 десетици – сравни единиците."], "13 има 1 десетица и е най-малко. 30 и 31 имат по 3 десетици, но 31 има и една единица."),
      N("Колко числа има между 20 и 25 (без 20 и 25)?", 4, ["Изброй ги.", "21, 22, 23, …"], "21, 22, 23 и 24 – общо 4.")
    ],
    generator: "mathCompareNumbers"
  });

  add({
    id: "math.numbers.to-1000", unitId: "math.numbers", grade: 3, title: "Числата до 1000",
    summary: "Четеш и записваш трицифрени числа: стотици, десетици, единици.", prereqs: ["math.numbers.to-100", "math.numbers.compare"],
    lesson: [
      { type: "text", html: "<p>Трицифреното число има <b>стотици</b>, <b>десетици</b> и <b>единици</b>. 10 десетици = 1 стотица, 10 стотици = 1 хиляда.</p>" },
      { type: "example", html: "<p>507 = 5 стотици, 0 десетици и 7 единици = 500 + 7.</p>" },
      { type: "tip", html: "<p>Нулата пази празното място: 507 и 57 са различни числа!</p>" }
    ],
    exercises: [
      N("Кое число има 3 стотици, 4 десетици и 9 единици?", 349, ["3 стотици = 300, 4 десетици = 40.", "300 + 40 + 9 = ?"], "300 + 40 + 9 = 349."),
      N("Колко десетици общо има в числото 250?", 25, ["1 стотица = 10 десетици.", "2 стотици = 20 десетици, плюс още 5 десетици."], "250 = 25 десетици (25 · 10 = 250)."),
      C("Как се записва „шестстотин и осем“?", ["68", "680", "608", "6008"], 2, ["6 стотици, 0 десетици, 8 единици.", "Не забравяй нулата на мястото на десетиците."], "608 = 600 + 8. Десетици няма, затова на мястото им стои 0. Без нулата се получава 68, а 680 има 8 десетици."),
      N("Кое число е с 1 по-малко от 1000?", 999, ["1000 − 1 = ?", "Това е най-голямото трицифрено число."], "1000 − 1 = 999."),
      M("Кои числа имат цифра 7 на мястото на десетиците?", ["172", "707", "370", "975", "77"], [0, 2, 3, 4], ["Цифрата на десетиците е втората отдясно.", "В 707 на мястото на десетиците е 0."], "Гледаме втората цифра отдясно: 1<b>7</b>2, 3<b>7</b>0, 9<b>7</b>5, <b>7</b>7. В 707 седмиците са при стотиците и при единиците."),
      T("Напиши с думи числото 400.", ["четиристотин"], ["4 стотици.", "четири + стотин → …"], "Четири стотици се казват „четиристотин“. Думата се пише слято, както „петстотин“ и „деветстотин“."),
      N("Кое число е със 100 по-голямо от 856?", 956, ["Като добавиш 100, расте само цифрата на стотиците.", "8 стотици + 1 стотица = 9 стотици."], "856 + 100 = 956.")
    ],
    generator: "mathPlaceValue1000"
  });

  add({
    id: "math.numbers.rounding", unitId: "math.numbers", grade: 4, title: "Закръгляване на числа",
    summary: "Закръгляш числа до десетици и стотици.", prereqs: ["math.numbers.to-1000"],
    lesson: [
      { type: "text", html: "<p>Закръгляме, когато ни стига приблизително число. Гледаме цифрата <b>вдясно</b> от мястото, до което закръгляме: 0–4 → надолу, 5–9 → нагоре.</p>" },
      { type: "example", html: "<p>347 до десетици: единиците са 7 → нагоре → 350.<br>347 до стотици: десетиците са 4 → надолу → 300.</p>" },
      { type: "tip", html: "<p>Знакът ≈ означава „приблизително равно“: 347 ≈ 350.</p>" }
    ],
    exercises: [
      N("Закръгли 64 до десетици.", 60, ["Виж цифрата на единиците: 4.", "4 е по-малко от 5 – надолу."], "64 е между 60 и 70. До 60 има 4, а до 70 – 6. По-близо е 60."),
      N("Закръгли 285 до десетици.", 290, ["Цифрата на единиците е 5.", "При 5 закръгляме нагоре."], "285 е точно по средата между 280 и 290. Хората са се уговорили при 5 да закръгляват нагоре, затова става 290."),
      N("Закръгли 1350 до стотици.", 1400, ["Виж цифрата на десетиците: 5.", "5 → нагоре: 13 стотици стават 14 стотици."], "1350 е по средата между 1300 и 1400. Цифрата на десетиците е 5, затова закръгляме нагоре, към 1400."),
      C("Кое число, закръглено до десетици, дава 80?", ["74", "86", "75", "85"], 2, ["Закръгли всяко число до десетици.", "Ако единиците са 5 или повече – нагоре. Ако са по-малко – надолу."], "75 ≈ 80; 74 ≈ 70; 85 ≈ 90; 86 ≈ 90."),
      M("Кои числа, закръглени до стотици, дават 500?", ["449", "450", "530", "551", "499"], [1, 2, 4], ["Гледай цифрата на десетиците.", "Последните две цифри 50 или повече → нагоре. По-малко от 50 → надолу."], "До 500 се закръгляват числата от 450 до 549. 449 е по-близо до 400, а 551 е по-близо до 600."),
      N("Колело струва 187 евро. Закръгли цената до десетици.", 190, ["Цифрата на единиците е 7.", "7 ≥ 5 → нагоре."], "187 е между 180 и 190. До 190 не достигат само 3, а до 180 има 7. Затова колелото струва около 190 евро.", "евро"),
      N("Закръгли 999 до стотици.", 1000, ["Цифрата на десетиците е 9 → нагоре.", "9 стотици + 1 стотица = 10 стотици."], "999 е между 900 и 1000. До 1000 не достига само 1, затова закръгляме нагоре.")
    ],
    generator: "mathRounding"
  });

  /* ---------- Събиране, изваждане, умножение, деление ---------- */
  add({
    id: "math.arith.add-sub-20", unitId: "math.arith", grade: 1, title: "Събиране и изваждане до 20",
    summary: "Събираш и изваждаш числа до 20, включително с преминаване през 10.", prereqs: ["math.numbers.count-to-20"],
    lesson: [
      { type: "text", html: "<p><b>събираемо + събираемо = сбор</b><br><b>умаляемо − умалител = разлика</b></p>" },
      { type: "example", html: "<p>8 + 5: допълваме до 10 → 8 + 2 = 10, остават още 3 → 10 + 3 = 13.</p>" },
      { type: "tip", html: "<p>Провери изваждането със събиране: 13 − 5 = 8, защото 8 + 5 = 13.</p>" }
    ],
    exercises: [
      N("Колко е 9 + 6?", 15, ["Допълни 9 до 10 с 1.", "10 + 5 = ?"], "9 + 6 = 15."),
      N("Колко е 14 − 8?", 6, ["Първо извади 4: 14 − 4 = 10.", "После 10 − 4 = ?"], "14 − 8 = 6, защото 6 + 8 = 14."),
      N("Колко е сборът на 7 и 7?", 14, ["Сбор означава събиране.", "7 + 3 = 10, остават 4."], "7 + 7 = 14."),
      C("Кое е умаляемото в 15 − 9 = 6?", ["15", "9", "6"], 0, ["Умаляемото е числото, от което изваждаме.", "То е първото число."], "Умаляемото е 15, умалителят е 9, разликата е 6."),
      M("Кои сборове са равни на 12?", ["6 + 6", "5 + 8", "9 + 3", "10 + 1", "4 + 8"], [0, 2, 4], ["Пресметни всеки сбор.", "5 + 8 = 13, 10 + 1 = 11."], "9 + 3: 9 + 1 = 10 и още 2 са 12. 4 + 8: 8 + 2 = 10 и още 2 са 12. 6 + 6 също е 12."),
      N("Мира има 11 бонбона. Даде 4 на брат си. Колко ѝ останаха?", 7, ["Даде → изваждаме.", "11 − 4 = ?"], "11 − 4 = 7.", "бонбона"),
      T("Как се нарича резултатът при изваждане?", ["разлика", "разликата"], ["При събиране резултатът е „сбор“.", "Започва с „раз…“."], "Разликата показва с колко се различават две числа. 9 − 4 = 5, значи 9 е с 5 повече от 4.")
    ],
    generator: "mathAddSub20"
  });

  add({
    id: "math.arith.add-sub-100", unitId: "math.arith", grade: 2, title: "Събиране и изваждане до 100",
    summary: "Събираш и изваждаш двуцифрени числа.", prereqs: ["math.arith.add-sub-20", "math.numbers.to-100"],
    lesson: [
      { type: "text", html: "<p>Събираме поотделно <b>десетиците</b> и <b>единиците</b>.</p>" },
      { type: "example", html: "<p>36 + 27: 30 + 20 = 50, 6 + 7 = 13, 50 + 13 = 63.<br>72 − 45: 72 − 40 = 32, 32 − 5 = 27.</p>" },
      { type: "tip", html: "<p>Неизвестно събираемо = сбор − известното събираемо. Например 46 + ? = 100 → 100 − 46 = 54.</p>" }
    ],
    exercises: [
      N("Колко е 45 + 38?", 83, ["Десетици: 40 + 30 = 70. Единици: 5 + 8 = 13.", "70 + 13 = ?"], "45 + 38 = 83."),
      N("Колко е 90 − 26?", 64, ["90 − 20 = 70.", "70 − 6 = ?"], "90 − 26 = 64."),
      N("В библиотеката има 64 книги. Децата взеха 29. Колко книги останаха?", 35, ["Взеха → изваждаме: 64 − 29.", "64 − 20 = 44, после 44 − 9."], "64 − 29 = 35.", "книги"),
      C("Колко е 57 + 26?", ["73", "83", "713", "81"], 1, ["7 + 6 = 13 – това е 1 десетица и 3 единици.", "50 + 20 + 13 = ?"], "57 + 26 = 83."),
      M("Кои разлики са равни на 25?", ["50 − 25", "60 − 35", "45 − 30", "100 − 75", "52 − 27"], [0, 1, 3, 4], ["Пресметни всяка разлика.", "45 − 30 = 15."], "Всички освен 45 − 30 дават 25."),
      N("Кое число трябва да прибавиш към 46, за да получиш 100?", 54, ["Търсиш неизвестно събираемо: 46 + ? = 100.", "100 − 46 = ?"], "100 − 46 = 54."),
      T("Как се нарича числото, от което изваждаме?", ["умаляемо", "умаляемото"], ["То се „умалява“ (намалява).", "В 9 − 4 = 5 числото 4 е умалител, а 5 е разлика. Как се казва 9?"], "То стои пред знака минус и намалява: в 9 − 4 от 9 остават 5. Умалителят 4 казва колко махаме.")
    ],
    generator: "mathAddSub100"
  });

  add({
    id: "math.arith.multiplication-table", unitId: "math.arith", grade: 2, title: "Таблица за умножение",
    summary: "Знаеш наизуст произведенията до 10 · 10.", prereqs: ["math.arith.add-sub-100"],
    lesson: [
      { type: "text", html: "<p>Умножението е събиране на равни събираеми: 4 + 4 + 4 = 3 · 4 = 12. Числата, които умножаваме, са <b>множители</b>, а резултатът е <b>произведение</b>.</p>" },
      { type: "example", html: "<p>7 · 8 = 56. Ако помниш 7 · 7 = 49, прибави още едно 7: 49 + 7 = 56.</p>" },
      { type: "tip", html: "<p>Множителите може да си разменят местата: 3 · 8 = 8 · 3. Така таблицата се учи наполовина!</p>" }
    ],
    exercises: [
      N("Колко е 6 · 7?", 42, ["6 · 7 = 7 + 7 + 7 + 7 + 7 + 7.", "6 · 6 = 36. Добави още 6."], "6 · 7 = 42."),
      N("Колко е 9 · 8?", 72, ["9 · 8 = 10 · 8 − 8.", "80 − 8 = ?"], "9 · 8 = 72."),
      N("В една кутия има 6 яйца. Колко яйца има в 5 кутии?", 30, ["5 пъти по 6.", "5 · 6 = ?"], "5 · 6 = 30.", "яйца"),
      C("Кое е равно на 4 + 4 + 4 + 4 + 4?", ["4 · 4", "5 · 4", "4 + 5", "5 · 5"], 1, ["Преброй колко пъти се събира 4.", "Числото 4 се повтаря. Умножи го по броя на повторенията."], "4 + 4 + 4 + 4 + 4 = 5 · 4 = 20."),
      M("Кои произведения са равни на 24?", ["3 · 8", "4 · 6", "5 · 5", "2 · 12", "6 · 3"], [0, 1, 3], ["Пресметни всяко.", "5 · 5 = 25, 6 · 3 = 18."], "3 · 8, 4 · 6 и 2 · 12 дават 24."),
      T("Как се нарича резултатът при умножение?", ["произведение", "произведението"], ["Числата, които умножаваме, са множители.", "Не е сбор, не е разлика и не е частно."], "В 3 · 4 = 12 множителите са 3 и 4, а 12 е произведението. „Сбор“ казваме, когато събираме."),
      N("Кое число липсва? 7 · ? = 63", 9, ["Таблицата на 7: 7, 14, 21, …", "7 · 8 = 56. Колко още трябва до 63?"], "7 · 9 = 63.")
    ],
    generator: "mathMultTable"
  });

  add({
    id: "math.arith.division", unitId: "math.arith", grade: 2, title: "Деление",
    summary: "Делиш точно с помощта на таблицата за умножение.", prereqs: ["math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p>Делението е обратно на умножението. <b>делимо : делител = частно</b>. 12 : 3 = 4, защото 4 · 3 = 12.</p>" },
      { type: "example", html: "<p>20 ябълки, разделени поравно в 4 кошници: 20 : 4 = 5 ябълки във всяка.</p>" },
      { type: "tip", html: "<p>На 0 не се дели! 0 : 5 = 0, но 5 : 0 няма смисъл.</p>" }
    ],
    exercises: [
      N("Колко е 56 : 8?", 7, ["8 · ? = 56.", "8 · 6 = 48. Колко още трябва до 56?"], "56 : 8 = 7, защото 7 · 8 = 56."),
      N("Колко е 81 : 9?", 9, ["9 · ? = 81.", "9 · 8 = 72. Колко още трябва до 81?"], "9 · 8 = 72. Още едно 9 прави 81, значи 9 · 9 = 81. Затова в 81 има 9 деветки."),
      N("30 ученици се разделят на отбори по 5. Колко отбора се получават?", 6, ["Колко пъти 5 се събира в 30?", "30 : 5 = ?"], "Броим по 5 до 30: 5, 10, 15, 20, 25, 30. Това са 6 петици, значи 6 отбора.", "отбора"),
      C("Кое число е делителят в 48 : 6 = 8?", ["48", "6", "8"], 1, ["Делителят е числото, на което делим.", "То е след знака „:“."], "48 е делимо, 6 е делител, 8 е частно."),
      M("Кои деления дават 6?", ["36 : 6", "42 : 7", "48 : 6", "54 : 9", "12 : 3"], [0, 1, 3], ["Пресметни всяко деление.", "48 : 6 = 8, 12 : 3 = 4."], "6 · 6 = 36, 6 · 7 = 42 и 6 · 9 = 54. А 48 : 6 = 8, защото 6 · 8 = 48."),
      T("Как се нарича резултатът при деление?", ["частно", "частното"], ["Делимо : делител = ?", "Започва с „ч…“."], "В 12 : 3 = 4 частното е 4. Думата прилича на „част“: делим 12 на 3 равни части и във всяка има 4."),
      N("Колко е 0 : 7?", 0, ["Ако имаш 0 бонбона и ги делиш на 7 деца, колко получава всяко?", "? · 7 = 0"], "Няма какво да раздадем, затова всеки получава 0. Проверка: 0 · 7 = 0.")
    ],
    generator: "mathDivision"
  });

  add({
    id: "math.arith.division-remainder", unitId: "math.arith", grade: 3, title: "Деление с остатък",
    summary: "Делиш, когато делението не е точно, и намираш остатъка.", prereqs: ["math.arith.division"],
    lesson: [
      { type: "text", html: "<p>Не всяко деление е точно. 17 : 5 = 3 (остатък 2), защото 5 · 3 = 15 и 17 − 15 = 2.</p>" },
      { type: "example", html: "<p>Проверка: <b>делимо = частно · делител + остатък</b>. 3 · 5 + 2 = 17 ✓</p>" },
      { type: "tip", html: "<p>Остатъкът винаги е <b>по-малък от делителя</b>. Ако е по-голям, можеш да делиш още веднъж.</p>" }
    ],
    exercises: [
      N("Колко е остатъкът при 23 : 4?", 3, ["Най-близкото по-малко число от таблицата на 4 е 20.", "23 − 20 = ?"], "23 : 4 = 5 (остатък 3)."),
      N("Колко е частното при 47 : 6?", 7, ["Търси най-голямото кратно на 6, което не надминава 47.", "Пресметни 6 · 6, 6 · 7 и 6 · 8. Кое е последното, което не надминава 47?"], "47 : 6 = 7 (остатък 5)."),
      N("29 бонбона се разделят поравно между 3 деца. Колко бонбона остават неразделени?", 2, ["3 · 9 = 27.", "29 − 27 = ?"], "29 : 3 = 9 (остатък 2).", "бонбона"),
      C("Кой остатък е НЕВЪЗМОЖЕН при деление на 5?", ["0", "3", "4", "5"], 3, ["Остатъкът е по-малък от делителя.", "Делителят е 5."], "Остатъкът при деление на 5 може да е 0, 1, 2, 3 или 4 – но не 5."),
      M("При кои деления остатъкът е 1?", ["13 : 4", "17 : 5", "25 : 6", "19 : 3", "9 : 2"], [0, 2, 3, 4], ["Намери остатъка при всяко.", "17 : 5 = 3 (остатък 2)."], "13 = 3 · 4 + 1, 25 = 4 · 6 + 1, 19 = 6 · 3 + 1, 9 = 4 · 2 + 1. А 17 = 3 · 5 + 2, там остават 2."),
      N("Кое число при деление на 7 дава частно 5 и остатък 3?", 38, ["Делимо = частно · делител + остатък.", "5 · 7 + 3 = ?"], "5 · 7 + 3 = 38.")
    ],
    generator: "mathDivRemainder"
  });

  add({
    id: "math.arith.order-of-operations", unitId: "math.arith", grade: 3, title: "Ред на действията",
    summary: "Пресмяташ изрази с няколко действия и скоби.", prereqs: ["math.arith.division", "math.arith.add-sub-100"],
    lesson: [
      { type: "text", html: "<ol><li>Скоби</li><li>Умножение и деление – отляво надясно</li><li>Събиране и изваждане – отляво надясно</li></ol>" },
      { type: "example", html: "<p>5 + 3 · 4 = 5 + 12 = 17, а (5 + 3) · 4 = 8 · 4 = 32.</p>" },
      { type: "tip", html: "<p>Ако има само събиране и изваждане, работиш отляво надясно: 20 − 5 + 3 = 18 (не 12!).</p>" }
    ],
    exercises: [
      N("Пресметни: 6 + 4 · 5", 26, ["Първо умножението: 4 · 5 = 20.", "6 + 20 = ?"], "6 + 4 · 5 = 6 + 20 = 26."),
      N("Пресметни: (6 + 4) · 5", 50, ["Първо скобите: 6 + 4 = 10.", "10 · 5 = ?"], "(6 + 4) · 5 = 10 · 5 = 50."),
      N("Пресметни: 40 − 12 : 3", 36, ["Първо делението: 12 : 3 = 4.", "40 − 4 = ?"], "40 − 12 : 3 = 40 − 4 = 36."),
      N("Пресметни: 18 − 6 + 2", 14, ["Само събиране и изваждане → отляво надясно.", "18 − 6 = 12, после 12 + 2."], "18 − 6 + 2 = 12 + 2 = 14."),
      C("Кое действие се извършва първо в 30 − 2 · (4 + 3)?", ["30 − 2", "2 · 4", "4 + 3", "2 · 3"], 2, ["Има скоби.", "Първо смятаме в скобите."], "Първо 4 + 3 = 7, после 2 · 7 = 14, накрая 30 − 14 = 16."),
      M("Кои изрази имат стойност 20?", ["4 · 5", "2 + 3 · 5", "(2 + 3) · 4", "40 : 4 · 2", "25 − 10 : 2"], [0, 2, 3, 4], ["Спазвай реда на действията във всеки израз.", "При 40 : 4 · 2 първо дели, после умножи. При 25 − 10 : 2 първо дели, после извади."], "2 + 3 · 5 = 2 + 15 = 17, а не 20, защото първо умножаваме. А 25 − 10 : 2 = 25 − 5 = 20, защото първо делим."),
      N("Пресметни: 7 · 3 + 4 · 2", 29, ["Първо двете умножения.", "21 + 8 = ?"], "7 · 3 + 4 · 2 = 21 + 8 = 29.")
    ],
    generator: "mathOrderOps"
  });

  /* ---------- Многоцифрени числа и делимост ---------- */
  add({
    id: "math.multidigit.place-value", unitId: "math.multidigit", grade: 4, title: "Многоцифрени числа",
    summary: "Четеш и записваш числа до милион и повече.", prereqs: ["math.numbers.to-1000"],
    lesson: [
      { type: "text", html: "<p>Цифрите се групират по три в <b>класове</b>: клас на единиците, клас на хилядите, клас на милионите. Между класовете оставяме малко място: 45 302.</p>" },
      { type: "example", html: "<p>23 105 = 23 хиляди и 105 единици: 2 десетици хиляди, 3 хиляди, 1 стотица, 0 десетици, 5 единици.</p>" },
      { type: "tip", html: "<p>1 000 000 (един милион) = 1000 хиляди.</p>" }
    ],
    exercises: [
      N("Коя е цифрата на хилядите в 45 302?", 5, ["Класът на хилядите е 45.", "Хилядите са на четвърто място отдясно."], "45 302: десетици хиляди 4, хиляди 5."),
      N("Запиши с цифри: двадесет и три хиляди сто и пет.", 23105, ["Първо хилядите: 23.", "После „сто и пет“: 1 стотица, 0 десетици и 5 единици."], "Двадесет и три хиляди сто и пет = 23 105."),
      C("Кое число е най-голямо?", ["99 999", "100 001", "98 765", "100 000"], 1, ["Повече цифри → по-голямо число.", "Две от числата имат по 6 цифри. Сравни ги цифра по цифра отляво надясно."], "100 001 и 100 000 имат по 6 цифри, а другите числа – по 5. При единиците 1 е повече от 0, затова 100 001 печели."),
      M("Кои числа имат 6 цифри?", ["100 000", "99 999", "456 789", "1 000 000", "305 040"], [0, 2, 4], ["Преброй цифрите.", "1 000 000 има 7 цифри, 99 999 – 5."], "В тях има три цифри за хилядите и още три след тях. 99 999 има една цифра по-малко, а 1 000 000 – една повече."),
      N("Кое число е с 1 по-голямо от 9 999?", 10000, ["9 999 + 1 = ?", "Всички деветки стават нули."], "9 999 + 1 = 10 000."),
      T("Как се казва числото 1 000 000?", ["милион", "един милион", "1 милион"], ["Това е 1000 хиляди.", "Започва с „мил…“."], "Милионът е 1000 пъти по хиляда. Пише се с единица и шест нули, а хилядата има само три."),
      N("Колко стотици общо има в 12 000?", 120, ["1 хиляда = 10 стотици.", "12 хиляди = 12 · 10 стотици."], "Във всяка хиляда има 10 стотици, а хилядите са 12: 12 · 10 = 120. Проверка: 120 · 100 = 12 000."),
      C("Как се чете числото 60 040?", ["шестдесет хиляди и четиридесет", "шестдесет хиляди и четири", "шестстотин хиляди и четиридесет", "шест хиляди и четиридесет"], 0, ["Прочети първо класа на хилядите, после останалите цифри.", "Класът на единиците е 040. Тук 4 е цифра на десетиците."], "60 хиляди и 40 единици – шестдесет хиляди и четиридесет."),
      N("В един град живеят триста и пет хиляди и двадесет души. Запиши броя с цифри.", 305020, ["Хилядите са 305.", "След хилядите се пишат още три цифри. Стотици няма, а десетиците са 2."], "305 хиляди и 20 = 305 020.", "души"),
      N("Кое число е равно на 70 000 + 4 000 + 300 + 6?", 74306, ["Една цифра липсва: няма десетици.", "На мястото на десетиците се пише 0."], "7 десетици хиляди, 4 хиляди, 3 стотици, 0 десетици и 6 единици – 74 306."),
      C("Петър записа „осем хиляди и седем“ като 807. Как е правилно?", ["8 070", "80 007", "8 007", "8 700"], 2, ["След хилядите се пишат още три цифри.", "Няма стотици и няма десетици. На тези места има 0."], "8 хиляди, 0 стотици, 0 десетици и 7 единици – 8 007."),
      M("В кои числа цифрата 4 показва 4 хиляди?", ["14 205", "40 612", "4 873", "52 487", "354 001"], [0, 2, 4], ["Хилядите са на четвърто място отдясно.", "Във всяко число преброй отдясно наляво до цифрата 4."], "В 14 205, 4 873 и 354 001 цифрата 4 е на мястото на хилядите. В 40 612 тя показва 40 хиляди, а в 52 487 – 4 стотици."),
      N("Запиши най-голямото четирицифрено число с цифрите 3, 0, 8 и 5. Използвай всяка цифра по веднъж.", 8530, ["Най-голямата цифра слагаш на мястото на хилядите.", "Останалите цифри нареди от по-голямата към по-малката."], "Нареждаме цифрите от най-голямата към най-малката: 8 530.")
    ]
  });

  add({
    id: "math.multidigit.add-sub", unitId: "math.multidigit", grade: 4, title: "Писмено събиране и изваждане",
    summary: "Събираш и изваждаш многоцифрени числа в колонка.", prereqs: ["math.multidigit.place-value", "math.arith.add-sub-100"],
    lesson: [
      { type: "text", html: "<p>Пишем числата едно под друго: единици под единици, десетици под десетици. Смятаме <b>отдясно наляво</b>.</p>" },
      { type: "example", html: "<p>4 568 + 2 775 = 7 343 (пренасяме 1 три пъти).<br>7 000 − 2 486 = 4 514 (заемаме от хилядите).</p>" },
      { type: "tip", html: "<p>Проверявай изваждането със събиране: 4 514 + 2 486 = 7 000 ✓</p>" }
    ],
    exercises: [
      N("Пресметни: 3 457 + 2 816", 6273, ["7 + 6 = 13 → пиши 3, пренеси 1.", "Продължи с десетиците: 5 + 1 + 1 = 7."], "3 457 + 2 816 = 6 273."),
      N("Пресметни: 10 000 − 3 728", 6272, ["Заемай от хилядите, защото горе има нули.", "Провери: ? + 3 728 = 10 000."], "10 000 − 3 728 = 6 272."),
      N("В едно село живеят 2 345 души, а в съседното – с 1 280 повече. Колко души живеят в съседното село?", 3625, ["„С … повече“ → събиране.", "2 345 + 1 280 = ?"], "2 345 + 1 280 = 3 625.", "души"),
      C("Към кое число е най-близо 4 987 + 3 012?", ["7 000", "8 000", "9 000", "800"], 1, ["Закръгли: 4 987 ≈ 5 000, 3 012 ≈ 3 000.", "5 000 + 3 000 = ?"], "4 987 + 3 012 = 7 999 ≈ 8 000."),
      M("Кои сборове са равни на 10 000?", ["6 500 + 3 500", "7 250 + 2 850", "9 999 + 1", "4 400 + 5 600", "5 005 + 4 995"], [0, 2, 3, 4], ["Пресметни всеки сбор.", "7 250 + 2 850 = 10 100."], "7 250 + 2 850 = 10 100, това е със 100 повече. При другите четири последните три цифри правят 1 000 и с хилядите става точно 10 000."),
      N("Умаляемото е 52 000, а разликата е 17 450. Колко е умалителят?", 34550, ["Умалител = умаляемо − разлика.", "52 000 − 17 450 = ?"], "52 000 − 17 450 = 34 550. Проверка: 52 000 − 34 550 = 17 450."),
      T("С кое действие проверяваме изваждането?", ["събиране", "със събиране", "събирането", "чрез събиране"], ["Разлика + умалител = умаляемо.", "Обратното действие на изваждането."], "Събирането връща това, което сме извадили. 900 − 300 = 600, а 600 + 300 пак е 900.")
    ],
    generator: "mathBigAddSub"
  });

  add({
    id: "math.multidigit.multiply", unitId: "math.multidigit", grade: 4, title: "Умножение на многоцифрени числа",
    summary: "Умножаваш многоцифрено число с едноцифрено и двуцифрено.", prereqs: ["math.arith.multiplication-table", "math.multidigit.place-value"],
    lesson: [
      { type: "text", html: "<p>Разлагаме числото и умножаваме всяка част: 324 · 3 = 300 · 3 + 20 · 3 + 4 · 3 = 900 + 60 + 12 = 972.</p>" },
      { type: "example", html: "<p>23 · 45 = 23 · 40 + 23 · 5 = 920 + 115 = 1 035.</p>" },
      { type: "tip", html: "<p>Умножение по 10, 100, 1000 – допиши толкова нули: 58 · 100 = 5 800.</p>" }
    ],
    exercises: [
      N("Пресметни: 214 · 3", 642, ["200 · 3 + 10 · 3 + 4 · 3.", "600 + 30 + 12 = ?"], "214 · 3 = 642."),
      N("Пресметни: 58 · 100", 5800, ["При умножение по 100 дописваш две нули.", "Напиши 58 и след него още две нули."], "58 · 100 = 5 800."),
      N("Пресметни: 36 · 25", 900, ["36 · 25 = 36 · 20 + 36 · 5.", "720 + 180 = ?"], "36 · 25 = 900."),
      N("Един билет струва 12 евро. Колко струват 35 билета?", 420, ["35 · 12 = 35 · 10 + 35 · 2.", "350 + 70 = ?"], "35 · 12 = 420 евро.", "евро"),
      C("Колко е 405 · 6?", ["2 430", "2 403", "24 030", "2 330"], 0, ["400 · 6 = 2 400.", "5 · 6 = 30. Събери."], "405 · 6 = 2 400 + 30 = 2 430."),
      M("Кои произведения са равни на 1 200?", ["12 · 100", "40 · 30", "24 · 50", "600 · 20", "300 · 4"], [0, 1, 2, 4], ["Пресметни всяко.", "600 · 20 = 12 000."], "Всички освен 600 · 20 дават 1 200.")
    ],
    generator: "mathBigMultiply"
  });

  add({
    id: "math.multidigit.divide", unitId: "math.multidigit", grade: 4, title: "Деление на многоцифрено число",
    summary: "Делиш писмено многоцифрено число на едноцифрено.", prereqs: ["math.arith.division-remainder", "math.multidigit.multiply"],
    lesson: [
      { type: "text", html: "<p>Делим <b>отляво надясно</b>. Взимаме толкова цифри, че да се получи число, поне колкото делителя; делим, умножаваме, изваждаме и сваляме следващата цифра.</p>" },
      { type: "example", html: "<p>864 : 4: 8 : 4 = 2; 6 : 4 = 1 (ост. 2); 24 : 4 = 6 → 216.</p>" },
      { type: "tip", html: "<p>Проверявай с умножение: 216 · 4 = 864 ✓. Деление на 10 или 100 маха нулите отзад: 4 500 : 100 = 45.</p>" }
    ],
    exercises: [
      N("Пресметни: 936 : 3", 312, ["9 : 3 = 3, 3 : 3 = 1, 6 : 3 = 2.", "Запиши цифрите една след друга."], "Делим поотделно: 900 : 3 = 300, 30 : 3 = 10, 6 : 3 = 2. Общо 312. Проверка: 312 · 3 = 936."),
      N("Пресметни: 4 500 : 100", 45, ["При деление на 100 махаш две нули.", "4 500 завършва на две нули. Зачеркни ги."], "4 500 е 45 стотици, затова 100 се събира в него 45 пъти. Проверка: 45 · 100 = 4 500."),
      N("Пресметни: 1 256 : 8", 157, ["Дели отляво надясно. Започни с 12 : 8.", "12 : 8 = 1 (ост. 4). Свали 5 и дели 45 на 8. После свали 6."], "12 : 8 = 1 (ост. 4). После 45 : 8 = 5 (ост. 5). Накрая 56 : 8 = 7. Проверка: 157 · 8 = 1 256."),
      N("720 ученици пътуват с 9 еднакво пълни автобуса. По колко ученици има във всеки?", 80, ["720 : 9 = ?", "Раздели 72 на 9 и допиши нулата."], "720 е 72 десетици. 72 : 9 = 8 десетици, тоест по 80 ученици. Проверка: 80 · 9 = 720.", "ученици"),
      C("Колко цифри има частното 2 436 : 6?", ["2", "3", "4"], 1, ["2 < 6, затова първото частично делимо е 24 (стотици).", "Започваме от стотиците → трицифрено частно."], "2 436 : 6 = 406 – три цифри."),
      M("Кои числа се делят на 7 без остатък?", ["714", "707", "721", "700", "750"], [0, 1, 2, 3], ["Намери близко кратно на 7, например 7 · 100, и сравни всяко число с него.", "707 = 700 + 7, 714 = 700 + 14, 721 = 700 + 21, 750 = 700 + 50. Кои от 7, 14, 21 и 50 се делят на 7?"], "700 = 7 · 100, 707 = 7 · 101, 714 = 7 · 102, 721 = 7 · 103. А 7 · 107 = 749, затова при 750 остава 1."),
      N("Колко е остатъкът при 1 000 : 7?", 6, ["7 · 142 = 994.", "1 000 − 994 = ?"], "1 000 : 7 = 142 (остатък 6).")
    ],
    generator: "mathBigDivide"
  });

  add({
    id: "math.multidigit.divisibility", unitId: "math.multidigit", grade: 5, title: "Признаци за делимост",
    summary: "Разпознаваш бързо дали число се дели на 2, 3, 5, 9 и 10.", prereqs: ["math.arith.division-remainder"],
    lesson: [
      { type: "text", html: "<ul><li><b>на 2</b> – последната цифра е четна (0, 2, 4, 6, 8)</li><li><b>на 5</b> – последната цифра е 0 или 5</li><li><b>на 10</b> – последната цифра е 0</li><li><b>на 3</b> / <b>на 9</b> – сборът от цифрите се дели на 3 / на 9</li></ul>" },
      { type: "example", html: "<p>3 456: 3 + 4 + 5 + 6 = 18 → дели се на 3 и на 9; последната цифра 6 е четна → дели се на 2.</p>" },
      { type: "tip", html: "<p><b>Просто</b> е число, по-голямо от 1, което се дели само на 1 и на себе си: 2, 3, 5, 7, 11, 13…</p>" }
    ],
    exercises: [
      C("Дели ли се 3 456 на 9?", ["Да", "Не"], 0, ["Събери цифрите.", "3 + 4 + 5 + 6 = 18. Дели ли се 18 на 9?"], "Сборът от цифрите е 18 – дели се на 9, значи и 3 456 се дели на 9."),
      M("Кои числа се делят на 5?", ["125", "350", "502", "1 005", "555"], [0, 1, 3, 4], ["Гледай само последната цифра.", "Трябва да е 0 или 5."], "125, 350, 1 005 и 555 завършват на 5 или 0."),
      N("Коя е най-малката цифра, която може да е на мястото на *, за да се дели 4*2 на 3?", 0, ["Сборът от цифрите е 4 + * + 2 = 6 + *.", "6 вече се дели на 3. Коя е най-малката цифра?"], "При * = 0: 402, сборът е 6 – дели се на 3."),
      C("Кое от числата е просто?", ["21", "27", "29", "33"], 2, ["Провери дали всяко се дели на 3 или на 7.", "21 = 3 · 7, 27 = 3 · 9, 33 = 3 · 11."], "29 се дели само на 1 и на 29 – то е просто."),
      M("Кои числа се делят и на 2, и на 3?", ["12", "18", "20", "27", "42"], [0, 1, 4], ["Трябва да е четно И сборът от цифрите да се дели на 3.", "20 – сбор 2; 27 – нечетно."], "Четни са 12, 18, 20 и 42. От тях сборът на цифрите се дели на 3 при 12 (1 + 2 = 3), 18 (1 + 8 = 9) и 42 (4 + 2 = 6). При 20 сборът е 2, а 27 е нечетно."),
      T("Как се нарича число, по-голямо от 1, което се дели само на 1 и на себе си?", ["просто", "просто число"], ["Например 2, 3, 5, 7, 11.", "Обратното е „съставно“."], "Такова число има точно два делителя. Например 7 се дели само на 1 и на 7. Числото 6 не е просто, защото се дели и на 2, и на 3 – то е съставно."),
      N("Колко е сборът от цифрите на 7 254?", 18, ["7 + 2 + 5 + 4.", "7 + 2 = 9, 9 + 5 = 14, …"], "7 + 2 + 5 + 4 = 18 – затова 7 254 се дели на 9.")
    ],
    generator: "mathDivisibility"
  });

  add({
    id: "math.multidigit.gcd-lcm", unitId: "math.multidigit", grade: 5, title: "НОД и НОК",
    summary: "Намираш най-голям общ делител и най-малко общо кратно.", prereqs: ["math.multidigit.divisibility", "math.multidigit.multiply"],
    lesson: [
      { type: "text", html: "<p><b>НОД</b> – най-голямото число, на което се делят и двете. <b>НОК</b> – най-малкото число, което се дели и на двете. Помага разлагането на <b>прости множители</b>.</p>" },
      { type: "example", html: "<p>12 = 2 · 2 · 3, 18 = 2 · 3 · 3.<br>НОД(12, 18) = 2 · 3 = 6 (общите множители).<br>НОК(12, 18) = 2 · 2 · 3 · 3 = 36.</p>" },
      { type: "tip", html: "<p>НОД · НОК = произведението на двете числа: 6 · 36 = 12 · 18 = 216.</p>" }
    ],
    exercises: [
      N("Намери НОД(24, 36).", 12, ["24 = 2 · 2 · 2 · 3, 36 = 2 · 2 · 3 · 3.", "Общи са 2 · 2 · 3."], "Общите прости множители са 2, 2 и 3, затова НОД = 2 · 2 · 3 = 12. И 6 е общ делител, но не е най-големият."),
      N("Намери НОК(4, 6).", 12, ["Кратни на 6: 6, 12, 18…", "Кое от тях се дели и на 4?"], "12 : 4 = 3 и 12 : 6 = 2, а нито едно по-малко число не се дели и на 4, и на 6. Произведението 4 · 6 = 24 също е общо кратно, но не е най-малкото."),
      N("Намери НОК(8, 12).", 24, ["Кратни на 12: 12, 24, 36…", "Кое е първото от тях, което се дели и на 8?"], "8 = 2 · 2 · 2, а 12 = 2 · 2 · 3. Трябват три двойки и една тройка: 2 · 2 · 2 · 3 = 24. Произведението 8 · 12 = 96 също е общо кратно, но не е най-малкото."),
      C("Кое е разлагането на 60 на прости множители?", ["2 · 30", "2 · 2 · 3 · 5", "6 · 10", "2 · 3 · 10"], 1, ["Всички множители трябва да са прости числа.", "30, 6 и 10 не са прости."], "60 = 2 · 2 · 3 · 5."),
      M("Кои числа са общи делители на 18 и 30?", ["1", "2", "3", "5", "6", "9"], [0, 1, 2, 4], ["Делители на 18: 1, 2, 3, 6, 9, 18.", "Кои от тях делят и 30?"], "Общите делители са 1, 2, 3 и 6; НОД(18, 30) = 6."),
      N("Два автобуса тръгват едновременно от една спирка. Първият тръгва на всеки 10 минути, вторият – на всеки 15 минути. След колко минути пак ще тръгнат заедно?", 30, ["Търсиш число, кратно и на 10, и на 15.", "НОК(10, 15) = ?"], "НОК(10, 15) = 30 минути.", "минути"),
      T("Как се записва съкратено „най-малко общо кратно“?", ["НОК"], ["Вземи първите букви на думите.", "Н… О… К…"], "Буквите са началните: Най-малко Общо Кратно. Не го бъркай с НОД – най-голям общ делител. НОК(4, 6) = 12, а НОД(4, 6) = 2.")
    ],
    generator: "mathGcdLcm"
  });

  /* ---------- Геометрия ---------- */
  add({
    id: "math.geometry.shapes", unitId: "math.geometry", grade: 1, title: "Геометрични фигури",
    summary: "Разпознаваш отсечка, триъгълник, квадрат, правоъгълник и кръг.", prereqs: [],
    lesson: [
      { type: "text", html: "<p><b>Отсечка</b> – част от права между две точки. <b>Триъгълник</b> – 3 страни и 3 върха. <b>Правоъгълник</b> – 4 страни и 4 прави ъгъла. <b>Квадрат</b> – правоъгълник с 4 равни страни. <b>Кръг</b> – няма ъгли.</p>" },
      { type: "example", html: "<p>Листът на тетрадката е правоъгълник. Плочката на пода често е квадрат. Колелото е кръг.</p>" },
      { type: "tip", html: "<p>Всеки квадрат е правоъгълник, но не всеки правоъгълник е квадрат.</p>" }
    ],
    exercises: [
      N("Колко страни има триъгълникът?", 3, ["„Три-ъгълник“ – колко ъгъла?", "Колкото ъгли, толкова страни."], "Опри краищата на 3 сламки и ще видиш триъгълник. Всяка сламка е една страна."),
      N("Колко върха има правоъгълникът?", 4, ["Върхът е точката, където се срещат две страни.", "Правоъгълникът има толкова върхове, колкото ъгли. Преброй ги."], "Листът от тетрадката е правоъгълник. Пипни крайчетата му: две горе и две долу. Това са 4 върха."),
      C("Коя фигура няма ъгли?", ["квадрат", "триъгълник", "кръг", "правоъгълник"], 2, ["Търси фигура без прави страни.", "Помисли коя от фигурите може да се търкаля."], "Прокарай пръст по края на кръга: линията завива гладко. При другите фигури пръстът стига до ъгъл."),
      M("Кои фигури имат 4 страни?", ["квадрат", "триъгълник", "правоъгълник", "кръг", "петоъгълник"], [0, 2], ["Преброй страните на всяка фигура.", "Кръгът няма страни, триъгълникът има 3, а петоъгълникът – 5."], "И двете фигури имат 4 страни. При квадрата те са равни, а при правоъгълника две може да са по-дълги."),
      C("Как се нарича частта от права между две точки?", ["отсечка", "кръг", "квадрат"], 0, ["Тя има начало и край.", "Прилича на опънат конец между два пирона."], "Думата прилича на „отсичам“: взимаме парче от дълга права. То има начало и край."),
      C("Кое е вярно?", ["Всеки правоъгълник е квадрат.", "Всеки квадрат е правоъгълник.", "Кръгът има 1 ъгъл.", "Триъгълникът има 4 върха."], 1, ["Квадратът има 4 прави ъгъла.", "Правоъгълникът не винаги има равни страни."], "Квадратът има 4 прави ъгъла, затова е правоъгълник. Но страните на правоъгълника може да са различни."),
      N("Колко страни има квадратът?", 4, ["Проследи с пръст края на квадрата.", "Горе, долу, вляво и вдясно."], "Обикаляме квадрата: горе, вдясно, долу, вляво. Страните са 4."),
      C("Срязваш правоъгълен лист по права линия от единия ъгъл до срещуположния. Какво получаваш?", ["два квадрата", "два правоъгълника", "два триъгълника", "два кръга"], 2, ["Начертай правоъгълник и свържи два срещуположни върха.", "Преброй страните на всяка от двете части."], "Всяка част има 3 страни. Получаваш два триъгълника."),
      C("Правоъгълник има 4 равни страни. Как още се нарича тази фигура?", ["квадрат", "триъгълник", "кръг"], 0, ["Ъглите са прави, а страните са равни.", "Плочката на пода често има такава форма."], "Когато всички страни са еднакво дълги, правоъгълникът е квадрат. Квадрат е и всяка стена на зарчето."),
      N("Отбелязваш върховете на правоъгълник. Колко отсечки ще начертаеш, за да стане фигурата?", 4, ["Отсечките са страните на правоъгълника.", "Тръгни от един връх, обиколи фигурата и брой страните."], "Правоъгълникът има 4 страни, затова чертаеш 4 отсечки."),
      C("Ани казва: „Фигурата има 4 страни, значи е квадрат.“ Права ли е?", ["Не, и правоъгълникът има 4 страни.", "Не, квадратът има 3 страни.", "Да, всяка фигура с 4 страни е квадрат."], 0, ["Кои фигури с 4 страни познаваш?", "На листа от тетрадката две страни са по-дълги. Квадрат ли е той?"], "Листът от тетрадката също има 4 страни, но две са по-дълги. При квадрата и четирите са равни."),
      M("Кои фигури можеш да начертаеш само с линийка?", ["триъгълник", "кръг", "квадрат", "правоъгълник"], [0, 2, 3], ["С линийка се чертаят прави линии.", "Коя фигура е заградена с извита линия?"], "Триъгълникът, квадратът и правоъгълникът имат прави страни. Кръгът е заграден с извита линия.")
    ]
  });

  add({
    id: "math.geometry.perimeter", unitId: "math.geometry", grade: 3, title: "Обиколка (периметър)",
    summary: "Намираш обиколката на триъгълник, правоъгълник и квадрат.", prereqs: ["math.geometry.shapes", "math.arith.add-sub-100"],
    lesson: [
      { type: "text", html: "<p><b>Обиколката</b> (периметърът) е сборът от дължините на всички страни.<br>Правоъгълник: P = a + b + a + b. Квадрат: P = a + a + a + a.</p>" },
      { type: "example", html: "<p>Правоъгълник 6 см на 4 см: P = 6 + 4 + 6 + 4 = 20 см.</p>" },
      { type: "tip", html: "<p>Всички страни трябва да са в една мерна единица: 1 дм = 10 см, 1 м = 100 см.</p>" }
    ],
    exercises: [
      N("Колко е обиколката на квадрат със страна 10 см?", 40, ["Квадратът има 4 равни страни.", "10 + 10 + 10 + 10 = ?"], "Обикаляме четирите равни страни: 10 + 10 + 10 + 10 = 40 см.", "см"),
      N("Правоъгълник има страни 12 см и 5 см. Колко е обиколката му?", 34, ["Събери четирите страни: две по 12 см и две по 5 см.", "12 + 12 = 24, 5 + 5 = 10. Събери ги."], "Две страни са по 12 см: 12 + 12 = 24. Другите две са по 5 см: 5 + 5 = 10. Общо 24 + 10 = 34 см.", "см"),
      N("Триъгълник има страни 6 см, 8 см и 10 см. Колко е обиколката му?", 24, ["Събери трите страни.", "6 + 8 + 10 = ?"], "P = 6 + 8 + 10 = 24 см.", "см"),
      N("Триъгълник има страни 20 см, 30 см и 40 см. Колко е обиколката му?", 90, ["Събери трите страни.", "20 + 30 = 50. Добави 40."], "Минаваме по трите страни: 20 + 30 = 50, 50 + 40 = 90 см.", "см"),
      C("Двор е правоъгълник 20 м на 14 м. Колко метра ограда трябват около него?", ["34 м", "68 м", "280 м", "54 м"], 1, ["Оградата е обиколката.", "20 + 20 = 40, 14 + 14 = 28. Събери ги."], "Оградата минава по четирите страни: 20 + 20 = 40 и 14 + 14 = 28. Общо 40 + 28 = 68 м. 34 м стигат само за две страни."),
      M("Кои правоъгълници имат обиколка 20 см?", ["6 см и 4 см", "5 см и 5 см", "8 см и 3 см", "9 см и 1 см", "7 см и 2 см"], [0, 1, 3], ["Обиколка 20 см означава, че a + b = 10 см.", "8 + 3 = 11, 7 + 2 = 9."], "Например 6 + 4 + 6 + 4 = 10 + 10 = 20. Същото е при 5 и 5 и при 9 и 1. При 8 и 3 излиза 22, а при 7 и 2 – 18."),
      N("Всяка страна на триъгълник е 20 см. Колко е обиколката му?", 60, ["Трите страни са равни.", "20 + 20 + 20 = ?"], "Трите страни са еднакви: 20 + 20 = 40, 40 + 20 = 60 см.", "см")
    ],
    generator: "mathPerimeter"
  });

  add({
    id: "math.geometry.area-rectangle", unitId: "math.geometry", grade: 4, title: "Лице на правоъгълник и квадрат",
    summary: "Намираш лицето на правоъгълник и квадрат.", prereqs: ["math.geometry.perimeter", "math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p><b>Лицето</b> показва колко квадратчета 1 см<sup>2</sup> покриват фигурата.<br>Правоъгълник: S = a · b. Квадрат: S = a · a.</p>" },
      { type: "example", html: "<p>Правоъгълник 6 см на 4 см: S = 6 · 4 = 24 см<sup>2</sup> – 4 реда по 6 квадратчета.</p>" },
      { type: "tip", html: "<p>Не бъркай: обиколката е в см, а лицето – в см<sup>2</sup>. 1 дм<sup>2</sup> = 100 см<sup>2</sup>, 1 м<sup>2</sup> = 10 000 см<sup>2</sup>.</p>" }
    ],
    exercises: [
      N("Правоъгълник има страни 8 см и 6 см. Колко е лицето му?", 48, ["S = a · b.", "8 · 6 = ?"], "S = 8 · 6 = 48 см².", "см²"),
      N("Колко е лицето на квадрат със страна 7 см?", 49, ["S = a · a.", "7 · 7 = ?"], "S = 7 · 7 = 49 см².", "см²"),
      N("Стая е 5 м на 4 м. Колко квадратни метра е подът?", 20, ["Подът е правоъгълник.", "5 · 4 = ?"], "S = 5 · 4 = 20 м².", "м²"),
      N("Лицето на правоъгълник е 54 см², а едната страна е 9 см. Колко е другата страна?", 6, ["S = a · b, значи b = S : a.", "54 : 9 = ?"], "b = 54 : 9 = 6 см.", "см"),
      C("Квадрат има лице 64 см². Колко е обиколката му?", ["16 см", "32 см", "64 см", "8 см"], 1, ["Първо намери страната: ? · ? = 64.", "Страната е 8 см. P = 4 · 8."], "a = 8 см, P = 4 · 8 = 32 см."),
      M("Кои правоъгълници имат лице 36 см²?", ["4 см и 9 см", "6 см и 6 см", "12 см и 3 см", "10 см и 8 см", "18 см и 2 см"], [0, 1, 2, 4], ["Умножи страните на всеки.", "10 · 8 = 80."], "4 · 9 = 36, 6 · 6 = 36, 12 · 3 = 36, 18 · 2 = 36. А 10 · 8 = 80, това е много повече."),
      N("Колко квадратни сантиметра има в 1 дм²?", 100, ["1 дм = 10 см.", "1 дм² = 10 см · 10 см."], "1 дм² = 10 · 10 = 100 см².", "см²")
    ],
    generator: "mathAreaRect"
  });

  add({
    id: "math.geometry.angles", unitId: "math.geometry", grade: 5, title: "Ъгли",
    summary: "Разпознаваш видовете ъгли и използваш сбора от ъглите в триъгълник.", prereqs: ["math.geometry.shapes"],
    lesson: [
      { type: "text", html: "<ul><li><b>остър</b> – по-малък от 90°</li><li><b>прав</b> – точно 90°</li><li><b>тъп</b> – между 90° и 180°</li><li><b>изправен</b> – 180°</li></ul>" },
      { type: "example", html: "<p>Сборът от ъглите на всеки триъгълник е <b>180°</b>. Ако два ъгъла са 50° и 60°, третият е 180° − 50° − 60° = 70°.</p>" },
      { type: "tip", html: "<p>Съседните ъгли имат сбор 180°. Връхните ъгли са равни.</p>" }
    ],
    exercises: [
      N("В триъгълник два ъгъла са 50° и 60°. Колко градуса е третият?", 70, ["Сборът от ъглите е 180°.", "180 − 50 − 60 = ?"], "180° − 50° − 60° = 70°.", "°"),
      C("Какъв е ъгъл от 90°?", ["остър", "прав", "тъп", "изправен"], 1, ["Като ъгъла на лист хартия.", "90° точно."], "Правият ъгъл е точно 90°, като ъгъла на квадрат. Острият е по-малък от 90°, тъпият е между 90° и 180°, а изправеният е 180°."),
      N("Колко градуса е изправеният ъгъл?", 180, ["Изправеният ъгъл изглежда като права линия.", "Той е два прави ъгъла: 2 · 90°."], "Раменете на изправения ъгъл лежат на една права и сочат в противоположни посоки. Това е половин оборот: 360° : 2 = 180°.", "°"),
      N("Два ъгъла са връхни. Единият е 35°. Колко градуса е другият?", 35, ["Връхните ъгли са равни.", "Не е нужно да смяташ."], "Връхните ъгли са равни: 35°.", "°"),
      M("Кои ъгли са тъпи?", ["45°", "100°", "90°", "170°", "135°"], [1, 3, 4], ["Тъп = между 90° и 180°.", "90° е прав, не тъп."], "Тъпият ъгъл е по-голям от 90° и по-малък от 180°. Такива са 100°, 135° и 170°. Ъгълът 45° е остър, а 90° е точно прав – границата не влиза."),
      N("В правоъгълен триъгълник единият остър ъгъл е 25°. Колко е другият остър ъгъл?", 65, ["Единият ъгъл е 90°. Двата остри заедно правят 90°.", "90 − 25 = ?"], "180° − 90° − 25° = 65°.", "°"),
      T("Как се нарича ъгъл, по-малък от 90°?", ["остър", "остър ъгъл"], ["Той е „тесен“ и „бодлив“.", "Обратното на тъп."], "Острият ъгъл е между 0° и 90°, например 30° или 45°. При 90° ъгълът вече е прав, а между 90° и 180° – тъп.")
    ],
    generator: "mathAngles"
  });

  add({
    id: "math.geometry.area-triangle", unitId: "math.geometry", grade: 5, title: "Лице на триъгълник и успоредник",
    summary: "Намираш лице чрез страна и височина.", prereqs: ["math.geometry.area-rectangle"],
    lesson: [
      { type: "text", html: "<p><b>Успоредник:</b> S = a · h<sub>a</sub>. <b>Триъгълник:</b> S = a · h<sub>a</sub> : 2. Височината h<sub>a</sub> е перпендикулярна на страната a.</p>" },
      { type: "example", html: "<p>Триъгълник със страна 10 cm и височина 6 cm: S = 10 · 6 : 2 = 30 cm<sup>2</sup>.</p>" },
      { type: "tip", html: "<p>При правоъгълен триъгълник катетите са височини един към друг: S = a · b : 2. Триъгълникът е половин успоредник!</p>" }
    ],
    exercises: [
      N("Триъгълник има страна 12 cm и височина към нея 5 cm. Колко е лицето му?", 30, ["S = a · h : 2.", "12 · 5 = 60. Раздели на 2."], "S = 12 · 5 : 2 = 30 cm².", "cm²"),
      N("Правоъгълен триъгълник има катети 6 cm и 8 cm. Колко е лицето му?", 24, ["Катетите са страна и височина един към друг.", "6 · 8 : 2 = ?"], "S = 6 · 8 : 2 = 24 cm².", "cm²"),
      N("Успоредник има страна 9 cm и височина към нея 4 cm. Колко е лицето му?", 36, ["S = a · h (без делене на 2).", "9 · 4 = ?"], "S = 9 · 4 = 36 cm².", "cm²"),
      C("Квадрат със страна 10 cm е разрязан по диагонала на два триъгълника. Колко е лицето на единия триъгълник?", ["100 cm²", "50 cm²", "20 cm²", "40 cm²"], 1, ["Лицето на квадрата е 100 cm².", "Двата триъгълника са равни."], "100 : 2 = 50 cm²."),
      N("Триъгълник има лице 40 cm² и страна 10 cm. Колко е височината към тази страна?", 8, ["S = a · h : 2, значи a · h = 2 · S = 80.", "h = 80 : 10."], "h = 2 · 40 : 10 = 8 cm.", "cm"),
      M("Кои триъгълници имат лице 24 cm²?", ["a = 8 cm, h = 6 cm", "a = 12 cm, h = 4 cm", "a = 6 cm, h = 4 cm", "a = 16 cm, h = 3 cm", "a = 24 cm, h = 1 cm"], [0, 1, 3], ["Трябва a · h = 48.", "6 · 4 = 24 и 24 · 1 = 24 – дават лице 12."], "8 · 6, 12 · 4 и 16 · 3 дават 48, а 48 : 2 = 24.")
    ],
    generator: "mathAreaTriangle"
  });

  add({
    id: "math.geometry.volume", unitId: "math.geometry", grade: 5, title: "Обем на куб и правоъгълен паралелепипед",
    summary: "Намираш обем и превръщаш в литри.", prereqs: ["math.geometry.area-rectangle", "math.powers.squares-cubes"],
    lesson: [
      { type: "text", html: "<p><b>Обемът</b> показва колко кубчета 1 cm<sup>3</sup> побира тялото.<br>Правоъгълен паралелепипед: V = a · b · c. Куб: V = a<sup>3</sup>.</p>" },
      { type: "example", html: "<p>Кутия 5 cm × 4 cm × 3 cm: V = 5 · 4 · 3 = 60 cm<sup>3</sup>.</p>" },
      { type: "tip", html: "<p>1 dm<sup>3</sup> = 1 литър = 1000 cm<sup>3</sup>.</p>" }
    ],
    exercises: [
      N("Кутия е 6 cm на 5 cm на 4 cm. Колко е обемът ѝ?", 120, ["V = a · b · c.", "6 · 5 = 30, 30 · 4 = ?"], "V = 6 · 5 · 4 = 120 cm³.", "cm³"),
      N("Куб има ръб 3 cm. Колко е обемът му?", 27, ["V = a · a · a.", "3 · 3 · 3 = ?"], "V = 3³ = 27 cm³.", "cm³"),
      N("Аквариум е 50 cm на 30 cm на 40 cm. Колко литра вода побира? (1 l = 1000 cm³)", 60, ["V = 50 · 30 · 40 cm³.", "60 000 cm³ : 1000 = ? литра."], "V = 60 000 cm³ = 60 l.", "l"),
      C("Колко кубчета с ръб 1 cm се събират в куб с ръб 2 cm?", ["4", "6", "8", "12"], 2, ["V = 2 · 2 · 2.", "2 реда по 2 кубчета, на 2 етажа."], "2 · 2 · 2 = 8 кубчета."),
      N("Обемът на кутия е 96 cm³, а дъното ѝ е 4 cm на 6 cm. Колко е височината ѝ?", 4, ["Лицето на дъното е 4 · 6 = 24 cm².", "Височина = V : 24."], "96 : 24 = 4 cm.", "cm"),
      M("Кои мерни единици са за обем?", ["cm³", "m²", "литър", "dm³", "cm"], [0, 2, 3], ["Обемът е в „кубични“ единици.", "m² е за лице, cm – за дължина."], "Обемът показва колко кубчета побира тялото, затова единиците му са кубични: cm³, dm³. Литърът също е за обем: 1 литър = 1 dm³. С m² мерим лице, а с cm – дължина.")
    ],
    generator: "mathVolume"
  });

  add({
    id: "math.geometry.circle", unitId: "math.geometry", grade: 6, title: "Окръжност и кръг",
    summary: "Намираш дължина на окръжност и лице на кръг.", prereqs: ["math.geometry.area-rectangle", "math.decimals.multiply-divide"],
    lesson: [
      { type: "text", html: "<p><b>Радиус</b> r – от центъра до окръжността. <b>Диаметър</b> d = 2 · r.<br>Дължина на окръжност: C = 2 · π · r. Лице на кръг: S = π · r<sup>2</sup>. π ≈ 3,14.</p>" },
      { type: "example", html: "<p>r = 5 cm: C = 2 · 3,14 · 5 = 31,4 cm; S = 3,14 · 25 = 78,5 cm<sup>2</sup>.</p>" },
      { type: "tip", html: "<p>π е малко повече от 3: обиколката е малко повече от 3 диаметъра.</p>" }
    ],
    exercises: [
      N("Окръжност има радиус 10 cm. Колко е дължината ѝ? (π ≈ 3,14)", 62.8, ["C = 2 · π · r.", "2 · 3,14 · 10 = 6,28 · 10."], "C = 62,8 cm.", "cm", 0.01),
      N("Кръг има радиус 3 cm. Колко е лицето му? (π ≈ 3,14)", 28.26, ["S = π · r².", "3² = 9; 3,14 · 9 = ?"], "S = 3,14 · 9 = 28,26 cm².", "cm²", 0.01),
      N("Диаметърът на колело е 50 cm. Колко е радиусът?", 25, ["Радиусът е половин диаметър.", "50 : 2 = ?"], "Диаметърът се състои от два радиуса: d = 2 · r. Затова r = 50 : 2 = 25 cm. Ако умножиш 50 по 2, получаваш диаметъра на колело с радиус 50 cm.", "cm"),
      C("Кое е вярно?", ["d = r : 2", "d = 2 · r", "d = r", "d = r · r"], 1, ["Диаметърът минава през центъра от край до край.", "Той е два радиуса."], "d = 2 · r."),
      N("Колело с диаметър 60 cm се завърта веднъж. Колко сантиметра изминава? (π ≈ 3,14)", 188.4, ["Изминава дължината на окръжността: C = π · d.", "3,14 · 60 = ?"], "C = 3,14 · 60 = 188,4 cm.", "cm", 0.01),
      M("Кои твърдения са верни?", ["Всички радиуси на една окръжност са равни.", "Диаметърът е два пъти по-дълъг от радиуса.", "π е точно 3,14.", "Лицето на кръг е π · r<sup>2</sup>."], [0, 1, 3], ["3,14 е само приближение на π.", "Останалите са формули от урока."], "π ≈ 3,14159… – 3,14 е закръглена стойност.")
    ],
    generator: "mathCircle"
  });

  /* ---------- Диаграми и координатна система ---------- */
  add({
    id: "math.graphs.charts", unitId: "math.graphs", grade: 4, title: "Таблици и диаграми",
    summary: "Четеш данни от таблица и стълбовидна диаграма.", prereqs: ["math.numbers.compare", "math.arith.add-sub-100"],
    lesson: [
      { type: "text", html: "<p>Данните подреждаме в <b>таблица</b> или ги рисуваме като <b>стълбовидна диаграма</b>: колкото по-висок стълбът, толкова по-голяма стойността.</p>" },
      { type: "example", html: "<table><tr><th>Ден</th><th>Пон</th><th>Вт</th><th>Ср</th></tr><tr><td>Прочетени страници</td><td>12</td><td>20</td><td>8</td></tr></table><p>Най-много – във вторник. Общо: 12 + 20 + 8 = 40 страници.</p>" },
      { type: "tip", html: "<p>Винаги гледай мащаба: ако едно квадратче е 2 ученици, 5 квадратчета са 10 ученици.</p>" }
    ],
    exercises: [
      N("Продадени сладоледи: пон 15, вт 20, ср 10, чт 25, пт 30. Колко сладоледа са продадени общо?", 100, ["Събери всички стойности.", "15 + 20 = 35, + 10 = 45, + 25 = 70, + 30 = ?"], "15 + 20 + 10 + 25 + 30 = 100.", "сладоледа"),
      C("Продадени сладоледи: пон 15, вт 20, ср 10, чт 25, пт 30. В кой ден са продадени най-много?", ["понеделник", "сряда", "четвъртък", "петък"], 3, ["Търси най-голямото число.", "30 е най-голямо."], "Сравняваме броя сладоледи, а не реда на дните: 30 е повече от 25, 20, 15 и 10. Числото 30 стои до „пт“, тоест петък."),
      N("Продадени сладоледи: ср 10, чт 25. С колко повече са продадени в четвъртък, отколкото в сряда?", 15, ["„С колко повече“ → изваждане.", "25 − 10 = ?"], "25 − 10 = 15.", "сладоледа"),
      C("На диаграма всяко квадратче е 2 ученици. Стълбът „футбол“ има 7 квадратчета. Колко ученици обичат футбол?", ["7", "9", "14", "2"], 2, ["Всяко квадратче = 2 ученици.", "7 · 2 = ?"], "7 · 2 = 14 ученици."),
      M("Анкета за любим домашен любимец: котка 8, куче 12, рибка 3, папагал 5 гласа. Кои са избрани от повече от 5 деца?", ["котка", "куче", "рибка", "папагал"], [0, 1], ["„Повече от 5“ – 5 не се брои.", "8 > 5, 12 > 5, 3 < 5, 5 = 5."], "Котката (8) и кучето (12)."),
      T("Как се нарича диаграма, в която всяка стойност е показана със стълб?", ["стълбовидна", "стълбовидна диаграма", "стълбчеста", "стълбчеста диаграма", "стълбова", "стълбова диаграма"], ["Стойността е височината на стълба.", "стълбо…"], "Името идва от думата „стълб“. Колкото по-висок е стълбът, толкова по-голяма е стойността, затова лесно сравняваме.")
    ],
    generator: "mathCharts"
  });

  add({
    id: "math.graphs.coordinate-plane", unitId: "math.graphs", grade: 6, title: "Правоъгълна координатна система",
    summary: "Намираш и записваш точки по техните координати.", prereqs: ["math.integers.intro", "math.graphs.charts"],
    lesson: [
      { type: "text", html: "<p>Две перпендикулярни числови оси: хоризонтална <b>x</b> (абсциса) и вертикална <b>y</b> (ордината). Пресичат се в <b>координатното начало</b> O(0; 0). Точка се записва A(x; y).</p>" },
      { type: "example", html: "<p>A(3; −2): от O вървим 3 надясно и 2 надолу.</p>" },
      { type: "tip", html: "<p>Квадранти (обратно на часовника): I (+; +), II (−; +), III (−; −), IV (+; −). Първо е x – „първо по коридора, после по стълбите“.</p>" }
    ],
    exercises: [
      N("Каква е абсцисата на точката M(5; −3)?", 5, ["Абсцисата е x – първото число.", "M(x; y)."], "В записа M(x; y) абсцисата x показва колко вървим наляво или надясно. Тук вървим 5 надясно. Числото −3 е ординатата – то е за посоката нагоре и надолу."),
      N("Каква е ординатата на точката M(5; −3)?", -3, ["Ординатата е y – второто число.", "Внимавай за знака."], "Ординатата показва колко вървим нагоре или надолу. Минусът значи 3 надолу, затова е −3, а не 3. Числото 5 е абсцисата."),
      C("В кой квадрант е точката P(−2; 4)?", ["I", "II", "III", "IV"], 1, ["x е отрицателно, y е положително.", "(−; +) е горе вляво."], "От началото вървим 2 наляво (x = −2) и 4 нагоре (y = 4). Горе вляво е II квадрант. В IV квадрант знаците са обратни: (+; −)."),
      C("Къде лежи точката (0; 6)?", ["на оста x", "на оста y", "в I квадрант", "в началото"], 1, ["x = 0 – не се движим наляво или надясно.", "Само нагоре по вертикалната ос."], "Точка с x = 0 лежи на оста y."),
      M("Кои точки лежат в III квадрант?", ["A(−1; −5)", "B(3; −2)", "C(−4; −4)", "D(−2; 3)", "E(−7; −1)"], [0, 2, 4], ["III квадрант: (−; −).", "И двете координати трябва да са отрицателни."], "A, C и E имат две отрицателни координати."),
      T("Как се нарича точката O(0; 0)?", ["координатно начало", "начало", "началото", "координатното начало"], ["Там се пресичат осите.", "Оттам „започваме“."], "В O се пресичат двете оси и оттам броим и по x, и по y. Затова и двете координати на тази точка са 0."),
      N("Точката A(2; 3) се премества 5 единици наляво. Каква става абсцисата ѝ?", -3, ["Наляво → x намалява.", "2 − 5 = ?"], "2 − 5 = −3. Новата точка е (−3; 3).")
    ],
    generator: "mathCoordQuadrant"
  });

  /* ---------- Обикновени дроби ---------- */
  G("mathFractionIntro", function (rng) {
    var d = ri(rng, 2, 12), k = ri(rng, 1, d - 1), thing = pick(rng, ["Пица", "Торта", "Шоколад", "Лента"]);
    var left = rng() < 0.4, ans = left ? (d - k) + "/" + d : k + "/" + d;
    var lenta = thing === "Лента";
    return choiceEx(rng, thing + " е разделен" + (thing === "Шоколад" ? "" : "а") + " на " + d + " равни части. " + (lenta ? "Оцветихме " : "Изядохме ") + k + (k === 1 ? " част" : " части") + ". Каква част от " + (thing === "Шоколад" ? "шоколада" : thing.toLowerCase() + "та") + " " + (left ? (lenta ? "остана неоцветена" : "остана") : (lenta ? "оцветихме" : "изядохме")) + "?",
      ans, [d + "/" + k, left ? k + "/" + d : (d - k) + "/" + d, k + "/" + (d + 1), (d - k) + "/" + k, "1/" + d],
      ["Знаменателят показва на колко равни части е разделено цялото.", left ? "Числителят показва колко части " + (lenta ? "не са оцветени" : "са останали") + ": " + d + " − " + k + " = ?" : "Числителят показва колко части " + (lenta ? "сме оцветили" : "сме изяли") + "."],
      "Знаменателят е " + d + ", защото всички равни части са " + d + ". Числителят е броят на " + (lenta ? (left ? "неоцветените" : "оцветените") : left ? "останалите" : "изядените") + " части: " + (left ? d + " − " + k + " = " + (d - k) : k) + ". Дробта е " + ans + ".");
  });

  add({
    id: "math.fractions.intro", unitId: "math.fractions", grade: 4, title: "Какво е дроб",
    summary: "Разбираш дробта като част от цяло: числител и знаменател.", prereqs: ["math.arith.division", "math.geometry.shapes"],
    lesson: [
      { type: "text", html: "<p>Дробта показва част от цяло. В <b>3/4</b>: <b>знаменателят</b> 4 (долу) казва на колко равни части е разделено цялото, а <b>числителят</b> 3 (горе) – колко от тях взимаме.</p>" },
      { type: "example", html: "<p>Пица, разрязана на 4 равни парчета. Изяждаме 3 → изядени са 3/4, остава 1/4.</p>" },
      { type: "tip", html: "<p>Дробната черта е знак за деление: 3/4 = 3 : 4. Когато числителят е равен на знаменателя, дробта е 1 цяло: 4/4 = 1.</p>" }
    ],
    exercises: [
      C("Торта е разрязана на 8 равни парчета. Изядени са 3. Каква част от тортата е изядена?", ["3/8", "8/3", "5/8", "3/5"], 0, ["Цялото е разделено на 8 части → знаменател 8.", "Взимаме 3 части → числител 3."], "Всички парчета са 8 – това е знаменателят. Изядените са 3 – това е числителят. 5/8 е частта, която остава, а 3/5 сравнява изядените парчета с останалите, не с цялата торта."),
      N("Какъв е знаменателят на дробта 5/7?", 7, ["Знаменателят е под дробната черта.", "Горното число е числителят. Кое е долното?"], "Знаменателят е под чертата и казва на колко равни части е разделено цялото – тук на 7. Числото 5 е числителят: толкова части взимаме."),
      T("Как се нарича числото над дробната черта?", ["числител", "числителят"], ["То показва колко части взимаме.", "Започва с „чис…“."], "Числителят брои взетите части: в 3/4 взимаме 3 от 4 равни части. Под чертата е знаменателят – той казва на колко части е разделено цялото."),
      C("Коя дроб означава „половина“?", ["1/3", "2/1", "1/2", "1/4"], 2, ["Половина = цялото, разделено на 2.", "Взимаме 1 от 2 части."], "Делим цялото на 2 равни части и взимаме 1 от тях – това е 1/2. Обърнатата дроб 2/1 е равна на 2 цели, а 1/4 е половината от половината."),
      M("Кои дроби са по-малки от едно цяло?", ["3/4", "5/5", "2/7", "9/8", "1/10"], [0, 2, 4], ["Дробта е по-малка от 1, когато числителят е по-малък от знаменателя.", "5/5 = 1, а 9/8 е повече от 1."], "При 3/4, 2/7 и 1/10 взимаме по-малко части, отколкото има цялото. При 5/5 взимаме всички и получаваме точно 1, а 9/8 е повече от 1."),
      N("Колко четвъртини има в едно цяло?", 4, ["Една четвъртина е 1/4.", "4/4 = 1."], "1 = 4/4 – четири четвъртини."),
      C("Лента е разделена на 5 равни части. Оцветени са 2. Каква част НЕ е оцветена?", ["2/5", "3/5", "5/3", "3/2"], 1, ["Неоцветени са 5 − 2 части.", "3 части от 5."], "Оцветени са 2 от 5 части, остават 5 − 2 = 3. Лентата пак е от 5 части, затова дробта е 3/5. Дробта 2/5 показва оцветената част.")
    ],
    generator: "mathFractionIntro"
  });

  add({
    id: "math.fractions.of-number", unitId: "math.fractions", grade: 4, title: "Част от число",
    summary: "Намираш половина, третина, 3/4 и други части от число.", prereqs: ["math.fractions.intro", "math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p>За да намериш <b>k/d от N</b>: раздели N на d (намираш една част) и умножи по k.</p>" },
      { type: "example", html: "<p>3/4 от 20: 20 : 4 = 5 (една четвъртина), 5 · 3 = 15.</p>" },
      { type: "tip", html: "<p>Половина = 1/2, третина = 1/3, четвъртина = 1/4.</p>" }
    ],
    exercises: [
      N("Колко е 1/2 от 18?", 9, ["Половината – дели на 2.", "18 : 2 = ?"], "1/2 от числото е една от две равни части: 18 : 2 = 9. Проверка: 9 + 9 = 18."),
      N("Колко е 1/4 от 32?", 8, ["Дели на 4.", "32 : 4 = ?"], "Четвъртината е една от 4 равни части: 32 : 4 = 8. Можеш и да разполовиш два пъти: 32 → 16 → 8."),
      N("Колко е 3/5 от 40?", 24, ["Първо 1/5 от 40: 40 : 5 = 8.", "После 8 · 3 = ?"], "40 : 5 · 3 = 24."),
      N("В класа има 24 ученици. 2/3 от тях ходят на плуване. Колко ученици ходят на плуване?", 16, ["1/3 от 24 = 8.", "2/3 = 2 · 8."], "24 : 3 · 2 = 16.", "ученици"),
      C("Кое е по-голямо: 1/3 от 30 или 1/2 от 18?", ["1/3 от 30", "1/2 от 18", "равни са"], 0, ["1/3 от 30 = 30 : 3.", "1/2 от 18 = 18 : 2. Сравни двете частни."], "1/3 от 30 = 10 > 9 = 1/2 от 18."),
      M("Кои изрази са равни на 6?", ["1/2 от 12", "1/3 от 18", "1/4 от 20", "2/3 от 9", "3/4 от 8"], [0, 1, 3, 4], ["Пресметни всеки.", "1/4 от 20 = 5."], "Всички освен 1/4 от 20 дават 6."),
      N("Мама изпече 20 курабии. Децата изядоха 3/4 от тях. Колко курабии останаха?", 5, ["Изядени: 20 : 4 · 3 = 15.", "Останали: 20 − 15."], "Изядоха 15, останаха 5 (това е 1/4 от 20).", "курабии")
    ],
    generator: "mathFractionOfNumber"
  });

  add({
    id: "math.fractions.equivalent", unitId: "math.fractions", grade: 5, title: "Равни дроби. Съкращаване",
    summary: "Разширяваш и съкращаваш дроби.", prereqs: ["math.fractions.intro", "math.multidigit.gcd-lcm"],
    lesson: [
      { type: "text", html: "<p><b>Разширяване</b> – умножаваме числителя и знаменателя по едно и също число. <b>Съкращаване</b> – делим ги на едно и също число. Стойността не се променя.</p>" },
      { type: "example", html: "<p>2/3 = 4/6 = 8/12 (разширяваме с 2, после с 2).<br>18/24 = 3/4 (съкращаваме с НОД = 6).</p>" },
      { type: "tip", html: "<p>Дробта е <b>несъкратима</b>, когато НОД(числител, знаменател) = 1.</p>" }
    ],
    exercises: [
      C("Коя дроб е равна на 1/2?", ["2/3", "3/6", "2/1", "1/4"], 1, ["Числителят трябва да е половината от знаменателя.", "3 е половината от 6."], "3/6 = 1/2 (съкращаваме с 3)."),
      N("Допълни: 3/4 = ?/20", 15, ["4 · 5 = 20 – разширяваме с 5.", "Числителят също · 5."], "Знаменателят е станал 5 пъти по-голям: 4 · 5 = 20. За да не се промени дробта, и числителят става 5 пъти по-голям: 3 · 5 = 15."),
      C("Съкрати докрай 12/18.", ["6/9", "2/3", "4/6", "3/2"], 1, ["НОД(12, 18) = 6.", "12 : 6 и 18 : 6."], "Делим числителя и знаменателя на НОД = 6: 12 : 6 = 2, 18 : 6 = 3. Дробите 6/9 и 4/6 също са равни на 12/18, но още могат да се съкратят."),
      M("Кои дроби са равни на 2/5?", ["4/10", "6/15", "5/2", "10/25", "3/6"], [0, 1, 3], ["Съкрати всяка дроб докрай.", "3/6 = 1/2, 5/2 е обърната."], "4/10 съкращаваме на 2, 6/15 – на 3, 10/25 – на 5, и всеки път получаваме 2/5. Дробта 5/2 е обърната и е над 1, а 3/6 е половина."),
      N("Допълни: 35/42 = 5/?", 6, ["35 : 7 = 5 – съкращаваме със 7.", "42 : 7 = ?"], "Числителят е разделен на 7: 35 : 7 = 5. Със същото число делим и знаменателя: 42 : 7 = 6. Така стойността на дробта не се променя."),
      T("Как се нарича дроб, която не може да се съкрати повече?", ["несъкратима", "несъкратима дроб"], ["НОД на числителя и знаменателя е 1.", "не + съкратима."], "Числителят и знаменателят ѝ нямат друг общ делител освен 1. Например 3/4 е несъкратима, а 6/8 не е – числата 6 и 8 се делят на 2."),
      N("Разшири 7/9 до знаменател 36. Какъв е числителят?", 28, ["9 · 4 = 36.", "7 · 4 = ?"], "Знаменателят става 4 пъти по-голям (9 · 4 = 36), затова и числителят: 7 · 4 = 28. Ако смениш само знаменателя, 7/36 вече е друга, по-малка дроб.")
    ],
    generator: "mathSimplifyFraction"
  });

  add({
    id: "math.fractions.compare", unitId: "math.fractions", grade: 5, title: "Сравняване на дроби",
    summary: "Сравняваш дроби с равни и различни знаменатели.", prereqs: ["math.fractions.equivalent", "math.numbers.compare"],
    lesson: [
      { type: "text", html: "<p>Равни знаменатели → по-голяма е дробта с по-голям числител. Равни числители → по-голяма е дробта с <b>по-малък</b> знаменател. Иначе – привеждаме към общ знаменател.</p>" },
      { type: "example", html: "<p>2/3 и 3/4: общ знаменател 12 → 8/12 &lt; 9/12, значи 2/3 &lt; 3/4.</p>" },
      { type: "tip", html: "<p>1/3 &gt; 1/5: ако делиш пица на 3, парчетата са по-големи, отколкото ако я делиш на 5.</p>" }
    ],
    exercises: [
      C("Сравни: 5/9 ? 7/9", ["<", ">", "="], 0, ["Знаменателите са равни.", "Сравни числителите 5 и 7."], "Частите са еднакво големи – девети. 5 такива части са по-малко от 7 такива части, затова 5/9 &lt; 7/9."),
      C("Сравни: 1/3 ? 1/5", ["<", ">", "="], 1, ["Числителите са равни.", "По-малък знаменател → по-големи части."], "И в двете дроби взимаме по 1 част. Ако разделиш пица на 3, парчето е по-голямо, отколкото ако я разделиш на 5. Затова 1/3 &gt; 1/5, макар че 3 е по-малко от 5."),
      C("Сравни: 3/4 ? 6/8", ["<", ">", "="], 2, ["Разшири 3/4 с 2.", "3 · 2 = ? и 4 · 2 = ? После сравни с 6/8."], "3/4 = (3 · 2)/(4 · 2) = 6/8. Частта е същата, само че е нарязана на по-дребни парчета. По-големите числа в 6/8 не я правят по-голяма."),
      C("Коя е най-голямата дроб?", ["1/2", "2/5", "3/8", "4/9"], 0, ["Сравни всяка с 1/2.", "При 2/5 половината от 5 е 2,5, а 2 е по-малко от нея. Провери така и другите."], "Всички останали са по-малки от 1/2."),
      M("Кои дроби са по-големи от 1/2?", ["3/5", "4/8", "5/9", "2/7", "7/10"], [0, 2, 4], ["Дробта е по-голяма от 1/2, ако числителят е повече от половината на знаменателя.", "4/8 = 1/2 точно."], "Сравни числителя с половината на знаменателя: 3 &gt; 2,5; 5 &gt; 4,5; 7 &gt; 5. При 4/8 той е точно половината, затова дробта е равна на 1/2, а 2/7 е по-малка (2 &lt; 3,5)."),
      N("Кой е най-малкият общ знаменател на 5/6 и 3/8?", 24, ["Търсиш НОК(6, 8).", "Кратни на 8: 8, 16, 24, 32… Кое е първото, което се дели и на 6?"], "НОК(6, 8) = 24."),
      T("Подреди 1/2, 1/4 и 1/3 от най-малката към най-голямата. Пиши ги със запетаи.", ["1/4, 1/3, 1/2", "1/4,1/3,1/2", "1/4 1/3 1/2"], ["Числителите са равни.", "По-голям знаменател → по-малка дроб."], "И в трите дроби взимаме по една част. На колкото повече части делим, толкова по-малка е всяка: четвъртината е по-малка от третината, а третината – от половината.")
    ],
    generator: "mathFracCompare"
  });

  add({
    id: "math.fractions.add-sub", unitId: "math.fractions", grade: 5, title: "Събиране и изваждане на дроби",
    summary: "Събираш и изваждаш дроби с равни и различни знаменатели.", prereqs: ["math.fractions.equivalent"],
    lesson: [
      { type: "text", html: "<p>Равни знаменатели: събираме (изваждаме) <b>само числителите</b>. Различни знаменатели: първо привеждаме към общ знаменател.</p>" },
      { type: "example", html: "<p>1/4 + 2/3 = 3/12 + 8/12 = 11/12.<br>5/6 − 1/6 = 4/6 = 2/3.</p>" },
      { type: "tip", html: "<p>Никога не събирай знаменателите! 1/2 + 1/2 = 2/2 = 1, а не 2/4.</p>" }
    ],
    exercises: [
      T("Пресметни 2/7 + 3/7. Запиши като дроб (напр. 3/4).", ["5/7"], ["Знаменателите са равни.", "Събери числителите: 2 + 3."], "2/7 + 3/7 = 5/7."),
      T("Пресметни 5/6 − 1/6 и съкрати докрай.", ["2/3"], ["5/6 − 1/6 = 4/6.", "Съкрати 4/6 с 2."], "5/6 − 1/6 = 4/6 = 2/3."),
      C("Пресметни 1/4 + 2/3.", ["3/7", "11/12", "3/12", "2/12"], 1, ["Общ знаменател: 12.", "1/4 = 3/12, 2/3 = 8/12."], "3/12 + 8/12 = 11/12."),
      C("Пресметни 3/5 − 1/2.", ["2/3", "1/10", "2/10", "1/5"], 1, ["Общ знаменател: 10.", "3/5 = 6/10, 1/2 = 5/10."], "6/10 − 5/10 = 1/10."),
      N("Пресметни 3/8 + 5/8. Запиши резултата като число.", 1, ["3 + 5 = 8.", "8/8 = ?"], "3/8 + 5/8 = 8/8 = 1."),
      M("Кои сборове са равни на 1?", ["1/2 + 1/2", "1/3 + 2/3", "1/4 + 1/2", "2/5 + 3/5", "3/7 + 3/7"], [0, 1, 3], ["Сборът е 1, когато се получи дроб с равни числител и знаменател.", "1/4 + 1/2 = 3/4, 3/7 + 3/7 = 6/7."], "При равни знаменатели събираме числителите: 2/2, 3/3 и 5/5 са точно 1. А 1/4 + 1/2 = 1/4 + 2/4 = 3/4 и 3/7 + 3/7 = 6/7 – на двата сбора не достига по една част."),
      T("Ани изяде 1/3 от пица, а Боби – 1/6. Каква част от пицата изядоха заедно? Съкрати докрай.", ["1/2"], ["1/3 = 2/6.", "2/6 + 1/6 = 3/6. Съкрати."], "1/3 + 1/6 = 2/6 + 1/6 = 3/6 = 1/2.")
    ],
    generator: "mathFracAddSub"
  });

  add({
    id: "math.fractions.multiply-divide", unitId: "math.fractions", grade: 5, title: "Умножение и деление на дроби",
    summary: "Умножаваш и делиш обикновени дроби.", prereqs: ["math.fractions.equivalent", "math.multidigit.multiply"],
    lesson: [
      { type: "text", html: "<p><b>Умножение:</b> числител по числител, знаменател по знаменател. <b>Деление:</b> умножаваме по <b>обратната</b> дроб (обръщаме втората).</p>" },
      { type: "example", html: "<p>2/3 · 3/4 = 6/12 = 1/2.<br>2/3 : 4/5 = 2/3 · 5/4 = 10/12 = 5/6.</p>" },
      { type: "tip", html: "<p>Съкращавай „на кръст“ преди да умножиш – числата остават малки.</p>" }
    ],
    exercises: [
      T("Пресметни 2/3 · 4/5. Запиши като дроб.", ["8/15"], ["Числител · числител: 2 · 4.", "Знаменател · знаменател: 3 · 5."], "2/3 · 4/5 = 8/15."),
      T("Пресметни 3/4 · 2/9 и съкрати докрай.", ["1/6"], ["3 · 2 = 6, 4 · 9 = 36.", "6/36 – съкрати с 6."], "3/4 · 2/9 = 6/36 = 1/6."),
      N("Пресметни 5 · 2/5.", 2, ["5 · 2/5 = 10/5.", "10 : 5 = ?"], "5 · 2/5 = 10/5 = 2."),
      C("Коя е обратната дроб на 3/7?", ["7/3", "3/7", "−3/7", "1/7"], 0, ["Обратната дроб е „обърната“.", "Числител и знаменател си разменят местата."], "Обратната на 3/7 е 7/3, защото 3/7 · 7/3 = 1."),
      C("Пресметни 1/2 : 1/4.", ["1/8", "2", "1/2", "4"], 1, ["Делението е умножение по обратната: 1/2 · 4/1.", "4/2 = ?"], "1/2 : 1/4 = 1/2 · 4 = 2. В половинката се събират 2 четвъртинки."),
      N("Колко половинки има в 3 цели? (3 : 1/2)", 6, ["Във всяко цяло има 2 половинки.", "3 · 2 = ?"], "3 : 1/2 = 3 · 2 = 6."),
      M("Кои произведения са равни на 1/2?", ["1/4 · 2", "2/3 · 3/4", "1/2 · 1/2", "3/5 · 5/6", "1/3 · 3/2"], [0, 1, 3, 4], ["Пресметни и съкрати всяко.", "1/2 · 1/2 = 1/4."], "Всички освен 1/2 · 1/2 дават 1/2.")
    ],
    generator: "mathFracMulDiv"
  });

  /* ---------- Десетични дроби ---------- */
  add({
    id: "math.decimals.intro", unitId: "math.decimals", grade: 5, title: "Десетични дроби",
    summary: "Четеш, записваш и сравняваш десетични дроби.", prereqs: ["math.fractions.intro", "math.multidigit.place-value"],
    lesson: [
      { type: "text", html: "<p>Десетичната дроб е дроб със знаменател 10, 100, 1000… записана със запетая: 1/10 = 0,1 (една <b>десета</b>), 1/100 = 0,01 (една <b>стотна</b>), 1/1000 = 0,001 (една <b>хилядна</b>).</p>" },
      { type: "example", html: "<p>3,25 = 3 цели, 2 десети и 5 стотни = 325/100.</p>" },
      { type: "tip", html: "<p>Нулите отзад не променят числото: 0,5 = 0,50 = 0,500. Така лесно сравняваш: 0,5 &gt; 0,45, защото 0,50 &gt; 0,45.</p>" }
    ],
    exercises: [
      N("Запиши 7/10 като десетична дроб.", 0.7, ["Знаменател 10 → една цифра след запетаята.", "7 десети."], "7/10 = 0,7."),
      N("Запиши 0,35 като дроб със знаменател 100. Колко е числителят?", 35, ["Две цифри след запетаята → стотни.", "0,35 = ?/100."], "Цифрата 5 е на мястото на стотните, затова 0,35 е 35 стотни: 35/100. Същото е 3 десети и 5 стотни: 30/100 + 5/100."),
      C("Коя е цифрата на стотните в 4,368?", ["3", "6", "8", "4"], 1, ["След запетаята: десети, стотни, хилядни.", "Втората цифра след запетаята."], "В 4,368: десети 3, стотни 6, хилядни 8."),
      C("Кое число е най-голямо?", ["0,5", "0,45", "0,405", "0,099"], 0, ["Сравни десетите.", "Десетите са веднага след запетаята. Къде цифрата им е най-голяма?"], "0,5 = 0,500 е най-голямото."),
      M("Кои са равни на 0,6?", ["0,60", "6/10", "0,06", "60/100", "3/5"], [0, 1, 3, 4], ["0,06 са 6 стотни.", "Разшири 3/5 до знаменател 10. Съкрати 60/100."], "Верните записи са все 6 десети: нулата накрая не променя 0,60, а 3/5 = 6/10 = 60/100. При 0,06 шестицата е на мястото на стотните и числото е 10 пъти по-малко."),
      T("Как се чете 0,01?", ["една стотна", "1 стотна", "стотна", "нула цяло и една стотна", "нула цяло една стотна", "0 цяло и 1 стотна"], ["Преброй цифрите след запетаята.", "Една цифра след запетаята значи десети, две – стотни, три – хилядни."], "Веднага след запетаята са десетите, а след тях – стотните. Единицата е на мястото на стотните: 0,01 = 1/100. Една десета се пише 0,1."),
      N("Запиши като десетична дроб: 2 цели и 5 стотни.", 2.05, ["Стотните са втората цифра след запетаята.", "Десетите са 0."], "2 цели и 5 стотни = 2,05.")
    ],
    generator: "mathDecimalsIntro"
  });

  add({
    id: "math.decimals.add-sub", unitId: "math.decimals", grade: 5, title: "Събиране и изваждане на десетични дроби",
    summary: "Събираш и изваждаш десетични дроби.", prereqs: ["math.decimals.intro", "math.multidigit.add-sub"],
    lesson: [
      { type: "text", html: "<p>Пиши числата така, че <b>запетая да е под запетая</b>. После смятай както с естествени числа.</p>" },
      { type: "example", html: "<p>12,5 + 3,75 = 12,50 + 3,75 = 16,25.<br>10 − 2,35 = 10,00 − 2,35 = 7,65.</p>" },
      { type: "tip", html: "<p>Цяло число може да се запише със запетая: 10 = 10,00.</p>" }
    ],
    exercises: [
      N("Пресметни: 4,3 + 2,5", 6.8, ["Цели: 4 + 2. Десети: 3 + 5.", "6 цели и 8 десети."], "4,3 + 2,5 = 6,8."),
      N("Пресметни: 7,25 + 1,8", 9.05, ["Запиши 1,8 като 1,80.", "7,25 + 1,80 = ?"], "7,25 + 1,80 = 9,05."),
      N("Пресметни: 10 − 3,6", 6.4, ["Запиши 10 като 10,0.", "10,0 − 3,6 = ?"], "10 − 3,6 = 6,4."),
      N("Тетрадка струва 1,35 евро, а химикалка – 0,90 евро. Колко струват заедно?", 2.25, ["Събери 1,35 + 0,90.", "Стотни: 5 + 0; десети: 3 + 9 = 12 → пренеси 1."], "1,35 + 0,90 = 2,25 евро.", "евро"),
      C("Пресметни: 5,6 − 2,75", ["3,15", "2,85", "3,95", "2,95"], 1, ["Запиши 5,6 като 5,60.", "5,60 − 2,75 = ?"], "5,60 − 2,75 = 2,85."),
      M("Кои сборове са равни на 1?", ["0,5 + 0,5", "0,25 + 0,75", "0,9 + 0,01", "0,3 + 0,07", "0,45 + 0,55"], [0, 1, 4], ["Подреди запетая под запетая.", "0,9 + 0,01 = 0,91; 0,3 + 0,07 = 0,37."], "Събираме десети с десети и стотни със стотни: 0,5 + 0,5 = 1; 0,25 + 0,75 = 1; 0,45 + 0,55 = 1. При 0,9 + 0,01 прибавяме само една стотна, затова сборът е 0,91.")
    ],
    generator: "mathDecAddSub"
  });

  add({
    id: "math.decimals.multiply-divide", unitId: "math.decimals", grade: 5, title: "Умножение и деление на десетични дроби",
    summary: "Умножаваш и делиш десетични дроби, включително по 10, 100, 1000.", prereqs: ["math.decimals.add-sub", "math.multidigit.divide"],
    lesson: [
      { type: "text", html: "<p>По 10, 100, 1000 – местим запетаята <b>надясно</b> с 1, 2, 3 позиции. При деление на тях – <b>наляво</b>.</p>" },
      { type: "example", html: "<p>2,35 · 100 = 235; 4,6 : 10 = 0,46.<br>1,2 · 3 = 3,6; 0,4 · 0,3 = 0,12 (умножаваме 4 · 3 = 12 и отделяме 2 цифри).</p>" },
      { type: "tip", html: "<p>В произведението има толкова цифри след запетаята, колкото са общо в двата множителя.</p>" }
    ],
    exercises: [
      N("Пресметни: 3,7 · 10", 37, ["По 10 → запетаята с 1 позиция надясно.", "Запетаята прескача цифрата 7."], "3,7 · 10 = 37."),
      N("Пресметни: 52,4 : 100", 0.524, ["На 100 → запетаята с 2 позиции наляво.", "Запетаята прескача 2 и 5. Отпред допиши нула."], "52,4 : 100 = 0,524."),
      N("Пресметни: 1,25 · 4", 5, ["125 · 4 = 500.", "Отдели 2 цифри: 5,00."], "1,25 · 4 = 5."),
      N("Пресметни: 0,6 · 0,3", 0.18, ["6 · 3 = 18.", "Общо 2 цифри след запетаята в множителите."], "0,6 · 0,3 = 0,18."),
      N("Пресметни: 7,2 : 3", 2.4, ["72 : 3 = 24.", "Запетаята в частното е там, където е в делимото."], "7,2 : 3 = 2,4."),
      C("Пресметни: 0,08 · 1000", ["8", "80", "800", "0,8"], 1, ["По 1000 → 3 позиции надясно.", "След две премествания получаваш 8. Остава още едно."], "0,08 · 1000 = 80."),
      N("1 kg ябълки струва 2,40 евро. Колко струват 3 kg?", 7.2, ["2,40 · 3.", "Умножи 240 по 3 и отдели две цифри след запетаята."], "2,40 · 3 = 7,20 евро.", "евро")
    ],
    generator: "mathDecMulDiv"
  });

  /* ---------- Проценти ---------- */
  add({
    id: "math.percent.intro", unitId: "math.percent", grade: 6, title: "Процент",
    summary: "Разбираш какво е процент и намираш процент от число.", prereqs: ["math.decimals.intro", "math.fractions.equivalent"],
    lesson: [
      { type: "text", html: "<p><b>1% = 1/100 = 0,01</b> – една стотна част от цялото. 100% е цялото.</p>" },
      { type: "example", html: "<p>20% от 150 = 150 · 20 : 100 = 30.<br>Полезни равенства: 50% = 1/2, 25% = 1/4, 10% = 1/10, 75% = 3/4.</p>" },
      { type: "tip", html: "<p>10% от число намираш бързо, като местиш запетаята с една позиция наляво: 10% от 70 = 7.</p>" }
    ],
    exercises: [
      N("Колко е 10% от 70?", 7, ["10% = 1/10.", "70 : 10 = ?"], "10% са 10 стотни, тоест една десета част: 70 : 10 = 7. Проверка: десет пъти по 7 е 70 – цялото, 100%."),
      N("Колко е 50% от 64?", 32, ["50% е половината.", "64 : 2 = ?"], "Цялото 64 е 100%, а 50% са половината му: 64 : 2 = 32. Същото дава и сметката 64 · 50 : 100 = 32."),
      N("Колко е 25% от 200?", 50, ["25% = 1/4.", "200 : 4 = ?"], "25% = 25/100 = 1/4, затова делим на 4: 200 : 4 = 50. Внимавай: 25% не значи да делиш на 25."),
      C("Запиши 0,35 в проценти.", ["3,5%", "35%", "0,35%", "350%"], 1, ["Процент значи стотна част. Колко стотни са 0,35?", "0,35 = ?/100. Числителят показва процентите."], "Процент значи стотна част: 0,35 = 35/100, тоест 35 стотни. Числото 3,5% е 0,035, а 350% е 3,5 – повече от цялото."),
      M("Кои са равни на 1/4?", ["25%", "0,25", "40%", "2/8", "0,4"], [0, 1, 3], ["Превърни всяко число в дроб със знаменател 100 или в десетична дроб.", "Разшири 1/4 до знаменател 100. Съкрати 2/8 и 40/100."], "1/4 = 25/100 = 0,25 = 25%, а 2/8 се съкращава на 2 и дава 1/4. Записите 40% и 0,4 са равни помежду си, но са 2/5, а не четвъртина."),
      T("Как се нарича една стотна част от число?", ["процент", "един процент", "1 процент"], ["Означава се със знака %.", "„На сто“ на латински е „per centum“."], "1/100 от числото е един процент."),
      N("В училище има 400 ученици. 15% от тях са отличници. Колко са отличниците?", 60, ["1% от 400 = 4.", "15 · 4 = ?"], "400 · 15 : 100 = 60.", "ученици")
    ],
    generator: "mathPercentOf"
  });

  add({
    id: "math.percent.problems", unitId: "math.percent", grade: 6, title: "Задачи с проценти",
    summary: "Решаваш задачи с намаление, поскъпване и намиране на цялото.", prereqs: ["math.percent.intro", "math.decimals.multiply-divide"],
    lesson: [
      { type: "text", html: "<ul><li><b>Процент от число:</b> 20% от 50 = 50 · 0,2 = 10</li><li><b>Число по процента му:</b> 30% от x е 12 → x = 12 : 0,3 = 40</li><li><b>Колко процента е a от b:</b> a : b · 100%</li></ul>" },
      { type: "example", html: "<p>Книга за 20 евро е намалена с 15%: намалението е 3 евро, новата цена е 17 евро (= 85% от 20).</p>" },
      { type: "tip", html: "<p>+10% и после −10% не връщат старата цена: 100 → 110 → 99.</p>" }
    ],
    exercises: [
      N("Яке струва 80 евро. Намаляват цената с 25%. Колко струва сега?", 60, ["25% от 80 = 20.", "80 − 20 = ?"], "80 − 20 = 60 евро.", "евро"),
      N("20% от едно число е 14. Кое е числото?", 70, ["20% = 1/5, значи числото е 5 пъти по-голямо от 14.", "14 · 5 = ?"], "x = 14 : 0,2 = 70."),
      N("Колко процента е 9 от 36?", 25, ["9 : 36 = 1/4.", "1/4 = ?%"], "9 : 36 = 0,25 = 25%.", "%"),
      N("Билет струва 12 евро. Цената се вдига с 10%. Каква е новата цена?", 13.2, ["10% от 12 = 1,2.", "12 + 1,2 = ?"], "12 + 1,2 = 13,2 евро.", "евро"),
      C("Цена се увеличава с 10%, после намалява с 10%. Каква става тя спрямо началната?", ["същата", "по-ниска", "по-висока"], 1, ["Пробвай със 100: 100 + 10% = 110.", "110 − 10% от 110 = 110 − 11."], "100 → 110 → 99: цената е по-ниска."),
      N("В клас от 25 ученици 20 са решили задачата. Колко процента са я решили?", 80, ["20 : 25 = ?", "0,8 = ?%"], "20 : 25 = 0,8 = 80%.", "%")
    ],
    generator: "mathPercentChange"
  });

  /* ---------- Отношения и пропорции ---------- */
  add({
    id: "math.ratio.ratios", unitId: "math.ratio", grade: 6, title: "Отношение",
    summary: "Записваш и съкращаваш отношения.", prereqs: ["math.fractions.equivalent"],
    lesson: [
      { type: "text", html: "<p><b>Отношението</b> a : b показва колко пъти едното е по-голямо от другото. Съкращава се като дроб.</p>" },
      { type: "example", html: "<p>12 момчета и 8 момичета: 12 : 8 = 3 : 2 (делим на 4).</p>" },
      { type: "tip", html: "<p>Редът има значение: 3 : 2 не е 2 : 3. Мерните единици трябва да са еднакви: 1 m : 25 cm = 100 : 25 = 4 : 1.</p>" }
    ],
    exercises: [
      C("Съкрати отношението 15 : 10.", ["3 : 2", "2 : 3", "5 : 1", "15 : 1"], 0, ["НОД(15, 10) = 5.", "15 : 5 и 10 : 5."], "Делим двата члена на НОД = 5: 15 : 5 = 3 и 10 : 5 = 2. Редът се пази: 2 : 3 е отношението 10 : 15, а то е друго."),
      N("Допълни: 6 : 4 = 3 : ?", 2, ["Сравни първите членове: как от 6 се получава 3?", "6 : 2 = 3. Раздели и 4 на 2."], "И двата члена се делят на едно и също число: 6 : 2 = 3, затова 4 : 2 = 2. Ако извадиш по 3 от двата члена, получаваш 3 : 1, а това е друго отношение."),
      N("В кутия червените и сините топки са в отношение 3 : 5. Червените са 12. Колко са сините?", 20, ["12 = 3 · 4, значи всяка „част“ е 4 топки.", "Сините са 5 части: 5 · 4."], "Една част = 4; сините = 5 · 4 = 20.", "топки"),
      C("Кое отношение е равно на 1 : 4?", ["4 : 1", "2 : 6", "5 : 20", "3 : 4"], 2, ["Вторият член трябва да е 4 пъти по-голям от първия.", "Умножи първия член на всяко отношение по 4 и го сравни с втория."], "5 · 4 = 20, затова 5 : 20 = 1 : 4. При 2 : 6 вторият член е само 3 пъти по-голям, а 4 : 1 е в обратен ред."),
      M("Кои отношения са равни на 2 : 3?", ["4 : 6", "6 : 9", "3 : 2", "10 : 15", "8 : 10"], [0, 1, 3], ["Съкрати всяко.", "3 : 2 е обърнато, 8 : 10 = 4 : 5."], "Съкращаваме: 4 : 6 на 2, 6 : 9 на 3, 10 : 15 на 5 – всеки път излиза 2 : 3. Отношението 3 : 2 е в обратен ред, а 8 : 10 = 4 : 5."),
      N("Отношението 1 m : 25 cm е равно на ? : 1.", 4, ["Превърни в една мерна единица: 1 m = 100 cm.", "100 : 25 = ? : 1."], "100 cm : 25 cm = 4 : 1."),
      T("Сокът се прави от 1 част сироп и 4 части вода. Запиши отношението сироп : вода.", ["1 : 4", "1:4", "1 към 4"], ["Първо сиропът, после водата.", "1 : ?"], "Редът следва думите: сиропът е споменат пръв – 1 част, после водата – 4 части. Записът 4 : 1 би бил „вода : сироп“.")
    ],
    generator: "mathRatio"
  });

  add({
    id: "math.ratio.proportion", unitId: "math.ratio", grade: 6, title: "Пропорция",
    summary: "Решаваш пропорции и задачи с права пропорционалност.", prereqs: ["math.ratio.ratios", "math.fractions.multiply-divide"],
    lesson: [
      { type: "text", html: "<p><b>Пропорция</b> е равенство на две отношения: a : b = c : d. Основно свойство: <b>a · d = b · c</b> (крайните по средните).</p>" },
      { type: "example", html: "<p>3 : 5 = 12 : x → 3 · x = 5 · 12 = 60 → x = 20.</p>" },
      { type: "tip", html: "<p>Права пропорционалност: колкото пъти расте едната величина, толкова пъти расте и другата (тетрадки и цена, време и път при еднаква скорост).</p>" }
    ],
    exercises: [
      N("Намери x: 2 : 7 = 6 : x", 21, ["2 · x = 7 · 6.", "2 · x = 42."], "x = 42 : 2 = 21."),
      N("Намери x: x : 4 = 15 : 12", 5, ["12 · x = 4 · 15 = 60.", "x = 60 : 12."], "В пропорцията произведенията на крайните и на средните членове са равни: 12 · x = 4 · 15 = 60, x = 60 : 12 = 5. Проверка: 5 : 4 = 1,25 и 15 : 12 = 1,25."),
      N("3 kg ябълки струват 6 евро. Колко струват 7 kg?", 14, ["1 kg струва 6 : 3 = 2 евро.", "7 · 2 = ?"], "3 : 6 = 7 : x → x = 14 евро.", "евро"),
      N("За 4 часа влак изминава 320 km. Колко km ще измине за 3 часа със същата скорост?", 240, ["За 1 час: 320 : 4 = 80 km.", "3 · 80 = ?"], "4 : 320 = 3 : x → x = 240 km.", "km"),
      C("Кое е пропорция?", ["2 : 3 = 4 : 6", "2 : 3 = 3 : 2", "1 : 2 = 2 : 3", "5 : 10 = 1 : 3"], 0, ["Провери a · d = b · c.", "2 · 6 = 12 и 3 · 4 = 12."], "2 : 3 = 4 : 6 е вярна пропорция."),
      M("Кои двойки величини са правопропорционални?", ["брой тетрадки и цената им", "изминат път и време при еднаква скорост", "възраст и ръст на човек", "страна на квадрат и обиколката му"], [0, 1, 3], ["Ако едната се удвои, удвоява ли се и другата?", "Ръстът не расте 2 пъти, когато възрастта се удвои."], "Тетрадки–цена, път–време и страна–обиколка (P = 4a) са правопропорционални."),
      N("По рецепта за 4 души трябват 300 g брашно. Колко грама трябват за 6 души?", 450, ["За 1 човек: 300 : 4 = 75 g.", "6 · 75 = ?"], "4 : 300 = 6 : x → x = 450 g.", "g")
    ],
    generator: "mathProportion"
  });

  /* ---------- Цели числа ---------- */
  G("mathIntCompare", function (rng) {
    var k = ri(rng, 0, 2), a = ri(rng, -30, 30);
    if (k === 0) {
      var b = ri(rng, -30, 30);
      if (b === a) b = a - 3;
      if (a >= 0 && b >= 0) a = -a - 1;
      var sign = a < b ? "<" : ">";
      return { type: "choice", prompt: "Сравни: " + fmt(a) + " ? " + fmt(b), choices: ["<", ">", "="], answer: ["<", ">", "="].indexOf(sign),
        hints: ["На числовата ос по-голямото число е по-надясно.", "От две отрицателни числа по-голямо е това с по-малък модул."],
        explanation: (a < 0 && b < 0 ? "И двете числа са отрицателни. По-голямо е това с по-малък модул, а " + Math.min(-a, -b) + " е по-малко от " + Math.max(-a, -b) + "." : a === 0 || b === 0 ? "Всяко отрицателно число е по-малко от 0: стои вляво от нея на числовата ос." : "Всяко отрицателно число е по-малко от всяко положително: стои по-вляво на числовата ос.") + " Затова " + fmt(a) + " " + (a < b ? LT : GT) + " " + fmt(b) + "." };
    }
    if (a === 0) a = -9;
    if (k === 1) return num("Кое е противоположното число на " + fmt(a) + "?", -a,
      ["Противоположните числа са на еднакво разстояние от 0, от двете ѝ страни.", "Смени знака."], fmt(a) + " е на " + pl(Math.abs(a), "единица", "единици") + (a < 0 ? " вляво" : " вдясно") + " от 0. Противоположното число е на същото разстояние, но " + (a < 0 ? "вдясно" : "вляво") + ": " + fmt(-a) + ".");
    return num("Колко е |" + fmt(a) + "|?", Math.abs(a),
      ["Модулът е разстоянието от числото до 0.", "Разстоянието никога не е отрицателно."], "Модулът е разстоянието до 0. От " + fmt(a) + " до 0 има " + pl(Math.abs(a), "единица", "единици") + ", затова |" + fmt(a) + "| = " + Math.abs(a) + ".");
  });

  add({
    id: "math.integers.intro", unitId: "math.integers", grade: 6, title: "Отрицателни числа. Числова ос",
    summary: "Разбираш отрицателните числа, противоположните числа и модула.", prereqs: ["math.numbers.compare", "math.multidigit.add-sub"],
    lesson: [
      { type: "text", html: "<p>Отрицателните числа са по-малки от 0: −1, −2, −3… Срещаме ги при температура под нулата или при дълг. На числовата ос са <b>вляво</b> от 0.</p>" },
      { type: "example", html: "<p>5 и −5 са <b>противоположни</b> числа. <b>Модулът</b> |−5| = 5 е разстоянието до 0.<br>−3 &gt; −7, защото −3 е по-надясно на оста.</p>" },
      { type: "tip", html: "<p>Всяко положително число е по-голямо от всяко отрицателно. 0 не е нито положително, нито отрицателно.</p>" }
    ],
    exercises: [
      C("Сравни: −3 ? −7", ["<", ">", "="], 1, ["Кое е по-надясно на числовата ос?", "−3 е по-близо до 0."], "−3 > −7."),
      N("Кое е противоположното число на 8?", -8, ["Смени знака.", "Противоположното е от другата страна на 0."], "Числото 8 е на 8 единици вдясно от 0, а противоположното му – на 8 единици вляво. Сборът на двете е 0: 8 + (−8) = 0."),
      N("Колко е |−12|?", 12, ["Модулът е разстоянието до 0.", "Разстоянието е положително."], "|−12| = 12."),
      C("Кое число е най-малко?", ["−1", "0", "−10", "3"], 2, ["Най-малкото е най-вляво на оста.", "Сравни −1 и −10."], "На числовата ос −10 е най-наляво. Числото 10 е по-голямо от 1, но при минусите е обратно: −10° е по-студено от −1°."),
      M("Кои числа са отрицателни?", ["−5", "0", "7", "−0,5", "−100"], [0, 3, 4], ["Отрицателните са със знак „−“.", "0 не е отрицателно."], "Отрицателни са числата, по-малки от 0 – вляво от нулата на оста. И десетична дроб може да е отрицателна, като −0,5. Нулата не е нито положителна, нито отрицателна."),
      T("Как се наричат числата 6 и −6 едно спрямо друго?", ["противоположни", "противоположни числа"], ["Те са на еднакво разстояние от 0.", "Такива са и 3 и −3. Сборът им е 0."], "Те са на 6 единици от 0, но от двете му страни. Различават се само по знака, а сборът им е 0: 6 + (−6) = 0."),
      N("Колко цели числа има между −3 и 3 (без −3 и 3)?", 5, ["Изброй ги: −2, −1, …", "Не забравяй 0."], "−2, −1, 0, 1, 2 – общо 5.")
    ],
    generator: "mathIntCompare"
  });

  add({
    id: "math.integers.add-sub", unitId: "math.integers", grade: 6, title: "Събиране и изваждане на цели числа",
    summary: "Събираш и изваждаш положителни и отрицателни числа.", prereqs: ["math.integers.intro"],
    lesson: [
      { type: "text", html: "<p><b>Еднакви знаци:</b> събери модулите, запази знака. <b>Различни знаци:</b> извади по-малкия модул от по-големия, вземи знака на по-големия модул. <b>Изваждане</b> = събиране с противоположното.</p>" },
      { type: "example", html: "<p>−5 + 8 = 3; −5 + (−3) = −8; 4 − 9 = −5; 3 − (−2) = 3 + 2 = 5.</p>" },
      { type: "tip", html: "<p>Мисли за термометър: +7° е затопляне (нагоре), −7° е изстудяване (надолу).</p>" }
    ],
    exercises: [
      N("Пресметни: −7 + 10", 3, ["Различни знаци: 10 − 7.", "По-големият модул е на +10."], "−7 + 10 = 3."),
      N("Пресметни: −6 + (−9)", -15, ["Еднакви знаци: 6 + 9.", "Знакът остава „−“."], "−6 + (−9) = −15."),
      N("Пресметни: 4 − 11", -7, ["4 − 11 = 4 + (−11).", "Извади 4 от 11. Вземи знака на числото с по-големия модул."], "4 − 11 = −7."),
      N("Пресметни: 5 − (−8)", 13, ["Изваждане на отрицателно = събиране на положително.", "5 + 8 = ?"], "5 − (−8) = 5 + 8 = 13."),
      N("Температурата е −3 °C. Повишава се със 7 °C. Колко градуса е сега?", 4, ["−3 + 7.", "Различни знаци: 7 − 3."], "−3 + 7 = 4 °C.", "°C"),
      C("Пресметни: −12 − 5", ["−7", "7", "−17", "17"], 2, ["−12 − 5 = −12 + (−5).", "Еднакви знаци: 12 + 5, знак „−“."], "−12 − 5 = −17."),
      M("Кои изрази имат стойност 0?", ["−4 + 4", "7 − 7", "−3 − 3", "0 − (−2)", "−9 + 9"], [0, 1, 4], ["Сборът на противоположни числа е 0.", "−3 − 3 = −6, 0 − (−2) = 2."], "Сборът на две противоположни числа е 0, а 7 − 7 е число минус себе си. При −3 − 3 двете тройки не се унищожават: получава се −6. А 0 − (−2) = 0 + 2 = 2.")
    ],
    generator: "mathIntAddSub"
  });

  add({
    id: "math.integers.multiply-divide", unitId: "math.integers", grade: 6, title: "Умножение и деление на цели числа",
    summary: "Умножаваш и делиш, като спазваш правилото за знаците.", prereqs: ["math.integers.add-sub", "math.multidigit.divide"],
    lesson: [
      { type: "text", html: "<table><tr><th>знаци</th><th>резултат</th></tr><tr><td>(+) · (+), (−) · (−)</td><td>+</td></tr><tr><td>(+) · (−), (−) · (+)</td><td>−</td></tr></table><p>Същото важи за делението.</p>" },
      { type: "example", html: "<p>(−3) · 4 = −12; (−3) · (−4) = 12; −20 : 5 = −4; −20 : (−5) = 4.</p>" },
      { type: "tip", html: "<p>Броят на минусите решава: четен брой → „+“, нечетен → „−“.</p>" }
    ],
    exercises: [
      N("Пресметни: (−6) · 7", -42, ["Различни знаци → „−“.", "Пресметни 6 · 7 и сложи знака."], "(−6) · 7 = −42."),
      N("Пресметни: (−8) · (−5)", 40, ["Еднакви знаци → „+“.", "Пресметни 8 · 5 и помисли за знака."], "(−8) · (−5) = 40."),
      N("Пресметни: 36 : (−4)", -9, ["Различни знаци → „−“.", "Пресметни 36 : 4 и сложи знака."], "36 : (−4) = −9."),
      N("Пресметни: (−45) : (−9)", 5, ["Еднакви знаци → „+“.", "Пресметни 45 : 9 и помисли за знака."], "(−45) : (−9) = 5."),
      C("Какъв е знакът на (−2) · (−3) · (−4)?", ["+", "−"], 1, ["Преброй минусите.", "Три минуса – нечетен брой."], "(−2) · (−3) · (−4) = −24 – отрицателно."),
      N("Пресметни: (−1) · (−1) · (−1) · (−1)", 1, ["Четири минуса – четен брой.", "Групирай ги по двойки: (−1) · (−1) = ?"], "Всяка двойка минуси дава плюс: (−1) · (−1) = 1. Двойките са две, значи 1 · 1 = 1. С още един множител −1 минусите щяха да са нечетен брой и резултатът – −1."),
      M("Кои произведения са отрицателни?", ["(−2) · 5", "(−3) · (−3)", "4 · (−1)", "(−1) · (−2) · (−3)", "0 · (−7)"], [0, 2, 3], ["Нечетен брой минуси → отрицателно.", "0 по каквото и да е = 0 (не е отрицателно)."], "(−2) · 5, 4 · (−1) и (−1) · (−2) · (−3) са отрицателни.")
    ],
    generator: "mathIntMulDiv"
  });

  /* ---------- Степени ---------- */
  add({
    id: "math.powers.squares-cubes", unitId: "math.powers", grade: 5, title: "Степен с естествен показател",
    summary: "Пресмяташ квадрати, кубове и степени.", prereqs: ["math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p>a<sup>n</sup> = a · a · … · a (n множителя). a е <b>основа</b>, n е <b>степенен показател</b>. a<sup>2</sup> е „a на квадрат“, a<sup>3</sup> е „a на куб“.</p>" },
      { type: "example", html: "<p>2<sup>5</sup> = 2 · 2 · 2 · 2 · 2 = 32; 10<sup>3</sup> = 1000.</p>" },
      { type: "tip", html: "<p>a<sup>1</sup> = a, 1<sup>n</sup> = 1. Степенуването се прави <b>преди</b> умножението: 2 · 3<sup>2</sup> = 2 · 9 = 18.</p>" }
    ],
    exercises: [
      N("Пресметни: 5<sup>2</sup>", 25, ["5<sup>2</sup> = 5 · 5.", "Не е 5 · 2!"], "Показателят 2 казва, че множителят 5 се среща два пъти: 5 · 5 = 25. Числото 10 е 5 · 2, а това е умножение, не степен."),
      N("Пресметни: 2<sup>4</sup>", 16, ["2 · 2 · 2 · 2.", "4 · 4 = ?"], "Показателят 4 казва, че има четири множителя 2: 2 · 2 · 2 · 2 = 4 · 4 = 16. Честа грешка е 2 · 4 = 8."),
      N("Пресметни: 10<sup>3</sup>", 1000, ["10 · 10 · 10.", "Единица с три нули."], "Множителите 10 са три: 10 · 10 · 10 = 1000. При степените на 10 показателят е броят на нулите след единицата. А 10 · 3 = 30 е умножение, не степен."),
      C("Какво означава 3<sup>4</sup>?", ["3 · 4", "3 + 3 + 3 + 3", "3 · 3 · 3 · 3", "4 · 4 · 4"], 2, ["Основата е 3, показателят е 4.", "Основата се умножава по себе си."], "3<sup>4</sup> = 3 · 3 · 3 · 3 = 81."),
      M("Кои са равни на 64?", ["8<sup>2</sup>", "4<sup>3</sup>", "2<sup>6</sup>", "6<sup>4</sup>", "64<sup>1</sup>"], [0, 1, 2, 4], ["Пресметни всяко.", "6<sup>4</sup> = 1296."], "8 · 8 = 64, 4 · 4 · 4 = 64, 2 · 2 · 2 · 2 · 2 · 2 = 64, а всяко число на първа степен е самото то. При 6<sup>4</sup> цифрите само приличат на 64: 6 · 6 · 6 · 6 = 1296."),
      T("Как се нарича числото n в a<sup>n</sup>?", ["степенен показател", "показател"], ["То показва колко пъти умножаваме основата.", "Долното число a е основата. Как се казва горното?"], "Основата a е числото, което умножаваме, а n брои множителите: в 2<sup>5</sup> = 2 · 2 · 2 · 2 · 2 има пет двойки."),
      N("Пресметни: 2 · 3<sup>2</sup>", 18, ["Първо степенуване: 3<sup>2</sup> = 9.", "После 2 · 9."], "2 · 3<sup>2</sup> = 2 · 9 = 18.")
    ],
    generator: "mathPowers"
  });

  add({
    id: "math.powers.rules", unitId: "math.powers", grade: 7, title: "Действия със степени",
    summary: "Умножаваш, делиш и степенуваш степени с равни основи.", prereqs: ["math.powers.squares-cubes", "math.integers.multiply-divide"],
    lesson: [
      { type: "text", html: "<ul><li>a<sup>m</sup> · a<sup>n</sup> = a<sup>m+n</sup></li><li>a<sup>m</sup> : a<sup>n</sup> = a<sup>m−n</sup> (a ≠ 0)</li><li>(a<sup>m</sup>)<sup>n</sup> = a<sup>m·n</sup></li><li>a<sup>0</sup> = 1 (a ≠ 0)</li></ul>" },
      { type: "example", html: "<p>2<sup>3</sup> · 2<sup>4</sup> = 2<sup>7</sup> = 128; (x<sup>2</sup>)<sup>5</sup> = x<sup>10</sup>.</p>" },
      { type: "tip", html: "<p>(−2)<sup>2</sup> = 4, но −2<sup>2</sup> = −4. Четна степен на отрицателно число е положителна, нечетна – отрицателна.</p>" }
    ],
    exercises: [
      N("x<sup>5</sup> · x<sup>3</sup> = x<sup>?</sup>", 8, ["Умножение на степени с равни основи → показателите се събират.", "5 + 3 = ?"], "x<sup>5</sup> · x<sup>3</sup> = x<sup>8</sup>."),
      N("7<sup>9</sup> : 7<sup>4</sup> = 7<sup>?</sup>", 5, ["Деление → показателите се изваждат.", "9 − 4 = ?"], "Делим девет множителя 7 на четири множителя 7. Четири се съкращават и остават 9 − 4 = 5. Показателите се изваждат, а не се делят."),
      N("(a<sup>3</sup>)<sup>4</sup> = a<sup>?</sup>", 12, ["Степен на степен → показателите се умножават.", "3 · 4 = ?"], "(a<sup>3</sup>)<sup>4</sup> = a<sup>3</sup> · a<sup>3</sup> · a<sup>3</sup> · a<sup>3</sup> – четири групи по три множителя, 3 · 4 = 12. Показателите се събират (3 + 4 = 7) само при a<sup>3</sup> · a<sup>4</sup>."),
      N("Пресметни: 5<sup>0</sup>", 1, ["Всяко число (без 0) на степен 0 е …", "5<sup>3</sup> : 5<sup>3</sup> = 5<sup>0</sup> = 125 : 125."], "5<sup>3</sup> : 5<sup>3</sup> = 1, защото делим число на себе си. По правилото за показателите същото е 5<sup>3−3</sup> = 5<sup>0</sup>. Затова 5<sup>0</sup> е 1, а не 0."),
      N("Пресметни: (−3)<sup>3</sup>", -27, ["(−3) · (−3) · (−3).", "Три минуса дават минус. Пресметни 3 · 3 · 3."], "(−3)<sup>3</sup> = −27."),
      C("Пресметни: (−2)<sup>4</sup>", ["−16", "16", "−8", "8"], 1, ["Четна степен на отрицателно число.", "Пресметни 2 · 2 · 2 · 2 и помисли за знака."], "(−2)<sup>4</sup> = 16."),
      M("Кои са равни на 2<sup>6</sup>?", ["2<sup>3</sup> · 2<sup>3</sup>", "2<sup>2</sup> · 2<sup>3</sup>", "(2<sup>2</sup>)<sup>3</sup>", "2<sup>8</sup> : 2<sup>2</sup>", "2<sup>12</sup> : 2<sup>2</sup>"], [0, 2, 3], ["Намери показателя на всеки израз.", "2<sup>2</sup> · 2<sup>3</sup> = 2<sup>5</sup>, 2<sup>12</sup> : 2<sup>2</sup> = 2<sup>10</sup>."], "3 + 3 = 6, 2 · 3 = 6, 8 − 2 = 6.")
    ],
    generator: "mathPowerRules"
  });

  /* ---------- Изрази и уравнения ---------- */
  add({
    id: "math.equations.expressions", unitId: "math.equations", grade: 5, title: "Изрази с променливи",
    summary: "Намираш стойност на буквен израз и записваш изрази.", prereqs: ["math.arith.order-of-operations"],
    lesson: [
      { type: "text", html: "<p>Буквеният израз съдържа <b>променлива</b> (буква), напр. 3 · x + 2. За да намериш стойността му, замести буквата с число и спази реда на действията.</p>" },
      { type: "example", html: "<p>3 · x + 2 при x = 4: 3 · 4 + 2 = 12 + 2 = 14.</p>" },
      { type: "tip", html: "<p>3x означава 3 · x. „Числото, увеличено с 5“ е n + 5, а „5 пъти по-голямо“ е 5 · n.</p>" }
    ],
    exercises: [
      N("Намери стойността на 5 · a − 3 при a = 4.", 17, ["Замести: 5 · 4 − 3.", "20 − 3 = ?"], "5 · 4 − 3 = 17."),
      N("Намери стойността на 2 · (x + 6) при x = 9.", 30, ["Първо скобите: 9 + 6 = 15.", "2 · 15 = ?"], "2 · (9 + 6) = 30."),
      N("Намери стойността на x · x + 1 при x = 7.", 50, ["7 · 7 = 49.", "49 + 1 = ?"], "7 · 7 + 1 = 50."),
      C("Кой израз означава „числото n, увеличено с 5“?", ["5n", "n + 5", "n − 5", "n : 5"], 1, ["„Увеличено с“ → събиране.", "„5 пъти“ би било умножение."], "„Увеличено с 5“ значи, че прибавяме 5: при n = 10 получаваме 15. Изразът 5n е „5 пъти по-голямо“ и при n = 10 е 50, а n − 5 е „намалено с 5“."),
      C("Кой израз дава обиколката на квадрат със страна a?", ["a + 4", "4 · a", "a · a", "2 · a"], 1, ["Квадратът има 4 равни страни.", "a + a + a + a = ?"], "P = 4 · a (a · a е лицето)."),
      M("При x = 3 кои изрази имат стойност 9?", ["3 · x", "x + 6", "x · x", "2 · x + 2", "12 − x"], [0, 1, 2, 4], ["Замести x = 3 във всеки.", "2 · 3 + 2 = 8."], "Всички освен 2 · x + 2 дават 9."),
      T("Как се нарича буквата в израз като 2 · x + 1, която може да приема различни стойности?", ["променлива", "променливата"], ["Стойността ѝ се „променя“.", "Числото 2 в израза е постоянно. А x?"], "На мястото на x можем да сложим различни числа: при x = 3 изразът 2 · x + 1 е 7, а при x = 10 е 21. Числата 2 и 1 не се менят.")
    ],
    generator: "mathEvalExpression"
  });

  add({
    id: "math.equations.linear-one-step", unitId: "math.equations", grade: 5, title: "Уравнения с едно действие",
    summary: "Решаваш уравнения като x + 7 = 15 и 4 · x = 28.", prereqs: ["math.equations.expressions", "math.arith.division"],
    lesson: [
      { type: "text", html: "<p><b>Уравнение</b> е равенство с неизвестно. Решаваме го с <b>обратното действие</b>: събиране ↔ изваждане, умножение ↔ деление.</p>" },
      { type: "example", html: "<p>x + 7 = 15 → x = 15 − 7 = 8.<br>4 · x = 28 → x = 28 : 4 = 7.<br>x : 3 = 6 → x = 6 · 3 = 18.</p>" },
      { type: "tip", html: "<p>Винаги проверявай: замести x и виж дали равенството е вярно. 8 + 7 = 15 ✓</p>" }
    ],
    exercises: [
      N("Реши: x + 9 = 23", 14, ["Неизвестно събираемо = сбор − другото събираемо.", "x = 23 − 9."], "x = 14. Проверка: 14 + 9 = 23."),
      N("Реши: x − 15 = 40", 55, ["Неизвестно умаляемо = разлика + умалител.", "x = 40 + 15."], "x = 55. Проверка: 55 − 15 = 40."),
      N("Реши: 6 · x = 54", 9, ["Неизвестен множител = произведение : другия множител.", "x = 54 : 6."], "x = 9. Проверка: 6 · 9 = 54."),
      N("Реши: x : 4 = 12", 48, ["Неизвестно делимо = частно · делител.", "x = 12 · 4."], "x = 48. Проверка: 48 : 4 = 12."),
      N("Реши: 35 − x = 20", 15, ["Неизвестен умалител = умаляемо − разлика.", "x = 35 − 20."], "x = 15. Проверка: 35 − 15 = 20."),
      C("Кое число е корен на уравнението 3 · x = 21?", ["6", "7", "18", "63"], 1, ["Корен е числото, което прави равенството вярно.", "Раздели 21 на 3."], "x = 21 : 3 = 7."),
      M("Кои уравнения имат корен 5?", ["x + 3 = 8", "2 · x = 12", "x − 1 = 4", "20 : x = 4", "x · x = 10"], [0, 2, 3], ["Замести x = 5 във всяко.", "2 · 5 = 10, не 12; 5 · 5 = 25."], "x + 3 = 8, x − 1 = 4 и 20 : x = 4 имат корен 5.")
    ],
    generator: "mathOneStepEq"
  });

  add({
    id: "math.equations.linear-two-step", unitId: "math.equations", grade: 7, title: "Линейни уравнения",
    summary: "Решаваш уравнения от вида ax + b = c, включително с отрицателни числа.", prereqs: ["math.equations.linear-one-step", "math.integers.multiply-divide"],
    lesson: [
      { type: "text", html: "<p>За ax + b = c: <b>1)</b> пренеси b в другата страна с обратен знак; <b>2)</b> раздели двете страни на a.</p>" },
      { type: "example", html: "<p>3x − 5 = 16 → 3x = 16 + 5 = 21 → x = 7.<br>2(x + 3) = 14 → x + 3 = 7 → x = 4.<br>7x = 3x + 20 → 4x = 20 → x = 5.</p>" },
      { type: "tip", html: "<p>Когато пренасяш събираемо от едната страна на равенството в другата, сменяш знака му.</p>" }
    ],
    exercises: [
      N("Реши: 2x + 5 = 17", 6, ["2x = 17 − 5.", "2x = 12."], "x = 6. Проверка: 2 · 6 + 5 = 17."),
      N("Реши: 4x − 7 = 13", 5, ["4x = 13 + 7.", "4x = 20."], "x = 5. Проверка: 4 · 5 − 7 = 13."),
      N("Реши: 5x + 12 = 2", -2, ["5x = 2 − 12 = −10.", "x = −10 : 5."], "x = −2. Проверка: 5 · (−2) + 12 = 2."),
      N("Реши: 3(x − 2) = 15", 7, ["Раздели на 3: x − 2 = 5.", "x = 5 + 2."], "x = 7. Проверка: 3 · 5 = 15."),
      N("Реши: 7x = 3x + 20", 5, ["Събери неизвестните отляво: 7x − 3x = 20.", "4x = 20."], "x = 5. Проверка: 35 = 15 + 20."),
      C("Кое е първото действие при решаване на 6x + 4 = 40?", ["делим на 6", "изваждаме 4 от двете страни", "умножаваме по 4", "събираме 6 и 4"], 1, ["Първо отделяме члена с x.", "Махаме „+ 4“."], "6x = 36, после x = 6."),
      M("Кои уравнения имат корен −1?", ["2x + 5 = 3", "3x − 1 = −4", "x + 4 = 5", "−5x = 5", "4x + 4 = 8"], [0, 1, 3], ["Замести x = −1 във всяко.", "−1 + 4 = 3, не 5; 4 · (−1) + 4 = 0."], "2 · (−1) + 5 = 3, 3 · (−1) − 1 = −4, −5 · (−1) = 5.")
    ],
    generator: "mathTwoStepEq"
  });

  add({
    id: "math.equations.word-problems", unitId: "math.equations", grade: 7, title: "Задачи, решавани с уравнения",
    summary: "Превръщаш текстова задача в уравнение и я решаваш.", prereqs: ["math.equations.linear-two-step"],
    lesson: [
      { type: "text", html: "<ol><li>Означи неизвестното с x.</li><li>Запиши уравнение по условието.</li><li>Реши го.</li><li>Провери и отговори на въпроса.</li></ol>" },
      { type: "example", html: "<p>Иван има 3 пъти повече марки от Петър. Заедно имат 48. Петър: x, Иван: 3x. x + 3x = 48 → 4x = 48 → x = 12. Петър има 12, Иван – 36.</p>" },
      { type: "tip", html: "<p>Прочети въпроса отново накрая – понякога x не е отговорът, а само стъпка към него.</p>" }
    ],
    exercises: [
      N("Намислих число, умножих го по 4 и извадих 6. Получих 30. Кое е числото?", 9, ["4x − 6 = 30.", "4x = 36."], "x = 9. Проверка: 4 · 9 − 6 = 30."),
      N("Сборът на две последователни естествени числа е 41. Кое е по-малкото?", 20, ["Числата са x и x + 1.", "2x + 1 = 41."], "x = 20; числата са 20 и 21."),
      N("Ваня има с 8 книги повече от Ели. Заедно имат 30 книги. Колко книги има Ели?", 11, ["Ели: x, Ваня: x + 8.", "2x + 8 = 30."], "x = 11. Ели има 11, Ваня – 19.", "книги"),
      N("Химикалка и тетрадка струват заедно 5 евро. Тетрадката е с 1 евро по-скъпа. Колко струва химикалката?", 2, ["Химикалка: x, тетрадка: x + 1.", "2x + 1 = 5."], "x = 2 евро; тетрадката е 3 евро.", "евро"),
      C("Обиколката на правоъгълник е 30 cm, а дължината е 2 пъти по-голяма от ширината x. Кое уравнение е вярно?", ["x + 2x = 30", "2 · (x + 2x) = 30", "x · 2x = 30", "4x = 30"], 1, ["P = 2 · (дължина + ширина).", "Дължината е 2x."], "2 · (x + 2x) = 30 → 6x = 30 → x = 5 cm."),
      N("Бащата е на 40 години, а синът – на 10. След колко години бащата ще е 3 пъти по-възрастен от сина?", 5, ["След x години: 40 + x = 3 · (10 + x).", "40 + x = 30 + 3x → 10 = 2x."], "x = 5: тогава бащата е на 45, а синът – на 15; 45 = 3 · 15.", "години"),
      T("Как се нарича числото, което превръща уравнението във вярно равенство?", ["корен", "корен на уравнението", "решение"], ["Казваме „x = 5 е … на уравнението“.", "Същата дума означава подземната част на дървото."], "Проверяваме го със заместване. За x + 3 = 8 коренът е 5, защото 5 + 3 = 8 е вярно. Числото 4 не е корен: 4 + 3 = 7.")
    ],
    generator: "mathThinkNumber"
  });

  /* ---------- Статистика и вероятност ---------- */
  add({
    id: "math.stats.mean", unitId: "math.stats", grade: 5, title: "Средно аритметично",
    summary: "Намираш средно аритметично на няколко числа.", prereqs: ["math.multidigit.divide", "math.graphs.charts"],
    lesson: [
      { type: "text", html: "<p><b>Средно аритметично = сборът на числата : броя им.</b></p>" },
      { type: "example", html: "<p>Оценки 5, 6, 4, 5: сбор 20, брой 4 → 20 : 4 = 5. Успехът е 5.</p>" },
      { type: "tip", html: "<p>Средното винаги е между най-малкото и най-голямото число. Ако знаеш средното и броя, сборът е средно · брой.</p>" }
    ],
    exercises: [
      N("Намери средното аритметично на 4, 8 и 12.", 8, ["Сбор: 4 + 8 + 12 = 24.", "24 : 3 = ?"], "24 : 3 = 8."),
      N("Оценките на Мария са 6, 5, 6, 5, 4, 4. Какъв е средният ѝ успех?", 5, ["Сбор: 30.", "Оценките са 6 на брой."], "30 : 6 = 5."),
      N("За 5 дни Петър е прочел 12, 15, 9, 20 и 14 страници. Средно по колко страници на ден е чел?", 14, ["Сбор: 12 + 15 + 9 + 20 + 14 = 70.", "70 : 5 = ?"], "70 : 5 = 14.", "страници"),
      N("Средното аритметично на 3 числа е 10. Колко е сборът им?", 30, ["Сбор = средно · брой.", "10 · 3 = ?"], "10 · 3 = 30."),
      C("Средното аритметично на 2 и 9 е:", ["5", "5,5", "11", "7"], 1, ["(2 + 9) : 2.", "11 : 2 = ?"], "11 : 2 = 5,5."),
      N("Средното на 4 числа е 7. Три от тях са 5, 8 и 6. Кое е четвъртото?", 9, ["Сборът на четирите е 4 · 7 = 28.", "28 − (5 + 8 + 6) = ?"], "28 − 19 = 9."),
      M("Кои твърдения за средното аритметично са верни?", ["Не може да е по-голямо от най-голямото число.", "Винаги е цяло число.", "Може да не е равно на нито едно от числата.", "Не зависи от това колко са числата."], [0, 2], ["Средното на 2 и 9 е 5,5 – не е цяло и го няма сред числата.", "Делим на броя – значи броят има значение."], "Средното не може да е по-голямо от най-голямото число и може да не е равно на никое от числата. То зависи от всички числа и не е винаги цяло.")
    ],
    generator: "mathMean"
  });

  add({
    id: "math.stats.probability", unitId: "math.stats", grade: 6, title: "Вероятност",
    summary: "Намираш вероятност на просто събитие.", prereqs: ["math.fractions.equivalent", "math.graphs.charts"],
    lesson: [
      { type: "text", html: "<p>Когато всички резултати са еднакво възможни: <b>вероятност = брой благоприятни : брой всички</b>. Сигурното събитие има вероятност 1, невъзможното – 0.</p>" },
      { type: "example", html: "<p>Монета: P(ези) = 1/2. Зар: P(да се падне 5) = 1/6; P(четно) = 3/6 = 1/2.</p>" },
      { type: "tip", html: "<p>Вероятността винаги е между 0 и 1 (от 0% до 100%).</p>" }
    ],
    exercises: [
      C("Хвърляме монета. Каква е вероятността да се падне ези?", ["1/2", "1", "0", "1/3"], 0, ["Възможните резултати са 2: ези и тура.", "Благоприятен е 1."], "Монетата пада на една от две еднакво възможни страни, а ези е само на едната: 1 : 2 = 1/2. Вероятност 1 би значела, че винаги се пада ези."),
      C("Каква е вероятността при хвърляне на зар да се падне 7?", ["1/6", "1/7", "0", "1"], 2, ["Какви числа има на зара?", "7 няма на зара – събитието е невъзможно."], "На зара са числата от 1 до 6, затова за 7 няма нито един благоприятен резултат: 0 : 6 = 0. Вероятност 1/6 има всяко число, което го има на зара."),
      C("В торба има само сини топки. Каква е вероятността да извадим синя?", ["0", "1/2", "1"], 2, ["Може ли да извадим друг цвят?", "Събитието е сигурно."], "Всички топки са сини, затова всеки резултат е благоприятен – събитието е сигурно. Вероятност 1/2 щеше да има, ако само половината топки бяха сини."),
      T("Хвърляме зар. Каква е вероятността да се падне 3? Запиши като дроб.", ["1/6"], ["Възможните резултати са 6.", "Благоприятен е само един."], "Шестте страни са еднакво възможни, а тройката е само на една от тях: 1 : 6 = 1/6. Не е 3/6 – числото 3 е резултатът, а не броят на благоприятните резултати."),
      N("В клас има 12 момичета и 18 момчета. Избираме случайно един ученик. Каква е вероятността да е момиче? Запиши като десетична дроб.", 0.4, ["Всички ученици са 30.", "12 : 30 = ?"], "P = 12/30 = 2/5 = 0,4."),
      M("Кои събития са невъзможни?", ["При хвърляне на зар се пада 0.", "Монета пада ези.", "След неделя идва понеделник.", "На зар се пада число, по-голямо от 6."], [0, 3], ["Невъзможното събитие никога не се случва.", "На зара има само 1–6."], "На зара са само числата от 1 до 6, затова нито 0, нито число над 6 може да се падне. Ези е възможно, макар и не сигурно, а след неделя винаги идва понеделник."),
      C("Кое събитие е най-вероятно при хвърляне на зар?", ["пада се 6", "пада се четно число", "пада се число, по-малко от 5", "пада се 1 или 2"], 2, ["Преброй благоприятните резултати за всяко.", "1; 3; 4; 2 от 6."], "„По-малко от 5“ (1, 2, 3, 4) има вероятност 4/6 = 2/3.")
    ],
    generator: "mathProbability"
  });

  /* =================== ОБЩИ ПОМОЩНИ ФУНКЦИИ (v0.3) =================== */
  /* задача с избор, в която верният отговор не е винаги на едно място:
     при 3+ избора ги завъртаме с отместване от текста на условието (детерминирано) */
  function CR(prompt, choices, answer, hints, explanation) {
    if (choices.length < 3) return C(prompt, choices, answer, hints, explanation);
    var h = 0;
    for (var i = 0; i < prompt.length; i++) h = (h * 31 + prompt.charCodeAt(i)) % 9973;
    var k = h % choices.length, rot = choices.slice(k).concat(choices.slice(0, k));
    return C(prompt, rot, (answer - k + choices.length) % choices.length, hints, explanation);
  }
  function MR(prompt, choices, answer, hints, explanation) {
    if (choices.length < 3) return M(prompt, choices, answer, hints, explanation);
    var h = 0;
    for (var i = 0; i < prompt.length; i++) h = (h * 31 + prompt.charCodeAt(i)) % 9973;
    var k = h % choices.length, rot = choices.slice(k).concat(choices.slice(0, k));
    return M(prompt, rot, answer.map(function (a) { return (a - k + choices.length) % choices.length; }).sort(function (a, b) { return a - b; }), hints, explanation);
  }
  /* --- помощни функции за изрази --- */
  // един член: c·v^p (p = 0 → само число); first – дали е пръв в израза
  function termS(c, p, v, first) {
    if (c === 0) return "";
    var a = Math.abs(c), body;
    if (p === 0) body = fmt(a);
    else body = (a === 1 ? "" : fmt(a)) + v + (p > 1 ? "<sup>" + p + "</sup>" : "");
    if (first) return (c < 0 ? "−" : "") + body;
    return (c < 0 ? " − " : " + ") + body;
  }
  // многочлен от [[коеф, степен], ...]
  function polyS(list, v) {
    var out = "", first = true;
    list.forEach(function (t) { if (t[0] === 0) return; out += termS(t[0], t[1], v || "x", first); first = false; });
    return out || "0";
  }
  // квадратен тричлен ax² + bx + c
  function quadS(a, b, c, v) { return polyS([[a, 2], [b, 1], [c, 0]], v); }
  // линеен израз ax + b
  function linS(a, b, v) { return polyS([[a, 1], [b, 0]], v); }
  // едночлен с x и y: c·x^a·y^b
  function monoS(c, a, b) {
    if (c === 0) return "0";
    var letters = (a ? "x" + (a > 1 ? "<sup>" + a + "</sup>" : "") : "") + (b ? "y" + (b > 1 ? "<sup>" + b + "</sup>" : "") : "");
    if (!letters) return fmt(c);
    var k = Math.abs(c) === 1 ? (c < 0 ? "−" : "") : fmt(c);
    return k + letters;
  }
  // (x + a) или (x − a)
  function binS(a, k) { return "(" + (k && k !== 1 ? k : "") + "x " + (a < 0 ? "− " + (-a) : "+ " + a) + ")"; }
  // знаците за неравенство като HTML-ентитета (за да не изглеждат като таг)
  var LT = "&lt;", GT = "&gt;", LE = "≤", GE = "≥";
  function flipSign(s) { return s === LT ? GT : s === GT ? LT : s === LE ? GE : LE; }
  // няколко различни грешни отговора (без верния), поне n на брой
  function distinctWrong(correct, cands, n, extra) {
    var out = [];
    cands.concat(extra || []).forEach(function (w) { w = String(w); if (w !== String(correct) && out.indexOf(w) < 0) out.push(w); });
    return out.slice(0, n || 3);
  }


  /* =================== 1.–4. КЛАС: ОБЩИ ПОМОЩНИ ФУНКЦИИ (v0.4) =================== */
  // число с интервал между хилядите (само за 5+ цифри: 12 500; 4500 остава слято)
  function big(n) { return n >= 10000 ? String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : String(n); }
  // избор на знак за сравнение: ляво … дясно
  function signEx(rng, left, right, lv, rv, hints, why) {
    var s = lv < rv ? LT : lv > rv ? GT : "=";
    return choiceEx(rng, "Кой знак поставяш на мястото на „…“: " + left + " … " + right + "?", s, [LT, GT, "="].filter(function (x) { return x !== s; }),
      hints, left + " " + s + " " + right + (s === "=" ? " – числата са равни." : s === LT ? " – лявото е по-малко." : " – лявото е по-голямо.") + (why ? " " + why : ""));
  }
  // „Пресметни: …“ с готов отговор
  // „Без преминаване“ (2. клас, тема 2): сглобява задачата наново, докато всички сметки в нея са без преминаване.
  // Сметките до 20 се учат в 1. клас и са позволени.
  function easySums(ex) {
    var ok = true, txt = String((ex.hints || []).join(" ; ") + " ; " + ex.explanation + " ; " + ex.prompt), k = 0;
    function run(s) {
      var p = s.match(/\d+|[+−]/g), v = +p[0];
      for (var i = 1; i < p.length; i += 2) {
        var b = +p[i + 1];
        if (p[i] === "+") { if (v + b > 20 && v % 10 + b % 10 > 9) ok = false; v += b; }
        else { if (v > 20 && v % 10 < b % 10) ok = false; v -= b; }
      }
      return String(v);
    }
    while (/\(\d+(?: [+−] \d+)+\)/.test(txt) && k++ < 20) txt = txt.replace(/\((\d+(?: [+−] \d+)+)\)/g, function (m, s) { return run(s); });
    (txt.match(/\d+(?: [+−] \d+)+/g) || []).forEach(run);
    return ok;
  }
  K.noCarry = function (fn) { return function (rng) { var ex, i; for (i = 0; i < 400; i++) { ex = fn(rng); if (easySums(ex)) return ex; } return ex; }; };
  function calc(e, v, hints, unit, why) { return num("Пресметни: " + e, v, hints, why || e + " = " + fmt(v) + (unit ? " " + unit : "") + ".", unit); }
  // уменията без генератор и с кратък запис: id, раздел, клас, урок, задачи
  function addL(id, unitId, grade, lesson, exercises, generator) {
    var s = { id: id, unitId: unitId, grade: grade, lesson: lesson, exercises: exercises };
    if (generator) s.generator = generator;
    add(s);
  }
  function TX(html) { return { type: "text", html: html }; }
  function EX(html) { return { type: "example", html: html }; }
  function TP(html) { return { type: "tip", html: html }; }

  /* =================== 1. КЛАС =================== */
  G("mathAfterBefore5", function (rng) {
    var after = rng() < 0.5, n = after ? ri(rng, 0, 4) : ri(rng, 1, 5), w = after ? n + 1 : n - 1;
    return num("Кое число е " + (after ? "след " : "преди ") + n + "?", w,
      ["Кажи числата по ред от 0 до 5.", after ? "Числото след " + n + " е с 1 по-голямо." : "Числото преди " + n + " е с 1 по-малко."],
      "Броим по ред: " + (after ? n + ", " + w : w + ", " + n) + ". " + w + (after ? " идва веднага след " : " идва точно преди ") + n + ".");
  });
  function orderWhy(a, b) { return a === b ? "" : "Когато броим, " + Math.min(a, b) + " идва преди " + Math.max(a, b) + "."; }
  G("mathCompare5", function (rng) {
    var a = ri(rng, 0, 5), b = rng() < 0.2 ? a : ri(rng, 0, 5);
    return signEx(rng, String(a), String(b), a, b, ["Кое число казваш по-късно, когато броиш? То е по-голямото.", "Знакът „&lt;“ е отворен към по-голямото число."], orderWhy(a, b));
  });
  var ZERO_UP = ["0 значи нищо.", "Не добавяме нищо. Променя ли се числото?"], ZERO_DOWN = ["0 значи нищо.", "Не махаме нищо. Променя ли се числото?"];
  G("mathAddSub5", function (rng) {
    var a = ri(rng, 0, 5), b;
    if (rng() < 0.5) { b = ri(rng, 0, 5 - a); return calc(a + " + " + b, a + b, b ? ["Започни от " + a + " и брой напред " + b + ".", "Можеш да броиш на пръсти."] : ZERO_UP, null, countWhy(a, b, true)); }
    b = ri(rng, 0, a); return calc(a + " − " + b, a - b, b ? ["Започни от " + a + " и брой назад " + b + ".", "Махни " + b + " от " + a + "."] : ZERO_DOWN, null, countWhy(a, b, false));
  });
  G("mathCompare10", function (rng) {
    var a = ri(rng, 0, 10), b = rng() < 0.15 ? a : ri(rng, 0, 10);
    if (rng() < 0.4) { var x = ri(rng, 0, a), y = a - x; return signEx(rng, x + " + " + y, String(b), a, b, ["Първо пресметни " + x + " + " + y + ".", "После сравни с " + b + "."], a === b ? "" : x + " + " + y + " = " + a + ". " + orderWhy(a, b)); }
    return signEx(rng, String(a), String(b), a, b, ["Кое число казваш по-късно, когато броиш? То е по-голямото.", "Знакът „&lt;“ е отворен към по-голямото число."], orderWhy(a, b));
  });
  G("mathAddSub10", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 1, 10), b = ri(rng, 0, 10 - a);
    if (mode === 0) return calc(a + " + " + b, a + b, b ? ["Започни от по-голямото число и брой напред.", Math.max(a, b) + " и още " + Math.min(a, b) + "."] : ZERO_UP, null, countWhy(Math.max(a, b), Math.min(a, b), true));
    if (mode === 1) { b = ri(rng, 0, a); return calc(a + " − " + b, a - b, b ? ["Започни от " + a + " и брой назад " + b + ".", "Провери: отговорът + " + b + " = " + a + "."] : ZERO_DOWN, null, countWhy(a, b, false)); }
    var s = a + b;
    return num(a + " + ? = " + s + ". Кое число е на мястото на „?“?", b, ["Колко трябва да добавиш към " + a + ", за да стане " + s + "?", s + " − " + a + " = ?"], b ? "Броим от " + a + " до " + s + ": " + countWhy(a, b, true).split(": ")[1].slice(0, -1) + ". Добавихме " + b + "." : "Числото си остава " + a + ". Значи сме добавили 0.");
  });
  G("mathKg10", function (rng) {
    var a = ri(rng, 1, 9), b = ri(rng, 1, 10 - a);
    if (rng() < 0.5) return num("Торба с картофи тежи " + a + " кг, а торба с лук – " + b + " кг. Колко килограма тежат двете торби заедно?", a + b,
      ["Заедно – значи събираме.", a + " + " + b + " = ?"], a + " + " + b + " = " + (a + b) + " кг.", "кг");
    var c = a + b;
    return num("Купуваме " + c + " кг ябълки. Изяждаме " + b + " кг. Колко килограма ябълки остават?", a,
      ["Изяждаме – значи изваждаме.", c + " − " + b + " = ?"], c + " − " + b + " = " + a + " кг.", "кг");
  });
  G("mathMoney10", function (rng) {
    var a = ri(rng, 1, 8), b = ri(rng, 1, 10 - a);
    if (rng() < 0.5) return num("Тетрадка струва " + a + " евро, а книжка – " + b + " евро. Колко евро струват двете заедно?", a + b,
      ["Заедно – събираме.", a + " + " + b + " = ?"], a + " + " + b + " = " + (a + b) + " евро.", "евро");
    var c = a + b;
    return num("Имаш " + c + " евро. Купуваш играчка за " + b + " евро. Колко евро ти остават?", a,
      ["Плащаш – парите намаляват. Изваждаме.", c + " − " + b + " = ?"], c + " − " + b + " = " + a + " евро.", "евро");
  });
  G("mathWord10", function (rng) {
    var a = ri(rng, 1, 9), b = ri(rng, 1, 10 - a);
    if (rng() < 0.5) return num("На поляната има " + pl(a, "зайче", "зайчета") + ". " + (b === 1 ? "Идва още 1" : "Идват още " + b) + ". Колко зайчета има сега на поляната?", a + b,
      [(b === 1 ? "„Идва още“" : "„Идват още“") + " – събираме.", a + " + " + b + " = ?"], a + " + " + b + " = " + (a + b) + " зайчета.");
    var c = a + b;
    return num("На клона има " + c + " птички. " + (b === 1 ? "Отлита 1" : "Отлитат " + b) + ". Колко птички остават на клона?", a,
      [(b === 1 ? "„Отлита“" : "„Отлитат“") + " – изваждаме.", c + " − " + b + " = ?"], c + " − " + b + " = " + pl(a, "птичка", "птички") + ".");
  });
  G("mathSegments", function (rng) {
    var a = ri(rng, 2, 12), b = ri(rng, 1, 20 - a);
    if (rng() < 0.5) return num("Начертай отсечка от " + a + " см и я продължи с още " + b + " см. Колко сантиметра е цялата отсечка?", a + b,
      ["Събери двете части.", a + " + " + b + " = ?"], a + " + " + b + " = " + (a + b) + " см.", "см");
    var c = a + b;
    return num("Лента е дълга " + c + " см. Отрязваме " + b + " см. Колко сантиметра остават?", a,
      ["Отрязваме – изваждаме.", c + " − " + b + " = ?"], c + " − " + b + " = " + a + " см.", "см");
  });
  function tensW(n) { return pl(n, "десетица", "десетици"); }
  G("mathRoundTens", function (rng) {
    var a = ri(rng, 1, 9), b;
    if (rng() < 0.5) { b = ri(rng, 1, 10 - a); return calc(a * 10 + " + " + b * 10, (a + b) * 10, ["Смятай с десетици: " + a + " дес. + " + b + " дес.", a + " + " + b + " = ? Толкова десетици стават."], null, tensW(a) + " и " + tensW(b) + " правят " + tensW(a + b) + ". Това е " + (a + b) * 10 + "."); }
    b = ri(rng, 1, a); return calc(a * 10 + " − " + b * 10, (a - b) * 10, ["Смятай с десетици: " + a + " дес. − " + b + " дес.", a + " − " + b + " = ? Толкова десетици остават."], null, a === b ? "Махаме всичките десетици. Остава 0." : "Имаме " + tensW(a) + " и махаме " + b + ". " + (a - b === 1 ? "Остава " : "Остават ") + tensW(a - b) + ". Това е " + (a - b) * 10 + ".");
  });
  G("mathAddSub20Simple", function (rng) {
    var u = ri(rng, 0, 8), v;
    if (rng() < 0.5) { v = ri(rng, 1, 9 - u); return calc((10 + u) + " + " + v, 10 + u + v, ["Десетицата остава. Събери единиците: " + u + " + " + v + ".", u + " + " + v + " = ? Добави и десетицата."], null, "Събираме единиците: " + u + " + " + v + " = " + (u + v) + ". Десетицата остава: 10 + " + (u + v) + " = " + (10 + u + v) + "."); }
    u = ri(rng, 1, 9); v = ri(rng, 1, u); return calc((10 + u) + " − " + v, 10 + u - v, ["Десетицата остава. Извади единиците: " + u + " − " + v + ".", u + " − " + v + " = ? Добави и десетицата."], null, "Изваждаме единиците: " + u + " − " + v + " = " + (u - v) + ". Десетицата остава: 10 + " + (u - v) + " = " + (10 + u - v) + ".");
  });
  G("mathTerms", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 2, 12), b = ri(rng, 1, 20 - a);
    if (mode === 0) return num("Събираемите са " + a + " и " + b + ". Колко е сборът?", a + b, ["Сборът е резултатът при събиране.", a + " + " + b + " = ?"], "Сборът е " + a + " + " + b + " = " + (a + b) + ".");
    if (mode === 1) return num("Умаляемото е " + (a + b) + ", а умалителят е " + b + ". Колко е разликата?", a, ["Разликата е резултатът при изваждане.", (a + b) + " − " + b + " = ?"], "Разликата е " + (a + b) + " − " + b + " = " + a + ".");
    return num("Сборът е " + (a + b) + ", а едното събираемо е " + a + ". Колко е другото събираемо?", b, ["От сбора извади известното събираемо.", (a + b) + " − " + a + " = ?"], (a + b) + " − " + a + " = " + b + ". Проверка: " + a + " + " + b + " = " + (a + b) + ".");
  });
  G("mathMoreLess", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 3, 12), b = ri(rng, 1, Math.min(8, 20 - a));
    if (mode === 0) return num("Ани има " + a + " ябълки. Боби има с " + b + " повече. Колко ябълки има Боби?", a + b, ["„С … повече“ – събираме.", a + " + " + b + " = ?"], a + " + " + b + " = " + (a + b) + " ябълки.");
    if (mode === 1) { b = ri(rng, 1, a - 1); return num("Ани има " + a + " бонбона. Боби има с " + b + " по-малко. Колко бонбона има Боби?", a - b, ["„С … по-малко“ – изваждаме.", a + " − " + b + " = ?"], a + " − " + b + " = " + pl(a - b, "бонбон", "бонбона") + "."); }
    return num("Ани има " + (a + b) + " топчета, а Боби – " + a + ". С колко повече топчета има Ани?", b, ["„С колко повече“ – от по-голямото изваждаме по-малкото.", (a + b) + " − " + a + " = ?"], (a + b) + " − " + a + " = " + b + ".");
  });

  addL("math.g1.numbers-to-5", "math.g1.to5", 1, [
    TX("<p>Числата от 0 до 5 са: <b>0, 1, 2, 3, 4, 5</b>. Нула означава „нищо“.</p>"),
    EX("<p>🍎🍎🍎 – три ябълки, числото 3.<br>След 3 идва 4. Преди 3 е 2.</p>"),
    TP("<p>Броиш напред: 0, 1, 2, 3, 4, 5. Назад: 5, 4, 3, 2, 1, 0.</p>")
  ], [
    N("Колко ябълки има тук: 🍎🍎🍎🍎?", 4, ["Брои ги една по една.", "1, 2, 3, …"], "Докосвай всяка ябълка само веднъж: 1, 2, 3, 4. Последното число казва колко са."),
    N("Кое число е след 2?", 3, ["Брои: 0, 1, 2, …", "След 2 идва числото с 1 по-голямо."], "Вдигни 2 пръста и добави още един. Сега пръстите са 3."),
    N("Кое число е преди 5?", 4, ["Брои назад от 5.", "5, …"], "Вдигни 5 пръста и свий един. Остават 4, затова 4 е точно преди 5."),
    CR("Колко звезди има тук: ⭐⭐?", ["2", "3", "1", "5"], 0, ["Брои ги.", "Една, две…"], "За всяка звезда кажи по едно число: 1, 2. Спираш на 2, защото няма повече звезди."),
    CR("Какво означава числото 0?", ["нищо", "едно", "много", "пет"], 0, ["Колко ябълки има в празна кошница?", "Нито една."], "Имаш една ябълка и я изяждаш. В чинията остават 0 ябълки, тоест нищо."),
    CR("Кое е най-голямото число?", ["5", "3", "0", "4"], 0, ["Брои: 0, 1, 2, 3, 4, 5.", "Най-голямо е това, което казваш последно."], "5 пръста са цялата ръка, а 4 и 3 са по-малко. При 0 няма нито един пръст.")
  ], "mathAfterBefore5");

  addL("math.g1.compare-to-5", "math.g1.to5", 1, [
    TX("<p>Сравняваме числата със знаците: <b>&gt;</b> (по-голямо), <b>&lt;</b> (по-малко) и <b>=</b> (равно, толкова).</p>"),
    EX("<p>4 &gt; 2 – четири е повече от две.<br>1 &lt; 3 – едно е по-малко от три.<br>5 = 5.</p>"),
    TP("<p>Знакът е като отворена уста: тя е отворена към по-голямото число.</p>")
  ], [
    CR("Кой знак поставяш на мястото на „…“: 4 … 2?", ["&gt;", "&lt;", "="], 0, ["Кое число е по-голямо?", "4 е повече от 2."], "Четири ябълки са повече от две. Знакът е като уста, отворена към по-голямото число 4."),
    CR("Кой знак поставяш на мястото на „…“: 1 … 3?", ["&lt;", "&gt;", "="], 0, ["Кое число е по-голямо?", "3 е повече от 1."], "Един бонбон е по-малко от три. Тясното връхче на знака сочи 1, а отворената страна гледа към 3."),
    CR("Кой знак поставяш на мястото на „…“: 5 … 5?", ["=", "&lt;", "&gt;"], 0, ["Сравни числата.", "Те са еднакви."], "И от двете страни има по 5, никъде не е повече. Знакът „=“ значи „толкова, колкото“."),
    CR("Кое число е по-малко: 4 или 2?", ["2", "4"], 0, ["Кое число казваш по-рано, когато броиш?", "Покажи двете числа на пръсти. Къде пръстите са по-малко?"], "Четири копчета са две и още две. Значи две са по-малко от четири."),
    N("Кое число е по-голямо от 4 и по-малко от 6?", 5, ["Брои: 4, …, 6.", "Между тях има едно число."], "5 е с 1 повече от 4 и с 1 по-малко от 6. Затова стои точно между тях."),
    MR("Кои числа са по-малки от 3?", ["0", "1", "2", "4"], [0, 1, 2], ["Брои до 3.", "Кои са преди 3?"], "Броим 0, 1, 2 и после идва 3. Нулата също е число и тук е най-малка. А 4 е след 3.")
  ], "mathCompare5");

  addL("math.g1.add-sub-5", "math.g1.to5", 1, [
    TX("<p><b>Събиране</b> (+): прибавяме и става повече. <b>Изваждане</b> (−): махаме и става по-малко.</p>"),
    EX("<p>2 + 1 = 3 – имах 2 бонбона, дадоха ми още 1.<br>4 − 2 = 2 – имах 4, изядох 2.</p>"),
    TP("<p>Можеш да смяташ на пръсти или с точки.</p>")
  ], [
    N("Пресметни: 2 + 2", 4, ["Две и още две.", "Тръгни от 2 и кажи следващите две числа."], "2 + 2 = 4."),
    N("Пресметни: 5 − 3", 2, ["Махни 3 от 5.", "Тръгни от 5 и брой назад 3 пъти."], "5 − 3 = 2."),
    N("Пресметни: 3 + 0", 3, ["Като прибавиш 0, нищо не се мени.", "3 + 0 = ?"], "3 + 0 = 3."),
    CR("Имаш 3 топки. Даваш 1. Колко топки остават?", ["2", "4", "1", "3"], 0, ["Даваш – изваждаш.", "3 − 1 = ?"], "3 − 1 = 2."),
    CR("Кой знак липсва: 1 … 4 = 5?", ["+", "−"], 0, ["Резултатът е по-голям от 1.", "Значи прибавяме."], "1 + 4 = 5."),
    N("Пресметни: 4 + 1", 5, ["Брои напред от 4.", "Едно след 4."], "4 + 1 = 5.")
  ], "mathAddSub5");

  addL("math.g1.numbers-to-10", "math.g1.to10", 1, [
    TX("<p>Числата до 10: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, <b>10</b>. Числото 10 се пише с две цифри: 1 и 0.</p>"),
    EX("<p>7 &gt; 5, защото при броене 7 идва след 5.<br>3 + 4 = 7, а 7 &lt; 8.</p>"),
    TP("<p>На числовата линия по-голямото число е по-надясно.</p>")
  ], [
    CR("Кой знак поставяш на мястото на „…“: 7 … 9?", ["&lt;", "&gt;", "="], 0, ["Кое е по-голямо?", "9 е след 7."], "От 7 до 9 има още 2, значи 9 е повече. Знакът се отваря към 9."),
    CR("Кой знак поставяш на мястото на „…“: 10 … 6?", ["&gt;", "&lt;", "="], 0, ["Кое е по-голямо?", "10 идва след 6, когато броим."], "10 пръста са двете ръце, а 6 са една ръка и още един пръст. Знакът се отваря към 10."),
    N("Кое число е между 8 и 10?", 9, ["Брои: 8, …, 10.", "Едно число."], "Осем и още едно са девет. Девет и още едно са десет. Затова 9 е по средата."),
    N("Кое число е преди 7?", 6, ["Брои назад от 7.", "С 1 по-малко."], "7 е 6 и още 1. Махнеш ли това 1, остава 6."),
    MR("Кои числа са по-големи от 6?", ["7", "10", "5", "6"], [0, 1], ["6 не е по-голямо от себе си.", "Кои са след 6?"], "7 идва веднага след 6, а 10 е още по-нататък. 5 е преди 6, затова е по-малко."),
    CR("Кой знак поставяш на мястото на „…“: 3 + 4 … 8?", ["&lt;", "&gt;", "="], 0, ["3 + 4 = 7.", "Сравни 7 и 8."], "Първо смятаме: 3 + 4 = 7. Седем е с 1 по-малко от 8, затова знакът се отваря към 8.")
  ], "mathCompare10");

  addL("math.g1.add-sub-10", "math.g1.to10", 1, [
    TX("<p>Всяко число до 10 може да се запише като сбор на две числа: 7 = 3 + 4 = 5 + 2 = 6 + 1.</p>"),
    EX("<p>6 + 3 = 9. Проверка с изваждане: 9 − 3 = 6.</p>"),
    TP("<p>Започни да броиш от по-голямото число: при 2 + 7 мисли 7 + 2.</p>")
  ], [
    N("Пресметни: 6 + 3", 9, ["Започни от 6.", "Кажи следващите три числа след 6."], "6 + 3 = 9."),
    N("Пресметни: 10 − 4", 6, ["Брои назад от 10.", "Кажи четирите числа преди 10, едно по едно."], "10 − 4 = 6."),
    N("5 + ? = 8. Кое число е на мястото на „?“?", 3, ["Колко трябват от 5 до 8?", "8 − 5 = ?"], "5 + 3 = 8."),
    MR("Кои сборове са равни на 7?", ["3 + 4", "5 + 2", "6 + 2", "1 + 5"], [0, 1], ["Пресметни всеки.", "6 + 2 = 8, 1 + 5 = 6."], "3 + 4 = 7 и 5 + 2 = 7."),
    CR("Колко е 2 + 7?", ["9", "8", "5", "10"], 0, ["Започни от 7.", "Кажи следващите две числа след 7."], "2 + 7 = 9."),
    N("Пресметни: 9 − 9", 0, ["Махаш всичко.", "Нищо не остава."], "9 − 9 = 0.")
  ], "mathAddSub10");

  addL("math.g1.kilogram", "math.g1.to10", 1, [
    TX("<p>Колко е тежък един предмет, мерим с <b>килограм</b>. Пишем <b>кг</b>. Теглим с везна.</p>"),
    EX("<p>Пакет захар тежи 1 кг. Два такива пакета тежат 1 кг + 1 кг = 2 кг.</p>"),
    TP("<p>С килограмите смятаме като с числата: 3 кг + 4 кг = 7 кг.</p>")
  ], [
    N("Диня тежи 4 кг, а пъпеш – 2 кг. Колко килограма тежат заедно?", 6, ["Събираме.", "4 + 2 = ?"], "4 + 2 = 6 кг.", "кг"),
    N("Имаме 9 кг картофи. Сготвяме 3 кг. Колко килограма остават?", 6, ["Изваждаме.", "9 − 3 = ?"], "9 − 3 = 6 кг.", "кг"),
    CR("С какво мерим колко е тежко нещо?", ["с килограм", "със сантиметър", "с часовник", "с евро"], 0, ["Теглим на везна.", "Пишем „кг“."], "Пакет захар тежи 1 килограм. Със сантиметър мерим дължина, с часовник – време, а с евро плащаме."),
    CR("Кое е по-тежко: 5 кг или 3 кг?", ["5 кг", "3 кг"], 0, ["Сравни числата.", "5 &gt; 3."], "5 кг са като 5 пакета захар, а 3 кг – като 3 пакета. Пет пакета тежат повече."),
    N("Торба тежи 7 кг. Слагаме още 3 кг. Колко килограма тежи сега?", 10, ["Събираме.", "7 + 3 = ?"], "7 + 3 = 10 кг.", "кг"),
    CR("Как се пише съкратено „килограм“?", ["кг", "км", "см", "к"], 0, ["Първите букви: к и г.", "км е километър."], "„Кило“ започва с „к“, а „грам“ – с „г“. Заедно правят „кг“. А „см“ и „км“ са за дължина.")
  ], "mathKg10");

  addL("math.g1.money", "math.g1.to10", 1, [
    TX("<p>В България плащаме с <b>евро</b> и <b>евроценти</b>. Има монети от 1 и 2 евро и по-малки монети – евроцентове. Има банкноти от 5, 10, 20 евро и повече.</p>"),
    EX("<p>Банкнота от 5 евро и монета от 2 евро са 5 + 2 = 7 евро.</p>"),
    TP("<p>Когато купуваш, парите намаляват – изваждаш. Когато получаваш – събираш.</p>")
  ], [
    N("Имаш банкнота от 5 евро и монета от 2 евро. Колко евро имаш?", 7, ["Събери.", "5 + 2 = ?"], "5 + 2 = 7 евро.", "евро"),
    N("Имаш 10 евро. Купуваш книжка за 6 евро. Колко евро ти остават?", 4, ["Плащаш – изваждаш.", "10 − 6 = ?"], "10 − 6 = 4 евро.", "евро"),
    CR("Кое е банкнота?", ["5 евро", "1 евро", "2 евро", "50 евроцента"], 0, ["Монетите са 1 и 2 евро и центовете.", "Банкнотата е хартиена, а не метална."], "Банкнотите са от хартия и започват от 5 евро. Монетите от 1 и 2 евро и от 50 евроцента са метални."),
    N("Колко монети от 2 евро правят 6 евро?", 3, ["2 + 2 + 2 = ?", "Брои по 2: 2, 4, 6."], "3 монети: 2 + 2 + 2 = 6."),
    CR("Сладолед струва 3 евро. Имаш 2 евро. Стигат ли ти?", ["не", "да"], 0, ["Сравни 2 и 3.", "2 &lt; 3."], "Не стигат: 2 евро са по-малко от 3."),
    N("Тетрадка струва 2 евро, а молив – 1 евро. Колко струват заедно?", 3, ["Събери.", "2 + 1 = ?"], "2 + 1 = 3 евро.", "евро")
  ], "mathMoney10");

  addL("math.g1.word-problems", "math.g1.to10", 1, [
    TX("<p>Текстовата задача разказва история. Питаме се: <b>какво знаем</b> и <b>какво търсим</b>.</p>"),
    EX("<p>„На масата има 4 круши. Слагат още 3. Колко круши има?“ – Слагат още → събираме: 4 + 3 = 7 круши.</p>"),
    TP("<p>Думи за събиране: „още“, „идват“, „заедно“. Думи за изваждане: „отиват си“, „изяждат“, „остават“.</p>")
  ], [
    N("В аквариума има 5 рибки. Пускат още 2. Колко рибки има сега?", 7, ["„Още“ – събираме.", "5 + 2 = ?"], "5 + 2 = 7 рибки."),
    N("В двора играят 8 деца. 3 си отиват. Колко деца остават?", 5, ["„Отиват си“ – изваждаме.", "8 − 3 = ?"], "8 − 3 = 5 деца."),
    CR("„Имах 6 стикера. Подарих 2.“ Какво действие ще направиш?", ["изваждане", "събиране"], 0, ["Подарих – стикерите намаляват.", "Повече или по-малко от 6 стикера ще имаш?"], "Изваждаме: 6 − 2 = 4."),
    N("Мама купи 4 ябълки и 4 круши. Колко плода купи общо?", 8, ["„Общо“ – събираме.", "4 + 4 = ?"], "4 + 4 = 8 плода."),
    CR("„В кошницата има 9 круши. Изяждаме 4.“ Колко круши остават?", ["5", "13", "4", "6"], 0, ["Изваждаме.", "9 − 4 = ?"], "Изядените круши вече ги няма, затова изваждаме: 9 − 4 = 5 круши."),
    N("На опашката има 3 момчета и 6 момичета. Колко деца има на опашката?", 9, ["Събираме.", "3 + 6 = ?"], "3 + 6 = 9 деца.")
  ], "mathWord10");

  addL("math.g1.segment-cm", "math.g1.to20", 1, [
    TX("<p><b>Отсечка</b> е права линия между две точки. Дължината ѝ мерим с линийка в <b>сантиметри</b> (см).</p>"),
    EX("<p>Отсечката AB започва при 0 на линийката и стига до 5. Тя е дълга 5 см.</p>"),
    TP("<p>Започвай да мериш от нулата на линийката, не от края ѝ.</p>")
  ], [
    N("Отсечка започва при 0 и стига до 8 на линийката. Колко сантиметра е?", 8, ["Гледай числото в края.", "Започва от 0."], "От 0 до 8 на линийката има 8 равни части. Всяка част е 1 см, затова отсечката е 8 см.", "см"),
    N("Начертай отсечка от 6 см и я продължи с 4 см. Колко сантиметра е цялата отсечка?", 10, ["Събери.", "6 + 4 = ?"], "6 + 4 = 10 см.", "см"),
    CR("С какво мерим дължината на отсечка?", ["с линийка", "с везна", "с часовник", "с термометър"], 0, ["Дължината е в сантиметри.", "Кой уред е прав и има деления, които започват от 0?"], "Линийката има сантиметри и показва дължина. Везната показва тежест, а часовникът – време."),
    N("Лента е дълга 15 см. Отрязваме 5 см. Колко сантиметра остават?", 10, ["Изваждаме.", "15 − 5 = ?"], "15 − 5 = 10 см.", "см"),
    CR("Кое е по-дълго: 12 см или 9 см?", ["12 см", "9 см"], 0, ["Сравни числата.", "12 &gt; 9."], "12 см е 9 см и още 3 см. Затова 12 см стига по-далече на линийката."),
    CR("Колко края има отсечката?", ["2", "1", "3", "0"], 0, ["Отсечката е между две точки.", "Точките са краищата ѝ."], "Отсечката е като опънат конец. Той започва в една точка и свършва в друга. Това са 2 края.")
  ], "mathSegments");

  addL("math.g1.round-tens", "math.g1.to20", 1, [
    TX("<p>10 единици правят <b>една десетица</b>. Кръглите десетици са: 10, 20, 30, 40, 50, 60, 70, 80, 90, 100.</p>"),
    EX("<p>30 + 40: 3 десетици и 4 десетици са 7 десетици, т.е. 70.<br>90 − 50 = 40, защото 9 − 5 = 4 десетици.</p>"),
    TP("<p>Смятай с десетиците като с единици и накрая добави нулата.</p>")
  ], [
    N("Пресметни: 30 + 40", 70, ["3 дес. + 4 дес.", "7 десетици."], "30 + 40 = 70."),
    N("Пресметни: 90 − 50", 40, ["9 дес. − 5 дес.", "4 десетици."], "90 − 50 = 40."),
    N("Колко десетици има в 60?", 6, ["60 = 10 + 10 + …", "Брои по 10."], "10, 20, 30, 40, 50, 60 – казахме 6 числа. С всяко добавяме по една десетица."),
    CR("Кое е кръгла десетица?", ["80", "18", "8", "81"], 0, ["Кръглата десетица завършва на 0.", "Само едно число завършва на 0."], "80 е точно 8 десетици и нищо повече. В 81, 8 и 18 има и отделни единици."),
    N("Пресметни: 50 + 50", 100, ["5 дес. + 5 дес.", "Колко десетици стават? Допиши нулата."], "50 + 50 = 100."),
    CR("Кое число е след 70 при броене по десетици?", ["80", "71", "60", "700"], 0, ["Броиш: 10, 20, 30, …", "70 + 10 = ?"], "70 е 7 десетици. Още една прави 8 десетици, тоест 80. А 71 идва, когато броим по 1.")
  ], "mathRoundTens");

  addL("math.g1.add-sub-20-simple", "math.g1.add20", 1, [
    TX("<p>Числата от 11 до 20 имат <b>1 десетица</b> и <b>единици</b>: 13 = 10 + 3.</p>"),
    EX("<p>13 + 4: десетицата остава, единиците 3 + 4 = 7. Отговор: 17.<br>18 − 5: 8 − 5 = 3. Отговор: 13.</p>"),
    TP("<p>Смятай само с единиците, десетицата не се мени.</p>")
  ], [
    N("Пресметни: 13 + 4", 17, ["3 + 4 = 7.", "Десетицата остава."], "13 + 4 = 17."),
    N("Пресметни: 18 − 5", 13, ["8 − 5 = 3.", "Десетицата остава."], "18 − 5 = 13."),
    N("Пресметни: 12 + 6", 18, ["2 + 6 = 8.", "Плюс десетицата."], "12 + 6 = 18."),
    CR("Колко е 19 − 7?", ["12", "11", "16", "26"], 0, ["9 − 7 = 2.", "10 + 2."], "19 − 7 = 12."),
    N("Коя цифра показва единиците в числото 16?", 6, ["Единиците са последната цифра на числото.", "16 = 10 + ?"], "16 е една десетица и още 6 отделни единици. Цифрата 1 отпред показва десетицата."),
    CR("Кое е равно на 15?", ["10 + 5", "1 + 5", "5 + 5", "15 + 1"], 0, ["15 е 1 десетица и 5 единици.", "1 десетица е 10. Добави единиците."], "15 = 10 + 5.")
  ], "mathAddSub20Simple");

  // Страни и върхове на няколко фигури (1. клас, до 20)
  G("mathShapeParts", function (rng) {
    var F = [["триъгълник", "триъгълника", 3], ["квадрат", "квадрата", 4], ["правоъгълник", "правоъгълника", 4]];
    var f1 = pick(rng, F), f2 = pick(rng, F);
    while (f2 === f1) f2 = pick(rng, F);
    var a = ri(rng, 1, 2), b = ri(rng, 1, 2), side = rng() < 0.5;
    var what = side ? "страни" : "върха", n = a * f1[2] + b * f2[2], terms = [];
    for (var i = 0; i < a; i++) terms.push(f1[2]);
    for (var j = 0; j < b; j++) terms.push(f2[2]);
    return num("На масата има " + pl(a, f1[0], f1[1]) + " и " + pl(b, f2[0], f2[1]) + ". Колко " + what + " имат всички заедно?", n,
      ["Един " + f1[0] + " има " + f1[2] + " " + what + ", един " + f2[0] + " – " + f2[2] + ".", "Събери за всяка фигура: " + terms.join(" + ") + " = ?"],
      terms.join(" + ") + " = " + n + " " + what + ".");
  });

  addL("math.g1.rectangle", "math.g1.add20", 1, [
    TX("<p>Фигурите имат <b>страни</b> (линиите) и <b>върхове</b> (ъглите, където се срещат страните).</p><ul><li>Триъгълник: 3 страни, 3 върха.</li><li>Правоъгълник: 4 страни, 4 върха.</li><li>Квадрат: 4 равни страни, 4 върха.</li></ul>"),
    TP("<p>При всяка от тези фигури страните и върховете са равен брой.</p>")
  ], [
    N("Колко страни има триъгълникът?", 3, ["„Три-ъгълник“.", "Преброй линиите."], "Тръгни с пръст от един връх по края. Ще минеш по 3 прави линии и ще се върнеш в началото."),
    N("Колко върха има квадратът?", 4, ["Преброй ъглите.", "Горе 2 и долу 2."], "Квадратната салфетка има 4 крайчета. Преброй ги: 1, 2, 3, 4. Всяко е връх."),
    CR("Коя фигура има 4 равни страни?", ["квадрат", "триъгълник", "кръг", "правоъгълник с различни страни"], 0, ["Всички страни са еднакви.", "Това е специален правоъгълник."], "При квадрата всяка страна е дълга колкото другите. Триъгълникът има само 3 страни, а кръгът няма прави страни."),
    CR("Има ли кръгът върхове?", ["не", "да"], 0, ["Кръгът няма ъгли.", "Линията му е крива."], "Връх има там, където се срещат две страни. Кръгът е една извита линия, която не се чупи никъде."),
    N("Колко върха имат заедно един триъгълник и един квадрат?", 7, ["Триъгълник: 3, квадрат: 4.", "3 + 4 = ?"], "3 + 4 = 7 върха."),
    MR("Кои фигури имат 4 страни?", ["квадрат", "правоъгълник", "триъгълник", "кръг"], [0, 1], ["Преброй страните.", "Триъгълникът има 3."], "Мини с пръст по края: при двете фигури линиите са 4. Триъгълникът има 3, а кръгът е една извита линия.")
  ], "mathShapeParts");

  addL("math.g1.terms", "math.g1.add20-carry", 1, [
    TX("<p>При събиране: <b>събираемо + събираемо = сбор</b>. При изваждане: <b>умаляемо − умалител = разлика</b>.</p>"),
    EX("<p>8 + 5 = 13: събираемите са 8 и 5, сборът е 13.<br>13 − 5 = 8: умаляемото е 13, умалителят е 5, разликата е 8.</p>"),
    TP("<p>Проверяваш изваждането със събиране: разлика + умалител = умаляемо (8 + 5 = 13).</p>")
  ], [
    N("Събираемите са 7 и 6. Колко е сборът?", 13, ["Сборът е резултатът при събиране.", "7 + 6 = ?"], "7 + 6: първо 7 + 3 = 10, после още 3. Става 13."),
    N("Умаляемото е 15, а умалителят е 9. Колко е разликата?", 6, ["Разликата е резултатът при изваждане.", "15 − 9 = ?"], "15 − 9: първо 15 − 5 = 10, после махаме още 4. Остават 6. Проверка: 6 + 9 = 15."),
    CR("Как се казва 4 в 12 − 4 = 8?", ["умалител", "умаляемо", "разлика", "събираемо"], 0, ["Числото, което изваждаме.", "Умаляемото е 12."], "То стои след знака минус и казва колко махаме. От 12 махаме 4 и остава разликата 8."),
    CR("С кое действие проверяваш 14 − 6 = 8?", ["8 + 6 = 14", "14 + 6 = 20", "8 − 6 = 2", "6 + 6 = 12"], 0, ["Разлика + умалител = умаляемо.", "8 + 6."], "Връщаме извадените 6: 8 + 6 = 14. Получи се числото, от което започнахме, значи сметката е вярна."),
    N("Сборът е 17, а едното събираемо е 9. Колко е другото?", 8, ["17 − 9 = ?", "Провери: 9 + ? = 17."], "17 − 9 = 8."),
    CR("Как се казва резултатът при събиране?", ["сбор", "разлика", "умаляемо", "събираемо"], 0, ["При изваждане е разлика.", "Събиране → …"], "Събираме 2 и 3 и получаваме 5. Числата 2 и 3 са събираеми, а 5 е сборът.")
  ], "mathTerms");

  addL("math.g1.more-less", "math.g1.add20-carry", 1, [
    TX("<p><b>С … повече</b> – събираме. <b>С … по-малко</b> – изваждаме.</p>"),
    EX("<p>Ани има 7 ябълки. Боби има с 3 повече: 7 + 3 = 10.<br>Ако Боби има с 3 по-малко: 7 − 3 = 4.</p>"),
    TP("<p>„С колко повече?“ – от по-голямото число изваждаш по-малкото.</p>")
  ], [
    N("Ани има 8 молива. Боби има с 5 повече. Колко молива има Боби?", 13, ["„С 5 повече“ – събираме.", "8 + 5 = ?"], "8 + 5 = 13 молива."),
    N("Ани има 12 стикера. Боби има с 4 по-малко. Колко стикера има Боби?", 8, ["„С 4 по-малко“ – изваждаме.", "12 − 4 = ?"], "12 − 4 = 8 стикера."),
    N("В кутия има 15 червени и 9 сини топчета. С колко повече са червените?", 6, ["От по-голямото извади по-малкото.", "15 − 9 = ?"], "15 − 9 = 6."),
    CR("Кое число е с 4 по-голямо от 9?", ["13", "5", "94", "12"], 0, ["С 4 по-голямо – събираме.", "9 + 4 = ?"], "9 + 4 = 13."),
    CR("Кое число е с 6 по-малко от 14?", ["8", "20", "7", "6"], 0, ["С 6 по-малко – изваждаме.", "14 − 6 = ?"], "14 − 6 = 8."),
    N("Мария е на 7 години. Брат ѝ е с 6 години по-голям. На колко години е брат ѝ?", 13, ["По-голям с 6 – събираме.", "7 + 6 = ?"], "7 + 6 = 13 години.")
  ], "mathMoreLess");

  // Кръгли часове: четене на часовник и смятане с часове (1. клас)
  G("mathClockRound", function (rng) {
    var mode = ri(rng, 0, 3), h = ri(rng, 1, 12);
    if (mode === 0) {
      var wrong = [h === 12 ? 1 : h + 1, h === 1 ? 12 : h - 1, 12, 6].filter(function (x) { return x !== h; }).map(function (x) { return pl(x, "час", "часа"); });
      return choiceEx(rng, "Голямата стрелка сочи 12, малката – " + h + ". Колко е часът?", pl(h, "час", "часа"), wrong,
        ["Малката стрелка показва часа.", "Към кое число сочи малката стрелка?"], "Голямата стрелка е на 12, затова часът е точен. Малката показва кой е часът: " + h + ".");
    }
    var b = ri(rng, 1, 4);
    if (mode === 1) { h = ri(rng, 1, 12 - b); return num("Сега е " + pl(h, "час", "часа") + ". Колко ще е часът след " + pl(b, "час", "часа") + "?", h + b, ["„След“ – часът става по-голям. Събираме.", h + " + " + b + " = ?"], h + " + " + b + " = " + (h + b) + ". Часът ще е " + (h + b) + "."); }
    if (mode === 2) { h = ri(rng, b + 1, 12); return num("Сега е " + pl(h, "час", "часа") + ". Колко беше часът преди " + pl(b, "час", "часа") + "?", h - b, ["„Преди“ – часът е по-малък. Изваждаме.", h + " − " + b + " = ?"], h + " − " + b + " = " + (h - b) + ". Часът е бил " + (h - b) + "."); }
    h = ri(rng, 7, 12 - b);
    return num("Разходката започва в " + h + " часа и свършва в " + (h + b) + " часа. Колко часа трае?", b, ["От по-късния час извади по-ранния.", (h + b) + " − " + h + " = ?"], (h + b) + " − " + h + " = " + b + ". Разходката трае " + pl(b, "час", "часа") + ".");
  });

  addL("math.g1.clock", "math.g1.add20-carry", 1, [
    TX("<p>Часовникът има <b>малка стрелка</b> (показва часа) и <b>голяма стрелка</b> (показва минутите).</p>"),
    EX("<p>Когато голямата стрелка сочи 12, а малката – 3, часът е <b>точно 3</b>.</p>"),
    TP("<p>Денонощието има 24 часа. След 12 по обяд часовете продължават: 13, 14, … (1 следобед е 13 часа).</p>")
  ], [
    CR("Голямата стрелка сочи 12, малката – 8. Колко е часът?", ["8 часа", "12 часа", "9 часа", "4 часа"], 0, ["Малката стрелка показва часа.", "Голямата е на 12, значи часът е точен."], "Малката стрелка показва часа и сочи 8. Голямата е на 12, значи е точно 8, без минути отгоре."),
    CR("Коя стрелка показва часа?", ["малката", "голямата"], 0, ["Голямата показва минутите.", "Стрелките са само две. За едната вече знаеш."], "За един час малката стрелка стига само до следващото число. Голямата обикаля целия часовник и показва минутите."),
    N("Сега е 3 часа. Колко ще е часът 2 часа по-късно?", 5, ["Брои напред от 3.", "3 + 2 = ?"], "3 + 2 = 5 часа.", "ч"),
    N("Урокът започва в 8 часа и свършва в 9 часа. Колко часа трае?", 1, ["От 8 до 9.", "9 − 8 = ?"], "От 8 до 9 малката стрелка минава от едно число до следващото. Това е 1 час.", "ч"),
    CR("Голямата стрелка сочи 12, малката – 11. Колко е часът?", ["11 часа", "12 часа", "1 час", "10 часа"], 0, ["Гледай малката стрелка.", "Голямата е на 12, значи часът е точен."], "Голямата стрелка на 12 значи „точно“. Кой е часът, казва малката, а тя сочи 11."),
    N("Сега е 10 часа. Колко беше часът 4 часа по-рано?", 6, ["Брои назад от 10.", "10 − 4 = ?"], "10 − 4 = 6 часа.", "ч")
  ], "mathClockRound");

  /* =================== 2. КЛАС (v0.4) =================== */
  G("mathDmM", function (rng) {
    var mode = ri(rng, 0, 3), n = ri(rng, 2, 9), m = ri(rng, 1, 9);
    if (mode === 0) return num("Колко сантиметра са " + n + " дм?", n * 10, ["1 дм = 10 см.", "Брой по десет, " + n + " пъти: 10, 20, …"], "Един дециметър е 10 см. " + n + " пъти по 10 правят " + n * 10 + " см.", "см");
    if (mode === 1) return num("Колко дециметра са " + n + " м?", n * 10, ["1 м = 10 дм.", "Брой по десет, " + n + " пъти: 10, 20, …"], "Един метър е 10 дм. " + n + " пъти по 10 правят " + n * 10 + " дм.", "дм");
    if (mode === 2) return num("Колко сантиметра са " + n + " дм и " + m + " см?", n * 10 + m, ["1 дм = 10 см, значи " + n + " дм = " + n * 10 + " см.", n * 10 + " + " + m + " = ?"], n * 10 + " + " + m + " = " + (n * 10 + m) + " см.", "см");
    return num("Колко дециметра са " + n * 10 + " см?", n, ["10 см = 1 дм.", "Колко пъти по 10 има в " + n * 10 + "?"], "Всеки 10 см са 1 дм. В " + n * 10 + " има " + n + " десетици, значи " + n + " дм.", "дм");
  });
  G("mathAddSub100NC", function (rng) {
    var t1 = ri(rng, 1, 8), u1 = ri(rng, 0, 8), t2, u2;
    if (rng() < 0.5) { t2 = ri(rng, 1, 9 - t1); u2 = ri(rng, 0, 9 - u1); var a = t1 * 10 + u1, b = t2 * 10 + u2;
      return calc(a + " + " + b, a + b, ["Събери отделно десетиците и единиците.", t1 + "0 + " + t2 + "0 = " + (t1 + t2) + "0; " + u1 + " + " + u2 + " = " + (u1 + u2) + "."], null, "Десетиците: " + t1 * 10 + " + " + t2 * 10 + " = " + (t1 + t2) * 10 + ". Единиците: " + u1 + " + " + u2 + " = " + (u1 + u2) + ". Общо " + (a + b) + "."); }
    t1 = ri(rng, 2, 9); u1 = ri(rng, 1, 9); t2 = ri(rng, 1, t1 - 1); u2 = ri(rng, 0, u1);
    var c = t1 * 10 + u1, d = t2 * 10 + u2;
    return calc(c + " − " + d, c - d, ["Извади отделно десетиците и единиците.", t1 + "0 − " + t2 + "0 = " + (t1 - t2) + "0; " + u1 + " − " + u2 + " = " + (u1 - u2) + "."], null, "Десетиците: " + t1 * 10 + " − " + t2 * 10 + " = " + (t1 - t2) * 10 + ". Единиците: " + u1 + " − " + u2 + " = " + (u1 - u2) + ". Остават " + (c - d) + ".");
  });
  function br(e, v, first, then, hints) { return num("Пресметни: " + e, v, hints, "Първо скобата: " + first + ". После " + then + " = " + v + "."); }
  G("mathBrackets", K.noCarry(function (rng) {
    var mode = ri(rng, 0, 2), a, b, c;
    if (mode === 0) { a = ri(rng, 10, 50); b = ri(rng, 5, 40); c = ri(rng, 1, a + b); return br("(" + a + " + " + b + ") − " + c, a + b - c, a + " + " + b + " = " + (a + b), (a + b) + " − " + c, ["Първо пресметни в скобите.", a + " + " + b + " = " + (a + b) + "."]); }
    if (mode === 1) { a = ri(rng, 40, 99); b = ri(rng, 5, 40); c = ri(rng, 1, b); while (b - c > a) a++; return br(a + " − (" + b + " − " + c + ")", a - (b - c), b + " − " + c + " = " + (b - c), a + " − " + (b - c), ["Първо пресметни в скобите.", b + " − " + c + " = " + (b - c) + "."]); }
    a = ri(rng, 40, 99); b = ri(rng, 5, 30); c = ri(rng, 1, Math.max(1, Math.min(30, a - b))); return br(a + " − (" + b + " + " + c + ")", a - b - c, b + " + " + c + " = " + (b + c), a + " − " + (b + c), ["Първо пресметни в скобите.", b + " + " + c + " = " + (b + c) + "."]);
  }));
  G("mathAddProps", function (rng) {
    var a = ri(rng, 11, 39), t = Math.ceil((a + 1) / 10) * 10, c = t - a, b = ri(rng, 5, Math.min(40, 100 - t));
    var e = rng() < 0.5 ? a + " + " + b + " + " + c : c + " + " + b + " + " + a;
    return num("Пресметни удобно: " + e, a + b + c, ["Събери първо числата, които дават кръгла десетица: " + a + " + " + c + " = " + t + ".", t + " + " + b + " = ?"],
      a + " + " + c + " = " + t + "; " + t + " + " + b + " = " + (a + b + c) + ".");
  });
  G("mathUnknownAddend", K.noCarry(function (rng) {
    var a = ri(rng, 5, 60), x = ri(rng, 3, 99 - a), s = a + x, first = rng() < 0.5;
    return num("Намери неизвестното събираемо: " + (first ? "x + " + a : a + " + x") + " = " + s + ". Колко е x?", x,
      ["Неизвестното събираемо = сбор − известното събираемо.", s + " − " + a + " = ?"], "x = " + s + " − " + a + " = " + x + ". Проверка: " + a + " + " + x + " = " + s + ".");
  }));
  G("mathTwoStep", K.noCarry(function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 8, 30), b = ri(rng, 5, 25), c;
    if (mode === 0) { c = ri(rng, 1, 6); return num("В училищния хор има " + a + " момичета и " + b + " момчета. Днес " + pl(c, "ученик отсъства", "ученици отсъстват") + ". Колко ученици пеят днес?", a + b - c,
      ["Първо: колко са всички ученици?", a + " + " + b + " = " + (a + b) + "."], "(" + a + " + " + b + ") − " + c + " = " + (a + b - c) + " ученици."); }
    if (mode === 1) { c = ri(rng, 1, a + b - 1); return num("На рафта има " + a + " книги. Слагат още " + b + ", а после вземат " + c + ". Колко книги остават на рафта?", a + b - c,
      ["Първо: колко книги стават, след като сложат още?", a + " + " + b + " = " + (a + b) + "."], "(" + a + " + " + b + ") − " + c + " = " + pl(a + b - c, "книга", "книги") + "."); }
    b = ri(rng, 2, Math.min(20, 100 - 2 * a));
    return num("Ани има " + a + " топчета. Боби има с " + b + " повече. Колко топчета имат двамата заедно?", 2 * a + b,
      ["Първо: колко топчета има Боби?", a + " + " + b + " = " + (a + b) + "."], "Боби: " + (a + b) + ". Заедно: " + a + " + " + (a + b) + " = " + (2 * a + b) + ".");
  }));
  G("mathMissingSide", function (rng) {
    var a = ri(rng, 4, 30), b = ri(rng, 4, 30), c = ri(rng, Math.abs(a - b) + 1, a + b - 1);
    while (a + b + c > 100) c--;
    return num("Обиколката на триъгълник е " + (a + b + c) + " см. Две от страните му са " + a + " см и " + b + " см. Колко сантиметра е третата страна?", c,
      ["Обиколката е сборът на трите страни.", "Събери известните страни: " + a + " + " + b + " = " + (a + b) + "."], (a + b + c) + " − " + (a + b) + " = " + c + " см.", "см");
  });
  G("mathMultProps", function (rng) {
    var pair = pick(rng, [[2, 5], [5, 2], [4, 5], [5, 4], [2, 10], [10, 2]]), k = ri(rng, 2, pair[0] * pair[1] === 20 ? 5 : 9);
    var e = rng() < 0.5 ? pair[0] + " · " + k + " · " + pair[1] : k + " · " + pair[0] + " · " + pair[1];
    return num("Пресметни удобно: " + e, pair[0] * pair[1] * k, ["Умножи първо " + pair[0] + " · " + pair[1] + " = " + pair[0] * pair[1] + ".", pair[0] * pair[1] + " · " + k + " = ?"],
      pair[0] + " · " + pair[1] + " = " + pair[0] * pair[1] + "; " + pair[0] * pair[1] + " · " + k + " = " + pair[0] * pair[1] * k + ".");
  });
  G("mathEvenOdd", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 2) { var lo = ri(rng, 1, 40), hi = lo + ri(rng, 4, 12), cnt = 0, evens = []; for (var i = lo; i <= hi; i++) if (i % 2 === 0) { cnt++; evens.push(i); }
      return num("Колко четни числа има от " + lo + " до " + hi + " (включително)?", cnt, ["Четните числа завършват на 0, 2, 4, 6 или 8.", "Изброй ги."], "Четните завършват на 0, 2, 4, 6 или 8. Тук са " + evens.join(", ") + " – общо " + cnt + " числа."); }
    var even = mode === 0, pool = [], j;
    for (j = 10; j <= 99; j++) pool.push(j);
    pool = shuffle(rng, pool);
    var right = pool.filter(function (v) { return (v % 2 === 0) === even; })[0], wrong = pool.filter(function (v) { return (v % 2 === 0) !== even; }).slice(0, 3);
    return choiceEx(rng, "Кое число е " + (even ? "четно" : "нечетно") + "?", right, wrong,
      ["Четно е число, което се дели на 2 без остатък.", "Гледай последната цифра: 0, 2, 4, 6, 8 – четно."], right + " завършва на " + right % 10 + ". " + (even ? "Четните числа завършват на 0, 2, 4, 6 или 8." : "Нечетните числа завършват на 1, 3, 5, 7 или 9."));
  });
  G("mathUnknownFactor", function (rng) {
    var a = ri(rng, 2, 10), x = ri(rng, 1, 10), first = rng() < 0.5;
    return num("Намери неизвестния множител: " + (first ? "x · " + a : a + " · x") + " = " + a * x + ". Колко е x?", x,
      ["Неизвестният множител = произведение : известния множител.", a * x + " : " + a + " = ?"], "x = " + a * x + " : " + a + " = " + x + ". Проверка: " + a + " · " + x + " = " + a * x + ".");
  });
  G("mathTimesMore", function (rng) {
    var a = ri(rng, 2, 10), k = ri(rng, 2, 9);
    if (rng() < 0.5) return num("Ани има " + a + " лепенки. Боби има " + k + " пъти повече. Колко лепенки има Боби?", a * k,
      ["„… пъти повече“ – умножаваме.", k + " · " + a + " = ?"], k + " пъти повече значи " + k + " пъти по " + a + ". " + k + " · " + a + " = " + a * k + " лепенки.");
    return num("Ани има " + a * k + " лепенки. Боби има " + k + " пъти по-малко. Колко лепенки има Боби?", a,
      ["„… пъти по-малко“ – делим.", a * k + " : " + k + " = ?"], k + " пъти по-малко значи една от " + k + " равни части. " + a * k + " : " + k + " = " + a + " лепенки.");
  });
  function rep(x, n) { var a = []; for (var i = 0; i < n; i++) a.push(x); return a.join(" + "); }
  G("mathTimeUnits2", function (rng) {
    var mode = ri(rng, 0, 3), n = ri(rng, 2, 8);
    if (mode === 0) return num("Колко дни са " + n + " седмици?", n * 7, ["1 седмица = 7 дни.", n + " · 7 = ?"], n + " · 7 = " + n * 7 + " дни.");
    // Извън таблицата за умножение (12 и 24) – само с 2–3 събираеми, до 100.
    if (mode === 1) { n = ri(rng, 2, 3); var ys = rep(12, n); return num("Колко месеца са " + n + " години?", n * 12, ["1 година = 12 месеца.", ys + " = ?"], ys + " = " + n * 12 + " месеца."); }
    if (mode === 2) { n = ri(rng, 2, 3); var ds = rep(24, n); return num("Колко часа са " + n + " денонощия?", n * 24, ["1 денонощие = 24 часа.", ds + " = ?"], ds + " = " + n * 24 + " часа.", "ч"); }
    return num("Колко седмици са " + n * 7 + " дни?", n, ["7 дни = 1 седмица.", n * 7 + " : 7 = ?"], n * 7 + " : 7 = " + n + " седмици.");
  });

  addL("math.g2.dm-m", "math.g2.to100", 2, [
    TX("<p>Мерни единици за дължина: 1 <b>дм</b> (дециметър) = 10 см; 1 <b>м</b> (метър) = 10 дм = 100 см.</p>"),
    EX("<p>3 дм = 30 см. 2 м = 20 дм. 4 дм и 5 см = 45 см.</p>"),
    TP("<p>С метър мерим дълги неща (стая), със сантиметър – къси (молив).</p>")
  ], [
    N("Колко сантиметра са 5 дм?", 50, ["1 дм = 10 см.", "Брой по десет, пет пъти: 10, 20, …"], "Един дециметър е 10 см. Броим 5 пъти по 10: 10, 20, 30, 40, 50.", "см"),
    N("Колко дециметра са 3 м?", 30, ["1 м = 10 дм.", "10 + 10 + 10 = ?"], "1 метър е 10 дм. Три метра са 10 + 10 + 10 = 30 дм.", "дм"),
    N("Колко сантиметра са 1 м?", 100, ["1 м = 10 дм, 1 дм = 10 см.", "Брой по десет, десет пъти: 10, 20, 30, …"], "В метъра има 10 дециметра, а във всеки дециметър – 10 см. 10 пъти по 10 са 100 см.", "см"),
    N("Колко сантиметра са 6 дм и 4 см?", 64, ["6 дм = 60 см.", "60 + 4 = ?"], "Всеки дециметър е 10 см, затова 6 дм са 60 см. Прибавяме другите 4 см и стават 64.", "см"),
    CR("С каква мярка е най-удобно да измериш дължината на стаята?", ["метър", "сантиметър", "килограм", "час"], 0, ["Стаята е дълга.", "Сантиметрите са за къси неща."], "Стаята мерим в метри."),
    CR("Кое е по-дълго: 4 дм или 35 см?", ["4 дм", "35 см", "равни са"], 0, ["4 дм = 40 см.", "Сравни 40 и 35."], "4 дм = 40 см &gt; 35 см.")
  ], "mathDmM");

  addL("math.g2.add-sub-no-carry", "math.g2.add100", 2, [
    TX("<p>Двуцифреното число има <b>десетици</b> и <b>единици</b>: 34 = 3 дес. + 4 ед. Събираме и изваждаме десетиците с десетиците, единиците с единиците.</p>"),
    EX("<p>34 + 25: 30 + 20 = 50, 4 + 5 = 9 → 59.<br>78 − 43: 70 − 40 = 30, 8 − 3 = 5 → 35.</p>"),
    TP("<p>Пиши числата едно под друго: единици под единици, десетици под десетици.</p>")
  ], [
    N("Пресметни: 34 + 25", 59, ["30 + 20 = 50.", "4 + 5 = 9."], "34 + 25 = 59."),
    N("Пресметни: 78 − 43", 35, ["70 − 40 = 30.", "8 − 3 = 5."], "78 − 43 = 35."),
    N("Пресметни: 52 + 6", 58, ["Десетиците остават.", "2 + 6 = 8."], "52 + 6 = 58."),
    CR("Колко е 96 − 50?", ["46", "91", "41", "146"], 0, ["Изваждаш само десетици.", "9 дес. − 5 дес. = 4 дес."], "96 − 50 = 46."),
    N("Пресметни: 41 + 37", 78, ["40 + 30 = 70.", "1 + 7 = 8."], "41 + 37 = 78."),
    CR("Колко десетици и единици има 63?", ["6 дес. и 3 ед.", "3 дес. и 6 ед.", "63 дес.", "6 ед. и 3 дес."], 0, ["Първата цифра е десетиците.", "Втората – единиците."], "Мястото на цифрата казва какво брои. 6 е вляво и значи 60, а 3 е вдясно и значи само 3.")
  ], "mathAddSub100NC");

  addL("math.g2.brackets", "math.g2.add100", 2, [
    TX("<p>Когато в израза има <b>скоби</b>, първо пресмятаме това в скобите.</p>"),
    EX("<p>(20 + 15) − 5 = 35 − 5 = 30.<br>48 − (20 − 5) = 48 − 15 = 33.</p>"),
    TP("<p>Без скоби събираме и изваждаме подред, отляво надясно.</p>")
  ], [
    N("Пресметни: (20 + 15) − 5", 30, ["Първо скобата: 20 + 15 = 35.", "35 − 5 = ?"], "Първо скобата: 20 + 15 = 35. После 35 − 5 = 30."),
    N("Пресметни: 48 − (20 − 5)", 33, ["Първо скобата: 20 − 5 = 15.", "48 − 15 = ?"], "Първо смятаме в скобата: 20 − 5 = 15. После 48 − 15 = 33."),
    N("Пресметни: 68 − (23 + 15)", 30, ["Първо скобата: 23 + 15 = 38.", "68 − 38 = ?"], "Първо смятаме в скобата: 23 + 15 = 38. После 68 − 38 = 30."),
    CR("Кое се пресмята първо в 80 − (30 + 10)?", ["30 + 10", "80 − 30", "80 − 10", "няма значение"], 0, ["Скобите са първи.", "Виж какво е записано между ( и )."], "Първо 30 + 10 = 40, после 80 − 40 = 40."),
    CR("Равни ли са 40 − 10 − 5 и 40 − (10 − 5)?", ["не", "да"], 0, ["40 − 10 − 5 = 25.", "40 − (10 − 5) = 40 − 5 = 35."], "Не: 25 и 35 са различни. Скобите менят реда."),
    N("Пресметни: (45 − 15) + 20", 50, ["Първо скобата: 45 − 15 = 30.", "30 + 20 = ?"], "Първо скобата: 45 − 15 = 30. После 30 + 20 = 50.")
  ], "mathBrackets");

  addL("math.g2.add-properties", "math.g2.add100", 2, [
    TX("<p><b>Разместително свойство:</b> 23 + 7 = 7 + 23. <b>Съдружително свойство:</b> можем да групираме събираемите както ни е удобно.</p>"),
    EX("<p>27 + 15 + 3 = (27 + 3) + 15 = 30 + 15 = 45.</p>"),
    TP("<p>Търси числа, които заедно дават кръгла десетица: 27 и 3, 14 и 6, 25 и 5.</p>")
  ], [
    N("Пресметни удобно: 27 + 15 + 3", 45, ["27 + 3 = 30.", "30 + 15 = ?"], "27 + 3 = 30; 30 + 15 = 45."),
    N("Пресметни удобно: 6 + 38 + 4", 48, ["6 + 4 = 10.", "10 + 38 = ?"], "6 + 4 = 10; 10 + 38 = 48."),
    CR("Кое е равно на 18 + 9?", ["9 + 18", "18 − 9", "19 + 8 + 1", "81 + 9"], 0, ["Събираемите могат да си разменят местата.", "Сборът не се мени."], "18 + 9 = 9 + 18 = 27."),
    N("Пресметни удобно: 25 + 13 + 5", 43, ["25 + 5 = 30.", "30 + 13 = ?"], "25 + 5 = 30; 30 + 13 = 43."),
    CR("Кои две числа е удобно да събереш първо в 14 + 22 + 6?", ["14 и 6", "14 и 22", "22 и 6", "все едно е"], 0, ["Кои дават кръгла десетица?", "14 + 6 = 20."], "14 + 6 = 20, после 20 + 22 = 42."),
    N("Пресметни удобно: 11 + 19 + 30", 60, ["11 + 19 = 30.", "30 + 30 = ?"], "11 + 19 = 30; 30 + 30 = 60.")
  ], "mathAddProps");

  addL("math.g2.unknown-addend", "math.g2.add100", 2, [
    TX("<p>Ако не знаем едно събираемо, го намираме с <b>изваждане</b>: неизвестно събираемо = сбор − известно събираемо.</p>"),
    EX("<p>x + 25 = 67 → x = 67 − 25 = 42. Проверка: 42 + 25 = 67.</p>"),
    TP("<p>Винаги проверявай: замести x и виж дали равенството е вярно.</p>")
  ], [
    N("Намери неизвестното събираемо: x + 25 = 68. Колко е x?", 43, ["x = 68 − 25.", "68 − 25 = ?"], "25 и още колко правят 68? 68 − 20 = 48, 48 − 5 = 43. Проверка: 43 + 25 = 68."),
    N("Намери неизвестното събираемо: 18 + x = 59. Колко е x?", 41, ["x = 59 − 18.", "59 − 18 = ?"], "Махаме 18 от сбора: 59 − 10 = 49, 49 − 8 = 41. Проверка: 18 + 41 = 59."),
    CR("Как намираш неизвестното събираемо?", ["от сбора изваждаш известното събираемо", "събираш сбора и събираемото", "умножаваш", "делиш на 2"], 0, ["Сбор − събираемо.", "Например 10 − 3 = 7, защото 7 + 3 = 10."], "Неизвестно събираемо = сбор − известно събираемо."),
    N("Иво имаше някакви топчета. Получи още 12 и стана с 48. Колко топчета имаше?", 36, ["? + 12 = 48.", "48 − 12 = ?"], "Връщаме се назад: махаме 12-те нови топчета. 48 − 12 = 36. Проверка: 36 + 12 = 48."),
    CR("Кое число е x в x + 7 = 15?", ["8", "22", "7", "9"], 0, ["15 − 7 = ?", "Провери с всеки избор: ? + 7 = 15."], "Махаме 7 от 15: 15 − 5 = 10, 10 − 2 = 8. Проверка: 8 + 7 = 15. А 22 е 15 + 7."),
    N("Намери неизвестното събираемо: 46 + x = 98. Колко е x?", 52, ["x = 98 − 46.", "98 − 46 = ?"], "Махаме 46 от сбора: 98 − 40 = 58, 58 − 6 = 52. Проверка: 46 + 52 = 98.")
  ], "mathUnknownAddend");

  addL("math.g2.two-step-problems", "math.g2.add100", 2, [
    TX("<p>Някои задачи се решават с <b>две пресмятания</b>. Записваме съкратено какво знаем и какво търсим.</p>"),
    EX("<p>„В клас има 12 момичета и 14 момчета. 3 отсъстват. Колко ученици има днес?“<br>1) 12 + 14 = 26 ученици. 2) 26 − 3 = 23 ученици.<br>С един израз: (12 + 14) − 3 = 23.</p>"),
    TP("<p>Питай се: какво мога да намеря първо от това, което знам?</p>")
  ], [
    N("В клас има 12 момичета и 14 момчета. 3 отсъстват. Колко ученици има днес?", 23, ["Първо: колко са всички?", "26 − 3 = ?"], "(12 + 14) − 3 = 23."),
    N("Ани има 15 топчета. Боби има с 5 повече. Колко топчета имат заедно?", 35, ["Боби има 15 + 5 = 20.", "15 + 20 = ?"], "15 + 20 = 35 топчета."),
    N("В автобус има 38 души. На спирка слизат 6 и се качват 5. Колко души има в автобуса?", 37, ["38 − 6 = 32.", "32 + 5 = ?"], "Слизат 6, значи ги махаме: 38 − 6 = 32. Качват се 5, значи ги добавяме: 32 + 5 = 37 души."),
    CR("Кой израз решава задачата: „Имаше 40 листа. Използваха 15, а после донесоха 10. Колко листа има сега?“", ["40 − 15 + 10", "40 + 15 + 10", "40 − 15 − 10", "40 + 15 − 10"], 0, ["Използваха → изваждаме.", "Донесоха → събираме."], "Използваните листа ги няма, затова 40 − 15 = 25. Донесените се добавят: 25 + 10 = 35 листа."),
    N("Мама купи 20 яйца. За кекс използва 6, а за палачинки – 4. Колко яйца останаха?", 10, ["Общо използва 6 + 4 = 10.", "20 − 10 = ?"], "20 − (6 + 4) = 10 яйца."),
    CR("„Петя има 24 евро, а Иван – с 10 евро по-малко.“ Колко евро имат заедно?", ["38 евро", "34 евро", "14 евро", "58 евро"], 0, ["Иван има 24 − 10 = 14.", "24 + 14 = ?"], "Първо намираме парите на Иван: 24 − 10 = 14. После събираме двете: 24 + 14 = 38 евро.")
  ], "mathTwoStep");

  // Вид триъгълник по страните и обиколка (2. клас)
  G("mathTriangleSides", function (rng) {
    var kind = ri(rng, 0, 2), s;
    if (kind === 0) { var a = ri(rng, 2, 12); s = [a, a, a]; }
    else if (kind === 1) { var p = ri(rng, 3, 12), q = ri(rng, 1, 2 * p - 1); while (q === p) q = ri(rng, 1, 2 * p - 1); s = shuffle(rng, [p, p, q]); }
    else { var x = ri(rng, 3, 9), y = ri(rng, x + 1, 11), z = ri(rng, y + 1, x + y - 1); s = shuffle(rng, [x, y, z]); }
    var names = ["равностранен", "равнобедрен", "разностранен"], txt = s[0] + " см, " + s[1] + " см и " + s[2] + " см", P = s[0] + s[1] + s[2];
    if (rng() < 0.6) {
      var why = kind === 0 ? "И трите страни са по " + s[0] + " см." : kind === 1 ? "Две от страните са по " + p + " см, а третата не е." : "Няма две равни страни.";
      return choiceEx(rng, "Триъгълник има страни " + txt + ". Кое е най-точното му име според страните?", names[kind], names.filter(function (n, i) { return i !== kind; }),
        ["Сравни страните: колко от тях са равни?", "Три равни – равностранен, само две равни – равнобедрен, всички различни – разностранен."], why + " Такъв триъгълник се нарича " + names[kind] + ".");
    }
    return num("Триъгълник има страни " + txt + ". Колко сантиметра е обиколката му?", P,
      ["Обиколката е сборът от трите страни.", s[0] + " + " + s[1] + " + " + s[2] + " = ?"], "Обиколката е сборът от трите страни. P = " + s[0] + " + " + s[1] + " + " + s[2] + " = " + P + " см.", "см");
  });

  addL("math.g2.triangle-types", "math.g2.add100-carry", 2, [
    TX("<p>Според страните триъгълниците са:</p><ul><li><b>равностранен</b> – трите страни са равни;</li><li><b>равнобедрен</b> – поне две страни са равни;</li><li><b>разностранен</b> – всички страни са различни.</li></ul>"),
    EX("<p>Страни 5 см, 5 см, 5 см – равностранен. 4 см, 4 см, 6 см – равнобедрен. 3 см, 4 см, 5 см – разностранен.</p>"),
    TP("<p>Измери страните с линийка и ги сравни.</p>")
  ], [
    CR("Триъгълник има страни 6 см, 6 см и 6 см. Кое име е най-точно?", ["равностранен", "равнобедрен", "разностранен"], 0, ["Сравни страните.", "Трите са равни."], "„Равностранен“ значи с равни страни. Тук и трите са по 6 см, затова това име е най-точно."),
    CR("Триъгълник има страни 3 см, 5 см и 7 см. Какъв е?", ["разностранен", "равнобедрен", "равностранен"], 0, ["Има ли равни страни?", "Всички са различни."], "3, 5 и 7 са различни числа, няма две еднакви страни. „Разностранен“ значи с различни страни."),
    CR("Триъгълник има страни 4 см, 7 см и 4 см. Какъв е?", ["равнобедрен", "разностранен", "равностранен"], 0, ["Колко страни са равни?", "Две по 4 см."], "Две от страните са по 4 см, затова е равнобедрен. Третата е 7 см и не е равна на тях."),
    N("Равностранен триъгълник има страна 8 см. Колко сантиметра е обиколката му?", 24, ["Трите страни са по 8 см.", "8 + 8 + 8 = ?"], "8 + 8 + 8 = 24 см.", "см"),
    N("Равнобедрен триъгълник има две страни по 5 см и трета страна 3 см. Колко сантиметра е обиколката?", 13, ["5 + 5 + 3 = ?", "Събери трите страни."], "Обиколката е пътят по всички страни. 5 + 5 = 10 и още 3 стават 13 см.", "см"),
    MR("Кои триъгълници са равнобедрени (имат поне две равни страни)?", ["5 см, 5 см, 8 см", "6 см, 6 см, 6 см", "3 см, 4 см, 6 см", "7 см, 2 см, 7 см"], [0, 1, 3], ["Търси две равни страни.", "Равностранният също има две равни страни."], "Във всеки от тях има поне две еднакви числа. При 6, 6, 6 те са даже три. А 3, 4 и 6 са различни.")
  ], "mathTriangleSides");

  addL("math.g2.missing-side", "math.g2.add100-carry", 2, [
    TX("<p><b>Обиколката</b> е сборът на всички страни. Ако знаем обиколката и две от страните, третата намираме с изваждане.</p>"),
    EX("<p>Обиколка 20 см, страни 6 см и 8 см. Третата: 20 − (6 + 8) = 20 − 14 = 6 см.</p>"),
    TP("<p>Провери: събери трите страни и виж дали получаваш обиколката.</p>")
  ], [
    N("Обиколката на триъгълник е 20 см. Две от страните му са 6 см и 8 см. Колко сантиметра е третата?", 6, ["6 + 8 = 14.", "20 − 14 = ?"], "20 − 14 = 6 см.", "см"),
    N("Обиколката на триъгълник е 35 см. Две от страните му са 10 см и 12 см. Колко сантиметра е третата?", 13, ["10 + 12 = 22.", "35 − 22 = ?"], "35 − 22 = 13 см.", "см"),
    CR("Как намираш третата страна, ако знаеш обиколката и другите две?", ["от обиколката изваждаш сбора на двете страни", "събираш всички числа", "от обиколката изваждаш само едната страна", "събираш само двете известни страни"], 0, ["Обиколката е сборът на трите страни.", "Махни известните страни."], "Трета страна = обиколка − (първа + втора)."),
    N("Равностранен триъгълник има обиколка 27 см. Колко сантиметра е страната му?", 9, ["Трите страни са равни.", "Кое число, събрано три пъти, дава 27? Опитай 8 + 8 + 8, после 9 + 9 + 9."], "Трите страни са еднакви и заедно правят 27 см. 9 + 9 + 9 = 27, значи всяка е 9 см.", "см"),
    CR("Обиколката е 18 см, а две страни са по 5 см. Колко е третата?", ["8 см", "13 см", "10 см", "5 см"], 0, ["5 + 5 = 10.", "18 − 10 = ?"], "18 − 10 = 8 см."),
    N("Обиколката на четириъгълник е 30 см. Три от страните му са 5 см, 8 см и 7 см. Колко сантиметра е четвъртата?", 10, ["5 + 8 + 7 = 20.", "30 − 20 = ?"], "30 − 20 = 10 см.", "см")
  ], "mathMissingSide");

  addL("math.g2.mult-properties", "math.g2.multiplication", 2, [
    TX("<p><b>Разместително свойство:</b> 3 · 7 = 7 · 3. <b>Съдружително:</b> множителите се групират както е удобно.</p>"),
    EX("<p>2 · 9 · 5 = 9 · (2 · 5) = 9 · 10 = 90.</p>"),
    TP("<p>Търси 2 · 5 = 10 или 4 · 5 = 20 – с тях се смята лесно.</p>")
  ], [
    N("Пресметни удобно: 2 · 9 · 5", 90, ["2 · 5 = 10.", "10 · 9 = ?"], "2 · 5 = 10; 10 · 9 = 90."),
    N("Пресметни удобно: 4 · 3 · 5", 60, ["4 · 5 = 20.", "20 · 3 = ?"], "4 · 5 = 20; 20 · 3 = 60."),
    CR("Кое е равно на 6 · 8?", ["8 · 6", "6 + 8", "68", "8 − 6"], 0, ["Множителите могат да си разменят местата.", "Произведението не се мени."], "6 · 8 = 8 · 6 = 48."),
    N("Колко е 7 · 1?", 7, ["1 · 7 значи едно 7. А 7 · 1 е същото, защото местата може да се сменят.", "7 · 1 = ?"], "7 · 1 = 7."),
    N("Колко е 9 · 0?", 0, ["0 · 9 е същото. Събери 9 нули.", "0 + 0 + 0 + 0 + 0 + 0 + 0 + 0 + 0 = ?"], "9 · 0 = 0."),
    CR("Кои два множителя е удобно да умножиш първо в 5 · 7 · 2?", ["5 и 2", "5 и 7", "7 и 2", "все едно е"], 0, ["Кои дават 10?", "5 · 2 = 10."], "5 · 2 = 10, после 10 · 7 = 70.")
  ], "mathMultProps");

  addL("math.g2.even-odd", "math.g2.multiplication", 2, [
    TX("<p><b>Четно</b> е число, което се дели на 2 без остатък. Последната му цифра е 0, 2, 4, 6 или 8. Останалите числа са <b>нечетни</b>: завършват на 1, 3, 5, 7 или 9.</p>"),
    EX("<p>24 е четно (24 : 2 = 12). 37 е нечетно.</p>"),
    TP("<p>Гледай само последната цифра.</p>")
  ], [
    CR("Кое число е четно?", ["46", "33", "71", "59"], 0, ["Гледай последната цифра.", "6 е четна цифра."], "46 деца се нареждат по двойки и никой не остава сам. При 71, 59 и 33 един остава без двойка."),
    CR("Кое число е нечетно?", ["85", "40", "12", "68"], 0, ["Нечетните завършват на 1, 3, 5, 7, 9.", "Гледай само последната цифра на всяко число."], "85 завършва на 5. Раздадеш ли 85 ябълки по две, една остава сама. Другите числа завършват на 8, 0 и 2."),
    MR("Кои числа са четни?", ["10", "17", "28", "94"], [0, 2, 3], ["Последна цифра 0, 2, 4, 6, 8.", "17 завършва на 7."], "28, 94 и 10 завършват на 8, 4 и 0, затова се делят на 2. При 17 остава 1: 8 + 8 = 16."),
    N("Колко четни числа има от 1 до 10?", 5, ["2, 4, 6, 8, 10.", "Преброй ги."], "Нечетните и четните се редуват: 1, 2, 3, 4… Така от 10 числа половината са четни, тоест 5."),
    N("Кое е най-малкото четно двуцифрено число?", 10, ["Кое е най-малкото двуцифрено число? Четно ли е?", "Четните числа завършват на 0, 2, 4, 6 или 8."], "2, 4, 6 и 8 са четни, но са с една цифра. Следващото четно е 10, а то има две."),
    CR("Сборът на две четни числа е:", ["четно число", "нечетно число", "понякога четно, понякога нечетно"], 0, ["Опитай: 2 + 4, 6 + 8.", "6 и 14 – четни."], "Четното число се дели на двойки и нищо не остава. В сбора на две такива пак има само двойки: 4 + 6 = 10.")
  ], "mathEvenOdd");

  addL("math.g2.unknown-factor", "math.g2.multiplication", 2, [
    TX("<p>Ако не знаем един множител, го намираме с <b>деление</b>: неизвестен множител = произведение : известен множител.</p>"),
    EX("<p>x · 4 = 28 → x = 28 : 4 = 7. Проверка: 7 · 4 = 28.</p>"),
    TP("<p>Таблицата за умножение помага: кое число по 4 дава 28?</p>")
  ], [
    N("Намери неизвестния множител: x · 4 = 28. Колко е x?", 7, ["x = 28 : 4.", "Кое число по 4 дава 28?"], "Колко пъти по 4 е 28? 5 пъти по 4 са 20, остават 8, а то е още 2 пъти по 4. Общо 7 пъти."),
    N("Намери неизвестния множител: 6 · x = 54. Колко е x?", 9, ["x = 54 : 6.", "6 · 8 = 48. Колко още трябва до 54?"], "6 · 10 = 60, а с една шестица по-малко е 54. Затова x е 9. Проверка: 6 · 9 = 54."),
    CR("Как намираш неизвестен множител?", ["делиш произведението на известния множител", "умножаваш произведението по множителя", "изваждаш", "събираш"], 0, ["Делението е обратно на умножението.", "Например 12 : 3 = 4, защото 4 · 3 = 12."], "При x · 5 = 30 делим 30 : 5 и намираме 6. Проверка: 6 · 5 = 30. Делението връща умножението назад."),
    N("В няколко кутии има по 5 молива. Общо моливите са 35. Колко са кутиите?", 7, ["? · 5 = 35.", "35 : 5 = ?"], "Слагаме по 5 молива в кутия: 5, 10, 15, 20, 25, 30, 35. Напълнихме 7 кутии."),
    CR("Кое е x в 3 · x = 24?", ["8", "21", "27", "7"], 0, ["24 : 3 = ?", "3 · 7 = 21. Колко още трябва до 24?"], "Трябва число, което взето 3 пъти дава 24: 8 + 8 + 8 = 24. При 7 се получава само 21."),
    N("Намери неизвестния множител: x · 10 = 70. Колко е x?", 7, ["x = 70 : 10.", "70 : 10 = ?"], "70 е 7 десетици, тоест 7 пъти по 10. Проверка: 7 · 10 = 70.")
  ], "mathUnknownFactor");

  addL("math.g2.times-more", "math.g2.multiplication", 2, [
    TX("<p><b>… пъти повече</b> – умножаваме. <b>… пъти по-малко</b> – делим.</p>"),
    EX("<p>Ани има 4 лепенки, Боби – 3 пъти повече: 4 · 3 = 12.<br>Ако Боби има 3 пъти по-малко от 12: 12 : 3 = 4.</p>"),
    TP("<p>Не бъркай: „с 3 повече“ е +3, а „3 пъти повече“ е · 3.</p>")
  ], [
    N("Ани има 4 лепенки. Боби има 3 пъти повече. Колко лепенки има Боби?", 12, ["„3 пъти повече“ – умножаваме.", "4 · 3 = ?"], "4 · 3 = 12."),
    N("Ани има 20 лепенки. Боби има 5 пъти по-малко. Колко лепенки има Боби?", 4, ["„5 пъти по-малко“ – делим.", "20 : 5 = ?"], "Разделяме 20 лепенки на 5 равни части. Боби има колкото една част – 4. Проверка: 4 · 5 = 20."),
    CR("Кое число е 2 пъти по-голямо от 8?", ["16", "10", "4", "6"], 0, ["2 пъти по-голямо – умножаваме.", "8 · 2 = ?"], "8 · 2 = 16."),
    CR("Кое число е с 2 по-голямо от 8?", ["10", "16", "4", "6"], 0, ["„С 2 по-голямо“ – събираме.", "8 + 2 = ?"], "8 + 2 = 10."),
    N("Молив струва 2 евро, а книга – 6 пъти повече. Колко евро струва книгата?", 12, ["Умножаваме.", "2 · 6 = ?"], "2 · 6 = 12 евро.", "евро"),
    N("Кулата има 36 етажа, а къщата – 9 пъти по-малко. Колко етажа има къщата?", 4, ["Делим.", "36 : 9 = ?"], "Кулата е висока колкото 9 такива къщи. 9 · 4 = 36, значи къщата има 4 етажа.")
  ], "mathTimesMore");

  addL("math.g2.time-units", "math.g2.multiplication", 2, [
    TX("<ul><li>1 час = 60 минути</li><li>1 денонощие = 24 часа</li><li>1 седмица = 7 дни</li><li>1 година = 12 месеца</li></ul>"),
    EX("<p>3 седмици = 3 · 7 = 21 дни. 2 години = 2 · 12 = 24 месеца.</p>"),
    TP("<p>Месеците имат 28, 29, 30 или 31 дни. Годината има 365 или 366 дни.</p>")
  ], [
    N("Колко дни са 3 седмици?", 21, ["1 седмица = 7 дни.", "3 · 7 = ?"], "3 · 7 = 21 дни."),
    N("Колко месеца са 2 години?", 24, ["1 година = 12 месеца.", "2 · 12 = ?"], "Едната година има 12 месеца и другата има 12. Заедно са 12 + 12 = 24."),
    N("Колко минути има в 1 час?", 60, ["Голямата стрелка обикаля веднъж.", "Между две съседни числа има 5 минути. Брой през 5, докато стигнеш пак до 12."], "Голямата стрелка минава по 5 минути между две числа: 5, 10, 15 и така до 60. Тогава часът е пълен.", "мин"),
    CR("Колко часа има едно денонощие?", ["24", "12", "60", "7"], 0, ["Денонощието е ден и нощ.", "2 · 12 = ?"], "Малката стрелка обикаля часовника два пъти за денонощие: 12 + 12 = 24 часа. Само 12 е един кръг."),
    CR("Кой месец е след март?", ["април", "февруари", "май", "юни"], 0, ["Януари, февруари, март, …", "Следващият."], "Март е третият месец, а април – четвъртият. Февруари е преди март, а май идва след април."),
    N("Колко седмици са 14 дни?", 2, ["7 дни = 1 седмица.", "14 : 7 = ?"], "14 : 7 = 2 седмици.")
  ], "mathTimeUnits2");

  /* =================== 3. КЛАС (v0.4) =================== */
  G("mathUnknownMinuend", function (rng) {
    var a = ri(rng, 20, 500), c = ri(rng, 10, 1000 - a);
    if (rng() < 0.6) return num("Намери неизвестното умаляемо: x − " + a + " = " + c + ". Колко е x?", a + c,
      ["Неизвестно умаляемо = разлика + умалител.", c + " + " + a + " = ?"], "x = " + c + " + " + a + " = " + (a + c) + ". Проверка: " + (a + c) + " − " + a + " = " + c + ".");
    return num("В библиотеката имаше книги. Раздадоха " + a + " и останаха " + c + ". Колко книги имаше в библиотеката?", a + c,
      ["Раздадени + останали = всички.", a + " + " + c + " = ?"], a + " + " + c + " = " + (a + c) + " книги.");
  });
  // 667 − 287: 667 − 200 = 467, 467 − 80 = 387, 387 − 7 = 380
  function stepsWhy(a, b, sg) { return digitParts(b).map(function (p) { var s = a + (sg > 0 ? " + " : " − ") + p + " = " + (a + sg * p); a += sg * p; return s; }).join(", "); }
  G("mathAddSub1000", function (rng) {
    var a = ri(rng, 100, 899), b;
    if (rng() < 0.5) { b = ri(rng, 10, 999 - a); return calc(a + " + " + b, a + b, ["Събирай поразредно: единици, десетици, стотици.", "Ако единиците дадат 10 или повече, пренеси 1 десетица."], null, "Добавяме на части: " + stepsWhy(a, b, 1) + "."); }
    b = ri(rng, 10, a - 1); return calc(a + " − " + b, a - b, ["Изваждай поразредно: единици, десетици, стотици.", "Ако не стигат единиците, вземи 1 десетица."], null, "Изваждаме на части: " + stepsWhy(a, b, -1) + ".");
  });
  G("mathMmKm", function (rng) {
    var mode = ri(rng, 0, 4), n = ri(rng, 2, 9), m = ri(rng, 1, 99);
    if (mode === 0) return num("Колко милиметра са " + n + " см?", n * 10, ["1 см = 10 мм.", n + " · 10 = ?"], toSmall(n, "1 см", 10, "мм"), "мм");
    if (mode === 1) return num("Колко метра са " + n + " км?", n * 1000, ["1 км = 1000 м.", n + " · 1000 = ?"], toSmall(n, "1 км", 1000, "м"), "м");
    if (mode === 2) return num("Колко сантиметра са " + n + " м и " + m + " см?", n * 100 + m, ["1 м = 100 см.", n * 100 + " + " + m + " = ?"], toSmall(n, "1 м", 100, "см") + " Добавяме и другите: " + n * 100 + " + " + m + " = " + (n * 100 + m) + " см.", "см");
    if (mode === 3) { m = ri(rng, 1, 9); return num("Колко милиметра са " + n + " см и " + m + " мм?", n * 10 + m, ["1 см = 10 мм.", n * 10 + " + " + m + " = ?"], toSmall(n, "1 см", 10, "мм") + " Добавяме и другите: " + n * 10 + " + " + m + " = " + (n * 10 + m) + " мм.", "мм"); }
    return num("Колко сантиметра са " + n + " м?", n * 100, ["1 м = 100 см.", n + " · 100 = ?"], toSmall(n, "1 м", 100, "см"), "см");
  });
  G("mathThreeStep", function (rng) {
    var mode = ri(rng, 0, 1);
    if (mode === 0) {
      var a = ri(rng, 30, 60), b = ri(rng, 5, 20), c = ri(rng, 3, 20), d = ri(rng, 5, Math.min(25, a - b + c - 1));
      return num("В автобус има " + a + " пътници. На първата спирка слизат " + b + " и се качват " + c + ". На втората спирка слизат " + d + ". Колко пътници има в автобуса?", a - b + c - d,
        ["Следи стъпка по стъпка: " + a + " − " + b + " = " + (a - b) + ".", "После + " + c + ", после − " + d + "."], a + " − " + b + " + " + c + " − " + d + " = " + (a - b + c - d) + " пътници.");
    }
    var n = ri(rng, 2, 5), k = ri(rng, 4, 9), m = ri(rng, 1, 3), A = n * k + m + ri(rng, 1, 30);
    return num("Ани има " + A + " евро. Купува " + n + " книги по " + k + " евро и химикалка за " + m + " евро. Колко евро ѝ остават?", A - n * k - m,
      ["Книгите струват " + n + " · " + k + " = " + n * k + " евро.", "Всичко купено: " + n * k + " + " + m + " = " + (n * k + m) + " евро."], "Книгите струват " + n + " · " + k + " = " + n * k + " евро, а всичко – " + n * k + " + " + m + " = " + (n * k + m) + " евро. Остават " + A + " − " + (n * k + m) + " = " + (A - n * k - m) + " евро.", "евро");
  });
  G("mathIndirect", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 20, 200), b = ri(rng, 3, 19);
    if (mode === 0) return num("Ани има " + a + " стикера. Това е с " + b + " повече, отколкото има Боби. Колко стикера има Боби?", a - b,
      ["Ани има повече. Значи Боби има по-малко.", a + " − " + b + " = ?"], "Ани има с " + b + " повече. Значи Боби има с " + b + " по-малко от нея: " + a + " − " + b + " = " + pl(a - b, "стикер", "стикера") + ".");
    if (mode === 1) return num("Ани има " + a + " стикера. Това е с " + b + " по-малко, отколкото има Боби. Колко стикера има Боби?", a + b,
      ["Ани има по-малко. Значи Боби има повече.", a + " + " + b + " = ?"], "Ани има с " + b + " по-малко. Значи Боби има с " + b + " повече от нея: " + a + " + " + b + " = " + (a + b) + " стикера.");
    var k = ri(rng, 2, 9), x = ri(rng, 3, 30);
    return num("Ани има " + x * k + " стикера. Това е " + k + " пъти повече, отколкото има Боби. Колко стикера има Боби?", x,
      ["Ани има повече. Значи Боби има " + k + " пъти по-малко.", x * k + " : " + k + " = ?"], "Ани има " + k + " пъти повече. Значи Боби има " + k + " пъти по-малко от нея: " + x * k + " : " + k + " = " + x + " стикера.");
  });
  G("mathTimeUnits3", function (rng) {
    var mode = ri(rng, 0, 3), n = ri(rng, 2, 9), m = ri(rng, 1, 59);
    if (mode === 0) return num("Колко секунди са " + n + " минути?", n * 60, ["1 мин = 60 с.", n + " · 60 = ?"], "1 минута е 60 секунди. " + n + " · 60 = " + n * 60 + " с.", "с");
    if (mode === 1) return num("Колко години са " + n + " века?", n * 100, ["1 век = 100 години.", n + " · 100 = ?"], "1 век е 100 години. " + n + " · 100 = " + n * 100 + " години.");
    if (mode === 2) return num("Колко секунди са " + n + " мин и " + m + " с?", n * 60 + m, [n + " мин = " + n * 60 + " с.", n * 60 + " + " + m + " = ?"], "1 минута е 60 секунди. " + n + " · 60 = " + n * 60 + " с. Добавяме и другите: " + n * 60 + " + " + m + " = " + (n * 60 + m) + " с.", "с");
    return num("Колко минути са " + n + " часа?", n * 60, ["1 ч = 60 мин.", n + " · 60 = ?"], "1 час е 60 минути. " + n + " · 60 = " + n * 60 + " мин.", "мин");
  });
  G("mathMul1", function (rng) {
    var b = ri(rng, 2, 9), a = ri(rng, 12, Math.floor(999 / b));
    var ps = digitParts(a);
    return calc(a + " · " + b, a * b, ["Умножи поразредно: единиците, после десетиците" + (a > 99 ? ", после стотиците." : "."), ps.length > 1 ? a + " · " + b + " = " + ps[0] + " · " + b + " + " + (a - ps[0]) + " · " + b + "." : "Пресметни " + String(a).charAt(0) + " · " + b + ". После допиши " + (a > 99 ? "двете нули." : "нулата.")], null, ps.length > 1 ? "Умножаваме на части: " + ps.map(function (x) { return x + " · " + b; }).join(" + ") + " = " + ps.map(function (x) { return x * b; }).join(" + ") + " = " + a * b + "." : String(a).charAt(0) + " · " + b + " = " + String(a).charAt(0) * b + ". Дописваме " + (a % 100 ? "нулата: " : "двете нули: ") + a * b + ".");
  });
  G("mathDiv1", function (rng) {
    var b = ri(rng, 2, 9), q = ri(rng, 11, Math.floor(999 / b));
    var ps = digitParts(q), u = q % 100 ? 10 : 100, w = u === 10 ? ["десетица", "десетици"] : ["стотица", "стотици"];
    return calc(q * b + " : " + b, q, ["Дели поразредно отляво надясно.", "Провери с умножение: отговорът · " + b + " = " + q * b + "."], null,
      ps.length > 1 ? "Разделяме числото на части: " + q * b + " = " + ps.map(function (x) { return x * b; }).join(" + ") + ". Делим всяка част на " + b + ": " + ps.join(" + ") + " = " + q + "."
        : q * b + " е " + pl(q * b / u, w[0], w[1]) + ". " + q * b / u + " " + w[1] + " : " + b + " = " + pl(q / u, w[0], w[1]) + ", тоест " + q + ".");
  });
  G("mathUnknownDividend", function (rng) {
    var a = ri(rng, 2, 9), c = ri(rng, 5, Math.floor(999 / a));
    return num("Намери неизвестното делимо: x : " + a + " = " + c + ". Колко е x?", a * c,
      ["Неизвестно делимо = частно · делител.", c + " · " + a + " = ?"], "x = " + c + " · " + a + " = " + a * c + ". Проверка: " + a * c + " : " + a + " = " + c + ".");
  });
  G("mathGramTon", function (rng) {
    var mode = ri(rng, 0, 3), n = ri(rng, 2, 9), m = ri(rng, 1, 999);
    if (mode === 0) return num("Колко грама са " + n + " кг?", n * 1000, ["1 кг = 1000 г.", n + " · 1000 = ?"], toSmall(n, "1 кг", 1000, "г"), "г");
    if (mode === 1) return num("Колко килограма са " + n + " т?", n * 1000, ["1 т = 1000 кг.", n + " · 1000 = ?"], toSmall(n, "1 т", 1000, "кг"), "кг");
    if (mode === 2) return num("Колко грама са " + n + " кг и " + m + " г?", n * 1000 + m, ["1 кг = 1000 г.", n * 1000 + " + " + m + " = ?"], toSmall(n, "1 кг", 1000, "г") + " Добавяме и другите: " + n * 1000 + " + " + m + " = " + (n * 1000 + m) + " г.", "г");
    return num("Колко килограма са " + n * 1000 + " г?", n, ["1000 г = 1 кг.", n * 1000 + " : 1000 = ?"], "Всеки 1000 г правят 1 кг. " + n * 1000 + " : 1000 = " + n + " кг.", "кг");
  });
  G("mathUnitFraction", function (rng) {
    var k = pick(rng, [2, 3, 4, 10]), names = { 2: "половинката", 3: "третинката", 4: "четвъртинката", 10: "десетинката" }, n = k * ri(rng, 2, k === 10 ? 50 : 30);
    return num("Колко е " + names[k] + " (1/" + k + ") от " + n + "?", n / k,
      ["1/" + k + " от числото е числото, разделено на " + k + ".", n + " : " + k + " = ?"], "1/" + k + " от " + n + " = " + n + " : " + k + " = " + n / k + ".");
  });

  addL("math.g3.lines", "math.g3.to1000", 3, [
    TX("<p><b>Права линия</b> няма начало и край – продължава в двете посоки. <b>Крива линия</b> не е права. <b>Лъч</b> има начало, но няма край. <b>Отсечка</b> има два края.</p>"),
    EX("<p>Лъч OA започва от точка O и минава през A. Отсечка AB е частта от права между A и B.</p>"),
    TP("<p>Права чертаеш с линийка. От правата, лъча и отсечката само отсечката може да се измери.</p>")
  ], [
    CR("Коя линия има начало, но няма край?", ["лъч", "права", "отсечка", "крива"], 0, ["Отсечката има два края.", "Правата няма нито начало, нито край."], "Лъчът е като светлина от фенерче: тръгва от една точка и продължава напред. Отсечката има и край, а правата няма начало."),
    CR("Коя линия може да се измери с линийка?", ["отсечка", "права", "лъч"], 0, ["Само тя има два края.", "Правата няма край и от двете страни, а лъчът – само от едната. Отсечката спира в двата си края."], "За да измерим, трябва да знаем откъде докъде. Отсечката има два края, а правата и лъчът продължават без край."),
    N("Колко края има отсечката?", 2, ["Тя е между две точки.", "Двете точки са краищата."], "Отсечката AB започва в точка A и свършва в точка B. Лъчът има само една такава точка, а правата – нито една."),
    CR("Колко прави минават през две различни точки?", ["точно една", "две", "много", "нито една"], 0, ["Отбележи две точки и сложи линийката до тях.", "Има само една такава права."], "Завъртиш ли линийката дори малко, тя вече не минава и през двете точки. През една точка обаче минават много прави."),
    MR("Кои линии продължават безкрайно?", ["права", "лъч", "отсечка"], [0, 1], ["Кои нямат край поне от едната страна?", "Отсечката има два края."], "Правата няма край и от двете страни, а лъчът – само от едната. Отсечката спира в двата си края."),
    N("Колко отсечки има в триъгълника (страните му)?", 3, ["Всяка страна е отсечка.", "Начертай триъгълник и преброй страните му."], "Триъгълникът ABC е затворен от отсечките AB, BC и CA. Всяка от тях свързва два върха."),
    N("Колко начала има лъчът?", 1, ["Лъчът започва от една точка.", "След нея продължава безкрай само в една посока."], "Лъчът OA тръгва от O, минава през A и не спира там. Затова има само едно начало – точка O."),
    CR("Как се казва частта от права между две точки A и B?", ["отсечка", "лъч", "крива линия", "права"], 0, ["Тази част има два края – A и B.", "Тя може да се измери с линийка."], "Точките A и B са двата края. Лъчът би продължил след B, а правата – и в двете посоки."),
    CR("Лъчът OA започва от точка…", ["O", "A", "двете точки", "никоя точка"], 0, ["При лъча първата буква е началото.", "Прочети името на лъча. Коя буква е първа?"], "Името на лъча се чете в посоката му: от O към A и нататък. A е само точка, през която той минава."),
    MR("Кои линии са криви?", ["окръжност", "отсечка", "вълнообразна линия", "страна на триъгълник"], [0, 2], ["Кривата линия не е права.", "Страните на фигурите и отсечките са прави."], "Окръжността и вълнообразната линия са криви. Отсечката и страната на триъгълника са прави.")
  ]);

  addL("math.g3.angle", "math.g3.to1000", 3, [
    TX("<p><b>Ъгъл</b> се образува от два лъча с общо начало. Общото начало е <b>връх</b>, а лъчите са <b>рамене</b>.</p>"),
    EX("<p>∠AOB: върхът е O, раменете са лъчите OA и OB. Буквата на върха е в средата.</p>"),
    TP("<p>Ъгълът не зависи от дължината на нарисуваните рамене.</p>")
  ], [
    CR("Кое е върхът на ∠MKP?", ["K", "M", "P", "MP"], 0, ["Върхът е средната буква.", "Коя буква е между M и P?"], "Раменете на ∠MKP са KM и KP. И двете започват от K, затова K е върхът. M и P са точки по раменете."),
    CR("Какво са раменете на ъгъла?", ["лъчи", "отсечки", "точки", "криви"], 0, ["Раменете имат начало (върха).", "Но нямат край."], "Всяко рамо започва от върха и продължава без край, колкото и късо да е нарисувано. Отсечката би имала и втори край."),
    N("Колко рамене има един ъгъл?", 2, ["Ъгълът е от два лъча.", "Брой лъчите."], "При ∠AOB едното рамо е OA, а другото е OB. Ъгълът е отворът между тях, затова са точно две."),
    N("Колко ъгъла има триъгълникът?", 3, ["„Три-ъгълник“.", "Колкото върховете."], "При всеки връх се срещат две страни и правят ъгъл. Върховете са 3, значи и ъглите са 3."),
    CR("Как се казват раменете на ∠AOB?", ["OA и OB", "AB и OB", "AO и AB", "OA и AB"], 0, ["Раменете започват от върха O.", "Върхът е O."], "O е в средата на името, затова е върхът. От него тръгват лъчите OA и OB. AB не започва от върха."),
    N("Колко ъгъла има квадратът?", 4, ["Колкото върховете.", "Начертай квадрат и преброй върховете му."], "Погледни квадратна плочка: ъгъл има горе вляво, горе вдясно, долу вляво и долу вдясно. Общо са 4."),
    CR("Как се записва ъгъл с връх P и рамене PM и PN?", ["∠MPN", "∠PMN", "∠MNP", "∠NMP"], 0, ["Буквата на върха е в средата.", "Върхът е P – сложи P между M и N."], "Записваме ∠MPN: върхът P е в средата."),
    CR("Удължаваме раменете на един ъгъл. Какво става с ъгъла?", ["не се променя", "става по-голям", "става по-малък", "изчезва"], 0, ["Ъгълът зависи от това колко са „разтворени“ раменете.", "Дължината на нарисуваните рамене не е важна."], "Ъгълът не се променя: той не зависи от дължината на раменете."),
    N("Колко ъгъла има петоъгълникът?", 5, ["„Пет-ъгълник“.", "Преброй върховете – при всеки има ъгъл."], "Петте страни се срещат в 5 върха и при всеки има по един ъгъл. Затова фигурата се казва петоъгълник."),
    CR("От какво се образува ъгъл?", ["от два лъча с общо начало", "от две отсечки без обща точка", "от една права", "от две прави, които не се срещат"], 0, ["Раменете на ъгъла са лъчи.", "Те започват от една и съща точка – върха."], "Без общо начало няма връх, а без връх няма ъгъл. Двата лъча се разтварят от една точка като стрелките на часовник.")
  ]);

  addL("math.g3.unknown-minuend", "math.g3.to1000", 3, [
    TX("<p>Ако не знаем умаляемото, го намираме със <b>събиране</b>: умаляемо = разлика + умалител.</p>"),
    EX("<p>x − 150 = 320 → x = 320 + 150 = 470. Проверка: 470 − 150 = 320.</p>"),
    TP("<p>Мисли: колко е имало, ако махнах 150 и останаха 320?</p>")
  ], [
    N("Намери неизвестното умаляемо: x − 150 = 320. Колко е x?", 470, ["x = 320 + 150.", "Събери."], "Връщаме извадените 150: 320 + 100 = 420, 420 + 50 = 470. Проверка: 470 − 150 = 320."),
    N("Намери неизвестното умаляемо: x − 48 = 52. Колко е x?", 100, ["x = 52 + 48.", "Събери."], "Махнали сме 48 и са останали 52. Връщаме ги: 50 + 40 = 90, 2 + 8 = 10, общо 100. Проверка: 100 − 48 = 52."),
    CR("Как намираш неизвестното умаляемо?", ["разлика + умалител", "разлика − умалител", "умалител − разлика", "разлика · умалител"], 0, ["Обратното на изваждането е събирането.", "Например 7 − 3 = 4 и 4 + 3 = 7."], "Умаляемо = разлика + умалител."),
    N("В библиотеката раздадоха 230 книги и останаха 415. Колко книги имаше?", 645, ["Раздадени + останали.", "230 + 415 = ?"], "Връщаме раздадените книги при останалите: 415 + 200 = 615, 615 + 30 = 645. Проверка: 645 − 230 = 415."),
    CR("Кое число е x в x − 200 = 600?", ["800", "400", "300", "1000"], 0, ["600 + 200 = ?", "Провери: от кое число изваждаш 200, за да останат 600?"], "Преди да извадим 200, числото е било по-голямо: 6 стотици и 2 стотици са 8 стотици. А 400 е 600 − 200."),
    N("Иван похарчи 35 евро и му останаха 65 евро. Колко евро имаше?", 100, ["Похарчени + останали.", "35 + 65 = ?"], "Парите преди покупката са похарчените и останалите заедно: 30 + 60 = 90, 5 + 5 = 10, общо 100.", "евро")
  ], "mathUnknownMinuend");

  addL("math.g3.add-sub-1000", "math.g3.add1000", 3, [
    TX("<p>Трицифреното число има <b>стотици, десетици и единици</b>: 347 = 300 + 40 + 7. Събираме и изваждаме поразредно, като започваме от единиците.</p>"),
    EX("<p>256 + 178: 6 + 8 = 14 → пиша 4, пренасям 1; 5 + 7 + 1 = 13 → пиша 3, пренасям 1; 2 + 1 + 1 = 4. Отговор: 434.</p>"),
    TP("<p>При изваждане, ако единиците не стигат, „заемаш“ 1 десетица (= 10 единици).</p>")
  ], [
    N("Пресметни: 256 + 178", 434, ["6 + 8 = 14, пренеси 1.", "5 + 7 + 1 = 13, пренеси 1."], "256 + 178 = 434."),
    N("Пресметни: 503 − 278", 225, ["Не стигат единиците – заемаш.", "Десетиците са 0. Вземи една стотица: 503 = 4 стотици, 9 десетици и 13 единици."], "503 − 278 = 225."),
    N("Пресметни: 400 + 350", 750, ["4 стотици + 3 стотици и 5 десетици.", "Първо 400 + 300, после добави 50."], "400 + 350 = 750."),
    CR("Колко е 1000 − 1?", ["999", "990", "900", "100"], 0, ["Числото точно преди 1000.", "Най-голямото трицифрено."], "1000 − 1 = 999."),
    N("Пресметни: 645 − 300", 345, ["Изваждаш само стотици.", "6 − 3 = 3 стотици."], "645 − 300 = 345."),
    CR("Колко стотици има в числото 708?", ["7", "0", "8", "70"], 0, ["Първата цифра е стотиците.", "708 = 700 + 8."], "7 е третата цифра отдясно и значи 700. Нулата е на мястото на десетиците, а 8 са единиците.")
  ], "mathAddSub1000");

  addL("math.g3.angle-types", "math.g3.add1000", 3, [
    TX("<p><b>Прав ъгъл</b> е като ъгъла на лист хартия. <b>Остър</b> ъгъл е по-малък от правия. <b>Тъп</b> ъгъл е по-голям от правия.</p>"),
    EX("<p>Стрелките на часовника в 3 часа образуват прав ъгъл. В 1 час – остър. В 5 часа – тъп.</p>"),
    TP("<p>Сравни ъгъла с ъгъла на триъгълника (чертожния) или на лист хартия.</p>")
  ], [
    CR("Какъв ъгъл е по-малък от правия?", ["остър", "тъп", "прав"], 0, ["Спомни си: тъпият ъгъл е по-голям от правия.", "Помисли какъв е върхът на нов молив."], "Острият ъгъл е тесен, като тънко парче пица. Правият е колкото ъгъла на лист, а тъпият е още по-отворен."),
    CR("Какъв ъгъл образуват стрелките на часовника в 3 часа?", ["прав", "остър", "тъп"], 0, ["Голямата сочи 12, малката 3.", "Като ъгъла на лист хартия."], "От 12 до 3 е точно четвърт от часовника. Сложиш ли там ъгъла на лист хартия, той съвпада със стрелките."),
    CR("Какъв ъгъл образуват стрелките в 5 часа?", ["остър", "тъп", "прав"], 1, ["Сочат 12 и 5.", "Ъгълът е по-голям от правия."], "В 3 часа ъгълът е прав. В 5 часа малката стрелка е още по-далече от 12, затова ъгълът е по-голям от правия – тъп."),
    N("Колко прави ъгъла има правоъгълникът?", 4, ["Всички ъгли на правоъгълника са прави.", "Колко ъгъла има?"], "Оттам идва и името „правоъгълник“. Листът от тетрадката е такъв: и четирите му ъгъла са прави."),
    CR("Какъв ъгъл образуват стрелките в 1 час?", ["остър", "тъп", "прав"], 0, ["Стрелките са близо една до друга.", "Ъгълът е малък."], "От 12 до 1 има само една стъпка по часовника, а за прав ъгъл трябват три. Затова ъгълът е остър."),
    MR("Кои ъгли НЕ са остри?", ["прав", "тъп", "остър"], [0, 1], ["Острият е най-малкият.", "Кои от тях са поне колкото ъгъла на лист хартия?"], "Острият ъгъл е по-малък от ъгъла на лист хартия. Правият е точно колкото него, а тъпият е по-голям."),
    CR("Какъв ъгъл образуват стрелките на часовника в 9 часа?", ["прав", "остър", "тъп"], 0, ["Голямата стрелка сочи 12, малката – 9.", "Сравни с ъгъла в 3 часа."], "От 9 до 12 има три стъпки по часовника, колкото от 12 до 3. Отворът е същият, само че от другата страна."),
    CR("Какъв ъгъл е по-голям от правия?", ["тъп", "остър", "прав"], 0, ["Острият е по-малък от правия.", "Остава още един вид."], "Представи си стол с облегалка, наклонена назад. Ъгълът до седалката е по-отворен от ъгъла на лист хартия. Такъв е тъпият."),
    CR("Какъв ъгъл образуват стрелките в 4 часа?", ["тъп", "остър", "прав"], 0, ["В 3 часа ъгълът е прав.", "В 4 часа стрелките са по-раздалечени, отколкото в 3 часа."], "В 4 часа ъгълът е по-голям от правия – тъп."),
    CR("Какви са ъглите на квадрата?", ["прави", "остри", "тъпи", "два остри и два тъпи"], 0, ["Сравни ъгъла на квадрата с ъгъла на лист хартия.", "Ъглите на квадрата и на правоъгълника са еднакви."], "Квадратът е правоъгълник с равни страни. Затова ъгълът на лист хартия пасва точно във всеки негов ъгъл.")
  ]);

  addL("math.g3.mm-km", "math.g3.add1000", 3, [
    TX("<ul><li>1 см = 10 мм (милиметра)</li><li>1 дм = 10 см</li><li>1 м = 100 см</li><li>1 км = 1000 м (километър)</li></ul>"),
    EX("<p>4 см = 40 мм. 3 км = 3000 м. 2 м 35 см = 235 см.</p>"),
    TP("<p>Милиметрите са най-малките деления на линийката. С километри мерим разстояние между градове.</p>")
  ], [
    N("Колко милиметра са 6 см?", 60, ["1 см = 10 мм.", "6 · 10 = ?"], "Всеки сантиметър на линийката е разделен на 10 милиметра. В 6 см има 6 пъти по 10, тоест 60 мм.", "мм"),
    N("Колко метра са 2 км?", 2000, ["1 км = 1000 м.", "2 · 1000 = ?"], "„Кило“ значи 1000, затова 1 км е 1000 м. Два километра са 1000 + 1000 = 2000 м.", "м"),
    N("Колко сантиметра са 3 м и 15 см?", 315, ["3 м = 300 см.", "300 + 15 = ?"], "Всеки метър е 100 см: 100 + 100 + 100 = 300. Прибавяме другите 15 см и стават 315.", "см"),
    CR("С каква единица е удобно да измериш разстоянието между два града?", ["километър", "милиметър", "сантиметър", "дециметър"], 0, ["Разстоянието е голямо.", "Най-голямата единица."], "С милиметри и сантиметри мерим малки неща, например молив. За дълъг път е удобен километърът: той е цели 1000 м."),
    N("Колко милиметра са 5 см и 3 мм?", 53, ["5 см = 50 мм.", "50 + 3 = ?"], "На линийката 5 см са 50 малки деления. Още 3 деления правят 53 мм.", "мм"),
    CR("Кое е по-дълго: 1 км или 900 м?", ["1 км", "900 м", "равни са"], 0, ["1 км = 1000 м.", "Сравни 1000 и 900."], "1 км = 1000 м &gt; 900 м.")
  ], "mathMmKm");

  addL("math.g3.three-step-problems", "math.g3.add1000", 3, [
    TX("<p>Задачата с <b>три пресмятания</b> решаваме стъпка по стъпка. Може да нарисуваме схема с отсечки.</p>"),
    EX("<p>„В автобус има 40 души. Слизат 12, качват се 7, после слизат 10.“<br>40 − 12 = 28; 28 + 7 = 35; 35 − 10 = 25 души.</p>"),
    TP("<p>Запиши всяко пресмятане на отделен ред и накрая – целия израз.</p>")
  ], [
    N("В автобус има 40 души. Слизат 12, качват се 7, после слизат 10. Колко души има в автобуса?", 25, ["40 − 12 = 28.", "28 + 7 = 35; 35 − 10 = ?"], "40 − 12 + 7 − 10 = 25."),
    N("Ани има 50 евро. Купува 3 книжки по 8 евро и химикалка за 4 евро. Колко евро ѝ остават?", 22, ["Книжките: 3 · 8 = 24.", "24 + 4 = 28; 50 − 28 = ?"], "50 − (3 · 8 + 4) = 22 евро.", "евро"),
    N("В три кутии има по 8 молива. Раздават 10, а после купуват още 6. Колко молива има накрая?", 20, ["3 · 8 = 24.", "24 − 10 = 14; 14 + 6 = ?"], "В началото: 3 · 8 = 24. Раздават 10: 24 − 10 = 14. Купуват 6: 14 + 6 = 20 молива."),
    CR("Кой израз решава: „Имаше 100 листа. Използваха 2 пакета по 10 листа и още 15. Колко листа останаха?“", ["100 − (2 · 10 + 15)", "100 − (2 + 10 + 15)", "100 + (2 · 10 + 15)", "(100 − 2) · 10"], 0, ["В скобата е всичко, което са използвали: 2 · 10 и още 15.", "Изваждаме го от 100."], "Използвали са 2 · 10 = 20 и още 15, общо 35 листа. Остават 100 − 35 = 65."),
    N("Първия ден засадиха 120 дървета, втория – с 30 повече, а третия – 100. Колко дървета засадиха общо?", 370, ["Втория ден: 120 + 30 = 150.", "120 + 150 + 100 = ?"], "„С 30 повече“ значи, че втория ден са 120 + 30 = 150. За трите дни: 120 + 150 = 270, 270 + 100 = 370."),
    CR("Кое е първото пресмятане в: „Петя има 4 пакета по 6 бонбона. Изяжда 5 и получава 10.“?", ["4 · 6", "6 − 5", "10 − 5", "4 + 6"], 0, ["Колко бонбона има в началото?", "4 пакета по 6."], "Първо 4 · 6 = 24, после 24 − 5 + 10 = 29.")
  ], "mathThreeStep");

  addL("math.g3.triangle-angles", "math.g3.add1000-carry", 3, [
    TX("<p>Според ъглите триъгълниците са:</p><ul><li><b>правоъгълен</b> – има прав ъгъл;</li><li><b>тъпоъгълен</b> – има тъп ъгъл;</li><li><b>остроъгълен</b> – всички ъгли са остри.</li></ul>"),
    EX("<p>Половината от правоъгълен лист, срязан по диагонал, е правоъгълен триъгълник.</p>"),
    TP("<p>Триъгълникът може да има най-много един прав или един тъп ъгъл.</p>")
  ], [
    CR("Триъгълник има един прав ъгъл. Какъв е?", ["правоъгълен", "остроъгълен", "тъпоъгълен"], 0, ["Името идва от правия ъгъл.", "Прав → …"], "Един прав ъгъл стига, за да е триъгълникът правоъгълен. Другите два ъгъла са остри, но името идва от правия."),
    CR("Всички ъгли на триъгълник са остри. Какъв е?", ["остроъгълен", "правоъгълен", "тъпоъгълен"], 0, ["Остри ъгли → …", "Няма прав и тъп ъгъл."], "За това име и трите ъгъла трябва да са остри. Дори само един прав или тъп ъгъл би го сменил."),
    CR("Триъгълник има един тъп ъгъл. Какъв е?", ["тъпоъгълен", "остроъгълен", "правоъгълен"], 0, ["Тъп ъгъл → …", "Името идва от тъпия ъгъл."], "Тъпият ъгъл е само един, а другите два са остри. Но точно той дава името: тъпоъгълен."),
    N("Колко прави ъгъла може да има един триъгълник най-много?", 1, ["Опитай да начертаеш два прави ъгъла.", "Страните няма да се срещнат."], "Най-много 1 прав ъгъл."),
    CR("Квадрат е срязан по диагонал. Какви триъгълници се получават?", ["правоъгълни", "тъпоъгълни", "остроъгълни"], 0, ["Ъглите на квадрата са прави.", "Диагоналът разделя два от ъглите. Какво става с другите два?"], "Срезът разделя наполовина само два от ъглите. Другите два остават цели и прави – по един във всеки триъгълник."),
    N("Колко остри ъгъла има правоъгълният триъгълник?", 2, ["Единият ъгъл е прав.", "Другите два са остри."], "Правият ъгъл е голям и за другите два остава малко място. Затова и двата са по-малки от него, тоест остри."),
    N("Колко тъпи ъгъла може да има един триъгълник най-много?", 1, ["Тъпият ъгъл е много „разтворен“.", "Както при правия ъгъл – само един."], "Опитай да начертаеш два тъпи ъгъла: страните се разтварят навън и не се срещат. Триъгълникът не може да се затвори."),
    N("Колко остри ъгъла има тъпоъгълният триъгълник?", 2, ["Единият ъгъл е тъп.", "Другите два са остри."], "Тъпоъгълният триъгълник има един тъп и два остри ъгъла."),
    CR("Ъглите на равностранния триъгълник са три еднакви остри ъгъла. Какъв е той според ъглите?", ["остроъгълен", "правоъгълен", "тъпоъгълен"], 0, ["Има ли прав или тъп ъгъл?", "Всички ъгли са остри."], "И трите ъгъла са по-малки от прав ъгъл. Равностранен е според страните, а остроъгълен – според ъглите."),
    CR("Триъгълникът ABC има прав ъгъл при върха C. Какви са ъглите при A и B?", ["остри", "прави", "тъпи", "единият прав, другият тъп"], 0, ["В триъгълника може да има само един прав ъгъл.", "Тъп ъгъл до прав също не може."], "Ако и ъгълът при A беше прав или тъп, страните нямаше да се срещнат в B. Същото важи и за ъгъла при B. Затова и двата са остри.")
  ]);

  addL("math.g3.indirect-problems", "math.g3.add1000-carry", 3, [
    TX("<p>В <b>задачите в косвена форма</b> думите „повече“ и „по-малко“ подвеждат. Питай се: <b>кой има повече</b>?</p>"),
    EX("<p>„Ани има 12, това е с 4 повече от Боби.“ Ани има повече, значи Боби има по-малко: 12 − 4 = 8.</p>"),
    TP("<p>Направи схема с две отсечки: по-дългата е за този, който има повече.</p>")
  ], [
    N("Ани има 12 стикера. Това е с 4 повече, отколкото има Боби. Колко стикера има Боби?", 8, ["Кой има повече? Ани.", "12 − 4 = ?"], "Боби има 12 − 4 = 8 стикера."),
    N("Ани има 25 стикера. Това е със 7 по-малко, отколкото има Боби. Колко стикера има Боби?", 32, ["Кой има повече? Боби.", "25 + 7 = ?"], "Боби има 25 + 7 = 32 стикера."),
    N("Ани има 24 стикера. Това е 3 пъти повече, отколкото има Боби. Колко стикера има Боби?", 8, ["Боби има 3 пъти по-малко.", "24 : 3 = ?"], "Ани има повече, значи Боби има по-малко: 24 : 3 = 8. Проверка: 8 · 3 = 24. Думата „повече“ тук подвежда."),
    CR("„Камионът кара 300 кг, това е с 50 кг повече от колата.“ Колко кара колата?", ["250 кг", "350 кг", "6 кг", "150 кг"], 0, ["Камионът кара повече.", "300 − 50 = ?"], "300 − 50 = 250 кг."),
    CR("„Котката тежи 4 кг. Това е 5 пъти по-малко от кучето.“ Колко тежи кучето?", ["20 кг", "9 кг", "1 кг", "45 кг"], 0, ["Кучето е по-тежко.", "4 · 5 = ?"], "4 · 5 = 20 кг."),
    N("Иво е на 9 години. Това е с 3 години по-малко от брат му. На колко години е брат му?", 12, ["Братът е по-голям.", "9 + 3 = ?"], "9 + 3 = 12 години.")
  ], "mathIndirect");

  addL("math.g3.century", "math.g3.add1000-carry", 3, [
    TX("<ul><li>1 <b>век</b> = 100 години</li><li>1 <b>минута</b> = 60 <b>секунди</b> (с)</li><li>1 час = 60 минути</li></ul>"),
    EX("<p>3 века = 300 години. 2 мин 10 с = 120 + 10 = 130 с.</p>"),
    TP("<p>Векът се пише с римски цифри: XXI век – двадесет и първи век.</p>")
  ], [
    N("Колко години са 4 века?", 400, ["1 век = 100 години.", "4 · 100 = ?"], "Един век е 100 години. Четири века са 100 + 100 + 100 + 100 = 400 години."),
    N("Колко секунди са 3 минути?", 180, ["1 мин = 60 с.", "3 · 60 = ?"], "Всяка минута има 60 секунди. За три минути: 60 + 60 = 120, 120 + 60 = 180.", "с"),
    N("Колко секунди са 2 мин и 15 с?", 135, ["2 мин = 120 с.", "120 + 15 = ?"], "В двете минути има 60 + 60 = 120 секунди. Другите 15 вече са секунди, затова само ги прибавяме и стават 135.", "с"),
    CR("Кое е по-дълго: 1 минута или 50 секунди?", ["1 минута", "50 секунди", "равни са"], 0, ["1 минута = 60 секунди.", "Сравни 60 и 50."], "1 минута = 60 с &gt; 50 с."),
    N("Колко минути са 2 часа?", 120, ["1 ч = 60 мин.", "2 · 60 = ?"], "За един час голямата стрелка прави пълен кръг от 60 минути. За 2 часа прави два кръга: 60 + 60 = 120.", "мин"),
    CR("Колко години има в половин век?", ["50", "100", "25", "500"], 0, ["Векът е 100 години.", "Половината от 100."], "Векът има две половини по 50 години: 50 + 50 = 100. А 25 години са само четвъртинка от века.")
  ], "mathTimeUnits3");

  addL("math.g3.multiply-1digit", "math.g3.multiply", 3, [
    TX("<p>Умножаваме <b>поразредно</b>: всеки разред по едноцифреното число, като започваме от единиците и пренасяме.</p>"),
    EX("<p>134 · 3: 4 · 3 = 12 → пиша 2, пренасям 1; 3 · 3 + 1 = 10 → пиша 0, пренасям 1; 1 · 3 + 1 = 4. Отговор: 402.</p>"),
    TP("<p>Можеш и да разложиш: 134 · 3 = 100 · 3 + 30 · 3 + 4 · 3 = 300 + 90 + 12 = 402.</p>")
  ], [
    N("Пресметни: 134 · 3", 402, ["4 · 3 = 12, пиши 2, пренеси 1.", "100 · 3 + 30 · 3 + 4 · 3."], "134 · 3 = 402."),
    N("Пресметни: 25 · 4", 100, ["20 · 4 = 80, 5 · 4 = 20.", "80 + 20 = ?"], "25 · 4 = 100."),
    N("Пресметни: 210 · 4", 840, ["200 · 4 = 800, 10 · 4 = 40.", "800 + 40 = ?"], "210 · 4 = 840."),
    CR("Колко е 47 · 2?", ["94", "84", "814", "49"], 0, ["40 · 2 = 80, 7 · 2 = 14.", "80 + 14 = ?"], "47 · 2 = 94."),
    N("Един билет струва 15 евро. Колко струват 6 билета?", 90, ["15 · 6 = ?", "10 · 6 + 5 · 6."], "15 · 6 = 90 евро.", "евро"),
    CR("Колко е 100 · 7?", ["700", "107", "70", "7000"], 0, ["7 стотици.", "100 · 7 = ?"], "100 · 7 = 700.")
  ], "mathMul1");

  addL("math.g3.divide-1digit", "math.g3.divide", 3, [
    TX("<p>Делим <b>отляво надясно</b>: първо стотиците, после десетиците, после единиците.</p>"),
    EX("<p>486 : 3: 4 : 3 = 1 (ост. 1); 18 : 3 = 6; 6 : 3 = 2. Отговор: 162. Проверка: 162 · 3 = 486.</p>"),
    TP("<p>Проверявай делението с умножение: частно · делител = делимо.</p>")
  ], [
    N("Пресметни: 486 : 3", 162, ["Раздели 486 на части, които се делят на 3: 300, 180 и 6.", "300 : 3 = 100, 180 : 3 = 60, 6 : 3 = ?"], "Разделяме 486 на 300, 180 и 6. 300 : 3 = 100, 180 : 3 = 60, 6 : 3 = 2, общо 162. Проверка: 162 · 3 = 486."),
    N("Пресметни: 96 : 4", 24, ["Раздели 96 на 80 и 16.", "80 : 4 = 20, 16 : 4 = ?"], "Разделяме 96 на 80 и 16: 80 : 4 = 20, 16 : 4 = 4, общо 24. Проверка: 24 · 4 = 96."),
    N("Пресметни: 840 : 4", 210, ["Дели поред стотиците, десетиците и единиците.", "Раздели на 4 последователно 8, 4 и 0."], "8 стотици : 4 са 2 стотици, 4 десетици : 4 са 1 десетица, 0 единици : 4 са 0. Проверка: 210 · 4 = 840."),
    CR("Колко е 72 : 6?", ["12", "11", "13", "66"], 0, ["Провери с умножение: кое число по 6 дава 72?", "6 · 10 = 60. Колко пъти по 6 има в останалото до 72?"], "72 е 60 + 12. 60 : 6 = 10 и 12 : 6 = 2, общо 12. Проверка: 12 · 6 = 72, а 11 · 6 е само 66."),
    N("150 ученици се качват в 5 еднакви автобуса. Колко ученици има във всеки?", 30, ["Делим поравно.", "150 : 5 = ?"], "150 е 15 десетици. 15 : 5 = 3 десетици, тоест по 30 ученици. Проверка: 30 · 5 = 150."),
    CR("С кое действие проверяваш 248 : 8 = 31?", ["31 · 8 = 248", "31 + 8 = 39", "248 − 31 = 217", "248 − 8 = 240"], 0, ["Частно · делител = делимо.", "31 · 8 = ?"], "Умножението връща делението назад: 31 · 8 = 248. Получихме числото, което делихме, значи 31 е вярно.")
  ], "mathDiv1");

  addL("math.g3.unknown-dividend", "math.g3.divide", 3, [
    TX("<p>Ако не знаем делимото, го намираме с <b>умножение</b>: делимо = частно · делител.</p>"),
    EX("<p>x : 4 = 25 → x = 25 · 4 = 100. Проверка: 100 : 4 = 25.</p>"),
    TP("<p>Мисли: кое число, разделено на 4, дава 25?</p>")
  ], [
    N("Намери неизвестното делимо: x : 4 = 25. Колко е x?", 100, ["x = 25 · 4.", "Умножи."], "Числото x е разделено на 4 равни части по 25. Събираме ги: 25 + 25 = 50, 50 + 50 = 100."),
    N("Намери неизвестното делимо: x : 7 = 13. Колко е x?", 91, ["x = 13 · 7.", "10 · 7 + 3 · 7."], "Делимото е 7 пъти по 13. 10 · 7 = 70, 3 · 7 = 21, общо 91. Проверка: 91 : 7 = 13."),
    CR("Как намираш неизвестно делимо?", ["частно · делител", "частно : делител", "частно + делител", "делител − частно"], 0, ["Делението и умножението са обратни.", "12 : 3 = 4, защото 4 · 3 = 12."], "Делимо = частно · делител."),
    N("Бонбоните се разделиха поравно между 6 деца и всяко получи 8. Колко бонбона имаше?", 48, ["? : 6 = 8.", "8 · 6 = ?"], "Връщаме бонбоните от всички деца на едно място: 6 пъти по 8 са 48. Проверка: 48 : 6 = 8."),
    CR("Кое е x в x : 5 = 40?", ["200", "8", "45", "35"], 0, ["40 · 5 = ?", "Числото е 5 пъти по-голямо от 40."], "40 е 4 десетици. 4 · 5 = 20 десетици, тоест 200. Проверка: 200 : 5 = 40. А 8 се получава, ако разделиш, вместо да умножиш."),
    N("Намери неизвестното делимо: x : 9 = 100. Колко е x?", 900, ["x = 100 · 9.", "Умножи."], "Щом една от 9 равни части е 100, всички заедно са 9 стотици, тоест 900. Проверка: 900 : 9 = 100.")
  ], "mathUnknownDividend");

  addL("math.g3.gram-ton", "math.g3.divide", 3, [
    TX("<ul><li>1 кг = 1000 <b>г</b> (грама)</li><li>1 <b>т</b> (тон) = 1000 кг</li></ul><p>С грамове мерим леки неща, с тонове – много тежки.</p>"),
    EX("<p>3 кг = 3000 г. Половин килограм = 500 г. 2 т = 2000 кг.</p>"),
    TP("<p>„Кило“ означава 1000: килограм = 1000 грама, километър = 1000 метра.</p>")
  ], [
    N("Колко грама са 2 кг?", 2000, ["1 кг = 1000 г.", "2 · 1000 = ?"], "Един килограм захар е 1000 грама. Два такива пакета са 1000 + 1000 = 2000 г.", "г"),
    N("Колко килограма са 5 т?", 5000, ["1 т = 1000 кг.", "5 · 1000 = ?"], "Един тон е 1000 кг – горе-долу колкото малка кола. Пет тона са 5 пъти по 1000 кг, тоест 5000 кг.", "кг"),
    N("Колко грама са 1 кг и 250 г?", 1250, ["1 кг = 1000 г.", "1000 + 250 = ?"], "Само килограмът се превръща: той е 1000 г. Другите 250 вече са грамове, затова ги прибавяме: 1250 г.", "г"),
    CR("С каква единица е удобно да претеглиш слон?", ["тон", "грам", "сантиметър", "литър"], 0, ["Слонът е много тежък.", "Най-голямата единица за маса."], "Слона мерим в тонове."),
    N("Колко грама са половин килограм?", 500, ["1 кг = 1000 г.", "Половината от 1000."], "Два пакета по 500 г правят 1000 г, а това е 1 кг. Затова единият пакет е половин килограм.", "г"),
    CR("Кое е по-тежко: 1 кг или 900 г?", ["1 кг", "900 г", "равни са"], 0, ["1 кг = 1000 г.", "Сравни 1000 и 900."], "1 кг = 1000 г &gt; 900 г.")
  ], "mathGramTon");

  addL("math.g3.unit-fractions", "math.g3.divide", 3, [
    TX("<p>Когато разделим цяло на равни части, получаваме: <b>половинка</b> (1/2), <b>третинка</b> (1/3), <b>четвъртинка</b> (1/4), <b>десетинка</b> (1/10).</p>"),
    EX("<p>1/4 от 20 = 20 : 4 = 5. Ако 20 ябълки се разделят на 4 деца, всяко взема 5.</p>"),
    TP("<p>1/k от числото = числото : k. Колкото повече са частите, толкова по-малка е всяка.</p>")
  ], [
    N("Колко е четвъртинката (1/4) от 20?", 5, ["20 : 4 = ?", "Разделяш на 4 равни части."], "Раздаваме 20 ябълки поравно на 4 деца. Всяко взема четвъртинка – 5 ябълки, защото 5 · 4 = 20."),
    N("Колко е половинката (1/2) от 18?", 9, ["18 : 2 = ?", "Две равни части."], "Половинките са две и са еднакви: 9 + 9 = 18. Затова едната е 9."),
    N("Колко е десетинката (1/10) от 70?", 7, ["70 : 10 = ?", "Десет равни части."], "В 70 има десет равни части по 7, защото 10 · 7 = 70. Една такава част е десетинката."),
    CR("Коя част е по-голяма: 1/2 или 1/4 от една пица?", ["1/2", "1/4", "равни са"], 0, ["На колко части делиш?", "Повече части → по-малки парчета."], "Числото 4 е по-голямо от 2, но парчето е по-малко. Две четвъртинки правят една половинка."),
    CR("Пица е разрязана на 3 равни парчета. Какво е едно парче?", ["третинка", "половинка", "четвъртинка", "десетинка"], 0, ["3 равни части.", "1/3 се казва …"], "Частите са 3 и са равни, затова всяка е 1/3 от пицата. Половинка щеше да е, ако парчетата бяха две."),
    N("Колко е третинката (1/3) от 27?", 9, ["27 : 3 = ?", "3 · 8 = 24. Колко още трябва до 27?"], "Делим 27 на 3 равни части: 9 + 9 + 9 = 27. Едната от тях е третинката.")
  ], "mathUnitFraction");

  /* =================== 4. КЛАС (v0.4) =================== */
  function toRoman(n) {
    var map = [[100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]], out = "";
    map.forEach(function (p) { while (n >= p[0]) { out += p[1]; n -= p[0]; } });
    return out;
  }
  // две различни числа с еднакъв брой цифри: къде е първата разлика
  function bigWhy(a, b) {
    if (a === b) return "";
    var A = String(a), B = String(b), i = 0, R = ["единиците", "десетиците", "стотиците", "хилядите", "десетиците хиляди", "стотиците хиляди"];
    while (A.charAt(i) === B.charAt(i)) i++;
    return "Отляво надясно първата разлика е при " + R[A.length - 1 - i] + ": " + A.charAt(i) + " " + (a < b ? LT : GT) + " " + B.charAt(i) + ".";
  }
  G("mathCompareBig", function (rng) {
    var a = ri(rng, 10000, 999999);
    if (rng() < 0.6) {
      var s = String(a).split(""), i = ri(rng, 1, s.length - 1), b;
      if (rng() < 0.15) b = a;
      else { s[i] = String((+s[i] + ri(rng, 1, 9)) % 10); b = +s.join(""); }
      return signEx(rng, big(a), big(b), a, b, ["Сравни цифрите отляво надясно – първо най-високия разред.", "Първата различна цифра решава."], bigWhy(a, b));
    }
    var d = String(a).split(""), set = [], tries = 0;
    while (set.length < 4 && tries < 50) { var p = +shuffle(rng, d).join(""); tries++; if (p >= 10000 && set.indexOf(p) < 0 && String(p).length === d.length) set.push(p); }
    while (set.length < 4) set.push(set[set.length - 1] + ri(rng, 1, 999));
    var maxQ = rng() < 0.5, right = maxQ ? Math.max.apply(null, set) : Math.min.apply(null, set);
    return choiceEx(rng, "Кое е най-" + (maxQ ? "голямото" : "малкото") + " число?", big(right), set.filter(function (x) { return x !== right; }).map(big),
      ["Ако броят на цифрите е еднакъв, сравни първата цифра.", "При равни първи цифри гледай следващите."], "Сравняваме цифрите отляво надясно. Подредени по големина, числата са: " + set.slice().sort(function (x, y) { return x - y; }).map(big).join(" " + LT + " ") + ".");
  });
  // „XVI“ → „16 = 10 + 5 + 1, затова пишем XVI.“
  function romanWhy(n, r) {
    var V = { X: 10, L: 50, C: 100, V: 5, I: 1, IV: 4, IX: 9 }, p = r.match(/IV|IX|[IVXLC]/g).map(function (x) { return V[x]; });
    return p.length > 1 ? n + " = " + p.join(" + ") + ". " + (n % 5 === 4 ? "10 е X, а " + n % 10 + " е " + toRoman(n % 10) + " (" + (n % 10 + 1) + " − 1). Първо пишем X: " + r + "." : "Затова пишем " + r + ".") : (n === 4 || n === 9) ? n + " = " + (n + 1) + " − 1, затова I стои отпред: " + r + "." : "За " + n + " има отделна римска цифра: " + r + ".";
  }
  // как се чете римско число
  function romanRead(n, r) {
    var V = { X: 10, L: 50, C: 100, V: 5, I: 1, IV: 4, IX: 9 }, t = r.match(/IV|IX|[IVXLC]/g), last = t[t.length - 1], sub = last.length === 2;
    if (r.length === 1) return "Стойностите на римските цифри са I = 1, V = 5, X = 10, L = 50 и C = 100. Затова " + r + " е " + n + ".";
    var s = sub ? "I стои пред по-голямата цифра " + last.charAt(1) + ", затова се изважда: " + (V[last] + 1) + " − 1 = " + V[last] + "." : "";
    if (t.length === 1) return s;
    var sum = t.map(function (x) { return V[x]; }).join(" + ") + " = " + n + ".";
    return sub ? s + " Събираме: " + sum : (/^(.)\1+$/.test(r) ? "Еднаквите цифри една до друга се събират: " : "По-малките цифри след по-голяма се събират: ") + sum;
  }
  G("mathRoman", function (rng) {
    var pool = [], i; for (i = 1; i <= 20; i++) pool.push(i); pool.push(50, 100);
    var n = pick(rng, pool), r = toRoman(n);
    var one = ["Тук има само една римска цифра.", "Цифрите по големина са I, V, X, L и C. Стойностите им по големина са 1, 5, 10, 50 и 100."];
    if (rng() < 0.5) return num("Кое число е записано с " + (r.length === 1 ? "римската цифра " : "римските цифри ") + r + "?", n,
      r.length === 1 ? one : ["Спомни си стойностите на римските цифри I, V, X, L и C. По-малка цифра пред по-голяма се изважда.", "I = 1, V = 5, X = 10, L = 50, C = 100. Например " + (/IX/.test(r) ? "IV = 4." : /IV/.test(r) ? "IX = 9." : "IV = 4, а VI = 6.")], romanRead(n, r));
    var cand = [toRoman(n + 1), toRoman(Math.max(1, n - 1)), r.split("").reverse().join(""), n === 4 ? "IIII" : n === 9 ? "VIIII" : toRoman(n + 10), toRoman(n + 5)];
    return choiceEx(rng, "Как се записва числото " + n + " с римски цифри?", r, distinctWrong(r, cand),
      r.length === 1 ? ["Това число се пише само с една римска цифра.", one[1]] : ["I = 1, V = 5, X = 10, L = 50, C = 100.", "Една и съща цифра се пише най-много 3 пъти подред. По-малка цифра пред по-голяма се изважда."], romanWhy(n, r));
  });
  G("mathUnknownSub", function (rng) {
    var a = ri(rng, 100, 9999), c = ri(rng, 1, a - 1);
    if (rng() < 0.6) return num("Намери неизвестния умалител: " + a + " − x = " + c + ". Колко е x?", a - c,
      ["Неизвестен умалител = умаляемо − разлика.", a + " − " + c + " = ?"], "x = " + a + " − " + c + " = " + (a - c) + ". Проверка: " + a + " − " + (a - c) + " = " + c + ".");
    return num("В склад има " + a + " кашона. След като изнасят част от тях, остават " + c + ". Колко кашона са изнесли?", a - c,
      ["Всички − останали = изнесени.", a + " − " + c + " = ?"], a + " − " + c + " = " + (a - c) + " кашона.");
  });
  G("mathDegrees", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var d = rng() < 0.2 ? 90 : ri(rng, 5, 175); if (d === 90 && rng() < 0.5) d = 89;
      var kind = d < 90 ? "остър" : d === 90 ? "прав" : "тъп";
      return choiceEx(rng, "Ъгъл е " + d + "°. Какъв е той?", kind, ["остър", "прав", "тъп"].filter(function (k) { return k !== kind; }),
        ["Сравни ъгъла с правия ъгъл.", "Правият ъгъл е 90°. По-малък от 90° – остър; по-голям – тъп."], (d === 90 ? "Правият ъгъл е точно 90°, колкото е и този." : "Правият ъгъл е 90°. " + d + "° е " + (d < 90 ? "по-малко" : "повече") + " от 90°, затова ъгълът е " + kind + "."));
    }
    if (mode === 1) {
      var a = ri(rng, 10, 100), b = ri(rng, 10, 170 - a);
      return num("Лъчът OC е между раменете на ∠AOB. ∠AOC = " + a + "°, ∠COB = " + b + "°. Колко градуса е ∠AOB?", a + b,
        ["Големият ъгъл е сбор на двата малки.", a + " + " + b + " = ?"], "Лъчът OC дели ∠AOB на две части. Събираме ги: " + a + "° + " + b + "° = " + (a + b) + "°.", "°");
    }
    var c = ri(rng, 5, 85);
    return num("∠AOB е прав. Лъчът OC е между раменете му и ∠AOC = " + c + "°. Колко градуса е ∠COB?", 90 - c,
      ["Правият ъгъл е 90°.", "90 − " + c + " = ?"], "Двата ъгъла заедно правят прав ъгъл, тоест 90°. ∠COB = 90° − " + c + "° = " + (90 - c) + "°.", "°");
  });
  G("mathWordComp", function (rng) {
    var mode = ri(rng, 0, 3), a, b, c;
    if (mode === 0) { a = ri(rng, 200, 900); b = ri(rng, 20, Math.floor(a / 2)); c = ri(rng, 10, a - b - 1);
      return num("В магазин има " + a + " кг ябълки. Сутринта продават " + b + " кг, а следобед – " + c + " кг. Колко килограма ябълки остават?", a - b - c,
        ["Продадени общо: " + b + " + " + c + " = " + (b + c) + " кг.", a + " − " + (b + c) + " = ?"], a + " − (" + b + " + " + c + ") = " + (a - b - c) + " кг.", "кг"); }
    if (mode === 1) { a = ri(rng, 8, 60); b = ri(rng, 3, 30);
      return num("Книга струва " + a + " евро, а албум – с " + b + " евро повече. Колко евро струват книгата и албумът заедно?", 2 * a + b,
        ["Първо цената на албума: " + a + " + " + b + " = " + (a + b) + " евро.", a + " + " + (a + b) + " = ?"], a + " + " + (a + b) + " = " + (2 * a + b) + " евро.", "евро"); }
    if (mode === 2) { a = ri(rng, 30, 300); b = ri(rng, 5, a - 5);
      return num("Иван има " + a + " стикера. Това е с " + b + " повече, отколкото има Петър. Колко стикера имат двамата заедно?", 2 * a - b,
        ["Петър има по-малко: " + a + " − " + b + " = " + (a - b) + ".", a + " + " + (a - b) + " = ?"], "Петър: " + (a - b) + ". Заедно: " + a + " + " + (a - b) + " = " + (2 * a - b) + ".");
    }
    var n = ri(rng, 3, 12), k = ri(rng, 12, 50), m = ri(rng, 5, n * k - 1);
    return num("В " + n + " кутии има по " + k + " молива. Раздават " + m + " молива. Колко молива остават?", n * k - m,
      ["Първо: колко молива има общо? " + n + " · " + k + " = " + n * k + ".", n * k + " − " + m + " = ?"], n + " · " + k + " − " + m + " = " + (n * k - m) + " молива.");
  });
  function areaWhy(len, sq, small) { return len + ", затова " + sq + " = 10 · 10 = 100 " + small + ". "; }
  G("mathAreaUnits4", function (rng) {
    var mode = ri(rng, 0, 5), n = ri(rng, 2, 9), m = ri(rng, 1, 99);
    if (mode === 0) return num("Колко квадратни сантиметра са " + n + " дм²?", n * 100, ["1 дм² = 100 см².", n + " · 100 = ?"], areaWhy("1 дм е 10 см", "1 дм²", "см²") + n + " · 100 = " + n * 100 + " см².", "см²");
    if (mode === 1) return num("Колко квадратни дециметра са " + n + " м²?", n * 100, ["1 м² = 100 дм².", n + " · 100 = ?"], areaWhy("1 м е 10 дм", "1 м²", "дм²") + n + " · 100 = " + n * 100 + " дм².", "дм²");
    if (mode === 2) return num("Колко квадратни милиметра са " + n + " см²?", n * 100, ["1 см² = 100 мм².", n + " · 100 = ?"], areaWhy("1 см е 10 мм", "1 см²", "мм²") + n + " · 100 = " + n * 100 + " мм².", "мм²");
    if (mode === 3) return num("Колко квадратни метра са " + n + " дка?", n * 1000, ["1 декар = 1000 м².", n + " · 1000 = ?"], toSmall(n, "1 декар", 1000, "м²"), "м²");
    if (mode === 4) return num("Колко квадратни дециметра са " + n + " м² и " + m + " дм²?", n * 100 + m, ["1 м² = 100 дм².", n * 100 + " + " + m + " = ?"], areaWhy("1 м е 10 дм", "1 м²", "дм²") + n + " · 100 = " + n * 100 + ", а " + n * 100 + " + " + m + " = " + (n * 100 + m) + " дм².", "дм²");
    return num("Колко квадратни метра са " + n * 100 + " дм²?", n, ["100 дм² = 1 м².", n * 100 + " : 100 = ?"], areaWhy("1 м е 10 дм", "1 м²", "дм²") + n * 100 + " : 100 = " + n + " м².", "м²");
  });
  G("mathUnknownDivisor", function (rng) {
    var x = ri(rng, 2, 99), c = ri(rng, 2, Math.min(99, Math.floor(9999 / x)));   // делим най-много на двуцифрено число
    if (rng() < 0.6) return num("Намери неизвестния делител: " + x * c + " : x = " + c + ". Колко е x?", x,
      ["Неизвестен делител = делимо : частно.", x * c + " : " + c + " = ?"], "Делим делимото на частното: x = " + x * c + " : " + c + " = " + x + ". Проверка: " + x * c + " : " + x + " = " + c + ".");
    return num(x * c + " молива се подреждат в кутии по " + c + ". Колко кутии се пълнят?", x,
      ["Всички моливи : моливите в една кутия.", x * c + " : " + c + " = ?"], "Търсим колко пъти по " + c + " молива има в " + x * c + ". Затова делим: " + x * c + " : " + c + " = " + x + " кутии.");
  });
  G("mathSideFromArea4", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 2, 25), b = ri(rng, 2, 40);
    if (mode === 0) return num("Правоъгълник има лице " + a * b + " см². Едната му страна е " + a + " см. Колко сантиметра е другата страна?", b,
      ["Лице = дължина · ширина. Значи другата страна = лице : известната страна.", a * b + " : " + a + " = ?"], "Лицето е произведение на двете страни. Затова делим лицето на известната страна: " + a * b + " : " + a + " = " + b + " см.", "см");
    if (mode === 1) { a = ri(rng, 2, 15); return num("Квадрат има лице " + a * a + " см². Колко сантиметра е страната му?", a,
      ["Лице на квадрат = страна · страна.", "Кое число, умножено по себе си, дава " + a * a + "?"], "Лицето на квадрата е страна · страна. " + a + " · " + a + " = " + a * a + ", значи страната е " + a + " см.", "см"); }
    if (a >= b) { b = a + ri(rng, 1, 12); }
    return num("Правоъгълна градина има лице " + a * b + " м² и ширина " + a + " м. Колко метра е дължината ѝ?", b,
      ["Дължина = лице : ширина.", a * b + " : " + a + " = ?"], "Лицето е дължина · ширина. Затова делим лицето на ширината: " + a * b + " : " + a + " = " + b + " м.", "м");
  });

  addL("math.g4.compare-big", "math.g4.big-numbers", 4, [
    TX("<p>Многоцифрените числа сравняваме така:</p><ul><li>С повече цифри е по-голямо: 10 250 &gt; 9 999.</li><li>При еднакъв брой цифри сравняваме отляво надясно. Първата различна цифра решава.</li></ul>"),
    EX("<p>45 678 и 45 687: 4 = 4, 5 = 5, 6 = 6, 7 &lt; 8. Значи 45 678 &lt; 45 687.</p>"),
    TP("<p>Пиши числата едно под друго – така разредите се виждат по-лесно.</p>")
  ], [
    CR("Кой знак поставяш на мястото на „…“: 45 678 … 45 687?", ["&lt;", "&gt;", "="], 0, ["Сравни отляво надясно.", "Първата различна цифра: 7 и 8."], "Началото 456 е еднакво. При десетиците 7 е по-малко от 8 и това решава. Единиците вече не ги гледаме."),
    CR("Кое е най-голямото число?", ["120 300", "102 300", "120 030", "103 200"], 0, ["Всички имат по 6 цифри.", "Сравни ги цифра по цифра отляво, докато стигнеш до първата различна."], "При десетиците хиляди 2 е повече от 0, затова остават 120 030 и 120 300. При стотиците 3 е повече от 0."),
    CR("Кой знак поставяш на мястото на „…“: 9 999 … 10 000?", ["&lt;", "&gt;", "="], 0, ["Кое има повече цифри?", "10 000 има 5 цифри."], "Деветките изглеждат големи, но са само 4 цифри. Прибавиш ли 1 към 9 999, стигаш до 10 000."),
    N("Кое е най-голямото петцифрено число?", 99999, ["Всички цифри са най-големи.", "Пет деветки."], "99 999."),
    N("Кое е най-малкото шестцифрено число?", 100000, ["Започва с 1.", "Следват пет нули."], "100 000."),
    MR("Кои числа са по-големи от 50 000?", ["50 001", "49 999", "500 000", "5 000"], [0, 2], ["Сравни броя цифри и първите цифри.", "5 000 има само 4 цифри."], "50 001 е с 1 повече от 50 000, а 500 000 има една цифра повече. 49 999 е с 1 по-малко, а 5 000 е 10 пъти по-малко.")
  ], "mathCompareBig");

  addL("math.g4.roman", "math.g4.big-numbers", 4, [
    TX("<p>Римски цифри: <b>I</b> = 1, <b>V</b> = 5, <b>X</b> = 10, <b>L</b> = 50, <b>C</b> = 100.</p><ul><li>По-малка цифра <b>след</b> по-голяма се прибавя: VI = 6, XII = 12.</li><li>По-малка цифра <b>пред</b> по-голяма се изважда: IV = 4, IX = 9.</li></ul>"),
    EX("<p>XIV = 10 + 4 = 14. XIX = 10 + 9 = 19. XX = 20.</p>"),
    TP("<p>Една цифра не се пише повече от 3 пъти подред: 4 е IV, а не IIII.</p>")
  ], [
    N("Кое число е записано с XIV?", 14, ["X = 10, IV = 4.", "10 + 4 = ?"], "X е 10. В IV цифрата I стои пред V, затова се изважда: 5 − 1 = 4. Общо 10 + 4 = 14."),
    CR("Как се записва 9 с римски цифри?", ["IX", "VIIII", "XI", "VIV"], 0, ["9 = 10 − 1.", "I пред X."], "I стои пред X и се изважда: 10 − 1 = 9. В XI тя е след X и се прибавя, затова там е 11."),
    N("Кое число е записано с XVIII?", 18, ["X = 10, V = 5, III = 3.", "10 + 5 + 3."], "След X идват все по-малки цифри, затова ги прибавяме: 10 + 5 = 15, 15 + 3 = 18."),
    CR("Коя римска цифра е 50?", ["L", "C", "V", "X"], 0, ["C е 100.", "X е 10, а V е 5."], "Две L правят едно C: 50 + 50 = 100. X е само 10, а V – 5."),
    CR("Как се записва 20 с римски цифри?", ["XX", "IIXX", "XXX", "L"], 0, ["X = 10.", "10 + 10."], "Всяко X е 10, а еднаквите цифри една до друга се събират: 10 + 10 = 20. Три X са 30, а L е 50."),
    N("Кое число е записано с C?", 100, ["C идва от латинската дума за „сто“.", "C = ?"], "На латиница думата „цент“ започва с C, а 100 цента правят 1 евро. Така лесно се помни, че C е 100.")
  ], "mathRoman");

  addL("math.g4.circle", "math.g4.big-numbers", 4, [
    TX("<p><b>Окръжността</b> е затворена крива линия. Всички нейни точки са на еднакво разстояние от една точка – <b>центъра</b>. Отсечката от центъра до точка от окръжността е <b>радиус</b>.</p>"),
    EX("<p>Окръжност с център O и радиус 3 см: всяка точка от нея е на 3 см от O.</p>"),
    TP("<p>Окръжност чертаеш с <b>пергел</b>: острието е в центъра, а разтворът е радиусът.</p>")
  ], [
    CR("С какво чертаем окръжност?", ["с пергел", "с транспортир", "с везна", "с часовник"], 0, ["Уредът има острие и молив.", "Разтворът е радиусът."], "Острието стои в центъра, а моливът обикаля на едно и също разстояние от него. С транспортир се мерят ъгли."),
    N("Окръжност има радиус 5 см. На колко сантиметра от центъра е всяка нейна точка?", 5, ["Радиусът е разстоянието от центъра до окръжността.", "То е еднакво за всички точки."], "Радиусът е 5 см във всяка посока от центъра. Точка, която е по-близо или по-далече, не е от окръжността.", "см"),
    CR("Как се казва отсечката от центъра до точка от окръжността?", ["радиус", "отсечка без име", "лъч", "диагонал"], 0, ["Пергелът се разтваря на тази дължина.", "Започва в центъра."], "Тя тръгва от центъра и свършва на окръжността, като спица на колело. Лъчът би продължил без край."),
    N("Колко центъра има една окръжност?", 1, ["Всички точки са на еднакво разстояние от една точка.", "Тя е центърът."], "Центърът е там, където стои острието на пергела. Преместиш ли острието, ще начертаеш друга окръжност."),
    CR("Точка A е на 4 см от центъра на окръжност с радиус 4 см. Къде е A?", ["на окръжността", "вътре в окръжността", "вън от окръжността"], 0, ["Сравни разстоянието с радиуса.", "Те са равни."], "Окръжността минава през всички точки на 4 см от центъра. A е точно на 4 см, затова лежи на самата линия."),
    CR("Точка B е на 2 см от центъра на окръжност с радиус 5 см. Къде е B?", ["вътре в окръжността", "на окръжността", "вън от окръжността"], 0, ["2 см е по-малко от радиуса.", "По-близо до центъра."], "От центъра до линията има 5 см, а B е само на 2 см. До окръжността не достигат още 3 см, затова B е вътре."),
    N("Точките A и B са на окръжност с център O и радиус 4 см. Колко сантиметра е OA + OB?", 8, ["OA и OB са радиуси.", "4 + 4 = ?"], "OA = OB = 4 см, OA + OB = 8 см.", "см"),
    CR("Точка C е на 7 см от центъра на окръжност с радиус 5 см. Къде е C?", ["извън окръжността", "на окръжността", "вътре в окръжността"], 0, ["Сравни 7 см с радиуса.", "7 см е повече от 5 см."], "C е на 7 см от центъра, а радиусът е 5 см. С 2 см е по-далеч, затова е извън окръжността."),
    CR("Разтворът на пергела е 3 см. Какъв ще е радиусът на окръжността?", ["3 см", "6 см", "1 см", "9 см"], 0, ["Острието е в центъра.", "Разтворът на пергела е радиусът."], "Радиусът е равен на разтвора: 3 см."),
    MR("Кои твърдения са верни за окръжност с център O?", ["Всички радиуси са равни.", "Центърът лежи на окръжността.", "Окръжността е затворена крива линия.", "Окръжността има върхове."], [0, 2], ["Всяка точка от окръжността е на еднакво разстояние от O.", "Центърът е вътре, а окръжността няма ъгли."], "Тръгнеш ли по окръжността, се връщаш в началото – тя е затворена. Всичките ѝ точки са еднакво далече от O, затова радиусите са равни.")
  ]);

  addL("math.g4.unknown-subtrahend", "math.g4.add-sub", 4, [
    TX("<p>Ако не знаем умалителя, го намираме с <b>изваждане</b>: умалител = умаляемо − разлика.</p>"),
    EX("<p>850 − x = 320 → x = 850 − 320 = 530. Проверка: 850 − 530 = 320.</p>"),
    TP("<p>Сравни: неизвестното умаляемо се намира със събиране, а неизвестният умалител – с изваждане.</p>")
  ], [
    N("Намери неизвестния умалител: 850 − x = 320. Колко е x?", 530, ["x = 850 − 320.", "Извади."], "Махнали сме x от 850 и са останали 320. 850 − 300 = 550, 550 − 20 = 530. Проверка: 850 − 530 = 320."),
    N("Намери неизвестния умалител: 1000 − x = 375. Колко е x?", 625, ["x = 1000 − 375.", "Извади от 1000 първо 300, после още 75."], "Изваждаме 375 от 1000: 1000 − 300 = 700, 700 − 75 = 625. Проверка: 1000 − 625 = 375."),
    CR("Как намираш неизвестния умалител?", ["умаляемо − разлика", "умаляемо + разлика", "разлика − умаляемо", "разлика · умаляемо"], 0, ["10 − 3 = 7, а 3 = 10 − 7.", "Кои две числа извади, за да получиш 3?"], "Умалител = умаляемо − разлика."),
    N("В склад имаше 2500 кашона. Изнесоха част и останаха 1800. Колко кашона изнесоха?", 700, ["2500 − 1800 = ?", "Всички − останали."], "Колко не достига от 1800 до 2500? До 2000 са 200, после още 500. Общо 700 кашона са изнесени."),
    CR("Кое е x в 600 − x = 150?", ["450", "750", "400", "550"], 0, ["600 − 150 = ?", "Извади първо 100, после още 50."], "600 − 100 = 500, 500 − 50 = 450. Проверка: 600 − 450 = 150. А 750 не може да е: то е повече от 600."),
    N("Намери неизвестния умалител: 4200 − x = 4000. Колко е x?", 200, ["x = 4200 − 4000.", "Извади."], "4200 е 42 стотици, а са останали 40 стотици. Махнати са 2 стотици, тоест 200. Проверка: 4200 − 200 = 4000.")
  ], "mathUnknownSub");

  addL("math.g4.degrees", "math.g4.add-sub", 4, [
    TX("<p>Ъглите мерим в <b>градуси</b> (°) с <b>транспортир</b>. Правият ъгъл е 90°. Острият е по-малък от 90°, тъпият – по-голям от 90° (и по-малък от 180°).</p>"),
    EX("<p>Ако лъч OC е между раменете на ∠AOB, то ∠AOB = ∠AOC + ∠COB. Например 30° + 45° = 75°.</p>"),
    TP("<p>Постави центъра на транспортира във върха, а нулата – върху едното рамо.</p>")
  ], [
    CR("Ъгъл е 120°. Какъв е той?", ["тъп", "остър", "прав"], 0, ["Сравни с 90°.", "120 &gt; 90."], "120° е с 30° повече от правия ъгъл. Ъглите между 90° и 180° са тъпи."),
    CR("Ъгъл е 35°. Какъв е той?", ["остър", "тъп", "прав"], 0, ["Сравни с 90°.", "35 &lt; 90."], "До правия ъгъл не достигат 55°, защото 35 + 55 = 90. Щом е по-малък от правия, ъгълът е остър."),
    N("Колко градуса е правият ъгъл?", 90, ["Ъгълът на лист хартия.", "Половината от 180°."], "Два прави ъгъла един до друг правят права линия, а тя е 180°. 180 : 2 = 90.", "°"),
    N("Лъчът OC е между раменете на ∠AOB. ∠AOC = 30°, ∠COB = 45°. Колко градуса е ∠AOB?", 75, ["Събери двата ъгъла.", "30 + 45 = ?"], "Лъчът OC разделя ∠AOB на две части. Целият ъгъл е колкото двете заедно: 30° + 45° = 75°.", "°"),
    N("∠AOB е прав. Лъчът OC е между раменете му и ∠AOC = 60°. Колко градуса е ∠COB?", 30, ["90 − 60 = ?", "Правият ъгъл е 90°."], "OC разделя правия ъгъл на две части, които заедно са 90°. Едната е 60°, другата е 90° − 60° = 30°.", "°"),
    CR("С какво мерим ъгли?", ["с транспортир", "с пергел", "с линийка", "с везна"], 0, ["Уредът е полукръг с градуси.", "Не е пергел."], "По транспортира има деления от 0° до 180°. Линийката мери дължина, а с пергел чертаем окръжност.")
  ], "mathDegrees");

  addL("math.g4.word-problems", "math.g4.add-sub", 4, [
    TX("<p><b>Съставната задача</b> се решава с няколко пресмятания. Задачата в <b>косвена форма</b> казва какво има едното спрямо другото: „Това е с 5 повече, отколкото…“.</p>"),
    EX("<p>„Иван има 40 стикера. Това е с 8 повече, отколкото има Петър.“ Петър има 40 − 8 = 32. Заедно: 40 + 32 = 72.</p>"),
    TP("<p>Направи схема и отговори на въпроса: „Кой има повече?“</p>")
  ], [
    N("В магазин има 500 кг ябълки. Сутринта продават 120 кг, а следобед – 230 кг. Колко килограма остават?", 150, ["Продадени: 120 + 230 = 350.", "500 − 350 = ?"], "Може и поред: 500 − 120 = 380, 380 − 230 = 150. Същото е, ако съберем продадените и извадим 350 от 500.", "кг"),
    N("Книга струва 18 евро, а албум – със 7 евро повече. Колко евро струват заедно?", 43, ["Албум: 18 + 7 = 25.", "18 + 25 = ?"], "Албумът е по-скъп: 18 + 7 = 25 евро. Питат за двете неща заедно, затова 18 + 25 = 43.", "евро"),
    N("Иван има 40 стикера. Това е с 8 повече, отколкото има Петър. Колко стикера имат двамата заедно?", 72, ["Петър има 40 − 8 = 32.", "40 + 32 = ?"], "Иван има повече, значи Петър има по-малко: 40 − 8 = 32. Заедно са 40 + 32 = 72. Думата „повече“ тук подвежда."),
    N("В 6 кутии има по 24 молива. Раздават 50. Колко молива остават?", 94, ["6 · 24 = 144.", "144 − 50 = ?"], "6 · 20 = 120 и 6 · 4 = 24, значи моливите са 120 + 24 = 144. След раздаването остават 144 − 50 = 94."),
    CR("„Петя има 120 евро. Това е 3 пъти повече, отколкото има Ани.“ Колко евро има Ани?", ["40 евро", "360 евро", "117 евро", "123 евро"], 0, ["Ани има 3 пъти по-малко.", "120 : 3 = ?"], "Петя има повече, значи Ани има 3 пъти по-малко: 120 : 3 = 40. А 117 е с 3 по-малко, не 3 пъти."),
    CR("Кой израз решава: „Имаше 300 л вода. Изляха 4 кофи по 12 л. Колко литра останаха?“", ["300 − 4 · 12", "300 − 4 + 12", "(300 − 4) · 12", "300 + 4 · 12"], 0, ["Изляха 4 · 12 литра.", "Изваждаме от 300."], "Четирите кофи са 4 · 12 = 48 л. Изляха ги, затова остават 300 − 48 = 252 л. Първо умножаваме, после изваждаме.")
  ], "mathWordComp");

  addL("math.g4.solids", "math.g4.add-sub-carry", 4, [
    TX("<p><b>Геометрични тела</b>: куб, правоъгълен паралелепипед (кутия), цилиндър (консерва), пирамида, конус (фунийка) и кълбо (топка).</p>"),
    TX("<p>Кубът и паралелепипедът имат <b>стени</b>, <b>ръбове</b> и <b>върхове</b>. Цилиндърът, конусът и кълбото имат крива повърхнина и могат да се търкалят.</p>"),
    TP("<p>Търси телата около себе си: зарът е куб, кутията за обувки е паралелепипед.</p>")
  ], [
    CR("На какво тяло прилича топката?", ["кълбо", "куб", "цилиндър", "конус"], 0, ["Тя е кръгла от всички страни.", "Търкаля се във всички посоки."], "Топката няма нито една плоска част. Цилиндърът също се търкаля, но има две плоски основи."),
    CR("На какво тяло прилича консервената кутия?", ["цилиндър", "кълбо", "пирамида", "куб"], 0, ["Има две кръгли основи.", "Прилича на руло с дъно и капак."], "Дъното и капакът са два еднакви кръга, а между тях стената е извита. По кълбото няма плоски кръгове."),
    N("Колко стени има кубът?", 6, ["Броиш: горе, долу, отпред, отзад, ляво, дясно.", "Като зар."], "Погледни зар: на всяка стена има различен брой точки, от 1 до 6. Затова стените са 6."),
    MR("Кои тела могат да се търкалят?", ["цилиндър", "кълбо", "куб", "конус"], [0, 1, 3], ["Имат крива повърхнина.", "Кубът има само плоски стени."], "Цилиндърът, кълбото и конусът."),
    CR("На какво тяло прилича фунийката за сладолед?", ["конус", "цилиндър", "пирамида", "кълбо"], 0, ["Има връх и кръгла основа.", "Като шапка на джудже."], "Отворът на фунийката е кръг, а надолу тя се стеснява до връх. И пирамидата има връх, но стените ѝ са плоски."),
    N("Колко върха има кубът?", 8, ["4 горе и 4 долу.", "4 + 4 = ?"], "Горната стена е квадрат с 4 върха, долната – също. Всеки връх на куба е в една от тях: 4 + 4 = 8."),
    N("Колко ръба има кубът?", 12, ["Горе има 4 ръба, долу – 4.", "Има и 4 вертикални ръба: 4 + 4 + 4 = ?"], "Горният и долният квадрат имат по 4 ръба. Още 4 изправени ръба ги свързват, затова 3 · 4 = 12."),
    CR("На какво тяло прилича тухлата?", ["правоъгълен паралелепипед", "куб", "цилиндър", "пирамида"], 0, ["Стените ѝ са правоъгълници.", "Тя прилича на кутия."], "При куба всички стени са еднакви квадрати. Тухлата е по-дълга, отколкото висока, и стените ѝ са правоъгълници."),
    CR("Кое тяло няма нито ръбове, нито върхове?", ["кълбо", "куб", "пирамида", "конус"], 0, ["Конусът има връх.", "Това тяло е като топка."], "Ръб има там, където се срещат две стени. Кълбото е само една извита повърхнина, затова няма нито ръб, нито връх."),
    N("Колко стени има правоъгълният паралелепипед?", 6, ["Той е като кутия.", "Горе, долу, отпред, отзад, отляво, отдясно."], "Стените са три двойки: горе и долу, отпред и отзад, отляво и отдясно. 3 · 2 = 6, колкото и при куба.")
  ]);

  addL("math.g4.area-units", "math.g4.multiply", 4, [
    TX("<p>Мерни единици за лице: кв. мм (мм²), кв. см (см²), кв. дм (дм²), кв. м (м²), декар (дка), кв. км (км²).</p><ul><li>1 см² = 100 мм²</li><li>1 дм² = 100 см²</li><li>1 м² = 100 дм²</li><li>1 дка = 1000 м²</li></ul>"),
    EX("<p>Квадрат със страна 1 дм = 10 см има лице 10 · 10 = 100 см². Значи 1 дм² = 100 см².</p>"),
    TP("<p>При лице съседните единици (мм², см², дм², м²) са през 100, а не през 10.</p>")
  ], [
    N("Колко квадратни сантиметра са 3 дм²?", 300, ["1 дм² = 100 см².", "3 · 100 = ?"], "В 1 дм² има 10 реда по 10 квадратчета от 1 см², тоест 100. В 3 дм² те са 3 · 100 = 300.", "см²"),
    N("Колко квадратни дециметра са 5 м²?", 500, ["1 м² = 100 дм².", "5 · 100 = ?"], "Страната на квадратния метър е 10 дм, затова в 1 м² има 10 · 10 = 100 дм². В 5 м² те са 500.", "дм²"),
    N("Колко квадратни метра са 2 дка?", 2000, ["1 дка = 1000 м².", "2 · 1000 = ?"], "Един декар е 1000 м², например нива, дълга 50 м и широка 20 м. Два декара са 1000 + 1000 = 2000 м².", "м²"),
    CR("Колко квадратни сантиметра има в 1 дм²?", ["100", "10", "1000", "1"], 0, ["1 дм = 10 см.", "10 · 10 = ?"], "Квадрат със страна 10 см побира 10 реда по 10 квадратчета. Числото 10 е за дължина: 1 дм = 10 см."),
    CR("С каква единица е удобно да измериш лицето на нива?", ["декар", "квадратен сантиметър", "квадратен милиметър", "сантиметър"], 0, ["Нивата е голяма.", "Квадратните сантиметри и милиметри са твърде малки. Сантиметърът мери дължина, а не лице."], "Нивата мерим в декари."),
    N("Колко квадратни дециметра са 4 м² и 25 дм²?", 425, ["4 м² = 400 дм².", "400 + 25 = ?"], "Всеки квадратен метър е 100 дм², затова 4 м² са 400 дм². Другите 25 вече са в дм² и само ги прибавяме: 425.", "дм²")
  ], "mathAreaUnits4");

  addL("math.g4.unknown-divisor", "math.g4.divide", 4, [
    TX("<p>Ако не знаем делителя, го намираме с <b>деление</b>: делител = делимо : частно.</p>"),
    EX("<p>720 : x = 8 → x = 720 : 8 = 90. Проверка: 720 : 90 = 8.</p>"),
    TP("<p>Запомни: неизвестно делимо – умножаваме; неизвестен делител – делим.</p>")
  ], [
    N("Намери неизвестния делител: 720 : x = 8. Колко е x?", 90, ["x = 720 : 8.", "Раздели 72 на 8 и допиши нулата."], "720 е 72 десетици. 72 : 8 = 9 десетици, тоест 90. Проверка: 720 : 90 = 8."),
    N("Намери неизвестния делител: 960 : x = 12. Колко е x?", 80, ["x = 960 : 12.", "Раздели 96 на 12 и допиши нулата."], "12 · 8 = 96, затова 12 · 80 = 960. Значи x е 80. Проверка: 960 : 80 = 12."),
    CR("Как намираш неизвестния делител?", ["делимо : частно", "делимо · частно", "частно : делимо", "делимо − частно"], 0, ["12 : 3 = 4 и 12 : 4 = 3.", "Кое число раздели, за да получиш 3? А на кое?"], "Виж с числа: 20 : 5 = 4. Скриеш ли делителя 5, ще го намериш, като разделиш 20 на 4."),
    N("150 ученици се разделят поравно в групи по 25. Колко са групите?", 6, ["150 : 25 = ?", "Две групи са 50 ученици. Колко пъти по 50 има в 150?"], "В 100 има 4 групи по 25. Другите 50 ученици са още 2 групи. Общо стават 6."),
    CR("Кое е x в 4800 : x = 60?", ["80", "288 000", "4740", "8"], 0, ["4800 : 60 = ?", "Махни по една нула: 480 : 6 = ?"], "60 · 80 = 4800, затова 4800 : 80 = 60. Ако делим на 8, се получава 600, а не 60."),
    N("Намери неизвестния делител: 1000 : x = 25. Колко е x?", 40, ["x = 1000 : 25.", "В 100 има 4 пъти по 25. А в 1000?"], "В 100 има 4 пъти по 25, а 1000 е 10 пъти по 100. Значи 4 · 10 = 40. Проверка: 1000 : 40 = 25.")
  ], "mathUnknownDivisor");

  addL("math.g4.side-from-area", "math.g4.divide", 4, [
    TX("<p>Лице на правоъгълник = дължина · ширина. Ако знаем лицето и едната страна, другата намираме с <b>деление</b>: другата страна = лице : известната страна.</p>"),
    EX("<p>Лице 48 см², страна 6 см → другата страна = 48 : 6 = 8 см.</p>"),
    TP("<p>При квадрат търси число, което умножено по себе си дава лицето: 49 = 7 · 7.</p>")
  ], [
    N("Правоъгълник има лице 48 см². Едната му страна е 6 см. Колко сантиметра е другата?", 8, ["48 : 6 = ?", "6 · 7 = 42. Колко още трябва до 48?"], "Лицето е едната страна по другата: 6 · 8 = 48. Затова делим 48 на 6 и получаваме 8 см.", "см"),
    N("Квадрат има лице 49 см². Колко сантиметра е страната му?", 7, ["Кое число по себе си дава 49?", "6 · 6 = 36 е малко. Опитай със следващото число."], "Двете страни, които умножаваме, са равни: 7 · 7 = 49. Затова всяка е 7 см.", "см"),
    N("Правоъгълна градина има лице 600 м² и ширина 20 м. Колко метра е дължината ѝ?", 30, ["600 : 20 = ?", "Махни по една нула: 60 : 2 = ?"], "Дължината, умножена по ширината 20, дава 600. Проверка: 30 · 20 = 600, значи дължината е 30 м.", "м"),
    CR("Как намираш страна на правоъгълник, ако знаеш лицето и другата страна?", ["лице : известната страна", "лице · известната страна", "лице − известната страна", "лице : 4"], 0, ["Лице = страна · страна.", "Обратното действие е деление."], "При страни 5 см и 3 см лицето е 5 · 3 = 15 см². Тръгни обратно: 15 : 3 = 5 и намираш другата страна."),
    N("Правоъгълник има лице 72 см² и дължина 9 см. Колко сантиметра е обиколката му?", 34, ["Ширина: 72 : 9 = 8 см.", "2 · (9 + 8) = ?"], "Ширина 8 см, обиколка 2 · 17 = 34 см.", "см"),
    CR("Квадрат има лице 100 см². Колко е страната му?", ["10 см", "25 см", "50 см", "100 см"], 0, ["Лицето на квадрат е страна по страна.", "Кое число, умножено по себе си, дава 100?"], "10 · 10 = 100, значи страната е 10 см. А 25 е 100 : 4, но така се намира страна от обиколка, не от лице.")
  ], "mathSideFromArea4");

  /* =================== 5. КЛАС (v0.4) =================== */
  /* дроби като двойки [числител, знаменател] */
  function Q(n, d) { var g = gcd(n, d) || 1; if (d < 0) { n = -n; d = -d; } return [n / g, d / g]; }
  function qAdd(a, b) { return Q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]); }
  function qSub(a, b) { return Q(a[0] * b[1] - b[0] * a[1], a[1] * b[1]); }
  function qMul(a, b) { return Q(a[0] * b[0], a[1] * b[1]); }
  function qDiv(a, b) { return Q(a[0] * b[1], a[1] * b[0]); }
  function qS(a) { return fr(a[0], a[1]); }
  function qV(a) { return a[0] / a[1]; }
  // правилна несъкратима дроб с знаменател от lo до hi
  function properQ(rng, lo, hi) { var d = ri(rng, lo, hi), n = ri(rng, 1, d - 1); while (gcd(n, d) !== 1) n = ri(rng, 1, d - 1); return [n, d]; }
  var LEN_NAMES = { "mm": "милиметра", "cm": "сантиметра", "dm": "дециметра", "m": "метра", "km": "километра" };
  var LEN_MM = { "mm": 1, "cm": 10, "dm": 100, "m": 1000, "km": 1000000 };

  /* --- генератори за 5. клас --- */
  G("mathPrimeFactor", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 2) {
      var primes = [23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97];
      var comps = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];
      var p = pick(rng, primes), w = shuffle(rng, comps).slice(0, 3);
      return choiceEx(rng, "Кое от числата е просто?", p, w,
        ["Просто е число, по-голямо от 1, което се дели само на 1 и на себе си.", "Провери делимост на 3, на 7 и на 11. Например 91 = 7 · 13."],
        p + " е просто: няма други делители освен 1 и " + p + ". Другите числа са съставни.");
    }
    var pool = [2, 2, 2, 3, 3, 5, 5, 7, 11, 13], k = ri(rng, 2, mode === 0 ? 4 : 3), f = [];
    for (var i = 0; i < k; i++) f.push(pick(rng, pool));
    f.sort(function (a, b) { return a - b; });
    var n = f.reduce(function (a, b) { return a * b; }, 1);
    if (mode === 0) return num("Кой е най-големият прост делител на " + n + "?", f[f.length - 1],
      ["Разложи " + n + " на прости множители: дели последователно на 2, 3, 5, 7, …", "Най-малкият прост делител е " + f[0] + ". Раздели на него и продължи с частното."],
      n + " = " + factorize(n) + ". Най-големият прост делител е " + f[f.length - 1] + ".");
    var right = factorize(n), wrong = [];
    wrong.push([f[0] * f[1]].concat(f.slice(2)).sort(function (a, b) { return a - b; }).join(" · "));
    var nxt = { 2: 3, 3: 5, 5: 7, 7: 11, 11: 13, 13: 17 };
    wrong.push(f.slice(0, -1).concat([nxt[f[f.length - 1]]]).join(" · "));
    wrong.push(f.slice(1).join(" · ") || "1");
    wrong.push(f.concat([2]).sort(function (a, b) { return a - b; }).join(" · "));
    return choiceEx(rng, "Как се разлага " + n + " на прости множители?", right, distinctWrong(right, wrong),
      ["Всички множители трябва да са прости, а произведението им – " + n + ".", "Дели " + n + " на " + f[0] + " и продължи с частното."],
      n + " = " + right + ".");
  });

  G("mathMixed", function (rng) {
    var d = ri(rng, 2, 9), q = ri(rng, 1, 6), r = ri(rng, 1, d - 1);
    while (gcd(r, d) !== 1) r = ri(rng, 1, d - 1);
    var n = q * d + r, mixed = q + " " + r + "/" + d;
    if (rng() < 0.5) {
      var wrong = distinctWrong(mixed, [(q + 1) + " " + r + "/" + d, q + " " + (d - r) + "/" + d, (q > 1 ? (q - 1) + " " + r + "/" + d : "1 " + r + "/" + (d + 1)), q + " " + r + "/" + (d + 1)]);
      return choiceEx(rng, "Запиши " + n + "/" + d + " като смесено число.", mixed, wrong,
        ["Раздели числителя на знаменателя: " + n + " : " + d + ".", "Частното е цялата част, а остатъкът е числителят."],
        n + " : " + d + " = " + q + " (остатък " + r + "), значи " + n + "/" + d + " = " + mixed + ".");
    }
    return num("Запиши " + mixed + " като неправилна дроб със знаменател " + d + ". Колко е числителят?", n,
      ["Умножи цялата част по знаменателя и прибави числителя.", q + " · " + d + " + " + r + " = ?"],
      q + " · " + d + " + " + r + " = " + n + ", значи " + mixed + " = " + n + "/" + d + ".");
  });

  G("mathFracExpr", function (rng) {
    var mode = ri(rng, 0, 2), a = properQ(rng, 2, 6), b = properQ(rng, 2, 6), c = properQ(rng, 2, 6), e, v, cands, h;
    function S(x) { return x[0] + "/" + x[1]; }
    if (mode === 0) {
      e = S(a) + " + " + S(b) + " · " + S(c); v = qAdd(a, qMul(b, c));
      cands = [qMul(qAdd(a, b), c), qAdd(qMul(a, b), c), qAdd(a, qDiv(b, c))];
      h = "Първо умножението: " + S(b) + " · " + S(c) + " = " + qS(qMul(b, c)) + ".";
    } else if (mode === 1) {
      while (qV(a) <= qV(b)) { a = properQ(rng, 2, 6); b = properQ(rng, 2, 6); }
      e = "(" + S(a) + " − " + S(b) + ") : " + S(c); v = qDiv(qSub(a, b), c);
      cands = [qMul(qSub(a, b), c), qSub(a, qDiv(b, c)), qDiv(c, qSub(a, b))];
      h = "Първо скобата: " + S(a) + " − " + S(b) + " = " + qS(qSub(a, b)) + ".";
    } else {
      while (qV(qDiv(a, b)) <= qV(c)) { a = properQ(rng, 2, 6); b = properQ(rng, 2, 6); c = properQ(rng, 2, 6); }
      e = S(a) + " : " + S(b) + " − " + S(c); v = qSub(qDiv(a, b), c);
      cands = [qSub(qMul(a, b), c), qDiv(a, qSub(b, c)), qSub(qDiv(b, a), c)];
      h = "Първо делението: " + S(a) + " : " + S(b) + " = " + S(a) + " · " + b[1] + "/" + b[0] + " = " + qS(qDiv(a, b)) + ".";
    }
    cands = cands.concat([qAdd(v, [1, 2]), qMul(v, [2, 1]), qAdd(v, [1, 1])]);
    var ok = function (p, r, op) { var L = lcm(p[1], r[1]); return p[1] === r[1] ? "" : " = " + p[0] * L / p[1] + "/" + L + " " + op + " " + r[0] * L / r[1] + "/" + L; };   // общ знаменател
    var right = qS(v), wrong = [];
    cands.forEach(function (x) { if (x[1] !== 0 && qV(x) > 0 && Math.abs(qV(x) - qV(v)) > 1e-9) wrong.push(qS(x)); });
    return choiceEx(rng, "Пресметни: " + e, right, distinctWrong(right, wrong),
      ["Ред: скоби, после умножение и деление, накрая събиране и изваждане.", h], h + " После " + (mode === 0 ? S(a) + " + " + qS(qMul(b, c)) + ok(a, qMul(b, c), "+") : mode === 1 ? qS(qSub(a, b)) + " : " + S(c) : qS(qDiv(a, b)) + " − " + S(c) + ok(qDiv(a, b), c, "−")) + " = " + right + ".");
  });

  G("mathFracWhole", function (rng) {
    var mode = ri(rng, 0, 2), f = properQ(rng, 2, 8), a = f[0], b = f[1];
    if (mode === 0) {
      var N = b * ri(rng, 2, Math.floor(36 / b) || 2), g = N / b * a;
      return num("В клас има " + N + " ученици. " + a + "/" + b + " от тях са момичета. Колко са момчетата?", N - g,
        ["Първо намери " + a + "/" + b + " от " + N + ": " + N + " : " + b + (a === 1 ? "" : " · " + a) + ".", "Момичетата са " + g + ". Извади ги от всички."],
        "Момичета: " + N + " : " + b + (a === 1 ? "" : " · " + a) + " = " + g + ". Момчета: " + N + " − " + g + " = " + (N - g) + ".");
    }
    if (mode === 1) {
      var part = ri(rng, 2, 9) * 10, R = part * (b - a), W = part * b;
      return num("Мария е изминала " + a + "/" + b + " от пътя до училище. Остават ѝ " + R + " m. Колко метра е целият път?", W,
        ["Остава " + (b - a) + "/" + b + " от пътя, и това са " + R + " m.", "Една част (1/" + b + ") е " + R + " : " + (b - a) + " = " + part + " m."],
        "1/" + b + " от пътя е " + part + " m. Целият път е " + part + " · " + b + " = " + W + " m.", "m");
    }
    var f2 = properQ(rng, 2, 8);
    while (qV(f) + qV(f2) >= 1) { f = properQ(rng, 2, 8); f2 = properQ(rng, 2, 8); }
    a = f[0]; b = f[1];
    var L = lcm(b, f2[1]), Np = L * ri(rng, 1, Math.max(1, Math.floor(240 / L))), x1 = Np / b * a, x2 = Np / f2[1] * f2[0];
    return num("Книга има " + Np + " страници. Първия ден Иво прочете " + a + "/" + b + " от нея, а втория – " + f2[0] + "/" + f2[1] + " от нея. Колко страници остават?", Np - x1 - x2,
      ["Пресметни поотделно колко страници е прочел всеки ден.", "Първия ден: " + Np + " : " + b + (a === 1 ? "" : " · " + a) + " = " + pl(x1, "страница", "страници") + "."],
      "Прочетени са " + x1 + " + " + x2 + " = " + pl(x1 + x2, "страница", "страници") + ". Остават " + Np + " − " + (x1 + x2) + " = " + (Np - x1 - x2) + ".");
  });

  G("mathDecRound", function (rng) {
    var k = ri(rng, 1001, 99999); if (k % 10 === 0) k += ri(rng, 1, 9);
    var p = ri(rng, 0, 2), names = ["цели", "десети", "стотни"], div = Math.pow(10, 3 - p);
    var r = Math.floor((k + div / 2) / div), ans = r / Math.pow(10, p), x = k / 1000;
    var digit = Math.floor(k / Math.pow(10, 2 - p)) % 10;
    return num("Закръгли " + fmt(x) + " до " + names[p] + ".", ans,
      ["Гледай цифрата веднага след " + (p === 0 ? "десетичната запетая" : p === 1 ? "десетите" : "стотните") + ".", "Тази цифра е " + digit + ". " + (digit >= 5 ? "Тя е 5 или повече: увеличаваш с 1." : "Тя е по-малка от 5: не променяш.")],
      "Първата цифра, която махаме, е " + digit + ". Тя е " + (digit >= 5 ? "5 или повече, затова закръгляме нагоре" : "по-малка от 5, затова закръгляме надолу") + ": " + fmt(x) + " ≈ " + fmt(ans) + ".");
  });

  G("mathDecExpr", function (rng) {
    var mode = ri(rng, 0, 2), e, v, h, st, h2;
    if (mode === 0) {
      var a10 = ri(rng, 11, 49), b = ri(rng, 2, 9), d10 = ri(rng, 2, 9), q = ri(rng, 2, 9);
      while (a10 * b <= q * 10) a10 += 10;
      e = fmt(a10 / 10) + " · " + b + " − " + fmt(d10 * q / 10) + " : " + fmt(d10 / 10); v = round(a10 * b / 10 - q, 4);
      h = "Първо умножението и делението: " + fmt(a10 / 10) + " · " + b + " = " + fmt(a10 * b / 10) + "."; h2 = "Първо умножаваме: " + fmt(a10 / 10) + " · " + b + " = " + fmt(a10 * b / 10) + ", и делим: "; st = fmt(d10 * q / 10) + " : " + fmt(d10 / 10) + " = " + q + ". Накрая " + fmt(a10 * b / 10) + " − " + q;
    } else if (mode === 1) {
      var x = ri(rng, 11, 59), y = ri(rng, 11, 39), c = ri(rng, 2, 6);
      e = "(" + fmt(x / 10) + " + " + fmt(y / 10) + ") · " + c; v = round((x + y) * c / 10, 4);
      h = "Първо скобата: " + fmt(x / 10) + " + " + fmt(y / 10) + " = " + fmt((x + y) / 10) + "."; st = "После " + fmt((x + y) / 10) + " · " + c;
    } else {
      var m = pick(rng, [125, 175, 225, 250, 275, 325, 150]), k = ri(rng, 2, 4), A = ri(rng, Math.ceil(m * k / 100) + 1, 30);
      e = A + " − " + fmt(m / 100) + " · " + k; v = round(A - m * k / 100, 4);
      h = "Първо умножението: " + fmt(m / 100) + " · " + k + " = " + fmt(m * k / 100) + "."; st = "После " + A + " − " + fmt(m * k / 100);
    }
    return num("Пресметни: " + e, v, ["Ред: скоби, после умножение и деление, накрая събиране и изваждане.", h], (h2 || h + " ") + st + " = " + fmt(v) + ".");
  });

  G("mathFracToDec", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var d = pick(rng, [2, 4, 5, 8, 20, 25, 50]), n = ri(rng, 1, d - 1);
      while (gcd(n, d) !== 1) n = ri(rng, 1, d - 1);
      var mult = 100 / d === Math.floor(100 / d) ? 100 / d : 1000 / d, den = 100 / d === Math.floor(100 / d) ? 100 : 1000;
      return num("Запиши дробта " + n + "/" + d + " като десетична дроб.", n / d,
        ["Разшири дробта до знаменател " + den + ".", n + "/" + d + " = " + (n * mult) + "/" + den + "."],
        "Разширяваме с " + mult + ", за да стане знаменателят " + den + ": " + n + "/" + d + " = " + (n * mult) + "/" + den + " = " + fmt(n / d) + ".");
    }
    if (mode === 1) {
      var k = ri(rng, 2, 98); if (k % 10 === 0) k++;
      var right = fr(k, 100), wrong = [];
      if (gcd(k, 100) > 1) wrong.push(k + "/100");
      wrong = wrong.concat([fr(k, 10), fr(k, 1000), fr(k + 1, 100), fr(k, 50)]).filter(function (w) { return w.indexOf("/") > 0; });
      return choiceEx(rng, "Запиши " + fmt(k / 100) + " като несъкратима обикновена дроб.", right, distinctWrong(right, wrong),
        ["Две цифри след запетаята са стотни. Запиши дробта със знаменател 100 и я съкрати, ако може.", "Провери дали " + k + " и 100 имат общ делител, по-голям от 1."],
        "Двете цифри след запетаята са стотни: " + fmt(k / 100) + " = " + k + "/100. " + (gcd(k, 100) > 1 ? "Съкращаваме на " + gcd(k, 100) + ": " + right + "." : k + " и 100 нямат общ делител, по-голям от 1, затова дробта не се съкращава."));
    }
    var per = shuffle(rng, [3, 6, 7, 9, 11, 12, 15]), fin = shuffle(rng, [2, 4, 5, 8, 10, 20, 25]);
    function frac(dd) { var nn = ri(rng, 1, dd - 1); while (gcd(nn, dd) !== 1) nn = ri(rng, 1, dd - 1); return nn + "/" + dd; }
    var good = frac(per[0]);
    return choiceEx(rng, "Коя дроб се записва като безкрайна периодична десетична дроб?", good, [frac(fin[0]), frac(fin[1]), frac(fin[2])],
      ["Несъкратима дроб е крайна десетична, само ако знаменателят ѝ няма прости делители, различни от 2 и 5.", "Разложи знаменателите. Кой има делител 3, 7 или 11?"],
      "Дробта " + good + " е несъкратима, а знаменателят ѝ " + per[0] + " се дели на " + [3, 7, 11].filter(function (x) { return per[0] % x === 0; })[0] + ". Затова не може да се разшири до 10, 100, 1000… Другите знаменатели имат само прости делители 2 и 5.");
  });

  G("mathSVT", function (rng) {
    var mode = ri(rng, 0, 2), kind = ri(rng, 0, 2);
    var who = ["Пешеходец", "Колоездач", "Кола"][kind], v = [ri(rng, 3, 6), ri(rng, 12, 24), ri(rng, 5, 10) * 10][kind];
    var t = pick(rng, [0.5, 1.5, 2, 2.5, 3, 1.2, 0.4, 4]), s = round(v * t, 4);
    if (mode === 0) return num(who + " се движи със скорост " + v + " km/h. Колко километра ще измине за " + fmt(t) + " h?", s,
      ["Път = скорост · време.", "s = " + v + " · " + fmt(t) + "."], "s = " + v + " · " + fmt(t) + " = " + fmt(s) + " km.", "km");
    if (mode === 1) return num(who + " изминава " + fmt(s) + " km за " + fmt(t) + " h. Каква е скоростта в km/h?", v,
      ["Скорост = път : време.", "v = " + fmt(s) + " : " + fmt(t) + "."], "v = " + fmt(s) + " : " + fmt(t) + " = " + v + " km/h.", "km/h");
    return num(who + " се движи със скорост " + v + " km/h. За колко часа ще измине " + fmt(s) + " km?", t,
      ["Време = път : скорост.", "t = " + fmt(s) + " : " + v + "."], "t = " + fmt(s) + " : " + v + " = " + fmt(t) + " h.", "h");
  });

  G("mathLineChart", function (rng) {
    var days = ["понеделник", "вторник", "сряда", "четвъртък", "петък"], pool = [], i;
    for (i = 4; i <= 24; i++) pool.push(i);
    var T5 = shuffle(rng, pool).slice(0, 5), mode = ri(rng, 0, 2);
    if (mode === 2) {
      var sum = T5.reduce(function (a, b) { return a + b; }, 0);
      while (sum % 5 !== 0 || T5.slice(0, 4).indexOf(T5[4]) >= 0) { T5[4] = T5[4] % 24 + 1; sum = T5.reduce(function (a, b) { return a + b; }, 0); }
    }
    var list = days.map(function (d, j) { return d + " " + T5[j] + "°"; }).join(", ");
    var pre = "Температура по обяд: " + list + ". ";
    var mx = Math.max.apply(null, T5), mn = Math.min.apply(null, T5);
    if (mode === 0) return num(pre + "С колко градуса най-високата температура е по-голяма от най-ниската?", mx - mn,
      ["Намери най-високата и най-ниската температура.", "Най-висока: " + mx + "°, най-ниска: " + mn + "°."], "Най-високата температура е " + mx + "°, а най-ниската – " + mn + "°. Разликата е " + mx + " − " + mn + " = " + (mx - mn) + "°.", "°");
    if (mode === 1) {
      var hot = rng() < 0.5, target = hot ? mx : mn, day = days[T5.indexOf(target)];
      return choiceEx(rng, pre + "В кой ден е било най-" + (hot ? "топло" : "студено") + "?", day, shuffle(rng, days.filter(function (d) { return d !== day; })),
        ["Сравни числата.", "Търсиш най-" + (hot ? "голямото" : "малкото") + " число."], "От петте числа най-" + (hot ? "голямо" : "малко") + " е " + target + ", а то е температурата " + (day === "вторник" ? "във " : "в ") + day + ".");
    }
    var s5 = T5.reduce(function (a, b) { return a + b; }, 0);
    return num(pre + "Каква е средната температура за петте дни?", s5 / 5,
      ["Събери петте температури.", "Сборът е " + s5 + "°. Раздели го на 5."], "Средната температура е сборът, разделен на броя на дните. Сборът е " + s5 + "°, а дните са 5: " + s5 + " : 5 = " + (s5 / 5) + "°.", "°");
  });

  function unitWhy(L1, l, area) { var q = LEN_MM[L1] / LEN_MM[l], s = "1 " + L1 + " = " + q + " " + l; return area ? s + ", затова 1 " + L1 + "² = " + q + " · " + q + " = " + big(q * q) + " " + l + "². " : s + ". "; }
  G("mathUnitConv", function (rng) {
    var pairs = [["m", "cm"], ["cm", "mm"], ["km", "m"], ["dm", "cm"], ["m", "dm"], ["cm", "m"], ["m", "km"], ["mm", "cm"]];
    var area = rng() < 0.35, pr = area ? pick(rng, [["dm", "cm"], ["m", "dm"], ["m", "cm"], ["cm", "dm"]]) : pick(rng, pairs);
    var from = pr[0], to = pr[1], f = LEN_MM[from] / LEN_MM[to], value, res;
    if (area) f = f * f;
    if (f > 1) { var v10 = ri(rng, 11, 99); value = v10 / 10; res = round(v10 * f / 10, 6); }
    else { value = to === "km" ? ri(rng, 3, 99) * 50 : ri(rng, 2, 9) * pick(rng, [1, 10, 15, 25]); res = round(value * f, 6); }
    var sq = area ? "²" : "", toName = (area ? "квадратни " : "") + LEN_NAMES[to];
    var down = f > 1, L1 = down ? from : to, l1 = down ? to : from, q1 = LEN_MM[L1] / LEN_MM[l1];
    return num("Колко " + toName + " са " + fmt(value) + " " + from + sq + "?", res,
      ["1 " + L1 + sq + " = " + big(area ? q1 * q1 : q1) + " " + l1 + sq + ".",
        down ? "Отиваш към по-малка единица: умножаваш." : "Отиваш към по-голяма единица: делиш."],
      unitWhy(L1, l1, area) + (down ? "Минаваме към по-малка мярка, затова умножаваме: " + fmt(value) + " · " + big(round(f, 6)) : "Минаваме към по-голяма мярка, затова делим: " + fmt(value) + " : " + big(round(1 / f, 6))) + " = " + fmt(res) + " " + to + sq + ".", to + sq);
  });

  G("mathPerimQuad", function (rng) {
    var mode = ri(rng, 0, 4), a = ri(rng, 3, 25), b = ri(rng, 3, 25), c = ri(rng, 3, 20), d = ri(rng, 3, 20);
    if (mode === 0 && a === b) b++;
    if (mode === 0) return num("Успоредник има страни " + a + " cm и " + b + " cm. Колко сантиметра е обиколката му?", 2 * (a + b),
      ["Срещуположните страни на успоредника са равни.", "P = 2 · (" + a + " + " + b + ")."], "P = 2 · (" + a + " + " + b + ") = " + 2 * (a + b) + " cm.", "cm");
    if (mode === 1) return num("Ромб има страна " + a + " cm. Колко сантиметра е обиколката му?", 4 * a,
      ["Всички страни на ромба са равни.", "P = 4 · " + a + "."], "P = 4 · " + a + " = " + 4 * a + " cm.", "cm");
    if (mode === 2) {
      if (a === b) b++;
      c = Math.max(c, Math.floor(Math.abs(a - b) / 2) + 1);   // иначе такъв трапец няма
      return num("Равнобедрен трапец има основи " + a + " cm и " + b + " cm и бедро " + c + " cm. Колко сантиметра е обиколката му?", a + b + 2 * c,
        ["Бедрата на равнобедрения трапец са равни.", "P = " + a + " + " + b + " + 2 · " + c + "."], "P = " + a + " + " + b + " + " + 2 * c + " = " + (a + b + 2 * c) + " cm.", "cm");
    }
    if (mode === 3) return num("Обиколката на ромб е " + 4 * a + " cm. Колко сантиметра е страната му?", a,
      ["Ромбът има 4 равни страни.", "a = " + 4 * a + " : 4."], "a = " + 4 * a + " : 4 = " + a + " cm.", "cm");
    return num("Обиколката на успоредник е " + 2 * (a + b) + " cm, а едната му страна е " + a + " cm. Колко сантиметра е другата страна?", b,
      ["Половината от обиколката е сборът на две съседни страни.", 2 * (a + b) + " : 2 = " + (a + b) + "."], (a + b) + " − " + a + " = " + b + " cm.", "cm");
  });

  G("mathTrapezoid", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var d1 = 2 * ri(rng, 2, 12), d2 = ri(rng, 3, 20);
      return num("Ромб има диагонали " + d1 + " cm и " + d2 + " cm. Колко е лицето му?", d1 * d2 / 2,
        ["Лице на ромб = (диагонал · диагонал) : 2.", d1 + " · " + d2 + " = " + d1 * d2 + "."], "S = " + d1 + " · " + d2 + " : 2 = " + d1 * d2 / 2 + " cm².", "cm²");
    }
    if (mode === 1) {
      var a = ri(rng, 6, 20), b = ri(rng, 2, a - 1), h = ri(rng, 2, 12);
      if ((a + b) * h % 2) h++;
      return num("Трапец има основи " + a + " cm и " + b + " cm и височина " + h + " cm. Колко е лицето му?", (a + b) * h / 2,
        ["Лице на трапец = (основа + основа) · височина : 2.", "(" + a + " + " + b + ") · " + h + " = " + (a + b) * h + "."], "S = (" + a + " + " + b + ") · " + h + " : 2 = " + (a + b) * h / 2 + " cm².", "cm²");
    }
    var s = ri(rng, 3, 20), hh = ri(rng, 2, 15);
    return num("Успоредник има страна " + s + " cm и височина към нея " + hh + " cm. Колко е лицето му?", s * hh,
      ["Лице на успоредник = страна · височина към нея.", "S = " + s + " · " + hh + "."], "S = " + s + " · " + hh + " = " + s * hh + " cm².", "cm²");
  });

  G("mathFindSide", function (rng) {
    var mode = ri(rng, 0, 3), a = ri(rng, 3, 15), b = ri(rng, 2, 15);
    if (mode === 0) return num("Лицето на правоъгълник е " + a * b + " cm², а едната му страна е " + a + " cm. Колко сантиметра е другата страна?", b,
      ["S = a · b, значи b = S : a.", "b = " + a * b + " : " + a + "."], "b = " + a * b + " : " + a + " = " + b + " cm.", "cm");
    if (mode === 1) {
      if (a * b % 2) a++;
      return num("Лицето на триъгълник е " + a * b / 2 + " cm², а една от страните му е " + a + " cm. Колко сантиметра е височината към тази страна?", b,
        ["S = a · h : 2, значи h = 2 · S : a.", "2 · " + a * b / 2 + " = " + a * b + "."], "h = " + a * b + " : " + a + " = " + b + " cm.", "cm");
    }
    if (mode === 2) return num("Обиколката на правоъгълник е " + 2 * (a + b) + " cm, а едната му страна е " + a + " cm. Колко сантиметра е другата страна?", b,
      ["Половината от обиколката е сборът на дължината и ширината.", 2 * (a + b) + " : 2 = " + (a + b) + "."], (a + b) + " − " + a + " = " + b + " cm.", "cm");
    return num("Лицето на успоредник е " + a * b + " cm², а една от страните му е " + a + " cm. Колко сантиметра е височината към тази страна?", b,
      ["S = a · h, значи h = S : a.", "h = " + a * b + " : " + a + "."], "h = " + a * b + " : " + a + " = " + b + " cm.", "cm");
  });

  G("mathBoxEdges", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 2, 15), b = ri(rng, 2, 15), c = ri(rng, 2, 15);
    if (mode === 0) return num("Правоъгълен паралелепипед има измерения " + a + " cm, " + b + " cm и " + c + " cm. Колко сантиметра е сборът от дължините на всичките му ръбове?", 4 * (a + b + c),
      ["Паралелепипедът има 12 ръба: по 4 от всяко измерение.", "4 · (" + a + " + " + b + " + " + c + ")."], "4 · " + (a + b + c) + " = " + 4 * (a + b + c) + " cm.", "cm");
    if (mode === 1) return num("Куб има ръб " + a + " cm. Колко сантиметра е сборът от дължините на всичките му ръбове?", 12 * a,
      ["Кубът има 12 равни ръба.", "12 · " + a + "."], "12 · " + a + " = " + 12 * a + " cm.", "cm");
    return num("Сборът от дължините на всички ръбове на куб е " + 12 * a + " cm. Колко сантиметра е ръбът му?", a,
      ["Кубът има 12 равни ръба.", 12 * a + " : 12 = ?"], 12 * a + " : 12 = " + a + " cm.", "cm");
  });

  G("mathSurface", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 2, 12), b = ri(rng, 2, 12), c = ri(rng, 2, 12);
    if (mode === 0) return num("Куб има ръб " + a + " cm. Колко е лицето на повърхнината му?", 6 * a * a,
      ["Кубът има 6 стени – еднакви квадрати.", "Една стена: " + a + " · " + a + " = " + a * a + " cm²."], "S = 6 · " + a * a + " = " + 6 * a * a + " cm².", "cm²");
    if (mode === 1) {
      var s = 2 * (a * b + b * c + a * c);
      return num("Правоъгълен паралелепипед има измерения " + a + " cm, " + b + " cm и " + c + " cm. Колко е лицето на повърхнината му?", s,
        ["Стените са три двойки еднакви правоъгълници.", "S = 2 · (" + a + " · " + b + " + " + b + " · " + c + " + " + a + " · " + c + ")."], "S = 2 · (" + a * b + " + " + b * c + " + " + a * c + ") = " + s + " cm².", "cm²");
    }
    return num("Лицето на повърхнината на куб е " + 6 * a * a + " cm². Колко сантиметра е ръбът му?", a,
      ["Първо намери лицето на една стена: раздели на 6.", 6 * a * a + " : 6 = " + a * a + ". Кое число по себе си дава " + a * a + "?"], "Една стена е " + a * a + " cm², а " + a + " · " + a + " = " + a * a + ". Ръбът е " + a + " cm.", "cm");
  });

  /* --- умения за 5. клас --- */
  add({
    id: "math.g5.primes", unitId: "math.g5.divisibility", grade: 5, title: "Прости и съставни числа",
    summary: "Различаваш прости и съставни числа и разлагаш число на прости множители.", prereqs: ["math.multidigit.divisibility"],
    lesson: [
      { type: "text", html: "<p><b>Просто</b> е число, което има точно два делителя: 1 и себе си (2, 3, 5, 7, 11, 13, …). <b>Съставно</b> е число с повече от два делителя (4, 6, 8, 9, …). Числото 1 не е нито просто, нито съставно.</p>" },
      { type: "example", html: "<p>Разлагане на 60: 60 : 2 = 30, 30 : 2 = 15, 15 : 3 = 5, 5 : 5 = 1. Значи 60 = 2 · 2 · 3 · 5.</p>" },
      { type: "tip", html: "<p>Дели последователно на 2, 3, 5, 7, … докато стигнеш до 1. Всички множители накрая трябва да са прости.</p>" }
    ],
    exercises: [
      MR("Кои числа са прости?", ["2", "9", "17", "21", "29"], [0, 2, 4], ["Прости са числата само с два делителя.", "9 = 3 · 3, 21 = 3 · 7."], "17 и 29 се делят само на 1 и на себе си. И 2 е просто – единственото четно просто число. Нечетните 9 = 3 · 3 и 21 = 3 · 7 имат и други делители."),
      CR("Числото 1 е:", ["нито просто, нито съставно", "просто", "съставно", "и просто, и съставно"], 0, ["Колко делителя има 1?", "Простото число има точно два делителя."], "Простото число има точно два делителя, а съставното – повече от два. Числото 1 се дели само на 1, тоест има един делител, и не отговаря на нито едно от двете."),
      CR("Как се разлага 36 на прости множители?", ["2 · 2 · 3 · 3", "4 · 9", "6 · 6", "2 · 3 · 6"], 0, ["4, 6 и 9 не са прости.", "36 : 2 = 18, 18 : 2 = 9, 9 : 3 = 3."], "36 = 2 · 2 · 3 · 3."),
      N("Кой е най-малкият прост делител на 91?", 7, ["91 не се дели на 2, 3 и 5.", "Опитай със следващото просто число след 5."], "91 = 7 · 13. Най-малкият прост делител е 7."),
      N("Колко прости числа има между 10 и 20?", 4, ["Провери 11, 12, …, 19.", "Четните числа не са прости."], "Простите са 11, 13, 17 и 19 – 4 числа."),
      CR("Кое число е съставно?", ["51", "53", "59", "61"], 0, ["Провери делимост на 3: сбор от цифрите.", "5 + 1 = 6 се дели на 3."], "51 = 3 · 17, значи е съставно.")
    ],
    generator: "mathPrimeFactor"
  });

  add({
    id: "math.g5.mixed-numbers", unitId: "math.g5.fractions", grade: 5, title: "Неправилни дроби и смесени числа",
    summary: "Превръщаш неправилна дроб в смесено число и обратно.", prereqs: ["math.fractions.intro", "math.arith.division-remainder"],
    lesson: [
      { type: "text", html: "<p>Дроб, в която числителят е по-голям от знаменателя или равен на него, е <b>неправилна</b> (7/3, 5/5). Тя може да се запише като <b>смесено число</b>: цяла част и правилна дроб. Пишем 2 1/3 и четем „две цяло и една трета“.</p>" },
      { type: "example", html: "<p>7/3: 7 : 3 = 2 (остатък 1). Значи 7/3 = 2 1/3.</p><p>Обратно: 2 1/3 = (2 · 3 + 1)/3 = 7/3.</p>" },
      { type: "tip", html: "<p>Частното е цялата част, остатъкът е новият числител, а знаменателят не се променя.</p>" }
    ],
    exercises: [
      CR("Запиши 11/4 като смесено число.", ["2 3/4", "3 1/4", "2 1/4", "11 1/4"], 0, ["11 : 4 = ?", "11 : 4 = 2 (остатък 3)."], "11 : 4 = 2 (остатък 3): 2 цели и още 3 четвъртини. Проверка: 2 · 4 + 3 = 11. А 3 1/4 е 13/4 – повече от 11/4."),
      N("Запиши 3 2/5 като неправилна дроб със знаменател 5. Колко е числителят?", 17, ["3 · 5 + 2 = ?", "Знаменателят остава 5."], "3 · 5 + 2 = 17, значи 3 2/5 = 17/5."),
      MR("Кои дроби са неправилни?", ["9/4", "3/8", "6/6", "1/2"], [0, 2], ["Неправилна е, когато числителят е поне колкото знаменателя.", "Сравни числителя и знаменателя. Не забравяй случая, когато са равни."], "В 9/4 числителят е по-голям от знаменателя, а в 6/6 е равен на него – и двата случая са неправилни дроби. 1/2 и 3/8 са по-малки от 1, затова са правилни."),
      N("Колко цели има в 23/5?", 4, ["23 : 5 = ?", "Кое е най-голямото кратно на 5, което не надминава 23?"], "23/5 = 4 3/5, значи има 4 цели."),
      CR("Кое смесено число е равно на 15/2?", ["7 1/2", "7 1/5", "5 1/2", "15 1/2"], 0, ["15 : 2 = 7 (остатък 1).", "Знаменателят е 2."], "Частното 7 е цялата част, остатъкът 1 е числителят, а знаменателят остава 2. Проверка: 7 · 2 + 1 = 15. При 7 1/5 знаменателят е сменен."),
      N("Запиши 4 1/3 като неправилна дроб със знаменател 3. Колко е числителят?", 13, ["4 · 3 + 1 = ?", "Знаменателят е 3."], "4 · 3 + 1 = 13, значи 4 1/3 = 13/3.")
    ],
    generator: "mathMixed"
  });

  add({
    id: "math.g5.fraction-expressions", unitId: "math.g5.fractions", grade: 5, title: "Изрази с обикновени дроби",
    summary: "Пресмяташ изрази с до четири действия с обикновени дроби.", prereqs: ["math.fractions.add-sub", "math.fractions.multiply-divide"],
    lesson: [
      { type: "text", html: "<p>Редът на действията е същият като при естествените числа: първо <b>скобите</b>, после <b>умножение и деление</b> (отляво надясно), накрая <b>събиране и изваждане</b>.</p>" },
      { type: "example", html: "<p>1/2 + 1/3 · 3/4 = 1/2 + 1/4 = 2/4 + 1/4 = 3/4.</p>" },
      { type: "tip", html: "<p>Делението на дроб е умножение по обратната ѝ дроб: a/b : c/d = a/b · d/c. Съкращавай рано – числата остават малки.</p>" }
    ],
    exercises: [
      CR("Пресметни: 1/2 + 1/4 · 2/3", ["2/3", "1/2", "1/3", "5/6"], 0, ["Първо умножението: 1/4 · 2/3 = 2/12 = 1/6.", "1/2 + 1/6 = 3/6 + 1/6."], "1/4 · 2/3 = 1/6; 1/2 + 1/6 = 4/6 = 2/3."),
      CR("Пресметни: (3/4 − 1/4) : 1/2", ["1", "1/4", "1/2", "2"], 0, ["Първо скобата: 3/4 − 1/4 = 1/2.", "1/2 : 1/2 = ?"], "(3/4 − 1/4) : 1/2 = 1/2 : 1/2 = 1."),
      CR("Кое действие се извършва първо в 2/3 − 1/3 : 2/5?", ["делението", "изваждането", "отляво надясно – изваждането", "няма значение"], 0, ["Спомни си реда на действията, когато няма скоби.", "Умножението и делението са преди събирането и изваждането."], "Първо делението 1/3 : 2/5, после изваждането."),
      CR("Пресметни: 2/3 · 3/4 + 1/2", ["1", "5/6", "3/4", "7/12"], 0, ["2/3 · 3/4 = 6/12 = 1/2.", "1/2 + 1/2 = ?"], "2/3 · 3/4 = 1/2; 1/2 + 1/2 = 1."),
      N("Пресметни 3/5 : 3/10. Отговорът е цяло число.", 2, ["Деление: умножи по обратната дроб 10/3.", "3/5 · 10/3 = 30/15."], "3/5 : 3/10 = 3/5 · 10/3 = 2."),
      N("Пресметни (1/2 + 1/3) · 6.", 5, ["1/2 + 1/3 = 5/6.", "5/6 · 6 = ?"], "(1/2 + 1/3) · 6 = 5/6 · 6 = 5.")
    ],
    generator: "mathFracExpr"
  });

  add({
    id: "math.g5.fraction-problems", unitId: "math.g5.fractions", grade: 5, title: "Задачи с обикновени дроби",
    summary: "Решаваш задачи от ежедневието с обикновени дроби.", prereqs: ["math.fractions.of-number", "math.fractions.add-sub"],
    lesson: [
      { type: "text", html: "<p>Част от число: a/b от N = N : b · a. Ако знаеш колко е частта, намираш цялото: цяло = част : a · b.</p>" },
      { type: "example", html: "<p>Изминали сме 2/5 от пътя. Остават 3/5, а това са 30 km. Тогава 1/5 е 30 : 3 = 10 km, а целият път е 10 · 5 = 50 km.</p>" },
      { type: "tip", html: "<p>Цялото е 1 (или b/b). Ако е изразходвана част, остава 1 минус тази част.</p>" }
    ],
    exercises: [
      N("В клас има 28 ученици. 3/7 от тях са момчета. Колко са момичетата?", 16, ["Момчета: 28 : 7 · 3 = 12.", "28 − 12 = ?"], "Момчетата са 12, а момичетата – 28 − 12 = 16."),
      N("Иван похарчи 2/5 от парите си и му останаха 18 евро. Колко евро имаше?", 30, ["Останали са 3/5 от парите.", "1/5 е 18 : 3 = 6 евро."], "1/5 = 6 евро, цялата сума е 6 · 5 = 30 евро.", "евро"),
      CR("Първия ден Ана прочете 1/3 от книга, а втория – 1/4. Каква част от книгата остава?", ["5/12", "7/12", "2/7", "1/12"], 0, ["Прочетено: 1/3 + 1/4 = 7/12.", "1 − 7/12 = ?"], "Остават 1 − 7/12 = 5/12 от книгата."),
      N("Колко минути са 3/4 от часа?", 45, ["1 час = 60 минути.", "60 : 4 · 3 = ?"], "60 : 4 · 3 = 45 минути.", "min"),
      N("Градина има лице 120 m². 5/8 от нея е засята с домати. Колко квадратни метра са доматите?", 75, ["120 : 8 = 15.", "15 · 5 = ?"], "120 : 8 · 5 = 75 m².", "m²"),
      CR("Торта е нарязана на 8 равни парчета. Изядени са 3. Каква част остава?", ["5/8", "3/8", "3/5", "1/8"], 0, ["Остават 8 − 3 = 5 парчета.", "Всяко парче е 1/8."], "Цялата торта е 8/8. Махаме изяденото: 8/8 − 3/8 = 5/8. Дробта 3/8 е изядената част, а в 3/5 знаменателят не е броят на всички парчета.")
    ],
    generator: "mathFracWhole"
  });

  add({
    id: "math.g5.decimal-round", unitId: "math.g5.decimals", grade: 5, title: "Закръгляване на десетични дроби",
    summary: "Закръгляш десетични дроби до цели, десети и стотни.", prereqs: ["math.decimals.intro", "math.numbers.rounding"],
    lesson: [
      { type: "text", html: "<p>Закръгляме до определен разред. Гледаме <b>следващата цифра</b> вдясно: ако е 0–4, разредът не се променя; ако е 5–9, увеличаваме го с 1. Цифрите след разреда отпадат.</p>" },
      { type: "example", html: "<p>3,467 до десети: след 4 е 6 → 3,5.<br>3,467 до стотни: след 6 е 7 → 3,47.<br>3,467 до цели: след 3 е 4 → 3.</p>" },
      { type: "tip", html: "<p>Внимавай при 9: 2,96 до десети е 3,0 (пишем 3).</p>" }
    ],
    exercises: [
      N("Закръгли 4,28 до десети.", 4.3, ["Гледай цифрата на стотните: 8.", "8 ≥ 5, увеличи десетите с 1."], "4,28 ≈ 4,3."),
      N("Закръгли 12,743 до стотни.", 12.74, ["Гледай цифрата на хилядните: 3.", "3 &lt; 5, стотните остават."], "12,743 ≈ 12,74."),
      N("Закръгли 7,5 до цели.", 8, ["Гледай цифрата на десетите: 5.", "При 5 увеличаваш."], "7,5 е точно по средата между 7 и 8. По правилото при цифра 5 закръгляме нагоре. Числото 7,4 щеше да стане 7."),
      CR("Колко е 2,96 закръглено до десети?", ["3", "2,9", "2,10", "3,1"], 0, ["След 9 е 6 → десетите стават 10.", "2,9 + 0,1 = 3,0."], "2,96 ≈ 3,0 = 3."),
      CR("Кое число, закръглено до цели, дава 5?", ["4,61", "5,51", "4,49", "5,7"], 0, ["Закръгли всяко до цели.", "Гледай десетите: 5 или повече → нагоре, по-малко → надолу."], "4,61 има 6 десети, затова отива нагоре към 5. При 4,49 гледаме само десетите – те са 4, затова отива надолу към 4. А 5,51 и 5,7 стават 6."),
      N("Хляб струва 1,349 евро на касовия бон. Колко е цената, закръглена до стотни?", 1.35, ["Гледай хилядните: 9.", "9 ≥ 5, стотните стават 5."], "1,349 ≈ 1,35 евро.", "евро")
    ],
    generator: "mathDecRound"
  });

  add({
    id: "math.g5.decimal-expressions", unitId: "math.g5.decimals", grade: 5, title: "Изрази с десетични дроби",
    summary: "Пресмяташ изрази с до четири действия с десетични дроби.", prereqs: ["math.decimals.multiply-divide"],
    lesson: [
      { type: "text", html: "<p>Редът е същият: <b>скоби</b>, после <b>умножение и деление</b>, накрая <b>събиране и изваждане</b>. При събиране подреждаме запетая под запетая.</p>" },
      { type: "example", html: "<p>2,5 · 4 − 1,2 : 0,3 = 10 − 4 = 6.</p>" },
      { type: "tip", html: "<p>При деление на десетична дроб премести запетаята и в двете числа: 1,2 : 0,3 = 12 : 3.</p>" }
    ],
    exercises: [
      N("Пресметни: 0,5 · 8 + 1,6", 5.6, ["Първо умножението: 0,5 · 8 = 4.", "4 + 1,6 = ?"], "0,5 · 8 + 1,6 = 4 + 1,6 = 5,6."),
      N("Пресметни: (2,4 + 1,6) · 0,5", 2, ["Първо скобата: 2,4 + 1,6 = 4.", "4 · 0,5 = ?"], "(2,4 + 1,6) · 0,5 = 4 · 0,5 = 2."),
      N("Пресметни: 10 − 3,6 : 1,2", 7, ["Първо делението: 3,6 : 1,2 = 36 : 12.", "10 − 3 = ?"], "3,6 : 1,2 = 3; 10 − 3 = 7."),
      CR("Колко е 0,2 · 0,3?", ["0,06", "0,6", "0,5", "6"], 0, ["2 · 3 = 6.", "Общо два знака след запетаята."], "0,2 · 0,3 = 0,06."),
      CR("Колко е 4,5 : 0,9?", ["5", "0,5", "50", "4,05"], 0, ["Премести запетаята: 45 : 9.", "Колко пъти по 9 има в 45?"], "4,5 : 0,9 = 45 : 9 = 5."),
      N("Тетрадка струва 1,25 евро, а химикалка – 0,80 евро. Колко евро струват 4 тетрадки и 2 химикалки?", 6.6, ["4 · 1,25 = 5.", "2 · 0,80 = 1,6."], "5 + 1,6 = 6,6 евро.", "евро")
    ],
    generator: "mathDecExpr"
  });

  add({
    id: "math.g5.fraction-decimal", unitId: "math.g5.decimals", grade: 5, title: "Обикновена и десетична дроб",
    summary: "Превръщаш обикновена дроб в десетична и обратно; познаваш периодичната дроб.", prereqs: ["math.decimals.multiply-divide", "math.fractions.equivalent"],
    lesson: [
      { type: "text", html: "<p>Десетичната дроб е дроб със знаменател 10, 100, 1000, … : 0,35 = 35/100 = 7/20.</p><p>Обикновената дроб превръщаш в десетична, като разделиш числителя на знаменателя или като я разшириш до знаменател 10, 100, 1000.</p>" },
      { type: "example", html: "<p>3/4 = 75/100 = 0,75.<br>1/3 = 1 : 3 = 0,333… = 0,(3) – <b>безкрайна периодична</b> дроб. Цифрата 3 се повтаря.</p>" },
      { type: "tip", html: "<p>Несъкратима дроб е крайна десетична, само ако знаменателят ѝ се разлага само на двойки и петици.</p>" }
    ],
    exercises: [
      N("Запиши 3/5 като десетична дроб.", 0.6, ["Разшири до знаменател 10.", "3/5 = 6/10."], "3/5 = 6/10 = 0,6."),
      CR("Запиши 0,25 като несъкратима обикновена дроб.", ["1/4", "25/100", "2/5", "1/25"], 0, ["0,25 = 25/100.", "Съкрати на 25."], "0,25 = 25/100 = 1/4."),
      CR("Колко е 2/3 като десетична дроб?", ["0,(6)", "0,23", "0,6", "1,5"], 0, ["Раздели 2 на 3.", "2 : 3 = 0,666…"], "2/3 = 0,666… = 0,(6)."),
      MR("Кои дроби са крайни десетични?", ["7/8", "1/6", "3/20", "2/7"], [0, 2], ["Разложи знаменателите.", "8 = 2 · 2 · 2, 20 = 2 · 2 · 5; 6 и 7 имат други делители."], "Крайни са 7/8 = 0,875 и 3/20 = 0,15."),
      N("Запиши 7/25 като десетична дроб.", 0.28, ["Разшири до знаменател 100.", "7/25 = 28/100."], "7/25 = 28/100 = 0,28."),
      CR("Кое е по-голямо: 0,4 или 3/8?", ["0,4", "3/8", "равни са", "не може да се сравни"], 0, ["3/8 = 0,375.", "Сравни 0,400 и 0,375."], "3/8 = 0,375 &lt; 0,4, значи 0,4 е по-голямо.")
    ],
    generator: "mathFracToDec"
  });

  add({
    id: "math.g5.motion-problems", unitId: "math.g5.decimals", grade: 5, title: "Задачи за движение",
    summary: "Решаваш задачи за път, скорост и време с дробни числа.", prereqs: ["math.decimals.multiply-divide"],
    lesson: [
      { type: "text", html: "<p>Път (s), скорост (v) и време (t) са свързани така:</p><ul><li>s = v · t</li><li>v = s : t</li><li>t = s : v</li></ul>" },
      { type: "example", html: "<p>Кола се движи с 80 km/h за 2,5 h. Пътят е 80 · 2,5 = 200 km.</p>" },
      { type: "tip", html: "<p>Единиците трябва да си пасват: km/h върви с km и часове. Половин час е 0,5 h, а 15 минути са 0,25 h.</p>" }
    ],
    exercises: [
      N("Колоездач се движи с 18 km/h. Колко километра ще измине за 1,5 h?", 27, ["s = v · t.", "18 · 1,5 = ?"], "s = 18 · 1,5 = 27 km.", "km"),
      N("Влак изминава 210 km за 3 h. Каква е скоростта му в km/h?", 70, ["v = s : t.", "210 : 3 = ?"], "v = 210 : 3 = 70 km/h.", "km/h"),
      N("Пешеходец върви с 5 km/h. За колко часа ще измине 12,5 km?", 2.5, ["t = s : v.", "12,5 : 5 = ?"], "t = 12,5 : 5 = 2,5 h.", "h"),
      CR("Колко часа са 30 минути?", ["0,5 h", "0,3 h", "3 h", "0,03 h"], 0, ["1 час = 60 минути.", "30 е половината от 60."], "Часът има 60 минути, затова 30 : 60 = 1/2 = 0,5 h. А 0,3 h са 0,3 · 60 = 18 минути. Часът не се дели на 100 минути."),
      N("Кола се движи с 60 km/h. Колко километра ще измине за 15 минути?", 15, ["15 минути = 0,25 h.", "60 · 0,25 = ?"], "60 · 0,25 = 15 km.", "km"),
      CR("Кое е по-бързо: 15 km за 0,5 h или 40 km за 2 h?", ["15 km за 0,5 h", "40 km за 2 h", "еднакво бързо", "не може да се сравни"], 0, ["Пресметни скоростите.", "15 : 0,5 = 30 km/h; 40 : 2 = 20 km/h."], "30 km/h е повече от 20 km/h.")
    ],
    generator: "mathSVT"
  });

  add({
    id: "math.g5.data-diagrams", unitId: "math.g5.decimals", grade: 5, title: "Таблици и диаграми",
    summary: "Четеш и тълкуваш линейни, блокови и кръгови диаграми.", prereqs: ["math.graphs.charts", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p>Данните се показват по различни начини:</p><ul><li><b>Блокова (стълбова)</b> диаграма – сравнява количества.</li><li><b>Линейна</b> диаграма – показва промяна във времето.</li><li><b>Кръгова</b> диаграма – показва части от цялото (често в проценти).</li></ul>" },
      { type: "example", html: "<table><tr><th>Ден</th><th>Пн</th><th>Вт</th><th>Ср</th></tr><tr><td>Температура</td><td>12°</td><td>15°</td><td>9°</td></tr></table><p>На линейна диаграма точките са свързани. Най-високо е във вторник, а разликата между най-високата и най-ниската температура е 15 − 9 = 6°.</p>" },
      { type: "tip", html: "<p>При кръгова диаграма всички части заедно са 100%.</p>" }
    ],
    exercises: [
      N("Температура по обяд: понеделник 12°, вторник 15°, сряда 9°, четвъртък 14°, петък 10°. С колко градуса най-високата е по-голяма от най-ниската?", 6, ["Най-висока: 15°.", "Най-ниска: 9°."], "15 − 9 = 6°.", "°"),
      CR("Коя диаграма е най-подходяща, за да покажеш как се мени температурата през седмицата?", ["линейна", "кръгова", "никоя", "само таблица"], 0, ["Търсиш промяна във времето.", "Свързани точки показват промяната."], "Линейната диаграма показва промяна във времето."),
      N("Кръгова диаграма: 40% от учениците обичат футбол, 25% – баскетбол, а останалите – волейбол. Колко процента обичат волейбол?", 35, ["Целият кръг е 100%.", "100 − 40 − 25 = ?"], "100 − 40 − 25 = 35%.", "%"),
      N("В клас има 20 ученици. На кръгова диаграма 25% от тях ходят пеша до училище. Колко ученици ходят пеша?", 5, ["25% е една четвърт.", "20 : 4 = ?"], "25% = 1/4 от кръга, значи и 1/4 от учениците: 20 : 4 = 5. Числото 25 показва процентите, а не броя на децата."),
      CR("Кръгова диаграма: половината кръг е „футбол“. Колко процента е това?", ["50%", "25%", "100%", "180%"], 0, ["Целият кръг е 100%.", "Половината от 100."], "Целият кръг е 100%, затова половината е 100 : 2 = 50%. 25% би било четвърт кръг, а повече от 100% няма как да е част от кръга."),
      N("Продадени сладоледи: понеделник 30, вторник 45, сряда 25, четвъртък 50, петък 40. Колко е средно на ден?", 38, ["Събери петте числа: 190.", "190 : 5 = ?"], "190 : 5 = 38 сладоледа на ден.")
    ],
    generator: "mathLineChart"
  });

  add({
    id: "math.g5.perpendicular", unitId: "math.g5.geometry", grade: 5, title: "Перпендикулярни прави. Разстояние",
    summary: "Намираш разстояние между две точки, от точка до права и между успоредни прави.", prereqs: ["math.g4.degrees"],
    lesson: [
      { type: "text", html: "<p>Две прави са <b>перпендикулярни</b> (a ⊥ b), ако сключват прав ъгъл (90°). Две прави в равнината, които не се пресичат, са <b>успоредни</b> (a ∥ b).</p>" },
      { type: "text", html: "<ul><li><b>Разстояние между две точки</b> – дължината на отсечката между тях.</li><li><b>Разстояние от точка до права</b> – дължината на перпендикуляра от точката до правата. Той е най-късата отсечка.</li><li><b>Разстояние между успоредни прави</b> – дължината на общ перпендикуляр.</li></ul>" },
      { type: "tip", html: "<p>Перпендикуляр чертаеш с триъгълник – по правия му ъгъл.</p>" }
    ],
    exercises: [
      CR("Каква е мярката на ъгъла между две перпендикулярни прави?", ["90°", "180°", "45°", "60°"], 0, ["Перпендикулярните прави сключват прав ъгъл.", "Изправеният ъгъл е 180°, а правият е половината от него."], "Перпендикулярните прави сключват ъгъл 90°."),
      CR("От точка M до правата a са начертани отсечки с дължини 5 cm, 3 cm, 4 cm и 6 cm. Едната е перпендикуляр. Колко е разстоянието от M до a?", ["3 cm", "4 cm", "5 cm", "6 cm"], 0, ["Перпендикулярът е най-късата отсечка.", "Коя дължина е най-малка?"], "Разстоянието от точка до права се мери по перпендикуляра, а той е най-късата отсечка – тук 3 cm. Другите три отсечки са наклонени, затова са по-дълги."),
      MR("Кои твърдения са верни?", ["Перпендикулярът е най-късата отсечка от точка до права.", "Успоредните прави се пресичат.", "Ако a ⊥ b и c ⊥ b, то a ∥ c.", "Две перпендикулярни прави сключват ъгъл 45°."], [0, 2], ["Две прави, перпендикулярни на една и съща права, са успоредни.", "Успоредните прави не се пресичат."], "Верни са: перпендикулярът е най-късата отсечка; две прави, перпендикулярни на една права, са успоредни."),
      N("Правите a и b са успоредни. Правата c е перпендикулярна на a. Колко градуса е ъгълът между c и b?", 90, ["Ако права е перпендикулярна на едната от две успоредни прави, тя е перпендикулярна и на другата.", "Перпендикулярните прави сключват прав ъгъл."], "Правите a и b имат една и съща посока, затова c ги пресича под един и същ ъгъл. С a той е 90°, значи и с b е 90°.", "°"),
      CR("Кой знак означава „перпендикулярни“?", ["⊥", "∥", "=", "∠"], 0, ["∥ означава „успоредни“.", "∠ означава „ъгъл“."], "Знакът ⊥ прилича на две прави, които се срещат под прав ъгъл: a ⊥ b. Знакът ∥ прилича на две успоредни линии, а ∠ – на ъгъл."),
      N("Точка A е на 7 cm от правата a. Точка B е от другата страна на правата, на 4 cm от нея. AB е перпендикулярна на a. Колко сантиметра е AB?", 11, ["A и B са от двете страни на правата.", "7 + 4 = ?"], "AB = 7 + 4 = 11 cm.", "cm"),
      N("Правите a и b са успоредни. Точка M от a е на 6 cm от b. На колко сантиметра от b е друга точка N от a?", 6, ["Разстоянието между успоредни прави е навсякъде едно и също.", "Не зависи от това коя точка избираш."], "Успоредните прави нито се приближават, нито се раздалечават. Затова и N е на 6 cm от b, където и да е на правата a.", "cm"),
      CR("Какво е разстоянието между две успоредни прави?", ["дължината на общ перпендикуляр", "дължината на коя да е отсечка между тях", "ъгълът между тях", "те нямат разстояние"], 0, ["Търсим най-късата отсечка между правите.", "Тя е перпендикулярна и на двете прави."], "Разстоянието е най-късата отсечка между правите, а тя е перпендикулярна и на двете. Наклонените отсечки са по-дълги и дължините им са различни, затова не стават за мярка."),
      N("Точките A и B са от една страна на правата a. A е на 9 cm от a, а B – на 4 cm. AB е перпендикулярна на a. Колко сантиметра е AB?", 5, ["Двете точки са от една страна на правата.", "9 − 4 = ?"], "AB = 9 − 4 = 5 cm.", "cm"),
      CR("Две прави в равнината не се пресичат. Какви са те?", ["успоредни", "перпендикулярни", "пресичат се под прав ъгъл", "пресичат се под 45°"], 0, ["Перпендикулярните прави се пресичат.", "Знакът е ∥."], "Те са като двете релси на прав път: колкото и да ги продължаваш, не се срещат. Перпендикулярните прави се пресичат – под ъгъл 90°.")
    ]
  });

  add({
    id: "math.g5.triangles-quads", unitId: "math.g5.geometry", grade: 5, title: "Триъгълници и четириъгълници",
    summary: "Различаваш видовете триъгълници и четириъгълници и техните елементи.", prereqs: ["math.g3.triangle-angles", "math.g5.perpendicular"],
    lesson: [
      { type: "text", html: "<p><b>Триъгълници</b> по ъгли: остроъгълен (всички ъгли са остри), правоъгълен (един прав ъгъл), тъпоъгълен (един тъп ъгъл). По страни: разностранен, равнобедрен (две равни страни), равностранен (три равни страни).</p>" },
      { type: "text", html: "<p><b>Четириъгълници</b>: <b>успоредник</b> – срещуположните страни са успоредни; <b>правоъгълник</b> – успоредник с прави ъгли; <b>ромб</b> – успоредник с равни страни; <b>квадрат</b> – и правоъгълник, и ромб; <b>трапец</b> – само две страни са успоредни (основи), другите две са бедра.</p>" },
      { type: "tip", html: "<p><b>Височина</b> е перпендикулярът от връх до срещуположната страна (или до правата, на която тя лежи).</p>" }
    ],
    exercises: [
      CR("Триъгълник има ъгли 30°, 60° и 90°. Какъв е той?", ["правоъгълен", "остроъгълен", "тъпоъгълен", "равностранен"], 0, ["Има ли прав ъгъл?", "Колко градуса е правият ъгъл?"], "Има прав ъгъл, значи е правоъгълен."),
      CR("Триъгълник има страни 5 cm, 5 cm и 7 cm. Какъв е той по страни?", ["равнобедрен", "равностранен", "разностранен", "правоъгълен"], 0, ["Има ли равни страни?", "Две страни са по 5 cm."], "Две равни страни – равнобедрен."),
      MR("Кои фигури са успоредници?", ["квадрат", "ромб", "трапец", "правоъгълник"], [0, 1, 3], ["Успоредникът има две двойки успоредни страни.", "Трапецът има само една двойка."], "Квадратът, ромбът и правоъгълникът са успоредници; трапецът не е."),
      CR("Как се казват успоредните страни на трапеца?", ["основи", "бедра", "диагонали", "височини"], 0, ["Неуспоредните са бедрата.", "На тях „стои“ трапецът."], "Трапецът има точно две успоредни страни и те се казват основи. Другите две са бедра. Диагоналите не са страни – те свързват срещуположни върхове."),
      N("Колко остри ъгъла има всеки правоъгълен триъгълник?", 2, ["Сборът на ъглите в триъгълник е 180°.", "Единият е 90°, другите два заедно са 90°."], "Другите два ъгъла заедно са 90°, значи и двата са остри: 2 остри ъгъла."),
      CR("Кое твърдение е вярно?", ["Всеки квадрат е ромб.", "Всеки ромб е квадрат.", "Всеки трапец е успоредник.", "Всеки правоъгълник е квадрат."], 0, ["Квадратът има равни страни.", "Ромбът може да няма прави ъгли."], "Квадратът има 4 равни страни, значи е ромб. Обратното не винаги е вярно."),
      CR("Четириъгълник има само две успоредни страни. Какъв е?", ["трапец", "успоредник", "ромб", "правоъгълник"], 0, ["При успоредника и двете двойки страни са успоредни.", "Само една двойка успоредни страни има…"], "При трапеца успоредни са само двете основи, а бедрата не са. Успоредникът, ромбът и правоъгълникът имат по две двойки успоредни страни."),
      CR("Триъгълник има ъгли 20°, 40° и 120°. Какъв е според ъглите?", ["тъпоъгълен", "остроъгълен", "правоъгълен"], 0, ["Има ли ъгъл над 90°?", "120° е тъп ъгъл."], "Ъгълът 120° е тъп, затова триъгълникът е тъпоъгълен."),
      MR("Кои четириъгълници винаги имат четири равни страни?", ["ромб", "квадрат", "правоъгълник", "трапец"], [0, 1], ["Начертай по един от всеки вид и сравни страните.", "При правоъгълника съседните страни може да са различни. А при трапеца?"], "Ромбът и квадратът имат равни страни. Правоъгълникът и трапецът по правило нямат."),
      CR("Как се казват неуспоредните страни на трапеца?", ["бедра", "основи", "диагонали", "височини"], 0, ["Успоредните страни са основи.", "Другите две страни…"], "Бедрата свързват двете успоредни основи и са наклонени едно към друго. Диагоналите не са страни – те минават през вътрешността на трапеца.")
    ]
  });

  add({
    id: "math.g5.units-convert", unitId: "math.g5.geometry", grade: 5, title: "Мерни единици за дължина и лице",
    summary: "Превръщаш мерни единици за дължина и за лице.", prereqs: ["math.g4.area-units", "math.decimals.multiply-divide"],
    lesson: [
      { type: "text", html: "<p><b>Дължина:</b> 1 km = 1000 m; 1 m = 10 dm = 100 cm; 1 dm = 10 cm; 1 cm = 10 mm.</p><p><b>Лице:</b> 1 m² = 100 dm² = 10 000 cm²; 1 dm² = 100 cm²; 1 cm² = 100 mm².</p>" },
      { type: "example", html: "<p>3,5 m = 3,5 · 100 = 350 cm.<br>250 cm = 250 : 100 = 2,5 m.<br>2 dm² = 2 · 100 = 200 cm².</p>" },
      { type: "tip", html: "<p>Към по-малка единица – умножаваш; към по-голяма – делиш. При лице множителят е на квадрат: 10 · 10 = 100.</p>" }
    ],
    exercises: [
      N("Колко сантиметра са 2,4 m?", 240, ["1 m = 100 cm.", "2,4 · 100 = ?"], "Във всеки метър има 100 cm, затова умножаваме: 2,4 · 100 = 240 cm. Числото 24 е от умножение само по 10 – толкова са дециметрите.", "cm"),
      N("Колко метра са 3,2 km?", 3200, ["1 km = 1000 m.", "3,2 · 1000 = ?"], "Минаваме към по-малка единица, затова умножаваме: 3,2 · 1000 = 3200 m. Това са 3000 m от трите километра и още 200 m от 0,2 km.", "m"),
      N("Колко метра са 45 cm?", 0.45, ["1 cm = 0,01 m.", "45 : 100 = ?"], "45 cm = 0,45 m.", "m"),
      N("Колко квадратни сантиметра са 3 dm²?", 300, ["1 dm² = 100 cm².", "3 · 100 = ?"], "Квадрат 1 dm на 1 dm е 10 cm на 10 cm, тоест 100 cm². Три такива са 3 · 100 = 300 cm². При лице множителят е 100, а не 10 както при дължина.", "cm²"),
      CR("Колко квадратни сантиметра има в 1 m²?", ["10 000", "100", "1000", "10"], 0, ["1 m = 100 cm.", "100 · 100 = ?"], "1 m² = 100 cm · 100 cm = 10 000 cm²."),
      CR("Кое е най-дългото?", ["1,2 m", "110 cm", "1 m 5 cm", "1150 mm"], 0, ["Превърни всички в сантиметри.", "1,2 m = 120 cm; 1 m 5 cm = 105 cm; 1150 mm = 115 cm."], "1,2 m = 120 cm е най-дългото.")
    ],
    generator: "mathUnitConv"
  });

  add({
    id: "math.g5.perimeter-quads", unitId: "math.g5.geometry", grade: 5, title: "Обиколка на успоредник, ромб и трапец",
    summary: "Намираш обиколка на успоредник, ромб и трапец.", prereqs: ["math.g5.triangles-quads", "math.geometry.perimeter"],
    lesson: [
      { type: "text", html: "<p><b>Обиколката</b> е сборът от дължините на всички страни.</p><ul><li>Успоредник: P = 2 · (a + b)</li><li>Ромб: P = 4 · a</li><li>Трапец: P = a + b + c + d; равнобедрен трапец: P = a + b + 2 · c</li></ul>" },
      { type: "example", html: "<p>Успоредник със страни 7 cm и 4 cm: P = 2 · (7 + 4) = 22 cm.</p>" },
      { type: "tip", html: "<p>Ако знаеш обиколката на успоредник, половината ѝ е сборът на две съседни страни.</p>" }
    ],
    exercises: [
      N("Успоредник има страни 8 cm и 5 cm. Колко сантиметра е обиколката му?", 26, ["P = 2 · (a + b).", "2 · 13 = ?"], "P = 2 · (8 + 5) = 26 cm.", "cm"),
      N("Ромб има страна 6,5 cm. Колко сантиметра е обиколката му?", 26, ["P = 4 · a.", "4 · 6,5 = ?"], "P = 4 · 6,5 = 26 cm.", "cm"),
      N("Трапец има страни 10 cm, 6 cm, 4 cm и 5 cm. Колко сантиметра е обиколката му?", 25, ["Събери всички страни.", "10 + 6 + 4 + 5 = ?"], "Обиколката е сборът на четирите страни: 10 + 6 + 4 + 5 = 25 cm. Формулата 2 · (a + b) не става, защото тук няма равни срещуположни страни.", "cm"),
      N("Обиколката на ромб е 36 cm. Колко сантиметра е страната му?", 9, ["P = 4 · a.", "36 : 4 = ?"], "a = 36 : 4 = 9 cm.", "cm"),
      CR("Равнобедрен трапец има основи 12 cm и 8 cm и бедро 5 cm. Колко е обиколката?", ["30 cm", "25 cm", "20 cm", "35 cm"], 0, ["Двете бедра са равни.", "12 + 8 + 5 + 5 = ?"], "P = 12 + 8 + 2 · 5 = 30 cm."),
      CR("Обиколката на успоредник е 30 cm, а едната му страна е 9 cm. Колко е другата страна?", ["6 cm", "12 cm", "21 cm", "3 cm"], 0, ["Половината от обиколката е 15 cm.", "15 − 9 = ?"], "15 − 9 = 6 cm.")
    ],
    generator: "mathPerimQuad"
  });

  add({
    id: "math.g5.area-trapezoid", unitId: "math.g5.geometry", grade: 5, title: "Лице на ромб и трапец",
    summary: "Намираш лице на ромб и трапец.", prereqs: ["math.geometry.area-triangle"],
    lesson: [
      { type: "text", html: "<ul><li>Успоредник: S = a · h (страна по височината към нея)</li><li>Ромб: S = d₁ · d₂ : 2 (произведението на диагоналите, делено на 2)</li><li>Трапец: S = (a + b) · h : 2 (сборът на основите по височината, делено на 2)</li></ul>" },
      { type: "example", html: "<p>Трапец с основи 9 cm и 5 cm и височина 4 cm: S = (9 + 5) · 4 : 2 = 28 cm².</p>" },
      { type: "tip", html: "<p>Трапецът може да се разреже по диагонал на два триъгълника с еднаква височина – оттам идва формулата.</p>" }
    ],
    exercises: [
      N("Ромб има диагонали 10 cm и 6 cm. Колко е лицето му?", 30, ["S = d₁ · d₂ : 2.", "10 · 6 = 60."], "S = 10 · 6 : 2 = 30 cm².", "cm²"),
      N("Трапец има основи 12 cm и 8 cm и височина 5 cm. Колко е лицето му?", 50, ["S = (a + b) · h : 2.", "(12 + 8) · 5 = 100."], "S = 100 : 2 = 50 cm².", "cm²"),
      N("Успоредник има страна 9 cm и височина към нея 4 cm. Колко е лицето му?", 36, ["S = a · h.", "9 · 4 = ?"], "S = 9 · 4 = 36 cm².", "cm²"),
      CR("Коя е формулата за лице на трапец?", ["(a + b) · h : 2", "a · b", "(a + b) · 2", "a · h"], 0, ["a и b са основите, h е височината.", "Намери средното на двете основи и го умножи по височината."], "S = (a + b) · h : 2."),
      CR("Квадрат има диагонал 8 cm. Квадратът е и ромб. Колко е лицето му?", ["32 cm²", "64 cm²", "16 cm²", "8 cm²"], 0, ["Двата диагонала на квадрата са равни.", "S = 8 · 8 : 2."], "S = 8 · 8 : 2 = 32 cm²."),
      N("Трапец има основи 7 cm и 3 cm и лице 20 cm². Колко сантиметра е височината му?", 4, ["(7 + 3) · h : 2 = 20.", "10 · h = 40."], "h = 40 : 10 = 4 cm.", "cm")
    ],
    generator: "mathTrapezoid"
  });

  add({
    id: "math.g5.find-side", unitId: "math.g5.geometry", grade: 5, title: "Страна и височина от лицето",
    summary: "Намираш страна или височина, когато знаеш лицето или обиколката.", prereqs: ["math.geometry.area-triangle", "math.equations.linear-one-step"],
    lesson: [
      { type: "text", html: "<p>Формулата за лице е равенство. Ако знаеш лицето и едната величина, другата намираш с <b>обратното действие</b>.</p><ul><li>Правоъгълник: S = a · b → b = S : a</li><li>Триъгълник: S = a · h : 2 → h = 2 · S : a</li><li>Правоъгълник: P = 2 · (a + b) → b = P : 2 − a</li></ul>" },
      { type: "example", html: "<p>Триъгълник с лице 24 cm² и страна 8 cm: h = 2 · 24 : 8 = 6 cm.</p>" },
      { type: "tip", html: "<p>Провери: замести намереното във формулата и виж дали получаваш даденото лице.</p>" }
    ],
    exercises: [
      N("Лицето на правоъгълник е 48 cm², а едната му страна е 6 cm. Колко сантиметра е другата?", 8, ["b = S : a.", "48 : 6 = ?"], "b = 48 : 6 = 8 cm.", "cm"),
      N("Лицето на триъгълник е 30 cm², а една от страните му е 10 cm. Колко сантиметра е височината към нея?", 6, ["h = 2 · S : a.", "60 : 10 = ?"], "h = 2 · 30 : 10 = 6 cm.", "cm"),
      N("Обиколката на правоъгълник е 34 cm, а едната страна е 12 cm. Колко сантиметра е другата?", 5, ["Половината от обиколката е 17 cm.", "17 − 12 = ?"], "b = 34 : 2 − 12 = 5 cm.", "cm"),
      N("Квадрат има лице 81 cm². Колко сантиметра е страната му?", 9, ["S = a · a.", "Кое число по себе си дава 81?"], "9 · 9 = 81, значи a = 9 cm.", "cm"),
      CR("Лицето на успоредник е 42 cm², а страната му е 7 cm. Колко е височината към тази страна?", ["6 cm", "35 cm", "12 cm", "3 cm"], 0, ["S = a · h, значи h = S : a.", "42 : 7 = ?"], "h = 42 : 7 = 6 cm."),
      CR("Квадрат и правоъгълник имат равни лица. Квадратът е със страна 6 cm, а правоъгълникът – с дължина 9 cm. Колко е ширината на правоъгълника?", ["4 cm", "3 cm", "6 cm", "5 cm"], 0, ["Лицето на квадрата е 36 cm².", "36 : 9 = ?"], "36 : 9 = 4 cm.")
    ],
    generator: "mathFindSide"
  });

  add({
    id: "math.g5.box", unitId: "math.g5.solids", grade: 5, title: "Куб и правоъгълен паралелепипед",
    summary: "Познаваш елементите и развивките на куб и правоъгълен паралелепипед.", prereqs: ["math.g4.solids", "math.geometry.area-rectangle"],
    lesson: [
      { type: "text", html: "<p><b>Правоъгълният паралелепипед</b> (кутия) има 6 стени – правоъгълници, 12 ръба и 8 върха. Трите му измерения са дължина, ширина и височина.</p><p><b>Кубът</b> е паралелепипед с равни измерения: всички стени са еднакви квадрати, всички 12 ръба са равни.</p>" },
      { type: "example", html: "<p>Кутия 5 cm × 3 cm × 2 cm: по 4 ръба от всяко измерение. Сборът на ръбовете е 4 · (5 + 3 + 2) = 40 cm.</p>" },
      { type: "tip", html: "<p><b>Развивка</b> е фигура, която се сгъва в тялото. Развивката на куба има 6 квадрата. Не всяка подредба от 6 квадрата е развивка!</p>" }
    ],
    exercises: [
      N("Колко ръба има кубът?", 12, ["Горе 4, долу 4 и 4 вертикални.", "4 + 4 + 4 = ?"], "Горният квадрат има 4 ръба, долният – 4, а още 4 ги свързват: 4 + 4 + 4 = 12. Не ги бъркай с 6-те стени и 8-те върха."),
      N("Колко върха има правоъгълният паралелепипед?", 8, ["4 горе и 4 долу.", "4 + 4 = ?"], "Горната стена има 4 върха и долната – 4: общо 8. Отвесните ръбове само ги свързват и не добавят нови. Стените са 6, а ръбовете – 12."),
      CR("Каква фигура са стените на куба?", ["квадрати", "триъгълници", "кръгове", "ромбове, които не са квадрати"], 0, ["Всички ръбове на куба са равни.", "Ъглите са прави."], "Дължината, ширината и височината на куба са равни, затова всяка стена е правоъгълник с равни страни – квадрат. Ромб без прави ъгли не може да е стена на куб."),
      N("Куб има ръб 4 cm. Колко сантиметра е сборът от дължините на всичките му ръбове?", 48, ["Кубът има 12 равни ръба.", "12 · 4 = ?"], "12 · 4 = 48 cm.", "cm"),
      N("Кутия има измерения 6 cm, 4 cm и 3 cm. Колко сантиметра е сборът от дължините на всичките ѝ ръбове?", 52, ["По 4 ръба от всяко измерение.", "4 · (6 + 4 + 3) = ?"], "4 · 13 = 52 cm.", "cm"),
      MR("Кои твърдения за правоъгълния паралелепипед са верни?", ["Има 6 стени.", "Срещуположните стени са еднакви.", "Всички ръбове винаги са равни.", "Има 6 върха."], [0, 1], ["Ръбовете са равни само при куба.", "Върховете са 8."], "Стените са 6 и по двойки са еднакви: горна и долна, предна и задна, лява и дясна. Всички ръбове са равни само при куба, а върховете са 8, не 6.")
    ],
    generator: "mathBoxEdges"
  });

  add({
    id: "math.g5.surface-area", unitId: "math.g5.solids", grade: 5, title: "Лице на повърхнина",
    summary: "Пресмяташ лице на повърхнина на куб и правоъгълен паралелепипед.", prereqs: ["math.g5.box"],
    lesson: [
      { type: "text", html: "<p><b>Лицето на повърхнината</b> е сборът от лицата на всички стени.</p><ul><li>Куб с ръб a: S = 6 · a · a</li><li>Паралелепипед с измерения a, b, c: S = 2 · (a · b + b · c + a · c)</li></ul>" },
      { type: "example", html: "<p>Кутия 5 cm × 3 cm × 2 cm: S = 2 · (15 + 6 + 10) = 62 cm².</p>" },
      { type: "tip", html: "<p>Лицето се мери в квадратни единици (cm², m²). Обемът е в кубични – не ги бъркай.</p>" }
    ],
    exercises: [
      N("Куб има ръб 3 cm. Колко е лицето на повърхнината му?", 54, ["Една стена: 3 · 3 = 9 cm².", "6 стени: 6 · 9."], "S = 6 · 9 = 54 cm².", "cm²"),
      N("Паралелепипед има измерения 4 cm, 3 cm и 2 cm. Колко е лицето на повърхнината му?", 52, ["S = 2 · (a · b + b · c + a · c).", "4 · 3 + 3 · 2 + 4 · 2 = 26."], "S = 2 · 26 = 52 cm².", "cm²"),
      N("Лицето на повърхнината на куб е 150 cm². Колко сантиметра е ръбът му?", 5, ["Една стена: 150 : 6 = 25 cm².", "Кое число по себе си дава 25?"], "a = 5 cm, защото 6 · 5 · 5 = 150.", "cm"),
      CR("Трябва да боядисаш кутия отвън. Какво пресмяташ?", ["лицето на повърхнината", "обема", "сбора на ръбовете", "обиколката на дъното"], 0, ["Боята покрива стените.", "Стените са 6. Събираш лицата им."], "Боята покрива всички стени, затова събираш лицата им. Обемът казва колко се побира вътре, а сборът на ръбовете е дължина – той трябва например за лепенка по ръбовете."),
      N("Кутия без капак има дъно 5 cm × 4 cm и височина 3 cm. Колко квадратни сантиметра картон е нужен?", 74, ["Без капак: дъно + 4 странични стени.", "20 + 2 · (5 · 3) + 2 · (4 · 3) = ?"], "20 + 30 + 24 = 74 cm².", "cm²"),
      CR("В какви единици се мери лицето на повърхнината?", ["cm²", "cm", "cm³", "kg"], 0, ["Лицето е мярка за площ.", "Площта е в квадратни единици."], "Лицето се мери в квадратни единици, например cm².")
    ],
    generator: "mathSurface"
  });

  add({
    id: "math.g5.logic", unitId: "math.g5.reasoning", grade: 5, title: "„И“, „или“, „не“",
    summary: "Разбираш съюзите „и“, „или“, „ако…, то…“ и образуваш отрицание на твърдение.", prereqs: [],
    lesson: [
      { type: "text", html: "<p><b>Твърдение</b> е изречение, което е или вярно, или невярно.</p><ul><li>„A <b>и</b> B“ е вярно, само когато и двете са верни.</li><li>„A <b>или</b> B“ е вярно, когато поне едното е вярно.</li><li>„<b>Ако</b> A, <b>то</b> B“ – щом A е вярно, B също е вярно.</li></ul>" },
      { type: "example", html: "<p>Твърдение: „12 е четно число.“ Отрицание: „12 <b>не</b> е четно число.“ Едното е вярно, другото – невярно.</p><p>„Всички числа са четни.“ Отрицание: „<b>Не всички</b> числа са четни“ (има поне едно нечетно).</p>" },
      { type: "tip", html: "<p>За да покажеш, че „всички…“ е невярно, стига един пример, който не пасва (контрапример).</p>" }
    ],
    exercises: [
      CR("Вярно ли е: „7 е нечетно и 7 е просто“?", ["да", "не"], 0, ["Провери поотделно двете части.", "7 е нечетно; 7 е просто."], "И двете части са верни, затова твърдението е вярно."),
      CR("Вярно ли е: „10 се дели на 3 или 10 се дели на 5“?", ["да", "не"], 0, ["При „или“ стига едната част да е вярна.", "Провери втората част: дели ли се 10 на 5?"], "Втората част е вярна, затова цялото е вярно."),
      CR("Вярно ли е: „9 е четно и 9 се дели на 3“?", ["не", "да"], 0, ["При „и“ трябва двете части да са верни.", "Провери първата част: четно ли е 9?"], "Първата част е невярна, затова цялото е невярно."),
      CR("Кое е отрицанието на „Всички котки са черни“?", ["Не всички котки са черни.", "Всички котки са бели.", "Никоя котка не е черна.", "Някои котки са черни."], 0, ["Отрицанието е вярно точно когато твърдението е невярно.", "Стига една котка, която не е черна."], "„Всички“ става невярно дори само с една котка, която не е черна. „Никоя котка не е черна“ казва твърде много: ако има и черни, и бели котки, и то, и даденото твърдение са неверни."),
      MR("„Ако едно число завършва на 0, то се дели на 10.“ Кои числа потвърждават това?", ["30", "100", "25", "45"], [0, 1], ["Кои числа завършват на 0?", "Търси числа, за които са верни и двете части."], "30 и 100 завършват на 0 и се делят на 10: 30 : 10 = 3, 100 : 10 = 10. А 45 и 25 завършват на 5 – за такива числа твърдението не казва нищо."),
      T("Отрицанието на „Числото 5 е четно“ е „Числото 5 … е четно“. Коя дума липсва?", ["не"], ["Отрицанието казва обратното.", "Думата е от две букви."], "Частицата „не“ обръща твърдението. „Числото 5 е четно“ е невярно, а „Числото 5 не е четно“ е вярно – от двете винаги е вярно точно едното."),
      CR("Вярно ли е: „4 е просто число или 4 се дели на 3“?", ["не", "да"], 0, ["Провери поотделно двете части.", "Има ли 4 делител освен 1 и 4? Дели ли се 4 на 3?"], "И двете части са неверни, затова „или“ е невярно."),
      CR("Твърдението „Всички прости числа са нечетни“ е невярно. Кое число е контрапример?", ["2", "3", "9", "15"], 0, ["Търсиш просто число, което е четно.", "9 и 15 не са прости."], "2 се дели само на 1 и на 2, значи е просто, а е четно. Числото 3 е просто и нечетно, затова не опровергава твърдението, а 9 и 15 изобщо не са прости."),
      N("Колко от твърденията са верни: „6 е четно“, „6 се дели на 4“, „6 е четно и се дели на 3“?", 2, ["Провери всяко поотделно.", "6 : 4 не е цяло число."], "Верни са първото и третото – 2 твърдения."),
      CR("Кога „A или B“ е невярно?", ["когато A и B са неверни", "когато A е вярно", "когато B е вярно", "когато A и B са верни"], 0, ["„Или“ е вярно, когато поне едното е вярно.", "Кога няма нито едно вярно?"], "За „или“ стига едното да е вярно, затова остава само случаят, в който и двете са неверни. „Вали или духа“ е невярно само когато нито вали, нито духа.")
    ]
  });


  /* =================== 6. КЛАС (v0.3) =================== */
  var PI_NOTE = " Използвай π ≈ 3,14.";
  function r2(x) { return round(x, 2); }

  /* --- генератори за 6. клас --- */
  G("mathRationalExpr", function (rng) {
    function nz(lo, hi) { var v = 0; while (v === 0) v = ri(rng, lo, hi); return v; }
    var mode = ri(rng, 0, 2), a = nz(-12, 12), b = nz(-9, 9), c = nz(-9, 9), e, v, h;
    if (mode === 0) { e = fmt(a) + " + " + par(b) + " · " + par(c); v = a + b * c; h = "Първо умножението: " + par(b) + " · " + par(c) + " = " + fmt(b * c) + "."; }
    else if (mode === 1) { e = "(" + fmt(a) + " − " + par(b) + ") · " + par(c); v = (a - b) * c; h = "Първо скобата: " + fmt(a) + " − " + par(b) + " = " + fmt(a - b) + "."; }
    else { var q = nz(-9, 9); e = par(b * q) + " : " + par(b) + " − " + par(c); v = q - c; h = "Първо делението: " + par(b * q) + " : " + par(b) + " = " + fmt(q) + "."; }
    return num("Пресметни: " + e, v, ["Ред: скоби, после умножение и деление, накрая събиране и изваждане.", h], h + " После " + (mode === 0 ? fmt(a) + " + " + par(b * c) : mode === 1 ? fmt(a - b) + " · " + par(c) : fmt(q) + " − " + par(c)) + " = " + fmt(v) + ".");
  });

  G("mathSymPoint", function (rng) {
    function nz() { var v = 0; while (v === 0) v = ri(rng, -9, 9); return v; }
    var x = nz(), y = nz(), mode = ri(rng, 0, 2), names = ["абсцисната ос (Ox)", "ординатната ос (Oy)", "координатното начало O"];
    var res = mode === 0 ? [x, -y] : mode === 1 ? [-x, y] : [-x, -y];
    function P(p) { return "(" + fmt(p[0]) + "; " + fmt(p[1]) + ")"; }
    var right = P(res), wrong = distinctWrong(right, [P([x, -y]), P([-x, y]), P([-x, -y]), P([y, x]), P([x, y])]);
    return choiceEx(rng, "Коя точка е симетрична на A" + P([x, y]) + " спрямо " + names[mode] + "?", right, wrong,
      ["Спрямо Ox се сменя знакът на y; спрямо Oy – знакът на x; спрямо O – и на двете.", mode === 0 ? "Първата координата не се променя. Смени знака на втората." : mode === 1 ? "Втората координата не се променя. Смени знака на първата." : "Смени знака и на двете координати."],
      (mode === 2 ? "O е по средата между двете точки. Затова и двете координати сменят знака си: " : mode === 0 ? "Двете точки са на равно разстояние от Ox, от двете ѝ страни. Затова x остава " + fmt(x) + ", а y сменя знака си: " : "Двете точки са на равно разстояние от Oy, от двете ѝ страни. Затова y остава " + fmt(y) + ", а x сменя знака си: ") + right + ".");
  });

  G("mathPowerNeg", function (rng) {
    var mode = ri(rng, 0, 2), b = ri(rng, 2, 6), n = ri(rng, 2, b <= 3 ? 5 : 3);
    var v = Math.pow(-b, n), prod = [b, b, b, b, b].slice(0, n).join(" · ");
    if (mode === 0) return num("Пресметни: (−" + b + ")<sup>" + n + "</sup>", v,
      ["Отрицателно число на " + (n % 2 ? "нечетна" : "четна") + " степен е " + (n % 2 ? "отрицателно." : "положително."), "Пресметни " + prod + " и помисли за знака."],
      "Умножаваме " + n + " отрицателни множителя. Броят им е " + (n % 2 ? "нечетен, затова резултатът е отрицателен" : "четен, затова резултатът е положителен") + ": " + (n % 2 ? "−(" + prod + ")" : prod) + " = " + fmt(v) + ".");
    if (mode === 1) return num("Пресметни: −" + b + "<sup>" + n + "</sup>", -Math.pow(b, n),
      ["Тук няма скоби: степенува се само " + b + ", а минусът остава отпред.", "Пресметни " + prod + " и сложи минуса."],
      "Няма скоби, затова степенуваме само " + b + ", а минусът остава отпред: −(" + prod + ") = −" + Math.pow(b, n) + ".");
    var p = ri(rng, 1, 4), q = ri(rng, p + 1, 7);
    while (gcd(p, q) !== 1) q++;
    var right = (p * p) + "/" + (q * q), wrong = distinctWrong(right, [(p * p) + "/" + q, p + "/" + (q * q), (2 * p) + "/" + (2 * q), (p * 2) + "/" + (q * q)]);
    return choiceEx(rng, "(" + p + "/" + q + ")<sup>2</sup> = ?", right, wrong,
      ["Степенуваш и числителя, и знаменателя.", "Пресметни " + p + " · " + p + " и " + q + " · " + q + "."], "На втора степен значи дробта, умножена по себе си: " + p + "/" + q + " · " + p + "/" + q + " = " + right + ".");
  });

  G("mathPowerExpr", function (rng) {
    var mode = ri(rng, 0, 2), a = ri(rng, 2, 5), b = ri(rng, 2, 4), c = ri(rng, 1, 20), e, v, h;
    if (mode === 0) { e = a + " · " + b + "<sup>2</sup> − " + c; v = a * b * b - c; h = "Първо степента: " + b + "<sup>2</sup> = " + (b * b) + "."; }
    else if (mode === 1) { e = "(" + a + " · " + b + ")<sup>2</sup> − " + c; v = Math.pow(a * b, 2) - c; h = "Първо скобата: " + a + " · " + b + " = " + (a * b) + "."; }
    else { var s = pick(rng, [-1, 1]), n = ri(rng, 2, 3); e = "(−" + b + ")<sup>" + n + "</sup> + " + a + "<sup>2</sup>"; v = Math.pow(-b, n) + a * a; h = "(−" + b + ")<sup>" + n + "</sup> = " + fmt(Math.pow(-b, n)) + ", " + a + "<sup>2</sup> = " + (a * a) + "."; if (s < 0) { e = e.replace(" + ", " − "); v = Math.pow(-b, n) - a * a; } }
    return num("Пресметни: " + e, v, ["Ред: скоби, степени, умножение, събиране и изваждане.", h], mode === 2 ? h + " После " + fmt(Math.pow(-b, n)) + (s < 0 ? " − " : " + ") + a * a + " = " + fmt(v) + "." : mode === 1 ? h + " На втора степен е " + Math.pow(a * b, 2) + ". После " + Math.pow(a * b, 2) + " − " + c + " = " + fmt(v) + "." : h + " После " + a + " · " + b * b + " = " + a * b * b + ", а " + a * b * b + " − " + c + " = " + fmt(v) + ".");
  });

  G("mathStandardForm", function (rng) {
    if (rng() < 0.6) {
      var m = ri(rng, 11, 99), n = ri(rng, -4, 6), aStr = fmt(m / 10), value = m * Math.pow(10, n - 1);
      var shown = n >= 1 ? String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, " ") : fmt(round(value, 8));
      var P10 = function (k) { return "10<sup>" + (k < 0 ? "−" + (-k) : k) + "</sup>"; };
      var right = aStr + " · " + P10(n);
      var wrong = distinctWrong(right, [fmt(m) + " · " + P10(n - 1), aStr + " · " + P10(n + 1), aStr + " · " + P10(-n), fmt(m / 100) + " · " + P10(n + 1)]);
      return choiceEx(rng, "Кой е стандартният запис на " + shown + "?", right, wrong,
        ["Стандартен запис: a · 10<sup>n</sup>, където 1 ≤ a &lt; 10.", "Тук a = " + aStr + ". Преброй с колко места мести запетаята."], "Първият множител трябва да е поне 1 и по-малък от 10, тоест " + aStr + ". " + (n ? "За да получим " + shown + ", запетаята се мести с " + pl(Math.abs(n), "място", "места") + (n > 0 ? " надясно" : " наляво") + ", затова показателят е " + fmt(n) + "." : "Запетаята не се мести, а 10<sup>0</sup> = 1."));
    }
    var base = pick(rng, [2, 5, 10]), k = base === 10 ? ri(rng, 1, 3) : base === 5 ? ri(rng, 1, 2) : ri(rng, 1, 3);
    var val = 1 / Math.pow(base, k);
    return num("Пресметни: " + base + "<sup>−" + k + "</sup>. Запиши като десетична дроб.", round(val, 6),
      ["a<sup>−n</sup> = 1 : a<sup>n</sup>.", base + "<sup>" + k + "</sup> = " + Math.pow(base, k) + ", значи 1 : " + Math.pow(base, k) + "."], "Отрицателният показател значи 1, делено на степента с положителен показател: 1 : " + base + "<sup>" + k + "</sup> = 1/" + Math.pow(base, k) + " = " + fmt(val) + ".");
  });

  G("mathPythagorean", function (rng) {
    var t = pick(rng, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), k = t[0] === 3 ? ri(rng, 1, 5) : ri(rng, 1, 2);
    var a = t[0] * k, b = t[1] * k, c = t[2] * k;
    if (rng() < 0.5) return num("Катетите на правоъгълен триъгълник са " + a + " cm и " + b + " cm. Колко сантиметра е хипотенузата?", c,
      ["c<sup>2</sup> = a<sup>2</sup> + b<sup>2</sup>.", a + "<sup>2</sup> + " + b + "<sup>2</sup> = " + (a * a + b * b) + ". Кое число на квадрат дава това?"], "По Питагоровата теорема c<sup>2</sup> = " + a + "<sup>2</sup> + " + b + "<sup>2</sup> = " + (a * a) + " + " + (b * b) + " = " + (c * c) + ", значи c = " + c + " cm.", "cm");
    return num("Хипотенузата на правоъгълен триъгълник е " + c + " cm, а единият катет е " + a + " cm. Колко сантиметра е другият катет?", b,
      ["b<sup>2</sup> = c<sup>2</sup> − a<sup>2</sup>.", c + "<sup>2</sup> − " + a + "<sup>2</sup> = " + (c * c - a * a) + ". Кое число на квадрат дава това?"], "По Питагоровата теорема b<sup>2</sup> = " + c + "<sup>2</sup> − " + a + "<sup>2</sup> = " + (c * c) + " − " + (a * a) + " = " + (b * b) + ", значи b = " + b + " cm.", "cm");
  });

  G("mathDirectInverse", function (rng) {
    if (rng() < 0.5) {
      var q = ri(rng, 2, 6), price = ri(rng, 2, 9), q2 = ri(rng, 2, 12);
      while (q2 === q) q2++;
      return num(q + " kg ябълки струват " + (q * price) + " евро. Колко евро струват " + q2 + " kg от същите ябълки?", q2 * price,
        ["Цената е правопропорционална на количеството.", "1 kg струва " + (q * price) + " : " + q + " = " + price + " евро."], "1 kg струва " + (q * price) + " : " + q + " = " + price + " евро. " + q2 + " kg струват " + price + " · " + q2 + " = " + (q2 * price) + " евро.", "евро");
    }
    var w = ri(rng, 2, 6), d = ri(rng, 2, 12), total = w * d, ws = [], i;
    for (i = 1; i < Math.min(total, 25); i++) if (total % i === 0 && i !== w) ws.push(i);   // без отговор „1 ден“
    var w2 = pick(rng, ws);
    return num(w + " работници свършват една работа за " + pl(d, "ден", "дни") + ". За колко дни ще я " + (w2 === 1 ? "свърши 1 работник" : "свършат " + w2 + " работници") + ", ако темпото е същото?", total / w2,
      ["Броят на работниците и дните са обратнопропорционални: произведението им е постоянно.", w + " · " + d + " = " + total + " „работнико-дни“. " + total + " : " + w2 + " = ?"], "Един работник би свършил работата за " + w + " · " + d + " = " + total + " дни." + (w2 === 1 ? "" : " " + w2 + " работници си я делят: " + total + " : " + w2 + " = " + total / w2 + " дни."), "дни");
  });

  G("mathFracPercent", function (rng) {
    var d = pick(rng, [2, 4, 5, 10, 20, 25, 50]), n = ri(rng, 1, d - 1);
    if (rng() < 0.5) return num("Колко процента е дробта " + n + "/" + d + "?", n * 100 / d,
      ["Разшири дробта до знаменател 100.", n + "/" + d + " = " + (n * 100 / d) + "/100."], "Процент значи стотна. Разширяваме дробта с " + 100 / d + ": " + n + "/" + d + " = " + (n * 100 / d) + "/100 = " + (n * 100 / d) + "%.", "%");
    var tot = d * ri(rng, 1, 3);
    return num("От " + tot + " ученици " + (n * tot / d) + (n * tot / d === 1 ? " е избрал" : " са избрали") + " музика. Колко процента от учениците са избрали музика?", n * 100 / d,
      ["Запиши като дроб: " + (n * tot / d) + "/" + tot + ".", "Превърни дробта в проценти: " + (n * tot / d) + " : " + tot + " · 100."], "Музика " + (n * tot / d === 1 ? "е избрал " : "са избрали ") + (n * tot / d) + " от " + tot + ". Делим частта на цялото и умножаваме по 100%: " + (n * tot / d) + " : " + tot + " · 100% = " + (n * 100 / d) + "%.", "%");
  });

  G("mathSets", function (rng) {
    function rs() { var o = []; while (o.length < ri(rng, 3, 6)) { var v = ri(rng, 1, 12); if (o.indexOf(v) < 0) o.push(v); } return o.sort(function (a, b) { return a - b; }); }
    var A = rs(), B = rs(), inter = A.filter(function (v) { return B.indexOf(v) >= 0; }), uni = A.concat(B.filter(function (v) { return A.indexOf(v) < 0; }));
    var S = function (s) { return "{" + s.join(", ") + "}"; }, askI = rng() < 0.5;
    return num("A = " + S(A) + ", B = " + S(B) + ". Колко елемента има " + (askI ? "сечението A ∩ B" : "обединението A ∪ B") + "?", askI ? inter.length : uni.length,
      [askI ? "Сечението съдържа общите елементи." : "Обединението съдържа всички елементи, без повторения.", askI ? (inter.length ? (inter.length === 1 ? "Общ елемент: " : "Общи елементи: ") + inter.join(", ") + "." : "Провери всяко число от A: има ли го и в B?") : A.length + " + " + B.length + " − " + inter.length + " (общите се броят веднъж)."],
      askI ? (inter.length ? "И в A, и в B " + (inter.length === 1 ? "е само числото " : "са числата ") + inter.join(", ") + ". Затова A ∩ B = " + S(inter) + " и има " + pl(inter.length, "елемент", "елемента") + "." : "Няма число, което да е и в A, и в B. Сечението е празно и има 0 елемента.")
        : "A има " + A.length + " елемента, B има " + B.length + ". " + (inter.length ? (inter.length === 1 ? "Имат 1 общ елемент (" + inter[0] + ") и го броим веднъж: " : "Имат " + inter.length + " общи елемента (" + inter.join(", ") + ") и ги броим веднъж: ") + A.length + " + " + B.length + " − " + inter.length : "Общи елементи няма: " + A.length + " + " + B.length) + " = " + uni.length + ".");
  });

  G("mathFrequency", function (rng) {
    var cats = ["футбол", "баскетбол", "волейбол", "плуване"], f = cats.map(function () { return ri(rng, 2, 15); });
    var i = ri(rng, 0, 3), j = (i + ri(rng, 1, 3)) % 4, mode = ri(rng, 0, 1);
    if (mode === 1 && Math.abs(f[i] - f[j]) < 2) f[j] = f[i] + (f[i] <= 13 ? 2 : -2);   // разлика поне 2
    var tot = f.reduce(function (a, b) { return a + b; }, 0), data = cats.map(function (c, i) { return c + " – " + f[i]; }).join(", ");
    if (mode === 0) return num("Любим спорт в клас: " + data + ". Колко ученици са отговорили общо?", tot,
      ["Събери всички честоти.", f.join(" + ") + " = ?"], f.join(" + ") + " = " + tot + ".", "ученици");
    return num("Любим спорт в клас: " + data + ". С колко повече ученици са избрали " + (f[i] >= f[j] ? cats[i] + ", отколкото " + cats[j] : cats[j] + ", отколкото " + cats[i]) + "?", Math.abs(f[i] - f[j]),
      ["Намери двете числа в данните.", Math.max(f[i], f[j]) + " − " + Math.min(f[i], f[j]) + " = ?"], Math.max(f[i], f[j]) + " − " + Math.min(f[i], f[j]) + " = " + Math.abs(f[i] - f[j]) + ".", "ученици");
  });

  G("mathPolygon", function (rng) {
    var n = ri(rng, 3, 12), names = { 3: "триъгълник", 4: "четириъгълник", 5: "петоъгълник", 6: "шестоъгълник", 7: "седмоъгълник", 8: "осмоъгълник", 9: "деветоъгълник", 10: "десетоъгълник", 11: "единадесетоъгълник", 12: "дванадесетоъгълник" };
    var mode = ri(rng, 0, 3);
    if (mode === 0) return num("Колко градуса е сборът на ъглите на " + names[n] + "?", (n - 2) * 180,
      ["Сбор на ъглите на n-ъгълник: (n − 2) · 180°.", "(" + n + " − 2) · 180° = ?"], "(" + n + " − 2) · 180° = " + ((n - 2) * 180) + "°.", "°");
    if (mode === 1) {
      if (360 % n !== 0) n = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12]);
      return num("Колко градуса е централният ъгъл на правилен " + names[n] + "?", 360 / n,
        ["Централните ъгли са n на брой и заедно са 360°.", "360° : " + n + " = ?"], "360° : " + n + " = " + (360 / n) + "°.", "°");
    }
    if (mode === 2) {
      if (360 % n !== 0) n = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12]);
      return num("Колко градуса е всеки ъгъл на правилен " + names[n] + "?", 180 - 360 / n,
        ["Сборът на ъглите е (" + n + " − 2) · 180° = " + ((n - 2) * 180) + "°, а ъглите са равни.", ((n - 2) * 180) + "° : " + n + " = ?"], ((n - 2) * 180) + "° : " + n + " = " + (180 - 360 / n) + "°.", "°");
    }
    var a = ri(rng, 2, 15);
    return num("Колко сантиметра е обиколката на правилен " + names[n] + " със страна " + a + " cm?", n * a,
      ["Правилният многоъгълник има равни страни.", n + " · " + a + " = ?"], "P = " + n + " · " + a + " = " + (n * a) + " cm.", "cm");
  });

  G("mathSolidCount", function (rng) {
    var n = pick(rng, [3, 4, 5, 6, 8]), adj = { 3: "триъгълна", 4: "четириъгълна", 5: "петоъгълна", 6: "шестоъгълна", 8: "осмоъгълна" };
    var prism = rng() < 0.5, what = ri(rng, 0, 2), wn = ["стени", "ръба", "върха"];
    var ans = prism ? [n + 2, 3 * n, 2 * n][what] : [n + 1, 2 * n, n + 1][what];
    var how = prism ? ["2 основи + " + n + " околни стени.", "по " + n + " ръба на всяка основа + " + n + " околни ръба.", "по " + n + " върха на всяка от двете основи."][what]
      : ["1 основа + " + n + " околни стени.", n + " ръба на основата + " + n + " околни ръба.", n + " върха на основата + 1 връх отгоре."][what];
    return num("Колко " + wn[what] + " има " + adj[n] + " " + (prism ? "призма" : "пирамида") + "?", ans,
      [prism ? "Призмата има две еднакви основи. Всяка е " + n + "-ъгълник." : "Пирамидата има една основа. Тя е " + n + "-ъгълник.", how.charAt(0).toUpperCase() + how.slice(1)], how.charAt(0).toUpperCase() + how.slice(1) + " Общо " + ans + ".");
  });

  G("mathPrism", function (rng) {
    var a = ri(rng, 2, 10), b = rng() < 0.5 ? a : ri(rng, 2, 10), h = ri(rng, 2, 15), mode = ri(rng, 0, 2);
    var base = a === b ? "квадрат със страна " + a + " cm" : "правоъгълник " + a + " cm на " + b + " cm";
    var P2 = 2 * (a + b), B = a * b, S1 = P2 * h;
    var pre = "Права призма има основа " + base + " и височина " + h + " cm. ";
    if (mode === 0) return num(pre + "Колко квадратни сантиметра е околната ѝ повърхнина?", S1,
      ["Околна повърхнина = обиколка на основата · височина.", "P = " + P2 + " cm; " + P2 + " · " + h + " = ?"], "S = " + P2 + " · " + h + " = " + S1 + " cm².", "cm²");
    if (mode === 1) return num(pre + "Колко квадратни сантиметра е пълната ѝ повърхнина?", S1 + 2 * B,
      ["Пълна повърхнина = околна повърхнина + 2 · лице на основата.", "S = " + S1 + " cm², B = " + B + " cm²."], "S₁ = " + S1 + " + 2 · " + B + " = " + (S1 + 2 * B) + " cm².", "cm²");
    return num(pre + "Колко кубични сантиметра е обемът ѝ?", B * h,
      ["Обем = лице на основата · височина.", "B = " + B + " cm²; " + B + " · " + h + " = ?"], "V = " + B + " · " + h + " = " + (B * h) + " cm³.", "cm³");
  });

  G("mathCylinder", function (rng) {
    var r = ri(rng, 1, 6), h = ri(rng, 1, 12), mode = ri(rng, 0, 2), pre = "Цилиндър има радиус " + r + " cm и височина " + h + " cm. ";
    if (mode === 0) return num(pre + "Колко кубични сантиметра е обемът му?" + PI_NOTE, r2(3.14 * r * r * h),
      ["V = π · r<sup>2</sup> · h.", "3,14 · " + (r * r) + " · " + h + " = ?"], "V = 3,14 · " + (r * r) + " · " + h + " = " + fmt(r2(3.14 * r * r * h)) + " cm³.", "cm³", 0.01);
    if (mode === 1) return num(pre + "Колко квадратни сантиметра е околната му повърхнина?" + PI_NOTE, r2(2 * 3.14 * r * h),
      ["S = 2 · π · r · h (дължината на окръжността по височината).", "2 · 3,14 · " + r + " · " + h + " = ?"], "S = 2 · 3,14 · " + r + " · " + h + " = " + fmt(r2(2 * 3.14 * r * h)) + " cm².", "cm²", 0.01);
    return num(pre + "Колко квадратни сантиметра е пълната му повърхнина?" + PI_NOTE, r2(2 * 3.14 * r * (r + h)),
      ["S₁ = 2 · π · r · (r + h).", "2 · 3,14 · " + r + " · " + (r + h) + " = ?"], "S₁ = 2 · 3,14 · " + r + " · " + (r + h) + " = " + fmt(r2(2 * 3.14 * r * (r + h))) + " cm².", "cm²", 0.01);
  });

  G("mathPyramidCone", function (rng) {
    if (rng() < 0.5) {
      var a = ri(rng, 2, 12), h = 3 * ri(rng, 1, 5);
      if (rng() < 0.5) return num("Правилна четириъгълна пирамида има основен ръб " + a + " cm и височина " + h + " cm. Колко кубични сантиметра е обемът ѝ?", a * a * h / 3,
        ["V = (1/3) · B · h, а основата е квадрат.", "B = " + (a * a) + " cm²; " + (a * a) + " · " + h + " : 3 = ?"], "V = " + (a * a) + " · " + h + " : 3 = " + (a * a * h / 3) + " cm³.", "cm³");
      var k = ri(rng, 2, 15);
      return num("Правилна четириъгълна пирамида има основен ръб " + a + " cm и апотема " + k + " cm. Колко квадратни сантиметра е околната ѝ повърхнина?", 2 * a * k,
        ["Околните стени са 4 еднакви триъгълника с основа " + a + " cm и височина " + k + " cm.", "4 · " + a + " · " + k + " : 2 = ?"], "S = 4 · " + a + " · " + k + " : 2 = " + (2 * a * k) + " cm².", "cm²");
    }
    var r = ri(rng, 1, 6), hh = 3 * ri(rng, 1, 4);
    return num("Конус има радиус " + r + " cm и височина " + hh + " cm. Колко кубични сантиметра е обемът му?" + PI_NOTE, r2(3.14 * r * r * hh / 3),
      ["V = (1/3) · π · r<sup>2</sup> · h.", "3,14 · " + (r * r) + " · " + hh + " : 3 = ?"], "V = 3,14 · " + (r * r) + " · " + hh + " : 3 = " + fmt(r2(3.14 * r * r * hh / 3)) + " cm³.", "cm³", 0.01);
  });

  G("mathSphere", function (rng) {
    var r = ri(rng, 1, 10);
    if (rng() < 0.5) return num("Сфера има радиус " + r + " cm. Колко квадратни сантиметра е лицето ѝ?" + PI_NOTE, r2(4 * 3.14 * r * r),
      ["S = 4 · π · r<sup>2</sup>.", "4 · 3,14 · " + (r * r) + " = ?"], "S = 4 · 3,14 · " + (r * r) + " = " + fmt(r2(4 * 3.14 * r * r)) + " cm².", "cm²", 0.01);
    r = ri(rng, 1, 6);
    return num("Кълбо има радиус " + r + " cm. Колко кубични сантиметра е обемът му?" + PI_NOTE + (r % 3 ? " Закръгли до стотните." : ""), r2(4 * 3.14 * r * r * r / 3),
      ["V = (4/3) · π · r<sup>3</sup>.", "4 · 3,14 · " + (r * r * r) + " : 3 = ?"], "V = 4 · 3,14 · " + (r * r * r) + " : 3 " + (r % 3 ? "≈ " : "= ") + fmt(r2(4 * 3.14 * r * r * r / 3)) + " cm³.", "cm³", 0.01);
  });

  /* --- умения за 6. клас --- */
  add({
    id: "math.g6.rational-expressions", unitId: "math.g6.rational", grade: 6, title: "Изрази с рационални числа",
    summary: "Пресмяташ изрази с положителни и отрицателни числа, като спазваш реда на действията.", prereqs: ["math.integers.multiply-divide", "math.g5.fraction-expressions"],
    lesson: [
      { type: "text", html: "<p>Ред на действията: <b>скоби → умножение и деление → събиране и изваждане</b>. Знаците: −(−a) = a; a − b = a + (−b).</p>" },
      { type: "example", html: "<p>−3 + 2 · (−4) = −3 + (−8) = −11.<br>(−1/2) · (−6) − 4 = 3 − 4 = −1.</p>" },
      { type: "tip", html: "<p>Свойствата помагат да смяташ по-лесно: −25 · 7 · 4 = (−25 · 4) · 7 = −100 · 7 = −700.</p>" }
    ],
    exercises: [
      N("Пресметни: −3 + 2 · (−4)", -11, ["Първо умножението: 2 · (−4) = −8.", "−3 + (−8) = ?"], "−3 − 8 = −11."),
      N("Пресметни: (−12) : 3 − (−5)", 1, ["Първо делението: (−12) : 3 = −4.", "−4 − (−5) = −4 + 5."], "−4 + 5 = 1."),
      N("Пресметни: −2 · (6 − 9)", 6, ["Първо скобата: 6 − 9 = −3.", "−2 · (−3) = ?"], "−2 · (−3) = 6."),
      N("Пресметни: 1,5 − 2 · 0,75 + (−1)", -1, ["2 · 0,75 = 1,5.", "1,5 − 1,5 − 1 = ?"], "0 − 1 = −1."),
      N("Пресметни удобно: −25 · 7 · 4", -700, ["Размести: −25 · 4 · 7.", "−25 · 4 = −100."], "−100 · 7 = −700."),
      CR("На колко е равно 5 − (−3)?", ["8", "2", "−8", "−2"], 0, ["Изваждането на отрицателно число е събиране.", "5 + 3 = ?"], "5 − (−3) = 5 + 3 = 8."),
      N("Пресметни: (−1/2) · (−6) − 4", -1, ["(−1/2) · (−6) = 3 – минус по минус дава плюс.", "3 − 4 = ?"], "3 − 4 = −1.")
    ],
    generator: "mathRationalExpr"
  });

  add({
    id: "math.g6.symmetric-points", unitId: "math.g6.rational", grade: 6, title: "Симетрични точки",
    summary: "Намираш точка, симетрична на дадена спрямо осите и спрямо началото.", prereqs: ["math.graphs.coordinate-plane"],
    lesson: [
      { type: "text", html: "<p>Точка A(x; y) има симетрична точка:</p><ul><li>спрямо абсцисната ос Ox: (x; −y);</li><li>спрямо ординатната ос Oy: (−x; y);</li><li>спрямо началото O: (−x; −y).</li></ul>" },
      { type: "example", html: "<p>A(3; −2): спрямо Ox → (3; 2); спрямо Oy → (−3; −2); спрямо O → (−3; 2).</p>" },
      { type: "tip", html: "<p>Спрямо коя ос отразяваш, тази координата <b>не</b> се променя: спрямо Ox остава x, спрямо Oy остава y.</p>" }
    ],
    exercises: [
      CR("Коя точка е симетрична на A(3; −2) спрямо абсцисната ос?", ["(3; 2)", "(−3; −2)", "(−3; 2)", "(2; 3)"], 0, ["Спрямо Ox се сменя знакът на y.", "x остава 3."], "Абсцисната ос е като огледало: A е 2 единици под нея, а образът е 2 единици над нея. Наляво-надясно нищо не се мести, затова x остава 3. При (−3; −2) огледалото е другата ос."),
      CR("Коя точка е симетрична на B(−1; 5) спрямо ординатната ос?", ["(1; 5)", "(−1; −5)", "(1; −5)", "(5; −1)"], 0, ["Спрямо Oy се сменя знакът на x.", "y остава 5."], "Ординатната ос е като огледало: B е 1 единица вляво от нея, а образът – 1 единица вдясно. Височината y = 5 не се мени. При (−1; −5) огледалото е другата ос."),
      CR("Коя точка е симетрична на C(4; 6) спрямо координатното начало?", ["(−4; −6)", "(4; −6)", "(−4; 6)", "(6; 4)"], 0, ["Спрямо началото се сменят и двата знака.", "Първо смени знака на 4, после – на 6."], "O трябва да е средата между двете точки, затова се сменят и двата знака. Ако смениш само единия, симетрията е спрямо ос: (4; −6) – спрямо Ox, (−4; 6) – спрямо Oy."),
      N("Каква е абсцисата на точката, симетрична на M(4; −7) спрямо ординатната ос?", -4, ["Спрямо Oy се сменя знакът на x.", "Абсцисата на M е 4. Смени само нейния знак."], "M е 4 единици вдясно от ординатната ос, а образът ѝ – 4 единици вляво: x = −4. Височината −7 остава същата и точката е (−4; −7)."),
      N("Каква е ординатата на точката, симетрична на M(4; −7) спрямо координатното начало?", 7, ["Спрямо началото се сменят и двата знака.", "Ординатата на M е −7. Смени знака ѝ."], "Спрямо началото M(4; −7) отива в (−4; 7). M е 7 единици под абсцисната ос, а образът ѝ, от другата страна на O, е 7 единици над нея."),
      CR("Точката P(0; 3) лежи:", ["на ординатната ос", "на абсцисната ос", "в I квадрант", "във II квадрант"], 0, ["x = 0.", "Точките с x = 0 лежат на оста y."], "x = 0 значи, че не вървим нито наляво, нито надясно, а само 3 нагоре по оста y. Точките от осите не са в никой квадрант."),
      N("Точките A(2; 3) и B са симетрични спрямо абсцисната ос. Колко единици е дължината на отсечката AB?", 6, ["B(2; −3).", "От 3 до 0 има 3 единици. А от 0 до −3?"], "B е огледалният образ на A: (2; −3). Точките са една над друга – A е 3 единици над оста, а B е 3 под нея: 3 + 3 = 6.")
    ],
    generator: "mathSymPoint"
  });

  add({
    id: "math.g6.logic", unitId: "math.g6.rational", grade: 6, title: "Знаците ≤, ≥, ≠. Съждения",
    summary: "Разбираш знаците ≤, ≥, ≠ и казваш вярно ли е твърдение с „и“ или „или“.", prereqs: ["math.integers.intro", "math.g5.logic"],
    lesson: [
      { type: "text", html: "<p>≤ – „по-малко или равно“; ≥ – „по-голямо или равно“; ≠ – „различно“.<br><b>Съждение</b> (твърдение) е изречение, което е или вярно, или невярно.</p>" },
      { type: "example", html: "<p>„A <b>и</b> B“ е вярно само когато и двете са верни.<br>„A <b>или</b> B“ е вярно, когато поне едното е вярно.<br>Отрицанието на „x &lt; 3“ е „x ≥ 3“.</p>" },
      { type: "tip", html: "<p>Отрицание на знак: &lt; ↔ ≥, &gt; ↔ ≤, = ↔ ≠.</p>" }
    ],
    exercises: [
      CR("Кое е отрицанието на „x &lt; 3“?", ["x ≥ 3", "x &gt; 3", "x ≤ 3", "x = 3"], 0, ["Отрицанието е вярно точно когато x &lt; 3 не е вярно.", "Не забравяй случая x = 3."], "Щом x не е по-малко от 3, то е равно на 3 или е по-голямо. „x &gt; 3“ изпуска самото число 3: при x = 3 и „x &lt; 3“, и „x &gt; 3“ са неверни."),
      CR("Кое е отрицанието на „a ≥ 5“?", ["a &lt; 5", "a ≤ 5", "a &gt; 5", "a ≠ 5"], 0, ["Кога a ≥ 5 НЕ е вярно?", "Когато a е по-малко от 5."], "„a ≥ 5“ включва 5 и всичко над него, затова остават само числата под 5. „a ≤ 5“ не е отрицание: при a = 5 и двете твърдения са верни."),
      C("Вярно ли е: „−2 ≤ −2“?", ["вярно", "невярно"], 0, ["≤ допуска и равенство.", "−2 = −2."], "Вярно е, защото −2 = −2."),
      C("Вярно ли е: „7 е четно и 7 е просто“?", ["вярно", "невярно"], 1, ["„и“ иска двете да са верни.", "7 не е четно."], "Невярно: първата част е невярна."),
      C("Вярно ли е: „7 е четно или 7 е просто“?", ["вярно", "невярно"], 0, ["„или“ иска поне едното да е вярно.", "Провери втората част: 7 просто число ли е?"], "Вярно: втората част е вярна."),
      MR("Кои съждения са верни?", ["3 ≠ −3", "−5 ≥ −4", "0 ≤ 0", "|−2| &gt; 1"], [0, 2, 3], ["−5 е вляво от −4 на оста.", "|−2| = 2."], "3 и −3 са различни, 0 ≤ 0 е вярно заради „или равно“, а |−2| = 2 е повече от 1. Само −5 ≥ −4 е невярно: −5 е по-наляво на оста, значи е по-малко."),
      N("Колко цели числа x изпълняват −2 ≤ x ≤ 2?", 5, ["Краищата −2 и 2 също се броят.", "−2, −1, 0, 1, 2."], "Знакът ≤ допуска и краищата, затова броим −2, −1, 0, 1 и 2 – пет числа. При строгото −2 &lt; x &lt; 2 щяха да останат само 3."),
      CR("Асансьор вдига най-много 300 kg. Кое неравенство описва позволения товар m?", ["m ≤ 300", "m &lt; 300", "m ≥ 300", "m ≠ 300"], 0, ["Може ли товарът да е точно 300 kg?", "„Най-много“ значи толкова или по-малко."], "Товарът е 300 kg или по-малко: m ≤ 300."),
      CR("Кое е отрицанието на „x ≠ 7“?", ["x = 7", "x &gt; 7", "x &lt; 7", "x ≤ 7"], 0, ["Кога „x ≠ 7“ не е вярно?", "Виж в урока с кой знак си сменя мястото ≠."], "„x ≠ 7“ изключва само числото 7, затова отрицанието оставя точно него. При „x &lt; 7“ и „x &gt; 7“ числото пак е различно от 7."),
      N("Кое е най-голямото цяло число x, за което x &lt; −4?", -5, ["Търси цяло число вляво от −4 на числовата ос.", "−4 не е решение, защото знакът не допуска равенство."], "Първото цяло число вляво от −4 е −5."),
      N("За колко от числата −3, −1, 0, 2 и 5 е вярно „x ≥ −1 и x ≠ 2“?", 3, ["Първо махни числата, по-малки от −1.", "После махни и 2. Преброй останалите."], "Остават −1, 0 и 5 – три числа."),
      MR("За кои x е вярно „x ≤ −2 или x &gt; 3“?", ["−4", "−2", "0", "3", "3,5"], [0, 1, 4], ["„или“ иска поне едната част да е вярна.", "Провери внимателно краищата −2 и 3. Само единият знак допуска равенство."], "−4 и −2 изпълняват x ≤ −2, а 3,5 изпълнява x &gt; 3. Числата 0 и 3 не изпълняват нито едното."),
      MR("Кои от изреченията са съждения?", ["2 + 2 = 5", "Колко е часът?", "Числото 9 е четно.", "Реши задачата!"], [0, 2], ["Съждението може и да е невярно.", "За въпрос и за заповед не можем да кажем „вярно“ или „невярно“."], "„2 + 2 = 5“ и „Числото 9 е четно“ са неверни съждения. Въпросът и заповедта не са съждения."),
      T("Как се нарича изречение, което е или вярно, или невярно?", ["съждение", "съждението", "твърдение", "твърдението"], ["Въпросите и заповедите не са такива изречения.", "Думата започва със „съж…“."], "„5 е четно число“ също е съждение, макар да е невярно: важно е, че можем да отсъдим вярно ли е. За въпроса „Колко е часът?“ не можем.")
    ]
  });

  add({
    id: "math.g6.power-rational", unitId: "math.g6.powers", grade: 6, title: "Степен на рационално число",
    summary: "Степенуваш отрицателни числа и дроби.", prereqs: ["math.powers.squares-cubes", "math.integers.multiply-divide"],
    lesson: [
      { type: "text", html: "<p>Отрицателно число на <b>четна</b> степен е положително, а на <b>нечетна</b> – отрицателно: (−2)<sup>4</sup> = 16, (−2)<sup>3</sup> = −8.</p>" },
      { type: "example", html: "<p>Внимавай за скобите: (−3)<sup>2</sup> = 9, а −3<sup>2</sup> = −9 (степенува се само 3).<br>(2/3)<sup>2</sup> = 4/9 – степенуваш числителя и знаменателя.</p>" },
      { type: "tip", html: "<p>(−1)<sup>n</sup> е 1 при четно n и −1 при нечетно n.</p>" }
    ],
    exercises: [
      N("Пресметни: (−3)<sup>2</sup>", 9, ["(−3) · (−3).", "Минус по минус е плюс."], "(−3)<sup>2</sup> = 9."),
      N("Пресметни: (−2)<sup>5</sup>", -32, ["Показателят 5 е нечетен – резултатът е отрицателен.", "Пресметни 2 · 2 · 2 · 2 · 2 и сложи знака."], "(−2)<sup>5</sup> = −32."),
      N("Пресметни: −3<sup>2</sup>", -9, ["Няма скоби – степенуваш само 3.", "Пресметни 3 · 3. Минусът остава отпред."], "−3<sup>2</sup> = −9."),
      CR("(2/5)<sup>2</sup> = ?", ["4/25", "4/5", "2/25", "4/10"], 0, ["Степенувай числителя и знаменателя.", "2<sup>2</sup> = 4, 5<sup>2</sup> = 25."], "(2/5)<sup>2</sup> = 2/5 · 2/5 = 4/25: на квадрат са и числителят, и знаменателят. При 2/25 двойката е забравена, а при 4/10 числата са умножени по 2 вместо по себе си."),
      N("Пресметни: (−1)<sup>101</sup>", -1, ["101 е нечетно.", "Минусите са нечетен брой. Какъв е знакът?"], "(−1)<sup>101</sup> = −1."),
      N("Пресметни: (−0,2)<sup>2</sup>", 0.04, ["(−0,2) · (−0,2).", "2 · 2 = 4. Цифрите след запетаята стават общо две."], "(−0,2)<sup>2</sup> = 0,04."),
      MR("Кои степени са положителни?", ["(−5)<sup>2</sup>", "(−5)<sup>3</sup>", "−5<sup>2</sup>", "(−1)<sup>10</sup>"], [0, 3], ["Гледай скобите и дали показателят е четен.", "−5<sup>2</sup> = −25."], "Положителни са (−5)<sup>2</sup> = 25 и (−1)<sup>10</sup> = 1.")
    ],
    generator: "mathPowerNeg"
  });

  add({
    id: "math.g6.power-expressions", unitId: "math.g6.powers", grade: 6, title: "Изрази със степени",
    summary: "Пресмяташ изрази със степени, като спазваш реда на действията.", prereqs: ["math.g6.power-rational"],
    lesson: [
      { type: "text", html: "<p>Ред на действията: <b>скоби → степени → умножение и деление → събиране и изваждане</b>.</p>" },
      { type: "example", html: "<p>2 · 3<sup>2</sup> − (−2)<sup>3</sup> = 2 · 9 − (−8) = 18 + 8 = 26.<br>(2 · 3)<sup>2</sup> = 6<sup>2</sup> = 36, а 2 · 3<sup>2</sup> = 18.</p>" },
      { type: "tip", html: "<p>Удобно смятане: 5<sup>3</sup> · 2<sup>3</sup> = (5 · 2)<sup>3</sup> = 1000.</p>" }
    ],
    exercises: [
      N("Пресметни: 2 · 3<sup>2</sup> − 5", 13, ["Първо степента: 3<sup>2</sup> = 9.", "2 · 9 − 5 = ?"], "18 − 5 = 13."),
      N("Пресметни: (2 · 3)<sup>2</sup> − 5", 31, ["Първо скобата: 2 · 3 = 6.", "6<sup>2</sup> = 36."], "36 − 5 = 31."),
      N("Пресметни: 10<sup>2</sup> : 5<sup>2</sup>", 4, ["100 : 25.", "Или (10 : 5)<sup>2</sup>."], "100 : 25 = 4."),
      N("Пресметни: −2<sup>2</sup> + (−2)<sup>2</sup>", 0, ["−2<sup>2</sup> = −4, (−2)<sup>2</sup> = 4.", "−4 + 4 = ?"], "−4 + 4 = 0."),
      N("Пресметни: (−1)<sup>3</sup> · 4 + 2<sup>3</sup>", 4, ["(−1)<sup>3</sup> = −1; 2<sup>3</sup> = 8.", "−4 + 8 = ?"], "−4 + 8 = 4."),
      N("Пресметни удобно: 5<sup>3</sup> · 2<sup>3</sup>", 1000, ["a<sup>n</sup> · b<sup>n</sup> = (a · b)<sup>n</sup>.", "10<sup>3</sup> = ?"], "(5 · 2)<sup>3</sup> = 1000."),
      C("В израза 3 + 2<sup>3</sup> · 4 кое действие е първо?", ["степенуването 2<sup>3</sup>", "събирането 3 + 2", "умножението 3 · 4"], 0, ["Степените са преди умножението и събирането.", "Скоби няма."], "Първо 2<sup>3</sup> = 8, после 8 · 4 = 32, накрая 3 + 32 = 35.")
    ],
    generator: "mathPowerExpr"
  });

  add({
    id: "math.g6.negative-exponent", unitId: "math.g6.powers", grade: 6, title: "Нулев и отрицателен показател",
    summary: "Пресмяташ a⁰ и a⁻ⁿ и записваш числа в стандартен запис.", prereqs: ["math.powers.rules"],
    lesson: [
      { type: "text", html: "<p>a<sup>0</sup> = 1 (a ≠ 0). a<sup>−n</sup> = 1 : a<sup>n</sup>. Например 2<sup>−3</sup> = 1/8 = 0,125.</p>" },
      { type: "example", html: "<p><b>Стандартен запис:</b> a · 10<sup>n</sup>, където 1 ≤ a &lt; 10.<br>45 000 = 4,5 · 10<sup>4</sup>; 0,003 = 3 · 10<sup>−3</sup>.</p>" },
      { type: "tip", html: "<p>Големите числа имат положителен показател, а числата между 0 и 1 – отрицателен.</p>" }
    ],
    exercises: [
      N("Пресметни: 7<sup>0</sup>", 1, ["Спомни си правилото за степен с показател 0.", "7<sup>3</sup> : 7<sup>3</sup> = 7<sup>0</sup>. Колко е число, разделено на себе си?"], "Върви надолу по степените: 7<sup>2</sup> = 49, 7<sup>1</sup> = 7. Всеки път делим на 7, затова 7<sup>0</sup> = 7 : 7 = 1, а не 0."),
      CR("2<sup>−3</sup> = ?", ["1/8", "−8", "−6", "8"], 0, ["a<sup>−n</sup> = 1 : a<sup>n</sup>.", "2<sup>3</sup> = 8."], "2<sup>−3</sup> = 1/8."),
      N("Пресметни: 10<sup>−2</sup>. Запиши като десетична дроб.", 0.01, ["10<sup>−2</sup> = 1 : 10<sup>2</sup>.", "1 : 100 = ?"], "10<sup>−2</sup> = 0,01."),
      N("Пресметни: 5<sup>−1</sup> · 5<sup>2</sup>", 5, ["При умножение на степени с равни основи събираш показателите.", "−1 + 2 = 1."], "5<sup>−1</sup> = 1/5, а 5<sup>2</sup> = 25, значи 1/5 · 25 = 5. Същото дават и показателите: −1 + 2 = 1, а 5<sup>1</sup> = 5."),
      CR("Кой е стандартният запис на 45 000?", ["4,5 · 10<sup>4</sup>", "45 · 10<sup>3</sup>", "4,5 · 10<sup>3</sup>", "0,45 · 10<sup>5</sup>"], 0, ["Числото пред 10 е от 1 до 10.", "4,5 · 10 000 = 45 000."], "45 000 = 4,5 · 10<sup>4</sup>."),
      CR("Кой е стандартният запис на 0,003?", ["3 · 10<sup>−3</sup>", "3 · 10<sup>3</sup>", "0,3 · 10<sup>−2</sup>", "3 · 10<sup>−2</sup>"], 0, ["0,003 = 3 : 1000.", "1 : 1000 = 10<sup>−3</sup>."], "0,003 = 3 · 10<sup>−3</sup>."),
      N("Колко нули има числото 10<sup>6</sup>, записано с цифри?", 6, ["10<sup>6</sup> = 1 000 000.", "Преброй нулите."], "10<sup>6</sup> = 1 000 000 – 6 нули.")
    ],
    generator: "mathStandardForm"
  });

  add({
    id: "math.g6.pythagorean-triples", unitId: "math.g6.powers", grade: 6, title: "Питагорови тройки",
    summary: "Намираш страна на правоъгълен триъгълник със страни като 3, 4 и 5.", prereqs: ["math.g6.power-rational"],
    lesson: [
      { type: "text", html: "<p>В правоъгълен триъгълник с катети a, b и хипотенуза c: <b>a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup></b>. Тройки цели числа с това свойство са <b>Питагорови тройки</b>: 3, 4, 5; 5, 12, 13; 8, 15, 17; 7, 24, 25.</p>" },
      { type: "example", html: "<p>Катети 6 и 8: 36 + 64 = 100 = 10<sup>2</sup>, хипотенузата е 10. (6, 8, 10 е тройката 3, 4, 5, умножена по 2.)</p>" },
      { type: "tip", html: "<p>Хипотенузата е най-дългата страна. Ако умножиш Питагорова тройка по едно и също число, пак получаваш тройка.</p>" }
    ],
    exercises: [
      N("Катетите на правоъгълен триъгълник са 3 cm и 4 cm. Колко сантиметра е хипотенузата?", 5, ["3<sup>2</sup> + 4<sup>2</sup> = 9 + 16 = 25.", "Кое число на квадрат е 25?"], "За катети a, b и хипотенуза c важи a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup>: 9 + 16 = 25 = 5<sup>2</sup>. Не събирай самите катети: 3 + 4 = 7, а хипотенузата е по-къса от сбора им.", "cm"),
      N("Единият катет е 5 cm, а хипотенузата е 13 cm. Колко сантиметра е другият катет?", 12, ["13<sup>2</sup> − 5<sup>2</sup> = 169 − 25 = 144.", "Кое число на квадрат е 144?"], "Хипотенузата е дадена, затова изваждаме: b<sup>2</sup> = 13<sup>2</sup> − 5<sup>2</sup> = 169 − 25 = 144 = 12<sup>2</sup>. Катетът трябва да е по-къс от 13 cm и 12 cm отговаря на това.", "cm"),
      N("Катетите са 6 cm и 8 cm. Колко сантиметра е хипотенузата?", 10, ["36 + 64 = 100.", "Кое число на квадрат е 100?"], "6<sup>2</sup> + 8<sup>2</sup> = 36 + 64 = 100 = 10<sup>2</sup>. Това е тройката 3, 4, 5, умножена по 2: 6, 8, 10.", "cm"),
      CR("Кои числа са Питагорова тройка?", ["8, 15, 17", "4, 5, 6", "2, 3, 4", "5, 6, 7"], 0, ["Провери a<sup>2</sup> + b<sup>2</sup> = c<sup>2</sup>.", "64 + 225 = 289 = 17<sup>2</sup>."], "8<sup>2</sup> + 15<sup>2</sup> = 64 + 225 = 289 = 17<sup>2</sup>. Другите не стават: 4 + 9 = 13, а не 16; 16 + 25 = 41, а не 36; 25 + 36 = 61, а не 49."),
      C("Триъгълник има страни 7 cm, 24 cm и 25 cm. Правоъгълен ли е?", ["да", "не"], 0, ["Провери 7<sup>2</sup> + 24<sup>2</sup>.", "49 + 576 = 625 = 25<sup>2</sup>."], "Да, защото 7<sup>2</sup> + 24<sup>2</sup> = 25<sup>2</sup>."),
      N("Колко е 5<sup>2</sup> + 12<sup>2</sup>?", 169, ["25 + 144.", "Това е 13<sup>2</sup>."], "25 + 144 = 169.")
    ],
    generator: "mathPythagorean"
  });

  add({
    id: "math.g6.direct-inverse", unitId: "math.g6.proportions", grade: 6, title: "Права и обратна пропорционалност",
    summary: "Разпознаваш права и обратна пропорционалност и решаваш задачи с тях.", prereqs: ["math.ratio.proportion"],
    lesson: [
      { type: "text", html: "<p><b>Права пропорционалност:</b> едната величина расте няколко пъти – другата расте същия брой пъти. Частното им е постоянно: y : x = k.</p><p><b>Обратна пропорционалност:</b> едната расте няколко пъти – другата намалява същия брой пъти. Произведението им е постоянно: x · y = k.</p>" },
      { type: "example", html: "<p>3 тетрадки струват 6 евро → 5 тетрадки струват 10 евро (права).<br>4 работници за 6 дни → 8 работници за 3 дни (обратна: 4 · 6 = 8 · 3).</p>" },
      { type: "tip", html: "<p>Питай се: „Ако едното се удвои, другото удвоява ли се или намалява наполовина?“</p>" }
    ],
    exercises: [
      N("3 kg ябълки струват 6 евро. Колко евро струват 7 kg от същите ябълки?", 14, ["1 kg струва 6 : 3 = 2 евро.", "7 · 2 = ?"], "7 · 2 = 14 евро.", "евро"),
      N("4 работници свършват една работа за 6 дни. За колко дни ще я свършат 8 работници със същото темпо?", 3, ["Работниците се удвояват – дните намаляват наполовина.", "4 · 6 = 24; 24 : 8 = ?"], "24 : 8 = 3 дни.", "дни"),
      N("Кола изминава разстояние за 3 часа със скорост 60 km/h. За колко часа ще го измине с 90 km/h?", 2, ["Пътят е 60 · 3 = 180 km.", "180 : 90 = ?"], "180 : 90 = 2 h.", "h"),
      C("Цената на покупката и броят на купените еднакви тетрадки са:", ["правопропорционални", "обратнопропорционални", "не са пропорционални"], 0, ["Повече тетрадки – по-висока цена.", "Два пъти повече тетрадки – два пъти по-висока цена."], "Цена : брой = цената на една тетрадка, а тя не се мени. Ако 3 тетрадки струват 6 евро, 6 тетрадки струват 12 евро. При обратната пропорционалност цената щеше да намалява."),
      C("Скоростта и времето за изминаване на един и същ път са:", ["правопропорционални", "обратнопропорционални", "не са пропорционални"], 1, ["По-бързо → по-малко време.", "Скорост · време = път е постоянно."], "За 120 km с 60 km/h трябват 2 h, а с 30 km/h – 4 h. Скоростта е 2 пъти по-малка, времето – 2 пъти по-голямо, а произведението им все е 120."),
      C("Възрастта и ръстът на един човек са:", ["правопропорционални", "обратнопропорционални", "не са пропорционални"], 2, ["Детето на 2 г. е високо около 85 cm. На 20 г. висок ли е 850 cm?", "Растежът не следва постоянно частно или произведение."], "Ръстът расте с възрастта, но не толкова пъти, а после спира. На 40 години човек не е два пъти по-висок, отколкото на 20. Само това, че и двете растат, не стига."),
      N("y е правопропорционално на x. При x = 4 y = 10. Колко е y при x = 6?", 15, ["k = y : x = 10 : 4 = 2,5.", "y = 2,5 · 6."], "При правата пропорционалност y : x е постоянно: 10 : 4 = 2,5, затова y = 2,5 · 6 = 15. Ако прибавиш 2 и към 10, получаваш 12, но 12 : 6 = 2 – частното се е променило.")
    ],
    generator: "mathDirectInverse"
  });

  add({
    id: "math.g6.ratio-percent", unitId: "math.g6.proportions", grade: 6, title: "Отношение, процент и дроб",
    summary: "Записваш едно количество като отношение, процент и обикновена дроб.", prereqs: ["math.ratio.ratios", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p>Едно и също количество може да се запише по различни начини: 3 : 4 = 3/4 = 0,75 = 75 %.</p>" },
      { type: "example", html: "<p>12 от 30 ученици: 12 : 30 = 2 : 5 = 2/5 = 0,4 = 40 %.</p>" },
      { type: "tip", html: "<p>Процент = дроб със знаменател 100. Затова разширявай или съкращавай дробта до знаменател 100.</p>" }
    ],
    exercises: [
      N("Колко процента е дробта 3/4?", 75, ["Разшири до знаменател 100.", "3/4 = 75/100."], "3 : 4 = 0,75, тоест 75 стотни. Можеш да провериш и така: една четвърт е 25 %, а три са 3 · 25 % = 75 %.", "%"),
      CR("Отношението 1 : 5, записано като процент, е:", ["20 %", "15 %", "5 %", "50 %"], 0, ["1 : 5 = 1/5.", "1/5 = 20/100."], "1 : 5 е една пета. Цялото е 100 %, а 100 % : 5 = 20 %. Записът 15 % само слепва цифрите 1 и 5, а 5 % е 5/100 = 1/20."),
      CR("40 %, записано като несъкратима дроб, е:", ["2/5", "40/10", "1/4", "4/5"], 0, ["40 % = 40/100.", "Съкрати на 20."], "40 % = 40/100. Делим на НОД = 20: 40 : 20 = 2, 100 : 20 = 5. Дробта 1/4 е 25 %, а 4/5 е 80 %."),
      N("В клас 12 от 30 ученици са момичета. Колко процента са момичетата?", 40, ["12/30 = 2/5.", "2/5 = 40/100."], "Делим частта на цялото: 12 : 30 = 0,4 = 40 %. Числото 12 е броят на момичетата – процентът щеше да е 12 % само ако учениците бяха 100.", "%"),
      CR("Кое НЕ е равно на 0,6?", ["6 %", "60 %", "3/5", "3 : 5"], 0, ["0,6 = 60/100.", "Превърни всичко в десетични дроби. 1 % е една стотна."], "6 % = 0,06, а не 0,6."),
      N("Отношението на момчетата към момичетата е 2 : 3. Колко процента от всички деца са момчетата?", 40, ["Всички части са 2 + 3 = 5.", "Момчетата са 2/5 от всички."], "2/5 = 40 %.", "%")
    ],
    generator: "mathFracPercent"
  });

  add({
    id: "math.g6.sets", unitId: "math.g6.stats", grade: 6, title: "Множества",
    summary: "Намираш подмножество, сечение и обединение на множества.", prereqs: ["math.g5.logic"],
    lesson: [
      { type: "text", html: "<p><b>Множество</b> е съвкупност от обекти – <b>елементи</b>. B е <b>подмножество</b> на A, ако всеки елемент на B е и в A.</p><ul><li><b>Сечение</b> A ∩ B – общите елементи.</li><li><b>Обединение</b> A ∪ B – всички елементи (без повторения).</li></ul>" },
      { type: "example", html: "<p>A = {1, 2, 3, 4}, B = {3, 4, 5}: A ∩ B = {3, 4}, A ∪ B = {1, 2, 3, 4, 5}.</p>" },
      { type: "tip", html: "<p>Брой в обединението = брой в A + брой в B − брой в сечението (общите иначе се броят два пъти).</p>" }
    ],
    exercises: [
      CR("A = {1, 2, 3, 4}, B = {3, 4, 5}. Кое е A ∩ B?", ["{3, 4}", "{1, 2, 3, 4, 5}", "{1, 2}", "{5}"], 0, ["Сечението съдържа общите елементи.", "Кои числа са и в A, и в B?"], "Сечението взима само числата, които са и в двете множества: 3 и 4. {1, 2, 3, 4, 5} е обединението, а 1, 2 и 5 са само в едното множество."),
      N("A = {1, 2, 3, 4}, B = {3, 4, 5}. Колко елемента има A ∪ B?", 5, ["Събери всички, без да повтаряш.", "{1, 2, 3, 4, 5}."], "A има 4 елемента, B има 3, но 3 и 4 са общи и се броят по веднъж: 4 + 3 − 2 = 5. Числото 7 излиза, ако броиш общите два пъти."),
      MR("Кои множества са подмножества на {a, b, c}?", ["{a, c}", "{b}", "{a, d}", "{a, b, c}"], [0, 1, 3], ["Всеки елемент трябва да е в {a, b, c}.", "d не е в множеството."], "В {a, c}, {b} и {a, b, c} няма елемент извън даденото множество. Да, и самото множество е свое подмножество. В {a, d} елементът d е чужд."),
      N("В клас има 25 ученици. 15 обичат футбол, 12 – баскетбол, а 4 обичат и двата спорта. Колко ученици не обичат нито един от двата спорта?", 2, ["Обичат поне единия: 15 + 12 − 4 = 23.", "25 − 23 = ?"], "25 − 23 = 2 ученици."),
      N("A е множеството на делителите на 12. Колко елемента има A?", 6, ["Делителите вървят по двойки: 1 · 12, 2 · 6, …", "Има още една двойка: 3 · 4. Преброй всички числа."], "Двойките са 1 · 12, 2 · 6 и 3 · 4, затова A = {1, 2, 3, 4, 6, 12}. Лесно се забравят самото число 12 и единицата."),
      CR("A е множеството на четните числа от 1 до 10, а B – на числата от 1 до 10, които се делят на 3. Кое е A ∩ B?", ["{6}", "{3, 6, 9}", "{2, 3, 4, 6, 8, 9, 10}", "{6, 12}"], 0, ["A = {2, 4, 6, 8, 10}, B = {3, 6, 9}.", "Кое число е и в двете?"], "Търсим числа, които са четни и се делят на 3, тоест се делят на 6. До 10 такова е само 6, а 12 е извън границата. {3, 6, 9} е цялото B, а не общата част.")
    ],
    generator: "mathSets"
  });

  add({
    id: "math.g6.bar-charts", unitId: "math.g6.stats", grade: 6, title: "Таблици и правоъгълни диаграми",
    summary: "Подреждаш данни в таблица и ги показваш с правоъгълна диаграма.", prereqs: ["math.g5.data-diagrams"],
    lesson: [
      { type: "text", html: "<p>Данните броим в <b>таблица с честоти</b> (колко пъти се среща всяка стойност). <b>Правоъгълната (стълбовидна) диаграма</b> показва всяка честота като стълб – по-високият стълб е по-голяма стойност.</p>" },
      { type: "example", html: "<table><tr><th>Оценка</th><th>6</th><th>5</th><th>4</th><th>3</th></tr><tr><td>Ученици</td><td>9</td><td>12</td><td>6</td><td>3</td></tr></table><p>Общо 30 ученици. Най-висок е стълбът за оценка 5.</p>" },
      { type: "tip", html: "<p>Гледай мащаба на оста: едно деление може да е 1, 2, 5 или повече.</p>" }
    ],
    exercises: [
      N("Оценки в клас: 6 – 9 ученици, 5 – 12, 4 – 6, 3 – 3. Колко ученици има в класа?", 30, ["Събери честотите.", "9 + 12 + 6 + 3 = ?"], "Всеки ученик е преброен точно веднъж – при своята оценка: 9 + 12 + 6 + 3 = 30. Числата 6, 5, 4 и 3 отпред са самите оценки и тях не ги събираме.", "ученици"),
      N("Оценки в клас: 6 – 9 ученици, 5 – 12, 4 – 6, 3 – 3. Колко ученици имат оценка 5 или 6?", 21, ["Събери честотите за 5 и за 6.", "12 + 9 = ?"], "Събираме 9 ученици с оценка 6 и 12 с оценка 5: 9 + 12 = 21. Останалите 6 + 3 = 9 имат 4 или 3, а 21 + 9 = 30 е целият клас.", "ученици"),
      N("Оценки в клас: 6 – 9 ученици, 5 – 12, 4 – 6, 3 – 3. Колко процента от учениците имат 6?", 30, ["Всички са 30.", "9 : 30 · 100 = ?"], "Шестиците са 9 от общо 30 ученици: 9 : 30 = 0,3 = 30 %. Числото 9 е броят на учениците, а не процентът.", "%"),
      N("Оценки в клас: 6 – 9 ученици, 5 – 12, 4 – 6, 3 – 3. Каква е средната оценка?", 4.9, ["Сбор на оценките: 6 · 9 + 5 · 12 + 4 · 6 + 3 · 3 = 147.", "147 : 30 = ?"], "147 : 30 = 4,9."),
      N("В правоъгълна диаграма едно квадратче е 5 ученици. Стълбът е висок 7 квадратчета. Колко ученици показва той?", 35, ["Всяко квадратче е 5.", "7 · 5 = ?"], "Мащабът казва, че едно квадратче е 5 ученици, затова 7 · 5 = 35. Ако отговориш 7, броиш квадратчетата, а не учениците.", "ученици"),
      CR("Кое е вярно за правоъгълната диаграма?", ["Височините на стълбовете показват стойностите.", "Ширините на стълбовете показват стойностите.", "Сборът на стълбовете винаги е 100.", "Стълбовете трябва да са в различни цветове."], 0, ["Сравни стълбовете по височина.", "Широчината е еднаква за всички."], "По-висок стълб значи по-голяма стойност, а ширините са еднакви. Сборът е 100 само ако данните са части от цяло в проценти, а цветовете са по избор.")
    ],
    generator: "mathFrequency"
  });

  add({
    id: "math.g6.polygons", unitId: "math.g6.geometry", grade: 6, title: "Многоъгълник. Правилен многоъгълник",
    summary: "Познаваш многоъгълниците и намираш обиколка и лице на правилен многоъгълник.", prereqs: ["math.g5.triangles-quads"],
    lesson: [
      { type: "text", html: "<p><b>Многоъгълник</b> с n страни има n върха и n ъгъла. Сборът на ъглите му е <b>(n − 2) · 180°</b>.</p><p><b>Правилният</b> многоъгълник има равни страни и равни ъгли. Обиколката му е P = n · a. <b>Централният</b> ъгъл е 360° : n.</p>" },
      { type: "example", html: "<p>Правилен шестоъгълник със страна 5 cm: P = 30 cm. Всеки ъгъл е 720° : 6 = 120°, централният ъгъл е 60°. Той се състои от 6 равностранни триъгълника.</p>" },
      { type: "tip", html: "<p>Лицето на правилен многоъгълник = n · лицето на един от триъгълниците с връх в центъра.</p>" }
    ],
    exercises: [
      N("Колко сантиметра е обиколката на правилен шестоъгълник със страна 5 cm?", 30, ["Шестоъгълникът има 6 равни страни.", "6 · 5 = ?"], "Всичките 6 страни са по 5 cm, затова вместо да събираш шест петици, умножаваш: P = 6 · 5 = 30 cm.", "cm"),
      N("Колко градуса е сборът на ъглите на петоъгълник?", 540, ["(n − 2) · 180°.", "3 · 180° = ?"], "Диагоналите от един връх делят петоъгълника на 5 − 2 = 3 триъгълника, всеки със сбор на ъглите 180°. Затова 3 · 180° = 540°.", "°"),
      N("Колко градуса е всеки ъгъл на правилен шестоъгълник?", 120, ["Сборът е 4 · 180° = 720°.", "720° : 6 = ?"], "Сборът на ъглите е (6 − 2) · 180° = 720°, а шестте ъгъла са равни: 720° : 6 = 120°. Не го бъркай с централния ъгъл – той е 360° : 6 = 60°.", "°"),
      N("Колко градуса е централният ъгъл на правилен осмоъгълник?", 45, ["360° : n.", "360° : 8 = ?"], "Около центъра има 8 равни ъгъла, които заедно правят пълен оборот: 360° : 8 = 45°. Ъгълът между две съседни страни е друг – 135°.", "°"),
      N("Обиколката на правилен петоъгълник е 35 cm. Колко сантиметра е страната му?", 7, ["P = 5 · a.", "35 : 5 = ?"], "Петте страни са равни, затова делим обиколката поравно: a = 35 : 5 = 7 cm. Проверка: 5 · 7 = 35 cm.", "cm"),
      MR("Кои многоъгълници са правилни?", ["квадрат", "равностранен триъгълник", "правоъгълник 2 cm на 5 cm", "ромб с ъгъл 60°"], [0, 1], ["Правилният има равни страни И равни ъгли.", "Ромбът има равни страни, но различни ъгли."], "Трябват и равни страни, и равни ъгли. Ромбът с ъгъл 60° има равни страни, но другите му ъгли са 120°. При правоъгълника ъглите са равни, но страните са 2 cm и 5 cm."),
      N("Правилен шестоъгълник е разделен на 6 еднакви равностранни триъгълника. Лицето на всеки е 7 cm². Колко квадратни сантиметра е лицето на шестоъгълника?", 42, ["Лицето е сбор от лицата на 6-те триъгълника.", "6 · 7 = ?"], "Шестте триъгълника покриват целия шестоъгълник, без да се застъпват, затова лицата им се събират: 6 · 7 = 42 cm².", "cm²")
    ],
    generator: "mathPolygon"
  });

  add({
    id: "math.g6.solids", unitId: "math.g6.geometry", grade: 6, title: "Призма, пирамида, цилиндър, конус, кълбо",
    summary: "Разпознаваш телата и описваш елементите и развивките им.", prereqs: ["math.g5.box"],
    lesson: [
      { type: "text", html: "<ul><li><b>Права призма</b> – две еднакви основи (многоъгълници); околните стени са правоъгълници.</li><li><b>Правилна пирамида</b> – основата е правилен многоъгълник, околните стени са еднакви равнобедрени триъгълници с общ връх.</li><li><b>Цилиндър</b> – две кръгли основи; развивката е два кръга и правоъгълник.</li><li><b>Конус</b> – кръгла основа и връх; развивката е кръг и кръгов сектор.</li><li><b>Кълбо</b> – топка; повърхнината му е <b>сфера</b>.</li></ul>" },
      { type: "example", html: "<p>Шестоъгълна призма: 8 стени, 18 ръба, 12 върха. Четириъгълна пирамида: 5 стени, 8 ръба, 5 върха.</p>" },
      { type: "tip", html: "<p>Призма с n-ъгълна основа: n + 2 стени, 3n ръба, 2n върха. Пирамида: n + 1 стени, 2n ръба, n + 1 върха.</p>" }
    ],
    exercises: [
      N("Колко стени има триъгълната призма?", 5, ["2 основи и околни стени.", "2 + 3 = ?"], "Двете основи са триъгълници, а по всяка от трите страни на основата има околна стена: 2 + 3 = 5. Числото 3 брои само околните стени, без основите.", "стени"),
      N("Колко ръба има четириъгълната пирамида?", 8, ["4 ръба на основата и 4 околни ръба.", "4 + 4 = ?"], "Основата има 4 ръба, а от всеки от 4-те ѝ върха тръгва ръб към върха на пирамидата: 4 + 4 = 8. Стените са 5, върховете – също 5.", "ръба"),
      N("Колко върха има шестоъгълната призма?", 12, ["Всяка основа има 6 върха.", "2 · 6 = ?"], "Всички върхове са по двете основи, по 6 на всяка: 2 · 6 = 12. Числото 18 е броят на ръбовете, а 8 – на стените.", "върха"),
      CR("Развивката на цилиндър се състои от:", ["два кръга и правоъгълник", "два кръга и триъгълник", "кръг и кръгов сектор", "шест квадрата"], 0, ["Основите са кръгове.", "Околната повърхнина се разгъва в правоъгълник."], "Двете основи са кръгове, а околната повърхнина се разгъва в правоъгълник – като етикет на консерва. Кръг и кръгов сектор се получават от конус."),
      CR("Кое тяло има развивка от кръг и кръгов сектор?", ["конус", "цилиндър", "пирамида", "призма"], 0, ["Тялото има една кръгла основа.", "И връх."], "Кръгът е основата, а секторът, навит като фуния, е околната повърхнина. При цилиндъра кръговете са два, а пирамидата и призмата имат само многоъгълници."),
      CR("Кой предмет има форма на кълбо?", ["топка за футбол", "консерва", "фуния", "кутия за обувки"], 0, ["Кълбото е кръгло от всички страни. Кой предмет се търкаля във всяка посока?", "Кутията е паралелепипед, консервата е цилиндър, а фунията е конус."], "Всяка точка от повърхността на топката е на едно и също разстояние от центъра. Консервата е цилиндър, фунията – конус, а кутията – паралелепипед."),
      MR("Кои тела имат връх?", ["конус", "пирамида", "кълбо", "цилиндър"], [0, 1], ["Връх е точката, до която тялото се стеснява.", "Кълбото и цилиндърът нямат такъв."], "Пирамидата и конусът се стесняват до една точка. Цилиндърът има две кръгли основи, а кълбото е закръглено навсякъде – при тях няма връх.")
    ],
    generator: "mathSolidCount"
  });

  add({
    id: "math.g6.prism", unitId: "math.g6.geometry", grade: 6, title: "Права призма",
    summary: "Пресмяташ лице на повърхнина и обем на права призма.", prereqs: ["math.g6.solids", "math.geometry.area-triangle", "math.geometry.volume"],
    lesson: [
      { type: "text", html: "<p>За права призма с обиколка на основата P, лице на основата B и височина h:</p><ul><li>околна повърхнина S = P · h;</li><li>пълна повърхнина S₁ = S + 2 · B;</li><li>обем V = B · h.</li></ul>" },
      { type: "example", html: "<p>Основа – правоъгълен триъгълник с катети 3 и 4 cm (хипотенуза 5 cm), h = 10 cm: P = 12 cm, S = 120 cm², B = 6 cm², S₁ = 132 cm², V = 60 cm³.</p>" },
      { type: "tip", html: "<p>Правоъгълният паралелепипед и кубът също са прави призми.</p>" }
    ],
    exercises: [
      N("Права призма има обиколка на основата 12 cm и височина 5 cm. Колко квадратни сантиметра е околната ѝ повърхнина?", 60, ["S = P · h.", "12 · 5 = ?"], "Разгънати една до друга, околните стени дават правоъгълник с дължина обиколката 12 cm и ширина височината 5 cm: 12 · 5 = 60 cm². Основите не влизат.", "cm²"),
      N("Права призма има лице на основата 8 cm² и височина 6 cm. Колко кубични сантиметра е обемът ѝ?", 48, ["V = B · h.", "8 · 6 = ?"], "V = B · h = 8 · 6 = 48 cm³. На всеки сантиметър височина има слой с обем 8 cm³, а слоевете са 6.", "cm³"),
      N("Правилна четириъгълна призма има основен ръб 3 cm и височина 10 cm. Колко квадратни сантиметра е околната ѝ повърхнина?", 120, ["Основата е квадрат: P = 12 cm.", "12 · 10 = ?"], "Основата е квадрат, затова P = 4 · 3 = 12 cm и S = P · h = 12 · 10 = 120 cm². Това са четири стени по 3 · 10 = 30 cm².", "cm²"),
      N("Правилна четириъгълна призма има основен ръб 3 cm и височина 10 cm. Колко квадратни сантиметра е пълната ѝ повърхнина?", 138, ["S = 120 cm², B = 9 cm².", "120 + 2 · 9 = ?"], "Към околните стени (4 · 3 · 10 = 120 cm²) добавяме двете основи (2 · 3 · 3 = 18 cm²): 120 + 18 = 138 cm². Числото 129 излиза, ако добавиш само едната основа.", "cm²"),
      N("Права призма има обем 72 cm³ и лице на основата 9 cm². Колко сантиметра е височината ѝ?", 8, ["V = B · h, значи h = V : B.", "72 : 9 = ?"], "От V = B · h намираме височината, като разделим обема на лицето на основата: h = 72 : 9 = 8 cm. Проверка: 9 · 8 = 72.", "cm"),
      CR("Какви са околните стени на правата призма?", ["правоъгълници", "триъгълници", "кръгове", "трапеци"], 0, ["Околните ръбове са перпендикулярни на основите.", "Всяка околна стена има 4 прави ъгъла."], "Околните ръбове на правата призма са перпендикулярни на основите, затова всички ъгли на околните стени са прави. Триъгълни околни стени има пирамидата.")
    ],
    generator: "mathPrism"
  });

  add({
    id: "math.g6.cylinder", unitId: "math.g6.geometry", grade: 6, title: "Цилиндър",
    summary: "Пресмяташ лице на повърхнина и обем на прав кръгов цилиндър.", prereqs: ["math.g6.solids", "math.geometry.circle"],
    lesson: [
      { type: "text", html: "<p>Цилиндър с радиус r и височина h (π ≈ 3,14):</p><ul><li>околна повърхнина S = 2πrh;</li><li>пълна повърхнина S₁ = 2πr(r + h);</li><li>обем V = πr<sup>2</sup>h.</li></ul>" },
      { type: "example", html: "<p>r = 2 cm, h = 5 cm: V = 3,14 · 4 · 5 = 62,8 cm³; S = 2 · 3,14 · 2 · 5 = 62,8 cm².</p>" },
      { type: "tip", html: "<p>Околната повърхнина се разгъва в правоъгълник с дължина 2πr (дължината на окръжността) и ширина h.</p>" }
    ],
    exercises: [
      N("Цилиндър има радиус 2 cm и височина 5 cm. Колко кубични сантиметра е обемът му?" + PI_NOTE, 62.8, ["V = π · r<sup>2</sup> · h.", "3,14 · 4 · 5 = ?"], "V = 62,8 cm³.", "cm³", 0.01),
      N("Цилиндър има радиус 3 cm и височина 10 cm. Колко квадратни сантиметра е околната му повърхнина?" + PI_NOTE, 188.4, ["S = 2 · π · r · h.", "2 · 3,14 · 3 · 10 = ?"], "S = 188,4 cm².", "cm²", 0.01),
      N("Цилиндър има радиус 1 cm и височина 4 cm. Колко квадратни сантиметра е пълната му повърхнина?" + PI_NOTE, 31.4, ["S₁ = 2 · π · r · (r + h).", "2 · 3,14 · 1 · 5 = ?"], "S₁ = 31,4 cm².", "cm²", 0.01),
      N("Цилиндър има обем 31,4 cm³ и радиус 1 cm. Колко сантиметра е височината му?" + PI_NOTE, 10, ["Лицето на основата е 3,14 · 1 = 3,14 cm².", "31,4 : 3,14 = ?"], "V = B · h, а основата е B = π · r<sup>2</sup> = 3,14 · 1 = 3,14 cm². Затова h = V : B = 31,4 : 3,14 = 10 cm.", "cm"),
      CR("Ако удвоим височината на цилиндъра, обемът му:", ["се удвоява", "се учетворява", "не се променя", "намалява"], 0, ["V = π · r<sup>2</sup> · h.", "h участва веднъж."], "Все едно слагаш два еднакви цилиндъра един върху друг: обемът е 2 пъти по-голям. Учетворява се, когато удвоиш радиуса, защото той е на квадрат."),
      CR("Ако удвоим радиуса на цилиндъра (височината е същата), обемът му:", ["се учетворява", "се удвоява", "се утроява", "не се променя"], 0, ["В обема участва r<sup>2</sup>.", "(2r)<sup>2</sup> = 4r<sup>2</sup>."], "Новата основа е π · (2r)<sup>2</sup> = 4 · π · r<sup>2</sup> – четири пъти по-голяма, а височината е същата. Обемът само се удвоява, когато удвоиш височината, а не радиуса.")
    ],
    generator: "mathCylinder"
  });

  add({
    id: "math.g6.pyramid-cone", unitId: "math.g6.geometry", grade: 6, title: "Пирамида и конус",
    summary: "Пресмяташ лице на повърхнина и обем на правилна пирамида и на конус.", prereqs: ["math.g6.prism", "math.g6.cylinder"],
    lesson: [
      { type: "text", html: "<p><b>Пирамида:</b> V = (1/3) · B · h. Околна повърхнина на правилна пирамида: S = (1/2) · P · k, където k е <b>апотемата</b> (височината на околна стена).</p><p><b>Конус:</b> V = (1/3) · π · r<sup>2</sup> · h. Околна повърхнина S = π · r · l, където l е <b>образуващата</b>.</p>" },
      { type: "example", html: "<p>Правилна четириъгълна пирамида с основен ръб 6 cm и височина 4 cm: V = 36 · 4 : 3 = 48 cm³.</p>" },
      { type: "tip", html: "<p>Обемът на пирамида е 3 пъти по-малък от обема на призма със същата основа и височина. Същото е за конус и цилиндър.</p>" }
    ],
    exercises: [
      N("Пирамида има лице на основата 12 cm² и височина 5 cm. Колко кубични сантиметра е обемът ѝ?", 20, ["V = (1/3) · B · h.", "12 · 5 : 3 = ?"], "V = B · h : 3 = 12 · 5 : 3 = 60 : 3 = 20 cm³. Числото 60 е обемът на призма със същата основа и височина – пирамидата е една трета от нея.", "cm³"),
      N("Правилна четириъгълна пирамида има основен ръб 6 cm и височина 4 cm. Колко кубични сантиметра е обемът ѝ?", 48, ["B = 6 · 6 = 36 cm².", "36 · 4 : 3 = ?"], "Основата е квадрат: B = 6 · 6 = 36 cm². Тогава V = B · h : 3 = 36 · 4 : 3 = 48 cm³. Числото 144 е обемът на призмата – остава да се раздели на 3.", "cm³"),
      N("Правилна четириъгълна пирамида има основен ръб 6 cm и апотема 5 cm. Колко квадратни сантиметра е околната ѝ повърхнина?", 60, ["Обиколката на основата е 24 cm.", "S = 24 · 5 : 2 = ?"], "Околните стени са 4 еднакви триъгълника с основа 6 cm и височина 5 cm. Всеки е 6 · 5 : 2 = 15 cm², а четирите – 4 · 15 = 60 cm².", "cm²"),
      N("Конус има радиус 3 cm и височина 4 cm. Колко кубични сантиметра е обемът му?" + PI_NOTE, 37.68, ["V = (1/3) · π · r<sup>2</sup> · h.", "3,14 · 9 · 4 : 3 = ?"], "V = 37,68 cm³.", "cm³", 0.01),
      N("Конус има радиус 3 cm и образуваща 5 cm. Колко квадратни сантиметра е околната му повърхнина?" + PI_NOTE, 47.1, ["S = π · r · l.", "3,14 · 3 · 5 = ?"], "S = 47,1 cm².", "cm²", 0.01),
      CR("Пирамида и призма имат една и съща основа и една и съща височина. Обемът на пирамидата е:", ["3 пъти по-малък", "2 пъти по-малък", "същият", "3 пъти по-голям"], 0, ["Сравни формулите V = B · h и V = (1/3) · B · h.", "Кой множител има само в едната формула?"], "Обемът на призмата е B · h, а на пирамидата – една трета от него. Трябва да налееш 3 пълни пирамиди с вода, за да напълниш призмата.")
    ],
    generator: "mathPyramidCone"
  });

  add({
    id: "math.g6.sphere", unitId: "math.g6.geometry", grade: 6, title: "Сфера и кълбо",
    summary: "Пресмяташ лице на сфера и обем на кълбо.", prereqs: ["math.g6.cylinder"],
    lesson: [
      { type: "text", html: "<p><b>Сферата</b> е повърхнината, а <b>кълбото</b> е тялото, оградено от нея. За радиус r (π ≈ 3,14):</p><ul><li>лице на сфера S = 4πr<sup>2</sup>;</li><li>обем на кълбо V = (4/3)πr<sup>3</sup>.</li></ul>" },
      { type: "example", html: "<p>r = 3 cm: S = 4 · 3,14 · 9 = 113,04 cm²; V = 4 · 3,14 · 27 : 3 = 113,04 cm³.</p>" },
      { type: "tip", html: "<p>Удвоиш ли радиуса, лицето става 4 пъти по-голямо, а обемът – 8 пъти.</p>" }
    ],
    exercises: [
      N("Сфера има радиус 1 cm. Колко квадратни сантиметра е лицето ѝ?" + PI_NOTE, 12.56, ["S = 4 · π · r<sup>2</sup>.", "4 · 3,14 · 1 = ?"], "S = 12,56 cm².", "cm²", 0.01),
      N("Кълбо има радиус 3 cm. Колко кубични сантиметра е обемът му?" + PI_NOTE, 113.04, ["V = (4/3) · π · r<sup>3</sup>.", "4 · 3,14 · 27 : 3 = ?"], "V = 113,04 cm³.", "cm³", 0.01),
      N("Сфера има радиус 2 cm. Колко квадратни сантиметра е лицето ѝ?" + PI_NOTE, 50.24, ["S = 4 · π · r<sup>2</sup>.", "4 · 3,14 · 4 = ?"], "S = 50,24 cm².", "cm²", 0.01),
      N("Сфера има радиус 10 cm. Колко квадратни сантиметра е лицето ѝ?" + PI_NOTE, 1256, ["r<sup>2</sup> = 100.", "4 · 3,14 · 100 = ?"], "S = 4 · π · r<sup>2</sup> = 4 · 3,14 · 10<sup>2</sup> = 4 · 314 = 1256 cm². Лицето на сферата е колкото 4 кръга със същия радиус.", "cm²", 0.01),
      CR("Кое твърдение е вярно?", ["Сферата е повърхнината на кълбото.", "Кълбото е повърхнината на сферата.", "Сферата и кълбото са едно и също.", "Сферата има ръбове."], 0, ["Кълбото е тялото (като топка).", "Сферата е само „кожата“ му."], "Сферата е само обвивката – като гумата на топка, а кълбото е цялото тяло заедно с вътрешността. Затова сферата има лице, а кълбото – обем."),
      CR("Ако радиусът на сфера се удвои, лицето ѝ:", ["се учетворява", "се удвоява", "става 8 пъти по-голямо", "не се променя"], 0, ["В лицето участва r<sup>2</sup>.", "2<sup>2</sup> = 4."], "При радиус 2r лицето е 4 · π · (2r)<sup>2</sup> = 4 · (4 · π · r<sup>2</sup>) – четири пъти по-голямо. 8 пъти нараства обемът на кълбото, защото там радиусът е на трета степен.")
    ],
    generator: "mathSphere"
  });

  /* =================== 7. КЛАС (v0.3) =================== */
  /* --- генератори за 7. клас --- */
  G("mathMonoMul", function (rng) {
    var k1 = pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]), k2 = pick(rng, [-4, -3, -2, -1, 2, 3, 4]);
    var a = ri(rng, 1, 3), b = ri(rng, 0, 2), c = ri(rng, 1, 3), d = ri(rng, 1, 2);
    var k = k1 * k2, right = monoS(k, a + c, b + d);
    var wrong = distinctWrong(right, [monoS(k, a * c, b * d), monoS(k1 + k2, a + c, b + d), monoS(-k, a + c, b + d), monoS(k, a + c + 1, b + d), monoS(k, a + c, b + d + 1)]);
    return choiceEx(rng, "Умножи едночлените: (" + monoS(k1, a, b) + ") · (" + monoS(k2, c, d) + ")", right, wrong,
      ["Умножи коефициентите: " + par(k1) + " · " + par(k2) + " = ?", "При равни основи показателите се събират: x<sup>" + a + "</sup> · x<sup>" + c + "</sup> = x<sup>" + (a + c) + "</sup>."],
      "Умножаваме коефициентите: " + fmt(k1) + " · " + par(k2) + " = " + fmt(k) + ". Събираме показателите на еднаквите букви: при x имаме " + a + " + " + c + " = " + (a + c) + (b ? ", при y имаме " + b + " + " + d + " = " + (b + d) : "; y има само във втория едночлен") + ".");
  });

  G("mathPolyAddSub", function (rng) {
    function nz(lo, hi) { var v = 0; while (v === 0) v = ri(rng, lo, hi); return v; }
    var a = nz(-6, 6), b = nz(-9, 9), c = nz(-9, 9), d = nz(-6, 6), e = nz(-9, 9), f = nz(-9, 9);
    var minus = rng() < 0.6, op = minus ? " − " : " + ";
    var r = minus ? [a - d, b - e, c - f] : [a + d, b + e, c + f];
    var P = quadS(a, b, c), Q = quadS(d, e, f), right = quadS(r[0], r[1], r[2]);
    var cands = minus
      ? [quadS(a - d, b + e, c + f), quadS(a + d, b + e, c + f), quadS(a - d, b - e, c + f), quadS(-r[0], -r[1], -r[2])]
      : [quadS(a + d, b + e, c - f), quadS(a + d, b - e, c + f), quadS(a - d, b - e, c - f), quadS(a + d + 1, b + e, c + f)];
    var wrong = distinctWrong(right, cands, 3, [quadS(r[0], r[1], r[2] + 1), quadS(r[0], r[1] - 1, r[2])]);
    return choiceEx(rng, "(" + P + ") " + (minus ? "−" : "+") + " (" + Q + ") = ?", right, wrong,
      [minus ? "Минус пред скоба сменя знака на ВСЕКИ член в нея: −(" + Q + ") = " + quadS(-d, -e, -f) + "." : "Плюс пред скоба не сменя знаците – просто махни скобите.",
        "Приведи подобните. Пред x<sup>2</sup>: " + fmt(a) + op + par(d) + ". Пред x: " + fmt(b) + op + par(e) + ". Число: " + fmt(c) + op + par(f) + "."],
      (minus ? "Минусът пред скобата сменя всички знаци в нея. " : "Плюсът пред скобата не сменя знаците. ") + "Събираме подобните: пред x<sup>2</sup> имаме " + fmt(a) + " + " + par(minus ? -d : d) + " = " + fmt(r[0]) + ", пред x имаме " + fmt(b) + " + " + par(minus ? -e : e) + " = " + fmt(r[1]) + ", а без x остава " + fmt(c) + " + " + par(minus ? -f : f) + " = " + fmt(r[2]) + ".");
  });

  G("mathBinomialProduct", function (rng) {
    function nz() { var v = 0; while (v === 0) v = ri(rng, -9, 9); return v; }
    var a = nz(), b = nz(), s = a + b, p = a * b, mode = ri(rng, 0, 2);
    var expr = binS(a) + binS(b), full = quadS(1, s, p);
    var hints = ["Умножи всеки член от първата скоба с всеки член от втората: x · x, x · " + par(b) + ", " + par(a) + " · x, " + par(a) + " · " + par(b) + ".",
      "Членовете с x: " + linS(b, 0) + termS(a, 1, "x") + " = ? Числото: " + par(a) + " · " + par(b) + " = ?"];
    var expl = expr + " = x<sup>2</sup>" + termS(b, 1, "x") + termS(a, 1, "x") + termS(p, 0, "x") + " = " + full + ".";
    if (mode === 0) return num("Какъв е коефициентът пред x в " + expr + " след разкриване на скобите?", s, hints, expl + (s === 1 ? " Пред x няма число, а x = 1 · x. Коефициентът е 1." : s === -1 ? " Пред x има само минус, а −x = −1 · x. Коефициентът е −1." : s === 0 ? " Членовете с x се унищожават, затова коефициентът е 0." : " Числото пред x е " + fmt(s) + "."));
    if (mode === 1) return num("Какъв е свободният член (числото без x) в " + expr + " след разкриване на скобите?", p, hints, expl);
    var wrong = distinctWrong(full, [quadS(1, 0, p), quadS(1, p, s), quadS(1, s, s), quadS(1, -s, p), quadS(1, s, -p)]);
    return choiceEx(rng, expr + " = ?", full, wrong, hints, expl);
  });

  G("mathSquareBinomial", function (rng) {
    if (rng() < 0.5) {
      var k = pick(rng, [1, 1, 2, 3]), m = ri(rng, 1, 9), sg = rng() < 0.5 ? 1 : -1;
      var right = quadS(k * k, 2 * k * m * sg, m * m);
      var wrong = distinctWrong(right, [quadS(k * k, 0, m * m), quadS(k * k, k * m * sg, m * m), quadS(k * k, -2 * k * m * sg, m * m), quadS(k, 2 * k * m * sg, m * m), quadS(k * k, 2 * k * m * sg, 2 * m)]);
      var expr = "(" + (k === 1 ? "" : k) + "x " + (sg < 0 ? "−" : "+") + " " + m + ")<sup>2</sup>";
      return choiceEx(rng, expr + " = ?", right, wrong,
        ["(a " + (sg < 0 ? "−" : "+") + " b)<sup>2</sup> = a<sup>2</sup> " + (sg < 0 ? "−" : "+") + " 2ab + b<sup>2</sup>, тук a = " + (k === 1 ? "" : k) + "x, b = " + m + ".",
          "Пресметни поотделно a<sup>2</sup>, 2ab = 2 · " + (k === 1 ? "" : k) + "x · " + m + " и b<sup>2</sup> = " + m + " · " + m + "."],
        "По формулата (a " + (sg < 0 ? "−" : "+") + " b)<sup>2</sup> = a<sup>2</sup> " + (sg < 0 ? "−" : "+") + " 2ab + b<sup>2</sup>. Тук a<sup>2</sup> = " + monoS(k * k, 2, 0) + ", 2ab = " + monoS(2 * k * m, 1, 0) + " и b<sup>2</sup> = " + m * m + ". Получаваме " + right + ".");
    }
    var B = pick(rng, [20, 30, 40, 50, 60, 70, 80, 90, 100, 200]), dd = ri(rng, 1, 9);
    if (rng() < 0.5) {
      return num("Пресметни удобно: " + (B + dd) + " · " + (B - dd), B * B - dd * dd,
        ["(a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup>, тук a = " + B + ", b = " + dd + ".", B + "<sup>2</sup> − " + dd + "<sup>2</sup> = " + (B * B) + " − " + (dd * dd) + " = ?"],
        "Числата са на равно разстояние от " + B + ", затова ползваме (a + b)(a − b) = a<sup>2</sup> − b<sup>2</sup>: (" + B + " + " + dd + ")(" + B + " − " + dd + ") = " + (B * B) + " − " + (dd * dd) + " = " + (B * B - dd * dd) + ".");
    }
    var n2 = B + dd;
    return num("Пресметни удобно: " + n2 + "<sup>2</sup>", n2 * n2,
      ["(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup>, тук " + n2 + " = " + B + " + " + dd + ".", (B * B) + " + " + (2 * B * dd) + " + " + (dd * dd) + " = ?"],
      "По формулата за квадрат на сбор: (" + B + " + " + dd + ")<sup>2</sup> = " + B + "<sup>2</sup> + 2 · " + B + " · " + dd + " + " + dd + "<sup>2</sup> = " + (B * B) + " + " + (2 * B * dd) + " + " + (dd * dd) + " = " + (n2 * n2) + ".");
  });

  G("mathFactor", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var m = ri(rng, 2, 12), k = pick(rng, [1, 1, 2, 3]);
      while (gcd(k, m) !== 1) m++;   // иначе (2x − 12)(2x + 12) не е разложено докрай
      var expr = quadS(k * k, 0, -m * m), right = "(" + (k === 1 ? "" : k) + "x − " + m + ")(" + (k === 1 ? "" : k) + "x + " + m + ")";
      var kx = (k === 1 ? "" : k) + "x";
      var wrong = distinctWrong(right, ["(" + kx + " − " + m + ")<sup>2</sup>", "(" + kx + " + " + m + ")<sup>2</sup>", "x(" + monoS(k * k, 1, 0) + " − " + (m * m) + ")"]);
      return choiceEx(rng, "Разложи на множители: " + expr, right, wrong,
        ["a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b).", "Тук a = " + kx + ", b = " + m + ", защото " + (m * m) + " = " + m + "<sup>2</sup>."],
        "Това е разлика от квадрати: " + monoS(k * k, 2, 0) + " е квадратът на " + kx + ", а " + m * m + " – на " + m + ". По формулата a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b) получаваме " + right + ".");
    }
    if (mode === 1) {
      var g = ri(rng, 2, 6), p = ri(rng, 1, 5), q = pick(rng, [-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7]);
      while (gcd(p, Math.abs(q)) !== 1) p++;
      var ex2 = quadS(g * p, g * q, 0), right2 = monoS(g, 1, 0) + "(" + linS(p, q) + ")";
      var wrong2 = distinctWrong(right2, [g + "(" + quadS(p, q, 0) + ")" === right2 ? "" : g + "x(" + linS(p, g * q) + ")", "x(" + linS(g * p, q) + ")", monoS(g, 1, 0) + "(" + linS(p, -q) + ")", g + "x(" + linS(p * g, q) + ")"]);
      wrong2 = wrong2.filter(function (w) { return w; });
      return choiceEx(rng, "Изнеси общия множител пред скоби: " + ex2, right2, wrong2,
        ["Най-големият общ делител на " + (g * p) + " и " + Math.abs(g * q) + " е " + g + ". Двата члена имат и общ множител x.", "Общият множител е " + g + "x. Раздели всеки член на " + g + "x."],
        "И двата члена се делят на " + g + "x: " + monoS(g * p, 2, 0) + " : " + g + "x = " + monoS(p, 1, 0) + ", а " + monoS(g * q, 1, 0) + " : " + g + "x = " + fmt(q) + ". Частните остават в скобите: " + right2 + ".");
    }
    var s = pick(rng, [50, 100, 200]), t = ri(rng, 1, Math.floor(s / 2) - 1), A = s / 2 + t, B2 = s / 2 - t;
    return num("Пресметни удобно: " + A + "<sup>2</sup> − " + B2 + "<sup>2</sup>", A * A - B2 * B2,
      ["a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b).", "(" + A + " − " + B2 + ")(" + A + " + " + B2 + ") = " + (A - B2) + " · " + (A + B2) + " = ?"],
      "Разлика от квадрати: (" + A + " − " + B2 + ")(" + A + " + " + B2 + ") = " + (A - B2) + " · " + (A + B2) + " = " + (A * A - B2 * B2) + ".");
  });

  G("mathPolyValue", function (rng) {
    var a = pick(rng, [-3, -2, -1, 1, 2, 3]), b = ri(rng, -6, 6), c = ri(rng, -9, 9), x = ri(rng, -4, 4);
    var v = a * x * x + b * x + c, e = quadS(a, b, c);
    return num("Намери стойността на " + e + " при x = " + fmt(x) + ".", v,
      ["Замести x с " + par(x) + "." + (x < 0 ? " Отрицателното число пиши в скоби." : ""), "x<sup>2</sup> = " + par(x) + "<sup>2</sup> = " + (x * x) + ". После: " + fmt(a) + " · " + (x * x) + (b ? " + " + par(b) + " · " + par(x) : "") + (c ? " + " + par(c) : "") + "."],
      fmt(a) + " · " + (x * x) + (b ? " + " + par(b) + " · " + par(x) : "") + (c ? " + " + par(c) : "") + " = " + fmt(v) + ".");
  });

  G("mathLinearBothSides", function (rng) {
    var x0 = ri(rng, -9, 9), a = 0, c = 0;
    while (a === 0 || a === c) { a = ri(rng, -6, 9); c = ri(rng, -6, 9); }
    var b = ri(rng, -20, 20), d = a * x0 + b - c * x0;
    return num("Реши уравнението: " + linS(a, b) + " = " + linS(c, d), x0,
      ["Събери членовете с x вляво, а числата вдясно. При пренасяне знакът се сменя.", a - c === 1 ? "x = " + fmt(d) + (b < 0 ? " + " + fmt(-b) : " − " + fmt(b)) + "." : linS(a - c, 0) + " = " + fmt(d - b) + "." + (a - c === -1 ? " Смени знака на двете страни." : " Раздели на " + par(a - c) + ".")],
      linS(a, b) + " = " + linS(c, d) + (a - c === 1 || (c === 0 && b === 0) ? "" : " → " + linS(a - c, 0) + " = " + fmt(d - b)) + " → x = " + fmt(x0) + ". Проверка: двете страни са равни на " + fmt(a * x0 + b) + ".");
  });

  G("mathProductEq", function (rng) {
    var r1 = ri(rng, -9, 9), r2 = r1;
    while (r2 === r1) r2 = ri(rng, -9, 9);
    var k1 = pick(rng, [1, 1, 2, 3]), k2 = pick(rng, [1, 1, 2]);
    var f1 = r1 === 0 ? (k1 === 1 ? "" : k1) + "x" : binS(-k1 * r1, k1), f2 = r2 === 0 ? (k2 === 1 ? "" : k2) + "x" : binS(-k2 * r2, k2);
    var eq = (r2 === 0 ? f2 + f1 : f1 + f2) + " = 0";   // множител без скоби (kx) отпред: 2x(x − 3) = 0
    var bare = function (f, r) { f = f.replace(/[()]/g, ""); return f === "x" ? (r === 0 ? "първият множител дава x = 0" : f) : f + " = 0 дава x = " + fmt(r); };
    var expl = "Произведението е 0, когато един от множителите е 0: " + (r2 === 0 ? bare(f2, r2) + ", а " + bare(f1, r1) : bare(f1, r1) + ", а " + bare(f2, r2)) + ".";
    var mode = ri(rng, 0, 2);
    var hints = ["Произведение е 0, когато поне един от множителите е 0.", "Реши поотделно " + f1.replace(/[()]/g, "") + " = 0 и " + f2.replace(/[()]/g, "") + " = 0. После " + (mode === 0 ? "събери" : "сравни") + " корените."];
    if (mode === 0) return num("Колко е сборът на корените на " + eq + "?", r1 + r2, hints, expl + " Сборът е " + fmt(r1) + " + " + par(r2) + " = " + fmt(r1 + r2) + ".");
    if (mode === 1) return num("Кой е по-големият корен на " + eq + "?", Math.max(r1, r2), hints, expl + " По-големият корен е " + fmt(Math.max(r1, r2)) + ".");
    return num("Кой е по-малкият корен на " + eq + "?", Math.min(r1, r2), hints, expl + " По-малкият корен е " + fmt(Math.min(r1, r2)) + ".");
  });

  G("mathAbsEq", function (rng) {
    var k = pick(rng, [1, 1, 2, 3]), x2 = ri(rng, -9, 5), dd = ri(rng, 1, 8);
    if (k % 2 === 1 && dd % 2 === 1) dd++;
    var x1 = x2 + dd, c = k * dd / 2, a = -k * (x1 + x2) / 2;
    var eq = "|" + linS(k, a) + "| = " + c;
    var hints = ["|A| = " + c + " означава A = " + c + " или A = −" + c + ".", k === 1 ? "Реши поотделно двете уравнения, после помисли какво се търси." : linS(k, 0) + " = " + fmt(k * x1) + " или " + linS(k, 0) + " = " + fmt(k * x2) + ". Раздели на " + k + "."];
    var expl = "Модулът е " + c + ", когато изразът в него е " + c + " или −" + c + ". " + (k === 1 && a === 0 ? "Корените са " + fmt(x1) + " и " + fmt(x2) + "." : linS(k, a) + " = " + c + " дава x = " + fmt(x1) + ", а " + linS(k, a) + " = −" + c + " дава x = " + fmt(x2) + ".");
    if (rng() < 0.5) return num("Колко е сборът на корените на " + eq + "?", x1 + x2, hints, expl + " Сборът е " + fmt(x1) + " + " + par(x2) + " = " + fmt(x1 + x2) + ".");
    return num("Кой е по-големият корен на " + eq + "?", x1, hints, expl + " По-големият корен е " + fmt(x1) + ".");
  });

  G("mathMotionEq", function (rng) {
    if (rng() < 0.5) {
      var v1 = 5 * ri(rng, 8, 18), v2 = 5 * ri(rng, 8, 18), t = ri(rng, 2, 5), S2 = (v1 + v2) * t;
      return num("Два влака тръгват едновременно един срещу друг от два града на " + S2 + " km един от друг. Скоростите им са " + v1 + " km/h и " + v2 + " km/h. След колко часа ще се срещнат?", t,
        ["За 1 час разстоянието между тях намалява с " + v1 + " + " + v2 + " = " + (v1 + v2) + " km.", "Уравнение: " + (v1 + v2) + " · t = " + S2 + "."],
        (v1 + v2) + "t = " + S2 + " → t = " + t + " h.", "h");
    }
    var D, tt, h, slow, fast, tries = 0;
    do { D = pick(rng, [10, 20, 30, 40]); tt = ri(rng, 1, 5); h = ri(rng, 1, 3); slow = D * tt / h; tries++; }
    while ((slow % 1 !== 0 || slow < 30 || slow > 90 || slow % 5 !== 0) && tries < 200);
    if (slow % 1 !== 0 || slow < 30 || slow > 90 || slow % 5 !== 0) { D = 20; tt = 3; h = 1; slow = 60; }
    fast = slow + D;
    return num("Камион тръгва от град със скорост " + slow + " km/h. След " + pl(h, "час", "часа") + " по същия път тръгва кола със скорост " + fast + " km/h. След колко часа от тръгването си колата ще настигне камиона?", tt,
      ["Когато колата тръгне, камионът е изминал " + slow + " · " + h + " = " + (slow * h) + " km.", "Колата скъсява разстоянието с " + fast + " − " + slow + " = " + D + " km всеки час: " + D + " · t = " + (slow * h) + "."],
      D + "t = " + (slow * h) + " → t = " + tt + " h. Проверка: колата изминава " + (fast * tt) + " km, камионът – " + slow + " · " + (tt + h) + " = " + (slow * (tt + h)) + " km.", "h");
  });

  G("mathSimpleInterest", function (rng) {
    var Kp = 100 * ri(rng, 5, 50), p = pick(rng, [2, 3, 4, 5, 6, 8, 10]), n = ri(rng, 1, 5), I = Kp * p * n / 100;
    var mode = ri(rng, 0, 2);
    if (mode === 0) return num("Колко евро лихва ще донесат " + Kp + " евро за " + pl(n, "година", "години") + " при " + p + " % проста годишна лихва?", I,
      ["Лихвата за 1 година е " + p + " % от вложената сума. После умножи по броя на годините.", n === 1 ? Kp + " · " + p + " : 100 = ?" : "За 1 година: " + Kp + " · " + p + " : 100 = " + (Kp * p / 100) + ". За " + pl(n, "година", "години") + ": " + (Kp * p / 100) + " · " + n + " = ?"],
      Kp + " · " + p + " % · " + n + " = " + I + " евро.", "евро");
    if (mode === 1) return num("Влагаш " + Kp + " евро при " + p + " % проста годишна лихва. Колко евро ще имаш след " + pl(n, "година", "години") + "?", Kp + I,
      ["Лихвата е " + Kp + " · " + p + " % · " + n + ".", "Лихвата е " + I + " евро. Събери я с вложената сума."],
      "Лихва " + I + " евро; общо " + Kp + " + " + I + " = " + (Kp + I) + " евро.", "евро");
    return num("Влог от " + Kp + " евро е донесъл " + I + " евро проста лихва за " + pl(n, "година", "години") + ". Колко процента е годишната лихва?", p,
      ["За 1 година лихвата е " + I + " : " + n + " = " + (I / n) + " евро.", "Колко процента е " + (I / n) + " от " + Kp + "? " + (I / n) + " : " + Kp + " · 100 = ?"],
      "За 1 година лихвата е " + (I / n) + " евро. Сравняваме я с влога: " + (I / n) + " : " + Kp + " · 100% = " + p + "%.", "%");
  });

  G("mathAnglePairs", function (rng) {
    var a = ri(rng, 10, 170);
    if (a === 90) a = 75;
    var mode = ri(rng, 0, 2);
    if (mode === 0) return num("Ъгъл е " + a + "°. Колко градуса е съседният му ъгъл?", 180 - a,
      ["Сборът на два съседни ъгъла е 180°.", "180° − " + a + "° = ?"], "Два съседни ъгъла заедно правят изправен ъгъл, тоест 180°. Другият е 180° − " + a + "° = " + (180 - a) + "°.", "°");
    if (mode === 1) return num("Ъгъл е " + a + "°. Колко градуса е връхният му ъгъл?", a,
      ["Връхните ъгли са равни.", "Връхният ъгъл има същата мярка."], "Връхните ъгли са равни: и двата допълват един и същ съседен ъгъл до 180°. Затова връхният също е " + a + "°.", "°");
    return num("Две прави се пресичат. Един от ъглите е " + a + "°. Колко градуса е сборът на другите три ъгъла?", 360 - a,
      ["Четирите ъгъла около точката имат сбор 360°.", "360° − " + a + "° = ?"], "Четирите ъгъла около пресечната точка правят пълен ъгъл, тоест 360°. Другите три са 360° − " + a + "° = " + (360 - a) + "°.", "°");
  });

  G("mathParallelAngles", function (rng) {
    var a = ri(rng, 20, 160);
    if (a === 90) a = 110;
    var mode = ri(rng, 0, 2), names = ["кръстни", "съответни", "прилежащи"];
    var ans = mode === 2 ? 180 - a : a;
    return num("Правите a и b са успоредни, а правата c ги пресича. Единият от два " + names[mode] + " ъгъла е " + a + "°. Колко градуса е другият?", ans,
      [mode === 2 ? "Прилежащите ъгли при успоредни прави имат сбор 180°." : "При успоредни прави " + names[mode] + "те ъгли са равни.", mode === 2 ? "180° − " + a + "° = ?" : "Другият ъгъл има същата мярка."],
      mode === 2 ? "При успоредни прави сборът на два прилежащи ъгъла е 180°. Другият ъгъл е 180° − " + a + "° = " + ans + "°." : "Правите a и b са успоредни, а тогава " + names[mode] + "те ъгли са равни. Затова и другият е " + a + "°.", "°");
  });

  G("mathTriangleAngles", function (rng) {
    var A = ri(rng, 20, 100), B = ri(rng, 15, 150 - A), Cc = 180 - A - B, mode = ri(rng, 0, 2);
    if (mode === 0) return num("В △ABC ∠A = " + A + "° и ∠B = " + B + "°. Колко градуса е ∠C?", Cc,
      ["Сборът на ъглите в триъгълник е 180°.", "180° − " + A + "° − " + B + "° = ?"], "∠C = 180° − " + A + "° − " + B + "° = " + Cc + "°.", "°");
    if (mode === 1) return num("В △ABC ∠A = " + A + "° и ∠B = " + B + "°. Колко градуса е външният ъгъл при върха C?", A + B,
      ["Външният ъгъл е равен на сбора на двата вътрешни ъгъла, които не са съседни на него.", A + "° + " + B + "° = ?"], "Външният ъгъл при C = " + A + "° + " + B + "° = " + (A + B) + "°.", "°");
    return num("Външният ъгъл при върха C на △ABC е " + (A + B) + "°, а ∠A = " + A + "°. Колко градуса е ∠B?", B,
      ["Външният ъгъл при C = ∠A + ∠B.", (A + B) + "° − " + A + "° = ?"], "∠B = " + (A + B) + "° − " + A + "° = " + B + "°.", "°");
  });

  G("mathIsosceles", function (rng) {
    var mode = ri(rng, 0, 2);
    if (mode === 0) {
      var top = 2 * ri(rng, 10, 80);
      return num("Ъгълът при върха на равнобедрен триъгълник е " + top + "°. Колко градуса е ъгълът при основата?", (180 - top) / 2,
        ["Ъглите при основата са равни, а сборът на трите ъгъла е 180°.", "(180° − " + top + "°) : 2 = ?"], "(180° − " + top + "°) : 2 = " + ((180 - top) / 2) + "°.", "°");
    }
    if (mode === 1) {
      var base = ri(rng, 20, 85);
      return num("Ъгълът при основата на равнобедрен триъгълник е " + base + "°. Колко градуса е ъгълът при върха?", 180 - 2 * base,
        ["Двата ъгъла при основата са равни: по " + base + "°.", "180° − 2 · " + base + "° = ?"], "180° − " + (2 * base) + "° = " + (180 - 2 * base) + "°.", "°");
    }
    var leg = ri(rng, 4, 20), bs = ri(rng, 2, 2 * leg - 1), P2 = 2 * leg + bs;
    return num("Равнобедрен триъгълник има обиколка " + P2 + " cm и основа " + bs + " cm. Колко сантиметра е бедрото?", leg,
      ["Двете бедра са равни: P = 2 · бедро + основа.", "2 · бедро = " + P2 + " − " + bs + " = " + (P2 - bs) + "."], "Бедро = (" + P2 + " − " + bs + ") : 2 = " + leg + " cm.", "cm");
  });

  G("mathRightTriangle", function (rng) {
    var h = 2 * ri(rng, 2, 25), mode = ri(rng, 0, 3);
    if (mode === 0) return num("Хипотенузата на правоъгълен триъгълник е " + h + " cm. Колко сантиметра е медианата към нея?", h / 2,
      ["Медианата към хипотенузата е равна на половината от хипотенузата.", h + " : 2 = ?"], h + " : 2 = " + (h / 2) + " cm.", "cm");
    if (mode === 1) return num("Медианата към хипотенузата на правоъгълен триъгълник е " + (h / 2) + " cm. Колко сантиметра е хипотенузата?", h,
      ["Медианата към хипотенузата е половината от хипотенузата.", (h / 2) + " · 2 = ?"], "Хипотенузата е 2 · " + (h / 2) + " = " + h + " cm.", "cm");
    if (mode === 2) return num("В правоъгълен триъгълник единият остър ъгъл е 30°, а хипотенузата е " + h + " cm. Колко сантиметра е катетът срещу ъгъла от 30°?", h / 2,
      ["Катетът срещу ъгъл 30° е половината от хипотенузата.", h + " : 2 = ?"], h + " : 2 = " + (h / 2) + " cm.", "cm");
    var a = ri(rng, 5, 85);
    return num("Единият остър ъгъл на правоъгълен триъгълник е " + a + "°. Колко градуса е другият остър ъгъл?", 90 - a,
      ["Острите ъгли на правоъгълния триъгълник имат сбор 90°.", "90° − " + a + "° = ?"], "90° − " + a + "° = " + (90 - a) + "°.", "°");
  });

  G("mathLinearIneq", function (rng) {
    var a = pick(rng, [-5, -4, -3, -2, -1, 2, 3, 4, 5]), x0 = ri(rng, -9, 9), b = ri(rng, -10, 10), c = a * x0 + b;
    var sg = pick(rng, [LT, GT, LE, GE]), res = a < 0 ? flipSign(sg) : sg;
    var right = "x " + res + " " + fmt(x0);
    var wrong = distinctWrong(right, ["x " + flipSign(res) + " " + fmt(x0), "x " + res + " " + fmt(-x0), "x " + flipSign(res) + " " + fmt(-x0), "x " + res + " " + fmt(x0 + 1)]);
    return choiceEx(rng, "Реши неравенството: " + linS(a, b) + " " + sg + " " + fmt(c), right, wrong,
      [b ? "Първо премести числото: " + linS(a, 0) + " " + sg + " " + fmt(c - b) + "." : "Раздели двете страни на числото пред x. Какво е то – положително или отрицателно?", a < 0 ? "Делиш на отрицателно число (" + fmt(a) + ") – знакът се обръща." : "Делиш на положително число (" + fmt(a) + ") – знакът се запазва."],
      (b ? "Прехвърляме числото в дясната страна с обратен знак: " + linS(a, 0) + " " + sg + " " + fmt(c - b) + ". " : "") + "Делим двете страни на " + fmt(a) + (a < 0 ? " – отрицателно число, затова знакът се обръща: " : " – положително число, затова знакът се запазва: ") + right + ".");
  });

  G("mathTriangleIneq", function (rng) {
    var a = ri(rng, 2, 12), b = ri(rng, 2, 12), mode = ri(rng, 0, 2);
    if (mode === 0) return num("Две страни на триъгълник са " + a + " cm и " + b + " cm. Третата страна е цяло число сантиметри. Колко е най-голямата ѝ възможна дължина?", a + b - 1,
      ["Всяка страна е по-малка от сбора на другите две.", "Третата е по-малка от " + a + " + " + b + " = " + (a + b) + "."], "Третата страна е по-малка от " + (a + b) + " cm, значи най-много " + (a + b - 1) + " cm.", "cm");
    if (mode === 1) return num("Две страни на триъгълник са " + a + " cm и " + b + " cm. Третата страна е цяло число сантиметри. Колко е най-малката ѝ възможна дължина?", Math.abs(a - b) + 1,
      ["Всяка страна е по-голяма от разликата на другите две.", "Третата е по-голяма от |" + a + " − " + b + "| = " + Math.abs(a - b) + "."], "Третата страна е по-голяма от " + Math.abs(a - b) + " cm, значи поне " + (Math.abs(a - b) + 1) + " cm.", "cm");
    var c = ri(rng, 2, 25), ok = a + b > c && a + c > b && b + c > a;
    var mx = Math.max(a, b, c), rest = a + b + c - mx;
    return { type: "choice", prompt: "Могат ли отсечки с дължини " + a + " cm, " + b + " cm и " + c + " cm да са страни на триъгълник?", choices: ["да", "не"], answer: ok ? 0 : 1,
      hints: ["Провери дали най-голямата отсечка е по-малка от сбора на другите две.", "Най-голямата е " + mx + " cm, сборът на другите е " + rest + " cm."],
      explanation: ok ? "Да: " + mx + " е по-малко от " + rest + "." : "Не: " + mx + " не е по-малко от " + rest + "." };
  });

  G("mathParallelogram", function (rng) {
    var mode = ri(rng, 0, 3), A = ri(rng, 30, 150);
    if (A === 90) A = 65;
    if (mode === 0) return num("В успоредника ABCD ∠A = " + A + "°. Колко градуса е ∠B?", 180 - A,
      ["Съседните ъгли на успоредника имат сбор 180°.", "180° − " + A + "° = ?"], "∠B = 180° − " + A + "° = " + (180 - A) + "°.", "°");
    if (mode === 1) return num("В успоредника ABCD ∠B = " + A + "°. Колко градуса е ∠D?", A,
      ["Срещуположните ъгли на успоредника са равни.", "∠D е срещу ∠B."], "∠D = ∠B = " + A + "°.", "°");
    var a = ri(rng, 3, 20), b = ri(rng, 2, 15);
    if (a === b) b++;
    if (mode === 2) return num("Успоредник има страни " + a + " cm и " + b + " cm. Колко сантиметра е обиколката му?", 2 * (a + b),
      ["Срещуположните страни са равни: P = 2 · (a + b).", "2 · (" + a + " + " + b + ") = ?"], "P = 2 · " + (a + b) + " = " + (2 * (a + b)) + " cm.", "cm");
    var d = 2 * ri(rng, 3, 15);
    return num("Диагоналите на успоредника ABCD се пресичат в точка O. AC = " + d + " cm. Колко сантиметра е AO?", d / 2,
      ["Диагоналите на успоредника се разполовяват.", d + " : 2 = ?"], "AO = " + d + " : 2 = " + (d / 2) + " cm.", "cm");
  });

  G("mathPieChart", function (rng) {
    var mode = ri(rng, 0, 2), p = pick(rng, [5, 10, 15, 20, 25, 30, 40, 50, 60, 75]);
    if (mode === 0) return num("Колко градуса е секторът за " + p + " % в кръгова диаграма?", p * 3.6,
      ["Целият кръг е 360° и показва 100%, значи на 1% отговарят 3,6°.", p + " · 3,6° = ?"], p + " · 3,6° = " + fmt(p * 3.6) + "°.", "°");
    if (mode === 1) return num("Секторът в кръгова диаграма е " + fmt(p * 3.6) + "°. Колко процента от цялото е той?", p,
      ["Целият кръг е 360° и показва 100%, значи на 1% отговарят 3,6°.", fmt(p * 3.6) + " : 3,6 = ?"], "На 1% отговарят 3,6°. Гледаме колко пъти 3,6 се съдържа в " + fmt(p * 3.6) + ": " + fmt(p * 3.6) + " : 3,6 = " + p + ". Секторът е " + p + "% от цялото.", "%");
    var total = pick(rng, [20, 40, 60, 80, 120, 200, 240]);
    if (total * p % 100 !== 0) total = 200;
    return num("Анкетирани са " + total + " ученици. В кръговата диаграма секторът „спорт“ е " + fmt(p * 3.6) + "°. Колко ученици са избрали спорт?", total * p / 100,
      ["Първо намери процента: " + fmt(p * 3.6) + "° : 3,6° = " + p + ", значи " + p + " %.", p + " % от " + total + " = " + total + " · " + p + " : 100."], p + " % от " + total + " = " + pl(total * p / 100, "ученик", "ученици") + ".", "ученици");
  });

  G("mathDiceSum", function (rng) {
    var s = ri(rng, 2, 12), ways = 6 - Math.abs(7 - s);
    var right = fr(ways, 36), wrongC = [];
    [fr(1, 36), fr(1, 6), fr(1, 12), fr(ways, 12), fr(ways + 1, 36), fr(1, 11), fr(5, 36)].forEach(function (w) { if (w !== right && wrongC.indexOf(w) < 0) wrongC.push(w); });
    return choiceEx(rng, "Хвърляме два зара. Каква е вероятността сборът да е " + s + "?", right, wrongC.slice(0, 3),
      ["Всички изходи са 6 · 6 = 36 (първият зар и вторият зар).", "Сбор " + s + " се получава по " + pl(ways, "начин", "начина") + "."],
      "Благоприятни " + ways + " от 36: P = " + ways + "/36" + (right !== ways + "/36" ? " = " + right : "") + ".");
  });

  /* --- умения за 7. клас --- */
  add({
    id: "math.g7.monomials", unitId: "math.g7.expressions", grade: 7, title: "Едночлени",
    summary: "Записваш едночлен в нормален вид и извършваш действия с едночлени.", prereqs: ["math.powers.rules", "math.equations.expressions"],
    lesson: [
      { type: "text", html: "<p><b>Едночлен</b> е произведение на числа и променливи, например 3a<sup>2</sup>b. В <b>нормален вид</b> има един числов множител отпред (<b>коефициент</b>) и всяка буква се среща само веднъж.</p>" },
      { type: "example", html: "<p>2a · 3ab = 6a<sup>2</sup>b. Коефициентът е 6.<br>5x<sup>2</sup> + 3x<sup>2</sup> = 8x<sup>2</sup> – <b>подобните</b> едночлени (с еднаква буквена част) се събират.</p>" },
      { type: "tip", html: "<p><b>Степен</b> на едночлена е сборът от показателите на буквите: 5a<sup>2</sup>b<sup>3</sup> е от 5-та степен.</p>" }
    ],
    exercises: [
      CR("Кой е нормалният вид на 2a · 3b · a?", ["6a<sup>2</sup>b", "5ab", "6ab", "6a<sup>3</sup>b"], 0, ["Умножи числата: 2 · 3.", "a · a = a<sup>2</sup>."], "2 · 3 = 6 и a · a = a<sup>2</sup>, значи 6a<sup>2</sup>b."),
      N("Какъв е коефициентът на едночлена −4x<sup>3</sup>y?", -4, ["Коефициентът е числовият множител.", "Знакът минус е част от коефициента."], "Това е числовият множител пред буквите, заедно със знака си: −4x<sup>3</sup>y = (−4) · x<sup>3</sup> · y. Тройката не е коефициент, а показател на x."),
      N("От коя степен е едночленът 5a<sup>2</sup>b<sup>3</sup>?", 5, ["Събери показателите на буквите.", "2 + 3 = ?"], "2 + 3 = 5, едночленът е от 5-та степен."),
      MR("Кои едночлени са подобни на 3x<sup>2</sup>y?", ["−x<sup>2</sup>y", "3xy<sup>2</sup>", "7yx<sup>2</sup>", "3x<sup>2</sup>"], [0, 2], ["Подобните имат същата буквена част x<sup>2</sup>y.", "7yx<sup>2</sup> = 7x<sup>2</sup>y – редът на буквите не е важен."], "Подобните едночлени имат едни и същи букви с едни и същи показатели. В 3xy<sup>2</sup> на квадрат е y, а не x, а в 3x<sup>2</sup> липсва y. Че числото 3 е същото, няма значение."),
      CR("Опрости: 7m<sup>2</sup> − 3m<sup>2</sup> + m<sup>2</sup>", ["5m<sup>2</sup>", "4m<sup>2</sup>", "5m<sup>6</sup>", "3m<sup>2</sup>"], 0, ["Събираш само коефициентите: 7 − 3 + 1.", "Буквената част m<sup>2</sup> не се променя."], "7 − 3 + 1 = 5, значи 5m<sup>2</sup>."),
      CR("(−2a<sup>2</sup>)<sup>3</sup> = ?", ["−8a<sup>6</sup>", "−6a<sup>5</sup>", "8a<sup>6</sup>", "−8a<sup>5</sup>"], 0, ["Повдигни на трета степен и числото, и буквата: (−2)<sup>3</sup> и (a<sup>2</sup>)<sup>3</sup>.", "Пресметни (−2) · (−2) · (−2). При степен на степен показателите се умножават."], "(−2a<sup>2</sup>)<sup>3</sup> = −8a<sup>6</sup>."),
      N("Намери стойността на едночлена 3a<sup>2</sup>b при a = −2 и b = 5.", 60, ["a<sup>2</sup> = (−2)<sup>2</sup> = 4.", "3 · 4 · 5 = ?"], "3 · 4 · 5 = 60.")
    ],
    generator: "mathMonoMul"
  });

  add({
    id: "math.g7.polynomials", unitId: "math.g7.expressions", grade: 7, title: "Многочлени: събиране и изваждане",
    summary: "Записваш многочлен в нормален вид, събираш и изваждаш многочлени.", prereqs: ["math.g7.monomials"],
    lesson: [
      { type: "text", html: "<p><b>Многочлен</b> е сбор от едночлени, например 3x<sup>2</sup> − 2x + 5. В <b>нормален вид</b> подобните членове са приведени, а членовете са подредени по степени.</p>" },
      { type: "example", html: "<p>(3x<sup>2</sup> − 2x + 5) − (x<sup>2</sup> + 4x − 1) = 3x<sup>2</sup> − 2x + 5 − x<sup>2</sup> − 4x + 1 = 2x<sup>2</sup> − 6x + 6.</p>" },
      { type: "tip", html: "<p>Минус пред скоба сменя знака на <b>всеки</b> член в скобата. Плюс пред скоба не променя нищо.</p>" }
    ],
    exercises: [
      CR("Приведи подобните членове: 4x + 3y − x + 2y", ["3x + 5y", "5x + 5y", "3x + y", "8xy"], 0, ["Събери отделно членовете с x и с y.", "За x: 4 − 1 = ? За y: 3 + 2 = ?"], "4x − x + 3y + 2y = 3x + 5y."),
      CR("(2a − 3) + (5a + 7) = ?", ["7a + 4", "7a − 10", "3a + 4", "7a + 10"], 0, ["Махни скобите – пред тях има плюс.", "За a: 2 + 5 = ? За числата: −3 + 7 = ?"], "(2a − 3) + (5a + 7) = 7a + 4."),
      CR("(x<sup>2</sup> + 2x) − (x<sup>2</sup> − 3x) = ?", ["5x", "−x", "2x<sup>2</sup> + 5x", "2x<sup>2</sup> − x"], 0, ["−(x<sup>2</sup> − 3x) = −x<sup>2</sup> + 3x.", "x<sup>2</sup> − x<sup>2</sup> = 0; 2x + 3x = ?"], "x<sup>2</sup> + 2x − x<sup>2</sup> + 3x = 5x."),
      N("От коя степен е многочленът 3x<sup>4</sup> − 2x<sup>2</sup> + 7?", 4, ["Степента на многочлена е най-голямата степен на член в нормалния му вид.", "Сравни показателите на x в отделните членове."], "Членовете са от степен 4, степен 2 и степен 0 (числото 7 е без x). Най-голямата е 4. Степените на отделните членове не се събират: отговорът не е 6."),
      N("Колко члена има нормалният вид на 2x + 3 − 2x + x<sup>2</sup>?", 2, ["Приведи подобните: 2x − 2x = 0.", "Остават x<sup>2</sup> + 3."], "2x и −2x се унищожават и остава x<sup>2</sup> + 3 – два члена. Числото 4 е броят на членовете преди привеждането."),
      MR("Кои изрази са равни на −(a − b + 3)?", ["−a + b − 3", "−a − b − 3", "b − a − 3", "−a + b + 3"], [0, 2], ["Смени знака на всеки член в скобата.", "В скобата членовете са a, −b и 3. Редът на членовете не е важен."], "−a + b − 3 = b − a − 3.")
    ],
    generator: "mathPolyAddSub"
  });

  add({
    id: "math.g7.poly-multiply", unitId: "math.g7.expressions", grade: 7, title: "Умножение на многочлени",
    summary: "Умножаваш многочлен с едночлен и многочлен с многочлен.", prereqs: ["math.g7.polynomials"],
    lesson: [
      { type: "text", html: "<p>Многочлен по едночлен: a(b + c) = ab + ac.<br>Многочлен по многочлен: всеки член на първия по всеки член на втория: (a + b)(c + d) = ac + ad + bc + bd.</p>" },
      { type: "example", html: "<p>2x(3x − 4) = 6x<sup>2</sup> − 8x.<br>(x + 3)(x − 5) = x<sup>2</sup> − 5x + 3x − 15 = x<sup>2</sup> − 2x − 15.</p>" },
      { type: "tip", html: "<p>Броят на произведенията преди привеждането е (брой членове в първия) · (брой членове във втория). Не пропускай нито едно.</p>" }
    ],
    exercises: [
      CR("2x(3x − 4) = ?", ["6x<sup>2</sup> − 8x", "6x − 8", "5x<sup>2</sup> − 8x", "6x<sup>2</sup> − 4"], 0, ["Умножи 2x по всеки член в скобата.", "2x · 3x = 6x<sup>2</sup>; 2x · (−4) = −8x."], "2x(3x − 4) = 6x<sup>2</sup> − 8x."),
      CR("(x + 2)(x + 5) = ?", ["x<sup>2</sup> + 7x + 10", "x<sup>2</sup> + 10", "x<sup>2</sup> + 7x + 7", "x<sup>2</sup> + 10x + 7"], 0, ["x · x + x · 5 + 2 · x + 2 · 5.", "Събери 5x и 2x. Пресметни и 2 · 5."], "(x + 2)(x + 5) = x<sup>2</sup> + 7x + 10."),
      CR("(a − 3)(a + 4) = ?", ["a<sup>2</sup> + a − 12", "a<sup>2</sup> − a − 12", "a<sup>2</sup> + 7a − 12", "a<sup>2</sup> − 12"], 0, ["a · a + 4a − 3a − 12.", "Приведи подобните членове 4a и −3a."], "(a − 3)(a + 4) = a<sup>2</sup> + a − 12."),
      N("Какъв е коефициентът пред x в (x − 4)(x − 6) след разкриване на скобите?", -10, ["Членовете с x са x · (−6) и (−4) · x.", "−6x − 4x = ?"], "−6x − 4x = −10x, коефициентът е −10."),
      N("Какъв е свободният член (числото без x) в (2x + 3)(x − 5)?", -15, ["Свободният член е произведението на числата в скобите.", "3 · (−5) = ?"], "3 · (−5) = −15."),
      N("Намери стойността на (x + 1)(x − 1) − x<sup>2</sup> при x = 2026.", -1, ["Първо разкрий скобите: (x + 1)(x − 1) = x<sup>2</sup> − 1.", "x<sup>2</sup> − 1 − x<sup>2</sup> = ?"], "Изразът е равен на −1 за всяко x.")
    ],
    generator: "mathBinomialProduct"
  });

  add({
    id: "math.g7.special-products", unitId: "math.g7.expressions", grade: 7, title: "Формули за съкратено умножение",
    summary: "Прилагаш (a ± b)², (a − b)(a + b) и другите формули за съкратено умножение.", prereqs: ["math.g7.poly-multiply"],
    lesson: [
      { type: "text", html: "<p>(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup><br>(a − b)<sup>2</sup> = a<sup>2</sup> − 2ab + b<sup>2</sup><br>(a − b)(a + b) = a<sup>2</sup> − b<sup>2</sup></p>" },
      { type: "example", html: "<p>(x + 3)<sup>2</sup> = x<sup>2</sup> + 6x + 9.<br>99 · 101 = (100 − 1)(100 + 1) = 10 000 − 1 = 9999.</p>" },
      { type: "tip", html: "<p>Има и формули за трета степен: (a ± b)<sup>3</sup> = a<sup>3</sup> ± 3a<sup>2</sup>b + 3ab<sup>2</sup> ± b<sup>3</sup> и (a ± b)(a<sup>2</sup> ∓ ab + b<sup>2</sup>) = a<sup>3</sup> ± b<sup>3</sup>. Честа грешка: (a + b)<sup>2</sup> НЕ е a<sup>2</sup> + b<sup>2</sup>.</p>" }
    ],
    exercises: [
      CR("(x + 4)<sup>2</sup> = ?", ["x<sup>2</sup> + 8x + 16", "x<sup>2</sup> + 16", "x<sup>2</sup> + 4x + 16", "x<sup>2</sup> + 8x + 8"], 0, ["(a + b)<sup>2</sup> = a<sup>2</sup> + 2ab + b<sup>2</sup>.", "Тук a = x и b = 4. Пресметни 2 · x · 4 и 4 · 4."], "(x + 4)<sup>2</sup> = x<sup>2</sup> + 8x + 16."),
      CR("(2a − 1)<sup>2</sup> = ?", ["4a<sup>2</sup> − 4a + 1", "4a<sup>2</sup> + 1", "2a<sup>2</sup> − 4a + 1", "4a<sup>2</sup> − 2a + 1"], 0, ["(2a)<sup>2</sup> = 4a<sup>2</sup>.", "Удвоеното произведение е 2 · 2a · 1, със знак минус."], "(2a − 1)<sup>2</sup> = 4a<sup>2</sup> − 4a + 1."),
      CR("(y − 5)(y + 5) = ?", ["y<sup>2</sup> − 25", "y<sup>2</sup> + 25", "y<sup>2</sup> − 10y − 25", "y<sup>2</sup> − 10"], 0, ["(a − b)(a + b) = a<sup>2</sup> − b<sup>2</sup>.", "Тук a = y и b = 5. Пресметни 5 · 5."], "(y − 5)(y + 5) = y<sup>2</sup> − 25."),
      N("Пресметни удобно: 51<sup>2</sup> − 49<sup>2</sup>", 200, ["a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b).", "(51 − 49)(51 + 49) = 2 · 100."], "2 · 100 = 200."),
      N("Пресметни удобно: 98 · 102", 9996, ["98 = 100 − 2, 102 = 100 + 2.", "100<sup>2</sup> − 2<sup>2</sup> = 10 000 − 4."], "98 · 102 = 10 000 − 4 = 9996."),
      CR("(a + 1)<sup>3</sup> = ?", ["a<sup>3</sup> + 3a<sup>2</sup> + 3a + 1", "a<sup>3</sup> + 1", "a<sup>3</sup> + 3a + 1", "a<sup>3</sup> + a<sup>2</sup> + a + 1"], 0, ["(a + b)<sup>3</sup> = a<sup>3</sup> + 3a<sup>2</sup>b + 3ab<sup>2</sup> + b<sup>3</sup>.", "Тук b = 1: 3a<sup>2</sup> · 1 и 3a · 1<sup>2</sup>."], "(a + 1)<sup>3</sup> = a<sup>3</sup> + 3a<sup>2</sup> + 3a + 1."),
      MR("Кои равенства са верни за всяко x?", ["(x − 3)<sup>2</sup> = x<sup>2</sup> − 6x + 9", "(x + 3)<sup>2</sup> = x<sup>2</sup> + 9", "(x − 3)(x + 3) = x<sup>2</sup> − 9", "(x − 3)<sup>2</sup> = (3 − x)<sup>2</sup>"], [0, 2, 3], ["Провери всяко с формулите.", "(x + 3)<sup>2</sup> има и член 6x. А (3 − x)<sup>2</sup> = 9 − 6x + x<sup>2</sup>."], "Верни са (x − 3)<sup>2</sup> = x<sup>2</sup> − 6x + 9, (x − 3)(x + 3) = x<sup>2</sup> − 9 и (x − 3)<sup>2</sup> = (3 − x)<sup>2</sup>.")
    ],
    generator: "mathSquareBinomial"
  });

  add({
    id: "math.g7.factoring", unitId: "math.g7.expressions", grade: 7, title: "Разлагане на множители",
    summary: "Разлагаш многочлен на множители чрез общ множител, формули и групиране.", prereqs: ["math.g7.special-products"],
    lesson: [
      { type: "text", html: "<p>Да разложиш многочлен на множители значи да го запишеш като <b>произведение</b>. Начини:</p><ul><li>общ множител: 6x<sup>2</sup> + 9x = 3x(2x + 3);</li><li>формули: x<sup>2</sup> − 16 = (x − 4)(x + 4); x<sup>2</sup> + 6x + 9 = (x + 3)<sup>2</sup>;</li><li>групиране: ax + ay + bx + by = a(x + y) + b(x + y) = (a + b)(x + y).</li></ul>" },
      { type: "example", html: "<p>2x<sup>3</sup> − 8x = 2x(x<sup>2</sup> − 4) = 2x(x − 2)(x + 2) – първо общ множител, после формула.</p>" },
      { type: "tip", html: "<p>Провери разлагането, като умножиш обратно. Трябва да получиш дадения многочлен.</p>" }
    ],
    exercises: [
      CR("Разложи на множители: 5a + 15", ["5(a + 3)", "5(a + 15)", "15(a + 5)", "a(5 + 15)"], 0, ["Общият множител на 5a и 15 е 5.", "Раздели 5a и 15 на 5. Частните остават в скобите."], "5a + 15 = 5(a + 3)."),
      CR("Разложи на множители: x<sup>2</sup> − 49", ["(x − 7)(x + 7)", "(x − 7)<sup>2</sup>", "(x − 49)(x + 1)", "x(x − 49)"], 0, ["Това е разлика на квадрати: 49 = 7<sup>2</sup>.", "a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b)."], "x<sup>2</sup> − 49 = (x − 7)(x + 7)."),
      CR("Разложи на множители: a<sup>2</sup> − 10a + 25", ["(a − 5)<sup>2</sup>", "(a + 5)<sup>2</sup>", "(a − 5)(a + 5)", "(a − 25)<sup>2</sup>"], 0, ["25 = 5<sup>2</sup>, а 10a = 2 · a · 5.", "Средният член е с минус: (a − b)<sup>2</sup>."], "a<sup>2</sup> − 10a + 25 = (a − 5)<sup>2</sup>."),
      CR("Разложи на множители: 6x<sup>2</sup> − 4x", ["2x(3x − 2)", "6x(x − 4)", "2x(3x − 4)", "x(6 − 4x)"], 0, ["Общ множител на 6 и 4 е 2; и двата члена имат x.", "Общият множител е 2x. Раздели на него 6x<sup>2</sup> и 4x."], "6x<sup>2</sup> − 4x = 2x(3x − 2)."),
      CR("Разложи чрез групиране: xy + 2x + 3y + 6", ["(x + 3)(y + 2)", "(x + 2)(y + 3)", "(x + 6)(y + 1)", "(x + 1)(y + 6)"], 0, ["Групирай: (xy + 2x) + (3y + 6).", "x(y + 2) + 3(y + 2) = ?"], "x(y + 2) + 3(y + 2) = (x + 3)(y + 2)."),
      N("Пресметни удобно: 37 · 13 + 37 · 87", 3700, ["Изнеси общия множител 37.", "37 · (13 + 87) = 37 · 100."], "37 · 100 = 3700."),
      N("Пресметни удобно: 125<sup>2</sup> − 25<sup>2</sup>", 15000, ["a<sup>2</sup> − b<sup>2</sup> = (a − b)(a + b).", "100 · 150 = ?"], "(125 − 25)(125 + 25) = 100 · 150 = 15 000.")
    ],
    generator: "mathFactor"
  });

  add({
    id: "math.g7.expression-value", unitId: "math.g7.expressions", grade: 7, title: "Числена стойност на израз",
    summary: "Намираш числената стойност на израз, като първо го опростиш.", prereqs: ["math.g7.polynomials"],
    lesson: [
      { type: "text", html: "<p>За да намериш стойността на израз, <b>замести</b> буквите с числата. Ако изразът е сложен, първо го <b>опрости</b> – смятането става по-кратко.</p>" },
      { type: "example", html: "<p>(x + 2)<sup>2</sup> − x(x + 4) при x = 37:<br>x<sup>2</sup> + 4x + 4 − x<sup>2</sup> − 4x = 4. Стойността е 4 за всяко x.</p>" },
      { type: "tip", html: "<p>Отрицателно число замествай в скоби: при x = −3 пиши (−3)<sup>2</sup> = 9, а не −3<sup>2</sup>.</p>" }
    ],
    exercises: [
      N("Намери стойността на 3x<sup>2</sup> − 2x + 1 при x = −2.", 17, ["(−2)<sup>2</sup> = 4, значи 3 · 4 = 12.", "12 − 2 · (−2) + 1 = 12 + 4 + 1."], "12 + 4 + 1 = 17."),
      N("Опрости и пресметни при a = 5: (a + 3)(a − 3) − a<sup>2</sup>", -9, ["(a + 3)(a − 3) = a<sup>2</sup> − 9.", "a<sup>2</sup> − 9 − a<sup>2</sup> = ?"], "(a + 3)(a − 3) = a<sup>2</sup> − 9, затова изразът е a<sup>2</sup> − 9 − a<sup>2</sup> = −9 за всяко a. Проверка при a = 5: 8 · 2 − 25 = 16 − 25 = −9."),
      N("Опрости и пресметни при x = 0,5: 2x(x + 4) − 2x<sup>2</sup>", 4, ["2x(x + 4) = 2x<sup>2</sup> + 8x.", "Остава 8x; 8 · 0,5 = ?"], "Изразът е 8x = 8 · 0,5 = 4."),
      N("Намери стойността на a<sup>2</sup> − 2ab + b<sup>2</sup> при a = 17 и b = 7.", 100, ["a<sup>2</sup> − 2ab + b<sup>2</sup> = (a − b)<sup>2</sup>.", "(17 − 7)<sup>2</sup> = 10<sup>2</sup>."], "(17 − 7)<sup>2</sup> = 100."),
      CR("Изразът (x + 1)<sup>2</sup> − (x − 1)<sup>2</sup> е равен на:", ["4x", "2", "0", "2x<sup>2</sup> + 2"], 0, ["Разкрий двете скоби по формулите.", "(x<sup>2</sup> + 2x + 1) − (x<sup>2</sup> − 2x + 1) = ?"], "x<sup>2</sup> + 2x + 1 − x<sup>2</sup> + 2x − 1 = 4x."),
      N("Намери стойността на x<sup>3</sup> − x при x = −3.", -24, ["(−3)<sup>3</sup> = −27.", "−27 − (−3) = −27 + 3."], "−27 + 3 = −24.")
    ],
    generator: "mathPolyValue"
  });

  add({
    id: "math.g7.equivalent-equations", unitId: "math.g7.equations", grade: 7, title: "Еквивалентни уравнения",
    summary: "Преобразуваш уравнение в еквивалентно и решаваш линейни уравнения.", prereqs: ["math.equations.linear-two-step"],
    lesson: [
      { type: "text", html: "<p><b>Еквивалентни</b> са уравнения с едни и същи корени. Получаваме еквивалентно уравнение, когато:</p><ul><li>прибавим или извадим едно и също число от двете страни (пренасяме член с обратен знак);</li><li>умножим или разделим двете страни с едно и също число, различно от 0.</li></ul>" },
      { type: "example", html: "<p>3(x − 2) = x + 4 → 3x − 6 = x + 4 → 3x − x = 4 + 6 → 2x = 10 → x = 5.</p>" },
      { type: "tip", html: "<p>Уравнението ax = b: при a ≠ 0 има един корен; 0 · x = 0 има безброй много корени; 0 · x = 5 няма корен.</p>" }
    ],
    exercises: [
      N("Реши уравнението: 5x − 7 = 3x + 9", 8, ["Пренеси 3x вляво и −7 вдясно.", "2x = 16."], "5x − 3x = 9 + 7 → 2x = 16 → x = 8."),
      N("Реши уравнението: 2(x + 3) = 4x − 8", 7, ["Разкрий скобите: 2x + 6 = 4x − 8.", "6 + 8 = 4x − 2x → 14 = 2x."], "x = 7. Проверка: 2 · 10 = 20 и 28 − 8 = 20."),
      N("Реши уравнението: x : 3 + 2 = 5", 9, ["Първо извади 2: x : 3 = 3.", "Умножи по 3."], "x : 3 = 3 → x = 9."),
      CR("Колко корена има уравнението 2(x + 1) = 2x + 2?", ["нито един", "точно един", "безброй много"], 2, ["Разкрий скобите отляво.", "Получаваш 2x + 2 = 2x + 2 – вярно за всяко x."], "0 · x = 0 – всяко число е корен."),
      CR("Колко корена има уравнението 3x − 1 = 3x + 4?", ["нито един", "точно един", "безброй много"], 0, ["Пренеси 3x вляво.", "Получаваш 0 · x = 5."], "0 · x = 5 няма решение."),
      MR("Кои уравнения са еквивалентни на 2x = 6?", ["x = 3", "2x + 1 = 7", "x + 3 = 6", "4x = 6"], [0, 1, 2], ["Коренът на 2x = 6 е 3.", "Провери дали 3 е единственият корен на всяко."], "x = 3, 2x + 1 = 7 и x + 3 = 6 имат корен 3; 4x = 6 има корен 1,5."),
      N("Реши уравнението: 0,5x − 1,5 = 2", 7, ["0,5x = 3,5.", "3,5 : 0,5 = ?"], "Прибавяме 1,5 към двете страни: 0,5x = 3,5. Деленето на 0,5 е същото като умножение по 2, затова x = 7. Проверка: 0,5 · 7 − 1,5 = 3,5 − 1,5 = 2.")
    ],
    generator: "mathLinearBothSides"
  });

  add({
    id: "math.g7.product-equations", unitId: "math.g7.equations", grade: 7, title: "Уравнения (ax + b)(cx + d) = 0",
    summary: "Решаваш уравнения, в които произведение е равно на нула.", prereqs: ["math.g7.equivalent-equations", "math.g7.factoring"],
    lesson: [
      { type: "text", html: "<p>Произведение е равно на 0, когато <b>поне един</b> множител е 0. Затова (x − 3)(x + 5) = 0 дава x − 3 = 0 или x + 5 = 0, т.е. x = 3 или x = −5.</p>" },
      { type: "example", html: "<p>x<sup>2</sup> − 4x = 0 → x(x − 4) = 0 → x = 0 или x = 4.<br>(2x − 6)(x + 1) = 0 → x = 3 или x = −1.</p>" },
      { type: "tip", html: "<p>Не дели двете страни на x – ще изгубиш корена x = 0. По-добре разложи на множители.</p>" }
    ],
    exercises: [
      CR("Кои са корените на (x − 2)(x + 7) = 0?", ["2 и −7", "−2 и 7", "2 и 7", "само 2"], 0, ["Приравни всяка скоба на 0.", "x − 2 = 0 или x + 7 = 0. Реши двете уравнения."], "x = 2 или x = −7."),
      MR("Кои числа са корени на x(x − 6) = 0?", ["0", "6", "−6", "1"], [0, 1], ["Множителите са x и (x − 6).", "x = 0 или x − 6 = 0."], "Произведение е 0, когато поне един множител е 0: x = 0 или x − 6 = 0, тоест x = 6. Числото −6 не е корен: (−6) · (−12) = 72."),
      N("Колко е сборът на корените на (x − 4)(x + 1) = 0?", 3, ["Корените са 4 и −1.", "4 + (−1) = ?"], "4 + (−1) = 3."),
      N("Колко е произведението на корените на (2x − 6)(x + 5) = 0?", -15, ["2x − 6 = 0 → x = 3; x + 5 = 0 → x = −5.", "3 · (−5) = ?"], "3 · (−5) = −15."),
      CR("Реши: x<sup>2</sup> − 9 = 0", ["3 и −3", "само 3", "9 и −9", "няма корени"], 0, ["Разложи: (x − 3)(x + 3) = 0.", "Всяка скоба дава по един корен."], "x = 3 или x = −3."),
      N("Кой е по-големият корен на x<sup>2</sup> = 5x?", 5, ["Пренеси: x<sup>2</sup> − 5x = 0 → x(x − 5) = 0.", "Приравни на 0 всеки от двата множителя."], "x<sup>2</sup> − 5x = x(x − 5) = 0 дава корените 0 и 5. Проверка: 5<sup>2</sup> = 25 = 5 · 5. Ако разделиш двете страни на x, губиш корена 0.")
    ],
    generator: "mathProductEq"
  });

  add({
    id: "math.g7.abs-equations", unitId: "math.g7.equations", grade: 7, title: "Уравнения с модул",
    summary: "Решаваш уравнения от вида |ax + b| = c.", prereqs: ["math.g7.equivalent-equations", "math.integers.intro"],
    lesson: [
      { type: "text", html: "<p>|a| е разстоянието от a до 0 на числовата ос. За уравнението |x| = c:</p><ul><li>c > 0: два корена, x = c или x = −c;</li><li>c = 0: един корен, x = 0;</li><li>c е отрицателно: няма корен.</li></ul>" },
      { type: "example", html: "<p>|x − 2| = 5 → x − 2 = 5 или x − 2 = −5 → x = 7 или x = −3.</p>" },
      { type: "tip", html: "<p>Провери корените, като ги заместиш: |7 − 2| = 5 и |−3 − 2| = 5.</p>" }
    ],
    exercises: [
      CR("Реши: |x| = 4", ["4 и −4", "само 4", "само −4", "няма корени"], 0, ["Кои числа са на разстояние 4 от нулата?", "Едното е вдясно, другото – вляво от 0."], "x = 4 или x = −4."),
      CR("Реши: |x| = −3", ["3 и −3", "само −3", "няма корени", "0"], 2, ["Модулът е разстояние.", "Може ли разстояние да е отрицателно?"], "Модулът не е отрицателен, затова няма корени."),
      N("Колко е сборът на корените на |x − 3| = 5?", 6, ["x − 3 = 5 или x − 3 = −5.", "Корените са 8 и −2."], "8 + (−2) = 6."),
      N("Кой е по-големият корен на |2x + 1| = 9?", 4, ["2x + 1 = 9 или 2x + 1 = −9.", "2x = 8 или 2x = −10. Раздели на 2."], "Модулът е 9, когато вътре има 9 или −9. От 2x + 1 = 9 следва x = 4, а от 2x + 1 = −9 следва x = −5. По-големият е 4."),
      CR("Колко корена има уравнението |x + 6| = 0?", ["нито един", "един", "два"], 1, ["|A| = 0 само когато A = 0.", "x + 6 = 0."], "Един корен: x = −6."),
      MR("Кои числа са корени на |x + 1| = 3?", ["2", "−4", "4", "−2"], [0, 1], ["x + 1 = 3 или x + 1 = −3.", "Извади 1 и в двата случая."], "x + 1 трябва да е на 3 единици от нулата: x + 1 = 3 дава 2, а x + 1 = −3 дава −4. При x = 4 модулът е 5, а при x = −2 е 1.")
    ],
    generator: "mathAbsEq"
  });

  add({
    id: "math.g7.applied-equations", unitId: "math.g7.equations", grade: 7, title: "Задачи за движение, работа и смеси",
    summary: "Моделираш с уравнение задачи за движение, работа, капитал, смеси и сплави.", prereqs: ["math.equations.word-problems", "math.g7.equivalent-equations"],
    lesson: [
      { type: "text", html: "<p>Стъпки: 1) означи неизвестното с x; 2) изрази другите величини чрез x; 3) състави уравнение; 4) реши го; 5) провери отговора в условието.</p>" },
      { type: "example", html: "<p><b>Движение:</b> път = скорост · време. Две коли един срещу друг се приближават със сбора на скоростите си.<br><b>Работа:</b> ако някой свършва работата за 6 часа, за 1 час свършва 1/6 от нея.<br><b>Смеси:</b> 200 g разтвор с 5 % сол съдържа 200 · 0,05 = 10 g сол.</p>" },
      { type: "tip", html: "<p>Нарисувай схема или таблица (скорост, време, път). Така по-лесно ще видиш уравнението.</p>" }
    ],
    exercises: [
      N("Два влака тръгват едновременно един срещу друг от два града на 360 km един от друг. Скоростите им са 70 km/h и 50 km/h. След колко часа ще се срещнат?", 3, ["За 1 час се приближават със 70 + 50 = 120 km.", "120 · t = 360."], "t = 360 : 120 = 3 h.", "h"),
      N("Камион се движи с 60 km/h. Един час след него по същия път тръгва кола с 80 km/h. След колко часа от тръгването си колата ще настигне камиона?", 3, ["Уравнение: 80t = 60(t + 1).", "20t = 60."], "t = 3 h. Проверка: колата изминава 240 km, камионът 60 · 4 = 240 km.", "h"),
      N("Един работник боядисва ограда за 6 часа, а друг – за 3 часа. За колко часа ще я боядисат заедно?", 2, ["За 1 час заедно свършват 1/6 + 1/3 от работата.", "1/6 + 2/6 = 1/2 за час."], "За 1 час – половината, значи цялата за 2 h.", "h"),
      N("Колко грама сол има в 200 g разтвор с 5 % сол?", 10, ["5 % = 0,05.", "200 · 0,05 = ?"], "200 · 0,05 = 10 g.", "g"),
      N("Към 300 g разтвор с 10 % сол добавяме вода и получаваме разтвор с 6 % сол. Колко грама вода сме добавили?", 200, ["Солта не се променя: 300 · 0,1 = 30 g.", "30 = 0,06 · (300 + x)."], "300 + x = 500 → x = 200 g.", "g"),
      CR("Сплав от мед и цинк тежи 120 kg. Медта е с 40 kg повече от цинка. Кое уравнение е вярно, ако цинкът е x kg?", ["x + (x + 40) = 120", "x + 40 = 120", "2x = 120 + 40", "x(x + 40) = 120"], 0, ["Медта е x + 40 kg.", "Цинк + мед = 120."], "x + (x + 40) = 120 → x = 40 kg цинк и 80 kg мед."),
      N("Ани внася сума при 5 % проста годишна лихва. След една година има 1050 евро. Колко евро е внесла?", 1000, ["Ако е внесла x, след година има x + 0,05x = 1,05x.", "1,05x = 1050."], "x = 1050 : 1,05 = 1000 евро.", "евро")
    ],
    generator: "mathMotionEq"
  });

  add({
    id: "math.g7.interest", unitId: "math.g7.equations", grade: 7, title: "Проста лихва",
    summary: "Пресмяташ проста лихва и сумата след лихвата.", prereqs: ["math.percent.problems"],
    lesson: [
      { type: "text", html: "<p><b>Лихва</b> е сумата, която банката плаща за вложените пари. При <b>проста лихва</b> всяка година лихвата е една и съща: <b>лихва = капитал · p % · брой години</b>.</p>" },
      { type: "example", html: "<p>1500 евро при 4 % годишна лихва за 3 години: 1500 · 0,04 · 3 = 180 евро лихва. Накрая: 1500 + 180 = 1680 евро.</p>" },
      { type: "tip", html: "<p>Внимавай какво пита задачата: само лихвата или цялата сума (капитал + лихва).</p>" }
    ],
    exercises: [
      N("Колко евро е годишната лихва за 800 евро при 5 % проста лихва?", 40, ["5 % = 0,05.", "800 · 0,05 = ?"], "800 · 0,05 = 40 евро.", "евро"),
      N("Колко евро лихва ще донесат 2000 евро за 3 години при 2 % проста годишна лихва?", 120, ["За година: 2000 · 0,02 = 40 евро.", "За 3 години: 40 · 3."], "40 · 3 = 120 евро.", "евро"),
      N("Влагаш 1200 евро при 3 % проста годишна лихва. Колко евро ще имаш след 2 години?", 1272, ["Лихва за година: 1200 · 0,03 = 36 евро.", "За 2 години: 72 евро. Събери с 1200."], "1200 + 72 = 1272 евро.", "евро"),
      N("Влог от 500 евро е донесъл 60 евро проста лихва за 3 години. Колко процента е годишната лихва?", 4, ["За 1 година: 60 : 3 = 20 евро.", "20 от 500 е колко процента? 20 : 500 · 100."], "20 : 500 · 100 = 4 %.", "%"),
      N("Каква сума трябва да вложиш при 4 % проста годишна лихва, за да получиш 100 евро лихва за 1 година?", 2500, ["4 % от сумата = 100 евро.", "Сума = 100 : 0,04."], "100 : 0,04 = 2500 евро.", "евро"),
      CR("Кое е вярно за простата лихва?", ["Всяка година лихвата е една и съща.", "Всяка година лихвата расте.", "Лихвата се смята върху сумата заедно с предишната лихва.", "Лихвата не зависи от процента."], 0, ["При простата лихва основата е само вложената сума.", "Затова лихвата за всяка година е еднаква."], "При простата лихва процентът се взима все от вложената сума: 100 евро при 5 % носят по 5 евро всяка година. Ако се смяташе и върху старата лихва, лихвата щеше да расте.")
    ],
    generator: "mathSimpleInterest"
  });

  add({
    id: "math.g7.triangle-lines", unitId: "math.g7.geometry", grade: 7, title: "Медиана и ъглополовяща",
    summary: "Познаваш среда на отсечка, медиана и ъглополовяща в триъгълник.", prereqs: ["math.g5.triangles-quads"],
    lesson: [
      { type: "text", html: "<p><b>Среда</b> на отсечка е точката, която я дели на две равни части.<br><b>Медиана</b> в триъгълник е отсечката от връх до средата на срещуположната страна.<br><b>Ъглополовяща</b> на ъгъл е лъчът, който го дели на два равни ъгъла. Ъглополовяща в триъгълник е отсечката от върха до срещуположната страна.</p>" },
      { type: "example", html: "<p>AM е медиана в △ABC и BC = 10 cm → BM = MC = 5 cm.<br>AL е ъглополовяща на ∠A = 80° → ∠BAL = ∠LAC = 40°.</p>" },
      { type: "tip", html: "<p>Всеки триъгълник има 3 медиани и 3 ъглополовящи.</p>" }
    ],
    exercises: [
      N("M е средата на отсечката AB, AB = 14 cm. Колко сантиметра е AM?", 7, ["Средата дели отсечката на две равни части.", "14 : 2 = ?"], "Средата M дели AB на две равни отсечки: AM = MB = 14 : 2 = 7 cm. Проверка: 7 + 7 = 14 cm.", "cm"),
      N("CM е медиана в △ABC и AM = 6 cm. Колко сантиметра е AB?", 12, ["M е средата на AB.", "AB = 2 · AM."], "Медианата от C стига до средата M на срещуположната страна AB. Затова AM = MB = 6 cm и AB = 6 + 6 = 12 cm.", "cm"),
      N("AL е ъглополовяща на ∠BAC = 70°. Колко градуса е ∠BAL?", 35, ["Ъглополовящата дели ъгъла на две равни части.", "70° : 2 = ?"], "Лъчът AL дели ∠BAC на два равни ъгъла – ∠BAL и ∠LAC. Всеки е половината: 70° : 2 = 35°.", "°"),
      N("BD е ъглополовяща в △ABC и ∠ABD = 25°. Колко градуса е ∠ABC?", 50, ["∠ABC е два пъти по-голям от ∠ABD.", "2 · 25° = ?"], "BD дели ∠ABC на две равни части: ∠ABD = ∠DBC = 25°. Дадена е половината, затова целият ъгъл е 25° + 25° = 50°.", "°"),
      CR("Медианата в триъгълник свързва връх с:", ["средата на срещуположната страна", "средата на съседна страна", "върха срещу него", "произволна точка от страната"], 0, ["Помисли за думата „среда“.", "Медианата отива към страната срещу върха."], "Медианата стига точно до средата на страната срещу върха. Ако отсечката отива до друга точка от тази страна, не е медиана, а съседните страни започват от самия връх."),
      N("Колко медиани има един триъгълник?", 3, ["От всеки връх излиза една медиана.", "Колко върха има триъгълникът?"], "Всеки връх има точно една срещуположна страна, а тя има една среда. Трите върха дават три медиани – от A, от B и от C."),
      MR("Кои твърдения са верни?", ["Ъглополовящата дели ъгъла на два равни ъгъла.", "Медианата винаги е перпендикулярна на страната.", "Средата на отсечка я дели на две равни части.", "Триъгълникът има само една медиана."], [0, 2], ["Медианата е перпендикулярна само в някои триъгълници.", "Триъгълникът има 3 медиани."], "Средата дели отсечка, а ъглополовящата – ъгъл, и двете на равни части. Медианата е перпендикулярна на страната само понякога, например към основата на равнобедрен триъгълник, а медианите са три."),
      N("BM е медиана в △ABC. AB = 8 cm, BC = 7 cm и AM = 3 cm. Колко сантиметра е обиколката на △ABC?", 21, ["M е средата на страната AC.", "AC = 2 · 3 cm. Събери трите страни."], "AC = 6 cm, P = 8 + 7 + 6 = 21 cm.", "cm"),
      N("CM е медиана в △ABC, AC = 9 cm и BC = 6 cm. С колко сантиметра обиколката на △AMC е по-голяма от обиколката на △BMC?", 3, ["CM е обща страна, а AM = BM.", "Обиколките се различават само заради AC и BC."], "AM = BM и CM е обща, затова разликата е AC − BC = 9 − 6 = 3 cm.", "cm"),
      N("В △ABC ∠A = 60° и ∠B = 80°. CL е ъглополовяща. Колко градуса е ∠ACL?", 20, ["Първо намери ∠C. Сборът на ъглите в триъгълник е 180°.", "∠C = 40°. Ъглополовящата го дели на две равни части."], "∠C = 180° − 60° − 80° = 40°, ∠ACL = 40° : 2 = 20°.", "°"),
      CR("Точка M е от страната BC на △ABC, BM = 4 cm и MC = 5 cm. Медиана ли е AM?", ["не, защото BM ≠ MC", "да, защото излиза от връх", "да, защото M е от страната BC", "не, защото BC = 9 cm"], 0, ["Медианата минава през средата на страната.", "Сравни двете части на BC."], "За медиана M трябва да е средата на BC. Средата е на 9 : 2 = 4,5 cm от B, а M е на 4 cm. Това, че M е от страната BC, не стига."),
      T("Точка L е от страната BC на △ABC и ∠BAL = ∠LAC. Как се нарича отсечката AL?", ["ъглополовяща", "ъглополовящата", "ъглополовяща на ∠A"], ["AL дели ∠A на две равни части.", "Името идва от „ъгъл“ и „половина“."], "От върха A отсечката дели ∠A на два равни ъгъла. Не я бъркай с медианата: за нея трябва BL = LC, тоест да дели на две равни части страната, а не ъгъла."),
      MR("AM е медиана в △ABC. Кои равенства са верни винаги?", ["BM = MC", "BC = 2 · BM", "∠BAM = ∠MAC", "AB = AC"], [0, 1], ["M е средата на BC.", "Медианата може да не дели ъгъла на две равни части."], "M е средата на BC, затова BM = MC и BC = 2 · BM. Другите две са верни само в някои триъгълници.")
    ]
  });

  add({
    id: "math.g7.angle-pairs", unitId: "math.g7.geometry", grade: 7, title: "Съседни и връхни ъгли",
    summary: "Намираш съседни и връхни ъгли.", prereqs: ["math.geometry.angles"],
    lesson: [
      { type: "text", html: "<p><b>Съседни ъгли</b> имат общо рамо, а другите им рамене са противоположни лъчи. Сборът им е <b>180°</b>.<br><b>Връхни ъгли</b>: раменете на единия са продължения на раменете на другия. Връхните ъгли са <b>равни</b>.</p>" },
      { type: "example", html: "<p>Две прави се пресичат и единият ъгъл е 65°. Тогава: връхният му е 65°, а двата съседни са по 180° − 65° = 115°.</p>" },
      { type: "tip", html: "<p>Около точката на пресичане четирите ъгъла имат сбор 360°.</p>" }
    ],
    exercises: [
      N("Ъгъл е 40°. Колко градуса е съседният му ъгъл?", 140, ["Сборът на съседните ъгли е 180°.", "180° − 40° = ?"], "180° − 40° = 140°.", "°"),
      N("Ъгъл е 123°. Колко градуса е връхният му ъгъл?", 123, ["Връхните ъгли са равни.", "Същата мярка."], "Раменете на връхния ъгъл са продължения на раменете на дадения, затова ъглите са равни. Съседният ъгъл е друг: 180° − 123° = 57°.", "°"),
      N("Два съседни ъгъла се отнасят както 1 : 2. Колко градуса е по-малкият?", 60, ["Сборът им е 180°, а частите са 1 + 2 = 3.", "180° : 3 = ?"], "Една част е 60°: ъглите са 60° и 120°.", "°"),
      N("Един от двата съседни ъгъла е с 30° по-голям от другия. Колко градуса е по-големият?", 105, ["x + (x + 30°) = 180°.", "2x = 150°, x = 75°."], "Ъглите са 75° и 105°.", "°"),
      N("Две прави се пресичат. Един от ъглите е 70°. Колко градуса е сборът на другите три ъгъла?", 290, ["Четирите ъгъла имат сбор 360°.", "360° − 70° = ?"], "360° − 70° = 290°.", "°"),
      CR("Сборът на два съседни ъгъла е:", ["180°", "90°", "360°", "зависи от ъглите"], 0, ["Двата съседни ъгъла образуват изправен ъгъл.", "Изправеният ъгъл е равен на два прави ъгъла."], "Външните рамене на двата ъгъла лежат на една права, затова заедно те са 180°. Може да са 50° и 130° или 90° и 90° – сборът е все същият."),
      MR("Две прави се пресичат. Единият ъгъл е 50°. Кои мерки имат другите три ъгъла?", ["50°", "130°", "40°", "310°"], [0, 1], ["Връхният е равен на 50°.", "Съседните са по 180° − 50°."], "Връхният на 50° също е 50°, а двата съседни са по 180° − 50° = 130°. Проверка: 50° + 130° + 50° + 130° = 360°. Ъгъл 40° би допълнил 50° до 90°, а не до 180°.")
    ],
    generator: "mathAnglePairs"
  });

  add({
    id: "math.g7.parallel-lines", unitId: "math.g7.geometry", grade: 7, title: "Успоредни прави и ъгли",
    summary: "Използваш кръстни, съответни и прилежащи ъгли при успоредни прави.", prereqs: ["math.g7.angle-pairs"],
    lesson: [
      { type: "text", html: "<p>Правата c пресича успоредните прави a и b. Тогава:</p><ul><li><b>кръстните</b> ъгли са равни;</li><li><b>съответните</b> ъгли са равни;</li><li><b>прилежащите</b> (едностранните) ъгли имат сбор 180°.</li></ul>" },
      { type: "example", html: "<p>a ∥ b и единият кръстен ъгъл е 72° → другият кръстен ъгъл също е 72°, а прилежащият на него е 108°.</p>" },
      { type: "tip", html: "<p><b>Признак:</b> ако кръстните (или съответните) ъгли са равни, или прилежащите имат сбор 180°, то правите са успоредни.</p>" }
    ],
    exercises: [
      N("a ∥ b, правата c ги пресича. Единият кръстен ъгъл е 72°. Колко градуса е другият кръстен ъгъл?", 72, ["При успоредни прави кръстните ъгли са равни.", "Същата мярка."], "Щом правите са успоредни, c ги пресича под един и същ наклон и кръстните ъгли са равни. Ъгълът 180° − 72° = 108° е прилежащият, а не кръстният.", "°"),
      N("a ∥ b, правата c ги пресича. Единият от два прилежащи ъгъла е 115°. Колко градуса е другият?", 65, ["Прилежащите ъгли имат сбор 180°.", "180° − 115° = ?"], "180° − 115° = 65°.", "°"),
      N("a ∥ b, правата c ги пресича. Колко градуса е съответният ъгъл на ъгъл от 48°?", 48, ["Съответните ъгли при успоредни прави са равни.", "Същата мярка."], "Съответните ъгли са на едно и също място спрямо a и спрямо b. Правите имат една посока, затова c ги пресича еднакво – пак 48°. Сбор 180° имат прилежащите ъгли.", "°"),
      CR("Две прави, пресечени от трета, образуват кръстни ъгли 75° и 75°. Какви са правите?", ["успоредни", "перпендикулярни", "пресичащи се", "не може да се каже"], 0, ["Спомни си признака за успоредност.", "Равни ли са кръстните ъгли? Какво следва от това?"], "Равните кръстни ъгли са признак за успоредност. Ако двата ъгъла бяха различни, например 75° и 70°, правите щяха да се пресекат."),
      CR("Две прави, пресечени от трета, образуват прилежащи ъгли 100° и 90°. Успоредни ли са правите?", ["да", "не", "не може да се каже"], 1, ["При успоредни прави прилежащите ъгли имат сбор 180°.", "100° + 90° = 190°."], "190° ≠ 180°, значи правите не са успоредни."),
      N("a ∥ b. Два прилежащи ъгъла се отнасят както 2 : 3. Колко градуса е по-големият?", 108, ["Сборът им е 180°, частите са 2 + 3 = 5.", "Една част е 36°."], "3 · 36° = 108°.", "°")
    ],
    generator: "mathParallelAngles"
  });

  add({
    id: "math.g7.triangle-angles", unitId: "math.g7.geometry", grade: 7, title: "Ъгли в триъгълник и четириъгълник",
    summary: "Използваш сбора на ъглите и външния ъгъл на триъгълник.", prereqs: ["math.g7.parallel-lines"],
    lesson: [
      { type: "text", html: "<p>Сборът на ъглите в <b>триъгълник</b> е <b>180°</b>, а в <b>четириъгълник</b> – <b>360°</b>.<br><b>Външен ъгъл</b> на триъгълник е съседен на вътрешен ъгъл. Той е равен на сбора на двата вътрешни ъгъла, които не са съседни на него.</p>" },
      { type: "example", html: "<p>∠A = 50°, ∠B = 60° → ∠C = 180° − 110° = 70°. Външният ъгъл при C е 50° + 60° = 110°.</p>" },
      { type: "tip", html: "<p>Триъгълникът може да има най-много един прав или един тъп ъгъл.</p>" }
    ],
    exercises: [
      N("В △ABC ∠A = 47° и ∠B = 68°. Колко градуса е ∠C?", 65, ["Сборът на ъглите е 180°.", "180° − 47° − 68° = ?"], "Трите ъгъла имат сбор 180°, затова ∠C = 180° − (47° + 68°) = 180° − 115° = 65°. Проверка: 47° + 68° + 65° = 180°.", "°"),
      N("Външният ъгъл при върха C на △ABC е 130°, а ∠A = 55°. Колко градуса е ∠B?", 75, ["Външният ъгъл при C = ∠A + ∠B.", "130° − 55° = ?"], "Външният ъгъл при C е сбор на ∠A и ∠B: 130° = 55° + ∠B, значи ∠B = 75°. Проверка: вътрешният ∠C е 180° − 130° = 50° и 55° + 75° + 50° = 180°.", "°"),
      N("Три от ъглите на четириъгълник са 80°, 95° и 110°. Колко градуса е четвъртият?", 75, ["Сборът на ъглите в четириъгълник е 360°.", "360° − 285° = ?"], "Диагоналът дели четириъгълника на два триъгълника, затова сборът на ъглите е 2 · 180° = 360°. Дадените правят 80° + 95° + 110° = 285° и остават 75°.", "°"),
      N("Ъглите на триъгълник се отнасят както 1 : 2 : 3. Колко градуса е най-големият?", 90, ["Частите са 1 + 2 + 3 = 6, а сборът е 180°.", "Една част е 30°."], "3 · 30° = 90°.", "°"),
      CR("Може ли триъгълник да има два тъпи ъгъла?", ["да", "не"], 1, ["Тъпият ъгъл е над 90°.", "Два тъпи ъгъла имат сбор над 180°."], "Не: сборът на всички ъгли е само 180°."),
      N("Колко градуса е всеки ъгъл на равностранен триъгълник?", 60, ["Трите ъгъла са равни.", "180° : 3 = ?"], "Равните страни дават равни ъгли, а сборът им е 180°: 180° : 3 = 60°. Размерът няма значение – и малкият, и големият равностранен триъгълник имат ъгли по 60°.", "°")
    ],
    generator: "mathTriangleAngles"
  });

  add({
    id: "math.g7.constructions", unitId: "math.g7.geometry", grade: 7, title: "Основни построения",
    summary: "Построяваш ъгъл, равен на даден, успоредна и перпендикулярна права.", prereqs: ["math.g7.parallel-lines"],
    lesson: [
      { type: "text", html: "<p>В <b>построителните задачи</b> ползваме само <b>линийка</b> (за прави) и <b>пергел</b> (за окръжности и за пренасяне на отсечки).</p><ul><li>ъгъл, равен на даден;</li><li>сбор и разлика на ъгли;</li><li>права, успоредна на дадена;</li><li>перпендикуляр към права.</li></ul>" },
      { type: "example", html: "<p>Ъгъл, равен на ∠AOB: с център O чертаеш дъга, която пресича раменете в M и N. Същата дъга чертаеш с център в началото на новия лъч. После пренасяш разстоянието MN с пергела.</p>" },
      { type: "tip", html: "<p>През точка извън права минава <b>точно една</b> права, успоредна на дадената. Две прави, перпендикулярни на трета, са успоредни.</p>" }
    ],
    exercises: [
      CR("Колко прави, успоредни на дадена права, минават през точка извън нея?", ["точно една", "две", "безброй много", "нито една"], 0, ["Това е аксиомата за успоредните прави.", "Права през точката е успоредна само ако не пресича дадената."], "През точката минават безброй прави, но само една не пресича дадената. Завъртиш ли я и съвсем малко, тя вече ще я пресече. Това е аксиомата за успоредните прави."),
      MR("Кои инструменти ползваме в построителните задачи?", ["линийка без деления", "пергел", "транспортир", "калкулатор"], [0, 1], ["Не мерим ъгли в градуси.", "Чертаем прави и окръжности."], "С линийката чертаем прави, а с пергела чертаем окръжности и пренасяме отсечки. Транспортирът мери градуси, а в построителните задачи нищо не мерим."),
      CR("Две прави, перпендикулярни на една и съща права, са:", ["успоредни", "перпендикулярни една на друга", "пресичащи се под 45°", "съвпадащи винаги"], 0, ["И двете образуват 90° с третата права.", "Съответните ъгли са равни."], "И двете сключват по 90° с третата права. Съответните ъгли са равни, а това е признак за успоредност. Ако се пресичаха, щеше да се получи триъгълник с два прави ъгъла, а такъв няма."),
      N("Построяваме ъгъл, равен на сбора на ъгли от 35° и 48°. Колко градуса е той?", 83, ["Сборът на ъглите е 35° + 48°.", "35 + 48 = ?"], "35° + 48° = 83°.", "°"),
      N("Построяваме разликата на ъгли от 110° и 45°. Колко градуса е тя?", 65, ["110° − 45° = ?", "Извади първо 40, после още 5."], "110° − 45° = 65°.", "°"),
      CR("За да построим ъгъл, равен на даден, първо чертаем с пергела:", ["дъга с център върха на дадения ъгъл", "окръжност с център произволна точка", "права през върха", "перпендикуляр към рамото"], 0, ["Дъгата пресича двете рамене.", "Центърът е във върха на ъгъла."], "Дъгата с център върха отсича равни отсечки от двете рамене. После чертаем същата дъга при новия лъч и с пергела пренасяме разстоянието между двете точки."),
      T("Как се нарича правата, която минава през средата на отсечка и е перпендикулярна на нея?", ["симетрала", "симетралата"], ["Тя е свързана със симетрията.", "Всяка нейна точка е на равни разстояния от краищата на отсечката."], "Трябват и двете условия: през средата и под прав ъгъл. Точките от тази права са еднакво далеч от двата края. Ъглополовящата е за друго – тя дели ъгъл, а не отсечка."),
      N("Пренасяш с пергела ъгъл 25° три пъти, един до друг. Колко градуса е целият ъгъл?", 75, ["Получава се сбор на три равни ъгъла.", "25° + 25° + 25° = ?"], "3 · 25° = 75°.", "°"),
      CR("Мира строи ъгъл, равен на ∠AOB. Втората дъга чертае с друг разтвор на пергела. Ще излезе ли ъгълът верен?", ["не, радиусите трябва да са равни", "да, стига да пренесе точно MN", "да, радиусът няма значение", "да, ако новият лъч е по-дълъг"], 0, ["Сравни двете дъги в примера от урока.", "Дължината на MN зависи от разтвора на пергела."], "Двете дъги трябва да са с един и същ радиус. Иначе отсечката MN не дава същия ъгъл."),
      N("През точка от права g построяваш перпендикуляр към g. Получават се два съседни ъгъла. Колко градуса е всеки от тях?", 90, ["Двата съседни ъгъла са равни.", "Сборът им е 180°. Раздели го на 2."], "180° : 2 = 90°. Ъглите са прави.", "°"),
      CR("Права c минава през точка M и пресича правата a. Какво построяваме при M, за да получим права, успоредна на a?", ["равен съответен ъгъл", "ъгъл, два пъти по-голям", "прав ъгъл към правата c", "симетралата на отсечка от c"], 0, ["Спомни си признаците за успоредни прави.", "Новата права и a трябва да сключват с c едни и същи ъгли."], "Ако съответните ъгли са равни, правите са успоредни."),
      T("С кой инструмент пренасяме отсечка, без да мерим дължината ѝ?", ["пергел", "с пергел", "пергелът", "пергела"], ["С него се чертаят и окръжности.", "Единият му край е игла, а другият – графит."], "Разтваряме пергела колкото отсечката и я пренасяме."),
      N("Правите a и b са перпендикулярни на c. Права d пресича a под ъгъл 35°. Колко градуса е острият ъгъл между d и b?", 35, ["Как са разположени a и b една спрямо друга?", "a ∥ b. Съответните ъгли при правата d са равни."], "a ∥ b, затова d пресича двете прави под един и същ ъгъл – 35°.", "°")
    ]
  });

  add({
    id: "math.g7.theorem", unitId: "math.g7.geometry", grade: 7, title: "Определение и теорема",
    summary: "Различаваш определение, аксиома и теорема, условие и заключение.", prereqs: ["math.g6.logic"],
    lesson: [
      { type: "text", html: "<p><b>Определение</b> казва какво е едно понятие. <b>Аксиома</b> е твърдение, което приемаме без доказателство. <b>Теорема</b> е твърдение, което доказваме.</p>" },
      { type: "example", html: "<p>„<b>Ако</b> два ъгъла са връхни, <b>то</b> те са равни.“ Условие: ъглите са връхни. Заключение: ъглите са равни.<br>Обратното твърдение е „Ако два ъгъла са равни, то те са връхни“ – то не е вярно.</p>" },
      { type: "tip", html: "<p>Доказателство чрез <b>допускане на противното</b>: допускаме, че заключението не е вярно, и стигаме до нещо невъзможно.</p>" }
    ],
    exercises: [
      CR("„Ако два ъгъла са връхни, то те са равни.“ Кое е условието?", ["двата ъгъла са връхни", "ъглите са равни", "ъглите са съседни"], 0, ["Условието е след „ако“.", "Заключението е след „то“."], "Условието е това, което ни е дадено – между „ако“ и „то“. „Ъглите са равни“ стои след „то“: това е заключението, което доказваме."),
      CR("„Ако триъгълникът е равностранен, то ъглите му са по 60°.“ Кое е заключението?", ["ъглите му са по 60°", "триъгълникът е равностранен", "триъгълникът има три страни"], 0, ["Заключението е след „то“.", "Какво следва от условието?"], "След „то“ стои онова, което следва: ъглите са по 60°. „Триъгълникът е равностранен“ е условието – от него тръгваме."),
      CR("Кое от изброените е определение?", ["Медиана е отсечката, която свързва връх със средата на срещуположната страна.", "Връхните ъгли са равни.", "Сборът на ъглите в триъгълник е 180°."], 0, ["Определението казва какво е понятието.", "Другите две са твърдения, които се доказват."], "„Медиана е отсечката…“ казва какво е медиана. Това е определение. Другите са теореми."),
      CR("„През две точки минава точно една права.“ Това е:", ["аксиома", "теорема", "определение"], 0, ["Това твърдение се приема без доказателство.", "То е в основата на геометрията."], "Аксиомата се приема без доказателство и на нея стъпват другите твърдения. Теоремата се доказва, а определението обяснява какво значи една дума."),
      CR("Кое е обратното твърдение на „Ако едно число се дели на 4, то се дели на 2“?", ["Ако едно число се дели на 2, то се дели на 4.", "Ако едно число не се дели на 4, то не се дели на 2.", "Всяко число се дели на 2."], 0, ["В обратното твърдение условието и заключението си сменят местата.", "Новото условие е „се дели на 2“."], "Разменяме частите след „ако“ и след „то“. Тук обратното не е вярно: 6 се дели на 2, но не се дели на 4. Ако само сложиш „не“ в двете части, местата им не се сменят."),
      CR("Вярно ли е твърдението „Ако едно число се дели на 2, то се дели на 4“?", ["да", "не"], 1, ["Опитай с числото 6.", "6 се дели на 2. А дели ли се на 4?"], "Не е вярно: 6 е контрапример."),
      MR("Кои от изброените са теореми (доказват се)?", ["Сборът на ъглите в триъгълник е 180°.", "Връхните ъгли са равни.", "Ъглополовяща е лъчът, който дели ъгъла на два равни ъгъла."], [0, 1], ["Третото казва какво е понятие.", "Определенията не се доказват."], "Теоремите за връхните ъгли и за сбора на ъглите в триъгълник се доказват. „Ъглополовяща е лъчът…“ е определение."),
      T("Един пример показва, че твърдението не е вярно. Как се нарича такъв пример?", ["контрапример", "контрапримерът"], ["Числото 9 е такъв пример за „Всяко нечетно число е просто“.", "Думата започва с „контра…“."], "За твърдение с „всяко“ стига един случай, който не пасва. „Всяко просто число е нечетно“ се опровергава с числото 2 – то е просто, но е четно."),
      N("„Всяко естествено число, което се дели на 3, се дели и на 6.“ Кое е най-малкото число, което показва, че това не е вярно?", 3, ["Търси число, което се дели на 3, но не се дели на 6.", "Провери по ред числата, които се делят на 3. Започни от най-малкото."], "3 се дели на 3, но не се дели на 6. То е най-малкият контрапример."),
      CR("Допускаме, че правите a и b се пресичат, и стигаме до нещо невъзможно. Какво сме доказали?", ["a и b не се пресичат", "a и b са перпендикулярни", "a и b се пресичат в една точка", "нищо"], 0, ["Това е доказателство чрез допускане на противното.", "Щом допускането води до невъзможно, то е грешно."], "Щом от „a и b се пресичат“ следва нещо невъзможно, това допускане е грешно. Остава противното: a и b не се пресичат. Така се доказва чрез допускане на противното."),
      T("„Равнобедрен е триъгълникът, който има две равни страни.“ Какво е това изречение: определение, аксиома или теорема?", ["определение", "определението"], ["Помисли дали изречението доказва нещо, или обяснява дума.", "То казва какво значи „равнобедрен триъгълник“."], "То казва кой триъгълник наричаме „равнобедрен“ и няма какво да се доказва. Теорема е „Ъглите при основата му са равни“ – това се доказва."),
      CR("На кое твърдение и обратното е вярно?", ["Ако триъгълник е равностранен, ъглите му са равни.", "Ако два ъгъла са връхни, то те са равни помежду си.", "Ако едно число завършва на 4, то е четно."], 0, ["Размени условието и заключението във всяко твърдение.", "Потърси контрапример: числото 6 или два равни ъгъла на различни места."], "Триъгълник с три равни ъгъла е равностранен. Равните ъгли обаче може да не са връхни, а 6 е четно, но не завършва на 4."),
      MR("Кои числа са контрапримери за „Ако едно число се дели на 2, то завършва на 4“?", ["6", "14", "7", "20"], [0, 3], ["Контрапримерът изпълнява условието, но не и заключението.", "Първо махни числата, които не се делят на 2."], "6 и 20 се делят на 2, но не завършват на 4. 14 завършва на 4, а 7 не изпълнява условието.")
    ]
  });

  add({
    id: "math.g7.congruent", unitId: "math.g7.congruent", grade: 7, title: "Еднакви триъгълници",
    summary: "Прилагаш признаците за еднаквост на триъгълници.", prereqs: ["math.g7.triangle-angles"],
    lesson: [
      { type: "text", html: "<p>Два триъгълника са <b>еднакви</b>, ако съответните им страни и ъгли са равни. Признаци за еднаквост:</p><ul><li><b>I</b> – две страни и ъгълът между тях;</li><li><b>II</b> – страна и двата ъгъла към нея;</li><li><b>III</b> – три страни.</li></ul>" },
      { type: "example", html: "<p>AB = MN, BC = NP и ∠B = ∠N → △ABC ≅ △MNP по I признак. Тогава и AC = MP, ∠A = ∠M, ∠C = ∠P.</p>" },
      { type: "tip", html: "<p>Три равни ъгъла НЕ стигат: малък и голям равностранен триъгълник имат еднакви ъгли, но не са еднакви.</p>" }
    ],
    exercises: [
      CR("△ABC и △MNP: AB = MN, BC = NP, ∠B = ∠N. По кой признак са еднакви?", ["I (две страни и ъгълът между тях)", "II (страна и два ъгъла към нея)", "III (три страни)", "не са еднакви"], 0, ["∠B е между страните AB и BC.", "Кои равни елементи са дадени: само страни или и ъгъл?"], "Равни са две двойки страни и ъгълът при B, който е точно между AB и BC. За II признак трябват два ъгъла, а за III – три страни."),
      CR("△ABC и △MNP: AB = MN, ∠A = ∠M, ∠B = ∠N. По кой признак са еднакви?", ["I", "II", "III", "не са еднакви"], 1, ["Ъглите A и B са при страната AB.", "Страна и двата ъгъла към нея."], "Дадени са една страна, AB = MN, и двата ъгъла към нея – при A и при B. За I признак трябват две страни, а за III – три."),
      CR("△ABC и △KLM: AB = KL, BC = LM, AC = KM. По кой признак са еднакви?", ["I", "II", "III", "не са еднакви"], 2, ["Дадени са три страни.", "Кой признак е за три страни?"], "Трите страни на единия триъгълник са равни на трите страни на другия и това стига. Ъгли не са дадени, а I и II признак искат поне един ъгъл."),
      CR("Два триъгълника имат съответно равни ъгли. Непременно ли са еднакви?", ["да", "не"], 1, ["Помисли за малък и голям равностранен триъгълник.", "Ъглите им са по 60°. А равни ли са страните им?"], "Не: равни ъгли не стигат."),
      N("△ABC ≅ △KLM, AB = 7 cm, BC = 9 cm, AC = 5 cm. Колко сантиметра е LM?", 9, ["LM съответства на BC.", "Съответните страни са равни."], "LM = BC = 9 cm.", "cm"),
      N("△ABC ≅ △DEF, ∠A = 40°, ∠B = 75°. Колко градуса е ∠F?", 65, ["∠F съответства на ∠C.", "∠C = 180° − 40° − 75°."], "∠F = ∠C = 65°.", "°"),
      MR("Кои данни стигат, за да са еднакви два триъгълника?", ["три съответно равни страни", "две страни и ъгълът между тях", "три съответно равни ъгъла", "страна и двата ъгъла към нея"], [0, 1, 3], ["Сравни с признаците I, II и III.", "Само ъгли не стигат."], "Това са трите признака за еднаквост. Три равни ъгъла дават само еднаква форма: равностранни триъгълници със страни 2 cm и 5 cm имат ъгли по 60°, а не са еднакви."),
      N("△ABC ≅ △PQR, AB = 6 cm, BC = 8 cm и PR = 5 cm. Колко сантиметра е обиколката на △ABC?", 19, ["Коя страна на △ABC съответства на PR?", "AC = PR. Събери трите страни."], "AC = PR = 5 cm, P = 6 + 8 + 5 = 19 cm.", "cm"),
      N("Отсечките AB и CD се пресичат в точка O, която е среда и на двете. AC = 12 cm. Колко сантиметра е BD?", 12, ["Сравни △AOC и △BOD. Ъглите им при O са връхни.", "Триъгълниците са еднакви по I признак. Коя страна съответства на BD?"], "OA = OB, OC = OD и ∠AOC = ∠BOD, затова △AOC ≅ △BOD и BD = AC = 12 cm.", "cm"),
      CR("В △ABC и △MNP: AB = MN, AC = MP и ∠B = ∠N. Можем ли да приложим I признак?", ["не, ъгълът не е между двете страни", "да, дадени са две страни и един ъгъл", "не, трябват поне два ъгъла", "да, но само ако ∠B е остър"], 0, ["Кой ъгъл е между страните AB и AC?", "Сравни го с дадения ъгъл."], "Ъгълът между AB и AC е при общия им връх A, а даден е ∠B. I признак иска точно ъгъла между двете страни – с друг ъгъл не важи."),
      N("△ABC ≅ △MNP, AB = 2x + 1 и MN = 15. Намери x.", 7, ["AB и MN са съответни страни, значи са равни.", "2x + 1 = 15. Извади 1 и раздели на 2."], "2x + 1 = 15, 2x = 14, x = 7."),
      T("△ABC ≅ △KLM. Кой ъгъл на △KLM е равен на ∠B? Напиши само буквата на върха му.", ["L", "∠L", "ъгъл L"], ["Съответните върхове са записани в един и същ ред.", "B е на второ място в △ABC."], "B и L са на второ място, затова ∠B = ∠L."),
      MR("Знаем, че AB = KL и ∠A = ∠K. Кое допълнително равенство стига, за да са △ABC и △KLM еднакви по I или II признак?", ["AC = KM", "∠B = ∠L", "BC = LM", "AB = LM"], [0, 1], ["При I признак ъгълът е между двете страни.", "При II признак двата ъгъла са при дадената страна."], "С AC = KM имаме две страни и ъгъла между тях (I). С ∠B = ∠L имаме страна и двата ъгъла към нея (II).")
    ]
  });

  add({
    id: "math.g7.isosceles", unitId: "math.g7.congruent", grade: 7, title: "Равнобедрен триъгълник",
    summary: "Прилагаш свойствата на равнобедрения триъгълник.", prereqs: ["math.g7.congruent"],
    lesson: [
      { type: "text", html: "<p><b>Равнобедреният</b> триъгълник има две равни страни – <b>бедра</b>. Третата страна е <b>основа</b>.</p><ul><li>Ъглите при основата са равни.</li><li>Медианата, ъглополовящата и височината към основата съвпадат.</li></ul>" },
      { type: "example", html: "<p>Ъгълът при върха е 40° → всеки ъгъл при основата е (180° − 40°) : 2 = 70°.</p>" },
      { type: "tip", html: "<p>Обратното също е вярно: ако два ъгъла на триъгълник са равни, той е равнобедрен.</p>" }
    ],
    exercises: [
      N("Ъгълът при върха на равнобедрен триъгълник е 50°. Колко градуса е ъгълът при основата?", 65, ["Ъглите при основата са равни.", "(180° − 50°) : 2 = ?"], "(180° − 50°) : 2 = 65°.", "°"),
      N("Ъгълът при основата на равнобедрен триъгълник е 72°. Колко градуса е ъгълът при върха?", 36, ["Двата ъгъла при основата са по 72°.", "180° − 144° = ?"], "180° − 144° = 36°.", "°"),
      N("Бедрото на равнобедрен триъгълник е 8 cm, а основата е 5 cm. Колко сантиметра е обиколката?", 21, ["Бедрата са две.", "8 + 8 + 5 = ?"], "Равнобедреният триъгълник има две равни бедра: P = 2 · 8 + 5 = 21 cm. Сборът 8 + 5 = 13 пропуска едното бедро.", "cm"),
      N("Обиколката на равнобедрен триъгълник е 30 cm, а основата е 10 cm. Колко сантиметра е бедрото?", 10, ["Двете бедра заедно са 30 − 10 = 20 cm.", "20 : 2 = ?"], "Без основата остават 30 − 10 = 20 cm за двете равни бедра: 20 : 2 = 10 cm. Трите страни са по 10 cm, значи триъгълникът е и равностранен.", "cm"),
      CR("В равнобедрения △ABC (AC = BC) CM е медиана към основата. Какво още е CM?", ["ъглополовяща и височина", "само ъглополовяща", "само височина", "нищо друго"], 0, ["Медианата към основата има специално свойство.", "Сгъни мислено триъгълника по CM. Двете половини съвпадат."], "△ACM и △BCM са еднакви по трите страни: AC = BC, AM = MB и CM е обща. Затова двата ъгъла при C са равни, а двата при M са по 90°."),
      N("Външният ъгъл при върха (срещу основата) на равнобедрен триъгълник е 100°. Колко градуса е ъгълът при основата?", 50, ["Външният ъгъл е сбор на двата ъгъла при основата.", "Те са равни: 100° : 2."], "Външният ъгъл е сбор на двата вътрешни, които не са до него – тук това са равните ъгли при основата: 100° : 2 = 50°. Проверка: 50° + 50° + 80° = 180°.", "°")
    ],
    generator: "mathIsosceles"
  });

  add({
    id: "math.g7.right-triangle", unitId: "math.g7.congruent", grade: 7, title: "Правоъгълен триъгълник",
    summary: "Прилагаш свойствата на медианата към хипотенузата и на ъгъла от 30°.", prereqs: ["math.g7.isosceles"],
    lesson: [
      { type: "text", html: "<p>В правоъгълния триъгълник страната срещу правия ъгъл е <b>хипотенуза</b>, а другите две са <b>катети</b>. Острите ъгли имат сбор 90°.</p><ul><li>Медианата към хипотенузата е равна на половината от хипотенузата.</li><li>Катетът срещу ъгъл 30° е равен на половината от хипотенузата.</li></ul>" },
      { type: "example", html: "<p>Хипотенуза 12 cm и ъгъл 30° → катетът срещу 30° е 6 cm, а медианата към хипотенузата също е 6 cm.</p>" },
      { type: "tip", html: "<p>Обратно: ако катет е половината от хипотенузата, ъгълът срещу него е 30°.</p>" }
    ],
    exercises: [
      N("Хипотенузата на правоъгълен триъгълник е 14 cm. Колко сантиметра е медианата към нея?", 7, ["Медианата към хипотенузата е половината от нея.", "14 : 2 = ?"], "Медианата към хипотенузата е половината от хипотенузата: 14 : 2 = 7 cm. Причината е, че средата на хипотенузата е еднакво далеч от трите върха.", "cm"),
      N("Медианата към хипотенузата е 6 cm. Колко сантиметра е хипотенузата?", 12, ["Хипотенузата е два пъти по-дълга от медианата към нея.", "6 · 2 = ?"], "Медианата към хипотенузата е половината от нея. Щом половината е 6 cm, цялата е 2 · 6 = 12 cm. Отговор 3 cm е невъзможен: хипотенузата е по-дълга от тази медиана.", "cm"),
      N("В правоъгълен триъгълник единият остър ъгъл е 30°, а хипотенузата е 18 cm. Колко сантиметра е катетът срещу ъгъла от 30°?", 9, ["Катетът срещу 30° е половината от хипотенузата.", "18 : 2 = ?"], "Срещу ъгъл 30° лежи половината хипотенуза: 18 : 2 = 9 cm. Причината: два такива триъгълника, долепени по другия катет, правят равностранен триъгълник със страна 18 cm.", "cm"),
      N("Катетът срещу ъгъл от 30° е 5 cm. Колко сантиметра е хипотенузата?", 10, ["Хипотенузата е два пъти по-дълга от този катет.", "5 · 2 = ?"], "Катетът срещу 30° е половината от хипотенузата, значи цялата хипотенуза е 2 · 5 = 10 cm. Тя е най-дългата страна, затова отговор 2,5 cm е невъзможен.", "cm"),
      N("Единият остър ъгъл на правоъгълен триъгълник е 58°. Колко градуса е другият?", 32, ["Острите ъгли имат сбор 90°.", "90° − 58° = ?"], "Правият ъгъл взима 90° от общо 180° и за двата остри остават 90°. Затова другият е 90° − 58° = 32°. Проверка: 90° + 58° + 32° = 180°.", "°"),
      CR("В △ABC ∠C = 90°, ∠A = 60°, AB = 20 cm. Кой катет е 10 cm?", ["AC", "BC"], 0, ["∠B = 30°.", "Катетът срещу ъгъл 30° е половината от хипотенузата. Кой катет лежи срещу B?"], "AC е срещу ъгъла от 30°, значи AC = 10 cm.")
    ],
    generator: "mathRightTriangle"
  });

  add({
    id: "math.g7.bisector", unitId: "math.g7.congruent", grade: 7, title: "Симетрала и ъглополовяща",
    summary: "Използваш свойствата на точките от симетралата и от ъглополовящата.", prereqs: ["math.g7.congruent", "math.g7.constructions"],
    lesson: [
      { type: "text", html: "<p><b>Симетрала</b> на отсечка е правата през средата ѝ, перпендикулярна на отсечката. Всяка точка от симетралата е на <b>равни разстояния от краищата</b> на отсечката.</p><p>Всяка точка от <b>ъглополовящата</b> на ъгъл е на <b>равни разстояния от раменете</b> му.</p>" },
      { type: "example", html: "<p>M е на симетралата на AB и MA = 9 cm → MB = 9 cm.<br>K е на ъглополовящата на ∠O и е на 4 cm от едното рамо → и от другото рамо е на 4 cm.</p>" },
      { type: "tip", html: "<p>И обратното е вярно: точка, равноотдалечена от A и B, лежи на симетралата на AB.</p>" }
    ],
    exercises: [
      N("Точка M лежи на симетралата на AB и MA = 9 cm. Колко сантиметра е MB?", 9, ["Точките от симетралата са на равни разстояния от A и B.", "MB = MA."], "Симетралата е ос на симетрия на отсечката: ако сгънеш по нея, A пада върху B. Затова MA и MB съвпадат и са равни.", "cm"),
      CR("Точка P е на равни разстояния от A и от B. Къде лежи P?", ["на симетралата на AB", "непременно на отсечката AB", "на окръжност с център A"], 0, ["Спомни си обратното свойство.", "Равноотдалечените от A и B точки образуват една права."], "Точките, еднакво далеч от A и B, образуват точно симетралата. На самата отсечка AB има само една такава точка – средата, а P може да е и извън нея."),
      N("Точка K е на ъглополовящата на ∠AOB. Разстоянието от K до OA е 4 cm. Колко сантиметра е разстоянието от K до OB?", 4, ["Точките от ъглополовящата са на равни разстояния от раменете.", "Същото разстояние."], "Всяка точка от ъглополовящата е еднакво далеч от двете рамене. Щом перпендикулярът от K до OA е 4 cm, и перпендикулярът до OB е 4 cm.", "cm"),
      N("Симетралата на AB пресича AB в точка M. AB = 16 cm. Колко сантиметра е AM?", 8, ["Симетралата минава през средата на отсечката.", "16 : 2 = ?"], "По определение симетралата минава през средата на отсечката, затова M дели AB на две равни части: 16 : 2 = 8 cm.", "cm"),
      N("Симетралата на страната AB на △ABC минава през C. AC = 11 cm. Колко сантиметра е BC?", 11, ["C е на симетралата на AB.", "CA = CB."], "C лежи на симетралата на AB, затова е на равни разстояния от A и от B: BC = AC = 11 cm. Значи △ABC е равнобедрен с основа AB.", "cm"),
      CR("Под какъв ъгъл симетралата пресича отсечката?", ["90°", "45°", "60°", "180°"], 0, ["Симетралата е перпендикулярна на отсечката.", "Перпендикулярните прави образуват прав ъгъл."], "По определение симетралата минава през средата на отсечката и е перпендикулярна на нея. Права през средата под друг ъгъл, например 60°, не е симетрала."),
      N("Симетралата на AB минава през C. BC = 7 cm, AB = 5 cm. Колко сантиметра е обиколката на △ABC?", 19, ["AC = BC = 7 cm.", "7 + 7 + 5 = ?"], "C е на симетралата на AB, затова AC = BC = 7 cm. Събираме трите страни: 7 + 7 + 5 = 19 cm. Сборът 7 + 5 = 12 пропуска страната AC.", "cm"),
      N("Симетралата на страната BC на △ABC пресича AC в точка D. AC = 12 cm и AB = 8 cm. Колко сантиметра е обиколката на △ABD?", 20, ["D е на симетралата на BC, затова DB = DC.", "AD + DB = AD + DC = AC. Добави и AB."], "AD + DB = AC = 12 cm, P = 12 + 8 = 20 cm.", "cm"),
      CR("Чешма трябва да е на равни разстояния от къщите A и B. Кои са всички възможни места за нея?", ["точките от симетралата на AB", "само средата на AB", "всички точки от отсечката AB", "точките от окръжност с център A"], 0, ["Средата на AB е подходяща. Само тя ли е?", "Спомни си къде лежат точките, равноотдалечени от A и B."], "Равноотдалечени от A и B са точно точките от симетралата на AB."),
      N("В △ABC ∠C = 90°, AL е ъглополовяща и CL = 3 cm. Колко сантиметра е разстоянието от L до AB?", 3, ["L е на ъглополовящата на ∠A.", "LC ⊥ AC, затова LC е разстоянието от L до рамото AC."], "L е на равни разстояния от AC и AB. Разстоянието до AC е CL = 3 cm, значи и до AB е 3 cm.", "cm"),
      N("Точка P е на симетралата на AB, PA = 3x и PB = 12. Намери x.", 4, ["Точките от симетралата са на равни разстояния от A и B.", "3x = 12."], "PA = PB, 3x = 12, x = 4."),
      MR("Точка M е от симетралата на AB, но не е от отсечката AB. Кое е вярно винаги?", ["MA = MB", "△ABM е равнобедрен", "∠MAB = ∠MBA", "MA = AB"], [0, 1, 2], ["Спомни си основното свойство на симетралата.", "Какви са ъглите при основата, когато двете бедра са равни?"], "MA = MB, затова △ABM е равнобедрен и ъглите при A и B са равни. MA = AB е вярно само понякога."),
      T("Точка K е вътре в един ъгъл и е на равни разстояния от раменете му. На кой лъч лежи K?", ["ъглополовяща", "ъглополовящата", "на ъглополовящата", "ъглополовящата на ъгъла"], ["При отсечка равните разстояния дават симетралата. Какво дават при ъгъл?", "Този лъч дели ъгъла на две равни части."], "Точките вътре в ъгъла, които са еднакво далеч от раменете му, образуват ъглополовящата. Симетралата е за друго: равни разстояния до краищата на отсечка.")
    ]
  });

  add({
    id: "math.g7.numeric-inequalities", unitId: "math.g7.inequalities", grade: 7, title: "Числови неравенства",
    summary: "Знаеш свойствата на числовите неравенства и ги прилагаш.", prereqs: ["math.g6.logic"],
    lesson: [
      { type: "text", html: "<p>Ако a &lt; b, то:</p><ul><li>a + c &lt; b + c (прибавяме едно и също число);</li><li>при умножение с <b>положително</b> число знакът се <b>запазва</b>: 2a &lt; 2b;</li><li>при умножение с <b>отрицателно</b> число знакът се <b>обръща</b>: −a &gt; −b.</li></ul>" },
      { type: "example", html: "<p>3 &lt; 5, но −3 &gt; −5. Ако a &lt; b и b &lt; c, то a &lt; c.</p>" },
      { type: "tip", html: "<p>&lt; и &gt; са <b>строги</b> неравенства; ≤ и ≥ са <b>нестроги</b> (допускат и равенство).</p>" }
    ],
    exercises: [
      CR("Знаем, че a &lt; b. Кое неравенство е вярно?", ["a + 5 &lt; b + 5", "a − 5 &gt; b − 5", "−a &lt; −b", "2a &gt; 2b"], 0, ["Прибавянето на число не сменя знака.", "Умножението с −1 го обръща."], "Прибавим ли едно и също число, двете страни се местят еднакво и редът остава. Пробвай с a = 1 и b = 2: 6 &lt; 7 е вярно, а 2 &gt; 4, −4 &gt; −3 и −1 &lt; −2 са грешни."),
      CR("Знаем, че a &gt; b. Кой знак е верен: −3a ? −3b", ["&lt;", "&gt;", "="], 0, ["Умножаваме с отрицателно число.", "Знакът се обръща."], "При умножение с отрицателно число редът на оста се обръща. Пробвай с a = 2 и b = 1: 2 &gt; 1, но −6 &lt; −3."),
      MR("Знаем, че x &gt; 2. Кои неравенства са верни?", ["x + 1 &gt; 3", "2x &gt; 4", "−x &gt; −2", "x − 2 &gt; 0"], [0, 1, 3], ["Провери всяко със свойствата.", "При −x знакът се обръща: −x &lt; −2."], "Когато извадим 2, прибавим 1 или умножим по 2, знакът остава. Когато умножим с −1, той се обръща: −x &lt; −2. Например при x = 3 имаме −3 &lt; −2."),
      CR("Кое неравенство е вярно?", ["−7 &lt; −3", "−7 &gt; −3", "0 &lt; −1", "1/2 &lt; 1/3"], 0, ["На числовата ос −7 е вляво от −3.", "По-лявото число е по-малко."], "−7 е по-наляво на числовата ос от −3, затова е по-малко. Другите са грешни: 0 е по-голямо от −1, а половината е по-голяма от третината."),
      CR("Знаем, че a &lt; b и b &lt; c. Какво следва?", ["a &lt; c", "a &gt; c", "a = c", "нищо не следва"], 0, ["Подреди числата на оста.", "a е вляво от b, b е вляво от c."], "a е вляво от b, а b е вляво от c, значи a е още по-наляво от c. Пример: 2 &lt; 5 и 5 &lt; 9, затова 2 &lt; 9."),
      N("Колко цели числа x изпълняват −3 &lt; x &lt; 4?", 6, ["Изброй ги, без −3 и 4.", "−2, −1, 0, 1, 2, 3."], "6 числа: −2, −1, 0, 1, 2, 3."),
      CR("Кое неравенство е строго?", ["x &lt; 5", "x ≤ 5", "x ≥ 5"], 0, ["Строгото не допуска равенство.", "≤ значи „по-малко или равно“."], "Строгото неравенство не допуска равенство: при x = 5 „x &lt; 5“ е грешно. При x ≥ 5 и x ≤ 5 числото 5 е решение, затова те са нестроги."),
      N("Умножаваме двете страни на 6 &lt; 10 с −2. Кое число стои отдясно на новия знак?", -20, ["Умножи всяка страна поотделно. Лявата става −12.", "Дясната страна е 10 · (−2)."], "Получаваме −12 &gt; −20. Отдясно е −20, а знакът се е обърнал."),
      CR("Иван пише: „5 &gt; 2, значи −5 &gt; −2.“ Къде е грешката?", ["не е обърнал знака", "не е сменил знака на 2", "трябва да извади 1", "няма грешка"], 0, ["Сложи −5 и −2 на числовата ос.", "С кое число е умножил двете страни?"], "Умножил е двете страни с −1 и знакът трябва да се обърне: −5 &lt; −2."),
      CR("Ани е по-ниска от Боби. За една година всеки от тях порасва с 5 cm. Какво следва?", ["Ани пак е по-ниска от Боби", "Ани вече е по-висока от Боби", "двамата са еднакво високи", "не може да се каже"], 0, ["Запиши a &lt; b, където a и b са височините им.", "Към двете страни прибавяме едно и също число."], "Към двете височини прибавяме по 5 cm: от a &lt; b следва a + 5 &lt; b + 5. Разликата между двамата не се мени, затова не е нужно да знаем точния им ръст."),
      N("Знаем, че x &gt; 4. Тогава 3x + 1 &gt; c за всяко такова x. Кое е най-голямото възможно c?", 13, ["Умножи двете страни на x &gt; 4 с 3.", "3x &gt; 12. Прибави 1 към двете страни."], "От x &gt; 4 следва 3x &gt; 12 и 3x + 1 &gt; 13."),
      T("Как се наричат неравенствата със знак ≤ или ≥?", ["нестроги", "нестроги неравенства", "нестрого", "нестрого неравенство"], ["Те допускат и равенство.", "Неравенствата с &lt; и &gt; са строги. Тези са обратното."], "Знаците ≤ и ≥ допускат и равенство: 5 ≤ 5 е вярно. Строгите неравенства с &lt; или &gt; не го допускат: 5 &lt; 5 е грешно."),
      MR("Знаем, че a &lt; b. Кои неравенства са верни за всички такива a и b?", ["a − 7 &lt; b − 7", "a : 3 &lt; b : 3", "−2a &lt; −2b", "a<sup>2</sup> &lt; b<sup>2</sup>"], [0, 1], ["При умножение с отрицателно число знакът се обръща.", "Провери последното с a = −3 и b = 1."], "Изваждането на 7 и делението на 3 запазват знака. При −2 той се обръща. За a = −3 и b = 1 квадратите са 9 и 1.")
    ]
  });

  add({
    id: "math.g7.linear-inequalities", unitId: "math.g7.inequalities", grade: 7, title: "Линейни неравенства",
    summary: "Решаваш линейни неравенства и записваш решението с интервал.", prereqs: ["math.g7.numeric-inequalities", "math.g7.equivalent-equations"],
    lesson: [
      { type: "text", html: "<p>Линейно неравенство решаваме като уравнение, но с едно правило: при умножение или деление с <b>отрицателно</b> число знакът се <b>обръща</b>.</p>" },
      { type: "example", html: "<p>2x − 5 &lt; 7 → 2x &lt; 12 → x &lt; 6. Решение: (−∞; 6).<br>−3x ≤ 12 → x ≥ −4. Решение: [−4; +∞).</p>" },
      { type: "tip", html: "<p>Кръгла скоба: краят не е решение (&lt;, &gt;). Квадратна скоба: краят е решение (≤, ≥).</p>" }
    ],
    exercises: [
      CR("Реши неравенството: x + 4 &gt; 9", ["x &gt; 5", "x &lt; 5", "x &gt; 13", "x = 5"], 0, ["Извади 4 от двете страни.", "Отдясно остава 9 − 4. Знакът не се сменя."], "Изваждаме 4 от двете страни: x &gt; 9 − 4, тоест x &gt; 5. Проверка с x = 6: 6 + 4 = 10 &gt; 9. Числото 5 не е решение, защото 5 + 4 е точно 9."),
      CR("Реши неравенството: −2x &lt; 8", ["x &gt; −4", "x &lt; −4", "x &gt; 4", "x &lt; 4"], 0, ["Дели на −2.", "При деление на отрицателно число знакът се обръща."], "Делим на −2, затова знакът се обръща: x &gt; 8 : (−2) = −4. Проверка с x = 0: −2 · 0 = 0 &lt; 8 е вярно, а „x &lt; −4“ би изключило нулата."),
      CR("Реши неравенството: 3x − 2 ≥ 10", ["x ≥ 4", "x ≤ 4", "x ≥ 8/3", "x &gt; 4"], 0, ["3x ≥ 12.", "Дели на 3 – знакът остава."], "Прибавяме 2: 3x ≥ 12. Делим на положителното 3 и знакът остава: x ≥ 4. Числото 4 влиза, защото 3 · 4 − 2 = 10. А 8/3 идва от грешката 10 − 2 вместо 10 + 2."),
      N("Кое е най-малкото цяло число, което е решение на 5x − 3 &gt; 12?", 4, ["5x &gt; 15, значи x &gt; 3.", "Най-малкото цяло число, по-голямо от 3."], "5x &gt; 15, значи x &gt; 3. Самото 3 не е решение: 5 · 3 − 3 = 12, а трябва повече от 12. Следващото цяло число е 4: 5 · 4 − 3 = 17 &gt; 12."),
      N("Кое е най-голямото цяло число, което е решение на 2(x − 1) ≤ 9?", 5, ["2x − 2 ≤ 9 → 2x ≤ 11.", "x ≤ 5,5."], "2x − 2 ≤ 9 → 2x ≤ 11 → x ≤ 5,5. При x = 5 получаваме 2 · 4 = 8 ≤ 9, а при x = 6 излиза 2 · 5 = 10 – вече е много. Не закръгляй 5,5 нагоре."),
      CR("Как се записва с интервал x ≤ 2?", ["(−∞; 2]", "(−∞; 2)", "[2; +∞)", "(2; +∞)"], 0, ["Числата са по-малки от 2 или равни на 2.", "2 е решение – скобата е квадратна."], "Решенията тръгват от −∞ и стигат до 2. Знакът ≤ включва 2, затова скобата там е квадратна, а при безкрайност винаги е кръгла. (−∞; 2) е решението на x &lt; 2.")
    ],
    generator: "mathLinearIneq"
  });

  add({
    id: "math.g7.triangle-inequality", unitId: "math.g7.inequalities", grade: 7, title: "Неравенство на триъгълника",
    summary: "Проверяваш дали три отсечки образуват триъгълник и сравняваш страни и ъгли.", prereqs: ["math.g7.triangle-angles", "math.g7.numeric-inequalities"],
    lesson: [
      { type: "text", html: "<p><b>Неравенство на триъгълника:</b> всяка страна е по-малка от сбора на другите две и по-голяма от разликата им.</p><p>В триъгълника срещу по-голямата страна лежи по-големият ъгъл (и обратно).</p>" },
      { type: "example", html: "<p>3, 4 и 8 cm: 8 не е по-малко от 3 + 4 = 7 → няма такъв триъгълник.<br>5, 6 и 10 cm: 10 &lt; 11 → има.</p>" },
      { type: "tip", html: "<p>Стига да провериш само най-голямата отсечка: тя трябва да е по-малка от сбора на другите две.</p>" }
    ],
    exercises: [
      CR("Могат ли отсечки 3 cm, 4 cm и 8 cm да са страни на триъгълник?", ["да", "не"], 1, ["Сравни най-голямата със сбора на другите две.", "3 + 4 = 7. По-малко ли е 8 от 7?"], "Най-дългата отсечка трябва да е по-малка от сбора на другите две, а 8 &gt; 3 + 4 = 7. Двете къси отсечки не стигат, за да се срещнат."),
      CR("Могат ли отсечки 5 cm, 6 cm и 10 cm да са страни на триъгълник?", ["да", "не"], 0, ["Най-голямата е 10.", "5 + 6 = 11, а 10 &lt; 11."], "Стига да провериш най-дългата: 10 &lt; 5 + 6 = 11. Щом тя е по-малка от сбора на другите две, късите отсечки се срещат и триъгълникът се затваря."),
      N("Две страни на триъгълник са 4 cm и 9 cm. Третата страна е цяло число сантиметри. Колко е най-малката ѝ възможна дължина?", 6, ["Третата е по-голяма от 9 − 4 = 5.", "Най-малкото цяло число над 5."], "Третата страна е по-голяма от разликата 9 − 4 = 5. При точно 5 cm отсечките 4 и 5 лягат върху 9 и няма триъгълник, затова най-малкото цяло число е 6.", "cm"),
      N("Две страни на триъгълник са 4 cm и 9 cm. Третата страна е цяло число сантиметри. Колко е най-голямата ѝ възможна дължина?", 12, ["Третата е по-малка от 4 + 9 = 13.", "Най-голямото цяло число под 13."], "Третата страна е по-малка от сбора 4 + 9 = 13. При точно 13 cm трите отсечки лягат на една права и няма триъгълник, затова най-голямото цяло число е 12.", "cm"),
      CR("В △ABC AB = 5 cm, BC = 7 cm, AC = 9 cm. Кой ъгъл е най-голям?", ["∠B", "∠A", "∠C"], 0, ["Най-голямата страна е AC.", "Срещу AC е върхът B."], "Срещу най-голямата страна лежи най-големият ъгъл. Най-дълга е AC = 9 cm, а буквата, която липсва в името ѝ, е B – това е срещуположният връх."),
      N("Равнобедрен триъгълник има страни 4 cm и 9 cm. Колко сантиметра е обиколката му?", 22, ["Ако бедрата са по 4 cm: 4 + 4 = 8 &lt; 9 – не става.", "Значи бедрата са по 9 cm."], "9 + 9 + 4 = 22 cm.", "cm")
    ],
    generator: "mathTriangleIneq"
  });

  add({
    id: "math.g7.parallelogram", unitId: "math.g7.parallelogram", grade: 7, title: "Успоредник",
    summary: "Прилагаш свойствата и признаците на успоредника.", prereqs: ["math.g7.congruent", "math.g7.parallel-lines"],
    lesson: [
      { type: "text", html: "<p><b>Успоредник</b> е четириъгълник с две двойки успоредни страни. Свойства:</p><ul><li>срещуположните страни са равни;</li><li>срещуположните ъгли са равни;</li><li>съседните ъгли имат сбор 180°;</li><li>диагоналите се разполовяват.</li></ul>" },
      { type: "example", html: "<p>В успоредника ABCD ∠A = 65° → ∠C = 65°, ∠B = ∠D = 115°.</p>" },
      { type: "tip", html: "<p><b>Признаци:</b> четириъгълникът е успоредник, ако срещуположните му страни са равни по двойки, или две страни са успоредни и равни, или диагоналите се разполовяват.</p>" }
    ],
    exercises: [
      N("В успоредника ABCD ∠A = 65°. Колко градуса е ∠B?", 115, ["∠A и ∠B са съседни.", "180° − 65° = ?"], "Съседните ъгли на успоредника са прилежащи при успоредни прави и имат сбор 180°: 180° − 65° = 115°. Равен на ∠A е срещуположният му ъгъл – ∠C.", "°"),
      N("В успоредника ABCD ∠A = 65°. Колко градуса е ∠C?", 65, ["∠C е срещу ∠A.", "Срещуположните ъгли са равни."], "A и C са срещуположни върхове, а срещуположните ъгли на успоредника са равни. Другите два ъгъла, ∠B и ∠D, са по 180° − 65° = 115°.", "°"),
      N("Успоредник има страни 8 cm и 5 cm. Колко сантиметра е обиколката му?", 26, ["P = 2 · (a + b).", "2 · 13 = ?"], "Срещуположните страни са равни, затова има две по 8 cm и две по 5 cm: 2 · (8 + 5) = 26 cm. Сборът 8 + 5 = 13 е само половината обиколка.", "cm"),
      N("Диагоналите на успоредника ABCD се пресичат в точка O. AC = 14 cm. Колко сантиметра е AO?", 7, ["Диагоналите се разполовяват.", "14 : 2 = ?"], "Диагоналите на успоредника се разполовяват, значи O е средата на AC: AO = OC = 14 : 2 = 7 cm. За BD не знаем нищо – двата диагонала може да са различни.", "cm"),
      N("Обиколката на успоредник е 40 cm, а едната му страна е 12 cm. Колко сантиметра е другата страна?", 8, ["a + b = 40 : 2 = 20.", "20 − 12 = ?"], "Половината обиколка е сборът на две съседни страни: 40 : 2 = 20 cm. Другата страна е 20 − 12 = 8 cm. Проверка: 2 · (12 + 8) = 40 cm.", "cm"),
      MR("Кои са признаци, че четириъгълникът е успоредник?", ["Срещуположните страни са равни по двойки.", "Диагоналите се разполовяват.", "Има прав ъгъл.", "Две срещуположни страни са успоредни и равни."], [0, 1, 3], ["Прав ъгъл има и трапецът.", "Сравни с признаците от урока."], "Всяко от тези три условия е възможно само при успоредник. Един прав ъгъл не стига: правоъгълният трапец има прав ъгъл, но не е успоредник.")
    ],
    generator: "mathParallelogram"
  });

  add({
    id: "math.g7.rect-rhombus", unitId: "math.g7.parallelogram", grade: 7, title: "Правоъгълник, ромб и квадрат",
    summary: "Прилагаш свойствата на правоъгълника, ромба и квадрата.", prereqs: ["math.g7.parallelogram"],
    lesson: [
      { type: "text", html: "<p>Те са специални успоредници:</p><ul><li><b>Правоъгълник</b> – успоредник с прав ъгъл. Диагоналите му са <b>равни</b>.</li><li><b>Ромб</b> – успоредник с равни съседни страни. Диагоналите му са <b>перпендикулярни</b> и са ъглополовящи на ъглите.</li><li><b>Квадрат</b> – и правоъгълник, и ромб.</li></ul>" },
      { type: "example", html: "<p>Правоъгълник с диагонал AC = 10 cm → BD = 10 cm, а AO = 5 cm.<br>Ромб с ∠A = 70° → диагоналът AC дели ∠A на два ъгъла по 35°.</p>" },
      { type: "tip", html: "<p>Всичко, което е вярно за успоредника, е вярно и за правоъгълника, ромба и квадрата.</p>" }
    ],
    exercises: [
      CR("Кой от тези успоредници винаги има равни диагонали?", ["правоъгълникът", "ромбът", "всеки успоредник"], 0, ["Спомни си свойствата от урока.", "Ромбът има перпендикулярни диагонали."], "В правоъгълника диагоналите са равни. В ромб, който не е квадрат, единият диагонал е по-дълъг – този между върховете на острите ъгли."),
      CR("Под какъв ъгъл се пресичат диагоналите на ромба?", ["90°", "60°", "45°", "зависи от ромба"], 0, ["Диагоналите на ромба са перпендикулярни.", "Перпендикулярни → прав ъгъл."], "Страните са равни, затова краищата на единия диагонал са еднакво далеч от краищата на другия. Значи той е симетрала на другия и го пресича под 90° при всеки ромб."),
      N("Ромб има страна 6 cm. Колко сантиметра е обиколката му?", 24, ["Четирите страни са равни.", "4 · 6 = ?"], "Ромбът има 4 равни страни: P = 4 · 6 = 24 cm. Колко са ъглите му, няма значение за обиколката.", "cm"),
      N("В правоъгълника ABCD диагоналът AC е 10 cm. Колко сантиметра е BD?", 10, ["Диагоналите на правоъгълника са равни.", "BD = AC."], "Диагоналите на правоъгълника са равни, затова BD = AC = 10 cm. При наклонен успоредник не е така – там единият диагонал е по-дълъг.", "cm"),
      N("В ромба ABCD ∠A = 70°. Диагоналът AC дели ∠A на два равни ъгъла. Колко градуса е всеки от тях?", 35, ["Диагоналът е ъглополовяща.", "70° : 2 = ?"], "Диагоналът на ромба е ъглополовяща, защото △ABC и △ADC са еднакви: четирите страни са равни, а AC е обща. Затова 70° : 2 = 35°.", "°"),
      MR("Кои твърдения са верни за квадрата?", ["Той е правоъгълник.", "Той е ромб.", "Диагоналите му са равни и перпендикулярни.", "Всичките му ъгли са различни."], [0, 1, 2], ["Квадратът има свойствата и на правоъгълника, и на ромба.", "Ъглите му са по 90°."], "Квадратът има равни страни като ромба и прави ъгли като правоъгълника. Затова диагоналите му са и перпендикулярни, и равни. Ъглите му не са различни – всички са по 90°."),
      N("Диагоналите на правоъгълник се пресичат в точка O, AO = 4,5 cm. Колко сантиметра е BD?", 9, ["Диагоналите на правоъгълника са равни и се разполовяват.", "AC = 2 · AO, а BD = AC."], "Диагоналите се разполовяват: AC = 2 · 4,5 = 9 cm. В правоъгълника те са и равни, затова BD = AC = 9 cm. Отговорът 4,5 cm е само половината, BO.", "cm"),
      N("Диагоналите на правоъгълника ABCD се пресичат в точка O. AB = 6 cm и AC = 10 cm. Колко сантиметра е обиколката на △ABO?", 16, ["Диагоналите са равни и се разполовяват. Намери AO и BO.", "AO = BO = 5 cm. Събери трите страни."], "AO = BO = 5 cm, P = 5 + 5 + 6 = 16 cm.", "cm"),
      N("В ромба ABCD ∠BAC = 25°. Колко градуса е ∠ABC?", 130, ["AC е ъглополовяща на ∠A, затова ∠A = 2 · 25°.", "∠A = 50°, а ∠A + ∠B = 180°."], "∠A = 50°, ∠B = 180° − 50° = 130°.", "°"),
      CR("Диагоналите на успоредник са равни и перпендикулярни. Какъв е успоредникът?", ["квадрат", "ромб с остър ъгъл", "правоъгълник с различни страни", "такъв няма"], 0, ["Равни диагонали има правоъгълникът.", "Перпендикулярни диагонали има ромбът. Търси фигура, която е и двете."], "Той е и правоъгълник, и ромб, значи е квадрат."),
      CR("Рамка има две двойки равни срещуположни страни. Какво да измериш с ролетка, за да провериш дали е правоъгълник?", ["дали диагоналите са равни", "дали съседните страни са равни", "дали обиколката е 4 пъти едната страна", "дали срещуположните страни са равни"], 0, ["Рамката вече е успоредник.", "Кое свойство има правоъгълникът, а другите успоредници нямат?"], "С равни срещуположни страни рамката е успоредник, но може да е наклонена. Тогава единият диагонал е по-дълъг. Ако диагоналите са равни, ъглите са прави."),
      T("Успоредник има четири равни страни и ъгъл 60°. Как се нарича?", ["ромб", "ромбът"], ["Ъгълът не е прав, затова не е квадрат.", "Диагоналите му са перпендикулярни."], "Успоредник с равни страни е ромб. За квадрат трябват и ъгли по 90°, а тук има ъгъл 60°, затова тази фигура не е квадрат, нито правоъгълник."),
      N("Ромб има страна 7 cm и ъгъл 60°. Колко сантиметра е по-късият му диагонал?", 7, ["По-късият диагонал дели ромба на два равнобедрени триъгълника с ъгъл 60° при върха.", "Другите два ъгъла са по (180° − 60°) : 2. Какъв е триъгълникът?"], "Триъгълникът е равностранен, защото ъглите му са по 60°. Диагоналът е равен на страната – 7 cm.", "cm")
    ]
  });

  add({
    id: "math.g7.pie-charts", unitId: "math.g7.stats", grade: 7, title: "Кръгови диаграми",
    summary: "Четеш и построяваш кръгови диаграми.", prereqs: ["math.g6.bar-charts", "math.g6.ratio-percent"],
    lesson: [
      { type: "text", html: "<p><b>Кръговата диаграма</b> показва частите на едно цяло. Целият кръг е 100 % = 360°. Значи <b>1 % = 3,6°</b>.</p>" },
      { type: "example", html: "<p>25 % → 25 · 3,6° = 90° (четвърт от кръга).<br>Сектор 72° → 72 : 3,6 = 20 %.</p>" },
      { type: "tip", html: "<p>Сборът на ъглите на всички сектори е 360°, а сборът на процентите е 100 %.</p>" }
    ],
    exercises: [
      N("Колко градуса е секторът за 50 % в кръгова диаграма?", 180, ["50 % е половината от кръга.", "360° : 2 = ?"], "Целият кръг е 360° и отговаря на 100 %. Половината от него е 360° : 2 = 180°. Числото 50 е процентът, а не градусите.", "°"),
      N("Колко градуса е секторът за 10 %?", 36, ["1 % = 3,6°.", "10 · 3,6° = ?"], "10 % е една десета от кръга: 360° : 10 = 36°. Внимавай: 10 % не са 10° – на всеки процент се падат 3,6°.", "°"),
      N("Сектор в кръгова диаграма е 72°. Колко процента е той?", 20, ["1 % = 3,6°.", "72 : 3,6 = ?"], "Търсим каква част от 360° са 72°: 72 : 360 = 1/5 = 20 %. Пет такива сектора запълват целия кръг.", "%"),
      N("В клас има 30 ученици. В кръговата диаграма секторът „футбол“ е 40 %. Колко ученици обичат футбол?", 12, ["40 % от 30.", "30 · 0,4 = ?"], "40 % от 30 е 30 · 0,4 = 12. Можеш и така: 10 % от 30 са 3 ученици, а 40 % са 4 пъти повече – 4 · 3 = 12.", "ученици"),
      N("Анкетирани са 120 ученици. Секторът „пеша“ е 90°. Колко ученици идват пеша?", 30, ["90° е четвърт от кръга.", "120 : 4 = ?"], "90° от 360° са 1/4 от кръга, затова търсим четвърт от учениците: 120 : 4 = 30. Градусите не са брой ученици, те показват само каква е частта.", "ученици"),
      CR("За какво е най-подходяща кръгова диаграма?", ["за частите на едно цяло", "за промяна във времето", "за координати на точки"], 0, ["Кръгът е цялото.", "Секторите са частите."], "Кръгът е цялото, а секторите са частите му, например колко процента от класа идват пеша. За промяна във времето е удобна линейна диаграма, а за точки – координатна система.")
    ],
    generator: "mathPieChart"
  });

  add({
    id: "math.g7.chance", unitId: "math.g7.stats", grade: 7, title: "Шанс на случаен изход",
    summary: "Оценяваш вероятността на изходи със случаен характер.", prereqs: ["math.stats.probability"],
    lesson: [
      { type: "text", html: "<p>Когато всички изходи са еднакво възможни: <b>вероятност = благоприятни изходи : всички изходи</b>. Вероятността е от 0 (невъзможно) до 1 (сигурно).</p>" },
      { type: "example", html: "<p>Два зара имат 6 · 6 = 36 изхода. Сбор 7 се пада по 6 начина (1+6, 2+5, 3+4, 4+3, 5+2, 6+1), затова P = 6/36 = 1/6.</p>" },
      { type: "tip", html: "<p>При две монети изходите са 4: ЕЕ, ЕТ, ТЕ, ТТ. „Едно ези и една тура“ се пада по 2 начина.</p>" }
    ],
    exercises: [
      N("Хвърляме две монети. Колко са всички възможни изходи?", 4, ["Всяка монета има 2 изхода.", "2 · 2 = ?"], "Изходите са ЕЕ, ЕТ, ТЕ и ТТ: за всеки от 2-та резултата на едната монета има 2 на другата, 2 · 2 = 4. ЕТ и ТЕ са различни изходи, защото монетите са две."),
      N("Хвърляме две монети. Каква е вероятността и двете да паднат ези? Запиши като десетична дроб.", 0.25, ["Всички изходи са 4.", "Благоприятен е само ЕЕ: 1 : 4."], "P = 1/4 = 0,25."),
      N("Хвърляме два зара. Колко са всички възможни изходи?", 36, ["Всеки зар има 6 изхода.", "6 · 6 = ?"], "За всяко от 6-те числа на единия зар има 6 възможности на другия: 6 · 6 = 36. Числото 6 + 6 = 12 е най-големият сбор, а не броят на изходите."),
      CR("Хвърляме два зара. Каква е вероятността сборът да е 12?", ["1/36", "1/12", "1/6", "1/11"], 0, ["Сбор 12 е само 6 + 6.", "1 благоприятен от 36."], "Сбор 12 се получава само при 6 и 6 – един изход от 36. Възможните сборове са 11 (от 2 до 12), но не са еднакво възможни, затова 1/11 не е вярно."),
      CR("Хвърляме два зара. Кое е по-вероятно?", ["сбор 7", "сбор 2", "еднакво вероятни са"], 0, ["Сбор 2 е само 1 + 1.", "Изброй начините за сбор 7: 1 + 6, 2 + 5, …"], "Сбор 7 е по-вероятен: 6/36 срещу 1/36."),
      N("В торба има 3 червени, 5 сини и 2 зелени топки. Вадим една, без да гледаме. Каква е вероятността тя да е синя? Запиши като десетична дроб.", 0.5, ["Всички топки са 10.", "5 : 10 = ?"], "P = 5/10 = 0,5."),
      MR("Кои събития са сигурни?", ["При хвърляне на зар се пада число от 1 до 6.", "При хвърляне на монета се пада ези.", "Сборът на два зара е поне 2.", "Сборът на два зара е 13."], [0, 2], ["Сигурното събитие става винаги.", "Сборът на два зара е от 2 до 12."], "На зара има само числата от 1 до 6, а най-малкият сбор на два зара е 1 + 1 = 2. Сбор 13 е невъзможен, защото най-големият е 12. Ези може и да не се падне.")
    ],
    generator: "mathDiceSum"
  });

  /* =================== КАТАЛОГ ПО УЧЕБНАТА ПРОГРАМА (v0.3) ===================
     Всички теми и очаквани резултати от УП Математика 1.–7. клас (МОН, 2026),
     източник: koren/sources/mon/math.json. Редът в списъка е редът в годината (order).
     E(...) – умение с урок, което вече е в този файл (свързва го с програмата).
     P(...) – планирано умение (planned): още няма урок и задачи.
     Когато planned умение получи урок, пишем го с add({...}) със същото id —
     тогава P(...) само му дава раздел, източник и ред. */
  function src(g, page, topic, note) {
    if (topic === "очаквани резултати" && page) {
      // стр. 1–2: „Очаквани резултати от обучението в края на класа“ – общата част преди темите
      note = "Очакван резултат в края на класа (общата част на програмата, преди темите)." + (note ? " " + note : "");
    }
    var o = { doc: "УП Математика, " + g + " кл.", topic: String(topic), note: note || "" };
    if (page) o.page = page;   // без страница, когато резултатът не е в тема (вж. note)
    return o;
  }
  var CAT = [];
  function E(id, unitId, g, page, topic, note) { CAT.push({ id: id, unitId: unitId, source: src(g, page, topic, note) }); }
  function P(id, unitId, g, title, summary, prereqs, page, topic, note) {
    CAT.push({ id: id, unitId: unitId, planned: true, title: title, summary: summary, prereqs: prereqs, source: src(g, page, topic, note) });
  }
  var R = "очаквани резултати";

  /* ---------- 1. клас ---------- */
  P("math.g1.numbers-to-5", "math.g1.to5", 1, "Числата от 0 до 5", "Броиш до 5 напред и назад и познаваш цифрите от 0 до 5.", [], 4, 1);
  P("math.g1.compare-to-5", "math.g1.to5", 1, "Повече, по-малко, толкова", "Сравняваш числата до 5 със знаците >, < и =.", ["math.g1.numbers-to-5"], 4, 1);
  P("math.g1.add-sub-5", "math.g1.to5", 1, "Събиране и изваждане до 5", "Събираш и изваждаш с числата до 5 и използваш знаците + и −.", ["math.g1.numbers-to-5"], 4, 1);
  E("math.geometry.shapes", "math.g1.to5", 1, 4, 1);
  P("math.g1.numbers-to-10", "math.g1.to10", 1, "Числата до 10", "Броиш до 10 и сравняваш числата до 10.", ["math.g1.compare-to-5"], 5, 2);
  P("math.g1.add-sub-10", "math.g1.to10", 1, "Събиране и изваждане до 10", "Събираш и изваждаш до 10 и представяш число като сбор на две числа.", ["math.g1.add-sub-5", "math.g1.numbers-to-10"], 5, 2);
  P("math.g1.kilogram", "math.g1.to10", 1, "Килограм", "Познаваш мерната единица килограм (кг) и смяташ с нея.", ["math.g1.add-sub-10"], 5, 2);
  P("math.g1.money", "math.g1.to10", 1, "Евро и цент", "Разпознаваш монетите и банкнотите и смяташ с пари до 10 евро.", ["math.g1.add-sub-10"], 5, 2);
  P("math.g1.word-problems", "math.g1.to10", 1, "Текстова задача с едно действие", "Решаваш задача с едно събиране или едно изваждане.", ["math.g1.add-sub-10"], 5, 2);
  E("math.numbers.count-to-20", "math.g1.to20", 1, 5, 3);
  P("math.g1.segment-cm", "math.g1.to20", 1, "Отсечка. Сантиметър", "Измерваш и чертаеш отсечки и смяташ в сантиметри.", ["math.numbers.count-to-20"], 5, 3);
  P("math.g1.round-tens", "math.g1.to20", 1, "Кръглите десетици до 100", "Четеш, пишеш, събираш и изваждаш числата 10, 20, 30, … 100.", ["math.numbers.count-to-20"], 5, 3, "Тема 3 въвежда десетицата („Представя десетицата като сбор от 10 единици“). Самият резултат „Чете и пише естествените числа 10, 20, 30, …, 100“ е в очакваните резултати в края на класа, стр. 2.");
  P("math.g1.add-sub-20-simple", "math.g1.add20", 1, "Събиране и изваждане до 20 без преминаване", "Пресмяташ примери като 13 + 4 и 18 − 5.", ["math.numbers.count-to-20", "math.g1.add-sub-10"], 6, 4);
  P("math.g1.rectangle", "math.g1.add20", 1, "Страна и връх на фигура", "Разпознаваш страните и върховете на триъгълник, правоъгълник и квадрат.", ["math.geometry.shapes", "math.g1.segment-cm"], 6, 4);
  E("math.arith.add-sub-20", "math.g1.add20-carry", 1, 6, 5);
  P("math.g1.terms", "math.g1.add20-carry", 1, "Събираемо, умаляемо, умалител", "Знаеш имената на числата при събиране и изваждане и проверяваш изваждането със събиране.", ["math.g1.add-sub-20-simple"], 6, 5);
  P("math.g1.more-less", "math.g1.add20-carry", 1, "С … повече, с … по-малко", "Решаваш задачи с „с … повече“ и „с … по-малко“.", ["math.g1.word-problems", "math.g1.add-sub-20-simple"], 6, 5);
  P("math.g1.clock", "math.g1.add20-carry", 1, "Час. Кръгли часове", "Казваш колко е часът по часовник в кръгли часове.", ["math.numbers.count-to-20"], 6, 5);

  /* ---------- 2. клас ---------- */
  E("math.numbers.to-100", "math.g2.to100", 2, 3, 1);
  E("math.numbers.compare", "math.g2.to100", 2, 3, 1);
  P("math.g2.dm-m", "math.g2.to100", 2, "Дециметър и метър", "Знаеш връзката между сантиметър, дециметър и метър.", ["math.numbers.to-100"], 3, 1);
  P("math.g2.add-sub-no-carry", "math.g2.add100", 2, "Събиране и изваждане до 100 без преминаване", "Пресмяташ примери като 34 + 25 и 78 − 43.", ["math.numbers.to-100", "math.arith.add-sub-20"], 3, 2);
  P("math.g2.brackets", "math.g2.add100", 2, "Скоби в числов израз", "Пресмяташ изрази със скоби, като спазваш реда на действията.", ["math.g2.add-sub-no-carry"], 3, 2);
  P("math.g2.add-properties", "math.g2.add100", 2, "Свойства на събирането", "Разместваш и групираш събираемите, за да смяташ по-лесно.", ["math.g2.add-sub-no-carry"], 3, 2);
  P("math.g2.unknown-addend", "math.g2.add100", 2, "Неизвестно събираемо", "Намираш неизвестно събираемо чрез изваждане.", ["math.g2.add-sub-no-carry", "math.g1.terms"], 3, 2);
  E("math.geometry.perimeter", "math.g2.add100", 2, 3, 2);
  P("math.g2.two-step-problems", "math.g2.add100", 2, "Задачи с две пресмятания", "Записваш съкратено и решаваш задача с две действия.", ["math.g2.add-sub-no-carry"], 3, 2);
  E("math.arith.add-sub-100", "math.g2.add100-carry", 2, 4, 3);
  P("math.g2.triangle-types", "math.g2.add100-carry", 2, "Видове триъгълници според страните", "Различаваш равностранен, равнобедрен и разностранен триъгълник.", ["math.geometry.shapes"], 4, 3);
  P("math.g2.missing-side", "math.g2.add100-carry", 2, "Страна по дадена обиколка", "Намираш неизвестна страна на триъгълник, когато знаеш обиколката и другите две страни.", ["math.g2.triangle-types", "math.geometry.perimeter"], 4, 3);
  E("math.arith.multiplication-table", "math.g2.multiplication", 2, 4, 4);
  E("math.arith.division", "math.g2.multiplication", 2, 4, 4);
  P("math.g2.mult-properties", "math.g2.multiplication", 2, "Свойства на умножението", "Разместваш и групираш множителите, за да смяташ по-лесно.", ["math.arith.multiplication-table"], 4, 4);
  P("math.g2.even-odd", "math.g2.multiplication", 2, "Четни и нечетни числа", "Различаваш четни и нечетни числа според делимостта на 2.", ["math.arith.multiplication-table"], 4, 4);
  P("math.g2.unknown-factor", "math.g2.multiplication", 2, "Неизвестен множител", "Намираш неизвестен множител чрез деление.", ["math.arith.division"], 2, R, "„Намира неизвестно събираемо и неизвестен множител.“");
  P("math.g2.times-more", "math.g2.multiplication", 2, "Пъти повече, пъти по-малко", "Решаваш задачи с „… пъти повече“ и „… пъти по-малко“.", ["math.arith.division"], 2, R, "„Моделира с числови изрази ситуации, описани с отношенията „пъти повече“ и „пъти по-малко“.“");
  P("math.g2.time-units", "math.g2.multiplication", 2, "Минута, денонощие, седмица, месец, година", "Знаеш мерните единици за време и връзките между тях.", ["math.arith.multiplication-table"], 2, R, "„Познава мерните единици за … време (минута, денонощие, седмица, месец, година) и връзката между тях.“");

  /* ---------- 3. клас ---------- */
  E("math.numbers.to-1000", "math.g3.to1000", 3, 3, 1);
  P("math.g3.lines", "math.g3.to1000", 3, "Права, крива линия и лъч", "Разпознаваш права линия, крива линия и лъч.", ["math.geometry.shapes"], 3, 1);
  P("math.g3.angle", "math.g3.to1000", 3, "Ъгъл: връх и рамене", "Познаваш ъгъла и неговите елементи – връх и рамене.", ["math.g3.lines"], 3, 1);
  P("math.g3.unknown-minuend", "math.g3.to1000", 3, "Неизвестно умаляемо", "Намираш неизвестно умаляемо чрез събиране.", ["math.g2.unknown-addend", "math.numbers.to-1000"], 3, 1);
  P("math.g3.add-sub-1000", "math.g3.add1000", 3, "Събиране и изваждане до 1000", "Събираш и изваждаш трицифрени числа без и с преминаване.", ["math.numbers.to-1000", "math.arith.add-sub-100"], 3, 2);
  P("math.g3.angle-types", "math.g3.add1000", 3, "Прав, остър и тъп ъгъл", "Различаваш прав, остър и тъп ъгъл.", ["math.g3.angle"], 3, 2);
  P("math.g3.mm-km", "math.g3.add1000", 3, "Милиметър и километър", "Превръщаш между милиметър, сантиметър, метър и километър.", ["math.g2.dm-m"], 3, 2);
  P("math.g3.three-step-problems", "math.g3.add1000", 3, "Задачи с три пресмятания", "Решаваш задачи с три действия и ги представяш графично.", ["math.g2.two-step-problems"], 3, 2);
  P("math.g3.triangle-angles", "math.g3.add1000-carry", 3, "Видове триъгълници според ъглите", "Различаваш правоъгълен, остроъгълен и тъпоъгълен триъгълник.", ["math.g3.angle-types", "math.g2.triangle-types"], 4, 3);
  P("math.g3.indirect-problems", "math.g3.add1000-carry", 3, "Задачи в косвена форма", "Решаваш задачи като „Ани има 12, с 4 повече от Боби. Колко има Боби?“.", ["math.g1.more-less", "math.g2.times-more"], 4, 3);
  P("math.g3.century", "math.g3.add1000-carry", 3, "Век и секунда", "Знаеш, че 1 век е 100 години, а 1 минута е 60 секунди.", ["math.g2.time-units"], 4, 3);
  P("math.g3.multiply-1digit", "math.g3.multiply", 3, "Умножение с едноцифрено число", "Умножаваш двуцифрено и трицифрено число с едноцифрено.", ["math.arith.multiplication-table", "math.g3.add-sub-1000"], 4, 4);
  E("math.arith.order-of-operations", "math.g3.multiply", 3, 4, 4);
  P("math.g3.divide-1digit", "math.g3.divide", 3, "Деление с едноцифрено число", "Делиш двуцифрено и трицифрено число на едноцифрено.", ["math.arith.division", "math.g3.multiply-1digit"], 4, 5);
  E("math.arith.division-remainder", "math.g3.divide", 3, 4, 5, "Към „Дели двуцифрено и трицифрено число с едноцифрено“; остатъкът е назован в УП 5 кл., т. 1.");
  P("math.g3.unknown-dividend", "math.g3.divide", 3, "Неизвестно делимо", "Намираш неизвестно делимо чрез умножение.", ["math.g3.divide-1digit"], 4, 5);
  P("math.g3.gram-ton", "math.g3.divide", 3, "Грам и тон", "Превръщаш между грам, килограм и тон.", ["math.g1.kilogram", "math.g3.multiply-1digit"], 4, 5);
  E("math.graphs.charts", "math.g3.divide", 3, 2, R, "„Извлича информация от различни източници – таблици и чертежи.“");
  P("math.g3.unit-fractions", "math.g3.divide", 3, "Половинка, третинка, четвъртинка", "Разпознаваш половинка, третинка, четвъртинка и десетинка от цяло.", ["math.arith.division"], 2, R, "„Разпознава половинка, третинка, четвъртинка и десетинка като части от цяло.“");

  /* ---------- 4. клас ---------- */
  E("math.multidigit.place-value", "math.g4.big-numbers", 4, 3, 1);
  P("math.g4.compare-big", "math.g4.big-numbers", 4, "Сравняване на многоцифрени числа", "Сравняваш и подреждаш многоцифрени числа.", ["math.multidigit.place-value"], 3, 1);
  E("math.numbers.rounding", "math.g4.big-numbers", 4, 6, "междупредметни връзки", "Закръгляне не е назовано изрично; свързано е с „предвиждане на стойността на резултата чрез груби изчисления“.");
  P("math.g4.roman", "math.g4.big-numbers", 4, "Римски цифри", "Записваш числата от 1 до 20, 50 и 100 с римски цифри.", ["math.numbers.to-100"], 3, 1);
  P("math.g4.circle", "math.g4.big-numbers", 4, "Окръжност: център и радиус", "Познаваш окръжността, центъра и радиуса и я чертаеш с пергел.", ["math.g3.lines"], 3, 1);
  P("math.g4.unknown-subtrahend", "math.g4.add-sub", 4, "Неизвестен умалител", "Намираш неизвестен умалител чрез изваждане.", ["math.g3.unknown-minuend"], 3, 2);
  P("math.g4.degrees", "math.g4.add-sub", 4, "Градус. Измерване на ъгли", "Измерваш и чертаеш ъгли в градуси с транспортир.", ["math.g3.angle-types"], 3, 2);
  P("math.g4.word-problems", "math.g4.add-sub", 4, "Съставни текстови задачи", "Решаваш съставни задачи в права и в косвена форма.", ["math.g3.indirect-problems"], 3, 2);
  E("math.multidigit.add-sub", "math.g4.add-sub-carry", 4, 4, 3);
  P("math.g4.solids", "math.g4.add-sub-carry", 4, "Геометрични тела", "Разпознаваш куб, паралелепипед, цилиндър, пирамида, конус и кълбо.", ["math.geometry.shapes"], 4, 3);
  E("math.multidigit.multiply", "math.g4.multiply", 4, 4, 4);
  E("math.geometry.area-rectangle", "math.g4.multiply", 4, 4, 4);
  P("math.g4.area-units", "math.g4.multiply", 4, "Мерни единици за лице", "Превръщаш кв. мм, кв. см, кв. дм, кв. м, кв. км и декар.", ["math.geometry.area-rectangle"], 4, 4);
  E("math.multidigit.divide", "math.g4.divide", 4, 4, 5);
  P("math.g4.unknown-divisor", "math.g4.divide", 4, "Неизвестен делител", "Намираш неизвестен делител чрез деление.", ["math.multidigit.divide"], 4, 5);
  P("math.g4.side-from-area", "math.g4.divide", 4, "Страна по дадено лице", "Намираш страна на правоъгълник, когато знаеш лицето и другата страна.", ["math.geometry.area-rectangle", "math.multidigit.divide"], 4, 5);

  /* ---------- 5. клас ---------- */
  E("math.multidigit.divisibility", "math.g5.divisibility", 5, 3, 1);
  P("math.g5.primes", "math.g5.divisibility", 5, "Прости и съставни числа", "Различаваш прости и съставни числа и разлагаш число на прости множители.", ["math.multidigit.divisibility"], 3, 1);
  E("math.powers.squares-cubes", "math.g5.divisibility", 5, 3, 1);
  E("math.multidigit.gcd-lcm", "math.g5.divisibility", 5, 3, 1);
  E("math.fractions.intro", "math.g5.fractions", 5, 3, 2);
  P("math.g5.mixed-numbers", "math.g5.fractions", 5, "Неправилни дроби и смесени числа", "Превръщаш неправилна дроб в смесено число и обратно.", ["math.fractions.intro", "math.arith.division-remainder"], 3, 2);
  E("math.fractions.equivalent", "math.g5.fractions", 5, 3, 2);
  E("math.fractions.compare", "math.g5.fractions", 5, 3, 2);
  E("math.fractions.add-sub", "math.g5.fractions", 5, 3, 2);
  E("math.fractions.multiply-divide", "math.g5.fractions", 5, 3, 2);
  P("math.g5.fraction-expressions", "math.g5.fractions", 5, "Изрази с обикновени дроби", "Пресмяташ изрази с до четири действия с обикновени дроби.", ["math.fractions.add-sub", "math.fractions.multiply-divide"], 3, 2);
  E("math.equations.expressions", "math.g5.fractions", 5, 2, R, "„Моделира с числов израз.“");
  E("math.equations.linear-one-step", "math.g5.fractions", 5, 3, 2, "„Намира неизвестна компонента при действията събиране, изваждане, умножение и деление.“");
  E("math.fractions.of-number", "math.g5.fractions", 5, 3, 2);
  P("math.g5.fraction-problems", "math.g5.fractions", 5, "Задачи с обикновени дроби", "Решаваш задачи от ежедневието с обикновени дроби.", ["math.fractions.of-number", "math.fractions.add-sub"], 3, 2);
  E("math.decimals.intro", "math.g5.decimals", 5, 4, 3);
  P("math.g5.decimal-round", "math.g5.decimals", 5, "Закръгляване на десетични дроби", "Закръгляш десетични дроби до цели, десети и стотни.", ["math.decimals.intro", "math.numbers.rounding"], 4, 3);
  E("math.decimals.add-sub", "math.g5.decimals", 5, 4, 3);
  E("math.decimals.multiply-divide", "math.g5.decimals", 5, 4, 3);
  P("math.g5.decimal-expressions", "math.g5.decimals", 5, "Изрази с десетични дроби", "Пресмяташ изрази с до четири действия с десетични дроби.", ["math.decimals.multiply-divide"], 4, 3);
  P("math.g5.fraction-decimal", "math.g5.decimals", 5, "Обикновена и десетична дроб", "Превръщаш обикновена дроб в десетична и обратно; познаваш периодичната дроб.", ["math.decimals.multiply-divide", "math.fractions.equivalent"], 4, 3);
  E("math.percent.intro", "math.g5.decimals", 5, 4, 3);
  E("math.percent.problems", "math.g5.decimals", 5, 4, 3);
  P("math.g5.motion-problems", "math.g5.decimals", 5, "Задачи за движение", "Решаваш задачи за път, скорост и време с дробни числа.", ["math.decimals.multiply-divide"], 4, 3);
  P("math.g5.data-diagrams", "math.g5.decimals", 5, "Таблици и диаграми", "Четеш и тълкуваш линейни, блокови и кръгови диаграми.", ["math.graphs.charts", "math.percent.intro"], 4, 3);
  P("math.g5.perpendicular", "math.g5.geometry", 5, "Перпендикулярни прави. Разстояние", "Намираш разстояние между две точки, от точка до права и между успоредни прави.", ["math.g4.degrees"], 5, 4);
  P("math.g5.triangles-quads", "math.g5.geometry", 5, "Триъгълници и четириъгълници", "Различаваш видовете триъгълници и четириъгълници и техните елементи.", ["math.g3.triangle-angles", "math.g5.perpendicular"], 5, 4);
  P("math.g5.units-convert", "math.g5.geometry", 5, "Мерни единици за дължина и лице", "Превръщаш мерни единици за дължина и за лице.", ["math.g4.area-units", "math.decimals.multiply-divide"], 5, 4);
  P("math.g5.perimeter-quads", "math.g5.geometry", 5, "Обиколка на успоредник, ромб и трапец", "Намираш обиколка на успоредник, ромб и трапец.", ["math.g5.triangles-quads", "math.geometry.perimeter"], 5, 4);
  E("math.geometry.area-triangle", "math.g5.geometry", 5, 5, 4);
  P("math.g5.area-trapezoid", "math.g5.geometry", 5, "Лице на ромб и трапец", "Намираш лице на ромб и трапец.", ["math.geometry.area-triangle"], 5, 4);
  P("math.g5.find-side", "math.g5.geometry", 5, "Страна и височина от лицето", "Намираш страна или височина, когато знаеш лицето или обиколката.", ["math.geometry.area-triangle", "math.equations.linear-one-step"], 5, 4);
  P("math.g5.box", "math.g5.solids", 5, "Куб и правоъгълен паралелепипед", "Познаваш елементите и развивките на куб и правоъгълен паралелепипед.", ["math.g4.solids", "math.geometry.area-rectangle"], 6, 5);
  P("math.g5.surface-area", "math.g5.solids", 5, "Лице на повърхнина", "Пресмяташ лице на повърхнина на куб и правоъгълен паралелепипед.", ["math.g5.box"], 6, 5);
  E("math.geometry.volume", "math.g5.solids", 5, 6, 5);
  P("math.g5.logic", "math.g5.reasoning", 5, "„И“, „или“, „не“", "Разбираш съюзите „и“, „или“, „ако…, то…“ и образуваш отрицание на твърдение.", [], null, R, "В темите на 5. клас няма отделна тема за логика. Резултатът „Разбира на конкретно ниво смисъла на логическите съюзи „и“, „или“, „ако…, то…“, отрицанието „не“…“ е в очакваните резултати в края на класа, стр. 1 (преди темите).");

  /* ---------- 6. клас ---------- */
  E("math.integers.intro", "math.g6.rational", 6, 3, 1);
  E("math.integers.add-sub", "math.g6.rational", 6, 3, 1);
  E("math.integers.multiply-divide", "math.g6.rational", 6, 3, 1);
  P("math.g6.rational-expressions", "math.g6.rational", 6, "Изрази с рационални числа", "Пресмяташ изрази с положителни и отрицателни числа, като спазваш реда на действията.", ["math.integers.multiply-divide", "math.g5.fraction-expressions"], 3, 1);
  E("math.graphs.coordinate-plane", "math.g6.rational", 6, 3, 1);
  P("math.g6.symmetric-points", "math.g6.rational", 6, "Симетрични точки", "Намираш точка, симетрична на дадена спрямо осите и спрямо началото.", ["math.graphs.coordinate-plane"], 3, 1);
  P("math.g6.logic", "math.g6.rational", 6, "Знаците ≤, ≥, ≠. Съждения", "Разбираш знаците ≤, ≥, ≠ и казваш вярно ли е твърдение с „и“ или „или“.", ["math.integers.intro", "math.g5.logic"], 3, 1);
  P("math.g6.power-rational", "math.g6.powers", 6, "Степен на рационално число", "Степенуваш отрицателни числа и дроби.", ["math.powers.squares-cubes", "math.integers.multiply-divide"], 4, 2);
  E("math.powers.rules", "math.g6.powers", 6, 4, 2);
  P("math.g6.power-expressions", "math.g6.powers", 6, "Изрази със степени", "Пресмяташ изрази със степени, като спазваш реда на действията.", ["math.g6.power-rational"], 4, 2);
  P("math.g6.negative-exponent", "math.g6.powers", 6, "Нулев и отрицателен показател", "Пресмяташ a⁰ и a⁻ⁿ и записваш числа в стандартен запис.", ["math.powers.rules"], 4, 2);
  P("math.g6.pythagorean-triples", "math.g6.powers", 6, "Питагорови тройки", "Намираш страна на правоъгълен триъгълник със страни като 3, 4 и 5.", ["math.g6.power-rational"], 4, 2);
  E("math.equations.linear-two-step", "math.g6.equations", 6, 4, 3);
  E("math.equations.word-problems", "math.g6.equations", 6, 4, 3);
  E("math.ratio.ratios", "math.g6.proportions", 6, 5, 4);
  E("math.ratio.proportion", "math.g6.proportions", 6, 5, 4);
  P("math.g6.direct-inverse", "math.g6.proportions", 6, "Права и обратна пропорционалност", "Разпознаваш права и обратна пропорционалност и решаваш задачи с тях.", ["math.ratio.proportion"], 5, 4);
  P("math.g6.ratio-percent", "math.g6.proportions", 6, "Отношение, процент и дроб", "Записваш едно количество като отношение, процент и обикновена дроб.", ["math.ratio.ratios", "math.percent.intro"], 5, 4);
  P("math.g6.sets", "math.g6.stats", 6, "Множества", "Намираш подмножество, сечение и обединение на множества.", ["math.g5.logic"], 5, 5);
  E("math.stats.probability", "math.g6.stats", 6, 5, 5);
  E("math.stats.mean", "math.g6.stats", 6, 5, 5);
  P("math.g6.bar-charts", "math.g6.stats", 6, "Таблици и правоъгълни диаграми", "Подреждаш данни в таблица и ги показваш с правоъгълна диаграма.", ["math.g5.data-diagrams"], 5, 5);
  P("math.g6.polygons", "math.g6.geometry", 6, "Многоъгълник. Правилен многоъгълник", "Познаваш многоъгълниците и намираш обиколка и лице на правилен многоъгълник.", ["math.g5.triangles-quads"], 5, 6);
  E("math.geometry.circle", "math.g6.geometry", 6, 5, 6);
  P("math.g6.solids", "math.g6.geometry", 6, "Призма, пирамида, цилиндър, конус, кълбо", "Разпознаваш телата и описваш елементите и развивките им.", ["math.g5.box"], 5, 6);
  P("math.g6.prism", "math.g6.geometry", 6, "Права призма", "Пресмяташ лице на повърхнина и обем на права призма.", ["math.g6.solids", "math.geometry.area-triangle", "math.geometry.volume"], 5, 6);
  P("math.g6.cylinder", "math.g6.geometry", 6, "Цилиндър", "Пресмяташ лице на повърхнина и обем на прав кръгов цилиндър.", ["math.g6.solids", "math.geometry.circle"], 5, 6);
  P("math.g6.pyramid-cone", "math.g6.geometry", 6, "Пирамида и конус", "Пресмяташ лице на повърхнина и обем на правилна пирамида и на конус.", ["math.g6.prism", "math.g6.cylinder"], 5, 6);
  P("math.g6.sphere", "math.g6.geometry", 6, "Сфера и кълбо", "Пресмяташ лице на сфера и обем на кълбо.", ["math.g6.cylinder"], 5, 6);

  /* ---------- 7. клас ---------- */
  P("math.g7.monomials", "math.g7.expressions", 7, "Едночлени", "Записваш едночлен в нормален вид и извършваш действия с едночлени.", ["math.powers.rules", "math.equations.expressions"], 3, 1);
  P("math.g7.polynomials", "math.g7.expressions", 7, "Многочлени: събиране и изваждане", "Записваш многочлен в нормален вид, събираш и изваждаш многочлени.", ["math.g7.monomials"], 3, 1);
  P("math.g7.poly-multiply", "math.g7.expressions", 7, "Умножение на многочлени", "Умножаваш многочлен с едночлен и многочлен с многочлен.", ["math.g7.polynomials"], 3, 1);
  P("math.g7.special-products", "math.g7.expressions", 7, "Формули за съкратено умножение", "Прилагаш (a ± b)², (a − b)(a + b) и другите формули за съкратено умножение.", ["math.g7.poly-multiply"], 3, 1);
  P("math.g7.factoring", "math.g7.expressions", 7, "Разлагане на множители", "Разлагаш многочлен на множители чрез общ множител, формули и групиране.", ["math.g7.special-products"], 3, 1);
  P("math.g7.expression-value", "math.g7.expressions", 7, "Числена стойност на израз", "Намираш числената стойност на израз, като първо го опростиш.", ["math.g7.polynomials"], 3, 1);
  P("math.g7.equivalent-equations", "math.g7.equations", 7, "Еквивалентни уравнения", "Преобразуваш уравнение в еквивалентно и решаваш линейни уравнения.", ["math.equations.linear-two-step"], 3, 2);
  P("math.g7.product-equations", "math.g7.equations", 7, "Уравнения (ax + b)(cx + d) = 0", "Решаваш уравнения, в които произведение е равно на нула.", ["math.g7.equivalent-equations", "math.g7.factoring"], 3, 2);
  P("math.g7.abs-equations", "math.g7.equations", 7, "Уравнения с модул", "Решаваш уравнения от вида |ax + b| = c.", ["math.g7.equivalent-equations", "math.integers.intro"], 3, 2);
  P("math.g7.applied-equations", "math.g7.equations", 7, "Задачи за движение, работа и смеси", "Моделираш с уравнение задачи за движение, работа, капитал, смеси и сплави.", ["math.equations.word-problems", "math.g7.equivalent-equations"], 3, 2);
  P("math.g7.interest", "math.g7.equations", 7, "Проста лихва", "Пресмяташ проста лихва и сумата след лихвата.", ["math.percent.problems"], 2, R, "„Знае понятието лихва и го прилага в задачи.“");
  P("math.g7.triangle-lines", "math.g7.geometry", 7, "Медиана и ъглополовяща", "Познаваш среда на отсечка, медиана и ъглополовяща в триъгълник.", ["math.g5.triangles-quads"], 4, 3);
  E("math.geometry.angles", "math.g7.geometry", 7, 4, 3);
  P("math.g7.angle-pairs", "math.g7.geometry", 7, "Съседни и връхни ъгли", "Намираш съседни и връхни ъгли.", ["math.geometry.angles"], 4, 3);
  P("math.g7.parallel-lines", "math.g7.geometry", 7, "Успоредни прави и ъгли", "Използваш кръстни, съответни и прилежащи ъгли при успоредни прави.", ["math.g7.angle-pairs"], 4, 3);
  P("math.g7.triangle-angles", "math.g7.geometry", 7, "Ъгли в триъгълник и четириъгълник", "Използваш сбора на ъглите и външния ъгъл на триъгълник.", ["math.g7.parallel-lines"], 4, 3);
  P("math.g7.constructions", "math.g7.geometry", 7, "Основни построения", "Построяваш ъгъл, равен на даден, успоредна и перпендикулярна права.", ["math.g7.parallel-lines"], 4, 3);
  P("math.g7.theorem", "math.g7.geometry", 7, "Определение и теорема", "Различаваш определение, аксиома и теорема, условие и заключение.", ["math.g6.logic"], 2, R, "„Разбира смисъла на думите определение, аксиома, теорема, разграничава условие от заключение на теорема.“");
  P("math.g7.congruent", "math.g7.congruent", 7, "Еднакви триъгълници", "Прилагаш признаците за еднаквост на триъгълници.", ["math.g7.triangle-angles"], 4, 4);
  P("math.g7.isosceles", "math.g7.congruent", 7, "Равнобедрен триъгълник", "Прилагаш свойствата на равнобедрения триъгълник.", ["math.g7.congruent"], 4, 4);
  P("math.g7.right-triangle", "math.g7.congruent", 7, "Правоъгълен триъгълник", "Прилагаш свойствата на медианата към хипотенузата и на ъгъла от 30°.", ["math.g7.isosceles"], 4, 4);
  P("math.g7.bisector", "math.g7.congruent", 7, "Симетрала и ъглополовяща", "Използваш свойствата на точките от симетралата и от ъглополовящата.", ["math.g7.congruent", "math.g7.constructions"], 4, 4);
  P("math.g7.numeric-inequalities", "math.g7.inequalities", 7, "Числови неравенства", "Знаеш свойствата на числовите неравенства и ги прилагаш.", ["math.g6.logic"], 5, 5);
  P("math.g7.linear-inequalities", "math.g7.inequalities", 7, "Линейни неравенства", "Решаваш линейни неравенства и записваш решението с интервал.", ["math.g7.numeric-inequalities", "math.g7.equivalent-equations"], 5, 5);
  P("math.g7.triangle-inequality", "math.g7.inequalities", 7, "Неравенство на триъгълника", "Проверяваш дали три отсечки образуват триъгълник и сравняваш страни и ъгли.", ["math.g7.triangle-angles", "math.g7.numeric-inequalities"], 5, 5);
  P("math.g7.parallelogram", "math.g7.parallelogram", 7, "Успоредник", "Прилагаш свойствата и признаците на успоредника.", ["math.g7.congruent", "math.g7.parallel-lines"], 5, 6);
  P("math.g7.rect-rhombus", "math.g7.parallelogram", 7, "Правоъгълник, ромб и квадрат", "Прилагаш свойствата на правоъгълника, ромба и квадрата.", ["math.g7.parallelogram"], 5, 6);
  P("math.g7.pie-charts", "math.g7.stats", 7, "Кръгови диаграми", "Четеш и построяваш кръгови диаграми.", ["math.g6.bar-charts", "math.g6.ratio-percent"], 5, 7);
  P("math.g7.chance", "math.g7.stats", 7, "Шанс на случаен изход", "Оценяваш вероятността на изходи със случаен характер.", ["math.stats.probability"], 5, 7);

  /* ---------- сливане на каталога с уменията ---------- */
  (function () {
    var byId = {}, unitGrade = {}, seen = {}, ord = {};
    skills.forEach(function (s) { byId[s.id] = s; });
    UNITS.forEach(function (u) { unitGrade[u.id] = u.grade; });
    CAT.forEach(function (c) {
      if (seen[c.id]) return;
      seen[c.id] = true;
      var g = unitGrade[c.unitId];
      ord[g] = (ord[g] || 0) + 1;
      var s = byId[c.id];
      if (s) {
        s.unitId = c.unitId; s.grade = g; s.source = c.source; s.order = ord[g];
        // уменията от 1.–4. клас (v0.4) вземат заглавие, описание и предпоставки от каталога
        if (!s.title) s.title = c.title;
        if (!s.summary) s.summary = c.summary;
        if (!s.prereqs) s.prereqs = c.prereqs || [];
      } else if (c.planned) {
        add({ id: c.id, unitId: c.unitId, grade: g, title: c.title, summary: c.summary, prereqs: c.prereqs,
          source: c.source, order: ord[g], planned: true });
      }
    });
  })();

  K.registerSkills(skills);
})(window.KOREN);
