/* Корен — Химия и опазване на околната среда, 7.–10. клас. Собственик: агент Химия.
   v0.3: каталог на всички очаквани резултати от ДОС (Наредба 5, прил. 17) по класове;
   неготовите умения са planned: true. Класът е по памет — за проверка.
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

  /* Реакции: l — реагенти, r — продукти, c — най-малките цели коефициенти (първо за l, после за r) */
  var RX = [
    { k: "h2o", l: ["H2", "O2"], r: ["H2O"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно → 2H<sub>2</sub>O. Сега водородът вдясно е 4 → 2H<sub>2</sub>." },
    { k: "nh3", l: ["N2", "H2"], r: ["NH3"], c: [1, 3, 2], t: "съединение", tip: "Азотът: 2 атома вляво, 1 вдясно → 2NH<sub>3</sub>. Водородът вдясно става 6 → 3H<sub>2</sub>." },
    { k: "mgo", l: ["Mg", "O2"], r: ["MgO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно → 2MgO. Тогава магнезият вдясно е 2 → 2Mg." },
    { k: "al2o3", l: ["Al", "O2"], r: ["Al2O3"], c: [4, 3, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6 → 3O<sub>2</sub> и 2Al<sub>2</sub>O<sub>3</sub>. Алуминият вдясно става 4." },
    { k: "fe2o3", l: ["Fe", "O2"], r: ["Fe2O3"], c: [4, 3, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6 → 3O<sub>2</sub> и 2Fe<sub>2</sub>O<sub>3</sub>. Желязото вдясно става 4." },
    { k: "nacl", l: ["Na", "Cl2"], r: ["NaCl"], c: [2, 1, 2], t: "съединение", tip: "Хлорът: 2 атома вляво, 1 вдясно → 2NaCl. Натрият вдясно става 2 → 2Na." },
    { k: "cuo", l: ["Cu", "O2"], r: ["CuO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно → 2CuO. Медта вдясно става 2 → 2Cu." },
    { k: "cao", l: ["Ca", "O2"], r: ["CaO"], c: [2, 1, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 1 вдясно → 2CaO. Калцият вдясно става 2 → 2Ca." },
    { k: "p2o5", l: ["P", "O2"], r: ["P2O5"], c: [4, 5, 2], t: "съединение", tip: "Кислородът: 2 атома вляво, 5 вдясно. НОК(2, 5) = 10 → 5O<sub>2</sub> и 2P<sub>2</sub>O<sub>5</sub>. Фосфорът вдясно става 4." },
    { k: "co-o2", l: ["CO", "O2"], r: ["CO2"], c: [2, 1, 2], t: "съединение", tip: "Въглеродът е по 1. Кислородът: вляво 1 + 2 = 3, вдясно 2. Сложи 2 пред CO и пред CO<sub>2</sub>: вляво 2 + 2 = 4, вдясно 4." },
    { k: "so3", l: ["SO2", "O2"], r: ["SO3"], c: [2, 1, 2], t: "съединение", tip: "Сярата е по 1. Кислородът: вляво 2 + 2 = 4, вдясно 3. Сложи 2 пред SO<sub>2</sub> и SO<sub>3</sub>: вляво 4 + 2 = 6, вдясно 6." },
    { k: "hcl", l: ["H2", "Cl2"], r: ["HCl"], c: [1, 1, 2], t: "съединение", tip: "Вляво има по 2 атома H и Cl, вдясно — по 1. Сложи 2 пред HCl." },
    { k: "fecl3", l: ["Fe", "Cl2"], r: ["FeCl3"], c: [2, 3, 2], t: "съединение", tip: "Хлорът: 2 атома вляво, 3 вдясно. НОК(2, 3) = 6 → 3Cl<sub>2</sub> и 2FeCl<sub>3</sub>. Желязото вдясно става 2." },
    { k: "caoh2", l: ["CaO", "H2O"], r: ["Ca(OH)2"], c: [1, 1, 1], t: "съединение", tip: "Преброй: Ca 1 = 1, O 1 + 1 = 2, H 2 = 2. Нищо не трябва да се променя." },
    { k: "c-o2", l: ["C", "O2"], r: ["CO2"], c: [1, 1, 1], t: "съединение", tip: "C: 1 = 1, O: 2 = 2. Уравнението вече е изравнено." },
    { k: "s-o2", l: ["S", "O2"], r: ["SO2"], c: [1, 1, 1], t: "съединение", tip: "S: 1 = 1, O: 2 = 2. Уравнението вече е изравнено." },
    { k: "fes", l: ["Fe", "S"], r: ["FeS"], c: [1, 1, 1], t: "съединение", tip: "Fe: 1 = 1, S: 1 = 1. Уравнението вече е изравнено." },
    { k: "zns", l: ["Zn", "S"], r: ["ZnS"], c: [1, 1, 1], t: "съединение", tip: "Zn: 1 = 1, S: 1 = 1. Уравнението вече е изравнено." },
    { k: "h2o2", l: ["H2O2"], r: ["H2O", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Водородът е по 2. Кислородът: вляво 2, вдясно 1 + 2 = 3. Сложи 2 пред H<sub>2</sub>O<sub>2</sub> и пред H<sub>2</sub>O: 4 = 2 + 2." },
    { k: "kclo3", l: ["KClO3"], r: ["KCl", "O2"], c: [2, 2, 3], t: "разлагане", tip: "Кислородът: 3 атома вляво, 2 вдясно. НОК(3, 2) = 6 → 2KClO<sub>3</sub> и 3O<sub>2</sub>. После 2KCl." },
    { k: "caco3", l: ["CaCO3"], r: ["CaO", "CO2"], c: [1, 1, 1], t: "разлагане", tip: "Ca: 1 = 1, C: 1 = 1, O: 3 = 1 + 2. Уравнението вече е изравнено." },
    { k: "hgo", l: ["HgO"], r: ["Hg", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Кислородът: 1 атом вляво, 2 вдясно → 2HgO. Живакът вляво става 2 → 2Hg." },
    { k: "h2o-el", l: ["H2O"], r: ["H2", "O2"], c: [2, 2, 1], t: "разлагане", tip: "Кислородът: 1 атом вляво, 2 вдясно → 2H<sub>2</sub>O. Водородът вляво става 4 → 2H<sub>2</sub>." },
    { k: "cuoh2", l: ["Cu(OH)2"], r: ["CuO", "H2O"], c: [1, 1, 1], t: "разлагане", tip: "Cu: 1 = 1, O: 2 = 1 + 1, H: 2 = 2. Уравнението вече е изравнено." },
    { k: "na-h2o", l: ["Na", "H2O"], r: ["NaOH", "H2"], c: [2, 2, 2, 1], t: "заместване", tip: "Водородът: вляво 2, вдясно 1 + 2 = 3. Сложи 2 пред H<sub>2</sub>O и пред NaOH: 4 = 2 + 2. После 2Na." },
    { k: "zn-hcl", l: ["Zn", "HCl"], r: ["ZnCl2", "H2"], c: [1, 2, 1, 1], t: "заместване", tip: "Хлорът: 1 атом вляво, 2 вдясно → 2HCl. Водородът: 2 = 2." },
    { k: "mg-hcl", l: ["Mg", "HCl"], r: ["MgCl2", "H2"], c: [1, 2, 1, 1], t: "заместване", tip: "Хлорът: 1 атом вляво, 2 вдясно → 2HCl. Водородът: 2 = 2." },
    { k: "al-hcl", l: ["Al", "HCl"], r: ["AlCl3", "H2"], c: [2, 6, 2, 3], t: "заместване", tip: "Хлорът иска 3HCl, но тогава водородът е 3 — нечетно число, а H<sub>2</sub> дава четно. Удвои: 6HCl, 2AlCl<sub>3</sub>, 3H<sub>2</sub> и 2Al." },
    { k: "fe-cuso4", l: ["Fe", "CuSO4"], r: ["FeSO4", "Cu"], c: [1, 1, 1, 1], t: "заместване", tip: "Fe: 1 = 1, Cu: 1 = 1, групата SO<sub>4</sub> е по 1. Уравнението вече е изравнено." },
    { k: "cuo-h2", l: ["CuO", "H2"], r: ["Cu", "H2O"], c: [1, 1, 1, 1], t: "заместване", tip: "Cu: 1 = 1, O: 1 = 1, H: 2 = 2. Уравнението вече е изравнено." },
    { k: "naoh-hcl", l: ["NaOH", "HCl"], r: ["NaCl", "H2O"], c: [1, 1, 1, 1], t: "обмен", tip: "Na, Cl и O са по 1, H: 1 + 1 = 2. Уравнението вече е изравнено." },
    { k: "naoh-h2so4", l: ["NaOH", "H2SO4"], r: ["Na2SO4", "H2O"], c: [2, 1, 1, 2], t: "обмен", tip: "Натрият: 1 атом вляво, 2 вдясно → 2NaOH. Водородът вляво става 2 + 2 = 4 → 2H<sub>2</sub>O." },
    { k: "bacl2", l: ["BaCl2", "H2SO4"], r: ["BaSO4", "HCl"], c: [1, 1, 1, 2], t: "обмен", tip: "Хлорът: 2 атома вляво, 1 вдясно → 2HCl. Водородът: 2 = 2." },
    { k: "agno3", l: ["AgNO3", "NaCl"], r: ["AgCl", "NaNO3"], c: [1, 1, 1, 1], t: "обмен", tip: "Всеки елемент и групата NO<sub>3</sub> са по 1 от двете страни. Уравнението вече е изравнено." },
    { k: "ch4", l: ["CH4", "O2"], r: ["CO2", "H2O"], c: [1, 2, 1, 2], t: "горене", tip: "Водородът: 4 атома вляво, 2 вдясно → 2H<sub>2</sub>O. Кислородът вдясно става 2 + 2 = 4 → 2O<sub>2</sub>." }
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

  K.registerSubject({ id: "chemistry", name: "Химия", color: "#6A1B9A", icon: "⚗️" });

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
      hints: ["Първо реши: от едно вещество ли е, или от няколко?", "Ако е смес: виждаш ли отделните съставки? Ако да — нееднородна, ако не — еднородна."],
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
          "Латинското име на " + elDef(s) + " започва с „" + s.charAt(0) + "“."],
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
        "Електроните на " + elDef(s) + " са по слоеве " + lay + " — " + pl(per, "слой", "слоя") + ", значи " + per + ". период.");
    }
    if (k === 1) {
      return num("В коя А група е " + who + "? Напиши номера с цифра (напр. 2 за IIА).", grp,
        [h1, "Слоевете са: " + lay + "." + (Z === 2 ? " Хелият е благороден газ — той е при другите благородни газове." : " За А групите номерът на групата е броят на електроните във външния слой.")],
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
        [h0 + (co > 1 ? " Коефициентът отпред умножава всичко." : ""), "В една частица " + sp(f) + " има " + pl(c[e], "атом", "атома") + " " + e + "." + (co > 1 ? " Умножи по " + co + "." : "")],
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
      "Елементите са " + els.join(", ") + " — общо " + els.length + ".");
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
        ["Намери НОК на валентностите " + m[1] + " и " + a[1] + ". После раздели НОК на всяка валентност — така получаваш индексите.",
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
      ["В M<sub>r</sub> = " + fmt(M) + " части от веществото " + e + " са " + fmt(part) + " части. Това е пропорция.",
        fmt(M) + " g " + sp(f) + " съдържат " + fmt(part) + " g " + e + ". Колко пъти " + fmt(m) + " g е повече от " + fmt(M) + " g?"],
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
        (u < r.l.length ? "Масата на продуктите е " + fmt(sumR) + " g. Извади от нея масата на другите реагенти." : "Масата на реагентите е " + fmt(sumL) + " g. Извади от нея масата на другите продукти.")],
      "Масите от двете страни са равни: " + fmt(known) + " g. Значи x = " + fmt(m[u]) + " g.", "g", 0.01);
  });

  /* --- изравняване --- */
  var BAL = RX.filter(function (r) { return r.c.some(function (x) { return x > 1; }); });
  G("chemBalance", function (rng) {
    var r = rng() < 0.9 ? pick(rng, BAL) : pick(rng, RX), sp_ = species(r), k = ri(rng, 0, 5);
    var skel = eqHtml(r), bal = eqHtml(r, r.c);
    var h1 = "Преброй атомите на всеки елемент вляво и вдясно. Слагай коефициенти пред формулите — индексите не се пипат.";
    var expl = bal + ". Проверка — " + checkLine(r) + ".";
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
    var h2 = "Вляво " + (nl === 1 ? "има 1 вещество" : "има " + nl + " вещества") + ", вдясно — " + nr + "." +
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
      ["Моларната маса M (в g/mol) е числено равна на M<sub>r</sub> — сбора от A<sub>r</sub> на всички атоми.", "M = " + mrSum(f) + " = ?"],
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
      { type: "text", html: "<p><b>Сместа</b> е от две или повече вещества. Всяко от тях запазва свойствата си, а съставът може да е различен.</p><ul><li><b>Еднородна смес</b> — не виждаш отделните съставки: солена вода, въздух, оцет.</li><li><b>Нееднородна смес</b> — съставките се виждат: пясък във вода, гранит, олио и вода.</li></ul>" },
      { type: "example", html: "<p>Чистата вода кипи при 100 °C (при нормално налягане). Солената вода кипи при малко по-висока температура, и то различна според това колко сол има. Така се познава, че е смес.</p>" },
      { type: "tip", html: "<p>В ежедневието „чист“ често значи „без мръсотия“. В химията „чисто вещество“ значи „само едно вещество“. Минералната вода е бистра, но е смес.</p>" }
    ],
    exercises: [
      C("Кое от тези е чисто вещество?", ["въздух", "морска вода", "дестилирана вода", "гранит"], 2,
        ["Чистото вещество е само от едно вещество.", "Въздухът е от азот, кислород и други газове. Морската вода има разтворени соли."],
        "Дестилираната вода е само вода — чисто вещество. Другите са смеси."),
      M("Кои от тези са смеси? Избери всички верни.", ["въздух", "кислород", "морска вода", "захар", "гранит", "желязо"], [0, 2, 4],
        ["Кое от тях е съставено от няколко вещества?", "Кислородът, захарта и желязото са по едно вещество."],
        "Смеси са въздухът, морската вода и гранитът."),
      C("Солената вода е:", ["чисто вещество", "еднородна смес", "нееднородна смес"], 1,
        ["Солената вода е от вода и сол — значи е смес.", "Виждаш ли солта в бистрата солена вода?"],
        "Солената вода е еднородна смес: солта е разтворена и не се вижда."),
      C("Пясък, разбъркан във вода, е:", ["чисто вещество", "еднородна смес", "нееднородна смес"], 2,
        ["Веществата са две — значи е смес.", "Виждаш ли песъчинките?"],
        "Пясъкът във вода е нееднородна смес: песъчинките се виждат и се утаяват."),
      T("Как се нарича смес, в която не можеш да различиш отделните съставки? (1–2 думи)", ["еднородна", "еднородна смес", "хомогенна", "хомогенна смес"],
        ["Противоположното е „нееднородна“.", "Думата започва с „едно-“."],
        "Такава смес се нарича еднородна (хомогенна)."),
      M("Кои твърдения за смесите са верни?", ["Съставът им може да е различен.", "Всяко вещество в сместа запазва свойствата си.", "Имат точна и постоянна температура на кипене.", "Могат да се разделят с физични методи."], [0, 1, 3],
        ["Сравни със свойствата на чистото вещество.", "Постоянната температура на кипене е признак на чисто вещество."],
        "Смесите имат различен състав, съставките им запазват свойствата си и се разделят с физични методи. Те нямат постоянна температура на кипене."),
      C("Чистата вода кипи при 100 °C. Как кипи солената вода (при същото налягане)?", ["точно при 100 °C", "при малко по-висока температура", "при по-ниска температура"], 1,
        ["Солената вода е смес, не чисто вещество.", "Разтворената сол „пречи“ на водата да кипи — нужна е малко повече топлина."],
        "Солената вода кипи при малко над 100 °C. Колкото повече сол, толкова по-висока е температурата.")
    ],
    generator: "chemMixture"
  });

  add({
    id: "chemistry.substances.separation", unitId: "chemistry.substances", grade: 7, title: "Разделяне на смеси",
    summary: "Избираш подходящ начин да разделиш смес.", prereqs: ["chemistry.substances.pure-mixtures"],
    lesson: [
      { type: "text", html: "<p>Смесите се разделят с <b>физични методи</b>. Използваме разлика в свойствата на съставките.</p><ul><li><b>Утаяване и филтриране</b> — неразтворено твърдо вещество и течност (пясък и вода).</li><li><b>Изпаряване</b> — получаваме разтвореното твърдо вещество (сол от солена вода).</li><li><b>Дестилация</b> — получаваме чистата течност (дестилирана вода).</li><li><b>С магнит</b> — когато едната съставка е желязо.</li><li><b>С делителна фуния</b> — две течности, които не се смесват (олио и вода).</li></ul>" },
      { type: "example", html: "<p>Смес от пясък и сол: 1) разтвори в вода — солта се разтваря, пясъкът не; 2) филтрирай — пясъкът остава на филтъра; 3) изпари водата — остава солта.</p>" },
      { type: "tip", html: "<p>Питай се: „Какво искам да получа — твърдото вещество или течността?“ Ако течността — дестилация. Ако разтвореното твърдо вещество — изпаряване.</p>" }
    ],
    exercises: [
      C("Как най-лесно ще отделиш пясък от вода?", ["изпаряване", "филтриране", "с магнит", "дестилация"], 1,
        ["Пясъкът не се разтваря във водата.", "През кое минава водата, а пясъкът остава?"],
        "Филтриране: пясъкът остава на филтъра, водата минава."),
      C("Как ще получиш сол от солена вода?", ["филтриране", "с магнит", "изпаряване", "с делителна фуния"], 2,
        ["Солта е разтворена — филтърът няма да я задържи.", "Какво става, ако водата се изпари?"],
        "Изпаряване: водата отива във въздуха, солта остава."),
      C("Как ще разделиш смес от олио и вода?", ["с делителна фуния", "с магнит", "филтриране", "изпаряване"], 0,
        ["Олиото и водата не се смесват — образуват два слоя.", "Трябва ни съд с кран отдолу."],
        "С делителна фуния: изпускаме долния слой (водата), олиото остава."),
      T("Как се нарича методът, при който течността се изпарява, а парите ѝ се охлаждат и пак стават течност?", ["дестилация", "дестилиране"],
        ["Така се получава „дестилирана“ вода.", "Думата започва с „дест…“."],
        "Това е дестилация."),
      M("С кои методи можеш да отделиш пясък от вода?", ["утаяване и преливане", "филтриране", "с магнит", "с делителна фуния"], [0, 1],
        ["Пясъкът е по-тежък от водата и не се разтваря.", "Магнитът привлича само желязо. Фунията е за две течности."],
        "Подходящи са утаяването (пясъкът пада на дъното и преливаме водата) и филтрирането."),
      C("Смес от железни стърготини и сяра на прах. Кое е най-бързо?", ["филтриране", "с магнит", "дестилация", "изпаряване"], 1,
        ["Едната съставка е от желязо.", "Какво привлича желязото?"],
        "С магнит: той привлича желязото, сярата остава."),
      C("Смес от пясък и сол. Кой е верният ред на действията?", ["филтриране → разтваряне във вода → изпаряване", "разтваряне във вода → филтриране → изпаряване", "изпаряване → филтриране → разтваряне във вода"], 1,
        ["Първо трябва солта да мине в разтвор, а пясъкът — не.", "След филтрирането солта е във водата. Как да я получим?"],
        "Разтваряме (солта минава във водата), филтрираме (пясъкът остава), изпаряваме (остава солта).")
    ],
    generator: "chemSeparation"
  });

  add({
    id: "chemistry.substances.phenomena", unitId: "chemistry.substances", grade: 7, title: "Физични и химични явления",
    summary: "Различаваш физично от химично явление по признаците му.", prereqs: ["chemistry.substances.pure-mixtures"],
    lesson: [
      { type: "text", html: "<p><b>Физично явление</b> — веществото остава същото. Променя се формата или агрегатното състояние: топене, кипене, разтваряне, счупване.</p><p><b>Химично явление (химична реакция)</b> — от едни вещества се получават нови вещества с нови свойства: горене, ръждясване, вкисване.</p>" },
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
        "Химични са горенето, вкисването и ръждясването."),
      M("Кои са признаци на химична реакция?", ["отделяне на газ", "промяна на цвета", "образуване на утайка", "промяна на формата", "отделяне на топлина и светлина"], [0, 1, 2, 4],
        ["Кои промени показват, че има ново вещество?", "Промяната на формата (например огъване) не създава ново вещество."],
        "Признаци са газ, нов цвят, утайка, топлина и светлина. Промяната на формата е физично явление."),
      T("Как се нарича явлението, при което от едни вещества се получават нови? (2 думи)", ["химична реакция", "химично явление", "реакция"],
        ["Противоположното е „физично явление“.", "Казва се още „химична …“."],
        "Това е химично явление, или химична реакция."),
      C("Разтваряне на сол във вода е:", ["физично явление", "химично явление"], 0,
        ["Ако изпариш водата, какво ще остане?", "Солта остава същото вещество."],
        "Физично явление: след изпаряване на водата получаваме същата сол."),
      C("Свещта гори. Парафинът първо се топи, после гори. Кое от двете е химично явление?", ["топенето", "горенето", "и двете", "нито едното"], 1,
        ["При кое се получават нови вещества?", "При горенето се получават въглероден диоксид и вода."],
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
      { type: "tip", html: "<p>Внимавай: делиш на масата на <b>разтвора</b>, а не на масата на водата. Ако добавиш вода, масовата част намалява — разтворът става по-разреден.</p>" }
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
      { type: "text", html: "<p><b>Химичният елемент</b> е вид атоми. Всеки елемент има <b>символ</b> — една или две латински букви. Първата е главна, втората — малка: Na, Cl, Fe.</p>" },
      { type: "text", html: "<table><tr><th>Елемент</th><th>Символ</th><th>Елемент</th><th>Символ</th></tr><tr><td>водород</td><td>H</td><td>натрий</td><td>Na</td></tr><tr><td>кислород</td><td>O</td><td>магнезий</td><td>Mg</td></tr><tr><td>въглерод</td><td>C</td><td>алуминий</td><td>Al</td></tr><tr><td>азот</td><td>N</td><td>калций</td><td>Ca</td></tr><tr><td>сяра</td><td>S</td><td>калий</td><td>K</td></tr><tr><td>фосфор</td><td>P</td><td>желязо</td><td>Fe</td></tr><tr><td>хлор</td><td>Cl</td><td>мед</td><td>Cu</td></tr><tr><td>цинк</td><td>Zn</td><td>сребро</td><td>Ag</td></tr></table>" },
      { type: "text", html: "<p><b>Просто вещество</b> — от атоми на един елемент: O<sub>2</sub>, Fe, N<sub>2</sub>.<br><b>Сложно вещество (съединение)</b> — от атоми на различни елементи: H<sub>2</sub>O, CO<sub>2</sub>, NaCl.</p>" },
      { type: "tip", html: "<p>Символите идват от латинските имена: Fe — ferrum (желязо), Cu — cuprum (мед), Ag — argentum (сребро), Na — natrium.</p>" }
    ],
    exercises: [
      C("Кой е символът на натрия?", ["N", "Na", "Ne", "S"], 1,
        ["Латинското име е natrium.", "Символът има две букви."],
        "Символът на натрия е Na. N е азот, Ne е неон, S е сяра."),
      C("Кой елемент има символ Fe?", ["флуор", "желязо", "фосфор", "калций"], 1,
        ["Латинското име е ferrum.", "Флуорът е F, фосфорът е P."],
        "Fe е желязото."),
      T("Как се казва елементът със символ Cu?", ["мед", "медта"],
        ["Латинското име е cuprum.", "От този метал са жиците в кабелите."],
        "Cu е медта."),
      M("Кои са прости вещества?", ["O<sub>2</sub>", "H<sub>2</sub>O", "Fe", "CO<sub>2</sub>", "N<sub>2</sub>", "NaCl"], [0, 2, 4],
        ["Простото вещество е само от един елемент.", "Брой различните символи във всяка формула."],
        "Прости са O<sub>2</sub>, Fe и N<sub>2</sub> — всяко е от един елемент."),
      C("Водата (H<sub>2</sub>O) е:", ["просто вещество", "сложно вещество", "химичен елемент"], 1,
        ["От колко елемента е водата?", "H и O са два различни елемента."],
        "Водата е сложно вещество — от водород и кислород."),
      C("Кое правило за химичните символи е вярно?", ["Първата буква е главна, а втората — малка.", "Двете букви са главни.", "Символът винаги е една буква.", "Символът е първата буква на българското име."], 0,
        ["Сети се как се пише символът на натрия.", "Na — главна N и малка a."],
        "Първата буква е главна, втората (ако има) е малка: Na, Cl, Fe."),
      T("Напиши символа на кислорода.", ["O", "О"],
        ["Една главна латинска буква.", "Същата буква, с която започва oxygenium."],
        "Символът на кислорода е O.")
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
      { type: "tip", html: "<p><b>Изотопи</b> са атоми на един елемент с различен брой неутрони: <sup>12</sup>C и <sup>14</sup>C. Протоните определят елемента, неутроните — не.</p>" }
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
        ["Протонът е положителен, електронът — отрицателен.", "Името ѝ подсказва — „неутрална“."],
        "Неутронът няма заряд."),
      M("Кои частици са в ядрото на атома?", ["протони", "неутрони", "електрони"], [0, 1],
        ["Електроните се движат около ядрото.", "В ядрото са частиците, от които зависи масовото число."],
        "В ядрото са протоните и неутроните. Електроните са в обвивката."),
      C("<sup>12</sup>C и <sup>14</sup>C се различават по броя на:", ["протоните", "неутроните", "електроните"], 1,
        ["И двата са въглерод, значи Z = 6 и при двата.", "Различават се масовите числа: 12 и 14."],
        "Различават се по неутроните: 6 и 8. Това са изотопи."),
      T("Как се наричат атомите на един елемент с различен брой неутрони?", ["изотопи", "изотоп"],
        ["Думата значи „на едно и също място“ (в периодичната система).", "Започва с „изо…“."],
        "Това са изотопи."),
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
      { type: "tip", html: "<p>Елементите в една А група си приличат по свойства, защото имат еднакъв брой външни електрони. Металите са вляво, неметалите — вдясно, а благородните газове са във VIIIА група.</p>" }
    ],
    exercises: [
      N("В кой период е магнезият (Z = 12)? Напиши номера с цифра.", 3,
        ["Разпредели 12 електрона: 2, после до 8, после останалите.", "Слоевете са 2, 8, 2. Колко са слоевете?"],
        "2, 8, 2 → 3 слоя → 3. период."),
      N("Колко електрона има във външния слой на хлора (Z = 17)?", 7,
        ["Разпредели 17 електрона по слоеве: 2, 8, …", "17 − 2 − 8 = ?"],
        "2, 8, 7 → във външния слой има 7 електрона."),
      C("Как са разпределени по слоеве електроните на кислорода (Z = 8)?", ["2, 6", "2, 8", "8", "2, 4, 2"], 0,
        ["Първият слой побира до 2 електрона.", "8 − 2 = 6 отиват във втория слой."],
        "Кислород: 2, 6."),
      C("Елемент е във 2. период и IVА група. Кой е той?", ["въглерод", "силиций", "кислород", "берилий"], 0,
        ["2. период — 2 слоя. IVА група — 4 електрона отвън.", "Слоевете са 2, 4. Значи Z = 6."],
        "2, 4 → Z = 6 → въглерод."),
      M("Кои елементи са в една група с натрия?", ["литий", "калий", "магнезий", "хлор"], [0, 1],
        ["Натрият е в IА група — 1 електрон отвън.", "Литий: 2, 1. Калий: 2, 8, 8, 1. Магнезий: 2, 8, 2."],
        "Литият и калият са в IА група заедно с натрия."),
      T("Как се наричат елементите от VIIIА група (хелий, неон, аргон)? (2 думи)", ["благородни газове", "инертни газове", "благородните газове"],
        ["Те почти не влизат в реакции.", "„Благородни …“."],
        "Това са благородните (инертни) газове."),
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
      { type: "text", html: "<p><b>Химичната формула</b> показва от кои елементи е веществото и колко атома от всеки има в една частица.</p><ul><li><b>Индекс</b> — малката цифра долу вдясно: H<sub>2</sub>O има 2 атома H и 1 атом O. Индексът 1 не се пише.</li><li><b>Коефициент</b> — голямата цифра пред формулата: 3H<sub>2</sub>O са 3 молекули вода.</li></ul>" },
      { type: "example", html: "<p>3H<sub>2</sub>O: 3 молекули; атомите H са 3 · 2 = 6, атомите O са 3 · 1 = 3.<br>Ca(OH)<sub>2</sub>: индексът 2 умножава всичко в скобите → 1 Ca, 2 O, 2 H.</p>" },
      { type: "tip", html: "<p>2O и O<sub>2</sub> не са едно и също: 2O са два отделни атома, а O<sub>2</sub> е една молекула от два атома.</p>" }
    ],
    exercises: [
      N("Колко атома водород има в една молекула H<sub>2</sub>SO<sub>4</sub>?", 2,
        ["Виж индекса след H.", "H<sub>2</sub> — индексът е 2."],
        "H<sub>2</sub>SO<sub>4</sub>: 2 атома H, 1 атом S, 4 атома O."),
      N("Колко атома общо има в една молекула CO<sub>2</sub>?", 3,
        ["Преброй атомите на всеки елемент.", "1 атом C и 2 атома O."],
        "1 + 2 = 3 атома."),
      N("Колко атома кислород показва записът 2H<sub>2</sub>O?", 2,
        ["В една молекула H<sub>2</sub>O има 1 атом O.", "Молекулите са 2."],
        "2 · 1 = 2 атома O."),
      N("Колко атома водород има в Ca(OH)<sub>2</sub>?", 2,
        ["Индексът след скобата умножава всичко в скобата.", "В скобата има 1 H. Умножи по 2."],
        "(OH)<sub>2</sub> → 2 атома O и 2 атома H."),
      C("Какво означава записът 3O<sub>2</sub>?", ["3 атома кислород", "3 молекули кислород с по 2 атома", "6 молекули кислород", "2 молекули с по 3 атома"], 1,
        ["Голямата цифра отпред е коефициент — брой молекули.", "Индексът 2 показва атомите в една молекула."],
        "3O<sub>2</sub> са 3 молекули, всяка от 2 атома (общо 6 атома)."),
      C("Кой запис означава 2 молекули вода?", ["H<sub>2</sub>O", "2H<sub>2</sub>O", "H<sub>4</sub>O<sub>2</sub>", "2HO"], 1,
        ["Броят на молекулите се показва с коефициент отпред.", "Формулата на водата не се променя: H<sub>2</sub>O."],
        "2H<sub>2</sub>O са 2 молекули вода."),
      T("Как се нарича малката цифра долу вдясно от символа във формулата?", ["индекс", "индексът"],
        ["Тя показва броя на атомите.", "Не е коефициент — коефициентът е отпред."],
        "Това е индексът.")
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
        ["Кислородът е II-валентен. Колко общо дават 3 атома O?", "3 · 2 = 6. Сярата е само 1 атом."],
        "3 · II = 6; 6 : 1 = 6 → сярата е VI-валентна."),
      N("Каква е валентността на желязото във Fe<sub>2</sub>O<sub>3</sub>? Напиши я с цифра.", 3,
        ["Кислородът дава 3 · II = 6.", "Раздели 6 на 2 атома Fe."],
        "6 : 2 = 3 → желязото е III-валентно."),
      N("Каква е валентността на азота в NH<sub>3</sub>? Напиши я с цифра.", 3,
        ["Водородът е винаги I-валентен.", "3 атома H дават 3 · 1."],
        "3 · I = 3; азотът е III-валентен."),
      M("Кои елементи са винаги двувалентни в съединенията си?", ["O", "Mg", "Fe", "Ca", "Na"], [0, 1, 3],
        ["Желязото може да е II или III. Натрият е I.", "Спомни си списъка „винаги II“ от урока."],
        "Винаги II са O, Mg и Ca."),
      C("Коя е формулата на калциев фосфат? (Ca – II, PO<sub>4</sub> – III)", ["CaPO<sub>4</sub>", "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub>", "Ca<sub>2</sub>(PO<sub>4</sub>)<sub>3</sub>", "Ca<sub>3</sub>PO<sub>4</sub>"], 1,
        ["НОК(2, 3) = 6.", "Ca: 6 : 2 = 3; PO<sub>4</sub>: 6 : 3 = 2 — групата в скоби."],
        "Ca<sub>3</sub>(PO<sub>4</sub>)<sub>2</sub>. Проверка: 3 · II = 2 · III = 6.")
    ],
    generator: "chemValenceFormula"
  });

  add({
    id: "chemistry.formulas.molecular-mass", unitId: "chemistry.formulas", grade: 7, title: "Относителна молекулна маса",
    summary: "Пресмяташ M<sub>r</sub> на вещество по формулата му.", prereqs: ["chemistry.formulas.reading", "math.decimals.intro", "math.arith.multiplication-table"],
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
      { type: "text", html: "<p><b>Химичното уравнение</b> описва реакцията с формули:</p><p>реагенти → продукти<br>C + O<sub>2</sub> → CO<sub>2</sub></p><p><b>Реагенти</b> (изходни вещества) са вляво, <b>продукти</b> — вдясно.</p>" },
      { type: "text", html: "<p><b>Закон за запазване на масата</b> (Ломоносов, Лавоазие): масата на веществата преди реакцията е равна на масата на веществата след нея. Атомите не изчезват и не се появяват — само се прегрупират.</p>" },
      { type: "example", html: "<p>2Mg + O<sub>2</sub> → 2MgO<br>48 g + 32 g = 80 g</p>" },
      { type: "tip", html: "<p>Ако изглежда, че масата „изчезва“ (дървата изгарят и остава малко пепел), значи някой продукт е газ и е отлетял във въздуха.</p>" }
    ],
    exercises: [
      C("В реакцията C + O<sub>2</sub> → CO<sub>2</sub> продукт е:", ["C", "O<sub>2</sub>", "CO<sub>2</sub>"], 2,
        ["Продуктите са вдясно от стрелката.", "Какво се получава?"],
        "Продуктът е CO<sub>2</sub>. C и O<sub>2</sub> са реагенти."),
      N("4 g водород реагират с 32 g кислород и се получава само вода. Колко грама вода се получават?", 36,
        ["Масата преди реакцията = масата след нея.", "4 + 32 = ?"],
        "m(вода) = 4 + 32 = 36 g.", "g"),
      N("При нагряване на 100 g CaCO<sub>3</sub> се получават 56 g CaO и въглероден диоксид. Колко грама CO<sub>2</sub> се отделят?", 44,
        ["Масата на продуктите е 100 g общо.", "100 − 56 = ?"],
        "m(CO<sub>2</sub>) = 100 − 56 = 44 g.", "g"),
      T("Как се наричат веществата, които влизат в реакция? (1–2 думи)", ["реагенти", "реагентите", "изходни вещества"],
        ["Те са вляво от стрелката.", "Получените вдясно са продукти, а тези вляво са …"],
        "Това са реагентите (изходните вещества)."),
      C("Защо масата се запазва при химична реакция?", ["Атомите се прегрупират, но не изчезват и не се появяват.", "Молекулите не се променят.", "Газовете нямат маса.", "Масата винаги расте."], 0,
        ["Какво става с атомите при реакция?", "Молекулите се променят, но атомите остават същите."],
        "Атомите само се прегрупират в нови молекули. Броят им е същият, затова и масата е същата."),
      C("Дърва изгарят в огнище. Пепелта тежи много по-малко от дървата. Нарушава ли се законът за запазване на масата?", ["Да, част от масата изчезва.", "Не — газовете (CO<sub>2</sub> и водна пара) отлитат във въздуха.", "Да, огънят унищожава атомите."], 1,
        ["При горенето се получават газове.", "Къде отиват газовете от огъня?"],
        "Не. Масата на пепелта и газовете заедно е равна на масата на дървата и кислорода. Газовете просто отлитат.")
    ],
    generator: "chemMassConservation"
  });

  add({
    id: "chemistry.reactions.balancing", unitId: "chemistry.reactions", grade: 7, title: "Изравняване на химични уравнения",
    summary: "Слагаш коефициенти така, че атомите от двете страни да са равни.", prereqs: ["chemistry.reactions.intro", "chemistry.formulas.valence"],
    lesson: [
      { type: "text", html: "<p>Изравнено уравнение: <b>броят на атомите на всеки елемент вляво е равен на броя вдясно</b>. Изравняваме с коефициенти пред формулите. <b>Индексите никога не се променят</b> — иначе се получава друго вещество.</p>" },
      { type: "text", html: "<ol><li>Преброй атомите на всеки елемент от двете страни.</li><li>Започни с елемент, който е в най-малко вещества (често металът или кислородът).</li><li>Ползвай НОК: ако вляво има 2 атома, а вдясно 3, търсиш 6.</li><li>Накрая провери всеки елемент.</li></ol>" },
      { type: "example", html: "<p>H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O<br>Кислород: 2 вляво, 1 вдясно → 2H<sub>2</sub>O.<br>Водород: 2 вляво, 4 вдясно → 2H<sub>2</sub>.<br><b>2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O</b> (H: 4 = 4, O: 2 = 2)</p>" },
      { type: "tip", html: "<p>Използвай най-малките цели коефициенти. 4H<sub>2</sub> + 2O<sub>2</sub> → 4H<sub>2</sub>O също е „равно“, но всички коефициенти се делят на 2.</p>" }
    ],
    exercises: [
      N("Изравни: Mg + O<sub>2</sub> → MgO. Какъв е коефициентът пред MgO?", 2,
        ["Кислородът: 2 атома вляво, 1 вдясно.", "Сложи 2 пред MgO. После провери магнезия."],
        "2Mg + O<sub>2</sub> → 2MgO."),
      N("Изравни: N<sub>2</sub> + H<sub>2</sub> → NH<sub>3</sub>. Какъв е коефициентът пред H<sub>2</sub>?", 3,
        ["Азотът: 2 вляво, 1 вдясно → 2NH<sub>3</sub>.", "Вдясно вече има 2 · 3 = 6 атома H."],
        "N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub> (N: 2 = 2, H: 6 = 6)."),
      C("Кое уравнение е изравнено вярно?", ["H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O", "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O", "H<sub>2</sub> + 2O<sub>2</sub> → 2H<sub>2</sub>O", "2H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O"], 1,
        ["Преброй H и O от двете страни на всяко уравнение.", "Във второто: H 4 = 4, O 2 = 2."],
        "2H<sub>2</sub> + O<sub>2</sub> → 2H<sub>2</sub>O. В другите атомите не са равни."),
      C("Ученик „изравнява“ H<sub>2</sub> + O<sub>2</sub> → H<sub>2</sub>O, като пише H<sub>2</sub>O<sub>2</sub> вдясно. Защо е грешно?", ["Така се получава друго вещество — водороден пероксид.", "Защото H<sub>2</sub>O<sub>2</sub> няма кислород.", "Не е грешно, така е по-кратко."], 0,
        ["Какво става, ако промениш индекса във формулата?", "H<sub>2</sub>O и H<sub>2</sub>O<sub>2</sub> са различни вещества."],
        "Индексите не се пипат: H<sub>2</sub>O<sub>2</sub> е водороден пероксид, а не вода. Изравняваме само с коефициенти."),
      N("Изравни: Al + O<sub>2</sub> → Al<sub>2</sub>O<sub>3</sub>. Колко е сборът на коефициентите?", 9,
        ["Кислородът: 2 и 3. НОК(2, 3) = 6 → 3O<sub>2</sub> и 2Al<sub>2</sub>O<sub>3</sub>.", "Алуминият вдясно е 4 → 4Al. Събери 4 + 3 + 2."],
        "4Al + 3O<sub>2</sub> → 2Al<sub>2</sub>O<sub>3</sub>; 4 + 3 + 2 = 9."),
      N("Изравни: Zn + HCl → ZnCl<sub>2</sub> + H<sub>2</sub>. Какъв е коефициентът пред HCl?", 2,
        ["Хлорът: 1 вляво, 2 вдясно.", "Сложи 2 пред HCl. Провери и водорода."],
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
        "Съединение: от натрий и хлор се получава едно вещество — NaCl."),
      T("Как се нарича реакцията между киселина и основа, при която се получават сол и вода?", ["неутрализация", "неутрализацията"],
        ["Киселината и основата взаимно се „обезвреждат“.", "Думата идва от „неутрален“."],
        "Това е неутрализация — вид реакция на обмен."),
      M("Кои са реакции на съединение?", ["S + O<sub>2</sub> → SO<sub>2</sub>", "2H<sub>2</sub>O → 2H<sub>2</sub> + O<sub>2</sub>", "CaO + H<sub>2</sub>O → Ca(OH)<sub>2</sub>", "Fe + CuSO<sub>4</sub> → FeSO<sub>4</sub> + Cu"], [0, 2],
        ["При съединение вдясно има само едно вещество.", "Второто е разлагане, четвъртото — заместване."],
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
      { type: "tip", html: "<p>Можеш да решиш и с пропорция: 1 mol — 18 g, x mol — 36 g → x = 36 : 18 = 2.</p>" }
    ],
    exercises: [
      N("Каква е моларната маса на CO<sub>2</sub>? A<sub>r</sub>: C = 12, O = 16.", 44,
        ["M е числено равна на M<sub>r</sub>.", "12 + 2 · 16 = ?"],
        "M(CO<sub>2</sub>) = 44 g/mol.", "g/mol"),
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
        "1 mol O<sub>2</sub> тежи 32 g, а 1 mol H<sub>2</sub> — само 2 g."),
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
        ["Виж коефициентите пред H<sub>2</sub> и O<sub>2</sub>.", "Те са 2 и 1."],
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
   ДОС е по етапи (5.–7. и 8.–10. клас). Разпределението по класове е по памет — за проверка. */
var DOC = "Наредба 5, прил. 17", NOTE = "клас по памет — за проверка";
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

  K.registerSkills(skills);
})(window.KOREN);
