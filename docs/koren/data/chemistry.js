/* Корен – Химия и опазване на околната среда, 7.–10. клас. Собственик: агент Химия.
   v0.3: каталог на всички очаквани резултати от ДОС (Наредба 5, прил. 17) по класове;
   неготовите умения са planned: true. Класът е по памет – за проверка.
   Раздели, умения, уроци, статични задачи и генератори.
   Генераторите получават rng() → [0,1) от ядрото (seeded) и връщат нова задача.
   Мерни единици като в българските учебници: g, mol, g/mol, %. */
(function (K) {
  "use strict";
  var S = "chemistry";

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
  function fmt(x) { return String(round(x, 4)).replace(".", ","); }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }
  /* число + съществително: pl(1, "атом", "атома") → „1 атом“ */
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function num(prompt, answer, hints, explanation, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol;
    return e;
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
  var ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

  /* ---------- химични данни ---------- */
  /* символ: [Z, масово число на най-честия изотоп, A_r (закръглена като в учебника), име, членувано име] */
  var EL = {
    H: [1, 1, 1, "водород", "водорода"], He: [2, 4, 4, "хелий", "хелия"], Li: [3, 7, 7, "литий", "лития"],
    Be: [4, 9, 9, "берилий", "берилия"], B: [5, 11, 11, "бор", "бора"], C: [6, 12, 12, "въглерод", "въглерода"],
    N: [7, 14, 14, "азот", "азота"], O: [8, 16, 16, "кислород", "кислорода"], F: [9, 19, 19, "флуор", "флуора"],
    Ne: [10, 20, 20, "неон", "неона"], Na: [11, 23, 23, "натрий", "натрия"], Mg: [12, 24, 24, "магнезий", "магнезия"],
    Al: [13, 27, 27, "алуминий", "алуминия"], Si: [14, 28, 28, "силиций", "силиция"], P: [15, 31, 31, "фосфор", "фосфора"],
    S: [16, 32, 32, "сяра", "сярата"], Cl: [17, 35, 35.5, "хлор", "хлора"], Ar: [18, 40, 40, "аргон", "аргона"],
    K: [19, 39, 39, "калий", "калия"], Ca: [20, 40, 40, "калций", "калция"], Mn: [25, 55, 55, "манган", "мангана"],
    Fe: [26, 56, 56, "желязо", "желязото"], Cu: [29, 63, 64, "мед", "медта"], Zn: [30, 64, 65, "цинк", "цинка"],
    Br: [35, 79, 80, "бром", "брома"], Ag: [47, 107, 108, "сребро", "среброто"], I: [53, 127, 127, "йод", "йода"],
    Ba: [56, 138, 137, "барий", "бария"], Au: [79, 197, 197, "злато", "златото"], Hg: [80, 202, 201, "живак", "живака"],
    Pb: [82, 208, 207, "олово", "оловото"]
  };
  function ar(sym) { return EL[sym][2]; }
  function elName(sym) { return EL[sym][3]; }
  function elDef(sym) { return EL[sym][4]; }
  /* род на името: 0 – м. р., 1 – ж. р. (сяра, мед), 2 – ср. р. (желязо, олово…) */
  function elG(sym) { var n = EL[sym][3]; return /о$/.test(n) ? 2 : (n === "сяра" || n === "мед") ? 1 : 0; }
  /* име с пълен член, за подлог: „Натрият“, „Хлорът“, „Оловото“, „Медта“ */
  function elSubj(sym, lower) {
    var d = EL[sym][4], w = elG(sym) ? d : d.slice(0, -1) + (/я$/.test(d) ? "ят" : "ът");
    return lower ? w : w.charAt(0).toUpperCase() + w.slice(1);
  }
  /* съгласуване по род: agr("Pb", "по-активен", "по-активна", "по-активно") */
  function agr(sym, m, f, n) { return [m, f, n][elG(sym)]; }

  /* „Ca(OH)2“ → {Ca:1, O:2, H:2}; редът на елементите е редът във формулата */
  function comp(f) {
    var i = 0;
    function count() { var m = /^\d+/.exec(f.slice(i)); if (!m) return 1; i += m[0].length; return Number(m[0]); }
    function group() {
      var c = {};
      while (i < f.length && f.charAt(i) !== ")") {
        if (f.charAt(i) === "(") {
          i++; var g = group(); i++; var k = count();
          Object.keys(g).forEach(function (e) { c[e] = (c[e] || 0) + g[e] * k; });
        } else {
          var m = /^[A-Z][a-z]?/.exec(f.slice(i));
          if (!m) throw new Error("лоша формула " + f);
          i += m[0].length; var n = count();
          c[m[0]] = (c[m[0]] || 0) + n;
        }
      }
      return c;
    }
    return group();
  }
  /* формула като HTML: индексите стават <sub> */
  function sp(f) { return f.replace(/(\d+)/g, "<sub>$1</sub>"); }
  function term(c, f) { return (c > 1 ? c : "") + sp(f); }
  function mr(f) { var c = comp(f), s = 0; Object.keys(c).forEach(function (e) { s += c[e] * ar(e); }); return round(s, 2); }
  /* „2 · 1 + 32 + 4 · 16“ */
  function mrSum(f) {
    var c = comp(f);
    return Object.keys(c).map(function (e) { return (c[e] > 1 ? c[e] + " · " : "") + fmt(ar(e)); }).join(" + ");
  }
  /* „A<sub>r</sub>: H = 1, S = 32, O = 16“ за всички елементи от формулите */
  function arList(formulas) {
    var seen = [];
    formulas.forEach(function (f) { Object.keys(comp(f)).forEach(function (e) { if (seen.indexOf(e) < 0) seen.push(e); }); });
    return "A<sub>r</sub>: " + seen.map(function (e) { return e + " = " + fmt(ar(e)); }).join(", ");
  }

  /* Реакции: l – реагенти, r – продукти, c – най-малките цели коефициенти (първо за l, после за r) */
  var RX = [
    { k: "h2o", l: ["H2", "O2"], r: ["H2O"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно. Изравни го с число пред H<sub>2</sub>O. После преброй водорода вдясно." },
    { k: "nh3", l: ["N2", "H2"], r: ["NH3"], c: [1, 3, 2], t: "съединение", tip: "Азотът: 2 атома вляво, 1 вдясно. Изравни го с число пред NH<sub>3</sub>. После преброй водорода вдясно и го вземи на двойки." },
    { k: "mgo", l: ["Mg", "O2"], r: ["MgO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно. Изравни го с число пред MgO. После преброй магнезия вдясно." },
    { k: "al2o3", l: ["Al", "O2"], r: ["Al2O3"], c: [4, 3, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6. Направи по 6 атома O от двете страни, после преброй алуминия." },
    { k: "fe2o3", l: ["Fe", "O2"], r: ["Fe2O3"], c: [4, 3, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6. Направи по 6 атома O от двете страни, после преброй желязото." },
    { k: "nacl", l: ["Na", "Cl2"], r: ["NaCl"], c: [2, 1, 2], t: "съединение", tip: "Хлорът: 2 атома вляво, 1 вдясно. Изравни го с число пред NaCl. После преброй натрия вдясно." },
    { k: "cuo", l: ["Cu", "O2"], r: ["CuO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно. Изравни го с число пред CuO. После преброй медта вдясно." },
    { k: "cao", l: ["Ca", "O2"], r: ["CaO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно. Изравни го с число пред CaO. После преброй калция вдясно." },
    { k: "p2o5", l: ["P", "O2"], r: ["P2O5"], c: [4, 5, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 5 вдясно. НОК(2, 5) = 10. Направи по 10 атома O от двете страни, после преброй фосфора." },
    { k: "co-o2", l: ["CO", "O2"], r: ["CO2"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: вляво 1 + 2 = 3, вдясно 2. Една молекула O<sub>2</sub> стига за няколко молекули CO: всяка взема по един атом O." },
    { k: "so3", l: ["SO2", "O2"], r: ["SO3"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: вляво 2 + 2 = 4, вдясно 3. Една молекула O<sub>2</sub> стига за няколко молекули SO<sub>2</sub>: всяка взема по един атом O." },
    { k: "hcl", l: ["H2", "Cl2"], r: ["HCl"], c: [1, 1, 2], t: "съединение", tip: "Вляво има по 2 атома H и Cl, вдясно – по 1. Пред коя формула липсва число?" },
    { k: "fecl3", l: ["Fe", "Cl2"], r: ["FeCl3"], c: [2, 3, 2], t: "съединение", tip: "Хлорът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6. Направи по 6 атома Cl от двете страни, после преброй желязото." },
    { k: "caoh2", l: ["CaO", "H2O"], r: ["Ca(OH)2"], c: [1, 1, 1], t: "съединение", tip: "Преброй: Ca – 1 и 1, O – 1 + 1 и 2, H – 2 и 2. Трябва ли да добавиш нещо?" },
    { k: "c-o2", l: ["C", "O2"], r: ["CO2"], c: [1, 1, 1], t: "съединение", tip: "Преброй: C – 1 и 1, O – 2 и 2. Трябва ли да добавиш нещо?" },
    { k: "s-o2", l: ["S", "O2"], r: ["SO2"], c: [1, 1, 1], t: "съединение", tip: "Преброй: S – 1 и 1, O – 2 и 2. Трябва ли да добавиш нещо?" },
    { k: "fes", l: ["Fe", "S"], r: ["FeS"], c: [1, 1, 1], t: "съединение", tip: "Преброй: Fe – 1 и 1, S – 1 и 1. Трябва ли да добавиш нещо?" },
    { k: "zns", l: ["Zn", "S"], r: ["ZnS"], c: [1, 1, 1], t: "съединение", tip: "Преброй: Zn – 1 и 1, S – 1 и 1. Трябва ли да добавиш нещо?" },
    { k: "h2o2", l: ["H2O2"], r: ["H2O", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Водородът е по 2 и трябва да остане равен. Кислородът: вляво 2, вдясно 1 + 2 = 3. Опитай с едно и също число пред H<sub>2</sub>O<sub>2</sub> и H<sub>2</sub>O." },
    { k: "kclo3", l: ["KClO3"], r: ["KCl", "O2"], c: [2, 2, 3], t: "разлагане", tip: "Кислородът: 3 атома вляво, 2 вдясно. НОК(3, 2) = 6. Направи по 6 атома O от двете страни, после преброй калия и хлора." },
    { k: "caco3", l: ["CaCO3"], r: ["CaO", "CO2"], c: [1, 1, 1], t: "разлагане", tip: "Преброй: Ca – 1 и 1, C – 1 и 1, O – 3 и 1 + 2. Трябва ли да добавиш нещо?" },
    { k: "hgo", l: ["HgO"], r: ["Hg", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Кислородът: 1 атом вляво, 2 вдясно. Изравни го с число пред HgO. После преброй живака вляво." },
    { k: "h2o-el", l: ["H2O"], r: ["H2", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Кислородът: 1 атом вляво, 2 вдясно. Изравни го с число пред H<sub>2</sub>O. После преброй водорода вляво." },
    { k: "cuoh2", l: ["Cu(OH)2"], r: ["CuO", "H2O"], c: [1, 1, 1], t: "разлагане", tip: "Преброй: Cu – 1 и 1, O – 2 и 1 + 1, H – 2 и 2. Трябва ли да добавиш нещо?" },
    { k: "na-h2o", l: ["Na", "H2O"], r: ["NaOH", "H2"], c: [2, 2, 2, 1], t: "заместване", tip: "Водородът: вляво 2, вдясно 1 + 2 = 3. Опитай с едно и също число пред H<sub>2</sub>O и NaOH. Накрая преброй натрия." },
    { k: "zn-hcl", l: ["Zn", "HCl"], r: ["ZnCl2", "H2"], c: [1, 2, 1, 1], t: "заместване", tip: "Хлорът: 1 атом вляво, 2 вдясно. Изравни го с число пред HCl и провери водорода." },
    { k: "mg-hcl", l: ["Mg", "HCl"], r: ["MgCl2", "H2"], c: [1, 2, 1, 1], t: "заместване", tip: "Хлорът: 1 атом вляво, 2 вдясно. Изравни го с число пред HCl и провери водорода." },
    { k: "al-hcl", l: ["Al", "HCl"], r: ["AlCl3", "H2"], c: [2, 6, 2, 3], t: "заместване", tip: "Хлорът: 1 атом вляво, 3 вдясно. Но H<sub>2</sub> иска четен брой атоми H. Затова броят на молекулите HCl трябва да се дели и на 2, и на 3." },
    { k: "fe-cuso4", l: ["Fe", "CuSO4"], r: ["FeSO4", "Cu"], c: [1, 1, 1, 1], t: "заместване", tip: "Преброй: Fe – 1 и 1, Cu – 1 и 1, групата SO<sub>4</sub> – 1 и 1. Трябва ли да добавиш нещо?" },
    { k: "cuo-h2", l: ["CuO", "H2"], r: ["Cu", "H2O"], c: [1, 1, 1, 1], t: "заместване", tip: "Преброй: Cu – 1 и 1, O – 1 и 1, H – 2 и 2. Трябва ли да добавиш нещо?" },
    { k: "naoh-hcl", l: ["NaOH", "HCl"], r: ["NaCl", "H2O"], c: [1, 1, 1, 1], t: "обмен", tip: "Преброй: Na, Cl и O – по 1 от двете страни, H – 1 + 1 и 2. Трябва ли да добавиш нещо?" },
    { k: "naoh-h2so4", l: ["NaOH", "H2SO4"], r: ["Na2SO4", "H2O"], c: [2, 1, 1, 2], t: "обмен", tip: "Натрият: 1 атом вляво, 2 вдясно. Изравни го с число пред NaOH. После преброй водорода вляво." },
    { k: "bacl2", l: ["BaCl2", "H2SO4"], r: ["BaSO4", "HCl"], c: [1, 1, 1, 2], t: "обмен", tip: "Хлорът: 2 атома вляво, 1 вдясно. Изравни го с число пред HCl и провери водорода." },
    { k: "agno3", l: ["AgNO3", "NaCl"], r: ["AgCl", "NaNO3"], c: [1, 1, 1, 1], t: "обмен", tip: "Преброй Ag, Na, Cl и групата NO<sub>3</sub> от двете страни. Трябва ли да добавиш нещо?" },
    { k: "ch4", l: ["CH4", "O2"], r: ["CO2", "H2O"], c: [1, 2, 1, 2], t: "горене", tip: "Водородът: 4 атома вляво, 2 вдясно. Изравни го с число пред H<sub>2</sub>O. После преброй кислорода вдясно и го вземи на двойки." }
  ];
  var RXK = {};
  RX.forEach(function (r) { RXK[r.k] = r; });
  function species(r) { return r.l.concat(r.r); }
  function eqHtml(r, coefs) {
    var c = coefs || species(r).map(function () { return 1; });
    var L = r.l.map(function (f, i) { return term(c[i], f); }).join(" + ");
    var R = r.r.map(function (f, i) { return term(c[r.l.length + i], f); }).join(" + ");
    return L + " → " + R;
  }
  /* брой атоми на всеки елемент от двете страни */
  function sideCount(r, c, right) {
    var out = {}, list = right ? r.r : r.l, off = right ? r.l.length : 0;
    list.forEach(function (f, i) {
      var cc = comp(f);
      Object.keys(cc).forEach(function (e) { out[e] = (out[e] || 0) + cc[e] * c[off + i]; });
    });
    return out;
  }
  function isBalanced(r, c) {
    var a = sideCount(r, c, false), b = sideCount(r, c, true);
    var keys = Object.keys(a).concat(Object.keys(b));
    return keys.every(function (e) { return a[e] === b[e]; });
  }
  function checkLine(r) {
    var a = sideCount(r, r.c, false), b = sideCount(r, r.c, true);
    return Object.keys(a).map(function (e) { return e + ": " + a[e] + " = " + b[e]; }).join("; ");
  }

  K.registerSubject({ id: "chemistry", name: "Химия и опазване на околната среда", color: "#6A1B9A", icon: "⚗️" });

  /* Раздели по клас и тема. Старите четири id остават (7. клас), за да не се губи нищо. */
  K.registerUnits([
    { id: "chemistry.substances", subject: S, title: "Безопасна работа, вещества и смеси", grade: 7, order: 1 },
    { id: "chemistry.atoms", subject: S, title: "Химични елементи, атом и Периодична система", grade: 7, order: 2 },
    { id: "chemistry.formulas", subject: S, title: "Химични формули", grade: 7, order: 3 },
    { id: "chemistry.reactions", subject: S, title: "Химични реакции", grade: 7, order: 4 },
    { id: "chemistry.g7.compounds", subject: S, title: "Метали, неметали и техни съединения", grade: 7, order: 5 },
    { id: "chemistry.g7.groups", subject: S, title: "Алкални метали и халогени", grade: 7, order: 6 },
    { id: "chemistry.g7.environment", subject: S, title: "Вещества, човек и околна среда", grade: 7, order: 7 },
    { id: "chemistry.g8.atom", subject: S, title: "Строеж на атома и Периодичен закон", grade: 8, order: 1 },
    { id: "chemistry.g8.bonds", subject: S, title: "Химична връзка и строеж на веществата", grade: 8, order: 2 },
    { id: "chemistry.g8.inorganic", subject: S, title: "Неорганични вещества: класове и свойства", grade: 8, order: 3 },
    { id: "chemistry.g8.quantities", subject: S, title: "Количество вещество и изчисления", grade: 8, order: 4 },
    { id: "chemistry.g8.nonmetals", subject: S, title: "Неметали и техни съединения", grade: 8, order: 5 },
    { id: "chemistry.g9.metals", subject: S, title: "Метали и техни съединения", grade: 9, order: 1 },
    { id: "chemistry.g9.processes", subject: S, title: "Химични процеси", grade: 9, order: 2 },
    { id: "chemistry.g9.solutions", subject: S, title: "Разтвори и електролити", grade: 9, order: 3 },
    { id: "chemistry.g9.organic", subject: S, title: "Въглеводороди", grade: 9, order: 4 },
    { id: "chemistry.g10.oxygen", subject: S, title: "Кислородсъдържащи органични съединения", grade: 10, order: 1 },
    { id: "chemistry.g10.biomolecules", subject: S, title: "Въглехидрати и белтъци", grade: 10, order: 2 },
    { id: "chemistry.g10.reactions", subject: S, title: "Органични реакции и полимери", grade: 10, order: 3 },
    { id: "chemistry.g10.society", subject: S, title: "Химия, здраве и околна среда", grade: 10, order: 4 }
  ]);

  /* =================== ГЕНЕРАТОРИ =================== */
  var G = K.registerGenerator;

  /* --- чисто вещество или смес --- */
  var MIXES = [
    ["дестилирана вода", 0], ["кислород", 0], ["захар", 0], ["готварска сол (NaCl)", 0], ["желязо", 0], ["мед", 0], ["въглероден диоксид", 0],
    ["въздух", 1], ["морска вода", 1], ["захарен сироп", 1], ["оцет", 1], ["бронз (сплав на мед и калай)", 1], ["солена вода", 1],
    ["пясък във вода", 2], ["гранит", 2], ["олио и вода", 2], ["почва", 2], ["мътна речна вода", 2], ["железни стърготини и сяра на прах", 2]
  ];
  var MIX_NAMES = ["чисто вещество", "еднородна смес", "нееднородна смес"];
  var MIX_WHY = [
    "То е само от едно вещество и има постоянни свойства.",
    "Тя е от няколко вещества, но не можем да видим отделните съставки.",
    "Тя е от няколко вещества и съставките се виждат (с око или с лупа)."
  ];
  G("chemMixture", function (rng) {
    var it = pick(rng, MIXES);
    return { type: "choice", prompt: "Какво е „" + it[0] + "“?", choices: MIX_NAMES.slice(), answer: it[1],
      hints: ["Първо реши: от едно вещество ли е, или от няколко?", "Ако е смес: виждаш ли отделните съставки? Ако да – нееднородна, ако не – еднородна."],
      explanation: "„" + it[0].charAt(0).toUpperCase() + it[0].slice(1) + "“ е " + MIX_NAMES[it[1]] + ". " + MIX_WHY[it[1]] };
  });

  /* --- разделяне на смеси --- */
  var METHODS = ["филтриране", "изпаряване", "с магнит", "с делителна фуния", "дестилация"];
  var METHOD_WHY = [
    "Филтърът задържа твърдите частици, а течността минава през него.",
    "Водата се изпарява, а разтвореното твърдо вещество остава.",
    "Магнитът привлича желязото, а другото вещество остава.",
    "Двете течности не се смесват и образуват два слоя. Отваряме крана и изпускаме долния слой.",
    "Течността се изпарява, после парите се охлаждат и се събира чиста течност."
  ];
  /* [смес, верен метод, методи, които не показваме (защото също биха свършили работа)] */
  var SEPS = [
    ["пясък от вода", 0, [1, 4]], ["креда на прах от вода", 0, [1, 4]], ["чаени листа от чая", 0, [1, 4]],
    ["сол от солена вода (искаме солта)", 1, [4]], ["захар от захарен разтвор (искаме захарта)", 1, [4]],
    ["железни стърготини от пясък", 2, []], ["железни пирони от дървени стърготини", 2, []], ["железни опилки от сяра на прах", 2, []],
    ["олио от вода", 3, []], ["бензин от вода", 3, []],
    ["чиста вода от морска вода (искаме водата)", 4, [1]], ["дестилирана вода от чешмяна вода", 4, [1]]
  ];
  G("chemSeparation", function (rng) {
    var it = pick(rng, SEPS), wrong = [];
    METHODS.forEach(function (m, i) { if (i !== it[1] && it[2].indexOf(i) < 0) wrong.push(m); });
    return choiceEx(rng, "Кой е най-подходящият начин да отделиш " + it[0] + "?", METHODS[it[1]], shuffle(rng, wrong),
      ["Помисли с какво се различават съставките: твърдо или течно, разтворено или не, привлича ли се от магнит.",
        it[1] === 0 ? "Твърдото вещество не е разтворено във водата." : it[1] === 1 ? "Веществото е разтворено. Как да махнем водата?" :
          it[1] === 2 ? "Едната съставка е от желязо." : it[1] === 3 ? "Двете течности не се смесват и образуват слоеве." : "Искаме да съберем самата вода, без разтвореното в нея."],
      METHODS[it[1]].charAt(0).toUpperCase() + METHODS[it[1]].slice(1) + ". " + METHOD_WHY[it[1]]);
  });

  /* --- физично или химично явление --- */
  var PHEN = [
    ["топене на лед", 0], ["кипене на вода", 0], ["разтваряне на захар в чай", 0], ["счупване на чаша", 0], ["рязане на хартия", 0],
    ["изпаряване на локва", 0], ["огъване на медна тел", 0], ["топене на шоколад", 0], ["смилане на кафе", 0], ["замръзване на вода", 0],
    ["горене на дърва", 1], ["ръждясване на желязо", 1], ["вкисване на мляко", 1], ["печене на хляб", 1], ["гниене на листа", 1],
    ["горене на газ в котлона", 1], ["потъмняване на сребърна лъжица", 1], ["отделяне на мехурчета газ при смесване на сода и оцет", 1]
  ];
  G("chemPhenomenon", function (rng) {
    var it = pick(rng, PHEN), names = ["физично явление", "химично явление"];
    return { type: "choice", prompt: "Какво е „" + it[0] + "“?", choices: names.slice(), answer: it[1],
      hints: ["Попитай се: образува ли се ново вещество?", "При химичното явление има признаци: нов цвят, газ, утайка, миризма, топлина и светлина."],
      explanation: "„" + it[0].charAt(0).toUpperCase() + it[0].slice(1) + "“ е " + names[it[1]] + (it[1] ? ": образуват се нови вещества." : ": веществото си остава същото, променя се само формата или състоянието.") };
  });

  /* --- разтвори и масова част --- */
  var SOLUTES = [["сол", "солта"], ["захар", "захарта"], ["сода за хляб", "содата"], ["лимонена киселина", "лимонената киселина"]];
  G("chemSolution", function (rng) {
    var s = pick(rng, SOLUTES), ms, w, a, b, k = ri(rng, 0, 3);
    do { ms = pick(rng, [50, 80, 100, 120, 150, 200, 250, 300, 400, 500]); w = pick(rng, [2, 4, 5, 8, 10, 12, 15, 20, 25, 30, 40]); a = ms * w / 100; }
    while (a % 1 !== 0);
    b = ms - a;
    var formula = "w = m(в-во) : m(р-р) · 100%";
    if (k === 0) {
      return num("Разтваряме " + a + " g " + s[0] + " в " + b + " g вода. Колко е масовата част на " + s[1] + " в разтвора?", w,
        ["Първо намери масата на разтвора: m(р-р) = m(в-во) + m(вода).", "m(р-р) = " + a + " + " + b + " = " + ms + " g. Сега " + formula + "."],
        "m(р-р) = " + a + " + " + b + " = " + ms + " g; w = " + a + " : " + ms + " · 100% = " + w + "%.", "%");
    }
    if (k === 1) {
      return num("Колко грама " + s[0] + " има в " + ms + " g разтвор с масова част " + w + "%?", a,
        ["m(в-во) = m(р-р) · w : 100%.", "1% от " + ms + " g е " + fmt(ms / 100) + " g. Умножи по " + w + "."],
        "m(в-во) = " + ms + " · " + w + " : 100 = " + a + " g.", "g");
    }
    if (k === 2) {
      return num("Колко грама вода трябват, за да приготвиш " + ms + " g разтвор на " + s[0] + " с масова част " + w + "%?", b,
        ["Първо намери масата на разтвореното вещество: m(в-во) = m(р-р) · w : 100%.", "m(в-во) = " + a + " g. Водата е останалото: " + ms + " − " + a + "."],
        "m(в-во) = " + ms + " · " + w + " : 100 = " + a + " g; m(вода) = " + ms + " − " + a + " = " + b + " g.", "g");
    }
    return num("От " + a + " g " + s[0] + " трябва да приготвим разтвор с масова част " + w + "%. Колко грама ще е разтворът?", ms,
      ["Разтвореното вещество е " + w + "% от разтвора: m(р-р) = m(в-во) : w · 100%.", a + " g са " + w + "%. Тогава 1% е " + fmt(a / w) + " g, а 100% е…"],
      "m(р-р) = " + a + " : " + w + " · 100 = " + ms + " g.", "g");
  });

  /* --- химични елементи и символи --- */
  var SYMS = ["H", "He", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca", "Fe", "Cu", "Zn", "Ag", "Au", "Hg", "Pb", "I", "Br", "Ba", "Mn"];
  G("chemElementSymbol", function (rng) {
    var s = pick(rng, SYMS), same = [], other = [];
    shuffle(rng, SYMS).forEach(function (x) { if (x === s) return; (x.charAt(0) === s.charAt(0) ? same : other).push(x); });
    var wrong = same.concat(other);
    if (rng() < 0.5) {
      return choiceEx(rng, "Кой е символът на елемента " + elName(s) + "?", s, wrong,
        ["Символът идва от латинското име на елемента. Първата буква е главна.",
          s.length === 1 ? "Символът му е само от една главна буква." : "Символът има две букви: " + s.charAt(0) + " и още една малка от латинското име."],
        "Символът на " + elDef(s) + " е " + s + ".");
    }
    return choiceEx(rng, "Кой елемент има символ " + s + "?", elName(s), wrong.map(elName),
      ["Спомни си таблицата с най-честите елементи от урока.", "Символът " + s + " е на елемент, чието име на български е с " + elName(s).length + " букви и започва с „" + elName(s).charAt(0) + "“."],
      s + " е символът на " + elDef(s) + ".");
  });

  /* --- строеж на атома --- */
  var ATOMS = ["H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca", "Fe", "Cu", "Zn", "Ag", "I", "Au"];
  G("chemAtomParticles", function (rng) {
    var s = pick(rng, ATOMS), Z = EL[s][0], A = EL[s][1], k = ri(rng, 0, 4);
    if (rng() < 0.15) { var iso = pick(rng, [["H", 2], ["C", 14], ["Cl", 37], ["O", 18]]); s = iso[0]; Z = EL[s][0]; A = iso[1]; }
    var nn = A - Z, nuc = "<sup>" + A + "</sup>" + s, head = "Атомът " + nuc + " (" + elName(s) + ") е с атомен номер Z = " + Z + ". ";
    if (k === 0) {
      return num(head + "Колко протона има в ядрото му?", Z,
        ["Атомният номер показва броя на протоните.", "Z = " + Z + "."],
        "Броят на протоните е равен на атомния номер: " + pl(Z, "протон", "протона") + ".");
    }
    if (k === 1) {
      return num(head + "Колко електрона има в неутралния атом?", Z,
        ["В неутралния атом зарядите се уравновесяват: броят на електроните е равен на броя на протоните.", "Протоните са " + Z + "."],
        "Електрони = протони = Z = " + Z + ".");
    }
    if (k === 2) {
      return num(head + "Колко неутрона има в ядрото му?", nn,
        ["Масовото число (горе вляво) е сборът от протоните и неутроните: A = p + n.", "Неутрони = A − Z = " + A + " − " + Z + "."],
        "n = A − Z = " + A + " − " + Z + " = " + nn + ".");
    }
    if (k === 3) {
      return num("Ядрото на атом на " + elName(s) + " има " + pl(Z, "протон", "протона") + " и " + pl(nn, "неутрон", "неутрона") + ". Колко е масовото число на атома?", A,
        ["Масовото число е общият брой на частиците в ядрото.", "A = p + n = " + Z + " + " + nn + "."],
        "A = " + Z + " + " + nn + " = " + A + ".");
    }
    var near = ATOMS.filter(function (x) { return x !== s; })
      .sort(function (a, b) { return Math.abs(EL[a][0] - Z) - Math.abs(EL[b][0] - Z) || EL[a][0] - EL[b][0]; }).slice(0, 3);
    return choiceEx(rng, "Атом има " + pl(Z, "протон", "протона") + " в ядрото си. Кой е елементът?", elName(s), shuffle(rng, near).map(elName),
      ["Броят на протоните е атомният номер Z. Той определя елемента.", "Търси елемента с Z = " + Z + " в периодичната система."],
      "Z = " + Z + " е " + elName(s) + " (" + s + ").");
  });

  /* --- периодична система: слоеве, период, група (Z = 1–20) --- */
  function shells(Z) {
    var out = [], left = Z, cap = [2, 8, 8, 2];
    for (var i = 0; i < cap.length && left > 0; i++) { var x = Math.min(left, cap[i]); out.push(x); left -= x; }
    return out;
  }
  var BYZ = {};
  Object.keys(EL).forEach(function (s) { if (EL[s][0] <= 20) BYZ[EL[s][0]] = s; });
  G("chemPeriodicPosition", function (rng) {
    var Z = ri(rng, 1, 20), s = BYZ[Z], sh = shells(Z), per = sh.length, out = sh[sh.length - 1], grp = Z === 2 ? 8 : out;
    var k = ri(rng, 0, 3), lay = sh.join(", "), who = elName(s) + " (" + s + ", Z = " + Z + ")";
    var h1 = "Разпредели " + pl(Z, "електрон", "електрона") + " по слоеве: в първия до 2, във втория до 8, в третия до 8.";
    if (k === 3 && Z < 3) k = 0;
    if (k === 0) {
      return num("В кой период е " + who + "? Напиши номера с цифра.", per,
        [h1, "Слоевете са: " + lay + ". Номерът на периода е броят на слоевете."],
        "Електроните на " + elDef(s) + " са по слоеве " + lay + " – " + pl(per, "слой", "слоя") + ", значи " + per + ". период.");
    }
    if (k === 1) {
      return num("В коя А група е " + who + "? Напиши номера с цифра (напр. 2 за IIА).", grp,
        [h1, "Слоевете са: " + lay + "." + (Z === 2 ? " Хелият е благороден газ – той е при другите благородни газове." : " За А групите номерът на групата е броят на електроните във външния слой.")],
        Z === 2 ? "Хелият има 2 електрона, но е благороден газ и е във VIIIА група (8)." :
          "Слоевете са " + lay + ". Във външния слой има " + pl(out, "електрон", "електрона") + ", значи " + ROMAN[grp] + "А група (" + grp + ").");
    }
    if (k === 2) {
      return num("Колко електрона има във външния слой на атома на " + elDef(s) + " (Z = " + Z + ")?", out,
        [h1, "Слоевете са: " + lay + ". Кое е последното число?"],
        "Разпределение: " + lay + ". Във външния слой има " + pl(out, "електрон", "електрона") + ".");
    }
    var cands = [[2, Z - 2], [8, Z - 8], [Z], [1, Z - 1], [2, 8, Z - 10], [2, 6, Z - 8]];
    var wrong = [];
    cands.forEach(function (c) {
      if (c.some(function (x) { return x <= 0; })) return;
      var t = c.join(", ");
      if (t !== lay && wrong.indexOf(t) < 0) wrong.push(t);
    });
    return choiceEx(rng, "Как са разпределени по слоеве електроните на " + elDef(s) + " (" + s + ", Z = " + Z + ")?", lay, shuffle(rng, wrong),
      ["Първият слой побира до 2 електрона, вторият до 8, третият (при първите 20 елемента) до 8.", "Общият брой трябва да е " + Z + ". Запълни първо 2, после до 8…"],
      "Z = " + Z + " → " + lay + ". Сборът е " + Z + ".");
  });

  /* --- какво показва формулата --- */
  var CF = ["H2O", "CO2", "H2SO4", "HNO3", "Ca(OH)2", "Al2(SO4)3", "CaCO3", "NaOH", "Fe2O3", "Na2CO3", "Mg(OH)2", "C6H12O6", "CH4", "NH3", "H3PO4",
    "Ca3(PO4)2", "KMnO4", "CuSO4", "Ba(NO3)2", "Al(OH)3", "(NH4)2SO4", "NaHCO3", "P2O5"];
  G("chemCountAtoms", function (rng) {
    var f = pick(rng, CF), c = comp(f), els = Object.keys(c), k = ri(rng, 0, 2);
    var hasPar = f.indexOf("(") >= 0;
    var h0 = "Индексът след символа показва броя на атомите." + (hasPar ? " Индексът след скобата умножава всичко в скобата." : "");
    if (k === 0) {
      var e = pick(rng, els), co = ri(rng, 1, 4), ans = co * c[e];
      return num("Колко атома на " + elDef(e) + " (" + e + ") показва записът " + term(co, f) + "?", ans,
        [h0 + (co > 1 ? " Коефициентът отпред умножава всичко." : ""), co > 1 ? "В една частица " + sp(f) + " има " + pl(c[e], "атом", "атома") + " " + e + ". Умножи по " + co + "." : "Намери символа " + e + " във формулата и виж какво число стои след него" + (hasPar ? " и дали е в скоби" : "") + ". Ако няма число, атомът е 1."],
        (co > 1 ? co + " · " + c[e] + " = " : "") + pl(ans, "атом", "атома") + " на " + elDef(e) + ".");
    }
    if (k === 1) {
      var tot = 0; els.forEach(function (x) { tot += c[x]; });
      return num("Колко атома общо показва формулата " + sp(f) + "?", tot,
        [h0, "Преброй всеки елемент: " + els.map(function (x) { return x + " – " + c[x]; }).join(", ") + ". Събери."],
        els.map(function (x) { return c[x]; }).join(" + ") + " = " + tot + " атома.");
    }
    return num("От колко различни химични елемента е съставено веществото " + sp(f) + "?", els.length,
      ["Всеки символ започва с главна буква. Брой различните символи.", "Символите са: " + els.join(", ") + "."],
      "Елементите са " + els.join(", ") + " – общо " + els.length + ".");
  });

  /* --- валентност и съставяне на формули --- */
  var METALS = [["Na", 1, "натриев"], ["K", 1, "калиев"], ["Ag", 1, "сребърен"], ["Ca", 2, "калциев"], ["Mg", 2, "магнезиев"], ["Zn", 2, "цинков"],
    ["Ba", 2, "бариев"], ["Cu", 2, "меден(II)"], ["Fe", 2, "железен(II)"], ["Fe", 3, "железен(III)"], ["Al", 3, "алуминиев"]];
  var ANIONS = [["O", 2, "оксид", false], ["S", 2, "сулфид", false], ["Cl", 1, "хлорид", false], ["Br", 1, "бромид", false],
    ["OH", 1, "хидроксид", true], ["NO3", 1, "нитрат", true], ["SO4", 2, "сулфат", true], ["CO3", 2, "карбонат", true], ["PO4", 3, "фосфат", true]];
  /* съчетания, които не съществуват или не се учат */
  var BAD = { "Ag1OH": 1, "Al3CO3": 1, "Fe3CO3": 1, "Fe3S": 1, "Cu2CO3": 1 };
  function mkFormula(m, im, a, ia, grp, noPar) {
    var right = (grp && ia > 1 && !noPar) ? "(" + a + ")" + ia : a + (ia > 1 ? ia : "");
    return m + (im > 1 ? im : "") + right;
  }
  G("chemValenceFormula", function (rng) {
    var m, a;
    do { m = pick(rng, METALS); a = pick(rng, ANIONS); } while (BAD[m[0] + m[1] + a[0]]);
    var L = lcm(m[1], a[1]), im = L / m[1], ia = L / a[1];
    var f = mkFormula(m[0], im, a[0], ia, a[3]);
    var vals = "Валентности: " + m[0] + " – " + ROMAN[m[1]] + ", " + a[0] + " – " + ROMAN[a[1]] + ".";
    if (rng() < 0.6) {
      var pairs = [[ia, im], [1, 1], [im, ia + 1], [im + 1, ia], [m[1], a[1]]], wrong = [];
      pairs.forEach(function (p) {
        if (p[0] * m[1] === p[1] * a[1]) return; // това би била вярна (или несъкратена) формула
        var w = sp(mkFormula(m[0], p[0], a[0], p[1], a[3]));
        if (wrong.indexOf(w) < 0) wrong.push(w);
      });
      if (a[3] && ia > 1) wrong.unshift(sp(mkFormula(m[0], im, a[0], ia, a[3], true)));
      return choiceEx(rng, "Коя е формулата на " + m[2] + " " + a[2] + "? " + vals, sp(f), wrong,
        ["Намери НОК на валентностите " + m[1] + " и " + a[1] + ". После раздели НОК на всяка валентност – така получаваш индексите.",
          "НОК(" + m[1] + ", " + a[1] + ") = " + L + ". Индекс на " + m[0] + ": " + L + " : " + m[1] + " = " + im + "; индекс на " + a[0] + ": " + L + " : " + a[1] + " = " + ia + "." + (a[3] && ia > 1 ? " Групата се слага в скоби." : "")],
        sp(f) + ". Проверка: " + im + " · " + ROMAN[m[1]] + " = " + ia + " · " + ROMAN[a[1]] + " (" + L + " = " + L + ").");
    }
    return num("Каква е валентността на " + elDef(m[0]) + " в " + sp(f) + "? Валентността на " + a[0] + " е " + ROMAN[a[1]] + ". Напиши я с цифра.", m[1],
      ["Сборът от валентностите на метала е равен на сбора от валентностите на " + (a[3] ? "групата" : "другия елемент") + ": индекс · валентност = индекс · валентност.",
        a[0] + ": " + ia + " · " + a[1] + " = " + (ia * a[1]) + ". Тази сума се дели на " + pl(im, "атом", "атома") + " " + m[0] + "."],
      ia + " · " + a[1] + " = " + (ia * a[1]) + "; " + (ia * a[1]) + " : " + im + " = " + m[1] + ". Валентността на " + elDef(m[0]) + " е " + ROMAN[m[1]] + ".");
  });

  /* --- относителна молекулна маса --- */
  var MRF = ["H2O", "CO2", "NaCl", "KCl", "MgO", "CaO", "SO2", "SO3", "NH3", "CH4", "HCl", "CuO", "CuSO4", "KNO3", "Na2SO4", "ZnCl2", "AlCl3",
    "Fe2O3", "CaCO3", "H3PO4", "Ca(OH)2", "Al2(SO4)3", "C6H12O6", "NaHCO3", "H2O2", "O2", "N2", "O3", "Cl2", "H2SO4", "HNO3", "NaOH", "Mg(OH)2", "Na2CO3", "P2O5"];
  G("chemMolecularMass", function (rng) {
    var f = pick(rng, MRF), v = mr(f);
    return num("Пресметни относителната молекулна маса M<sub>r</sub>(" + sp(f) + "). " + arList([f]) + ".", v,
      ["M<sub>r</sub> е сборът от A<sub>r</sub> на всички атоми. Умножи A<sub>r</sub> на всеки елемент по броя на атомите му.",
        "M<sub>r</sub> = " + mrSum(f) + " = ?"],
      "M<sub>r</sub>(" + sp(f) + ") = " + mrSum(f) + " = " + fmt(v) + ".", null, 0.01);
  });

  /* --- масова част на елемент --- */
  var MFF = ["H2O", "CO2", "SO2", "SO3", "CaCO3", "NaCl", "NaOH", "MgO", "CuO", "Fe2O3", "H2SO4", "CuSO4", "NH3", "CH4", "KNO3", "Al2O3",
    "CaO", "HCl", "Ca(OH)2", "NaHCO3", "Na2CO3", "Fe3O4", "ZnO", "Cu2O"];
  G("chemMassFraction", function (rng) {
    var f = pick(rng, MFF), c = comp(f), e = pick(rng, Object.keys(c)), M = mr(f), part = c[e] * ar(e);
    var partTxt = (c[e] > 1 ? c[e] + " · " + fmt(ar(e)) + " = " : "") + fmt(part);
    if (rng() < 0.65) {
      var w = round(100 * part / M, 1);
      return num("Колко е масовата част на " + elDef(e) + " (" + e + ") в " + sp(f) + "? " + arList([f]) + ". Закръгли до десетите.", w,
        ["w(" + e + ") = брой атоми · A<sub>r</sub>(" + e + ") : M<sub>r</sub> · 100%. Първо пресметни M<sub>r</sub>.",
          "M<sub>r</sub> = " + mrSum(f) + " = " + fmt(M) + ". Елементът дава " + partTxt + ". Пресметни " + fmt(part) + " : " + fmt(M) + " · 100%."],
        "w(" + e + ") = " + fmt(part) + " : " + fmt(M) + " · 100% ≈ " + fmt(w) + "%.", "%", 0.1);
    }
    var k = pick(rng, [0.5, 1, 2, 3, 5, 10]), m = round(M * k, 2), ans = round(part * k, 2);
    return num("Колко грама " + elName(e) + " има в " + fmt(m) + " g " + sp(f) + "? " + arList([f]) + ".", ans,
      ["В M<sub>r</sub> = " + fmt(M) + " части от веществото " + e + (part === 1 ? " е 1 част" : " са " + fmt(part) + " части") + ". Това е пропорция.",
        k === 1 ? "Масата " + fmt(m) + " g е числено равна на M<sub>r</sub>. Колко от тези части са " + e + "?" : fmt(M) + " g " + sp(f) + " съдържат " + fmt(part) + " g " + e + ". Раздели " + fmt(m) + " на " + fmt(M) + " и умножи по " + fmt(part) + "."],
      "m(" + e + ") = " + fmt(m) + " · " + fmt(part) + " : " + fmt(M) + " = " + fmt(ans) + " g.", "g", 0.01);
  });

  /* --- закон за запазване на масата --- */
  var MCK = ["mgo", "c-o2", "caco3", "h2o", "fes", "hgo", "cuo", "s-o2", "al2o3", "h2o2", "zns", "cao", "caoh2", "naoh-hcl"];
  G("chemMassConservation", function (rng) {
    var r = RXK[pick(rng, MCK)], sp_ = species(r), s = pick(rng, [0.5, 1, 2, 3, 5, 10]);
    var m = sp_.map(function (f, i) { return round(r.c[i] * mr(f) * s, 2); });
    var u = ri(rng, 0, sp_.length - 1);
    function part(i) { return (i === u ? "x" : fmt(m[i])) + " g " + sp(sp_[i]); }
    var L = r.l.map(function (f, i) { return part(i); }), R = r.r.map(function (f, i) { return part(r.l.length + i); });
    function join(a) { return a.length > 1 ? a.slice(0, -1).join(", ") + " и " + a[a.length - 1] : a[0]; }
    var sumL = 0, sumR = 0; m.forEach(function (x, i) { if (i < r.l.length) sumL += x; else sumR += x; });
    var known = u < r.l.length ? sumR : sumL;
    return num("Реакция: " + eqHtml(r, r.c) + ". От " + join(L) + " се " + (R.length > 1 ? "получават " : "получава ") + join(R) + ". Колко грама е x?", m[u],
      ["Закон за запазване на масата: масата на реагентите е равна на масата на продуктите.",
        (u < r.l.length ? (r.l.length > 1 ? "Масата на продуктите е " + fmt(sumR) + " g. Извади от нея масата на другия реагент." : "Реагентът е само един. Събери масите на продуктите.") : (r.r.length > 1 ? "Масата на реагентите е " + fmt(sumL) + " g. Извади от нея масата на другия продукт." : "Продуктът е само един. Събери масите на реагентите."))],
      "Масите от двете страни са равни: " + fmt(known) + " g. Значи x = " + fmt(m[u]) + " g.", "g", 0.01);
  });

  /* --- изравняване --- */
  var BAL = RX.filter(function (r) { return r.c.some(function (x) { return x > 1; }); });
  G("chemBalance", function (rng) {
    var r = rng() < 0.9 ? pick(rng, BAL) : pick(rng, RX), sp_ = species(r), k = ri(rng, 0, 5);
    var skel = eqHtml(r), bal = eqHtml(r, r.c);
    var h1 = "Преброй атомите на всеки елемент вляво и вдясно. Слагай коефициенти пред формулите – индексите не се пипат.";
    var expl = bal + ". Проверка – " + checkLine(r) + ".";
    if (k <= 2) {
      var idx = [], j;
      sp_.forEach(function (f, i) { if (r.c[i] > 1) idx.push(i); });
      j = idx.length && rng() < 0.75 ? pick(rng, idx) : ri(rng, 0, sp_.length - 1);
      return num("Изравни с най-малките цели коефициенти: " + skel + ". Какъв е коефициентът пред " + sp(sp_[j]) + "? (Ако не се пише коефициент, той е 1.)", r.c[j],
        [h1, r.tip], expl);
    }
    if (k === 3 || !BAL.some(function (x) { return x === r; })) {
      var sum = r.c.reduce(function (a, b) { return a + b; }, 0);
      return num("Изравни с най-малките цели коефициенти: " + skel + ". Колко е сборът на всички коефициенти? (Коефициентът 1 също се брои.)", sum,
        [h1, r.tip], expl + " Сбор: " + r.c.join(" + ") + " = " + sum + ".");
    }
    var wrong = [], tries = 0;
    while (wrong.length < 3 && tries < 60) {
      tries++;
      var c2 = r.c.slice(), t = ri(rng, 0, 2);
      if (t === 0) c2 = c2.map(function () { return 1; });
      else if (t === 1) { var p = ri(rng, 0, c2.length - 1); c2[p] = c2[p] + (c2[p] > 1 && rng() < 0.5 ? -1 : 1); }
      else { var q = ri(rng, 0, c2.length - 1), q2 = ri(rng, 0, c2.length - 1); var tmp = c2[q]; c2[q] = c2[q2]; c2[q2] = tmp; }
      if (isBalanced(r, c2)) continue;
      var w = eqHtml(r, c2);
      if (wrong.indexOf(w) < 0) wrong.push(w);
    }
    return choiceEx(rng, "Кое уравнение е изравнено вярно?", bal, wrong,
      ["За всяко уравнение преброй атомите на всеки елемент вляво и вдясно.", r.tip], expl);
  });

  /* --- видове реакции --- */
  var TYPES = ["съединение", "разлагане", "заместване", "обмен"];
  var TYPE_WHY = {
    "съединение": "от няколко вещества се получава едно ново",
    "разлагане": "от едно вещество се получават няколко нови",
    "заместване": "простото вещество замества един от елементите в сложното",
    "обмен": "две сложни вещества си разменят съставните части"
  };
  var TYP = RX.filter(function (r) { return TYPES.indexOf(r.t) >= 0; });
  G("chemReactionType", function (rng) {
    var r = pick(rng, TYP), nl = r.l.length, nr = r.r.length;
    var simple = r.l.filter(function (f) { return Object.keys(comp(f)).length === 1; }).map(sp);
    var h2 = "Вляво " + (nl === 1 ? "има 1 вещество" : "има " + nl + " вещества") + ", вдясно – " + nr + "." +
      (nl === 2 && nr === 2 ? (simple.length ? " Вляво има просто вещество: " + simple.join(", ") + "." : " Вляво и двете вещества са сложни.") : "");
    return { type: "choice", prompt: "Какъв вид е реакцията " + eqHtml(r, r.c) + "?", choices: TYPES.slice(), answer: TYPES.indexOf(r.t),
      hints: ["Съединение: A + B → AB. Разлагане: AB → A + B. Заместване: A + BC → AC + B. Обмен: AB + CD → AD + CB.", h2],
      explanation: "Това е реакция на " + r.t + ": " + TYPE_WHY[r.t] + "." };
  });

  /* --- количество вещество и моларна маса --- */
  var MOLF = ["H2O", "CO2", "NaCl", "NaOH", "H2SO4", "CaCO3", "O2", "H2", "N2", "NH3", "CH4", "HCl", "MgO", "CuO", "Fe2O3", "C6H12O6", "Ca(OH)2", "KOH", "SO2", "CuSO4"];
  G("chemMole", function (rng) {
    var f = pick(rng, MOLF), M = mr(f), k = ri(rng, 0, 2), n = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 10]), m = round(n * M, 3);
    var mh = "M(" + sp(f) + ") = " + mrSum(f) + " = " + fmt(M) + " g/mol.";
    if (k === 0) {
      return num("Колко мола са " + fmt(m) + " g " + sp(f) + "? " + arList([f]) + ".", n,
        ["n = m : M. Моларната маса M е числено равна на M<sub>r</sub>.", mh + " Сега " + fmt(m) + " : " + fmt(M) + "."],
        mh + " n = " + fmt(m) + " : " + fmt(M) + " = " + fmt(n) + " mol.", "mol", 0.01);
    }
    if (k === 1) {
      return num("Колко грама са " + fmt(n) + " mol " + sp(f) + "? " + arList([f]) + ".", m,
        ["m = n · M. Моларната маса M е числено равна на M<sub>r</sub>.", mh + " Сега " + fmt(n) + " · " + fmt(M) + "."],
        mh + " m = " + fmt(n) + " · " + fmt(M) + " = " + fmt(m) + " g.", "g", 0.01);
    }
    return num("Каква е моларната маса на " + sp(f) + "? " + arList([f]) + ".", M,
      ["Моларната маса M (в g/mol) е числено равна на M<sub>r</sub> – сбора от A<sub>r</sub> на всички атоми.", "M = " + mrSum(f) + " = ?"],
      mh, "g/mol", 0.01);
  });

  /* --- изчисления по уравнение --- */
  /* [реакция, индекс на даденото вещество, индекс на търсеното] */
  var STO = [["mgo", 0, 2], ["mgo", 0, 1], ["al2o3", 0, 2], ["al2o3", 0, 1], ["h2o", 0, 2], ["caco3", 0, 1], ["caco3", 0, 2], ["zn-hcl", 0, 3],
    ["zn-hcl", 0, 2], ["mg-hcl", 0, 3], ["cuo", 0, 2], ["c-o2", 0, 2], ["hgo", 0, 2], ["kclo3", 0, 2], ["naoh-hcl", 0, 2], ["naoh-h2so4", 1, 2],
    ["fe-cuso4", 0, 3], ["cuo-h2", 0, 2], ["ch4", 0, 3], ["ch4", 0, 2], ["h2o2", 0, 2], ["fes", 0, 2], ["na-h2o", 0, 3], ["p2o5", 0, 2]];
  G("chemStoich", function (rng) {
    var it = pick(rng, STO), r = RXK[it[0]], sp_ = species(r), gi = it[1], ai = it[2];
    var Fg = sp_[gi], Fa = sp_[ai], cg = r.c[gi], ca = r.c[ai], Mg_ = mr(Fg), Ma = mr(Fa);
    var t = pick(rng, [0.1, 0.2, 0.5, 1, 2, 3]), ng = round(cg * t, 4), na = round(ca * t, 4);
    var mg = round(ng * Mg_, 3), ma = round(na * Ma, 3);
    var verb = ai < r.l.length ? "реагират с" : "се получават от";
    var ratio = "По уравнението " + cg + " mol " + sp(Fg) + " → " + ca + " mol " + sp(Fa) + ".";
    if (rng() < 0.3) {
      return num("По уравнението " + eqHtml(r, r.c) + ": колко мола " + sp(Fa) + " " + verb + " " + fmt(ng) + " mol " + sp(Fg) + "?", na,
        ["Коефициентите показват в какво отношение са моловете на веществата.", ratio + " Значи n(" + sp(Fa) + ") = " + fmt(ng) + " · " + ca + " : " + cg + "."],
        "n(" + sp(Fa) + ") = " + fmt(ng) + " · " + ca + " : " + cg + " = " + fmt(na) + " mol.", "mol", 0.01);
    }
    return num("По уравнението " + eqHtml(r, r.c) + ": колко грама " + sp(Fa) + " " + verb + " " + fmt(mg) + " g " + sp(Fg) + "? " + arList([Fg, Fa]) + ".", ma,
      ["1) n(" + sp(Fg) + ") = m : M. 2) По коефициентите намери n(" + sp(Fa) + "). 3) m = n · M.",
        "M(" + sp(Fg) + ") = " + fmt(Mg_) + " g/mol, n = " + fmt(mg) + " : " + fmt(Mg_) + " = " + fmt(ng) + " mol. " + ratio],
      "n(" + sp(Fg) + ") = " + fmt(mg) + " : " + fmt(Mg_) + " = " + fmt(ng) + " mol; n(" + sp(Fa) + ") = " + fmt(ng) + " · " + ca + " : " + cg + " = " + fmt(na) +
        " mol; m = " + fmt(na) + " · " + fmt(Ma) + " = " + fmt(ma) + " g.", "g", 0.05);
  });

  /* =================== УМЕНИЯ =================== */
  var skills = [];
  function add(s) { s.subject = S; skills.push(s); }

  /* ---------- Вещества и смеси ---------- */
  add({
    id: "chemistry.substances.pure-mixtures", unitId: "chemistry.substances", grade: 7, title: "Чисти вещества и смеси",
    summary: "Различаваш чисто вещество от смес и еднородна от нееднородна смес.", prereqs: [],
    lesson: [
      { type: "text", html: "<p><b>Чистото вещество</b> е само от един вид частици. То има постоянен състав и постоянни свойства: температура на топене и кипене, плътност, цвят. Пример: дестилирана вода, кислород, захар.</p>" },
      { type: "text", html: "<p><b>Сместа</b> е от две или повече вещества. Всяко от тях запазва свойствата си, а съставът може да е различен.</p><ul><li><b>Еднородна смес</b> – не виждаш отделните съставки: солена вода, въздух, оцет.</li><li><b>Нееднородна смес</b> – съставките се виждат: пясък във вода, гранит, олио и вода.</li></ul>" },
      { type: "example", html: "<p>Чистата вода кипи при 100 °C (при нормално налягане). Солената вода кипи при малко по-висока температура, и то различна според това колко сол има. Така се познава, че е смес.</p>" },
      { type: "tip", html: "<p>В ежедневието „чист“ често значи „без мръсотия“. В химията „чисто вещество“ значи „само едно вещество“. Минералната вода е бистра, но е смес.</p>" }
    ],
    exercises: [
      C("Кое от тези е чисто вещество?", ["въздух", "морска вода", "дестилирана вода", "шлифован гранит"], 2,
        ["Чистото вещество е само от едно вещество.", "Въздухът е от азот, кислород и други газове. Морската вода има разтворени соли."],
        "Дестилираната вода е само вода – чисто вещество. Другите са смеси."),
      M("Кои от тези са смеси? Избери всички верни.", ["въздух", "кислород", "морска вода", "захар", "гранит", "желязо"], [0, 2, 4],
        ["Кое от тях е съставено от няколко вещества?", "Кислородът, захарта и желязото са по едно вещество."],
        "Въздухът е от азот, кислород и други газове, морската вода – от вода и соли, гранитът – от различни минерали. Кислородът, захарта и желязото са по едно вещество."),
      C("Солената вода е:", ["чисто вещество", "еднородна смес", "нееднородна смес"], 1,
        ["Солената вода е от вода и сол – значи е смес.", "Виждаш ли солта в бистрата солена вода?"],
        "Солената вода е еднородна смес: солта е разтворена и не се вижда."),
      C("Пясък, разбъркан във вода, е:", ["чисто вещество", "еднородна смес", "нееднородна смес"], 2,
        ["Веществата са две – значи е смес.", "Виждаш ли песъчинките?"],
        "Пясъкът във вода е нееднородна смес: песъчинките се виждат и се утаяват."),
      T("Как се нарича смес, в която не можеш да различиш отделните съставки? (1–2 думи)", ["еднородна", "еднородна смес", "хомогенна", "хомогенна смес"],
        ["В такава смес съставът е еднакъв навсякъде. Как ще го кажеш с една дума?", "Думата започва с „едно-“."],
        "Съставът ѝ е еднакъв навсякъде: всяка глътка солена вода е еднакво солена. При нееднородната смес, като пясък във вода, съставките се виждат."),
      M("Кои твърдения за смесите са верни?", ["Съставът им може да е различен.", "Всяко вещество в сместа запазва свойствата си.", "Имат точна и постоянна температура на кипене.", "Могат да се разделят с физични методи."], [0, 1, 3],
        ["Сравни със свойствата на чистото вещество.", "Постоянната температура на кипене е признак на чисто вещество."],
        "Смесите имат различен състав, съставките им запазват свойствата си и се разделят с физични методи. Те нямат постоянна температура на кипене."),
      C("Чистата вода кипи при 100 °C. Как кипи солената вода (при същото налягане)?", ["точно при 100 °C, като чистата вода", "при малко по-висока температура", "при по-ниска температура"], 1,
        ["Солената вода е смес, не чисто вещество.", "Разтворената сол „пречи“ на водата да кипи – нужна е малко повече топлина."],
        "Солената вода кипи при малко над 100 °C. Колкото повече сол, толкова по-висока е температурата.")
    ],
    generator: "chemMixture"
  });

  add({
    id: "chemistry.substances.separation", unitId: "chemistry.substances", grade: 7, title: "Разделяне на смеси",
    summary: "Избираш подходящ начин да разделиш смес.", prereqs: ["chemistry.substances.pure-mixtures"],
    lesson: [
      { type: "text", html: "<p>Смесите се разделят с <b>физични методи</b>. Използваме разлика в свойствата на съставките.</p><ul><li><b>Утаяване и филтриране</b> – неразтворено твърдо вещество и течност (пясък и вода).</li><li><b>Изпаряване</b> – получаваме разтвореното твърдо вещество (сол от солена вода).</li><li><b>Дестилация</b> – получаваме чистата течност (дестилирана вода).</li><li><b>С магнит</b> – когато едната съставка е желязо.</li><li><b>С делителна фуния</b> – две течности, които не се смесват (олио и вода).</li></ul>" },
      { type: "example", html: "<p>Смес от пясък и сол: 1) разтвори във вода – солта се разтваря, пясъкът не; 2) филтрирай – пясъкът остава на филтъра; 3) изпари водата – остава солта.</p>" },
      { type: "tip", html: "<p>Питай се: „Какво искам да получа – твърдото вещество или течността?“ Ако течността – дестилация. Ако разтвореното твърдо вещество – изпаряване.</p>" }
    ],
    exercises: [
      C("Как най-лесно ще отделиш пясък от вода?", ["изпаряване", "филтриране", "с магнит", "дестилация"], 1,
        ["Пясъкът не се разтваря във водата.", "През кое минава водата, а пясъкът остава?"],
        "Филтриране: пясъкът остава на филтъра, водата минава."),
      C("Как ще получиш сол от солена вода?", ["филтриране", "с магнит", "изпаряване", "с делителна фуния"], 2,
        ["Солта е разтворена – филтърът няма да я задържи.", "Какво става, ако водата се изпари?"],
        "Изпаряване: водата отива във въздуха, солта остава."),
      C("Как ще разделиш смес от олио и вода?", ["с делителна фуния", "с магнит", "филтриране", "изпаряване"], 0,
        ["Олиото и водата не се смесват – образуват два слоя.", "Трябва ни съд с кран отдолу."],
        "С делителна фуния: изпускаме долния слой (водата), олиото остава."),
      T("Как се нарича методът, при който течността се изпарява, а парите ѝ се охлаждат и пак стават течност?", ["дестилация", "дестилиране"],
        ["Така се получава чистата вода за ютии и акумулатори.", "Думата започва с „дест…“."],
        "Водата става на пара, а солите остават в съда. Парата се охлажда и дава чиста вода. При обикновеното изпаряване парата отлита и получаваме само твърдото вещество."),
      M("С кои методи можеш да отделиш пясък от вода?", ["утаяване и преливане", "филтриране", "с магнит", "с делителна фуния"], [0, 1],
        ["Пясъкът е по-тежък от водата и не се разтваря.", "Магнитът привлича само желязо. Фунията е за две течности."],
        "Подходящи са утаяването (пясъкът пада на дъното и преливаме водата) и филтрирането."),
      C("Смес от железни стърготини и сяра на прах. Кое е най-бързо?", ["филтриране", "с магнит", "дестилация", "изпаряване"], 1,
        ["Едната съставка е от желязо.", "Какво привлича желязото?"],
        "С магнит: той привлича желязото, сярата остава."),
      C("Смес от пясък и сол. Кой е верният ред на действията?", ["филтриране → разтваряне във вода → изпаряване", "разтваряне във вода → филтриране → изпаряване", "изпаряване → филтриране → разтваряне във вода"], 1,
        ["Първо трябва солта да мине в разтвор, а пясъкът – не.", "След филтрирането солта е във водата. Как да я получим?"],
        "Разтваряме (солта минава във водата), филтрираме (пясъкът остава), изпаряваме (остава солта).")
    ],
    generator: "chemSeparation"
  });

  add({
    id: "chemistry.substances.phenomena", unitId: "chemistry.substances", grade: 7, title: "Физични и химични явления",
    summary: "Различаваш физично от химично явление по признаците му.", prereqs: ["chemistry.substances.pure-mixtures"],
    lesson: [
      { type: "text", html: "<p><b>Физично явление</b> – веществото остава същото. Променя се формата или агрегатното състояние: топене, кипене, разтваряне, счупване.</p><p><b>Химично явление (химична реакция)</b> – от едни вещества се получават нови вещества с нови свойства: горене, ръждясване, вкисване.</p>" },
      { type: "text", html: "<p><b>Признаци на химична реакция:</b></p><ul><li>промяна на цвета;</li><li>отделяне на газ (мехурчета);</li><li>образуване на утайка;</li><li>отделяне на топлина и светлина;</li><li>поява на миризма.</li></ul>" },
      { type: "example", html: "<p>Свещта гори: парафинът първо се топи (физично явление), а после гори и се получават въглероден диоксид и вода (химично явление).</p>" },
      { type: "tip", html: "<p>Попитай се: „Мога ли лесно да върна старото вещество?“ Ледът пак става вода, но изгорялата хартия не става пак хартия.</p>" }
    ],
    exercises: [
      C("Топенето на лед е:", ["физично явление", "химично явление"], 0,
        ["Ледът и водата едно и също вещество ли са?", "Променя се само агрегатното състояние."],
        "Физично явление: и ледът, и водата са H<sub>2</sub>O."),
      C("Ръждясването на желязото е:", ["физично явление", "химично явление"], 1,
        ["Ръждата има ли същите свойства като желязото?", "Ръждата е ново вещество с друг цвят."],
        "Химично явление: желязото реагира с кислород и вода и се образува ръжда."),
      M("Кои от тези са химични явления?", ["горене на дърва", "кипене на вода", "вкисване на мляко", "разтваряне на захар", "ръждясване", "счупване на стъкло"], [0, 2, 4],
        ["Търси случаите, в които се образува ново вещество.", "Кипенето, разтварянето и счупването не създават нови вещества."],
        "Дървата стават на пепел и газове, млякото – на кисело мляко, желязото – на ръжда: все нови вещества. Кипналата вода, разтворената захар и счупеното стъкло са същите вещества."),
      M("Кои са признаци на химична реакция?", ["отделяне на газ", "промяна на цвета", "образуване на утайка", "промяна на формата", "отделяне на топлина и светлина"], [0, 1, 2, 4],
        ["Кои промени показват, че има ново вещество?", "Промяната на формата (например огъване) не създава ново вещество."],
        "Признаци са газ, нов цвят, утайка, топлина и светлина. Промяната на формата е физично явление."),
      T("Как се нарича явлението, при което от едни вещества се получават нови? (2 думи)", ["химична реакция", "химично явление", "реакция"],
        ["Противоположното е „физично явление“.", "Казва се още „химична …“."],
        "Новите вещества имат други свойства: желязото е здраво и сиво, а ръждата – кафява и ронлива. При физичното явление веществото остава същото, само изглежда различно."),
      C("Разтваряне на сол във вода е:", ["физично явление", "химично явление"], 0,
        ["Ако изпариш водата, какво ще остане?", "Солта остава същото вещество."],
        "Физично явление: след изпаряване на водата получаваме същата сол."),
      C("Свещта гори. Парафинът първо се топи, после гори. Кое от двете е химично явление?", ["топенето", "горенето", "и двете", "нито едното"], 1,
        ["При кое се получават нови вещества?", "Топенето променя само състоянието: твърдият парафин става течен."],
        "Горенето е химично явление. Топенето е физично.")
    ],
    generator: "chemPhenomenon"
  });

  add({
    id: "chemistry.substances.solutions", unitId: "chemistry.substances", grade: 7, title: "Разтвори и масова част",
    summary: "Пресмяташ масовата част на разтвореното вещество в разтвор.", prereqs: ["chemistry.substances.pure-mixtures", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p><b>Разтворът</b> е еднородна смес от <b>разтворител</b> (обикновено вода) и <b>разтворено вещество</b>.</p><p>m(р-р) = m(в-во) + m(разтворител)</p>" },
      { type: "text", html: "<p><b>Масовата част</b> показва колко процента от масата на разтвора е разтвореното вещество:</p><p><b>w = m(в-во) : m(р-р) · 100%</b></p>" },
      { type: "example", html: "<p>Разтваряме 20 g сол в 180 g вода.<br>m(р-р) = 20 + 180 = 200 g<br>w = 20 : 200 · 100% = 10%</p>" },
      { type: "tip", html: "<p>Внимавай: делиш на масата на <b>разтвора</b>, а не на масата на водата. Ако добавиш вода, масовата част намалява – разтворът става по-разреден.</p>" }
    ],
    exercises: [
      N("В 90 g вода разтваряме 10 g захар. Колко е масовата част на захарта?", 10,
        ["Първо намери масата на разтвора: 10 + 90.", "w = 10 : 100 · 100%."],
        "m(р-р) = 100 g; w = 10 : 100 · 100% = 10%.", "%"),
      N("Колко грама сол има в 200 g разтвор с масова част 5%?", 10,
        ["m(в-во) = m(р-р) · w : 100%.", "1% от 200 g е 2 g. Умножи по 5."],
        "m(сол) = 200 · 5 : 100 = 10 g.", "g"),
      N("Колко грама вода трябват за 150 g разтвор на сол с масова част 10%?", 135,
        ["Първо намери солта: 10% от 150 g.", "Солта е 15 g. Водата е 150 − 15."],
        "m(сол) = 15 g; m(вода) = 150 − 15 = 135 g.", "g"),
      N("Физиологичният разтвор съдържа 0,9% NaCl. Колко грама NaCl има в 500 g физиологичен разтвор?", 4.5,
        ["m(в-во) = m(р-р) · w : 100%.", "1% от 500 g е 5 g. Колко е 0,9 от 5?"],
        "m(NaCl) = 500 · 0,9 : 100 = 4,5 g.", "g"),
      C("В солената вода разтворителят е:", ["солта", "водата", "разтворът"], 1,
        ["Разтворителят е веществото, в което разтваряме.", "В какво разтваряме солта?"],
        "Разтворителят е водата, а солта е разтвореното вещество."),
      C("Към разтвор на захар добавяме още вода. Какво става с масовата част на захарта?", ["расте", "намалява", "не се променя"], 1,
        ["Захарта остава същото количество. Какво става с масата на разтвора?", "Масата на разтвора расте, а делим на нея."],
        "Масовата част намалява: същото количество захар е в повече разтвор."),
      N("Разтваряме 25 g сода в 225 g вода. Колко е масовата част на содата?", 10,
        ["m(р-р) = 25 + 225.", "w = 25 : 250 · 100%."],
        "m(р-р) = 250 g; w = 25 : 250 · 100% = 10%.", "%")
    ],
    generator: "chemSolution"
  });

  /* ---------- Атом и периодична система ---------- */
  add({
    id: "chemistry.atoms.elements", unitId: "chemistry.atoms", grade: 7, title: "Химични елементи и символи",
    summary: "Знаеш символите на най-честите елементи и различаваш просто от сложно вещество.", prereqs: ["chemistry.substances.pure-mixtures"],
    lesson: [
      { type: "text", html: "<p><b>Химичният елемент</b> е вид атоми. Всеки елемент има <b>символ</b> – една или две латински букви. Първата е главна, втората – малка: Na, Cl, Fe.</p>" },
      { type: "text", html: "<table><tr><th>Елемент</th><th>Символ</th><th>Елемент</th><th>Символ</th></tr><tr><td>водород</td><td>H</td><td>натрий</td><td>Na</td></tr><tr><td>кислород</td><td>O</td><td>магнезий</td><td>Mg</td></tr><tr><td>въглерод</td><td>C</td><td>алуминий</td><td>Al</td></tr><tr><td>азот</td><td>N</td><td>калций</td><td>Ca</td></tr><tr><td>сяра</td><td>S</td><td>калий</td><td>K</td></tr><tr><td>фосфор</td><td>P</td><td>желязо</td><td>Fe</td></tr><tr><td>хлор</td><td>Cl</td><td>мед</td><td>Cu</td></tr><tr><td>цинк</td><td>Zn</td><td>сребро</td><td>Ag</td></tr></table>" },
      { type: "text", html: "<p><b>Просто вещество</b> – от атоми на един елемент: O<sub>2</sub>, Fe, N<sub>2</sub>.<br><b>Сложно вещество (съединение)</b> – от атоми на различни елементи: H<sub>2</sub>O, CO<sub>2</sub>, NaCl.</p>" },
      { type: "tip", html: "<p>Символите идват от латинските имена: Fe – ferrum (желязо), Cu – cuprum (мед), Ag – argentum (сребро), Na – natrium.</p>" }
    ],
    exercises: [
      C("Кой е символът на натрия?", ["N", "Na", "Ne", "S"], 1,
        ["Латинското име е natrium.", "Символът има две букви."],
        "Символът на натрия е Na. N е азот, Ne е неон, S е сяра."),
      C("Кой елемент има символ Fe?", ["флуор", "желязо", "фосфор", "калций"], 1,
        ["Латинското име е ferrum.", "Флуорът е F, фосфорът е P."],
        "Fe идва от латинското ferrum – желязо. Подвеждат елементите, които на български започват с „ф“: флуорът е F, а фосфорът – P. Калцият е Ca."),
      T("Как се казва елементът със символ Cu?", ["мед", "медта"],
        ["Латинското име е cuprum.", "От този метал са жиците в кабелите."],
        "Cu идва от латинското cuprum. Затова символът не прилича на българското име. Не го бъркай с Ca – калций, и с Co – кобалт."),
      M("Кои са прости вещества?", ["O<sub>2</sub>", "H<sub>2</sub>O", "Fe", "CO<sub>2</sub>", "N<sub>2</sub>", "NaCl"], [0, 2, 4],
        ["Простото вещество е само от един елемент.", "Брой различните символи във всяка формула."],
        "Във формулите O<sub>2</sub>, Fe и N<sub>2</sub> има само по един символ – атоми на един елемент. H<sub>2</sub>O, CO<sub>2</sub> и NaCl съдържат по два различни елемента, значи са сложни."),
      C("Водата (H<sub>2</sub>O) е:", ["просто вещество", "сложно вещество", "химичен елемент"], 1,
        ["От колко елемента е водата?", "H и O са два различни елемента."],
        "Водата е сложно вещество – от водород и кислород."),
      C("Кое правило за химичните символи е вярно?", ["Първата буква е главна, а втората – малка.", "Двете букви са главни.", "Символът винаги е една буква.", "Символът е първата буква на българското име."], 0,
        ["Сети се как се пише символът на натрия.", "Символът е Na. Каква е всяка от двете букви – главна или малка?"],
        "Първата буква е главна, втората (ако има) е малка: Na, Cl, Fe."),
      T("Напиши символа на кислорода.", ["O", "О"],
        ["Една главна латинска буква.", "Същата буква, с която започва oxygenium."],
        "Символът е от латинското oxygenium. Пишем O за елемента, а O<sub>2</sub> – за молекулата на газа, който дишаме: тя е от два атома.")
    ],
    generator: "chemElementSymbol"
  });

  add({
    id: "chemistry.atoms.structure", unitId: "chemistry.atoms", grade: 7, title: "Строеж на атома",
    summary: "Намираш броя на протоните, неутроните и електроните в атом.", prereqs: ["chemistry.atoms.elements"],
    lesson: [
      { type: "text", html: "<p>Атомът има <b>ядро</b> и <b>електронна обвивка</b>.</p><ul><li>В ядрото: <b>протони</b> (p<sup>+</sup>, заряд +1) и <b>неутрони</b> (n<sup>0</sup>, без заряд).</li><li>Около ядрото: <b>електрони</b> (e<sup>−</sup>, заряд −1).</li></ul>" },
      { type: "text", html: "<p><b>Атомен номер Z</b> = брой протони = брой електрони (в неутралния атом).<br><b>Масово число A</b> = протони + неутрони.<br><b>Неутрони</b> = A − Z.</p>" },
      { type: "example", html: "<p><sup>23</sup>Na, Z = 11: протони 11, електрони 11, неутрони 23 − 11 = 12.</p>" },
      { type: "tip", html: "<p><b>Изотопи</b> са атоми на един елемент с различен брой неутрони: <sup>12</sup>C и <sup>14</sup>C. Протоните определят елемента, неутроните – не.</p>" }
    ],
    exercises: [
      N("Колко протона има в атома на кислорода (Z = 8)?", 8,
        ["Атомният номер показва броя на протоните.", "Z = 8."],
        "Протоните са колкото атомния номер: 8."),
      N("Колко неутрона има в атома <sup>27</sup>Al (Z = 13)?", 14,
        ["Неутрони = A − Z.", "27 − 13 = ?"],
        "n = 27 − 13 = 14."),
      N("Атом има 17 протона и 18 неутрона. Колко е масовото му число?", 35,
        ["A = протони + неутрони.", "17 + 18 = ?"],
        "A = 17 + 18 = 35 (това е хлор, <sup>35</sup>Cl)."),
      C("Коя частица няма електричен заряд?", ["протон", "неутрон", "електрон"], 1,
        ["Протонът е положителен, електронът – отрицателен.", "Името ѝ идва от латинска дума, която значи „нито едното, нито другото“."],
        "Неутронът е неутрален – зарядът му е 0. Той е в ядрото заедно с протоните (+1), а електроните (−1) са около ядрото."),
      M("Кои частици са в ядрото на атома?", ["протони", "неутрони", "електрони"], [0, 1],
        ["Електроните се движат около ядрото.", "В ядрото са частиците, от които зависи масовото число."],
        "В ядрото са протоните и неутроните. Електроните са в обвивката."),
      C("<sup>12</sup>C и <sup>14</sup>C се различават по броя на:", ["протоните", "неутроните", "електроните"], 1,
        ["И двата са въглерод, значи Z = 6 и при двата.", "Различават се масовите числа: 12 и 14."],
        "Различават се по неутроните: 6 и 8. Това са изотопи."),
      T("Как се наричат атомите на един елемент с различен брой неутрони?", ["изотопи", "изотоп"],
        ["Думата значи „на едно и също място“ (в периодичната система).", "Започва с „изо…“."],
        "Протоните са еднакъв брой, затова елементът е същият. <sup>12</sup>C има 6 неутрона, а <sup>14</sup>C – 8, но и двата са въглерод. Ако се смени броят на протоните, елементът е друг."),
      N("Натриевият йон Na<sup>+</sup> (Z = 11) е загубил 1 електрон. Колко електрона има той?", 10,
        ["Неутралният атом на натрия има 11 електрона.", "Знакът „+“ значи, че е отдаден 1 електрон: 11 − 1."],
        "Na<sup>+</sup> има 11 − 1 = 10 електрона.")
    ],
    generator: "chemAtomParticles"
  });

  add({
    id: "chemistry.atoms.periodic-table", unitId: "chemistry.g8.atom", grade: 8, title: "Периодична система: периоди и групи",
    summary: "Намираш периода и групата на елемент по разпределението на електроните му.", prereqs: ["chemistry.atoms.structure"],
    lesson: [
      { type: "text", html: "<p>В <b>периодичната система</b> (Менделеев, 1869) елементите са подредени по нарастващ атомен номер Z.</p><ul><li><b>Период</b> (ред) = брой на електронните слоеве.</li><li><b>А група</b> (колона) = брой на електроните във външния слой.</li></ul>" },
      { type: "text", html: "<p>Електроните се подреждат по слоеве: в първия слой до 2, във втория до 8, при първите 20 елемента в третия до 8, а после започва четвъртият.</p>" },
      { type: "example", html: "<p>Натрий, Z = 11: слоеве 2, 8, 1 → 3 слоя, значи 3. период; 1 електрон отвън, значи IА група.<br>Хлор, Z = 17: 2, 8, 7 → 3. период, VIIА група.</p>" },
      { type: "tip", html: "<p>Елементите в една А група си приличат по свойства, защото имат еднакъв брой външни електрони. Металите са вляво, неметалите – вдясно, а благородните газове са във VIIIА група.</p>" }
    ],
    exercises: [
      N("В кой период е магнезият (Z = 12)? Напиши номера с цифра.", 3,
        ["Разпредели 12 електрона: 2, после до 8, после останалите.", "Слоевете са 2, 8, 2. Колко са слоевете?"],
        "2, 8, 2 → 3 слоя → 3. период."),
      N("Колко електрона има във външния слой на хлора (Z = 17)?", 7,
        ["Разпредели 17 електрона по слоеве: 2, 8, …", "17 − 2 − 8 = ?"],
        "2, 8, 7 → във външния слой има 7 електрона."),
      C("Как са разпределени по слоеве електроните на кислорода (Z = 8)?", ["2, 6", "2, 8", "8", "2, 4, 2"], 0,
        ["Първият слой побира до 2 електрона.", "Толкова остават за втория слой, колкото е 8 − 2."],
        "Първият слой побира най-много 2 електрона и се запълва пръв. Остават 8 − 2 = 6 за втория. Записът 2, 8 е за 10 електрона – това е неонът."),
      C("Елемент е във 2. период и IVА група. Кой е той?", ["въглерод", "силиций", "кислород", "берилий"], 0,
        ["2. период – 2 слоя. IVА група – 4 електрона отвън.", "Слоевете са 2, 4. Значи Z = 6."],
        "2, 4 → Z = 6 → въглерод."),
      M("Кои елементи са в една група с натрия?", ["литий", "калий", "магнезий", "хлор"], [0, 1],
        ["Натрият е в IА група – 1 електрон отвън.", "Литий: 2, 1. Калий: 2, 8, 8, 1. Магнезий: 2, 8, 2."],
        "Литият и калият са в IА група заедно с натрия."),
      T("Как се наричат елементите от VIIIА група (хелий, неон, аргон)? (2 думи)", ["благородни газове", "инертни газове", "благородните газове"],
        ["Те почти не влизат в реакции.", "„Благородни …“."],
        "Външният им слой е запълнен: 2 електрона при хелия, 8 при неона и аргона. Затова атомите им почти не се свързват с други. Хелият в балоните не гори точно поради това."),
      C("По какво са подредени елементите в съвременната периодична система?", ["по атомната маса", "по атомния номер", "по азбучен ред", "по годината на откриване"], 1,
        ["Номерът на квадратчето в таблицата е …", "… броят на протоните."],
        "По нарастващ атомен номер Z (брой протони).")
    ],
    generator: "chemPeriodicPosition"
  });

  /* ---------- Химични формули ---------- */
  add({
    id: "chemistry.formulas.reading", unitId: "chemistry.formulas", grade: 7, title: "Какво показва химичната формула",
    summary: "Четеш формула: кои елементи, колко атома, какво значат индексът и коефициентът.", prereqs: ["chemistry.atoms.elements"],
    lesson: [
      { type: "text", html: "<p><b>Химичната формула</b> показва от кои елементи е веществото и колко атома от всеки има в една частица.</p><ul><li><b>Индекс</b> – малката цифра долу вдясно: H<sub>2</sub>O има 2 атома H и 1 атом O. Индексът 1 не се пише.</li><li><b>Коефициент</b> – голямата цифра пред формулата: 3H<sub>2</sub>O са 3 молекули вода.</li></ul>" },
      { type: "example", html: "<p>3H<sub>2</sub>O: 3 молекули; атомите H са 3 · 2 = 6, атомите O са 3 · 1 = 3.<br>Ca(OH)<sub>2</sub>: индексът 2 умножава всичко в скобите → 1 Ca, 2 O, 2 H.</p>" },
      { type: "tip", html: "<p>2O и O<sub>2</sub> не са едно и също: 2O са два отделни атома, а O<sub>2</sub> е една молекула от два атома.</p>" }
    ],
    exercises: [
      N("Колко атома водород има в една молекула H<sub>2</sub>SO<sub>4</sub>?", 2,
        ["Виж индекса след H.", "Индексът е малкото число долу вдясно от символа. Ако го няма, атомът е 1."],
        "H<sub>2</sub>SO<sub>4</sub>: 2 атома H, 1 атом S, 4 атома O."),
      N("Колко атома общо има в една молекула CO<sub>2</sub>?", 3,
        ["Преброй атомите на всеки елемент.", "1 атом C и 2 атома O."],
        "1 + 2 = 3 атома."),
      N("Колко атома кислород показва записът 2H<sub>2</sub>O?", 2,
        ["В една молекула H<sub>2</sub>O има 1 атом O.", "Числото отпред показва колко са молекулите. Умножи по него."],
        "2 · 1 = 2 атома O."),
      N("Колко атома водород има в Ca(OH)<sub>2</sub>?", 2,
        ["Индексът след скобата умножава всичко в скобата.", "В скобата има 1 H. Умножи по 2."],
        "Индексът 2 след скобата се отнася за всичко в нея: 2 · 1 = 2 атома H и 2 атома O. Калцият е извън скобата, затова е само 1 атом."),
      C("Какво означава записът 3O<sub>2</sub>?", ["3 атома кислород", "3 молекули кислород с по 2 атома", "6 молекули кислород", "2 молекули с по 3 атома"], 1,
        ["Голямата цифра отпред е коефициент – брой молекули.", "Индексът 2 показва атомите в една молекула."],
        "3O<sub>2</sub> са 3 молекули, всяка от 2 атома (общо 6 атома)."),
      C("Кой запис означава 2 молекули вода?", ["H<sub>2</sub>O", "2H<sub>2</sub>O", "H<sub>4</sub>O<sub>2</sub>", "2HO"], 1,
        ["Броят на молекулите се показва с коефициент отпред.", "Формулата на водата не се променя: H<sub>2</sub>O."],
        "Коефициентът отпред казва колко са молекулите, а индексите описват самата молекула. H<sub>4</sub>O<sub>2</sub> не е вода: сменим ли индексите, сменяме веществото."),
      T("Как се нарича малката цифра долу вдясно от символа във формулата?", ["индекс", "индексът"],
        ["Тя показва броя на атомите.", "Не е коефициент – коефициентът е отпред."],
        "В H<sub>2</sub>O двойката показва 2 атома водород в една молекула. Голямата цифра отпред, като в 3H<sub>2</sub>O, е коефициент и брои молекулите.")
    ],
    generator: "chemCountAtoms"
  });

  add({
    id: "chemistry.formulas.valence", unitId: "chemistry.formulas", grade: 7, title: "Валентност и съставяне на формули",
    summary: "Съставяш формула по валентностите и намираш валентност по формула.", prereqs: ["chemistry.formulas.reading", "math.multidigit.gcd-lcm"],
    lesson: [
      { type: "text", html: "<p><b>Валентността</b> показва колко връзки образува атомът. Пише се с римски цифри.</p><ul><li>Винаги I: H, Na, K, Ag. Винаги II: O, Mg, Ca, Zn, Ba. Винаги III: Al.</li><li>С различна валентност: Fe (II, III), Cu (I, II), S (II, IV, VI), C (II, IV).</li><li>Групи: OH – I, NO<sub>3</sub> – I, SO<sub>4</sub> – II, CO<sub>3</sub> – II, PO<sub>4</sub> – III.</li></ul>" },
      { type: "example", html: "<p>Алуминиев оксид: Al – III, O – II.<br>1) НОК(3, 2) = 6. 2) Al: 6 : 3 = 2. O: 6 : 2 = 3. → Al<sub>2</sub>O<sub>3</sub>.<br>Проверка: 2 · III = 3 · II = 6.</p>" },
      { type: "example", html: "<p>Валентност по формула: Fe<sub>2</sub>O<sub>3</sub>. Кислородът дава 3 · II = 6. Разделяме на 2 атома Fe: 6 : 2 = 3 → Fe е III-валентно.</p>" },
      { type: "tip", html: "<p>Ако групата (OH, SO<sub>4</sub>…) има индекс по-голям от 1, слагаме я в скоби: Ca(OH)<sub>2</sub>, Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>.</p>" }
    ],
    exercises: [
      C("Коя е формулата на калциев хлорид? (Ca – II, Cl – I)", ["CaCl", "CaCl<sub>2</sub>", "Ca<sub>2</sub>Cl", "Ca<sub>2</sub>Cl<sub>3</sub>"], 1,
        ["НОК(2, 1) = 2.", "Ca: 2 : 2 = 1; Cl: 2 : 1 = 2."],
        "CaCl<sub>2</sub>. Проверка: 1 · II = 2 · I."),
      C("Коя е формулата на алуминиев оксид? (Al – III, O – II)", ["AlO", "Al<sub>2</sub>O<sub>3</sub>", "Al<sub>3</sub>O<sub>2</sub>", "AlO<sub>3</sub>"], 1,
        ["НОК(3, 2) = 6.", "Al: 6 : 3 = 2; O: 6 : 2 = 3."],
        "Al<sub>2</sub>O<sub>3</sub>. Проверка: 2 · III = 3 · II = 6."),
      N("Каква е валентността на сярата в SO<sub>3</sub>? Напиши я с цифра.", 6,
        ["Кислородът е II-валентен. Колко общо дават 3 атома O?", "Пресметни 3 · 2. Сярата е само 1 атом, затова цялата сума е нейна."],
        "3 · II = 6; 6 : 1 = 6 → сярата е VI-валентна."),
      N("Каква е валентността на желязото във Fe<sub>2</sub>O<sub>3</sub>? Напиши я с цифра.", 3,
        ["Кислородът дава 3 · II = 6.", "Раздели 6 на 2 атома Fe."],
        "6 : 2 = 3 → желязото е III-валентно."),
      N("Каква е валентността на азота в NH<sub>3</sub>? Напиши я с цифра.", 3,
        ["Водородът е винаги I-валентен.", "3 атома H дават 3 · 1."],
        "3 · I = 3; азотът е III-валентен."),
      M("Кои елементи са винаги двувалентни в съединенията си?", ["O", "Mg", "Fe", "Ca", "Na"], [0, 1, 3],
        ["Желязото може да е II или III. Натрият е I.", "Спомни си списъка „винаги II“ от урока."],
        "Във водата, MgO и CaO всеки от тези атоми образува по 2 връзки. Желязото може да е и III-валентно (в Fe<sub>2</sub>O<sub>3</sub>), а натрият винаги е I-валентен."),
      C("Коя е формулата на калциев фосфат? (Ca – II, PO<sub>4</sub> – III)", ["CaPO<sub>4</sub>", "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub>", "Ca<sub>2</sub>(PO<sub>4</sub>)<sub>3</sub>", "Ca<sub>3</sub>PO<sub>4</sub>"], 1,
        ["НОК(2, 3) = 6.", "Ca: 6 : 2 = 3; PO<sub>4</sub>: 6 : 3 = 2 – групата в скоби."],
        "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub>. Проверка: 3 · II = 2 · III = 6.")
    ],
    generator: "chemValenceFormula"
  });

  add({
    id: "chemistry.formulas.molecular-mass", unitId: "chemistry.formulas", grade: 7, title: "Относителна молекулна маса",
    summary: "Пресмяташ относителната молекулна маса на вещество по формулата му.", prereqs: ["chemistry.formulas.reading", "math.decimals.intro", "math.arith.multiplication-table"],
    lesson: [
      { type: "text", html: "<p><b>Относителната атомна маса A<sub>r</sub></b> показва колко пъти атомът е по-тежък от 1/12 от атома на въглерода <sup>12</sup>C. Взимаме я от периодичната система (закръглена):</p><p>H = 1, C = 12, N = 14, O = 16, Na = 23, Mg = 24, Al = 27, S = 32, Cl = 35,5, K = 39, Ca = 40, Fe = 56, Cu = 64, Zn = 65.</p>" },
      { type: "text", html: "<p><b>Относителната молекулна маса M<sub>r</sub></b> е сборът от A<sub>r</sub> на всички атоми във формулата. Няма мерна единица.</p>" },
      { type: "example", html: "<p>M<sub>r</sub>(H<sub>2</sub>SO<sub>4</sub>) = 2 · 1 + 32 + 4 · 16 = 2 + 32 + 64 = 98</p>" },
      { type: "tip", html: "<p>Умножи A<sub>r</sub> на всеки елемент по индекса му и чак тогава събери. Не забравяй скобите: Ca(OH)<sub>2</sub> = 40 + 2 · (16 + 1) = 74.</p>" }
    ],
    exercises: [
      N("Пресметни M<sub>r</sub>(CO<sub>2</sub>). A<sub>r</sub>: C = 12, O = 16.", 44,
        ["Има 1 атом C и 2 атома O.", "12 + 2 · 16 = ?"],
        "M<sub>r</sub>(CO<sub>2</sub>) = 12 + 32 = 44."),
      N("Пресметни M<sub>r</sub>(H<sub>2</sub>SO<sub>4</sub>). A<sub>r</sub>: H = 1, S = 32, O = 16.", 98,
        ["2 атома H, 1 атом S, 4 атома O.", "2 · 1 + 32 + 4 · 16 = ?"],
        "2 + 32 + 64 = 98."),
      N("Пресметни M<sub>r</sub>(NaCl). A<sub>r</sub>: Na = 23, Cl = 35,5.", 58.5,
        ["По 1 атом от всеки елемент.", "23 + 35,5 = ?"],
        "M<sub>r</sub>(NaCl) = 23 + 35,5 = 58,5."),
      N("Пресметни M<sub>r</sub>(Ca(OH)<sub>2</sub>). A<sub>r</sub>: Ca = 40, O = 16, H = 1.", 74,
        ["Индексът 2 след скобата умножава и O, и H.", "40 + 2 · 16 + 2 · 1 = ?"],
        "40 + 32 + 2 = 74."),
      C("Кое вещество има най-голяма M<sub>r</sub>? (H = 1, C = 12, N = 14, O = 16)", ["H<sub>2</sub>O", "CO<sub>2</sub>", "NH<sub>3</sub>", "CH<sub>4</sub>"], 1,
        ["Пресметни всяка: H<sub>2</sub>O = 18, NH<sub>3</sub> = 17.", "CH<sub>4</sub> = 12 + 4 = 16. А CO<sub>2</sub>?"],
        "CO<sub>2</sub> = 44 е най-голяма (H<sub>2</sub>O = 18, NH<sub>3</sub> = 17, CH<sub>4</sub> = 16)."),
      C("Колко е M<sub>r</sub>(O<sub>2</sub>)? (O = 16)", ["8", "16", "32", "64"], 2,
        ["Молекулата O<sub>2</sub> има 2 атома.", "2 · 16 = ?"],
        "M<sub>r</sub>(O<sub>2</sub>) = 2 · 16 = 32."),
      N("Пресметни M<sub>r</sub>(Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>). A<sub>r</sub>: Al = 27, S = 32, O = 16.", 342,
        ["Скобата се повтаря 3 пъти: 3 атома S и 3 · 4 = 12 атома O.", "2 · 27 + 3 · 32 + 12 · 16 = ?"],
        "54 + 96 + 192 = 342.")
    ],
    generator: "chemMolecularMass"
  });

  add({
    id: "chemistry.formulas.mass-fraction", unitId: "chemistry.formulas", grade: 7, title: "Масова част на елемент в съединение",
    summary: "Пресмяташ колко процента от масата на веществото е даден елемент.", prereqs: ["chemistry.formulas.molecular-mass", "math.percent.intro"],
    lesson: [
      { type: "text", html: "<p><b>Масовата част на елемент</b> показва каква част (в %) от масата на веществото е този елемент:</p><p><b>w(E) = n · A<sub>r</sub>(E) : M<sub>r</sub> · 100%</b></p><p>n е броят на атомите на елемента във формулата.</p>" },
      { type: "example", html: "<p>w(O) във водата: M<sub>r</sub>(H<sub>2</sub>O) = 18.<br>w(O) = 16 : 18 · 100% ≈ 88,9%<br>w(H) = 2 · 1 : 18 · 100% ≈ 11,1%<br>Проверка: 88,9% + 11,1% = 100%.</p>" },
      { type: "tip", html: "<p>Масата на елемент в дадено количество вещество намираш с пропорция: в 80 g CuO има 64 g Cu, значи в 40 g CuO има 32 g Cu.</p>" }
    ],
    exercises: [
      N("Колко е масовата част на кислорода в MgO? A<sub>r</sub>: Mg = 24, O = 16.", 40,
        ["M<sub>r</sub>(MgO) = 24 + 16 = 40.", "w(O) = 16 : 40 · 100%."],
        "w(O) = 16 : 40 · 100% = 40%.", "%"),
      N("Колко е масовата част на калция в CaCO<sub>3</sub>? A<sub>r</sub>: Ca = 40, C = 12, O = 16.", 40,
        ["M<sub>r</sub>(CaCO<sub>3</sub>) = 40 + 12 + 3 · 16.", "M<sub>r</sub> = 100. w(Ca) = 40 : 100 · 100%."],
        "w(Ca) = 40 : 100 · 100% = 40%.", "%"),
      N("Колко е масовата част на сярата в SO<sub>2</sub>? A<sub>r</sub>: S = 32, O = 16.", 50,
        ["M<sub>r</sub>(SO<sub>2</sub>) = 32 + 2 · 16 = 64.", "w(S) = 32 : 64 · 100%."],
        "w(S) = 32 : 64 · 100% = 50%.", "%"),
      N("Колко е масовата част на въглерода в CO<sub>2</sub>? A<sub>r</sub>: C = 12, O = 16. Закръгли до десетите.", 27.3,
        ["M<sub>r</sub>(CO<sub>2</sub>) = 44.", "w(C) = 12 : 44 · 100% = ?"],
        "w(C) = 12 : 44 · 100% ≈ 27,3%.", "%", 0.1),
      N("Колко грама желязо има в 160 g Fe<sub>2</sub>O<sub>3</sub>? A<sub>r</sub>: Fe = 56, O = 16.", 112,
        ["M<sub>r</sub>(Fe<sub>2</sub>O<sub>3</sub>) = 2 · 56 + 3 · 16 = 160.", "В 160 g има 2 · 56 g желязо."],
        "M<sub>r</sub> = 160, значи в 160 g Fe<sub>2</sub>O<sub>3</sub> има 2 · 56 = 112 g Fe.", "g"),
      C("В CuO масовата част на медта е 80%. Колко е масовата част на кислорода?", ["80%", "20%", "16%", "64%"], 1,
        ["Сборът на масовите части на всички елементи е 100%.", "100% − 80% = ?"],
        "w(O) = 100% − 80% = 20%."),
      N("Колко грама кислород има в 36 g вода? A<sub>r</sub>: H = 1, O = 16.", 32,
        ["M<sub>r</sub>(H<sub>2</sub>O) = 18. В 18 g вода има 16 g кислород.", "36 g е 2 пъти по 18 g."],
        "2 · 16 = 32 g кислород.", "g")
    ],
    generator: "chemMassFraction"
  });

  /* ---------- Химични реакции ---------- */
  add({
    id: "chemistry.reactions.intro", unitId: "chemistry.reactions", grade: 7, title: "Химично уравнение и закон за запазване на масата",
    summary: "Различаваш реагенти и продукти и пресмяташ маси по закона за запазване на масата.", prereqs: ["chemistry.substances.phenomena", "chemistry.formulas.reading"],
    lesson: [
      { type: "text", html: "<p><b>Химичното уравнение</b> описва реакцията с формули:</p><p>реагенти → продукти<br>C + O<sub>2</sub> → CO<sub>2</sub></p><p><b>Реагенти</b> (изходни вещества) са вляво, <b>продукти</b> – вдясно.</p>" },
      { type: "text", html: "<p><b>Закон за запазване на масата</b> (Ломоносов, Лавоазие): масата на веществата преди реакцията е равна на масата на веществата след нея. Атомите не изчезват и не се появяват – само се прегрупират.</p>" },
      { type: "example", html: "<p>2Mg + O<sub>2</sub> → 2MgO<br>48 g + 32 g = 80 g</p>" },
      { type: "tip", html: "<p>Ако изглежда, че масата „изчезва“ (дървата изгарят и остава малко пепел), значи някой продукт е газ и е отлетял във въздуха.</p>" }
    ],
    exercises: [
      C("В реакцията C + O<sub>2</sub> → CO<sub>2</sub> продукт е:", ["C", "O<sub>2</sub>", "CO<sub>2</sub>"], 2,
        ["Продуктите са вдясно от стрелката.", "Какво се получава?"],
        "Стрелката се чете „получава се“: вляво е това, което влиза в реакцията, вдясно – новото вещество. Въглеродът и кислородът се изразходват, а се появява въглероден диоксид."),
      N("4 g водород реагират с 32 g кислород и се получава само вода. Колко грама вода се получават?", 36,
        ["Масата преди реакцията = масата след нея.", "4 + 32 = ?"],
        "m(вода) = 4 + 32 = 36 g.", "g"),
      N("При нагряване на 100 g CaCO<sub>3</sub> се получават 56 g CaO и въглероден диоксид. Колко грама CO<sub>2</sub> се отделят?", 44,
        ["Масата на продуктите е 100 g общо.", "100 − 56 = ?"],
        "m(CO<sub>2</sub>) = 100 − 56 = 44 g.", "g"),
      T("Как се наричат веществата, които влизат в реакция? (1–2 думи)", ["реагенти", "реагентите", "изходни вещества"],
        ["Те са вляво от стрелката.", "Получените вдясно са продукти, а тези вляво са …"],
        "Те се изразходват, докато реакцията върви. В C + O<sub>2</sub> → CO<sub>2</sub> това са въглеродът и кислородът. Продуктът е вдясно от стрелката."),
      C("Защо масата се запазва при химична реакция?", ["Атомите се прегрупират, но не изчезват и не се появяват.", "Молекулите не се променят.", "Газовете нямат маса.", "Масата винаги расте."], 0,
        ["Какво става с атомите при реакция?", "Молекулите се променят, но атомите остават същите."],
        "Атомите само се прегрупират в нови молекули. Броят им е същият, затова и масата е същата."),
      C("Дърва изгарят в огнище. Пепелта тежи много по-малко от дървата. Нарушава ли се законът за запазване на масата?", ["Да, част от масата изчезва.", "Не – газовете (CO<sub>2</sub> и водна пара) отлитат във въздуха.", "Да, огънят унищожава атомите."], 1,
        ["При горенето се получават газове.", "Къде отиват газовете от огъня?"],
        "Не. Масата на пепелта и газовете заедно е равна на масата на дървата и кислорода. Газовете просто отлитат.")
    ],
    generator: "chemMassConservation"
  });

  add({
    id: "chemistry.reactions.balancing", unitId: "chemistry.reactions", grade: 7, title: "Изравняване на химични уравнения",
    summary: "Слагаш коефициенти така, че атомите от двете страни да са равни.", prereqs: ["chemistry.reactions.intro", "chemistry.formulas.valence"],
    lesson: [
      { type: "text", html: "<p>Изравнено уравнение: <b>броят на атомите на всеки елемент вляво е равен на броя вдясно</b>. Изравняваме с коефициенти пред формулите. <b>Индексите никога не се променят</b> – иначе се получава друго вещество.</p>" },
      { type: "text", html: "<ol><li>Преброй атомите на всеки елемент от двете страни.</li><li>Започни с елемент, който е в най-малко вещества (често металът или кислородът).</li><li>Ползвай НОК: ако вляво има 2 атома, а вдясно 3, търсиш 6.</li><li>Накрая провери всеки елемент.</li></ol>" },
      { type: "example", html: "<p>H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O<br>Кислород: 2 вляво, 1 вдясно → 2H<sub>2</sub>O.<br>Водород: 2 вляво, 4 вдясно → 2H<sub>2</sub>.<br><b>2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O</b> (H: 4 = 4, O: 2 = 2)</p>" },
      { type: "tip", html: "<p>Използвай най-малките цели коефициенти. 4H<sub>2</sub> + 2O<sub>2</sub> → 4H<sub>2</sub>O също е „равно“, но всички коефициенти се делят на 2.</p>" }
    ],
    exercises: [
      N("Изравни: Mg + O<sub>2</sub> → MgO. Какъв е коефициентът пред MgO?", 2,
        ["Кислородът: 2 атома вляво, 1 вдясно.", "Колко молекули MgO са нужни, за да има вдясно 2 атома O? После провери магнезия."],
        "2Mg + O<sub>2</sub> → 2MgO."),
      N("Изравни: N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub>. Какъв е коефициентът пред H<sub>2</sub>?", 3,
        ["Азотът: 2 вляво, 1 вдясно → 2NH<sub>3</sub>.", "Вдясно вече има 2 · 3 = 6 атома H."],
        "N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub> (N: 2 = 2, H: 6 = 6)."),
      C("Кое уравнение е изравнено вярно?", ["H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O", "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O", "H<sub>2</sub> + 2O<sub>2</sub> → 2H<sub>2</sub>O", "2H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O"], 1,
        ["Преброй H и O от двете страни на всяко уравнение.", "Вярното е 2H<sub>2</sub> + O<sub>2</sub> → …: вляво са 4 атома H и 2 атома O. Колко трябва да са вдясно?"],
        "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. В другите атомите не са равни."),
      C("Ученик „изравнява“ H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O, като пише H<sub>2</sub>O<sub>2</sub> вдясно. Защо е грешно?", ["Така се получава друго вещество – водороден пероксид.", "Защото H<sub>2</sub>O<sub>2</sub> няма кислород.", "Не е грешно, така е по-кратко."], 0,
        ["Какво става, ако промениш индекса във формулата?", "H<sub>2</sub>O и H<sub>2</sub>O<sub>2</sub> са различни вещества."],
        "Индексите не се пипат: H<sub>2</sub>O<sub>2</sub> е водороден пероксид, а не вода. Изравняваме само с коефициенти."),
      N("Изравни: Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>. Колко е сборът на коефициентите?", 9,
        ["Кислородът: 2 и 3. НОК(2, 3) = 6 → 3O<sub>2</sub> и 2Al<sub>2</sub>O<sub>3</sub>.", "Алуминият вдясно е 4 → 4Al. Събери 4 + 3 + 2."],
        "4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>; 4 + 3 + 2 = 9."),
      N("Изравни: Zn + HCl → ZnCl<sub>2</sub> + H<sub>2</sub>. Какъв е коефициентът пред HCl?", 2,
        ["Хлорът: 1 вляво, 2 вдясно.", "Сложи число пред HCl, така че хлорът да стане равен. После провери водорода."],
        "Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>.")
    ],
    generator: "chemBalance"
  });

  add({
    id: "chemistry.reactions.types", unitId: "chemistry.reactions", grade: 7, title: "Видове химични реакции",
    summary: "Разпознаваш реакции на съединение, разлагане, заместване и обмен.", prereqs: ["chemistry.reactions.balancing"],
    lesson: [
      { type: "text", html: "<table><tr><th>Вид</th><th>Схема</th><th>Пример</th></tr><tr><td>съединение</td><td>A + B → AB</td><td>C + O<sub>2</sub> → CO<sub>2</sub></td></tr><tr><td>разлагане</td><td>AB → A + B</td><td>CaCO<sub>3</sub> → CaO + CO<sub>2</sub></td></tr><tr><td>заместване</td><td>A + BC → AC + B</td><td>Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub></td></tr><tr><td>обмен</td><td>AB + CD → AD + CB</td><td>NaOH + HCl → NaCl + H<sub>2</sub>O</td></tr></table>" },
      { type: "text", html: "<p>При <b>заместване</b> вляво има едно <b>просто</b> вещество (Zn, Fe, Na…) и едно сложно. При <b>обмен</b> и двете вещества вляво са <b>сложни</b>.</p>" },
      { type: "tip", html: "<p>Реакцията между киселина и основа, при която се получават сол и вода, се нарича <b>неутрализация</b>. Тя е реакция на обмен.</p>" }
    ],
    exercises: [
      C("CaCO<sub>3</sub> → CaO + CO<sub>2</sub> е реакция на:", ["съединение", "разлагане", "заместване", "обмен"], 1,
        ["Колко вещества има вляво и колко вдясно?", "От едно вещество се получават две."],
        "Разлагане: от едно сложно вещество се получават две по-прости."),
      C("Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub> е реакция на:", ["съединение", "разлагане", "заместване", "обмен"], 2,
        ["Вляво има просто вещество (Zn) и сложно (HCl).", "Цинкът заема мястото на водорода."],
        "Заместване: цинкът замества водорода в киселината."),
      C("NaOH + HCl → NaCl + H<sub>2</sub>O е реакция на:", ["съединение", "разлагане", "заместване", "обмен"], 3,
        ["И двете вещества вляво са сложни.", "Натрият и водородът „сменят партньорите“ си."],
        "Обмен (неутрализация): двете сложни вещества си разменят съставните части."),
      C("2Na + Cl<sub>2</sub> → 2NaCl е реакция на:", ["съединение", "разлагане", "заместване", "обмен"], 0,
        ["Колко вещества се получават?", "От две прости вещества се получава едно сложно."],
        "Съединение: от натрий и хлор се получава едно вещество – NaCl."),
      T("Как се нарича реакцията между киселина и основа, при която се получават сол и вода?", ["неутрализация", "неутрализацията"],
        ["Киселината и основата взаимно се „обезвреждат“.", "Думата идва от „неутрален“."],
        "Това е неутрализация – вид реакция на обмен."),
      M("Кои са реакции на съединение?", ["S + O<sub>2</sub> → SO<sub>2</sub>", "2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>", "CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>", "Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + Cu"], [0, 2],
        ["При съединение вдясно има само едно вещество.", "При съединяване от две вещества се получава едно. Разлагането е обратното."],
        "Съединение са S + O<sub>2</sub> → SO<sub>2</sub> и CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>.")
    ],
    generator: "chemReactionType"
  });

  add({
    id: "chemistry.reactions.mole", unitId: "chemistry.g8.quantities", grade: 8, title: "Количество вещество и моларна маса",
    summary: "Преминаваш от грамове към молове и обратно.", prereqs: ["chemistry.formulas.molecular-mass", "math.ratio.proportion"],
    lesson: [
      { type: "text", html: "<p><b>Количеството вещество n</b> се мери в <b>молове (mol)</b>. 1 mol съдържа 6,02 · 10<sup>23</sup> частици (числото на Авогадро).</p><p><b>Моларната маса M</b> е масата на 1 mol. Мери се в g/mol и е числено равна на M<sub>r</sub>: M(H<sub>2</sub>O) = 18 g/mol.</p>" },
      { type: "text", html: "<p><b>n = m : M</b> и <b>m = n · M</b></p>" },
      { type: "example", html: "<p>Колко мола са 36 g вода?<br>M(H<sub>2</sub>O) = 2 · 1 + 16 = 18 g/mol<br>n = 36 : 18 = 2 mol</p>" },
      { type: "tip", html: "<p>Можеш да решиш и с пропорция: 1 mol – 18 g, x mol – 36 g → x = 36 : 18 = 2.</p>" }
    ],
    exercises: [
      N("Каква е моларната маса на CO<sub>2</sub>? A<sub>r</sub>: C = 12, O = 16.", 44,
        ["M е числено равна на M<sub>r</sub>.", "12 + 2 · 16 = ?"],
        "Събираме масите на всички атоми: 12 + 2 · 16 = 12 + 32 = 44. Индексът 2 е само за кислорода. Един мол CO<sub>2</sub> има маса 44 g.", "g/mol"),
      N("Колко мола са 88 g CO<sub>2</sub>? A<sub>r</sub>: C = 12, O = 16.", 2,
        ["n = m : M. M(CO<sub>2</sub>) = 44 g/mol.", "88 : 44 = ?"],
        "n = 88 : 44 = 2 mol.", "mol"),
      N("Колко грама са 0,5 mol NaOH? A<sub>r</sub>: Na = 23, O = 16, H = 1.", 20,
        ["m = n · M. M(NaOH) = 23 + 16 + 1.", "M = 40 g/mol. 0,5 · 40 = ?"],
        "m = 0,5 · 40 = 20 g.", "g"),
      N("Колко мола са 4 g водород H<sub>2</sub>? A<sub>r</sub>: H = 1.", 2,
        ["Внимавай: водородът е H<sub>2</sub>, значи M = 2 g/mol.", "4 : 2 = ?"],
        "n = 4 : 2 = 2 mol.", "mol"),
      C("Колко молекули има в 1 mol вода?", ["6,02 · 10<sup>23</sup>", "18", "1", "6,02 · 10<sup>−23</sup>"], 0,
        ["1 mol от всяко вещество съдържа едно и също число частици.", "Това е числото на Авогадро."],
        "1 mol съдържа 6,02 · 10<sup>23</sup> частици."),
      C("Кое има по-голяма маса: 1 mol H<sub>2</sub> или 1 mol O<sub>2</sub>?", ["1 mol H<sub>2</sub>", "1 mol O<sub>2</sub>", "еднакви са"], 1,
        ["Броят на молекулите е еднакъв, но молекулите са различно тежки.", "M(H<sub>2</sub>) = 2 g/mol, M(O<sub>2</sub>) = 32 g/mol."],
        "1 mol O<sub>2</sub> тежи 32 g, а 1 mol H<sub>2</sub> – само 2 g."),
      N("Колко грама са 3 mol вода? A<sub>r</sub>: H = 1, O = 16.", 54,
        ["M(H<sub>2</sub>O) = 18 g/mol.", "3 · 18 = ?"],
        "m = 3 · 18 = 54 g.", "g")
    ],
    generator: "chemMole"
  });

  add({
    id: "chemistry.reactions.calculations", unitId: "chemistry.g8.quantities", grade: 8, title: "Изчисления по химично уравнение",
    summary: "Намираш масата на продукт или реагент по химичното уравнение.", prereqs: ["chemistry.reactions.mole", "chemistry.reactions.balancing", "math.ratio.proportion"],
    lesson: [
      { type: "text", html: "<p>Коефициентите в изравненото уравнение показват <b>отношението на моловете</b>. В 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O: 2 mol H<sub>2</sub> реагират с 1 mol O<sub>2</sub> и дават 2 mol H<sub>2</sub>O.</p>" },
      { type: "text", html: "<ol><li>Напиши изравненото уравнение.</li><li>Намери n на даденото вещество: n = m : M.</li><li>По коефициентите намери n на търсеното.</li><li>Намери масата: m = n · M.</li></ol>" },
      { type: "example", html: "<p>Колко грама вода се получават от 8 g H<sub>2</sub>?<br>2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O<br>n(H<sub>2</sub>) = 8 : 2 = 4 mol<br>n(H<sub>2</sub>O) = n(H<sub>2</sub>) = 4 mol (коефициентите са 2 и 2)<br>m(H<sub>2</sub>O) = 4 · 18 = 72 g</p>" },
      { type: "tip", html: "<p>Не сравнявай грамове директно по коефициентите! Коефициентите важат за моловете. Първо превърни грамовете в молове.</p>" }
    ],
    exercises: [
      N("2Mg + O<sub>2</sub> → 2MgO. Колко грама MgO се получават при изгарянето на 48 g Mg? A<sub>r</sub>: Mg = 24, O = 16.", 80,
        ["n(Mg) = 48 : 24 = 2 mol.", "n(MgO) = n(Mg) = 2 mol; M(MgO) = 40 g/mol."],
        "n(Mg) = 2 mol → n(MgO) = 2 mol → m = 2 · 40 = 80 g.", "g"),
      N("CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. Колко грама CaO се получават при разлагането на 200 g CaCO<sub>3</sub>? A<sub>r</sub>: Ca = 40, C = 12, O = 16.", 112,
        ["M(CaCO<sub>3</sub>) = 100 g/mol, значи n = 2 mol.", "n(CaO) = 2 mol; M(CaO) = 56 g/mol."],
        "n(CaCO<sub>3</sub>) = 2 mol → n(CaO) = 2 mol → m = 2 · 56 = 112 g.", "g"),
      N("CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O. Колко мола O<sub>2</sub> са нужни за изгарянето на 2 mol CH<sub>4</sub>?", 4,
        ["По уравнението 1 mol CH<sub>4</sub> иска 2 mol O<sub>2</sub>.", "2 · 2 = ?"],
        "n(O<sub>2</sub>) = 2 · 2 = 4 mol.", "mol"),
      N("Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>. Колко грама водород се отделят при реакцията на 13 g Zn? A<sub>r</sub>: Zn = 65, H = 1.", 0.4,
        ["n(Zn) = 13 : 65 = 0,2 mol.", "n(H<sub>2</sub>) = 0,2 mol; M(H<sub>2</sub>) = 2 g/mol."],
        "n(Zn) = 0,2 mol → n(H<sub>2</sub>) = 0,2 mol → m = 0,2 · 2 = 0,4 g.", "g", 0.01),
      C("В 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O отношението n(H<sub>2</sub>) : n(O<sub>2</sub>) е:", ["1 : 1", "2 : 1", "1 : 2", "4 : 32"], 1,
        ["Виж коефициентите пред H<sub>2</sub> и O<sub>2</sub>.", "Коефициент 1 не се пише. Прочети и другия."],
        "n(H<sub>2</sub>) : n(O<sub>2</sub>) = 2 : 1. (4 : 32 е отношението на масите.)"),
      N("4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>. Колко грама кислород реагират с 54 g Al? A<sub>r</sub>: Al = 27, O = 16.", 48,
        ["n(Al) = 54 : 27 = 2 mol.", "4 mol Al → 3 mol O<sub>2</sub>, значи 2 mol Al → 1,5 mol O<sub>2</sub>. M(O<sub>2</sub>) = 32 g/mol."],
        "n(O<sub>2</sub>) = 2 · 3 : 4 = 1,5 mol → m = 1,5 · 32 = 48 g.", "g")
    ],
    generator: "chemStoich"
  });

  /* ===== catalog.js ===== */
/* =================== v0.3: източник, ред и каталог =================== */
/* Източник: Наредба № 5, прил. 17 (ДОС по химия и опазване на околната среда), стр. 112–117 на PDF.
   ДОС е по етапи (5.–7. и 8.–10. клас). Разпределението по класове е по памет – за проверка. */
var DOC = "Наредба 5, прил. 17", NOTE = "клас по памет – за проверка";
var T_CLS = "Класификация на веществата и номенклатура", T_STR = "Строеж и свойства на веществата",
  T_ENV = "Значение на веществата и опазване на околната среда", T_PRC = "Химични процеси",
  T_EXP = "Експеримент, изследване и изчисления";
function src(page, topic) { return { doc: DOC, page: page, topic: topic, note: NOTE }; }

/* Старите 16 умения (v0.2): id → [order, страница, област] */
var OLD = {
  "chemistry.substances.pure-mixtures": [3, 113, T_CLS],
  "chemistry.substances.separation": [4, 114, T_EXP],
  "chemistry.substances.phenomena": [5, 114, T_PRC],
  "chemistry.substances.solutions": [6, 114, T_EXP],
  "chemistry.atoms.elements": [7, 113, T_CLS],
  "chemistry.atoms.structure": [8, 113, T_STR],
  "chemistry.formulas.reading": [11, 113, T_CLS],
  "chemistry.formulas.valence": [13, 113, T_CLS],
  "chemistry.formulas.molecular-mass": [15, 114, T_EXP],
  "chemistry.formulas.mass-fraction": [16, 114, T_EXP],
  "chemistry.reactions.intro": [17, 114, T_PRC],
  "chemistry.reactions.balancing": [18, 114, T_PRC],
  "chemistry.reactions.types": [19, 114, T_PRC],
  "chemistry.atoms.periodic-table": [2, 115, T_STR],
  "chemistry.reactions.mole": [11, 117, T_EXP],
  "chemistry.reactions.calculations": [13, 117, T_EXP]
};

/* Каталог на новите умения: [id, раздел, клас, order, заглавие, summary, prereqs, страница, област].
   Ако за id има съдържание във FULL, умението е готово; иначе е planned. */
var U7 = "chemistry.g7.", U8 = "chemistry.g8.", U9 = "chemistry.g9.", U10 = "chemistry.g10.";
var CAT = [
  /* ---------- 7. клас (ДОС, прогимназиален етап, стр. 113–114) ---------- */
  ["chemistry.lab.safety", "chemistry.substances", 7, 1, "Безопасна работа в химичния кабинет",
    "Знаеш правилата за безопасна работа с киселини и основи и как се дава първа помощ.", [], 114, T_EXP],
  ["chemistry.lab.hazard-signs", "chemistry.substances", 7, 2, "Предупредителни знаци за опасни вещества",
    "Разпознаваш международните знаци за опасност по етикета на веществото.", ["chemistry.lab.safety"], 114, T_EXP],
  ["chemistry.atoms.pt-structure", "chemistry.atoms", 7, 9, "Структура на Периодичната таблица",
    "Описваш периодите и групите и намираш мястото на елемент в таблицата.", ["chemistry.atoms.elements"], 113, T_CLS],
  ["chemistry.atoms.periodic-law", "chemistry.atoms", 7, 10, "Периодичен закон: място и свойства",
    "Свързваш мястото на елемента в таблицата със свойствата на веществата му.", ["chemistry.atoms.pt-structure", "chemistry.atoms.structure"], 113, T_CLS],
  ["chemistry.formulas.simple-compound", "chemistry.formulas", 7, 12, "Прости вещества и химични съединения",
    "Различаваш просто вещество от химично съединение по формулата и по модела.", ["chemistry.formulas.reading"], 113, T_CLS],
  ["chemistry.formulas.naming-binary", "chemistry.formulas", 7, 14, "Наименования на бинарни съединения",
    "Образуваш по правила името на бинарно съединение по формулата му.", ["chemistry.formulas.valence"], 113, T_CLS],
  ["chemistry.compounds.metals-nonmetals", U7 + "compounds", 7, 20, "Метали и неметали",
    "Разделяш простите вещества на метали и неметали по свойства и по мястото им в таблицата.", ["chemistry.formulas.simple-compound", "chemistry.atoms.pt-structure"], 113, T_CLS],
  ["chemistry.compounds.classes", U7 + "compounds", 7, 21, "Оксиди, киселини, основи и соли",
    "Познаваш по формулата дали веществото е оксид, киселина, основа или сол.", ["chemistry.compounds.metals-nonmetals", "chemistry.formulas.naming-binary"], 113, T_CLS],
  ["chemistry.compounds.indicators", U7 + "compounds", 7, 22, "Киселини, основи и индикатори",
    "Разпознаваш киселина и основа с индикатор и описваш опита в протокол.", ["chemistry.compounds.classes", "chemistry.lab.safety"], 114, T_EXP],
  ["chemistry.compounds.neutralization", U7 + "compounds", 7, 23, "Неутрализация",
    "Описваш реакцията между киселина и основа и записваш уравнението ѝ.", ["chemistry.compounds.indicators", "chemistry.reactions.balancing"], 114, T_PRC],
  ["chemistry.groups.alkali-metals", U7 + "groups", 7, 24, "Алкални метали",
    "Разпознаваш алкалните метали по мястото и по свойствата им.", ["chemistry.atoms.periodic-law", "chemistry.compounds.metals-nonmetals"], 113, T_CLS],
  ["chemistry.groups.sodium", U7 + "groups", 7, 25, "Натрий и натриева основа",
    "Описваш свойствата на натрия и натриевата основа и ги изразяваш с уравнения.", ["chemistry.groups.alkali-metals", "chemistry.compounds.classes"], 113, T_STR],
  ["chemistry.groups.halogens", U7 + "groups", 7, 26, "Халогени",
    "Разпознаваш халогените по мястото и по свойствата им.", ["chemistry.atoms.periodic-law", "chemistry.compounds.metals-nonmetals"], 113, T_CLS],
  ["chemistry.groups.chlorine", U7 + "groups", 7, 27, "Хлор, хлороводород и солна киселина",
    "Описваш свойствата на хлора и солната киселина и ги изразяваш с уравнения.", ["chemistry.groups.halogens", "chemistry.compounds.classes"], 113, T_STR],
  ["chemistry.groups.predict", U7 + "groups", 7, 28, "Предвиждане на свойства по Периодичната таблица",
    "Предвиждаш свойства на метал или неметал по мястото му в групата.", ["chemistry.groups.sodium", "chemistry.groups.chlorine"], 113, T_STR],
  ["chemistry.env.uses", U7 + "environment", 7, 29, "Свойства и приложение на веществата",
    "Свързваш свойствата на веществото с това за какво се използва.", ["chemistry.compounds.classes"], 113, T_ENV],
  ["chemistry.env.pollution", U7 + "environment", 7, 30, "Вещества, които замърсяват",
    "Описваш как някои вещества вредят на човека и на природата.", ["chemistry.env.uses"], 113, T_ENV],
  ["chemistry.env.protection", U7 + "environment", 7, 31, "Опазване на околната среда",
    "Оценяваш кои дейности пазят природата и здравето на хората.", ["chemistry.env.pollution"], 114, T_ENV],
  ["chemistry.env.data-tables", U7 + "environment", 7, 32, "Информация за вещества от таблици",
    "Четеш данни за веществата от таблица и правиш изводи.", ["chemistry.substances.phenomena", "math.graphs.charts"], 114, T_EXP],

  /* ---------- 8. клас (ДОС, първи гимназиален етап, стр. 115–117) ---------- */
  ["chemistry.atoms.shells", U8 + "atom", 8, 1, "Електронна обвивка на атома",
    "Записваш електронната конфигурация на атомите от първите три периода.", ["chemistry.atoms.structure", "chemistry.atoms.pt-structure"], 115, T_STR],
  ["chemistry.atoms.trends", U8 + "atom", 8, 3, "Изменение на свойствата в Периодичната система",
    "Предвиждаш как се менят радиусът и металните свойства в периода и в групата.", ["chemistry.atoms.periodic-table", "chemistry.atoms.periodic-law"], 115, T_STR],
  ["chemistry.bonds.covalent", U8 + "bonds", 8, 4, "Ковалентна връзка",
    "Различаваш ковалентна неполярна от ковалентна полярна връзка.", ["chemistry.atoms.shells", "chemistry.atoms.trends"], 116, T_STR],
  ["chemistry.bonds.ionic", U8 + "bonds", 8, 5, "Йонна връзка",
    "Обясняваш как се образуват йони и йонна връзка.", ["chemistry.atoms.shells", "chemistry.atoms.trends"], 116, T_STR],
  ["chemistry.bonds.metallic", U8 + "bonds", 8, 6, "Метална връзка",
    "Обясняваш свойствата на металите с металната връзка.", ["chemistry.bonds.ionic"], 116, T_STR],
  ["chemistry.bonds.lattices", U8 + "bonds", 8, 7, "Кристални решетки и свойства",
    "Свързваш вида на кристалната решетка със свойствата на веществото.", ["chemistry.bonds.covalent", "chemistry.bonds.ionic", "chemistry.bonds.metallic"], 116, T_STR],
  ["chemistry.inorganic.classify", U8 + "inorganic", 8, 8, "Класификация на неорганичните вещества",
    "Класифицираш оксиди, киселини, основи и соли по състав и свойства.", ["chemistry.compounds.classes", "chemistry.substances.pure-mixtures"], 115, T_CLS],
  ["chemistry.inorganic.naming", U8 + "inorganic", 8, 9, "Наименования на киселини, основи и соли",
    "Съставяш формула по име и име по формула на киселина, основа или сол.", ["chemistry.inorganic.classify", "chemistry.formulas.naming-binary"], 115, T_CLS],
  ["chemistry.inorganic.properties", U8 + "inorganic", 8, 10, "Свойства на оксиди, киселини и основи",
    "Описваш с уравнения типичните реакции на оксидите, киселините и основите.", ["chemistry.inorganic.classify", "chemistry.compounds.neutralization"], 116, T_STR],
  ["chemistry.quantities.molar-volume", U8 + "quantities", 8, 12, "Моларен обем на газовете",
    "Пресмяташ обема на газ от количеството вещество и обратно.", ["chemistry.reactions.mole"], 117, T_EXP],
  ["chemistry.nonmetals.hydrogen", U8 + "nonmetals", 8, 14, "Водород",
    "Описваш свойствата, получаването и употребата на водорода.", ["chemistry.inorganic.properties"], 116, T_STR],
  ["chemistry.nonmetals.oxygen", U8 + "nonmetals", 8, 15, "Кислород и озон",
    "Описваш свойствата на кислорода и ролята на озона.", ["chemistry.inorganic.properties", "biology.body.respiration"], 116, T_STR],
  ["chemistry.nonmetals.water", U8 + "nonmetals", 8, 16, "Вода",
    "Обясняваш особените свойства на водата и реакциите ѝ.", ["chemistry.nonmetals.hydrogen", "chemistry.nonmetals.oxygen", "chemistry.bonds.covalent"], 116, T_STR],
  ["chemistry.nonmetals.halogens", U8 + "nonmetals", 8, 17, "Халогени и техни съединения",
    "Обясняваш свойствата на халогените със строежа на атомите им.", ["chemistry.groups.halogens", "chemistry.atoms.shells"], 116, T_STR],
  ["chemistry.nonmetals.sulfur", U8 + "nonmetals", 8, 18, "Сяра и съединенията ѝ",
    "Описваш сярата, серните оксиди и сярната киселина.", ["chemistry.nonmetals.oxygen"], 116, T_STR],
  ["chemistry.nonmetals.nitrogen", U8 + "nonmetals", 8, 19, "Азот и съединенията му",
    "Описваш азота, амоняка, азотната киселина и нитратите.", ["chemistry.inorganic.properties"], 116, T_STR],
  ["chemistry.nonmetals.phosphorus", U8 + "nonmetals", 8, 20, "Фосфор и торове",
    "Описваш фосфора, фосфорната киселина и минералните торове.", ["chemistry.nonmetals.nitrogen"], 116, T_STR],
  ["chemistry.nonmetals.carbon", U8 + "nonmetals", 8, 21, "Въглерод и съединенията му",
    "Описваш формите на въглерода, въглеродните оксиди и карбонатите.", ["chemistry.inorganic.properties"], 116, T_STR],
  ["chemistry.nonmetals.silicon", U8 + "nonmetals", 8, 22, "Силиций и силикати",
    "Описваш силиция, силициевия диоксид и употребата им.", ["chemistry.nonmetals.carbon"], 116, T_STR],

  /* ---------- 9. клас ---------- */
  ["chemistry.metals.general", U9 + "metals", 9, 1, "Метали: свойства и ред на активност",
    "Предвиждаш реакциите на металите по реда на активност.", ["chemistry.bonds.metallic", "chemistry.inorganic.properties"], 116, T_STR],
  ["chemistry.metals.alkaline-earth", U9 + "metals", 9, 2, "Магнезий и калций. Твърдост на водата",
    "Описваш магнезия, калция и съединенията им и как се омекотява водата.", ["chemistry.metals.general", "chemistry.nonmetals.water"], 116, T_STR],
  ["chemistry.metals.aluminium", U9 + "metals", 9, 3, "Алуминий",
    "Описваш свойствата и употребата на алуминия.", ["chemistry.metals.general"], 116, T_STR],
  ["chemistry.metals.iron", U9 + "metals", 9, 4, "Желязо и корозия",
    "Описваш желязото, сплавите му и как се пази от ръжда.", ["chemistry.metals.general"], 116, T_STR],
  ["chemistry.processes.classify", U9 + "processes", 9, 5, "Класификация на химичните процеси",
    "Класифицираш реакциите по различни признаци.", ["chemistry.reactions.types", "chemistry.inorganic.properties"], 117, T_PRC],
  ["chemistry.processes.thermal", U9 + "processes", 9, 6, "Топлинни ефекти на реакциите",
    "Различаваш екзотермични от ендотермични реакции.", ["chemistry.processes.classify", "physics.energy.conservation"], 117, T_PRC],
  ["chemistry.processes.rate", U9 + "processes", 9, 7, "Скорост на химичните реакции",
    "Обясняваш как температурата, концентрацията и катализаторът менят скоростта.", ["chemistry.processes.classify"], 117, T_PRC],
  ["chemistry.processes.equilibrium", U9 + "processes", 9, 8, "Химично равновесие",
    "Предвиждаш накъде се измества равновесието при промяна на условията.", ["chemistry.processes.rate"], 117, T_PRC],
  ["chemistry.processes.redox", U9 + "processes", 9, 9, "Окислително-редукционни процеси",
    "Разпознаваш окислител и редуктор по промяната на степента на окисление.", ["chemistry.processes.classify", "chemistry.atoms.shells"], 117, T_PRC],
  ["chemistry.solutions.solubility", U9 + "solutions", 9, 10, "Разтворимост",
    "Обясняваш от какво зависи разтворимостта и четеш крива на разтворимост.", ["chemistry.substances.solutions", "chemistry.bonds.covalent"], 116, T_STR],
  ["chemistry.solutions.molarity", U9 + "solutions", 9, 11, "Молна концентрация",
    "Пресмяташ молната концентрация на разтвор.", ["chemistry.reactions.mole", "chemistry.substances.solutions"], 117, T_EXP],
  ["chemistry.solutions.dissociation", U9 + "solutions", 9, 12, "Електролитна дисоциация",
    "Записваш дисоциацията на киселини, основи и соли.", ["chemistry.bonds.ionic", "chemistry.inorganic.classify", "physics.electricity.current"], 116, T_STR],
  ["chemistry.solutions.ph", U9 + "solutions", 9, 13, "Киселинност на разтворите: pH",
    "Определяш по pH дали разтворът е кисел, неутрален или основен.", ["chemistry.solutions.dissociation", "chemistry.compounds.indicators"], 116, T_STR],
  ["chemistry.solutions.ionic-equations", U9 + "solutions", 9, 14, "Йонообменни реакции",
    "Записваш йонни уравнения и предвиждаш кога реакцията протича.", ["chemistry.solutions.dissociation"], 117, T_PRC],
  ["chemistry.organic.intro", U9 + "organic", 9, 15, "Органични съединения",
    "Описваш особеностите на органичните съединения и пишеш структурни формули.", ["chemistry.bonds.covalent"], 116, T_STR],
  ["chemistry.organic.alkanes", U9 + "organic", 9, 16, "Алкани",
    "Описваш строежа, имената и свойствата на алканите.", ["chemistry.organic.intro"], 116, T_STR],
  ["chemistry.organic.alkenes", U9 + "organic", 9, 17, "Алкени",
    "Описваш двойната връзка и реакциите на присъединяване.", ["chemistry.organic.alkanes"], 116, T_STR],
  ["chemistry.organic.alkynes", U9 + "organic", 9, 18, "Алкини",
    "Описваш тройната връзка и свойствата на етина.", ["chemistry.organic.alkenes"], 116, T_STR],
  ["chemistry.organic.arenes", U9 + "organic", 9, 19, "Арени: бензен",
    "Описваш строежа и свойствата на бензена.", ["chemistry.organic.alkenes"], 116, T_STR],
  ["chemistry.organic.fuels", U9 + "organic", 9, 20, "Природни източници на въглеводороди",
    "Описваш нефта, природния газ и въглищата и как се използват разумно.", ["chemistry.organic.alkanes", "chemistry.env.pollution"], 116, T_ENV],

  /* ---------- 10. клас ---------- */
  ["chemistry.oxygen-organic.alcohols", U10 + "oxygen", 10, 1, "Алкохоли",
    "Описваш строежа и свойствата на алкохолите и вредата от етанола.", ["chemistry.organic.alkanes"], 116, T_STR],
  ["chemistry.oxygen-organic.carbonyl", U10 + "oxygen", 10, 2, "Алдехиди и кетони",
    "Разпознаваш алдехидите и кетоните по функционалната група.", ["chemistry.oxygen-organic.alcohols", "chemistry.processes.redox"], 116, T_STR],
  ["chemistry.oxygen-organic.acids", U10 + "oxygen", 10, 3, "Монокарбоксилни киселини",
    "Описваш свойствата на оцетната киселина и другите карбоксилни киселини.", ["chemistry.oxygen-organic.carbonyl", "chemistry.solutions.dissociation"], 116, T_STR],
  ["chemistry.oxygen-organic.esters", U10 + "oxygen", 10, 4, "Естери и естерификация",
    "Записваш реакцията на естерификация и описваш естерите.", ["chemistry.oxygen-organic.acids"], 117, T_PRC],
  ["chemistry.oxygen-organic.fats", U10 + "oxygen", 10, 5, "Мазнини",
    "Описваш строежа и свойствата на мазнините.", ["chemistry.oxygen-organic.esters"], 116, T_STR],
  ["chemistry.oxygen-organic.soaps", U10 + "oxygen", 10, 6, "Сапуни и миещи средства",
    "Обясняваш как сапунът мие и как се получава.", ["chemistry.oxygen-organic.fats"], 116, T_STR],
  ["chemistry.biomolecules.carbohydrates", U10 + "biomolecules", 10, 7, "Въглехидрати",
    "Описваш глюкозата, захарозата, нишестето и целулозата.", ["chemistry.oxygen-organic.alcohols", "biology.ecology.photosynthesis"], 116, T_STR],
  ["chemistry.biomolecules.amino-acids", U10 + "biomolecules", 10, 8, "Аминокиселини",
    "Описваш строежа на аминокиселините и пептидната връзка.", ["chemistry.oxygen-organic.acids"], 116, T_STR],
  ["chemistry.biomolecules.proteins", U10 + "biomolecules", 10, 9, "Белтъци",
    "Описваш строежа и свойствата на белтъците.", ["chemistry.biomolecules.amino-acids"], 116, T_STR],
  ["chemistry.biomolecules.functions", U10 + "biomolecules", 10, 10, "Биологични функции на мазнини, въглехидрати и белтъци",
    "Обясняваш ролята на мазнините, въглехидратите и белтъците в организма.", ["chemistry.biomolecules.carbohydrates", "chemistry.biomolecules.proteins", "chemistry.oxygen-organic.fats", "biology.body.digestion"], 116, T_ENV],
  ["chemistry.organic-reactions.functional-groups", U10 + "reactions", 10, 11, "Функционални групи и свойства",
    "Обясняваш свойствата на органичното вещество с функционалната му група.", ["chemistry.oxygen-organic.acids", "chemistry.biomolecules.amino-acids"], 116, T_STR],
  ["chemistry.organic-reactions.types", U10 + "reactions", 10, 12, "Видове органични реакции",
    "Разпознаваш горене, присъединяване, заместване, естерификация и полимеризация.", ["chemistry.organic.alkenes", "chemistry.oxygen-organic.esters"], 116, T_PRC],
  ["chemistry.organic-reactions.polymers", U10 + "reactions", 10, 13, "Полимери и пластмаси",
    "Описваш как се получават полимерите и как да ги използваме отговорно.", ["chemistry.organic-reactions.types"], 117, T_PRC],
  ["chemistry.society.applications", U10 + "society", 10, 14, "Приложение на веществата",
    "Свързваш практическото приложение на веществата с техните свойства.", ["chemistry.inorganic.properties", "chemistry.organic-reactions.polymers"], 116, T_ENV],
  ["chemistry.society.health", U10 + "society", 10, 15, "Вещества, здраве и околна среда",
    "Оценяваш въздействието на някои вещества върху здравето и природата.", ["chemistry.env.pollution", "chemistry.biomolecules.functions"], 116, T_ENV],
  ["chemistry.society.drugs", U10 + "society", 10, 16, "Вещества с наркотично действие",
    "Обсъждаш вредата от никотина, алкохола и наркотиците и как да се пазиш.", ["chemistry.oxygen-organic.alcohols", "chemistry.society.health"], 116, T_ENV],
  ["chemistry.society.resources", U10 + "society", 10, 17, "Природни ресурси и екологични проблеми",
    "Оценяваш начини за разумно използване на ресурсите.", ["chemistry.organic.fuels", "chemistry.env.protection"], 116, T_ENV],
  ["chemistry.society.experiment", U10 + "society", 10, 18, "Планиране на химичен експеримент",
    "Планираш опит, наблюдаваш и правиш извод.", ["chemistry.lab.safety", "chemistry.processes.rate"], 117, T_EXP],
  ["chemistry.society.data", U10 + "society", 10, 19, "Анализ на информация: таблици и графики",
    "Анализираш данни за вещества и процеси от таблици и графики.", ["chemistry.env.data-tables", "math.graphs.coordinate-plane"], 117, T_EXP]
];

/* Съдържание на готовите нови умения: id → { lesson, exercises, generator? } */
var FULL = {};

  /* ===== full-g10a.js ===== */
/* ---------- 10. клас: кислородсъдържащи органични съединения ---------- */

/* класове по функционална група (съкратени структурни формули) */
var FG_T = ["алкохол", "алдехид", "кетон", "карбоксилна киселина", "естер"];
var FG = {
  "алкохол": ["CH3OH", "C2H5OH", "CH3–CH2–CH2–OH", "CH3–CH(OH)–CH3", "C4H9OH"],
  "алдехид": ["HCHO", "CH3–CHO", "C2H5–CHO", "C3H7–CHO"],
  "кетон": ["CH3–CO–CH3", "CH3–CO–C2H5", "C2H5–CO–C2H5"],
  "карбоксилна киселина": ["HCOOH", "CH3–COOH", "C2H5–COOH", "C17H35COOH", "C3H7–COOH"],
  "естер": ["CH3–COO–C2H5", "HCOO–CH3", "CH3–COO–CH3", "C2H5–COO–C2H5", "C3H7–COO–C2H5"]
};
var FG_G = { "алкохол": "–OH (хидроксилна)", "алдехид": "–CHO (алдехидна)", "кетон": "–CO– между два въглеводородни остатъка (карбонилна)", "карбоксилна киселина": "–COOH (карбоксилна)", "естер": "–COO– между два остатъка (естерна)" };
function fgHtml(f) { return f.replace(/([A-Z])(\d+)/g, "$1<sub>$2</sub>"); }
G("chemFunctionalGroup", function (rng) {
  var t = pick(rng, FG_T), f = pick(rng, FG[t]);
  return { type: "choice", prompt: "Към кой клас е веществото " + fgHtml(f) + "?", choices: FG_T.slice(), answer: FG_T.indexOf(t),
    hints: ["Търси функционалната група: –OH алкохол; –CHO алдехид; –CO– в средата кетон; –COOH киселина; –COO– в средата естер.",
      "Виж какво има в края или в средата на формулата."],
    explanation: fgHtml(f) + " е " + t + ": група " + FG_G[t] + "." };
});

FULL["chemistry.oxygen-organic.alcohols"] = {
  lesson: [
    { type: "text", html: "<p><b>Алкохолите</b> имат хидроксилна група <b>–OH</b>, свързана с въглеводороден остатък. Имената завършват на <b>-ол</b>: метанол CH<sub>3</sub>OH, етанол C<sub>2</sub>H<sub>5</sub>OH. Глицеролът има три групи OH.</p>" },
    { type: "text", html: "<ul><li>Между молекулите има водородни връзки – затова етанолът кипи при 78 °C (етанът – при −89 °C) и се смесва с водата.</li><li>Горене: C<sub>2</sub>H<sub>5</sub>OH + 3O<sub>2</sub> → 2CO<sub>2</sub> + 3H<sub>2</sub>O.</li><li>С натрий: 2C<sub>2</sub>H<sub>5</sub>OH + 2Na → 2C<sub>2</sub>H<sub>5</sub>ONa + H<sub>2</sub>↑.</li><li>Окисляване до алдехид.</li></ul>" },
    { type: "example", html: "<p>Етанолът се получава при <b>алкохолна ферментация</b>: C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub>. Използва се като разтворител, дезинфектант и гориво.</p>" },
    { type: "tip", html: "<p><b>Метанолът е силно отровен</b> – малко количество причинява слепота и смърт. Етанолът в напитките уврежда черния дроб и мозъка и води до зависимост. За подрастващите е особено вреден.</p>" }
  ],
  exercises: [
    C("Каква е функционалната група на алкохолите?", ["–COOH", "–OH", "–CHO", "–NH<sub>2</sub>"], 1,
      ["Хидроксилна група.", "Кислород и водород."],
      "Хидроксилната група –OH е свързана с въглероден атом, както в CH<sub>3</sub>OH. –COOH е на киселините, –CHO – на алдехидите, а –NH<sub>2</sub> – на амините."),
    T("Напиши формулата на етанола (със C<sub>2</sub>H<sub>5</sub>).", fAns("C2H5OH").concat(fAns("CH3CH2OH")),
      ["Етан C<sub>2</sub>H<sub>6</sub> без един H + OH.", "C<sub>2</sub>H<sub>5</sub> + OH."],
      "Вземи етан C<sub>2</sub>H<sub>6</sub>, махни един H и на мястото му сложи OH: остава C<sub>2</sub>H<sub>5</sub>–, а окончанието „-ол“ казва, че има група OH. Пиши C2H5OH."),
    C("Кой алкохол е силно отровен и причинява слепота?", ["етанол", "метанол", "глицерол", "всички еднакво"], 1,
      ["Най-простият алкохол.", "CH<sub>3</sub>OH."],
      "В организма CH<sub>3</sub>OH се превръща във формалдехид и мравчена киселина, а те увреждат зрителния нерв. Мирише почти като етанола и лесно се бърка с него – затова е толкова опасен."),
    N("Изравни: C<sub>2</sub>H<sub>5</sub>OH + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред O<sub>2</sub>?", 3,
      ["2 атома C → 2CO<sub>2</sub>; 6 атома H → 3H<sub>2</sub>O.", "O вдясно: 4 + 3 = 7. В етанола вече има 1. Останалите атоми идват по двойки от O<sub>2</sub>."],
      "Вдясно в 2CO<sub>2</sub> + 3H<sub>2</sub>O кислородът е 4 + 3 = 7 атома. Един от тях вече е в етанола, остават 7 − 1 = 6, тоест 6 : 2 = 3 молекули O<sub>2</sub>. Честа грешка е този един атом да се забрави."),
    M("Защо етанолът се смесва с вода и кипи по-високо от етана? Избери верните.", ["има водородни връзки", "има група OH", "той е метал", "той е йонен"], [0, 1],
      ["Групата OH образува водородни връзки.", "Етанолът не е йонен."],
      "Групата –OH образува водородни връзки с водата и между молекулите."),
    C("Как се нарича получаването на етанол от глюкоза с дрожди?", ["дестилация", "алкохолна ферментация", "полимеризация", "неутрализация"], 1,
      ["Процесът става в тестото и в гроздовата мъст.", "Дрождите „ферментират“ захарта."],
      "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub>. Дрождите правят това без кислород, за да получат енергия. Дестилацията само отделя вече готовия спирт.")
  ],
  generator: "chemFunctionalGroup"
};

FULL["chemistry.oxygen-organic.carbonyl"] = {
  lesson: [
    { type: "text", html: "<p>И алдехидите, и кетоните имат <b>карбонилна група</b> C=O.</p><ul><li><b>Алдехиди</b> – групата е в края: <b>–CHO</b>. Имената завършват на <b>-ал</b>: метанал HCHO (формалдехид), етанал CH<sub>3</sub>CHO.</li><li><b>Кетони</b> – групата е в средата: <b>R–CO–R′</b>. Имената завършват на <b>-он</b>: пропанон CH<sub>3</sub>COCH<sub>3</sub> (ацетон).</li></ul>" },
    { type: "text", html: "<p>Алдехидите лесно се окисляват до карбоксилни киселини. Затова дават <b>реакция на сребърно огледало</b> (с амонячен разтвор на Ag<sub>2</sub>O) и червена утайка Cu<sub>2</sub>O с Cu(OH)<sub>2</sub>. Кетоните не дават тези реакции.</p>" },
    { type: "example", html: "<p>Алкохол → алдехид → киселина: C<sub>2</sub>H<sub>5</sub>OH → CH<sub>3</sub>CHO → CH<sub>3</sub>COOH. Така виното на въздуха става на оцет.</p>" },
    { type: "tip", html: "<p>Ацетонът е разтворител (лакочистител). Разтворът на формалдехид (формалин) е отровен и се използва за консервиране.</p>" }
  ],
  exercises: [
    C("Към кой клас е CH<sub>3</sub>–CO–CH<sub>3</sub>?", ["алдехид", "кетон", "алкохол", "киселина"], 1,
      ["Групата C=O е в средата.", "Това е ацетонът."],
      "Групата C=O е между два въглеродни атома – това е признакът на кетоните. При алдехида тя е в края и има водород: –CHO. Веществото е пропанон, познато като ацетон."),
    C("Коя реакция разпознава алдехидите?", ["сребърно огледало", "обезцветяване на лакмус", "помътняване на варова вода", "син цвят с йод"], 0,
      ["Алдехидите лесно се окисляват.", "По стената на епруветката се отлага сребро."],
      "Алдехидът лесно се окислява до киселина и отнема кислорода от сребърния оксид Ag<sub>2</sub>O. Отделеното сребро полепва по стъклото като огледало. Йодът дава син цвят с нишесте, а варовата вода помътнява от CO<sub>2</sub>."),
    T("Какво е окончанието в имената на алдехидите? (напр. метан-…)", ["-ал", "ал"],
      ["Етанал, метанал.", "Две букви."],
      "Към името на алкана се добавя „-ал“: метан → метанал, етан → етанал. Не го бъркай с „-ол“ при алкохолите (етанол) и „-он“ при кетоните (пропанон)."),
    M("Кои вещества имат карбонилна група C=O? Избери всички.", ["етанал", "ацетон", "етанол", "метанал"], [0, 1, 3],
      ["Етанолът има група OH.", "Алдехидите и кетоните имат C=O."],
      "„-ал“ в етанал и метанал значи алдехид, а ацетонът е кетон – и двата класа имат C=O. „-ол“ в етанол показва група OH, при която кислородът е с единична връзка."),
    C("До какво се окислява етаналът?", ["етанол", "оцетна киселина", "етан", "етен"], 1,
      ["Алдехидът се окислява до киселина.", "CH<sub>3</sub>CHO → CH<sub>3</sub>COOH."],
      "2CH<sub>3</sub>CHO + O<sub>2</sub> → 2CH<sub>3</sub>COOH: групата –CHO приема кислород и става –COOH. Етанол се получава при обратното – присъединяване на водород."),
    C("За какво се използва ацетонът?", ["като разтворител", "като храна", "като гориво за коли", "като тор"], 0,
      ["Има го в лакочистителя.", "Лакът за нокти изчезва в него. Какво прави ацетонът с лака?"],
      "Той разтваря лакове, бои и мазнини и бързо се изпарява, без да остави следа. Затова се ползва в лакочистителя. Парите му са лесно запалими – дръж го далеч от огън."),
    T("Какво е окончанието в имената на кетоните? (напр. пропан-…)", ["-он", "он"],
      ["Сети се за името „ацетон“.", "Окончанието е последните две букви."],
      "Окончанието показва класа: -он е за кетон (пропанон, ацетон), -ал за алдехид (етанал), -ол за алкохол (етанол). Така по името разбираш каква е функционалната група."),
    C("Какво е формалинът?", ["разтвор на ацетон", "разтвор на формалдехид за консервиране", "вид оцет", "вид сапун"], 1,
      ["Формалдехидът е метанал.", "Разтворът му е отровен."],
      "Формалдехидът е метанал, HCHO. Той втвърдява белтъците и убива бактериите, затова биологичните препарати в него не се развалят. Отровен е и не се ползва за храна."),
    C("Към кой клас е CH<sub>3</sub>CHO?", ["кетон", "алкохол", "алдехид", "естер"], 2,
      ["Групата –CHO е в края на веригата.", "Името му е етанал."],
      "Групата –CHO е в края на веригата: въглеродът ѝ е с двойна връзка към O и с връзка към H. При кетона C=O е между два въглеродни атома, а алкохолът има –OH."),
    C("Какво дава алдехидът с Cu(OH)<sub>2</sub> при нагряване?", ["синя утайка", "бяла утайка", "нищо", "червена утайка Cu<sub>2</sub>O"], 3,
      ["Алдехидът се окислява, а медта се редуцира.", "Синият Cu(OH)<sub>2</sub> минава в меден(I) оксид. Какъв е цветът му?"],
      "Алдехидът се окислява до киселина, а синият Cu(OH)<sub>2</sub> се редуцира: валентността на медта пада от II на I. Cu<sub>2</sub>O е керемиденочервен и по него разпознаваме алдехида.")
  ]
};

FULL["chemistry.oxygen-organic.acids"] = {
  lesson: [
    { type: "text", html: "<p><b>Карбоксилните киселини</b> имат група <b>–COOH</b>. Монокарбоксилните имат една такава група: мравчена (метанова) HCOOH, <b>оцетна (етанова)</b> CH<sub>3</sub>COOH. Висши мастни киселини: палмитинова C<sub>15</sub>H<sub>31</sub>COOH, стеаринова C<sub>17</sub>H<sub>35</sub>COOH, олеинова C<sub>17</sub>H<sub>33</sub>COOH (ненаситена).</p>" },
    { type: "text", html: "<p>Те са <b>слаби киселини</b> – лакмусът почервенява. Реагират:</p><ul><li>с активни метали: 2CH<sub>3</sub>COOH + Mg → (CH<sub>3</sub>COO)<sub>2</sub>Mg + H<sub>2</sub>↑</li><li>с основи: CH<sub>3</sub>COOH + NaOH → CH<sub>3</sub>COONa + H<sub>2</sub>O</li><li>с карбонати: 2CH<sub>3</sub>COOH + Na<sub>2</sub>CO<sub>3</sub> → 2CH<sub>3</sub>COONa + H<sub>2</sub>O + CO<sub>2</sub>↑</li><li>с алкохоли – естерификация.</li></ul>" },
    { type: "example", html: "<p>Трапезният оцет е 6–9% разтвор на оцетна киселина. Когато поръсиш сода за хляб с оцет, тя кипи – отделя се CO<sub>2</sub>.</p>" },
    { type: "tip", html: "<p>Солите на оцетната киселина се наричат <b>ацетати</b> (етаноати): CH<sub>3</sub>COONa – натриев ацетат.</p>" }
  ],
  exercises: [
    C("Каква е функционалната група на карбоксилните киселини?", ["–OH", "–CHO", "–COOH", "–NH<sub>2</sub>"], 2,
      ["Карбоксилна = карбонилна + хидроксилна.", "C=O и OH на един въглерод."],
      "Името събира две групи: <b>карбо</b>нил C=O и хидро<b>ксил</b> OH на един и същи въглерод. Само –OH е на алкохолите, а –CHO – на алдехидите."),
    T("Как се нарича CH<sub>3</sub>COOH? (2 думи)", ["оцетна киселина", "етанова киселина"],
      ["Има я в оцета.", "„… киселина“"],
      "В молекулата има два въглеродни атома, както в етана, и група –COOH, оттам е името етанова. Обикновеният оцет е неин воден разтвор – 6–9%."),
    C("Какъв газ се отделя, когато оцет капне върху сода?", ["водород", "кислород", "въглероден диоксид", "хлор"], 2,
      ["Содата е карбонат (хидрогенкарбонат).", "Карбонат + киселина → сол + вода + ?"],
      "CH<sub>3</sub>COOH + NaHCO<sub>3</sub> → CH<sub>3</sub>COONa + H<sub>2</sub>O + CO<sub>2</sub>↑. Така по-силната киселина измества въглеродната, а тя се разпада на вода и газ. Водород се отделя с активни метали."),
    M("С кои вещества реагира оцетната киселина? Избери всички.", ["Mg", "NaOH", "Na<sub>2</sub>CO<sub>3</sub>", "Cu"], [0, 1, 2],
      ["Медта е след водорода в реда на активност.", "Три от тях реагират."],
      "Оцетната киселина е слаба, но реагира като другите киселини: с метал преди водорода (Mg), с основа (NaOH) и с карбонат, при което се отделя CO<sub>2</sub>. Медта е след водорода и не го измества."),
    C("Каква киселина е оцетната?", ["силна", "слаба", "неутрална", "не е киселина"], 1,
      ["Тя се разпада на йони само отчасти.", "Можем да я ядем в оцета."],
      "Във вода само малка част от молекулите ѝ се разпадат на йони: CH<sub>3</sub>COOH ⇌ H<sup>+</sup> + CH<sub>3</sub>COO<sup>−</sup>. Затова има малко H<sup>+</sup> и крушка в оцет свети слабо, а в HCl – ярко."),
    N("Колко въглеродни атома има в молекулата на стеариновата киселина C<sub>17</sub>H<sub>35</sub>COOH?", 18,
      ["17 в остатъка и още 1 в групата COOH.", "17 + 1 = ?"],
      "В остатъка C<sub>17</sub>H<sub>35</sub> са 17, а групата –COOH съдържа още един: 17 + 1 = 18. Лесно е да го пропуснеш, защото е написан отделно."),
    C("Каква е формулата на мравчената киселина?", ["HCOOH", "CH<sub>3</sub>COOH", "HCHO", "CH<sub>3</sub>OH"], 0,
      ["Тя е най-простата карбоксилна киселина.", "Има само един въглероден атом."],
      "Тя има един-единствен въглероден атом и той е в групата –COOH. CH<sub>3</sub>COOH е с два въглерода – оцетната. HCHO е алдехид, а CH<sub>3</sub>OH – алкохол."),
    T("Как се наричат солите на оцетната киселина? (1 дума)", ["ацетати", "ацетат", "етаноати", "етаноат"],
      ["CH<sub>3</sub>COONa е натриев ….", "Латинското име на оцета е acetum."],
      "Името идва от латинското acetum – оцет. Водородът от –COOH е заменен с метал, например CH<sub>3</sub>COONa е натриев ацетат. По системното име етанова киселина са и етаноати."),
    C("Коя от тези киселини е ненаситена?", ["стеаринова", "олеинова", "палмитинова", "оцетна"], 1,
      ["Ненаситената има двойна връзка C=C.", "Сравни C<sub>17</sub>H<sub>35</sub>COOH и C<sub>17</sub>H<sub>33</sub>COOH."],
      "Олеиновата киселина е ненаситена: има 2 водорода по-малко от стеариновата."),
    C("Какъв цвят става лакмусът в оцет?", ["син", "виолетов", "червен", "малинов"], 2,
      ["Оцетът съдържа киселина.", "В основа лакмусът е син. А в обратната среда?"],
      "Оцетната киселина дава в разтвора йони H<sup>+</sup>, а те оцветяват лакмуса в червено. Виолетов е той в неутрална среда, а син – в основна. Малинов става фенолфталеинът в основа.")
  ]
};

FULL["chemistry.oxygen-organic.esters"] = {
  lesson: [
    { type: "text", html: "<p><b>Естерификация</b> – реакция между киселина и алкохол. Получават се естер и вода. Реакцията е обратима и се ускорява от концентрирана H<sub>2</sub>SO<sub>4</sub>:</p><p>CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O</p><p>Получава се етилацетат (етилов етаноат).</p>" },
    { type: "text", html: "<p>Естерите имат групата <b>–COO–</b> между два въглеводородни остатъка. Нисшите естери са летливи течности с <b>приятен плодов мирис</b> – те дават аромата на плодовете и цветята. Използват се за есенции и като разтворители.</p>" },
    { type: "example", html: "<p>Обратната реакция – разлагането на естер с вода – се нарича <b>хидролиза</b>. С основа (NaOH) тя върви докрай.</p>" },
    { type: "tip", html: "<p>Името на естера: първо остатъкът на алкохола, после на киселината: етил + ацетат = етилацетат.</p>" }
  ],
  exercises: [
    C("Кои вещества реагират при естерификация?", ["киселина и основа", "киселина и алкохол", "алкохол и активен метал", "алкен и вода"], 1,
      ["Етиловият естер на оцетната киселина се получава от нея и от етанол.", "Отделя се вода."],
      "RCOOH + R′OH ⇌ RCOOR′ + H<sub>2</sub>O: групите –COOH и –OH се свързват и се отделя вода. Киселина с основа дава сол, а алкен с вода – алкохол."),
    C("Какъв мирис имат много естери?", ["на развалени яйца", "плодов", "на амоняк", "нямат мирис"], 1,
      ["Есенциите в сладкарството са естери. Какъв аромат имат?", "Помисли за бонбони с вкус на ананас, банан и круша."],
      "Ароматът на банан, круша и ананас се дължи главно на естери, затова ги слагат в бонбони и парфюми. На развалени яйца мирише H<sub>2</sub>S, а на амоняк – NH<sub>3</sub>."),
    T("Освен естер, какво още се получава при естерификация? (1 дума)", ["вода", "H2O", "Н2О"],
      ["Киселината дава OH, алкохолът – H.", "Събери H и OH. Коя позната течност се получава?"],
      "От киселината се отделя OH, от алкохола – H, и двете се свързват в H<sub>2</sub>O. Затова се добавя концентрирана H<sub>2</sub>SO<sub>4</sub>: тя ускорява реакцията и свързва водата, та да се получи повече естер."),
    C("Какъв катализатор се използва при естерификацията?", ["концентрирана H<sub>2</sub>SO<sub>4</sub>", "NaOH", "MnO<sub>2</sub>", "желязо"], 0,
      ["Киселинен катализатор, който поема и вода.", "Тя е и в акумулаторите на колите."],
      "Естерификацията е обратима: киселина + алкохол ⇌ естер + вода. Концентрираната H<sub>2</sub>SO<sub>4</sub> я ускорява и поглъща водата, затова се получава повече естер. NaOH прави обратното – разлага естера."),
    M("Кои твърдения за естерификацията са верни? Избери всички.", ["обратима е", "получава се естер и вода", "участва алкохол", "получава се сол"], [0, 1, 2],
      ["Сол се получава при неутрализация.", "Три от твърденията са верни."],
      "CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH ⇌ CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O. Двойната стрелка показва, че е обратима. Сол се получава, когато киселината реагира с основа, а не с алкохол."),
    T("Как се нарича разлагането на естер с вода? (1 дума)", ["хидролиза"],
      ["Първата част на думата значи „вода“, втората – „разлагане“.", "Започва с „хидр…“."],
      "„Хидро“ е вода, „лиза“ – разлагане. Това е обратната на естерификацията: естер + вода ⇌ киселина + алкохол. С NaOH вместо вода върви докрай, защото киселината се превръща в сол."),
    T("Как се казва естерът от оцетна киселина и метанол? (1 дума)", ["метилацетат", "метилетаноат"],
      ["Първо остатъкът на алкохола, после на киселината.", "Остатъкът на метанола е метил. А как се наричат солите на оцетната киселина?"],
      "Първо се казва остатъкът на алкохола: метанол → метил. После солта на киселината: оцетна → ацетат. Формулата е CH<sub>3</sub>COOCH<sub>3</sub>. С етанол щеше да е етилацетат."),
    C("Каква е групата на естерите?", ["–OH", "–CHO", "–NH<sub>2</sub>", "–COO–"], 3,
      ["Тя е между два въглеводородни остатъка.", "Има два атома кислород."],
      "В –COO– единият кислород е с двойна връзка, а другият свързва въглерода с остатъка на алкохола. В –COOH на това място стои водород – това е киселина, а не естер."),
    C("За какво се използват нисшите естери?", ["за есенции и като разтворители", "като гориво за самолети и кораби", "като торове", "като лекарство срещу вируси"], 0,
      ["Имат приятен плодов мирис.", "Слагат се в сладкиши и парфюми."],
      "Те са летливи и миришат приятно на плодове, затова ароматизират сладкиши и парфюми. Разтварят лакове и лепила, защото са слабо полярни. За торове трябват азот, фосфор или калий, а в естера ги няма."),
    N("Колко въглеродни атома има в етилацетата CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub>?", 4,
      ["Преброй C в CH<sub>3</sub>COO и в C<sub>2</sub>H<sub>5</sub>.", "2 + 2 = ?"],
      "2 от киселината + 2 от етанола = 4 въглеродни атома.")
  ]
};

FULL["chemistry.oxygen-organic.fats"] = {
  lesson: [
    { type: "text", html: "<p><b>Мазнините</b> са естери на тривалентния алкохол <b>глицерол</b> и <b>висши мастни киселини</b> (триглицериди).</p><ul><li><b>Твърдите</b> (животински: масло, свинска мас) съдържат главно наситени киселини – палмитинова, стеаринова.</li><li><b>Течните</b> – <b>масла</b> (растителни: слънчогледово, зехтин) съдържат ненаситени киселини – олеинова.</li></ul>" },
    { type: "text", html: "<p>Мазнините не се разтварят във вода (по-леки са и плуват), но се разтварят в бензин. При <b>хидрогениране</b> (присъединяване на водород) течните масла стават твърди – така се прави маргарин. При хидролиза с NaOH се получават глицерол и сапун.</p>" },
    { type: "example", html: "<p>1 g мазнина дава около 37 kJ енергия – двойно повече от 1 g захар или белтък (около 17 kJ).</p>" },
    { type: "tip", html: "<p>Мазнините на въздуха гранясват – окисляват се и придобиват неприятен вкус. Пазим ги на тъмно и хладно.</p>" }
  ],
  exercises: [
    C("Естери на кой алкохол са мазнините?", ["етанол", "метанол", "глицерол", "пропанол"], 2,
      ["Алкохолът има три групи OH.", "Свързва три мастни киселини."],
      "Глицеролът има три групи –OH и всяка се свързва с по една мастна киселина – така се получава триглицерид. Етанолът, метанолът и пропанолът имат само по една –OH."),
    C("Защо растителните масла са течни?", ["съдържат ненаситени мастни киселини", "съдържат вода", "са смес със спирт", "са горещи"], 0,
      ["Двойните връзки пречат на плътното подреждане.", "Олеиновата киселина е ненаситена."],
      "Двойната връзка огъва веригата и молекулите не могат да се подредят плътно. Привличат се по-слабо и остават течни. Наситените вериги са прави, подреждат се плътно и мазнината е твърда."),
    T("Как се нарича превръщането на течно масло в твърда мазнина с водород? (1 дума)", ["хидрогениране", "хидрогенизация"],
      ["Присъединяване на водород.", "Латинското име на водорода е hydrogenium."],
      "Водородът (hydrogenium) се присъединява към двойните връзки и ненаситените киселини стават наситени. Правите вериги се подреждат плътно и мазнината се втвърдява."),
    M("Кои твърдения за мазнините са верни? Избери всички.", ["не се разтварят във вода", "разтварят се в бензин", "дават около 37 kJ/g", "са соли"], [0, 1, 2],
      ["Мазнините са естери, не соли.", "Три твърдения са верни."],
      "Дългите вериги са неполярни: водата не ги разтваря, а неполярният бензин – да. 37 kJ/g са над два пъти повече от захарта (17 kJ/g). Мазнините са естери на глицерола, а соли са сапуните."),
    N("Колко остатъка от мастни киселини има в една молекула мазнина (триглицерид)?", 3,
      ["Глицеролът има три групи OH.", "„Три-глицерид“."],
      "Глицеролът има три групи –OH и към всяка е свързан по един киселинен остатък. „Три“ в „триглицерид“ казва точно това."),
    C("Какво се получава при хидролиза на мазнина с NaOH?", ["глицерол и сапун", "етанол и оцет", "захар и вода", "въглероден диоксид"], 0,
      ["Солите на мастните киселини са сапуни.", "Освобождава се и алкохолът."],
      "Връзките в естера се разкъсват: алкохолът глицерол се освобождава, а мастните киселини с NaOH стават натриеви соли – сапун. Процесът се нарича осапуняване."),
    C("Кои мазнини са твърди при стайна температура?", ["слънчогледовото олио", "животинските (масло, свинска мас)", "зехтинът", "всички растителни масла"], 1,
      ["Твърдите съдържат главно наситени киселини.", "Олиото стои течно в кухнята. А кое режеш с нож?"],
      "В тях преобладават наситени киселини с прави вериги, които се подреждат плътно. В зехтина и олиото има много ненаситени с огънати вериги – затова са течни."),
    C("Как се прави маргаринът?", ["чрез хидролиза на захар", "чрез горене на мазнина", "чрез хидрогениране на растителни масла", "чрез естерификация на оцет"], 2,
      ["Течното масло трябва да стане твърдо.", "Присъединява се водород."],
      "Маслото съдържа двойни връзки. Водород, пропуснат през него с катализатор никел, се присъединява към тях и мазнината става твърда. Хидролизата и горенето биха я разградили."),
    N("Колко kJ енергия дават около 5 g мазнина, ако 1 g дава 37 kJ?", 185,
      ["Умножи масата по енергията за 1 g.", "5 · 37 = ?"],
      "5 · 37 = 185 kJ.", "kJ"),
    C("Защо мазнините гранясват на въздуха?", ["замръзват", "изпаряват се", "разтварят се във вода", "окисляват се"], 3,
      ["Във въздуха има кислород.", "Затова ги пазим на тъмно и хладно."],
      "Кислородът от въздуха разкъсва веригите при двойните връзки и се получават вещества с неприятна миризма. Топлината и светлината ускоряват това, затова мазнините се пазят на тъмно и хладно.")
  ]
};

FULL["chemistry.oxygen-organic.soaps"] = {
  lesson: [
    { type: "text", html: "<p><b>Сапуните</b> са натриеви или калиеви соли на висшите мастни киселини, напр. C<sub>17</sub>H<sub>35</sub>COONa (натриев стеарат). Натриевите сапуни са твърди, калиевите – течни. Получават се при <b>осапуняване</b>: мазнина + NaOH → глицерол + сапун.</p>" },
    { type: "text", html: "<p>Частицата на сапуна има:</p><ul><li><b>хидрофилна „глава“</b> –COO<sup>−</sup> – привлича се от водата;</li><li><b>хидрофобна „опашка“</b> – дълга въглеводородна верига, разтваря се в мазнината.</li></ul><p>Опашките влизат в капката мазнина, главите остават към водата. Мазнината се откъсва на малки капчици и се отмива.</p>" },
    { type: "example", html: "<p>В твърда вода сапунът пени слабо: йоните Ca<sup>2+</sup> и Mg<sup>2+</sup> дават с него неразтворими соли (бели люспи). Синтетичните миещи средства работят и в твърда вода.</p>" },
    { type: "tip", html: "<p>Избирай препарати, които се разграждат в природата, и не прекалявай с количеството.</p>" }
  ],
  exercises: [
    C("Какво е сапунът по химичния си състав?", ["естер на глицерол с висши мастни киселини (мазнина)", "натриева или калиева сол на висша мастна киселина", "алкохол", "белтък"], 1,
      ["Получава се от мазнина и основа.", "C<sub>17</sub>H<sub>35</sub>COONa."],
      "При осапуняването водородът от –COOH на мастната киселина се заменя с Na или K: C<sub>17</sub>H<sub>35</sub>COONa. Естерът на глицерола е мазнината – от нея се прави сапунът."),
    C("Коя част на сапунената частица се свързва с мазнината?", ["хидрофилната натриева или калиева глава", "хидрофобната въглеводородна опашка", "натриевият йон", "никоя"], 1,
      ["„Подобното разтваря подобно“.", "Мазнината е неполярна – като дългата верига."],
      "„Подобното разтваря подобно“: мазнината и дългата верига са неполярни, затова опашката влиза в капката. Главата –COO<sup>−</sup> е заредена, остава към водата и така мръсотията се отмива."),
    T("Как се нарича получаването на сапун от мазнина и основа? (1 дума)", ["осапуняване"],
      ["Думата идва от „сапун“.", "Добави представка „о-“ и наставка „-яване“."],
      "Мазнина + 3NaOH → глицерол + 3 молекули сапун. Името идва от продукта. По вид реакцията е хидролиза на естер в основна среда."),
    C("Защо сапунът пени слабо в твърда вода?", ["Ca<sup>2+</sup> и Mg<sup>2+</sup> дават с него неразтворими соли", "студената вода свива сапунените частици", "в нея има захар", "сапунът се изпарява от твърдата вода много бързо"], 0,
      ["Твърдостта е от калциеви и магнезиеви соли.", "Те „утаяват“ сапуна."],
      "Калциевите и магнезиевите йони образуват неразтворими соли със сапуна."),
    M("Кои сапуни са твърди и кои течни? Избери верните твърдения.", ["натриевите са твърди", "калиевите са течни", "натриевите са течни", "калиевите са газове"], [0, 1],
      ["Твърдият сапун за ръце е натриев.", "Течният – калиев."],
      "И двата вида са соли на едни и същи киселини, но металът променя свойствата: с NaOH се прави калъпът сапун, а с KOH – течният. Газове не може да са, защото солите не са летливи."),
    N("Колко въглеродни атома има в натриевия стеарат C<sub>17</sub>H<sub>35</sub>COONa?", 18,
      ["17 в остатъка + 1 в групата COO.", "17 + 1."],
      "В остатъка C<sub>17</sub>H<sub>35</sub> са 17, а групата –COO<sup>−</sup> съдържа още един: 17 + 1 = 18. Натрият е заменил само водорода на стеариновата киселина, въглеродите са същите."),
    C("Какво значи „хидрофилен“?", ["привлича се от водата", "страхува се от светлина", "разтваря се в мазнина", "гори лесно"], 0,
      ["„Хидро“ – вода, „фил“ – обичам.", "Главата на сапуна е такава."],
      "„Хидро“ е вода, а „фил“ – обичащ. При сапуна хидрофилната „глава“ се обръща към водата, а хидрофобната „опашка“ влиза в мазнината. Така мръсотията се отмива."),
    T("Освен сапун, какво още се получава при осапуняване на мазнина? (1 дума)", ["глицерол", "глицерин"],
      ["Мазнините са естери на един тривалентен алкохол.", "Алкохолът се освобождава."],
      "Мазнината е естер на този алкохол с три мастни киселини. Основата взема киселините и ги прави на сапун, а алкохолът с трите групи –OH остава свободен. Ползва се в кремове."),
    C("Какво прави сапунът с капката мазнина?", ["разтваря я напълно до отделни молекули глицерол", "разделя я на малки капчици, които водата отмива", "замразява я", "превръща я в захар"], 1,
      ["Опашките влизат в мазнината, главите са към водата.", "Голямата капка се разпада."],
      "Сапунът разделя мазнината на малки капчици, обвити от главите – водата ги отмива."),
    C("Защо синтетичните миещи средства са удобни при твърда вода?", ["съдържат захар", "правят водата мека завинаги", "работят и в нея", "нямат опашка"], 2,
      ["Сапунът дава люспи с Ca<sup>2+</sup> и Mg<sup>2+</sup>.", "Синтетичните не дават такива люспи."],
      "Обикновеният сапун дава с Ca<sup>2+</sup> и Mg<sup>2+</sup> неразтворими бели люспи и се губи. Солите на синтетичните препарати с тези йони са разтворими. Водата обаче си остава твърда.")
  ]
};

  /* ===== full-g10b.js ===== */
/* ---------- 10. клас: биомолекули, органични реакции, полимери, общество ---------- */

/* алкохолна ферментация и фотосинтеза: C6H12O6 → 2C2H5OH + 2CO2 */
G("chemFermentation", function (rng) {
  var k = pick(rng, [0.5, 1, 1.5, 2, 2.5, 3, 4, 5]), mg = round(k * 180, 3), v = ri(rng, 0, 2);
  var ar = " " + arList(["C6H12O6", "C2H5OH"]) + ".", eq = "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub>";
  var h1 = "M(C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>) = 180 g/mol; n = " + fmt(mg) + " : 180 = " + fmt(k) + " mol.";
  if (v === 0) {
    var me = round(2 * k * 46, 3);
    return num("При ферментация " + eq + " се разграждат " + fmt(mg) + " g глюкоза. Колко грама етанол се получават?" + ar, me,
      [h1, "От 1 mol глюкоза се получават 2 mol етанол; M(C<sub>2</sub>H<sub>5</sub>OH) = 46 g/mol."],
      h1 + " n(етанол) = 2 · " + fmt(k) + " = " + fmt(2 * k) + " mol; m = " + fmt(2 * k) + " · 46 = " + fmt(me) + " g.", "g", 0.05);
  }
  if (v === 1) {
    var V = round(2 * k * 22.4, 3);
    return num("При ферментация " + eq + " се разграждат " + fmt(mg) + " g глюкоза. Какъв обем CO<sub>2</sub> се отделя (при нормални условия)?" + ar, V,
      [h1, "От 1 mol глюкоза се получават 2 mol CO<sub>2</sub>; 1 mol газ заема 22,4 l."],
      h1 + " n(CO<sub>2</sub>) = " + fmt(2 * k) + " mol; V = " + fmt(2 * k) + " · 22,4 = " + fmt(V) + " l.", "l", 0.05);
  }
  var Vc = round(6 * k * 22.4, 3);
  return num("Фотосинтеза: 6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>. Колко литра CO<sub>2</sub> (при нормални условия) са нужни за " + fmt(mg) + " g глюкоза?" + ar, Vc,
    [h1, "За 1 mol глюкоза трябват 6 mol CO<sub>2</sub>; 1 mol газ заема 22,4 l."],
    h1 + " n(CO<sub>2</sub>) = 6 · " + fmt(k) + " = " + fmt(6 * k) + " mol; V = " + fmt(6 * k) + " · 22,4 = " + fmt(Vc) + " l.", "l", 0.05);
});

/* мономер ↔ полимер */
var POLYM = [
  ["етен", "CH2=CH2", "полиетилен"],
  ["пропен", "CH2=CH–CH3", "полипропилен"],
  ["винилхлорид", "CH2=CHCl", "поливинилхлорид (PVC)"],
  ["стирен", "CH2=CH–C6H5", "полистирен"],
  ["тетрафлуороетен", "CF2=CF2", "тефлон"]
];
G("chemPolymer", function (rng) {
  var i = ri(rng, 0, POLYM.length - 1), p = POLYM[i];
  if (rng() < 0.5) {
    return { type: "choice", prompt: "Кой полимер се получава при полимеризация на " + p[0] + " " + fgHtml(p[1]) + "?",
      choices: POLYM.map(function (x) { return x[2]; }), answer: i,
      hints: ["Името на полимера е „поли-“ + името на мономера.", p[2] === "тефлон" ? "Този полимер е изключението: с него покриват тигани, за да не загаря." : "Тефлонът се получава от CF<sub>2</sub>=CF<sub>2</sub>."],
      explanation: "Много молекули " + p[0] + " се свързват в дълга верига: " + p[2] + "." };
  }
  return { type: "choice", prompt: "От кой мономер се получава " + p[2] + "?",
    choices: POLYM.map(function (x) { return x[0] + " " + fgHtml(x[1]); }), answer: i,
    hints: ["Мономерът има двойна връзка C=C.", p[2] === "тефлон" ? "Тефлонът съдържа флуор. В коя формула има флуор?" : "Махни „поли-“ от името."],
    explanation: p[2].charAt(0).toUpperCase() + p[2].slice(1) + (p[2] === "тефлон" ? "ът" : "") + " се получава от " + p[0] + " " + fgHtml(p[1]) + "." };
});

FULL["chemistry.biomolecules.carbohydrates"] = {
  lesson: [
    { type: "text", html: "<p><b>Въглехидратите</b> са изградени от C, H и O. Растенията ги образуват при фотосинтеза: 6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>.</p><ul><li><b>Монозахариди</b>: глюкоза и фруктоза C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> (изомери).</li><li><b>Дизахариди</b>: захароза C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> (глюкоза + фруктоза).</li><li><b>Полизахариди</b>: нишесте и целулоза (C<sub>6</sub>H<sub>10</sub>O<sub>5</sub>)<sub>n</sub>.</li></ul>" },
    { type: "text", html: "<p>Глюкозата има алдехидна група и дава сребърно огледало. Нишестето с йод се оцветява в <b>синьо-виолетово</b>. При хидролиза полизахаридите и захарозата се разграждат до монозахариди.</p>" },
    { type: "example", html: "<p>Ферментация: C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub>. От 180 g глюкоза (1 mol) се получават 2 mol етанол = 92 g.</p>" },
    { type: "tip", html: "<p>Целулозата изгражда стените на растителните клетки. Човек не може да я смели, но тя е полезна като фибри.</p>" }
  ],
  exercises: [
    C("Каква е формулата на глюкозата?", ["C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>", "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>", "C<sub>2</sub>H<sub>5</sub>OH", "CH<sub>4</sub>"], 1,
      ["Монозахарид с 6 въглеродни атома.", "Получава се при фотосинтеза."],
      "Глюкозата е монозахарид с 6 въглеродни атома. C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> е захарозата, C<sub>2</sub>H<sub>5</sub>OH – етанолът, а CH<sub>4</sub> – метанът. Същата формула има и фруктозата, но строежът ѝ е друг."),
    C("С какво се доказва нишестето?", ["с йод – синьо-виолетов цвят", "с лакмус – червен цвят", "с варова вода", "с фенолфталеин"], 0,
      ["Капни йодна тинктура върху картоф.", "Цветът е син."],
      "Молекулите на йода влизат в спиралите на нишестето и цветът става синьо-виолетов. Опитай с картоф или хляб. Лакмусът и фенолфталеинът показват средата, а варовата вода – CO<sub>2</sub>."),
    M("Кои вещества са полизахариди? Избери всички.", ["нишесте", "целулоза", "глюкоза", "захароза"], [0, 1],
      ["Глюкозата е монозахарид, захарозата – дизахарид.", "Полизахаридите са (C<sub>6</sub>H<sub>10</sub>O<sub>5</sub>)<sub>n</sub>."],
      "И двете са дълги вериги от стотици и хиляди глюкозни звена: (C<sub>6</sub>H<sub>10</sub>O<sub>5</sub>)<sub>n</sub>. Глюкозата е само едно звено, а захарозата – две."),
    C("От кои монозахариди е изградена захарозата?", ["глюкоза и глюкоза", "глюкоза и фруктоза", "само фруктоза", "нишесте и целулоза"], 1,
      ["Обикновената захар е дизахарид.", "Два различни монозахарида."],
      "C<sub>12</sub>H<sub>22</sub>O<sub>11</sub> + H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>: при хидролиза се получават две захари с еднаква формула, но различен строеж. От две глюкози е малтозата."),
    N("Колко грама етанол се получават при ферментация на 360 g глюкоза? (M(глюкоза) = 180 g/mol, M(етанол) = 46 g/mol)", 184,
      ["360 : 180 = 2 mol глюкоза → 4 mol етанол.", "4 · 46 = ?"],
      "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> → 2C<sub>2</sub>H<sub>5</sub>OH + 2CO<sub>2</sub>: от 1 mol глюкоза стават 2 mol етанол. Имаш 360 : 180 = 2 mol глюкоза, значи 4 mol етанол и m = 4 · 46 = 184 g.", "g"),
    T("Как се нарича процесът, при който растенията образуват глюкоза от CO<sub>2</sub> и вода? (1 дума)", ["фотосинтеза"],
      ["Става на светлина.", "„фото-“ светлина."],
      "6CO<sub>2</sub> + 6H<sub>2</sub>O → C<sub>6</sub>H<sub>12</sub>O<sub>6</sub> + 6O<sub>2</sub>. Хлорофилът поглъща светлина („фото“) и с нея се прави („синтеза“) сложно вещество от прости.")
  ],
  generator: "chemFermentation"
};

FULL["chemistry.biomolecules.amino-acids"] = {
  lesson: [
    { type: "text", html: "<p><b>Аминокиселините</b> имат две функционални групи: <b>аминогрупа –NH<sub>2</sub></b> (основна) и <b>карбоксилна група –COOH</b> (киселинна). Най-простата е глицин: H<sub>2</sub>N–CH<sub>2</sub>–COOH.</p>" },
    { type: "text", html: "<p>Затова аминокиселините са <b>амфотерни</b> – реагират и с киселини, и с основи. Две аминокиселини се свързват с <b>пептидна връзка</b> –CO–NH–, като се отделя вода. Така се образуват пептиди и белтъци.</p>" },
    { type: "example", html: "<p>Белтъците в организма са изградени от 20 вида аминокиселини. Някои от тях организмът не може да синтезира – те са <b>незаменими</b> и трябва да идват с храната.</p>" },
    { type: "tip", html: "<p>Запомни: аминогрупа + киселинна група = аминокиселина.</p>" }
  ],
  exercises: [
    M("Кои функционални групи има всяка аминокиселина? Избери всички.", ["–NH<sub>2</sub>", "–COOH", "–CHO", "C=C"], [0, 1],
      ["Името казва: „амино-“ и „киселина“.", "Две групи."],
      "Името ги издава: „амино“ е групата –NH<sub>2</sub>, а „киселина“ – карбоксилната –COOH. Чрез тях аминокиселините се свързват в белтък. Групата –CHO е на алдехидите, а C=C – на алкените."),
    C("Как се нарича връзката между две аминокиселини в белтъка?", ["йонна", "пептидна", "водородна", "естерна"], 1,
      ["–CO–NH–", "Късите вериги от аминокиселини носят сходно име."],
      "Групата –COOH на едната аминокиселина и –NH<sub>2</sub> на другата се свързват в –CO–NH–. Естерната връзка –CO–O– е при мазнините. Водородните връзки само държат формата на веригата."),
    C("Защо аминокиселините са амфотерни?", ["имат и основна, и киселинна група", "разтварят се във вода", "съдържат метал", "горят"], 0,
      ["–NH<sub>2</sub> е основна, –COOH е киселинна.", "Реагират и с киселини, и с основи."],
      "Амфотерно е вещество, което реагира и с киселини, и с основи. Групата –NH<sub>2</sub> е основна и се свързва с киселини, а –COOH е киселинна и реагира с основи. Разтворимостта във вода няма връзка с това."),
    T("Как се нарича най-простата аминокиселина H<sub>2</sub>N–CH<sub>2</sub>–COOH? (1 дума)", ["глицин"],
      ["Започва с „гли…“.", "Има сладък вкус."],
      "Най-проста е, защото между двете групи има само –CH<sub>2</sub>–, без страничен остатък. Името идва от гръцката дума за „сладък“ – веществото има сладък вкус."),
    C("Какво се отделя при образуване на пептидна връзка?", ["вода", "водород", "въглероден диоксид", "амоняк"], 0,
      ["OH от –COOH и H от –NH<sub>2</sub>.", "Събери ги: O и общо два атома H."],
      "От –COOH се отделя OH, от –NH<sub>2</sub> – H, и заедно дават H<sub>2</sub>O. При храносмилането е обратното: водата се присъединява и връзката се разкъсва (хидролиза)."),
    C("Какви са незаменимите аминокиселини?", ["организмът не може да ги синтезира и ги приема с храната", "те са отровни", "не влизат в белтъците", "те са въглехидрати"], 0,
      ["„Незаменими“ – нищо не може да ги замени.", "Трябва да ги ядем."],
      "Те влизат в белтъците ни като другите, но клетките ни не могат да ги направят. Затова трябва да ги има в храната – например в яйца, мляко, месо и бобови."),
    N("От колко вида аминокиселини са изградени белтъците в организма?", 20,
      ["Числото е кръгло.", "Между 10 и 30."],
      "Аминокиселини в природата има много повече, но генетичният код използва само 20 вида. Белтъците се различават по броя и реда им във веригата."),
    C("Коя група придава основни свойства на аминокиселината?", ["–COOH", "–OH", "–CH<sub>3</sub>", "–NH<sub>2</sub>"], 3,
      ["„Амино-“ идва от амоняк.", "Амонякът е основа."],
      "Групата –NH<sub>2</sub> идва от амоняка NH<sub>3</sub> и като него приема йон H<sup>+</sup> – така действа една основа. Групата –COOH прави обратното: отдава H<sup>+</sup> и е киселинна."),
    T("Как се наричат съединенията от няколко аминокиселини, свързани с пептидни връзки? (1 дума)", ["пептиди", "пептид", "полипептиди", "полипептид"],
      ["Името идва от връзката.", "Пептидна връзка → …"],
      "При две аминокиселини имаме дипептид, при три – трипептид, при много – полипептид. Белтъкът е дълга верига, нагъната в определена форма."),
    C("Коя е пептидната връзка?", ["–CO–NH–", "–COO–", "–O–", "C=C"], 0,
      ["Тя свързва –COOH на едната и –NH<sub>2</sub> на другата аминокиселина.", "Съдържа C, O, N и H."],
      "Получава се от –COOH и –NH<sub>2</sub> след отделяне на вода, затова в нея има и C=O, и NH. –COO– е групата на естерите, –O– свързва захарите, а C=C е двойната връзка на алкените.")
  ]
};

FULL["chemistry.biomolecules.proteins"] = {
  lesson: [
    { type: "text", html: "<p><b>Белтъците</b> (протеините) са полимери от аминокиселини, свързани с пептидни връзки. Веригата се нагъва в определена пространствена форма. От нея зависи функцията на белтъка.</p>" },
    { type: "text", html: "<ul><li><b>Денатурация</b> – разрушаване на пространствената форма при нагряване, от киселини, основи, соли на тежки метали, алкохол. Пример: сварено яйце.</li><li><b>Хидролиза</b> – разграждане до аминокиселини (при храносмилането).</li></ul>" },
    { type: "example", html: "<p>Доказване на белтък:</p><ul><li><b>биуретова реакция</b> – с CuSO<sub>4</sub> в основна среда се появява <b>виолетов</b> цвят;</li><li><b>ксантопротеинова реакция</b> – с концентрирана HNO<sub>3</sub> се появява <b>жълт</b> цвят.</li></ul>" },
    { type: "tip", html: "<p>Солите на тежките метали (олово, живак) са отровни, защото денатурират белтъците. При съмнение за отравяне веднага кажи на възрастен и се обади на 112. Не се лекувай сам.</p>" }
  ],
  exercises: [
    C("От какво са изградени белтъците?", ["глюкоза", "аминокиселини", "мастни киселини", "нуклеотиди"], 1,
      ["Свързани са с пептидни връзки.", "Мономерите имат –NH<sub>2</sub> и –COOH."],
      "Те имат две групи: –NH<sub>2</sub> и –COOH, затова могат да се свързват от двете страни в дълга верига. Глюкозата изгражда полизахариди, мастните киселини – мазнини, нуклеотидите – ДНК."),
    T("Как се нарича разрушаването на формата на белтъка при нагряване? (1 дума)", ["денатурация"],
      ["Става при варене на яйце.", "Започва с „ден…“."],
      "Топлината разкъсва слабите връзки, които държат веригата нагъната, и формата се губи. Пептидните връзки остават цели – по това се различава от хидролизата."),
    C("Какъв цвят дава белтъкът с CuSO<sub>4</sub> в основна среда (биуретова реакция)?", ["син", "жълт", "виолетов", "червен"], 2,
      ["Не е жълт – той е при HNO<sub>3</sub>.", "Разтворът на CuSO<sub>4</sub> е син, но с белтъка цветът се променя. Не е и червен."],
      "Йоните Cu<sup>2+</sup> се свързват с пептидните връзки и цветът се променя от син на виолетов. Така се доказват белтъци. Жълт цвят се получава с концентрирана HNO<sub>3</sub>."),
    M("Кои фактори предизвикват денатурация? Избери всички.", ["нагряване", "соли на тежки метали", "концентрирани киселини", "студена вода"], [0, 1, 2],
      ["Студената вода не разрушава белтъка.", "Три фактора."],
      "И трите разкъсват слабите връзки, които държат формата на белтъка. Затова оловото и живакът са отровни, а киселината в стомаха помага за смилането на месото. Студената вода не ги разкъсва."),
    C("Какво се получава при пълна хидролиза на белтък?", ["глюкоза", "аминокиселини", "глицерол", "етанол"], 1,
      ["Хидролизата къса пептидните връзки.", "Остават мономерите."],
      "Водата разкъсва пептидните връзки –CO–NH– и остават отделните градивни единици с –NH<sub>2</sub> и –COOH. Глюкоза се получава от нишесте, а глицерол – от мазнини."),
    C("Какъв цвят дава белтъкът с концентрирана HNO<sub>3</sub>?", ["жълт", "син", "зелен", "черен"], 0,
      ["Реакцията се нарича ксантопротеинова. Помисли какво става с кожата при капка азотна киселина.", "Кожата става с цвета на лимон."],
      "Реакцията се нарича ксантопротеинова: на гръцки „ксантос“ значи жълт. Затова и кожата пожълтява от капка азотна киселина – в нея има белтъци. Виолетовият цвят е от биуретовата реакция."),
    C("Какво става с белтъка на яйцето при варене?", ["става захар", "денатурира", "изпарява се", "става мазнина"], 1,
      ["Нагряването разрушава формата на белтъка.", "Прозрачният белтък побелява и се втвърдява."],
      "Веригите се разгъват от топлината и се заплитат една в друга, затова прозрачният белтък побелява и се втвърдява. Веществото си остава белтък – не става нито захар, нито мазнина."),
    C("Защо солите на тежките метали са отровни?", ["дават енергия", "са витамини", "денатурират белтъците", "разтварят мазнините"], 2,
      ["Белтъците работят само с правилната си форма.", "Тежките метали я разрушават."],
      "Солите на тежките метали денатурират белтъците и те спират да работят."),
    M("С кои реакции се доказва белтък? Избери всички.", ["биуретова", "ксантопротеинова", "сребърно огледало", "помътняване на варова вода"], [0, 1],
      ["Едната дава виолетов цвят, другата – жълт.", "Сребърното огледало е за алдехиди."],
      "Първата дава виолетов цвят с CuSO<sub>4</sub> в основна среда, втората – жълт с концентрирана HNO<sub>3</sub>. Сребърното огледало доказва алдехидна група, а варовата вода – CO<sub>2</sub>."),
    C("Какво трябва да направиш при съмнение за отравяне?", ["да пиеш вода и да чакаш", "да не казваш на никого", "да се лекуваш сам", "да кажеш на възрастен и да звъннеш на 112"], 3,
      ["Отравянето е спешен случай.", "Нужна е помощ от лекар."],
      "Отровата продължава да действа, докато чакаш, а някои отрови се проявяват чак след часове. На 112 казват какво да правиш и пращат лекар. Кажи какво е погълнато и запази опаковката.")
  ]
};

FULL["chemistry.biomolecules.functions"] = {
  lesson: [
    { type: "text", html: "<table><tr><th>Вещества</th><th>Основна роля</th><th>Енергия</th></tr><tr><td>Въглехидрати</td><td>бърз източник на енергия; целулозата – опора на растенията</td><td>около 17 kJ/g</td></tr><tr><td>Мазнини</td><td>запас от енергия, топлоизолация, защита на органите</td><td>около 37 kJ/g</td></tr><tr><td>Белтъци</td><td>градивни, ензими, пренос (хемоглобин), защита (антитела)</td><td>около 17 kJ/g</td></tr></table>" },
    { type: "text", html: "<p><b>Ензимите</b> са белтъци – биологични катализатори. Ускоряват реакциите в клетката, напр. разграждането на храната.</p>" },
    { type: "example", html: "<p>Хемоглобинът в кръвта пренася кислород. Нишестето в храната се разгражда до глюкоза, а глюкозата се окислява в клетките и дава енергия.</p>" },
    { type: "tip", html: "<p>Пълноценното хранене съдържа и трите групи вещества, витамини, минерали и вода.</p>" }
  ],
  exercises: [
    C("Кои вещества дават най-много енергия на 1 грам?", ["въглехидратите", "мазнините", "белтъците", "водата"], 1,
      ["Около 37 kJ/g.", "Те са енергиен запас."],
      "1 g мазнина дава около 37 kJ, а 1 g въглехидрати или белтъци – около 17 kJ, тоест над два пъти по-малко. Затова тялото пази запаса си като мазнина. Водата не дава енергия."),
    C("Какви по природа са ензимите?", ["белтъци", "мазнини", "въглехидрати", "соли"], 0,
      ["Биологични катализатори.", "Изградени са от аминокиселини."],
      "Те са вериги от аминокиселини, нагънати в точна форма, в която влиза определено вещество. Затова при силно нагряване денатурират и спират да действат."),
    C("Кой белтък пренася кислород в кръвта?", ["инсулин", "хемоглобин", "кератин", "колаген"], 1,
      ["Червените кръвни клетки.", "Съдържа желязо."],
      "Желязото в хемоглобина свързва O<sub>2</sub> в белите дробове и го отдава в тъканите. Инсулинът регулира кръвната захар, а кератинът и колагенът са строителни – в косата и в кожата."),
    M("Кои са функции на белтъците? Избери всички.", ["градивна", "каталитична (ензими)", "защитна (антитела)", "фотосинтеза"], [0, 1, 2],
      ["Фотосинтезата е процес, не функция на белтък.", "Три функции."],
      "Белтъците изграждат мускулите и кожата, ускоряват реакциите като ензими и като антитела обезвреждат микроби. Фотосинтезата не е работа на един белтък, а цял процес в растенията."),
    N("Колко kJ енергия дават приблизително 10 g мазнина, ако 1 g дава 37 kJ?", 370,
      ["10 · 37.", "Умножи."],
      "10 · 37 = 370 kJ.", "kJ"),
    C("Каква е ролята на целулозата в растенията?", ["опора на клетъчните стени", "пренася кислород", "ензим", "запас от мазнина"], 0,
      ["Памукът е почти чиста целулоза, а в дървесината тя е около половината.", "Растението няма скелет. Какво държи стъблото му изправено?"],
      "Дългите молекули на целулозата се събират в здрави влакна в клетъчните стени и държат стъблото изправено. Кислорода при животните пренася хемоглобинът, а ензимите са белтъци."),
    C("Кои вещества са бърз източник на енергия?", ["въглехидратите", "белтъците", "солите", "водата"], 0,
      ["Захарта и нишестето са такива.", "Глюкозата се окислява в клетките."],
      "Глюкозата минава бързо в кръвта и веднага се окислява в клетките – около 17 kJ/g. Белтъците се ползват главно за строеж, а солите и водата не дават енергия."),
    N("Колко kJ дават приблизително 20 g захар, ако 1 g дава 17 kJ?", 340,
      ["Умножи масата по енергията за 1 g.", "20 · 17 = ?"],
      "20 · 17 = 340 kJ.", "kJ"),
    C("До какво се разгражда нишестето при храносмилането?", ["аминокиселини", "глюкоза", "глицерол", "етанол"], 1,
      ["Нишестето е полизахарид.", "То е изградено от много еднакви звена."],
      "То е верига само от глюкозни звена (C<sub>6</sub>H<sub>10</sub>O<sub>5</sub>)<sub>n</sub> и ензимите я разкъсват с помощта на вода. Аминокиселини се получават от белтъци, а глицерол – от мазнини."),
    M("Кои са функции на мазнините в организма? Избери всички.", ["запас от енергия", "топлоизолация", "предпазват органите от удар", "пренос на кислород"], [0, 1, 2],
      ["Кислородът се пренася от белтък.", "Мазнината под кожата пази от студ."],
      "Мазнината под кожата пази топлината, а около органите омекотява ударите. При глад тялото я разгражда за енергия. Кислорода пренася хемоглобинът, който е белтък.")
  ]
};

FULL["chemistry.organic-reactions.functional-groups"] = {
  lesson: [
    { type: "text", html: "<p><b>Функционалната група</b> е група атоми, която определя свойствата на органичното вещество.</p><table><tr><th>Група</th><th>Клас</th><th>Пример</th></tr><tr><td>–OH</td><td>алкохоли</td><td>C<sub>2</sub>H<sub>5</sub>OH</td></tr><tr><td>–CHO</td><td>алдехиди</td><td>CH<sub>3</sub>CHO</td></tr><tr><td>–CO–</td><td>кетони</td><td>CH<sub>3</sub>COCH<sub>3</sub></td></tr><tr><td>–COOH</td><td>карбоксилни киселини</td><td>CH<sub>3</sub>COOH</td></tr><tr><td>–COO–</td><td>естери</td><td>CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub></td></tr><tr><td>–NH<sub>2</sub></td><td>амини</td><td>CH<sub>3</sub>NH<sub>2</sub></td></tr></table>" },
    { type: "text", html: "<p>Вещества с еднаква група имат сходни свойства. Например всички карбоксилни киселини оцветяват лакмуса в червено и реагират с основи.</p>" },
    { type: "example", html: "<p>Окисляване по веригата: алкохол → алдехид → карбоксилна киселина. Киселина + алкохол → естер + вода.</p>" },
    { type: "tip", html: "<p>Търси групата в края на формулата: …OH, …CHO, …COOH. Ако –CO– или –COO– е в средата – кетон или естер.</p>" }
  ],
  exercises: [
    C("Към кой клас е CH<sub>3</sub>–CHO?", ["алкохол", "алдехид", "кетон", "естер"], 1,
      ["Групата –CHO е в края.", "Етанал."],
      "Краят –CHO е съкратен запис на –C(=O)–H: двойна връзка към O и водород на същия въглерод. При алкохол щеше да е –OH, а при кетон C=O е между два въглерода, например CH<sub>3</sub>–CO–CH<sub>3</sub>."),
    C("Към кой клас е CH<sub>3</sub>–COO–C<sub>2</sub>H<sub>5</sub>?", ["киселина", "алдехид", "естер", "алкохол"], 2,
      ["Групата –COO– е между два остатъка.", "Етилацетат."],
      "Групата –COO– стои между два въглеводородни остатъка: CH<sub>3</sub> от оцетната киселина и C<sub>2</sub>H<sub>5</sub> от етанола. Ако вместо C<sub>2</sub>H<sub>5</sub> имаше H, щеше да е киселина."),
    T("Напиши функционалната група на карбоксилните киселини (латиница).", ["COOH", "-COOH", "–COOH", "СООН", "-СООН"],
      ["Карбонилна + хидроксилна.", "Карбонилната е C=O, а хидроксилната е OH. Напиши ги една след друга."],
      "„Карбоксилна“ събира карбонилна (C=O) и хидроксилна (OH) група на един въглерод: C + O + OH = COOH. Тя отделя H<sup>+</sup> и затова веществата са киселини."),
    M("Кои вещества оцветяват лакмуса в червено? Избери всички.", ["CH<sub>3</sub>COOH", "HCOOH", "C<sub>2</sub>H<sub>5</sub>OH", "CH<sub>3</sub>COCH<sub>3</sub>"], [0, 1],
      ["Киселините имат група –COOH.", "Алкохолите и кетоните са неутрални."],
      "Лакмусът почервенява от киселини, а те имат група –COOH: оцетната CH<sub>3</sub>COOH и мравчената HCOOH. Етанолът има –OH, ацетонът – C=O между два въглерода, и двата са неутрални."),
    C("Какво се получава при окисляване на алдехид?", ["алкохол", "карбоксилна киселина", "алкан", "естер"], 1,
      ["Алкохол → алдехид → ?", "–CHO става –COOH."],
      "Групата –CHO приема един кислороден атом: –CHO → –COOH. Така етаналът става оцетна киселина. Алкохол се получава в обратната посока, при присъединяване на водород."),
    C("Към кой клас е CH<sub>3</sub>–CH<sub>2</sub>–OH?", ["алкохол", "киселина", "алдехид", "кетон"], 0,
      ["Групата –OH.", "Етанол."],
      "Групата –OH е свързана с въглероден атом, който има само единични връзки. Това е етанолът; окончанието „-ол“ показва класа. При киселината до OH има и C=O.")
  ],
  generator: "chemFunctionalGroup"
};

FULL["chemistry.organic-reactions.types"] = {
  lesson: [
    { type: "text", html: "<ul><li><b>Заместване</b> – атом се заменя с друг: CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl (на светлина). Типично за алканите.</li><li><b>Присъединяване</b> – двойната (тройната) връзка се разкъсва: CH<sub>2</sub>=CH<sub>2</sub> + Br<sub>2</sub> → CH<sub>2</sub>Br–CH<sub>2</sub>Br. Типично за алкените и алкините.</li><li><b>Елиминиране (отцепване)</b> – от молекулата се отделя малка молекула: C<sub>2</sub>H<sub>5</sub>OH → CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O.</li></ul>" },
    { type: "text", html: "<ul><li><b>Полимеризация</b> – много малки молекули се свързват в дълга верига.</li><li><b>Хидролиза</b> – разлагане с вода (естери, мазнини, белтъци, нишесте).</li><li><b>Горене (окисляване)</b> – получават се CO<sub>2</sub> и H<sub>2</sub>O.</li></ul>" },
    { type: "example", html: "<p>Бромната вода се обезцветява от алкени (присъединяване), а от алкани – не. Така ги различаваме.</p>" },
    { type: "tip", html: "<p>Две вещества → едно: присъединяване. Едно → две: елиминиране или разлагане. Две → две: заместване. Ако едното от двете вещества е вода и тя разкъсва молекулата, реакцията е хидролиза.</p>" }
  ],
  exercises: [
    C("Какъв тип е реакцията CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl?", ["присъединяване", "заместване", "полимеризация", "елиминиране"], 1,
      ["Атом H се заменя с Cl.", "Две вещества → две вещества."],
      "Две вещества дават две: Cl идва на мястото на един H, а изместеният водород излиза като HCl. При присъединяване продуктът щеше да е един, а това иска двойна връзка."),
    C("Какъв тип е реакцията CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O → C<sub>2</sub>H<sub>5</sub>OH?", ["заместване", "хидролиза", "присъединяване", "горене"], 2,
      ["Двойната връзка се разкъсва.", "Две вещества → едно."],
      "Двойната връзка се отваря и приема H и OH от водата: от две вещества става едно. При хидролизата водата също участва, но там тя разкъсва молекулата на части."),
    C("Какъв тип е реакцията C<sub>2</sub>H<sub>5</sub>OH → CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O?", ["елиминиране", "присъединяване", "заместване", "естерификация"], 0,
      ["Отделя се малка молекула вода.", "Едно вещество → две."],
      "От една молекула се получават две: излизат H и OH като вода и между въглеродите се образува двойна връзка. Обратната реакция е присъединяване на вода към етен."),
    M("С кои вещества бромната вода се обезцветява? Избери всички.", ["етен", "етин", "етан", "метан"], [0, 1],
      ["Обезцветява се при присъединяване.", "Трябва двойна или тройна връзка."],
      "Цветът изчезва, когато бромът се присъедини към молекулата, а за това ѝ трябва кратна връзка: C=C в етена и C≡C в етина. Алканите реагират с бром чрез заместване, и то при осветяване."),
    T("Как се нарича реакцията, при която много малки молекули образуват дълга верига? (1 дума)", ["полимеризация"],
      ["„поли-“ много.", "Така се прави полиетилен."],
      "„Поли“ значи много, „мер“ – част. Двойните връзки на мономерите се отварят и те се хващат един за друг, без да се отделя друго вещество. Така се правят полиетилен и PVC."),
    C("Какво е общото за хидролизата на естери, мазнини и белтъци?", ["разлагане с вода", "горене", "присъединяване на водород", "полимеризация"], 0,
      ["„Хидро-“ вода.", "Обратното на естерификация."],
      "Водата разкъсва връзката: от естер се получават киселина и алкохол, от мазнина – глицерол и мастни киселини, от белтък – аминокиселини. „Хидро“ е вода, „лиза“ – разлагане."),
    C("Какъв тип е реакцията n CH<sub>2</sub>=CH<sub>2</sub> → (–CH<sub>2</sub>–CH<sub>2</sub>–)<sub>n</sub>?", ["заместване", "хидролиза", "полимеризация", "елиминиране"], 2,
      ["Много малки молекули стават една дълга верига.", "Получава се полиетилен."],
      "Буквата n показва, че много еднакви молекули етен се свързват в една верига, след като двойната им връзка се отвори. Друг продукт няма, затова не е елиминиране."),
    C("Какво се получава при пълно горене на въглеводород?", ["CO и H<sub>2</sub>", "C и H<sub>2</sub>", "CH<sub>4</sub> и O<sub>2</sub>", "CO<sub>2</sub> и H<sub>2</sub>O"], 3,
      ["Въглеродът изгаря напълно.", "Водородът дава вода."],
      "Всеки въглероден атом се свързва с кислород до CO<sub>2</sub>, а всеки водороден – до H<sub>2</sub>O. CO и сажди (C) се получават, когато кислородът не достига – непълно горене."),
    C("Какъв тип е реакцията C<sub>6</sub>H<sub>6</sub> + Br<sub>2</sub> → C<sub>6</sub>H<sub>5</sub>Br + HBr?", ["заместване", "присъединяване", "полимеризация", "горене"], 0,
      ["Две вещества дават две.", "Атом H се заменя с Br."],
      "Един H от пръстена се заменя с Br, а водородът излиза като HBr – две вещества дават две. Бензенът не присъединява лесно, защото така би развалил устойчивия си пръстен."),
    C("Какъв тип е реакцията CH<sub>3</sub>COOC<sub>2</sub>H<sub>5</sub> + H<sub>2</sub>O → CH<sub>3</sub>COOH + C<sub>2</sub>H<sub>5</sub>OH?", ["полимеризация", "хидролиза", "присъединяване", "горене"], 1,
      ["Естерът реагира с вода.", "Разлагане с вода се нарича…"],
      "Водата разкъсва естера на оцетна киселина и етанол. Това е естерификацията, четена отдясно наляво. Присъединяване не е: получават се две вещества, а не едно.")
  ]
};

FULL["chemistry.organic-reactions.polymers"] = {
  lesson: [
    { type: "text", html: "<p><b>Полимерите</b> са вещества с много големи молекули (макромолекули). Те са изградени от повтарящи се звена. Малките молекули, от които се правят, са <b>мономери</b>.</p><p>При <b>полимеризация</b> двойната връзка на мономера се разкъсва: nCH<sub>2</sub>=CH<sub>2</sub> → (–CH<sub>2</sub>–CH<sub>2</sub>–)<sub>n</sub>.</p>" },
    { type: "text", html: "<table><tr><th>Мономер</th><th>Полимер</th><th>Употреба</th></tr><tr><td>етен</td><td>полиетилен</td><td>торби, фолио</td></tr><tr><td>пропен</td><td>полипропилен</td><td>кутии, въжета</td></tr><tr><td>винилхлорид</td><td>PVC</td><td>тръби, дограма</td></tr><tr><td>стирен</td><td>полистирен</td><td>опаковки, стиропор</td></tr><tr><td>CF<sub>2</sub>=CF<sub>2</sub></td><td>тефлон</td><td>незалепващи съдове</td></tr></table>" },
    { type: "example", html: "<p>Природни полимери: нишесте, целулоза, белтъци, естествен каучук. PET бутилките са от полиестер – той се получава при <b>поликондензация</b>, при която се отделя вода.</p>" },
    { type: "tip", html: "<p>Пластмасите се разграждат в природата стотици години. Събирай ги разделно – по номера в триъгълника се разбира видът им за рециклиране.</p>" }
  ],
  exercises: [
    C("Как се наричат малките молекули, от които се получава полимер?", ["изомери", "мономери", "йони", "атоми"], 1,
      ["„моно-“ един.", "Повтарящото се звено идва от тях."],
      "„Моно“ значи едно, „поли“ – много: от много мономери става полимер. Например n молекули етен дават полиетилен. Изомерите са друго – вещества с еднаква формула и различен строеж."),
    C("От кой мономер се получава полиетиленът?", ["етан", "етен", "етанол", "метан"], 1,
      ["Мономерът има двойна връзка.", "CH<sub>2</sub>=CH<sub>2</sub>."],
      "За полимеризация трябва двойна връзка, която да се отвори, а тя е в CH<sub>2</sub>=CH<sub>2</sub>. Етанът и метанът имат само единични връзки. Другото име на етена е етилен – оттам и „полиетилен“."),
    M("Кои са природни полимери? Избери всички.", ["нишесте", "целулоза", "белтъци", "полиетилен"], [0, 1, 2],
      ["Полиетиленът се прави в завод.", "Три от тях са в живите организми."],
      "Образуват се в живите организми: нишестето и целулозата са от глюкоза, а белтъците – от аминокиселини. Полиетиленът също е полимер, но се прави в завод от етен."),
    C("Защо пластмасовите отпадъци са проблем?", ["те са радиоактивни", "разтварят се във вода", "разграждат се много бавно", "не горят"], 2,
      ["Остават в природата стотици години.", "Натрупват се в моретата."],
      "Микроорганизмите почти нямат ензими, които да разкъсат дългите им вериги, затова отпадъкът остава стотици години. Не се разтварят във вода, а се трупат в реки и морета."),
    C("От кой полимер са незалепващите тигани?", ["полиетилен", "PVC", "тефлон", "нишесте"], 2,
      ["Мономерът е CF<sub>2</sub>=CF<sub>2</sub>.", "Издържа на висока температура."],
      "Тефлонът е (–CF<sub>2</sub>–CF<sub>2</sub>–)<sub>n</sub>. Връзките C–F са много здрави, затова той не реагира с храната, издържа на топлина и почти нищо не полепва по него. Полиетиленът би се стопил."),
    T("Как се нарича получаването на полимер, при което се отделя и вода (напр. PET)? (1 дума)", ["поликондензация"],
      ["Не е полимеризация.", "„поли-кон-…“"],
      "При поликондензацията мономерите се свързват чрез две групи, например –COOH и –OH, и при всяко свързване се отделя вода. При полимеризацията се отваря двойна връзка и друг продукт няма.")
  ],
  generator: "chemPolymer"
};

FULL["chemistry.society.applications"] = {
  lesson: [
    { type: "text", html: "<p>Употребата на веществото зависи от свойствата му.</p><ul><li><b>Алуминий</b> – лек, не ръждясва: фолио, самолети, кутийки.</li><li><b>Желязо</b> (стомана) – здраво: конструкции, машини.</li><li><b>Мед</b> – провежда ток: кабели.</li><li><b>Силиций</b> – полупроводник: чипове, слънчеви панели.</li></ul>" },
    { type: "text", html: "<ul><li><b>NaCl</b> – храна, консервиране, суровина за хлор и NaOH.</li><li><b>CaCO<sub>3</sub></b> (варовик) – строителство, вар, цимент.</li><li><b>Хлор</b> – обеззаразяване на вода.</li><li><b>Азотни и фосфорни соли</b> – торове.</li><li><b>Етанол</b> – разтворител, дезинфектант.</li></ul>" },
    { type: "example", html: "<p>Медта не се използва за кабели, защото е красива, а защото добре провежда ток и е пластична – може да се изтегли на тънка жица.</p>" },
    { type: "tip", html: "<p>Свойство → употреба. Питай се: каква особеност на веществото му позволява тази работа?</p>" }
  ],
  exercises: [
    C("Защо медта се използва за електрически кабели?", ["добре провежда ток", "лека е и не тежи", "има красив червен цвят", "реагира с вода"], 0,
      ["Помисли какво минава по кабела.", "Кое свойство на медта е важно за тази работа?"],
      "В медта има много подвижни електрони, които пренасят тока с малки загуби. Освен това тя се изтегля на тънка жица. Цветът не помага, а медта е тежка: 8,9 g/cm<sup>3</sup>."),
    C("Кое вещество се използва за обеззаразяване на питейната вода?", ["хлор", "азот", "хелий", "въглероден диоксид"], 0,
      ["Жълто-зелен газ.", "Убива микробите."],
      "Хлорът е силен окислител и унищожава бактериите дори в малко количество. Част от него остава във водата и я пази по целия път до чешмата. Азотът и хелият не убиват микробите."),
    C("Кой елемент е в основата на компютърните чипове?", ["желязо", "силиций", "сяра", "натрий"], 1,
      ["Полупроводник.", "В таблицата той стои точно под въглерода."],
      "Силицият е полупроводник: проводимостта му може да се управлява с малки добавки от други елементи. Така се правят „ключетата“ в чипа. Желязото и натрият са метали и провеждат винаги."),
    M("Кои вещества се използват като торове? Избери всички.", ["амониев нитрат", "калциев фосфат", "натриев хлорид", "калиев нитрат"], [0, 1, 3],
      ["Растенията се нуждаят от N, P, K.", "Готварската сол вреди на почвата."],
      "Растенията имат нужда най-вече от азот (N), фосфор (P) и калий (K), а тези соли ги съдържат. В NaCl няма нито един от трите, а излишната сол засушава корените."),
    C("Защо алуминият се използва в самолетите?", ["лек е и не ръждясва", "тежък е и е много здрав", "провежда ток и топлина", "лесно се топи"], 0,
      ["Самолетът трябва да е лек.", "Покрит е със защитен оксиден слой."],
      "Лекият самолет харчи по-малко гориво, а плътният слой Al<sub>2</sub>O<sub>3</sub> пази метала от дъжд и влага. За здравина се ползват сплави като дуралуминия. Алуминият провежда ток, но това не е причината тук."),
    C("За какво се използва варовикът CaCO<sub>3</sub>?", ["в строителството (вар, цимент)", "за азотни и фосфорни торове", "за чипове", "като гориво"], 0,
      ["При нагряване дава негасена вар CaO.", "Къде си виждал да се ползва вар?"],
      "При печене CaCO<sub>3</sub> → CaO + CO<sub>2</sub> се получава вар за мазилка, а варовик, печен с глина, дава цимент. Не съдържа азот и фосфор, за да е такъв тор, и не гори."),
    C("Защо етанолът се използва за дезинфекция?", ["провежда ток", "лек е и плува", "убива микробите", "оцветява раната в кафяво"], 2,
      ["С него се почиства кожата преди инжекция.", "Той денатурира белтъците на микробите."],
      "Той денатурира белтъците на микробите и разрушава мембраните им. Най-добре действа около 70% разтвор, защото водата помага на спирта да проникне. Кафявият цвят е от йода, не от етанола."),
    C("За какво е суровина готварската сол в химическата промишленост?", ["за алуминий", "за стъкло и цимент", "за чипове и слънчеви панели", "за хлор и натриева основа"], 3,
      ["NaCl съдържа натрий и хлор.", "Чрез електролиза на разтвора ѝ."],
      "При електролиза на солен разтвор се получават хлор, натриева основа и водород: 2NaCl + 2H<sub>2</sub>O → 2NaOH + Cl<sub>2</sub> + H<sub>2</sub>. Алуминият идва от боксит, стъклото и чиповете – от пясък (SiO<sub>2</sub>)."),
    C("Защо мостовете се строят от стомана?", ["здрава е", "лека е като фолио", "провежда ток", "разтваря се във вода"], 0,
      ["Мостът носи голям товар.", "Стоманата е сплав на желязо."],
      "Стоманата е желязо с малко въглерод (под 2%): издържа голям товар и се огъва, без да се счупи. Тя не е лека и токът няма значение за моста. Срещу ръжда се боядисва."),
    C("Защо медта може да се изтегли на тънка жица?", ["крехка е", "пластична е", "течна е при стайна температура", "газ е"], 1,
      ["Слоевете йони в метала се плъзгат.", "Солта при удар се троши, а медта…"],
      "Медта е пластична (ковка) – затова от нея се правят тънки жици.")
  ]
};

FULL["chemistry.society.health"] = {
  lesson: [
    { type: "text", html: "<ul><li><b>Въглероден оксид CO</b> – без цвят и мирис; свързва се с хемоглобина и пречи на преноса на кислород. Опасен при печки и камини без добра тяга.</li><li><b>Тежки метали</b> (олово, живак, кадмий) – натрупват се в организма и денатурират белтъците.</li><li><b>Битова химия</b> – не смесвай белина с киселинни препарати: отделя се отровен хлор.</li></ul>" },
    { type: "text", html: "<ul><li><b>SO<sub>2</sub> и азотни оксиди</b> → киселинни дъждове.</li><li><b>CO<sub>2</sub> и CH<sub>4</sub></b> → засилен парников ефект.</li><li><b>Фреони</b> → разрушават озоновия слой.</li></ul>" },
    { type: "example", html: "<p>Старите живачни термометри са опасни, ако се счупят: парите на живака са отровни. Затова днес се използват електронни.</p>" },
    { type: "tip", html: "<p>Чети етикетите и знаците за опасност. Пази препаратите в оригиналните им опаковки, далеч от деца.</p>" }
  ],
  exercises: [
    C("Защо въглеродният оксид CO е опасен?", ["пречи на кръвта да пренася кислород", "има силен мирис, от който се кашля", "е киселина", "е радиоактивен"], 0,
      ["Свързва се с хемоглобина.", "Няма цвят и мирис – затова е коварен."],
      "CO се свързва с хемоглобина много по-здраво от кислорода и заема мястото му. Кръвта тече, но тъканите остават без кислород. Газът няма цвят и мирис, затова човек не усеща опасността."),
    C("Какво се отделя, ако смесиш белина с киселинен препарат?", ["чист кислород", "отровен хлор", "водна пара", "азот"], 1,
      ["Белината съдържа хипохлорит.", "Жълто-зелен отровен газ."],
      "Белината съдържа NaClO, а с киселина тя отделя хлор: NaClO + 2HCl → NaCl + Cl<sub>2</sub>↑ + H<sub>2</sub>O. Газът уврежда белите дробове. Затова никога не смесвай тези препарати."),
    M("Кои метали са тежки и отровни? Избери всички.", ["олово", "живак", "кадмий", "натрий"], [0, 1, 2],
      ["Натрият е лек и е в готварската сол.", "Три метала."],
      "Те се натрупват в организма и денатурират белтъците, затова увреждат мозъка и бъбреците. Натрият е лек – плува върху вода, а йоните му са ни нужни и ги приемаме със солта."),
    C("Кои газове причиняват киселинни дъждове?", ["SO<sub>2</sub> и азотни оксиди", "O<sub>2</sub> и N<sub>2</sub> от чистия въздух", "He и Ne", "H<sub>2</sub>"], 0,
      ["Киселинни оксиди.", "Сяра и азот."],
      "С водата и кислорода във въздуха те дават киселини: серният диоксид – сярна, а азотните оксиди – азотна. Кислородът и азотът са в чистия въздух, а хелият и неонът не реагират."),
    C("Кои вещества разрушават озоновия слой?", ["фреони", "кислород", "вода", "азот"], 0,
      ["Използвали са се в хладилниците и спрейовете.", "Съдържат хлор и флуор."],
      "Във високите слоеве от тях се откъсва хлор и един негов атом разрушава хиляди молекули озон. Фреоните съдържат въглерод, хлор и флуор и са се ползвали в хладилници и спрейове."),
    C("Кой газ има най-голям принос за засиления парников ефект от изгарянето на горива?", ["CO<sub>2</sub>", "O<sub>2</sub>", "N<sub>2</sub>", "Ar"], 0,
      ["Получава се при горене на въглища, нефт и газ.", "Въглероден диоксид."],
      "Въглищата, нефтът и газът съдържат въглерод, затова при всяко изгаряне се получава много CO<sub>2</sub>, а той задържа топлината. O<sub>2</sub>, N<sub>2</sub> и Ar са в обикновения въздух и не я задържат."),
    C("Защо днес се ползват електронни, а не живачни термометри?", ["живакът е твърде скъп", "живакът не мери точно", "парите на живака са отровни", "живакът замръзва зимата"], 2,
      ["Какво става, ако живачен термометър се счупи?", "Живакът се изпарява."],
      "При счупване живакът се пръска на капчици, които се изпаряват още при стайна температура. Парите се вдишват и увреждат нервната система. Живакът мери точно и замръзва чак при −39 °C."),
    C("Къде е най-голяма опасността от CO?", ["на открито поле", "в морето", "в хладилника с пресни плодове", "в стая с печка с лоша тяга"], 3,
      ["CO се образува при непълно горене.", "Опасно е, когато газът няма откъде да излезе."],
      "CO се получава, когато горивото гори с малко въздух. При лоша тяга той не излиза през комина и се събира в стаята. На открито бързо се разсейва, а в хладилника нищо не гори."),
    M("Как да пазиш и ползваш препаратите за почистване у дома? Избери всички.", ["в оригиналната опаковка", "далеч от деца", "в празна бутилка от вода", "след като прочетеш етикета"], [0, 1, 3],
      ["Някой може да ги обърка с напитка.", "Етикетът казва как се ползват."],
      "Пазим ги в оригиналната опаковка, далеч от деца, и четем етикета. В бутилка от вода могат да се объркат с напитка."),
    C("Какво значи знакът „череп и кости“ на етикета?", ["отровно вещество", "запалимо вещество", "безопасно вещество", "храна"], 0,
      ["Това е знак за опасност.", "Свързан е със здравето."],
      "Черепът предупреждава, че веществото може да убие или тежко да увреди при поглъщане, вдишване или допир с кожата. Знакът за запалимо вещество е пламък.")
  ]
};

FULL["chemistry.society.drugs"] = {
  lesson: [
    { type: "text", html: "<p><b>Вещества с наркотично действие</b> са вещества, които променят работата на нервната система – настроението, възприятията и поведението. Към тях спадат никотинът в цигарите, етанолът в алкохолните напитки и наркотиците.</p>" },
    { type: "text", html: "<ul><li>Предизвикват <b>зависимост</b> – човек трудно спира да ги употребява.</li><li>Увреждат мозъка, сърцето, черния дроб и белите дробове.</li><li>Количеството и съставът на незаконните вещества са непредвидими – дори една употреба може да е смъртоносна.</li><li>Притежаването и разпространението на наркотици е престъпление.</li></ul>" },
    { type: "example", html: "<p>Тютюневият дим съдържа никотин, въглероден оксид и катран с вещества, които причиняват рак.</p>" },
    { type: "tip", html: "<p>Можеш да кажеш „не“. Ако ти или приятел имате проблем, говорете с родител, учител, училищен психолог или лекар.</p>" }
  ],
  exercises: [
    C("Какво е общото за веществата с наркотично действие?", ["действат на нервната система и водят до зависимост", "помагат за учене и нямат лошо действие", "са безвредни в малко количество", "са само лекарства"], 0,
      ["Променят настроението и поведението.", "Трудно се спира употребата им."],
      "Те променят настроението и поведението, защото действат на мозъка. С времето той свиква и иска още. Това важи и за никотина и етанола, а „малкото количество“ също крие риск."),
    C("Кое вещество в цигарите предизвиква зависимост?", ["кислород", "никотин", "азот", "вода"], 1,
      ["Носи името на растението тютюн (Nicotiana).", "Започва с „н“."],
      "Никотинът стига до мозъка за секунди и дава кратко приятно усещане. После то изчезва и човек пак посяга към цигара. Името идва от латинското име на тютюна – Nicotiana."),
    M("Кои вещества от тютюневия дим са вредни? Избери всички.", ["никотин", "въглероден оксид", "катран", "кислород"], [0, 1, 2],
      ["Кислородът не е от дима.", "Три вещества."],
      "Никотинът предизвиква зависимост, CO се свързва с хемоглобина и пречи на преноса на кислород, а катранът съдържа вещества, които причиняват рак. Кислородът ни е нужен, за да дишаме."),
    C("Кой орган се уврежда най-силно от редовна употреба на алкохол?", ["косата", "ноктите", "черният дроб", "зъбният емайл"], 2,
      ["Той разгражда етанола.", "Цироза."],
      "Черният дроб разгражда почти целия етанол в тялото и поема удара. При редовно пиене клетките му загиват и се заменят със съединителна тъкан – това е цироза."),
    C("Защо незаконните наркотици са особено опасни?", ["съставът и количеството им са непредвидими", "скъпи са и се намират по-трудно от лекарствата", "имат лош вкус", "продават се в аптеки"], 0,
      ["Никой не знае какво точно има в тях.", "Дори една доза може да е смъртоносна."],
      "Никой не ги проверява: в тях може да има друго вещество или много по-голяма доза. Затова и една употреба може да е смъртоносна. При лекарствата съставът и дозата са контролирани."),
    C("Към кого да се обърнеш, ако приятел има проблем с такива вещества?", ["към никого", "към непознат в интернет, който обещава бързо лечение", "да го пазиш в тайна", "към родител, учител, психолог или лекар"], 3,
      ["Помощта е от възрастни, на които имаш доверие.", "Специалисти."],
      "Приятелят ти има нужда от човек, който може да помогне наистина. Да потърсиш помощ не е предателство, а да мълчиш е опасно. При спешен случай се обади на 112."),
    C("Кое вещество в алкохолните напитки действа на нервната система?", ["метан", "етанол", "захар", "вода"], 1,
      ["Това е алкохол.", "Формулата му е C<sub>2</sub>H<sub>5</sub>OH."],
      "Етанолът минава в кръвта и забавя работата на мозъка: реакциите, равновесието и преценката се влошават. Метанът е газ за горене, а захарта и водата не упойват."),
    C("Какво е зависимостта?", ["човек става по-силен и по-издръжлив след употреба", "човек оздравява", "човек трудно спира да употребява веществото", "човек расте"], 2,
      ["Тя е една от главните опасности.", "Свързана е с навика."],
      "Тялото и мозъкът свикват с веществото и без него човек се чувства зле, затова продължава, макар да му вреди. Това е болест и за нея има лечение и помощ."),
    C("Какво е притежаването и разпространението на наркотици по закон?", ["разрешено", "препоръчително", "без значение", "престъпление"], 3,
      ["Законът пази хората от тези вещества.", "Наказва се."],
      "Наказателният кодекс забранява и двете, защото тези вещества отнемат здраве и живот. Забраната важи и за малки количества. Да пренесеш пакетче „като услуга“ също е престъпление."),
    M("Кои органи се увреждат от никотина, алкохола и наркотиците? Избери всички.", ["мозъкът", "сърцето", "белите дробове", "никой орган"], [0, 1, 2],
      ["Тези вещества вредят на целия организъм.", "Едното твърдение е невярно."],
      "Тези вещества стигат с кръвта до целия организъм. Никотинът и алкохолът товарят сърцето, димът уврежда белите дробове, а мозъкът се променя – оттам идва зависимостта. Страда и черният дроб.")
  ]
};

FULL["chemistry.society.resources"] = {
  lesson: [
    { type: "text", html: "<p><b>Природни ресурси</b> за химичната промишленост: нефт, природен газ, въглища, руди, сол, варовик, въздух и вода.</p><ul><li><b>Невъзобновяеми</b> – изкопаемите горива и рудите. Запасите им се изчерпват.</li><li><b>Възобновяеми</b> – слънце, вятър, вода, биомаса.</li></ul>" },
    { type: "text", html: "<p>Екологични проблеми от добива и употребата им: замърсяване на въздуха (CO<sub>2</sub>, SO<sub>2</sub>, прах), разливи на нефт, сметища, замърсяване на водите с торове.</p>" },
    { type: "example", html: "<p>Рециклирането пести ресурси и енергия. Алуминиева кутийка от рециклиран метал изисква много по-малко енергия, отколкото от руда (боксит).</p>" },
    { type: "tip", html: "<p>Намали, използвай повторно, рециклирай – в този ред.</p>" }
  ],
  exercises: [
    M("Кои ресурси са невъзобновяеми? Избери всички.", ["нефт", "въглища", "природен газ", "слънчева енергия"], [0, 1, 2],
      ["Изкопаемите горива се образуват милиони години.", "Слънцето свети постоянно."],
      "Образували са се за милиони години, а ги горим за десетилетия – запасите само намаляват. Слънчевата енергия идва всеки ден и не се изчерпва от това, че я ползваме."),
    C("Кой е възобновяем източник на енергия?", ["въглища", "нефт", "вятър", "уран"], 2,
      ["Източникът не се изчерпва, колкото и да го използваме.", "Въглищата и нефтът са се образували милиони години."],
      "Вятърът се образува постоянно, защото Слънцето нагрява Земята неравномерно. Въглищата и нефтът са изкопаеми горива. Уранът се добива от руди и също се изчерпва."),
    C("Каква е ползата от рециклирането на алуминий?", ["прави метала по-тежък", "пести енергия и руда", "увеличава отпадъците", "няма полза"], 1,
      ["Рудата е боксит.", "Претопяването изисква по-малко енергия."],
      "От руда алуминият се получава с електролиза, за която трябва много ток. Старите кутийки само се претопяват и така се пестят около 95% от тази енергия, а боксит не се копае."),
    C("Какво замърсяване причиняват прекомерните торове?", ["замърсяване на водите", "шум", "радиация", "светлинно замърсяване"], 0,
      ["Отмиват се с дъжда.", "Водораслите в езерата се размножават прекомерно."],
      "Излишните нитрати и фосфати се разтварят в дъжда и стигат до реките и езерата. Там водораслите се размножават, после гният и изчерпват кислорода, а рибите загиват."),
    T("Какъв е правилният ред: намали, използвай повторно, … ? (1 дума)", ["рециклирай"],
      ["Последна стъпка.", "Започва с „рец…“."],
      "Първо не създавай отпадък, после използвай вещта отново, а накрая остава да се преработи материалът ѝ. Рециклирането е последно, защото и то иска енергия, макар и по-малко от новото производство."),
    C("От коя руда се получава алуминият?", ["хематит", "боксит", "пирит", "варовик"], 1,
      ["Хематитът е желязна руда.", "Започва с „б“."],
      "Бокситът съдържа главно Al<sub>2</sub>O<sub>3</sub> с вода. Хематитът Fe<sub>2</sub>O<sub>3</sub> и пиритът FeS<sub>2</sub> съдържат желязо, а варовикът CaCO<sub>3</sub> – калций."),
    M("Кои източници на енергия са възобновяеми? Избери всички.", ["слънце", "вятър", "биомаса", "въглища"], [0, 1, 2],
      ["Възобновяемите не свършват.", "Въглищата са изкопаеми."],
      "Слънцето, вятърът и биомасата са възобновяеми. Въглищата не са."),
    C("Коя е първата и най-добра стъпка за по-малко отпадъци?", ["намали", "рециклирай", "изгори", "изхвърли"], 0,
      ["Подреди трите: повторна употреба, рециклиране и още една стъпка преди тях.", "Най-добре е отпадъкът изобщо да не се появи."],
      "Първо намаляваме – тогава няма какво да изхвърляме."),
    C("Кой екологичен проблем е свързан с добива и превоза на нефт?", ["озонова дупка от кислород", "разливи на нефт в морето", "шум от вятъра", "засоляване от дъжд"], 1,
      ["Нефтът се превозва с танкери.", "Какво се случва, ако танкерът се пробие?"],
      "Нефтът се превозва с танкери и ако някой се пробие, той се разлива по водата. Лепне по перата на птиците и спира въздуха и светлината за живота в морето. Кислородът не разрушава озоновия слой."),
    C("Кой ресурс е суровина за вар и цимент?", ["нефт", "готварска сол", "варовик", "въздух"], 2,
      ["Формулата му е CaCO<sub>3</sub>.", "От него при печене се получава CaO."],
      "При печене CaCO<sub>3</sub> → CaO + CO<sub>2</sub> и остава негасена вар. Печен заедно с глина, варовикът дава цимент. Готварската сол е суровина за хлор и NaOH, а нефтът – за горива и пластмаси.")
  ]
};

FULL["chemistry.society.experiment"] = {
  lesson: [
    { type: "text", html: "<p>Стъпки на химичния експеримент:</p><ol><li>Въпрос и <b>хипотеза</b> (предположение).</li><li>План: какво променяме, какво измерваме, какво пазим еднакво.</li><li>Мерки за безопасност.</li><li>Опит и записване на данните.</li><li>Обработка на данните и <b>извод</b>.</li></ol>" },
    { type: "text", html: "<ul><li><b>Независима променлива</b> – тази, която променяме нарочно.</li><li><b>Зависима променлива</b> – тази, която измерваме.</li><li><b>Контролирани условия</b> – всичко останало, което пазим еднакво.</li><li><b>Контролна проба</b> – за сравнение, без промяната.</li></ul>" },
    { type: "example", html: "<p>Въпрос: ускорява ли температурата разтварянето на захар? Променяме температурата на водата, измерваме времето за разтваряне, пазим еднакви количеството вода и захар и разбъркването. Повтаряме опита 3 пъти.</p>" },
    { type: "tip", html: "<p>Променяй само едно нещо наведнъж. Иначе няма да знаеш кое е предизвикало резултата.</p>" }
  ],
  exercises: [
    C("Изследваш как температурата влияе на скоростта на реакцията. Коя е независимата променлива?", ["температурата", "скоростта", "масата на съда", "цветът"], 0,
      ["Тази, която променяш нарочно.", "Скоростта измерваш."],
      "Независима е величината, която ти избираш и променяш нарочно, например 20, 40 и 60 °C. Скоростта е резултатът, който измерваш, а масата на съда не бива да се мени."),
    C("Изследваш как температурата влияе на скоростта на реакцията. Коя е зависимата променлива?", ["температурата на разтвора", "скоростта на реакцията", "видът на епруветката", "времето на деня"], 1,
      ["Тази, която измерваш.", "Тя зависи от температурата."],
      "Ти задаваш температурата, а отговорът на опита е колко бързо протича реакцията. „Зависима“ значи, че стойността ѝ следва промяната. Епруветката пазим еднаква."),
    C("Защо опитът се повтаря няколко пъти?", ["за по-надеждни резултати", "за да се похаби повече реактив", "за да е по-дълго", "не е нужно"], 0,
      ["Едно измерване може да е грешно.", "Средна стойност."],
      "При едно измерване може да сбъркаш или да се намеси случайност. Ако няколко опита дават близки числа, им вярваме, а средната стойност намалява случайната грешка."),
    T("Как се нарича предположението, което проверяваме с опита? (1 дума)", ["хипотеза"],
      ["Прави се преди опита.", "Започва с „хип…“."],
      "Тя е предположение, което може да се провери с опит, например „ако водата е по-топла, захарта се разтваря по-бързо“. Опитът я потвърждава или отхвърля. Изводът идва накрая, след данните."),
    M("Кое трябва да е еднакво, ако изследваш как размерът на частиците влияе на скоростта на реакцията на мрамор с киселина? Избери всички.", ["концентрацията на киселината", "температурата", "масата на мрамора", "размерът на частиците"], [0, 1, 2],
      ["Размерът на частиците е това, което променяш.", "Всичко останало е еднакво."],
      "Променя се само едно – размерът на частиците. Ако сменим и концентрацията, температурата или масата, няма да знаем кое е ускорило реакцията."),
    C("Защо се прави контролна проба?", ["за сравнение без промяната", "за да се изхвърли", "за украса на лабораторията", "за да се загрее"], 0,
      ["Сравняваме с нея.", "В нея няма изследваното въздействие."],
      "В контролната проба всичко е същото, само изследваното въздействие липсва. Ако резултатите се различават, знаеш, че причината е то, а не нещо друго, например температурата в стаята."),
    C("Коя е първата стъпка на експеримента?", ["извод", "записване на данните", "обработка на данните", "въпрос и хипотеза"], 3,
      ["Преди опита знаеш какво искаш да провериш.", "Предположението идва преди плана."],
      "Без въпрос не знаеш какво да променяш и какво да мериш. После идват планът и опитът, данните, обработката им и накрая изводът – той отговаря на въпроса."),
    C("Какво трябва да направиш преди опита?", ["да помислиш за мерките за безопасност", "да опиташ веществата на вкус", "да смесиш всички реактиви, за да видиш какво става", "да изхвърлиш реактивите"], 0,
      ["Работиш с химични вещества.", "Очила, ръкавици, проветряване."],
      "Някои вещества са разяждащи, отровни или запалими и след злополука е късно да мислиш. Затова първо са очилата, ръкавиците и проветряването. На вкус не се опитва нищо, а реактиви не се смесват наслуки."),
    C("Ученик меня наведнъж температурата и концентрацията. Какъв е проблемът?", ["опитът ще свърши твърде бързо, за да се измери", "няма да знае коя промяна е дала резултата", "ще пести реактиви", "няма проблем"], 1,
      ["Колко неща трябва да се менят наведнъж?", "Двете промени се смесват."],
      "Ако меняш две неща наведнъж, не знаеш кое е предизвикало резултата."),
    C("Изследваш как температурата влияе на разтварянето на захар. Какво измерваш?", ["температурата", "масата на чашата", "времето за разтваряне", "цвета на разтворената захар"], 2,
      ["Температурата я променяш ти.", "Зависимата променлива е резултатът."],
      "Измерваш времето за разтваряне – това е зависимата променлива.")
  ]
};

FULL["chemistry.society.data"] = {
  lesson: [
    { type: "text", html: "<p>Данните от опитите се записват в <b>таблица</b> и се представят с <b>графика</b>. По хоризонталната ос е независимата променлива, по вертикалната – зависимата.</p>" },
    { type: "text", html: "<table><tr><th>t (°C)</th><th>0</th><th>20</th><th>40</th><th>60</th><th>80</th></tr><tr><td>Разтворимост на KNO<sub>3</sub> (g в 100 g вода)</td><td>13</td><td>32</td><td>64</td><td>110</td><td>169</td></tr></table><p>Разтворимостта на KNO<sub>3</sub> расте силно с температурата. Стойностите са закръглени.</p>" },
    { type: "example", html: "<p>При 40 °C в 100 g вода се разтварят 64 g KNO<sub>3</sub>. Ако охладим наситения разтвор до 20 °C, ще се утаят 64 − 32 = 32 g.</p>" },
    { type: "tip", html: "<p>Чети внимателно единиците и мащаба на осите. Търси тенденция: расте ли, намалява ли.</p>" }
  ],
  exercises: [
    N("По таблицата: колко g KNO<sub>3</sub> се разтварят в 100 g вода при 60 °C? (0 °C – 13; 20 °C – 32; 40 °C – 64; 60 °C – 110; 80 °C – 169)", 110,
      ["Намери колоната 60 °C.", "Прочети стойността под нея."],
      "Намери 60 °C и прочети числото за същата колона – 110. Внимавай да не вземеш съседните: 64 g е за 40 °C, а 169 g – за 80 °C.", "g"),
    N("Наситен разтвор на KNO<sub>3</sub> в 100 g вода се охлажда от 60 °C до 20 °C. Колко g се утаяват? (60 °C – 110 g; 20 °C – 32 g)", 78,
      ["Разликата между двете разтворимости.", "110 − 32."],
      "При 60 °C в 100 g вода са разтворени 110 g, а при 20 °C могат да останат само 32 g. Излишъкът се отделя като кристали: 110 − 32 = 78 g.", "g"),
    C("Как се променя разтворимостта на KNO<sub>3</sub> при нагряване?", ["расте", "намалява", "не се променя", "става нула"], 0,
      ["Стойностите в таблицата са 13, 32, 64, 110, 169 g при все по-висока температура.", "Сравни първото и последното число."],
      "Стойностите се увеличават при всяка стъпка: 13, 32, 64, 110, 169 g. От 0 до 80 °C разтворимостта става 13 пъти по-голяма: 169 : 13 = 13. Топлината помага на кристалите да се разпаднат на йони."),
    C("Коя величина се нанася по хоризонталната ос?", ["независимата променлива", "зависимата променлива", "датата", "името на ученика"], 0,
      ["Тази, която променяш.", "Например температурата."],
      "По хоризонталната ос е това, което задаваме, например температурата, а по вертикалната – това, което измерваме, например разтворимостта. Така се вижда как второто зависи от първото."),
    N("Колко g KNO<sub>3</sub> се разтварят в 200 g вода при 40 °C, ако в 100 g вода се разтварят 64 g?", 128,
      ["Двойно повече вода.", "2 · 64."],
      "Разтворимостта е за 100 g вода. При същата температура в 200 g вода се разтваря 200 : 100 = 2 пъти повече: 2 · 64 = 128 g.", "g"),
    C("Разтворимостта на газовете във вода при нагряване…", ["намалява", "расте", "не се променя", "става безкрайна"], 0,
      ["Затова газираната вода губи газа си на топло.", "Обратно на повечето твърди вещества."],
      "Топлината дава енергия на молекулите на газа и те напускат водата. Затова студената газирана вода пази мехурчетата си по-дълго от топлата. При KNO<sub>3</sub> и повечето твърди вещества е обратното.")
  ],
  generator: "chemDataTable"
};

  /* ===== full-g7a.js ===== */
/* ---------- 7. клас: безопасност, Периодична таблица, прости вещества, имена ---------- */

/* латински букви → кирилски двойници (за text отговори с формули) */
function cyr(s) {
  var m = { A: "А", B: "В", C: "С", E: "Е", H: "Н", K: "К", M: "М", O: "О", P: "Р", T: "Т", X: "Х", a: "а", c: "с", e: "е", o: "о", p: "р", x: "х", y: "у" };
  return s.replace(/[ABCEHKMOPTXacepoxy]/g, function (ch) { return m[ch]; });
}
function fAns(f) { var v = [f]; if (cyr(f) !== f) v.push(cyr(f)); return v; }

FULL["chemistry.lab.safety"] = {
  lesson: [
    { type: "text", html: "<p>В химичния кабинет работим само с <b>предпазни очила</b>, а с киселини и основи – и с <b>ръкавици</b>. Работим само по указание на учителя.</p><ul><li>Никога не опитвай вещество на вкус.</li><li>Мирише се внимателно: с махане на ръката към носа, а не направо над съда.</li><li>Не яж и не пий в кабинета.</li><li>Разлято вещество кажи веднага на учителя.</li></ul>" },
    { type: "text", html: "<p><b>Киселини и основи</b> разяждат кожата и очите.</p><ul><li>При разреждане <b>киселината се налива във водата</b>, тънка струя и с разбъркване. Никога обратното!</li><li>Епруветката се загрява с отвора встрани от хората.</li></ul>" },
    { type: "example", html: "<p><b>Първа помощ:</b> ако киселина или основа попадне на кожата, мястото се мие <b>обилно с течаща вода</b> няколко минути. При попадане в окото – промиване с много вода и веднага при лекар. Винаги се казва на учителя.</p>" },
    { type: "tip", html: "<p>Запомни: „Първо вода, после киселина“ – тоест във водата наливаме киселината.</p>" }
  ],
  exercises: [
    C("Как се разрежда концентрирана киселина?", ["водата се налива в киселината", "киселината се налива във водата на тънка струя", "двете се изсипват едновременно", "киселината се загрява и после се добавя вода"], 1,
      ["При смесването се отделя много топлина.", "Ако водата е отгоре, тя може да кипне и да изпръска киселина."],
      "Киселината се налива във водата на тънка струя и с разбъркване. Така топлината се разпределя и не пръска."),
    C("Киселина попадна на ръката ти. Какво правиш първо?", ["избърсвам с кърпа и продължавам", "мия обилно с течаща вода", "мажа с крем", "чакам да изсъхне"], 1,
      ["Трябва бързо да махнеш и да разредиш киселината.", "Най-достъпното и сигурно средство е водата."],
      "Мястото се мие обилно с течаща вода няколко минути. После се казва на учителя."),
    M("Кои правила са верни в химичния кабинет? Избери всички.", ["Нося предпазни очила.", "Опитвам веществата на вкус.", "Мириша с махане на ръката към носа.", "Ям сандвича си до опитите.", "Казвам на учителя за разлято вещество."], [0, 2, 4],
      ["Две от правилата са опасни – кои?", "Никога не се яде и не се опитва нищо на вкус в кабинета."],
      "Верни са: очила, миришене с махане на ръката и казване на учителя. Вкусът и храната в кабинета са забранени."),
    C("Как се мирише вещество в епруветка?", ["навеждам се ниско над отвора и вдишвам", "с махане на ръката от отвора към носа", "вдишвам дълбоко отдалеч", "веществата не се миришат никога"], 1,
      ["Някои пари дразнят или са отровни.", "Трябва да усетиш само малко от миризмата."],
      "С ръка махаме парите към носа. Така вдишваме съвсем малко от тях."),
    C("Накъде се насочва отворът на епруветка, която загряваш?", ["към мен", "към съученика", "встрани, където няма хора", "нагоре, към лампата над масата"], 2,
      ["При загряване течността може да изпръска.", "Пръските не трябва да попаднат върху човек."],
      "Отворът се насочва встрани от себе си и от другите."),
    T("Какво се слага на очите при работа с киселини и основи? (1–2 думи)", ["очила", "предпазни очила", "защитни очила"],
      ["Пази очите от пръски.", "Носят се върху носа и ушите, но не са за четене."],
      "Киселините и основите разяждат очите, а пръска може да полети и от чуждата епруветка. Затова ги носиш през цялото време, не само докато наливаш."),
    C("Основа попадна в окото на съученик. Какво е вярно?", ["търка се с ръка", "промива се с много вода и се търси лекар", "капва се киселина, за да се неутрализира", "нищо, минава само"], 1,
      ["Окото е много чувствително.", "Не слагаме други химикали в окото – само вода."],
      "Окото се промива дълго с много вода и пострадалият отива веднага при лекар."),
    C("Счупи се шише и киселина се разля по пода. Какво правиш първо?", ["събирам стъклата с ръце", "казвам веднага на учителя", "заливам петното с натриева основа", "покривам го и продължавам опита"], 1,
      ["Не се опитвай да решиш проблема сам.", "Кой знае как се почиства киселина?"],
      "Първо се отдръпваш и казваш на учителя. Стъклата и киселината са опасни за ръцете."),
    T("Какво слагаш на ръцете си, когато работиш с киселини и основи?", ["ръкавици", "предпазни ръкавици", "защитни ръкавици", "гумени ръкавици", "лабораторни ръкавици"],
      ["Киселините и основите разяждат кожата.", "Лекарите също ги носят при преглед."],
      "Слагаме предпазни ръкавици. Очилата пазят очите, а ръкавиците – ръцете."),
    N("Миеш ръката си с течаща вода 10 минути. От чешмата изтичат 6 литра в минута. Колко литра вода са изтекли?", 60,
      ["За една минута изтичат 6 литра.", "Умножи 6 по броя на минутите."],
      "6 · 10 = 60 литра. „Обилно“ значи точно това – много вода.", "l"),
    C("Иво загрява епруветка и гледа отгоре в отвора. Защо е опасно?", ["стъклото ще стане непрозрачно", "пламъкът може да угасне", "горещата течност може да пръсне", "веществото ще спре да се нагрява"], 2,
      ["Къде се намира лицето му?", "При загряване течността може да кипне изведнъж."],
      "Кипящата течност може да изпръска в лицето и очите. Отворът се насочва встрани от хората."),
    M("Ще работиш със спиртна лампа. Какво правиш, преди да я запалиш? Избери всички.", ["връзвам дългата си коса", "слагам предпазни очила", "оставям тетрадката до лампата", "махам висящия шал"], [0, 1, 3],
      ["Около пламъка не бива да има нищо, което гори.", "Тетрадката е от хартия."],
      "Косата, шалът и хартията може да се запалят. Затова ги държим далеч от пламъка.")
  ]
};

FULL["chemistry.lab.hazard-signs"] = {
  lesson: [
    { type: "text", html: "<p>По целия свят опасните вещества се означават с еднакви знаци. Всеки знак е <b>червен ромб с черна картинка на бял фон</b>. Търси го на етикета.</p>" },
    { type: "text", html: "<table><tr><th>Картинка</th><th>Значение</th></tr><tr><td>пламък</td><td>запалимо</td></tr><tr><td>пламък над кръг</td><td>оксидиращо (поддържа горенето)</td></tr><tr><td>експлодираща бомба</td><td>експлозивно</td></tr><tr><td>череп с кости</td><td>силно отровно</td></tr><tr><td>капки, които разяждат ръка и плоча</td><td>корозивно (разяждащо)</td></tr><tr><td>удивителен знак</td><td>дразнещо, вредно</td></tr><tr><td>силует на човек със „звезда“</td><td>сериозна опасност за здравето</td></tr><tr><td>газова бутилка</td><td>газ под налягане</td></tr><tr><td>мъртво дърво и риба</td><td>опасно за околната среда</td></tr></table>" },
    { type: "example", html: "<p>На шишето с белина има знак „корозивно“ и „опасно за околната среда“. Значи: ръкавици и не се изхвърля в природата.</p>" },
    { type: "tip", html: "<p>Знаците има и на препаратите вкъщи. Прочети етикета, преди да ги ползваш.</p>" }
  ],
  exercises: [
    C("Какво значи знакът с череп и кости?", ["запалимо", "силно отровно", "газ под налягане", "опасно за околната среда"], 1,
      ["Черепът е знак за смъртна опасност.", "Вредно е да погълнеш или да вдишаш дори малко от веществото. Запалимото има знак с пламък."],
      "Такова вещество може да убие и в малко количество. За запалимо знакът е пламък, за газ под налягане – бутилка, а за околната среда – мъртво дърво и риба."),
    C("Знак с капки, които разяждат ръка и плоча, означава:", ["корозивно", "експлозивно", "запалимо", "дразнещо"], 0,
      ["Капките „ядат“ повърхността.", "Така действат силните киселини и основи."],
      "Това е знакът „корозивно“ (разяждащо). Има го на киселините и основите."),
    C("На кутия има знак с пламък. Как ще работиш с веществото?", ["далеч от огън и искри", "ще го загрея на котлон", "ще го пазя на слънце", "няма нужда от мерки"], 0,
      ["Пламъкът значи, че веществото лесно се запалва.", "Кое трябва да е далеч от него?"],
      "Запалимото вещество се пази далеч от огън, искри и топлина."),
    M("Кои знаци ще има на шише със силна киселина? Избери всички вероятни.", ["корозивно", "газ под налягане", "дразнещо, вредно (удивителен знак)", "експлозивно"], [0, 2],
      ["Киселината разяжда кожата и дразни.", "Тя не е газ в бутилка и не експлодира."],
      "Силната киселина е корозивна. Често има и знак за дразнене."),
    C("Каква е формата и рамката на тези знаци?", ["син кръг", "червен ромб", "жълт триъгълник", "зелен квадрат"], 1,
      ["Това е ъгъл, поставен на върха си.", "Цветът на рамката е като на знак „Стоп“."],
      "Знаците за опасни вещества са червени ромбове с черна картинка на бял фон."),
    T("Знак с мъртво дърво и риба значи „опасно за …“ (2 думи).", ["околната среда", "природата", "околна среда"],
      ["Мъртвото дърво и рибата показват вреда за растенията и животните. Къде живеят те?", "Става дума за средата, в която живеем."],
      "Рибата показва вредата за водата, а дървото – за почвата и растенията. Препарат с този знак не се излива в канала, а се предава като опасен отпадък."),
    C("Знак с газова бутилка показва, че:", ["газът е под налягане", "веществото е отровно", "веществото е корозивно", "веществото е безопасно"], 0,
      ["Бутилката е здрав съд за газ.", "При удар или нагряване тя може да се пръсне."],
      "В здравия съд газът е сгъстен и натиска стените. При удар или нагряване може да се пръсне, затова се пази от слънце и огън. За отровно вещество знакът е череп."),
    T("На знак е нарисувана експлодираща бомба. Какво е веществото? (1 дума)", ["експлозивно", "експлозивен", "взривоопасно", "взривно", "експлозив"],
      ["При удар или нагряване то освобождава много енергия наведнъж.", "Думата значи „може да гръмне“."],
      "Бомбата предупреждава, че веществото може да избухне при удар, искра или загряване. Пламъкът значи друго: веществото лесно се запалва и гори, но не гърми непременно."),
    C("На дезодорант спрей има знак с пламък. Къде е безопасно да стои?", ["на печката, за да е топъл", "на прозореца, на силно слънце", "в горещата кола през лятото", "на хладно, далеч от огън"], 3,
      ["Пламъкът показва, че съдържанието е запалимо.", "Топлината е опасна за него."],
      "Запалимите спрейове се пазят на хладно и далеч от огън и слънце."),
    N("На един етикет има четири картинки: пламък, череп с кости, снежинка и удивителен знак. Колко от тях са предупредителни знаци за опасни вещества?", 3,
      ["Сравни картинките с таблицата в урока.", "Една от тях показва само, че продуктът се пази на студено."],
      "Знаци за опасност са пламъкът, черепът и удивителният знак – 3. Снежинката не е такъв знак.", "знака"),
    C("На белината има знак с мъртво дърво и риба. Какво не бива да правиш?", ["да изливам остатъка в реката", "да чета етикета преди работа", "да слагам ръкавици", "да затварям добре шишето"], 0,
      ["Знакът пази растенията и животните.", "Къде живеят рибите?"],
      "Белината е опасна за водните организми. Затова не се излива в реки и езера."),
    C("Какво прави вещество със знак „пламък над кръг“?", ["гаси огъня като пожарогасител", "засилва горенето на други вещества", "разяжда кожата и метала, до който се допре", "отравя само водата"], 1,
      ["Кръгът напомня буквата O в oxygen (кислород).", "Каква е ролята на кислорода при огъня?"],
      "Знакът значи „оксидиращо“. Такова вещество поддържа и засилва горенето. Държи се далеч от запалими вещества.")
  ]
};

/* --- Структура на Периодичната таблица: Z ↔ период и A група (Z = 1–20) --- */
var PT_SYM = ["", "H", "He", "Li", "Be", "B", "C", "N", "O", "F", "Ne", "Na", "Mg", "Al", "Si", "P", "S", "Cl", "Ar", "K", "Ca"];
function ptPos(z) {
  if (z === 1) return [1, 1];
  if (z === 2) return [1, 8];
  if (z <= 10) return [2, z - 2];
  if (z <= 18) return [3, z - 10];
  return [4, z - 18];
}
function ptZ(p, g) {
  for (var z = 1; z <= 20; z++) { var q = ptPos(z); if (q[0] === p && q[1] === g) return z; }
  return 0;
}
G("chemPtStructure", function (rng) {
  var z = ri(rng, 1, 20), s = PT_SYM[z], pos = ptPos(z), k = ri(rng, 0, 2);
  var hint1 = "Периодите са редовете: в 1. период има 2 елемента, във 2. и 3. – по 8. Броим по атомния номер Z.";
  if (k === 0) {
    return num("Елементът " + elName(s) + " (" + s + ") има атомен номер Z = " + z + ". В кой период е? Напиши номера с цифра.", pos[0],
      [hint1, "1. период: Z = 1–2; 2. период: Z = 3–10; 3. период: Z = 11–18; 4. период започва от Z = 19."],
      elSubj(s) + " (Z = " + z + ") е в " + pos[0] + ". период.");
  }
  if (k === 1) {
    return num("Елементът " + elName(s) + " (" + s + ") има Z = " + z + ". В коя A група е? Напиши номера на групата с цифра (I = 1, II = 2…).", pos[1],
      [hint1 + " Във всеки период броим от първата група.",
        "Първият елемент на периода е в I A група. " + (pos[0] === 1 ? "В 1. период H е в I A, а He – в VIII A." : "Периодът започва от Z = " + ptZ(pos[0], 1) + ". Колко места напред е Z = " + z + "?")],
      elSubj(s) + " (Z = " + z + ") е в " + ROMAN[pos[1]] + " A група.");
  }
  var wrong = [];
  [[pos[0], pos[1] + 1], [pos[0], pos[1] - 1], [pos[0] + 1, pos[1]], [pos[0] - 1, pos[1]], [pos[0] + 1, pos[1] - 1]].forEach(function (q) {
    var w = ptZ(q[0], q[1]); if (w && w !== z) wrong.push(PT_SYM[w]);
  });
  for (var d = 1; wrong.length < 3 && d < 20; d++) { if (z + d <= 20 && wrong.indexOf(PT_SYM[z + d]) < 0) wrong.push(PT_SYM[z + d]); }
  return choiceEx(rng, "Кой елемент е в " + pos[0] + ". период и " + ROMAN[pos[1]] + " A група?", s, wrong,
    [hint1, "Елементът е на " + pos[1] + ". място в " + pos[0] + ". период (VIII A е последното). Намери Z и после символа."],
    "Това е " + elName(s) + " (" + s + "), Z = " + z + ".");
});

FULL["chemistry.atoms.pt-structure"] = {
  lesson: [
    { type: "text", html: "<p>В <b>Периодичната таблица</b> елементите са подредени по нарастващ <b>атомен номер Z</b>.</p><ul><li><b>Периодите</b> са хоризонталните редове. Те са 7. Първият има 2 елемента, вторият и третият – по 8.</li><li><b>Групите</b> са вертикалните колони. Те са <b>главни (A)</b> и <b>вторични (B)</b>. Главните групи са 8 и се бележат с римски цифри: I A … VIII A.</li></ul>" },
    { type: "example", html: "<p>Магнезий: Z = 12. Третият период започва с натрий (Z = 11). Mg е второто място → <b>3. период, II A група</b>.</p>" },
    { type: "text", html: "<p>В клетката на всеки елемент пише символът, името, атомният номер и относителната атомна маса. Металите са вляво и долу, неметалите – вдясно и горе. Благородните газове са в <b>VIII A</b> група.</p>" },
    { type: "tip", html: "<p>Групите в таблицата имат и имена: I A – алкални метали, VII A – халогени, VIII A – благородни газове.</p>" }
  ],
  exercises: [
    C("Как се наричат хоризонталните редове в Периодичната таблица?", ["групи", "периоди", "семейства", "колони"], 1,
      ["Колоните са групите.", "Думата идва от „повтаряне“ през определено време."],
      "„Период“ значи нещо, което се повтаря: на всеки нов ред свойствата започват отначало – от активен метал до благороден газ (само първият ред започва с водород). Колоните са групите."),
    N("Колко елемента има в първия период?", 2,
      ["Първият период е най-краткият.", "В него са водородът и хелият."],
      "В 1. период има 2 елемента: H и He."),
    N("Колко главни (A) групи има в Периодичната таблица?", 8,
      ["Номерират се с римски цифри от I до …", "Последната е групата на благородните газове."],
      "Главните групи са 8: от I A до VIII A."),
    C("Алуминият е с Z = 13. В кой период и група е?", ["2. период, III A група", "3. период, III A група", "3. период, I A група", "4. период, III A група"], 1,
      ["Третият период започва с натрия (Z = 11).", "Z = 11 → I A, 12 → II A, 13 → ?"],
      "Третият период започва с натрия (Z = 11, I A). Броим нататък: магнезият е 12, II A, а алуминият – 13, III A. Четвъртият период започва чак от Z = 19."),
    T("Как се казва групата на хелия, неона и аргона? (2 думи)", ["благородни газове", "инертни газове"],
      ["Тези газове почти не реагират.", "Наричат ги „благородни“ …"],
      "Това са благородните газове (VIII A група)."),
    M("Какво пише в клетката на елемент в Периодичната таблица? Избери всички.", ["химичен знак", "име", "атомен номер", "цена", "относителна атомна маса"], [0, 1, 2, 4],
      ["Таблицата дава химични данни.", "Цената не е химично свойство."],
      "В клетката стои това, което важи за елемента навсякъде: знак, име, номер и атомна маса. Цената се мени с пазара и не е свойство на атома."),
    C("Къде в таблицата са повечето неметали?", ["вляво и долу", "вдясно и горе", "само в средата", "само в първия период"], 1,
      ["Металите са повече и са вляво.", "Неметалите са в дясната горна част."],
      "Например азотът, кислородът, флуорът и хлорът са все горе вдясно. Вляво и долу са най-активните метали, като натрий и калий. В първия период има само 2 елемента.")
  ],
  generator: "chemPtStructure"
};

FULL["chemistry.atoms.periodic-law"] = {
  lesson: [
    { type: "text", html: "<p><b>Периодичен закон</b> (Д. И. Менделеев, 1869): свойствата на елементите и на техните вещества се повтарят периодично, когато елементите са подредени по нарастващ атомен номер.</p>" },
    { type: "text", html: "<p>Затова мястото в таблицата казва много за елемента:</p><ul><li>В <b>една група</b> елементите имат сходни свойства и еднаква най-висока валентност спрямо кислорода (обикновено равна на номера на A групата).</li><li>В <b>периода</b> от ляво надясно металните свойства отслабват, а неметалните се засилват.</li><li>В <b>групата</b> отгоре надолу металните свойства се засилват.</li></ul>" },
    { type: "example", html: "<p>Натрий и калий са в I A група: и двата са меки метали и бурно реагират с вода. Във 3. период натрият е активен метал, а хлорът вдясно е активен неметал.</p>" },
    { type: "tip", html: "<p>Менделеев оставил празни места в таблицата и предсказал свойствата на още неоткрити елементи. По-късно ги открили – например галий и германий.</p>" }
  ],
  exercises: [
    C("По какво са подредени елементите в съвременната Периодична таблица?", ["по азбучен ред", "по нарастващ атомен номер", "по цвят", "по годината на откриване"], 1,
      ["Всеки елемент има номер в таблицата.", "Този номер е броят на протоните."],
      "Атомният номер е броят на протоните, затова всеки елемент има точно едно място. Подредени така, елементите с близки свойства попадат в една колона."),
    C("Кой елемент има свойства, най-сходни с тези на натрия?", ["магнезий", "калий", "хлор", "аргон"], 1,
      ["Сходни свойства имат елементите в една група.", "Натрият е в I A група."],
      "Калият е в I A група като натрия, затова свойствата им са сходни."),
    C("Как се менят металните свойства в 3. период от натрий към хлор?", ["отслабват", "засилват се", "не се менят", "първо отслабват, после се засилват"], 0,
      ["Натрият е активен метал, хлорът – неметал.", "От ляво надясно металните свойства …"],
      "В периода от ляво надясно металните свойства отслабват, а неметалните се засилват."),
    T("Кой учен открива Периодичния закон? (фамилия)", ["Менделеев", "Д. И. Менделеев", "Дмитрий Менделеев"],
      ["Руски химик, 1869 г.", "Фамилията започва с „Менд…“."],
      "През 1869 г. той подредил известните елементи и оставил празни места за неоткрити. По-късно ги открили, например елементите галий и германий, и свойствата им съвпаднали с предсказаните."),
    N("Сярата е в VI A група. Каква е най-високата ѝ валентност спрямо кислорода? Напиши я с цифра.", 6,
      ["Най-високата валентност обикновено е равна на номера на A групата.", "Групата е VI A."],
      "Най-високата валентност обикновено е равна на номера на A групата: VI = 6. Пример е SO<sub>3</sub>: три атома O по 2 връзки дават 3 · 2 = 6 за един атом S."),
    M("Кои твърдения за една и съща A група са верни?", ["Елементите имат сходни свойства.", "Отгоре надолу металните свойства се засилват.", "Всички елементи в групата са метали.", "Елементите са подредени по нарастващ Z."], [0, 1, 3],
      ["Помисли за IV A група: въглерод (неметал) и олово (метал).", "Само едно твърдение е грешно."],
      "В групата свойствата са сходни, Z расте надолу и металните свойства се засилват. Но в една група може да има и неметали, и метали."),
    C("Елементът X е в 2. период, вдясно от въглерода. Какво можеш да предположиш?", ["X е по-активен метал от въглерода", "X е неметал", "X е благороден метал", "X е алкален метал"], 1,
      ["Първо си припомни: въглеродът метал ли е, или неметал?", "Вдясно в периода неметалните свойства се засилват."],
      "Въглеродът вече е неметал, а надясно в периода неметалните свойства се засилват. Затова там са азотът, кислородът и флуорът. Алкалните метали са в другия край – вляво."),
    C("Калият реагира с вода по-бурно от натрия. Защо?", ["калият е неметал, а натрият – метал", "калият е по-лек и има по-малък атомен номер от натрия", "металните свойства се засилват надолу", "калият е в друга група"], 2,
      ["Двата елемента са в I A група.", "Калият е под натрия. Как се менят свойствата по тази посока?"],
      "В групата отгоре надолу металните свойства се засилват. Затова калият е по-активен от натрия."),
    N("Фосфорът е във V A група. Каква е най-високата му валентност спрямо кислорода? Напиши я с цифра.", 5,
      ["Гледай номера на групата.", "Превърни римското число V в цифра."],
      "V A група → валентност V. Пример е P<sub>2</sub>O<sub>5</sub>: кислородът дава 5 · 2 = 10 връзки, разделени на 2 атома P – по 5 на всеки."),
    T("Кой халоген е най-горе в VII A група, във 2. период?", ["флуор", "флуорът", "F"],
      ["Атомният му номер е 9.", "Негови съединения има в пастата за зъби."],
      "Това е флуорът (F). Той е най-активният неметал."),
    C("В кой ред металните свойства намаляват отляво надясно?", ["Na, Mg, Al", "Al, Mg, Na", "Mg, Na, Al", "Al, Na, Mg"], 0,
      ["И трите елемента са в 3. период.", "Подреди ги по атомен номер: 11, 12, 13."],
      "В периода металните свойства отслабват отляво надясно: Na, после Mg, после Al."),
    C("Менделеев предсказал свойствата на още неоткрити елементи. Как?", ["претеглил ги в лабораторията си", "по свойствата на съседите им в таблицата", "познал ги по цвета на празните квадратчета", "намерил ги описани в стара книга"], 1,
      ["Той оставил за тях празни места.", "Какво имат общо елементите в една група?"],
      "Елементите в една група си приличат. Менделеев гледал съседите на празното място и предвидил свойствата.")
  ]
};

/* --- Прости вещества и химични съединения --- */
var SIMPLE = ["H2", "O2", "N2", "Cl2", "O3", "Fe", "Cu", "S", "Na", "He", "Br2", "I2", "C", "Al", "Mg", "P", "Zn", "Ag"];
var COMPOUND = ["H2O", "CO2", "NaCl", "CH4", "NH3", "HCl", "CaCO3", "Fe2O3", "CuO", "SO2", "H2SO4", "NaOH", "C6H12O6", "H2O2", "MgO", "KCl", "CuSO4", "Al2O3"];
G("chemSimpleCompound", function (rng) {
  var k = ri(rng, 0, 2);
  if (k === 0) {
    var isS = rng() < 0.5, f = pick(rng, isS ? SIMPLE : COMPOUND), n = Object.keys(comp(f)).length;
    return { type: "choice", prompt: "Веществото " + sp(f) + " е:", choices: ["просто вещество", "химично съединение"], answer: isS ? 0 : 1,
      hints: ["Простото вещество е от атоми на един елемент. Съединението – от атоми на два или повече елемента.", "Преброй различните химични знаци в " + sp(f) + "."],
      explanation: sp(f) + " е от " + pl(n, "елемент", "елемента") + " – " + (isS ? "просто вещество." : "химично съединение.") };
  }
  if (k === 1) {
    var list = shuffle(rng, shuffle(rng, SIMPLE).slice(0, ri(rng, 2, 3)).concat(shuffle(rng, COMPOUND).slice(0, 3)));
    var ans = []; list.forEach(function (f, i) { if (SIMPLE.indexOf(f) >= 0) ans.push(i); });
    return { type: "multi", prompt: "Кои от веществата са прости? Избери всички.", choices: list.map(sp), answer: ans,
      hints: ["Простото вещество съдържа само един химичен знак (с индекс или без).", "Пример: O<sub>2</sub> и Fe са прости, а H<sub>2</sub>O – не."],
      explanation: "Прости вещества са: " + ans.map(function (i) { return sp(list[i]); }).join(", ") + ". Останалите са съединения." };
  }
  var g = pick(rng, COMPOUND), m = Object.keys(comp(g)).length;
  return num("От атомите на колко химични елемента е образувано веществото " + sp(g) + "?", m,
    ["Преброй различните химични знаци. Индексите не се броят.", "Химичният знак започва с главна буква: " + Object.keys(comp(g)).join(", ") + "."],
    sp(g) + " е от " + pl(m, "елемент", "елемента") + ": " + Object.keys(comp(g)).join(", ") + ".");
});

FULL["chemistry.formulas.simple-compound"] = {
  lesson: [
    { type: "text", html: "<p><b>Просто вещество</b> – образувано от атоми на <b>един</b> химичен елемент: O<sub>2</sub>, H<sub>2</sub>, Fe, S.</p><p><b>Химично съединение</b> – образувано от атоми на <b>два или повече</b> елемента: H<sub>2</sub>O, CO<sub>2</sub>, NaCl.</p>" },
    { type: "example", html: "<p>Модел: две свързани червени топчета (O<sub>2</sub>) е просто вещество. Едно червено и две бели топчета (H<sub>2</sub>O) – съединение, защото топчетата са от два вида.</p>" },
    { type: "tip", html: "<p>Внимавай: <b>елементът</b> е вид атоми, а <b>простото вещество</b> е веществото от тях. Кислородът в състава на водата е елемент. Кислородът, който дишаме (O<sub>2</sub>), е просто вещество. Един елемент може да образува няколко прости вещества: O<sub>2</sub> и O<sub>3</sub> (озон).</p>" }
  ],
  exercises: [
    C("Кое от тези е химично съединение?", ["O<sub>2</sub>", "NaCl и вода, смесени заедно", "CO<sub>2</sub>", "N<sub>2</sub>"], 2,
      ["Съединението има поне два различни химични знака.", "Кое вещество има C и O?"],
      "CO<sub>2</sub> е от въглерод и кислород – съединение."),
    M("Кои са прости вещества? Избери всички.", ["H<sub>2</sub>", "H<sub>2</sub>O", "Cu", "NaCl", "O<sub>3</sub>"], [0, 2, 4],
      ["Търси формули само с един химичен знак.", "O<sub>3</sub> е от един елемент, макар и с индекс 3."],
      "Брой знаците на елементи, а не цифрите: в H<sub>2</sub>, Cu и O<sub>3</sub> има само по един елемент. H<sub>2</sub>O и NaCl са от по два, затова са съединения."),
    N("От колко химични елемента е образувана захарозата C<sub>12</sub>H<sub>22</sub>O<sub>11</sub>?", 3,
      ["Броим различните знаци, не атомите.", "Знаците са C, H и O."],
      "Елементите са 3: въглерод, водород и кислород."),
    C("Модел: две еднакви жълти топчета, свързани едно с друго. Какво е изобразено?", ["молекула на просто вещество", "молекула на химично съединение", "смес", "два различни елемента"], 0,
      ["Топчетата са еднакви – значи атомите са от един елемент.", "Такава е молекулата на Cl<sub>2</sub>."],
      "Еднакви атоми → просто вещество."),
    T("Как се казва простото вещество O<sub>3</sub>? (1 дума)", ["озон"],
      ["То пази Земята от ултравиолетовите лъчи.", "Започва с „оз…“."],
      "Молекулата му е от 3 атома кислород, а на кислорода, който дишаме – от 2. И двете са от един елемент, но са различни вещества. Високо в атмосферата то спира ултравиолетовите лъчи."),
    C("В кое изречение „кислород“ е <b>просто вещество</b>?", ["Водата е съставена от кислород и водород.", "Рибите дишат разтворения във водата кислород.", "Кислородът е елемент от 2. период.", "Ръждата съдържа кислород."], 1,
      ["Простото вещество е нещо, което съществува самостоятелно като газ, течност или твърдо тяло.", "Кой кислород може да се вдиша?"],
      "Разтвореният кислород, който рибите дишат, е простото вещество O<sub>2</sub>. В другите изречения става дума за елемента."),
    C("Колко различни прости вещества има сред: H<sub>2</sub>, Fe, H<sub>2</sub>O, O<sub>2</sub>, NaCl?", ["1", "2", "3", "5"], 2,
      ["Прости са само тези с един химичен знак.", "H<sub>2</sub>, Fe и O<sub>2</sub> …"],
      "Това са H<sub>2</sub>, Fe и O<sub>2</sub>. Цифрата 2 не ги прави съединения: двата атома в молекулата са еднакви. Във водата и в готварската сол NaCl се свързват два различни елемента.")
  ],
  generator: "chemSimpleCompound"
};

/* --- Наименования на бинарни съединения (метал + O, S, Cl, Br) --- */
var BIN_AN = ANIONS.filter(function (a) { return !a[3]; });
function binName(m, a) { return m[2] + " " + a[2]; }
function binFormula(m, a) { var L = lcm(m[1], a[1]); return mkFormula(m[0], L / m[1], a[0], L / a[1], false); }
G("chemNamingBinary", function (rng) {
  var m, a;
  do { m = pick(rng, METALS); a = pick(rng, BIN_AN); } while (BAD[m[0] + m[1] + a[0]]);
  var f = binFormula(m, a), name = binName(m, a);
  var wrong = [];
  BIN_AN.forEach(function (b) { if (b !== a) wrong.push(binName(m, b)); });
  METALS.forEach(function (n) { if (n[0] === m[0] && n[1] !== m[1]) wrong.unshift(binName(n, a)); });
  wrong = shuffle(rng, wrong.slice(0, 2)).concat(shuffle(rng, wrong.slice(2)));
  var hasVar = METALS.some(function (n) { return n[0] === m[0] && n[1] !== m[1]; });
  if (rng() < 0.5) {
    return choiceEx(rng, "Как се нарича съединението " + sp(f) + "?", name, wrong,
      ["Името е от две думи: прилагателно от метала + неметала с наставка „-ид“ (оксид, сулфид, хлорид, бромид).",
        hasVar ? "Желязото и медта имат различни валентности – тя се пише с римска цифра в скоби. Намери я по формулата." : "Металът е " + elName(m[0]) + ", неметалът е " + elName(a[0]) + "."],
      sp(f) + " е " + name + ".");
  }
  var wf = [];
  [[1, 1], [2, 1], [1, 2], [2, 3], [3, 2], [1, 3]].forEach(function (p) {
    var w = sp(mkFormula(m[0], p[0], a[0], p[1], false));
    if (w !== sp(f) && p[0] * m[1] !== p[1] * a[1] && wf.indexOf(w) < 0) wf.push(w);
  });
  return choiceEx(rng, "Коя е формулата на " + name + "? Валентността на " + a[0] + " е " + ROMAN[a[1]] + (hasVar ? "." : ", а на " + m[0] + " – " + ROMAN[m[1]] + "."), sp(f), shuffle(rng, wf),
    ["Първо знакът на метала, после на неметала. Индексите намираш по валентностите (чрез НОК).",
      "Валентност на " + m[0] + ": " + ROMAN[m[1]] + ", на " + a[0] + ": " + ROMAN[a[1]] + ". НОК(" + m[1] + ", " + a[1] + ") = " + lcm(m[1], a[1]) + "."],
    name + " е " + sp(f) + ".");
});

FULL["chemistry.formulas.naming-binary"] = {
  lesson: [
    { type: "text", html: "<p><b>Бинарно</b> съединение е от два елемента. Името му има две части:</p><ol><li><b>прилагателно от първия елемент</b>: натриев, калциев, алуминиев, въглероден, серен;</li><li><b>втория елемент с наставка „-ид“</b>: O → оксид, S → сулфид, Cl → хлорид, Br → бромид, I → йодид.</li></ol>" },
    { type: "example", html: "<p>NaCl – натриев хлорид; CaO – калциев оксид; Al<sub>2</sub>S<sub>3</sub> – алуминиев сулфид.</p>" },
    { type: "text", html: "<p>Ако елементът има <b>различни валентности</b>, тя се пише с римска цифра в скоби: FeCl<sub>2</sub> – железен(II) хлорид, FeCl<sub>3</sub> – железен(III) хлорид; SO<sub>2</sub> – серен(IV) оксид, SO<sub>3</sub> – серен(VI) оксид.</p>" },
    { type: "tip", html: "<p>Може да се посочи и броят на атомите с представки: моно- (1), ди- (2), три- (3), пента- (5). CO – въглероден оксид, CO<sub>2</sub> – въглероден диоксид.</p>" }
  ],
  exercises: [
    C("Как се нарича NaCl?", ["натриев хлорид", "хлорен натрид", "натриев хлорат", "натриев оксид"], 0,
      ["Първо прилагателно от метала, после неметалът с „-ид“.", "Na е натрий. Как се казва съединението на хлора с метал?"],
      "NaCl е натриев хлорид – готварската сол."),
    T("Напиши името на CaO (2 думи).", ["калциев оксид"],
      ["Името е от две думи: прилагателно от метала и име на неметала с наставка „-ид“.", "Ca е калций. Как се наричат съединенията с кислород?"],
      "CaO е калциев оксид (негасена вар)."),
    C("Как се нарича Fe<sub>2</sub>O<sub>3</sub>?", ["железен(II) оксид", "железен(III) оксид", "железен диоксид", "железен оксидит"], 1,
      ["Желязото има валентност II или III. Намери я по формулата.", "3 · II = 6 = 2 · x → x = III."],
      "В Fe<sub>2</sub>O<sub>3</sub> желязото е тривалентно: железен(III) оксид."),
    C("Кое е името на SO<sub>3</sub>?", ["серен(IV) оксид", "серен(VI) оксид", "сулфатен оксид", "серен сулфид"], 1,
      ["Кислородът е двувалентен. 3 атома O дават 3 · 2 = 6.", "Валентността на сярата е 6 → VI."],
      "Кислородът е II-валентен: 3 · 2 = 6 връзки за един атом S, значи сярата е VI-валентна. Серен(IV) оксид е SO<sub>2</sub>, а в сулфидите няма кислород."),
    T("Напиши формулата на магнезиев хлорид. Mg е II-валентен, Cl е I-валентен.", fAns("MgCl2"),
      ["НОК(2, 1) = 2. Индекс на Mg: 2 : 2 = 1, на Cl: 2 : 1 = 2.", "Mg и два атома Cl."],
      "MgCl<sub>2</sub>. Пиши индексите като обикновени цифри: MgCl2."),
    C("Как се нарича Al<sub>2</sub>S<sub>3</sub>?", ["алуминиев сулфат", "алуминиев сулфид", "алуминиев оксид", "серен алуминид"], 1,
      ["Съединението е само от Al и S – няма кислород.", "Имената на съединенията от два елемента завършват на „-ид“, а „-ат“ значи, че има и кислород."],
      "Al<sub>2</sub>S<sub>3</sub> е алуминиев сулфид. „Сулфат“ е друго – там има и кислород."),
    C("Въглероден диоксид е:", ["CO", "CO<sub>2</sub>", "C<sub>2</sub>O", "CO<sub>3</sub>"], 1,
      ["„Ди-“ значи две.", "Два атома кислород."],
      "„Ди-“ значи две: на един атом C има два атома O. CO е въглероден оксид – отровният угарен газ. Разликата е само един атом, но веществата са съвсем различни.")
  ],
  generator: "chemNamingBinary"
};

  /* ===== full-g7b.js ===== */
/* ---------- 7. клас: метали и неметали, класове, индикатори, неутрализация ---------- */

var MET_S = ["Na", "K", "Li", "Mg", "Ca", "Al", "Fe", "Cu", "Zn", "Ag", "Au", "Hg", "Pb", "Ba"];
var NON_S = ["H", "C", "N", "O", "F", "P", "S", "Cl", "Br", "I", "He", "Ne", "Ar"];
G("chemMetalNonmetal", function (rng) {
  if (rng() < 0.6) {
    var isM = rng() < 0.5, s = pick(rng, isM ? MET_S : NON_S);
    return { type: "choice", prompt: "Простото вещество на елемента " + elName(s) + " (" + s + ") е:", choices: ["метал", "неметал"], answer: isM ? 0 : 1,
      hints: ["Металите са вляво и долу в Периодичната таблица, неметалите – вдясно и горе. Благородните газове също са неметали.",
        "Помисли: блести ли веществото, провежда ли ток? " + (s === "Hg" ? "Живакът е течен, но блести и провежда ток." : "")],
      explanation: elSubj(s) + " е " + (isM ? "метал." : "неметал.") };
  }
  var list = shuffle(rng, shuffle(rng, MET_S).slice(0, ri(rng, 2, 3)).concat(shuffle(rng, NON_S).slice(0, 3)));
  var ans = []; list.forEach(function (s, i) { if (MET_S.indexOf(s) >= 0) ans.push(i); });
  return { type: "multi", prompt: "Кои от тези елементи образуват метали? Избери всички.", choices: list.map(function (s) { return elName(s) + " (" + s + ")"; }), answer: ans,
    hints: ["Металите провеждат ток и топлина и имат метален блясък.", "Неметали са H, C, N, O, P, S, халогените и благородните газове."],
    explanation: "Метали са: " + ans.map(function (i) { return elName(list[i]); }).join(", ") + "." };
});

FULL["chemistry.compounds.metals-nonmetals"] = {
  lesson: [
    { type: "text", html: "<p>Простите вещества са <b>метали</b> и <b>неметали</b>.</p><table><tr><th>Метали</th><th>Неметали</th></tr><tr><td>метален блясък</td><td>обикновено без блясък</td></tr><tr><td>провеждат ток и топлина</td><td>обикновено не провеждат</td></tr><tr><td>ковки, пластични</td><td>твърдите са крехки</td></tr><tr><td>твърди при стайна температура (без живака)</td><td>газове, течност (бром) или твърди</td></tr></table>" },
    { type: "text", html: "<p>В Периодичната таблица металите са <b>вляво и долу</b>, неметалите – <b>вдясно и горе</b>. Металите са много повече.</p>" },
    { type: "example", html: "<p>Медта (Cu) блести, огъва се и провежда ток – метал. Сярата (S) е жълта, чуплива и не провежда ток – неметал.</p>" },
    { type: "tip", html: "<p>Изключения: живакът е метал, но е течен; графитът (въглерод) е неметал, но провежда ток.</p>" }
  ],
  exercises: [
    C("Кое вещество е метал?", ["алуминий", "сяра", "кислород", "йод"], 0,
      ["Металите блестят и провеждат ток.", "От кой метал се прави фолиото?"],
      "Алуминият блести, огъва се и провежда ток – от него са фолиото и много жици. Сярата е чуплива, кислородът е газ. Йодът блести, но кристалите му са крехки и той е неметал."),
    M("Кои свойства са типични за металите? Избери всички.", ["метален блясък", "провеждат електричен ток", "крехки са", "ковки са"], [0, 1, 3],
      ["Помисли за медна жица и за железен пирон.", "Крехкостта е типична за твърдите неметали."],
      "Представи си медна жица: блести, огъва се и провежда ток. Удариш ли метал с чук, той се сплесква. Крехките вещества, като сярата, се чупят – това е типично за неметалите."),
    C("Кой метал е течен при стайна температура?", ["желязо", "живак", "мед", "натрий"], 1,
      ["Използвал се е в старите термометри.", "Химичният му знак е Hg."],
      "Живакът (Hg) е единственият течен метал при стайна температура."),
    C("Къде са неметалите в Периодичната таблица?", ["вляво и долу", "вдясно и горе", "в средата", "само в последния ред"], 1,
      ["Металите са вляво.", "Халогените и благородните газове са вдясно."],
      "Мислено прекарай стъпаловидна линия от бора надолу и надясно: над нея са неметалите, под нея и вляво – металите. Водородът е изключение – той е неметал, но стои вляво."),
    T("Неметалът, който е течен при стайна температура, е … (1 дума)", ["бром", "Br", "Br2"],
      ["Той е червенокафява течност.", "Халоген, знак Br."],
      "Бромът е единственият течен неметал при стайна температура."),
    C("Елемент образува жълто чупливо вещество, което не провежда ток. То е:", ["метал", "неметал"], 1,
      ["Чупливо и без ток – типично за …", "Това е описание на сярата."],
      "Металите се огъват, а не се чупят, и провеждат ток. Това вещество няма нито едното, нито другото свойство. По описание прилича на сярата.")
  ],
  generator: "chemMetalNonmetal"
};

/* --- Оксиди, киселини, основи, соли --- */
var CLS = {
  "оксид": ["CaO", "Na2O", "CuO", "Fe2O3", "MgO", "CO2", "SO2", "SO3", "P2O5", "ZnO", "K2O"],
  "киселина": ["HCl", "H2SO4", "HNO3", "H3PO4", "H2CO3", "H2S", "HBr"],
  "основа": ["NaOH", "KOH", "Ca(OH)2", "Mg(OH)2", "Cu(OH)2", "Fe(OH)3", "Ba(OH)2"],
  "сол": ["NaCl", "CaCO3", "CuSO4", "KNO3", "Na2SO4", "AgNO3", "BaCl2", "K3PO4", "MgCl2", "FeCl3", "Na2CO3", "ZnSO4"]
};
var CLS_N = ["оксид", "киселина", "основа", "сол"];
var CLS_WHY = {
  "оксид": "два елемента, единият е кислород",
  "киселина": "започва с водород (H), след който е киселинен остатък",
  "основа": "метал и хидроксидни групи OH",
  "сол": "метал и киселинен остатък"
};
G("chemClassify", function (rng) {
  if (rng() < 0.65) {
    var c = pick(rng, CLS_N), f = pick(rng, CLS[c]);
    return { type: "choice", prompt: "Към кой клас е веществото " + sp(f) + "?", choices: CLS_N.slice(), answer: CLS_N.indexOf(c),
      hints: ["Оксид: E + O. Киселина: H + остатък. Основа: метал + OH. Сол: метал + остатък.", "Започва ли формулата с H? Има ли група OH? Колко елемента има?"],
      explanation: sp(f) + " е " + c + ": " + CLS_WHY[c] + "." };
  }
  var t = pick(rng, CLS_N), list = shuffle(rng, CLS[t]).slice(0, ri(rng, 2, 3));
  CLS_N.forEach(function (o) { if (o !== t) list.push(pick(rng, CLS[o])); });
  list = shuffle(rng, list);
  var ans = []; list.forEach(function (f, i) { if (CLS[t].indexOf(f) >= 0) ans.push(i); });
  var plural = { "оксид": "оксиди", "киселина": "киселини", "основа": "основи", "сол": "соли" }[t];
  return { type: "multi", prompt: "Кои от веществата са " + plural + "? Избери всички.", choices: list.map(sp), answer: ans,
    hints: ["Признак: " + CLS_WHY[t] + ".", "Провери всяка формула поотделно."],
    explanation: plural.charAt(0).toUpperCase() + plural.slice(1) + " са: " + ans.map(function (i) { return sp(list[i]); }).join(", ") + "." };
});

FULL["chemistry.compounds.classes"] = {
  lesson: [
    { type: "text", html: "<p>Повечето неорганични съединения са от четири класа:</p><ul><li><b>Оксиди</b> – от два елемента, единият е кислород: CaO, CO<sub>2</sub>, Fe<sub>2</sub>O<sub>3</sub>.</li><li><b>Киселини</b> – водород + киселинен остатък: HCl, H<sub>2</sub>SO<sub>4</sub>, HNO<sub>3</sub>.</li><li><b>Основи</b> (хидроксиди) – метал + хидроксидни групи OH: NaOH, Ca(OH)<sub>2</sub>.</li><li><b>Соли</b> – метал + киселинен остатък: NaCl, CaCO<sub>3</sub>, CuSO<sub>4</sub>.</li></ul>" },
    { type: "example", html: "<p>H<sub>2</sub>SO<sub>4</sub> започва с H → киселина. Na<sub>2</sub>SO<sub>4</sub> има същия остатък SO<sub>4</sub>, но с метал вместо водород → сол.</p>" },
    { type: "tip", html: "<p>Солта е като киселина, в която водородът е заменен с метал. Затова солите и киселините имат общи остатъци: Cl, SO<sub>4</sub>, NO<sub>3</sub>, CO<sub>3</sub>, PO<sub>4</sub>.</p>" }
  ],
  exercises: [
    C("Към кой клас е H<sub>2</sub>SO<sub>4</sub>?", ["оксид", "киселина", "основа", "сол"], 1,
      ["С кой елемент започва формулата?", "Така започват HCl и HNO<sub>3</sub>. Какви вещества са те?"],
      "Формулата започва с водород, а след него стои киселинен остатък SO<sub>4</sub>. Кислород има, но елементите са три, затова не е оксид. С метал на мястото на H би била сол."),
    C("Към кой клас е Ca(OH)<sub>2</sub>?", ["оксид", "киселина", "основа", "сол"], 2,
      ["Има ли група OH?", "Метал + хидроксидни групи."],
      "Ca(OH)<sub>2</sub> (калциева основа, гасена вар) е основа."),
    M("Кои са оксиди? Избери всички.", ["CO<sub>2</sub>", "NaCl", "CuO", "KOH", "P<sub>2</sub>O<sub>5</sub>"], [0, 2, 4],
      ["Оксидът е от точно два елемента, единият е O.", "KOH има три елемента."],
      "Във всяка от тези формули има точно два елемента и единият е кислород. KOH също съдържа кислород, но има три елемента – той е основа. В NaCl кислород няма."),
    C("Кое вещество е сол?", ["HNO<sub>3</sub>", "KNO<sub>3</sub>", "NaOH", "SO<sub>2</sub>"], 1,
      ["Солта е метал + киселинен остатък.", "Остатъкът NO<sub>3</sub> с метала калий."],
      "KNO<sub>3</sub> (калиев нитрат) е сол."),
    T("Как се казва групата OH в основите? (1–2 думи)", ["хидроксидна", "хидроксидна група", "хидроксид", "хидроксилна група", "хидроксилна"],
      ["Спомни си другото име на основите.", "Основите са хидроксиди: „хидро-“ (водород) + „оксид“ (кислород)."],
      "Името казва състава: „хидро“ идва от водорода, „оксид“ – от кислорода. Групата е едновалентна, затова при двувалентния калций групите са две: Ca(OH)<sub>2</sub>."),
    C("Какво общо имат HCl и NaCl?", ["и двете са киселини", "имат еднакъв остатък Cl", "и двете са основи", "и двете са оксиди"], 1,
      ["Едната е киселина, другата е сол.", "Виж какво стои след H и след Na."],
      "И в двете има остатъка Cl: HCl е киселина, NaCl е сол.")
  ],
  generator: "chemClassify"
};

FULL["chemistry.compounds.indicators"] = {
  lesson: [
    { type: "text", html: "<p><b>Индикаторите</b> са вещества, които менят цвета си в киселина и в основа. Така разпознаваме разтвора, без да го опитваме.</p><table><tr><th>Индикатор</th><th>кисел</th><th>неутрален</th><th>основен</th></tr><tr><td>лакмус</td><td>червен</td><td>виолетов</td><td>син</td></tr><tr><td>фенолфталеин</td><td>безцветен</td><td>безцветен</td><td>малинов</td></tr></table>" },
    { type: "example", html: "<p><b>Опит.</b> В три епруветки има солна киселина, вода и разтвор на натриева основа. Капваме лакмус: червено → киселината, виолетово → водата, синьо → основата.</p>" },
    { type: "text", html: "<p><b>Протокол</b> на опита: цел, нужни вещества и прибори, ход на работата, наблюдения (какво видях), извод (какво доказах). Наблюдението и изводът са различни неща: „разтворът стана син“ е наблюдение, „разтворът е основа“ е извод.</p>" },
    { type: "tip", html: "<p>Фенолфталеинът не различава кисел от неутрален разтвор – и в двата е безцветен. Затова за киселина ползваме лакмус.</p>" }
  ],
  exercises: [
    C("Какъв цвят има лакмусът в солна киселина?", ["син", "червен", "виолетов", "безцветен"], 1,
      ["Солната киселина е кисел разтвор.", "В основа лакмусът е син. А в обратната среда?"],
      "Киселините оцветяват лакмуса в червено, основите – в синьо, а в чиста вода той е виолетов. Безцветен в киселина остава друг индикатор – фенолфталеинът."),
    C("Капваш фенолфталеин в разтвор и той става малинов. Разтворът е:", ["кисел", "неутрален", "основен"], 2,
      ["Фенолфталеинът се оцветява само в един вид разтвор.", "В киселина и вода остава безцветен."],
      "Малиновият цвят на фенолфталеина показва основен разтвор."),
    C("Фенолфталеинът остава безцветен. Какво можеш да кажеш?", ["разтворът е киселина", "разтворът не е основен – кисел или неутрален", "разтворът е основа", "разтворът е вода"], 1,
      ["Фенолфталеинът е безцветен в два вида разтвори.", "Кои са те?"],
      "Фенолфталеинът става малинов само в основа, а в киселина и във вода е безцветен. Затова знаем какво разтворът не е, но не и какво точно е. За това ни трябва лакмус."),
    T("Какъв цвят има лакмусът в разтвор на натриева основа?", ["син", "синя", "синьо"],
      ["Натриевата основа е основен разтвор.", "Обратното на червено при киселините."],
      "Натриевата основа е основен разтвор, а всички основни разтвори оцветяват лакмуса в синьо. Червено би значело киселина, а виолетово – неутрален разтвор."),
    M("Кое от изброеното е <b>наблюдение</b>, а не извод?", ["Лакмусът стана червен.", "Разтворът е киселина.", "Отделиха се мехурчета.", "В епруветката има основа."], [0, 2],
      ["Наблюдение е това, което виждаш с очите си.", "Изводът е какво заключаваш от видяното."],
      "Наблюдения са промяната на цвета и мехурчетата. „Киселина“ и „основа“ са изводи."),
    C("Защо в лабораторията не опитваме разтворите на вкус, а ползваме индикатор?", ["защото индикаторът е по-евтин", "защото киселините и основите разяждат и могат да са отровни", "защото вкусът е еднакъв", "няма причина"], 1,
      ["Спомни си правилата за безопасност.", "Киселините и основите са корозивни."],
      "Веществата могат да разяждат и да отравят. Индикаторът е безопасен начин да ги разпознаем."),
    C("Какъв цвят има фенолфталеинът в разтвор на натриева основа?", ["малинов", "безцветен", "син", "червен"], 0,
      ["Фенолфталеинът променя цвета си само в основа.", "В киселина и във вода той няма цвят. В основа става ярък."],
      "В основа безцветният фенолфталеин изведнъж става ярък. Синьото е цветът на лакмуса в основа – не смесвай двата индикатора."),
    C("Капваш лакмус и разтворът става виолетов. Какъв е разтворът?", ["кисел", "неутрален", "основен", "не може да се каже"], 1,
      ["Виолетовият е „средният“ цвят на лакмуса.", "Червено – кисело, синьо – основа, а виолетово?"],
      "Виолетовият лакмус показва неутрален разтвор, напр. вода."),
    C("Имаш три епруветки без надпис: киселина, вода и основа. С кой един индикатор можеш да различиш и трите?", ["фенолфталеин", "вода", "лакмус", "готварска сол"], 2,
      ["Трябва ти индикатор с три различни цвята.", "Фенолфталеинът е безцветен и в киселина, и във вода."],
      "Лакмусът е червен в киселина, виолетов във вода и син в основа – три цвята за три разтвора."),
    M("Кои части има протоколът на опита? Избери всички.", ["цел", "наблюдения", "извод", "оценка от учителя"], [0, 1, 2],
      ["Протоколът описва какво искаш да докажеш, какво видя и какво доказа.", "Едно от изброените не се пише от ученика."],
      "Протоколът има цел, вещества и прибори, ход, наблюдения и извод.")
  ]
};

/* --- Неутрализация: основа + киселина → сол + вода --- */
var BASES = [["Na", 1, "натриев", "натриева основа"], ["K", 1, "калиев", "калиева основа"], ["Ca", 2, "калциев", "калциева основа"], ["Ba", 2, "бариев", "бариева основа"], ["Mg", 2, "магнезиев", "магнезиева основа"]];
var ACIDS = [["Cl", 1, "хлорид", "солна киселина", false], ["NO3", 1, "нитрат", "азотна киселина", true], ["SO4", 2, "сулфат", "сярна киселина", true], ["PO4", 3, "фосфат", "фосфорна киселина", true]];
function baseF(b) { return b[1] > 1 ? b[0] + "(OH)" + b[1] : b[0] + "OH"; }
function acidF(a) { return "H" + (a[1] > 1 ? a[1] : "") + a[0]; }
G("chemNeutralization", function (rng) {
  var b = pick(rng, BASES), a = pick(rng, ACIDS), L = lcm(b[1], a[1]), nb = L / b[1], na = L / a[1];
  var salt = mkFormula(b[0], nb, a[0], na, a[4]);
  var eq = term(nb, baseF(b)) + " + " + term(na, acidF(a)) + " → " + sp(salt) + " + " + term(L, "H2O");
  var k = rng() < 0.5 ? 0 : 1;
  if (k === 0) {
    var wrong = [];
    [[1, 1], [nb, na + 1], [na, nb], [nb + 1, na], [b[1], a[1]]].forEach(function (p) {
      if (p[0] * b[1] === p[1] * a[1]) return;
      var w = sp(mkFormula(b[0], p[0], a[0], p[1], a[4])); if (wrong.indexOf(w) < 0) wrong.push(w);
    });
    if (a[4] && na > 1) wrong.unshift(sp(mkFormula(b[0], nb, a[0], na, a[4], true)));
    return choiceEx(rng, "Неутрализация: " + b[3] + " + " + a[3] + " → сол + вода. Коя е формулата на солта? Валентности: " + b[0] + " – " + ROMAN[b[1]] + ", " + a[0] + " – " + ROMAN[a[1]] + ".", sp(salt), wrong,
      ["Солта е от метала на основата и остатъка на киселината (" + a[0] + ").", "НОК(" + b[1] + ", " + a[1] + ") = " + L + ". Индекс на " + b[0] + ": " + nb + ", на " + a[0] + ": " + na + "."],
      "Солта е " + sp(salt) + " (" + b[2] + " " + a[2] + "). Уравнение: " + eq + ".");
  }
  return num("Изравни: " + sp(baseF(b)) + " + " + sp(acidF(a)) + " → " + sp(salt) + " + H<sub>2</sub>O. Какъв е коефициентът пред H<sub>2</sub>O?", L,
    ["Всяка група OH от основата и всеки H от киселината дават една молекула вода.", "Първо изравни солта: пред основата е " + nb + ", пред киселината – " + na + ". Колко групи OH има тогава вляво?"],
    "Изравнено: " + eq + ". Коефициентът пред водата е " + L + ".");
});

FULL["chemistry.compounds.neutralization"] = {
  lesson: [
    { type: "text", html: "<p><b>Неутрализация</b> е реакцията между киселина и основа. Получават се <b>сол и вода</b>:</p><p>киселина + основа → сол + вода</p><p>NaOH + HCl → NaCl + H<sub>2</sub>O</p>" },
    { type: "text", html: "<p>При неутрализацията се отделя топлина. Ако основата и киселината са в точното отношение, разтворът става неутрален. Това се вижда с индикатор: малиновият фенолфталеин в основата се обезцветява, когато добавим достатъчно киселина.</p>" },
    { type: "example", html: "<p>Ca(OH)<sub>2</sub> + 2HCl → CaCl<sub>2</sub> + 2H<sub>2</sub>O. Двете групи OH се съединяват с двата H от 2HCl в две молекули вода.</p>" },
    { type: "tip", html: "<p>В живота: лекарства срещу киселини в стомаха съдържат слаба основа (например Mg(OH)<sub>2</sub>). Киселите почви се третират с вар.</p>" }
  ],
  exercises: [
    C("Какво се получава при неутрализация?", ["оксид и водород", "сол и вода", "киселина и метал", "основа и кислород"], 1,
      ["Реагират киселина и основа.", "Металът от основата и остатъкът от киселината образуват …"],
      "Киселина + основа → сол + вода."),
    C("NaOH + HCl → ? + H<sub>2</sub>O", ["NaCl", "NaH", "Na<sub>2</sub>O", "ClOH"], 0,
      ["Солта е от натрия и остатъка Cl.", "Натрият и хлорът са едновалентни."],
      "NaOH + HCl → NaCl + H<sub>2</sub>O."),
    N("Изравни: Ca(OH)<sub>2</sub> + HCl → CaCl<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред HCl?", 2,
      ["В CaCl<sub>2</sub> има 2 атома Cl.", "Всяка молекула HCl носи само 1 атом Cl."],
      "Ca(OH)<sub>2</sub> + 2HCl → CaCl<sub>2</sub> + 2H<sub>2</sub>O."),
    C("В основа с фенолфталеин (малинов цвят) капваш киселина. Цветът изчезва. Какво стана?", ["основата се неутрализира", "отдели се газ", "киселината стана основа", "индикаторът изгоря"], 0,
      ["Фенолфталеинът е малинов само в основна среда.", "Основата е изразходвана от киселината."],
      "Киселината неутрализира основата и разтворът вече не е основен."),
    M("Кои твърдения за неутрализацията са верни?", ["Отделя се топлина.", "Получава се сол.", "Получава се водород.", "Получава се вода."], [0, 1, 3],
      ["Водород се получава при метал + киселина, не тук.", "Продуктите са два."],
      "NaOH + HCl → NaCl + H<sub>2</sub>O: вдясно са сол и вода, а епруветката се затопля. Водородът от киселината остава във водата. Като газ той се отделя при метал с киселина."),
    T("Как се нарича реакцията между киселина и основа? (1 дума)", ["неутрализация", "неутрализиране"],
      ["Получава се неутрален разтвор.", "Започва с „неутр…“."],
      "Киселината и основата взаимно се обезсилват. Ако са в точното отношение, разтворът вече не е нито кисел, нито основен, а неутрален – оттам е и името.")
  ],
  generator: "chemNeutralization"
};

  /* ===== full-g7c.js ===== */
/* ---------- 7. клас: алкални метали, халогени, околна среда ---------- */

FULL["chemistry.groups.alkali-metals"] = {
  lesson: [
    { type: "text", html: "<p><b>Алкалните метали</b> са в <b>I A група</b>: литий (Li), натрий (Na), калий (K), рубидий (Rb), цезий (Cs), франций (Fr). Името идва от „алкали“ – основи: с вода те дават основи.</p>" },
    { type: "text", html: "<ul><li>Меки са – режат се с нож. Прясно отрязани блестят, но бързо потъмняват на въздуха.</li><li>Леки са: литият, натрият и калият плуват по водата.</li><li>Много активни са – пазят се под слой петрол (газ), за да не реагират с въздуха и влагата.</li><li>Във всичките си съединения са едновалентни (I).</li></ul>" },
    { type: "example", html: "<p>2K + 2H<sub>2</sub>O → 2KOH + H<sub>2</sub>↑. Калият реагира с водата още по-бурно от натрия – отделеният водород се запалва.</p>" },
    { type: "tip", html: "<p>В групата отгоре надолу активността <b>расте</b>: Li &lt; Na &lt; K.</p>" }
  ],
  exercises: [
    C("В коя група са алкалните метали?", ["I A", "II A", "VII A", "VIII A"], 0,
      ["Те са в първата колона на таблицата.", "Литий, натрий, калий…"],
      "Това е първата колона: литий, натрий, калий и под тях. Номерът на групата съвпада с валентността им – I. Халогените са във VII A, а благородните газове – във VIII A, в другия край на таблицата."),
    C("Защо натрият се пази под слой петрол?", ["за да не изсъхне", "за да не реагира с кислорода и влагата от въздуха", "за да не се стопи", "за да свети"], 1,
      ["Натрият е много активен.", "Той реагира с вещества от въздуха."],
      "Петролът го отделя от въздуха – там има кислород и водни пари."),
    M("Кои свойства са общи за алкалните метали? Избери всички.", ["меки са и се режат с нож", "реагират с вода", "тежки са и потъват", "едновалентни са"], [0, 1, 3],
      ["Литият, натрият и калият плуват по водата.", "Само едно твърдение е грешно."],
      "Алкалните метали са меки, реагират с вода и са едновалентни. Литият, натрият и калият дори плуват по водата."),
    C("Кой метал реагира най-бурно с вода?", ["литий", "натрий", "калий"], 2,
      ["В групата отгоре надолу активността расте.", "Кой е най-долу от трите?"],
      "Калият е най-долу от трите – най-активен."),
    T("Какъв газ се отделя, когато алкален метал реагира с вода? (1 дума)", ["водород", "H2", "Н2"],
      ["Газът е най-лекият.", "Знакът му е H."],
      "Отделя се водород: 2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>."),
    N("Каква е валентността на калия в KOH? Напиши я с цифра.", 1,
      ["Групата OH е едновалентна.", "Алкалните метали са в I A група."],
      "Калият е едновалентен (I)."),
    C("Кой от тези елементи НЕ е алкален метал?", ["литий", "натрий", "калий", "калций"], 3,
      ["Алкалните метали са в I A група.", "Един от изброените е във II A група и е двувалентен."],
      "Калцият е във II A група. Литий, натрий и калий са алкални метали."),
    T("Какво вещество остава в разтвора, когато натрий реагира с вода? Напиши формулата.", ["NaOH", "NaОН"],
      ["2Na + 2H<sub>2</sub>O → 2? + H<sub>2</sub>↑", "Това е натриева основа."],
      "2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>↑. В разтвора остава натриева основа NaOH."),
    C("Калий реагира с вода и в разтвора капваш фенолфталеин. Какъв цвят ще стане?", ["малинов", "безцветен", "червен", "зелен"], 0,
      ["При реакцията се получава KOH.", "Какъв е фенолфталеинът в основа?"],
      "Получава се основата KOH, а в основа фенолфталеинът е малинов."),
    N("Изравни: Li + H<sub>2</sub>O → LiOH + H<sub>2</sub>. Какъв е коефициентът пред Li?", 2,
      ["Вдясно водородът е в LiOH и в H<sub>2</sub>.", "Сложи 2 пред H<sub>2</sub>O и пред LiOH. Колко Li трябват тогава?"],
      "2Li + 2H<sub>2</sub>O → 2LiOH + H<sub>2</sub>. Коефициентът пред Li е 2.")
  ]
};

FULL["chemistry.groups.sodium"] = {
  lesson: [
    { type: "text", html: "<p><b>Натрий (Na)</b> – сребристобял, мек и лек метал. Топи се при 98 °C. Много активен е, затова в природата се среща само в съединения (например NaCl).</p><ul><li>С кислород: 4Na + O<sub>2</sub> → 2Na<sub>2</sub>O</li><li>С хлор: 2Na + Cl<sub>2</sub> → 2NaCl</li><li>С вода: 2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>↑</li></ul>" },
    { type: "example", html: "<p>Парче натрий във вода с фенолфталеин: топи се на топче, тича по повърхността, съска. Водата става малинова – получила се е основа.</p>" },
    { type: "text", html: "<p><b>Натриева основа (NaOH)</b> – бяло твърдо вещество, разтваря се във вода с отделяне на топлина. Поема влага от въздуха. <b>Разяжда</b> кожата и тъканите (наричат я сода каустик). Реагира с киселини: NaOH + HCl → NaCl + H<sub>2</sub>O. Използва се за сапуни, хартия, почистване на канали.</p>" },
    { type: "tip", html: "<p>Разтворът на NaOH е хлъзгав на допир – но не го пипай! Хлъзгавостта е от разяждането на кожата.</p>" }
  ],
  exercises: [
    N("Изравни: Na + H<sub>2</sub>O → NaOH + H<sub>2</sub>. Какъв е коефициентът пред Na?", 2,
      ["Водородът вдясно е 1 + 2 = 3 – нечетно число. Сложи 2 пред H<sub>2</sub>O.", "Тогава вдясно трябва да има 2NaOH. Колко атома натрий са това?"],
      "2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>."),
    C("Какво показва малиновият цвят на фенолфталеина след реакцията на натрий с вода?", ["получила се е киселина", "получила се е основа", "отделил се е кислород", "натрият е изгорял"], 1,
      ["Фенолфталеинът е малинов само в един вид разтвор.", "Продуктът е NaOH."],
      "Фенолфталеинът е малинов само в основа. Тук тя е NaOH: 2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>. Отделеният газ е водород, а не кислород."),
    C("Каква е формулата на натриевата основа?", ["NaOH", "NaO", "Na(OH)<sub>2</sub>", "NaH"], 0,
      ["Натрият е едновалентен.", "Една хидроксидна група OH."],
      "Натрият е I-валентен и групата OH също, затова се свързват едно към едно. Две групи OH има при двувалентен метал, например Ca(OH)<sub>2</sub>."),
    M("Кои са свойства на натриевата основа? Избери всички.", ["бяло твърдо вещество", "разяжда кожата", "оцветява лакмуса в червено", "разтваря се с отделяне на топлина"], [0, 1, 3],
      ["Тя е основа. Какъв е лакмусът в основа?", "Лакмусът в основа е син."],
      "NaOH е бяло, разяждащо, разтваря се с отделяне на топлина. Лакмусът в нея е син, не червен."),
    T("Какво се получава при реакцията 2Na + Cl<sub>2</sub>? Напиши формулата.", fAns("NaCl"),
      ["Натрият и хлорът са едновалентни.", "Това е готварската сол."],
      "2Na + Cl<sub>2</sub> → 2NaCl (натриев хлорид)."),
    C("Защо натрият не се среща свободен в природата?", ["защото е рядък", "защото е много активен и веднага образува съединения", "защото е газ", "защото се разпада"], 1,
      ["Спомни си как реагира с вода и въздух.", "Активните метали са само в съединения."],
      "Натрият е много активен и в природата е само в съединения, например в NaCl."),
    C("За какво се използва натриевата основа?", ["за подправка на храна", "за производство на сапун", "за пълнене на балони", "за дишане при гмуркане"], 1,
      ["Тя разгражда мазнините.", "Същата основа се ползва, когато домакините варят стара мазнина в казан. Какво правят?"],
      "NaOH се използва за сапуни, хартия и почистващи препарати."),
    C("Защо в кабинета натрият се пази под слой керосин?", ["за да не изсъхне и да не стане на прах", "за да се разтвори по-бавно в него", "за да не реагира с въздуха", "за да запази жълтия си цвят"], 2,
      ["Натрият е много активен метал.", "Кислородът и водните пари са навсякъде около нас. Какво прави керосинът?"],
      "Керосинът не реагира с натрия и го отделя от кислорода и влагата във въздуха."),
    N("Изравни: Na + Cl<sub>2</sub> → NaCl. Какъв е коефициентът пред Na?", 2,
      ["Хлорът: 2 атома вляво, 1 вдясно.", "Първо изравни хлора с число пред NaCl. После преброй натрия вдясно."],
      "2Na + Cl<sub>2</sub> → 2NaCl."),
    T("Кой газ се отделя, когато натрият реагира с вода?", ["водород", "водородът", "H2", "Н2"],
      ["Натрият съска и се движи по водата заради мехурчетата газ.", "Това е най-лекият газ."],
      "Отделя се водород: 2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>."),
    C("Защо не бива да пипаш натриева основа с голи ръце?", ["разяжда кожата", "замразява пръстите", "оцветява кожата трайно в синьо", "залепва като лепило"], 0,
      ["Другото ѝ име е сода каустик.", "С нея се отпушват канали: тя разгражда мазнини и косми."],
      "Натриевата основа разяжда кожата и тъканите. Работи се с ръкавици и очила."),
    C("Коя реакция е неутрализация на натриева основа?", ["2Na + Cl<sub>2</sub> → 2NaCl", "4Na + O<sub>2</sub> → 2Na<sub>2</sub>O", "2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>", "NaOH + HCl → NaCl + H<sub>2</sub>O"], 3,
      ["Търси реакция, в която NaOH е вляво.", "При неутрализация основа реагира с киселина."],
      "NaOH + HCl → NaCl + H<sub>2</sub>O. Основа и киселина дават сол и вода.")
  ]
};

FULL["chemistry.groups.halogens"] = {
  lesson: [
    { type: "text", html: "<p><b>Халогените</b> са в <b>VII A група</b>: флуор (F), хлор (Cl), бром (Br), йод (I). „Халоген“ значи „солеобразуващ“ – с металите те дават соли (NaCl, KBr).</p>" },
    { type: "text", html: "<table><tr><th>Вещество</th><th>При стайна температура</th></tr><tr><td>F<sub>2</sub></td><td>бледожълт газ</td></tr><tr><td>Cl<sub>2</sub></td><td>жълтозелен газ</td></tr><tr><td>Br<sub>2</sub></td><td>червенокафява течност</td></tr><tr><td>I<sub>2</sub></td><td>тъмновиолетови кристали</td></tr></table><p>Молекулите им са от два атома. Всички са отровни и имат остра миризма. С водорода са едновалентни: HF, HCl, HBr, HI.</p>" },
    { type: "example", html: "<p>Йодната тинктура от аптеката е разтвор на йод в спирт. Морските водорасли съдържат йод.</p>" },
    { type: "tip", html: "<p>В групата отгоре надолу активността на халогените <b>намалява</b>: F &gt; Cl &gt; Br &gt; I. При алкалните метали е обратно.</p>" }
  ],
  exercises: [
    C("В коя група са халогените?", ["I A", "VI A", "VII A", "VIII A"], 2,
      ["Те са вдясно, точно преди благородните газове.", "Флуор, хлор, бром, йод."],
      "Флуорът, хлорът, бромът и йодът са в предпоследната колона. След тях, във VIII A, са благородните газове, които почти не реагират. Алкалните метали са в I A, в другия край."),
    C("Кой халоген е течност при стайна температура?", ["флуор", "хлор", "бром", "йод"], 2,
      ["Тя е червенокафява.", "Знакът ѝ е Br."],
      "Бромът е течен."),
    T("Какво значи думата „халоген“? (1 дума)", ["солеобразуващ", "солетворящ", "солеобразувател"],
      ["С металите халогените дават соли.", "„Хало-“ е сол на гръцки."],
      "На гръцки „халс“ е сол, а „-ген“ значи „който ражда“. С металите тези елементи дават соли: NaCl, който познаваш като готварска сол, и KBr."),
    C("Кой е най-активният халоген?", ["флуор", "хлор", "бром", "йод"], 0,
      ["При халогените активността намалява отгоре надолу.", "Кой е най-горе?"],
      "Флуорът е най-горе в групата – най-активен."),
    M("Кои са верни за халогените? Избери всички.", ["молекулите им са от два атома", "с водорода са едновалентни", "всички са газове", "отровни са"], [0, 1, 3],
      ["Бромът е течност, йодът – твърд.", "Само едно е грешно."],
      "Молекулите им са двуатомни (Cl<sub>2</sub>), с водорода са едновалентни и са отровни. Не всички са газове."),
    C("Какъв цвят има хлорът?", ["жълтозелен", "безцветен", "червенокафяв", "тъмновиолетов"], 0,
      ["Името „хлор“ идва от гръцката дума за зелено-жълто.", "Газ с цвят на млади листа."],
      "Името му идва от гръцката дума за жълтозелено. Червенокафяв е бромът, а тъмновиолетов – йодът."),
    C("Как изглежда йодът при стайна температура?", ["жълтозелен газ", "тъмновиолетови кристали", "червенокафява течност", "безцветен газ"], 1,
      ["Йодът е най-долу от четирите халогена.", "Той е твърдо вещество."],
      "Колкото по-надолу в групата е халогенът, толкова по-трудно става газ: флуорът и хлорът са газове, бромът е течност, а йодът – твърд. Жълтозеленият газ е хлорът."),
    T("Напиши формулата на молекулата на хлора.", ["Cl2"],
      ["Молекулите на халогените са от два атома.", "Знакът на хлора е Cl."],
      "Атомите на халогените не остават сами, а се свързват по два: F<sub>2</sub>, Cl<sub>2</sub>, Br<sub>2</sub>, I<sub>2</sub>. Двойката е индекс, долу вдясно. Записът 2Cl би значел два отделни атома."),
    C("Какво е йодната тинктура от аптеката?", ["разтвор на сол във вода", "чист бром", "разтвор на йод в спирт", "смес от хлор и вода"], 2,
      ["Тинктурата е разтвор, но не във вода.", "Йодът се разтваря слабо във вода. Кой разтворител мирише в аптеката?"],
      "Тинктура значи разтвор в спирт. Йодът се разтваря слабо във вода, но добре в спирт. Затова тинктурата мирише на спирт и щипе на раничка."),
    C("Какво се получава, когато натрий реагира с хлор?", ["NaOH", "HCl", "Na<sub>2</sub>O", "NaCl"], 3,
      ["Халогените с металите дават соли.", "Това е най-известната сол."],
      "2Na + Cl<sub>2</sub> → 2NaCl – готварска сол.")
  ]
};

FULL["chemistry.groups.chlorine"] = {
  lesson: [
    { type: "text", html: "<p><b>Хлор (Cl<sub>2</sub>)</b> – жълтозелен газ с остра задушлива миризма, по-тежък от въздуха, <b>отровен</b>. Реагира с почти всички метали и с водород:</p><ul><li>2Na + Cl<sub>2</sub> → 2NaCl</li><li>Cu + Cl<sub>2</sub> → CuCl<sub>2</sub></li><li>H<sub>2</sub> + Cl<sub>2</sub> → 2HCl</li></ul><p>Използва се за обеззаразяване на водата за пиене и в басейните.</p>" },
    { type: "text", html: "<p><b>Хлороводород (HCl)</b> – безцветен газ с остра миризма. Разтваря се много добре във вода. Разтворът му е <b>солна киселина</b>.</p><p><b>Солна киселина</b>: лакмусът в нея е червен; реагира с активни метали (отделя водород) и с основи:</p><ul><li>Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>↑</li><li>NaOH + HCl → NaCl + H<sub>2</sub>O</li></ul>" },
    { type: "example", html: "<p>В стомаха има слаб разтвор на солна киселина – тя помага за смилането на храната и убива микроби.</p>" },
    { type: "tip", html: "<p>Не бъркай: <b>хлор</b> е простото вещество Cl<sub>2</sub> (газ), <b>хлороводород</b> е HCl (газ), <b>солна киселина</b> е разтворът на HCl във вода.</p>" }
  ],
  exercises: [
    C("Как се нарича разтворът на хлороводород във вода?", ["белина", "солна киселина", "сярна киселина", "солен разтвор"], 1,
      ["HCl е киселина.", "Солите ѝ се наричат хлориди, а една от тях е готварската сол."],
      "Разтворен във вода, хлороводородът HCl дава кисел разтвор – лакмусът в него е червен. Сярната киселина е друга: H<sub>2</sub>SO<sub>4</sub>. Соленият разтвор е NaCl във вода и не е киселина."),
    N("Изравни: H<sub>2</sub> + Cl<sub>2</sub> → HCl. Какъв е коефициентът пред HCl?", 2,
      ["Вляво има по 2 атома H и Cl.", "Вдясно във всяка молекула HCl има по 1."],
      "H<sub>2</sub> + Cl<sub>2</sub> → 2HCl."),
    C("Какъв газ се отделя при реакцията на цинк със солна киселина?", ["кислород", "хлор", "водород", "въглероден диоксид"], 2,
      ["Zn + 2HCl → ZnCl<sub>2</sub> + ?", "Цинкът заема мястото на един от елементите в HCl. Кой остава сам?"],
      "Отделя се водород: Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>."),
    M("Кои са свойства на хлора? Избери всички.", ["жълтозелен газ", "отровен", "без миризма", "по-тежък от въздуха"], [0, 1, 3],
      ["Хлорът има остра задушлива миризма.", "Само едно е грешно."],
      "Хлорът е жълтозелен, отровен и по-тежък от въздуха. Има остра миризма."),
    T("За какво се използва хлорът във водопровода? (1–2 думи)", ["обеззаразяване", "дезинфекция", "за обеззаразяване", "обеззаразяване на водата"],
      ["Той убива микробите.", "Думата започва с „обез…“ или „дез…“."],
      "Във водата може да има микроби, които причиняват болести. Малко хлор ги убива и продължава да пази водата по тръбите до чешмата."),
    C("Какъв ще е лакмусът в солна киселина?", ["син", "червен", "виолетов", "безцветен"], 1,
      ["Солната киселина е кисел разтвор.", "В основа лакмусът е син. А в обратната среда?"],
      "Солната киселина е разтвор на HCl и както всяка киселина оцветява лакмуса в червено. Синьо се получава в натриева основа, а виолетово остава във вода."),
    N("Изравни: Fe + Cl<sub>2</sub> → FeCl<sub>3</sub>. Какъв е коефициентът пред Cl<sub>2</sub>?", 3,
      ["Хлорът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6.", "Трябват по 6 атома Cl от двете страни. Във всяка молекула Cl<sub>2</sub> има по 2."],
      "2Fe + 3Cl<sub>2</sub> → 2FeCl<sub>3</sub>."),
    C("При изтичане на хлор хората се качват на по-високо място. Защо?", ["хлорът е по-лек от въздуха", "хлорът е по-тежък от въздуха", "на високо хлорът става течен", "на високо хлорът не мирише"], 1,
      ["Газът се събира или горе, или долу. Това зависи от едно негово свойство.", "Къде потъва тежкото?"],
      "Хлорът е по-тежък от въздуха и се стеле ниско. На високо той е по-малко."),
    T("Напиши формулата на солта: Cu + Cl<sub>2</sub> → ?", fAns("CuCl2"),
      ["Медта и хлорът се съединяват в едно вещество.", "Уравнението вече е изравнено: вдясно трябва да има 1 атом Cu и 2 атома Cl."],
      "Cu + Cl<sub>2</sub> → CuCl<sub>2</sub>. Пиши CuCl2."),
    N("Изравни: Mg + HCl → MgCl<sub>2</sub> + H<sub>2</sub>. Какъв е коефициентът пред HCl?", 2,
      ["Преброй хлора вдясно.", "Всяка молекула HCl носи 1 атом Cl. Колко молекули са нужни?"],
      "Mg + 2HCl → MgCl<sub>2</sub> + H<sub>2</sub>."),
    C("Кое от тези вещества НЕ реагира с разредена солна киселина?", ["цинк", "натриева основа", "магнезий", "мед"], 3,
      ["Солната киселина реагира с активни метали и с основи.", "Кой от металите се ползва за тигани, защото е слабо активен?"],
      "Медта е слабо активен метал и не измества водорода от киселината. Другите три реагират."),
    C("Дадени са хлор, хлороводород и солна киселина. Кое от тях е течност при стайна температура?", ["хлорът", "хлороводородът", "солната киселина", "всички са газове"], 2,
      ["Две от тях са чисти вещества с формули Cl<sub>2</sub> и HCl.", "Едно от веществата всъщност е воден разтвор."],
      "Хлорът и хлороводородът са газове. Солната киселина е разтвор на хлороводород във вода, затова е течност.")
  ]
};

/* --- Предвиждане на свойства в I A и VII A група --- */
var ALK = ["Li", "Na", "K"], HAL = ["F", "Cl", "Br", "I"];
G("chemGroupTrend", function (rng) {
  var alk = rng() < 0.5, g = alk ? ALK : HAL, i = ri(rng, 0, g.length - 1), j;
  do { j = ri(rng, 0, g.length - 1); } while (j === i);
  var a = g[i], b = g[j], ans = alk ? (i > j ? a : b) : (i < j ? a : b);
  var ch = rng() < 0.5 ? [a, b] : [b, a];
  if (alk) {
    return { type: "choice", prompt: "Кой метал реагира по-бурно с вода: " + elName(ch[0]) + " (" + ch[0] + ") или " + elName(ch[1]) + " (" + ch[1] + ")?",
      choices: [elName(ch[0]), elName(ch[1])], answer: ch.indexOf(ans),
      hints: ["И двата са алкални метали (I A група). Редът в групата е Li, Na, K.", "При металите в групата активността расте отгоре надолу."],
      explanation: elSubj(ans) + " е по-долу в групата, затова е " + agr(ans, "по-активен", "по-активна", "по-активно") + "." };
  }
  return { type: "choice", prompt: "Кой халоген е по-активен неметал: " + elName(ch[0]) + " (" + ch[0] + ") или " + elName(ch[1]) + " (" + ch[1] + ")?",
    choices: [elName(ch[0]), elName(ch[1])], answer: ch.indexOf(ans),
    hints: ["И двата са във VII A група. Редът е F, Cl, Br, I.", "При халогените активността намалява отгоре надолу."],
    explanation: elSubj(ans) + " е по-горе в групата, затова е " + agr(ans, "по-активен", "по-активна", "по-активно") + "." };
});

FULL["chemistry.groups.predict"] = {
  lesson: [
    { type: "text", html: "<p>Елементите в една група имат <b>сходни свойства</b>. Ако знаеш свойствата на един, можеш да предвидиш свойствата на съседа му.</p><ul><li><b>I A</b>: металните свойства се засилват надолу (Li &lt; Na &lt; K).</li><li><b>VII A</b>: неметалните свойства отслабват надолу (F &gt; Cl &gt; Br &gt; I).</li></ul>" },
    { type: "example", html: "<p>Натрият дава NaOH и NaCl. Тогава калият ще даде KOH и KCl и ще реагира с вода още по-бурно. Хлорът дава HCl, значи бромът ще даде HBr.</p>" },
    { type: "text", html: "<p>По-активният халоген измества по-слабия от солта му: Cl<sub>2</sub> + 2KBr → 2KCl + Br<sub>2</sub>. Обратното не става.</p>" },
    { type: "tip", html: "<p>Внимавай: при металите „по-надолу“ = „по-активен“, а при халогените „по-нагоре“ = „по-активен“.</p>" }
  ],
  exercises: [
    C("Натрият дава с хлора NaCl. Каква ще е формулата на съединението на калия с брома?", ["KBr", "K<sub>2</sub>Br", "KBr<sub>2</sub>", "K<sub>2</sub>Br<sub>3</sub>"], 0,
      ["Калият е като натрия (I A), бромът – като хлора (VII A).", "И двата са едновалентни."],
      "KBr – по същия начин като NaCl."),
    C("Каква формула ще има основата на лития?", ["LiOH", "Li(OH)<sub>2</sub>", "Li<sub>2</sub>OH", "LiO"], 0,
      ["Литият е в I A група като натрия.", "Натриевата основа е NaOH."],
      "Литият е в една група с натрия, значи е I-валентен и основата му е като NaOH: само сменяме метала. Две групи OH биха били за двувалентен метал."),
    T("Хлорът с водорода дава HCl. Напиши формулата на съединението на йода с водорода.", fAns("HI"),
      ["Йодът е във VII A група като хлора.", "Водородът и йодът са едновалентни."],
      "Йодът е във VII A група като хлора, затова и той дава по една връзка с водорода. В HCl заменяме Cl с I. Индексът е 1 и не се пише."),
    C("Ще измести ли бромът хлора от NaCl?", ["да, защото бромът е по-активен", "не, защото бромът е по-слабо активен от хлора", "да, винаги", "само при нагряване"], 1,
      ["Измества само по-активният халоген.", "Бромът е под хлора в групата."],
      "Активността на халогените намалява отгоре надолу: F, Cl, Br, I. Бромът е под хлора и не може да го измести. Обратното става: Cl<sub>2</sub> + 2KBr → 2KCl + Br<sub>2</sub>."),
    M("Кои предвиждания за калия са верни? Избери всички.", ["Мек метал е.", "Реагира с вода по-бурно от натрия.", "С хлора дава KCl.", "Не реагира с вода."], [0, 1, 2],
      ["Калият е под натрия в I A група.", "Само едно твърдение е грешно."],
      "Калият е мек, по-активен от натрия и дава KCl. Той реагира бурно с вода."),
    N("Изравни: Cl<sub>2</sub> + KBr → KCl + Br<sub>2</sub>. Какъв е коефициентът пред KBr?", 2,
      ["Вдясно Br<sub>2</sub> има 2 атома бром.", "Вляво те идват от KBr."],
      "Cl<sub>2</sub> + 2KBr → 2KCl + Br<sub>2</sub>.")
  ],
  generator: "chemGroupTrend"
};

/* ---------- 7. клас: вещества, човек и околна среда ---------- */

FULL["chemistry.env.uses"] = {
  lesson: [
    { type: "text", html: "<p>Използваме веществата заради <b>свойствата</b> им. Ако знаеш свойствата, можеш да предвидиш употребата.</p><table><tr><th>Вещество</th><th>Свойство</th><th>Употреба</th></tr><tr><td>мед</td><td>провежда ток</td><td>кабели</td></tr><tr><td>алуминий</td><td>лек, не ръждясва</td><td>самолети, фолио</td></tr><tr><td>хелий</td><td>по-лек от въздуха, не гори</td><td>балони</td></tr><tr><td>азот</td><td>почти не реагира</td><td>опаковки на храни</td></tr><tr><td>въглероден диоксид</td><td>не поддържа горенето</td><td>пожарогасители</td></tr><tr><td>хлор</td><td>убива микроби</td><td>обеззаразяване на вода</td></tr></table>" },
    { type: "example", html: "<p>Графитът и диамантът са от въглерод. Графитът е мек и оставя следа – от него са моливите. Диамантът е най-твърдото природно вещество – с него се реже стъкло.</p>" },
    { type: "tip", html: "<p>Питай се: „Какво трябва да може веществото тук?“ За кабел – да провежда ток. За балон – да е лек. За храна – да е безвредно.</p>" }
  ],
  exercises: [
    C("Защо електрическите кабели са от мед?", ["медта е евтина и се намира лесно навсякъде", "медта провежда добре ток", "медта е лека", "медта е цветна"], 1,
      ["Какво трябва да може един кабел?", "По кабела тече електричество."],
      "Кабелът трябва да пренася тока с малко загуби, а медта е сред най-добрите проводници. Не е избрана заради теглото или цената: алуминият е и по-лек, и по-евтин."),
    C("С какъв газ се пълнят летящите балони?", ["кислород", "хелий", "хлор", "въглероден диоксид"], 1,
      ["Газът трябва да е по-лек от въздуха и да не гори.", "Благороден газ от 1. период."],
      "С хелий – лек е и не гори."),
    C("Защо пожарогасителите съдържат въглероден диоксид?", ["защото гори с по-студен пламък от дървото", "защото не поддържа горенето и е по-тежък от въздуха", "защото е отровен", "защото е по-лек от въздуха и се издига нагоре"], 1,
      ["Огънят има нужда от кислород.", "CO<sub>2</sub> покрива пламъка като одеяло."],
      "CO<sub>2</sub> не поддържа горенето и покрива огъня, като го отделя от въздуха."),
    M("Кои свойства правят алуминия подходящ за самолети? Избери всички.", ["лек е", "не ръждясва", "течен е", "здрав е в сплави"], [0, 1, 3],
      ["Самолетът трябва да е лек и издръжлив.", "Алуминият не е течен."],
      "Лекият самолет харчи по-малко гориво, а тънък слой оксид пази алуминия от разяждане. Чистият алуминий е мек, затова се ползва в сплави. Течен е чак над 660 °C."),
    T("От коя форма на въглерода са моливите? (1 дума)", ["графит"],
      ["Тя е мека и оставя сива следа.", "Започва с „гр…“."],
      "Графитът е от слоеве, които лесно се плъзгат и остават по листа. Диамантът също е от въглерод, но е толкова твърд, че би драскал хартията. Олово в моливите няма."),
    C("Защо чипсът се пакетира в азот, а не във въздух?", ["азотът почти не реагира и храната не се разваля", "азотът е сладък", "азотът е отровен за хората", "азотът запазва чипса топъл и прави солта по-вкусна"], 0,
      ["Кислородът от въздуха разваля мазнините.", "Азотът е инертен – почти не реагира."],
      "Азотът почти не реагира, затова храната остава свежа."),
    C("Защо с диамант се реже стъкло?", ["той е най-твърдото природно вещество", "провежда ток по-добре от всички метали", "лек е", "разтваря се във вода"], 0,
      ["За да режеш, инструментът трябва да е по-твърд от стъклото.", "Диамантът е от въглерод, но е много различен от графита."],
      "По-твърдото вещество драска по-мекото, а диамантът е по-твърд от стъклото. Ток той не провежда – от въглеродните форми това прави графитът."),
    C("Защо водата в басейните се обработва с хлор?", ["хлорът оцветява водата", "хлорът убива микробите", "хлорът затопля водата", "хлорът прави водата сладка"], 1,
      ["Във водата, в която плуват много хора, има микроби.", "Белината, с която се дезинфекцира, също съдържа хлор."],
      "Много хора в една вода внасят микроби, които могат да причинят болест, а хлорът ги унищожава. Той нито топли водата, нито я прави сладка – познава се само по миризмата."),
    M("Кои свойства са важни за материала на тенджера? Избери всички.", ["провежда добре топлина", "не се топи при готвене", "не е отровен", "разтваря се във вода"], [0, 1, 2],
      ["Тенджерата се нагрява и в нея има храна.", "Едно свойство би я направило безполезна."],
      "Тенджерата трябва да провежда топлина, да не се топи и да е безвредна. Не трябва да се разтваря във вода."),
    C("Защо дръжките на тенджерите често са от пластмаса или дърво?", ["по-тежки са", "провеждат ток", "провеждат слабо топлина и не парят", "блестят и правят съда по-красив"], 2,
      ["Дръжката хващаме с ръка.", "Дървото и пластмасата не се нагряват бързо."],
      "Пластмасата и дървото провеждат слабо топлина, затова дръжката не пари.")
  ]
};

FULL["chemistry.env.pollution"] = {
  lesson: [
    { type: "text", html: "<p>Някои вещества замърсяват въздуха, водата и почвата:</p><ul><li><b>Серен диоксид SO<sub>2</sub></b> (от горене на въглища) и <b>азотни оксиди</b> (от двигателите) с водата дават киселини → <b>киселинни дъждове</b>. Те вредят на горите, езерата и сградите.</li><li><b>Въглероден диоксид CO<sub>2</sub></b> и метан задържат топлината → <b>парников ефект</b> и затопляне на климата.</li><li><b>Въглероден оксид CO</b> (угарен газ) – без цвят и миризма, <b>много отровен</b>. Образува се при непълно горене.</li></ul>" },
    { type: "text", html: "<ul><li><b>Тежки метали</b> (олово, живак, кадмий) се натрупват в организма. Има ги в старите батерии и живачните термометри.</li><li><b>Торове</b> (нитрати и фосфати), отмити в реките, водят до бурен растеж на водорасли и „задушаване“ на водоемите.</li><li><b>Фреони</b> разрушават озоновия слой, който ни пази от ултравиолетовите лъчи.</li></ul>" },
    { type: "tip", html: "<p>Угарен газ се образува при печки и камини с лоша тяга и при работещ двигател в затворен гараж. Затова помещенията се проветряват.</p>" }
  ],
  exercises: [
    C("Кой газ е главната причина за киселинните дъждове?", ["кислород", "серен диоксид", "азот", "водна пара"], 1,
      ["С водата той дава киселина.", "Отделя се при горене на въглища, които съдържат сяра."],
      "Серният диоксид SO<sub>2</sub> (и азотните оксиди) причиняват киселинни дъждове."),
    C("Кой газ засилва парниковия ефект?", ["въглероден диоксид", "кислород", "азот", "водород"], 0,
      ["Той се отделя при горенето на гориво.", "Формулата му е CO<sub>2</sub>."],
      "CO<sub>2</sub> задържа топлината на Земята – засилва парниковия ефект."),
    M("Кое е вярно за въглеродния оксид CO? Избери всички.", ["няма цвят и миризма", "много е отровен", "получава се при непълно горене", "полезен е за дишане"], [0, 1, 2],
      ["Нарича се още угарен газ.", "Опасен е, защото не се усеща."],
      "Когато кислородът не стига, въглеродът изгаря само до CO, а не до CO<sub>2</sub>. Газът пречи на кръвта да пренася кислород и не се усеща, затова печките трябва да имат добра тяга."),
    T("Как се нарича слоят в атмосферата, който ни пази от ултравиолетовите лъчи? (1–2 думи)", ["озонов слой", "озоновият слой", "озонов", "озон"],
      ["Той е от O<sub>3</sub>.", "Разрушават го фреоните."],
      "Той е от газа озон, O<sub>3</sub>, високо в атмосферата. Без него до нас биха стигали повече ултравиолетови лъчи, които увреждат кожата и очите. Фреоните го разрушават."),
    C("Къде НЕ трябва да изхвърляш стара батерия?", ["в специален контейнер за батерии", "в магазина, който ги събира", "в кофата за смет", "в пункт за опасни отпадъци"], 2,
      ["Батериите съдържат тежки метали.", "Те не бива да попадат в сметищата и почвата."],
      "Батериите не се хвърлят в кофата за смет – събират се отделно."),
    C("Какво се случва с езеро, в което се отмиват много торове?", ["водата става по-чиста", "водораслите растат буйно и рибите нямат кислород", "водата замръзва по-лесно, защото е по-солена", "нищо"], 1,
      ["Торовете хранят растенията – и водораслите.", "Когато водораслите измрат и гният, изразходват кислорода."],
      "Водораслите растат буйно, после гният и водата остава без кислород."),
    C("Откъде идват главно азотните оксиди във въздуха на градовете?", ["от дърветата в парковете и градините", "от реките", "от снега", "от двигателите на колите"], 3,
      ["Образуват се при горене при висока температура.", "Кое изгаря гориво по улиците?"],
      "В горещия двигател азотът и кислородът от въздуха се свързват. При обикновена температура това почти не става. Затова в градовете източникът са главно колите."),
    C("Защо старите живачни термометри не се хвърлят в кофата за смет?", ["живакът е тежък метал и е отровен", "живакът гори с много силен пламък", "живакът е скъп", "живакът замръзва"], 0,
      ["Живакът е от групата на тежките метали.", "Тежките метали се натрупват в организма."],
      "Живакът е отровен тежък метал. Предава се в пункт за опасни отпадъци."),
    M("Кои вещества водят до киселинни дъждове? Избери всички.", ["серен диоксид", "азотни оксиди", "хелий", "кислород"], [0, 1],
      ["Те се получават при горене на въглища и в двигателите.", "С водата те дават киселини."],
      "Серният диоксид и азотните оксиди с водата дават киселини – киселинни дъждове."),
    C("Какво разрушава озоновия слой?", ["кислородът", "фреоните", "водната пара", "азотът"], 1,
      ["Те са били в старите хладилници и спрейове.", "Името им започва с „ф“."],
      "Фреоните от стари хладилници и спрейове стигат високо, където ултравиолетовите лъчи откъсват от тях хлор, а той разгражда озона. Кислородът, обратно, служи за образуването му.")
  ]
};

FULL["chemistry.env.protection"] = {
  lesson: [
    { type: "text", html: "<p>Можем да намалим замърсяването:</p><ul><li><b>Филтри</b> на комините на заводите и <b>катализатори</b> в автомобилите задържат и превръщат вредните газове.</li><li><b>Пречиствателни станции</b> чистят отпадните води, преди да стигнат реката.</li><li><b>Разделно събиране и рециклиране</b> на хартия, стъкло, пластмаса и метал пести суровини и енергия.</li><li><b>Възобновяеми източници</b> на енергия (слънце, вятър, вода) не отделят CO<sub>2</sub> при работа.</li></ul>" },
    { type: "example", html: "<p>Една алуминиева кутийка се рециклира много пъти. За нова кутийка от рециклиран алуминий е нужна много по-малко енергия, отколкото от руда.</p>" },
    { type: "tip", html: "<p>Всеки може да помогне: пести ток и вода, ходи пеша или с колело, изхвърля батериите и лекарствата на специалните места, не гори отпадъци.</p>" }
  ],
  exercises: [
    C("Коя дейност пази околната среда?", ["изгаряне на гуми", "разделно събиране на отпадъци", "изхвърляне на масло в канала", "изхвърляне на батерии при хартията"], 1,
      ["Помисли кое намалява отпадъците.", "Рециклирането пести суровини."],
      "Разделното събиране позволява рециклиране."),
    M("Кои мерки намаляват замърсяването на въздуха? Избери всички.", ["филтри на комините", "катализатори в колите", "горене на пластмаса на двора", "енергия от слънце и вятър"], [0, 1, 3],
      ["Горенето на пластмаса отделя отровни газове.", "Само едно е вредно."],
      "Филтрите спират праха, катализаторите обезвреждат газовете, а слънцето и вятърът дават ток без горене. Пластмасата в огъня отделя отровен дим – тя се рециклира."),
    C("Какво прави пречиствателната станция?", ["чисти отпадните води, преди да стигнат реката", "произвежда ток", "събира батерии", "пречиства въздуха в града от газовете на колите"], 0,
      ["Името подсказва – тя „пречиства“.", "Става дума за водата от канализацията."],
      "Водата от мивките, тоалетните и заводите е мръсна. Станцията отделя боклука и утайката, а полезни бактерии разграждат останалото. Въздухът се чисти с филтри и катализатори."),
    T("Как се нарича повторната преработка на отпадъци в нови продукти? (1 дума)", ["рециклиране", "рециклация"],
      ["Хартия става отново хартия.", "Започва с „рец…“."],
      "Старото стъкло се стопява и става нова бутилка, а хартията – пак хартия. Не е същото като повторна употреба, при която ползваш самата вещ отново, без да я преработваш."),
    C("Къде се изхвърлят лекарства с изтекъл срок?", ["в тоалетната", "в аптека или пункт, който ги събира", "в контейнера за хартия", "в реката"], 1,
      ["Лекарствата не бива да попадат във водата.", "Има места, където ги приемат."],
      "Излети в тоалетната, лекарствата стигат до реките и вредят на рибите. Пречиствателните станции не ги спират напълно. Пунктовете ги предават за безопасно унищожаване."),
    C("Защо рециклирането на алуминий е полезно?", ["защото пести енергия и руда", "защото алуминият е отровен за почвата", "защото алуминият гори", "не е полезно"], 0,
      ["За нов алуминий от руда е нужно много ток.", "Рециклираният метал се преработва по-лесно."],
      "Извличането на алуминий от руда иска много ток. Старата кутийка само се стопява – енергията е многократно по-малко, а рудата остава в земята. Металът не губи качествата си."),
    C("Какво прави катализаторът в автомобила?", ["увеличава скоростта", "пести гумите", "превръща вредните газове в по-безвредни", "охлажда двигателя"], 2,
      ["Той е в изпускателната тръба.", "Свързан е с изгорелите газове."],
      "Той стои в изпускателната тръба и ускорява реакции: отровният CO става CO<sub>2</sub>, а азотните оксиди – азот. Скоростта на колата не се променя, нито охлаждането."),
    M("Кои източници на енергия са възобновяеми? Избери всички.", ["слънце", "вятър", "въглища", "течаща вода", "нефт"], [0, 1, 3],
      ["Възобновяемите не свършват.", "Въглищата и нефтът са изкопаеми горива."],
      "Слънцето, вятърът и водата са възобновяеми. Въглищата и нефтът свършват."),
    C("Кой отпадък е за контейнера за стъкло?", ["стара батерия", "хартиена кутия", "обелки от плодове", "празен стъклен буркан"], 3,
      ["Контейнерът е само за един материал.", "Батериите се събират отделно."],
      "В контейнера за стъкло слагаме стъклени бутилки и буркани."),
    C("Какво става, когато горим отпадъци на двора?", ["замърсяваме въздуха с вредни вещества", "пречистваме въздуха от мухи и комари", "пестим енергия", "торим почвата"], 0,
      ["При горенето на пластмаса излиза черен дим.", "Димът съдържа отровни вещества."],
      "Горенето на отпадъци замърсява въздуха с вредни и отровни вещества.")
  ]
};

/* --- Агрегатно състояние по таблица с температури на топене и кипене --- */
/* [име, t топене, t кипене] в °C (закръглени) */
var TBL = [["вода", 0, 100], ["етанол (спирт)", -114, 78], ["натриев хлорид", 801, 1465], ["желязо", 1538, 2862], ["живак", -39, 357],
  ["кислород", -218, -183], ["азот", -210, -196], ["сяра", 115, 445], ["бром", -7, 59], ["йод", 114, 184], ["хлор", -101, -34],
  ["мед", 1085, 2562], ["алуминий", 660, 2470], ["оцетна киселина", 17, 118]];
var STATES = ["твърдо", "течно", "газообразно"];
function stateAt(r, t) { return t < r[1] ? 0 : (t < r[2] ? 1 : 2); }
function tTxt(t) { return (t < 0 ? "−" + (-t) : String(t)) + " °C"; }
G("chemDataTable", function (rng) {
  var temps = [-150, -50, -20, 25, 50, 80, 150, 300, 1000, 2000];
  if (rng() < 0.6) {
    var r, t, tries = 0;
    do { r = pick(rng, TBL); t = pick(rng, temps); tries++; } while ((Math.abs(t - r[1]) < 5 || Math.abs(t - r[2]) < 5) && tries < 50);
    var s = stateAt(r, t);
    return { type: "choice", prompt: "Таблица: " + r[0] + " – t<sub>топене</sub> = " + tTxt(r[1]) + ", t<sub>кипене</sub> = " + tTxt(r[2]) + ". Какво е агрегатното състояние на веществото при " + tTxt(t) + "?",
      choices: STATES.slice(), answer: s,
      hints: ["Под температурата на топене веществото е твърдо, между топене и кипене – течно, над кипене – газ.",
        "Сравни " + tTxt(t) + " с " + tTxt(r[1]) + " и " + tTxt(r[2]) + "."],
      explanation: tTxt(t) + (s === 0 ? " е под t на топене" : s === 1 ? " е между t на топене и t на кипене" : " е над t на кипене") + " → " + STATES[s] + "." };
  }
  var t2 = 25, liquids = TBL.filter(function (x) { return stateAt(x, t2) === 1 && Math.abs(t2 - x[1]) >= 5; });
  var others = TBL.filter(function (x) { return stateAt(x, t2) !== 1; });
  var good = pick(rng, liquids), list = shuffle(rng, [good].concat(shuffle(rng, others).slice(0, 3)));
  return { type: "choice", prompt: "Кое вещество е течно при 25 °C? " + list.map(function (x) { return x[0] + " (t<sub>топене</sub> " + tTxt(x[1]) + ", t<sub>кипене</sub> " + tTxt(x[2]) + ")"; }).join("; ") + ".",
    choices: list.map(function (x) { return x[0]; }), answer: list.indexOf(good),
    hints: ["Течно е, ако 25 °C е между температурата на топене и температурата на кипене.", "Търси t<sub>топене</sub> под 25 °C и t<sub>кипене</sub> над 25 °C."],
    explanation: good[0].charAt(0).toUpperCase() + good[0].slice(1) + ": " + tTxt(good[1]) + " < 25 °C < " + tTxt(good[2]) + " → течно." };
});

FULL["chemistry.env.data-tables"] = {
  lesson: [
    { type: "text", html: "<p>Данните за веществата често са в <b>таблици</b>. Чети внимателно заглавията на колоните и мерните единици.</p><table><tr><th>Вещество</th><th>t<sub>топене</sub>, °C</th><th>t<sub>кипене</sub>, °C</th></tr><tr><td>вода</td><td>0</td><td>100</td></tr><tr><td>етанол</td><td>−114</td><td>78</td></tr><tr><td>сяра</td><td>115</td><td>445</td></tr></table>" },
    { type: "text", html: "<p>Агрегатното състояние при дадена температура t:</p><ul><li>t под t<sub>топене</sub> → <b>твърдо</b>;</li><li>t между t<sub>топене</sub> и t<sub>кипене</sub> → <b>течно</b>;</li><li>t над t<sub>кипене</sub> → <b>газообразно</b>.</li></ul>" },
    { type: "example", html: "<p>При 25 °C: водата е течна (0 &lt; 25 &lt; 100), етанолът – течен (−114 &lt; 25 &lt; 78), сярата – твърда (25 &lt; 115).</p>" },
    { type: "tip", html: "<p>Отрицателните температури са под нулата: −114 °C е по-ниско от −7 °C.</p>" }
  ],
  exercises: [
    C("Желязото се топи при 1538 °C. Какво е то при стайна температура?", ["твърдо", "течно", "газообразно"], 0,
      ["Стайната температура е около 20–25 °C.", "Сравни 25 с 1538."],
      "25 °C е много под 1538 °C – желязото е твърдо."),
    C("Кислородът кипи при −183 °C. Какво е той при 20 °C?", ["твърд", "течен", "газ"], 2,
      ["20 °C е над −183 °C.", "20 °C е над температурата на кипене. Какво е водата над 100 °C?"],
      "Над температурата на кипене веществото е газ, а 20 °C е много над −183 °C. Течен кислородът е само при силен студ – между −219 °C и −183 °C."),
    N("Бромът се топи при −7 °C и кипи при 59 °C. Колко градуса е разликата между тези две температури?", 66,
      ["Разликата е t<sub>кипене</sub> − t<sub>топене</sub>.", "59 − (−7) = 59 + 7."],
      "59 − (−7) = 66 °C.", "°C"),
    C("Коя температура е най-ниска?", ["−7 °C", "−114 °C", "0 °C", "−39 °C"], 1,
      ["При отрицателните числа по-голямото число след минуса значи по-студено.", "Сравни 7, 114, 39."],
      "Всички освен 0 °C са под нулата, а най-далеч под нея е −114 °C: 114 е повече от 39 и от 7. Толкова студено трябва да стане, за да замръзне етанолът."),
    M("По таблицата: вода (0; 100), етанол (−114; 78), сяра (115; 445). Кои са течни при 90 °C?", ["вода", "етанол", "сяра"], [0],
      ["Течно е, ако 90 е между t<sub>топене</sub> и t<sub>кипене</sub>.", "Етанолът кипи при 78 °C – над тази температура е газ."],
      "Само водата е течна при 90 °C. Етанолът вече е газ, а сярата още е твърда."),
    T("Каква е температурата на кипене на водата при нормално налягане? Напиши числото.", ["100", "100 °C", "100°C"],
      ["Спомни си кога чайникът засвирва и колко показва термометърът.", "Три цифри, започва с 1."],
      "При тази температура мехурчета пара се образуват в цялата вода. Колкото и да усилваш котлона, врящата вода остава на толкова – топлината отива за изпарението.")
  ],
  generator: "chemDataTable"
};

  /* ===== full-g8a.js ===== */
/* ---------- 8. клас: електронна обвивка, свойства в ПС, химична връзка ---------- */

/* електронна конфигурация по реда 1s 2s 2p 3s 3p 4s (Z ≤ 20) */
var ORB = [["1s", 2], ["2s", 2], ["2p", 6], ["3s", 2], ["3p", 6], ["4s", 2]];
function config(z) {
  var out = [], left = z;
  for (var i = 0; i < ORB.length && left > 0; i++) { var k = Math.min(left, ORB[i][1]); out.push([ORB[i][0], k]); left -= k; }
  return out;
}
function configHtml(z) { return config(z).map(function (o) { return o[0] + "<sup>" + o[1] + "</sup>"; }).join(" "); }
function valenceE(z) { var c = config(z), n = c[c.length - 1][0].charAt(0), s = 0; c.forEach(function (o) { if (o[0].charAt(0) === n) s += o[1]; }); return s; }
function unpaired(z) { var c = config(z), last = c[c.length - 1]; var cap = last[0].charAt(1) === "s" ? 1 : 3; var e = last[1]; return e <= cap ? e : 2 * cap - e; }
G("chemShells", function (rng) {
  var z = ri(rng, 1, 18), s = PT_SYM[z], k = ri(rng, 0, 2), cfg = configHtml(z);
  var h1 = "Електроните запълват подслоевете по реда 1s → 2s → 2p → 3s → 3p. В s се побират 2, в p – 6 електрона.";
  if (k === 0) {
    var wrong = [];
    [z - 1, z + 1, z + 2, z - 2].forEach(function (w) { if (w >= 1 && w <= 19 && wrong.length < 3) wrong.push(configHtml(w)); });
    return choiceEx(rng, "Коя е електронната конфигурация на " + elDef(s) + " (" + s + ", Z = " + z + ")?", cfg, wrong,
      [h1, "Сборът от горните индекси трябва да е равен на Z = " + z + "."],
      s + ": " + cfg + " (общо " + z + (z === 1 ? " електрон)." : " електрона)."));
  }
  if (k === 1) {
    var v = valenceE(z);
    return num("Колко електрона има във външния електронен слой на атома на " + elDef(s) + " (" + s + ", Z = " + z + ")?", v,
      [h1, "Конфигурацията е " + cfg + ". Събери електроните с най-голямото число отпред (" + config(z)[config(z).length - 1][0].charAt(0) + ")."],
      s + ": " + cfg + ". Във външния слой има " + pl(v, "електрон", "електрона") + ".");
  }
  var u = unpaired(z);
  return num("Колко несдвоени електрона има атомът на " + elDef(s) + " (" + s + ", Z = " + z + ") в основно състояние?", u,
    [h1 + " В p подслоя има 3 клетки (орбитали): електроните първо влизат по един във всяка клетка, после се сдвояват.",
      "Конфигурацията е " + cfg + ". Нарисувай клетките на последния подслой."],
    s + ": " + cfg + (u === 1 ? ". Несдвоеният електрон е 1." : ". Несдвоените електрони са " + u + "."));
});

FULL["chemistry.atoms.shells"] = {
  lesson: [
    { type: "text", html: "<p>Електроните в атома са на <b>слоеве</b> (енергийни нива) n = 1, 2, 3… Всеки слой има <b>подслоеве</b>: s (до 2 електрона) и p (до 6 електрона). В n-тия слой се побират най-много 2n<sup>2</sup> електрона.</p>" },
    { type: "text", html: "<p>При първите 18 елемента подслоевете се запълват по реда: <b>1s → 2s → 2p → 3s → 3p</b>. Записът се нарича <b>електронна конфигурация</b>; горният индекс е броят на електроните.</p>" },
    { type: "example", html: "<p>Азот, Z = 7: 1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>3</sup>. Във външния (втория) слой има 2 + 3 = 5 електрона – колкото е номерът на групата (V A). Слоевете са 2 – колкото е номерът на периода.</p>" },
    { type: "tip", html: "<p>В p подслоя има 3 орбитали („клетки“). Електроните първо заемат празните клетки по един и чак после се сдвояват. Затова азотът има 3 несдвоени електрона, а кислородът (2p<sup>4</sup>) – 2.</p>" }
  ],
  exercises: [
    C("Коя е електронната конфигурация на натрия (Z = 11)?", ["1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>1</sup>", "1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>7</sup>", "1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3p<sup>1</sup>", "1s<sup>2</sup> 2s<sup>8</sup> 3s<sup>1</sup>"], 0,
      ["В p се побират най-много 6, в s – 2 електрона.", "След 2p<sup>6</sup> идва 3s."],
      "Проверка: 2 + 2 + 6 + 1 = 11 електрона. Подслоят 2p побира най-много 6, затова 2p<sup>7</sup> не може, а 2s – най-много 2. След 2p се запълва 3s, а не 3p."),
    N("Колко електрона най-много се побират в p подслой?", 6,
      ["p подслоят има 3 орбитали.", "Във всяка орбитала има най-много 2 електрона."],
      "3 · 2 = 6 електрона."),
    N("Колко електрона най-много се побират във втория слой (n = 2)?", 8,
      ["Формулата е 2n<sup>2</sup>.", "2 · 2<sup>2</sup> = ?"],
      "2 · 4 = 8 електрона (2s<sup>2</sup> 2p<sup>6</sup>)."),
    C("Атом има конфигурация 1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>6</sup> 3s<sup>2</sup> 3p<sup>5</sup>. Кой е елементът?", ["сяра", "хлор", "аргон", "фосфор"], 1,
      ["Събери всички електрони – това е Z.", "2 + 2 + 6 + 2 + 5 = 17."],
      "Z = 17 – хлор."),
    M("Кое е вярно за кислорода (Z = 8, 1s<sup>2</sup> 2s<sup>2</sup> 2p<sup>4</sup>)? Избери всички.", ["има 2 електронни слоя", "има 6 външни електрона", "има 2 несдвоени електрона", "е в 3. период"], [0, 1, 2],
      ["Броят на слоевете е номерът на периода.", "2p<sup>4</sup>: в три клетки 4 електрона – две клетки с по един."],
      "Най-големият номер на слой е 2, значи слоевете са 2 и периодът е 2. Във външния слой има 2 + 4 = 6 електрона. В трите клетки на 2p четири електрона дават една двойка и два сами."),
    T("Как се казва записът 1s<sup>2</sup> 2s<sup>1</sup>? (2 думи)", ["електронна конфигурация", "електронна формула"],
      ["Показва как са подредени електроните.", "„електронна …“"],
      "Записът казва: 2 електрона в подслой 1s и 1 в 2s – общо 3, значи това е литият (Z = 3). Горните индекси са броят на електроните, а не степени.")
  ],
  generator: "chemShells"
};

/* --- изменение на свойствата: радиус, метални свойства, електроотрицателност --- */
var TR_PER = [["Li", "Be", "B", "C", "N", "O", "F"], ["Na", "Mg", "Al", "Si", "P", "S", "Cl"]];
var TR_GRP = [["Li", "Na", "K"], ["Be", "Mg", "Ca"], ["O", "S"], ["F", "Cl", "Br", "I"], ["N", "P"], ["C", "Si"]];
var TR_Q = [["има по-голям атомен радиус", 1], ["има по-изразени метални свойства", 1], ["има по-голяма електроотрицателност", -1]];
G("chemTrend", function (rng) {
  var inPer = rng() < 0.5, row = pick(rng, inPer ? TR_PER : TR_GRP), i = ri(rng, 0, row.length - 1), j;
  do { j = ri(rng, 0, row.length - 1); } while (j === i);
  var q = pick(rng, TR_Q), a = row[i], b = row[j];
  /* в периода: по-ляво = по-голям радиус, по-метален; в групата: по-долу = същото */
  var bigger = inPer ? (i < j ? a : b) : (i > j ? a : b);
  var ans = q[1] > 0 ? bigger : (bigger === a ? b : a);
  var ch = rng() < 0.5 ? [a, b] : [b, a];
  var where = inPer ? "в един период" : "в една група";
  var rule = inPer ? "В периода от ляво надясно радиусът и металните свойства намаляват, а електроотрицателността расте."
    : "В групата отгоре надолу радиусът и металните свойства растат, а електроотрицателността намалява.";
  return { type: "choice", prompt: elSubj(ch[0]) + " (" + ch[0] + ") и " + elSubj(ch[1], true) + " (" + ch[1] + ") са " + where + ". Кой от тях " + q[0] + "?",
    choices: [ch[0], ch[1]], answer: ch.indexOf(ans),
    hints: [rule, inPer ? "Кой е по-вляво в периода?" : "Кой е по-долу в групата?"],
    explanation: elSubj(ans) + " (" + ans + "). " + rule };
});

FULL["chemistry.atoms.trends"] = {
  lesson: [
    { type: "text", html: "<p><b>В периода</b> (от ляво надясно) зарядът на ядрото расте, а слоевете са същите. Ядрото привлича по-силно електроните, затова:</p><ul><li>атомният радиус <b>намалява</b>;</li><li>металните свойства <b>отслабват</b>, неметалните се засилват;</li><li>електроотрицателността (силата да привлича електрони във връзка) <b>расте</b>.</li></ul>" },
    { type: "text", html: "<p><b>В групата</b> (отгоре надолу) се добавя по един слой. Външните електрони са по-далеч от ядрото, затова:</p><ul><li>атомният радиус <b>расте</b>;</li><li>металните свойства <b>се засилват</b>;</li><li>електроотрицателността <b>намалява</b>.</li></ul>" },
    { type: "example", html: "<p>Най-голяма електроотрицателност има флуорът (горе вдясно). Най-изразени метални свойства от първите 20 елемента има калият (долу вляво).</p>" },
    { type: "tip", html: "<p>Помни посоката към ъглите: „горе вдясно“ – неметали и висока електроотрицателност; „долу вляво“ – активни метали и голям радиус.</p>" }
  ],
  exercises: [
    C("Кой атом има по-голям радиус: Na или Cl?", ["Na", "Cl"], 0,
      ["И двата са в 3. период.", "В периода радиусът намалява от ляво надясно."],
      "Натрият е вляво – радиусът му е по-голям."),
    C("Кой елемент има най-голяма електроотрицателност?", ["кислород", "флуор", "хлор", "азот"], 1,
      ["Електроотрицателността расте надясно и нагоре.", "Кой е най-горе вдясно (без благородните газове)?"],
      "Електроотрицателността расте надясно в периода и нагоре в групата, а флуорът е най-горе вдясно, ако не броим благородните газове. Хлорът е под него, а кислородът и азотът – вляво."),
    C("Как се променят металните свойства в II A група от Be към Ca?", ["отслабват", "засилват се", "не се менят"], 1,
      ["В групата отгоре надолу радиусът расте.", "Външните електрони се отдават по-лесно."],
      "Металните свойства се засилват отгоре надолу."),
    M("Кои твърдения за 2. период (от Li към F) са верни? Избери всички.", ["радиусът намалява", "металните свойства се засилват", "електроотрицателността расте", "зарядът на ядрото расте"], [0, 2, 3],
      ["Литият е метал, флуорът – най-активният неметал.", "Само едно твърдение е грешно."],
      "Радиусът намалява, електроотрицателността и зарядът на ядрото растат. Металните свойства отслабват."),
    T("Как се нарича способността на атома да привлича електрони в химичната връзка? (1 дума)", ["електроотрицателност"],
      ["Дума от „електрон“ и „отрицателен“.", "Започва с „електро…“."],
      "Тя показва накъде се измества общата двойка. В HCl хлорът я дърпа по-силно от водорода и двойката е по-близо до него."),
    C("Защо в групата радиусът расте отгоре надолу?", ["защото зарядът на ядрото намалява", "защото се добавя нов електронен слой", "защото електроните изчезват", "защото атомите са по-студени"], 1,
      ["Номерът на периода е броят на слоевете.", "Всеки следващ период има един слой повече."],
      "При всеки следващ период се добавя нов електронен слой.")
  ],
  generator: "chemTrend"
};

/* --- вид на химичната връзка --- */
var BOND_T = ["ковалентна неполярна", "ковалентна полярна", "йонна", "метална"];
var BONDS = {
  "ковалентна неполярна": ["H2", "O2", "N2", "Cl2", "F2", "Br2", "I2"],
  "ковалентна полярна": ["HCl", "H2O", "NH3", "HF", "HBr", "CO2", "SO2", "H2S", "CCl4"],
  "йонна": ["NaCl", "KCl", "CaO", "MgO", "NaF", "KBr", "CaCl2", "MgCl2", "Na2O", "K2S", "LiF", "BaO"],
  "метална": ["Na", "Fe", "Cu", "Al", "Mg", "Zn", "Ag"]
};
G("chemBondType", function (rng) {
  var t = pick(rng, BOND_T), f = pick(rng, BONDS[t]);
  return { type: "choice", prompt: "Какъв вид е химичната връзка във веществото " + sp(f) + "?", choices: BOND_T.slice(), answer: BOND_T.indexOf(t),
    hints: ["Метал + неметал → йонна. Само метал → метална. Еднакви атоми на неметал → ковалентна неполярна. Различни неметали → ковалентна полярна.",
      "От какви атоми е " + sp(f) + "? " + Object.keys(comp(f)).map(function (e) { return e + " – " + (MET_S.indexOf(e) >= 0 ? "метал" : "неметал"); }).join(", ") + "."],
    explanation: "В " + sp(f) + " връзката е " + t + "." };
});

FULL["chemistry.bonds.covalent"] = {
  lesson: [
    { type: "text", html: "<p><b>Ковалентната връзка</b> се образува от <b>общи електронни двойки</b> между атоми на неметали. Всеки атом дава по един несдвоен електрон за двойката. Така атомите достигат устойчив външен слой (обикновено 8 електрона, а водородът – 2).</p>" },
    { type: "text", html: "<ul><li><b>Неполярна</b> – между еднакви атоми: H<sub>2</sub>, Cl<sub>2</sub>, O<sub>2</sub>, N<sub>2</sub>. Двойката е точно по средата.</li><li><b>Полярна</b> – между различни неметали: HCl, H<sub>2</sub>O, NH<sub>3</sub>. Двойката е изместена към по-електроотрицателния атом.</li></ul>" },
    { type: "example", html: "<p>В H–Cl общата двойка е по-близо до хлора, защото той е по-електроотрицателен. Хлорът носи частичен отрицателен заряд (δ−), водородът – частичен положителен (δ+).</p><p>Броят на общите двойки: H–H една (единична връзка), O=O две (двойна), N≡N три (тройна).</p>" },
    { type: "tip", html: "<p>Броят на ковалентните връзки на атома често е равен на броя на несдвоените му електрони: H – 1, O – 2, N – 3, C – 4.</p>" }
  ],
  exercises: [
    C("Каква е връзката в молекулата Cl<sub>2</sub>?", ["ковалентна неполярна", "ковалентна полярна", "йонна", "метална"], 0,
      ["Двата атома са еднакви.", "Общата двойка е точно по средата."],
      "Между еднакви атоми на неметал връзката е ковалентна неполярна."),
    C("Каква е връзката в HCl?", ["ковалентна неполярна", "йонна", "ковалентна полярна", "метална"], 2,
      ["H и Cl са различни неметали.", "Двойката е изместена към хлора."],
      "И двата елемента са неметали, затова имат обща двойка – връзката е ковалентна. Хлорът я дърпа по-силно, затова е полярна. Неполярна е при еднакви атоми, като в Cl<sub>2</sub>."),
    N("Колко общи електронни двойки има в молекулата N<sub>2</sub>?", 3,
      ["Колко несдвоени електрона има азотът? Погледни групата му.", "Всеки атом дава по 3 електрона за общите двойки."],
      "N≡N – тройна връзка, 3 общи двойки."),
    C("Към кой атом е изместена общата двойка в молекулата на водата?", ["към водорода", "към кислорода", "не е изместена"], 1,
      ["Изместена е към по-електроотрицателния атом.", "Кислородът е много по-електроотрицателен от водорода."],
      "Към кислорода – той е по-електроотрицателен."),
    M("В кои вещества връзката е ковалентна полярна? Избери всички.", ["H<sub>2</sub>O", "O<sub>2</sub>", "NH<sub>3</sub>", "NaCl", "HF"], [0, 2, 4],
      ["Полярна е между различни неметали.", "O<sub>2</sub> е от еднакви атоми, NaCl е от метал и неметал."],
      "И в трите се свързват различни неметали и по-електроотрицателният дърпа двойката. В O<sub>2</sub> атомите са еднакви и връзката е неполярна, а NaCl е от метал и неметал – йонна."),
    T("Как се казва връзката с две общи електронни двойки? (1 дума)", ["двойна", "двойна връзка"],
      ["Една двойка – единична, три – тройна.", "Такава е в O<sub>2</sub>."],
      "Във всяка обща двойка всеки от двата атома дава по един електрон. Кислородът има 2 несдвоени електрона, затова в O=O двойките са две. В H–H е една, а в N≡N – три.")
  ],
  generator: "chemBondType"
};

/* --- йони: заряд и брой електрони --- */
var IONS = [["Li", 1], ["Na", 1], ["K", 1], ["Mg", 2], ["Ca", 2], ["Al", 3], ["F", -1], ["Cl", -1], ["O", -2], ["S", -2], ["N", -3]];
function chg(q) { return (Math.abs(q) > 1 ? Math.abs(q) : "") + (q > 0 ? "+" : "−"); }
function ionHtml(s, q) { return s + "<sup>" + chg(q) + "</sup>"; }
G("chemIonCharge", function (rng) {
  var io = pick(rng, IONS), s = io[0], q = io[1], z = EL[s][0];
  if (rng() < 0.5) {
    var opts = ["+1", "+2", "+3", "−1", "−2", "−3"], c = (q > 0 ? "+" : "−") + Math.abs(q);
    return { type: "choice", prompt: "Какъв заряд има йонът, който образува " + elName(s) + " (" + s + ", Z = " + z + ")?", choices: opts, answer: opts.indexOf(c),
      hints: ["Металите отдават външните си електрони (зарядът е +, колкото е номерът на групата). Неметалите приемат електрони до 8 (зарядът е −, 8 минус номера на групата).",
        s + " е " + (q > 0 ? "метал" : "неметал") + " от " + ROMAN[ptPos(z)[1]] + " A група."],
      explanation: elSubj(s) + " образува йона " + ionHtml(s, q) + "." };
  }
  return num("Колко електрона има йонът " + ionHtml(s, q) + "? (Z = " + z + ")", z - q,
    ["Неутралният атом има Z електрона. Положителен йон е отдал електрони, отрицателен – приел.", q > 0 ? "Йонът е отдал " + q + " → " + z + " − " + q + "." : "Йонът е приел " + (-q) + " → " + z + " + " + (-q) + "."],
    ionHtml(s, q) + ": " + z + (q > 0 ? " − " + q : " + " + (-q)) + " = " + (z - q) + " електрона.");
});

FULL["chemistry.bonds.ionic"] = {
  lesson: [
    { type: "text", html: "<p><b>Йоните</b> са заредени частици. Атомите на <b>металите</b> отдават външните си електрони и стават <b>положителни йони</b> (катиони): Na → Na<sup>+</sup> + e<sup>−</sup>. Атомите на <b>неметалите</b> приемат електрони и стават <b>отрицателни йони</b> (аниони): Cl + e<sup>−</sup> → Cl<sup>−</sup>.</p>" },
    { type: "text", html: "<p><b>Йонната връзка</b> е привличането между положителни и отрицателни йони. Образува се между активен метал и активен неметал: NaCl, CaO, MgCl<sub>2</sub>.</p><p>Зарядът: метал от I A → +1, II A → +2, Al → +3; неметал от VII A → −1, VI A → −2, V A → −3.</p>" },
    { type: "example", html: "<p>Mg (2, 8, 2) отдава 2 електрона → Mg<sup>2+</sup> (2, 8). O (2, 6) приема 2 електрона → O<sup>2−</sup> (2, 8). Получава се MgO. И двата йона имат обвивката на неона.</p>" },
    { type: "tip", html: "<p>Йоните имат устойчива обвивка като на най-близкия благороден газ. Затова Na<sup>+</sup> е много по-спокоен от атома Na.</p>" }
  ],
  exercises: [
    C("Какъв йон образува калцият (II A група)?", ["Ca<sup>+</sup>", "Ca<sup>2+</sup>", "Ca<sup>2−</sup>", "Ca<sup>−</sup>"], 1,
      ["Металите отдават електрони – йонът е положителен.", "Колко външни електрона има атом от II A група?"],
      "Калцият отдава 2 електрона → Ca<sup>2+</sup>."),
    N("Колко електрона има йонът Cl<sup>−</sup>? (Z = 17)", 18,
      ["Отрицателният йон е приел електрон.", "17 + 1 = ?"],
      "Атомът има колкото протоните си: 17. Минусът значи един приет електрон: 17 + 1 = 18, разпределени 2, 8, 8 – като при аргона. Ако беше отдал електрон, щяха да са 16."),
    C("В кое вещество връзката е йонна?", ["HCl", "KBr", "Br<sub>2</sub>", "H<sub>2</sub>O"], 1,
      ["Йонна връзка – метал + неметал.", "Кое вещество съдържа метал?"],
      "KBr: калият е метал, бромът – неметал."),
    M("Кои са верни за йонната връзка? Избери всички.", ["Образува се между метал и неметал.", "Металът приема електрони.", "Държи се от привличане между разноименни заряди.", "Има я в NaCl."], [0, 2, 3],
      ["Металът отдава, неметалът приема.", "Само едно твърдение е грешно."],
      "Металът отдава електрони, а не приема. Останалите твърдения са верни."),
    T("Как се наричат положителните йони? (1 дума)", ["катиони", "катион"],
      ["Отрицателните са аниони.", "Започва с „кат…“."],
      "Получават се, когато метал отдаде електрони, например Na<sup>+</sup>: протоните остават 11, а електроните стават 10. Анионите са отрицателни – те са приели електрони."),
    C("Mg<sup>2+</sup> и O<sup>2−</sup> образуват съединение. Каква е формулата му?", ["MgO", "Mg<sub>2</sub>O", "MgO<sub>2</sub>", "Mg<sub>2</sub>O<sub>2</sub>"], 0,
      ["Сборът на зарядите трябва да е 0.", "+2 и −2 се уравновесяват по един йон."],
      "MgO: (+2) + (−2) = 0.")
  ],
  generator: "chemIonCharge"
};

FULL["chemistry.bonds.metallic"] = {
  lesson: [
    { type: "text", html: "<p>В металите атомите лесно отдават външните си електрони. В кристала има <b>положителни йони</b> на метала, а между тях свободно се движат <b>общи електрони</b> („електронен газ“). Привличането между тях е <b>металната връзка</b>.</p>" },
    { type: "text", html: "<p>Металната връзка обяснява свойствата на металите:</p><ul><li><b>провеждат ток</b> – свободните електрони се движат;</li><li><b>провеждат топлина</b>;</li><li><b>метален блясък</b> – електроните отразяват светлината;</li><li><b>ковкост</b> – слоевете йони се плъзгат, без да се къса връзката.</li></ul>" },
    { type: "example", html: "<p>Медта се изтегля на тънка жица – слоевете се плъзгат, а електронният газ ги държи заедно. Сол (йонна) при удар се троши.</p>" },
    { type: "tip", html: "<p>Сравни: в ковалентната връзка общата двойка е между два атома; в металната електроните са общи за целия кристал.</p>" }
  ],
  exercises: [
    C("Защо металите провеждат електричен ток?", ["имат свободни електрони", "имат много протони в ядрото", "имат неутрони", "имат молекули"], 0,
      ["Токът е насочено движение на заредени частици.", "Кои частици се движат свободно в метала?"],
      "Свободните електрони („електронен газ“) пренасят тока."),
    C("Какви частици има в кристала на метал?", ["само неутрални атоми", "положителни йони и свободни електрони", "отрицателни йони и свободни протони", "молекули"], 1,
      ["Металът отдава външните си електрони.", "Те остават общи за целия кристал."],
      "Атомите на метала отдават външните си електрони и стават положителни йони, а електроните се движат между тях. Протоните не са свободни – те са в ядрата. Молекули в метала няма."),
    M("Кои свойства на металите се обясняват с металната връзка? Избери всички.", ["електропроводимост", "метален блясък", "ковкост", "лошо разтваряне в бензин"], [0, 1, 2],
      ["Три от свойствата са типични за металите.", "Разтварянето в бензин няма общо с металната връзка."],
      "Проводимостта, блясъкът и ковкостта се дължат на металната връзка."),
    T("Как се нарича облакът от свободни електрони в метала? (2 думи)", ["електронен газ"],
      ["Свободните електрони се движат във всички посоки, като частиците на въздуха.", "„електронен …“"],
      "Тези електрони не принадлежат на един атом, а се движат безразборно из целия кристал, както частиците на газ в съд. Те пренасят тока и държат йоните заедно."),
    C("Защо медна жица се огъва, а парче сол се троши?", ["медта е по-мека, защото е топла", "в медта слоевете йони се плъзгат", "солта е метал", "няма разлика, и двете се трошат при удар"], 1,
      ["Помисли какво държи частиците заедно в метала.", "В йонния кристал при плъзгане се срещат еднакви заряди и се отблъскват."],
      "В метала слоевете се плъзгат, без да се къса връзката. В солта еднаквите заряди се отблъскват и кристалът се троши."),
    C("В кое вещество има метална връзка?", ["NaCl", "Cl<sub>2</sub>", "Fe", "H<sub>2</sub>O"], 2,
      ["Метална връзка има само в металите и сплавите.", "Кое е просто вещество метал?"],
      "Желязото (Fe) е метал – метална връзка."),
    C("Защо металите имат метален блясък?", ["имат молекули", "свободните електрони отразяват светлината", "светят сами, защото са нагрети", "боядисани са с лъскаво покритие в завода"], 1,
      ["Помисли кои частици се движат свободно в метала.", "Те взаимодействат със светлината."],
      "Електроните на повърхността поемат светлината и веднага я връщат. Затова прясно срязаният натрий блести, макар да не е нагрят, нито боядисан. Щом се покрие с оксид, потъмнява."),
    C("Каква е връзката в метала натрий?", ["йонна", "ковалентна полярна", "метална", "водородна"], 2,
      ["Натрият е просто вещество – метал.", "В него има йони и електронен газ."],
      "В кристала има само натрий: йони Na<sup>+</sup> и общи електрони между тях. Йонна връзка натрият образува с неметал, например в NaCl."),
    T("Как се нарича свойството на металите да се коват и изтеглят на жица? (1 дума)", ["ковкост", "пластичност"],
      ["Свързано е с плъзгането на слоевете йони.", "Думата идва от „кова“."],
      "При удар слоевете йони се плъзгат, а общите електрони продължават да ги държат заедно. Затова златото се сплесква на тънки листове, а солта се троши."),
    C("Защо метална лъжица в горещ чай бързо се затопля?", ["лъжицата е тънка", "чаят е сладък", "металът поглъща чая", "металите провеждат добре топлина"], 3,
      ["Свободните електрони пренасят и енергия.", "Кое свойство на металите е свързано с топлината?"],
      "Металите провеждат добре топлина заради свободните електрони.")
  ]
};

FULL["chemistry.bonds.lattices"] = {
  lesson: [
    { type: "text", html: "<p>Твърдите вещества често образуват <b>кристални решетки</b>. Видът на решетката зависи от частиците и връзките между тях.</p><table><tr><th>Решетка</th><th>Частици</th><th>Свойства</th><th>Пример</th></tr><tr><td>йонна</td><td>йони</td><td>високо t<sub>топене</sub>, крехки; разтворът и стопилката провеждат ток</td><td>NaCl</td></tr><tr><td>атомна</td><td>атоми (ковалентни връзки)</td><td>много твърди, много високо t<sub>топене</sub></td><td>диамант, SiO<sub>2</sub></td></tr><tr><td>молекулна</td><td>молекули</td><td>ниско t<sub>топене</sub>, меки, летливи</td><td>лед, йод, захар</td></tr><tr><td>метална</td><td>йони и електронен газ</td><td>провеждат ток, ковки, блестят</td><td>Cu, Fe</td></tr></table>" },
    { type: "example", html: "<p>Йодът се топи при 114 °C и лесно се изпарява – решетката е молекулна. Диамантът е най-твърдото природно вещество – атомна решетка.</p>" },
    { type: "tip", html: "<p>В молекулната решетка вътре в молекулата връзките са здрави, но между молекулите силите са слаби. Затова такива вещества се топят лесно.</p>" }
  ],
  exercises: [
    C("Каква е кристалната решетка на готварската сол NaCl?", ["молекулна", "йонна", "атомна", "метална"], 1,
      ["NaCl е от метал и неметал.", "Частиците са Na<sup>+</sup> и Cl<sup>−</sup>."],
      "Натрият е метал и отдава електрон, хлорът е неметал и го приема. Йоните Na<sup>+</sup> и Cl<sup>−</sup> се редуват в целия кристал. Отделни молекули NaCl в него няма."),
    C("Вещество се топи при 3500 °C и е много твърдо. Решетката му вероятно е:", ["атомна", "молекулна", "йонна с ниско t на топене", "метална и мека"], 0,
      ["Много силни ковалентни връзки в целия кристал.", "Такъв е диамантът."],
      "Атомна решетка – много твърдо вещество с много висока температура на топене."),
    M("Кои вещества имат молекулна решетка? Избери всички.", ["лед", "йод", "диамант", "захар", "мед"], [0, 1, 3],
      ["Молекулните вещества се топят лесно.", "Диамантът е атомен, медта – метал."],
      "Ледът, йодът и захарта имат молекулни решетки."),
    C("Защо разтворът на NaCl провежда ток, а захарният разтвор – не?", ["в разтвора на NaCl има свободни йони", "захарта е метал", "NaCl е газ", "захарта има свободни електрони"], 0,
      ["Токът се пренася от заредени частици.", "Захарта е от неутрални молекули."],
      "NaCl се разпада на йони, които пренасят тока. Захарта остава молекули."),
    T("Какъв вид е решетката на медта? (1 дума)", ["метална"],
      ["Помисли какви частици има в кристала на медта и какъв вид е връзката между тях.", "Има положителни йони и електронен газ."],
      "Във възлите на решетката има положителни медни йони, а между тях – свободни електрони. Затова медта провежда ток и се огъва, без да се чупи."),
    C("Защо ледът се топи при 0 °C, а солта – при 801 °C?", ["между молекулите на водата силите са слаби, а йоните в солта се привличат силно", "ледът е метал", "солта е по-лека", "водата е газ"], 0,
      ["Ледът има молекулна решетка, солта – йонна.", "Сравни силата на привличане между частиците."],
      "В леда молекулите се държат слабо, а в солта йоните се привличат силно."),
    C("Каква е кристалната решетка на диаманта?", ["атомна", "молекулна", "йонна", "метална"], 0,
      ["Диамантът е най-твърдото природно вещество.", "Атомите C са свързани с ковалентни връзки в цялата решетка."],
      "Всеки атом въглерод е свързан здраво с четири съседни и така в целия кристал. За да го надраскаш, трябва да скъсаш много здрави връзки. При молекулна решетка би бил мек."),
    C("Твърдият CO<sub>2</sub> (сух лед) лесно преминава в газ. Каква е решетката му?", ["атомна", "молекулна", "йонна", "метална"], 1,
      ["Летливите вещества имат слаби сили между частиците.", "Какви частици изграждат CO<sub>2</sub>: йони, отделни атоми или молекули?"],
      "Сухият лед има молекулна решетка – затова лесно се изпарява."),
    M("Кои свойства са типични за вещества с йонна решетка? Избери всички.", ["високо t на топене", "крехки са", "стопилката им провежда ток", "ковки са"], [0, 1, 2],
      ["Пример е NaCl.", "Ковкостта е свойство на металите."],
      "Йонните вещества се топят трудно, крехки са, а стопилката им провежда ток."),
    T("Каква е решетката на кварца SiO<sub>2</sub>? (1 дума)", ["атомна"],
      ["Кварцът е много твърд и се топи над 1700 °C.", "Като диаманта."],
      "Силициевите и кислородните атоми са свързани с ковалентни връзки в целия кристал. Формулата прилича на CO<sub>2</sub>, но той е газ от отделни молекули, а кварцът се топи над 1700 °C.")
  ]
};

  /* ===== full-g8b.js ===== */
/* ---------- 8. клас: класове неорганични вещества, наименования, свойства, моларен обем ---------- */

var OX_T = ["основен", "киселинен", "амфотерен", "неутрален (несолеобразуващ)"];
var OXIDES = {
  "основен": ["Na2O", "K2O", "CaO", "MgO", "CuO", "FeO", "BaO", "Li2O"],
  "киселинен": ["CO2", "SO2", "SO3", "P2O5", "N2O5", "SiO2"],
  "амфотерен": ["Al2O3", "ZnO"],
  "неутрален (несолеобразуващ)": ["CO", "NO", "N2O"]
};
G("chemOxideType", function (rng) {
  var t = rng() < 0.35 ? pick(rng, ["амфотерен", "неутрален (несолеобразуващ)"]) : pick(rng, ["основен", "киселинен"]), f = pick(rng, OXIDES[t]);
  var e = Object.keys(comp(f)).filter(function (x) { return x !== "O"; })[0];
  return { type: "choice", prompt: "Какъв е оксидът " + sp(f) + "?", choices: OX_T.slice(), answer: OX_T.indexOf(t),
    hints: ["Оксидите на металите обикновено са основни, а на неметалите – киселинни. Изключения: Al<sub>2</sub>O<sub>3</sub> и ZnO са амфотерни; CO, NO и N<sub>2</sub>O не образуват соли.",
      e + " е " + (MET_S.indexOf(e) >= 0 ? "метал." : "неметал.")],
    explanation: sp(f) + " е " + t + " оксид." };
});

FULL["chemistry.inorganic.classify"] = {
  lesson: [
    { type: "text", html: "<p>Веществата са <b>чисти вещества</b> и <b>смеси</b>. Чистите са <b>прости</b> (метали и неметали) и <b>сложни</b> (химични съединения). Главните класове неорганични съединения са оксиди, основи, киселини и соли.</p>" },
    { type: "text", html: "<ul><li><b>Оксиди</b>: <b>основни</b> (на метали: Na<sub>2</sub>O, CaO, CuO) – с киселини дават сол и вода; <b>киселинни</b> (на неметали: CO<sub>2</sub>, SO<sub>3</sub>, P<sub>2</sub>O<sub>5</sub>) – с основи дават сол и вода; <b>амфотерни</b> (Al<sub>2</sub>O<sub>3</sub>, ZnO) – реагират и с двете; <b>неутрални</b> (CO, NO) – не дават соли.</li><li><b>Киселини</b>: безкислородни (HCl, H<sub>2</sub>S) и кислородсъдържащи (H<sub>2</sub>SO<sub>4</sub>, HNO<sub>3</sub>); едноосновни (HCl), двуосновни (H<sub>2</sub>SO<sub>4</sub>), триосновни (H<sub>3</sub>PO<sub>4</sub>).</li><li><b>Основи</b>: разтворими във вода – <b>алкални основи</b>: NaOH, KOH; неразтворими: Cu(OH)<sub>2</sub>, Fe(OH)<sub>3</sub>.</li><li><b>Соли</b>: метал + киселинен остатък.</li></ul>" },
    { type: "example", html: "<p>H<sub>3</sub>PO<sub>4</sub>: кислородсъдържаща, триосновна киселина (има 3 атома H, които може да замести метал).</p>" },
    { type: "tip", html: "<p>Основност на киселината = броят на водородните атоми, които могат да се заместят с метал.</p>" }
  ],
  exercises: [
    C("Какъв оксид е SO<sub>3</sub>?", ["основен", "киселинен", "амфотерен", "неутрален"], 1,
      ["Сярата е неметал.", "SO<sub>3</sub> с вода дава сярна киселина."],
      "Сярата е неметал, а оксидът ѝ с вода дава киселина: SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub>. Основни са оксиди на метали като CaO, а неутрални са CO и NO."),
    C("Каква е киселината H<sub>2</sub>SO<sub>4</sub>?", ["безкислородна, едноосновна", "кислородсъдържаща, двуосновна", "кислородсъдържаща, триосновна", "безкислородна, двуосновна"], 1,
      ["Има ли кислород във формулата?", "Броят на водородните атоми е основността."],
      "Във формулата има кислород (O<sub>4</sub>) и два атома водород, които метал може да замести, както в Na<sub>2</sub>SO<sub>4</sub>. Триосновна е H<sub>3</sub>PO<sub>4</sub>, а без кислород са HCl и H<sub>2</sub>S."),
    M("Кои са амфотерни оксиди? Избери всички.", ["Al<sub>2</sub>O<sub>3</sub>", "Na<sub>2</sub>O", "ZnO", "CO<sub>2</sub>"], [0, 2],
      ["Амфотерните реагират и с киселини, и с основи.", "Това са оксидите на алуминия и цинка."],
      "Тези два оксида дават сол и с киселина, и с основа. Na<sub>2</sub>O е основен и реагира само с киселини, а CO<sub>2</sub> е киселинен – реагира с основи."),
    N("Колко е основността на фосфорната киселина H<sub>3</sub>PO<sub>4</sub>?", 3,
      ["Основността е броят на водородните атоми, които се заместват с метал.", "Колко H има във формулата?"],
      "И трите атома водород могат да се заместят с метал: в Na<sub>3</sub>PO<sub>4</sub> вместо 3 H има 3 Na. При H<sub>2</sub>SO<sub>4</sub> основността е 2, при HCl – 1."),
    C("Коя основа е разтворима във вода (алкална)?", ["Cu(OH)<sub>2</sub>", "Fe(OH)<sub>3</sub>", "KOH", "Mg(OH)<sub>2</sub>"], 2,
      ["Разтворимите основи са на алкалните метали.", "Калият е алкален метал."],
      "Калият е алкален метал, а хидроксидите на алкалните метали се разтварят добре във вода. Cu(OH)<sub>2</sub> и Fe(OH)<sub>3</sub> падат като утайки, а Mg(OH)<sub>2</sub> почти не се разтваря."),
    T("Как се наричат оксидите, които реагират и с киселини, и с основи? (1 дума)", ["амфотерни", "амфотерен"],
      ["Думата значи „и двете“ на гръцки.", "Започва с „амфо…“."],
      "С киселина те се държат като основен оксид, а с основа – като киселинен. Примери са Al<sub>2</sub>O<sub>3</sub> и ZnO. Неутралните оксиди, като CO, не дават соли нито с едните, нито с другите.")
  ],
  generator: "chemOxideType"
};

/* --- наименования на основи и соли с многоатомни остатъци --- */
var POLY = ANIONS.filter(function (a) { return a[3]; });
G("chemSaltName", function (rng) {
  var m, a;
  do { m = pick(rng, METALS); a = pick(rng, POLY); } while (BAD[m[0] + m[1] + a[0]]);
  var L = lcm(m[1], a[1]), f = mkFormula(m[0], L / m[1], a[0], L / a[1], true), name = m[2] + " " + a[2];
  if (rng() < 0.5) {
    var wrong = [];
    POLY.forEach(function (b) { if (b !== a) wrong.push(m[2] + " " + b[2]); });
    METALS.forEach(function (n) { if (n[0] === m[0] && n[1] !== m[1]) wrong.unshift(n[2] + " " + a[2]); });
    wrong = wrong.slice(0, 1).concat(shuffle(rng, wrong.slice(1)));
    return choiceEx(rng, "Как се нарича " + sp(f) + "?", name, wrong,
      ["Име = прилагателно от метала + име на остатъка: OH – хидроксид, NO<sub>3</sub> – нитрат, SO<sub>4</sub> – сулфат, CO<sub>3</sub> – карбонат, PO<sub>4</sub> – фосфат.",
        "Остатъкът тук е " + sp(a[0]) + "."],
      sp(f) + " е " + name + ".");
  }
  var wf = [];
  [[1, 1], [L / a[1], L / m[1]], [1, 2], [2, 1], [3, 2], [2, 3]].forEach(function (p) {
    if (p[0] * m[1] === p[1] * a[1]) return;
    var w = sp(mkFormula(m[0], p[0], a[0], p[1], true)); if (wf.indexOf(w) < 0) wf.push(w);
  });
  if (L / a[1] > 1) wf.unshift(sp(mkFormula(m[0], L / m[1], a[0], L / a[1], true, true)));
  return choiceEx(rng, "Коя е формулата на " + name + "? Валентности: " + m[0] + " – " + ROMAN[m[1]] + ", " + sp(a[0]) + " – " + ROMAN[a[1]] + ".", sp(f), wf,
    ["Индексите намираш с НОК на валентностите. Групата от няколко атома се слага в скоби, ако индексът ѝ е над 1.",
      "НОК(" + m[1] + ", " + a[1] + ") = " + L + ". Индекс на " + m[0] + ": " + (L / m[1]) + ", на " + sp(a[0]) + ": " + (L / a[1]) + "."],
    name + " е " + sp(f) + ".");
});

FULL["chemistry.inorganic.naming"] = {
  lesson: [
    { type: "text", html: "<p><b>Киселини</b> (имената се помнят):</p><table><tr><th>Формула</th><th>Име</th><th>Остатък и соли</th></tr><tr><td>HCl</td><td>солна (хлороводородна)</td><td>Cl – хлориди</td></tr><tr><td>H<sub>2</sub>S</td><td>сероводородна</td><td>S – сулфиди</td></tr><tr><td>H<sub>2</sub>SO<sub>4</sub></td><td>сярна</td><td>SO<sub>4</sub> – сулфати</td></tr><tr><td>H<sub>2</sub>SO<sub>3</sub></td><td>сериста</td><td>SO<sub>3</sub> – сулфити</td></tr><tr><td>HNO<sub>3</sub></td><td>азотна</td><td>NO<sub>3</sub> – нитрати</td></tr><tr><td>H<sub>2</sub>CO<sub>3</sub></td><td>въглена</td><td>CO<sub>3</sub> – карбонати</td></tr><tr><td>H<sub>3</sub>PO<sub>4</sub></td><td>фосфорна</td><td>PO<sub>4</sub> – фосфати</td></tr></table>" },
    { type: "text", html: "<p><b>Основи</b>: прилагателно от метала + „хидроксид“ (или „основа“): NaOH – натриев хидроксид; Fe(OH)<sub>3</sub> – железен(III) хидроксид.</p><p><b>Соли</b>: прилагателно от метала + име на остатъка: K<sub>2</sub>SO<sub>4</sub> – калиев сулфат; Ca(NO<sub>3</sub>)<sub>2</sub> – калциев нитрат.</p>" },
    { type: "example", html: "<p>Формула на алуминиев сулфат: Al (III), SO<sub>4</sub> (II). НОК = 6 → Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>.</p>" },
    { type: "tip", html: "<p>Наставки: „-ид“ – остатък без кислород (хлорид, сулфид); „-ат“ – с повече кислород (сулфат); „-ит“ – с по-малко кислород (сулфит).</p>" }
  ],
  exercises: [
    C("Как се нарича HNO<sub>3</sub>?", ["азотиста киселина", "азотна киселина", "амоняк", "натриев нитрат"], 1,
      ["Солите ѝ са нитрати.", "„Азот-на“."],
      "Остатъкът е NO<sub>3</sub> – нитратен. Азотистата киселина има един кислород по-малко: HNO<sub>2</sub>. Амонякът е NH<sub>3</sub>, а в натриевия нитрат водородът е заменен с натрий."),
    C("Как се нарича CaCO<sub>3</sub>?", ["калциев карбид", "калциев карбонат", "калциев оксид", "въглероден калций"], 1,
      ["Остатъкът CO<sub>3</sub> е от въглената киселина.", "Солите на H<sub>2</sub>CO<sub>3</sub> са карбонати."],
      "CaCO<sub>3</sub> е калциев карбонат (варовик, мрамор, тебешир)."),
    T("Напиши формулата на сярната киселина.", fAns("H2SO4"),
      ["Двуосновна киселина с остатък SO<sub>4</sub>.", "H<sub>2</sub> + SO<sub>4</sub>."],
      "Остатъкът SO<sub>4</sub> е двувалентен, а водородът – едновалентен, затова са нужни 2 атома H. Ако кислородът е 3 (H<sub>2</sub>SO<sub>3</sub>), киселината вече е сериста."),
    C("Каква е формулата на алуминиев сулфат?", ["AlSO<sub>4</sub>", "Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub>", "Al<sub>3</sub>(SO<sub>4</sub>)<sub>2</sub>", "Al<sub>2</sub>SO<sub>43</sub>"], 1,
      ["Al е тривалентен, SO<sub>4</sub> е двувалентен.", "НОК(3, 2) = 6."],
      "Al е III-валентен, SO<sub>4</sub> – II-валентен. НОК(3, 2) = 6: 6 : 3 = 2 атома Al и 6 : 2 = 3 групи SO<sub>4</sub>. Скобите показват, че тройката е за цялата група."),
    C("Как се наричат солите на сериста киселина H<sub>2</sub>SO<sub>3</sub>?", ["сулфати", "сулфиди", "сулфити", "сулфони"], 2,
      ["В остатъка има по-малко кислород, отколкото в сулфата.", "Наставката е „-ит“."],
      "Наставката показва кислорода: „-ит“ – по-малко (SO<sub>3</sub>), „-ат“ – повече (SO<sub>4</sub>), „-ид“ – никакъв (S). Сулфатите са соли на сярната киселина."),
    T("Как се нарича Fe(OH)<sub>3</sub>? (2 думи)", ["железен(III) хидроксид", "железен (III) хидроксид", "железен(iii) хидроксид", "железен(III)хидроксид"],
      ["Желязото тук е тривалентно (3 групи OH).", "Прилагателно с римска цифра + „хидроксид“."],
      "Групата OH е едновалентна, а тук са три – значи желязото е III-валентно. Валентността се пише, защото има и Fe(OH)<sub>2</sub> – железен(II) хидроксид.")
  ],
  generator: "chemSaltName"
};

FULL["chemistry.inorganic.properties"] = {
  lesson: [
    { type: "text", html: "<p><b>Оксиди</b></p><ul><li>основен оксид + вода → основа (само на активните метали): CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub></li><li>киселинен оксид + вода → киселина: SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub></li><li>основен оксид + киселина → сол + вода: CuO + 2HCl → CuCl<sub>2</sub> + H<sub>2</sub>O</li><li>киселинен оксид + основа → сол + вода: CO<sub>2</sub> + Ca(OH)<sub>2</sub> → CaCO<sub>3</sub>↓ + H<sub>2</sub>O</li></ul>" },
    { type: "text", html: "<p><b>Киселини</b>: оцветяват лакмуса в червено; с метали (по-активни от водорода) → сол + H<sub>2</sub>; с основи → сол + вода; със соли → нова сол + нова киселина, ако се получава утайка или газ: CaCO<sub>3</sub> + 2HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub>↑</p><p><b>Основи</b>: оцветяват фенолфталеина в малиново; с киселини → сол + вода; с киселинни оксиди → сол + вода; неразтворимите се разлагат при загряване: Cu(OH)<sub>2</sub> → CuO + H<sub>2</sub>O.</p>" },
    { type: "example", html: "<p>Варовата вода (разтвор на Ca(OH)<sub>2</sub>) помътнява, когато през нея се пусне CO<sub>2</sub> – образува се неразтворимият CaCO<sub>3</sub>. Така се доказва въглеродният диоксид.</p>" },
    { type: "tip", html: "<p>Правило: <b>основно</b> реагира с <b>киселинно</b>. Основен оксид или основа реагира с киселинен оксид или киселина.</p>" }
  ],
  exercises: [
    C("Какво се получава при SO<sub>3</sub> + H<sub>2</sub>O?", ["H<sub>2</sub>SO<sub>3</sub>", "H<sub>2</sub>SO<sub>4</sub>", "H<sub>2</sub>S", "SO<sub>2</sub> + H<sub>2</sub>O<sub>2</sub>"], 1,
      ["Киселинен оксид + вода → киселина.", "Събери атомите: H<sub>2</sub> + S + O<sub>3+1</sub>."],
      "SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub>."),
    M("С кои вещества реагира солната киселина? Избери всички.", ["Zn", "NaOH", "CaCO<sub>3</sub>", "CO<sub>2</sub>", "Cu"], [0, 1, 2],
      ["Киселината не реагира с киселинен оксид.", "Медта е по-малко активна от водорода."],
      "HCl реагира с цинка, с основата и с карбоната. Не реагира с CO<sub>2</sub> и с медта."),
    C("Пускаш газ през варова вода и тя помътнява. Газът е:", ["кислород", "водород", "въглероден диоксид", "азот"], 2,
      ["CO<sub>2</sub> + Ca(OH)<sub>2</sub> → CaCO<sub>3</sub>↓ + H<sub>2</sub>O.", "Утайката е калциев карбонат."],
      "Газът се свързва с Ca(OH)<sub>2</sub> и дава CaCO<sub>3</sub> – бяло вещество, което не се разтваря. Кислородът, водородът и азотът не дават утайка. Издишаният въздух също я помътнява."),
    N("Изравни: CuO + HCl → CuCl<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред HCl?", 2,
      ["Вдясно има 2 атома Cl.", "Всяка молекула HCl дава по 1 атом Cl."],
      "CuO + 2HCl → CuCl<sub>2</sub> + H<sub>2</sub>O."),
    C("Какво става с Cu(OH)<sub>2</sub> при загряване?", ["разлага се на CuO и H<sub>2</sub>O", "топи се без промяна", "дава мед и кислород", "не се променя"], 0,
      ["Неразтворимите основи се разлагат при загряване.", "Получават се оксид и вода."],
      "Cu(OH)<sub>2</sub> → CuO + H<sub>2</sub>O."),
    T("Как се казва реакцията основа + киселина → сол + вода? (1 дума)", ["неутрализация"],
      ["Получава се неутрален разтвор.", "Започва с „неутр…“."],
      "Водородът на киселината и групата OH на основата се свързват във вода и двете действия взаимно се премахват. Пример: NaOH + HCl → NaCl + H<sub>2</sub>O."),
    C("Кой оксид дава основа с вода?", ["CO<sub>2</sub>", "CaO", "SO<sub>2</sub>", "CuO"], 1,
      ["С вода основа дават само оксидите на активните метали.", "Медта не е активен метал."],
      "CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>."),
    T("Напиши формулата на солта: MgO + 2HCl → ? + H<sub>2</sub>O", fAns("MgCl2"),
      ["Основен оксид и киселина дават сол и вода.", "Магнезият е двувалентен, а хлорът – едновалентен."],
      "MgO + 2HCl → MgCl<sub>2</sub> + H<sub>2</sub>O. Пиши MgCl2."),
    N("Изравни: NaOH + H<sub>2</sub>SO<sub>4</sub> → Na<sub>2</sub>SO<sub>4</sub> + H<sub>2</sub>O. Какъв е коефициентът пред NaOH?", 2,
      ["Преброй натрия вдясно.", "Всяка NaOH носи 1 атом Na. Колко са нужни?"],
      "2NaOH + H<sub>2</sub>SO<sub>4</sub> → Na<sub>2</sub>SO<sub>4</sub> + 2H<sub>2</sub>O."),
    C("В две чаши има бистра варова вода и чиста вода. Как ще ги различиш безопасно?", ["ще ги опитам на вкус", "ще капна фенолфталеин", "ще ги сравня по цвят", "ще доближа магнит до чашите"], 1,
      ["Варовата вода е разтвор на основа.", "Кой индикатор променя цвета си в основа?"],
      "Във варовата вода фенолфталеинът става малинов. В чистата вода остава безцветен."),
    C("С кое вещество реагира киселинният оксид CO<sub>2</sub>?", ["NaOH", "HCl", "SO<sub>3</sub>", "H<sub>2</sub>SO<sub>4</sub>"], 0,
      ["Киселинно реагира с основно.", "Само едно от веществата е основа."],
      "Киселинен оксид + основа → сол + вода: CO<sub>2</sub> + 2NaOH → Na<sub>2</sub>CO<sub>3</sub> + H<sub>2</sub>O."),
    C("Почвата в една градина е твърде кисела. Какво ще помогне?", ["разреден оцет", "готварска сол", "вода с лимонена киселина", "гасена вар Ca(OH)<sub>2</sub>"], 3,
      ["Трябва реакция, която намалява киселинността.", "Киселините се неутрализират от вещества с група OH."],
      "Гасената вар е основа. Тя неутрализира киселините в почвата.")
  ]
};

/* --- моларен обем на газовете (нормални условия: 22,4 l/mol) --- */
var GASES = ["H2", "O2", "N2", "CO2", "Cl2", "NH3", "CH4", "SO2"];
G("chemMolarVolume", function (rng) {
  var f = pick(rng, GASES), M = mr(f), k = ri(rng, 0, 3), nn = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 1.5, 2, 2.5, 3, 4, 5]);
  var V = round(nn * 22.4, 3), m = round(nn * M, 3), nu = " (при нормални условия)";
  var vh = "При нормални условия 1 mol от всеки газ заема 22,4 l: V = n · 22,4.";
  if (k === 0) return num("Какъв обем заемат " + fmt(nn) + " mol " + sp(f) + nu + "?", V,
    [vh, "V = " + fmt(nn) + " · 22,4."], "V = " + fmt(nn) + " · 22,4 = " + fmt(V) + " l.", "l", 0.05);
  if (k === 1) return num("Колко мола са " + fmt(V) + " l " + sp(f) + nu + "?", nn,
    [vh + " Значи n = V : 22,4.", "n = " + fmt(V) + " : 22,4."], "n = " + fmt(V) + " : 22,4 = " + fmt(nn) + " mol.", "mol", 0.01);
  var mh = "M(" + sp(f) + ") = " + mrSum(f) + " = " + fmt(M) + " g/mol.";
  if (k === 2) return num("Какъв обем заемат " + fmt(m) + " g " + sp(f) + nu + "? " + arList([f]) + ".", V,
    ["Първо намери n = m : M, после V = n · 22,4.", mh + " n = " + fmt(m) + " : " + fmt(M) + " = " + fmt(nn) + " mol."],
    mh + " n = " + fmt(nn) + " mol; V = " + fmt(nn) + " · 22,4 = " + fmt(V) + " l.", "l", 0.05);
  return num("Каква е масата на " + fmt(V) + " l " + sp(f) + nu + "? " + arList([f]) + ".", m,
    ["Първо намери n = V : 22,4, после m = n · M.", "n = " + fmt(V) + " : 22,4 = " + fmt(nn) + " mol. " + mh],
    "n = " + fmt(nn) + " mol; m = " + fmt(nn) + " · " + fmt(M) + (Math.abs(nn * M - m) > 1e-9 ? " ≈ " : " = ") + fmt(m) + " g.", "g", 0.05);
});

FULL["chemistry.quantities.molar-volume"] = {
  lesson: [
    { type: "text", html: "<p><b>Закон на Авогадро</b>: равни обеми от различни газове при еднакви условия съдържат равен брой молекули.</p><p>Затова 1 mol от <b>всеки</b> газ при нормални условия (0 °C и 101,3 kPa) заема един и същ обем – <b>моларен обем V<sub>m</sub> = 22,4 l/mol</b>.</p>" },
    { type: "text", html: "<p><b>V = n · V<sub>m</sub></b> и <b>n = V : V<sub>m</sub></b></p><p>Ако е дадена масата: n = m : M, после V = n · 22,4.</p>" },
    { type: "example", html: "<p>Какъв обем заемат 8 g O<sub>2</sub> при нормални условия?<br>M(O<sub>2</sub>) = 32 g/mol → n = 8 : 32 = 0,25 mol<br>V = 0,25 · 22,4 = 5,6 l</p>" },
    { type: "tip", html: "<p>22,4 l важи само за <b>газове</b> и само при нормални условия. 1 mol вода (течност) е само 18 ml!</p>" }
  ],
  exercises: [
    N("Какъв обем заемат 2 mol CO<sub>2</sub> при нормални условия?", 44.8,
      ["V = n · 22,4.", "2 · 22,4 = ?"],
      "V = 2 · 22,4 = 44,8 l.", "l", 0.05),
    N("Колко мола са 11,2 l H<sub>2</sub> при нормални условия?", 0.5,
      ["n = V : 22,4.", "11,2 : 22,4 = ?"],
      "n = 11,2 : 22,4 = 0,5 mol.", "mol", 0.01),
    N("Какъв обем заемат 64 g O<sub>2</sub> при нормални условия? A<sub>r</sub>(O) = 16.", 44.8,
      ["M(O<sub>2</sub>) = 32 g/mol. n = 64 : 32.", "n = 2 mol; V = 2 · 22,4."],
      "n = 2 mol; V = 44,8 l.", "l", 0.05),
    C("1 mol H<sub>2</sub> и 1 mol CO<sub>2</sub> при нормални условия заемат:", ["еднакъв обем – 22,4 l", "H<sub>2</sub> по-малък обем", "CO<sub>2</sub> по-малък обем", "зависи от цвета"], 0,
      ["Законът на Авогадро важи за всички газове.", "Моларният обем е един и същ."],
      "И двата заемат 22,4 l – моларният обем не зависи от вида на газа."),
    C("Какво означава „нормални условия“ за газовете?", ["20 °C и 1 kPa", "0 °C и 101,3 kPa", "100 °C и 101,3 kPa", "25 °C и 10 kPa"], 1,
      ["Температурата е на топене на леда.", "Налягането е нормалното атмосферно."],
      "Обемът на газа зависи от температурата и налягането, затова е избрана една двойка стойности: топенето на леда и обикновеното атмосферно налягане. При тях 1 mol газ заема 22,4 l."),
    N("Каква е масата на 5,6 l NH<sub>3</sub> при нормални условия? A<sub>r</sub>: N = 14, H = 1.", 4.25,
      ["n = 5,6 : 22,4 = 0,25 mol.", "M(NH<sub>3</sub>) = 17 g/mol; m = 0,25 · 17."],
      "n = 0,25 mol; m = 0,25 · 17 = 4,25 g.", "g", 0.05)
  ],
  generator: "chemMolarVolume"
};

  /* ===== full-g8c.js ===== */
/* ---------- 8. клас: неметали и техни съединения ---------- */

FULL["chemistry.nonmetals.hydrogen"] = {
  lesson: [
    { type: "text", html: "<p><b>Водородът (H<sub>2</sub>)</b> е най-лекият газ – без цвят, вкус и миризма, почти не се разтваря във вода. Във Вселената е най-разпространеният елемент.</p><ul><li>Гори с бледен пламък: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O.</li><li>Смес от водород и кислород („гърмящ газ“) избухва при запалване.</li><li>Отнема кислорода от оксидите на някои метали: CuO + H<sub>2</sub> → Cu + H<sub>2</sub>O.</li></ul>" },
    { type: "example", html: "<p><b>Получаване в лабораторията:</b> Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>↑. Газът се събира в обърната с дъното нагоре епруветка, защото е по-лек от въздуха. <b>Доказване:</b> поднесен към пламък, водородът с въздух гори с характерен пукот.</p>" },
    { type: "text", html: "<p><b>Употреба:</b> производство на амоняк, втвърдяване на растителни масла (маргарин), гориво за ракети и горивни клетки – при горенето му се получава само вода.</p>" },
    { type: "tip", html: "<p>Преди да запалиш водород, трябва да провериш чистотата му. Смесен с въздух, той избухва.</p>" }
  ],
  exercises: [
    C("Как се събира водород в епруветка?", ["в епруветка с отвора нагоре", "в епруветка с отвора надолу", "в отворена чаша", "водородът не може да се събере"], 1,
      ["Водородът е по-лек от въздуха.", "Лекият газ се качва нагоре и остава в обърнатия съд."],
      "В обърната епруветка (отворът надолу), защото е по-лек от въздуха."),
    C("Какво се получава, когато водородът гори?", ["въглероден диоксид", "вода", "водороден пероксид", "нищо"], 1,
      ["Водородът се съединява с кислорода.", "2H<sub>2</sub> + O<sub>2</sub> → ?"],
      "Горенето е свързване с кислорода от въздуха: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. Въглероден диоксид не може да се получи, защото във водорода няма въглерод."),
    T("Напиши формулата на метала, който се получава при CuO + H<sub>2</sub> → ? + H<sub>2</sub>O.", fAns("Cu"),
      ["Водородът отнема кислорода от оксида.", "Остава чистият метал мед."],
      "CuO + H<sub>2</sub> → Cu + H<sub>2</sub>O."),
    M("Кои са свойства на водорода? Избери всички.", ["най-лекият газ", "без цвят и миризма", "поддържа горенето", "гори"], [0, 1, 3],
      ["Горенето се поддържа от кислорода, не от водорода.", "Водородът сам гори."],
      "Водородът е най-лекият газ, без цвят и миризма, и гори. Той не поддържа горенето."),
    C("Как се нарича смес от водород и кислород, която избухва?", ["гърмящ газ", "угарен газ", "природен газ", "озон"], 0,
      ["При запалване се чува силен гръм.", "„гърмящ …“"],
      "При запалване двата газа реагират наведнъж в целия обем и се чува гръм. Угарният газ е CO, а природният е главно метан. Затова водородът се проверява за чистота, преди да се запали."),
    N("Изравни: Al + HCl → AlCl<sub>3</sub> + H<sub>2</sub>. Какъв е коефициентът пред H<sub>2</sub>?", 3,
      ["Хлорът иска 3HCl, но тогава водородът е 3 – нечетен. Удвои: 6HCl.", "При 6HCl вляво има 6 атома H. Във всяка молекула H<sub>2</sub> има по 2."],
      "2Al + 6HCl → 2AlCl<sub>3</sub> + 3H<sub>2</sub>."),
    C("Защо водородът се смята за „чисто“ гориво?", ["евтин е", "при горенето му се получава само вода", "няма миризма", "тежък е"], 1,
      ["Помисли какво излиза от горенето.", "Няма CO<sub>2</sub> и сажди."],
      "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O: няма въглерод, затова няма CO<sub>2</sub> и сажди. Бензинът съдържа въглерод и ги отделя. Липсата на миризма не прави едно гориво чисто – и CO не мирише."),
    C("Балон, пълен с водород, се издига нагоре. Защо?", ["водородът е по-топъл от въздуха", "водородът гори бавно вътре в балона", "водородът е по-лек от въздуха", "водородът се отблъсква от земята"], 2,
      ["Сравни водорода с въздуха около балона.", "Коркът изплува във водата по същата причина."],
      "Водородът е най-лекият газ, затова по-тежкият въздух го изтласква нагоре. Днес балоните се пълнят с хелий, защото водородът гори."),
    N("Изравни: H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O. Какъв е коефициентът пред H<sub>2</sub>?", 2,
      ["Кислородът: 2 атома вляво, 1 вдясно.", "Изравни кислорода с число пред H<sub>2</sub>O. После преброй водорода вдясно и го вземи на двойки."],
      "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O."),
    T("Кой газ се получава по уравнението N<sub>2</sub> + 3H<sub>2</sub> → 2 ? Напиши името или формулата му.", ["амоняк", "амонякът", "амоняка", "NH3", "NН3"],
      ["Молекулата му има 1 атом азот и 3 атома водород.", "Има остра миризма и служи за торове."],
      "Получава се амоняк: N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>. За него отива голяма част от водорода в промишлеността."),
    C("Как се доказва водород в епруветка?", ["с пламък: чува се пукот", "с варова вода: тя помътнява", "с тлееща клечка: тя пламва ярко", "с лакмус: той става червен"], 0,
      ["Тлеещата клечка доказва кислород, а варовата вода – CO<sub>2</sub>.", "Водородът гори. Какво става, когато е смесен с малко въздух?"],
      "Водородът с въздух гори с характерен пукот."),
    C("В реакцията CuO + H<sub>2</sub> → Cu + H<sub>2</sub>O какво прави водородът?", ["дава кислород на медта", "отнема кислорода от оксида", "поддържа горенето на медта", "остава непроменен до края"], 1,
      ["Сравни къде е кислородът преди и след реакцията.", "Преди е в CuO, а после – в H<sub>2</sub>O."],
      "Водородът се свързва с кислорода от CuO и става вода. Остава чиста мед. Водородът е редуктор.")
  ]
};

FULL["chemistry.nonmetals.oxygen"] = {
  lesson: [
    { type: "text", html: "<p><b>Кислородът (O<sub>2</sub>)</b> е 21% от обема на въздуха. Газ без цвят и миризма, малко по-тежък от въздуха, слабо разтворим във вода (рибите дишат разтворения кислород). <b>Поддържа горенето и дишането.</b></p><ul><li>C + O<sub>2</sub> → CO<sub>2</sub></li><li>S + O<sub>2</sub> → SO<sub>2</sub></li><li>2Mg + O<sub>2</sub> → 2MgO</li></ul>" },
    { type: "example", html: "<p><b>Получаване в лабораторията:</b> 2H<sub>2</sub>O<sub>2</sub> → 2H<sub>2</sub>O + O<sub>2</sub>↑ (с MnO<sub>2</sub> като катализатор) или при загряване на KMnO<sub>4</sub>. <b>Доказване:</b> тлееща треска в кислород се разпалва.</p>" },
    { type: "text", html: "<p><b>Озон (O<sub>3</sub>)</b> – друго просто вещество от кислород. Синкав газ с остра миризма, образува се при мълнии. Озоновият слой в горната атмосфера поглъща вредните ултравиолетови лъчи. Близо до земята озонът е вреден за дробовете.</p>" },
    { type: "tip", html: "<p>Когато един елемент образува няколко прости вещества (O<sub>2</sub> и O<sub>3</sub>), това се нарича <b>алотропия</b>.</p>" }
  ],
  exercises: [
    C("Как се доказва кислородът?", ["тлееща треска се разпалва", "варовата вода помътнява и се утаява", "чува се пукот", "лакмусът почервенява"], 0,
      ["Кислородът поддържа горенето.", "Почти угаснала треска пламва отново."],
      "В чист кислород горенето е много по-бурно, отколкото във въздуха, и тлеещото пламва. Варовата вода помътнява от CO<sub>2</sub>, а пукотът е при водорода."),
    N("Какъв процент от обема на въздуха е кислородът? Напиши числото.", 21,
      ["Азотът е около 78%.", "Кислородът е около една пета."],
      "В 100 l въздух има около 21 l кислород. Повечето, около 78 l, е азот, а останалият 1 l е главно аргон. Въглеродният диоксид е много по-малко от 1 l.", "%"),
    C("Какво е озонът O<sub>3</sub> спрямо кислорода O<sub>2</sub>?", ["друго просто вещество от същия елемент", "съединение на кислорода с водорода и азота", "смес", "изотоп"], 0,
      ["И двете са само от атоми на кислорода.", "Това е алотропия."],
      "Озонът е алотропна форма на кислорода – друго просто вещество."),
    T("Какво се получава при S + O<sub>2</sub>? Напиши формулата.", fAns("SO2"),
      ["Сярата гори в кислород.", "Серен диоксид."],
      "S + O<sub>2</sub> → SO<sub>2</sub>."),
    M("Кои твърдения за кислорода са верни? Избери всички.", ["поддържа горенето", "гори сам", "малко се разтваря във вода", "нужен е за дишането"], [0, 2, 3],
      ["Кислородът не е гориво.", "Само едно твърдение е грешно."],
      "Кислородът поддържа горенето и дишането и малко се разтваря във вода. Той сам не гори."),
    C("Защо озоновият слой е важен?", ["дава ни целия кислород за дишане", "поглъща ултравиолетовите лъчи", "затопля Земята", "прави дъжда"], 1,
      ["Той е високо в атмосферата.", "Пази кожата и очите ни."],
      "Озонът спира голяма част от ултравиолетовите лъчи, които увреждат кожата и очите. Кислородът за дишане идва от растенията и водораслите, а дъждът – от облаците много по-ниско."),
    C("Как се получава кислород в лабораторията?", ["чрез горене на въглен", "чрез разтваряне на сол", "чрез разлагане на H<sub>2</sub>O<sub>2</sub> с MnO<sub>2</sub>", "чрез охлаждане на вода"], 2,
      ["Нужно е вещество, което съдържа кислород и лесно се разлага.", "Търси два реагента: единият отдава кислород, а другият е катализатор."],
      "2H<sub>2</sub>O<sub>2</sub> → 2H<sub>2</sub>O + O<sub>2</sub>↑ с MnO<sub>2</sub> като катализатор."),
    T("Как се нарича явлението, когато един елемент образува няколко прости вещества (като O<sub>2</sub> и O<sub>3</sub>)? (1 дума)", ["алотропия"],
      ["O<sub>2</sub> и O<sub>3</sub> са от един елемент.", "Думата започва с „ало…“."],
      "Въглеродът прави същото: диамантът и графитът са от еднакви атоми, но подредени различно, затова свойствата им са различни. Изотопите са друго – там се различават самите атоми."),
    N("Изравни: Mg + O<sub>2</sub> → MgO. Какъв е коефициентът пред MgO?", 2,
      ["Вляво има 2 атома O.", "Колко MgO трябват за 2 атома O?"],
      "2Mg + O<sub>2</sub> → 2MgO."),
    C("Кога в природата се образува озон?", ["при залез", "при сняг", "при мъгла", "при мълнии"], 3,
      ["Нужна е много енергия.", "След буря понякога се усеща острата му миризма."],
      "Електрическата искра разкъсва молекули O<sub>2</sub> и свободните атоми се свързват с други O<sub>2</sub> в O<sub>3</sub>. Мъглата, снегът и залезът не дават такава енергия.")
  ]
};

FULL["chemistry.nonmetals.water"] = {
  lesson: [
    { type: "text", html: "<p>Молекулата на водата H<sub>2</sub>O е <b>ъглова и полярна</b>. Между молекулите има <b>водородни връзки</b>. Затова водата има необичайни свойства:</p><ul><li>висока температура на кипене за толкова малка молекула (100 °C);</li><li>най-голяма плътност при 4 °C; ледът е по-лек от водата и плува – водоемите не замръзват до дъното;</li><li>бавно се загрява и бавно изстива – смекчава климата;</li><li>разтваря много вещества.</li></ul>" },
    { type: "text", html: "<p><b>Химични свойства:</b></p><ul><li>с активни метали: 2Na + 2H<sub>2</sub>O → 2NaOH + H<sub>2</sub>↑</li><li>с основни оксиди: CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub></li><li>с киселинни оксиди: SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub></li><li>разлагане с ток (електролиза): 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub></li></ul>" },
    { type: "example", html: "<p>При електролизата обемът на водорода е два пъти по-голям от обема на кислорода – точно както показват коефициентите 2 и 1.</p>" },
    { type: "tip", html: "<p>Чешмяната вода не е чиста вода – тя е разтвор на соли. Дестилираната вода е почти чисто вещество.</p>" }
  ],
  exercises: [
    C("Защо ледът плува във водата?", ["ледът е по-лек (по-малка плътност)", "ледът е по-тежък", "в леда има въздух винаги", "водата бута леда"], 0,
      ["Водата има най-голяма плътност при 4 °C.", "При замръзване обемът се увеличава."],
      "При замръзване молекулите се подреждат по-нарядко и водата заема повече място. Същата маса в по-голям обем значи по-малка плътност. Затова пълна бутилка във фризера се пука."),
    N("При каква температура водата има най-голяма плътност? (в °C)", 4,
      ["Не е 0 °C.", "Малко над точката на замръзване."],
      "Под 4 °C водата пак започва да се разширява. Затова зимата най-плътната вода пада на дъното на езерото, а ледът е отгоре и рибите оцеляват.", "°C"),
    C("Какво се получава при CaO + H<sub>2</sub>O?", ["CaCO<sub>3</sub>", "Ca(OH)<sub>2</sub>", "CaH<sub>2</sub>", "Ca + H<sub>2</sub>O<sub>2</sub>"], 1,
      ["Основен оксид + вода → основа.", "Калцият е двувалентен."],
      "CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub> (гасена вар)."),
    N("При електролиза на вода се получават 10 ml кислород. Колко ml водород се получават?", 20,
      ["2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>.", "Водородът е два пъти повече по обем."],
      "Водородът е 2 · 10 = 20 ml.", "ml"),
    M("Кои свойства на водата се дължат на водородните връзки? Избери всички.", ["високата температура на кипене", "ледът плува", "водата е безцветна", "водата бавно изстива"], [0, 1, 3],
      ["Водородните връзки „държат“ молекулите заедно.", "Цветът не зависи от тях."],
      "Високата t на кипене, плуващият лед и бавното изстиване се дължат на водородните връзки."),
    T("Как се нарича разлагането на вода с електричен ток? (1 дума)", ["електролиза"],
      ["„Електро-“ + „лизис“ (разлагане).", "Започва с „електр…“."],
      "Токът дава енергия да се разкъсат молекулите: 2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>. Водородът е два пъти повече по обем от кислорода. При кипенето водата не се разлага, а става на пара."),
    C("Каква е молекулата на водата?", ["ъглова и полярна", "линейна и неполярна", "кръгла", "линейна и полярна"], 0,
      ["Атомите H не са на една права с O.", "Зарядите в молекулата са неравномерни."],
      "Двата атома H са под ъгъл спрямо O, а кислородът дърпа електроните към себе си. Така едната страна е леко отрицателна, другата – положителна. Ако беше линейна, зарядите щяха да се уравновесят."),
    C("Какво се получава при SO<sub>3</sub> + H<sub>2</sub>O?", ["H<sub>2</sub>SO<sub>3</sub>", "H<sub>2</sub>SO<sub>4</sub>", "SO<sub>2</sub>", "H<sub>2</sub>S"], 1,
      ["Киселинен оксид + вода → киселина.", "Преброй атомите O: 3 + 1."],
      "SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub> (сярна киселина)."),
    N("При електролиза на вода се отделят 30 ml водород. Колко ml кислород се отделят?", 15,
      ["2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>.", "Обемът на кислорода е два пъти по-малък."],
      "30 : 2 = 15 ml кислород.", "ml"),
    C("Коя вода е почти чисто вещество?", ["чешмяната", "морската", "дестилираната", "минералната"], 2,
      ["Другите са разтвори на соли.", "Тя се получава чрез изпаряване и охлаждане на парата."],
      "Дестилираната вода е почти чиста. Останалите съдържат разтворени соли.")
  ]
};

FULL["chemistry.nonmetals.halogens"] = {
  lesson: [
    { type: "text", html: "<p>Атомите на халогените имат <b>7 електрона</b> във външния слой (ns<sup>2</sup> np<sup>5</sup>). Лесно приемат още 1 електрон и стават йони X<sup>−</sup>. Затова са силни неметали. Флуорът е най-електроотрицателният елемент.</p>" },
    { type: "text", html: "<p>По-активният халоген измества по-слабия от солите му:</p><ul><li>Cl<sub>2</sub> + 2KBr → 2KCl + Br<sub>2</sub></li><li>Cl<sub>2</sub> + 2KI → 2KCl + I<sub>2</sub> (йодът оцветява нишестето в синьо)</li></ul><p>Халогеноводородите HF, HCl, HBr, HI се разтварят във вода и дават киселини.</p>" },
    { type: "example", html: "<p><b>Доказване на хлориден йон:</b> AgNO<sub>3</sub> + NaCl → AgCl↓ + NaNO<sub>3</sub>. Образува се бяла сиренеста утайка.</p>" },
    { type: "tip", html: "<p>В живота: флуоридите в пастата за зъби пазят емайла; йодираната сол предпазва щитовидната жлеза; хлорът обеззаразява водата.</p>" }
  ],
  exercises: [
    N("Колко електрона има във външния слой на атома на хлора?", 7,
      ["Хлорът е във VII A група.", "Номерът на групата = броя на външните електрони."],
      "Хлорът има 7 външни електрона (3s<sup>2</sup> 3p<sup>5</sup>)."),
    C("Каква утайка дава AgNO<sub>3</sub> с разтвор на NaCl?", ["бяла AgCl", "синя Cu(OH)<sub>2</sub>", "жълта сяра", "няма утайка"], 0,
      ["Сребърният хлорид е неразтворим.", "Утайката прилича на пресечено мляко."],
      "AgNO<sub>3</sub> + NaCl → AgCl + NaNO<sub>3</sub>. AgCl не се разтваря и пада като бели парцали, а NaNO<sub>3</sub> остава в разтвора. Мед и сяра в реагентите няма."),
    C("Какво ще стане, ако пуснеш хлор в разтвор на KI?", ["нищо", "отделя се йод", "отделя се водород", "получава се KClO<sub>3</sub>"], 1,
      ["Хлорът е по-активен от йода.", "Cl<sub>2</sub> + 2KI → 2KCl + ?"],
      "Хлорът измества йода: Cl<sub>2</sub> + 2KI → 2KCl + I<sub>2</sub>."),
    C("Какъв йон образува бромът?", ["Br<sup>+</sup>", "Br<sup>−</sup>", "Br<sup>2−</sup>", "Br<sup>7+</sup>"], 1,
      ["Халогенът приема 1 електрон.", "Йонът е отрицателен със заряд 1."],
      "Бромът има 7 външни електрона и му стига още един, за да станат 8. Приетият електрон носи заряд −1. Да отдаде всичките 7 би било много по-трудно."),
    M("Кои реакции протичат? Избери всички.", ["Cl<sub>2</sub> + 2NaBr → 2NaCl + Br<sub>2</sub>", "Br<sub>2</sub> + 2NaCl → 2NaBr + Cl<sub>2</sub>", "Br<sub>2</sub> + 2KI → 2KBr + I<sub>2</sub>", "I<sub>2</sub> + 2KCl → 2KI + Cl<sub>2</sub>"], [0, 2],
      ["По-активният халоген измества по-слабия.", "Редът е F > Cl > Br > I."],
      "Протичат само реакциите, в които по-активният халоген измества по-слабия: Cl измества Br, Br измества I."),
    T("Какъв цвят дава йодът с нишесте? (1 дума)", ["син", "синьо", "синя", "тъмносин", "тъмносиньо", "синьо-черен", "синьо-черно", "синьочерно", "тъмносиня", "синьо-виолетов", "синьо-виолетово", "синьовиолетово", "тъмно син", "тъмно синьо"],
      ["Така се доказва нишесте в храните.", "Цветът е като на мастило."],
      "Капни йодна тинктура върху картоф или хляб: кафявото петно става тъмносиньо, почти черно. Така се познава, че в храната има нишесте."),
    C("Защо халогените лесно приемат 1 електрон?", ["имат 1 електрон във външния слой", "те са метали", "нямат електрони", "имат 7 електрона във външния слой"], 3,
      ["Устойчивият външен слой има 8 електрона.", "Колко им липсват до 8?"],
      "Имат 7 външни електрона и им липсва 1 до 8."),
    C("Кой е най-електроотрицателният елемент?", ["флуор", "хлор", "кислород", "йод"], 0,
      ["Той е халоген.", "Най-горе е във VII A група."],
      "Атомът му е малък, а до пълен външен слой му липсва само 1 електрон, затова ядрото дърпа чуждите електрони най-силно. Хлорът и йодът са по-големи, а кислородът е вляво от него."),
    C("За какво има флуориди в пастата за зъби?", ["за цвят", "пазят емайла на зъбите", "за пяна", "за сладък вкус"], 1,
      ["Зъболекарите ги препоръчват срещу кариес.", "Коя част на зъба е най-отвън и първа се разваля?"],
      "Емайлът е твърдата външна обвивка на зъба. Киселините от бактериите го разяждат, а флуоридите го правят по-устойчив. Пяната и вкусът идват от други съставки."),
    T("С кой реактив се доказва хлориден йон? Напиши формулата.", ["AgNO3"],
      ["Образува се бяла утайка AgCl.", "Реактивът е сребърна сол на азотната киселина."],
      "Хлоридният йон се доказва със сребърен нитрат AgNO<sub>3</sub>.")
  ]
};

FULL["chemistry.nonmetals.sulfur"] = {
  lesson: [
    { type: "text", html: "<p><b>Сярата (S)</b> е жълто твърдо вещество, не се разтваря във вода. Гори със син пламък: S + O<sub>2</sub> → SO<sub>2</sub>. С метали дава сулфиди: Fe + S → FeS.</p><p><b>Серен диоксид SO<sub>2</sub></b> – безцветен, отровен газ с остра миризма. Отделя се при горенето на въглища и причинява киселинни дъждове. В малки количества се ползва като консервант.</p>" },
    { type: "text", html: "<p><b>Сярна киселина H<sub>2</sub>SO<sub>4</sub></b> се получава: SO<sub>2</sub> → SO<sub>3</sub> → H<sub>2</sub>SO<sub>4</sub> (SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub>). Концентрираната е тежка маслена течност, поема вода и овъглява захар, хартия и кожа. Разрежда се, като <b>киселината се налива във водата</b>.</p>" },
    { type: "example", html: "<p><b>Доказване на сулфатен йон:</b> BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> → BaSO<sub>4</sub>↓ + 2NaCl – бяла утайка, неразтворима в киселини.</p>" },
    { type: "tip", html: "<p>Сероводородът H<sub>2</sub>S мирише на развалени яйца и е отровен. Синкамъкът CuSO<sub>4</sub> · 5H<sub>2</sub>O пръска лозята, а гипсът CaSO<sub>4</sub> · 2H<sub>2</sub>O е в строителството и медицината.</p>" }
  ],
  exercises: [
    C("С какъв пламък гори сярата?", ["жълт", "син", "зелен", "червен"], 1,
      ["Сярата е жълта, но пламъкът ѝ не е.", "Същия цвят имат небето и пламъкът на газовия котлон."],
      "Самата сяра е жълта, но пламъкът ѝ е син – това обърква. Получава се SO<sub>2</sub>: отровен газ с остра миризма, затова опитът се прави в лабораторна камина с отвеждане на газовете."),
    C("Кой газ от горенето на въглища причинява киселинни дъждове?", ["SO<sub>2</sub>", "O<sub>2</sub>", "N<sub>2</sub>", "H<sub>2</sub>"], 0,
      ["Въглищата съдържат сяра.", "Търси оксида на сярата."],
      "SO<sub>2</sub> с вода и кислород дава киселини – киселинен дъжд."),
    T("Напиши формулата на продукта: SO<sub>3</sub> + H<sub>2</sub>O → ?", fAns("H2SO4"),
      ["Киселинен оксид + вода → киселина.", "Сярната киселина."],
      "SO<sub>3</sub> + H<sub>2</sub>O → H<sub>2</sub>SO<sub>4</sub>."),
    C("С кой реактив се доказва сулфатен йон?", ["AgNO<sub>3</sub>", "BaCl<sub>2</sub>", "фенолфталеин", "варова вода"], 1,
      ["Утайката е BaSO<sub>4</sub>.", "Трябва ни разтворима сол на бария."],
      "С BaCl<sub>2</sub> – бяла утайка BaSO<sub>4</sub>."),
    M("Кое е вярно за концентрираната сярна киселина? Избери всички.", ["овъглява захарта", "поема вода", "разрежда се, като се налива вода в нея", "тежка маслена течност"], [0, 1, 3],
      ["Спомни си правилото за разреждане.", "Водата не се налива в киселината."],
      "Тя овъглява органичните вещества, поема вода и е тежка маслена течност. Разрежда се, като киселината се налива във водата."),
    N("Изравни: SO<sub>2</sub> + O<sub>2</sub> → SO<sub>3</sub>. Какъв е коефициентът пред SO<sub>3</sub>?", 2,
      ["Кислородът: вляво 2 + 2 = 4, вдясно 3.", "Една молекула O<sub>2</sub> дава по един атом O на няколко молекули SO<sub>2</sub>. На колко?"],
      "2SO<sub>2</sub> + O<sub>2</sub> → 2SO<sub>3</sub>."),
    C("Как мирише сероводородът H<sub>2</sub>S?", ["на развалени яйца", "на лимон", "на рози", "няма миризма"], 0,
      ["Миризмата е много неприятна.", "Усеща се при някои минерални извори."],
      "Когато белтъците в яйцето се развалят, сярата от тях се отделя точно като този газ. Мирише и край някои минерални извори. Отровен е, затова не се вдишва."),
    C("С разтвор на кое вещество лозарите пръскат лозята?", ["гипс", "сероводород", "сярна киселина", "син камък"], 3,
      ["Веществото съдържа мед и сяра.", "Формулата му е CuSO<sub>4</sub> · 5H<sub>2</sub>O."],
      "Това е синият камък CuSO<sub>4</sub> · 5H<sub>2</sub>O. Той пази лозята от гъбични болести."),
    N("32 g сяра изгарят напълно и се свързват с 32 g кислород. Колко грама SO<sub>2</sub> се получават?", 64,
      ["Масата на веществата преди и след реакцията е еднаква.", "Продуктът е само един. Събери двете маси."],
      "32 + 32 = 64 g SO<sub>2</sub> (закон за запазване на масата).", "g"),
    T("Напиши формулата на железния сулфид: Fe + S → ?", fAns("FeS"),
      ["Двата елемента се съединяват в отношение 1 : 1.", "Напиши първо символа на метала."],
      "Fe + S → FeS."),
    C("Към разтвор капваш BaCl<sub>2</sub>. Пада бяла утайка, която не се разтваря в киселина. Какво има в разтвора?", ["карбонатни йони", "сулфатни йони", "нитратни йони", "натриеви йони"], 1,
      ["Утайката BaCO<sub>3</sub> се разтваря в киселина. Значи не е тя.", "Коя бариева сол не се разтваря дори в киселини?"],
      "Утайката е BaSO<sub>4</sub>. Тя доказва сулфатни йони SO<sub>4</sub><sup>2−</sup>."),
    C("От кое вещество е втвърдената гипсова превръзка?", ["CaSO<sub>4</sub> · 2H<sub>2</sub>O", "CuSO<sub>4</sub> · 5H<sub>2</sub>O", "H<sub>2</sub>SO<sub>4</sub>", "FeS"], 0,
      ["Гипсът е сол на калция.", "Името му е калциев сулфат дихидрат."],
      "Прахът се смесва с вода и се втвърдява. Получава се гипс CaSO<sub>4</sub> · 2H<sub>2</sub>O.")
  ]
};

FULL["chemistry.nonmetals.nitrogen"] = {
  lesson: [
    { type: "text", html: "<p><b>Азотът (N<sub>2</sub>)</b> е 78% от обема на въздуха. Газ без цвят и миризма. Молекулата има <b>тройна връзка</b> N≡N, затова азотът почти не реагира. Течният азот (−196 °C) се ползва за силно охлаждане.</p>" },
    { type: "text", html: "<p><b>Амоняк (NH<sub>3</sub>)</b> – безцветен газ с остра миризма, по-лек от въздуха, много добре се разтваря във вода (амонячна вода, основен разтвор). Получава се: N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> (катализатор, високо налягане). С киселини дава амониеви соли: NH<sub>3</sub> + HCl → NH<sub>4</sub>Cl.</p><p><b>Азотна киселина (HNO<sub>3</sub>)</b> – силна киселина и силен окислител. Солите ѝ са <b>нитрати</b>.</p>" },
    { type: "example", html: "<p>Нитратите KNO<sub>3</sub>, NaNO<sub>3</sub>, NH<sub>4</sub>NO<sub>3</sub> се наричат <b>селитри</b> и са азотни торове. Растенията имат нужда от азот, за да правят белтъци.</p>" },
    { type: "tip", html: "<p>Твърде много торове вредят: нитратите се отмиват в подпочвените води и реките. Торим според нуждите на растенията.</p>" }
  ],
  exercises: [
    C("Защо азотът почти не реагира?", ["молекулата му има тройна връзка", "той е метал", "той е течен при стайна температура", "няма електрони"], 0,
      ["Връзката между двата атома N е много здрава.", "Между двата атома азот има няколко общи електронни двойки, а не една."],
      "Тройната връзка N≡N е много здрава."),
    N("Изравни: N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub>. Какъв е коефициентът пред H<sub>2</sub>?", 3,
      ["Азотът: 2 атома вляво → 2NH<sub>3</sub>.", "Вдясно водородът е 2 · 3 = 6 атома. Във всяка молекула H<sub>2</sub> има по 2."],
      "N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub>. Два атома азот дават 2NH<sub>3</sub>, а в тях има 2 · 3 = 6 атома H. Вляво 6 : 2 = 3 молекули H<sub>2</sub>."),
    C("Какъв е разтворът на амоняка във вода?", ["кисел", "неутрален", "основен"], 2,
      ["Фенолфталеинът в амонячна вода става малинов.", "Фенолфталеинът е малинов само в един вид среда."],
      "Фенолфталеинът в амонячна вода става малинов, а лакмусът – син. С киселини амонякът дава соли, точно както основите: NH<sub>3</sub> + HCl → NH<sub>4</sub>Cl."),
    T("Как се наричат солите на азотната киселина? (1 дума)", ["нитрати", "нитрат"],
      ["Остатъкът е NO<sub>3</sub>.", "Наставката е „-ат“."],
      "Киселината е HNO<sub>3</sub>, а остатъкът NO<sub>3</sub> минава в солите: KNO<sub>3</sub>, NaNO<sub>3</sub>. Наричат ги и селитри. Нитритите са соли на друга киселина – азотистата."),
    M("Кои вещества са азотни торове? Избери всички.", ["KNO<sub>3</sub>", "NH<sub>4</sub>NO<sub>3</sub>", "NaCl", "NaNO<sub>3</sub>"], [0, 1, 3],
      ["Азотните торове съдържат азот.", "NaCl няма азот."],
      "Търсим N във формулата: има го в KNO<sub>3</sub>, NaNO<sub>3</sub> и два пъти в NH<sub>4</sub>NO<sub>3</sub>. Растенията строят белтъци с него. NaCl е готварска сол и в почвата вреди."),
    N("Какъв процент от обема на въздуха е азотът? Напиши числото.", 78,
      ["Той е най-много във въздуха.", "Около четири пети."],
      "Почти четири от всеки пет литра въздух са азот. Той не поддържа горенето и дишането. Кислородът, който ни трябва, е само около 21 %.", "%"),
    C("Какво се получава при NH<sub>3</sub> + HCl?", ["NH<sub>4</sub>Cl", "NCl<sub>3</sub>", "N<sub>2</sub> + HCl", "NH<sub>2</sub>Cl + H<sub>2</sub>"], 0,
      ["Амонякът се съединява с киселината.", "Получава се амониева сол."],
      "NH<sub>3</sub> + HCl → NH<sub>4</sub>Cl (амониев хлорид)."),
    C("Защо биологичните проби се съхраняват в течен азот?", ["той гори бавно и ги топли", "той е силна киселина и убива бактериите", "той е много студен и слабо активен", "той оцветява пробите"], 2,
      ["Температурата му е около −196 °C.", "Важно е и той да не променя пробите химически."],
      "Течният азот е много студен (−196 °C) и почти не реагира. Затова пробите се запазват."),
    N("В стая има 50 m<sup>3</sup> въздух. Около 78% от обема му е азот. Колко кубични метра азот има в стаята?", 39,
      ["78% е 78 от 100, т.е. 0,78.", "Умножи 50 по 0,78."],
      "50 · 0,78 = 39 m<sup>3</sup> азот.", "m³"),
    T("Напиши формулата на солта: NH<sub>3</sub> + HNO<sub>3</sub> → ?", fAns("NH4NO3"),
      ["Амонякът се съединява с киселината, както при NH<sub>3</sub> + HCl → NH<sub>4</sub>Cl.", "Солта има йон NH<sub>4</sub> и остатъка на азотната киселина."],
      "NH<sub>3</sub> + HNO<sub>3</sub> → NH<sub>4</sub>NO<sub>3</sub> (амониев нитрат) – важен тор."),
    C("Фермер слага двойно повече азотен тор от нужното. Какъв е рискът?", ["нитратите замърсяват водата", "растенията остават без азот", "почвата се превръща в глина", "азотът от тора изтласква кислорода от въздуха"], 0,
      ["Растенията не могат да поемат всичко.", "Нитратите са разтворими. Къде ги отнася дъждът?"],
      "Излишните нитрати се отмиват в подпочвените води и реките. Там вредят на хората и животните."),
    C("По какво най-бързо ще разбереш, че е изтекъл амоняк?", ["по жълтозеления му цвят", "по острата миризма", "по пукота във въздуха", "по синия му пламък"], 1,
      ["Амонякът е безцветен газ.", "Кое сетиво те предупреждава за газ, който не се вижда?"],
      "Амонякът е безцветен, но има силна остра миризма. Не го вдишвай и излез на въздух.")
  ]
};

FULL["chemistry.nonmetals.phosphorus"] = {
  lesson: [
    { type: "text", html: "<p><b>Фосфорът (P)</b> е в V A група. Има две основни алотропни форми:</p><ul><li><b>бял фосфор</b> – много отровен, свети в тъмното, самозапалва се на въздуха, пази се под вода;</li><li><b>червен фосфор</b> – не е отровен, по-устойчив; има го по страничната повърхност на кибритената кутия.</li></ul>" },
    { type: "text", html: "<p>4P + 5O<sub>2</sub> → 2P<sub>2</sub>O<sub>5</sub><br>P<sub>2</sub>O<sub>5</sub> + 3H<sub>2</sub>O → 2H<sub>3</sub>PO<sub>4</sub> (фосфорна киселина)</p><p>Солите са <b>фосфати</b>. Калциевият фосфат Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub> е в костите и зъбите и в минерала фосфорит.</p>" },
    { type: "example", html: "<p><b>Минерални торове NPK</b>: азот (N) – за листата, фосфор (P) – за корените и цветовете, калий (K) – за плодовете и издръжливостта. Суперфосфатът е фосфорен тор.</p>" },
    { type: "tip", html: "<p>Фосфатите от торовете и праховете за пране в реките причиняват бурен растеж на водорасли. Затова има перилни препарати „без фосфати“.</p>" }
  ],
  exercises: [
    C("Коя форма на фосфора се пази под вода?", ["червеният", "белият", "и двете", "нито една"], 1,
      ["Едната форма се самозапалва на въздуха.", "Тя свети в тъмното и е отровна."],
      "Белият фосфор – самозапалва се на въздуха."),
    N("Изравни: P + O<sub>2</sub> → P<sub>2</sub>O<sub>5</sub>. Какъв е коефициентът пред O<sub>2</sub>?", 5,
      ["Кислородът: 2 вляво, 5 вдясно. НОК(2, 5) = 10.", "Трябват по 10 атома O от двете страни. Във всяка молекула O<sub>2</sub> има по 2."],
      "4P + 5O<sub>2</sub> → 2P<sub>2</sub>O<sub>5</sub>."),
    C("Каква киселина се получава от P<sub>2</sub>O<sub>5</sub> и вода?", ["HPO<sub>3</sub> само", "H<sub>3</sub>PO<sub>4</sub>", "H<sub>2</sub>SO<sub>4</sub>", "HNO<sub>3</sub>"], 1,
      ["Фосфорна киселина.", "Тя е триосновна."],
      "P<sub>2</sub>O<sub>5</sub> + 3H<sub>2</sub>O → 2H<sub>3</sub>PO<sub>4</sub>."),
    M("Кои елементи са главните хранителни елементи в торовете NPK? Избери всички.", ["азот", "фосфор", "калий", "натрий"], [0, 1, 2],
      ["Буквите N, P, K са химични знаци.", "N – азот, P – фосфор, K – калий."],
      "Трите букви са химични знаци: N – азот за листата, P – фосфор за корените и цветовете, K – калий за плодовете. Натрият е Na и не е в това съкращение."),
    T("Как се наричат солите на фосфорната киселина? (1 дума)", ["фосфати", "фосфат"],
      ["Остатъкът е PO<sub>4</sub>.", "Наставката е „-ат“."],
      "Киселината е H<sub>3</sub>PO<sub>4</sub>, а остатъкът ѝ – PO<sub>4</sub>. Пример е калциевият фосфат Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub> в костите. Съединенията само на фосфор с метал са фосфиди."),
    C("Къде в тялото има много калциев фосфат?", ["в кръвта", "в костите и зъбите", "в косата", "в белите дробове"], 1,
      ["Твърдите части на тялото.", "Те съдържат калций и фосфор."],
      "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub> е твърдо вещество, което не се разтваря във вода – точно това прави скелета здрав. Затова за костите са нужни и калций, и фосфор от храната."),
    C("Защо по кибритената кутия има червен, а не бял фосфор?", ["червеният свети", "белият е по-скъп", "червеният не е отровен и е по-устойчив", "белият не гори"], 2,
      ["Белият фосфор се самозапалва и е много отровен.", "Кой е по-безопасен?"],
      "Белият фосфор се самозапалва на въздуха и е силно отровен, затова се пази под вода. Червеният се запалва едва при триене с клечката. Свети в тъмното белият, не червеният."),
    C("В коя група е фосфорът?", ["IV A", "VI A", "III A", "V A"], 3,
      ["Той е под азота.", "Азотът е в същата група."],
      "Z = 15, слоевете са 2, 8, 5: пет външни електрона значат V A група, както при азота над него. Съседите му са силицият (IV A) и сярата (VI A)."),
    C("Кой хранителен елемент в торовете е най-важен за листата?", ["азот", "фосфор", "калий", "калций"], 0,
      ["Буквата му в NPK е N.", "Фосфорът е за корените, калият – за плодовете."],
      "Азотът е важен за растежа на листата."),
    C("Защо има перилни препарати „без фосфати“?", ["фосфатите оцветяват прането", "фосфатите в реките водят до бурен растеж на водорасли", "фосфатите са скъпи", "фосфатите не перат"], 1,
      ["Фосфатите са хранителни вещества.", "Помисли какво става с реката."],
      "Фосфатите торят водораслите. Те растат буйно и рибите остават без кислород.")
  ]
};

FULL["chemistry.nonmetals.carbon"] = {
  lesson: [
    { type: "text", html: "<p><b>Въглеродът (C)</b> има алотропни форми: <b>диамант</b> (най-твърдото природно вещество, не провежда ток), <b>графит</b> (мек, слоест, провежда ток – моливи, електроди), фулерени и графен. Активният въглен поглъща (адсорбира) газове и багрила – ползва се във филтри и противогази.</p>" },
    { type: "text", html: "<ul><li><b>Въглероден оксид CO</b> (угарен газ) – без цвят и миризма, <b>много отровен</b>. Гори със син пламък: 2CO + O<sub>2</sub> → 2CO<sub>2</sub>. Отнема кислорода от железните руди: Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>.</li><li><b>Въглероден диоксид CO<sub>2</sub></b> – не гори и не поддържа горенето, по-тежък от въздуха. Твърдият CO<sub>2</sub> е „сух лед“. Доказва се с варова вода.</li></ul>" },
    { type: "example", html: "<p><b>Карбонати:</b> варовик, мрамор и тебешир са CaCO<sub>3</sub>. С киселини „кипят“ и отделят CO<sub>2</sub>: CaCO<sub>3</sub> + 2HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub>↑. При печене: CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. Содата за хляб е NaHCO<sub>3</sub>.</p>" },
    { type: "tip", html: "<p>Кръговрат на въглерода: растенията поемат CO<sub>2</sub> при фотосинтезата, а дишането и горенето го връщат във въздуха.</p>" }
  ],
  exercises: [
    C("Коя форма на въглерода провежда електричен ток?", ["диамант", "графит", "и двете", "нито една"], 1,
      ["Едната е слоеста и мека.", "От нея се правят електроди."],
      "Графитът е на слоеве и част от електроните му се движат свободно по тях. В диаманта всички външни електрони са заети във връзки между атомите, затова ток не тече."),
    C("Защо въглеродният оксид CO е особено опасен?", ["има силна миризма", "без цвят и миризма е, но е много отровен", "избухва при допир с кожата или с дрехите", "тежък е"], 1,
      ["Не можеш да го усетиш.", "Свързва се с хемоглобина в кръвта."],
      "Пречи на кръвта да пренася кислород, а човек не усеща нищо и може да заспи. Затова в къщи с печка на дърва или газ се слага датчик за CO. По-тежък от въздуха не е."),
    T("Как се нарича твърдият въглероден диоксид? (2 думи)", ["сух лед", "сухият лед", "сухия лед"],
      ["Прилича на лед, но не се топи на течност.", "„… лед“"],
      "При −78 °C той минава направо в газ и не оставя мокро, затова е „сух“. С него се охлаждат храни при превоз, а на сцената се прави мъгла. Обикновеният лед е вода."),
    C("Какво се отделя, когато капнеш солна киселина върху мрамор?", ["водород", "кислород", "въглероден диоксид", "хлор"], 2,
      ["Мраморът е CaCO<sub>3</sub>.", "Карбонат + киселина → сол + вода + ?"],
      "Отделя се CO<sub>2</sub>: CaCO<sub>3</sub> + 2HCl → CaCl<sub>2</sub> + H<sub>2</sub>O + CO<sub>2</sub>."),
    M("Кои вещества са от калциев карбонат? Избери всички.", ["варовик", "мрамор", "тебешир", "пясък"], [0, 1, 2],
      ["Пясъкът е главно SiO<sub>2</sub>.", "Три от тях са CaCO<sub>3</sub>."],
      "Варовикът, мраморът и тебеширът са CaCO<sub>3</sub>."),
    N("Изравни: Fe<sub>2</sub>O<sub>3</sub> + CO → Fe + CO<sub>2</sub>. Какъв е коефициентът пред CO?", 3,
      ["Всяка молекула CO взима по един атом O и става CO<sub>2</sub>.", "Fe<sub>2</sub>O<sub>3</sub> има 3 атома кислород."],
      "Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>."),
    C("За какво се ползва активният въглен?", ["за поглъщане на газове и отрови", "за кабели", "за бижута", "за гориво в космическите ракети"], 0,
      ["Той има огромна повърхност с пори.", "Има го във филтрите и в аптеката."],
      "Въгленът е пълен с дребни пори и повърхността му е огромна – по нея полепват частиците на вредните вещества. Затова е във филтри и противогази, а при отравяне може да го даде лекар."),
    C("Защо моливът оставя следа върху хартията?", ["графитът се топи от топлината на ръката", "графитът се разтваря в хартията", "диамантът в молива драска листа", "слоевете на графита се отделят лесно"], 3,
      ["Графитът е мек и слоест.", "Какво остава по листа, когато натиснеш молива?"],
      "Слоевете в графита са слабо свързани. При писане тънки слоеве остават върху хартията."),
    N("Изравни: CO + O<sub>2</sub> → CO<sub>2</sub>. Какъв е коефициентът пред CO?", 2,
      ["На всяка молекула CO ѝ трябва още 1 атом O.", "Една молекула O<sub>2</sub> дава 2 атома O. За колко молекули CO стигат?"],
      "2CO + O<sub>2</sub> → 2CO<sub>2</sub>."),
    T("Напиши формулата на негасената вар: CaCO<sub>3</sub> → ? + CO<sub>2</sub>", fAns("CaO"),
      ["Реакцията става при силно нагряване на варовик.", "Извади от CaCO<sub>3</sub> атомите на CO<sub>2</sub>. Какво остава?"],
      "CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. Негасената вар е калциев оксид."),
    C("В стая с печка на дърва двама души ги заболява глава и им се завива свят. Какво правят първо?", ["затварят прозорците, за да остане топло", "излизат на въздух и звънят на 112", "лягат да поспят, докато им мине", "слагат още дърва в печката"], 1,
      ["Това са признаци на отравяне с газ, който не се вижда и не мирише.", "Газът е в стаята. Къде има чист въздух?"],
      "Вероятно е отравяне с угарен газ CO. Излиза се веднага на чист въздух и се търси помощ на 112."),
    C("Капка киселина върху камък започва да шупти. Какъв е камъкът?", ["кварц", "гранит", "варовик", "диамант"], 2,
      ["Мехурчетата са от CO<sub>2</sub>.", "Кой камък е от CaCO<sub>3</sub>?"],
      "Варовикът е CaCO<sub>3</sub>. С киселини той отделя CO<sub>2</sub> и „кипи“.")
  ]
};

FULL["chemistry.nonmetals.silicon"] = {
  lesson: [
    { type: "text", html: "<p><b>Силицият (Si)</b> е вторият по разпространение елемент в земната кора след кислорода. В природата е само в съединения: <b>силициев диоксид SiO<sub>2</sub></b> (кварц, пясък) и <b>силикати</b> (глина, слюда, фелдшпат).</p>" },
    { type: "text", html: "<p>SiO<sub>2</sub> има атомна решетка – много е твърд и се топи над 1700 °C. Не се разтваря във вода.</p><p><b>Силикатна промишленост:</b></p><ul><li><b>стъкло</b> – от пясък, сода и варовик, разтопени заедно;</li><li><b>цимент</b> – от варовик и глина; с пясък, чакъл и вода от него става бетон;</li><li><b>керамика</b> и порцелан – от глина.</li></ul>" },
    { type: "example", html: "<p>Чистият силиций е <b>полупроводник</b>. От него са компютърните чипове и слънчевите панели.</p>" },
    { type: "tip", html: "<p>Не бъркай <b>силиций</b> (елементът Si) със <b>силикон</b> – силиконът е полимер, който съдържа силиций и кислород.</p>" }
  ],
  exercises: [
    C("Кой е най-разпространеният елемент в земната кора?", ["силиций", "кислород", "желязо", "алуминий"], 1,
      ["Силицият е втори.", "Той е в почти всички минерали и във водата."],
      "Кислородът е първи, силицият – втори."),
    C("От какво е съставен главно пясъкът?", ["CaCO<sub>3</sub>", "SiO<sub>2</sub>", "NaCl", "Al<sub>2</sub>O<sub>3</sub>"], 1,
      ["Пясъкът е от зърна кварц.", "Силициев диоксид."],
      "Пясъчните зърна са най-вече кварц, а той е силициев диоксид. CaCO<sub>3</sub> е варовикът, NaCl – готварската сол, а Al<sub>2</sub>O<sub>3</sub> – алуминиевият оксид."),
    M("От кои суровини се прави обикновеното стъкло? Избери всички.", ["пясък", "сода", "варовик", "захар"], [0, 1, 2],
      ["Суровините се разтопяват заедно.", "Захарта е органично вещество."],
      "Пясъкът е основата, содата намалява температурата на топене, а варовикът прави стъклото устойчиво на вода. Захарта при такова нагряване би овъгляла."),
    T("Как се нарича вещество като силиция, което провежда ток по-слабо от металите и се ползва за чипове? (1 дума)", ["полупроводник", "полупроводници"],
      ["Провежда „наполовина“.", "„полу…“"],
      "Металите провеждат много добре, изолаторите – почти никак, а силицият е между тях. Проводимостта му може да се управлява, затова от него се правят чипове и слънчеви панели."),
    C("Защо SiO<sub>2</sub> е много твърд и се топи трудно?", ["има атомна решетка", "има молекулна решетка", "той е метал", "той е течност"], 0,
      ["Атомите са свързани с ковалентни връзки в целия кристал.", "Като диаманта."],
      "Всеки силициев атом държи здраво четири кислородни, а те – следващите силициеви, и така през целия кристал. За да се стопи, трябва да се скъсат тези връзки. Молекулните решетки, като на леда, се топят лесно."),
    N("Колко атома кислород има в една формулна единица на силициевия диоксид?", 2,
      ["„Ди-“ значи две.", "SiO<sub>2</sub>."],
      "SiO<sub>2</sub> – 2 атома кислород на 1 атом силиций."),
    M("Кои са продукти на силикатната промишленост? Избери всички.", ["стъкло", "цимент", "порцелан", "полиетилен"], [0, 1, 2],
      ["Силикатните продукти се правят от пясък, глина и варовик.", "Един от продуктите се прави от етен."],
      "Стъклото, циментът и порцеланът са силикатни. Полиетиленът е полимер от етен."),
    C("Какво е силиконът?", ["чист силиций", "руда на желязото", "полимер, който съдържа силиций и кислород", "газ"], 2,
      ["Силикон и силиций не са едно и също.", "Силиконът е гъвкав материал."],
      "Имената си приличат, но силицият е елемент – твърд и крехък, а силиконът е гъвкав материал за форми за печене и уплътнения. Той е от дълги вериги с редуващи се Si и O."),
    C("Как се среща силицият в природата?", ["само като просто вещество", "само в атмосферата", "само в живите организми", "само в съединения"], 3,
      ["Пясъкът, глината и слюдата съдържат силиций.", "Чист силиций се прави в завод."],
      "В природата силицият е само в съединения: SiO<sub>2</sub> и силикати."),
    C("От какви суровини се прави циментът?", ["варовик и глина", "пясък и захар", "желязо и мед", "сол и вода"], 0,
      ["Едната суровина е CaCO<sub>3</sub>.", "Другата се ползва и за керамика."],
      "Варовикът и глината се пекат заедно и се смилат – това е циментът. Бетонът се прави от цимент, пясък, чакъл и вода. Захарта дори пречи на цимента да се втвърди.")
  ]
};

  /* ===== full-g9a.js ===== */
/* ---------- 9. клас: метали ---------- */

/* ред на активност (за разредени киселини и разтвори на соли) */
var ACT = ["K", "Ca", "Na", "Mg", "Al", "Zn", "Fe", "Ni", "Sn", "Pb", "H", "Cu", "Hg", "Ag", "Au"];
var ACT_X = ["Mg", "Al", "Zn", "Fe", "Pb", "Cu", "Ag"];
var SALTS_Y = [["CuSO4", "Cu", "меден(II) сулфат"], ["AgNO3", "Ag", "сребърен нитрат"], ["FeSO4", "Fe", "железен(II) сулфат"], ["ZnSO4", "Zn", "цинков сулфат"],
  ["Pb(NO3)2", "Pb", "оловен нитрат"], ["MgCl2", "Mg", "магнезиев хлорид"]];
var ACT_TXT = "K, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Hg, Ag, Au";
G("chemActivity", function (rng) {
  var x = pick(rng, ACT_X), yes;
  if (rng() < 0.45) {
    yes = ACT.indexOf(x) < ACT.indexOf("H");
    return { type: "choice", prompt: "Реагира ли " + elName(x) + " (" + x + ") с разредена солна киселина, като отделя водород?", choices: ["да", "не"], answer: yes ? 0 : 1,
      hints: ["Ред на активност: " + ACT_TXT + ".", "Водород от киселините изместват само металите преди H в реда."],
      explanation: elSubj(x) + " е " + (yes ? "преди" : "след") + " водорода в реда на активност – " + (yes ? "реагира и отделя H<sub>2</sub>." : "не реагира.") };
  }
  var s; do { s = pick(rng, SALTS_Y); } while (s[1] === x);
  yes = ACT.indexOf(x) < ACT.indexOf(s[1]);
  return { type: "choice", prompt: "Ще протече ли реакция, ако потопиш " + elName(x) + " (" + x + ") в разтвор на " + s[2] + " (" + sp(s[0]) + ")?", choices: ["да", "не"], answer: yes ? 0 : 1,
    hints: ["Ред на активност: " + ACT_TXT + ".", "По-активният метал (по-вляво) измества по-слабия от разтвора на солта му."],
    explanation: elSubj(x) + " е " + (yes ? agr(x, "по-активен", "по-активна", "по-активно") : agr(x, "по-слабо активен", "по-слабо активна", "по-слабо активно")) + " от " + elDef(s[1]) + " (" + s[1] + ") – реакция " + (yes ? "има." : "няма.") };
});

FULL["chemistry.metals.general"] = {
  lesson: [
    { type: "text", html: "<p>Металите отдават електрони и стават положителни йони – те са <b>редуктори</b>. Колко лесно го правят, показва <b>редът на активност</b>:</p><p><b>K, Ca, Na, Mg, Al, Zn, Fe, Ni, Sn, Pb, (H), Cu, Hg, Ag, Au</b></p>" },
    { type: "text", html: "<ul><li>Металите <b>преди водорода</b> реагират с разредени киселини и отделят водород: Zn + 2HCl → ZnCl<sub>2</sub> + H<sub>2</sub>↑. Медта и среброто – не.</li><li><b>По-активният метал измества по-слабия</b> от разтвора на солта му: Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + Cu.</li><li>Най-активните (K, Ca, Na) реагират с вода при стайна температура.</li></ul>" },
    { type: "example", html: "<p>Железен пирон в син разтвор на CuSO<sub>4</sub> се покрива с червеникава мед, а разтворът избледнява.</p>" },
    { type: "tip", html: "<p>Златото и платината са накрая на реда – не ръждясват и не реагират с киселини. Затова от тях се правят бижута.</p>" }
  ],
  exercises: [
    C("Кой метал НЕ отделя водород с разредена солна киселина?", ["цинк", "магнезий", "мед", "желязо"], 2,
      ["Водород изместват само металите преди H в реда.", "Кой от тях е след водорода?"],
      "Медта е след водорода – не реагира с разредена HCl."),
    T("Какъв метал се отделя върху железен пирон в разтвор на CuSO<sub>4</sub>? Напиши символа.", fAns("Cu"),
      ["Желязото е по-активно и измества другия метал.", "Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + ?"],
      "Желязото е преди медта в реда на активност, затова отдава електрони на Cu<sup>2+</sup> и я измества: Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + Cu. Пиронът се покрива с червеникав слой."),
    C("Кой е най-активният метал от изброените?", ["желязо", "калий", "мед", "цинк"], 1,
      ["Виж кой е най-вляво в реда на активност.", "Той реагира бурно дори с вода."],
      "Редът на активност започва с K, Ca, Na, а цинкът и желязото са по-надясно. Медта е чак след водорода. Калият най-лесно отдава валентния си електрон и реагира бурно дори с вода."),
    M("Кои реакции протичат? Избери всички.", ["Zn + CuSO<sub>4</sub>", "Cu + ZnSO<sub>4</sub>", "Fe + 2HCl", "Ag + HCl"], [0, 2],
      ["Металът трябва да е по-активен от този в солта или от водорода.", "Медта не измества цинка; среброто е след водорода."],
      "Металът измества само онези, които са след него в реда на активност: Zn е преди Cu, а Fe – преди водорода. Cu е след Zn, а Ag – след водорода, затова там реакция няма."),
    C("Какви са металите в химичните реакции?", ["окислители – приемат електрони", "редуктори – отдават електрони", "нито едното", "катализатори"], 1,
      ["Металите образуват положителни йони.", "Как се нарича веществото, което отдава електрони в една реакция?"],
      "Металните атоми имат малко външни електрони и лесно ги отдават, като стават положителни йони: Zn − 2e<sup>−</sup> → Zn<sup>2+</sup>. Който отдава електрони, е редуктор, а който ги приема – окислител."),
    N("Изравни: Al + CuSO<sub>4</sub> → Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + Cu. Какъв е коефициентът пред CuSO<sub>4</sub>?", 3,
      ["Вдясно има 3 групи SO<sub>4</sub>.", "Всяка единица CuSO<sub>4</sub> носи само една група SO<sub>4</sub>."],
      "В Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> има 3 групи SO<sub>4</sub>, а всяка единица CuSO<sub>4</sub> носи по една – трябват 3. Тогава 2Al + 3CuSO<sub>4</sub> → Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> + 3Cu: от двете страни има 2 Al, 3 Cu и 3 SO<sub>4</sub>.")
  ],
  generator: "chemActivity"
};

FULL["chemistry.metals.alkaline-earth"] = {
  lesson: [
    { type: "text", html: "<p><b>Магнезий (Mg)</b> и <b>калций (Ca)</b> са в II A група – двувалентни, активни метали. Магнезият гори с ослепително бяла светлина: 2Mg + O<sub>2</sub> → 2MgO. Калцият реагира с вода: Ca + 2H<sub>2</sub>O → Ca(OH)<sub>2</sub> + H<sub>2</sub>↑.</p>" },
    { type: "text", html: "<p><b>Съединения на калция:</b> CaCO<sub>3</sub> (варовик, мрамор); CaO – негасена вар (от печене на варовик); Ca(OH)<sub>2</sub> – гасена вар (CaO + H<sub>2</sub>O). Гасената вар на въздуха поема CO<sub>2</sub> и пак става CaCO<sub>3</sub> – така се втвърдява мазилката.</p>" },
    { type: "example", html: "<p><b>Твърдост на водата</b> – от разтворените соли на Ca<sup>2+</sup> и Mg<sup>2+</sup>. <b>Временната</b> твърдост (хидрогенкарбонати) се маха с кипване – отлага се накип CaCO<sub>3</sub>. <b>Постоянната</b> (сулфати, хлориди) се маха със сода Na<sub>2</sub>CO<sub>3</sub>.</p>" },
    { type: "tip", html: "<p>В твърда вода сапунът пени лошо, а в чайника и пералнята се образува накип. Магнезият е в хлорофила, калцият – в костите и зъбите.</p>" }
  ],
  exercises: [
    C("Как гори магнезият?", ["със син пламък", "с ослепително бяла светлина", "не гори", "със зелен пламък"], 1,
      ["Използвал се е в старите фотосветкавици.", "Учителят предупреждава да не гледаш право в пламъка. Защо?"],
      "2Mg + O<sub>2</sub> → 2MgO. Реакцията отделя много енергия и нажежените частици MgO светят ярко. Затова не гледай право в пламъка, а магнезий се е ползвал в старите фотосветкавици."),
    C("Какво е негасената вар?", ["CaCO<sub>3</sub>", "CaO", "Ca(OH)<sub>2</sub>", "CaSO<sub>4</sub>"], 1,
      ["Получава се при печене на варовик.", "CaCO<sub>3</sub> → ? + CO<sub>2</sub>"],
      "Получава се при печене на варовик: CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. „Негасена“ е, докато не е реагирала с вода. С вода става гасена вар – Ca(OH)<sub>2</sub>."),
    T("Каква е формулата на гасената вар?", fAns("Ca(OH)2"),
      ["CaO + H<sub>2</sub>O → ?", "Калциева основа."],
      "„Гасенето“ е реакция с вода: CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>. Калцият е от втора валентност, а групата OH – от първа, затова групите са две. Напиши я като Ca(OH)2."),
    M("От кои йони зависи твърдостта на водата? Избери всички.", ["Ca<sup>2+</sup>", "Na<sup>+</sup>", "Mg<sup>2+</sup>", "Cl<sup>−</sup>"], [0, 2],
      ["Помисли за метали от II A група.", "Натриевите соли не правят водата твърда."],
      "Тези йони образуват неразтворими соли – накип, и бели парцали със сапуна. Солите на натрия се разтварят добре и не пречат, а Cl<sup>−</sup> не дава утайка с тях."),
    C("Как се отстранява временната твърдост?", ["с кипване", "със замразяване", "с добавяне на захар", "с разбъркване"], 0,
      ["При нагряване хидрогенкарбонатите се разлагат.", "Затова в чайника има накип."],
      "При нагряване разтворимият хидрогенкарбонат се разлага и калцият се утаява: Ca(HCO<sub>3</sub>)<sub>2</sub> → CaCO<sub>3</sub>↓ + CO<sub>2</sub> + H<sub>2</sub>O. Утайката е накипът в чайника."),
    N("Изравни: Ca + H<sub>2</sub>O → Ca(OH)<sub>2</sub> + H<sub>2</sub>. Какъв е коефициентът пред H<sub>2</sub>O?", 2,
      ["Вдясно има 2 групи OH и още 2 атома H.", "Вдясно водородът е общо 4 атома. Във всяка молекула H<sub>2</sub>O има по 2."],
      "Вдясно водородът е 2 атома в Ca(OH)<sub>2</sub> и 2 в H<sub>2</sub>, общо 4. Всяка молекула H<sub>2</sub>O дава по 2, значи трябват 2. Провери и кислорода: 2 вляво и 2 вдясно."),
    N("Каква е валентността на магнезия и калция? Напиши я с цифра.", 2,
      ["Те са във II A група.", "Номерът на групата подсказва."],
      "И двата метала са във II A група и имат по 2 външни електрона, които отдават: Mg<sup>2+</sup> и Ca<sup>2+</sup>. Затова оксидите им са MgO и CaO – кислородът също е от втора валентност."),
    C("Как се отстранява постоянната твърдост на водата?", ["с кипване", "със сода Na<sub>2</sub>CO<sub>3</sub>", "със замразяване", "с хартиен филтър"], 1,
      ["Кипването маха само временната твърдост.", "Трябва вещество, което утаява Ca<sup>2+</sup> и Mg<sup>2+</sup>."],
      "Содата утаява калция: CaSO<sub>4</sub> + Na<sub>2</sub>CO<sub>3</sub> → CaCO<sub>3</sub>↓ + Na<sub>2</sub>SO<sub>4</sub>. Кипването не помага, защото сулфатите и хлоридите не се разлагат. Филтърът не спира разтворени йони."),
    C("Защо мазилката от гасена вар се втвърдява на въздуха?", ["водата замръзва", "поема кислород", "Ca(OH)<sub>2</sub> поема CO<sub>2</sub> и става CaCO<sub>3</sub>", "изпарява се варта"], 2,
      ["Във въздуха има въглероден диоксид.", "Получава се отново варовик."],
      "Ca(OH)<sub>2</sub> + CO<sub>2</sub> → CaCO<sub>3</sub> + H<sub>2</sub>O – мазилката става твърда като варовик."),
    T("Как се нарича слоят CaCO<sub>3</sub>, който се отлага в чайника от твърда вода? (1 дума)", ["накип", "котлен камък"],
      ["Получава се при кипване.", "Бял слой по дъното на чайника."],
      "При кипване Ca(HCO<sub>3</sub>)<sub>2</sub> се разлага до неразтворим CaCO<sub>3</sub>, който полепва по стените. Той е карбонат, затова се маха с оцет или лимонена киселина.")
  ]
};

FULL["chemistry.metals.aluminium"] = {
  lesson: [
    { type: "text", html: "<p><b>Алуминият (Al)</b> е най-разпространеният метал в земната кора. Лек е (плътност 2,7 g/cm<sup>3</sup>), сребрист, провежда добре ток и топлина. Тривалентен е.</p><p>На въздуха се покрива с тънък здрав слой Al<sub>2</sub>O<sub>3</sub>, който го пази от по-нататъшно окисляване. Затова на практика не ръждясва.</p>" },
    { type: "text", html: "<ul><li>4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub></li><li>2Al + 6HCl → 2AlCl<sub>3</sub> + 3H<sub>2</sub>↑</li><li>Оксидът и хидроксидът му са <b>амфотерни</b> – реагират и с киселини, и с основи.</li></ul><p>Получава се чрез електролиза на стопен Al<sub>2</sub>O<sub>3</sub> от рудата боксит – нужен е много ток.</p>" },
    { type: "example", html: "<p>Рециклирането на алуминий пести около 95% от енергията за нов метал. Затова кенчетата се събират отделно.</p>" },
    { type: "tip", html: "<p>Алуминият е лек и здрав в сплави (дуралуминий) – за самолети, коли, рамки на прозорци.</p>" }
  ],
  exercises: [
    C("Защо алуминият на практика не ръждясва?", ["защото е благороден метал", "защото се покрива със защитен слой Al<sub>2</sub>O<sub>3</sub>", "защото не реагира с кислород", "защото е лек"], 1,
      ["Алуминият реагира с кислорода, но само на повърхността.", "Тънкият оксиден слой е здрав и плътен."],
      "Алуминият е активен и веднага реагира с кислорода, но се получава плътен слой Al<sub>2</sub>O<sub>3</sub>, който не пропуска въздух навътре. Ръждата на желязото е рохкава и не пази метала."),
    N("Каква е валентността на алуминия? Напиши я с цифра.", 3,
      ["Алуминият е в III A група.", "Формулата на оксида е Al<sub>2</sub>O<sub>3</sub>."],
      "Алуминият е в III A група и има 3 валентни електрона, които отдава. Провери с Al<sub>2</sub>O<sub>3</sub>: 2 атома Al по III = 6 и 3 атома O по II = 6."),
    C("Какъв е алуминиевият оксид?", ["основен", "киселинен", "амфотерен", "неутрален"], 2,
      ["Реагира и с киселини, и с основи.", "„И двете“ = амфо-."],
      "Al<sub>2</sub>O<sub>3</sub> реагира и с киселини (като основен оксид), и с основи (като киселинен). „Амфо“ значи „и двете“. Неутралният оксид не реагира нито с едните, нито с другите."),
    T("От коя руда се получава алуминий? (1 дума)", ["боксит"],
      ["Наречена е на село Ле Бо във Франция.", "Започва с „бокс…“."],
      "Рудата е наречена на френското селище Ле Бо, където е открита. Съдържа главно Al<sub>2</sub>O<sub>3</sub> с вода. От нея първо се отделя чист Al<sub>2</sub>O<sub>3</sub>, а после с електролиза – металът."),
    M("Кои свойства правят алуминия подходящ за самолети? Избери всички.", ["лек е", "здрав е в сплави", "не ръждясва", "тежък е"], [0, 1, 2],
      ["Самолетът трябва да е лек и издръжлив.", "Плътността на Al е 2,7 g/cm<sup>3</sup> – малка."],
      "Плътността му е 2,7 g/cm<sup>3</sup> – почти 3 пъти по-малка от тази на желязото. В сплави става здрав, а тънък слой Al<sub>2</sub>O<sub>3</sub> го пази от корозия."),
    N("Колко процента от енергията пести рециклирането на алуминий (приблизително)?", 95,
      ["Почти цялата енергия.", "Около 95%."],
      "Добиването на алуминий от Al<sub>2</sub>O<sub>3</sub> чрез електролиза иска огромно количество ток. Старият метал само се претопява, а за това стигат около 5%: 100 − 5 = 95.", "%", 1),
    C("Какъв е алуминият по разпространение в земната кора?", ["най-рядкият метал", "най-разпространеният елемент", "не се среща", "най-разпространеният метал"], 3,
      ["Най-разпространеният елемент е кислородът.", "Но сред металите…"],
      "Алуминият е около 8% от масата на земната кора, повече от желязото. По-разпространени са само кислородът и силицият, но те не са метали."),
    N("Изравни: Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>. Какъв е коефициентът пред Al?", 4,
      ["Кислородът: 2 вляво, 3 вдясно. НОК(2, 3) = 6.", "6 атома O има в 3O<sub>2</sub> и в 2Al<sub>2</sub>O<sub>3</sub>. Колко Al има в 2Al<sub>2</sub>O<sub>3</sub>?"],
      "Кислородът е 2 атома вляво и 3 вдясно, общото кратно е 6: 3O<sub>2</sub> и 2Al<sub>2</sub>O<sub>3</sub>. В 2Al<sub>2</sub>O<sub>3</sub> има 2 · 2 = 4 атома Al, затова вляво пишеш 4Al."),
    C("Как се получава алуминият от рудата?", ["чрез електролиза на стопен Al<sub>2</sub>O<sub>3</sub>", "с нагряване с въглища в доменна пещ", "чрез разтваряне във вода", "с магнит"], 0,
      ["Нужен е много електричен ток.", "Разлагане с ток се нарича…"],
      "Алуминият е много активен и държи кислорода здраво, затова въглеродът не го измества както при желязото. Трябва електричен ток, който разлага стопилката: 2Al<sub>2</sub>O<sub>3</sub> → 4Al + 3O<sub>2</sub>."),
    C("Какво значи, че хидроксидът на алуминия е амфотерен?", ["реагира само с киселини", "реагира и с киселини, и с основи", "не реагира с нищо", "разтваря се само в бензин"], 1,
      ["„Амфи“ значи „и двете“.", "И кисели, и основни свойства."],
      "С киселина се държи като основа: Al(OH)<sub>3</sub> + 3HCl → AlCl<sub>3</sub> + 3H<sub>2</sub>O. А в излишък от NaOH също се разтваря и дава сол, т.е. държи се като киселина.")
  ]
};

FULL["chemistry.metals.iron"] = {
  lesson: [
    { type: "text", html: "<p><b>Желязото (Fe)</b> е вторият по разпространение метал. Руди: магнетит Fe<sub>3</sub>O<sub>4</sub>, хематит Fe<sub>2</sub>O<sub>3</sub>. В доменната пещ въглеродният оксид отнема кислорода: Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>.</p><ul><li><b>Чугун</b> – над 2% въглерод; твърд, но крехък; за отливки.</li><li><b>Стомана</b> – под 2% въглерод; здрава и ковка. Неръждаемата стомана съдържа хром и никел.</li></ul>" },
    { type: "text", html: "<p>Желязото има валентност II и III: Fe + 2HCl → FeCl<sub>2</sub> + H<sub>2</sub>; 2Fe + 3Cl<sub>2</sub> → 2FeCl<sub>3</sub>.</p><p><b>Корозия</b> (ръждясване) – желязото се окислява от кислорода и водата едновременно. Ръждата е рохкава и не пази метала.</p>" },
    { type: "example", html: "<p>Пирон в суха епруветка и пирон в преварена вода, покрита с олио (без въздух), не ръждясват. Пирон във влажен въздух ръждясва. Извод: нужни са и вода, и кислород.</p>" },
    { type: "tip", html: "<p>Защита от корозия: боя, масло, покритие с цинк (поцинковане) или калай, сплави като неръждаемата стомана.</p>" }
  ],
  exercises: [
    C("Какво е нужно, за да ръждясва желязото?", ["само вода, без въздух", "само кислород", "и вода, и кислород", "само топлина"], 2,
      ["В сух въздух желязото не ръждясва.", "Във вода без въздух – също."],
      "При ръждясването желязото се свързва с кислород и с вода едновременно. Затова пиронът остава чист и в сух въздух, и в преварена вода под слой олио. Боята пази, защото спира и двете."),
    C("По какво се различава чугунът от стоманата?", ["чугунът има повече въглерод", "чугунът не съдържа никакво желязо", "стоманата е течна", "няма разлика"], 0,
      ["Границата е 2% въглерод.", "Чугунът е по-крехък."],
      "И двете са сплави на желязо с въглерод, а границата е около 2%. По-високото съдържание на въглерод прави чугуна твърд, но крехък – за отливки. Стоманата може да се кове."),
    N("Изравни: Fe<sub>2</sub>O<sub>3</sub> + CO → Fe + CO<sub>2</sub>. Какъв е коефициентът пред Fe?", 2,
      ["В Fe<sub>2</sub>O<sub>3</sub> има 2 атома желязо.", "Fe<sub>2</sub>O<sub>3</sub> + 3CO → ?Fe + 3CO<sub>2</sub>"],
      "Във Fe<sub>2</sub>O<sub>3</sub> има 2 атома желязо, значи вдясно трябват 2Fe. За трите атома O са нужни 3CO, които стават 3CO<sub>2</sub>. Кислородът е 3 + 3 = 6 вляво и 3 · 2 = 6 вдясно."),
    M("Кои са начини за защита от корозия? Избери всички.", ["боядисване", "поцинковане", "оставяне на дъжд", "намазване с масло"], [0, 1, 3],
      ["Трябва да спрем достъпа на вода и кислород.", "Дъждът ускорява ръждясването."],
      "Желязото ръждясва, когато до него стигат и вода, и кислород. Боята, цинкът и маслото ги спират като преграда. Дъждът носи вода и ускорява ръждясването."),
    T("Как се нарича покриването на желязо с цинк? (1 дума)", ["поцинковане", "поцинковаване", "галванизация", "галванизиране", "поцинковка"],
      ["Думата идва от името на метала, с който покриваме.", "Така се пазят кофите и оградите."],
      "Цинкът покрива желязото и спира достъпа на вода и въздух. Той е и по-активен, затова при драскотина се окислява пръв и пак пази желязото. Името идва от метала; ако е с калай, е калайдисване."),
    C("Каква е валентността на желязото в FeCl<sub>3</sub>?", ["I", "II", "III", "IV"], 2,
      ["Хлорът е едновалентен.", "Пресметни 3 · I. Желязото е само 1 атом."],
      "Хлорът е от първа валентност, а атомите му са 3: 3 · I = III, и за единствения атом желязо остава III. При II формулата щеше да е FeCl<sub>2</sub>."),
    C("Каква е формулата на хематита?", ["Fe<sub>3</sub>O<sub>4</sub>", "FeS<sub>2</sub>", "Fe<sub>2</sub>O<sub>3</sub>", "FeCl<sub>3</sub>"], 2,
      ["Хематитът е оксид.", "Магнетитът е Fe<sub>3</sub>O<sub>4</sub>."],
      "Желязото тук е от III валентност, а кислородът – от II: 2 · III = 3 · II = 6. Fe<sub>3</sub>O<sub>4</sub> е магнетитът, а FeS<sub>2</sub> е пиритът, който не е оксид."),
    C("Какво съдържа неръждаемата стомана освен желязо и въглерод?", ["сяра", "олово", "натрий и калий", "хром и никел"], 3,
      ["Добавят се други метали.", "Тези метали пазят от корозия."],
      "Хромът образува на повърхността тънък здрав оксиден слой, който не пропуска вода и кислород. Никелът прави сплавта още по-устойчива. Сярата, обратно, влошава стоманата."),
    C("Какво се получава при Fe + 2HCl?", ["FeCl<sub>2</sub> + H<sub>2</sub>", "FeCl<sub>3</sub> + H<sub>2</sub>", "Fe<sub>2</sub>O<sub>3</sub> + H<sub>2</sub>", "FeCl<sub>2</sub> + Cl<sub>2</sub>"], 0,
      ["Металът измества водорода.", "Коефициентът 2 пред HCl показва валентност II."],
      "Желязото измества водорода от киселината и с HCl проявява валентност II – оттам FeCl<sub>2</sub>. FeCl<sub>3</sub> се получава с хлор. Оксид не може да се получи, защото в HCl няма кислород."),
    C("Кое вещество отнема кислорода от рудата в доменната пещ?", ["кислород от въздуха", "въглероден оксид CO", "вода", "азот"], 1,
      ["Fe<sub>2</sub>O<sub>3</sub> + 3? → 2Fe + 3CO<sub>2</sub>", "Получава се от кокса."],
      "CO се свързва с кислорода от рудата и става CO<sub>2</sub>, а желязото остава само: Fe<sub>2</sub>O<sub>3</sub> + 3CO → 2Fe + 3CO<sub>2</sub>. Кислородът от въздуха служи за горенето на кокса, от който идва CO.")
  ]
};

/* ---------- 9. клас: химични процеси ---------- */

FULL["chemistry.processes.classify"] = {
  lesson: [
    { type: "text", html: "<p>Химичните реакции се класифицират по различни признаци:</p><ul><li><b>брой и вид на веществата</b>: съединяване, разлагане, заместване, обмен;</li><li><b>топлинен ефект</b>: екзотермични (отделят топлина) и ендотермични (поглъщат топлина);</li><li><b>посока</b>: обратими (⇌) и необратими (→);</li><li><b>фаза</b>: хомогенни (в една фаза, напр. между газове) и хетерогенни (на границата между фази);</li><li><b>катализатор</b>: каталитични и некаталитични;</li><li><b>промяна на степента на окисление</b>: окислително-редукционни и без промяна.</li></ul>" },
    { type: "example", html: "<p>N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> е: съединяване, екзотермична, обратима, хомогенна (газове), каталитична и окислително-редукционна.</p>" },
    { type: "tip", html: "<p>Една реакция има много „етикети“ едновременно – по един за всеки признак.</p>" }
  ],
  exercises: [
    C("Реакция, при която се отделя топлина, е:", ["ендотермична", "екзотермична", "обратима", "хомогенна"], 1,
      ["„Екзо-“ значи навън.", "Топлината излиза навън."],
      "„Екзо“ значи навън: топлината излиза от веществата към околната среда и тя се затопля. Такива са горенето и неутрализацията. При ендотермичните реакции топлината влиза навътре."),
    C("Каква е реакцията CaCO<sub>3</sub> → CaO + CO<sub>2</sub> по броя на веществата?", ["съединяване", "разлагане", "заместване", "обмен"], 1,
      ["От едно вещество се получават две.", "AB → A + B."],
      "От едно сложно вещество се получават две: AB → A + B. При съединяването е обратното – от няколко вещества става едно. За заместване и обмен трябват поне две изходни вещества."),
    M("Как се означава обратима реакция и какво значи? Избери верните твърдения.", ["пише се със знака ⇌", "тече и в двете посоки", "тече само в една посока", "свършва напълно"], [0, 1],
      ["Обратимата може да върви и наобратно.", "Необратимата се пише с →."],
      "Двойната стрелка показва двете посоки: продуктите отново реагират и дават изходните вещества. Затова обратимата реакция не свършва напълно, а стига до равновесие. Еднопосочната се пише с →."),
    C("Реакцията Zn (твърд) + 2HCl (разтвор) е:", ["хомогенна", "хетерогенна"], 1,
      ["Веществата са в различни фази.", "Цинкът е твърд, киселината е разтвор."],
      "Цинкът е твърд, а киселината е разтвор – веществата са в различни фази и се срещат само на повърхността на метала. При хомогенната реакция всичко е в една фаза, например два газа."),
    T("Как се казва вещество, което ускорява реакцията, без да се изразходва? (1 дума)", ["катализатор"],
      ["Използва се в колите и в производството на амоняк.", "Започва с „кат…“."],
      "Той участва в междинни стъпки, но накрая се възстановява, затова малко количество стига за много вещество. Пример: платината в катализатора на колата чисти изгорелите газове."),
    C("Реакция, при която се поглъща топлина, е:", ["ендотермична", "екзотермична", "необратима", "каталитична"], 0,
      ["„Ендо-“ значи навътре.", "Топлината влиза в системата."],
      "„Ендо“ значи навътре: реакцията взема топлина от околната среда. Пример е печенето на варовик, което иска силно нагряване: CaCO<sub>3</sub> → CaO + CO<sub>2</sub>. „Каталитична“ говори за катализатор, не за топлина."),
    C("Каква е реакцията Zn + CuSO<sub>4</sub> → ZnSO<sub>4</sub> + Cu по броя на веществата?", ["съединяване", "разлагане", "заместване", "обмен"], 2,
      ["Просто вещество реагира със сложно.", "Цинкът заема мястото на медта."],
      "Просто вещество (Zn) реагира със сложно и заема мястото на медта: получават се нова сол и друго просто вещество (Cu). При обмена и двете изходни вещества са сложни."),
    C("Каква е реакцията NaOH + HCl → NaCl + H<sub>2</sub>O по броя на веществата?", ["съединяване", "разлагане", "заместване", "обмен"], 3,
      ["Две сложни вещества дават две нови сложни.", "Йоните си разменят партньорите."],
      "Двете сложни вещества разменят частите си: Na<sup>+</sup> отива при Cl<sup>−</sup>, а OH<sup>−</sup> – при H<sup>+</sup>. Тук няма просто вещество, затова не е заместване. Тази реакция се нарича и неутрализация."),
    C("Реакцията 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O между газове е:", ["хомогенна", "хетерогенна"], 0,
      ["Всички изходни вещества са в една фаза.", "Газовете се смесват напълно."],
      "„Хомо“ значи еднакъв: водородът и кислородът са в една и съща фаза – газова, и са напълно смесени. Хетерогенна е реакция между различни фази, например цинк (твърд) и киселина (разтвор)."),
    M("Кои „етикети“ подхождат на горенето CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O? Избери всички.", ["екзотермична", "окислително-редукционна", "ендотермична", "разлагане"], [0, 1],
      ["При горене се отделя топлина.", "Въглеродът и кислородът сменят степента си на окисление."],
      "При горенето се отделя топлина, затова е екзотермична. Степента на окисление на C расте от −4 до +4, а на O пада от 0 до −2, т.е. минават електрони. Разлагане не е, защото изходните вещества са две.")
  ]
};

/* --- топлинен ефект: топлината е пропорционална на количеството --- */
var THERMO = [
  { eq: "C + O<sub>2</sub> → CO<sub>2</sub>", f: "C", c: 1, q: 393, ex: true },
  { eq: "CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O", f: "CH4", c: 1, q: 890, ex: true },
  { eq: "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O", f: "H2", c: 2, q: 572, ex: true },
  { eq: "S + O<sub>2</sub> → SO<sub>2</sub>", f: "S", c: 1, q: 297, ex: true },
  { eq: "CaCO<sub>3</sub> → CaO + CO<sub>2</sub>", f: "CaCO3", c: 1, q: 178, ex: false },
  { eq: "2Mg + O<sub>2</sub> → 2MgO", f: "Mg", c: 2, q: 1204, ex: true }
];
G("chemThermo", function (rng) {
  var r = pick(rng, THERMO), M = mr(r.f), k = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 2, 3, 4, 5]), n = round(r.c * k, 4), m = round(n * M, 3), Q = round(r.q * k, 2);
  var word = r.ex ? "отделя" : "поглъща", dh = "ΔH = " + (r.ex ? "−" : "+") + r.q + " kJ";
  if (rng() < 0.3) {
    return { type: "choice", prompt: "Термохимично уравнение: " + r.eq + ", " + dh + ". Каква е реакцията?", choices: ["екзотермична", "ендотермична"], answer: r.ex ? 0 : 1,
      hints: ["ΔH < 0 значи, че системата губи енергия – отделя топлина.", "ΔH > 0 значи, че поглъща топлина."],
      explanation: dh + (r.ex ? " < 0 → екзотермична." : " > 0 → ендотермична.") };
  }
  return num("По уравнението " + r.eq + ", " + dh + ": колко kJ топлина се " + word + " при реакцията на " + fmt(m) + " g " + sp(r.f) + "? " + arList([r.f]) + ".", Q,
    ["Топлината е пропорционална на количеството вещество. Числото " + r.q + " kJ се отнася за " + pl(r.c, "мол", "мола") + " " + sp(r.f) + " (коефициента в уравнението).",
      "n(" + sp(r.f) + ") = " + fmt(m) + " : " + fmt(M) + " = " + fmt(n) + " mol. Q = " + r.q + " · " + fmt(n) + " : " + r.c + "."],
    "n = " + fmt(n) + " mol; Q = " + r.q + " · " + fmt(n) + " : " + r.c + " = " + fmt(Q) + " kJ.", "kJ", 0.5);
});

FULL["chemistry.processes.thermal"] = {
  lesson: [
    { type: "text", html: "<p>При химичните реакции се късат стари връзки (това иска енергия) и се образуват нови (това отделя енергия). Разликата е <b>топлинният ефект</b>.</p><ul><li><b>Екзотермична</b> реакция – отделя топлина, ΔH &lt; 0. Горене, неутрализация, гасене на вар.</li><li><b>Ендотермична</b> реакция – поглъща топлина, ΔH &gt; 0. Разлагане на варовик, фотосинтеза.</li></ul>" },
    { type: "example", html: "<p><b>Термохимично уравнение</b>: C + O<sub>2</sub> → CO<sub>2</sub>, ΔH = −393 kJ. При изгаряне на 1 mol (12 g) въглерод се отделят 393 kJ. При 2 mol (24 g) – два пъти повече: 786 kJ.</p>" },
    { type: "tip", html: "<p>Топлинният ефект е пропорционален на количеството вещество. Внимавай за коефициентите: в 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, ΔH = −572 kJ стойността е за 2 mol H<sub>2</sub>.</p>" }
  ],
  exercises: [
    C("Каква е реакцията на горене на метан?", ["екзотермична", "ендотермична"], 0,
      ["При горене става топло.", "Топлината се отделя."],
      "Получените CO<sub>2</sub> и вода имат по-малко енергия от метана и кислорода. Разликата излиза като топлина – с нея готвим и се отопляваме. Запалването само дава начален тласък."),
    C("Реакция с ΔH = +178 kJ е:", ["екзотермична", "ендотермична"], 1,
      ["Знакът „+“ значи, че системата получава енергия.", "Поглъща топлина."],
      "Знакът показва какво става с енергията на веществата. При „+“ те получават 178 kJ отвън – топлината се поглъща. При екзотермичната реакция топлината се отделя и ΔH е отрицателна."),
    N("C + O<sub>2</sub> → CO<sub>2</sub>, ΔH = −393 kJ. Колко kJ се отделят при изгарянето на 36 g въглерод? A<sub>r</sub>(C) = 12.", 1179,
      ["n(C) = 36 : 12 = 3 mol.", "3 · 393 = ?"],
      "Дадените 393 kJ са за 1 mol въглерод. Тук n = m : M = 36 : 12 = 3 mol, затова Q = 3 · 393 = 1179 kJ. Минусът в ΔH само показва, че топлината се отделя.", "kJ", 0.5),
    M("Кои процеси са ендотермични? Избери всички.", ["фотосинтеза", "горене на дърва", "разлагане на варовик при печене", "неутрализация"], [0, 2],
      ["Ендотермичните искат постоянно подаване на енергия.", "Фотосинтезата иска светлина, печенето – нагряване."],
      "И двата процеса спират без енергия отвън: фотосинтезата иска светлина, а варовикът – силно нагряване. Горенето и неутрализацията сами отделят топлина, затова са екзотермични."),
    T("Как се нарича уравнение, в което е посочен и топлинният ефект? (1–2 думи)", ["термохимично", "термохимично уравнение"],
      ["„Термо-“ значи топлина.", "„… уравнение“"],
      "„Термо“ е топлина: до формулите се пише и колко енергия се отделя или поглъща. Пример: 2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, ΔH = −572 kJ. Обикновеното уравнение показва само веществата."),
    N("2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O, ΔH = −572 kJ. Колко kJ се отделят при изгарянето на 1 mol H<sub>2</sub>?", 286,
      ["572 kJ се отнасят за 2 mol H<sub>2</sub>.", "572 : 2 = ?"],
      "ΔH е за количествата в уравнението, а там пред H<sub>2</sub> стои 2. Значи 572 kJ се отделят от 2 mol, а от 1 mol – наполовина: 572 : 2 = 286 kJ.", "kJ", 0.5)
  ],
  generator: "chemThermo"
};

/* --- скорост: правило на Вант Хоф --- */
G("chemRate", function (rng) {
  var g = pick(rng, [2, 3, 4]), d = pick(rng, [10, 20, 30, 40]), t1 = pick(rng, [10, 20, 25, 30, 40]), t2 = t1 + d, f = Math.pow(g, d / 10);
  if (rng() < 0.5) {
    return num("Температурният коефициент на реакция е γ = " + g + ". Колко пъти ще нарасне скоростта, ако температурата се повиши от " + t1 + " °C на " + t2 + " °C?", f,
      ["Правило на Вант Хоф: при повишаване с 10 °C скоростта нараства γ пъти.", "Повишението е " + d + " °C = " + (d === 10 ? "1 път" : (d / 10) + " пъти") + " по 10 °C. Значи " + g + " на степен " + (d / 10) + "."],
      "v₂ : v₁ = " + g + "<sup>" + (d / 10) + "</sup> = " + f + " пъти.");
  }
  var tt = d / 10;
  return num("При повишаване на температурата с " + d + " °C скоростта на реакция нараства " + f + " пъти. Колко е температурният коефициент γ?", g,
    ["Правило на Вант Хоф: на всеки 10 °C скоростта нараства γ пъти.", d + " °C = " + (tt === 1 ? "1 път" : tt + " пъти") + " по 10 °C, значи γ<sup>" + tt + "</sup> = " + f + "."],
    "γ<sup>" + tt + "</sup> = " + f + " → γ = " + g + ".");
});

FULL["chemistry.processes.rate"] = {
  lesson: [
    { type: "text", html: "<p><b>Скоростта</b> на реакцията е промяната на концентрацията на вещество за единица време. Тя зависи от:</p><ul><li><b>природата на веществата</b> (калият реагира с вода по-бързо от натрия);</li><li><b>концентрацията</b> – повече частици, повече удари;</li><li><b>температурата</b> – частиците се движат по-бързо;</li><li><b>повърхността</b> при твърди вещества – прахът реагира по-бързо от парчето;</li><li><b>катализатора</b> – ускорява реакцията, без да се изразходва (инхибиторът я забавя).</li></ul>" },
    { type: "example", html: "<p><b>Правило на Вант Хоф:</b> при повишаване на температурата с 10 °C скоростта на много реакции нараства 2–4 пъти. Ако γ = 2 и температурата се вдигне с 30 °C, скоростта нараства 2<sup>3</sup> = 8 пъти.</p>" },
    { type: "tip", html: "<p>В живота: храната в хладилника се разваля по-бавно (ниска температура); дървата се палят с трески (голяма повърхност); ензимите са природни катализатори.</p>" }
  ],
  exercises: [
    C("Защо храната се пази в хладилник?", ["ниската температура забавя реакциите на разваляне", "студът убива всички микроби", "хладилникът поглъща кислорода", "няма значение"], 0,
      ["Как температурата влияе на скоростта?", "При по-ниска температура реакциите са по-бавни."],
      "При по-ниска температура частиците се движат по-бавно и по-рядко се удрят успешно, затова развалянето се забавя. Студът не убива микробите, а само забавя размножаването им."),
    C("Кое ще реагира най-бързо със солна киселина?", ["парче мрамор", "мраморен прах", "мраморна плоча", "еднакво"], 1,
      ["Помисли за повърхността.", "Кога повече частици се допират до киселината – когато мраморът е цял или когато е ситен?"],
      "Реакцията тече само там, където киселината се допира до мрамора. Когато го стриеш на прах, откриваш много нова повърхност и ударите между частиците зачестяват. Масата може да е същата."),
    N("γ = 2. Колко пъти нараства скоростта при повишаване на температурата с 20 °C?", 4,
      ["20 °C = 2 пъти по 10 °C.", "2<sup>2</sup> = ?"],
      "γ показва колко пъти расте скоростта на всеки 10 °C. 20 : 10 = 2 стъпки, затова 2 · 2 = 2<sup>2</sup> = 4. Коефициентите се умножават, а не се събират."),
    M("Кои фактори увеличават скоростта на реакцията? Избери всички.", ["по-висока температура", "по-голяма концентрация", "катализатор", "инхибитор"], [0, 1, 2],
      ["Помисли кое от изброените забавя реакцията.", "Само едно е грешно: инхибиторът е обратното на катализатора."],
      "Реакция има, когато частиците се сблъскат с достатъчно енергия. Топлината ги ускорява, по-голямата концентрация прави сблъсъците по-чести, а катализаторът намалява нужната енергия. Инхибиторът забавя."),
    T("Как се наричат природните катализатори в живите организми? (1 дума)", ["ензими", "ензим", "ферменти"],
      ["Има ги в слюнката и стомаха.", "Започва с „енз…“."],
      "Те са белтъци, които ускоряват реакциите в клетките при температурата на тялото. Всеки действа на определено вещество: амилазата в слюнката разгражда нишестето."),
    C("Какво става с катализатора след реакцията?", ["изразходва се напълно", "остава непроменен", "става продукт", "избухва"], 1,
      ["Той само ускорява реакцията.", "Може да се ползва отново."],
      "Той се свързва за кратко с веществата, помага им да реагират и после се освобождава. Затова масата му е същата и може да се ползва отново. В уравнението се пише над стрелката.")
  ],
  generator: "chemRate"
};

/* --- химично равновесие: принцип на Льо Шателие --- */
/* gl, gr – молове газове вляво и вдясно; ex – екзотермична в права посока */
var EQS = [
  { eq: "N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>", gl: 4, gr: 2, ex: true, add: "N<sub>2</sub>", rem: "NH<sub>3</sub>" },
  { eq: "2SO<sub>2</sub> + O<sub>2</sub> ⇌ 2SO<sub>3</sub>", gl: 3, gr: 2, ex: true, add: "O<sub>2</sub>", rem: "SO<sub>3</sub>" },
  { eq: "N<sub>2</sub> + O<sub>2</sub> ⇌ 2NO", gl: 2, gr: 2, ex: false, add: "O<sub>2</sub>", rem: "NO" },
  { eq: "2NO<sub>2</sub> ⇌ N<sub>2</sub>O<sub>4</sub>", gl: 2, gr: 1, ex: true, add: "NO<sub>2</sub>", rem: "N<sub>2</sub>O<sub>4</sub>" },
  { eq: "CO + H<sub>2</sub>O ⇌ CO<sub>2</sub> + H<sub>2</sub>", gl: 2, gr: 2, ex: true, add: "CO", rem: "H<sub>2</sub>" }
];
var SHIFT = ["надясно (към продуктите)", "наляво (към изходните вещества)", "не се измества"];
G("chemLeChatelier", function (rng) {
  var r = pick(rng, EQS), k = ri(rng, 0, 6), cond, ans, why;
  if (k === 0) { cond = "повишаване на температурата"; ans = r.ex ? 1 : 0; why = "Равновесието се измества към ендотермичната посока – " + (r.ex ? "обратната." : "правата."); }
  else if (k === 1) { cond = "понижаване на температурата"; ans = r.ex ? 0 : 1; why = "Равновесието се измества към екзотермичната посока – " + (r.ex ? "правата." : "обратната."); }
  else if (k === 2) { cond = "повишаване на налягането"; ans = r.gl === r.gr ? 2 : (r.gl > r.gr ? 0 : 1); why = r.gl === r.gr ? "Моловете газове от двете страни са равни (" + r.gl + " и " + r.gr + ")." : "Равновесието се измества към по-малко молове газове (" + r.gl + " вляво, " + r.gr + " вдясно)."; }
  else if (k === 3) { cond = "понижаване на налягането"; ans = r.gl === r.gr ? 2 : (r.gl > r.gr ? 1 : 0); why = r.gl === r.gr ? "Моловете газове от двете страни са равни (" + r.gl + " и " + r.gr + ")." : "Равновесието се измества към повече молове газове (" + r.gl + " вляво, " + r.gr + " вдясно)."; }
  else if (k === 4) { cond = "добавяне на " + r.add; ans = 0; why = "Добавено изходно вещество се изразходва – равновесието отива надясно."; }
  else if (k === 5) { cond = "отделяне на " + r.rem + " от системата"; ans = 0; why = "Когато продукт се отстранява, се образува още от него – равновесието отива надясно."; }
  else { cond = "добавяне на катализатор"; ans = 2; why = "Катализаторът ускорява еднакво двете посоки и не измества равновесието."; }
  return { type: "choice", prompt: "Равновесие: " + r.eq + " (правата реакция е " + (r.ex ? "екзотермична" : "ендотермична") + "). Накъде се измества равновесието при " + cond + "?",
    choices: SHIFT.slice(), answer: ans,
    hints: ["Принцип на Льо Шателие: системата „противодейства“ на промяната.", "Топлина → към ендотермичната посока; налягане → към по-малко молове газове; добавено вещество → към изразходването му; катализатор → без промяна."],
    explanation: SHIFT[ans].charAt(0).toUpperCase() + SHIFT[ans].slice(1) + ". " + why };
});

FULL["chemistry.processes.equilibrium"] = {
  lesson: [
    { type: "text", html: "<p>При <b>обратимите</b> реакции правата и обратната реакция текат едновременно. Когато скоростите им се изравнят, настъпва <b>химично равновесие</b>: количествата на веществата вече не се менят, но реакциите не спират (равновесието е динамично).</p>" },
    { type: "text", html: "<p><b>Принцип на Льо Шателие:</b> ако променим условията, равновесието се измества така, че да намали промяната.</p><ul><li>↑ концентрация на вещество → към изразходването му;</li><li>↑ температура → към ендотермичната посока;</li><li>↑ налягане → към по-малко молове газове;</li><li>катализаторът <b>не</b> измества равновесието – само го достига по-бързо.</li></ul>" },
    { type: "example", html: "<p>N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub>, правата е екзотермична. Вляво има 4 mol газове, вдясно – 2. За повече амоняк: високо налягане, отделяне на NH<sub>3</sub>, не твърде висока температура, катализатор за скорост.</p>" },
    { type: "tip", html: "<p>Мисли за системата като за упорит човек: каквото ѝ дадеш, тя се опитва да го „изразходва“.</p>" }
  ],
  exercises: [
    C("Какво е вярно в химичното равновесие?", ["реакциите са спрели напълно и нищо не се променя вече", "скоростите на правата и обратната реакция са равни", "има само продукти", "има само изходни вещества"], 1,
      ["Равновесието е динамично.", "Количествата не се променят, но реакциите продължават. Как е възможно?"],
      "Колкото продукт се образува за секунда, толкова се и разпада. Затова количествата не се менят, макар че и двете реакции вървят. В сместа има и изходни вещества, и продукти."),
    C("2SO<sub>2</sub> + O<sub>2</sub> ⇌ 2SO<sub>3</sub>. Накъде се измества равновесието при повишаване на налягането?", ["надясно", "наляво", "не се измества"], 0,
      ["Вляво има 3 mol газове, вдясно – 2.", "Повишеното налягане „предпочита“ по-малко молове."],
      "Равновесието се измества така, че да намали промяната. По-високото налягане го тласка към страната с по-малко молове газ: вляво са 2 + 1 = 3, вдясно – 2."),
    C("Как катализаторът влияе на равновесието?", ["измества го надясно, защото ускорява само правата", "измества го наляво", "не го измества, само ускорява достигането му"], 2,
      ["Катализаторът ускорява и двете посоки еднакво.", "Ако и двете реакции станат по-бързи еднакво, коя от тях ще надделее?"],
      "Той ускорява еднакво и правата, и обратната реакция, затова никоя не надделява. Количеството на продукта в равновесие е същото, но се достига по-бързо."),
    M("N<sub>2</sub> + 3H<sub>2</sub> ⇌ 2NH<sub>3</sub> (екзотермична). Кои промени увеличават добива на амоняк? Избери всички.", ["повишаване на налягането", "отделяне на NH<sub>3</sub>", "добавяне на N<sub>2</sub>", "повишаване на температурата"], [0, 1, 2],
      ["Високата температура измества екзотермичното равновесие наляво.", "Останалите три го изместват надясно."],
      "Налягането, отделянето на амоняка и добавянето на азот изместват равновесието надясно."),
    T("Как се нарича принципът за изместване на равновесието? (име на учения)", ["Льо Шателие", "Льошателие", "Ле Шателие"],
      ["Френски химик от XIX век.", "„Льо Ш…“"],
      "Френският химик Анри Льо Шателие го формулира през XIX век: при външна промяна равновесието се измества така, че да я намали. Например при по-високо налягане – към по-малко молове газ."),
    C("Реакция с равни молове газове от двете страни. Накъде се измества равновесието при повишаване на налягането?", ["надясно", "наляво", "не се измества"], 2,
      ["Налягането действа, когато моловете газове са различни.", "Тук няма „по-малка“ страна."],
      "По-високото налягане измества равновесието към страната с по-малко молове газ. Тук двете страни са равни, например H<sub>2</sub> + I<sub>2</sub> ⇌ 2HI (2 и 2), затова никоя няма предимство.")
  ],
  generator: "chemLeChatelier"
};

/* --- степен на окисление --- */
/* [формула, елемент, степен на окисление] */
var OXS = [["H2SO4", "S", 6], ["SO2", "S", 4], ["SO3", "S", 6], ["H2S", "S", -2], ["Na2SO3", "S", 4], ["HNO3", "N", 5], ["NH3", "N", -3], ["NO2", "N", 4],
  ["NO", "N", 2], ["N2O5", "N", 5], ["NaNO3", "N", 5], ["H3PO4", "P", 5], ["P2O5", "P", 5], ["CO2", "C", 4], ["CO", "C", 2], ["CH4", "C", -4],
  ["Na2CO3", "C", 4], ["KMnO4", "Mn", 7], ["MnO2", "Mn", 4], ["Fe2O3", "Fe", 3], ["FeO", "Fe", 2], ["CuO", "Cu", 2], ["Cu2O", "Cu", 1],
  ["KClO3", "Cl", 5], ["HClO", "Cl", 1], ["NaCl", "Cl", -1], ["Al2O3", "Al", 3], ["O2", "O", 0], ["Fe", "Fe", 0], ["N2", "N", 0], ["Cl2", "Cl", 0]];
var FIXED = { H: 1, O: -2, Na: 1, K: 1, Ca: 2, Mg: 2, Al: 3 };
function oxState(f, e) {
  var c = comp(f), ks = Object.keys(c);
  if (ks.length === 1) return 0;
  var s = 0; ks.forEach(function (x) { if (x !== e) s += FIXED[x] * c[x]; });
  return -s / c[e];
}
function sgn(v) { return v > 0 ? "+" + v : v < 0 ? "−" + (-v) : "0"; }
G("chemOxState", function (rng) {
  var it = pick(rng, OXS), f = it[0], e = it[1], v = oxState(f, e), c = comp(f), others = Object.keys(c).filter(function (x) { return x !== e; });
  return num("Каква е степента на окисление на " + e + " в " + sp(f) + "? Напиши числото със знак (напр. −2 или 4).", v,
    [others.length ? "Сборът на степените на окисление в молекулата е 0. Известни: " + others.map(function (x) { return x + " " + sgn(FIXED[x]); }).join(", ") + "." : "В простите вещества степента на окисление е 0.",
      others.length ? "Сбор на известните: " + others.map(function (x) { return c[x] + " · (" + sgn(FIXED[x]) + ")"; }).join(" + ") + ". Раздели обратното число на " + c[e] + " (броя атоми " + e + ")." : sp(f) + " е просто вещество."],
    others.length ? "Сборът в молекулата е 0: " + others.map(function (x) { return c[x] + " · (" + sgn(FIXED[x]) + ")"; }).join(" + ") + " + " + (c[e] > 1 ? c[e] + " · " : "") + "x = 0. Оттук x = " + sgn(v) + " за " + e + "."
      : sp(f) + " е просто вещество: атомите са еднакви и никой не дърпа електроните по-силно. Затова степента на окисление е 0.");
});

FULL["chemistry.processes.redox"] = {
  lesson: [
    { type: "text", html: "<p><b>Степен на окисление</b> – условният заряд на атома, ако всички връзки бяха йонни. Правила: в простите вещества е 0; H е +1; O е −2; алкалните метали +1; Mg, Ca +2; Al +3; сборът в молекулата е 0.</p><p>Пример: H<sub>2</sub>SO<sub>4</sub>: 2 · (+1) + x + 4 · (−2) = 0 → x = +6.</p>" },
    { type: "text", html: "<p><b>Окислително-редукционни</b> са реакциите, при които се менят степените на окисление.</p><ul><li><b>Окисление</b> – отдаване на електрони (степента расте). Веществото е <b>редуктор</b>.</li><li><b>Редукция</b> – приемане на електрони (степента намалява). Веществото е <b>окислител</b>.</li></ul>" },
    { type: "example", html: "<p>Zn + CuSO<sub>4</sub> → ZnSO<sub>4</sub> + Cu. Zn: 0 → +2 (окислява се, редуктор). Cu: +2 → 0 (редуцира се, окислител).</p>" },
    { type: "tip", html: "<p>ОРП са навсякъде: горене, ръждясване, дишане, фотосинтеза, батерии, получаване на метали от руди.</p>" }
  ],
  exercises: [
    N("Каква е степента на окисление на сярата в H<sub>2</sub>SO<sub>4</sub>?", 6,
      ["2 · (+1) + x + 4 · (−2) = 0.", "2 + x − 8 = 0."],
      "Сборът от степените на окисление в молекулата е 0. Водородът е +1, кислородът −2: 2 · (+1) + x + 4 · (−2) = 0, тоест x − 6 = 0 и x = +6."),
    N("Каква е степента на окисление на азота в NH<sub>3</sub>? Напиши я със знак.", -3,
      ["Водородът е +1, три атома дават +3.", "x + 3 = 0."],
      "Сборът в молекулата е 0, а всеки водород е +1: x + 3 · (+1) = 0, значи x = −3. Знакът е минус, защото азотът привлича електроните по-силно от водорода."),
    C("Zn + CuSO<sub>4</sub> → ZnSO<sub>4</sub> + Cu. Кой е редукторът?", ["Zn", "Cu<sup>2+</sup>", "SO<sub>4</sub>", "няма"], 0,
      ["Редукторът отдава електрони.", "Степента на Zn се мени от 0 на +2."],
      "Zn става от 0 на +2: отдава 2 електрона, значи е редуктор и сам се окислява. Йонът Cu<sup>2+</sup> приема тези електрони и е окислител. Групата SO<sub>4</sub> не се променя."),
    C("Какво е окисление?", ["приемане на електрони", "отдаване на електрони", "приемане на протони", "загряване"], 1,
      ["При окисление степента на окисление расте.", "Расте, когато атомът губи отрицателни частици."],
      "Електронът е отрицателен, затова който го губи, повишава степента си на окисление: Zn − 2e<sup>−</sup> → Zn<sup>2+</sup>. Приемането на електрони е обратният процес – редукция."),
    M("Кои реакции са окислително-редукционни? Избери всички.", ["2Mg + O<sub>2</sub> → 2MgO", "NaOH + HCl → NaCl + H<sub>2</sub>O", "Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + Cu", "CaCO<sub>3</sub> → CaO + CO<sub>2</sub>"], [0, 2],
      ["Търси промяна на степента на окисление.", "Има ли просто вещество сред реагентите или продуктите?"],
      "ОРП са горенето на магнезия и заместването на медта с желязо. Неутрализацията и разлагането на CaCO<sub>3</sub> не са."),
    N("Каква е степента на окисление на мангана в KMnO<sub>4</sub>?", 7,
      ["K е +1, O е −2.", "1 + x − 8 = 0."],
      "K е +1, а четирите атома O дават 4 · (−2) = −8. Сборът е 0: 1 + x − 8 = 0, откъдето x = +7. Това е най-високата степен на мангана, затова KMnO<sub>4</sub> е силен окислител.")
  ],
  generator: "chemOxState"
};

  /* ===== full-g9b.js ===== */
/* ---------- 9. клас: разтвори и електролити ---------- */

/* разтворимост в g на 100 g вода (закръглени стойности от учебните таблици) */
var SOLU = [["KNO3", "калиев нитрат", 20, 32], ["KNO3", "калиев нитрат", 60, 110], ["NaCl", "натриев хлорид", 20, 36], ["KCl", "калиев хлорид", 20, 34],
  ["CuSO4", "меден(II) сулфат", 20, 20], ["NH4Cl", "амониев хлорид", 20, 37]];
G("chemSolubility", function (rng) {
  var s = pick(rng, SOLU), mw = pick(rng, [50, 200, 250, 300, 400, 500]), k = rng() < 0.6 ? 0 : 1;
  var head = "Разтворимостта на " + s[1] + " (" + sp(s[0]) + ") при " + s[2] + " °C е " + s[3] + " g в 100 g вода.";
  if (k === 0) {
    var ans = round(s[3] * mw / 100, 2);
    return num(head + " Колко грама най-много ще се разтворят в " + mw + " g вода при тази температура?", ans,
      ["Разтворимостта е за 100 g вода. Използвай пропорция.", "100 g вода – " + s[3] + " g; " + mw + " g вода – x g. x = " + s[3] + " · " + mw + " : 100."],
      "x = " + s[3] + " · " + mw + " : 100 = " + fmt(ans) + " g. Тогава разтворът е наситен.", "g", 0.05);
  }
  var max = s[3] * mw / 100, put = pick(rng, [round(max * 0.5, 1), round(max * 0.8, 1), round(max * 1.2, 1), round(max * 1.5, 1)]);
  var sat = put > max;
  return { type: "choice", prompt: head + " В " + mw + " g вода при " + s[2] + " °C слагаш " + fmt(put) + " g от солта и разбъркваш дълго. Какво ще видиш?",
    choices: ["всичко се разтваря – разтворът е ненаситен", "част от солта остава неразтворена – разтворът е наситен"], answer: sat ? 1 : 0,
    hints: ["Пресметни колко най-много се разтваря в " + mw + " g вода.", "Максимумът е " + s[3] + " · " + mw + " : 100 = " + fmt(round(max, 2)) + " g. Сравни с " + fmt(put) + " g."],
    explanation: "Могат да се разтворят най-много " + fmt(round(max, 2)) + " g. " + (sat ? "Сложени са повече – остава утайка, разтворът е наситен." : "Сложени са по-малко – всичко се разтваря.") };
});

FULL["chemistry.solutions.solubility"] = {
  lesson: [
    { type: "text", html: "<p><b>Разтворимост</b> – колко грама вещество най-много се разтварят в 100 g вода при дадена температура. Разтвор, в който повече не се разтваря, е <b>наситен</b>; ако още може – <b>ненаситен</b>.</p>" },
    { type: "text", html: "<ul><li>Разтворимостта на повечето <b>твърди</b> вещества <b>расте</b> с температурата (KNO<sub>3</sub>: 32 g при 20 °C, 110 g при 60 °C). При NaCl почти не се мени.</li><li>Разтворимостта на <b>газовете намалява</b> при нагряване и <b>расте</b> с налягането. Затова газираната напитка „пуска“ газ, когато я отвориш или стопли.</li><li>„Подобното разтваря подобно“: полярната вода разтваря соли и захар, но не и мазнини.</li></ul>" },
    { type: "example", html: "<p>Разтворимостта на NaCl при 20 °C е 36 g. В 250 g вода се разтварят най-много 36 · 250 : 100 = 90 g сол.</p>" },
    { type: "tip", html: "<p>Рибите се задушават в прегрята вода, защото в топла вода има по-малко разтворен кислород.</p>" }
  ],
  exercises: [
    N("Разтворимостта на NaCl при 20 °C е 36 g в 100 g вода. Колко грама най-много се разтварят в 50 g вода?", 18,
      ["Водата е два пъти по-малко.", "36 : 2 = ?"],
      "36 · 50 : 100 = 18 g.", "g"),
    C("Как се мени разтворимостта на газовете при нагряване?", ["расте", "намалява", "не се мени"], 1,
      ["Помисли какво става, когато стоплиш газирана вода.", "Газът излиза от разтвора."],
      "При нагряване частиците на газа се движат по-бързо и излизат от водата. Затова топлата газирана вода изветрява, а рибите страдат в прегрята вода. При повечето твърди вещества е обратното."),
    C("В разтвор вече не може да се разтвори повече сол. Той е:", ["ненаситен", "наситен", "разреден", "неутрален"], 1,
      ["Достигнат е максимумът.", "Така наричаме и човек след голям обяд."],
      "Достигната е разтворимостта – най-голямото количество за 100 g вода при тази температура. Още сол би паднала на дъното. „Разреден“ значи с малко разтворено вещество."),
    M("Кои вещества се разтварят добре във вода? Избери всички.", ["готварска сол", "захар", "олио", "бензин"], [0, 1],
      ["Водата е полярна.", "Мазнините и бензинът са неполярни."],
      "Водата е полярна и разтваря добре вещества от йони (солта) и с полярни молекули (захарта). Молекулите на олиото и бензина са неполярни, затова не се смесват с нея. Изплуват отгоре, защото плътността им е по-малка."),
    T("Как се нарича разтвор, в който още може да се разтвори вещество? (1 дума)", ["ненаситен"],
      ["Обратното на „наситен“.", "„не…“"],
      "В него има по-малко вещество от разтворимостта. Пример: разтворимостта на NaCl при 20 °C е 36 g, затова 20 g сол в 100 g вода дават такъв разтвор – има място за още 16 g."),
    C("Защо газираната напитка шупва, когато отвориш бутилката?", ["налягането пада и разтвореният CO<sub>2</sub> излиза", "температурата пада", "влиза въздух", "захарта се разлага"], 0,
      ["Газът е разтворен под налягане.", "При по-ниско налягане разтворимостта на газа намалява."],
      "В затворената бутилка газът е под налягане и повече CO<sub>2</sub> стои разтворен. При отваряне налягането пада, разтворимостта намалява и излишъкът излиза на мехурчета.")
  ],
  generator: "chemSolubility"
};

/* --- молна концентрация: c = n : V --- */
var MOLAR_F = ["NaOH", "NaCl", "KOH", "HCl", "H2SO4", "KNO3", "CuSO4", "Na2CO3", "C6H12O6", "KCl"];
G("chemMolarity", function (rng) {
  var f = pick(rng, MOLAR_F), M = mr(f), c = pick(rng, [0.1, 0.2, 0.25, 0.5, 1, 2]), Vml = pick(rng, [100, 200, 250, 500, 1000, 2000]);
  var V = Vml / 1000, nn = round(c * V, 4), m = round(nn * M, 3), k = ri(rng, 0, 2), mh = "M(" + sp(f) + ") = " + mrSum(f) + " = " + fmt(M) + " g/mol.";
  if (k === 0) return num("В " + Vml + " ml разтвор има " + fmt(nn) + " mol " + sp(f) + ". Каква е молната концентрация в mol/l?", c,
    ["c = n : V, като V е в литри.", Vml + " ml = " + fmt(V) + " l. c = " + fmt(nn) + " : " + fmt(V) + "."],
    "c = " + fmt(nn) + " : " + fmt(V) + " = " + fmt(c) + " mol/l.", "mol/l", 0.005);
  if (k === 1) return num("В " + Vml + " ml разтвор са разтворени " + fmt(m) + " g " + sp(f) + ". Каква е молната концентрация в mol/l? " + arList([f]) + ".", c,
    ["Първо n = m : M, после c = n : V (V в литри).", mh + " n = " + fmt(nn) + " mol; V = " + fmt(V) + " l."],
    mh + " n = " + fmt(m) + " : " + fmt(M) + " = " + fmt(nn) + " mol; c = " + fmt(nn) + " : " + fmt(V) + " = " + fmt(c) + " mol/l.", "mol/l", 0.005);
  return num("Колко грама " + sp(f) + " са нужни за " + Vml + " ml разтвор с концентрация " + fmt(c) + " mol/l? " + arList([f]) + ".", m,
    ["n = c · V (V в литри), после m = n · M.", "n = " + fmt(c) + " · " + fmt(V) + " = " + fmt(nn) + " mol. " + mh],
    "n = " + fmt(nn) + " mol; m = " + fmt(nn) + " · " + fmt(M) + (Math.abs(nn * M - m) > 1e-9 ? " ≈ " : " = ") + fmt(m) + " g.", "g", 0.05);
});

FULL["chemistry.solutions.molarity"] = {
  lesson: [
    { type: "text", html: "<p><b>Молна концентрация</b> c – колко мола вещество има в 1 литър разтвор:</p><p><b>c = n : V</b>, мерна единица mol/l (пише се и M).</p><p>Обемът V е <b>в литри</b>: 250 ml = 0,25 l.</p>" },
    { type: "example", html: "<p>4 g NaOH в 500 ml разтвор. M(NaOH) = 40 g/mol → n = 4 : 40 = 0,1 mol. c = 0,1 : 0,5 = 0,2 mol/l.</p>" },
    { type: "text", html: "<p>Обратно: за 200 ml разтвор с c = 0,5 mol/l трябват n = 0,5 · 0,2 = 0,1 mol вещество.</p>" },
    { type: "tip", html: "<p>Не бъркай с масовата част w (в %): тя сравнява маси, а молната концентрация – молове с литри разтвор.</p>" }
  ],
  exercises: [
    N("В 2 l разтвор има 1 mol NaCl. Каква е молната концентрация в mol/l?", 0.5,
      ["c = n : V.", "1 : 2 = ?"],
      "Молната концентрация показва колко мола има в 1 литър разтвор: c = n : V = 1 : 2 = 0,5 mol/l. Ако разделиш обратно, 2 : 1, намираш колко литра се падат на 1 mol.", "mol/l"),
    N("Колко мола HCl има в 500 ml разтвор с c = 2 mol/l?", 1,
      ["n = c · V; V = 0,5 l.", "2 · 0,5 = ?"],
      "От c = n : V следва n = c · V. Обемът трябва да е в литри: 500 ml = 0,5 l. Тогава n = 2 · 0,5 = 1 mol. Ако оставиш 500, получаваш 1000 mol – невъзможно много.", "mol"),
    N("В 250 ml разтвор има 0,05 mol KOH. Каква е молната концентрация в mol/l?", 0.2,
      ["Превърни 250 ml в литри.", "c = 0,05 : 0,25."],
      "Концентрацията е в mol на литър, затова 250 ml = 0,25 l. После c = n : V = 0,05 : 0,25 = 0,2 mol/l. Провери: 4 пъти по 250 ml е 1 l, а 4 · 0,05 = 0,2 mol.", "mol/l"),
    C("Какво значи „разтвор на NaOH с c = 1 mol/l“?", ["в 1 l вода има 1 g NaOH", "в 1 l разтвор има 1 mol NaOH", "1 mol NaOH в 1 kg вода", "1% NaOH"], 1,
      ["c = n : V, като V е обемът на разтвора.", "Мерната единица е mol на литър."],
      "Единицата mol/l се чете буквално: молове вещество в 1 литър готов разтвор. V е обемът на разтвора, а не на водата. 1 mol NaOH е 40 g, затова не е същото като 1 g или 1%."),
    N("Колко грама NaOH трябват за 100 ml разтвор с c = 1 mol/l? A<sub>r</sub>: Na = 23, O = 16, H = 1.", 4,
      ["n = 1 · 0,1 = 0,1 mol.", "M(NaOH) = 40 g/mol; m = 0,1 · 40."],
      "100 ml = 0,1 l, значи n = c · V = 1 · 0,1 = 0,1 mol. Молната маса е M = 23 + 16 + 1 = 40 g/mol, а m = n · M = 0,1 · 40 = 4 g. За цял литър биха трябвали 40 g.", "g"),
    T("В какви единици се изразява обемът във формулата c = n : V? (1 дума)", ["литри", "литър", "l", "л", "dm3"],
      ["Концентрацията е в mol/l.", "Милилитрите трябва да се превърнат в …"],
      "Концентрацията е в mol/l – молове за един литър разтвор. Затова 250 ml първо се делят на 1000: 0,25 l. Ако оставиш милилитри, резултатът ще е 1000 пъти по-малък.")
  ],
  generator: "chemMolarity"
};

/* --- електролитна дисоциация: брой йони --- */
var DIS = [["NaCl", "Na", 1, "Cl", 1], ["K2SO4", "K", 2, "SO4", 1], ["CaCl2", "Ca", 1, "Cl", 2], ["Al2(SO4)3", "Al", 2, "SO4", 3], ["Na3PO4", "Na", 3, "PO4", 1],
  ["MgCl2", "Mg", 1, "Cl", 2], ["Fe(NO3)3", "Fe", 1, "NO3", 3], ["Na2CO3", "Na", 2, "CO3", 1], ["KNO3", "K", 1, "NO3", 1], ["AlCl3", "Al", 1, "Cl", 3],
  ["Ba(OH)2", "Ba", 1, "OH", 2], ["NaOH", "Na", 1, "OH", 1], ["CuSO4", "Cu", 1, "SO4", 1], ["Fe2(SO4)3", "Fe", 2, "SO4", 3]];
// Заряд на аниона; зарядът на катиона се смята от формулата (електронеутралност).
var DIS_Q = { Cl: 1, SO4: 2, PO4: 3, NO3: 1, CO3: 2, OH: 1 };
function ionQ(q, sign) { return "<sup>" + (q > 1 ? q : "") + sign + "</sup>"; }
G("chemDissociation", function (rng) {
  var d = pick(rng, DIS), tot = d[2] + d[4], k = ri(rng, 0, 1);
  var qa = DIS_Q[d[3]], qc = d[4] * qa / d[2];
  var cat = d[1] + ionQ(qc, "+"), an = sp(d[3]) + ionQ(qa, "−");
  var eq = sp(d[0]) + " → " + (d[2] > 1 ? d[2] : "") + cat + " + " + (d[4] > 1 ? d[4] : "") + an;
  if (k === 0) return num("На колко йона общо се разпада една формулна единица " + sp(d[0]) + " при дисоциация във вода?", tot,
    ["Солите и основите се разпадат на катиони на метала и аниони (остатък или OH<sup>−</sup>).", "Катиони " + cat + ": " + d[2] + "; аниони " + an + ": " + d[4] + "."],
    d[2] + " + " + d[4] + " = " + tot + " йона. " + eq);
  return num("Колко аниона дава една формулна единица " + sp(d[0]) + " при дисоциация във вода?", d[4],
    ["Анионите са отрицателните йони – киселинният остатък или OH<sup>−</sup>.", "Виж индекса на групата " + sp(d[3]) + " във формулата. Ако няма индекс, той е 1."],
    sp(d[0]) + " дава " + pl(d[4], "анион", "аниона") + " " + an + ". " + eq);
});

FULL["chemistry.solutions.dissociation"] = {
  lesson: [
    { type: "text", html: "<p><b>Електролити</b> – вещества, чиито разтвори или стопилки провеждат ток: киселини, основи, соли. <b>Неелектролити</b> – захар, спирт, кислород. Във вода електролитите се разпадат на йони – <b>електролитна дисоциация</b>.</p>" },
    { type: "text", html: "<ul><li>Киселина → H<sup>+</sup> + анион на остатъка: HCl → H<sup>+</sup> + Cl<sup>−</sup></li><li>Основа → катион на метала + OH<sup>−</sup>: NaOH → Na<sup>+</sup> + OH<sup>−</sup></li><li>Сол → катиони + аниони: Al<sub>2</sub>(SO<sub>4</sub>)<sub>3</sub> → 2Al<sup>3+</sup> + 3SO<sub>4</sub><sup>2−</sup></li></ul>" },
    { type: "example", html: "<p><b>Силни</b> електролити се разпадат почти напълно (HCl, NaOH, повечето соли). <b>Слаби</b> – само отчасти (оцетна киселина, амонячна вода). Затова крушка в разтвор на HCl свети ярко, а в оцет – слабо.</p>" },
    { type: "tip", html: "<p>Киселините имат общи свойства, защото всички дават H<sup>+</sup>. Основите – защото дават OH<sup>−</sup>.</p>" }
  ],
  exercises: [
    C("Кое вещество е неелектролит?", ["NaCl", "HCl", "захар", "NaOH"], 2,
      ["Неелектролитите не се разпадат на йони.", "Кое вещество остава на цели молекули във водата?"],
      "Захарта се разтваря, но молекулите ѝ остават цели – няма йони, които да пренасят ток. NaCl, HCl и NaOH са сол, киселина и основа, а те се разпадат на йони."),
    N("На колко йона се разпада CaCl<sub>2</sub>?", 3,
      ["CaCl<sub>2</sub> → Ca<sup>2+</sup> + 2Cl<sup>−</sup>.", "1 + 2 = ?"],
      "CaCl<sub>2</sub> → Ca<sup>2+</sup> + 2Cl<sup>−</sup>: един калциев и два хлоридни йона, 1 + 2 = 3. Двата хлора не остават заедно като Cl<sub>2</sub>. Зарядите се изравняват: +2 и 2 · (−1)."),
    C("Кой йон дават всички киселини?", ["OH<sup>−</sup>", "H<sup>+</sup>", "Na<sup>+</sup>", "Cl<sup>−</sup>"], 1,
      ["Киселините започват с водород.", "Положителният йон на водорода."],
      "HCl → H<sup>+</sup> + Cl<sup>−</sup>, HNO<sub>3</sub> → H<sup>+</sup> + NO<sub>3</sub><sup>−</sup>. Остатъкът е различен, но водородният йон е общ и дава киселия вкус. OH<sup>−</sup> е общ за основите."),
    M("Кои са силни електролити? Избери всички.", ["HCl", "NaOH", "оцетна киселина", "NaCl"], [0, 1, 3],
      ["Слабите се разпадат само отчасти.", "Оцетната киселина е слаб електролит."],
      "Те се разпадат на йони почти напълно и разтворът провежда добре. Оцетната киселина се разпада само отчасти: повечето ѝ молекули остават цели и крушката свети слабо."),
    T("Как се наричат отрицателните йони? (1 дума)", ["аниони", "анион"],
      ["Положителните са катиони.", "Отиват към анода."],
      "Отрицателните частици се привличат от положителния електрод – анода, и оттам е името. Такива са Cl<sup>−</sup> и OH<sup>−</sup>. Положителните йони отиват към катода и са катиони."),
    C("Защо разтворът на NaCl провежда ток, а захарният – не?", ["в разтвора на NaCl има свободни йони", "захарта е тежка", "солта е метал", "водата провежда сама"], 0,
      ["Токът се пренася от заредени частици.", "Захарта не дава йони."],
      "NaCl се разпада на йони Na<sup>+</sup> и Cl<sup>−</sup>, които пренасят тока.")
  ],
  generator: "chemDissociation"
};

/* --- pH --- */
var PH_EX = [["стомашен сок", 1.5], ["лимонов сок", 2.4], ["оцет", 2.9], ["кока-кола", 2.5], ["кафе", 5], ["дъждовна вода", 5.6], ["мляко", 6.5],
  ["чиста вода", 7], ["кръв", 7.4], ["морска вода", 8], ["сода за хляб (разтвор)", 8.3], ["сапунена вода", 10], ["амонячна вода", 11.5], ["белина", 12.5]];
G("chemPh", function (rng) {
  if (rng() < 0.6) {
    var e = pick(rng, PH_EX), cat = e[1] < 7 ? 0 : e[1] === 7 ? 1 : 2;
    return { type: "choice", prompt: "pH на " + e[0] + " е около " + fmt(e[1]) + ". Каква е средата?", choices: ["кисела", "неутрална", "основна"], answer: cat,
      hints: ["pH под 7 – кисела среда; pH = 7 – неутрална; pH над 7 – основна.", "Сравни " + fmt(e[1]) + " със 7."],
      explanation: "pH " + fmt(e[1]) + (cat === 0 ? " е под 7 → кисела." : cat === 1 ? " = 7 → неутрална." : " е над 7 → основна.") };
  }
  var a = ri(rng, 1, 5), d = ri(rng, 1, 3), b = a + d;
  return num("Разтвор А има pH = " + a + ", разтвор Б има pH = " + b + ". Колко пъти концентрацията на H<sup>+</sup> в А е по-голяма, отколкото в Б?", Math.pow(10, d),
    ["При разлика в pH с 1 концентрацията на H<sup>+</sup> се мени 10 пъти.", "Разликата е " + d + ", значи 10 на степен " + d + "."],
    "10<sup>" + d + "</sup> = " + Math.pow(10, d) + " пъти.");
});

FULL["chemistry.solutions.ph"] = {
  lesson: [
    { type: "text", html: "<p><b>pH</b> показва колко кисел или основен е разтворът. Скалата е обикновено от 0 до 14:</p><ul><li>pH &lt; 7 – <b>кисела</b> среда (повече H<sup>+</sup>);</li><li>pH = 7 – <b>неутрална</b> (чиста вода);</li><li>pH &gt; 7 – <b>основна</b> (повече OH<sup>−</sup>).</li></ul>" },
    { type: "text", html: "<p>При разлика от 1 единица концентрацията на H<sup>+</sup> се мени <b>10 пъти</b>. Разтвор с pH 3 е 10 пъти по-кисел от разтвор с pH 4 и 100 пъти по-кисел от разтвор с pH 5.</p>" },
    { type: "example", html: "<p>Стомашен сок ≈ 1,5; лимон ≈ 2,4; кафе ≈ 5; чиста вода 7; кръв ≈ 7,4; сапунена вода ≈ 10; белина ≈ 12,5. pH се мери с универсален индикатор (цветна скала) или с pH-метър.</p>" },
    { type: "tip", html: "<p>Нормалният дъжд има pH около 5,6 (от разтворения CO<sub>2</sub>). Киселинни се наричат дъждовете с pH под 5,6.</p>" }
  ],
  exercises: [
    C("Разтвор има pH = 9. Средата е:", ["кисела", "неутрална", "основна"], 2,
      ["Сравни с 7.", "Под 7 средата е кисела. А над 7?"],
      "Скалата на pH има среда 7 – неутрален разтвор, като чистата вода. Под 7 преобладават йоните H<sup>+</sup> и средата е кисела, над 7 преобладават OH<sup>−</sup> и е основна. 9 е над 7."),
    N("Какво е pH на чиста вода при 25 °C?", 7,
      ["Тя е неутрална.", "Средата на скалата 0–14."],
      "Във водата H<sup>+</sup> и OH<sup>−</sup> са поравно, защото всяка разпадната молекула дава по един от двата. Нито един не надделява, затова средата е неутрална. Под 7 е кисела, над 7 – основна."),
    N("Колко пъти разтвор с pH 2 е по-кисел от разтвор с pH 4?", 100,
      ["Всяка единица е 10 пъти.", "Разликата е 2 → 10 · 10."],
      "Всяка единица по скалата на pH променя киселинността 10 пъти. От 2 до 4 има две единици: 10 · 10 = 100. По-кисел е разтворът с по-малкото pH."),
    M("Кои течности са кисели? Избери всички.", ["лимонов сок", "сапунена вода", "оцет", "стомашен сок"], [0, 2, 3],
      ["Киселите имат pH под 7.", "Сапунената вода е основна."],
      "И трите съдържат киселина – лимонена, оцетна, солна, затова имат повече H<sup>+</sup> и pH под 7. Сапунената вода е с pH около 10 – основна."),
    C("Под какво pH дъждът се смята за киселинен?", ["под 9", "под 7", "под 5,6", "под 1"], 2,
      ["Чистият дъжд вече е леко кисел заради CO<sub>2</sub>. Какво е неговото pH?", "Киселинен е дъждът, който е по-кисел от чистия."],
      "Чистият дъжд има pH около 5,6. Киселинен е дъждът с pH под 5,6."),
    T("С какъв индикатор се определя pH по цветна скала? (2 думи)", ["универсален индикатор", "универсален"],
      ["Той показва различни цветове за всяко pH.", "Първата дума започва с „уни…“ и значи „за всичко“."],
      "Той е смес от няколко индикатора и затова мени цвета си постепенно по цялата скала. Лакмусът показва само дали средата е кисела или основна, но не и числото.")
  ],
  generator: "chemPh"
};

FULL["chemistry.solutions.ionic-equations"] = {
  lesson: [
    { type: "text", html: "<p>Реакциите между електролити във вода са реакции между <b>йони</b>. Те протичат докрай, ако се образува:</p><ul><li><b>утайка</b> (неразтворимо вещество, ↓);</li><li><b>газ</b> (↑);</li><li><b>слаб електролит</b>, най-често вода.</li></ul>" },
    { type: "example", html: "<p>AgNO<sub>3</sub> + NaCl → AgCl↓ + NaNO<sub>3</sub><br><b>Пълно йонно:</b> Ag<sup>+</sup> + NO<sub>3</sub><sup>−</sup> + Na<sup>+</sup> + Cl<sup>−</sup> → AgCl↓ + Na<sup>+</sup> + NO<sub>3</sub><sup>−</sup><br><b>Съкратено йонно:</b> Ag<sup>+</sup> + Cl<sup>−</sup> → AgCl↓ (йоните, които не се променят, се махат).</p>" },
    { type: "text", html: "<p>Важни съкратени уравнения:</p><ul><li>H<sup>+</sup> + OH<sup>−</sup> → H<sub>2</sub>O (неутрализация)</li><li>Ba<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup> → BaSO<sub>4</sub>↓ (бяла утайка)</li><li>Cu<sup>2+</sup> + 2OH<sup>−</sup> → Cu(OH)<sub>2</sub>↓ (синя утайка)</li><li>2H<sup>+</sup> + CO<sub>3</sub><sup>2−</sup> → H<sub>2</sub>O + CO<sub>2</sub>↑</li></ul>" },
    { type: "tip", html: "<p>Ако смесиш NaCl и KNO<sub>3</sub>, нищо не става: няма утайка, газ или вода – йоните само плуват заедно.</p>" }
  ],
  exercises: [
    C("Кое е съкратеното йонно уравнение на неутрализацията NaOH + HCl?", ["Na<sup>+</sup> + Cl<sup>−</sup> → NaCl", "H<sup>+</sup> + OH<sup>−</sup> → H<sub>2</sub>O", "Na + H → NaH", "OH<sup>−</sup> + Cl<sup>−</sup> → HOCl"], 1,
      ["Na<sup>+</sup> и Cl<sup>−</sup> остават в разтвора непроменени.", "Какво ново вещество се образува?"],
      "Пълното йонно уравнение е Na<sup>+</sup> + OH<sup>−</sup> + H<sup>+</sup> + Cl<sup>−</sup> → Na<sup>+</sup> + Cl<sup>−</sup> + H<sub>2</sub>O. Na<sup>+</sup> и Cl<sup>−</sup> са еднакви от двете страни и се съкращават. Остава само това, което реагира."),
    C("Кога протича йонообменна реакция докрай?", ["когато се образува утайка, газ или вода", "винаги", "никога", "само при нагряване"], 0,
      ["Трябва йоните да „излязат“ от разтвора.", "Три признака."],
      "Утайката, газът и водата „изваждат“ йони от разтвора и те вече не могат да реагират обратно. Ако всички продукти остават разтворени йони, например NaCl и KNO<sub>3</sub>, реакция докрай няма."),
    M("При кои смеси ще има реакция? Избери всички.", ["BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub>", "NaCl + KNO<sub>3</sub>", "Na<sub>2</sub>CO<sub>3</sub> + HCl", "CuSO<sub>4</sub> + NaOH"], [0, 2, 3],
      ["Търси утайка, газ или вода.", "BaSO<sub>4</sub> и Cu(OH)<sub>2</sub> са утайки; при карбоната се отделя CO<sub>2</sub>."],
      "Реагират BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub> (утайка), Na<sub>2</sub>CO<sub>3</sub> + HCl (газ) и CuSO<sub>4</sub> + NaOH (утайка)."),
    C("Какъв цвят е утайката Cu(OH)<sub>2</sub>?", ["бяла", "синя", "кафява", "жълта"], 1,
      ["Солите на медта често са сини.", "Спомни си цвета на синкамъка."],
      "Цвета дава йонът Cu<sup>2+</sup> – син е и разтворът на синия камък CuSO<sub>4</sub>. Реакцията е Cu<sup>2+</sup> + 2OH<sup>−</sup> → Cu(OH)<sub>2</sub>↓. При желязото(III) утайката е кафява."),
    T("Напиши формулата на утайката: Ag<sup>+</sup> + Cl<sup>−</sup> → ?", fAns("AgCl"),
      ["Сребърен хлорид.", "По един йон от всеки."],
      "Зарядите са +1 и −1, затова се свързват един към един. Получава се бяла неразтворима сол – сребърен хлорид, и по нея се разпознават хлоридите."),
    N("Изравни съкратеното уравнение: Cu<sup>2+</sup> + ?OH<sup>−</sup> → Cu(OH)<sub>2</sub>. Колко е коефициентът пред OH<sup>−</sup>?", 2,
      ["Зарядът на медния йон е 2+.", "В Cu(OH)<sub>2</sub> има 2 групи OH."],
      "Зарядите трябва да се изравнят: един йон Cu<sup>2+</sup> е с +2, а всеки OH<sup>−</sup> е с −1, затова трябват 2. Същото показва и индексът 2 след скобата в Cu(OH)<sub>2</sub>."),
    C("Какъв цвят е утайката BaSO<sub>4</sub>?", ["синя", "бяла", "кафява", "червена"], 1,
      ["Тя доказва сулфатен йон.", "Цветът е като на мляко."],
      "Ba<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup> → BaSO<sub>4</sub>↓. Няма цветен йон, затова утайката е бяла. Тя не се разтваря и в киселини и по нея се доказват сулфатите. Синя е утайката на медта – Cu(OH)<sub>2</sub>."),
    C("Кое е съкратеното йонно уравнение на BaCl<sub>2</sub> + Na<sub>2</sub>SO<sub>4</sub>?", ["Na<sup>+</sup> + Cl<sup>−</sup> → NaCl", "Ba + S → BaS", "Ba<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup> → BaSO<sub>4</sub>↓", "2Na<sup>+</sup> + SO<sub>4</sub><sup>2−</sup> → Na<sub>2</sub>SO<sub>4</sub>"], 2,
      ["Махни йоните, които не се променят.", "Коя е утайката?"],
      "Ba<sup>2+</sup> + SO<sub>4</sub><sup>2−</sup> → BaSO<sub>4</sub>↓. Na<sup>+</sup> и Cl<sup>−</sup> остават в разтвора."),
    C("Защо при смесване на разтвори на NaCl и KNO<sub>3</sub> няма реакция?", ["солите са твърде слаби", "трябва катализатор", "реакцията е много бърза", "не се образува утайка, газ или вода"], 3,
      ["Спомни си кога йонообменната реакция върви докрай.", "NaNO<sub>3</sub> и KCl са разтворими."],
      "Не се образува утайка, газ или вода – йоните остават в разтвора."),
    C("Какъв газ се отделя при Na<sub>2</sub>CO<sub>3</sub> + 2HCl?", ["CO<sub>2</sub>", "H<sub>2</sub>", "Cl<sub>2</sub>", "O<sub>2</sub>"], 0,
      ["2H<sup>+</sup> + CO<sub>3</sub><sup>2−</sup> → H<sub>2</sub>O + ?", "Карбонатите с киселини „кипят“."],
      "Йоните H<sup>+</sup> от киселината се свързват с CO<sub>3</sub><sup>2−</sup>: 2H<sup>+</sup> + CO<sub>3</sub><sup>2−</sup> → H<sub>2</sub>O + CO<sub>2</sub>↑. Водород се отделя, когато киселината реагира с метал, а тук тя реагира с карбонат.")
  ]
};

/* ---------- 9. клас: въглеводороди ---------- */

var ALK_N = ["", "метан", "етан", "пропан", "бутан", "пентан", "хексан", "хептан", "октан", "нонан", "декан"];
var HC_T = ["алкан", "алкен", "алкин"];
function hcH(t, c) { return t === 0 ? 2 * c + 2 : t === 1 ? 2 * c : 2 * c - 2; }
function hcF(t, c) { return "C" + (c > 1 ? c : "") + "H" + hcH(t, c); }
G("chemHydrocarbon", function (rng) {
  var k = ri(rng, 0, 2), t = ri(rng, 0, 2), c = ri(rng, t === 0 ? 1 : 2, 8);
  var gen = "Алкани C<sub>n</sub>H<sub>2n+2</sub> (само единични връзки), алкени C<sub>n</sub>H<sub>2n</sub> (една двойна), алкини C<sub>n</sub>H<sub>2n−2</sub> (една тройна).";
  if (k === 0) {
    return num("Колко атома водород има " + HC_T[t] + "ът с " + pl(c, "въглероден атом", "въглеродни атома") + "?", hcH(t, c),
      [gen, "n = " + c + ". " + ["2n + 2", "2n", "2n − 2"][t] + " = ?"],
      "Формулата е " + sp(hcF(t, c)) + " – " + hcH(t, c) + " атома водород.");
  }
  if (k === 1) {
    return { type: "choice", prompt: "Към кой клас е въглеводородът " + sp(hcF(t, c)) + " (с отворена верига)?", choices: HC_T.slice(), answer: t,
      hints: [gen, "Тук n = " + c + ". Сравни броя на H с 2n + 2 = " + (2 * c + 2) + "."],
      explanation: sp(hcF(t, c)) + " отговаря на C<sub>n</sub>H<sub>" + ["2n+2", "2n", "2n−2"][t] + "</sub> → " + HC_T[t] + "." };
  }
  var cc_ = ri(rng, 1, 10), wrong = [cc_ - 1, cc_ + 1, cc_ + 2, cc_ - 2].filter(function (x) { return x >= 1 && x <= 10; }).map(function (x) { return ALK_N[x]; });
  return choiceEx(rng, "Как се казва алканът " + sp(hcF(0, cc_)) + "?", ALK_N[cc_], wrong,
    ["Първите четири имат собствени имена: метан, етан, пропан, бутан. После – по гръцките числа + „-ан“: пент- (5), хекс- (6), хепт- (7), окт- (8), нон- (9), дек- (10).",
      "Броят на въглеродните атоми е " + cc_ + "."],
    sp(hcF(0, cc_)) + " е " + ALK_N[cc_] + ".");
});

FULL["chemistry.organic.intro"] = {
  lesson: [
    { type: "text", html: "<p><b>Органичните съединения</b> са съединения на въглерода (без CO, CO<sub>2</sub>, карбонатите). Те са милиони, защото въглеродните атоми се свързват във <b>вериги и пръстени</b>. В тях въглеродът е <b>четиривалентен</b>.</p>" },
    { type: "text", html: "<ul><li><b>Структурна формула</b> – показва реда на свързване: CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>3</sub>.</li><li><b>Изомери</b> – еднаква молекулна формула, различен строеж: бутан и изобутан (C<sub>4</sub>H<sub>10</sub>).</li><li><b>Хомоложен ред</b> – съседните членове се различават с група CH<sub>2</sub>.</li></ul>" },
    { type: "example", html: "<p>През 1828 г. Фридрих Вьолер получава органичното вещество урея от неорганично. Така се доказва, че органичните вещества не се правят само в живите организми.</p>" },
    { type: "tip", html: "<p>Органичните вещества обикновено горят, топят се лесно и връзките в тях са ковалентни.</p>" }
  ],
  exercises: [
    N("Каква е валентността на въглерода в органичните съединения? Напиши я с цифра.", 4,
      ["Въглеродът е в IV A група.", "Броят на връзките му е равен на номера на групата."],
      "Въглеродът има 4 външни електрона и образува 4 връзки – една двойна се брои за две. Провери: в CH<sub>4</sub> са четири единични, а в CH<sub>2</sub>=CH<sub>2</sub> за всеки C са 2 + 1 + 1."),
    C("Какво са изомерите?", ["вещества с еднаква молекулна формула и различен строеж", "еднакви вещества", "вещества с различна маса", "смеси"], 0,
      ["Бутанът и изобутанът са изомери: и двата са C<sub>4</sub>H<sub>10</sub>.", "Сравни ги: кое им е общо и по какво се различават?"],
      "Атомите са едни и същи, но са свързани в различен ред. Бутанът и изобутанът са C<sub>4</sub>H<sub>10</sub>: единият е с права верига, другият – с разклонена. Молната им маса е еднаква."),
    C("С каква група се различават съседните членове на хомоложен ред?", ["CH", "CH<sub>2</sub>", "CH<sub>3</sub>", "OH"], 1,
      ["Метан CH<sub>4</sub>, етан C<sub>2</sub>H<sub>6</sub> – каква е разликата?", "C<sub>2</sub>H<sub>6</sub> − CH<sub>4</sub>."],
      "Извади две съседни формули: C<sub>2</sub>H<sub>6</sub> − CH<sub>4</sub> = CH<sub>2</sub>. Същото е и C<sub>3</sub>H<sub>8</sub> − C<sub>2</sub>H<sub>6</sub>. Затова всеки следващ член е с 14 g/mol по-тежък."),
    M("Кои вещества са органични? Избери всички.", ["CH<sub>4</sub>", "C<sub>2</sub>H<sub>5</sub>OH", "CO<sub>2</sub>", "C<sub>6</sub>H<sub>12</sub>O<sub>6</sub>", "CaCO<sub>3</sub>"], [0, 1, 3],
      ["CO<sub>2</sub> и карбонатите се изучават в неорганичната химия.", "Три от тях са органични."],
      "И петте съдържат въглерод, но това не стига. Метанът, етанолът и глюкозата имат въглерод, свързан с водород. CO<sub>2</sub> и карбонатите като CaCO<sub>3</sub> се отнасят към неорганичните вещества."),
    T("Как се нарича формулата, която показва реда на свързване на атомите? (1–2 думи)", ["структурна", "структурна формула"],
      ["Тя показва как са изградени молекулите, т.е. тяхното устройство.", "„Струк… формула“"],
      "Молекулната C<sub>4</sub>H<sub>10</sub> казва само колко атома има. Структурната показва кой с кой е свързан, например CH<sub>3</sub>–CH<sub>2</sub>–CH<sub>2</sub>–CH<sub>3</sub>, и така различава бутана от неговия изомер изобутан."),
    C("Защо органичните съединения са толкова много?", ["въглеродът образува вериги и пръстени", "въглеродът е метал", "те са смеси", "те са йонни"], 0,
      ["Въглеродните атоми се свързват помежду си.", "Веригите могат да са дълги и разклонени."],
      "Въглеродните атоми образуват вериги и пръстени с различна дължина и форма.")
  ],
  generator: "chemHydrocarbon"
};

/* --- горене на алкани: изравняване --- */
G("chemCombustion", function (rng) {
  var c = ri(rng, 1, 6), h = 2 * c + 2, a = 1, b2 = 2 * c + h / 2;     // b2 = 2 · коеф. на O2 при a = 1
  if (b2 % 2) a = 2;
  var A = a, B = a * b2 / 2, Cc = a * c, D = a * h / 2, f = hcF(0, c);
  var eq = (A > 1 ? A : "") + sp(f) + " + " + (B > 1 ? B : "") + "O<sub>2</sub> → " + (Cc > 1 ? Cc : "") + "CO<sub>2</sub> + " + (D > 1 ? D : "") + "H<sub>2</sub>O";
  var ask = pick(rng, [["O<sub>2</sub>", B], ["CO<sub>2</sub>", Cc], ["H<sub>2</sub>O", D]]);
  return num("Изравни с най-малките цели коефициенти горенето на " + ALK_N[c] + ": " + sp(f) + " + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред " + ask[0] + "?", ask[1],
    ["Първо въглерода (→ CO<sub>2</sub>), после водорода (→ H<sub>2</sub>O), накрая кислорода. Ако за O<sub>2</sub> излиза половинка, умножи всичко по 2.",
      "При 1 молекула " + sp(f) + ": " + c + "CO<sub>2</sub> и " + (h / 2) + "H<sub>2</sub>O; атомите O вдясно са " + b2 + "."],
    eq + ".");
});

FULL["chemistry.organic.alkanes"] = {
  lesson: [
    { type: "text", html: "<p><b>Алканите</b> (наситени въглеводороди) имат само <b>единични</b> връзки. Обща формула <b>C<sub>n</sub>H<sub>2n+2</sub></b>. Първите десет: метан, етан, пропан, бутан, пентан, хексан, хептан, октан, нонан, декан.</p>" },
    { type: "text", html: "<ul><li><b>Горене</b>: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O (отделя много топлина).</li><li><b>Заместване</b> с халоген на светлина: CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl.</li><li>Не реагират с бромна вода – тя не се обезцветява.</li></ul>" },
    { type: "example", html: "<p>Природният газ е главно метан. Газът в бутилките е смес от пропан и бутан. Бензинът съдържа алкани с 5–10 въглеродни атома.</p>" },
    { type: "tip", html: "<p>Колкото по-дълга е веригата, толкова по-високи са температурите на топене и кипене: метанът е газ, октанът – течност, парафинът – твърд.</p>" }
  ],
  exercises: [
    T("Напиши формулата на пропана.", fAns("C3H8"),
      ["Пропанът има 3 въглеродни атома.", "Общата формула е C<sub>n</sub>H<sub>2n+2</sub>. Водородните атоми са 2 · 3 + 2."],
      "„Проп-“ значи 3 въглеродни атома, а „-ан“ – алкан, C<sub>n</sub>H<sub>2n+2</sub>. Водородите са 2 · 3 + 2 = 8, т.е. C<sub>3</sub>H<sub>8</sub>. Пиши C3H8."),
    N("Изравни: CH<sub>4</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред O<sub>2</sub>?", 2,
      ["CH<sub>4</sub> дава 1CO<sub>2</sub> и 2H<sub>2</sub>O.", "Кислородът вдясно: 2 + 2 атома. Във всяка молекула O<sub>2</sub> има по 2."],
      "Един атом C дава 1CO<sub>2</sub>, четирите H дават 2H<sub>2</sub>O. Вдясно кислородът е 2 + 2 = 4 атома, а в молекулата O<sub>2</sub> са по 2: 4 : 2 = 2."),
    C("Каква реакция е CH<sub>4</sub> + Cl<sub>2</sub> → CH<sub>3</sub>Cl + HCl?", ["присъединяване", "заместване", "полимеризация", "неутрализация"], 1,
      ["Атом Cl заема мястото на атом H.", "Нищо не се „добавя“ към двойна връзка."],
      "Един атом H излиза от метана и на негово място идва Cl, а H и другият Cl дават HCl. Присъединяване не може да има: в метана няма двойна връзка, която да се отвори."),
    C("Кой газ е главната част на природния газ?", ["пропан", "метан", "етилен", "водород"], 1,
      ["Най-простият въглеводород.", "CH<sub>4</sub>."],
      "Метанът CH<sub>4</sub> е най-лекият въглеводород и се натрупва като газ под земята. Пропанът е в газа за бутилки, а етиленът и водородът се произвеждат в заводи."),
    M("Кои вещества са алкани? Избери всички.", ["C<sub>2</sub>H<sub>6</sub>", "C<sub>2</sub>H<sub>4</sub>", "C<sub>5</sub>H<sub>12</sub>", "C<sub>8</sub>H<sub>18</sub>"], [0, 2, 3],
      ["Провери: H = 2n + 2.", "C<sub>2</sub>H<sub>4</sub> има 4, а не 6 водорода."],
      "Провери H = 2n + 2: 2 · 2 + 2 = 6, 2 · 5 + 2 = 12, 2 · 8 + 2 = 18. При C<sub>2</sub>H<sub>4</sub> водородите са 2n = 4 – това е алкен с двойна връзка."),
    C("Обезцветява ли метанът бромната вода?", ["да", "не"], 1,
      ["Бромна вода се обезцветява от вещества с двойна или тройна връзка.", "Алканите имат само единични връзки."],
      "Бромната вода се обезцветява, когато бромът се присъедини към двойна или тройна връзка. В метана CH<sub>4</sub> има само единични връзки и няма къде да се присъедини бром.")
  ],
  generator: "chemCombustion"
};

FULL["chemistry.organic.alkenes"] = {
  lesson: [
    { type: "text", html: "<p><b>Алкените</b> имат една <b>двойна връзка</b> C=C. Обща формула <b>C<sub>n</sub>H<sub>2n</sub></b>. Най-простият е етен (етилен) CH<sub>2</sub>=CH<sub>2</sub>. Те са <b>ненаситени</b> въглеводороди.</p>" },
    { type: "text", html: "<p>Характерни са реакциите на <b>присъединяване</b> – двойната връзка се „отваря“:</p><ul><li>CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub> → CH<sub>3</sub>–CH<sub>3</sub></li><li>CH<sub>2</sub>=CH<sub>2</sub> + Br<sub>2</sub> → CH<sub>2</sub>Br–CH<sub>2</sub>Br (бромната вода се обезцветява)</li><li>CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O → CH<sub>3</sub>–CH<sub>2</sub>OH (етанол)</li><li><b>Полимеризация</b>: n CH<sub>2</sub>=CH<sub>2</sub> → (–CH<sub>2</sub>–CH<sub>2</sub>–)<sub>n</sub> (полиетилен)</li></ul>" },
    { type: "example", html: "<p>Етиленът ускорява узряването на плодовете. Банан в торба със зелени домати ги кара да узреят по-бързо.</p>" },
    { type: "tip", html: "<p>Бромната вода (жълтокафява) различава ненаситени от наситени въглеводороди: с алкен се обезцветява, с алкан – не.</p>" }
  ],
  exercises: [
    C("Каква е общата формула на алкените?", ["C<sub>n</sub>H<sub>2n+2</sub>", "C<sub>n</sub>H<sub>2n</sub>", "C<sub>n</sub>H<sub>2n−2</sub>", "C<sub>n</sub>H<sub>n</sub>"], 1,
      ["Двойната връзка „отнема“ 2 водорода от алкана.", "Етен: C<sub>2</sub>H<sub>4</sub>."],
      "За двойната връзка два съседни въглеродни атома губят по един водород: 2n + 2 − 2 = 2n. Провери с етена: n = 2, C<sub>2</sub>H<sub>4</sub>. C<sub>n</sub>H<sub>2n+2</sub> е за алканите, а C<sub>n</sub>H<sub>2n−2</sub> – за алкините."),
    C("Какво става с бромната вода, ако през нея се пусне етен?", ["обезцветява се", "почервенява", "нищо", "помътнява"], 0,
      ["Бромът се присъединява към двойната връзка.", "Бромната вода е жълтокафява заради свободния бром. А ако той вече е свързан?"],
      "CH<sub>2</sub>=CH<sub>2</sub> + Br<sub>2</sub> → CH<sub>2</sub>Br–CH<sub>2</sub>Br. Жълтокафявият цвят идва от свободния бром, а той се присъединява и изчезва от разтвора. Алканите не правят това."),
    T("Какво вещество се получава при присъединяване на вода към етен? (1 дума)", ["етанол", "етилов алкохол", "C2H5OH", "спирт"],
      ["Получава се алкохол.", "Има 2 въглеродни атома."],
      "CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>O → CH<sub>3</sub>–CH<sub>2</sub>OH. Двойната връзка се отваря: единият въглерод приема H, а другият – OH. Затова продуктът е алкохол с 2 въглеродни атома."),
    C("Какъв полимер се получава от етена?", ["поливинилхлорид", "полиетилен", "полистирен", "найлон"], 1,
      ["Името е „поли-“ + името на мономера.", "Мономерът е етилен."],
      "Двойните връзки се отварят и молекулите се свързват във верига: n CH<sub>2</sub>=CH<sub>2</sub> → (–CH<sub>2</sub>–CH<sub>2</sub>–)<sub>n</sub>. Името е „поли“ (много) + етилен. Поливинилхлоридът съдържа и хлор."),
    M("Кои реакции са характерни за алкените? Избери всички.", ["присъединяване", "полимеризация", "горене", "неутрализация"], [0, 1, 2],
      ["Неутрализацията е между киселина и основа.", "Алкените горят като всички въглеводороди."],
      "Двойната връзка може да се отвори – така алкенът присъединява атоми или се свързва в дълга верига. Горят всички въглеводороди. Неутрализацията е между киселина и основа, а алкенът не е нито едно от двете."),
    N("Колко атома водород има бутенът C<sub>4</sub>H<sub>x</sub> (един от алкените)?", 8,
      ["C<sub>n</sub>H<sub>2n</sub>, n = 4.", "2 · 4 = ?"],
      "Алкените имат една двойна връзка и обща формула C<sub>n</sub>H<sub>2n</sub>. При n = 4 водородът е 2 · 4 = 8. Бутанът без двойна връзка има с 2 повече: C<sub>4</sub>H<sub>10</sub>."),
    T("Какво е другото име на етена? (1 дума)", ["етилен"],
      ["Използва се за узряване на плодове.", "От него е полиетиленът."],
      "„Етилен“ е старото име и е останало в думата „полиетилен“ – пластмасата от много свързани молекули етен. Не го бъркай с „ацетилен“, старото име на етина."),
    N("Колко атома водород има в молекулата на пропена C<sub>3</sub>H<sub>x</sub> (алкен)?", 6,
      ["Общата формула на алкените е C<sub>n</sub>H<sub>2n</sub>.", "n = 3."],
      "Пропенът е алкен, а общата им формула е C<sub>n</sub>H<sub>2n</sub>: при n = 3 водородът е 2 · 3 = 6. С 8 атома водород е пропанът C<sub>3</sub>H<sub>8</sub>, който няма двойна връзка."),
    C("Какво се получава при CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub>?", ["етин", "етан", "етанол", "полиетилен"], 1,
      ["Двойната връзка се отваря и се присъединяват два атома H.", "Получава се наситен въглеводород."],
      "Двойната връзка се отваря и всеки въглерод приема по един атом H: CH<sub>2</sub>=CH<sub>2</sub> + H<sub>2</sub> → CH<sub>3</sub>–CH<sub>3</sub>. Остава единична връзка – етан. Етанол се получава, ако се присъедини вода."),
    C("Защо алкените се наричат ненаситени?", ["нямат водород", "не горят", "имат двойна връзка и могат да присъединяват още атоми", "разтварят се във вода"], 2,
      ["„Наситен“ значи, че няма място за още атоми.", "Какво има в алкена, което липсва в алкана?"],
      "При „наситените“ алкани всеки въглерод вече има 4 единични връзки и няма място. При алкените двойната връзка се отваря и приема още атоми, например H<sub>2</sub> или Br<sub>2</sub>. Горят и двата вида.")
  ]
};

FULL["chemistry.organic.alkynes"] = {
  lesson: [
    { type: "text", html: "<p><b>Алкините</b> имат една <b>тройна връзка</b> C≡C. Обща формула <b>C<sub>n</sub>H<sub>2n−2</sub></b>. Най-простият е етин (ацетилен) HC≡CH, C<sub>2</sub>H<sub>2</sub>.</p>" },
    { type: "text", html: "<ul><li>Получаване: CaC<sub>2</sub> + 2H<sub>2</sub>O → C<sub>2</sub>H<sub>2</sub>↑ + Ca(OH)<sub>2</sub> (калциев карбид и вода).</li><li>Присъединяване (на два етапа): обезцветява бромната вода.</li><li>Горене с много горещ пламък (около 3000 °C): 2C<sub>2</sub>H<sub>2</sub> + 5O<sub>2</sub> → 4CO<sub>2</sub> + 2H<sub>2</sub>O – за заваряване и рязане на метали.</li></ul>" },
    { type: "example", html: "<p>Към тройната връзка могат да се присъединят две молекули бром: C<sub>2</sub>H<sub>2</sub> + 2Br<sub>2</sub> → C<sub>2</sub>H<sub>2</sub>Br<sub>4</sub>.</p>" },
    { type: "tip", html: "<p>Сравни: алкан – единична, алкен – двойна, алкин – тройна връзка. С всяка следваща молекулата има 2 водорода по-малко.</p>" }
  ],
  exercises: [
    C("Каква връзка има в молекулата на ацетилена?", ["единична", "двойна", "тройна", "йонна"], 2,
      ["Ацетиленът е алкин.", "HC≡CH."],
      "HC≡CH: всеки въглерод е свързан с един водород, а валентността му е 4. Остават 4 − 1 = 3 връзки към другия въглерод. Двойна връзка има етиленът, а само единични – етанът."),
    T("Напиши молекулната формула на етина (ацетилена).", fAns("C2H2"),
      ["C<sub>n</sub>H<sub>2n−2</sub>, n = 2.", "Водородните атоми са 2 · 2 − 2."],
      "Етинът е алкин, C<sub>n</sub>H<sub>2n−2</sub>, с n = 2: водородите са 2 · 2 − 2 = 2. „Ет-“ значи 2 въглеродни атома, а „-ин“ – тройна връзка. Пиши C2H2."),
    C("За какво се използва горенето на ацетилен?", ["за заваряване на метали", "за охлаждане", "за пълнене на балони", "за дишане"], 0,
      ["Пламъкът е много горещ.", "Около 3000 °C."],
      "С чист кислород пламъкът стига около 3000 °C, а желязото се топи при около 1500 °C. Затова краищата на металите се стопяват и се сливат."),
    N("Изравни: C<sub>2</sub>H<sub>2</sub> + O<sub>2</sub> → CO<sub>2</sub> + H<sub>2</sub>O. Какъв е коефициентът пред O<sub>2</sub>?", 5,
      ["При 1 C<sub>2</sub>H<sub>2</sub> трябват 2,5 O<sub>2</sub> – половинка. Умножи всичко по 2.", "2C<sub>2</sub>H<sub>2</sub> + ?O<sub>2</sub> → 4CO<sub>2</sub> + 2H<sub>2</sub>O; O вдясно = 10."],
      "За 2C<sub>2</sub>H<sub>2</sub> вдясно има 4CO<sub>2</sub> и 2H<sub>2</sub>O. Кислородът е 4 · 2 + 2 = 10 атома, тоест 10 : 2 = 5 молекули O<sub>2</sub>. С една молекула C<sub>2</sub>H<sub>2</sub> биха излезли 2,5, затова всичко се удвоява."),
    M("Кои вещества обезцветяват бромната вода? Избери всички.", ["етан", "етен", "етин", "метан"], [1, 2],
      ["Трябва двойна или тройна връзка.", "Етенът и етинът са ненаситени."],
      "Бромът се присъединява там, където връзката може да се отвори: двойната при етена и тройната при етина. Етанът и метанът имат само единични връзки – наситени са и цветът на бромната вода остава."),
    C("От кои вещества се получава ацетилен в лабораторията?", ["калциев карбид и вода", "метан и хлор", "етанол и киселина", "въглища и въздух"], 0,
      ["CaC<sub>2</sub> + 2H<sub>2</sub>O → ?", "Карбидните лампи на миньорите работят така."],
      "CaC<sub>2</sub> + 2H<sub>2</sub>O → C<sub>2</sub>H<sub>2</sub>↑ + Ca(OH)<sub>2</sub>. Двата свързани въглеродни атома вече са в карбида, а водата дава водорода. Метан и хлор дават CH<sub>3</sub>Cl."),
    C("Каква е общата формула на алкините?", ["C<sub>n</sub>H<sub>2n+2</sub>", "C<sub>n</sub>H<sub>2n</sub>", "C<sub>n</sub>H<sub>n</sub>", "C<sub>n</sub>H<sub>2n−2</sub>"], 3,
      ["С всяка следваща връзка водородите намаляват с 2.", "Алкан 2n+2, алкен 2n, алкин…"],
      "Всяка допълнителна връзка между два въглеродни атома отнема 2 водорода: алкан 2n + 2, алкен 2n, алкин 2n − 2. Провери с етина: n = 2, C<sub>2</sub>H<sub>2</sub>."),
    N("Колко молекули бром могат да се присъединят към една молекула етин?", 2,
      ["Тройната връзка се отваря на два етапа.", "C<sub>2</sub>H<sub>2</sub> + ?Br<sub>2</sub> → C<sub>2</sub>H<sub>2</sub>Br<sub>4</sub>"],
      "Първата молекула Br<sub>2</sub> превръща тройната връзка в двойна, а втората – двойната в единична. Получава се C<sub>2</sub>H<sub>2</sub>Br<sub>4</sub>: 4 атома бром са 2 молекули. При етена стига 1."),
    N("Колко атома водород има в молекулата на пропина C<sub>3</sub>H<sub>x</sub> (алкин)?", 4,
      ["Общата формула е C<sub>n</sub>H<sub>2n−2</sub>.", "2 · 3 − 2 = ?"],
      "За алкин водородите са 2n − 2 = 2 · 3 − 2 = 4. Провери по строежа CH≡C–CH<sub>3</sub>: 1 + 0 + 3 = 4."),
    C("Колко горещ е пламъкът на ацетилена (приблизително)?", ["около 3000 °C", "около 300 °C", "около 30 °C", "около 30 000 °C"], 0,
      ["С него се топят и режат метали.", "Желязото се топи при около 1500 °C."],
      "Пламъкът трябва да стопи желязо, което става при около 1500 °C, затова 300 °C не стигат. 30 000 °C са повече от температурата на повърхността на Слънцето (около 5500 °C).")
  ]
};

FULL["chemistry.organic.arenes"] = {
  lesson: [
    { type: "text", html: "<p><b>Бензенът C<sub>6</sub>H<sub>6</sub></b> е най-простият арен (ароматен въглеводород). Шестте въглеродни атома образуват <b>пръстен</b>. Електроните от „двойните връзки“ са общи за целия пръстен – затова в схемата се рисува кръг в шестоъгълника.</p>" },
    { type: "text", html: "<ul><li>Безцветна течност с характерна миризма, не се разтваря във вода. <b>Отровен</b> и предизвиква рак.</li><li>Пръстенът е устойчив: бензенът <b>не обезцветява</b> бромната вода.</li><li>По-лесно влиза в реакции на <b>заместване</b>: C<sub>6</sub>H<sub>6</sub> + Br<sub>2</sub> → C<sub>6</sub>H<sub>5</sub>Br + HBr (с катализатор).</li><li>Гори с опушен пламък.</li></ul>" },
    { type: "example", html: "<p>От бензен се правят багрила, лекарства, пластмаси (полистирен) и миещи средства.</p>" },
    { type: "tip", html: "<p>Въпреки формулата C<sub>6</sub>H<sub>6</sub> (много по-малко водород от хексана C<sub>6</sub>H<sub>14</sub>) бензенът се държи повече като наситен, отколкото като алкен.</p>" }
  ],
  exercises: [
    T("Напиши молекулната формула на бензена.", fAns("C6H6"),
      ["Шест въглеродни атома в пръстен.", "Всеки C има по един H."],
      "Шестте C са в пръстен. Всеки е свързан с два съседни, участва в общите електрони на пръстена и му остава място само за един H. Затова и водородите са 6. Пиши C6H6."),
    C("Какви реакции са по-характерни за бензена?", ["присъединяване", "заместване", "неутрализация", "разлагане"], 1,
      ["Ароматният пръстен е устойчив и не се „отваря“ лесно.", "Един H се заменя с друг атом."],
      "При заместването един атом H се сменя с друг, а устойчивият пръстен остава цял. При присъединяването той би трябвало да се разруши, а за това е нужна много енергия."),
    C("Обезцветява ли бензенът бромната вода?", ["да", "не"], 1,
      ["Пръстенът е много устойчив.", "Той не се държи като алкен."],
      "Електроните от „двойните връзки“ в бензена са общи за целия пръстен и той е много устойчив. Затова бромът не се присъединява както при етена, макар формулата C<sub>6</sub>H<sub>6</sub> да подсказва ненаситеност."),
    M("Кои твърдения за бензена са верни? Избери всички.", ["отровен е", "разтваря се добре във вода", "гори с опушен пламък", "молекулата е пръстен"], [0, 2, 3],
      ["Бензенът е неполярен.", "Само едно е грешно."],
      "Бензенът е отровен, гори опушено и е пръстен. Не се разтваря във вода."),
    N("Колко въглеродни атома има в бензеновия пръстен?", 6,
      ["Шестоъгълник.", "„C<sub>6</sub>“."],
      "Молекулата се рисува като шестоъгълник: във всеки връх има по един въглероден атом с един водород. Кръгът в средата показва общите електрони."),
    C("Как се наричат въглеводородите с бензенов пръстен?", ["алкани", "алкени", "арени (ароматни)", "алкини"], 2,
      ["Първите такива вещества имали силна миризма. От това идва другото им име.", "Общото име не завършва нито на „-ан“, нито на „-ин“. Алкените имат само двойна връзка, но не и бензенов пръстен."],
      "Старото име „ароматни“ идва от силната миризма на първите открити такива вещества. Алканите, алкените и алкините се определят по вида на връзката, а арените – по пръстена с общи електрони."),
    C("Как са разположени електроните от „двойните връзки“ в бензена?", ["три отделни двойни връзки, които не се променят", "общи са за целия пръстен", "няма такива електрони", "само между два атома"], 1,
      ["Затова в схемата се рисува кръг в шестоъгълника.", "Кръгът показва, че са общи."],
      "Електроните са общи за целия пръстен – затова той е устойчив."),
    T("Довърши: C<sub>6</sub>H<sub>6</sub> + Br<sub>2</sub> → C<sub>6</sub>H<sub>5</sub>Br + ? Напиши формулата.", ["HBr"],
      ["С катализатор един атом H се заменя с Br.", "Махнатият H се свързва с другия атом Br."],
      "Реакцията иска катализатор. Единият атом от Br<sub>2</sub> застава на мястото на H в пръстена, а другият се свързва с освободения H: получава се HBr. Провери: вляво 6 H и 2 Br, вдясно 5 + 1 H и 1 + 1 Br."),
    M("Какво се прави от бензен? Избери всички.", ["багрила", "лекарства", "полистирен", "хранителни продукти"], [0, 1, 2],
      ["Бензенът е отровен.", "Той е суровина в химическата промишленост."],
      "От бензен се правят багрила, лекарства и пластмаси като полистирена. Не се влага в храни."),
    N("С колко атома водород хексанът C<sub>6</sub>H<sub>14</sub> има повече от бензена C<sub>6</sub>H<sub>6</sub>?", 8,
      ["Сравни долните индекси при H.", "14 − 6 = ?"],
      "Индексът след H показва броя атоми: 14 − 6 = 8. Хексанът е наситен и има най-много водород за 6 въглерода. В бензена всеки въглерод е зает повече с връзки към съседните въглероди и му остава връзка само за един H.")
  ]
};

FULL["chemistry.organic.fuels"] = {
  lesson: [
    { type: "text", html: "<p>Природните източници на въглеводороди са <b>природен газ</b> (главно метан), <b>нефт</b> (смес от много въглеводороди) и <b>въглища</b>. Те са <b>изкопаеми горива</b> – образували са се за милиони години и запасите им свършват.</p>" },
    { type: "text", html: "<p>Нефтът се разделя чрез <b>фракционна дестилация</b> – по различни температури на кипене: газове, бензин, керосин (за самолети), дизелово гориво, мазут. При <b>крекинг</b> големите молекули се разкъсват на по-малки – така се получава повече бензин.</p>" },
    { type: "example", html: "<p>При горенето на изкопаеми горива се отделя CO<sub>2</sub> (парников ефект), а при сяра в горивото – SO<sub>2</sub> (киселинни дъждове). Затова пестим енергия и търсим възобновяеми източници.</p>" },
    { type: "tip", html: "<p>Нефтът е и суровина за пластмаси, лекарства, торове и багрила – не само гориво.</p>" }
  ],
  exercises: [
    C("Как се разделя нефтът на фракции?", ["с филтриране", "с фракционна дестилация", "с магнит", "с утаяване"], 1,
      ["Компонентите имат различни температури на кипене.", "Нагряваме нефта и събираме парите поотделно, според температурата. Как се нарича този метод?"],
      "Въглеводородите в нефта кипят при различна температура: леките – по-рано, тежките – по-късно. При нагряване парите им се събират поотделно. Филтърът не помага, защото всичко е смесено в една течност."),
    M("Кои са изкопаеми горива? Избери всички.", ["въглища", "нефт", "природен газ", "дърва"], [0, 1, 2],
      ["Изкопаемите горива са се образували за милиони години под земята.", "Дървата растат сега."],
      "Те са се образували от останки на древни организми за милиони години и не се възстановяват в рамките на човешкия живот. Дървото расте за десетилетия – то е възобновяем източник."),
    T("Как се нарича разкъсването на големите молекули от нефта на по-малки? (1 дума)", ["крекинг"],
      ["От английското „cracking“ – пукане.", "Започва с „кре…“."],
      "Дългите вериги се разкъсват при висока температура или с катализатор („crack“ – пукам се). Така от тежките фракции се получава повече бензин. Дестилацията само разделя, без да къса молекули."),
    C("Кой газ от горенето на горива засилва парниковия ефект?", ["CO<sub>2</sub>", "O<sub>2</sub>", "N<sub>2</sub>", "He"], 0,
      ["Получава се при горенето на всяко въглеродно гориво.", "Въглероден диоксид."],
      "CO<sub>2</sub> задържа част от топлината, която Земята излъчва. Получава се при всяко горене на въглеродно гориво: C + O<sub>2</sub> → CO<sub>2</sub>. Кислородът и азотът не задържат тази топлина."),
    C("Каква фракция от нефта се ползва за самолетите?", ["мазут", "керосин", "асфалт", "природен газ"], 1,
      ["Течно гориво, по-тежко от бензина.", "Започва с „кер…“."],
      "Керосинът кипи след бензина и преди дизеловото гориво. Не се запалва толкова лесно като бензина и не замръзва бързо в студа на височина. Мазутът е гъст, а асфалтът е за пътища."),
    C("Защо трябва да пестим изкопаемите горива?", ["защото запасите им са ограничени и горенето им замърсява", "защото са евтини", "защото не горят", "няма нужда"], 0,
      ["Те се образуват за милиони години.", "Помисли и за CO<sub>2</sub> и SO<sub>2</sub>."],
      "Горим за години това, което природата е правила милиони години. При горенето се отделят CO<sub>2</sub>, който затопля климата, и SO<sub>2</sub>, който дава киселинни дъждове."),
    C("Кой е главният компонент на природния газ?", ["етан", "бутан", "метан", "водород"], 2,
      ["Той е най-простият алкан.", "Формулата му е CH<sub>4</sub>."],
      "В находищата той обикновено е над 80% от сместа. Етан и бутан има в малки количества. Метанът гори чисто: CH<sub>4</sub> + 2O<sub>2</sub> → CO<sub>2</sub> + 2H<sub>2</sub>O."),
    C("Защо се прави крекинг на нефта?", ["за да се получи повече мазут", "за да стане нефтът твърд", "за да се махне водородът", "за да се получи повече бензин"], 3,
      ["При крекинг големите молекули се разкъсват.", "Мазутът е от големи молекули. Кое гориво е от малки и се търси най-много?"],
      "Крекингът разкъсва големите молекули – получава се повече бензин."),
    C("Кой газ от горенето на гориво със сяра води до киселинни дъждове?", ["SO<sub>2</sub>", "CO<sub>2</sub>", "N<sub>2</sub>", "O<sub>2</sub>"], 0,
      ["S + O<sub>2</sub> → ?", "Той е серен оксид."],
      "Сярата в горивото изгаря: S + O<sub>2</sub> → SO<sub>2</sub>. Във въздуха газът се свързва с кислород и вода и дава киселини, които падат с дъжда. CO<sub>2</sub> усилва парниковия ефект, а N<sub>2</sub> и O<sub>2</sub> са самият въздух."),
    M("За какво служи нефтът освен като гориво? Избери всички.", ["за пластмаси", "за лекарства", "за багрила", "за стъкло"], [0, 1, 2],
      ["Нефтът е суровина за химията.", "Стъклото се прави от пясък."],
      "От нефт се правят пластмаси, лекарства и багрила. Стъклото е от пясък, сода и варовик.")
  ]
};

  /* ===== apply.js ===== */
/* Старите умения получават order и source; каталогът става умения (готови или planned). */
skills.forEach(function (s) {
  var o = OLD[s.id];
  if (o) { s.order = o[0]; s.source = src(o[1], o[2]); }
});
CAT.forEach(function (c) {
  var s = { id: c[0], unitId: c[1], grade: c[2], order: c[3], title: c[4], summary: c[5], prereqs: c[6], source: src(c[7], c[8]) };
  var f = FULL[s.id];
  if (f) {
    s.lesson = f.lesson; s.exercises = f.exercises;
    if (f.generator) s.generator = f.generator;
  } else s.planned = true;
  add(s);
});
/* Връзки към „Човекът и природата“ (5.–6. клас) */
var XPRE = {
  "chemistry.substances.pure-mixtures": ["nature.g5.mixtures"],
  "chemistry.substances.separation": ["nature.g5.separation"],
  "chemistry.substances.solutions": ["nature.g5.solutions"],
  "chemistry.substances.phenomena": ["nature.g6.reactions"],
  "chemistry.atoms.elements": ["nature.g6.atoms-molecules-ions"],
  "chemistry.atoms.structure": ["nature.g6.atom"],
  "chemistry.formulas.simple-compound": ["nature.g6.simple-compound"],
  "chemistry.reactions.intro": ["nature.g6.reactions"],
  "chemistry.env.pollution": ["nature.g5.clean-water"]
};
skills.forEach(function (s) {
  (XPRE[s.id] || []).forEach(function (p) { if (s.prereqs.indexOf(p) < 0) s.prereqs.push(p); });
});

  K.registerSkills(skills);
})(window.KOREN);
