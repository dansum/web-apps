/* Корен – Компютърно моделиране и ИТ, 3.–10. клас. Собственик: агент „Компютърно моделиране и ИТ“.
   3.–4. кл.: Компютърно моделиране (Наредба 5, прил. 4; УП 3 кл.).
   5.–7. кл.: Компютърно моделиране и информационни технологии (прил. 5; УП 5–7 кл.).
   8.–10. кл.: Информационни технологии (прил. 7; УП 8–10 кл.) и Информатика 8 кл.
   Задачите се проверяват еднозначно: понятия, алгоритми, бройни системи, файлове, формули, безопасност.
   Кодът в задачите е на Python (скриптов език от програмите за 6.–10. клас).
   Генераторите получават rng() → [0,1) от ядрото и връщат нова задача.
   Сглобяваше се от koren/tmp/it/parts/. От v0.6.12 се пише направо тук: не го сглобявай наново (частите са стари). */
(function (K) {
  "use strict";
  var S = "it";

  /* ---------- помощни функции за статичните задачи ---------- */
  function N(prompt, answer, hints, explanation, unit, tolerance) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tolerance != null) e.tolerance = tolerance;
    else if (typeof answer === "number" && answer % 1 !== 0) e.tolerance = 0.001;
    return e;
  }
  /* Изборите се завъртат с отместване, което зависи от текста на задачата. Така верният отговор
     не е все на едно място, а редът е един и същ при всяко зареждане. */
  function rot(prompt, n) { var h = 0; for (var i = 0; i < prompt.length; i++) h = (h * 31 + prompt.charCodeAt(i)) % 9973; return h % n; }
  function C(prompt, choices, answer, hints, explanation) {
    var k = rot(prompt, choices.length), ch = choices.slice(k).concat(choices.slice(0, k));
    return { type: "choice", prompt: prompt, choices: ch, answer: (answer - k + choices.length) % choices.length, hints: hints, explanation: explanation };
  }
  function M(prompt, choices, answer, hints, explanation) {
    var n = choices.length, k = rot(prompt, n), ch = choices.slice(k).concat(choices.slice(0, k));
    return { type: "multi", prompt: prompt, choices: ch, answer: answer.map(function (a) { return (a - k + n) % n; }).sort(function (a, b) { return a - b; }), hints: hints, explanation: explanation };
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
  function numEx(prompt, answer, hints, explanation, unit) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    return e;
  }
  /* число за показване: десетична запетая */
  function fmt(x) { return String(Math.round(x * 1e6) / 1e6).replace(".", ","); }
  /* число + дума в правилно число: pl(1, "път", "пъти") → „1 път“ */
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  /* код за показване: всеки ред в <code>, отстъпът – с неразделими интервали, < и > – като &lt; и &gt; */
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function code(lines) {
    return lines.map(function (l) {
      var m = /^( *)(.*)$/.exec(l), ind = "";
      for (var i = 0; i < m[1].length; i++) ind += "&nbsp;";
      return ind + "<code>" + esc(m[2]) + "</code>";
    }).join("<br>");
  }

  K.registerSubject({ id: S, name: "Компютърно моделиране и ИТ", color: "#0A2A66", icon: "💻" });

  var G = K.registerGenerator;
  var skills = [];
  function add(s) { s.subject = S; skills.push(s); }

  /* =================== ГЕНЕРАТОРИ: 3.–6. клас =================== */

  /* --- 3 кл.: робот на решетка. Колони А–Д отляво надясно, редове 1–5 отдолу нагоре. --- */
  var COLS = ["А", "Б", "В", "Г", "Д"];
  var ARROW = { "↑": [0, 1], "↓": [0, -1], "→": [1, 0], "←": [-1, 0] };
  function cellName(c, r) { return COLS[c] + (r + 1); }
  function inGrid(c, r) { return c >= 0 && c < 5 && r >= 0 && r < 5; }
  function runMoves(c, r, moves) {
    for (var i = 0; i < moves.length; i++) { var d = ARROW[moves[i]]; c += d[0]; r += d[1]; }
    return [c, r];
  }
  var GRID_NOTE = " (Колоните са А, Б, В, Г, Д отляво надясно. Редовете са 1–5 отдолу нагоре.)";
  G("itGridMoves", function (rng) {
    var k = ri(rng, 0, 1), c0 = ri(rng, 0, 4), r0 = ri(rng, 0, 4), moves = [], c = c0, r = r0, n = ri(rng, 3, 6), keys = Object.keys(ARROW);
    while (moves.length < n) {
      var m = pick(rng, keys), d = ARROW[m];
      if (inGrid(c + d[0], r + d[1])) { moves.push(m); c += d[0]; r += d[1]; }
    }
    if (c === c0 && r === r0) { /* да не се връща в началото */
      for (var t = 0; t < keys.length; t++) { var d2 = ARROW[keys[t]]; if (inGrid(c + d2[0], r + d2[1])) { moves.push(keys[t]); c += d2[0]; r += d2[1]; break; } }
    }
    var end = cellName(c, r), start = cellName(c0, r0), seq = moves.join(" ");
    var trace = moves.map(function (m, i) { var p = runMoves(c0, r0, moves.slice(0, i + 1)); return m + " " + cellName(p[0], p[1]); }).join(", ");
    if (k === 0) {
      var wrong = [];
      var flipV = runMoves(c0, r0, moves.map(function (m) { return m === "↑" ? "↓" : m === "↓" ? "↑" : m; }));
      var flipH = runMoves(c0, r0, moves.map(function (m) { return m === "→" ? "←" : m === "←" ? "→" : m; }));
      var less = runMoves(c0, r0, moves.slice(0, -1));
      [flipV, flipH, less].forEach(function (p) { if (inGrid(p[0], p[1])) wrong.push(cellName(p[0], p[1])); });
      for (var dc = -1; dc <= 1; dc++) for (var dr = -1; dr <= 1; dr++) if (inGrid(c + dc, r + dr)) wrong.push(cellName(c + dc, r + dr));
      wrong = wrong.filter(function (w) { return w !== end; });
      return choiceEx(rng, "Роботът е в клетка " + start + ". Изпълнява командите: " + seq + ". В коя клетка спира?" + GRID_NOTE, end, wrong,
        ["Изпълнявай командите една по една. ↑ е нагоре с един ред, → е надясно с една колона.",
          "Брой: колко пъти отива надясно и колко наляво, колко нагоре и колко надолу."],
        "Всяка команда е една клетка. Тръгваме от " + start + ": " + trace + ". Това е последната команда и роботът спира там.");
    }
    /* кой път води до целта */
    var good = moves.slice(), bad = [];
    var v1 = moves.map(function (m) { return m === "↑" ? "↓" : m === "↓" ? "↑" : m; });
    var v2 = moves.map(function (m) { return m === "→" ? "←" : m === "←" ? "→" : m; });
    var v3 = moves.slice(0, -1);
    var v4 = moves.concat([moves[moves.length - 1]]);
    [v1, v2, v3, v4].forEach(function (v) {
      var p = runMoves(c0, r0, v);
      if (v.length && (p[0] !== c || p[1] !== r)) bad.push(v.join(" "));
    });
    return choiceEx(rng, "Роботът е в клетка " + start + " и трябва да стигне до " + end + ". Кои команди го водят точно там?" + GRID_NOTE, seq, bad,
      ["Провери всеки път стъпка по стъпка, като започнеш от " + start + ".",
        "От " + start + " до " + end + ": сравни колоните (буквите) и редовете (числата)."],
      "Всяка команда е една клетка. Тръгваме от " + start + ": " + trace + ". Точно това е целта. Другите пътища свършват в друга клетка.");
  });

  /* --- 3 кл.: блок „повтори“ --- */
  var HEROES = ["Котето", "Кучето", "Роботът", "Зайчето", "Пиленцето"];
  G("itRepeat", function (rng) {
    var k = ri(rng, 0, 2), h = pick(rng, HEROES);
    if (k === 0) {
      var n = ri(rng, 2, 9), s = pick(rng, [2, 3, 5, 10]);
      return numEx(h + " изпълнява: повтори " + n + " пъти [ премести се с " + s + " стъпки ]. С колко стъпки общо се премества?", n * s,
        ["Блокът вътре се изпълнява толкова пъти, колкото пише в „повтори“.", "Всеки път по " + s + " стъпки, общо " + n + " пъти: " + n + " · " + s + "."],
        "Командата в блока се изпълнява " + n + " пъти, всеки път с по " + s + " стъпки. " + n + " · " + s + " = " + (n * s) + " стъпки.");
    }
    if (k === 1) {
      var a = ri(rng, 2, 5), b = ri(rng, 2, 5);
      return numEx(h + " изпълнява: повтори " + a + " пъти [ повтори " + b + " пъти [ скочи ] ]. Колко пъти скача общо?", a * b,
        ["Вътрешният блок прави " + b + " скока. Външният го повтаря " + a + " пъти.", "Умножи: " + a + " · " + b + "."],
        "При всяко от " + a + "-те външни повторения има по " + b + " скока. " + a + " · " + b + " = " + (a * b) + " скока.");
    }
    var m = ri(rng, 2, 8);
    return numEx(h + " изпълнява: повтори " + m + " пъти [ нарисувай звезда, нарисувай кръг ]. Колко фигури рисува общо?", 2 * m,
      ["При всяко повторение се рисуват 2 фигури.", "Повторенията са " + m + ". Умножи по 2."],
      "При всяко повторение се рисуват 2 фигури – звезда и кръг. " + m + " · 2 = " + (2 * m) + " фигури.");
  });

  /* --- 4 кл.: големина на файл --- */
  var UNIT_POW = { "B": 0, "KB": 1, "MB": 2, "GB": 3 };
  G("itFileSize", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      // Истински размери: филмът е няколко GB, песента – няколко MB, а текстът – B или KB.
      var SIZE = { "снимка.jpg": [["KB", 200, 900], ["MB", 2, 9]], "песен.mp3": [["MB", 3, 9]], "филм.mp4": [["GB", 2, 8], ["MB", 300, 900]], "игра.zip": [["GB", 2, 20], ["MB", 50, 900]], "текст.docx": [["KB", 12, 90]], "рисунка.png": [["KB", 40, 900], ["MB", 2, 6]], "бележка.txt": [["B", 90, 900]] };
      var files, seen;
      do {
        seen = {};
        files = shuffle(rng, Object.keys(SIZE)).slice(0, 4).map(function (nm) { var z = pick(rng, SIZE[nm]); seen[z[0]] = 1; return { n: nm, v: ri(rng, z[1], z[2]), u: z[0] }; });
      } while (Object.keys(seen).length < 4);
      var biggest = rng() < 0.5;
      var best = files.reduce(function (a, f) { return (biggest ? UNIT_POW[f.u] > UNIT_POW[a.u] : UNIT_POW[f.u] < UNIT_POW[a.u]) ? f : a; });
      var label = function (f) { return f.n + " – " + f.v + " " + f.u; };
      return choiceEx(rng, "Кой файл е " + (biggest ? "най-голям" : "най-малък") + "?", label(best), files.filter(function (f) { return f !== best; }).map(label),
        ["Сравни първо мерните единици: B &lt; KB &lt; MB &lt; GB.", "Всяка следваща единица е около 1000 пъти по-голяма. Числото пред нея е по-малко от 1000."],
        "Всеки файл е в различна единица, затова сравняваме тях: B &lt; KB &lt; MB &lt; GB. " + (biggest ? "Най-голямата" : "Най-малката") + " единица тук е " + best.u + ". Числото отпред не решава.");
    }
    if (k === 1) {
      var from = pick(rng, ["KB", "MB", "GB"]), to = from === "KB" ? "B" : from === "MB" ? "KB" : "MB", v = ri(rng, 2, 9);
      return numEx("1 " + from + " = 1000 " + to + ". Колко " + to + " са " + v + " " + from + "?", v * 1000,
        ["Всеки " + from + " е 1000 " + to + ".", "Умножи " + v + " по 1000."],
        "Всеки " + from + " съдържа 1000 " + to + ", а тук имаме " + v + " такива. " + v + " · 1000 = " + (v * 1000) + " " + to + ".", to);
    }
    var size = pick(rng, [1, 2, 4]), drive = size * pick(rng, [2, 4, 8, 16]);
    return numEx("Флашката е " + drive + " GB. Един филм е " + size + " GB. Колко такива филма се побират най-много?", drive / size,
      ["Раздели мястото на флашката на големината на един филм.", drive + " : " + size + " = ?"],
      "Всеки филм заема " + size + " GB от мястото. Проверяваме колко пъти " + size + " се съдържа в " + drive + ": " + drive + " : " + size + " = " + (drive / size) + " филма.");
  });

  /* --- 4 кл.: „ако … иначе“ --- */
  G("itIfElse", function (rng) {
    var k = ri(rng, 0, 2), h = pick(rng, HEROES), lim = ri(rng, 5, 20);
    if (k === 0) {
      var x = ri(rng, 1, 30); if (x === lim) x++;
      var yes = x > lim;
      return choiceEx(rng, "Ако числото е по-голямо от " + lim + ", " + h.toLowerCase() + " казва „Голямо“, иначе казва „Малко“. Числото е " + x + ". Какво казва?", yes ? "„Голямо“" : "„Малко“", [yes ? "„Малко“" : "„Голямо“", "Казва и двете", "Не казва нищо"],
        ["Провери условието: " + x + " по-голямо ли е от " + lim + "?", "Ако условието е вярно, се изпълнява първата част. Ако не е – частта след „иначе“."],
        x + (yes ? " е по-голямо от " + lim + ", значи условието е вярно. Изпълнява се първата част, а частта след „иначе“ се прескача." : " не е по-голямо от " + lim + ", значи условието не е вярно. Първата част се прескача и се изпълнява частта след „иначе“."));
    }
    if (k === 1) {
      var nums = [], i, cnt = 0;
      for (i = 0; i < 6; i++) { var v = ri(rng, 1, 30); if (v === lim) v++; nums.push(v); }
      nums.forEach(function (v) { if (v > lim) cnt++; });
      return numEx("За всяко от числата " + nums.join(", ") + ": ако числото е по-голямо от " + lim + ", " + h.toLowerCase() + " скача. Колко пъти скача?", cnt,
        ["Провери числата едно по едно.", "Брой само числата, по-големи от " + lim + "."],
        "Условието се проверява отделно за всяко число. " + (cnt ? (cnt === 1 ? "По-голямо от " + lim + " е само " : "По-големи от " + lim + " са ") + nums.filter(function (v) { return v > lim; }).join(", ") + (cnt === 1 ? ", затова има един скок." : ". За всяко от тях има по един скок – общо " + cnt + ".") : "Нито едно не е по-голямо от " + lim + ", затова няма скок."));
    }
    var even = ri(rng, 0, 1), y = ri(rng, 2, 40);
    var isEven = y % 2 === 0;
    return choiceEx(rng, "Ако числото е четно, " + h.toLowerCase() + " отива наляво, иначе отива надясно. Числото е " + y + ". Накъде отива?", isEven ? "наляво" : "надясно", [isEven ? "надясно" : "наляво", "остава на място", "нагоре"],
      ["Четните числа се делят на 2 без остатък.", "Погледни последната цифра на " + y + ": 0, 2, 4, 6 и 8 показват четно число."],
      y + (y < 10 ? "" : " завършва на " + y % 10 + " и") + (isEven ? " се дели на 2 без остатък, значи е четно. Условието е вярно и се изпълнява първата част." : " не се дели на 2 без остатък, значи е нечетно. Условието не е вярно и се изпълнява частта след „иначе“."));
  });

  /* --- 4 кл.: повторение с условие --- */
  G("itRepeatUntil", function (rng) {
    var k = ri(rng, 0, 1), a = ri(rng, 0, 10), d = ri(rng, 2, 6), L = a + ri(rng, 6, 30);
    var x = a, n = 0;
    while (!(x > L)) { x += d; n++; }
    var base = "Числото е " + a + ". Повтаряй, докато числото стане по-голямо от " + L + ": добави " + d + ". ";
    if (k === 0) return numEx(base + "Колко пъти се добавя " + d + "?", n,
      ["Пиши числата: " + a + ", " + (a + d) + ", " + (a + 2 * d) + ", … Спри, когато минеш " + L + ".", "Брой колко пъти си добавил " + d + " до първото число, по-голямо от " + L + "."],
      "Спираме при първото число, по-голямо от " + L + " – това е " + x + ". От " + a + " до " + x + " числото расте с " + (x - a) + ". Всеки път добавяме " + d + ": " + (x - a) + " : " + d + " = " + n + " пъти.");
    return numEx(base + "Какво е числото накрая?", x,
      ["Добавяй " + d + " и след всяко добавяне проверявай: по-голямо ли е от " + L + "?", "Спри при първото число, по-голямо от " + L + "."],
      "Преди последното добавяне числото е " + (x - d) + " – още не е по-голямо от " + L + ". Добавяме пак " + d + " и става " + x + ". Сега вече е по-голямо и спираме.");
  });

  /* --- 5 кл.: разширения на файлове --- */
  var EXT = { txt: "текст", docx: "текст", odt: "текст", jpg: "изображение", png: "изображение", gif: "изображение", bmp: "изображение",
    mp3: "звук", wav: "звук", mp4: "видео", avi: "видео", pptx: "презентация", odp: "презентация", xlsx: "електронна таблица", ods: "електронна таблица" };
  var EXT_WHY = { txt: "С .txt се записва обикновен текст без оформление.", docx: "С .docx се записват текстови документи на Word.", odt: "С .odt се записват текстови документи на LibreOffice.",
    jpg: "С .jpg най-често се записват снимки.", png: "С .png се записват картинки. Фонът им може да е прозрачен.", gif: "С .gif се записват картинки. Някои от тях се движат.", bmp: "С .bmp се записват картинки, обикновено без компресия.",
    mp3: "С .mp3 най-често се записват песни.", wav: "С .wav се записват звуци, обикновено без компресия.", mp4: "С .mp4 се записват клипове с картина и звук.", avi: "С .avi се записват клипове с картина и звук.",
    pptx: "С .pptx се записват слайдове на PowerPoint.", odp: "С .odp се записват слайдове на LibreOffice.", xlsx: "С .xlsx се записват таблици на Excel.", ods: "С .ods се записват таблици на LibreOffice." };
  var KINDS = ["текст", "изображение", "звук", "видео", "презентация", "електронна таблица"];
  var BASENAMES = ["екскурзия", "проект", "домашно", "лято", "клас", "рожден-ден", "урок"];
  G("itFileExt", function (rng) {
    var k = ri(rng, 0, 1), exts = Object.keys(EXT);
    if (k === 0) {
      var e = pick(rng, exts), kind = EXT[e];
      return choiceEx(rng, "Файлът се казва „" + pick(rng, BASENAMES) + "." + e + "“. Какво съдържа?", kind, shuffle(rng, KINDS.filter(function (x) { return x !== kind; })),
        ["Видът на файла се познава по разширението – буквите след последната точка.", "Разширението е ." + e + ". Спомни си: .jpg и .png са картинки, .mp3 – звук, .mp4 – видео."],
        "Гледаме буквите след точката, а не името преди нея. " + EXT_WHY[e]);
    }
    var want = pick(rng, KINDS), okE = pick(rng, exts.filter(function (x) { return EXT[x] === want; }));
    var others = shuffle(rng, exts.filter(function (x) { return EXT[x] !== want; }));
    var used = {}; used[want] = 1;
    var wrong = [];
    others.forEach(function (x) { if (!used[EXT[x]] && wrong.length < 3) { used[EXT[x]] = 1; wrong.push(x); } });
    var b = pick(rng, BASENAMES);
    return choiceEx(rng, "Кой файл е от вида „" + want + "“?", b + "." + okE, wrong.map(function (x) { return b + "." + x; }),
      ["Гледай разширението след точката.", "Търсиш вид „" + want + "“."],
      "Името преди точката е едно и също, затова гледаме буквите след нея. " + EXT_WHY[okE] + " Другите разширения са за друг вид файлове.");
  });

  /* --- 5 кл.: пиксели --- */
  G("itPixels", function (rng) {
    var k = ri(rng, 0, 1), w = ri(rng, 4, 40) * 5, h = ri(rng, 4, 30) * 5;
    if (k === 0) return numEx("Растерно изображение е широко " + w + " пиксела и високо " + h + " пиксела. От колко пиксела се състои?", w * h,
      ["Пикселите са подредени в редове и колони – като клетки в правоъгълник.", "Умножи ширината по височината: " + w + " · " + h + "."],
      "Във всеки ред има " + w + " пиксела, а редовете са " + h + ". " + w + " · " + h + " = " + (w * h) + " пиксела.");
    var w2 = ri(rng, 5, 30), h2 = ri(rng, 5, 30), f = pick(rng, [2, 3]);
    return numEx("Изображение е " + w2 + " × " + h2 + " пиксела. Увеличаваш го " + f + " пъти и по ширина, и по височина. Колко пиксела има новото изображение?", w2 * f * h2 * f,
      ["Новата ширина е " + w2 + " · " + f + ", а новата височина е " + h2 + " · " + f + ".", "Умножи новата ширина по новата височина: " + (w2 * f) + " · " + (h2 * f) + "."],
      "Растат и двете страни: ширината става " + w2 * f + ", а височината " + h2 * f + ". " + (w2 * f) + " · " + (h2 * f) + " = " + (w2 * f * h2 * f) + " пиксела. Това е " + f + " · " + f + " = " + (f * f) + " пъти повече от преди.");
  });

  /* --- 5 кл.: мащабиране без изкривяване --- */
  G("itResize", function (rng) {
    var base = pick(rng, [[4, 3], [3, 2], [16, 9], [5, 4], [1, 1], [2, 3]]), m = ri(rng, 4, 40) * 5, m2 = ri(rng, 2, 40) * 5;
    while (m2 === m) m2 = ri(rng, 2, 40) * 5;
    var W = base[0] * m, H = base[1] * m, W2 = base[0] * m2, H2 = base[1] * m2;
    var byW = rng() < 0.5;
    if (byW) return numEx("Снимката е " + W + " × " + H + " пиксела (ширина × височина). Променяш ширината на " + W2 + " пиксела, като пазиш пропорциите. Каква става височината в пиксели?", H2,
      ["Пропорциите се пазят, когато ширината и височината се променят еднакъв брой пъти.", "Височината се отнася към ширината както " + H + " към " + W + ". Пресметни " + W2 + " · " + H + " : " + W + "."],
      "Двете страни трябва да се променят еднакъв брой пъти, иначе снимката се изкривява. " + W2 + " · " + H + " : " + W + " = " + H2 + " пиксела.");
    return numEx("Снимката е " + W + " × " + H + " пиксела (ширина × височина). Променяш височината на " + H2 + " пиксела, като пазиш пропорциите. Каква става ширината в пиксели?", W2,
      ["Пропорциите се пазят, когато ширината и височината се променят еднакъв брой пъти.", "Ширината се отнася към височината както " + W + " към " + H + ". Пресметни " + H2 + " · " + W + " : " + H + "."],
      "Двете страни трябва да се променят еднакъв брой пъти, иначе снимката се изкривява. " + H2 + " · " + W + " : " + H + " = " + W2 + " пиксела.");
  });

  /* --- 5 кл.: правилен многоъгълник с повторение --- */
  var POLY = { 3: "триъгълник", 4: "квадрат", 5: "петоъгълник", 6: "шестоъгълник", 8: "осмоъгълник", 9: "деветоъгълник", 10: "десетоъгълник", 12: "дванадесетоъгълник" };
  G("itPolygonTurn", function (rng) {
    var k = ri(rng, 0, 2), n = pick(rng, [3, 4, 5, 6, 8, 9, 10, 12]), a = 360 / n, s = pick(rng, [20, 30, 40, 50, 60, 100]);
    if (k === 0) return numEx("Героят чертае правилен " + POLY[n] + ": повтори " + n + " пъти [ напред " + s + ", завий надясно на ? градуса ]. Какво число трябва да е на мястото на въпросителния знак?", a,
      ["За една обиколка героят се завърта общо на 360°.", "Завъртанията са " + n + " и са еднакви: 360 : " + n + "."],
      "Когато обиколи фигурата, героят се е завъртял общо на 360°. Завоите са " + n + " и са еднакви: 360° : " + n + " = " + a + "°.", "°");
    if (k === 1) return numEx("Програма: повтори ? пъти [ напред " + s + ", завий надясно на " + a + " градуса ]. Колко пъти трябва да се повтори, за да се затвори правилен многоъгълник?", n,
      ["Героят трябва да се завърти общо на 360°.", "Колко пъти по " + a + "° правят 360°? Пресметни 360 : " + a + "."],
      "Фигурата се затваря, когато героят се завърти общо на 360°. 360 : " + a + " = " + n + ", значи многоъгълникът е " + POLY[n] + ".");
    return numEx("Програма: повтори " + n + " пъти [ напред " + s + ", завий надясно на " + a + " градуса ]. Колко стъпки е обиколката на начертаната фигура?", n * s,
      ["Всяка страна е " + s + " стъпки.", "Страните са " + n + ": " + n + " · " + s + "."],
      "При всяко повторение се чертае една страна от " + s + " стъпки. Страните са " + n + ": " + n + " · " + s + " = " + (n * s) + " стъпки.");
  });

  /* --- 5 кл.: размяна, броене, най-голямо --- */
  G("itTraceSwap", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var a = ri(rng, 1, 30), b = ri(rng, 1, 30); while (b === a) b = ri(rng, 1, 30);
      var ask = pick(rng, ["a", "b"]);
      return numEx("a = " + a + ", b = " + b + ". Изпълняваме по ред: 1) t = a; 2) a = b; 3) b = t. Колко е " + ask + " накрая?", ask === "a" ? b : a,
        ["t пази старата стойност на a.", "След стъпка 2 a взима стойността на b, а след стъпка 3 b взима старата стойност на a."],
        "1) t = " + a + ". 2) a взима стойността на b: a = " + b + ". 3) b взима запазеното в t: b = " + a + ". Без t старата стойност на a щеше да се изгуби.");
    }
    if (k === 1) {
      var x = [ri(rng, 1, 50), ri(rng, 1, 50), ri(rng, 1, 50)], mode = pick(rng, ["max", "min"]);
      var res = mode === "max" ? Math.max.apply(null, x) : Math.min.apply(null, x), sign = mode === "max" ? "по-голямо" : "по-малко";
      return numEx("a = " + x[0] + ", b = " + x[1] + ", c = " + x[2] + ". Алгоритъм: m = a; ако b е " + sign + " от m, то m = b; ако c е " + sign + " от m, то m = c. Колко е m накрая?", res,
        ["Започни с m = " + x[0] + ". После сравни m с b, а после – с c.", "Алгоритъмът намира " + (mode === "max" ? "най-голямото" : "най-малкото") + " от трите числа."],
        (function () {
          var m = x[0], out = "Започваме с m = " + m + ".";
          [["b", x[1]], ["c", x[2]]].forEach(function (p) {
            var ok = mode === "max" ? p[1] > m : p[1] < m;
            out += " " + p[0] + " = " + p[1] + (ok ? " е " : " не е ") + sign + " от " + m + (ok ? ", затова m = " + p[1] + "." : ", затова m не се променя.");
            if (ok) m = p[1];
          });
          return out;
        })());
    }
    var list = [], lim = ri(rng, 4, 12), cnt = 0;
    for (var i = 0; i < 6; i++) list.push(ri(rng, 1, 20));
    list.forEach(function (v) { if (v > lim) cnt++; });
    return numEx("брояч = 0. За всяко число от " + list.join(", ") + ": ако числото е по-голямо от " + lim + ", то брояч = брояч + 1. Колко е брояч накрая?", cnt,
      ["Брояч се увеличава с 1 само за числата, по-големи от " + lim + ".", "Провери шестте числа едно по едно."],
      cnt ? (cnt === 1 ? "По-голямо от " + lim + " е само " : "По-големи от " + lim + " са ") + list.filter(function (v) { return v > lim; }).join(", ") + ". " + (cnt === 1 ? "Брояч се увеличава само веднъж – от 0 на 1." : "За всяко от тях брояч се увеличава с 1 и стига до " + cnt + ".") : "Нито едно число не е по-голямо от " + lim + ". Условието никога не е вярно и брояч остава 0.");
  });

  /* --- 5 кл.: клетка и област в електронна таблица --- */
  var LET = "ABCDEFGH";
  G("itCellRange", function (rng) {
    var k = ri(rng, 0, 1);
    if (k === 0) {
      var c1 = ri(rng, 0, 4), c2 = c1 + ri(rng, 0, 3), r1 = ri(rng, 1, 6), r2 = r1 + ri(rng, 1, 6);
      var rows = r2 - r1 + 1, cols = c2 - c1 + 1;
      return numEx("Колко клетки има в областта " + LET[c1] + r1 + ":" + LET[c2] + r2 + "?", rows * cols,
        ["Областта е правоъгълник от горната лява до долната дясна клетка.", (cols === 1 ? "Колоната е една: " + LET[c1] : "Колоните са от " + LET[c1] + " до " + LET[c2]) + ", редовете – от " + r1 + " до " + r2 + ". Умножи броя на колоните по броя на редовете."],
        "Колони: " + cols + ", редове: " + rows + ". " + cols + " · " + rows + " = " + (rows * cols) + " клетки.");
    }
    var c = ri(rng, 1, 6), r = ri(rng, 2, 9), good = LET[c] + r;
    return choiceEx(rng, "Коя е клетката в колона " + LET[c] + " и ред " + r + "?", good, [LET[c] + (r + 1), LET[c - 1] + r, LET[c + 1] + r, LET[c] + (r - 1)],
      ["Адресът на клетка е буквата на колоната и после номерът на реда.", "Буквата е " + LET[c] + "."],
      "Адресът е " + good + ": колона " + LET[c] + ", ред " + r + ".");
  });

  /* --- 6 кл.: единици за информация --- */
  var UNITS6 = [
    ["байта", "бита", 8, "1 байт = 8 бита"], ["килобайта (KB)", "байта", 1000, "1 KB = 1000 байта"], ["кибибайта (KiB)", "байта", 1024, "1 KiB = 1024 байта"],
    ["мегабайта (MB)", "килобайта (KB)", 1000, "1 MB = 1000 KB"], ["мебибайта (MiB)", "кибибайта (KiB)", 1024, "1 MiB = 1024 KiB"], ["гигабайта (GB)", "мегабайта (MB)", 1000, "1 GB = 1000 MB"]
  ];
  G("itUnits", function (rng) {
    var u = pick(rng, UNITS6), n = ri(rng, 2, 16), down = rng() < 0.6;
    if (down) return numEx("Колко " + u[1] + " са " + n + " " + u[0] + "? (" + u[3] + ")", n * u[2],
      ["От по-голяма към по-малка единица се умножава.", "Умножи " + n + " по " + u[2] + "."],
      "Минаваме към по-малка единица. Във всяка голяма има " + u[2] + " малки, затова умножаваме: " + n + " · " + u[2] + " = " + (n * u[2]) + " " + u[1] + ".");
    return numEx("Колко " + u[0] + " са " + (n * u[2]) + " " + u[1] + "? (" + u[3] + ")", n,
      ["От по-малка към по-голяма единица се дели.", "Раздели " + (n * u[2]) + " на " + u[2] + "."],
      "Минаваме към по-голяма единица. Една голяма единица е " + u[2] + " малки, затова делим: " + (n * u[2]) + " : " + u[2] + " = " + n + " " + u[0] + ".");
  });

  /* --- 6 кл.: колко страници ще се отпечатат --- */
  G("itPrintPages", function (rng) {
    var a = ri(rng, 1, 6), b = a + ri(rng, 1, 5), c = b + ri(rng, 2, 6), copies = ri(rng, 1, 5), d = c + ri(rng, 1, 4);
    var two = rng() < 0.5, spec = two ? a + "-" + b + ", " + c + "-" + d : a + "-" + b + ", " + c;
    var count = (b - a + 1) + (two ? d - c + 1 : 1);
    return numEx("В полето „Страници“ пишеш „" + spec + "“ и избираш " + copies + (copies === 1 ? " копие" : " копия") + ". Колко страници ще отпечата принтерът общо?", count * copies,
      ["„" + a + "-" + b + "“ значи всички страници от " + a + " до " + b + " включително.", "Преброй страниците в едно копие и умножи по броя на копията."],
      "От " + a + " до " + b + " включително са " + (b - a + 1) + " страници, " + (two ? "а от " + c + " до " + d + " – " + (d - c + 1) : "а страница " + c + " е още една") + ". Общо " + count + " в едно копие. " + count + " · " + copies + " = " + (count * copies) + ".");
  });

  /* --- 6 кл.: формула в клетка --- */
  var FORMS = [
    ["=A1+B1*C1", function (a, b, c) { return a + b * c; }, "Първо умножението, после събирането"], ["=(A1+B1)*C1", function (a, b, c) { return (a + b) * c; }, "Първо скобите, после умножението"],
    ["=A1*B1-C1", function (a, b, c) { return a * b - c; }, "Първо умножението, после изваждането"], ["=A1-B1+C1", function (a, b, c) { return a - b + c; }, "Изваждането и събирането са равноправни, смятаме отляво надясно"],
    ["=A1*2+B1", function (a, b) { return a * 2 + b; }, "Първо умножението, после събирането"], ["=(A1+B1)/C1", function (a, b, c) { return (a + b) / c; }, "Първо скобите, после делението"],
    ["=A1+B1+C1", function (a, b, c) { return a + b + c; }, "Събираме трите клетки"], ["=A1*(B1-C1)", function (a, b, c) { return a * (b - c); }, "Първо скобите, после умножението"]
  ];
  G("itFormula", function (rng) {
    var f, a, b, c, v, tries = 0;
    do {
      f = pick(rng, FORMS); a = ri(rng, 1, 20); b = ri(rng, 1, 12); c = ri(rng, 1, 9); v = f[1](a, b, c); tries++;
    } while ((v % 1 !== 0 || v < 0) && tries < 50);
    if (v % 1 !== 0 || v < 0) { f = FORMS[0]; v = a + b * c; }
    return numEx("В A1 е " + a + ", в B1 е " + b + ", в C1 е " + c + ". В D1 е формулата " + f[0] + ". Какво число показва D1?", v,
      ["Замести адресите с числата от клетките.", "Спазвай реда на действията: първо скобите, после * и /, накрая + и −."],
      "Заместваме адресите с числата. " + f[2] + ": " + f[0].slice(1).replace("A1", a).replace("B1", b).replace("C1", c).replace(/[-+*\/]/g, function (o) { return " " + { "-": "−", "+": "+", "*": "·", "/": ":" }[o] + " "; }) + " = " + v + ".");
  });

  /* --- 6 кл.: SUM, AVERAGE, MIN, MAX --- */
  G("itFunctions", function (rng) {
    var vals = [], i, n = 5;
    for (i = 0; i < n; i++) vals.push(ri(rng, 1, 30));
    var fn = pick(rng, ["SUM", "AVERAGE", "MIN", "MAX"]), from = ri(rng, 1, 2), to = ri(rng, from + 2, 5);
    var part = vals.slice(from - 1, to);
    if (fn === "AVERAGE") { /* средното да е цяло число */
      var s0 = part.reduce(function (x, y) { return x + y; }, 0), r = s0 % part.length;
      if (r) vals[to - 1] += part.length - r;
      part = vals.slice(from - 1, to);
    }
    var sum = part.reduce(function (x, y) { return x + y; }, 0);
    var res = fn === "SUM" ? sum : fn === "AVERAGE" ? sum / part.length : fn === "MIN" ? Math.min.apply(null, part) : Math.max.apply(null, part);
    var cells = vals.map(function (v, j) { return "A" + (j + 1) + " = " + v; }).join(", ");
    var what = { SUM: "сумата", AVERAGE: "средното аритметично", MIN: "най-малкото число", MAX: "най-голямото число" }[fn];
    return numEx("Клетките са: " + cells + ". Какво показва формулата =" + fn + "(A" + from + ":A" + to + ")?", res,
      [fn + " намира " + what + ".", "Внимание: областта A" + from + ":A" + to + " съдържа само клетките от A" + from + " до A" + to + "."],
      "В областта са само " + part.join(", ") + ". " + fn + " намира " + what + ": " + (fn === "SUM" ? part.join(" + ") + " = " + res : fn === "AVERAGE" ? "(" + part.join(" + ") + ") : " + part.length + " = " + sum + " : " + part.length + " = " + res : res) + ".");
  });

  /* --- 6 кл.: мегапиксели и dpi --- */
  var MP = [[4000, 3000], [3000, 2000], [6000, 4000], [2000, 1500], [4000, 2000], [5000, 4000], [8000, 6000], [2500, 2000]];
  function fmt0(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  G("itMegapixels", function (rng) {
    var k = ri(rng, 0, 2);
    if (k === 0) {
      var p = pick(rng, MP), mp = p[0] * p[1] / 1000000;
      return numEx("Фотоапарат прави снимки " + p[0] + " × " + p[1] + " пиксела. Колко мегапиксела е снимката? (1 мегапиксел = 1 000 000 пиксела)", mp,
        ["Първо намери броя на всички пиксели: ширина · височина.", p[0] + " · " + p[1] + " = " + fmt0(p[0] * p[1]) + ". Раздели на 1 000 000."],
        p[0] + " · " + p[1] + " = " + fmt0(p[0] * p[1]) + " пиксела = " + fmt(mp) + " мегапиксела.");
    }
    var inch = ri(rng, 2, 10), dpi = pick(rng, [100, 150, 200, 300, 600]);
    if (k === 1) return numEx("Сканираш снимка, широка " + inch + " инча, с разделителна способност " + dpi + " dpi (точки на инч). Колко пиксела е широко изображението?", inch * dpi,
      ["dpi показва колко точки (пиксела) има в един инч.", "Умножи инчовете по dpi: " + inch + " · " + dpi + "."],
      dpi + " dpi значи " + dpi + " пиксела във всеки инч. Инчовете са " + inch + ": " + inch + " · " + dpi + " = " + (inch * dpi) + " пиксела.");
    return numEx("Изображение, широко " + (inch * dpi) + " пиксела, се отпечатва с " + dpi + " dpi. Колко инча ще е широко?", inch,
      ["При " + dpi + " dpi всеки инч съдържа " + dpi + " пиксела.", "Раздели " + (inch * dpi) + " на " + dpi + "."],
      dpi + " dpi значи, че " + dpi + " пиксела заемат един инч. Проверяваме колко такива групи има: " + (inch * dpi) + " : " + dpi + " = " + inch + " инча.");
  });

  /* =================== ГЕНЕРАТОРИ: код на Python (6.–10. клас) =================== */
  /* Всеки шаблон връща {lines, out: [изведени редове], ask, wrong?}. Отговорът се смята тук, направо;
     koren/tmp/it/check.js го проверява отделно със собствен малък интерпретатор. */
  var Q_NUM = "Какво число ще изведе програмата?", Q_LAST = "Кое е последното число, което ще изведе програмата?",
    Q_COUNT = "Колко реда ще изведе програмата?", Q_WHAT = "Какво ще изведе програмата?";
  function codeEx(rng, t, hints, explanation) {
    var prompt = "Програма на Python:<br>" + code(t.lines) + "<br>" + t.ask;
    if (t.ask === Q_COUNT) return numEx(prompt, t.out.length, hints, explanation);
    if (t.ask === Q_LAST) return numEx(prompt, Number(t.out[t.out.length - 1]), hints, explanation);
    if (t.ask === Q_NUM) return numEx(prompt, Number(t.out[0]), hints, explanation);
    return choiceEx(rng, prompt, t.out[0], t.wrong, hints, explanation);
  }
  function tri(n) { return n * (n + 1) / 2; }

  /* --- 6 кл.: променливи и присвояване --- */
  G("itCodeVars", function (rng) {
    var k = ri(rng, 0, 4), A = ri(rng, 2, 20), B = ri(rng, 2, 20), t;
    if (k === 0) {
      var askA = rng() < 0.5;
      t = { lines: ["a = " + A, "b = " + B, "a = a + b", "b = a - b", "print(" + (askA ? "a" : "b") + ")"], out: [String(askA ? A + B : A)], ask: Q_NUM };
      return codeEx(rng, t, ["Следи стойностите ред по ред. На третия ред a става сборът " + A + " + " + B + ".", "На четвъртия ред b взима стойността a − b с новото a. А променя ли се после a?"],
        "След a = a + b имаме a = " + (A + B) + ". После b = " + (A + B) + " − " + B + " = " + A + ". Програмата извежда " + t.out[0] + ".");
    }
    if (k === 1) {
      var K2 = ri(rng, 2, 5), D = ri(rng, 1, 9);
      t = { lines: ["x = " + A, "x = x * " + K2, "x = x - " + D, "print(x)"], out: [String(A * K2 - D)], ask: Q_NUM };
      return codeEx(rng, t, ["Знакът = не е „равно“, а „запиши в променливата“. Вдясно се използва старата стойност.", "x става " + A + " · " + K2 + ", после от това се вади " + D + "."],
        "Знакът = записва нова стойност в x. Първо x става " + A + " · " + K2 + " = " + (A * K2) + ", а после " + (A * K2) + " − " + D + " = " + neg(A * K2 - D) + ".");
    }
    if (k === 2) {
      while (B === A) B = ri(rng, 2, 20);
      t = { lines: ["a = " + A, "b = " + B, "t = a", "a = b", "b = t", "print(a, b)"], out: [B + " " + A], ask: Q_WHAT, wrong: [A + " " + B, B + " " + B, A + " " + A] };
      return codeEx(rng, t, ["t пази старата стойност на a.", "Трите реда с t разменят стойностите на a и b."],
        "Стойностите се разменят: a = " + B + ", b = " + A + ". print(a, b) извежда „" + B + " " + A + "“.");
    }
    if (k === 3) {
      var x = ri(rng, 1, 9), y = ri(rng, 1, 9);
      t = { lines: ["a = \"" + x + "\"", "b = \"" + y + "\"", "print(a + b)"], out: ["" + x + y], ask: Q_WHAT, wrong: [String(x + y), x + " + " + y, "ab"] };
      if (String(x + y) === "" + x + y) t.wrong = [x + " + " + y, "ab", x + " " + y];
      return codeEx(rng, t, ["Кавичките показват, че стойностите са текст (низ), а не числа.", "При текст знакът + долепя двата текста един до друг."],
        "\"" + x + "\" + \"" + y + "\" е „" + x + y + "“ – текстовете се долепят.");
    }
    t = { lines: ["x = " + A, "y = x", "x = x + " + B, "print(y)"], out: [String(A)], ask: Q_NUM };
    return codeEx(rng, t, ["y = x записва в y стойността, която x има в този момент.", "После се променя само x, а y не се пипа."],
      "y получава " + A + ". След това се променя само x, затова y остава " + A + ".");
  });

  /* --- 6 кл.: условие и цикъл --- */
  G("itCodeBranch", function (rng) {
    var k = ri(rng, 0, 3), t;
    if (k === 0) {
      var x = ri(rng, 1, 50), y = ri(rng, 1, 50); while (y === x) y = ri(rng, 1, 50);
      t = { lines: ["x = " + x, "y = " + y, "if x > y:", "    print(x)", "else:", "    print(y)"], out: [String(Math.max(x, y))], ask: Q_NUM };
      return codeEx(rng, t, ["Провери условието x > y с числата.", "Ако условието е вярно, се изпълнява редът под if, иначе – редът под else."],
        "Условието " + x + " &gt; " + y + (x > y ? " е вярно, затова се изпълнява редът под if: извежда се x = " + x : " не е вярно, затова се изпълнява редът под else: извежда се y = " + y) + ". Така винаги излиза по-голямото число.");
    }
    if (k === 1) {
      var a = ri(rng, 0, 5), b = a + ri(rng, 2, 9), one = a === 0 && rng() < 0.5;
      var r = one ? "range(" + b + ")" : "range(" + a + ", " + b + ")", n = one ? b : b - a;
      t = { lines: ["for i in " + r + ":", "    print(\"*\")"], out: [], ask: Q_COUNT };
      for (var i = 0; i < n; i++) t.out.push("*");
      return codeEx(rng, t, ["range(a, b) дава числата от a до b, без b. range(b) започва от 0.", one ? "range(" + b + ") е 0, 1, …, " + (b - 1) + "." : "Числата започват от " + a + " и спират преди " + b + ". Преброй ги: " + b + " − " + a + "."],
        "i приема стойностите " + Array.apply(null, Array(n)).map(function (z, q) { return (one ? 0 : a) + q; }).join(", ") + ". Числото " + b + " не влиза. За всяка стойност се извежда по един ред – общо " + n + ".");
    }
    if (k === 2) {
      var N = ri(rng, 3, 10);
      t = { lines: ["s = 0", "for i in range(1, " + (N + 1) + "):", "    s = s + i", "print(s)"], out: [String(tri(N))], ask: Q_NUM };
      return codeEx(rng, t, ["i минава през " + (N === 3 ? "1, 2, 3" : "1, 2, …, " + N) + ". Числото " + (N + 1) + " не влиза.", "s събира тези числа: " + (N === 3 ? "1 + 2 + 3" : "1 + 2 + … + " + N) + "."],
        "i минава през числата от 1 до " + N + ", а s ги събира: " + Array.apply(null, Array(N)).map(function (z, q) { return q + 1; }).join(" + ") + " = " + tri(N) + ".");
    }
    var temp = ri(rng, 10, 35), lim = pick(rng, [20, 25, 30]); if (temp === lim) temp++;
    var hot = temp >= lim;
    t = { lines: ["t = " + temp, "if t >= " + lim + ":", "    print(\"плаж\")", "else:", "    print(\"парк\")"], out: [hot ? "плаж" : "парк"], ask: Q_WHAT, wrong: [hot ? "парк" : "плаж", "плаж парк", "нищо"] };
    return codeEx(rng, t, ["&gt;= значи „по-голямо или равно“.", "Сравни " + temp + " и " + lim + "."],
      temp + (hot ? (temp === lim ? " е равно на " : " е по-голямо от ") : " е по-малко от ") + lim + ", значи условието t &gt;= " + lim + (hot ? " е вярно. Изпълнява се редът под if, а редът под else се прескача." : " не е вярно. Редът под if се прескача и се изпълнява редът под else."));
  });

  /* --- 7 кл.: цикли --- */
  G("itCodeLoops7", function (rng) {
    var k = ri(rng, 0, 4), t, s, i;
    if (k === 0) {
      var a = ri(rng, 1, 6), b = a + ri(rng, 3, 7);
      for (s = 0, i = a; i < b; i++) s += i;
      t = { lines: ["s = 0", "for i in range(" + a + ", " + b + "):", "    s = s + i", "print(s)"], out: [String(s)], ask: Q_NUM };
      return codeEx(rng, t, ["range(" + a + ", " + b + ") дава числата от " + a + " до " + (b - 1) + ".", "Събери тези числа."], "i минава от " + a + " до " + (b - 1) + ", защото " + b + " не влиза. s ги събира: " + Array.apply(null, Array(b - a)).map(function (z, q) { return a + q; }).join(" + ") + " = " + s + ".");
    }
    if (k === 1) {
      var n = ri(rng, 10, 40), d = ri(rng, 2, 7), c = Math.floor(n / d);
      t = { lines: ["c = 0", "for i in range(1, " + (n + 1) + "):", "    if i % " + d + " == 0:", "        c = c + 1", "print(c)"], out: [String(c)], ask: Q_NUM };
      return codeEx(rng, t, ["i % " + d + " == 0 е вярно, когато i се дели на " + d + " без остатък.", "Преброй кратните на " + d + " от 1 до " + n + ": " + d + ", " + (2 * d) + ", " + (3 * d) + ", …"],
        "Остатъкът е 0 само при числата, които се делят на " + d + ": " + Array.apply(null, Array(c)).map(function (z, q) { return d * (q + 1); }).join(", ") + ". За всяко от тях c расте с 1 и стига до " + c + ".");
    }
    if (k === 2) {
      var x = ri(rng, 1, 5), L = ri(rng, 20, 200), st = 0, v = x;
      while (v < L) { v *= 2; st++; }
      t = { lines: ["x = " + x, "steps = 0", "while x < " + L + ":", "    x = x * 2", "    steps = steps + 1", "print(steps)"], out: [String(st)], ask: Q_NUM };
      return codeEx(rng, t, ["Цикълът удвоява x, докато x стане " + L + " или повече.", "Пиши: " + x + ", " + (2 * x) + ", " + (4 * x) + ", … и брой удвояванията."],
        "x се удвоява: " + Array.apply(null, Array(st + 1)).map(function (z, q) { return x * Math.pow(2, q); }).join(" → ") + ". При " + v + " условието x &lt; " + L + " вече не е вярно и цикълът спира. Удвояванията са " + st + ".");
    }
    if (k === 3) {
      var m = ri(rng, 3, 6), p = 1;
      for (i = 1; i <= m; i++) p *= i;
      var fac = []; for (i = 1; i <= m; i++) fac.push(i);
      t = { lines: ["p = 1", "for i in range(1, " + (m + 1) + "):", "    p = p * i", "print(p)"], out: [String(p)], ask: Q_NUM };
      return codeEx(rng, t, ["p се умножава по " + fac.join(", ") + ".", "Пресметни " + fac.join(" · ") + "."], "i минава през числата от 1 до " + m + ", а p се умножава по всяко от тях: " + fac.join(" · ") + " = " + p + ".");
    }
    var a2 = ri(rng, 0, 5), step = ri(rng, 2, 5), b2 = a2 + step * ri(rng, 2, 6) + ri(rng, 0, step - 1), last = a2;
    t = { lines: ["for i in range(" + a2 + ", " + b2 + ", " + step + "):", "    print(i)"], out: [], ask: Q_LAST };
    for (i = a2; i < b2; i += step) { t.out.push(String(i)); last = i; }
    return codeEx(rng, t, ["range(начало, край, стъпка) започва от началото и добавя стъпката. Краят не влиза.", "Пиши: " + a2 + ", " + (a2 + step) + ", " + (a2 + 2 * step) + ", … докато числото е по-малко от " + b2 + "."],
      "Започваме от " + a2 + " и добавяме по " + step + ": " + t.out.join(", ") + ". Следващото, " + (last + step) + ", вече не е по-малко от " + b2 + " и не влиза.");
  });

  /* --- 8 кл.: // и % --- */
  G("itCodeIntOps", function (rng) {
    var k = ri(rng, 0, 4), t;
    if (k <= 1) {
      var B = ri(rng, 2, 9), A = B * ri(rng, 2, 15) + ri(rng, 1, B - 1), op = k === 0 ? "//" : "%";
      var r = k === 0 ? Math.floor(A / B) : A % B;
      t = { lines: ["print(" + A + " " + op + " " + B + ")"], out: [String(r)], ask: Q_NUM };
      return codeEx(rng, t, ["// дава цялата част от делението, а % – остатъка.", "Намери най-голямото число до " + A + ", което се дели на " + B + ". Колко пъти се съдържа " + B + " и колко остава?"],
        "Числото " + B + " се съдържа " + Math.floor(A / B) + " пъти в " + A + ": " + B + " · " + Math.floor(A / B) + " = " + (A - A % B) + ". " + (A % B === 1 ? "Остава " : "Остават ") + (A % B) + ". Операторът " + (k === 0 ? "// дава колко цели пъти се съдържа." : "% дава остатъка."));
    }
    if (k === 2) {
      var n = ri(rng, 100, 999), which = ri(rng, 0, 2);
      var expr = ["n // 100", "n // 10 % 10", "n % 10"][which], res = [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10][which];
      t = { lines: ["n = " + n, "print(" + expr + ")"], out: [String(res)], ask: Q_NUM };
      return codeEx(rng, t, ["n % 10 дава последната цифра, а n // 10 маха последната цифра.", "Изпълни действията отляво надясно: " + expr + "."],
        ["Делението на 100 с // маха последните две цифри на " + n + ". Остава първата: " + res + ".",
          n + " // 10 = " + Math.floor(n / 10) + " маха последната цифра. " + Math.floor(n / 10) + " % 10 = " + res + " взима новата последна, тоест средната цифра на " + n + ".",
          "Остатъкът при деление на 10 е винаги последната цифра: " + n + " = " + Math.floor(n / 10) + " · 10 + " + res + "."][which]);
    }
    if (k === 3) {
      var mins = ri(rng, 61, 600), h = Math.floor(mins / 60), mm = mins % 60;
      t = { lines: ["t = " + mins, "h = t // 60", "m = t % 60", "print(h, m)"], out: [h + " " + mm], ask: Q_WHAT, wrong: [mm + " " + h, h + " " + (mm + 1), (h + 1) + " " + mm, h + " " + (mins - h * 50)] };
      return codeEx(rng, t, ["В един час има 60 минути.", "Колко цели часа има в " + mins + " минути? Останалите минути са m."],
        "В " + mins + " се съдържа" + (h === 1 ? " 1 път" : "т " + h + " пъти") + " по 60, а остатъкът е " + mins + " − " + h * 60 + " = " + mm + ". Това са " + pl(h, "час", "часа") + " и " + pl(mm, "минута", "минути") + ". Програмата извежда „" + h + " " + mm + "“.");
    }
    var v = ri(rng, 10, 99), ev = v % 2 === 0;
    t = { lines: ["n = " + v, "print(n % 2 == 0)"], out: [ev ? "True" : "False"], ask: Q_WHAT, wrong: [ev ? "False" : "True", "0", "1"] };
    return codeEx(rng, t, ["n % 2 е остатъкът при деление на 2.", "Сравнението == 0 дава True, ако остатъкът е 0."],
      v + (ev ? " се дели на 2 без остатък" : " дава остатък 1 при деление на 2") + ": " + v + " % 2 = " + (v % 2) + ". Сравнението " + (v % 2) + " == 0 " + (ev ? "е вярно, затова се извежда True." : "не е вярно, затова се извежда False."));
  });

  /* --- 8 кл.: изрази с приоритет и вградени функции --- */
  var EXPRS = [
    ["a + b * c", function (a, b, c) { return a + b * c; }], ["(a + b) * c", function (a, b, c) { return (a + b) * c; }],
    ["a - b // c", function (a, b, c) { return a - Math.floor(b / c); }], ["a ** 2 - b", function (a, b) { return a * a - b; }],
    ["abs(a - b) * c", function (a, b, c) { return Math.abs(a - b) * c; }], ["a * b % c", function (a, b, c) { return (a * b) % c; }],
    ["a + b * c ** 2", function (a, b, c) { return a + b * c * c; }], ["max(a, b) - min(b, c)", function (a, b, c) { return Math.max(a, b) - Math.min(b, c); }],
    ["(a + b) // c", function (a, b, c) { return Math.floor((a + b) / c); }], ["round(a / c)", function (a, b, c) { return Math.round(a / c); }]
  ];
  /* стъпките на смятането – в реда на EXPRS */
  var EXPR_WHY = [
    function (a, b, c, v) { return "Първо умножението: " + b + " · " + c + " = " + b * c + ". После събирането: " + a + " + " + b * c + " = " + v + "."; },
    function (a, b, c, v) { return "Първо скобите: " + a + " + " + b + " = " + (a + b) + ". После умножението: " + (a + b) + " · " + c + " = " + v + "."; },
    function (a, b, c, v) { var q = Math.floor(b / c); return "Първо целочисленото деление: " + b + " // " + c + " = " + q + ". После изваждането: " + a + " − " + q + " = " + neg(v) + "."; },
    function (a, b, c, v) { return "Първо степента: " + a + " ** 2 = " + a + " · " + a + " = " + a * a + ". После изваждането: " + a * a + " − " + b + " = " + neg(v) + "."; },
    function (a, b, c, v) { return "abs маха знака на числото: разликата между " + a + " и " + b + " е " + Math.abs(a - b) + ". После умножението: " + Math.abs(a - b) + " · " + c + " = " + v + "."; },
    function (a, b, c, v) { return "* и % са равноправни, затова смятаме отляво надясно: " + a + " · " + b + " = " + a * b + ". Остатъкът на " + a * b + " при деление на " + c + " е " + v + "."; },
    function (a, b, c, v) { return "Първо степента: " + c + " ** 2 = " + c * c + ". После умножението: " + b + " · " + c * c + " = " + b * c * c + ". Накрая събирането: " + a + " + " + b * c * c + " = " + v + "."; },
    function (a, b, c, v) { return "Първо функциите: по-голямото от " + a + " и " + b + " е " + Math.max(a, b) + ", а по-малкото от " + b + " и " + c + " е " + Math.min(b, c) + ". После " + Math.max(a, b) + " − " + Math.min(b, c) + " = " + neg(v) + "."; },
    function (a, b, c, v) { return "Първо скобите: " + a + " + " + b + " = " + (a + b) + ". Операторът // дава колко цели пъти " + c + " се съдържа в " + (a + b) + ": " + v + "."; },
    function (a, b, c, v) { return a % c ? a + " : " + c + (a * 100 % c ? " ≈ " : " = ") + fmt(Math.round(a / c * 100) / 100) + ". round закръгля до най-близкото цяло число: " + v + "." : a + " : " + c + " = " + v + ". Числото вече е цяло, затова round не го променя."; }
  ];
  function neg(x) { return x < 0 ? "−" + (-x) : String(x); }
  G("itCodeExpr", function (rng) {
    var e, a, b, c, v, tries = 0;
    do {
      e = pick(rng, EXPRS); a = ri(rng, 1, 12); b = ri(rng, 1, 12); c = ri(rng, 2, 5); tries++;
    } while (e[0] === "round(a / c)" && (a % c) * 2 === c && tries < 50);
    if (e[0] === "round(a / c)" && (a % c) * 2 === c) a++;
    v = e[1](a, b, c);
    var t = { lines: ["a = " + a, "b = " + b, "c = " + c, "print(" + e[0] + ")"], out: [String(v)], ask: Q_NUM };
    return codeEx(rng, t, ["Ред: първо скоби и функции, после ** (степен), после * / // %, накрая + и −.", "Замести: a = " + a + ", b = " + b + ", c = " + c + " и смятай по реда."],
      EXPR_WHY[EXPRS.indexOf(e)](a, b, c, v));
  });

  /* --- 8 кл.: булеви изрази --- */
  var BOOLS = [
    ["x > 3 and y < 10", function (x, y) { return x > 3 && y < 10; }], ["x > 3 or y < 10", function (x, y) { return x > 3 || y < 10; }],
    ["not x > y", function (x, y) { return !(x > y); }], ["x % 2 == 0 and y % 2 == 1", function (x, y) { return x % 2 === 0 && y % 2 === 1; }],
    ["x != y and x + y > 10", function (x, y) { return x !== y && x + y > 10; }], ["not (x < 5 or y < 5)", function (x, y) { return !(x < 5 || y < 5); }],
    ["x >= y or x == 0", function (x, y) { return x >= y || x === 0; }]
  ];
  /* двете части на всеки израз и как се свързват – в реда на BOOLS */
  var BOOL_PARTS = [
    [["x > 3", function (x) { return x > 3; }], ["y < 10", function (x, y) { return y < 10; }], "and"],
    [["x > 3", function (x) { return x > 3; }], ["y < 10", function (x, y) { return y < 10; }], "or"],
    [["x > y", function (x, y) { return x > y; }]],
    [["x % 2 == 0", function (x) { return x % 2 === 0; }], ["y % 2 == 1", function (x, y) { return y % 2 === 1; }], "and"],
    [["x != y", function (x, y) { return x !== y; }], ["x + y > 10", function (x, y) { return x + y > 10; }], "and"],
    [["x < 5", function (x) { return x < 5; }], ["y < 5", function (x, y) { return y < 5; }], "or", "not"],
    [["x >= y", function (x, y) { return x >= y; }], ["x == 0", function (x) { return x === 0; }], "or"]
  ];
  function boolWhy(i, x, y, v) {
    var P = BOOL_PARTS[i], tf = function (b) { return b ? "True" : "False"; }, s = esc(P[0][0]) + " е " + tf(P[0][1](x, y));
    if (!P[1]) return s + ". not обръща стойността, затова резултатът е " + v + ".";
    var p = P[0][1](x, y), q = P[1][1](x, y), r = P[2] === "and" ? p && q : p || q;
    s += ", а " + esc(P[1][0]) + " е " + tf(q) + ". ";
    s += P[2] === "and" ? (r ? "И двете части са верни, затова and дава True" : "За and трябва и двете части да са верни, затова се получава False") :
      (r ? "За or стига една вярна част, затова се получава True" : "Нито една част не е вярна, затова or дава False");
    return s + (P[3] ? ". not обръща стойността и резултатът е " + v + "." : ".");
  }
  G("itCodeBool", function (rng) {
    var e = pick(rng, BOOLS), x = ri(rng, 0, 12), y = ri(rng, 0, 12), v = e[1](x, y) ? "True" : "False";
    var t = { lines: ["x = " + x, "y = " + y, "print(" + e[0] + ")"], out: [v], ask: Q_WHAT, wrong: [v === "True" ? "False" : "True", "Грешка"] };
    return codeEx(rng, t, ["and е вярно само ако и двете части са верни; or – ако поне едната е вярна; not обръща стойността.", "Пресметни поотделно всяко сравнение с x = " + x + " и y = " + y + "."],
      boolWhy(BOOLS.indexOf(e), x, y, v));
  });

  /* --- 8 кл.: условен оператор --- */
  G("itCodeIf", function (rng) {
    var k = ri(rng, 0, 2), t;
    if (k === 0) {
      var x = ri(rng, -9, 15), ans = x > 0 ? (x % 2 === 0 ? "положително четно" : "положително нечетно") : x === 0 ? "нула" : "отрицателно";
      t = { lines: ["x = " + x, "if x > 0:", "    if x % 2 == 0:", "        print(\"положително четно\")", "    else:", "        print(\"положително нечетно\")", "elif x == 0:", "    print(\"нула\")", "else:", "    print(\"отрицателно\")"],
        out: [ans], ask: Q_WHAT, wrong: ["положително четно", "положително нечетно", "нула", "отрицателно"].filter(function (w) { return w !== ans; }) };
      return codeEx(rng, t, ["Първо провери външното условие x > 0.", "Само ако x > 0, се проверява вътрешното условие за четност."],
        x > 0 ? x + " е по-голямо от 0, затова се проверява вътрешното условие. " + x + " % 2 = " + x % 2 + (x % 2 ? ", значи числото е нечетно и се изпълнява вътрешният else." : ", значи числото е четно и се изпълнява вътрешният if.") :
          x === 0 ? "0 не е по-голямо от 0, затова първото условие не е вярно. Условието на elif, x == 0, е вярно и се изпълнява неговият ред." : neg(x) + " не е по-голямо от 0 и не е равно на 0. И двете условия не са верни, затова се изпълнява последният else.");
    }
    if (k === 1) {
      var sc = ri(rng, 20, 100), g = sc >= 90 ? "6" : sc >= 75 ? "5" : sc >= 50 ? "4" : "2";
      t = { lines: ["score = " + sc, "if score >= 90:", "    print(6)", "elif score >= 75:", "    print(5)", "elif score >= 50:", "    print(4)", "else:", "    print(2)"],
        out: [g], ask: Q_WHAT, wrong: ["6", "5", "4", "2"].filter(function (w) { return w !== g; }) };
      return codeEx(rng, t, ["Условията се проверяват отгоре надолу. Изпълнява се само първият клон с вярно условие.", "Сравни " + sc + " с 90, после със 75, после с 50."],
        sc < 50 ? sc + " е по-малко от 90, от 75 и от 50. Нито едно условие не е вярно, затова се изпълнява else: извежда се „2“." : "Условията се проверяват отгоре надолу. Първото вярно е score &gt;= " + (sc >= 90 ? 90 : sc >= 75 ? 75 : 50) + ", защото score = " + sc + ". Извежда се „" + g + (sc >= 75 ? "“, а останалите условия се прескачат." : "“, а else се прескача."));
    }
    var a = ri(rng, 1, 30), b = ri(rng, 1, 30), c = ri(rng, 1, 30);
    t = { lines: ["a = " + a, "b = " + b, "c = " + c, "if a > b:", "    if a > c:", "        print(a)", "    else:", "        print(c)", "else:", "    if b > c:", "        print(b)", "    else:", "        print(c)"],
      out: [String(Math.max(a, b, c))], ask: Q_NUM };
    return codeEx(rng, t, ["Следи кой клон се изпълнява: първо a > b, после вътрешното условие.", "Програмата намира най-голямото от трите числа."],
      (function () {
        var s = "Условието a &gt; b (" + a + " &gt; " + b + ") " + (a > b ? "е вярно и влизаме в първия клон. " : "не е вярно и влизаме във външния else. "), n = a > b ? "a" : "b", w = a > b ? a : b;
        return s + "Там " + n + " &gt; c (" + w + " &gt; " + c + ") " + (w > c ? "е вярно, затова се извежда " + n + " = " + w + "." : "не е вярно, затова се извежда c = " + c + ".");
      })());
  });

  /* --- 8 кл.: цикли с брояч и с условие --- */
  G("itCodeLoops8", function (rng) {
    var k = ri(rng, 0, 4), t, i;
    if (k === 0) {
      var n = ri(rng, 100, 9999), s = 0, m = n;
      while (m > 0) { s += m % 10; m = Math.floor(m / 10); }
      t = { lines: ["n = " + n, "s = 0", "while n > 0:", "    s = s + n % 10", "    n = n // 10", "print(s)"], out: [String(s)], ask: Q_NUM };
      return codeEx(rng, t, ["n % 10 е последната цифра, а n // 10 я маха.", "Цикълът събира цифрите на " + n + "."], "n % 10 взима последната цифра, а n // 10 я маха. Така цифрите се събират една по една, отзад напред: " + String(n).split("").reverse().join(" + ") + " = " + s + ".");
    }
    if (k === 1) {
      var n2 = ri(rng, 5, 999999), c = String(n2).length;
      t = { lines: ["n = " + n2, "c = 0", "while n > 0:", "    n = n // 10", "    c = c + 1", "print(c)"], out: [String(c)], ask: Q_NUM };
      return codeEx(rng, t, ["Всяко n // 10 маха една цифра.", "Брой колко пъти можеш да махнеш цифра, докато стигнеш 0."], "Всяко деление // 10 маха една цифра. " + n2 + " има " + pl(c, "цифра", "цифри") + ", затова цикълът се изпълнява " + pl(c, "път", "пъти") + " и c става " + c + ".");
    }
    if (k === 2) {
      var a = ri(rng, 1, 10), st = ri(rng, 2, 6), b = a + st * ri(rng, 2, 8) + ri(rng, 0, st - 1);
      t = { lines: ["for i in range(" + a + ", " + b + ", " + st + "):", "    print(i)"], out: [], ask: Q_COUNT };
      for (i = a; i < b; i += st) t.out.push(String(i));
      return codeEx(rng, t, ["Числата започват от " + a + " и растат с " + st + ". " + b + " не влиза.", "Пиши ги: " + a + ", " + (a + st) + ", " + (a + 2 * st) + ", … и ги преброй."],
        "Започваме от " + a + " и добавяме по " + st + ", докато числото е по-малко от " + b + ": " + t.out.join(", ") + ". За всяко се извежда ред – общо " + t.out.length + ".");
    }
    if (k === 3) {
      var nums = []; for (i = 0; i < 6; i++) nums.push(ri(rng, 1, 60));
      var mode = rng() < 0.5 ? "<" : ">", best = nums[0];
      nums.forEach(function (v) { if (mode === "<" ? v < best : v > best) best = v; });
      t = { lines: ["nums = [" + nums.join(", ") + "]", "m = nums[0]", "for x in nums:", "    if x " + mode + " m:", "        m = x", "print(m)"], out: [String(best)], ask: Q_NUM };
      return codeEx(rng, t, ["m започва от първото число в списъка.", "m се сменя, когато срещне по-" + (mode === "<" ? "малко" : "голямо") + " число."],
        "m започва от " + nums[0] + " и се сменя само при по-" + (mode === "<" ? "малко" : "голямо") + " число. След целия списък в m остава " + (mode === "<" ? "най-малкото" : "най-голямото") + ": " + best + ".");
    }
    var L = ri(rng, 10, 60), s2 = 0, j = 1;
    while (s2 < L) { s2 += j; j++; }
    t = { lines: ["s = 0", "i = 1", "while s < " + L + ":", "    s = s + i", "    i = i + 1", "print(s)"], out: [String(s2)], ask: Q_NUM };
    return codeEx(rng, t, ["Към s се добавят 1, 2, 3, … докато s стане поне " + L + ".", "Пиши сумите: 1, 3, 6, 10, 15, … и спри при първата, която не е по-малка от " + L + "."],
      "Добавяме 1, 2, 3, … и s става " + Array.apply(null, Array(j - 1)).map(function (z, q) { return tri(q + 1); }).join(", ") + ". При " + s2 + " условието s &lt; " + L + " вече не е вярно и цикълът спира.");
  });

  /* --- 10 кл.: резултат от алгоритъм --- */
  function gcd(a, b) { while (b) { var t = b; b = a % b; a = t; } return a; }
  G("itCodePseudo", function (rng) {
    var k = ri(rng, 0, 5), t, i;
    if (k === 0) {
      var g = ri(rng, 2, 12), A = g * ri(rng, 2, 12), B = g * ri(rng, 2, 12); while (B === A) B += g;
      t = { lines: ["a = " + A, "b = " + B, "while b != 0:", "    t = b", "    b = a % b", "    a = t", "print(a)"], out: [String(gcd(A, B))], ask: Q_NUM };
      return codeEx(rng, t, ["Това е алгоритъмът на Евклид: двойката (a, b) се сменя с (b, a % b).", "Повтаряй, докато b стане 0. Отговорът е a – най-големият общ делител."],
        (function () {
          var x = A, y = B, q = ["(" + x + ", " + y + ")"]; while (y) { var z = x % y; x = y; y = z; q.push("(" + x + ", " + y + ")"); }
          return "Двойката (a, b) се сменя с (b, a % b): " + q.join(" → ") + ". Когато b стане 0, в a остава най-големият общ делител – " + x + ".";
        })());
    }
    if (k === 1) {
      var p = ri(rng, 2, 8), q = ri(rng, 2, 8);
      t = { lines: ["c = 0", "for i in range(" + p + "):", "    for j in range(" + q + "):", "        c = c + 1", "print(c)"], out: [String(p * q)], ask: Q_NUM };
      return codeEx(rng, t, ["Вътрешният цикъл се изпълнява изцяло при всяко повторение на външния.", "Външният цикъл е " + p + " пъти, вътрешният – " + q + " пъти."], "При всяко от " + p + "-те повторения на външния цикъл вътрешният увеличава c с " + q + ". " + p + " · " + q + " = " + (p * q) + ".");
    }
    if (k === 2) {
      var n = ri(rng, 3, 9);
      t = { lines: ["c = 0", "for i in range(1, " + (n + 1) + "):", "    for j in range(i):", "        c = c + 1", "print(c)"], out: [String(tri(n))], ask: Q_NUM };
      return codeEx(rng, t, ["При i = 1 вътрешният цикъл е 1 път, при i = 2 – 2 пъти и т.н.", "Събери 1 + 2 + … + " + n + "."], "При i = 1 вътрешният цикъл се изпълнява 1 път, при i = 2 – 2 пъти и така до " + n + ": " + Array.apply(null, Array(n)).map(function (z, q) { return q + 1; }).join(" + ") + " = " + tri(n) + ".");
    }
    if (k === 3) {
      var m = ri(rng, 3, 12), a = 0, b = 1;
      for (i = 0; i < m; i++) { var s = a + b; a = b; b = s; }
      t = { lines: ["a = 0", "b = 1", "for i in range(" + m + "):", "    t = a + b", "    a = b", "    b = t", "print(a)"], out: [String(a)], ask: Q_NUM };
      return codeEx(rng, t, ["Всяко ново число е сбор от предишните две: 0, 1, 1, 2, 3, 5, 8, …", "След всяко повторение a е следващото число от редицата. Повторенията са " + m + "."],
        (function () {
          var x = 0, y = 1, q = []; for (var w = 0; w < m; w++) { var z = x + y; x = y; y = z; q.push(x); }
          return "Всяко ново число е сборът на предишните две (числа на Фибоначи). След всяко повторение a е: " + q.join(", ") + ". Повторенията са " + m + ", затова a = " + a + ".";
        })());
    }
    if (k === 4) {
      var N = ri(rng, 12, 9876); while (N % 10 === 0) N++;
      var r = Number(String(N).split("").reverse().join(""));
      t = { lines: ["n = " + N, "r = 0", "while n > 0:", "    r = r * 10 + n % 10", "    n = n // 10", "print(r)"], out: [String(r)], ask: Q_NUM };
      return codeEx(rng, t, ["n % 10 взима последната цифра на n, а r * 10 + … я долепя отдясно на r.", "Цифрите се прехвърлят една по една от края на n."], "При всяка стъпка последната цифра на n се долепя отдясно на r: r · 10 + цифрата. Затова цифрите на " + N + " излизат в обратен ред: " + r + ".");
    }
    var L = ri(rng, 10, 1000), x = 1, kk = 0;
    while (x < L) { x *= 2; kk++; }
    t = { lines: ["x = 1", "k = 0", "while x < " + L + ":", "    x = x * 2", "    k = k + 1", "print(k)"], out: [String(kk)], ask: Q_NUM };
    return codeEx(rng, t, ["x минава през степените на 2: 1, 2, 4, 8, 16, …", "k брои удвояванията, докато x стане поне " + L + "."], "x се удвоява, докато е по-малко от " + L + ": преди последната стъпка е " + x / 2 + ", а след нея – " + x + ". От 1 до " + x + " има " + pl(kk, "удвояване", "удвоявания") + ", защото 2 на степен " + kk + " е " + x + ".");
  });

  /* --- 10 кл.: обработка на набор от данни --- */
  G("itCodeData", function (rng) {
    var k = ri(rng, 0, 4), data = [], i, n = ri(rng, 5, 8), t;
    for (i = 0; i < n; i++) data.push(ri(rng, 1, 50));
    var D = "data = [" + data.join(", ") + "]";
    if (k === 0) {
      var T0 = ri(rng, 10, 40), c = data.filter(function (v) { return v > T0; }).length;
      t = { lines: [D, "c = 0", "for x in data:", "    if x > " + T0 + ":", "        c = c + 1", "print(c)"], out: [String(c)], ask: Q_NUM };
      return codeEx(rng, t, ["Цикълът минава през всички числа в списъка.", "Брой числата, по-големи от " + T0 + "."], c ? (c === 1 ? "По-голямо от " + T0 + " е само " : "По-големи от " + T0 + " са ") + data.filter(function (v) { return v > T0; }).join(", ") + ". " + (c === 1 ? "Условието е вярно веднъж, затова c = 1." : "За всяко от тях c се увеличава с 1 и стига до " + c + ".") : "Нито едно число не е по-голямо от " + T0 + ". Условието никога не е вярно и c остава 0.");
    }
    if (k === 1) {
      var sum = data.reduce(function (a, b) { return a + b; }, 0), r = sum % n;
      if (r) { data[n - 1] += n - r; sum += n - r; D = "data = [" + data.join(", ") + "]"; }
      t = { lines: [D, "s = 0", "for x in data:", "    s = s + x", "print(s / len(data))"], out: [String(sum / n) + ".0"], ask: Q_NUM };
      return codeEx(rng, t, ["len(data) е броят на елементите – тук " + n + ".", "Първо намери сумата, после я раздели на броя."], "Сумата е " + sum + ", а " + sum + " / " + n + " = " + (sum / n) + ".0 – средното аритметично. В Python знакът / винаги дава число с точка.");
    }
    if (k === 2) {
      var mx = Math.max.apply(null, data);
      t = { lines: [D, "m = data[0]", "for x in data:", "    if x > m:", "        m = x", "print(m)"], out: [String(mx)], ask: Q_NUM };
      return codeEx(rng, t, ["data[0] е първият елемент на списъка.", "m се сменя всеки път, когато се намери по-голямо число."], "m започва от data[0] = " + data[0] + " и се сменя само при по-голямо число. След целия списък в m остава най-голямото – " + mx + ".");
    }
    if (k === 3) {
      var se = data.filter(function (v) { return v % 2 === 0; }).reduce(function (a, b) { return a + b; }, 0);
      t = { lines: [D, "s = 0", "for x in data:", "    if x % 2 == 0:", "        s = s + x", "print(s)"], out: [String(se)], ask: Q_NUM };
      return codeEx(rng, t, ["x % 2 == 0 е вярно за четните числа.", "Събери само четните числа от списъка."], (function () {
        var ev = data.filter(function (v) { return v % 2 === 0; });
        return ev.length === 0 ? "В списъка няма четно число. Условието никога не е вярно и s остава 0." : ev.length === 1 ? "Условието x % 2 == 0 е вярно само за " + ev[0] + ", затова към s се добавя само то: s = " + se + "." : "Условието x % 2 == 0 е вярно за четните числа. Само те се добавят към s: " + ev.join(" + ") + " = " + se + ".";
      })());
    }
    var T1 = ri(rng, 5, 45), pos = -1;
    for (i = 0; i < n; i++) if (data[i] > T1 && pos === -1) pos = i;
    if (pos === -1) { data[n - 1] = T1 + ri(rng, 1, 5); pos = n - 1; for (i = 0; i < n; i++) if (data[i] > T1) { pos = i; break; } D = "data = [" + data.join(", ") + "]"; }
    t = { lines: [D, "pos = -1", "for i in range(len(data)):", "    if data[i] > " + T1 + " and pos == -1:", "        pos = i", "print(pos)"], out: [String(pos)], ask: Q_NUM };
    return codeEx(rng, t, ["Номерата (индексите) в списъка започват от 0.", "Намери първото число, по-голямо от " + T1 + ", и виж на кое място е, като броиш от 0."],
      "Първото число, по-голямо от " + T1 + ", е " + data[pos] + ". Индексите се броят от 0, затова неговият е " + pos + ". След това pos вече не е -1 и не се променя.");
  });

  /* =================== ГЕНЕРАТОРИ: 7.–9. клас =================== */

  /* --- 7 кл.: относителни и абсолютни адреси при копиране --- */
  var COLL = "ABCDEFGHIJKLMN";
  /* ref = {c, r, ac, ar} – колона, ред и дали са с $ */
  function refStr(f) { return (f.ac ? "$" : "") + COLL[f.c] + (f.ar ? "$" : "") + (f.r + 1); }
  function shiftRef(f, dc, dr) { return { c: f.ac ? f.c : f.c + dc, r: f.ar ? f.r : f.r + dr, ac: f.ac, ar: f.ar }; }
  G("itAddressing", function (rng) {
    var kind = ri(rng, 0, 3); /* 0: двата относителни; 1: вторият абсолютен; 2: смесен $A1; 3: смесен A$1 */
    var r1 = { c: 0, r: ri(rng, 0, 2), ac: false, ar: false }, r2 = { c: 1, r: r1.r, ac: false, ar: false };
    if (kind === 1) { r2 = { c: ri(rng, 4, 6), r: 0, ac: true, ar: true }; }
    if (kind === 2) { r2.ac = true; }
    if (kind === 3) { r2.ar = true; }
    var op = pick(rng, ["+", "*", "-"]), src = { c: 2, r: r1.r }, down = rng() < 0.6;
    var dc = down ? 0 : ri(rng, 1, 2), dr = down ? ri(rng, 1, 5) : 0;
    var dst = { c: src.c + dc, r: src.r + dr };
    var F = function (a, b) { return "=" + refStr(a) + op + refStr(b); };
    var good = F(shiftRef(r1, dc, dr), shiftRef(r2, dc, dr));
    var plain = function (f) { return { c: f.c, r: f.r, ac: false, ar: false }; };
    var wrong = [F(r1, r2), F(shiftRef(plain(r1), dc, dr), shiftRef(plain(r2), dc, dr)), F(shiftRef(r1, dr, dc), shiftRef(r2, dr, dc)),
      F(shiftRef(r1, dc, dr), r2), F(r1, shiftRef(r2, dc, dr))];
    return choiceEx(rng, "В клетка " + COLL[src.c] + (src.r + 1) + " е формулата " + F(r1, r2) + ". Копираш я в клетка " + COLL[dst.c] + (dst.r + 1) + ". Каква ще е формулата там?", good, wrong,
      ["При копиране " + (down ? dr + (dr === 1 ? " ред" : " реда") + " надолу номерата на редовете растат с " + dr : dc + (dc === 1 ? " колона" : " колони") + " надясно буквите на колоните се местят с " + dc) + ".",
        "Знакът $ заключва това, което е точно след него: $A – колоната, $1 – реда."],
      "Копираме с " + (down ? pl(dr, "ред", "реда") + " надолу, затова номерът на реда расте с " + dr : pl(dc, "колона", "колони") + " надясно, затова буквата на колоната се мести с " + dc) + ". " + (kind ? "Частта точно след знака $ не се променя. " : "Няма знак $, затова се променят и двата адреса. ") + "Получава се " + good + ".");
  });

  /* --- 7 кл.: сортиране --- */
  var NAMES = ["Ани", "Борис", "Вера", "Галя", "Дари", "Емил", "Жана", "Иво", "Калин", "Лора", "Мира", "Никола"];
  G("itSort", function (rng) {
    var names = shuffle(rng, NAMES).slice(0, 5), pts = shuffle(rng, [12, 15, 18, 21, 24, 27, 30, 33, 36, 40, 45, 50]).slice(0, 5);
    var rows = names.map(function (n, i) { return { n: n, p: pts[i] }; });
    var desc = rng() < 0.5, place = ri(rng, 1, 5);
    var sorted = rows.slice().sort(function (a, b) { return desc ? b.p - a.p : a.p - b.p; });
    var who = sorted[place - 1].n;
    return choiceEx(rng, "Таблицата има колони „Име“ и „Точки“: " + rows.map(function (r) { return r.n + " – " + r.p; }).join("; ") + ". Сортираш по „Точки“ " + (desc ? "в низходящ" : "във възходящ") + " ред. Кой ще е на " + ["първо", "второ", "трето", "четвърто", "пето"][place - 1] + " място?", who,
      names.filter(function (n) { return n !== who; }),
      [(desc ? "Низходящ значи от най-голямото към най-малкото." : "Възходящ значи от най-малкото към най-голямото."), "Подреди точките и вземи " + ["първото", "второто", "третото", "четвъртото", "петото"][place - 1] + " число."],
      "Подредени: " + sorted.map(function (r) { return r.n + " (" + r.p + ")"; }).join(", ") + ". На " + ["първо", "второ", "трето", "четвърто", "пето"][place - 1] + " място е " + who + ".");
  });

  /* --- 7 кл.: тип на стойност --- */
  var TYPES = ["цяло число (int)", "дробно число (float)", "текст (str)", "логическа стойност (bool)"];
  G("itDataType", function (rng) {
    var k = ri(rng, 0, 3), v;
    if (k === 0) v = String(ri(rng, -50, 500));
    else if (k === 1) v = ri(rng, 0, 99) + "." + ri(rng, 1, 9);
    else if (k === 2) v = pick(rng, ["\"" + ri(rng, 1, 99) + "\"", "\"здравей\"", "\"3.14\"", "\"True\"", "\"България\"", "\"a\""]);
    else v = pick(rng, ["True", "False"]);
    return choiceEx(rng, "От какъв тип е стойността " + v + " в Python?", TYPES[k], TYPES.filter(function (x, i) { return i !== k; }),
      ["Стойност в кавички винаги е текст, каквото и да пише вътре.", "Число с точка е дробно; True и False без кавички са логически стойности."],
      ["Няма кавички, значи не е текст. Няма и десетична точка, затова Python го приема за цяло число – int.",
        "Няма кавички, значи не е текст. Точката отделя дробната част, затова типът е float – дробно число.",
        "Кавичките показват, че това е текст – str. " + (/^"[\d.]+"$/.test(v) ? "Вътре има цифри, но Python ги пази като знаци, а не като число." : v === "\"True\"" ? "Без кавички True щеше да е логическа стойност." : "Без тях Python щеше да търси променлива с такова име."),
        "Думата е без кавички, значи не е текст. True (вярно) и False (невярно) са единствените две стойности от тип bool."][k]);
  });

  /* --- 7 кл.: видео --- */
  G("itVideo", function (rng) {
    var k = ri(rng, 0, 2), fps = pick(rng, [24, 25, 30, 50, 60]), s = ri(rng, 2, 30);
    if (k === 0) return numEx("Видео е с " + fps + " кадъра в секунда и трае " + s + " секунди. От колко кадъра се състои?", fps * s,
      ["Всяка секунда съдържа " + fps + " кадъра.", "Умножи " + fps + " по " + s + "."], "Във всяка секунда се показват " + fps + " кадъра, а секундите са " + s + ". " + fps + " · " + s + " = " + (fps * s) + " кадъра.");
    if (k === 1) return numEx("Анимация има " + (fps * s) + " кадъра и се показва с " + fps + " кадъра в секунда. Колко секунди трае?", s,
      ["Всяка секунда показва " + fps + " кадъра.", "Раздели " + (fps * s) + " на " + fps + "."], "На всеки " + fps + " кадъра минава една секунда. Проверяваме колко такива групи има: " + (fps * s) + " : " + fps + " = " + s + " секунди.");
    var mb = pick(rng, [2, 3, 4, 5, 8, 10]), min = ri(rng, 2, 15);
    return numEx("Една минута видео заема " + mb + " MB. Колко MB заема видео от " + min + " минути?", mb * min,
      ["Всяка минута заема " + mb + " MB.", "Умножи " + mb + " по " + min + "."], "Всяка минута добавя още " + mb + " MB, а минутите са " + min + ". " + mb + " · " + min + " = " + (mb * min) + " MB.");
  });

  /* --- 8 кл.: двоична система --- */
  function bin(n) { return n.toString(2); }
  G("itBinary", function (rng) {
    var k = ri(rng, 0, 1), n = ri(rng, 3, 255);
    if (k === 0) return numEx("Запиши числото " + n + " в двоична бройна система (само с цифрите 0 и 1).", Number(bin(n)),
      ["Дели последователно на 2 и записвай остатъците. Прочети ги отдолу нагоре.", "Или: представи " + n + " като сбор от степени на 2 (128, 64, 32, 16, 8, 4, 2, 1)."],
      (n & (n - 1)) === 0 ? "Числото " + n + " е точна степен на 2. Пишем 1 за него и по една 0 за всяка по-малка степен: " + bin(n) + "." : "Представяме числото като сбор от степени на 2 (…, 16, 8, 4, 2, 1): " + n + " = " + bin(n).split("").map(function (d, i, a) { return d === "1" ? Math.pow(2, a.length - 1 - i) : null; }).filter(function (x) { return x !== null; }).join(" + ") + ". За всяка използвана степен пишем 1, а за всяка пропусната – 0: " + bin(n) + ".");
    return numEx("Двоичното число " + bin(n) + " колко е в десетична система?", n,
      ["Всяка цифра има тегло – степен на 2. Най-дясната цифра е с тегло 1, следващата – 2, после 4, 8, 16, …", "Събери теглата на цифрите, които са 1."],
      (function () {
        var w = bin(n).split("").map(function (d, i, a) { return d === "1" ? Math.pow(2, a.length - 1 - i) : 0; }).filter(Boolean);
        return "Отдясно наляво цифрите имат тегла 1, 2, 4, 8 и така нататък – всяко е два пъти по-голямо. " + (w.length === 1 ? "Единицата е само една и теглото ѝ е " + w[0] + "." : "Събираме теглата само на единиците: " + w.join(" + ") + " = " + n + ".");
      })());
  });
  G("itBinaryOps", function (rng) {
    var k = ri(rng, 0, 2), a, b, r, sign;
    if (k === 0) { a = ri(rng, 3, 63); b = ri(rng, 3, 63); r = a + b; sign = "+"; }
    else if (k === 1) { a = ri(rng, 10, 63); b = ri(rng, 2, a - 1); r = a - b; sign = "−"; }
    else { a = ri(rng, 3, 15); b = ri(rng, 2, 7); r = a * b; sign = "·"; }
    return numEx("Пресметни в двоична система: " + bin(a) + " " + sign + " " + bin(b) + ". Запиши отговора в двоична система.", Number(bin(r)),
      [["В двоична система: 0 + 0 = 0, 0 + 1 = 1, 1 + 1 = 10 (пишеш 0, пренасяш 1).", "В двоична система: 1 − 0 = 1, 1 − 1 = 0, а за 0 − 1 взимаш 1 от съседната цифра отляво: 10 − 1 = 1.", "Умножи по всяка цифра на второто число: по 1 е същото число, по 0 е 0. После събери редовете, всеки изместен с една цифра наляво."][k], "Можеш да провериш: " + bin(a) + " е " + a + ", а " + bin(b) + " е " + b + " в десетична система."],
      (k === 0 ? (a & b ? "Събираме цифрите отдясно наляво. Където има 1 + 1, пишем 0 и пренасяме 1: " : "Събираме цифрите отдясно наляво. Никъде няма 1 + 1, затова нищо не пренасяме: ") + bin(a) + " + " + bin(b) + " = " + bin(r) :
        k === 1 ? (b & ~a ? "Вадим цифрите отдясно наляво. Където имаме 0 − 1, взимаме 1 от цифрата отляво: " : "Вадим цифрите отдясно наляво. Никъде няма 0 − 1, затова нищо не взимаме: ") + bin(a) + " − " + bin(b) + " = " + bin(r) :
        "За всяка единица във второто число пишем първото, изместено наляво, и събираме: " + bin(b).split("").map(function (d, i, q) { return d === "1" ? bin(a << (q.length - 1 - i)) : ""; }).filter(Boolean).join(" + ") + " = " + bin(r)) + ". Проверка: " + bin(a) + " е " + a + ", а " + bin(b) + " е " + b + ". " + a + " " + sign + " " + b + " = " + r + ".");
  });
  G("itHex", function (rng) {
    var k = ri(rng, 0, 2), n = ri(rng, 16, 255), h = n.toString(16).toUpperCase();
    if (k === 0) return numEx("Шестнадесетичното число " + h + " колко е в десетична система?", n,
      ["Цифрите A, B, C, D, E, F означават 10, 11, 12, 13, 14, 15.", "Първата цифра има тегло 16, втората – 1: " + h.charAt(0) + " · 16 + " + h.charAt(1) + "."],
      "Първата цифра показва колко пъти има по 16, а втората – колко единици остават." + (/[A-F]/.test(h) ? " Буквите A–F са числата от 10 до 15." : "") + " " + h + " = " + parseInt(h.charAt(0), 16) + " · 16 + " + parseInt(h.charAt(1), 16) + " = " + n + ".");
    if (k === 1) {
      var w1 = ((n + 16) % 256 || 17).toString(16).toUpperCase(), w2 = h.split("").reverse().join(""), w3 = (n + 1).toString(16).toUpperCase(), w4 = String(n);
      return choiceEx(rng, "Как се записва числото " + n + " в шестнадесетична система?", h, [w2, w1, w3, w4],
        ["Раздели " + n + " на 16. Частното е първата цифра, остатъкът – втората.", "Ако частното или остатъкът е от 10 до 15, пиши буква: A = 10, B = 11, …, F = 15."],
        n + " = " + Math.floor(n / 16) + " · 16 + " + (n % 16) + ". Частното е първата цифра, а остатъкът – втората." + [Math.floor(n / 16), n % 16].filter(function (v, i, q) { return v > 9 && q.indexOf(v) === i; }).map(function (v) { return " Числото " + v + " се пише с буквата " + v.toString(16).toUpperCase() + "."; }).join("") + " Получава се " + h + ".");
    }
    var d = ri(rng, 8, 15), hd = d.toString(16).toUpperCase(), b4 = ("000" + bin(d)).slice(-4);
    return numEx("Всяка шестнадесетична цифра е 4 двоични цифри. Запиши шестнадесетичната цифра " + hd + " с 4 двоични цифри.", Number(b4),
      ["Цифрата " + hd + " е числото " + d + " в десетична система.", "Представи " + d + " като сбор от 8, 4, 2 и 1."],
      d === 8 ? "8 е точно първото от числата 8, 4, 2 и 1. Пишеш 1 за него и 0 за другите три: 1000." : (d > 9 ? hd + " = " : "") + d + " = " + [8, 4, 2, 1].filter(function (x) { return d & x; }).join(" + ") + ". Пишеш 1 за всяко използвано число и 0 за всяко неизползвано: " + b4 + ".");
  });

  /* --- 8 кл.: компресия --- */
  G("itCompress", function (rng) {
    var k = ri(rng, 0, 1), S0 = pick(rng, [20, 40, 50, 80, 100, 200, 400, 500]), p = pick(rng, [10, 20, 25, 40, 50, 60, 75, 80, 90]), C0 = S0 * (100 - p) / 100;
    if (k === 0) return numEx("Файл от " + S0 + " MB след архивиране заема " + fmt(C0) + " MB. С колко процента е намалял размерът?", p,
      ["Намалението е " + S0 + " − " + fmt(C0) + " MB.", "Раздели намалението на първоначалния размер и умножи по 100."],
      "Файлът е станал с " + S0 + " − " + fmt(C0) + " = " + fmt(S0 - C0) + " MB по-малък. Сравняваме с първоначалния размер: " + fmt(S0 - C0) + " : " + S0 + " · 100 = " + p + " %.", "%");
    return numEx("Архивирането намалява файл от " + S0 + " MB с " + p + " %. Колко MB заема архивът?", C0,
      ["Остават " + (100 - p) + " % от файла.", "Пресметни " + (100 - p) + " % от " + S0 + "."],
      "Щом намалява с " + p + " %, остават 100 − " + p + " = " + (100 - p) + " %. " + S0 + " · " + (100 - p) + " : 100 = " + fmt(C0) + " MB.", "MB");
  });

  /* --- 8 кл.: колко възможни пароли --- */
  G("itPasswords", function (rng) {
    var k = ri(rng, 0, 3);
    if (k === 0) { var n = ri(rng, 3, 6); return numEx("ПИН кодът е от " + n + " цифри (0–9). Колко различни ПИН кода има?", Math.pow(10, n),
      ["За всяко място има 10 възможности.", "Правило за умножение: 10 · 10 · … (" + n + " пъти)."], "На всяко от " + n + "-те места може да стои всяка от 10-те цифри, затова умножаваме: 10 на степен " + n + " = " + Math.pow(10, n) + " кода."); }
    if (k === 1) { var m = ri(rng, 2, 3); return numEx("Парола от " + m + " малки латински букви (26 букви). Колко различни пароли има?", Math.pow(26, m),
      ["За всяко място има 26 възможности.", "Умножи 26 по себе си " + m + " пъти."], "На всяко от " + m + "-те места може да стои всяка от 26-те букви, затова умножаваме: 26 на степен " + m + " = " + Math.pow(26, m) + " пароли."); }
    if (k === 2) { var q = ri(rng, 2, 3); return numEx("Парола от " + q + " знака; всеки знак е малка латинска буква (26) или цифра (10). Колко различни пароли има?", Math.pow(36, q),
      ["За всяко място има 26 + 10 = 36 възможности.", "Умножи 36 по себе си " + q + " пъти."], "На всяко място има 26 + 10 = 36 възможности, а местата са " + q + ": 36 на степен " + q + " = " + Math.pow(36, q) + " пароли."); }
    var al = pick(rng, [10, 26, 36, 62]);
    return numEx("Паролата е от знаци, всеки от които има " + al + " възможности. Колко пъти се увеличава броят на възможните пароли, ако добавиш още един знак?", al,
      ["Новият знак може да е всеки от " + al + " възможни.", "Всяка стара парола дава " + al + " нови."], "След всяка стара парола може да се сложи всеки от " + al + "-те знака. Така от една парола стават " + al + ". Затова дългите пароли са по-сигурни.");
  });

  /* --- 9 кл.: време за изтегляне --- */
  G("itDownload", function (rng) {
    var k = ri(rng, 0, 1), sp = pick(rng, [8, 10, 16, 20, 40, 50, 80, 100]), t = ri(rng, 2, 60), mb = sp * t / 8;
    while (mb % 1 !== 0) { t++; mb = sp * t / 8; }
    if (k === 0) return numEx("Файл от " + mb + " MB (мегабайта) се изтегля със скорост " + sp + " Mbit/s (мегабита в секунда). За колко секунди ще се изтегли? (1 байт = 8 бита)", t,
      ["Първо превърни мегабайтите в мегабити: умножи по 8.", "Раздели мегабитите на скоростта: " + (mb * 8) + " : " + sp + "."],
      "Скоростта е в мегабити, затова превръщаме и файла в мегабити. Всеки байт е 8 бита: " + mb + " · 8 = " + (mb * 8) + " Mbit. За секунда минават " + sp + " от тях: " + (mb * 8) + " : " + sp + " = " + t + " секунди.");
    return numEx("Връзката е " + sp + " Mbit/s. Колко MB (мегабайта) се изтеглят за " + t + " секунди? (1 байт = 8 бита)", mb,
      ["За " + t + " секунди се изтеглят " + sp + " · " + t + " мегабита.", "Раздели мегабитите на 8, за да получиш мегабайти."],
      "Всяка секунда минават " + sp + " мегабита: " + sp + " · " + t + " = " + (sp * t) + " Mbit. На всеки 8 бита се пада 1 байт, затова делим на 8: " + (sp * t) + " : 8 = " + mb + " MB.");
  });

  /* --- 9 кл.: правилен IPv4 адрес --- */
  G("itIp", function (rng) {
    var oct = function () { return ri(rng, 0, 255); };
    var good = function () { return [pick(rng, [10, 172, 192, 8, 85, 212]), oct(), oct(), ri(rng, 1, 254)].join("."); };
    var bads = [
      function () { return [ri(rng, 1, 255), ri(rng, 256, 999), oct(), oct()].join("."); },
      function () { return [oct(), oct(), oct()].join("."); },
      function () { return [oct(), oct(), oct(), oct(), oct()].join("."); },
      function () { return [oct(), oct(), oct(), ri(rng, 300, 400)].join("."); },
      function () { return [oct(), oct(), "-" + ri(rng, 1, 9), oct()].join("."); }
    ];
    var hints = ["IPv4 адресът има точно 4 числа, разделени с точки.", "Всяко от четирите числа е от 0 до 255 (един байт)."];
    if (ri(rng, 0, 1) === 0) {
      var g = good();
      return choiceEx(rng, "Кой запис е правилен IPv4 адрес?", g, shuffle(rng, bads).map(function (f) { return f(); }), hints,
        g + " има 4 числа от 0 до 255. Другите имат число извън 0–255 или грешен брой части.");
    }
    var b = pick(rng, bads)(), goods = [good(), good(), good()];
    return choiceEx(rng, "Кой запис НЕ е правилен IPv4 адрес?", b, goods, hints,
      (function () {
        var q = b.split("."), out = q.filter(function (v) { return +v < 0 || +v > 255; });
        return q.length !== 4 ? "Адресът трябва да има точно 4 числа, а тук са " + q.length + ". Другите три записа имат по 4 числа от 0 до 255." : "Всяко число трябва да е от 0 до 255, а " + String(out[0]).replace("-", "−") + " е извън тези граници. Другите три записа са правилни.";
      })());
  });

  /* --- 9 кл.: COUNTIF, SUMIF, IF --- */
  G("itCountIf", function (rng) {
    var k = ri(rng, 0, 2), vals = [], i;
    for (i = 0; i < 6; i++) vals.push(ri(rng, 2, 6));
    var cells = vals.map(function (v, j) { return "B" + (j + 2) + " = " + v; }).join(", ");
    if (k === 0) {
      var op = pick(rng, [">=", ">", "<", "="]), lim = ri(rng, 3, 5);
      var test = function (v) { return op === ">=" ? v >= lim : op === ">" ? v > lim : op === "<" ? v < lim : v === lim; };
      var c = vals.filter(test).length;
      return numEx("Оценките са: " + cells + ". Какво показва =COUNTIF(B2:B7;\"" + esc(op) + lim + "\")?", c,
        ["COUNTIF брои клетките в областта, които отговарят на условието.", "Провери шестте оценки за условието " + esc(op) + " " + lim + "."],
        c ? "COUNTIF брои клетките, а не събира числата в тях. Условието " + esc(op) + lim + " е вярно за " + vals.map(function (v, j) { return test(v) ? "B" + (j + 2) + " (" + v + ")" : ""; }).filter(Boolean).join(", ") + " – общо " + c + "." : "COUNTIF брои клетките, за които условието " + esc(op) + lim + " е вярно. Тук няма нито една такава оценка, затова резултатът е 0.");
    }
    if (k === 1) {
      var lim2 = ri(rng, 3, 5), s = vals.filter(function (v) { return v > lim2; }).reduce(function (a, b) { return a + b; }, 0);
      return numEx("Оценките са: " + cells + ". Какво показва =SUMIF(B2:B7;\"&gt;" + lim2 + "\")?", s,
        ["SUMIF събира само клетките, които отговарят на условието.", "Събери оценките, по-големи от " + lim2 + "."],
        (function () {
          var big = vals.filter(function (v) { return v > lim2; });
          return "Условието &gt;" + lim2 + " значи строго по-голямо, без самото " + lim2 + ". " + (big.length > 1 ? "SUMIF събира само такива оценки: " + big.join(" + ") + " = " + s + "." : big.length ? "Такава оценка има само една – " + s + ", затова тя е и сборът." : "Такава оценка няма, затова сборът е 0.");
        })());
    }
    var p = ri(rng, 20, 100), border = pick(rng, [40, 50, 60]); if (p === border) p++;
    var pass = p >= border;
    return choiceEx(rng, "В B2 е " + p + ". В C2 е =IF(B2&gt;=" + border + ";\"издържал\";\"неиздържал\"). Какво показва C2?", pass ? "издържал" : "неиздържал",
      [pass ? "неиздържал" : "издържал", "TRUE", "B2"],
      ["IF(условие; ако е вярно; ако не е вярно).", "Провери дали " + p + " е по-голямо или равно на " + border + "."],
      p + (pass ? " ≥ " : " &lt; ") + border + ", значи условието " + (pass ? "е вярно и IF показва втория аргумент: „издържал“." : "не е вярно и IF показва третия аргумент: „неиздържал“."));
  });

  /* =================== 3. КЛАС =================== */
  add({ id: "it.g3.information",
    lesson: [
      { type: "text", html: "<p>Около нас има много <b>информация</b>. Тя бива различни видове:</p><ul><li><b>текст</b> – думи и изречения;</li><li><b>числа</b> – цени, часове, точки в игра;</li><li><b>звук</b> – музика, глас, сигнал;</li><li><b>изображение</b> – снимка, рисунка, карта;</li><li><b>видео</b> – движещи се картини, често със звук.</li></ul>" },
      { type: "example", html: "<p>Книжката с приказки съдържа текст и изображения. Песента по радиото е звук. Филмът е видео.</p>" },
      { type: "tip", html: "<p>Питай се: с кое сетиво я приемам? Ако я <b>слушам</b> – звук. Ако я <b>гледам</b> и тя се движи – видео.</p>" }
    ],
    exercises: [
      C("Какъв вид информация е песен, която слушаш?", ["текст", "звук", "изображение", "число"], 1, ["Песента се приема с ушите.", "Можеш ли да я видиш, или само я чуваш?"], "Песента е звукова информация."),
      C("Какъв вид информация е снимка на твоя клас?", ["видео", "звук", "изображение", "текст"], 2, ["Снимката не се движи и не издава звук.", "Гледаш я с очите, а думи за четене няма."], "На снимката всички стоят неподвижно и мълчат. Ако се движеха и говореха, щеше да е видео."),
      C("Какъв вид информация е 7:45 на часовника?", ["число", "звук", "видео", "изображение"], 0, ["Часът се записва с цифри.", "С такива знаци смяташ и по математика."], "Часът е числова информация."),
      M("Кои от тези съдържат видео?", ["анимационен филм", "приказка в книжка", "запис от мача", "песен по радиото"], [0, 2], ["Видеото е движещи се картини.", "Книжката и радиото нямат движещи се картини."], "Филмът и записът от мача са видео."),
      M("Кои са видове информация?", ["текст", "звук", "изображение", "мишка"], [0, 1, 2], ["Мишката е предмет, с който работим.", "Информацията може да се чете, слуша или гледа."], "Текст, звук и изображение са видове информация. Мишката е устройство."),
      C("Писмо от баба, написано с думи, е:", ["звук", "текст", "видео", "число"], 1, ["Писмото се чете.", "Съставено е от думи и изречения."], "Разбираш какво казва баба, като прочетеш думите ѝ. Ако ти говореше по телефона, щеше да е звук."),
      C("Какъв вид информация е карта на града?", ["звук", "изображение", "видео", "число"], 1, ["Картата се гледа и не се движи.", "Тя не се движи и не звучи. Как се казва такава картина?"], "Картата показва улиците с линии и цветове. Разглеждаш я като рисунка, а нищо в нея не се движи."),
      C("Какъв вид информация е звънецът за междучасие?", ["текст", "изображение", "звук", "видео"], 2, ["Звънеца го чуваме.", "С кое сетиво го приемаме – зрение или слух?"], "Звънецът е звуков сигнал – звук."),
      C("Какъв вид информация е цената 3 евро на етикета?", ["звук", "видео", "изображение", "число"], 3, ["Цената се записва с цифри.", "Цифрите записват какво?"], "Цифрата 3 казва колко струва стоката. С числа можем да смятаме: две такива неща струват 3 + 3 = 6 евро."),
      M("Кои съдържат звук?", ["гласово съобщение от мама", "песен по радиото", "снимка от екскурзията", "рисунка с флумастери"], [0, 1], ["Звукът се чува с ушите.", "Снимката и рисунката само се гледат."], "Гласът на мама и песента стигат до теб и със затворени очи. Рисунката и снимката мълчат, затова трябва да ги видиш.")
    ] });

  add({ id: "it.g3.devices",
    lesson: [
      { type: "text", html: "<p><b>Дигитални устройства</b> са компютър, лаптоп, таблет, смартфон, умен часовник.</p><ul><li><b>Стационарни</b> – стоят на едно място (настолен компютър).</li><li><b>Мобилни</b> – носим ги с нас (смартфон, таблет, лаптоп).</li></ul>" },
      { type: "example", html: "<p>Допълнителни устройства:</p><ul><li><b>клавиатура</b> – пишем букви и цифри;</li><li><b>мишка</b> – посочваме и щракваме;</li><li><b>екран</b> – виждаме картината;</li><li><b>принтер</b> – печатаме на хартия;</li><li><b>тонколони</b> и слушалки – чуваме звук.</li></ul>" },
      { type: "tip", html: "<p>Работата започва с включване и <b>влизане</b> в профила. Завършва с <b>изключване</b> от менюто, а не с издърпване на кабела.</p>" }
    ],
    exercises: [
      C("С кое устройство отпечатваш рисунка на хартия?", ["тонколони", "принтер", "мишка", "клавиатура"], 1, ["Търсим устройство, което дава лист хартия.", "Вътре в него има хартия и мастило."], "Принтерът получава рисунката от компютъра и я пренася върху лист. Мишката и клавиатурата само подават команди."),
      C("Кое устройство е мобилно?", ["настолен компютър", "смартфон", "голям принтер", "стационарен монитор"], 1, ["Мобилно значи, че го носиш със себе си.", "Кое може да сложиш в джоба?"], "Смартфонът има батерия и работи и навън. Настолният компютър е тежък и трябва да е включен в контакта."),
      C("С кое устройство чуваш музика от компютъра?", ["тонколони", "клавиатура", "мишка", "екран"], 0, ["Музиката е звук.", "Обикновено са две и стоят до монитора."], "Тонколоните възпроизвеждат звука."),
      M("Кои устройства са мобилни?", ["таблет", "лаптоп", "настолен компютър", "смартфон"], [0, 1, 3], ["Мобилните се носят лесно.", "Настолният компютър стои на бюрото."], "И трите имат батерия и се събират в раницата. Настолният компютър е от няколко части и му трябва контакт."),
      C("Как е правилно да приключиш работа с компютъра?", ["Издърпваш кабела.", "Затваряш програмите и избираш „Изключване“ от менюто.", "Натискаш силно екрана.", "Оставяш го включен завинаги."], 1, ["Компютърът трябва да запази всичко, преди да спре.", "Изключването става през менюто."], "Затваряш програмите и избираш „Изключване“. Така нищо не се губи."),
      C("С кое устройство посочваш и щракваш върху екрана?", ["принтер", "мишка", "тонколони", "микрофон"], 1, ["Устройството има бутони и се плъзга по масата.", "Името му е като на малко животно."], "Плъзгаш мишката по бюрото и стрелката на екрана тръгва в същата посока. С бутона избираш това, което тя сочи."),
      C("Кое устройство е стационарно?", ["смартфон", "таблет", "настолен компютър", "умен часовник"], 2, ["Стационарно значи, че стои на едно място.", "Кое не носиш със себе си?"], "Настолният компютър стои на бюрото – той е стационарен."),
      C("С кое устройство пишеш букви и цифри?", ["клавиатура", "принтер", "тонколони", "екран"], 0, ["Стои пред екрана и има много бутони.", "Всеки клавиш е буква или цифра."], "Всеки клавиш изпраща своя знак към компютъра. Екранът само показва какво е написано."),
      C("На кое устройство виждаш картината от компютъра?", ["мишка", "екран", "клавиатура", "слушалки"], 1, ["Картината се гледа с очите.", "Това е голямата светеща част."], "Компютърът праща картината към екрана и той я показва. С мишката и клавиатурата му казваш какво да прави."),
      M("Кои са дигитални устройства?", ["таблет", "умен часовник", "молив", "лаптоп"], [0, 1, 3], ["Дигиталното устройство работи с ток и изпълнява програми.", "Моливът е просто пособие."], "В таблета, часовника и лаптопа има малък компютър, който изпълнява програми. Моливът пише и без ток, и без програми.")
    ] });

  add({ id: "it.g3.keyboard",
    lesson: [
      { type: "text", html: "<p>Важни клавиши:</p><ul><li><b>Shift</b> – задържан, дава главна буква;</li><li><b>Caps Lock</b> – включва главни букви за всички букви;</li><li><b>интервал</b> (най-дългият клавиш) – празно място между думите;</li><li><b>Enter</b> – нов ред;</li><li><b>Backspace</b> – трие знака <b>преди</b> курсора;</li><li><b>Delete</b> – трие знака <b>след</b> курсора.</li></ul>" },
      { type: "example", html: "<p>За да напишеш „Ани“: задържаш <b>Shift</b> и натискаш А, после пускаш Shift и пишеш „ни“.</p>" },
      { type: "tip", html: "<p>Езикът на клавиатурата (български или английски) се сменя с клавишна комбинация, например <b>Alt + Shift</b>, или от иконата на езика на екрана.</p>" }
    ],
    exercises: [
      C("Кой клавиш прави празно място между думите?", ["Enter", "интервалът", "Shift", "Delete"], 1, ["Това е най-дългият клавиш.", "Стои в средата на най-долния ред."], "Без празно място думите се слепват: „мамачете“. С интервала става „мама чете“. Enter би те пратил на нов ред."),
      C("Кой клавиш задържаш, за да напишеш една главна буква?", ["Enter", "Backspace", "Shift", "Esc"], 2, ["Задържаш го и натискаш буквата.", "Името му започва с S."], "Задържаш Shift и натискаш буквата."),
      C("Курсорът е след буква. Кой клавиш я изтрива?", ["Backspace", "Enter", "Shift", "интервалът"], 0, ["Буквата е преди курсора.", "Клавишът със стрелка наляво над Enter трие назад."], "Backspace трие знака преди курсора."),
      C("Как минаваш на нов ред?", ["с интервала", "с Enter", "с Shift", "с Caps Lock"], 1, ["Клавишът е голям, вдясно.", "С него потвърждаваме и минаваме на нов ред."], "Enter премества курсора в началото на следващия ред. С интервала оставаш на същия ред, само малко по-надясно."),
      C("Пишеш, но излизат латински букви вместо български. Какво правиш?", ["Рестартираш компютъра.", "Сменяш езика на клавиатурата.", "Натискаш Enter.", "Изтриваш програмата."], 1, ["Клавишите са същите, но буквите са други.", "Това става с Alt + Shift или от иконата долу на екрана."], "Един и същ клавиш може да пише българска или латинска буква. Компютърът е наред, само е избран друг език."),
      M("Кои клавиши трият текст?", ["Backspace", "Delete", "Enter", "Shift"], [0, 1], ["Единият трие назад, другият – напред.", "Enter и Shift не трият."], "Backspace маха знака преди курсора, а Delete – знака след него. Enter прави нов ред, а Shift – главна буква."),
      C("Кой клавиш включва главни букви за всички букви, докато не го натиснеш пак?", ["Shift", "Caps Lock", "Enter", "Backspace"], 1, ["Не се задържа, а се натиска веднъж.", "На него пише „Caps“ – главни букви."], "Натискаш Caps Lock веднъж и той остава включен. Shift дава главна буква само докато го държиш."),
      C("Курсорът е преди буква. Кой клавиш я изтрива?", ["Backspace", "Delete", "Enter", "Shift"], 1, ["Буквата е след курсора.", "Backspace трие назад, а другият клавиш – напред."], "Delete трие знака след курсора."),
      T("Кой е най-дългият клавиш на клавиатурата?", ["интервал", "интервалът", "space", "спейс", "спейсбар", "spacebar", "space bar", "шпация", "шпацията"], ["С него правим празно място между думите.", "Думата започва с „инт…“."], "Натискаме го след почти всяка дума. Дълъг е, за да го стигат лесно и двата палеца."),
      C("Искаш да напишеш „Ива“. Какво правиш за първата буква?", ["задържаш Shift и натискаш И", "натискаш Enter и И", "натискаш Delete и И", "натискаш интервала"], 0, ["Първата буква е главна.", "Главна буква се пише със задържан клавиш."], "Задържаш Shift и натискаш И. После пускаш Shift и пишеш „ва“.")
    ] });

  add({ id: "it.g3.health",
    lesson: [
      { type: "text", html: "<p>Дългата работа пред екрана уморява очите, гърба и ръцете. Пази се:</p><ul><li>седи изправен, краката стъпват на пода;</li><li>екранът е на разстояние около една изпъната ръка;</li><li>стаята е добре осветена, екранът не блести;</li><li>звукът в слушалките е тих;</li><li>прави почивка на всеки 20–30 минути: стани, раздвижи се, погледни надалеч.</li></ul>" },
      { type: "tip", html: "<p>Правило за очите: на всеки 20 минути гледай нещо далечно поне 20 секунди.</p>" }
    ],
    exercises: [
      C("Колко далеч трябва да е екранът от очите?", ["колкото е дълъг пръстът", "около една изпъната ръка", "долепен до носа", "в другата стая"], 1, ["Близкият екран уморява очите.", "Седни пред екрана и опитай да го докоснеш с върха на пръстите."], "Ако екранът е много близо, очите се напрягат. Ако е много далеч, се навеждаш, за да четеш, и гърбът се уморява."),
      C("Колко често е добре да правиш почивка от екрана?", ["на всеки 20–30 минути", "веднъж на ден, вечерта", "никога", "само когато заспиш"], 0, ["Почивката трябва да е често.", "Не чакай да те заболят очите."], "На всеки 20–30 минути – стани и се раздвижи."),
      M("Кои навици пазят здравето ти пред компютъра?", ["седиш изправен", "слушаш много силно в слушалките", "правиш почивки", "стаята е добре осветена"], [0, 2, 3], ["Силният звук вреди на слуха.", "Всичко останало помага."], "Изправеният гръб не боли, почивките отпускат очите, а на светло не се напрягаш. Силният звук вреди на слуха."),
      C("Какво правиш при почивка от екрана?", ["играеш на телефона", "ставаш и гледаш надалеч", "приближаваш екрана до очите", "увеличаваш звука"], 1, ["Почивката е за очите и тялото.", "Телефонът също е екран."], "Пред екрана очите дълго гледат наблизо, а тялото не мърда. Далечният поглед отпуска очите, а движението – гърба."),
      C("Как да е звукът в слушалките?", ["тих", "колкото може по-силен", "с пукане", "без значение"], 0, ["Силният звук уврежда слуха.", "Трябва да чуваш и какво става около теб."], "В ухото има нежни части, които силният звук може да увреди за цял живот. С тих звук чуваш и ако някой те вика."),
      M("Кое е правилно за работното място?", ["краката стъпват на пода", "екранът блести от слънцето", "мишката е близо до ръката", "столът е удобен"], [0, 2, 3], ["Блестящият екран уморява очите.", "Другите неща помагат."], "Така гърбът и краката имат опора, а ръката не се протяга. Ако слънцето блести в екрана, присвиваш очи и те се уморяват."),
      C("Къде е добре да са краката, докато седиш на компютъра?", ["стъпват на пода", "свити на стола", "на бюрото", "висят във въздуха"], 0, ["Помисли за удобна и права стойка.", "Краката трябва да имат опора."], "Краката стъпват на пода. Така гърбът е изправен."),
      C("Слънцето блести в екрана. Какво правиш?", ["приближавам екрана", "дърпам пердето или местя екрана", "намалявам екрана и присвивам очи", "продължавам така"], 1, ["Блестящият екран уморява очите.", "Трябва да махнеш отблясъка."], "Дърпаш пердето или местиш екрана. Така отблясъкът изчезва."),
      N("По правилото за очите: на всеки 20 минути гледаш надалеч поне колко секунди?", 20, ["Правилото е с едно и също число два пъти.", "„На всеки 20 минути – поне … секунди“."], "Поне 20 секунди гледаш нещо далечно.", "секунди"),
      M("Какво уморява тялото при работа с компютър?", ["много часове без почивка", "изгърбена стойка", "кратки разходки", "екран твърде близо до очите"], [0, 1, 3], ["Едно от действията е полезно.", "Разходката е почивка."], "Гърбът се изморява от лошата стойка, а очите – от близкия екран. Разходката ги отпуска, затова прави почивки.")
    ] });

  add({ id: "it.g3.identity",
    lesson: [
      { type: "text", html: "<p><b>Физическата идентичност</b> е кой си в живота: име, лице, адрес. <b>Дигиталната идентичност</b> е как се представяш в мрежата: <b>потребителско име</b>, <b>аватар</b> (картинка вместо снимка), профил.</p>" },
      { type: "example", html: "<p>Профил в учебна платформа: потребителско име <b>zvezda_7</b>, аватар – рисувано коте, парола – тайна.</p>" },
      { type: "tip", html: "<p><b>Паролата е тайна.</b> Казваш я само на родител. Добрата парола е дълга, с букви и цифри, и не е името ти или рожденият ти ден.</p>" }
    ],
    exercises: [
      C("Кое е най-добре да е аватар в профила ти?", ["твоя снимка с адреса ти", "рисувана картинка", "снимка на личната ти карта", "снимка на дома ти"], 1, ["Аватарът не трябва да издава кой си и къде живееш.", "Твоята снимка показва кой си."], "Рисувано коте не показва лицето ти, нито къде живееш. Така непознат не може да те разпознае по картинката."),
      C("На кого можеш да кажеш паролата си?", ["на най-добрия си приятел", "на родител", "на всеки, който пита", "на непознат в играта"], 1, ["Паролата е тайна.", "Само възрастен, на когото имаш доверие вкъщи."], "Родителят ти помага, ако забравиш паролата или стане проблем. Приятелят може да я каже на друг, дори без да иска."),
      C("Коя парола е най-сигурна?", ["12345", "мария", "Slon!Leti7Mnogo", "парола"], 2, ["Лесните пароли се отгатват бързо.", "Дълга, с букви, цифри и знаци."], "Slon!Leti7Mnogo е дълга и смесена – трудно се отгатва."),
      C("Потребителското име е част от:", ["физическата идентичност", "дигиталната идентичност", "адреса", "рождения ден"], 1, ["Потребителското име го има само в мрежата.", "Как се представяш онлайн."], "Име като zvezda_7 те представя в мрежата. В живота хората те познават по лицето и по гласа."),
      M("Кои неща са част от дигиталната ти идентичност?", ["потребителско име", "аватар", "ръстът ти", "профил в игра"], [0, 1, 3], ["Ръстът е част от реалния ти вид.", "Другите са в мрежата."], "Профилът, потребителското име и аватарът те представят в мрежата. Ръстът е част от тялото ти и се мери с метър."),
      C("Довършил си работа на училищния компютър. Какво правиш с профила?", ["оставям го отворен", "излизам от профила", "казвам паролата на съседа", "записвам паролата на дъската"], 1, ["Следващият ще седне на същия компютър.", "Затвори профила си."], "Излизаш от профила, за да не го ползва друг."),
      C("Как се нарича картинката, която те представя в профила вместо снимка?", ["парола", "аватар", "адрес", "папка"], 1, ["Тя може да е рисувано животно или герой.", "Думата започва с „ав…“."], "Другите играчи го виждат до името ти, например рисувано коте. Паролата не е картинка, а тайни знаци само за теб."),
      C("Кое потребителско име е най-безопасно?", ["IvanPetrov2015", "zelena_zvezda", "ivan_ul_Rakovski_5", "Ivan_tel_0888123456"], 1, ["Не издавай име, адрес или телефон.", "Измисленото име не казва кой си."], "„zelena_zvezda“ е измислено и не издава лични данни."),
      C("Коя парола е слаба?", ["Riba!Pluva9", "Ivan2015", "Mech_Na_Luna3", "7Zaeka!Tichat"], 1, ["Слабата парола лесно се познава.", "Името и годината на раждане са лесни за отгатване."], "„Ivan2015“ е слаба: съдържа име и година."),
      M("Кои неща са част от физическата ти идентичност?", ["името ти", "лицето ти", "аватарът ти в играта", "адресът ти"], [0, 1, 3], ["Физическата е кой си в живота.", "Аватарът е в мрежата."], "Името, лицето и адресът са физическата идентичност. Аватарът е дигитален.")
    ] });

  add({ id: "it.g3.personal-data",
    lesson: [
      { type: "text", html: "<p><b>Лични данни</b> са: трите ти имена, адрес, телефон, училище, снимки, пароли. Не ги пиши в игри, чатове и форуми.</p>" },
      { type: "example", html: "<p>Непознат в игра пише: „Колко си голям? В кое училище учиш?“ Не отговаряш. Казваш на родител или учител.</p>" },
      { type: "tip", html: "<p>Ако нещо в мрежата те плаши, обижда или е странно: <b>спри</b>, <b>не отговаряй</b>, <b>кажи на възрастен</b>. Не си виновен, когато ти пишат лоши неща.</p>" }
    ],
    exercises: [
      M("Кои са лични данни?", ["адресът ти", "любимият ти цвят", "телефонът ти", "паролата ти"], [0, 2, 3], ["Лични данни са тези, по които могат да те намерят или да влязат в профила ти.", "Любимият цвят не издава кой си."], "По телефона и адреса непознат може да те открие, а с паролата – да влезе в профила ти. Един цвят го харесват много деца."),
      C("Непознат в игра те пита къде живееш. Какво правиш?", ["казвам само улицата, но не и номера", "не отговарям и казвам на възрастен", "пращам снимка на къщата", "питам го къде живее той"], 1, ["Адресът е личен.", "Кой трябва да знае, че непознат те разпитва?"], "И само по улицата непознат може да те намери. Не знаеш кой пита в играта, затова кажи на родител или учител."),
      C("Получаваш съобщение „Спечели телефон! Напиши паролата си.“ Какво е това?", ["истинска награда", "опит за измама", "съобщение от учителя", "грешка на компютъра"], 1, ["Честен сайт не иска паролата ти със съобщение.", "Наградите за пароли са капан."], "С паролата измамникът влиза в профила ти, а телефон няма. Не пиши нищо и кажи на възрастен."),
      C("Някой ти пише обидни неща в чата. Кое е правилно?", ["отговарям със същото", "казвам на възрастен и не отговарям", "крия се и не казвам на никого от вкъщи", "давам му паролата си"], 1, ["Отговорът с обида влошава нещата.", "Кой може да спре това, ако ти не можеш?"], "С обида в отговор караницата расте. Възрастният може да запази съобщенията и да спре човека. Вината не е твоя."),
      M("Какво можеш да споделиш в училищна игра?", ["измисленото си потребителско име", "домашния си адрес", "аватара си", "паролата си"], [0, 2], ["Адресът и паролата са тайни.", "Измисленото име и аватарът не издават кой си."], "Рисуваният аватар и измисленото име не казват кой си. С адреса могат да те намерят, а с паролата – да влязат в профила ти."),
      C("Нов приятел от мрежата иска да се видите. Какво правиш?", ["отивам сам, но на място с много хора", "казвам на родителите си", "не казвам на никого", "пращам му адреса"], 1, ["Не знаеш кой е наистина.", "Кой трябва да знае за тази покана?"], "В мрежата всеки може да се представи за дете. Не ходи сам, дори на място с много хора. Кажи на родителите си."),
      C("Кое е лична информация, която не пишеш в чата на игра?", ["любимият ти цвят", "трите ти имена и училището", "че обичаш котки и да рисуваш", "аватарът ти"], 1, ["Личните данни показват кой си и къде си.", "По кое от тези неща непознат може да те намери?"], "По името и училището непознат може да те намери. Любимият цвят и котките не казват къде си."),
      C("Непознат в мрежата иска твоя снимка. Какво правиш?", ["пращам веднага", "не пращам и казвам на родител", "пращам снимка на приятел", "пращам, ако изглежда мил и учтив"], 1, ["Снимките са лични данни.", "Непознатият може да не е този, за когото се представя."], "Изпратената снимка не можеш да си върнеш, а друг може да я разпраща. Учтиви думи пишат и хора с лоши намерения."),
      C("Какво правиш, ако в мрежата видиш нещо, което те плаши?", ["спирам и казвам на възрастен", "пазя го в тайна", "пращам го на приятели", "продължавам да гледам до края"], 0, ["Не си сам – има кой да помогне.", "Трябва ли да гледаш нещо, което те плаши?"], "Като спреш, страшното изчезва от екрана. Възрастният ще те успокои и ще помогне то да не се появи пак."),
      M("Кои от тези не бива да пишеш в публичен чат?", ["телефона си", "паролата си", "любимата си игра", "адреса си"], [0, 1, 3], ["Едно от нещата не издава кой си.", "Любимата игра не е лична информация."], "Телефонът, паролата и адресът са лични данни.")
    ] });

  add({ id: "it.g3.algorithm",
    lesson: [
      { type: "text", html: "<p><b>Алгоритъм</b> е поредица от ясни стъпки, които водят до резултат. Редът на стъпките е важен.</p>" },
      { type: "example", html: "<p>Как да измиеш ръцете си:</p><ol><li>Пусни водата.</li><li>Намокри ръцете.</li><li>Сапуниса ги.</li><li>Изплакни ги.</li><li>Спри водата.</li><li>Подсуши ги.</li></ol>" },
      { type: "tip", html: "<p>Компютърът прави точно това, което му кажеш, и в този ред. Затова командите трябва да са ясни и точни.</p>" }
    ],
    exercises: [
      C("Коя стъпка е първа, когато пишеш писмо на хартия?", ["пускаш го в пощата", "взимаш лист и химикалка", "залепваш марка", "пишеш адреса на плика"], 1, ["Не можеш да пишеш без лист.", "Подготовката е първа."], "За марката, плика и пощата вече трябва да има готово писмо. А то се пише на лист с химикалка."),
      T("Как се нарича поредица от ясни стъпки, които водят до резултат?", ["алгоритъм"], ["Думата започва с „алго“.", "Тя е основата на програмирането."], "Рецептата за палачинки е алгоритъм: стъпките са ясни и подредени, а накрая има палачинки."),
      C("Правиш сандвич. Коя стъпка е преди „сложи сиренето“?", ["изяж сандвича", "отрежи филия хляб", "измий чинията", "сложи го в хладилника"], 1, ["Сиренето се слага върху нещо.", "Първо трябва да има хляб."], "Сиренето няма върху какво да стои, докато няма отрязана филия. Яденето и миенето идват, след като сандвичът е готов."),
      C("Защо командите към компютъра трябва да са точни?", ["защото компютърът се досеща", "защото компютърът прави точно това, което му кажеш", "защото иначе се чупи", "не е нужно"], 1, ["Компютърът не може да отгатва.", "Той изпълнява командите буквално."], "Компютърът изпълнява точно командите, в техния ред."),
      C("Подреди: А) облечи якето, Б) излез навън, В) обуй обувките. Кой ред е правилен?", ["Б, А, В", "А, В, Б", "В, Б, А", "Б, В, А"], 1, ["Излизаш навън последно.", "Обличаш се, преди да излезеш."], "Навън излизаме облечени и обути, затова Б е накрая. Само в „А, В, Б“ излизането е последно."),
      M("Кои са алгоритми?", ["рецепта за кекс", "упътване за сглобяване на играчка", "цветът на небето", "стъпки за измиване на зъбите"], [0, 1, 3], ["Алгоритъмът е поредица от стъпки.", "Цветът не е стъпки."], "Рецептата, упътването и стъпките за миене на зъби са алгоритми."),
      C("Как се поливат цветя? Коя стъпка е първа?", ["налей вода в цветята", "напълни лейката с вода", "остави лейката", "избърши разлятата вода"], 1, ["Без вода в лейката не можеш да поливаш.", "Първо трябва да имаш вода."], "Първо пълниш лейката, после поливаш."),
      C("Защо редът на стъпките в алгоритъма е важен?", ["не е важен", "с друг ред може да не стигнем до резултата", "за да е по-дълъг", "за да е по-шарен"], 1, ["Помисли: може ли да обуеш обувките преди чорапите?", "Ако разместиш стъпките, резултатът се променя."], "Ако първо изпечеш празната тава, а после сипеш тестото, няма да стане кекс. Стъпките са същите, само редът е друг."),
      T("Рецепта за палачинки, упътване за конструктор, правила за сглобяване на рафт. Всяко от тях е…", ["алгоритъм", "алгоритъмът", "алгоритъма", "алгоритми"], ["Думата започва с „алг…“.", "Това са ясни стъпки, подредени една след друга."], "Във всяко от тях стъпките са ясни и подредени, а накрая има резултат: палачинки, модел или рафт."),
      C("Подреди: А) изплакни си устата, Б) сложи паста на четката, В) измий зъбите. Кой ред е правилен?", ["Б, В, А", "А, Б, В", "В, Б, А", "Б, А, В"], 0, ["Без паста не миеш зъбите.", "Устата се изплаква накрая."], "Пастата, миенето и накрая изплакването на устата: Б, В, А. Без паста не започваш, а изплакваш, когато си готов.")
    ] });

  add({ id: "it.g3.moves", generator: "itGridMoves",
    lesson: [
      { type: "text", html: "<p>Героят се движи по решетка с команди: <b>↑</b> нагоре, <b>↓</b> надолу, <b>→</b> надясно, <b>←</b> наляво. Всяка команда е една клетка.</p><p>Клетките имат имена: буква за колоната и число за реда. Колоните са А, Б, В, Г, Д отляво надясно, а редовете са 1–5 отдолу нагоре.</p>" },
      { type: "example", html: "<p>Роботът е в <b>Б2</b>. Командите са → → ↑.</p><ul><li>→ : В2</li><li>→ : Г2</li><li>↑ : Г3</li></ul><p>Роботът спира в <b>Г3</b>.</p>" },
      { type: "tip", html: "<p>Следи пръста си по решетката и изпълнявай командите една по една.</p>" }
    ],
    exercises: [
      C("Роботът е в А1. Командите са → →. Къде спира?", ["А3", "В1", "Б2", "Г1"], 1, ["→ премества с една колона надясно.", "А → Б → В, редът остава 1."], "А1 → Б1 → В1."),
      C("Роботът е в В3. Командата е ↓. Къде спира?", ["В2", "В4", "Б3", "Г3"], 0, ["↓ е надолу.", "Колоната остава В, а редът намалява с 1."], "Надолу се сменя само числото: от ред 3 слизаш на ред 2. Буквата остава В. Б3 и Г3 са настрани, а В4 е нагоре."),
      C("Роботът е в Б1 и трябва да стигне до Б4. Кои команди са верни?", ["→ → →", "↑ ↑ ↑", "↓ ↓ ↓", "← ↑ ↑"], 1, ["Колоната е една и съща – Б.", "Трябва да стигне от ред 1 до ред 4."], "Всяка стрелка ↑ качва с един ред: Б1, Б2, Б3, Б4. Това са 3 стъпки. Стрелките настрани биха сменили буквата."),
      N("Роботът е в А2. Колко пъти трябва да изпълни →, за да стигне до Д2?", 4, ["Колоните са А, Б, В, Г, Д.", "Преброй стъпките от А до Д."], "А → Б → В → Г → Д: 4 команди →."),
      C("Роботът е в Г4. Командите са ← ← ↓. Къде спира?", ["Б3", "Д3", "Б5", "Г2"], 0, ["← премества наляво: Г → В → Б.", "↓ намалява реда с 1."], "Г4 → В4 → Б4 → Б3.")
    ] });

  add({ id: "it.g3.repeat", generator: "itRepeat",
    lesson: [
      { type: "text", html: "<p>Когато едно действие се прави много пъти, използваме блок <b>„повтори … пъти“</b>. Вместо 5 еднакви блока пишем един блок вътре в „повтори 5 пъти“.</p>" },
      { type: "example", html: "<p>„повтори 4 пъти [ премести се с 10 стъпки ]“ прави 4 · 10 = <b>40</b> стъпки.</p><p>„повтори 3 пъти [ повтори 2 пъти [ скочи ] ]“ прави 3 · 2 = <b>6</b> скока.</p>" },
      { type: "tip", html: "<p>Повторението прави програмата по-кратка. Броят на повторенията умножава действията вътре – като таблицата за умножение.</p>" }
    ],
    exercises: [
      N("„повтори 6 пъти [ мяукай ]“. Колко пъти мяука котето?", 6, ["Блокът вътре се изпълнява толкова пъти, колкото пише.", "Виж числото пред „пъти“."], "Числото пред „пъти“ казва колко пъти се изпълнява това в скобите. Вътре има едно мяукане: 6 · 1 = 6."),
      C("Програмата е „скочи, скочи, скочи, скочи“. Как да я напишем по-кратко?", ["повтори 2 пъти [ скочи ]", "повтори 4 пъти [ скочи ]", "скочи", "повтори 4 пъти [ скочи, скочи ]"], 1, ["Броят еднаквите блокове.", "Блокът „скочи“ е 4 пъти."], "„Скочи“ го има 4 пъти, затова числото е 4, а вътре стои един скок. С два скока вътре стават 4 · 2 = 8."),
      N("„повтори 5 пъти [ премести се с 10 стъпки ]“. С колко стъпки общо се премества героят?", 50, ["Всеки път по 10 стъпки.", "5 пъти по 10."], "5 · 10 = 50 стъпки."),
      C("Кое е предимството на блока „повтори“?", ["програмата става по-кратка", "героят става по-голям", "компютърът работи по-бавно", "няма предимство"], 0, ["Сравни 10 еднакви блока с един блок „повтори 10 пъти“.", "Пишем по-малко."], "Програмата е по-кратка и по-лесна за промяна.")
    ] });

  add({ id: "it.g3.bugs",
    lesson: [
      { type: "text", html: "<p>Грешката в програма се нарича <b>бъг</b>. Тя може да е: липсваща стъпка, излишна стъпка, грешна посока или грешен ред.</p>" },
      { type: "example", html: "<p>Котето трябва да отиде от А1 до В1, но програмата е „→ ↑“. Грешката е ↑: котето отива нагоре вместо още веднъж надясно. Поправката е „→ →“.</p>" },
      { type: "tip", html: "<p>Изпълни програмата наум стъпка по стъпка. Там, където героят се отклони, е бъгът.</p>" }
    ],
    exercises: [
      C("Роботът трябва да отиде от А1 до А3. Програмата е „↑ ↓“. Какво трябва да се поправи?", ["↓ да стане ↑", "↑ да стане →", "да се махне ↑", "нищо"], 0, ["От ред 1 до ред 3 трябва да вървиш нагоре два пъти.", "Втората команда връща робота назад."], "Сега роботът отива от А1 в А2 и се връща в А1. С „↑ ↑“ минава през А2 и стига до А3."),
      C("Котето трябва да каже „Здравей“ и после да скочи. Програмата е „скочи, кажи Здравей“. Каква е грешката?", ["липсва стъпка", "грешен ред на стъпките", "излишна стъпка", "няма грешка"], 1, ["Двете стъпки ги има.", "Сравни реда им със заданието."], "Сега котето първо скача, а после говори. И двете стъпки ги има и няма излишна, само местата им са разменени."),
      C("Роботът трябва да отиде от Б2 до Г2. Програмата е „→“. Каква е грешката?", ["излишна стъпка", "липсва стъпка", "грешна посока", "няма грешка"], 1, ["От Б до Г има две колони.", "Една команда → не стига."], "Липсва още едно →."),
      T("Как се нарича грешка в програма? (една дума, на кирилица)", ["бъг", "бъгове", "бъгът"], ["Думата идва от английски – „буболечка“.", "Пише се с три букви."], "Програмистите го търсят, като минават програмата стъпка по стъпка. Името идва от английската дума за буболечка."),
      C("Героят трябва да върви надясно, но върви наляво. Каква е грешката?", ["грешна посока", "липсва стъпка", "грешен ред", "няма грешка"], 0, ["Стъпката я има.", "Сравни къде отива и къде трябва да отиде."], "Грешна посока: ← вместо →."),
      C("Как се откриват бъгове най-лесно?", ["като изтрием цялата програма", "като изпълним програмата стъпка по стъпка", "като затворим компютъра", "като добавим още блокове"], 1, ["Трябва да видим къде героят се отклонява.", "Следи всяка команда."], "Изпълняваме програмата стъпка по стъпка и гледаме къде се обърква."),
      C("Роботът трябва да отиде от А1 до А2. Програмата е „↑ ↑“. Каква е грешката?", ["излишна стъпка", "липсваща стъпка", "грешна посока", "няма грешка"], 0, ["От А1 до А2 има само един ред нагоре.", "Втората стрелка е в повече."], "Има излишна стъпка: стига само едно „↑“."),
      C("Програмата е „→ ↑ →“, а трябва „→ → ↑“. Каква е грешката?", ["липсваща стъпка", "грешен ред на стъпките", "излишна стъпка", "грешна посока"], 1, ["Стъпките са същите, но разместени.", "Сравни ги една по една."], "Стъпките са верни, но редът им е грешен."),
      C("Котето трябва да мяукне 3 пъти. Програмата е „мяукай, мяукай“. Каква е поправката?", ["добави още едно „мяукай“", "махни едно „мяукай“", "смени реда", "смени героя"], 0, ["Колко пъти мяука сега?", "Липсва една стъпка."], "Сега мяука 2 пъти, а трябват 3: липсва 3 − 2 = 1 мяукане. Ако махнеш едно, ще мяукне само веднъж."),
      M("Кои са видове грешки в програма?", ["липсваща стъпка", "излишна стъпка", "грешна посока", "красив фон"], [0, 1, 2], ["Една от възможностите не пречи на програмата.", "Фонът не е грешка."], "И трите карат героя да направи друго, а не каквото искаме. Фонът е само картина зад него и не променя стъпките му.")
    ] });

  add({ id: "it.g3.stage",
    lesson: [
      { type: "text", html: "<p>Във визуалната среда за програмиране (например Скрач) има:</p><ul><li><b>сцена</b> – където се случва историята; фонът ѝ може да се сменя;</li><li><b>герои</b> (спрайтове) – които се движат и говорят;</li><li><b>костюми</b> – различни картинки на един герой;</li><li><b>блокове</b> – команди, които влачим и подреждаме;</li><li><b>зелено флагче</b> – пуска програмата, <b>червеният знак</b> – я спира.</li></ul>" },
      { type: "example", html: "<p>Ако котето редува два костюма с крачета в различна поза, изглежда, че ходи. Така се прави проста анимация.</p>" },
      { type: "tip", html: "<p>Блоковете се влачат с мишката и се залепват един под друг. Изпълняват се отгоре надолу.</p>" }
    ],
    exercises: [
      C("Как се казва мястото, на което се движат героите в Скрач?", ["костюм", "сцена", "блок", "папка"], 1, ["Мястото на историята.", "На такова място играят и актьорите в театъра."], "На сцената героите ходят и говорят, както актьорите в театъра. Костюмът е картинка на самия герой."),
      C("Как се казват различните картинки на един герой?", ["сцени", "костюми", "блокове", "файлове"], 1, ["С тях героят изглежда различно.", "Като дрехи, които сменя."], "Героят е същият, но с друг вид: например с отворена и със затворена уста. Сцената сменя мястото, а не героя."),
      C("С какво се пуска програмата в Скрач?", ["със зеленото флагче", "с червения знак", "с изтриване на героя", "със смяна на сцената"], 0, ["Зеленото значи „тръгвай“.", "Червеното спира."], "Флагчето дава старт, като знак за тръгване на състезание. Червеният знак прави обратното – спира всичко."),
      C("В какъв ред се изпълняват залепените блокове?", ["отдолу нагоре", "отгоре надолу", "случайно", "всички наведнъж"], 1, ["Четем ги като текст.", "Първо горният блок."], "Горният блок е първата стъпка, а под него се залепват следващите. Редът им върху екрана е и редът на действията."),
      M("Какво можеш да промениш във визуалната среда?", ["фона на сцената", "костюма на героя", "позицията на героя", "размера на екрана на компютъра"], [0, 1, 2], ["Средата променя героите и сцената.", "Екранът е част от устройството."], "Героят, костюмът и фонът са част от проекта ти. Размерът на екрана идва от фабриката и блоковете не го сменят."),
      C("Как изглежда, че котето ходи?", ["като редува костюми", "като изтрием сцената", "като спрем програмата", "като сменим езика"], 0, ["Анимацията е бърза смяна на картинки.", "Краката на котето са различни на всяка картинка."], "На единия костюм крачетата са събрани, на другия – разкрачени. Като се сменят бързо, очите ти виждат крачки."),
      C("Какво спира програмата в Скрач?", ["зеленото флагче", "червеният знак", "сцената", "костюмът"], 1, ["Пускането е със зелено.", "Помисли за светофара."], "Ако котето не спира да скача, щракваш червения знак и блоковете престават да работят. Флагчето ги пуска отново."),
      C("Как се наричат героите в Скрач?", ["спрайтове", "папки", "файлове", "прозорци"], 0, ["Думата е от английски.", "Започва със „спр…“."], "Спрайт е картинка, която се движи по екрана и изпълнява команди. Файловете и папките само пазят работата ти."),
      T("Как се наричат командите, които влачим и залепваме един под друг в Скрач?", ["блокове", "блок", "блоковете", "блокчета", "блокчетата"], ["Приличат на парчета от конструктор.", "Думата започва с „бл…“."], "Всеки блок е една команда, например „скочи“. Краищата им си пасват и затова се редят лесно един под друг."),
      C("Искаш историята да се случва в гора. Какво сменяш?", ["костюма на героя", "фона на сцената", "името на файла", "цвета на флагчето"], 1, ["Мястото на историята е на сцената.", "Героите са същите, а гората е зад тях."], "Фонът е картината зад героя. С друг костюм котето ще изглежда различно, но пак няма да е в гората.")
    ] });

  add({ id: "it.g3.files",
    lesson: [
      { type: "text", html: "<p>Всичко в компютъра се пази във <b>файлове</b>: рисунка, текст, проект. Файловете се подреждат в <b>папки</b>, както листовете – в папки в чантата.</p>" },
      { type: "example", html: "<p>Проектът „Котето танцува“ се запазва с бутона <b>„Запази“</b> като файл с име <b>kote-tanci</b> в папка <b>Проекти</b>.</p>" },
      { type: "tip", html: "<p>Давай на файла кратко и ясно име, по което да го познаеш. Внимавай, когато триеш: изтритият файл отива в кошчето и може да се изгуби завинаги.</p>" }
    ],
    exercises: [
      C("Къде подреждаме файловете?", ["в папки", "в принтера", "в мишката", "в тонколоните"], 0, ["Като листове в чантата.", "Папката събира много файлове."], "В папка „Рисунки“ бързо намираш всички рисунки. Мишката, принтерът и тонколоните са устройства, а не място за подреждане."),
      C("Кое е най-добро име за рисунка на куче?", ["asdf", "kuche-risunka", "1", "файл"], 1, ["Името трябва да подсказва какво има вътре.", "Кое име ще разпознаеш след месец?"], "„kuche-risunka“ казва какво има във файла."),
      C("Какво става с изтрит файл?", ["отива в кошчето", "отпечатва се", "става по-голям", "изпраща се на учителя"], 0, ["Компютърът пази изтритото за малко.", "Има специално място за изтритото."], "Кошчето пази изтритото за известно време. Ако изтриеш нещо по погрешка, може да го върнеш, преди да се изпразни."),
      C("Защо запазваме проекта?", ["за да не се изгуби, когато затворим програмата", "за да стане по-бърз", "за да се изтрие", "не е нужно"], 0, ["Ако не запазиш, работата изчезва.", "Запазването я пази във файл."], "Докато не го запазиш, проектът е само в отворената програма. Запазен във файл, той те чака и утре."),
      M("Кои неща могат да се пазят във файлове?", ["рисунка", "текст", "проект от Скрач", "стол"], [0, 1, 2], ["Файлът е информация в компютъра.", "Столът е предмет."], "Рисунката, текстът и проектът са информация и компютърът може да ги запише. От стола във файл влиза само негова снимка."),
      T("Как се казва мястото в компютъра, в което се събират много файлове? (една дума)", ["папка", "папката"], ["В ученическата чанта имаш такава за листове.", "Започва с „па“."], "Тя събира файловете под едно име, например „Снимки“. Така не ги търсиш един по един."),
      C("Какво натискаш, за да не изгубиш проекта си?", ["„Запази“", "„Затвори“", "„Изтрий“", "„Отказ“"], 0, ["Проектът трябва да остане във файл.", "Бутонът започва със „З“, но не е „Затвори“."], "„Запази“ записва работата ти във файл. „Затвори“ само спира програмата и незаписаното може да се изгуби."),
      C("Изтрил си файл по грешка. Къде да го потърсиш?", ["в кошчето", "в принтера", "в мишката", "никъде – изчезна"], 0, ["Изтритите файлове отиват на едно място.", "Има икона с кофа."], "Потърси го в кошчето. Оттам може да се върне."),
      C("Кое име е най-добро за домашно по математика?", ["dfghj", "matematika-domashno", "1111", "novo"], 1, ["Името трябва да подсказва какво има вътре.", "По кое име веднага разбираш, че е домашно?"], "„matematika-domashno“ ясно казва какво има във файла."),
      M("Кое е вярно за папките?", ["в тях подреждаме файлове", "в папка може да има друга папка", "папката е рисунка", "папките имат имена"], [0, 1, 3], ["Папката е като папка в чантата.", "Тя не е рисунка."], "В папка „Училище“ може да има папка „Проекти“, а в нея – твоите файлове. Рисунката е файл, който слагаме вътре.")
    ] });

  /* =================== 4. КЛАС =================== */
  add({ id: "it.g4.os",
    lesson: [
      { type: "text", html: "<p><b>Операционната система</b> е главната програма на устройството. Тя го пуска, показва работния плот, пуска другите програми и пази файловете. Примери: Windows, macOS, Linux, Android, iOS.</p>" },
      { type: "example", html: "<p>Основни части на компютъра:</p><ul><li><b>процесор</b> – „мозъкът“, който изпълнява командите;</li><li><b>памет</b> – където се пазят данните;</li><li><b>екран, клавиатура, мишка</b> – чрез тях общуваме с компютъра.</li></ul>" },
      { type: "tip", html: "<p>Устройството изпълнява задача само ако му дадем ясна и точна команда. Операционната система „превежда“ нашите щраквания в команди за частите на устройството.</p>" }
    ],
    exercises: [
      C("Коя е операционна система?", ["Android", "клавиатура", "Скрач", "принтер"], 0, ["Операционната система е програма, не устройство.", "Тя работи на телефоните."], "Android управлява телефони и таблети и пуска другите програми. Клавиатурата и принтерът са устройства, а Скрач е програма за проекти."),
      C("Коя част на компютъра изпълнява командите?", ["процесорът", "мишката", "тонколоните", "кабелът"], 0, ["Наричат я „мозъкът“ на компютъра.", "Името започва с „про“."], "Щракваш върху програма, а процесорът смята какво да стане. Мишката само изпраща щракването, а тонколоните свирят."),
      C("Какво прави операционната система?", ["пуска програмите и пази файловете", "печата на хартия", "издава звук", "зарежда тока"], 0, ["Тя е главната програма.", "Без нея не може да се пусне нито една друга програма."], "Пуска другите програми, показва работния плот и пази файловете."),
      M("Кои са операционни системи?", ["Windows", "Linux", "iOS", "Paint"], [0, 1, 2], ["Paint е програма за рисуване.", "Другите управляват цялото устройство."], "Windows и Linux управляват компютри, а iOS – телефоните iPhone. Paint е само за рисуване и му трябва система, която да го пусне."),
      T("Как се нарича главната програма, която управлява компютъра? (две думи)", ["операционна система", "операционната система", "ОС"], ["Тя тръгва първа, когато включиш компютъра.", "Първата дума започва с „опер“."], "Тя показва работния плот, пуска игрите и пази файловете. Без нея екранът свети, но няма какво да отвориш."),
      C("Защо компютърът „не разбира“ команда като „направи нещо хубаво“?", ["командата не е ясна и точна", "компютърът е изключен", "мишката е счупена", "няма интернет"], 0, ["Компютърът изпълнява точни команди.", "Какво точно значи „хубаво“?"], "За теб хубаво може да е песен, а за друг – рисунка. Компютърът не гадае. „Нарисувай червен кръг“ вече е ясно."),
      C("Коя операционна система е на много смартфони?", ["Android", "Paint", "Scratch", "Word"], 0, ["Другите са програми, не системи.", "Тя е с икона на зелено роботче."], "Android управлява целия телефон: обаждания, снимки, приложения. С Word пишеш, с Paint рисуваш, а в Scratch правиш проекти."),
      C("Къде се пазят данните в компютъра?", ["в паметта", "в мишката", "в екрана", "в тонколоните"], 0, ["Търсим частта, която помни.", "Казва се като способността да помниш."], "Паметта пази снимките и текстовете ти, докато ти потрябват. Екранът само ги показва, а с мишката ги избираш."),
      C("Какво виждаш, след като компютърът се пусне?", ["работния плот", "само черен екран завинаги", "принтера", "кошчето отворено"], 0, ["Операционната система показва нещо с икони.", "Това е мястото с иконите и фона."], "Той е като бюрото ти: на него са подредени иконите на програми и папки. Оттук отваряш това, което ти трябва."),
      M("Кои не са операционни системи?", ["Скрач", "Windows", "Paint", "macOS"], [0, 2], ["Операционната система управлява цялото устройство.", "Скрач и Paint са обикновени програми."], "В Скрач правиш проекти, в Paint рисуваш, но и двете ги пуска операционната система. Windows и macOS управляват целия компютър.")
    ] });

  add({ id: "it.g4.file-types",
    lesson: [
      { type: "text", html: "<p>Файлът има <b>име</b> и <b>разширение</b> – буквите след точката. Разширението показва какъв е файлът.</p><table><tr><th>Вид</th><th>Разширения</th></tr><tr><td>текст</td><td>.txt, .docx</td></tr><tr><td>изображение</td><td>.jpg, .png</td></tr><tr><td>звук</td><td>.mp3, .wav</td></tr><tr><td>видео</td><td>.mp4</td></tr></table>" },
      { type: "example", html: "<p><b>more.jpg</b> – снимка на морето; <b>pesen.mp3</b> – песен; <b>domashno.docx</b> – текст.</p>" },
      { type: "tip", html: "<p>Иконата на файла също подсказва вида му, но разширението е по-сигурно.</p>" }
    ],
    exercises: [
      C("Какво съдържа файлът „lyato.jpg“?", ["звук", "изображение", "видео", "текст"], 1, ["Гледай буквите след точката.", ".jpg е за снимки."], "Точката дели името от вида: „lyato“ е името, а „jpg“ казва, че вътре е снимка. Песен би била например .mp3."),
      C("Какво съдържа файлът „hor.mp3“?", ["звук", "изображение", "текст", "таблица"], 0, ["Разширението е .mp3.", "MP3 е за музика."], "Файлът се казва „hor“, а .mp3 показва, че се слуша. Снимка на хор би завършвала на .jpg или .png."),
      C("Кой файл е видео?", ["film.mp4", "film.txt", "film.png", "film.mp3"], 0, ["Видеото е движеща се картина.", "Разширението му често е .mp4."], "И четирите се казват „film“, затова гледай само края. Краят .png е картинка, .mp3 – звук, а .txt – текст."),
      T("Как се казват буквите след точката в името на файла? (една дума)", ["разширение", "разширението"], ["По тях познаваш какъв е файлът.", "Например .jpg, .mp3."], "В „more.jpg“ краят „jpg“ показва, че е снимка. Името „more“ можеш да избереш ти, а този край издава вида на файла."),
      M("Кои файлове са с текст?", ["pismo.txt", "pismo.docx", "pismo.mp3", "pismo.jpg"], [0, 1], [".mp3 е звук, .jpg е картинка.", "Текстът е в .txt и .docx."], "В .txt има само букви, а в .docx – оформен документ. Файлът pismo.mp3 се слуша, а pismo.jpg се гледа."),
      C("Кое е разширението на файла „kotka.png“?", ["kotka", "png", "kotka.png", "."], 1, ["Разширението е след точката.", "Името е преди точката."], "„kotka“ е името, което някой е избрал, а „png“ казва, че вътре е изображение. „kotka.png“ е името заедно с разширението."),
      C("Какво съдържа файлът „urok.mp4“?", ["видео", "звук", "текст", "изображение"], 0, ["Виж буквите след точката.", "Спомни си таблицата: .mp3 е звук, а .mp4 – …"], "В .mp4 има движеща се картина и звук, затова урокът се гледа. Само гласът на учителя би бил например .mp3."),
      C("Кой файл е звук?", ["glas.wav", "glas.png", "glas.txt", "glas.docx"], 0, ["Звуковите файлове са .mp3 и .wav.", "Търси едно от тях."], "Краят .wav е за звук, например записан глас. Файлът glas.png е картинка, а glas.txt и glas.docx са текст."),
      T("Кое е разширението на файла „pesen.mp3“?", ["mp3", ".mp3"], ["Разширението е след точката.", "Препиши буквите и цифрата след точката."], "„pesen“ е името, а „mp3“ показва, че файлът се слуша. Ако смениш името на „lyato“, краят пак остава същият."),
      M("Кои файлове са изображения?", ["more.jpg", "kotka.png", "pesen.mp3", "pismo.txt"], [0, 1], ["Изображенията са .jpg и .png.", "Другите са звук и текст."], "Снимката на морето и картинката на котката се гледат. Песента се слуша, а писмото се чете, затова краят им е друг.")
    ] });

  add({ id: "it.g4.file-size", generator: "itFileSize",
    lesson: [
      { type: "text", html: "<p>Големината на файла се мери в <b>байтове</b> (B). По-големи единици:</p><ul><li>1 <b>килобайт</b> (KB) ≈ 1000 байта;</li><li>1 <b>мегабайт</b> (MB) ≈ 1000 KB;</li><li>1 <b>гигабайт</b> (GB) ≈ 1000 MB.</li></ul>" },
      { type: "example", html: "<p>Кратък текст е няколко KB. Снимка е няколко MB. Филм е няколко GB. Затова 2 GB е повече от 900 MB.</p>" },
      { type: "tip", html: "<p>Сравнявай първо единиците: B &lt; KB &lt; MB &lt; GB. Ако единиците са еднакви, сравни числата.</p>" }
    ],
    exercises: [
      C("Кое е най-голямо?", ["1 KB", "1 MB", "1 GB", "1 B"], 2, ["Подреди единиците от малка към голяма.", "B, KB, MB, GB."], "1 GB е около 1000 MB, 1 MB е около 1000 KB, а 1 KB – около 1000 B. Числото навсякъде е 1, затова решава единицата."),
      C("Кой файл обикновено е най-голям?", ["кратко писмо", "снимка", "филм", "песен"], 2, ["Филмът има много картини и звук.", "Той е в GB."], "Филмът е от хиляди картини една след друга и звук към тях. Снимката е само една картина, а писмото – няколко реда букви."),
      N("1 MB е 1000 KB. Колко KB са 3 MB?", 3000, ["Всеки MB е 1000 KB.", "3 · 1000."], "3 · 1000 = 3000 KB.", "KB"),
      C("Кое е повече: 800 MB или 2 GB?", ["800 MB", "2 GB", "равни са", "не може да се сравни"], 1, ["1 GB ≈ 1000 MB.", "2 GB ≈ 2000 MB."], "2 GB ≈ 2000 MB е повече от 800 MB.")
    ] });

  add({ id: "it.g4.copyright",
    lesson: [
      { type: "text", html: "<p>Снимките, песните, игрите и текстовете в интернет са създадени от някого – от <b>автор</b>. Те не са свободни за копиране само защото са в мрежата.</p>" },
      { type: "example", html: "<p>Можеш да ползваш картинка в училищен проект, ако тя е свободна за ползване (например с отбелязан лиценз) и напишеш кой е авторът или откъде е.</p>" },
      { type: "tip", html: "<p>Не копирай чужди игри и програми. Ако не знаеш дали може – питай учителя.</p>" }
    ],
    exercises: [
      C("Снимка е в интернет. Значи ли това, че можеш да я ползваш както искаш?", ["да, всичко в интернет е свободно", "не, тя има автор", "да, ако е красива", "да, ако е малка"], 1, ["Някой е направил снимката.", "Авторът решава как може да се ползва."], "Колелото в двора го виждат всички, но то си има собственик. Така е и със снимката: авторът казва кой може да я ползва."),
      C("Ползваш свободна картинка в проект. Какво пишеш до нея?", ["кой е авторът или откъде е", "нищо", "своето име като автор", "паролата си"], 0, ["Честно е да покажеш чия е.", "Отбелязваш източника."], "Така всички знаят чий е трудът и могат да намерят картинката. Ако напишеш своето име, си приписваш чужда работа."),
      C("Приятел ти предлага копие на платена игра без разрешение. Какво е правилно?", ["взимам я", "отказвам", "продавам я", "раздавам я на всички"], 1, ["Играта е чужд труд.", "Копирането без разрешение не е позволено."], "Хората, които са направили играта, живеят от продажбата ѝ. Копие без разрешение е незаконно, а може да носи и вирус."),
      T("Как се нарича човекът, който е създал песен, снимка или текст? (една дума)", ["автор", "авторът", "създател"], ["Пише се на корицата на книгата.", "Започва с „ав“."], "Композиторът, фотографът и писателят правят различни неща, но всеки е автор на своето творение."),
      M("Кои действия уважават авторите?", ["пишеш източника", "ползваш само това, което е позволено", "казваш, че чужда рисунка е твоя", "питаш учителя, ако не знаеш"], [0, 1, 3], ["Да присвоиш чужда работа е нечестно.", "Другите са правилни."], "И трите показват, че уважаваш чуждия труд. Ако кажеш, че чужда рисунка е твоя, взимаш заслугата на друг."),
      C("Нарисувал си картина на компютъра. Кой е авторът ѝ?", ["ти", "компютърът", "производителят на мишката", "никой"], 0, ["Картината е твое дело.", "Компютърът е само инструмент."], "Ти измисляш какво да има на картината. Компютърът е като молив: рисува само това, което ръката ти поиска."),
      C("Искаш да ползваш песен в клипа си за училище. Какво проверяваш?", ["дали е свободна за ползване", "дали е хубава", "колко е дълга", "нищо"], 0, ["Песента има автор.", "Трябва да е позволено да се ползва."], "Песента е труд на своя автор и той решава кой да я ползва. Ако е свободна, напиши в клипа чия е."),
      C("Написал си стихотворение. Може ли съученик да го покаже като свое?", ["не, ти си авторът", "да, щом е в мрежата", "да, ако е кратко", "да, винаги"], 0, ["Кой е създал стихотворението?", "Чие име трябва да стои под него?"], "Думите са измислени от теб, дори да са малко. Съученикът може да прочете стихотворението, но с твоето име."),
      C("Не знаеш дали можеш да ползваш снимка от интернет. Какво правиш?", ["питам учителя", "ползвам я", "махам името на автора", "продавам я"], 0, ["Когато не си сигурен, търсиш съвет.", "Кой може да ти помогне в училище?"], "Учителят може да провери дали снимката е свободна или да ти помогне да намериш друга. Без името на автора тя пак е чужда."),
      T("Как се нарича човекът, който е направил снимката? (една дума)", ["автор", "авторът", "автора", "фотограф", "фотографът"], ["Той я е създал.", "Думата започва с „ав…“."], "Той е избрал какво да снима и кога да щракне. Затова снимката е негово дело, а апаратът е само инструмент.")
    ] });

  add({ id: "it.g4.help",
    lesson: [
      { type: "text", html: "<p>Опасности в мрежата: <b>кибертормоз</b> (обиди, подигравки, заплахи), <b>непознати</b>, които искат лични данни или среща, <b>измамни съобщения</b> („Спечели!“, „Кликни тук!“), неподходящи снимки и видеа.</p>" },
      { type: "example", html: "<p>Какво правиш:</p><ol><li>Не отговаряш и не кликваш.</li><li>Запазваш доказателство (снимка на екрана), ако можеш.</li><li>Казваш на родител или учител.</li><li>Блокираш и докладваш профила.</li></ol>" },
      { type: "tip", html: "<p>В България има безплатна Национална телефонна линия за деца <b>116 111</b>. Можеш да се обадиш и ако не искаш да кажеш името си.</p>" }
    ],
    exercises: [
      C("Някой пише подигравки за теб в групата на класа. Какво правиш?", ["отговарям с обиди", "казвам на възрастен и пазя съобщенията", "изтривам съобщенията и не казвам на никого", "пиша същото за друг"], 1, ["Отговорът с обида влошава нещата.", "Кой може да помогне и какво ще му покажеш?"], "Съобщенията показват какво точно се е случило и възрастният може да го спре. Ако ги изтриеш, по-трудно се разбира кой какво е писал."),
      C("Как се нарича тормозът в интернет?", ["кибертормоз", "интернет игра", "антивирус", "реклама"], 0, ["„Кибер“ означава свързан с компютрите.", "Той е вид тормоз."], "Тормоз е, когато някой обижда, заплашва или се подиграва на друг. „Кибер“ показва, че това става в мрежата, а не на двора."),
      C("Изскача прозорец: „Спечели таблет! Кликни сега!“ Какво правиш?", ["кликвам веднага", "затварям го и не кликвам", "пиша името и адреса си", "пращам го на приятелите си"], 1, ["Такива „награди“ обикновено са измама.", "Каква награда идва от непознат прозорец?"], "Кликването може да отвори опасна страница или да поиска данните ти. Никой не раздава таблети така. Кажи и на възрастен."),
      N("Кой е номерът на Националната телефонна линия за деца? (само цифрите)", 116111, ["Номерът има шест цифри.", "Започва с 116."], "Телефонът за деца е 116 111. При опасност звъни на 112."),
      M("Какво правиш, ако те тормозят в мрежата?", ["казвам на възрастен", "блокирам профила", "отговарям със заплахи", "докладвам профила"], [0, 1, 3], ["Заплахите са също тормоз.", "Другите действия те пазят."], "Възрастният помага, блокирането спира съобщенията, а докладваният профил се проверява. Заплахата в отговор разпалва спора."),
      C("Чия е вината, когато някой те тормози онлайн?", ["твоя", "на този, който тормози", "на компютъра", "на учителя"], 1, ["Ти не си направил нищо лошо.", "Кой е решил да пише обидите?"], "Той сам е избрал да пише обидите. Никой не заслужава тормоз, затова няма от какво да се срамуваш и можеш да търсиш помощ."),
      C("Какво е добре да запазиш, когато те тормозят в мрежата?", ["снимка на екрана със съобщенията", "паролата на този, който те тормози", "нищо", "само своите отговори"], 0, ["Трябва доказателство.", "Съобщенията могат да бъдат изтрити. Как ще останат при теб?"], "Обидата може да бъде изтрита след минута, а снимката на екрана остава. С нея възрастният вижда кой какво е писал."),
      C("Може ли да се обадиш на 116 111, без да кажеш името си?", ["да", "не", "само с родител", "само ако си на 18"], 0, ["Линията е за деца.", "Там те изслушват и без име."], "Така е направено, за да не те е страх да разкажеш. Обаждането е безплатно и отсреща ще те изслушат."),
      C("Какво значи да блокираш профил?", ["той вече не може да ти пише", "той става твой приятел", "изтриваш своя профил завинаги", "пращаш му снимка"], 0, ["Блокирането спира някого.", "Профилът му не изчезва, но нещо между вас спира."], "Съобщенията от този профил вече не стигат до теб, а твоят профил си остава. Ако пише от друг профил, кажи на възрастен."),
      M("Кои са опасности в мрежата?", ["кибертормоз", "измамни съобщения „Спечели!“", "непознат, който иска среща", "урок по математика онлайн"], [0, 1, 2], ["Едно от нещата е полезно.", "Урокът не е опасност."], "И трите могат да те наранят или да вземат данните ти. Непознатият може да се представя за дете. Урокът е с твоя учител.")
    ] });

  add({ id: "it.g4.conditions", generator: "itIfElse",
    lesson: [
      { type: "text", html: "<p>Блокът <b>„ако … то … иначе …“</b> проверява <b>условие</b>. Ако условието е вярно, се изпълнява първата част. Ако не е вярно – частта след „иначе“.</p>" },
      { type: "example", html: "<p>„Ако докосва червено, то кажи „Ох!“, иначе продължи напред.“</p><ul><li>Котето е на червено – казва „Ох!“.</li><li>Котето е на зелено – продължава напред.</li></ul>" },
      { type: "tip", html: "<p>Всеки път се изпълнява <b>само една</b> от двете части – никога и двете.</p>" }
    ],
    exercises: [
      C("„Ако вали, вземи чадър, иначе вземи шапка.“ Не вали. Какво взимаш?", ["чадър", "шапка", "и двете", "нищо"], 1, ["Условието е „вали“.", "Не вали – изпълнява се частта след „иначе“."], "„Вали“ не е вярно, затова програмата прескача чадъра и отива на „иначе“. Там пише да вземеш шапка."),
      C("Колко от частите на „ако … иначе …“ се изпълняват всеки път?", ["нито една", "само една", "и двете", "зависи от компютъра"], 1, ["Условието е или вярно, или не.", "Едното изключва другото."], "Или вали, или не вали. Ако вали, взимаш чадъра, ако не – шапката. Програмата не може да тръгне и по двата пътя."),
      C("„Ако числото е по-малко от 10, кажи „Малко“, иначе кажи „Голямо“.“ Числото е 10. Какво казва?", ["„Малко“", "„Голямо“", "и двете", "нищо"], 1, ["10 по-малко ли е от 10?", "Не е – значи „иначе“."], "10 е равно на 10, а не е по-малко. Условието не е вярно и програмата отива на „иначе“. При 9 щеше да каже „Малко“."),
      N("„Ако числото е четно, добави 1, иначе добави 2.“ Числото е 7. Какво става числото?", 9, ["7 четно ли е?", "7 е нечетно – добавяш 2."], "7 е нечетно, 7 + 2 = 9.")
    ] });

  add({ id: "it.g4.repeat-until", generator: "itRepeatUntil",
    lesson: [
      { type: "text", html: "<p>Блокът <b>„повтаряй, докато …“</b> повтаря действия, докато условието стане вярно. Не знаем предварително колко пъти. Условието се проверява преди всяко повторение: ако вече е вярно, блокът спира.</p>" },
      { type: "example", html: "<p>Числото е 1. „Повтаряй, докато числото стане по-голямо от 10: добави 4.“</p><p>1 → 5 → 9 → 13. 13 е по-голямо от 10 – спираме. Повторенията са <b>3</b>.</p>" },
      { type: "tip", html: "<p>Пиши числата едно след друго и спри при първото, което изпълнява условието.</p>" }
    ],
    exercises: [
      N("Числото е 0. Повтаряй, докато числото стане по-голямо от 5: добави 2. Колко пъти се добавя 2?", 3, ["0 → 2 → 4 → 6.", "Спри, когато минеш 5."], "0, 2, 4, 6 – три добавяния."),
      C("Котето върви, докато докосне стената. Кое е условието за спиране?", ["докосва стената", "върви", "мяука", "скача"], 0, ["Котето спира, когато нещо стане вярно.", "Какво трябва да се случи?"], "След „докато“ стои това, което спира котето. Вървенето е действието, което се повтаря дотогава."),
      N("Числото е 10. Повтаряй, докато числото стане по-голямо от 20: добави 5. Какво е числото накрая?", 25, ["Добавяй по 5 и след всяко добавяне проверявай условието.", "20 не е по-голямо от 20."], "Първото число над 20 е 25."),
      C("Каква е разликата между „повтори 5 пъти“ и „повтаряй, докато …“?", ["няма разлика", "при първото знаем броя, при второто спираме по условие", "второто никога не спира", "първото е по-бавно"], 1, ["При „повтори 5 пъти“ броят е написан.", "При „докато“ се проверява условие."], "При „повтори N пъти“ броят е известен, а „докато“ спира, когато условието стане вярно.")
    ] });

  add({ id: "it.g4.animation",
    lesson: [
      { type: "text", html: "<p>Анимиран проект има: <b>сцена</b>, няколко <b>героя</b>, <b>звук</b> и <b>текст</b> (реплики). Всеки герой има собствени блокове.</p><p><b>Събитие</b> пуска блоковете: „когато щракнем зеленото флагче“, „когато натиснем клавиш“, „когато героят е щракнат“.</p>" },
      { type: "example", html: "<p>Диалог: котето казва „Здравей!“ за 2 секунди. Кучето <b>изчаква 2 секунди</b> и казва „Здрасти!“. Така репликите не се застъпват.</p>" },
      { type: "tip", html: "<p>Преди да програмираш, напиши <b>сценарий</b>: кой какво казва и прави и в какъв ред.</p>" }
    ],
    exercises: [
      C("Кое е събитие в Скрач?", ["„когато щракнем зеленото флагче“", "„изчакай 1 секунда“", "„премести се с 10 стъпки“", "„кажи Здравей“"], 0, ["Събитието пуска програмата.", "Другите три блока са действия."], "То чака нещо да се случи и чак тогава пуска блоковете под него. „Кажи“, „премести се“ и „изчакай“ са действия на героя."),
      C("Котето казва реплика за 3 секунди. Колко секунди да изчака кучето, преди да отговори?", ["0", "1", "3", "10"], 2, ["Кучето трябва да говори след котето.", "Колко време говори котето?"], "3 секунди – колкото трае репликата на котето."),
      M("Какво може да има в анимиран проект?", ["няколко героя", "звук", "текст", "истинска храна"], [0, 1, 2], ["Проектът е в компютъра.", "Всичко дигитално може."], "Героите се движат, говорят с текст и имат звуци. От истинската храна в компютъра може да влезе само нейна снимка."),
      C("Какво пишем, преди да започнем да програмираме история?", ["сценарий", "парола", "имейл", "сметка"], 0, ["Като план на филм.", "Кой какво казва и прави."], "В него пише например, че първо котето поздравява, а после кучето отговаря. Така знаеш какви блокове да сложиш на всеки."),
      C("Искаш героят да скача, когато натиснеш интервала. Кое събитие ползваш?", ["„когато натиснем клавиш интервал“", "„когато щракнем зеленото флагче“", "„изчакай 1 секунда“", "„повтори 10 пъти“"], 0, ["Действието започва от клавиатурата.", "Коя част от компютъра натискаш?"], "Блокът чака точно интервала и при всяко натискане героят скача. Зеленото флагче се щраква с мишката, а не се пуска с клавиш."),
      T("Как се казват картинките на героя, които сменяме, за да изглежда, че се движи? (една дума)", ["костюми", "костюм"], ["Като дрехи.", "Започва с „кос“."], "На единия костюм крилете са горе, на другия – долу. Сменят ли се бързо, птицата сякаш лети."),
      C("Кое събитие пуска блоковете, когато щракнеш върху героя?", ["„когато героят е щракнат“", "„когато натиснем клавиш“", "„изчакай 1 секунда“", "„премести се с 10 стъпки“"], 0, ["Търсим събитие, свързано с щракване.", "В името на блока има „щракнат“."], "Този блок пази само своя герой: щракнеш ли върху него, командите отдолу тръгват. „Премести се“ и „изчакай“ са действия."),
      N("Котето казва реплика за 2 секунди, после кучето – за 3 секунди. Колко секунди трае диалогът?", 5, ["Репликите са една след друга.", "Събери времената."], "2 + 3 = 5 секунди.", "секунди"),
      C("Двама герои говорят едновременно и не се разбира. Как да поправиш?", ["вторият изчаква, докато първият свърши", "махаш звука", "двамата говорят още по-дълго и по-силно", "сменяш фона"], 0, ["Репликите се застъпват.", "Как се редуват хората в разговор?"], "Ако котето говори 2 секунди, кучето чака 2 секунди и тогава отговаря. Смяната на фона не променя кой кога говори."),
      T("Как се нарича планът кой какво казва и прави в анимацията? (една дума)", ["сценарий", "сценарият", "сценария"], ["Пише се преди програмирането.", "Думата започва със „сц…“."], "Той е като план на филм: котето влиза, кучето казва „Здрасти!“. По него после подреждаш блоковете.")
    ] });

  /* =================== 5. КЛАС =================== */
  add({ id: "it.g5.hardware-software",
    lesson: [
      { type: "text", html: "<p><b>Хардуер</b> са частите, които можеш да докоснеш: процесор, памет, екран, клавиатура. <b>Софтуер</b> са програмите: операционна система, браузър, игри, текстообработка.</p><p><b>Компютърна система</b> = хардуер + софтуер, които работят заедно.</p>" },
      { type: "example", html: "<p>Хардуерът без софтуер е като пиано без музикант. Софтуерът без хардуер е като ноти без пиано.</p>" },
      { type: "tip", html: "<p><b>Информационни дейности</b> са: събиране, съхраняване, обработване и предаване на информация. Компютърът прави и четирите.</p>" }
    ],
    exercises: [
      C("Кое е хардуер?", ["браузър", "процесор", "игра", "операционна система"], 1, ["Хардуерът се докосва.", "Само едно от тях е физическа част."], "Процесорът е чип вътре в компютъра, който можеш да докоснеш и смениш. Играта, браузърът и операционната система са програми, които този чип изпълнява."),
      C("Кое е софтуер?", ["мишка", "монитор", "текстообработваща програма", "кабел"], 2, ["Софтуерът казва на компютъра какво да прави.", "Не може да се пипне."], "Тя е програма: записана е като файлове и казва на компютъра как да показва и променя текста. Кабелът, мишката и мониторът са предмети, тоест хардуер."),
      M("Кои са хардуер?", ["клавиатура", "памет (RAM)", "калкулатор (програмата)", "екран"], [0, 1, 3], ["Програмата „Калкулатор“ е софтуер.", "Другите са физически части."], "Клавиатурата, паметта и екранът са предмети, които можеш да хванеш. Паметта е скрита в кутията, но пак е чип. Калкулаторът тук е програма, затова е софтуер."),
      C("Какво е компютърна система?", ["само кутията на компютъра", "хардуер и софтуер, които работят заедно", "само програмите", "интернет"], 1, ["Нужни са и двете части.", "Едното без другото не работи."], "Процесорът и екранът не правят нищо без програма, а програмата няма къде да работи без тях. Затова системата е двете заедно, а не само кутията."),
      M("Кои са информационни дейности?", ["съхраняване на информация", "обработване на информация", "предаване на информация", "боядисване на стая"], [0, 1, 2], ["Информационните дейности са с информация.", "Боядисването е физическа работа."], "При тях нещо се случва с информацията: пази се, променя се или стига до друг. При боядисването се променя стената, а не информация."),
      C("Запазваш снимка във файл. Коя информационна дейност е това?", ["предаване", "съхраняване", "обработване", "събиране"], 1, ["Снимката остава в компютъра.", "Пазим я за после."], "Файлът остава на диска и можеш да го отвориш и утре. Обработване щеше да е, ако променяш снимката, а предаване – ако я пращаш на някого."),
      C("Кое е софтуер?", ["браузър", "клавиатура", "монитор", "мишка"], 0, ["Софтуерът не може да се пипне.", "Кое от тях е програма?"], "Браузърът е програма за разглеждане на сайтове. Мониторът, мишката и клавиатурата са предмети на бюрото ти – те са хардуер."),
      C("Изпращаш имейл на приятел. Коя информационна дейност е това?", ["предаване", "съхраняване", "събиране", "рисуване"], 0, ["Информацията отива при друг човек.", "Не я пазиш и не я смяташ."], "Писмото тръгва от твоя компютър и стига до приятеля ти. Когато информацията минава от един човек при друг, това е предаване."),
      C("Сменяш яркостта на снимка в програма. Коя дейност е това?", ["обработване", "предаване", "съхраняване", "събиране"], 0, ["Снимката се променя.", "Не я пазиш и не я пращаш – правиш нещо с нея."], "Промяната на снимката е обработване на информация."),
      M("Кои са софтуер?", ["операционна система", "игра", "процесор", "текстообработваща програма"], [0, 1, 3], ["Софтуерът е програма.", "Процесорът се пипа – той е хардуер."], "И трите са програми: едната управлява компютъра, другите са за забавление и за писане. Процесорът е чипът, който ги изпълнява, затова е хардуер.")
    ] });

  add({ id: "it.g5.io-devices",
    lesson: [
      { type: "text", html: "<ul><li><b>Входни</b> устройства въвеждат информация в компютъра: клавиатура, мишка, микрофон, скенер, камера.</li><li><b>Изходни</b> извеждат информация от компютъра: монитор, принтер, тонколони, слушалки.</li><li><b>Входно-изходни</b> правят и двете: сензорен екран, слушалки с микрофон.</li></ul>" },
      { type: "tip", html: "<p>Питай: информацията <b>влиза</b> в компютъра или <b>излиза</b> от него?</p>" }
    ],
    exercises: [
      C("Какво устройство е микрофонът?", ["входно", "изходно", "входно-изходно", "не е устройство"], 0, ["Гласът влиза в компютъра.", "Информацията влиза."], "Микрофонът превръща гласа ти в сигнал и го вкарва в компютъра. Обратното – да пуска звук навън – правят тонколоните."),
      C("Какво устройство е принтерът?", ["входно", "изходно", "входно-изходно", "памет"], 1, ["Принтерът дава лист с отпечатан текст.", "Информацията излиза."], "Документът е в компютъра, а принтерът го изкарава на хартия. Посоката е навън, затова устройството е изходно. Скенерът работи в обратната посока."),
      C("Какво устройство е сензорният екран?", ["само входно", "само изходно", "входно-изходно", "не е устройство"], 2, ["Той показва картина.", "И приема докосвания."], "Екранът показва картина – това е изход. Същият екран усеща пръста ти – това е вход. Обикновеният монитор само показва, затова е изходен."),
      M("Кои са входни устройства?", ["скенер", "клавиатура", "тонколони", "камера"], [0, 1, 3], ["Тонколоните издават звук – той излиза.", "Другите въвеждат информация."], "Камерата вкарва образ, скенерът – страница, а клавиатурата – букви. Тонколоните само пускат звук навън, затова са изходни."),
      M("Кои са изходни устройства?", ["монитор", "слушалки", "мишка", "принтер"], [0, 1, 3], ["Мишката въвежда движения.", "Другите извеждат."], "Мониторът изкарва картина, принтерът – отпечатан лист, а слушалките – звук. Мишката праща твоите движения към компютъра, затова е входна."),
      C("Сканираш рисунка. Накъде отива информацията?", ["от компютъра към листа", "от листа към компютъра", "от тонколоните към мишката", "никъде"], 1, ["Скенерът е входно устройство.", "Рисунката влиза."], "Скенерът „снима“ листа и го превръща във файл в компютъра. От компютъра към листа информацията отива при печат."),
      C("Какво устройство е тонколоната?", ["изходно", "входно", "носител", "входно-изходно"], 0, ["Звукът излиза от компютъра.", "Изходът е навън."], "Тонколоната само пуска звук, който идва от компютъра. Тя не може да записва гласа ти – за това е микрофонът, входното устройство."),
      C("Какво устройство е уеб камерата?", ["входно", "изходно", "носител", "процесор"], 0, ["Образът влиза в компютъра.", "Камерата снима и праща към компютъра."], "Камерата снима и праща образа към компютъра. Ти го виждаш на монитора, но това вече е работа на друго, изходно устройство."),
      C("Кое е входно-изходно устройство?", ["слушалки с микрофон", "монитор", "клавиатура", "принтер"], 0, ["Търсим нещо, което и въвежда, и извежда.", "Кое и чува гласа ти, и ти пуска звук?"], "Слушалките с микрофон въвеждат и извеждат информация."),
      C("Печаташ домашно. Накъде отива информацията?", ["от компютъра към листа", "от листа към компютъра", "от мишката към екрана", "никъде"], 0, ["Принтерът е изходно устройство.", "Изходът значи навън от компютъра."], "Домашното е файл в компютъра, а принтерът го пренася върху хартията. От листа към компютъра информацията отива, когато сканираш.")
    ] });

  add({ id: "it.g5.window",
    lesson: [
      { type: "text", html: "<p>Всяка програма се отваря в <b>прозорец</b>. Той има <b>заглавен ред</b> (името на програмата и бутоните за смаляване, уголемяване и затваряне), <b>лента с менюта</b>, <b>лента с инструменти</b> и <b>плъзгачи</b> за превъртане.</p>" },
      { type: "example", html: "<p>В <b>диалоговия прозорец</b> избираш настройки:</p><ul><li><b>поле за отметка</b> (квадратче) – може да отметнеш няколко;</li><li><b>радиобутон</b> (кръгче) – избираш само един от групата;</li><li><b>текстово поле</b> – пишеш текст.</li></ul>" },
      { type: "tip", html: "<p>Чети съобщенията на компютъра, преди да щракнеш „ОК“ или „Да“.</p>" }
    ],
    exercises: [
      C("Къде е името на отворената програма?", ["в заглавния ред", "в плъзгача", "в лентата за задачи на принтера", "в радиобутона"], 0, ["Най-горният ред на прозореца.", "Там са и бутоните за затваряне."], "Заглавният ред е най-горе и показва името на програмата, а често и на отворения файл. Плъзгачът само превърта, а с радиобутона избираш настройка."),
      C("Колко радиобутона от една група можеш да избереш?", ["само един", "два", "всички", "нито един"], 0, ["Радиобутонът е кръгче.", "Избираш един от няколко."], "Щракнеш ли друго кръгче от групата, старото се изключва само. Ако трябва да избереш няколко неща, се ползват квадратчета за отметка."),
      C("Колко полета за отметка можеш да отметнеш?", ["само едно", "колкото искаш", "нито едно", "точно две"], 1, ["Полето за отметка е квадратче.", "Те са независими."], "Всяко квадратче се включва и изключва само за себе си и не променя другите. При радиобутоните е обратното: новият избор маха стария."),
      C("С какво превърташ дълъг документ?", ["с плъзгача", "със заглавния ред", "с радиобутона", "с бутона „Затвори“"], 0, ["Той е отстрани на прозореца.", "Хващаш го с мишката и го дърпаш надолу."], "Плъзгачът показва коя част от документа виждаш. Дръпнеш ли го надолу, се появява следващата. Заглавният ред само показва името и мести прозореца."),
      T("Как се казва прозорецът, в който избираш настройки и натискаш „ОК“? (две думи)", ["диалогов прозорец", "диалоговия прозорец", "диалоговият прозорец"], ["Компютърът „разговаря“ с теб.", "Първата дума е от „диалог“."], "В него ти избираш и потвърждаваш, а компютърът изпълнява – като разговор с въпроси и отговори. „Диалог“ значи точно разговор."),
      M("Кои са части на прозореца?", ["заглавен ред", "лента с менюта", "плъзгач", "процесор"], [0, 1, 2], ["Процесорът е хардуер.", "Другите се виждат на екрана."], "Заглавният ред показва името, лентата с менюта – командите, а плъзгачът превърта. Процесорът е чип в кутията, а не част от картината на екрана."),
      C("Кой бутон в заглавния ред затваря прозореца?", ["кръстчето „×“", "чертичката „–“", "квадратчето „□“", "стрелката"], 0, ["Чертичката смалява, квадратчето уголемява.", "Третият бутон е в самия ъгъл."], "„×“ затваря прозореца. С „–“ той само се скрива в лентата за задачи и програмата продължава да работи, а с „□“ заема целия екран."),
      C("Искаш да избереш размер: малък, среден или голям, само един. Какво е полето?", ["радиобутон", "поле за отметка", "текстово поле", "плъзгач"], 0, ["Може да се избере само един вариант.", "Кръгчетата позволяват само един избор."], "Размерът може да е само един, а в група радиобутони новият избор маха стария. С полета за отметка би могъл да включиш и „малък“, и „голям“ едновременно."),
      C("Къде пишеш името на файла в диалоговия прозорец?", ["в текстовото поле", "в радиобутона", "в плъзгача", "в заглавния ред"], 0, ["Там можеш да въвеждаш букви.", "Курсорът мига вътре в него."], "Името го измисляш ти, затова ти трябва място за писане на букви. Радиобутонът предлага само готови избори, а плъзгачът превърта."),
      C("Компютърът пита „Да изтрия ли файла?“. Какво правиш първо?", ["прочитам внимателно съобщението", "натискам „Да“ бързо", "изключвам компютъра", "натискам Enter без да гледам"], 0, ["Не щраквай, без да знаеш какво става.", "Какво ще стане, ако файлът ти трябва?"], "Първо прочиташ съобщението, после решаваш.")
    ] });

  add({ id: "it.g5.storage",
    lesson: [
      { type: "text", html: "<p><b>Носители на информация</b> пазят файловете: твърд диск (HDD), SSD диск, флашка (USB памет), карта с памет, оптичен диск (CD, DVD), облак в интернет.</p><p>Устройството, което чете носителя, е нужно: флашката влиза в USB порт, картата – в четец за карти.</p>" },
      { type: "tip", html: "<p>Правила: пази носителите от вода, удари и топлина. Твърдите дискове пази и от магнити. Преди да извадиш флашка, избери „Безопасно премахване“. Пази копие на важните файлове на друг носител.</p>" }
    ],
    exercises: [
      M("Кои са носители на информация?", ["флашка", "карта с памет", "SSD диск", "мишка"], [0, 1, 2], ["Носителят пази файлове.", "Мишката не пази файлове."], "На флашката, картата и SSD диска можеш да запишеш файл и да го прочетеш по-късно. Мишката само праща движения и щраквания."),
      C("Какво правиш, преди да извадиш флашката?", ["„Безопасно премахване“", "удрям я леко", "изключвам монитора", "нищо"], 0, ["Компютърът може още да записва на нея.", "Има специална команда."], "Командата казва на компютъра да довърши записа и да „пусне“ флашката. Извадиш ли я по средата на записа, файловете може да се повредят."),
      C("В какво се включва флашката?", ["в USB порт", "в слушалките", "в микрофона", "в мрежовия кабел"], 0, ["USB означава вид връзка.", "Флашката се нарича и USB памет."], "Краят на флашката е направен точно за правоъгълния USB порт. В жака на слушалките или на мрежовия кабел тя не може да влезе."),
      C("Как пазиш важните файлове от загуба?", ["пазя копие на друг носител", "пазя ги само на една флашка", "трия ги", "оставям я на слънце в колата"], 0, ["Всеки носител може да се повреди.", "Какво ще остане, ако флашката се счупи?"], "Ако едната флашка се счупи или изгуби, второто копие остава цяло. Затова двете копия се държат на различни носители, а не на един и същ."),
      C("Кое вреди на носителите?", ["вода и силни удари", "сух шкаф", "калъф", "„Безопасно премахване“"], 0, ["Флашката може да падне, а чаят – да се разлее.", "Помисли какво може да ги повреди."], "Водата и силните удари. Магнитите вредят на твърдите дискове, но не и на флашките."),
      T("Как се казва малкият носител, който се включва в USB порт? (една дума)", ["флашка", "флашката"], ["Носиш я в джоба.", "Започва с „фл“."], "Флашката има памет за файлове и USB накрайник, с който се включва направо в компютъра. Картата с памет също е малка, но се слага в четец."),
      C("Кой носител е в интернет, а не в джоба ти?", ["облакът", "флашката", "картата с памет", "DVD дискът"], 0, ["Той е на сървъри в мрежата.", "Казва се като нещо в небето."], "Файловете в облака стоят на чужди компютри – сървъри – и ги отваряш през интернет. Флашката, картата и DVD дискът са предмети, които носиш със себе си."),
      C("В какво се слага картата с памет, за да се прочете?", ["в четец за карти", "в USB порт директно", "в принтера", "в мишката"], 0, ["Картата има свое устройство за четене.", "Някои лаптопи го имат вграден отстрани."], "Картата е тънка пластинка без USB накрайник, затова не влиза направо в USB порта. Четецът има тънък процеп за нея и я свързва с компютъра."),
      C("Кой носител е оптичен диск?", ["DVD", "флашка", "SSD", "карта с памет"], 0, ["Оптичните дискове се четат с лъч светлина.", "Търси кръгъл диск, на който се записват филми."], "DVD дискът се върти, а лазерен лъч чете записа по него. Флашката, SSD дискът и картата пазят данните в чипове и нямат нищо въртящо се."),
      M("Как пазиш флашката?", ["далеч от вода", "в калъф или с капачка", "оставям я на радиатора", "не я изпускам"], [0, 1, 3], ["Топлината вреди.", "Радиаторът е горещ."], "Пазиш я от вода, прах, топлина и удари.")
    ] });

  add({ id: "it.g5.file-structure", generator: "itFileExt",
    lesson: [
      { type: "text", html: "<p>Файловете и папките образуват <b>дърво</b>: в диска има папки, в папките – други папки и файлове. Пътят до файла показва папките една в друга:</p><p><code>D:\\Училище\\ИТ\\проект.pptx</code></p>" },
      { type: "example", html: "<p>Основни действия: <b>създаване</b> на папка, <b>преименуване</b>, <b>копиране</b> (остава и в старото място), <b>преместване</b> (остава само в новото място), <b>изтриване</b>.</p>" },
      { type: "tip", html: "<p>Добро име: кратко, ясно, без знаците <code>\\ / : * ? \" &lt; &gt; |</code>. Разширението не се трие – по него компютърът знае с коя програма да отвори файла.</p>" }
    ],
    exercises: [
      C("Пътят е D:\\Училище\\ИТ\\проект.pptx. В коя папка е файлът?", ["Училище", "ИТ", "D:", "проект"], 1, ["Файлът е след последната папка.", "Последната папка преди името на файла."], "Пътят се чете отляво надясно: диск D:, в него „Училище“, в нея „ИТ“, а накрая е файлът. Папка „Училище“ съдържа папката „ИТ“, а не самия файл."),
      C("Каква е разликата между копиране и преместване?", ["няма разлика", "при копиране файлът остава и на старото място", "при преместване файлът се изтрива завинаги", "копирането е само за папки"], 1, ["Копие значи още един.", "При преместване той вече не е на старото място."], "След копиране имаш два еднакви файла – на старото и на новото място. След преместване файлът е един и е само на новото място, но не е изтрит."),
      C("Кое име на файл е неправилно?", ["domashno-1.docx", "проект?.pptx", "snimka_2.jpg", "ekskurzia.mp4"], 1, ["Някои знаци са забранени в имената.", "Въпросителният знак е забранен."], "„проект?.pptx“ съдържа забранения знак ?."),
      N("Пътят е C:\\Документи\\Училище\\5клас\\БЕЛ\\есе.docx. В колко папки една в друга е файлът (без диска)?", 4, ["Броиш имената между диска и файла.", "Документи, Училище, 5клас, БЕЛ."], "Четири папки: Документи, Училище, 5клас, БЕЛ.")
    ] });

  add({ id: "it.g5.web",
    lesson: [
      { type: "text", html: "<p><b>Браузърът</b> е програма за разглеждане на уебсайтове (Firefox, Chrome, Edge, Safari). В <b>адресното поле</b> пишеш <b>уеб адреса</b>, например <code>https://www.mon.bg</code>. <b>Хипервръзката</b> е текст или картинка, която при щракване отваря друга страница.</p>" },
      { type: "example", html: "<p>Частите на адреса <code>https://bg.wikipedia.org</code>: <b>https</b> – защитена връзка (катинарче); <b>bg.wikipedia.org</b> – името на сайта.</p>" },
      { type: "tip", html: "<p>Правила: влизай в сайтове, подходящи за възрастта ти; не сваляй файлове от непознати сайтове; не кликвай реклами „Спечели!“; ако нещо те притесни – затвори и кажи на възрастен.</p>" }
    ],
    exercises: [
      C("Коя програма отваря уебсайтове?", ["браузър", "текстообработка", "калкулатор", "Paint"], 0, ["Програмата „разглежда“ интернет.", "Firefox и Chrome са такива."], "Браузърът намира страницата по адреса ѝ и ти я показва. Paint е за рисуване, текстообработката – за документи, а калкулаторът – за сметки."),
      C("Къде пишеш уеб адреса?", ["в адресното поле", "в полето за отметка", "в плъзгача", "в кошчето"], 0, ["Полето е най-горе в браузъра.", "Името му е свързано с адрес."], "Браузърът чете адреса от това поле и отваря сайта. Плъзгачът само превърта страницата, а кошчето пази изтритите файлове."),
      C("Какво става, когато щракнеш хипервръзка?", ["отваря се друга страница", "компютърът се изключва", "изтрива се файл от твоя компютър", "печата се страницата"], 0, ["Връзката „води“ някъде.", "Тя свързва страници."], "Зад думите или картинката е скрит адрес и браузърът отива на него. Обикновената връзка не печата и не трие нищо на твоя компютър."),
      C("Какво показва катинарчето и „https“ в адреса?", ["че връзката е защитена", "че всичко в сайта е вярно", "че сайтът е за игри", "че няма интернет"], 0, ["S идва от „secure“ – сигурен.", "Данните се пренасят шифровани."], "Данните пътуват шифровани и друг по пътя не може да ги прочете. Това не значи, че сайтът е честен: и измамен сайт може да има катинарче."),
      M("Кои са правила за безопасност в интернет?", ["не кликвам реклами „Спечели!“", "не свалям файлове от непознати сайтове", "казвам паролата си в чата", "казвам на възрастен, ако нещо ме притесни"], [0, 1, 3], ["Паролата е тайна.", "Другите те пазят."], "Без съмнителни реклами и файлове, а при нужда – към възрастен."),
      T("Как се казва програмата за разглеждане на уебсайтове? (една дума)", ["браузър", "браузъра", "браузърът"], ["Chrome и Firefox са примери.", "Започва с „бр“."], "Браузърът показва уебсайтове на екрана. Не го бъркай с търсачката: Google е сайт за търсене, който отваряш вътре в браузър, например във Firefox."),
      C("Кое е уеб адрес?", ["https://www.mon.bg", "C:\\Документи", "kotka.png", "Ctrl + C"], 0, ["Търсим място в интернет, а не на твоя компютър.", "C:\\ е път до папка, а Ctrl + C са клавиши."], "Започва с „https://“, след това е името на сайта. C:\\Документи е папка в компютъра, а kotka.png е име на файл с картинка."),
      C("Кое е името на сайта в адреса https://bg.wikipedia.org?", ["bg.wikipedia.org", "https", "://", "www"], 0, ["„https“ е видът на връзката.", "Името е след „://“."], "„https“ казва само каква е връзката, а „://“ я отделя от името. Това, което остава – bg.wikipedia.org – е българската Уикипедия."),
      C("Кой е браузър?", ["Firefox", "Word", "Paint", "Windows"], 0, ["Браузърът отваря уебсайтове.", "Word е за текст, Paint – за рисуване."], "Firefox отваря уебсайтове по адрес. Windows не е браузър, а операционна система – в нея работят и браузърът, и Word, и Paint."),
      C("Непознат сайт ти предлага да свалиш игра. Какво правиш?", ["не свалям и питам възрастен", "свалям веднага", "давам паролата си", "свалям я, ако е безплатна и нова"], 0, ["Файлове от непознати сайтове може да са опасни.", "Кой може да прецени дали е безопасно?"], "В свалената игра може да има вирус, дори да е безплатна и нова. Възрастният може да прецени сайта и да намери играта на сигурно място.")
    ] });

  add({ id: "it.g5.email",
    lesson: [
      { type: "text", html: "<p>Адресът на електронната поща има вида <code>ime@domain.bg</code>. Знакът <b>@</b> (маймунско а) разделя потребителското име от пощенската услуга.</p><p>Части на писмото: <b>до</b> (получател), <b>тема</b>, <b>текст</b>, <b>прикачен файл</b>.</p>" },
      { type: "example", html: "<p>Действия: <b>отговор</b> (само на подателя), <b>отговор до всички</b>, <b>препращане</b> (изпращаш полученото писмо на друг човек).</p>" },
      { type: "tip", html: "<p>Етика: пиши тема, поздрав и подпис; не пиши само с главни букви (значи викане). Безопасност: не отваряй прикачени файлове от непознати и не отговаряй на писма, които искат пароли.</p>" }
    ],
    exercises: [
      C("Кой е правилен имейл адрес?", ["maria.ivanova@abv.bg", "maria ivanova abv.bg", "@maria", "www.maria.bg"], 0, ["Адресът съдържа знака @.", "Без интервали."], "Има име, знак @ и след него пощенската услуга abv.bg. www.maria.bg е адрес на сайт, а в другите два записа липсва част от адреса."),
      C("Как се казва изпращането на получено писмо на друг човек?", ["препращане", "отговор", "изтриване", "чернова"], 0, ["Писмото продължава нататък.", "„Пре-“ + „пращане“."], "Готовото писмо отива нататък при трети човек. С „отговор“ пишеш обратно на този, който ти го е пратил, а черновата още не е изпратена."),
      C("Получаваш писмо от непознат с прикачен файл „награда.exe“. Какво правиш?", ["отварям файла", "не го отварям и казвам на възрастен", "препращам го на приятели", "отговарям с паролата си"], 1, ["Файл от непознат може да е вирус.", ".exe е програма."], "„.exe“ значи програма: отвориш ли я, тя тръгва и може да зарази компютъра. Истинска награда не идва така, а паролата не се дава на никого."),
      C("Какво означава текст, написан само с главни букви, в писмо?", ["викане", "учтивост", "бързане", "нищо"], 0, ["В мрежата главните букви се четат като висок глас.", "Не е учтиво."], "Главните букви изглеждат като повишен глас и човекът може да се обиди. За да отбележиш нещо важно, стига една удебелена дума."),
      M("Кои части има писмото?", ["получател", "тема", "прикачен файл", "звукова карта"], [0, 1, 2], ["Звуковата карта е хардуер.", "Другите са в писмото."], "Получателят казва до кого е писмото, темата – за какво е, а в прикачения файл пращаш снимка или документ. Звуковата карта е част от компютъра."),
      T("Как се казва знакът @ на български? (две думи)", ["маймунско а", "маймунско „а“", "кльомба"], ["Прилича на маймунка с опашка.", "„Маймунско …“."], "Знакът прилича на буква „а“ с дълга извита опашка, като на маймунка. В имейл адреса той стои между името и пощенската услуга."),
      C("Искаш да отговориш само на човека, който ти е писал. Кое действие избираш?", ["отговор", "отговор до всички", "препращане", "изтриване"], 0, ["„До всички“ стига и до другите получатели.", "Препращането праща писмото на нов човек."], "„Отговор“ отива само до подателя."),
      C("В адреса ivan@abv.bg коя част е потребителското име?", ["ivan", "abv.bg", "@", "bg"], 0, ["Знакът @ разделя адреса на две части.", "Името на човека е преди @."], "„ivan“ е името, което човекът сам си е избрал. „abv.bg“ след знака @ е пощенската услуга и е еднаква за всички, които я ползват."),
      C("Писмо иска паролата ти „за проверка на профила“. Какво правиш?", ["не отговарям и казвам на възрастен", "пращам паролата", "пращам половината парола", "сменям името си"], 0, ["Сериозните услуги никога не искат паролата ти по поща.", "Това е опит за измама."], "Не отговаряш. Такива писма са измама."),
      M("Какво трябва да има в учтиво писмо до учителя?", ["тема", "поздрав", "подпис", "текст само с главни букви"], [0, 1, 2], ["Главните букви означават викане.", "Помисли кое показва уважение."], "Тема, поздрав и подпис правят писмото учтиво.")
    ] });

  add({ id: "it.g5.search",
    lesson: [
      { type: "text", html: "<p><b>Търсещата машина</b> (Google, Bing, DuckDuckGo) намира страници по <b>ключови думи</b>. Добрите ключови думи са кратки и точни.</p>" },
      { type: "example", html: "<p>Търсиш колко е висок Мусала. Вместо „искам да разбера колко метра е висок върхът“ пиши: <b>Мусала височина</b>.</p><p>Кавичките търсят точен израз: <b>\"Под игото\"</b>.</p>" },
      { type: "tip", html: "<p>Проверявай: кой е авторът на сайта, има ли дата, пише ли същото в друг надежден източник (енциклопедия, учебник, официален сайт).</p>" }
    ],
    exercises: [
      C("Кои ключови думи са най-добри, ако търсиш колко е дълъг Дунав?", ["Дунав дължина", "здравей кажи ми нещо", "река", "дълго"], 0, ["Кратко и точно.", "Нужни са името и какво търсиш."], "„Дунав“ казва за коя река питаш, а „дължина“ – какво искаш да знаеш. Само с „река“ или „дълго“ ще излязат хиляди страници за други неща."),
      C("Какво правят кавичките в търсенето „Под игото“?", ["търсят точния израз", "забраняват търсенето", "търсят картинки", "превеждат"], 0, ["Думите трябва да са заедно и в този ред.", "Страница само с едната дума не се показва."], "С кавичките получаваш само страници, в които „Под“ и „игото“ стоят една до друга. Без тях може да излязат и страници, където думите са разделени."),
      M("Кои са търсещи машини?", ["Google", "Bing", "DuckDuckGo", "Paint"], [0, 1, 2], ["Paint е за рисуване.", "Другите търсят в интернет."], "И трите претърсват интернет по думите, които пишеш, и дават списък със страници. Paint е програма за рисуване и не търси нищо."),
      C("Как проверяваш дали информацията е вярна?", ["търся я и в друг надежден източник", "вярвам на първия резултат", "питам непознат в чата", "гледам дали страницата е цветна"], 0, ["Първият резултат не винаги е верен.", "Какво правиш, ако само един човек ти каже новина?"], "Ако два независими източника, например енциклопедия и учебник, казват едно и също, грешката е по-малко вероятна. Мястото в списъка и цветовете не доказват нищо."),
      C("Как се наричат думите, които пишеш в търсачката?", ["ключови думи", "пароли", "адреси", "файлове"], 0, ["Те „отключват“ резултатите.", "„Ключ…“."], "По тези думи търсачката избира кои страници да ти покаже. Адресът води направо до един сайт, а паролата е тайна и не се пише в търсачка."),
      M("Кое прави един сайт по-надежден?", ["има автор", "има дата", "пише „100 % истина!!!“", "е официален сайт на институция"], [0, 1, 3], ["Силните възклицания не доказват нищо.", "Автор, дата и официален източник помагат."], "Авторът показва кой отговаря за написаното, датата – дали е ново, а институцията е проверим източник. Викането „100 % истина“ не е доказателство."),
      C("Търсиш кога е роден Христо Ботев. Кои ключови думи са най-добри?", ["Христо Ботев роден", "искам да знам кога се е родил", "кога", "поет"], 0, ["Ключовите думи са кратки и точни.", "Трябват името и това, което търсиш."], "„Христо Ботев роден“ – кратко и точно."),
      C("Как търсиш точния израз „Аз съм българче“?", ["пишеш го в кавички", "пишеш го с главни букви", "пишеш само „българче“", "пишеш го два пъти"], 0, ["Има знак, който запазва думите заедно.", "Слагаш го и около заглавие на книга."], "В кавички търсачката намира точния израз."),
      C("Кой източник е най-надежден за височината на връх Мусала?", ["енциклопедия или учебник", "анонимен коментар", "реклама", "непознат форум без автор"], 0, ["Надеждният източник има автор и проверени данни.", "Кое се проверява от специалисти, преди да излезе?"], "Преди да излязат, те се проверяват от специалисти. Във форума и в анонимния коментар не знаеш кой пише, а рекламата иска да ти продаде нещо."),
      C("Два сайта дават различни числа за едно и също нещо. Какво правиш?", ["проверявам в трети надежден източник", "вярвам на първия", "вярвам на по-шарения", "спирам да търся"], 0, ["Не избирай наслуки.", "Кой може да реши спор между двама?"], "Третият източник показва кое от двете числа се потвърждава. Първото място в списъка и шарените цветове не правят един сайт по-верен.")
    ] });

  add({ id: "it.g5.sound-video",
    lesson: [
      { type: "text", html: "<p>За звука в компютъра работят <b>звуковата карта</b>, <b>тонколоните</b> или <b>слушалките</b> (изход) и <b>микрофонът</b> (вход). За картината – <b>видеокартата</b> и <b>мониторът</b>.</p>" },
      { type: "example", html: "<p>Бутони на плейъра: ▶ пусни, ⏸ пауза, ⏹ стоп, плъзгач за сила на звука, лента за превъртане.</p>" },
      { type: "tip", html: "<p>Ако няма звук: провери дали тонколоните са включени и свързани, дали звукът не е спрян (иконата на високоговорителя) и дали силата не е на нула.</p>" }
    ],
    exercises: [
      C("Кое устройство записва гласа ти?", ["микрофон", "тонколони", "монитор", "принтер"], 0, ["Гласът влиза в компютъра.", "Входно устройство за звук."], "Микрофонът улавя звука и го праща в компютъра. Тонколоните пускат звук навън, мониторът показва картина, а принтерът печата."),
      C("Коя част на компютъра обработва звука?", ["звуковата карта", "видеокартата", "мишката", "флашката"], 0, ["Името ѝ съдържа „звук“.", "Тя е вътре в компютъра."], "Тя превръща данните от файла в сигнал, който тонколоните свирят, и приема сигнала от микрофона. Видеокартата прави същото за картината."),
      C("Кой бутон спира видеото за малко, без да го връща в началото?", ["пауза", "стоп", "пусни", "затвори"], 0, ["Стоп връща в началото.", "Временно спиране."], "След пауза видеото продължава от същото място. След стоп започва отначало, а „затвори“ маха целия плейър."),
      M("Няма звук. Какво проверяваш?", ["включени ли са тонколоните", "спрян ли е звукът от иконата", "силата не е ли на нула", "цвета на мишката"], [0, 1, 2], ["Цветът на мишката няма значение.", "Другите влияят на звука."], "Звук няма, ако тонколоните са изключени, ако е спрян от иконата или силата му е нула. Цветът на мишката не пречи на никакъв звук."),
      C("Коя част обработва картината на екрана?", ["видеокартата", "звуковата карта", "микрофонът", "клавиатурата"], 0, ["Игрите с хубава графика имат нужда от мощна такава част.", "Тя подава картината на монитора."], "Видеокартата изчислява какво да се покаже и го праща на монитора. Звуковата карта работи със звука, а микрофонът и клавиатурата само въвеждат."),
      T("Кое изходно устройство за звук слагаш на ушите си? (една дума)", ["слушалки", "слушалките"], ["Не пречат на другите.", "Започва със „слу“."], "Те са като две малки тонколони до ушите ти: звукът излиза от компютъра, но го чуваш само ти. Затова са удобни в клас или в автобуса."),
      C("Кой бутон на плейъра спира видеото и го връща в началото?", ["стоп", "пауза", "пусни", "превъртане"], 0, ["Паузата само спира за малко.", "Бутонът е с квадратче ⏹."], "След „стоп“ и ново пускане гледаш отначало. Паузата пази мястото, а „превъртане“ само мести напред или назад, без да спира докрай."),
      C("Какво устройство е микрофонът – входно или изходно?", ["входно", "изходно", "носител", "и двете"], 0, ["Гласът влиза в компютъра.", "Информацията влиза или излиза?"], "Гласът ти тръгва от теб и влиза в компютъра. От компютъра навън звукът излиза през тонколоните или слушалките – те са изходните."),
      C("Иконата на високоговорителя е задраскана. Какво значи?", ["звукът е спрян", "звукът е на максимум", "няма интернет", "екранът е изключен"], 0, ["Задраскана икона значи „изключено“.", "Иконата е за звука."], "Звукът е спрян. Щракни иконата, за да го пуснеш."),
      M("Кои устройства извеждат звук?", ["тонколони", "слушалки", "микрофон", "уеб камера"], [0, 1], ["Извеждат – значи звукът излиза навън.", "Микрофонът и камерата въвеждат."], "От тях чуваш звука, който компютърът пуска. Микрофонът прави обратното – приема гласа ти, а уеб камерата приема образ.")
    ] });

  add({ id: "it.g5.raster-vector", generator: "itPixels",
    lesson: [
      { type: "text", html: "<p><b>Растерното</b> изображение е мрежа от малки цветни квадратчета – <b>пиксели</b>. Снимките са растерни. Ако го уголемиш много, се вижда „на квадратчета“.</p><p><b>Векторното</b> изображение се пази като фигури: линии, кръгове, криви. При уголемяване остава гладко. Логата и схемите често са векторни.</p>" },
      { type: "example", html: "<p>Картинка 20 × 10 пиксела има 20 · 10 = <b>200</b> пиксела – като лицето на правоъгълник.</p>" },
      { type: "tip", html: "<p>Цветовете на екрана се смесват от три светлини: <b>червено, зелено, синьо</b> (RGB). Червено + зелено дава жълто, а трите заедно – бяло.</p>" }
    ],
    exercises: [
      C("Как се казва най-малкото цветно квадратче на растерното изображение?", ["пиксел", "вектор", "байт", "кадър"], 0, ["Вижда се при силно уголемяване.", "Започва с „пи“."], "Растерното изображение е мрежа от пиксели и всеки има един цвят. Байтът също е малък, но с него се мери информация, а кадърът е цяла картинка от видео."),
      C("Кое изображение остава гладко при голямо уголемяване?", ["векторното", "растерното", "снимката от телефона", "сканираната рисунка"], 0, ["Пази се като фигури.", "Не е от квадратчета."], "При векторното компютърът пази линиите и кривите и ги чертае наново в новия размер. Снимката и сканираната рисунка са от пиксели и при уголемяване се виждат квадратчета."),
      M("Кои са основните цветове в RGB?", ["червено", "зелено", "синьо", "жълто"], [0, 1, 2], ["R, G, B са първите букви на английските думи.", "Red, Green, Blue."], "Екранът свети с тези три цвята, а останалите ги прави, като ги смесва. Жълтото не е основно тук: получава се от червена и зелена светлина."),
      C("Какъв цвят дава смесването на червена и зелена светлина на екрана?", ["жълт", "кафяв", "черен", "лилав"], 0, ["При светлината смесването е различно от боите.", "Червено + зелено светлина дава светъл цвят."], "При светлината цветовете се събират и става по-светло: червено + зелено дава жълто. Кафяво излиза, когато смесваш червена и зелена боя.")
    ] });

  add({ id: "it.g5.transform", generator: "itResize",
    lesson: [
      { type: "text", html: "<p>Трансформации в графичния редактор:</p><ul><li><b>завъртане</b> – на 90° или 180°;</li><li><b>обръщане</b> – като в огледало, хоризонтално или вертикално;</li><li><b>изрязване</b> – запазва само избрана част;</li><li><b>промяна на размера</b> (мащабиране);</li><li><b>накланяне</b>.</li></ul>" },
      { type: "example", html: "<p>Снимка 800 × 600. Намаляваш ширината на 400 – два пъти. За да не се изкриви, и височината се намалява два пъти: 300.</p>" },
      { type: "tip", html: "<p>Отметни „Запази пропорциите“, когато мащабираш. Иначе хората на снимката стават прекалено тесни или широки.</p>" }
    ],
    exercises: [
      C("Искаш да запазиш само лицето от голяма снимка. Коя операция ползваш?", ["изрязване", "завъртане", "обръщане", "накланяне"], 0, ["Махаш излишното около лицето.", "Остава избраната част."], "Изрязването маха всичко извън рамката, която очертаеш около лицето. При завъртане, обръщане и накланяне цялата снимка остава, само че в друго положение."),
      C("Снимката е легнала на една страна. Какво правиш?", ["завъртам я на 90°", "изрязвам я", "намалявам я", "сменям цвета"], 0, ["Трябва да я изправиш.", "Една четвърт оборот."], "Легналата снимка е обърната на четвърт оборот, тоест 90°. Едно завъртане в правилната посока я изправя. Намаляването и цветът не променят посоката ѝ."),
      N("Снимката е 1000 × 800 пиксела. Намаляваш я наполовина, като пазиш пропорциите. Каква е новата височина?", 400, ["Наполовина значи раздели на 2.", "800 : 2."], "800 : 2 = 400."),
      C("Какво става, ако промениш само ширината, без да пазиш пропорциите?", ["изображението се изкривява", "нищо", "става векторно", "изтрива се"], 0, ["Ширината и височината вече не са в същото отношение.", "Предметите изглеждат разтеглени."], "Ако снимка 800 × 600 стане 400 × 600, всичко на нея ще е два пъти по-тясно, но също толкова високо. Затова хората изглеждат източени.")
    ] });

  add({ id: "it.g5.shapes-code", generator: "itPolygonTurn",
    lesson: [
      { type: "text", html: "<p>Героят чертае, докато се движи. За <b>правилен многоъгълник</b> с n страни:</p><p><code>повтори n пъти [ напред 100, завий надясно на 360/n градуса ]</code></p>" },
      { type: "example", html: "<p>Квадрат: 4 страни, завой 360 : 4 = <b>90°</b>. Шестоъгълник: 360 : 6 = <b>60°</b>.</p>" },
      { type: "tip", html: "<p>Еднаквите действия, които се повтарят на много места, се събират в <b>собствен блок</b> (подпрограма), например „квадрат“. После го ползваш с едно име, колкото пъти искаш.</p>" }
    ],
    exercises: [
      N("На колко градуса завива героят при всеки ъгъл, когато чертае квадрат?", 90, ["За цяла обиколка героят се завърта на 360°.", "Квадратът има 4 ъгъла."], "360 : 4 = 90°.", "°"),
      N("Героят завива на 120° след всяка страна. Колко страни има фигурата?", 3, ["Завоите събират 360°.", "360 : 120."], "360 : 120 = 3 – триъгълник."),
      C("Защо правим собствен блок „квадрат“?", ["за да ползваме едни и същи действия много пъти с едно име", "за да стане героят по-бърз", "за да изтрием програмата", "за да сменим костюма"], 0, ["Повтарящите се действия се събират.", "Програмата става по-кратка и ясна."], "Описваш квадрата веднъж, а после само викаш името му. Ако искаш друг размер, поправяш на едно място. Скоростта и костюмът на героя не се променят от това."),
      N("Героят чертае квадрат със страна 50 стъпки. Колко стъпки изминава общо?", 200, ["Квадратът има 4 страни.", "4 · 50."], "4 · 50 = 200 стъпки.")
    ] });

  add({ id: "it.g5.swap-max", generator: "itTraceSwap",
    lesson: [
      { type: "text", html: "<p><b>Променливата</b> е „кутийка“ с име, в която пазим стойност. Важни алгоритми:</p><ul><li><b>размяна</b> на a и b с помощна променлива t: t = a; a = b; b = t;</li><li><b>броене</b>: брояч = 0, после брояч = брояч + 1 при всяко подходящо число;</li><li><b>най-голямо</b> от три: m = a; ако b &gt; m, то m = b; ако c &gt; m, то m = c.</li></ul>" },
      { type: "example", html: "<p>a = 3, b = 8. След t = a; a = b; b = t имаме a = 8, b = 3.</p>" },
      { type: "tip", html: "<p>Без помощната променлива t размяната не става: след a = b старата стойност на a се губи.</p>" }
    ],
    exercises: [
      C("a = 5, b = 2. Изпълняваме само a = b; b = a. Какво става?", ["a = 2, b = 2", "a = 2, b = 5", "a = 5, b = 5", "a = 5, b = 2"], 0, ["След a = b, a вече е 2.", "После b = a взима новото a."], "И двете стават 2 – затова е нужна помощна променлива."),
      N("a = 9, b = 4, c = 11. m = a; ако b е по-голямо от m, то m = b; ако c е по-голямо от m, то m = c. Колко е m?", 11, ["Започни с m = 9.", "Сравни с 4, после с 11."], "Започваме с m = 9. Вярно ли е 4 &gt; 9? Не, m остава 9. Вярно ли е 11 &gt; 9? Да, m става 11. Така накрая в m е най-голямото число."),
      N("брояч = 0. За числата 2, 7, 4, 9 – ако числото е четно, брояч = брояч + 1. Колко е брояч?", 2, ["Четни са числата, които се делят на 2.", "Провери 2, 7, 4 и 9 едно по едно."], "Четните са 2 и 4, брояч = 2."),
      C("Защо при размяна ползваме помощна променлива t?", ["за да не загубим старата стойност на a", "за да стане по-бързо", "защото така е по-красиво", "не е нужна"], 0, ["След a = b старото a изчезва.", "t го пази."], "Нека a = 3 и b = 8. След a = b и двете са 8 и тройката я няма никъде. Ако преди това запишеш t = a, тя е в t и можеш да я сложиш в b.")
    ] });

  add({ id: "it.g5.text",
    lesson: [
      { type: "text", html: "<p>Структурни единици на текста: <b>символ</b> (буква, цифра, знак), <b>дума</b>, <b>изречение</b>, <b>абзац</b> (част, която завършва с Enter).</p>" },
      { type: "example", html: "<p>Правила при въвеждане:</p><ul><li>между думите – <b>един</b> интервал;</li><li>препинателният знак се пише <b>залепен</b> за думата пред него, а след него има интервал: „Здравей, Мария!“;</li><li><b>Enter</b> само за нов абзац, не за нов ред в изречението.</li></ul>" },
      { type: "tip", html: "<p>Маркирай текст (с мишката или Shift + стрелки), за да го копираш (Ctrl + C), изрежеш (Ctrl + X), поставиш (Ctrl + V) или изтриеш.</p>" }
    ],
    exercises: [
      C("Къде се поставя интервал около запетаята при въвеждане на текст?", ["само преди запетаята", "само след запетаята", "и преди, и след нея", "никъде"], 1, ["Запетаята е залепена за думата пред нея.", "Следващата дума се отделя."], "Само след запетаята: „Здравей, Мария!“."),
      C("Кога натискаш Enter при въвеждане на текст?", ["в края на всеки ред", "в края на абзаца", "след всяка дума", "никога"], 1, ["Програмата сама пренася на нов ред.", "Кога искаш новата мисъл да е на нов ред?"], "Enter започва нов абзац. Ако го натискаш на всеки ред, при смяна на шрифта или полетата редовете ще се накъсат на грешни места."),
      C("Коя клавишна комбинация копира маркиран текст?", ["Ctrl + C", "Ctrl + V", "Ctrl + X", "Ctrl + Z"], 0, ["C от „copy“.", "V е за поставяне."], "Копието отива в паметта, а текстът остава на мястото си. Ctrl + X също го взема, но го маха от мястото, а Ctrl + Z отменя последното действие."),
      N("Колко интервала има в правилно въведеното изречение „Днес е хубав ден.“?", 3, ["Между думите има по един интервал.", "Думите са четири."], "Четири думи – три интервала."),
      M("Кои са структурни единици на текста?", ["символ", "дума", "абзац", "пиксел"], [0, 1, 2], ["Пикселът е част от изображение.", "Другите са от текста."], "Символите образуват думи, думите – изречения, а изреченията – абзац. Пикселът е точка от картинка и не е част от текста."),
      C("Коя комбинация поставя копирания текст?", ["Ctrl + V", "Ctrl + C", "Ctrl + A", "Ctrl + S"], 0, ["C копира, V поставя.", "Буквата е до C на клавиатурата."], "Първо копираш с Ctrl + C, после слагаш курсора на новото място и поставяш с Ctrl + V. Ctrl + A маркира всичко, а Ctrl + S записва файла."),
      C("Коя комбинация изрязва маркиран текст?", ["Ctrl + X", "Ctrl + C", "Ctrl + V", "Ctrl + Z"], 0, ["Изрязването маха текста и го пази за поставяне.", "Буквата прилича на ножица."], "При Ctrl + X текстът изчезва от старото място и чака да го поставиш с Ctrl + V. Ctrl + C също го взема, но оставя и оригинала."),
      C("В „Здравей ,Мария!“ има грешка при въвеждането. Каква е тя?", ["интервалът е преди запетаята, а трябва да е след нея", "липсва удивителна", "името е с малка буква", "няма грешка"], 0, ["Запетаята се залепва за думата пред нея.", "След запетаята има интервал."], "Правилно е „Здравей, Мария!“: запетаята е до думата, интервалът е след нея."),
      N("Колко думи има изречението „Утре ще ходим на кино.“?", 5, ["Брой думите една по една.", "Утре, ще, ходим, на, кино."], "Думите са отделени с интервали: Утре – ще – ходим – на – кино. И късите „ще“ и „на“ са думи, затова са 5, а точката не се брои."),
      C("Как маркираш текст с клавиатурата?", ["Shift + стрелки", "Ctrl + V", "Enter", "Caps Lock"], 0, ["Задържаш един клавиш и движиш курсора.", "Клавишът е същият като за главна буква."], "Държиш Shift и с всяка стрелка маркираният текст расте с още един знак или ред. Само със стрелките курсорът се мести, но нищо не се маркира.")
    ] });

  add({ id: "it.g5.format",
    lesson: [
      { type: "text", html: "<p><b>Форматиране на символи</b>: шрифт, размер, цвят, <b>получер</b>, <i>курсив</i>, подчертаване. Засяга само маркираните символи.</p><p><b>Форматиране на абзац</b>: подравняване (ляво, центрирано, дясно, двустранно), отстъп, междуредие. Засяга целия абзац.</p>" },
      { type: "example", html: "<p>Заглавието е <b>центрирано</b> (абзац) и <b>получер шрифт 16</b> (символи).</p>" },
      { type: "tip", html: "<p>Бутонът ¶ показва <b>скритите символи</b>: интервали (·) и краища на абзаци (¶). Така виждаш излишните интервали.</p>" }
    ],
    exercises: [
      C("Подравняването е форматиране на:", ["символи", "абзац", "страница", "файл"], 1, ["Можеш ли да подравниш само една буква?", "Променя се мястото на всички редове между два Enter-а."], "Ляво, дясно или центрирано важи за всички редове на абзаца наведнъж. Не можеш да центрираш само една дума в средата на изречението."),
      C("Цветът на буквите е форматиране на:", ["символи", "абзац", "папка", "таблица"], 0, ["Може да оцветиш само една дума.", "Може дори само една буква да е червена."], "Можеш да оцветиш дори една буква, а останалите да са си черни. Това, което важи за отделни букви, е форматиране на символи, а не на целия абзац."),
      M("Кое е форматиране на символи?", ["получер шрифт", "размер на шрифта", "междуредие", "курсив"], [0, 1, 3], ["Междуредието е между редовете на абзаца.", "Другите засягат буквите."], "Можеш да ги сложиш само на една дума. Междуредието не можеш: то е разстоянието между редовете и важи за целия абзац."),
      M("Кое е форматиране на абзац?", ["центриране", "отстъп", "междуредие", "подчертаване"], [0, 1, 2], ["Подчертаването е за символи.", "Другите засягат целия абзац."], "Трите нареждат редовете: къде стоят, колко са навътре и колко са раздалечени. Подчертаването се слага и само на една дума, затова е за символи."),
      C("Какво показва знакът ¶ при включени скрити символи?", ["край на абзац", "интервал", "грешка", "картинка"], 0, ["Появява се там, където си натиснал Enter.", "Не се печата."], "Знакът ¶ стои там, където е натиснат Enter и започва нов абзац. Интервалите се показват с точка в средата на реда (·)."),
      T("Как се казва наклоненият шрифт? (една дума)", ["курсив", "курсивен", "италик"], ["Бутонът е с буква I.", "Започва с „кур“."], "При курсива буквите са наклонени надясно, <i>ето така</i>. Дебелият шрифт се казва получер, а линията отдолу е подчертаване."),
      C("Как се казва дебелият шрифт?", ["получер", "курсив", "подчертан", "центриран"], 0, ["Буквите изглеждат по-тъмни и плътни.", "Бутонът е с дебела буква, често „B“."], "При получера линиите на буквите са по-дебели: <b>ето така</b>. При курсива са наклонени, а при подчертания текст има линия отдолу."),
      C("Искаш заглавието да е в средата на реда. Какво избираш?", ["центриране", "курсив", "размер 20", "подчертаване"], 0, ["Това е подравняване на абзаца.", "„В средата“ е „център“."], "Центрирането слага текста на равно разстояние от двата края. Курсивът, размерът и подчертаването променят вида на буквите, а не мястото им."),
      C("Маркирал си една дума и сменяш цвета. Какво се променя?", ["само цветът на тази дума", "целият абзац", "целият документ", "нищо"], 0, ["Форматирането на символи засяга само маркираното.", "Маркирана е една дума."], "Цветът е форматиране на символи и важи само за маркираното. Целият абзац щеше да се промени, ако сменяше подравняването или междуредието."),
      C("Междуредието е форматиране на:", ["абзац", "символ", "файл", "папка"], 0, ["То засяга разстоянието между редовете.", "Можеш ли да го смениш само за една дума?"], "Междуредието раздалечава или сгъстява редовете, а една дума няма свои редове. Затова се задава за целия абзац.")
    ] });

  add({ id: "it.g5.spreadsheet", generator: "itCellRange",
    lesson: [
      { type: "text", html: "<p><b>Електронната таблица</b> е мрежа от <b>клетки</b>. <b>Колоните</b> се означават с букви (A, B, C, …), а <b>редовете</b> – с числа (1, 2, 3, …).</p><p><b>Адресът</b> на клетка е буквата на колоната и номерът на реда: <b>B3</b> е в колона B и ред 3.</p>" },
      { type: "example", html: "<p><b>Област</b> е правоъгълник от клетки. A1:C2 съдържа A1, B1, C1, A2, B2, C2 – 3 колони · 2 реда = 6 клетки.</p>" },
      { type: "tip", html: "<p>Таблиците пресмятат автоматично: смениш ли едно число, всички резултати се обновяват. Затова се ползват за оценки, бюджет, резултати от опити.</p>" }
    ],
    exercises: [
      C("Какъв е адресът на клетката в колона D и ред 5?", ["D5", "5D", "D:5", "DE5"], 0, ["Първо буквата, после числото.", "Без знаци между тях."], "Буквата D показва колоната, а числото 5 – реда, и се пишат слепени. Двоеточие се слага само между две клетки, например D1:D5."),
      N("Колко клетки има в областта A1:B4?", 8, ["Колони A и B – 2.", "Редове от 1 до 4 – 4."], "2 · 4 = 8 клетки."),
      C("С какво се означават колоните?", ["с букви", "с числа", "с цветове", "с имена на хора"], 0, ["A, B, C …", "Редовете са с числа."], "Щом колоните са с букви, а редовете – с числа, адресът B3 не може да се обърка: колона B, ред 3. Ако и двете бяха числа, нямаше да е ясно кое кое е."),
      C("За какво е полезна електронната таблица?", ["за пресмятане и подреждане на данни", "за рисуване със свободна ръка", "за слушане на музика", "за писане на писма"], 0, ["Тя смята сама.", "Данни в редове и колони."], "Въвеждаш числата в клетки и таблицата смята сбора или средното сама. Смениш ли едно число, резултатът се обновява. За писма е текстообработката.")
    ] });

  add({ id: "it.g5.charts",
    lesson: [
      { type: "text", html: "<p><b>Диаграмата</b> показва данните от таблица като картина. Така се сравнява по-лесно.</p><ul><li><b>Стълбовидна</b> – сравнява стойности (по-висок стълб = по-голямо число).</li><li><b>Кръгова</b> – показва части от цяло.</li><li><b>Линейна</b> – показва промяна във времето.</li></ul>" },
      { type: "example", html: "<table><tr><th>Ден</th><th>Пн</th><th>Вт</th><th>Ср</th></tr><tr><td>Прочетени страници</td><td>10</td><td>25</td><td>15</td></tr></table><p>В стълбовидната диаграма най-високият стълб е за вторник.</p>" },
      { type: "tip", html: "<p>Винаги чети <b>заглавието</b> и <b>скалата</b> на диаграмата – иначе може да сбъркаш числата.</p>" }
    ],
    exercises: [
      C("Таблица: Пн – 10, Вт – 25, Ср – 15 страници. Кой ден стълбът е най-висок?", ["понеделник", "вторник", "сряда", "всички са равни"], 1, ["Най-висок стълб = най-голямо число.", "Сравни 10, 25 и 15."], "Височината на стълба показва броя страници. 25 е повече от 15 и от 10, затова стълбът за вторник се издига най-високо."),
      N("Таблица: Пн – 10, Вт – 25, Ср – 15 страници. Колко страници общо са прочетени?", 50, ["Събери трите числа.", "10 + 25 + 15."], "10 + 25 + 15 = 50."),
      C("Коя диаграма показва части от цяло (например как харчиш джобните си)?", ["кръгова", "линейна", "стълбовидна", "никоя"], 0, ["Цялото е като пица.", "Частите са резени."], "Целият кръг са всичките ти пари, а всеки резен е една част – за храна, за игри. Стълбовете сравняват отделни числа, а линията показва промяна."),
      C("Коя диаграма показва как температурата се мени през седмицата?", ["линейна", "кръгова", "никоя", "таблица без числа"], 0, ["Промяна във времето.", "Точките се свързват с линия."], "Линията се качва, когато се затопля, и слиза, когато застудява. Кръговата диаграма показва части от цяло, а дните не са части от една температура."),
      N("Стълбът за „ябълки“ стига до 12, а за „круши“ – до 7. С колко повече са ябълките?", 5, ["Извади по-малкото от по-голямото.", "12 − 7."], "12 − 7 = 5."),
      C("Какво трябва да прочетеш, за да разбереш числата на диаграмата?", ["скалата и заглавието", "само цветовете", "само легендата на картата", "нищо"], 0, ["По кое разбираш колко е висок един стълб?", "А по кое разбираш за какво са числата?"], "Заглавието казва какво е измерено, а скалата – колко е едно деление. Един и същ стълб може да значи 10 или 1000 според скалата."),
      C("Коя диаграма е най-добра, за да сравниш броя на учениците в 5 класа?", ["стълбовидна", "кръгова", "линейна", "никоя"], 0, ["Сравняваш отделни стойности.", "Фигурите се сравняват по височина."], "Всеки клас е един стълб и веднага виждаш кой е най-висок. Линейната е за промяна във времето, а кръговата – за части от едно цяло."),
      N("Стълбовете показват: 5а – 24, 5б – 26, 5в – 22 ученици. Колко ученици има общо?", 72, ["Събери трите числа.", "24 + 26 + 22."], "24 + 26 + 22 = 72 ученици."),
      N("Стълбът за „футбол“ стига до 9, а за „баскетбол“ – до 4. С колко повече деца избират футбол?", 5, ["Извади по-малкото от по-голямото.", "9 − 4."], "9 − 4 = 5 деца повече."),
      C("В кръгова диаграма половината кръг е „спорт“. Каква част от времето е спорт?", ["половината", "една четвърт", "всичкото", "нищо"], 0, ["Кръгът е цялото.", "На колко равни части е разделен кръгът?"], "Целият кръг е цялото време, тоест 100 %. Половин кръг е 50 %, а една четвърт щеше да е резен с прав ъгъл.")
    ] });

  add({ id: "it.g5.presentation",
    lesson: [
      { type: "text", html: "<p><b>Компютърната презентация</b> се състои от <b>слайдове</b>. Всеки слайд има заглавие и кратко съдържание: ключови думи, картинка, диаграма.</p>" },
      { type: "example", html: "<p>Добрата презентация:</p><ul><li>малко текст на слайд (до 5–6 реда);</li><li>голям, четлив шрифт;</li><li>контраст – тъмен текст на светъл фон или обратно;</li><li>картинки, които помагат, а не украсяват.</li></ul>" },
      { type: "tip", html: "<p>Не чети слайдовете дума по дума – те са опора, а ти разказваш.</p>" }
    ],
    exercises: [
      C("Как се казва една „страница“ от презентацията?", ["слайд", "клетка", "абзац", "пиксел"], 0, ["Сменят се един след друг.", "Започва със „с“."], "Презентацията се показва слайд по слайд. Абзацът е част от текст, пикселът – точка от картинка, а клетката – квадратче от таблица."),
      C("Колко текст е добре да има на един слайд?", ["малко – ключови думи", "цялото есе", "нито една дума", "колкото повече, толкова по-добре"], 0, ["Публиката слуша теб.", "Слайдът е опора."], "Ако на екрана има много текст, хората четат и не те слушат. Ключовите думи само напомнят за какво говориш, а останалото го разказваш."),
      C("Кой текст се чете най-лесно на слайд?", ["тъмен текст на светъл фон", "жълт текст на бял фон", "сив текст на сив фон", "много малък шрифт"], 0, ["Нужен е контраст.", "Цветовете трябва да се различават силно."], "Колкото по-различни по светлина са буквите и фонът, толкова по-лесно се чете отдалече. Жълтото и бялото са и двете светли, затова се сливат."),
      M("Кои правила правят презентацията по-добра?", ["голям, четлив шрифт", "картинки по темата", "много анимации на всеки ред", "кратки текстове"], [0, 1, 3], ["Прекалените анимации разсейват.", "Другите помагат."], "Трите помагат на хората да видят и да разберат бързо. Когато всеки ред подскача или прелита, публиката гледа движението, а не съдържанието."),
      C("Как представяш презентацията?", ["разказвам и гледам публиката", "чета слайдовете дума по дума", "обръщам гръб на класа", "мълча"], 0, ["Слайдовете са опора.", "Говори към хората."], "Хората следят лицето и гласа ти и така виждаш дали те разбират. Ако четеш слайда дума по дума, публиката го прочита по-бързо и се отегчава."),
      T("От какво се състои компютърната презентация? (една дума, множествено число)", ["слайдове", "слайди"], ["Сменят се с щракване.", "Започва със „сл“."], "Всеки слайд е един екран със заглавие и кратко съдържание. Подредени един след друг, те образуват презентацията – както страниците правят книга."),
      C("Кое е най-добро за слайд за Рилския манастир?", ["снимка и няколко ключови думи", "цяла страница текст", "само дълъг текст с дребен шрифт", "много анимации без текст"], 0, ["Слайдът е опора, не книга.", "Малко текст и картинка по темата."], "Снимка и ключови думи – кратко и ясно."),
      C("Кой текст се чете трудно на слайд?", ["жълт текст на бял фон", "черен текст на бял фон", "бял текст на тъмносин фон", "тъмносин текст на светъл фон"], 0, ["Трябва контраст.", "Жълтото и бялото са и двете светли."], "Жълтото на бяло има малък контраст и се чете трудно."),
      C("Какво е добре да има почти всеки слайд?", ["заглавие", "песен", "видео", "таблица"], 0, ["То казва за какво е слайдът.", "Стои най-горе."], "Заглавието веднага казва за какво става дума на слайда. Песен, видео или таблица слагаш само когато темата има нужда от тях."),
      M("Кои са грешки при представяне на презентация?", ["четеш дума по дума от екрана", "гледаш само в стената", "говориш ясно", "слагаш по 20 реда на слайд"], [0, 1, 3], ["Едно от нещата е добро.", "Ясният говор помага."], "Четенето от екрана, липсата на поглед към хората и много текст са грешки.")
    ] });

  /* =================== 6. КЛАС =================== */
  add({ id: "it.g6.units", generator: "itUnits",
    lesson: [
      { type: "text", html: "<p><b>Бит</b> е най-малкото количество информация: 0 или 1. <b>1 байт = 8 бита</b> – с един байт се записва например една латинска буква.</p><table><tr><th>Десетични (SI)</th><th>Двоични (IEC)</th></tr><tr><td>1 KB (килобайт) = 1000 B</td><td>1 KiB (кибибайт) = 1024 B</td></tr><tr><td>1 MB (мегабайт) = 1000 KB</td><td>1 MiB (мебибайт) = 1024 KiB</td></tr><tr><td>1 GB (гигабайт) = 1000 MB</td><td>1 GiB (гибибайт) = 1024 MiB</td></tr></table>" },
      { type: "example", html: "<p>1024 = 2<sup>10</sup>. Затова 1 KiB е малко повече от 1 KB.</p><p>3 KB = 3 · 1000 = 3000 B, а 3 KiB = 3 · 1024 = 3072 B.</p>" },
      { type: "tip", html: "<p>Към по-малка единица – умножаваш. Към по-голяма – делиш.</p>" }
    ],
    exercises: [
      N("Колко бита има в 1 байт?", 8, ["Байтът е група от битове.", "Числото е степен на 2 – 2³."], "Всеки бит е 0 или 1, а 8 такива знака един до друг, например 01000001, са един байт. В един байт се побира една латинска буква."),
      C("Кое е по-голямо: 1 KB или 1 KiB?", ["1 KB", "1 KiB", "равни са", "не може да се сравни"], 1, ["1 KB = 1000 B.", "1 KiB = 1024 B."], "1 KiB = 1024 B е по-голямо от 1 KB = 1000 B."),
      N("Колко байта е 1 KiB?", 1024, ["KiB е двоична единица.", "2 на степен 10."], "1 KiB = 2¹⁰ = 1024 B."),
      C("Кое е най-малкото количество информация?", ["бит", "байт", "килобайт", "пиксел"], 0, ["То има само две стойности: 0 или 1.", "Байтът е 8 такива."], "Един бит е само 0 или 1 и няма как да се раздели. Байтът е 8 бита, килобайтът – 1000 байта, а пикселът е точка от картинка, не мярка за информация.")
    ] });

  add({ id: "it.g6.formats",
    lesson: [
      { type: "text", html: "<p><b>Операционната система</b> управлява устройството: файловете, програмите, паметта и връзката с потребителя. В настройките можеш да промениш лентата за задачи, стартовото меню, фона, езика.</p><table><tr><th>Вид</th><th>Формати</th><th>Програма</th></tr><tr><td>текст</td><td>.docx, .odt, .txt, .pdf</td><td>текстообработка, четец на PDF</td></tr><tr><td>таблица</td><td>.xlsx, .ods</td><td>електронни таблици</td></tr><tr><td>презентация</td><td>.pptx, .odp</td><td>програма за презентации</td></tr><tr><td>звук</td><td>.mp3, .wav</td><td>плейър</td></tr><tr><td>видео</td><td>.mp4, .avi</td><td>видеоплейър</td></tr></table>" },
      { type: "tip", html: "<p>Включи „Покажи разширенията на файловете“ във файловия мениджър. Така няма да те заблуди файл „снимка.jpg.exe“ – това е програма, а не снимка.</p>" }
    ],
    exercises: [
      C("С каква програма отваряш „бюджет.xlsx“?", ["електронни таблици", "плейър за музика", "графичен редактор", "браузър за видео"], 0, [".xlsx е от Excel.", "Бюджетът е пълен с числа в редове и колони."], "Разширението .xlsx показва, че файлът е таблица: клетки с числа и формули. Графичният редактор е за картинки, а плейърът – за музика."),
      C("Какъв е файлът „снимка.jpg.exe“?", ["снимка", "програма – може да е опасна", "текст", "песен"], 1, ["Важно е последното разширение.", ".exe е изпълним файл."], "Това е програма (.exe), маскирана като снимка – може да е вирус."),
      M("Кои формати са за презентации?", [".pptx", ".odp", ".mp3", ".xlsx"], [0, 1], [".mp3 е звук, .xlsx е таблица.", "Остават два."], ".pptx е форматът на PowerPoint, а .odp – на свободната програма Impress. .xlsx е таблица, а .mp3 – звук."),
      C("Коя е основната задача на операционната система?", ["да управлява устройството и програмите", "само да печата", "само да показва снимки", "да пише есета"], 0, ["Тя е посредник между хардуера и програмите.", "Без нея нищо не тръгва."], "Тя пуска програмите, пази файловете и им дава памет и достъп до екрана и клавиатурата. Есето го пишеш с отделна програма, която работи върху нея."),
      C("Кой формат е подходящ, за да изпратиш документ, който да изглежда еднакво на всеки компютър?", [".pdf", ".txt", ".mp4", ".wav"], 0, ["Форматът пази оформлението.", "Отваря се с четец на документи."], "PDF пази шрифтовете, картинките и местата им както са в оригинала. В .txt остават само буквите, а .mp4 и .wav са за видео и звук."),
      T("Как се казват буквите след последната точка в името на файла? (една дума)", ["разширение", "разширението"], ["По тях се познава форматът.", "Например .mp3."], "По разширението компютърът познава какъв е файлът и с коя програма да го отвори. В „песен.mp3“ името е „песен“, а „.mp3“ е разширението."),
      C("С каква програма отваряш „доклад.odt“?", ["текстообработка", "електронни таблици", "видеоплейър", "програма за презентации"], 0, [".odt е като .docx.", "Това е текстов документ."], ".odt е документ с текст, какъвто прави например LibreOffice Writer. Таблиците там са .ods, а презентациите – .odp, затова гледай последната буква."),
      C("Кой формат е видео?", [".avi", ".ods", ".wav", ".txt"], 0, [".wav е звук, .ods – таблица.", "Остават два формата. Кой е за филми?"], "В .avi има картина и звук заедно. .wav съдържа само звук, .txt – само букви, а .ods е електронна таблица."),
      C("Какво можеш да смениш в настройките на операционната система?", ["фона и езика", "процесора", "кабела на мишката", "размера на екрана в сантиметри"], 0, ["Настройките са софтуер.", "Хардуерът не се сменя от менюто."], "В настройките сменяш фона, езика, лентата за задачи и др."),
      M("Кои формати са за електронни таблици?", [".xlsx", ".ods", ".pptx", ".mp3"], [0, 1], [".pptx е презентация, .mp3 – звук.", "Таблиците са .xlsx и .ods."], ".xlsx е форматът на Excel, а .ods – на свободната програма Calc. .pptx е за презентации, а .mp3 – за звук.")
    ] });

  add({ id: "it.g6.symbols-images",
    lesson: [
      { type: "text", html: "<p><b>Специални символи</b> като ©, €, °, ±, ≠, α се вмъкват от менюто „Вмъкване → Символ“. Нужни са например за температура (20 °C), цена (5 €) или формула.</p>" },
      { type: "example", html: "<p>Картинка се вмъква от файл или от библиотека. Начини на <b>обтичане</b>:</p><ul><li><b>в реда на текста</b> – стои като голяма буква;</li><li><b>квадрат</b> – текстът я обикаля;</li><li><b>зад текста</b> / <b>пред текста</b>.</li></ul>" },
      { type: "tip", html: "<p>Мащабирай картинката от ъгъла, за да не се изкриви.</p>" }
    ],
    exercises: [
      C("Кой символ означава градус?", ["°", "©", "€", "±"], 0, ["Пише се след температура.", "20 …C."], "Кръгчето горе вдясно след числото значи градус: 20 °C или ъгъл 90°. ± значи „плюс или минус“, а © е за авторско право."),
      C("Кой символ означава авторско право?", ["©", "°", "≠", "§"], 0, ["C в кръгче.", "От „copyright“."], "Буквата C в кръгче идва от английската дума „copyright“ – авторско право. Знакът § е за параграф, например в закон, а ° е за градус."),
      C("Искаш текстът да обикаля картинката отстрани. Кое обтичане избираш?", ["квадрат", "зад текста", "пред текста", "в реда на текста"], 0, ["Текстът е около картинката.", "Обвива я като рамка."], "При „квадрат“ програмата оставя правоъгълно място за картинката и редовете минават около него. При „зад“ и „пред текста“ двете се застъпват."),
      C("Как мащабираш картинката, без да я изкривиш?", ["влача от ъгъла", "влача само отстрани", "сменям шрифта", "трия я"], 0, ["Ъгълът променя двете страни заедно.", "Пропорциите се пазят."], "От ъгъла ширината и височината се менят заедно и в еднаква степен. Ако дърпаш само отстрани, расте само ширината и картинката се разтяга."),
      M("Кои са специални символи?", ["€", "≠", "°", "б"], [0, 1, 2], ["Буквата е на клавиатурата.", "Другите се вмъкват от меню."], "Трите не са букви от азбуката и често ги няма на клавиатурата, затова се вмъкват от меню. Буквата „б“ просто я написваш."),
      C("От кое меню вмъкваш специален символ?", ["Вмъкване", "Файл", "Изглед", "Помощ"], 0, ["Добавяш нещо в текста.", "Там са и картинките."], "Символът се добавя вътре в текста, а „вмъквам“ значи точно това. „Файл“ е за запис и печат, а „Изглед“ – за това как виждаш страницата."),
      C("Кой символ означава „не е равно“?", ["≠", "±", "©", "°"], 0, ["Прилича на знак за равно, но задраскан.", "Задраскване значи „не“."], "Чертата през „=“ отрича равенството: 5 ≠ 3. Знакът ± значи „плюс или минус“, а не „различно“."),
      C("Кой символ е за евро?", ["€", "$", "£", "©"], 0, ["Еврото е валутата в България.", "Знакът прилича на закръглено „Е“."], "€ прилича на закръглено „Е“, с което започва „евро“. $ е за долар, £ – за британска лира, а © не е валута, а знак за авторско право."),
      C("Картинката трябва да стои като голяма буква в реда на текста. Кое обтичане избираш?", ["в реда на текста", "квадрат", "зад текста", "пред текста"], 0, ["Картинката е част от реда.", "Името казва точно това."], "Тогава картинката се движи заедно с думите и ако пишеш пред нея, тя се измества като буква. При „квадрат“ текстът я обикаля отстрани."),
      C("Влачиш картинката от средата на страната ѝ. Какво може да стане?", ["ще се изкриви", "ще стане по-ярка", "ще изчезне", "нищо"], 0, ["От страната се мени само ширината или само височината.", "Пропорциите се пазят при влачене от ъгъла."], "Картинката ще се изкриви – мени се само едната посока.")
    ] });

  add({ id: "it.g6.find-replace",
    lesson: [
      { type: "text", html: "<p><b>Търсене</b> (Ctrl + F) намира дума в текста. <b>Замяна</b> (Ctrl + H) сменя търсеното с нов текст – едно по едно или всички наведнъж („Замени всички“).</p>" },
      { type: "example", html: "<p>Текст: „котка, котето и котката“. „Замени всички“ „кот“ → „куч“ дава „кучка, кучето и кучката“. Внимание: сменят се и части от думи!</p><p>Опцията <b>„Само цели думи“</b> сменя само цялата дума „котка“.</p>" },
      { type: "tip", html: "<p><b>Помощната система</b> (клавиш F1 или менюто „Помощ“) обяснява как се работи с програмата.</p>" }
    ],
    exercises: [
      C("Коя комбинация отваря търсене в текста?", ["Ctrl + F", "Ctrl + P", "Ctrl + S", "Ctrl + B"], 0, ["F от „find“.", "Използва се и в браузъра."], "F идва от „find“ – намирам. Ctrl + P е за печат („print“), Ctrl + S – за запис („save“), а Ctrl + B – за получер („bold“)."),
      N("В текста „рак, рака, ракета, рак“ търсиш „рак“ като цяла дума. Колко съвпадения има?", 2, ["„Цяла дума“ не брои части от други думи.", "„рака“ и „ракета“ не са точно „рак“."], "Само първото и последното „рак“ – 2."),
      N("В текста „рак, рака, ракета, рак“ търсиш „рак“ без „Само цели думи“. Колко съвпадения има?", 4, ["Брои се и когато „рак“ е част от дума.", "Провери всяка от четирите думи."], "„рак“ го има в <b>рак</b>, <b>рак</b>а, <b>рак</b>ета и <b>рак</b> – общо 4 пъти. Със „Само цели думи“ щяха да останат само 2."),
      C("Текстът е „лале и лалета“. „Замени всички“ „лале“ → „роза“. Какво става?", ["„роза и розата“", "„роза и лалета“", "„лале и розата“", "нищо не се сменя"], 0, ["Без „цели думи“ се сменят и части от думи.", "„лалета“ съдържа „лале“."], "„лале“ → „роза“, а „лалета“ → „розата“."),
      C("Кой клавиш обикновено отваря помощната система?", ["F1", "F5", "Esc", "Delete"], 0, ["Функционален клавиш.", "Първият от тях."], "F1 е обичайният клавиш за помощ в много програми. F5 често обновява страница или пуска презентация, Esc отказва, а Delete трие."),
      C("Какво прави „Само цели думи“?", ["сменя само думи, които съвпадат изцяло", "сменя всички букви", "трие текста", "проверява правописа"], 0, ["Без нея се сменят и части от думи.", "Цялата дума трябва да съвпадне."], "Без нея замяната на „кот“ с „куч“ би променила и „котка“. С нея се сменя само самостоятелната дума „кот“, а по-дългите думи остават."),
      C("Коя комбинация отваря „Замяна“?", ["Ctrl + H", "Ctrl + F", "Ctrl + C", "Ctrl + Z"], 0, ["Ctrl + F е само търсене.", "Буквата е H."], "Ctrl + H отваря прозорец с две полета: какво търсиш и с какво да се смени. Ctrl + F само намира думата, а Ctrl + Z отменя действие."),
      N("Текстът е „лес, лесно, лес, лесен“. Търсиш „лес“ като цяла дума. Колко съвпадения има?", 2, ["Цяла дума значи точно „лес“, без продължение.", "„лесно“ и „лесен“ не се броят."], "Самостоятелно „лес“ стои на първо и трето място. В „лесно“ и „лесен“ след него има още букви, затова те не са същата цяла дума."),
      N("Текстът е „лес, лесно, лес, лесен“. Търсиш „лес“ без „Само цели думи“. Колко съвпадения има?", 4, ["Брои се и частта в по-дълга дума.", "Всяка от четирите думи започва с „лес“."], "Програмата търси буквите л-е-с навсякъде: <b>лес</b>, <b>лес</b>но, <b>лес</b>, <b>лес</b>ен. Това са 4 съвпадения, а при цели думи щяха да са 2."),
      C("Искаш да смениш „Иван“ с „Петър“ на 30 места наведнъж. Какво натискаш?", ["„Замени всички“", "„Намери следващо“", "„Отказ“", "„Замени“ веднъж"], 0, ["Има бутон за една замяна и бутон за целия документ.", "Не искаш да натискаш 30 пъти."], "„Замени всички“ сменя всички съвпадения.")
    ] });

  add({ id: "it.g6.print", generator: "itPrintPages",
    lesson: [
      { type: "text", html: "<p>Настройки на страницата: <b>размер</b> (A4), <b>ориентация</b> (книжна – изправена, албумна – легнала), <b>полета</b> (празното място по краищата), <b>номерация</b> на страниците.</p>" },
      { type: "example", html: "<p>При печат в полето „Страници“: <b>3-6</b> значи 3, 4, 5, 6; <b>2, 8</b> значи само 2 и 8. С <b>„Копия: 2“</b> всичко се печата два пъти.</p>" },
      { type: "tip", html: "<p>Преди печат виж <b>„Преглед преди печат“</b>, за да не хабиш хартия.</p>" }
    ],
    exercises: [
      C("Как се казва ориентацията, при която листът е легнал (по-широк, отколкото висок)?", ["албумна", "книжна", "портретна", "вертикална"], 0, ["Като фотоалбум.", "Книжната е изправена."], "Снимките в албум често са по-широки, отколкото високи – оттам идва името. Книжната ориентация е изправена като страница на книга."),
      N("Пишеш „2-5“ в полето „Страници“. Колко страници ще се отпечатат?", 4, ["Включват се и 2, и 5.", "Изброй страниците от първата до последната."], "Тирето значи „от … до“: страници 2, 3, 4 и 5. Сметката 5 − 2 = 3 подвежда, защото изпуска едната крайна страница: 5 − 2 + 1 = 4."),
      C("Как се казва празното място по краищата на страницата?", ["полета", "колони", "абзаци", "клетки"], 0, ["Там няма текст.", "И в тетрадката ги има – там учителят пише бележки."], "Полетата оставят място, за да не се реже текстът при печат и да може листът да се подшие. Колоните делят самия текст на части."),
      C("Как да не хабиш хартия при печат?", ["гледам „Преглед преди печат“", "печатам три пъти за проба", "печатам без да гледам", "сменям шрифта на всеки ред"], 0, ["Първо погледни страниците на екрана.", "Така откриваш празните и излишните листове."], "На екрана виждаш празна страница или отрязана таблица, преди да си похабил лист. При пробен печат всяка грешка струва хартия.")
    ] });

  add({ id: "it.g6.data-formats",
    lesson: [
      { type: "text", html: "<p>В клетката може да има различни <b>типове данни</b>: <b>число</b> (12,5), <b>текст</b> (Иван), <b>дата</b> (15.09.2026), <b>час</b>, <b>процент</b> (25 %), <b>валута</b> (12,50 €).</p>" },
      { type: "example", html: "<p>Числото 0,25 във формат „Процент“ се вижда като 25 %. Стойността остава същата – мени се само видът.</p>" },
      { type: "tip", html: "<p>Чести грешки: десетична точка вместо запетая (в българските настройки се пише запетая); число, въведено като текст – не се смята. Числата се подравняват вдясно, текстът – вляво.</p>" }
    ],
    exercises: [
      C("Клетката съдържа 0,25 и е във формат „Процент“. Какво се вижда?", ["25 %", "0,25 %", "2,5 %", "250 %"], 0, ["0,25 е една четвърт.", "Умножи по 100."], "0,25 · 100 = 25, затова се вижда 25 %. Ако просто сложиш „%“ след числото, 0,25 % ще е сто пъти по-малко."),
      C("Как се подравнява текстът в клетка по подразбиране?", ["вляво", "вдясно", "в средата", "отгоре"], 0, ["Числата отиват вдясно.", "Текстът – обратно."], "Текстът се чете отляво надясно, затова започва от левия край. Числата отиват вдясно, за да застанат единици под единици."),
      C("Сменяш формата на клетка от „Число“ на „Валута“. Какво се променя?", ["само видът, стойността остава", "стойността се удвоява", "клетката се трие", "числото става текст"], 0, ["Форматът е как се показва.", "Числото вътре е същото."], "Например 12,5 се показва като 12,50 €, но вътре пак е 12,5 и формулите смятат със същото число. Сменила се е „дрехата“, а не числото."),
      M("Кои са типове данни в електронна таблица?", ["число", "дата", "текст", "шрифт"], [0, 1, 2], ["Шрифтът е оформление.", "Другите са видове стойности."], "Число, дата и текст казват какво има в клетката и какво може да се прави с него. Шрифтът само казва как изглеждат буквите."),
      C("Числата в колона не се събират, а стоят вляво. Каква е най-вероятната причина?", ["въведени са като текст", "шрифтът е малък", "клетките са оцветени", "таблицата е голяма"], 0, ["Числата по подразбиране са вдясно.", "За програмата „12“ може да не е число."], "Програмата подрежда текста вляво, а числата – вдясно. Щом „числата“ са вляво, тя ги приема за думи и ги пропуска при сбора. Цветът и шрифтът не пречат."),
      C("Как се пише десетична дроб при българските настройки?", ["със запетая: 3,5", "с точка: 3.5", "с интервал: 3 5", "с наклонена черта: 3/5"], 0, ["Как пишеш три и половина в тетрадката?", "Точката е за английските настройки."], "И на български пишем три и половина със запетая. Ако напишеш 3.5 с точка, програмата може да го приеме за текст или дори за дата."),
      C("Как се подравняват числата в клетка по подразбиране?", ["вдясно", "вляво", "в центъра", "отгоре"], 0, ["Текстът е вляво.", "Числата са от другата страна."], "Така единиците са под единици, десетиците под десетици и лесно сравняваш. Ако число стои вляво, може да е въведено като текст."),
      C("Клетката съдържа 0,5 и е във формат „Процент“. Какво се вижда?", ["50 %", "0,5 %", "5 %", "500 %"], 0, ["0,5 е половината от цялото.", "Умножи по 100."], "0,5 · 100 = 50, значи 50 % – точно половината. Клетката пак съдържа 0,5, само че го показва като процент."),
      C("Какъв тип данни е „Иван“?", ["текст", "число", "дата", "процент"], 0, ["Това са букви.", "С букви се пишат думи и изречения."], "„Иван“ е от букви и с него не може да се смята. Числото, датата и процентът имат стойност, с която таблицата прави сметки."),
      C("Какъв тип данни е 15.09.2026?", ["дата", "текст", "процент", "валута"], 0, ["Има ден, месец и година.", "Това е календарен ден."], "Точките делят ден, месец и година: 15 септември 2026 г. Обикновеното число няма две точки, а процентът и валутата имат свой знак.")
    ] });

  add({ id: "it.g6.formulas", generator: "itFormula",
    lesson: [
      { type: "text", html: "<p><b>Формулата</b> започва със знак <b>=</b>. В нея пишем адреси на клетки и действия: <b>+ − * /</b>.</p><p><code>=A1+B1</code> събира числата от A1 и B1. Смениш ли A1, резултатът се обновява сам.</p>" },
      { type: "example", html: "<p>A1 = 4, B1 = 3, C1 = 2.</p><ul><li><code>=A1+B1*C1</code> → 4 + 3 · 2 = <b>10</b> (първо умножението);</li><li><code>=(A1+B1)*C1</code> → (4 + 3) · 2 = <b>14</b>.</li></ul>" },
      { type: "tip", html: "<p>Редът на действията е както в математиката: скоби, после * и /, накрая + и −.</p>" }
    ],
    exercises: [
      C("С какъв знак започва формулата?", ["=", "+", "*", "#"], 0, ["Без него таблицата вижда текст.", "Знакът за равенство."], "Със знака =."),
      N("A1 = 6, B1 = 4. Какво показва =A1*B1-A1?", 18, ["Първо умножението.", "6 · 4 − 6."], "6 · 4 − 6 = 18."),
      N("A1 = 10, B1 = 5, C1 = 3. Какво показва =A1-B1*C1?", -5, ["Първо умножението: 5 · 3.", "10 − 15."], "10 − 15 = −5."),
      C("Кой знак означава умножение във формула?", ["*", "x", "·", ":"], 0, ["На клавиатурата е звездичка.", "Не буквата x."], "Програмата разбира =A1*B1. Буквата x я приема за част от име, а двоеточието значи област от клетки, например A1:B3.")
    ] });

  add({ id: "it.g6.functions", generator: "itFunctions",
    lesson: [
      { type: "text", html: "<p><b>Вградените функции</b> смятат за цяла област:</p><ul><li><code>=SUM(A1:A5)</code> – сума;</li><li><code>=AVERAGE(A1:A5)</code> – средно аритметично;</li><li><code>=MIN(A1:A5)</code> – най-малкото число;</li><li><code>=MAX(A1:A5)</code> – най-голямото число.</li></ul>" },
      { type: "example", html: "<p>A1 = 4, A2 = 6, A3 = 8. SUM(A1:A3) = 18; AVERAGE(A1:A3) = 18 : 3 = 6; MIN = 4; MAX = 8.</p>" },
      { type: "tip", html: "<p>Двоеточието означава „от … до“. A2:A4 са само A2, A3 и A4.</p>" }
    ],
    exercises: [
      C("Коя функция намира средното аритметично?", ["AVERAGE", "SUM", "MAX", "MIN"], 0, ["MAX и MIN намират най-голямото и най-малкото число.", "Името идва от английската дума за „средно“."], "Тя събира числата и дели сбора на броя им: за 4, 6 и 8 дава 18 : 3 = 6. SUM спира до сбора 18, а MIN и MAX избират едно от числата."),
      N("A1 = 5, A2 = 9, A3 = 1, A4 = 7. Какво показва =MAX(A1:A4)?", 9, ["MAX намира най-голямото.", "Сравни четирите числа."], "Областта A1:A4 съдържа 5, 9, 1 и 7. Най-голямото от тях е 9. MIN щеше да даде 1, а SUM – сбора 22."),
      N("A1 = 2, A2 = 4, A3 = 6. Какво показва =SUM(A1:A3)?", 12, ["Събери числата.", "2 + 4 + 6."], "2 + 4 + 6 = 12."),
      N("Колко клетки има в A2:A6?", 5, ["От A2 до A6 включително.", "A2, A3, A4, A5, A6."], "Двоеточието значи „от … до“ и крайните клетки се броят: 6 − 2 + 1 = 5. Ако само извадиш 6 − 2, ще изпуснеш една клетка.")
    ] });

  add({ id: "it.g6.image-formats",
    lesson: [
      { type: "text", html: "<table><tr><th>Формат</th><th>За какво</th></tr><tr><td>.jpg</td><td>снимки; малък файл, губи малко качество</td></tr><tr><td>.png</td><td>рисунки, логота, екранни снимки; пази качеството, поддържа <b>прозрачност</b></td></tr><tr><td>.gif</td><td>прости анимации, малко цветове</td></tr><tr><td>.bmp</td><td>без компресия, много голям файл</td></tr><tr><td>.tiff</td><td>високо качество за печат</td></tr><tr><td>.svg</td><td>векторни изображения</td></tr></table>" },
      { type: "tip", html: "<p>За екран (сайт, презентация) – по-малки файлове (.jpg, .png). За печат – високо качество и разделителна способност (.tiff, .png).</p>" }
    ],
    exercises: [
      C("Кой формат е най-подходящ за лого с прозрачен фон?", [".png", ".jpg", ".bmp", ".mp3"], 0, [".jpg не поддържа прозрачност.", "Форматът пази качеството."], "При .png фонът може да е прозрачен и логото стои добре върху всякакъв цвят. С .jpg около него ще има плътен правоъгълник, а .mp3 е звук."),
      C("Кой формат е обичаен за снимки от телефона?", [".jpg", ".gif", ".svg", ".txt"], 0, ["Снимките трябва да са малки файлове.", "Най-разпространеният формат."], ".jpg побира снимка с милиони цветове в малък файл, като губи съвсем малко качество. .gif има малко цветове, а .svg е за векторни рисунки."),
      C("Кой формат се ползва за кратки прости анимации?", [".gif", ".tiff", ".bmp", ".pdf"], 0, ["Движещите се емотикони.", "Започва с G."], "В един .gif файл могат да се пазят няколко картинки, които се сменят една след друга. .bmp и .tiff са за неподвижни изображения, а .pdf – за документи."),
      C("Кой формат е за векторни изображения?", [".svg", ".jpg", ".bmp", ".png"], 0, ["V от „vector“.", "Scalable Vector Graphics."], "В .svg са записани линии и фигури, затова остава гладко при всякакъв размер. .jpg, .png и .bmp пазят пиксели."),
      M("Кои формати са растерни?", [".jpg", ".png", ".bmp", ".svg"], [0, 1, 2], ["Векторният е само един от тях.", ".svg е векторен."], "И трите записват цвета на всеки пиксел, затова при голямо уголемяване се виждат квадратчета. .svg пази линии и фигури, тоест е векторен."),
      C("Кой формат дава най-голям файл, защото не се компресира?", [".bmp", ".jpg", ".png", ".gif"], 0, ["Пази всеки пиксел както е.", "Започва с B."], ".bmp обикновено записва цвета на всеки пиксел поотделно. Другите формати свиват данните, например като записват еднаквите места по-кратко."),
      C("Кой формат е за печат с високо качество?", [".tiff", ".gif", ".jpg", ".bmp"], 0, ["Форматът пази качеството за печат.", "Започва с „ti“."], ".tiff пази всички подробности, а на хартия грешките личат. .jpg губи малко качество, .gif има малко цветове, а .bmp е огромен и неудобен."),
      C("Искаш екранна снимка с ясен текст и без загуба на качество. Кой формат избираш?", [".png", ".gif", ".jpg", ".mp4"], 0, [".jpg губи малко качество.", "Търси формата за рисунки и екранни снимки."], ".png пази всеки пиксел точно, затова буквите остават с ясни ръбове. При .jpg около тях се появяват петънца, .gif има малко цветове, а .mp4 е видео."),
      C("Кое изображение може да се уголеми много, без да се размаже?", ["векторно (.svg)", "снимка .jpg", "рисунка .bmp", "анимация .gif"], 0, ["Растерните са от пиксели.", "Линиите и формулите се пресмятат наново, а пикселите – не."], "При .svg компютърът чертае линиите наново за новия размер. При .jpg, .bmp и .gif пикселите само стават по-големи и се виждат."),
      C("За уебсайт е по-добре изображенията да са:", ["по-малки файлове", "колкото може по-големи файлове", "само .bmp", "само .tiff"], 0, ["Големите файлове се зареждат бавно.", "За екран не е нужно качество за печат."], "За сайт – по-малки файлове, за да се зарежда бързо.")
    ] });

  add({ id: "it.g6.resolution", generator: "itMegapixels",
    lesson: [
      { type: "text", html: "<p><b>Разделителната способност</b> показва колко пиксела има изображението, например 4000 × 3000. Колкото повече пиксели, толкова повече подробности.</p><p><b>Мегапиксел</b> = 1 000 000 пиксела. 4000 · 3000 = 12 000 000 = 12 мегапиксела.</p>" },
      { type: "example", html: "<p>При <b>сканиране</b> се задава <b>dpi</b> – точки на инч (1 инч ≈ 2,54 cm). Лист, широк 8 инча, сканиран с 300 dpi, дава 8 · 300 = 2400 пиксела ширина.</p>" },
      { type: "tip", html: "<p>Изображение се дигитализира със скенер, смартфон или цифров фотоапарат и се прехвърля на компютъра с кабел, карта с памет или облак. За сайт намали размера – файлът ще се отваря по-бързо.</p>" }
    ],
    exercises: [
      N("Колко пиксела има в 1 мегапиксел?", 1000000, ["„Мега“ значи милион.", "Шест нули."], "„Мега“ пред мярка значи милион, затова 1 мегапиксел = 1 000 000 пиксела. Толкова има например в снимка 1000 × 1000."),
      C("Какво означава dpi?", ["точки на инч", "пиксели на секунда", "байтове на диск", "цветове на пиксел"], 0, ["d – dots (точки), i – inch.", "Мери се при печат и сканиране."], "„dots per inch“ на английски е „точки на инч“. При 300 dpi на всеки инч (около 2,5 cm) има 300 точки – повече точки, повече подробности."),
      N("Снимка е 3000 × 2000 пиксела. Колко мегапиксела е?", 6, ["3000 · 2000 = 6 000 000.", "Раздели на 1 000 000."], "3000 · 2000 = 6 000 000 пиксела. Един мегапиксел е 1 000 000, затова 6 000 000 : 1 000 000 = 6."),
      C("Как прехвърляш снимка от фотоапарат на компютър?", ["с кабел или карта с памет", "с принтер", "с микрофон", "с тонколони"], 0, ["Нужна е връзка за данни.", "Или носител, който се мести."], "Снимката е файл и пътува по кабела или се мести с картата, на която е записана. Тонколоните, принтерът и микрофонът не пренасят файлове.")
    ] });

  add({ id: "it.g6.presentation",
    lesson: [
      { type: "text", html: "<p><b>Анимационен ефект</b> – как се появява обект в слайда. <b>Преход</b> – как се сменя един слайд с друг. <b>Времетраене</b> – колко секунди стои слайдът при автоматично показване.</p>" },
      { type: "example", html: "<p>Формати: <b>.pptx</b> (за редактиране), <b>.pdf</b> (за изпращане и печат, без анимации), <b>.ppsx</b> (отваря се направо като прожекция).</p>" },
      { type: "tip", html: "<p>Пред публика: говори ясно, гледай хората, не чети от екрана, спазвай времето. Звуците и ефектите да са малко – да помагат, а не да разсейват.</p>" }
    ],
    exercises: [
      C("Как се казва ефектът при смяна на един слайд с друг?", ["преход", "абзац", "обтичане", "филтър"], 0, ["Преминаваш от един слайд към друг.", "Започва с „пре“."], "Преходът е между два слайда: единият си отива, другият идва. Когато отделен обект се появява вътре в слайда, това е анимационен ефект."),
      C("В кой формат презентацията се праща за печат и изглежда еднакво навсякъде, но без анимации?", [".pdf", ".pptx", ".mp3", ".gif"], 0, ["Форматът е за документи.", "Пази оформлението."], "PDF пази вида на всеки слайд като страница, но движението се губи. .pptx пази анимациите, но на друг компютър шрифтовете може да се разместят."),
      N("Презентацията има 12 слайда, всеки по 5 секунди. Колко секунди трае автоматичното показване?", 60, ["Всеки слайд стои 5 секунди.", "12 · 5."], "12 · 5 = 60 секунди."),
      M("Кои правила важат при представяне пред публика?", ["говоря ясно", "гледам хората", "чета всичко от екрана", "спазвам времето"], [0, 1, 3], ["Четенето от екрана отегчава.", "Другите помагат."], "Ясна реч, поглед към хората, точно време."),
      C("Кой формат се отваря направо като прожекция?", [".ppsx", ".docx", ".xlsx", ".txt"], 0, ["S – slide show.", "Прилича на .pptx."], "Щракнеш ли .ppsx, слайдовете веднага тръгват на цял екран. .pptx се отваря за редактиране, а .docx и .xlsx са текст и таблица."),
      C("Колко ефекти е добре да има?", ["малко, които помагат", "на всеки ред различен", "всеки със звук", "колкото повече, толкова по-добре"], 0, ["Ефектите могат да разсейват.", "Те трябва да подкрепят съдържанието."], "Един ефект може да насочи погледа към важното. Ако всичко се движи и звучи, публиката запомня ефектите, а не темата."),
      C("Как се казва ефектът, с който обект се появява в слайда?", ["анимационен ефект", "преход", "времетраене", "фон"], 0, ["Преходът е между слайдовете.", "Тук говорим за обект в слайда."], "С него например картинка долита или текст се появява при щракване. Преходът засяга целия слайд, а времетраенето казва само колко време стои той."),
      C("В кой формат продължаваш да редактираш презентацията?", [".pptx", ".pdf", ".ppsx", ".jpg"], 0, [".pdf и .ppsx са за показване.", "Остава форматът, в който програмата пази всичко."], "В .pptx текстът, картинките и анимациите остават отделни и можеш да ги меняш. .jpg е само картинка, .pdf е за четене, а .ppsx – за прожекция."),
      N("Имаш 3 минути за 9 слайда. Колко секунди средно за слайд?", 20, ["3 минути = 180 секунди.", "180 : 9."], "180 : 9 = 20 секунди на слайд.", "секунди"),
      C("Кое разсейва публиката?", ["много звуци и мигащи ефекти", "ясен глас", "кратък текст", "снимка по темата"], 0, ["Ефектите трябва да помагат.", "Кое отвлича вниманието?"], "Погледът неволно отива към това, което мига и звучи, и хората пропускат думите ти. Снимката по темата и краткият текст им помагат да разберат.")
    ] });

  add({ id: "it.g6.internet",
    lesson: [
      { type: "text", html: "<p><b>Интернет</b> е глобална мрежа, която свързва милиони компютърни мрежи по света.</p><p>Как се свързваме: <b>кабел</b> (оптичен или мрежов), <b>Wi-Fi</b> (безжично), <b>мобилен интернет</b> (4G/5G).</p>" },
      { type: "example", html: "<p>Устройства у дома: <b>модемът</b> свързва дома с доставчика на интернет; <b>рутерът</b> разпределя връзката към телефоните и компютрите (често по Wi-Fi). Често двете са в една кутия.</p>" },
      { type: "tip", html: "<p>Запазвай полезните сайтове в <b>отметки</b> (любими) в браузъра. Сайтът може да се отвори с различни браузъри.</p>" }
    ],
    exercises: [
      C("Кое устройство разпределя интернет към устройствата у дома по Wi-Fi?", ["рутер", "принтер", "скенер", "микрофон"], 0, ["Той „насочва“ данните.", "Route – маршрут."], "Рутерът взема една връзка и я дели между телефони, лаптопи и телевизор. Модемът пък свързва дома с доставчика, но често двете са в една кутия."),
      C("Какво е интернет?", ["глобална мрежа от свързани мрежи", "една програма", "един голям компютър", "уебсайт"], 0, ["„Inter“ – между, „net“ – мрежа.", "Свързва училища, домове и фирми по целия свят."], "В него са свързани милиони мрежи на домове, училища и фирми. Уебсайтът е само едно от нещата, които стигат до теб по тази мрежа."),
      M("Кои са начини за достъп до интернет?", ["Wi-Fi", "мобилен интернет", "кабел", "флашка без мрежа"], [0, 1, 2], ["Флашката е носител, не връзка.", "Другите са връзки."], "И трите пренасят данни между теб и мрежата – по жица или по въздуха. Флашката само пази файлове и сама не те свързва с никого."),
      C("Как запазваш адреса на полезен сайт в браузъра?", ["с отметка", "с принтер", "със снимка на екрана", "с антивирус"], 0, ["И в книга оставяш нещо, за да намериш страницата.", "Наричат се и „любими“."], "Отметката пази адреса и следващия път отваряш сайта с едно щракване. Снимката на екрана е само картинка и не те води до сайта."),
      C("Кое устройство свързва дома с доставчика на интернет?", ["модем", "мишка", "тонколона", "монитор"], 0, ["Превръща сигнала от линията.", "Започва с „мо“."], "Модемът приема сигнала, който идва отвън, и го прави разбираем за твоите устройства. После рутерът го разпределя из стаите."),
      T("Как се казва безжичната връзка към рутера у дома? (с латински букви)", ["Wi-Fi", "WiFi", "wifi", "уайфай"], ["Пише се с латински букви и тире.", "Произнася се „уай-фай“."], "Данните пътуват по радиовълни, затова няма нужда от кабел до телефона. Мобилният интернет също е безжичен, но идва от оператора, а не от рутера."),
      C("Какъв е мобилният интернет?", ["4G или 5G", "само кабел", "само Wi-Fi", "Bluetooth"], 0, ["Идва от мобилния оператор.", "Означава се с G – поколение."], "Телефонът се свързва с антените на оператора и има интернет и навън. Wi-Fi работи само близо до рутер, а Bluetooth свързва близки устройства, например слушалки."),
      C("Кой кабел пренася данни със светлина?", ["оптичен", "захранващ", "кабел за слушалки", "удължител"], 0, ["Вътре има тънки стъклени нишки.", "Светлината е „оптика“."], "По тънките стъклени нишки светлината пренася данните много бързо и надалеч. Удължителят и захранващият кабел носят само ток."),
      C("Може ли един сайт да се отвори с различни браузъри?", ["да", "не", "само с Chrome", "само на телефон"], 0, ["Адресът е един и същ.", "Браузърите разбират едни и същи страници."], "Да. Сайтът се отваря с всеки браузър."),
      M("Какво е вярно за рутера?", ["разпределя връзката към устройствата", "често работи по Wi-Fi", "печата документи", "може да е в една кутия с модема"], [0, 1, 3], ["Едно от нещата е работа на принтер.", "Рутерът е за мрежа."], "Рутерът е за връзката: взема интернета и го дели между устройствата. Документите ги печата принтерът, който само може да се свърже през рутера.")
    ] });

  add({ id: "it.g6.chat-safety",
    lesson: [
      { type: "text", html: "<p>Разговорите в реално време (чат, видеовръзка) са удобни, но и рискови. Настрой профила си:</p><ul><li>ползвай <b>псевдоним</b>, а не трите си имена;</li><li>профилът да е видим само за приятели;</li><li>не споделяй адрес, телефон, училище, местоположение;</li><li>включвай камерата само с хора, които познаваш.</li></ul>" },
      { type: "example", html: "<p>Непознат пише мило, иска снимки и казва „не казвай на родителите си“. Това е сигнал за опасност. Спри разговора, блокирай, кажи на възрастен.</p>" },
      { type: "tip", html: "<p>Помни: това, което пратиш, може да бъде запазено и разпратено. Не пращай нищо, което не би показал на цялото училище.</p>" }
    ],
    exercises: [
      C("Кое е по-безопасно име в чат?", ["псевдоним, например Звездичка12", "трите ти имена", "името ти и училището, в което учиш", "името и телефона ти"], 0, ["Името не трябва да издава кой си.", "Измислено име."], "От псевдонима не личи кой си и къде да те намерят. Трите имена, училището и телефонът водят право до теб."),
      C("Непознат иска снимки и казва „не казвай на никого“. Какво правиш?", ["спирам, блокирам и казвам на възрастен", "пращам снимки", "пазя тайната, за да не го обидя или ядосам", "давам му адреса си"], 0, ["Тайната е сигнал за опасност.", "Кой трябва да научи веднага?"], "Който те кара да пазиш тайна от близките си, не ти мисли доброто. Блокирането го спира, а възрастният може да помогне. Ти нямаш вина."),
      M("Кои настройки пазят профила ти?", ["видим само за приятели", "без адрес и телефон", "изключено споделяне на местоположение", "публична снимка с адреса"], [0, 1, 2], ["Публичен адрес е опасен.", "Другите те пазят."], "Те крият къде си и показват профила само на хора, които познаваш. Снимка с адреса, видима за всички, казва на непознати къде живееш."),
      C("Може ли нещо пратено в чат да се разпространи?", ["да, може да се запази и препрати", "не, изчезва", "само ако е видео, а снимките и текстът изчезват", "само в събота"], 0, ["Другият може да направи снимка на екрана.", "Нищо не е напълно тайно."], "Другият може да запази файла или да снима екрана, дори ако съобщението изчезва само. Това важи и за текст, и за снимки, и за видео."),
      C("Кога включваш камерата във видеоразговор?", ["само с хора, които познаваш", "с всеки, който поиска", "винаги", "с непознати от игрите"], 0, ["Камерата показва теб и дома ти.", "Кого би пуснал вкъщи?"], "През камерата се виждат лицето ти, стаята, а понякога и къде живееш. Човек от игра може да не е този, за когото се представя."),
      T("Как се казва измисленото име, което ползваш в мрежата? (една дума)", ["псевдоним", "никнейм", "ник"], ["Не е истинското ти име.", "Започва с „псев“."], "С него участваш в чат или игра, без да показваш кой си. Добрият псевдоним не съдържа фамилия, рождена година или училище."),
      C("Приложение иска да вижда местоположението ти постоянно. Какво е по-безопасно?", ["да откажеш или да позволиш само при нужда", "да позволиш винаги", "да го споделиш с всички", "да го публикуваш"], 0, ["Местоположението показва къде си.", "Споделяй го само когато трябва."], "Ако приложението винаги знае къде си, и други може да научат къде живееш и учиш. За карта например стига достъп само докато я ползваш."),
      C("Защо не пращаш снимка, която не би показал на цялото училище?", ["защото може да бъде запазена и разпратена", "защото е тежка", "защото чатът е бавен", "няма причина"], 0, ["Помисли какво става с пратеното.", "Можеш ли да изтриеш снимка от чужд телефон?"], "Щом снимката стигне до чужд телефон, вече не решаваш ти кой ще я види. Дори да я изтриеш при себе си, копието при другия остава."),
      C("Кой профил е най-безопасен?", ["видим само за приятели, с псевдоним", "публичен, с трите имена", "с адрес и телефон", "публичен, с името на училището и класа ти"], 0, ["Колкото по-малко лични данни, толкова по-добре.", "Кой не издава кой си?"], "Такъв профил го виждат само познати, а псевдонимът не издава кой си. По трите имена, училището или адреса непознат може да те намери."),
      M("Кои са сигнали за опасност в разговор с непознат?", ["иска снимки", "казва „не казвай на родителите си“", "предлага да се видите тайно", "пише за домашното по математика в групата на класа"], [0, 1, 2], ["Едно от нещата е обичаен разговор.", "Тайните и снимките са тревожни."], "Искане на снимки, тайни и тайна среща са сигнали за опасност.")
    ] });

  add({ id: "it.g6.copyright",
    lesson: [
      { type: "text", html: "<p><b>Авторското право</b> пази творбите: текстове, снимки, музика, програми. Ползваш чужда творба, само ако авторът позволява, и <b>цитираш източника</b>.</p>" },
      { type: "example", html: "<p>Лицензи:</p><ul><li><b>Creative Commons (CC)</b> – авторът позволява ползване при условия. <b>BY</b> – посочи автора; <b>NC</b> – без търговска цел; <b>ND</b> – без промени; <b>SA</b> – споделяй със същия лиценз.</li><li><b>GPL</b> – за свободни програми: можеш да ползваш, променяш и разпространяваш кода, но и промените трябва да са с GPL.</li></ul>" },
      { type: "tip", html: "<p>Цитат: автор, заглавие, сайт, дата. Например: „Иван Петров, Рилски манастир, снимка, bg.wikipedia.org, 2024“.</p>" }
    ],
    exercises: [
      C("Какво изисква означението BY в лиценз Creative Commons?", ["да посочиш автора", "да платиш", "да не ползваш", "да промениш творбата"], 0, ["By – „от“ (автора).", "Пише се чие е."], "„By“ на английски значи „от“, както в „снимка от Иван Петров“. Може да ползваш творбата, но трябва да напишеш чия е."),
      C("Какво забранява NC?", ["търговската употреба", "посочването на автора", "гледането", "печата"], 0, ["NC – NonCommercial.", "Без печалба."], "NC значи „нетърговско“. Може да сложиш снимката в училищен проект, но не и да я продаваш, например върху тениски."),
      C("Какво забранява ND?", ["промени в творбата", "посочване на автора", "споделяне с приятел", "четене"], 0, ["ND – NoDerivatives.", "Творбата трябва да остане същата."], "ND значи „без производни“: не бива да разпространяваш изменена творба, например изрязана или прерисувана. Да я споделиш цяла е позволено."),
      C("Лицензът GPL е за:", ["свободни програми", "снимки на природата", "музика за филми", "учебници"], 0, ["G – General, P – Public.", "Свързан е с програмен код."], "С GPL авторът позволява да ползваш, променяш и разпространяваш кода, но и твоите промени трябва да са с GPL. За снимки и музика често се ползва Creative Commons."),
      M("Какво пишеш, когато цитираш снимка от сайт?", ["автор", "заглавие", "сайт", "твоя парола"], [0, 1, 2], ["Паролата е тайна.", "Другото казва откъде е снимката."], "Така всеки вижда чия е снимката и може да намери оригинала. Паролата няма нищо общо с източника и се пази в тайна."),
      C("Ползваш снимка с лиценз CC BY в презентация. Какво правиш?", ["пиша автора до снимката", "казвам, че е моя", "продавам я", "нищо"], 0, ["BY на английски значи „от“.", "Чие име трябва да се вижда на слайда?"], "Лицензът CC BY ти позволява да ползваш снимката, но с едно условие: името на автора да се вижда. Ако мълчиш или кажеш, че е твоя, го нарушаваш."),
      C("Какво означава SA в лиценз Creative Commons?", ["споделяй със същия лиценз", "без търговска цел", "без промени", "посочи автора"], 0, ["SA е от „Share Alike“.", "Share – споделям, Alike – по същия начин."], "Ако промениш творба с SA и я споделиш, новата трябва да е със същия лиценз. За автора е BY, за търговската цел – NC, а за промените – ND."),
      C("Снимка е с лиценз CC BY-ND. Можеш ли да я изрежеш и оцветиш?", ["не, ND забранява промени", "да, винаги", "да, ако не я продаваш", "да, ако махнеш автора"], 0, ["Виж какво значи ND.", "Рязането и оцветяването променят ли творбата?"], "Изрязаната и оцветена снимка вече е изменена творба, а ND не разрешава да я разпространяваш така. Да не я продаваш е друго условие – NC."),
      C("Снимка е с лиценз CC BY-NC. Можеш ли да я сложиш в реклама за продажба?", ["не, NC забранява търговска цел", "да, ако посочиш автора", "да, винаги", "да, ако е малка"], 0, ["Рекламата е с цел печалба.", "NC идва от „non-commercial“."], "Рекламата помага да се печели, а NC разрешава само нетърговска употреба. Да посочиш автора пак е нужно, но не стига."),
      T("Как се казва лицензът за свободни програми, при който и промените трябва да са със същия лиценз? (три латински букви)", ["GPL", "gpl"], ["Буквите са от „General Public License“.", "Започва с G."], "При GPL всеки може да променя програмата, но и новата ѝ версия остава свободна със същия лиценз. За снимки и текстове се ползват лицензите Creative Commons.")
    ] });

  add({ id: "it.g6.variables", generator: "itCodeVars",
    lesson: [
      { type: "text", html: "<p>В <b>текстовия</b> език за програмиране (например Python) пишем команди с думи и знаци. <b>Променливата</b> има име и стойност. <b>Присвояването</b> се пише със знака =:</p><p><code>x = 5</code> – запиши 5 в x.<br><code>x = x + 1</code> – вземи старото x, добави 1 и запиши резултата в x.</p>" },
      { type: "example", html: "<p><code>a = 3</code><br><code>b = a * 2</code><br><code>print(b)</code></p><p>Програмата <b>извежда</b> 6. <code>print</code> показва стойност на екрана.</p>" },
      { type: "tip", html: "<p>Текстът се пише в кавички: <code>\"5\" + \"3\"</code> дава „53“ (долепя), а <code>5 + 3</code> дава 8.</p>" }
    ],
    exercises: [
      N("x = 4, после x = x + 3, после x = x * 2. Колко е x?", 14, ["Изпълни командите по ред.", "4 + 3 = 7, после 7 · 2."], "(4 + 3) · 2 = 14."),
      C("Какво прави командата print(x)?", ["показва стойността на x", "изтрива x", "чете x от клавиатурата", "печата на принтера"], 0, ["Въпреки името не е принтер.", "Извежда на екрана."], "„Print“ значи „отпечатвам“, но в Python отпечатваме на екрана, а не на хартия. Ако x = 5, print(x) показва 5, а x остава 5."),
      C("Какво означава x = x + 1?", ["увеличи x с 1", "x е равно на x + 1 – невъзможно", "сравни x с 1", "изтрий x"], 0, ["= е присвояване, не равенство.", "Отдясно е старата стойност."], "Първо се смята дясната страна, после резултатът влиза в x. Ако x е 5, 5 + 1 = 6 и x става 6. Знакът = тук значи „запиши“, а не „равно е“."),
      C("Какво ще изведе print(\"2\" + \"2\")?", ["22", "4", "2 + 2", "грешка"], 0, ["Кавичките правят числата текст.", "Текстовете се долепят."], "„22“ – текстовете се долепят.")
    ] });

  add({ id: "it.g6.branch-loop", generator: "itCodeBranch",
    lesson: [
      { type: "text", html: "<p><b>Разклонен алгоритъм</b>:</p><p><code>if x &gt; 10:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"голямо\")</code><br><code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"малко\")</code></p><p>Редовете с <b>отстъп</b> принадлежат на if или else.</p>" },
      { type: "example", html: "<p><b>Цикличен алгоритъм</b>:</p><p><code>for i in range(1, 4):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(i)</code></p><p>Извежда 1, 2, 3. <code>range(1, 4)</code> е от 1 до 4, <b>без 4</b>. <code>range(5)</code> е 0, 1, 2, 3, 4.</p>" },
      { type: "tip", html: "<p>Сравнения: <code>&gt;</code> по-голямо, <code>&lt;</code> по-малко, <code>&gt;=</code> по-голямо или равно, <code>==</code> равно, <code>!=</code> различно.</p>" }
    ],
    exercises: [
      N("Колко числа дава range(2, 7)?", 5, ["Започва от 2, свършва преди 7.", "Напиши числата и ги преброй."], "Числата са 2, 3, 4, 5, 6 – седмицата не влиза. Бързо се смята с изваждане: 7 − 2 = 5."),
      C("Какво означава == в Python?", ["проверка дали са равни", "присвояване", "събиране", "коментар"], 0, ["Единичното = е присвояване.", "Двойното сравнява."], "x == 5 пита „x равно ли е на 5?“ и отговорът е True или False. x = 5 не пита нищо, а записва 5 в x."),
      C("Кое е първото число в range(4)?", ["0", "1", "4", "3"], 0, ["Когато има само едно число, започва от нулата.", "Дава четири числа, а последното е 3."], "Когато не е посочено начало, range започва от 0: числата са 0, 1, 2, 3. Те са четири, но самото 4 не е сред тях."),
      C("Как Python разбира кои редове са вътре в if?", ["по отстъпа", "по цвета", "по дължината", "по кавичките"], 0, ["Редовете вътре са изместени надясно.", "Какво има пред тях, а пред другите редове го няма?"], "Редовете с отстъп след if се изпълняват само ако условието е вярно. Първият ред без отстъп вече е извън if и се изпълнява винаги.")
    ] });

  add({ id: "it.g6.animation",
    lesson: [
      { type: "text", html: "<p>Преди анимацията пишем <b>сценарий</b> и го <b>декомпозираме</b> – разделяме на малки части, които могат да се програмират:</p><ul><li><b>герои</b> и техните костюми;</li><li><b>фон</b> (сцена);</li><li><b>действия</b> – движение, реплики, звук;</li><li><b>събития</b> – кога започва всяко действие;</li><li><b>повторения</b> и <b>условия</b>.</li></ul>" },
      { type: "example", html: "<p>Сценарий „Рибката търси храна“: рибка (2 костюма), фон – море. Рибката плува напред (цикъл), обръща се при стената (условие), казва „Ням!“ при допир до храната (условие + реплика).</p>" },
      { type: "tip", html: "<p>Ползвай <b>случайни числа</b> (например случайна позиция на храната), за да е анимацията различна всеки път.</p>" }
    ],
    exercises: [
      C("Как се казва разделянето на сценария на малки части за програмиране?", ["декомпозиция", "компилация", "архивиране", "форматиране"], 0, ["„Де-“ значи разделяне.", "Обратното на „композиция“."], "Голямата задача се разделя на малки: герои, фон, действия, събития. Всяка малка част се програмира по-лесно. Архивирането е събиране на файлове в един."),
      C("Рибката трябва да се обръща, когато стигне стената. Какво ползваш?", ["условие", "само звук", "смяна на фона", "нищо"], 0, ["„Ако докосва стената, обърни се“.", "Проверка на нещо."], "Обръщането става само в един случай – когато рибката докосва стената. „Ако се случи това, направи онова“ е точно условие."),
      C("Рибката плува непрекъснато. Какво ползваш?", ["цикъл", "условие без цикъл", "един блок „напред“", "изтриване"], 0, ["Действието се повтаря.", "Повторение без край."], "Един блок „напред“ мести рибката само веднъж. Сложен в цикъл „завинаги“, той се повтаря и движението не спира."),
      M("Какво описва сценарият на анимация?", ["героите", "фона", "действията и репликите", "цената на компютъра"], [0, 1, 2], ["Цената няма връзка.", "Другото е част от историята."], "По тях програмистът знае кого да нарисува, къде е той и какво прави. Цената на компютъра не променя нищо в историята."),
      C("Как храната да се появява на различно място всеки път?", ["със случайно число за позицията", "с едно и също число", "без позиция", "с изтриване на храната"], 0, ["Трябва нещо различно при всяко пускане.", "Като хвърляне на зар."], "При всяко пускане програмата избира ново случайно число и слага храната там. С едно и също число храната ще е винаги на едно място."),
      T("Какво пишем преди да програмираме анимацията? (една дума)", ["сценарий", "сценария", "сценарият"], ["Като при филм.", "Започва със „сце“."], "В сценария пишеш кои са героите, къде са и какво правят. Така знаеш какво ще програмираш, преди да сложиш първия блок."),
      C("Котето трябва да мяука само докато го докосва показалецът. Кой блок прави проверката?", ["условие „ако“", "цикъл „завинаги“", "„премести се“", "„смени фона“"], 0, ["Нещо става само при определено условие.", "Проверка значи условие."], "Мяукането зависи от проверка: „ако докосва показалеца, пусни звук“. Ако ползваш само цикъл „завинаги“, котето ще мяука през цялото време, без някой да го пипа."),
      C("Искаш героят да се появява на различно място всеки път. Какво ползваш?", ["случайно число", "един и същ x", "по-голям костюм", "друг фон"], 0, ["Мястото трябва да се мени.", "Кое дава различна стойност всеки път?"], "Ако x е избрано случайно между −200 и 200, героят всеки път може да е другаде. Фонът и костюмът сменят само вида, а не мястото."),
      T("Как се казва повтарянето на едни и същи действия в програмата? (една дума)", ["цикъл", "цикълът", "цикъла", "повторение"], ["В Скрач блокът е „повтори“ или „завинаги“.", "Думата започва с „ц“."], "Вместо да слагаш „напред“ десет пъти, пишеш го веднъж в блок „повтори 10“. Програмата е по-кратка, а броят се сменя лесно."),
      M("Кое е събитие в анимация?", ["щракване на зеленото флагче", "натискане на клавиш", "цвят на фона", "щракване върху героя"], [0, 1, 3], ["Събитието пуска действие.", "Цветът на фона не пуска нищо."], "Събитието е нещо, което се случва в даден миг и пуска блоковете под него. Цветът на фона просто си стои и не дава начало на нищо.")
    ] });

  /* =================== 7. КЛАС =================== */
  add({ id: "it.g7.components",
    lesson: [
      { type: "text", html: "<p>Основни части и техните параметри:</p><ul><li><b>Процесор (CPU)</b> – тактова честота в GHz и брой ядра. Повече ядра – повече задачи едновременно. Има и кеш – малка, много бърза памет вътре в процесора.</li><li><b>Оперативна памет (RAM)</b> – в GB; пази данните на отворените програми. Изтрива се при изключване.</li><li><b>Диск</b> (HDD или SSD) – в GB или TB; пази файловете трайно. SSD е много по-бърз от HDD.</li><li><b>Видеокарта</b> – за картината, игри и видео.</li></ul>" },
      { type: "example", html: "<p>Описание: „Процесор 4 ядра, 3,2 GHz; RAM 16 GB; SSD 512 GB“. Това значи бърз процесор, достатъчно памет за много отворени програми и бърз диск с място за файлове.</p>" },
      { type: "tip", html: "<p>Ако компютърът забавя при много отворени раздели в браузъра, обикновено помага повече RAM.</p>" }
    ],
    exercises: [
      C("Коя памет се изтрива при изключване на компютъра?", ["RAM", "SSD", "HDD", "флашка"], 0, ["Тя е „работна“ памет.", "Пази отворените програми."], "RAM помни само докато има ток, затова незаписаната работа се губи. SSD, HDD и флашката пазят файловете и без ток."),
      C("В какви единици се мери тактовата честота на процесора?", ["GHz", "GB", "dpi", "Mbit/s"], 0, ["Херц е единица за честота.", "Гига + херц."], "3,2 GHz значи 3,2 милиарда такта в секунда. GB мери памет, dpi – точки на инч при печат, а Mbit/s – скорост на мрежата."),
      C("Кой диск е по-бърз?", ["SSD", "HDD", "еднакви са", "дискета"], 0, ["Няма въртящи се части.", "Работи като голяма флашка."], "SSD пази данните в чипове и ги намира веднага. При HDD дискът се върти и една главичка трябва да стигне до точното място, а това отнема време."),
      C("Описание: „SSD 512 GB“. Какво показва 512 GB?", ["колко информация се побира на диска", "скоростта на процесора", "размера на екрана", "броя на ядрата"], 0, ["GB е единица за информация.", "Това е капацитетът на диска."], "GB мери количество информация, а SSD е дискът за файлове. Скоростта на процесора щеше да е в GHz, а броят на ядрата е просто число, например 4."),
      M("Кои параметри се отнасят до процесора?", ["брой ядра", "тактова честота", "капацитет в TB", "кеш памет"], [0, 1, 3], ["TB е за дискове.", "Другите са на процесора."], "Ядрата вършат работата, честотата е темпото им, а кешът е малка бърза памет вътре в процесора. TB мери място за файлове на диск."),
      N("Компютър има 8 GB RAM. Колко MB е това, ако 1 GB = 1024 MB?", 8192, ["Умножи по 1024.", "8 · 1024."], "8 · 1024 = 8192 MB."),
      C("Кое показва колко задачи процесорът прави едновременно?", ["броят ядра", "размерът на диска", "цветът на кутията", "размерът на екрана"], 0, ["Всяко ядро работи отделно.", "Повече ядра – повече задачи наведнъж."], "Всяко ядро може да работи по своя задача, както четирима готвачи в една кухня. Размерът на диска показва само колко информация се побира."),
      C("Къде се пазят файловете трайно, и след изключване?", ["на диска (HDD или SSD)", "в RAM", "в процесора", "във видеокартата"], 0, ["RAM се изтрива при изключване.", "Трайно пази дискът."], "Дискът пази данните и без ток. RAM ги държи само докато компютърът работи, затова записваш файла, преди да го изключиш."),
      N("Диск е 2 TB. Колко GB е това, ако 1 TB = 1024 GB?", 2048, ["Всеки TB е 1024 GB.", "Умножи 2 по 1024."], "2 · 1024 = 2048 GB.", "GB"),
      C("Компютърът забавя при много отворени раздели в браузъра. Какво обикновено помага?", ["повече RAM", "по-голям екран", "нова мишка", "по-силни тонколони"], 0, ["Отворените програми ползват оперативната памет.", "Коя памет пази данните на отворените програми?"], "Всеки отворен раздел заема място в RAM. Когато тя се напълни, компютърът ползва по-бавния диск и започва да „мисли“ дълго.")
    ] });

  add({ id: "it.g7.malware",
    lesson: [
      { type: "text", html: "<p><b>Зловреден софтуер</b> са програми, които вредят: <b>вируси</b> (закачат се за файлове и се разпространяват), <b>червеи</b> (минават сами по мрежата), <b>троянски коне</b> (прикриват се като полезна програма), <b>шпионски софтуер</b>, <b>рансъмуер</b> (заключва файловете и иска откуп).</p>" },
      { type: "example", html: "<p>Признаци: компютърът забавя, появяват се странни прозорци, файлове изчезват или не се отварят, антивирусът е спрян без причина.</p>" },
      { type: "tip", html: "<p>Защита: антивирусна програма с актуални бази; обновления на системата; програми само от официални източници; без отваряне на прикачени файлове от непознати; редовни резервни копия. Ако антивирусът покаже предупреждение – изпълни препоръката му („Карантина“) и кажи на възрастен.</p>" }
    ],
    exercises: [
      C("Кой зловреден софтуер се прикрива като полезна програма?", ["троянски кон", "червей", "рансъмуер", "антивирус"], 0, ["Като дървения кон в Троя.", "Изглежда като подарък."], "Ти сам го пускаш, защото изглежда като игра или полезна програма, а вредата е скрита вътре. Червеят няма нужда от теб – минава сам по мрежата."),
      C("Програма заключва файловете ти и иска пари. Как се нарича?", ["рансъмуер", "браузър", "червей", "архиватор"], 0, ["Ransom – откуп.", "Ransom + software."], "„Ransom“ на английски е „откуп“: файловете са заключени и искат пари за ключа. Архиваторът също променя файлове, но ти ги отваряш, когато поискаш."),
      M("Кое помага срещу вируси и загуба на файлове?", ["антивирус с актуални бази", "обновления на системата", "резервни копия", "сваляне на игри от съмнителни сайтове"], [0, 1, 2], ["Съмнителните сайтове носят вируси.", "Другото пази."], "Антивирусът спира вредните програми, обновленията затварят пролуки, а копията спасяват файловете, ако нещо все пак мине. Игрите от съмнителни сайтове често носят вируси."),
      C("Антивирусът показва „Открита заплаха“. Какво правиш?", ["изпълнявам препоръката (карантина) и казвам на възрастен", "спирам антивируса", "игнорирам", "пращам файла на приятели"], 0, ["Антивирусът знае какво да прави.", "Карантината изолира файла."], "Слагаш файла в карантина и казваш на възрастен."),
      M("Кои са признаци за зловреден софтуер?", ["странни прозорци", "компютърът забавя много", "антивирусът се изключва сам", "екранът е чист"], [0, 1, 2], ["Чистият екран е нормален.", "Другите са тревожни."], "Вредната програма хаби ресурси, показва свои прозорци и пречи на антивируса да я открие. Един признак може да има и друга причина, но няколко заедно са тревожни."),
      C("Кой зловреден софтуер се разпространява сам по мрежата?", ["червей", "троянски кон", "текстов файл", "шрифт"], 0, ["Не му трябва да го пускаш.", "Пълзи от компютър на компютър."], "Червеят се копира от компютър на компютър през мрежата, без да пускаш нищо. Троянският кон чака ти да го отвориш, защото изглежда полезен."),
      C("Какво е шпионски софтуер?", ["програма, която тайно събира данни за теб", "програма за рисуване", "антивирус", "игра"], 0, ["Шпионинът наблюдава тайно.", "Той краде информация."], "Той обикновено не показва нищо, а мълчаливо следи например какво пишеш или кои сайтове отваряш. Точно тайното събиране го прави зловреден."),
      C("Откъде е най-безопасно да инсталираш програма?", ["от официалния сайт или магазин", "от непознат сайт с „безплатно“", "от прикачен файл от непознат", "от реклама"], 0, ["Зловредните програми често се крият в „безплатни“ копия.", "Кой е направил програмата и къде я предлага?"], "Там програмата идва от хората, които са я направили, и не е подменяна. „Безплатното“ копие от непознат сайт може да съдържа скрит вирус."),
      C("Как се спасяваш от рансъмуер, ако файловете ти са заключени?", ["с резервно копие", "като платиш веднага", "като изтриеш антивируса", "като изключиш екрана"], 0, ["Плащането не гарантира, че ще си ги върнеш.", "Какво е добре да си направил предварително с важните файлове?"], "Първо се почиства компютърът, после файловете се връщат от копието. Плащането не е гаранция, че ще ти ги отключат. Кажи и на възрастен."),
      M("Кои са зловреден софтуер?", ["вирус", "червей", "троянски кон", "текстообработка"], [0, 1, 2], ["Едното е полезна програма.", "Текстообработката е за писане."], "Вирусът се закача за файлове, червеят пълзи по мрежата, а троянският кон се прави на полезен. Текстообработката наистина е полезна и не вреди.")
    ] });

  add({ id: "it.g7.word-tables",
    lesson: [
      { type: "text", html: "<p>В текстов документ таблицата се вмъква от „Вмъкване → Таблица“, като се задава брой <b>колони</b> и <b>редове</b>. Можеш да:</p><ul><li>вмъкваш и изтриваш редове и колони;</li><li><b>обединяваш</b> клетки (няколко стават една);</li><li><b>разделяш</b> клетка на няколко;</li><li>задаваш рамки, фон и готови стилове.</li></ul>" },
      { type: "example", html: "<p>Таблица 3 колони × 4 реда има 12 клетки. Ако обединиш трите клетки на първия ред за заглавие, остават 1 + 9 = 10 клетки.</p>" },
      { type: "tip", html: "<p>Данни между отворени документи се прехвърлят с копиране и поставяне (Ctrl + C, Ctrl + V).</p>" }
    ],
    exercises: [
      N("Таблица е с 4 колони и 5 реда. Колко клетки има?", 20, ["Всеки ред има 4 клетки.", "4 · 5."], "4 · 5 = 20."),
      N("Таблица 3 × 3 (9 клетки). Обединяваш трите клетки на първия ред. Колко клетки остават?", 7, ["Трите стават една.", "9 − 3 + 1."], "9 − 3 + 1 = 7."),
      C("Как от няколко клетки се прави една?", ["обединяване", "разделяне", "сортиране", "изтриване"], 0, ["Клетките се сливат.", "Обратното на разделяне."], "Маркираш съседни клетки и границите между тях изчезват. Така например заглавието заема целия горен ред. Разделянето прави обратното."),
      C("Добавяш ред в таблица 4 × 5 (4 колони, 5 реда). Колко клетки има тя сега?", ["24", "20", "25", "21"], 0, ["Новият ред има 4 клетки.", "20 + 4."], "20 + 4 = 24."),
      M("Какво можеш да промениш в таблица в текстов документ?", ["рамките", "фона на клетките", "броя на редовете", "разширението на файла"], [0, 1, 2], ["Разширението е на файла.", "Другото е в таблицата."], "Рамките, фонът и редовете са част от самата таблица. Разширението, например .docx, е част от името на файла и не се сменя от таблицата."),
      C("Откъде вмъкваш таблица?", ["Вмъкване → Таблица", "Файл → Изход", "Изглед → Мащаб", "Преглед → Правопис"], 0, ["Добавяш нещо в документа.", "Менюто за добавяне."], "Таблицата се добавя в документа, а новите неща – картинки, символи, таблици – са в менюто „Вмъкване“. „Изглед → Мащаб“ само приближава страницата."),
      N("Таблица е с 5 колони и 3 реда. Колко клетки има?", 15, ["Умножи колоните по редовете.", "5 · 3."], "5 · 3 = 15 клетки."),
      N("Таблица 4 × 4 (16 клетки). Обединяваш четирите клетки на първия ред. Колко клетки остават?", 13, ["Четирите клетки стават една.", "16 − 4 + 1."], "16 − 4 + 1 = 13 клетки."),
      C("Как една клетка се прави на няколко?", ["разделяне на клетки", "обединяване на клетки", "изтриване на ред", "смяна на фона"], 0, ["Обратното на обединяване.", "От една стават две или повече."], "От една клетка получаваш например две колони вътре в нея, а останалата таблица остава същата. При обединяване няколко клетки стават една."),
      N("Таблица е с 3 колони и 6 реда. Изтриваш една колона. Колко клетки остават?", 12, ["Остават 2 колони.", "2 · 6."], "2 · 6 = 12 клетки.")
    ] });

  add({ id: "it.g7.addressing", generator: "itAddressing",
    lesson: [
      { type: "text", html: "<p>При копиране на формула <b>относителните</b> адреси се променят: формула <code>=A1+B1</code> в C1, копирана в C2, става <code>=A2+B2</code>.</p><p><b>Абсолютният</b> адрес с <b>$</b> не се променя: <code>=A1*$E$1</code>, копирана надолу, става <code>=A2*$E$1</code>.</p>" },
      { type: "example", html: "<p><b>Смесен</b> адрес: <code>$A1</code> – колоната е заключена, редът се мени; <code>A$1</code> – редът е заключен, колоната се мени.</p>" },
      { type: "tip", html: "<p>Абсолютен адрес ползвай за клетка, която е обща за всички редове: курс на валута, ДДС, цена на единица.</p>" }
    ],
    exercises: [
      C("В C1 е =A1+B1. Копираш в C3. Каква е формулата?", ["=A3+B3", "=A1+B1", "=C3+D3", "=A2+B2"], 0, ["Копираш с 2 реда надолу.", "Редовете растат с 2."], "=A3+B3."),
      C("В B2 е =A2*$D$1. Копираш в B5. Каква е формулата?", ["=A5*$D$1", "=A5*$D$4", "=A2*$D$1", "=B5*$D$1"], 0, ["$D$1 не се мени.", "A2 става A5."], "От B2 до B5 са 3 реда надолу, затова A2 става A5. Знаците $ заключват D1 и той остава същият: =A5*$D$1."),
      N("В C1 е =A1+B1. Копираш я в C6. Кой е номерът на реда в адресите на новата формула?", 6, ["Копираш с 5 реда надолу.", "1 + 5."], "Формулата става =A6+B6."),
      C("Кой адрес не се променя при копиране в никоя посока?", ["$B$2", "B2", "$B2", "B$2"], 0, ["$ заключва.", "Трябват два знака $."], "Единият $ заключва колоната B, а другият – реда 2. В $B2 редът още може да се мени, в B$2 – колоната, а в B2 – и двете."),
      C("Цената за брой е в E1 и важи за всички редове. Как я пишеш във формулите?", ["$E$1", "E1", "E$", "1E"], 0, ["Адресът не трябва да се мести.", "Абсолютен адрес."], "Без $ при копиране надолу E1 става E2, E3 и сочи празни клетки. С $E$1 всеки ред умножава по същата цена.")
    ] });

  add({ id: "it.g7.sort", generator: "itSort",
    lesson: [
      { type: "text", html: "<p><b>Сортиране</b> подрежда редовете на таблицата по колона: <b>възходящо</b> (от малко към голямо, А→Я) или <b>низходящо</b> (от голямо към малко, Я→А). Сортира се целият ред, не само една клетка.</p>" },
      { type: "example", html: "<p>Може да се сортира по <b>няколко критерия</b>: първо по клас, а при еднакъв клас – по име.</p>" },
      { type: "tip", html: "<p><b>Търсене и замяна</b> (Ctrl + F, Ctrl + H) работи и в електронните таблици – например смяна на „5 клас“ с „5. клас“ навсякъде.</p>" }
    ],
    exercises: [
      C("Числата 7, 2, 9, 4 са сортирани възходящо. Кое е първо?", ["2", "9", "7", "4"], 0, ["Възходящо – от малко към голямо.", "Най-малкото е първо."], "Възходящо значи от най-малкото към най-голямото: 2, 4, 7, 9. Девет щеше да е първо при низходящо подреждане."),
      C("Сортираш имената Петър, Ана, Мария низходящо (Я→А). Кое е първо?", ["Петър", "Ана", "Мария", "без значение"], 0, ["Низходящо – от Я към А.", "Коя буква е най-близо до Я: П, А или М?"], "В азбуката А е преди М, а М – преди П. Низходящо вървим отзад напред: Петър, Мария, Ана. Ана щеше да е първа при възходящо."),
      N("Числата 15, 3, 22, 8, 10 се сортират низходящо. Кое число е на трето място?", 10, ["Низходящо – от най-голямото.", "22, 15, …"], "Подредени от най-голямото: 22, 15, <b>10</b>, 8, 3. Ако ги наредиш от най-малкото, пак 10 е в средата, защото числата са пет."),
      C("При сортиране по колона „Точки“ какво се мести?", ["целият ред", "само клетката с точките", "само заглавието", "нищо"], 0, ["Иначе имената и точките ще се разбъркат.", "Редът остава заедно."], "В един ред са данните за един човек: име, клас, точки. Ако се местеше само клетката с точките, Ани щеше да получи точките на Борис."),
      C("Сортираш първо по „Клас“, после по „Име“. Кога се гледа името?", ["когато класът е еднакъв", "винаги първо", "никога", "само за първия ред"], 0, ["Вторият критерий решава при равенство.", "Първо класът."], "Първо се подреждат класовете: 5а, 5б, 5в. Вътре в 5а всички имат еднакъв клас и чак тогава името решава кой е по-напред.")
    ] });

  add({ id: "it.g7.charts",
    lesson: [
      { type: "text", html: "<p>Избор на диаграма:</p><ul><li><b>стълбовидна</b> – сравнение на стойности;</li><li><b>кръгова</b> – части от цяло (процентите са 100 % общо);</li><li><b>линейна</b> – промяна във времето;</li><li><b>точкова</b> – връзка между две величини.</li></ul>" },
      { type: "example", html: "<p>Елементи: <b>заглавие</b>, <b>легенда</b> (кой цвят какво е), <b>оси</b> със <b>скала</b>, етикети с данни.</p>" },
      { type: "tip", html: "<p>Диаграмата може да е в същия лист или в отделен <b>лист с диаграма</b>. Тя се обновява, когато смениш данните в таблицата.</p>" }
    ],
    exercises: [
      C("Коя диаграма е подходяща за температурата по месеци?", ["линейна", "кръгова", "никоя", "таблица без числа"], 0, ["Промяна във времето.", "Точки, свързани с линия."], "Месеците вървят един след друг и линията показва кога се затопля и кога застудява. Кръговата не става: температурите не са части от едно цяло."),
      C("Коя диаграма показва как са разпределени гласовете на 100 % от класа?", ["кръгова", "линейна", "точкова", "никоя"], 0, ["Части от цяло.", "Като торта."], "Целият кръг е целият клас, а всеки резен – гласовете за едно предложение. Точковата диаграма търси връзка между две величини, а тук такава няма."),
      C("Как се казва частта, която обяснява кой цвят какво означава?", ["легенда", "скала", "заглавие", "ос"], 0, ["Като легендата на картата.", "Започва с „лег“."], "Ако има сини и зелени стълбове, легендата казва например „синьо – момичета, зелено – момчета“. Скалата показва числата, а заглавието – темата."),
      N("В кръгова диаграма има три части: 50 %, 30 % и още една. Колко процента е третата?", 20, ["Всички части са 100 %.", "100 − 50 − 30."], "100 − 50 − 30 = 20 %.", "%"),
      C("Сменяш число в таблицата. Какво става с диаграмата?", ["обновява се", "изтрива се", "остава старата", "става кръгова"], 0, ["Диаграмата е свързана с данните.", "Тя следи таблицата."], "Диаграмата взема числата направо от клетките. Ако 5 стане 8, стълбът веднага се издига и не е нужно да я чертаеш отново."),
      M("Кои са елементи на диаграмата?", ["заглавие", "легенда", "скала", "парола"], [0, 1, 2], ["Паролата не е част от диаграма.", "Другите са."], "Заглавието казва за какво са данните, легендата – кой цвят какво е, а скалата – колко е всяка стойност. Паролата пази профил и не показва данни."),
      C("Коя диаграма показва връзката между ръст и тегло на учениците?", ["точкова", "кръгова", "стълбовидна", "линейна"], 0, ["Всеки ученик е една точка с две стойности.", "Връзка между две величини."], "Точковата диаграма показва връзка между две величини."),
      C("Пет ученици са прочели различен брой книги. Коя диаграма показва най-ясно кой е прочел повече?", ["стълбовидна", "линейна", "точкова", "кръгова"], 0, ["Сравняваш отделни стойности.", "По-голямата стойност трябва да изглежда по-висока."], "Всеки ученик е отделен стълб, а по-високият стълб значи повече книги. Линейната показва промяна във времето, точковата – връзка между две величини, а кръговата – части от цяло."),
      N("Кръгова диаграма има четири равни части. Колко процента е всяка?", 25, ["Целият кръг е 100 %.", "100 : 4."], "100 % : 4 = 25 %.", "%"),
      C("Диаграма има сини, зелени и жълти стълбове, но няма легенда. Какъв е проблемът?", ["не се разбира кой цвят какво показва", "стълбовете стават с еднаква височина", "данните в таблицата се изтриват", "диаграмата вече не може да се отпечата"], 0, ["Помисли за какво служи легендата.", "Какво значи синьото? А зеленото?"], "Легендата е ключът към цветовете: например синьото е 7.а клас, а зеленото – 7.б. Без нея виждаш кой стълб е по-висок, но не знаеш за какво се отнася.")
    ] });

  add({ id: "it.g7.data-types", generator: "itDataType",
    lesson: [
      { type: "text", html: "<p>Основни типове данни в Python:</p><ul><li><code>int</code> – цели числа: 7, −3, 2026;</li><li><code>float</code> – дробни (реални) числа: 3.14, 0.5 (с точка!);</li><li><code>str</code> – текст (низ) в кавички: \"Ани\", \"42\";</li><li><code>bool</code> – логическа стойност: True или False.</li></ul>" },
      { type: "example", html: "<p>Брой ученици – <code>int</code>; ръст в метри – <code>float</code>; име – <code>str</code>; „присъства ли“ – <code>bool</code>.</p><p><code>int(\"42\")</code> превръща текста „42“ в числото 42.</p>" },
      { type: "tip", html: "<p>Всичко в кавички е текст, дори да изглежда като число.</p>" }
    ],
    exercises: [
      C("Какъв тип е подходящ за броя на учениците в клас?", ["int", "float", "str", "bool"], 0, ["Учениците се броят с цели числа.", "Няма половин ученик."], "int е за цели числа: 24 ученици, а не 24.5. float е за дробни числа, str – за текст, а bool – само за True или False."),
      C("Какъв тип е подходящ за отговора на въпроса „Включена ли е лампата?“", ["bool", "int", "str", "float"], 0, ["Отговорът е да или не.", "True или False."], "Лампата е или включена, или не – точно две възможности: True и False. За текст „да“ би трябвал str, но с bool условието if работи направо."),
      C("Какво ще изведе print(int(\"7\") + 1)?", ["8", "71", "7 + 1", "грешка"], 0, ["int() превръща текста в число.", "7 + 1."], "int(…) прави от текста „7“ числото 7, а 7 + 1 = 8. 71 би се получило, ако се долепят два текста: „7“ и „1“."),
      N("Какво число ще изведе print(int(\"12\") + 3)?", 15, ["int() превръща текста „12“ в число.", "12 + 3."], "12 + 3 = 15."),
      C("Какъв тип е подходящ за ръст в метри, например 1.52?", ["float", "int", "bool", "str"], 0, ["Числото има дробна част.", "Пише се с точка."], "1.52 има дробна част, а int пази само цели числа и би останало само 1. float пази и цифрите след точката.")
    ] });

  add({ id: "it.g7.loops", generator: "itCodeLoops7",
    lesson: [
      { type: "text", html: "<p><b>Цикъл с брояч</b>: <code>for i in range(a, b):</code> – i минава от a до b − 1.</p><p><b>Цикъл с условие</b>: <code>while условие:</code> – повтаря, докато условието е вярно.</p>" },
      { type: "example", html: "<p>Сума на числата от 1 до 5:</p><p><code>s = 0</code><br><code>for i in range(1, 6):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>s = s + i</code><br><code>print(s)</code></p><p>s минава през 1, 3, 6, 10, 15. Извежда <b>15</b>.</p>" },
      { type: "tip", html: "<p>При while внимавай условието някога да стане невярно – иначе цикълът е безкраен.</p>" }
    ],
    exercises: [
      N("for i in range(3, 8): print(i). Колко числа ще се изведат?", 5, ["От 3 до 7 включително.", "8 − 3."], "3, 4, 5, 6, 7 – 5 числа."),
      C("Какво става при тази програма?<br><code>x = 1</code><br><code>while x &gt; 0:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>x = x + 1</code>", ["безкраен цикъл", "изпълнява се веднъж", "не се изпълнява", "x става 0"], 0, ["x расте и винаги е по-голямо от 0.", "Условието никога не става невярно."], "x става 2, 3, 4… и само расте, затова x &gt; 0 е вярно винаги. За да спре цикълът, x трябва да намалява, например x = x − 1."),
      N("s = 0; for i in range(1, 5): s = s + 2. Колко е s накрая?", 8, ["Цикълът се изпълнява 4 пъти.", "Всеки път + 2."], "4 · 2 = 8."),
      C("Кога е по-удобен while, а не for?", ["когато не знаем броя на повторенията предварително", "когато знаем точно броя", "никога", "само за текст"], 0, ["for е за известен брой.", "while проверява условие."], "Когато броят не е известен.")
    ] });

  add({ id: "it.g7.project",
    lesson: [
      { type: "text", html: "<p>Фази на проекта:</p><ol><li><b>Идея и цел</b> – какво правим и за кого.</li><li><b>Проучване</b> – източници, факти (с цитиране!).</li><li><b>План</b> – задачи, срокове, кой какво прави.</li><li><b>Изпълнение</b> – създаване на продукта.</li><li><b>Тестване</b> и поправки.</li><li><b>Представяне и защита</b>.</li></ol>" },
      { type: "example", html: "<p>Проект „Птиците в парка“: проучване в енциклопедии, снимки с лиценз CC, програма-викторина на Python, презентация за защита.</p>" },
      { type: "tip", html: "<p>При защитата обясни <b>защо</b> си избрал тези програми и средства. В екип разделете ролите и се договорете за общите файлове.</p>" }
    ],
    exercises: [
      C("Коя фаза е първа?", ["идея и цел", "защита", "тестване", "отпечатване"], 0, ["Първо решаваме какво правим.", "Без цел няма план."], "Докато не знаеш какво правиш и за кого, няма какво да проучваш, да изработваш или да тестваш. Защитата е чак накрая."),
      C("Кога проверяваш дали продуктът работи правилно?", ["при тестването", "при идеята", "преди проучването", "никога"], 0, ["След като е направен.", "Търсим грешки."], "Тогава продуктът вече е готов и можеш да го пробваш наистина. При идеята още няма какво да се проверява, а след теста има време за поправки."),
      M("Какво включва планът на проекта?", ["задачи", "срокове", "кой какво прави", "цвета на обувките"], [0, 1, 2], ["Обувките нямат връзка.", "Другите са важни."], "Планът отговаря на три въпроса: какво трябва да се направи, докога и от кого. Така никоя задача не се забравя и не се прави два пъти."),
      C("Ползваш снимки от интернет в проекта. Какво задължително правиш?", ["цитирам източника и спазвам лиценза", "казвам, че са мои", "променям ги, за да не се познаят", "нищо"], 0, ["Снимките имат автори.", "Авторското право важи."], "Авторът решава как се ползва снимката му и го казва в лиценза. Ако я промениш, за да не се познае, тя пак е негова."),
      C("Какво обясняваш при защитата на проекта?", ["защо си избрал тези средства и какво си постигнал", "само името си", "колко струва компютърът", "нищо"], 0, ["Защитата показва мисленето ти.", "Аргументирай избора."], "Журито вижда продукта, но не знае как си мислил. Затова казваш например: „Избрах Python, защото викторината трябва да смята точки“."),
      T("Как се казва последната фаза, в която представяш проекта пред публика? (една дума)", ["защита", "защитата", "представяне"], ["Отговаряш на въпроси.", "Започва със „за“."], "Тогава показваш готовия продукт и отговаряш на въпроси – „защитаваш“ решенията си. Тестването е преди това, за да поправиш грешките навреме."),
      C("В коя фаза търсиш факти в енциклопедии и сайтове?", ["проучване", "тестване", "защита", "изпълнение"], 0, ["Преди да създадеш продукта, събираш знания.", "Фазата е между идеята и плана."], "Преди да направиш викторина за птици, трябва да научиш верните факти за тях. При изпълнението вече ги използваш, а при тестването търсиш грешки."),
      C("Подреди фазите: А) план, Б) идея и цел, В) изпълнение, Г) тестване.", ["Б, А, В, Г", "А, Б, В, Г", "В, Б, А, Г", "Б, В, А, Г"], 0, ["Първо решаваш какво правиш.", "Тестваш, след като продуктът е готов."], "Идея и цел → план → изпълнение → тестване."),
      C("Работите в екип по общ файл. Кое е важно?", ["да се разберете за ролите и общите файлове", "всеки да пише в отделен файл без да казва", "един да прави всичко", "да не говорите помежду си"], 0, ["Екипът работи заедно.", "Нужни са ясни роли и договорка."], "Разделяте ролите и се договаряте за общите файлове."),
      C("При тестването викторината дава грешен резултат. Какво правиш?", ["поправям грешката и тествам пак", "представям я така", "изтривам проекта", "сменям темата"], 0, ["Тестването е за откриване на грешки.", "Как ще разбереш, че вече е наред?"], "Затова се тества преди защитата – грешката още може да се оправи. Вторият тест показва дали поправката работи и дали не е развалила друго.")
    ] });

  add({ id: "it.g7.video", generator: "itVideo",
    lesson: [
      { type: "text", html: "<p>Видеото е поредица от <b>кадри</b> (картини). <b>Кадри в секунда</b> (fps): филмите са 24 fps, много видеа – 30 или 60 fps.</p><p>Видео с 25 fps, дълго 10 секунди, има 25 · 10 = 250 кадъра.</p>" },
      { type: "example", html: "<p>В програма за видео: изрязваш излишното, подреждаш клиповете, добавяш преходи, надписи и музика, после <b>експортираш</b> (.mp4 е най-разпространен).</p>" },
      { type: "tip", html: "<p>По-високо качество (например 1080p, 4K) значи по-голям файл. За споделяне в мрежата избери умерено качество.</p>" }
    ],
    exercises: [
      C("Какво означава fps?", ["кадри в секунда", "файлове на секунда", "пиксели на сантиметър", "фонове на слайд"], 0, ["f – frames (кадри).", "s – second."], "„Frames per second“ на английски е „кадри в секунда“. При 25 fps за 10 секунди минават 25 · 10 = 250 картини и окото вижда движение."),
      C("Кой формат е най-разпространен за видео?", [".mp4", ".docx", ".xlsx", ".png"], 0, ["Пускат го почти всички устройства.", "Другите три са за текст, таблица и картина."], ".mp4 дава добро качество при сравнително малък файл и се отваря на телефон, компютър и телевизор. .png е само една неподвижна картинка."),
      N("Видео е 30 fps и трае 4 секунди. Колко кадъра има?", 120, ["30 кадъра всяка секунда.", "30 · 4."], "30 · 4 = 120."),
      C("Какво става с файла, ако избереш по-високо качество (4K)?", ["става по-голям", "става по-малък", "не се мени", "става звуков"], 0, ["Повече пиксели.", "Повече данни."], "При 4K всеки кадър има около 4 пъти повече пиксели, отколкото при 1080p. Повече пиксели за запис значи повече данни и по-голям файл.")
    ] });

  add({ id: "it.g7.presentation",
    lesson: [
      { type: "text", html: "<p>В презентацията могат да се вграждат <b>звук</b> и <b>видео</b>: задаваш кога да тръгнат (автоматично или при щракване), силата на звука, дали да се повтарят.</p>" },
      { type: "example", html: "<p>Обобщена информация се показва с <b>диаграми</b> (числа) и <b>графични схеми</b> (стъпки, връзки, йерархия). Елементите на диаграмата могат да се появяват един по един с анимация.</p>" },
      { type: "tip", html: "<p>Преди представянето провери видеото и звука на компютъра в залата. Обект от слайда може да се запази като картинка (.png).</p>" }
    ],
    exercises: [
      C("Искаш да покажеш стъпките на процес (например кръговрат на водата). Какво ползваш?", ["графична схема", "кръгова диаграма", "таблица с числа", "само текст"], 0, ["Стъпките се свързват със стрелки.", "Има кутийки, свързани една с друга."], "Вода → пара → облак → дъжд: важен е редът, а стрелките го показват. Кръговата диаграма прилича на кръг, но показва части от цяло, а не стъпки."),
      C("Искаш да покажеш как се разпределят 100 % от бюджета. Какво ползваш?", ["кръгова диаграма", "линейна диаграма", "видео", "звук"], 0, ["Части от цяло.", "Като пица."], "100 % е цялото, а всеки резен показва каква част отива за едно нещо. Линейната би показала как бюджетът се мени по години."),
      M("Какво можеш да настроиш за вградено видео?", ["кога да тръгне", "сила на звука", "повторение", "разширението на презентацията"], [0, 1, 2], ["Разширението е на файла.", "Другите са настройки на видеото."], "Кога тръгва, силата на звука и повторението."),
      C("Какво правиш преди представяне в друга зала?", ["проверявам звука и видеото на място", "нищо", "трия видеото", "сменям темата"], 0, ["Компютърът там може да е различен.", "Пробвай предварително."], "В залата може да липсват тонколони или програмата да не отваря видеото. Ако го разбереш по-рано, имаш време да го оправиш."),
      C("В какъв формат запазваш обект от слайда като картинка?", [".png", ".mp3", ".xlsx", ".txt"], 0, ["Картинка.", "Растерен формат с прозрачност."], ".png е формат за изображения и пази ясни линии и букви, затова е добър за схеми. .mp3 е звук, .xlsx – таблица, а .txt – само текст."),
      C("Как да покажеш стълбовете на диаграма един по един?", ["с анимация на елементите", "с нов слайд за всеки", "с изтриване", "не може"], 0, ["Всеки стълб трябва да се появи отделно.", "„По категории“."], "Анимацията може да важи за всяка част на диаграмата отделно. Така говориш за един стълб, преди да се е появил следващият, и всичко е на един слайд."),
      C("Видеото трябва да тръгне само, когато се появи слайдът. Какво настройваш?", ["да тръгва автоматично", "да тръгва при щракване", "да не се повтаря", "силата на звука"], 0, ["Става без щракване.", "Има два избора: „при щракване“ и още един."], "При „автоматично“ видеото започва, щом слайдът излезе на екрана. При „щракване“ ще чака теб, а силата и повторението не решават кога тръгва."),
      C("Искаш да покажеш йерархия – директор, учители, класове. Какво ползваш?", ["графична схема", "линейна диаграма", "кръгова диаграма", "само текст"], 0, ["Йерархията е връзки между части.", "Кое показва кой над кого стои?"], "Кутийките една под друга и линиите между тях показват кой за кого отговаря. Диаграмите показват числа, а тук числа няма."),
      C("Искаш да покажеш броя ученици в 4 класа. Какво ползваш?", ["стълбовидна диаграма", "графична схема", "видео", "звук"], 0, ["Сравняваш числа.", "По-големият брой трябва да е по-висок."], "Стълбовидна диаграма сравнява числа."),
      C("Музиката трябва да звучи през цялата презентация. Какво настройваш?", ["да продължава през слайдовете и да се повтаря", "да тръгва при щракване на 1 слайд", "да е изключена", "да е само на последния слайд"], 0, ["Музиката не трябва да спира при смяна на слайда.", "Има настройка за повтаряне."], "Без първата настройка музиката спира при следващия слайд. Без повтарянето ще свърши, ако песента е по-къса от презентацията.")
    ] });

  add({ id: "it.g7.social",
    lesson: [
      { type: "text", html: "<p><b>Социалните мрежи</b> свързват хора, но събират и много лични данни. Повечето изискват възраст поне 13 години (в България за съгласие за данните – 14).</p><p>Настройки за поверителност: кой вижда публикациите ти, кой може да ти пише, кой може да те отбелязва, споделяне на местоположение.</p>" },
      { type: "example", html: "<p>Ако някой публикува твоя снимка без съгласие или се представя за теб: запази доказателства, <b>докладвай</b> публикацията или профила в мрежата, кажи на родител или учител. Можеш да се обърнеш и към Националната линия за деца 116 111.</p>" },
      { type: "tip", html: "<p>Уважавай и другите: не публикувай чужди снимки и данни без разрешение.</p>" }
    ],
    exercises: [
      C("Някой се представя за теб с фалшив профил. Какво правиш?", ["докладвам профила и казвам на възрастен", "правя фалшив профил на него", "мълча", "давам му паролата си"], 0, ["Мрежите имат бутон за докладване.", "С кого ще говориш за това?"], "Мрежата може да свали профила, а възрастният – да помогне и да запази доказателства, например снимка на екрана. Ответен фалшив профил само влошава нещата."),
      M("Кои настройки пазят личните ти данни?", ["публикациите са само за приятели", "местоположението е изключено", "само приятели могат да ми пишат", "профилът е публичен с телефона ми"], [0, 1, 2], ["Публичният телефон е риск.", "Другите пазят."], "И трите намаляват броя на хората, които могат да видят къде си и какво правиш или да ти пишат. Публичен профил с телефон позволява на всеки да те намери."),
      C("Може ли да публикуваш снимка на съученик без да го питаш?", ["не, трябва разрешение", "да, ако е смешна", "да, ако е на училищен излет", "да, винаги"], 0, ["Снимката е лични данни.", "Уважавай правото му."], "Човекът на снимката решава кой да я вижда. Това, че е смешна или е от общ излет, не ти дава право – точно смешната може да го нарани."),
      C("От коя възраст повечето социални мрежи разрешават профил?", ["13 години", "6 години", "10 години", "няма ограничение"], 0, ["Пише го в правилата им.", "Тийнейджъри."], "Мрежите събират лични данни, затова в правилата им има долна граница и най-често тя е 13 години. С по-малка възраст профилът може да бъде закрит."),
      C("Какво значи „лична неприкосновеност“ в мрежата?", ["правото да решаваш кой знае какво за теб", "да нямаш профил", "да публикуваш всичко", "скорост на интернета"], 0, ["Свързано е с личните данни.", "Кой определя какво да виждат другите?"], "Ти избираш кой вижда снимките, адреса и мислите ти. Не е нужно да нямаш профил – достатъчно е да споделяш само каквото искаш и с когото искаш."),
      C("Какво правиш, преди да публикуваш нещо?", ["питам се дали бих искал всички да го видят завинаги", "публикувам веднага", "питам непознат", "изключвам поверителността"], 0, ["Публикуваното трудно се изтрива напълно.", "Помисли за бъдещето."], "Други могат да копират публикацията за секунди и после няма как да я върнеш. Този въпрос те спира навреме, преди да споделиш нещо лично."),
      C("Колко години трябва да си в България, за да дадеш сам съгласие за личните си данни в социална мрежа?", ["14", "10", "12", "21"], 0, ["Много мрежи пускат от 13 години, но българският закон е малко по-строг.", "За съгласие за данните в България е с една година повече."], "До 14 години съгласието за данните го дава родител или настойник. Не го бъркай с 13 – тази възраст идва от правилата на самите мрежи."),
      C("Кой вижда публикация с настройка „Публично“?", ["всеки", "само приятелите", "само ти", "само родителите"], 0, ["„Публично“ значи за всички.", "Не само за познати."], "„Публично“ значи, че и напълно непознат може да отвори публикацията, да я запази и препрати. За познати се избира „Приятели“."),
      C("Приятел публикува твоя смешна снимка без да те пита. Какво правиш първо?", ["моля го да я махне", "публикувам негова", "обиждам го", "не правя нищо"], 0, ["Имаш право да решаваш за своите снимки.", "Започни с разговор."], "Молиш го да я махне. Ако не помогне – докладваш и казваш на възрастен."),
      M("Кои настройки са за поверителност?", ["кой вижда публикациите ти", "кой може да ти пише", "кой може да те отбелязва", "цветът на темата"], [0, 1, 2], ["Поверителността е за това кой какво знае за теб.", "Цветът е външен вид."], "Тези настройки решават какво стига до другите и кой може да се свърже с теб. Цветът на темата променя само как виждаш страницата ти.")
    ] });

  /* =================== 8. КЛАС =================== */
  add({ id: "it.g8.number-systems",
    lesson: [
      { type: "text", html: "<p><b>Бройната система</b> е начин за записване на числа с цифри.</p><ul><li><b>Непозиционна</b> – стойността на знака не зависи от мястото му. Пример: римските цифри (I = 1, V = 5, X = 10, L = 50, C = 100).</li><li><b>Позиционна</b> – стойността на цифрата зависи от позицията ѝ. Пример: десетичната система: в 352 цифрата 3 означава 300.</li></ul>" },
      { type: "example", html: "<p><b>Основата</b> на системата е броят на цифрите: десетична – 10 (0–9), двоична – 2 (0, 1), шестнадесетична – 16 (0–9 и A–F).</p><p>352 = 3 · 10<sup>2</sup> + 5 · 10<sup>1</sup> + 2 · 10<sup>0</sup>.</p>" },
      { type: "tip", html: "<p><b>Експоненциален</b> запис за много големи и малки числа: 3,2 · 10<sup>6</sup> = 3 200 000. В програмите се пише 3.2e6.</p>" }
    ],
    exercises: [
      C("Коя бройна система е непозиционна?", ["римската", "десетичната", "двоичната", "шестнадесетичната"], 0, ["В нея X винаги е 10, където и да стои.", "Използва букви."], "В римските числа X е 10 и в XX, и в XXI. В десетичната система мястото решава: в 352 тройката е 300, а в 23 е само 3."),
      N("Колко цифри има шестнадесетичната система?", 16, ["Основата е равна на броя на цифрите.", "0–9 и A–F."], "16 цифри: 0–9 и A–F."),
      N("Каква стойност има цифрата 7 в числото 4729?", 700, ["Позицията на 7 е стотици.", "7 · 100."], "7 · 100 = 700."),
      C("Как се пише 3.2e6 по друг начин?", ["3 200 000", "3,26", "32 000", "0,0000032"], 0, ["e6 значи · 10⁶.", "Шест нули след 32 … внимавай за десетичната запетая."], "3,2 · 10⁶ = 3 200 000."),
      N("Колко е римското число XIV?", 14, ["X = 10, IV = 4.", "10 + 4."], "X е 10. I стои пред V и затова се изважда: 5 − 1 = 4. Общо 10 + 4 = 14. Ако I беше след V, числото щеше да е XVI = 16."),
      C("Каква е основата на двоичната система?", ["2", "10", "8", "16"], 0, ["Цифрите са само 0 и 1.", "Колко цифри?"], "Основата е броят на цифрите, а в двоичната те са две: 0 и 1. Десетичната има 10 цифри, а шестнадесетичната – 16."),
      N("Колко е римското число XL?", 40, ["X = 10, L = 50.", "По-малката цифра пред по-голямата се изважда: 50 − 10."], "XL = 50 − 10 = 40."),
      N("Колко е римското число MMXXVI?", 2026, ["M = 1000, X = 10, V = 5, I = 1.", "1000 + 1000 + 10 + 10 + 5 + 1."], "MM = 2000, XX = 20, VI = 6. Няма по-малък знак пред по-голям, затова само събираме: 2000 + 20 + 6 = 2026."),
      C("Каква стойност има цифрата F в шестнадесетичната система?", ["15", "16", "6", "14"], 0, ["A = 10, B = 11, и т.н.", "A, B, C, D, E, F – F е шестата буква."], "След 9 цифрите продължават с букви: A = 10, B = 11, C = 12, D = 13, E = 14, F = 15. Цифра за 16 няма – то се записва с две цифри: 10."),
      C("Как се записва 4,5 · 10³ без степен?", ["4500", "450", "45 000", "4,5000"], 0, ["10³ = 1000.", "4,5 · 1000."], "4,5 · 1000 = 4500.")
    ] });

  add({ id: "it.g8.binary", generator: "itBinary",
    lesson: [
      { type: "text", html: "<p>В <b>двоичната</b> система цифрите са 0 и 1, а позициите отдясно наляво имат тегла 1, 2, 4, 8, 16, 32, 64, 128 (степени на 2).</p><p>1011<sub>2</sub> = 1·8 + 0·4 + 1·2 + 1·1 = <b>11</b>.</p>" },
      { type: "example", html: "<p>13 в двоична система – делим на 2 и записваме остатъците:</p><p>13 : 2 = 6, ост. 1<br>6 : 2 = 3, ост. 0<br>3 : 2 = 1, ост. 1<br>1 : 2 = 0, ост. 1</p><p>Четем отдолу нагоре: <b>1101</b>.</p>" },
      { type: "tip", html: "<p>Компютрите ползват двоична система, защото е лесно да се различат две състояния: има ток / няма ток.</p>" }
    ],
    exercises: [
      N("Колко е двоичното число 101 в десетична система?", 5, ["Теглата отдясно наляво са 1, 2, 4.", "4 + 1."], "4 + 0 + 1 = 5."),
      N("Запиши 8 в двоична система.", 1000, ["8 е степен на 2.", "Една единица и три нули."], "Местата отдясно наляво тежат 1, 2, 4, 8. За 8 стига една единица на четвъртото място, а другите са нули: 1000 = 1·8 + 0 + 0 + 0."),
      C("Защо компютрите ползват двоична система?", ["лесно се различават две състояния", "защото е най-кратка", "по традиция", "защото е десетична"], 0, ["Ток / няма ток.", "Две възможности."], "В чиповете е лесно да се познае „има ток“ или „няма ток“ и това са 1 и 0. Двоичният запис не е най-краткият: 8 става 1000."),
      N("Кое е най-голямото число, което се записва с 4 двоични цифри? (в десетична система)", 15, ["1111 в двоична.", "8 + 4 + 2 + 1."], "1111 = 15.")
    ] });

  add({ id: "it.g8.binary-ops", generator: "itBinaryOps",
    lesson: [
      { type: "text", html: "<p>Събиране в двоична система:</p><p>0 + 0 = 0; 0 + 1 = 1; 1 + 1 = <b>10</b> (пиши 0, пренеси 1); 1 + 1 + 1 = <b>11</b>.</p>" },
      { type: "example", html: "<p>101 + 11:</p><p>&nbsp;&nbsp;101<br>+&nbsp;&nbsp;11<br>= 1000</p><p>Проверка: 5 + 3 = 8 = 1000<sub>2</sub>.</p>" },
      { type: "tip", html: "<p>Изваждане: 10 − 1 = 1 (заемаш от съседната позиция). Умножение – като в десетичната система, но таблицата е само 0 · 0, 0 · 1, 1 · 1. Винаги можеш да провериш, като превърнеш в десетична система.</p>" }
    ],
    exercises: [
      N("Пресметни в двоична система: 1 + 1.", 10, ["Резултатът е 2 в десетична.", "2 в двоична е …"], "1 + 1 = 10 в двоична система."),
      N("Пресметни в двоична система: 110 + 1.", 111, ["Няма пренос.", "Последната цифра 0 + 1."], "110 + 1 = 111 (6 + 1 = 7)."),
      N("Пресметни в двоична система: 100 − 1.", 11, ["100 е 4 в десетична.", "4 − 1 = 3."], "4 − 1 = 3 = 11 в двоична система."),
      N("Пресметни в двоична система: 11 · 10.", 110, ["Умножението по 10 в двоична е като по 2.", "Добави нула отдясно."], "11 · 10 = 110 (3 · 2 = 6)."),
      C("Колко е 1 + 1 + 1 в двоична система?", ["11", "3", "111", "10"], 0, ["В десетична е 3.", "3 = 2 + 1."], "11 (тоест 3).")
    ] });

  add({ id: "it.g8.hex", generator: "itHex",
    lesson: [
      { type: "text", html: "<p><b>Шестнадесетичната</b> система има 16 цифри: 0–9 и A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.</p><p>2F<sub>16</sub> = 2 · 16 + 15 = <b>47</b>.</p>" },
      { type: "example", html: "<p>Всяка шестнадесетична цифра е точно 4 двоични цифри: F = 1111, A = 1010. Затова 1010 1111<sub>2</sub> = AF<sub>16</sub>.</p>" },
      { type: "tip", html: "<p>Употреба: цветове в уеб (#FF0000 е червено: максимум червено, без зелено и синьо), адреси в паметта, MAC адреси.</p>" }
    ],
    exercises: [
      N("Колко е цифрата F в десетична система?", 15, ["A = 10, B = 11, …", "F е шестата буква."], "Шестнадесетичната система има 16 цифри – от 0 до 15. F е последната от тях, затова е с едно по-малко от основата: 16 − 1 = 15."),
      N("Колко е 10 в шестнадесетична система, превърнато в десетична?", 16, ["Единицата е на позицията с тегло 16.", "1 · 16 + 0."], "1 · 16 = 16."),
      C("Какъв цвят е #00FF00 в уеб?", ["зелен", "червен", "син", "черен"], 0, ["Трите двойки са червено, зелено, синьо.", "Максимум е втората двойка."], "Двойките са за червено, зелено и синьо: 00 – FF – 00. FF е най-много, а 00 – нищо, затова свети само зеленото. Червеното е #FF0000."),
      N("Колко двоични цифри отговарят на една шестнадесетична цифра?", 4, ["16 = 2 на степен …", "Колко двоични цифри трябват, за да запишеш 15?"], "С 4 двоични цифри се записват 2 · 2 · 2 · 2 = 16 различни числа – точно колкото са шестнадесетичните цифри. Например F = 1111.")
    ] });

  add({ id: "it.g8.info-data",
    lesson: [
      { type: "text", html: "<p><b>Данните</b> са записани факти: числа, знаци, сигнали. <b>Информацията</b> е смисълът, който хората извличат от данните.</p><p>Пример: „38,5“ са данни. „Детето има температура“ е информация.</p>" },
      { type: "example", html: "<p>Информационни дейности: <b>събиране</b>, <b>съхраняване</b>, <b>обработване</b>, <b>разпространение</b> (предаване). <b>Информационен процес</b> е поредица от такива дейности – например прогнозата за времето: събиране на измервания → обработка с модели → публикуване.</p>" },
      { type: "tip", html: "<p>За да се обработи от компютър, информацията се представя <b>дискретно</b> – с краен брой стойности (числа, кодове). Например звукът се измерва много пъти в секунда и всяко измерване става число.</p>" }
    ],
    exercises: [
      C("„38,5“ без обяснение е:", ["данни", "информация", "алгоритъм", "програма"], 0, ["Само число, без смисъл.", "Записан факт."], "38,5 може да е температура, тегло или цена – не знаем. Докато няма обяснение, това е само записан факт. Информация става, когато разбереш какво значи."),
      C("„Днес температурата е 38,5 °C – горещо е.“ е:", ["информация", "само данни", "хардуер", "шум"], 0, ["Има смисъл за хората.", "Извод от данните."], "Тук знаем какво е измерено, кога и какво следва от него: горещо е. Само „38,5“ щеше да са данни, защото липсва смисълът."),
      M("Кои са информационни дейности?", ["събиране", "съхраняване", "обработване", "разпространение"], [0, 1, 2, 3], ["Всички са с информация.", "Помисли за прогнозата за времето."], "И четирите правят нещо с информацията. При прогнозата за времето: измерваш, записваш, изчисляваш и я съобщаваш на хората."),
      C("Как звукът се превръща в данни за компютъра?", ["измерва се много пъти в секунда и всяко измерване става число", "записва се на хартия", "превежда се на английски", "не може"], 0, ["Дискретно представяне.", "Много отделни измервания."], "Чрез много измервания в секунда – дискретно."),
      C("Прогнозата за времето по телевизията е пример за:", ["информационен процес", "хардуер", "бройна система", "файлов формат"], 0, ["Събиране, обработка, разпространение.", "Поредица от дейности."], "Измерванията се събират, обработват се с модели и се съобщават на хората. Поредица от такива дейности се нарича информационен процес."),
      T("Как се казва представянето с краен брой отделни стойности? (една дума)", ["дискретно", "дискретно представяне"], ["Обратното на непрекъснато.", "Започва с „дис“."], "Дискретно значи на отделни стъпки, като стъпала, а непрекъснатото е като наклон. Затова звукът в компютъра се пази като много отделни измервания."),
      C("Термометър показва 22. Какво е това число без обяснение?", ["данни", "информация", "алгоритъм", "програма"], 0, ["Числото само по себе си няма смисъл.", "Смисълът го дава човекът."], "22 може да е градуси в стаята или във водата, а може и да е само номер. Информация е изводът, например „в стаята е топло“."),
      C("Оценките се пазят в електронния дневник. Коя дейност е това?", ["съхраняване", "разпространение", "събиране", "обработване"], 0, ["Оценките остават записани.", "Не ги пращаш и не ги смяташ – те стоят в дневника."], "Записаните оценки остават в дневника и могат да се видят и след месец. Обработване щеше да е да сметнеш средния успех."),
      C("Сметката на средния успех от оценките е:", ["обработване", "събиране", "съхраняване", "разпространение"], 0, ["От данните получаваш нов резултат.", "Не ги пазиш и не ги пращаш, а смяташ с тях."], "Пресмятането е обработване на информация."),
      C("Кое е дискретно представяне?", ["температурата, измерена всеки час и записана като число", "непрекъснатият звук във въздуха", "движението на облак", "мисъл в главата"], 0, ["Дискретно значи с отделни стойности.", "Кое е записано като отделни числа?"], "Между две измервания няма запис – имаш само отделни числа, например 24 за денонощие. Звукът във въздуха и облакът се менят плавно, без стъпки.")
    ] });

  add({ id: "it.g8.algorithm",
    lesson: [
      { type: "text", html: "<p><b>Алгоритъм</b> е крайна поредица от точни указания за решаване на задача. Свойства:</p><ul><li><b>резултатност</b> – води до резултат;</li><li><b>крайност</b> – завършва след краен брой стъпки;</li><li><b>детерминираност</b> (определеност) – всяка стъпка е еднозначна;</li><li><b>масовост</b> – решава цял клас задачи, не само една.</li></ul>" },
      { type: "example", html: "<p>Видове: <b>линеен</b> (стъпки една след друга), <b>разклонен</b> (с условие), <b>цикличен</b> (с повторение).</p><p><b>Език за програмиране</b> – формален език за записване на алгоритми (Python, C++, C#, Java). <b>Транслатор</b> превежда програмата на машинен език: <b>компилаторът</b> превежда цялата програма предварително, а <b>интерпретаторът</b> – ред по ред при изпълнение.</p>" },
      { type: "tip", html: "<p>Първият език от високо ниво, широко използван, е FORTRAN (1957). Python е създаден от Гвидо ван Росум (1991).</p>" }
    ],
    exercises: [
      C("Кое свойство изисква алгоритъмът да завършва?", ["крайност", "масовост", "детерминираност", "дискретност"], 0, ["Свързано е с края.", "Краен брой стъпки."], "„Краен“ значи, че стъпките свършват. Масовостта е за това да решава много задачи от един вид, а детерминираността – всяка стъпка да е ясна."),
      C("Алгоритъм за събиране на две числа работи за всякакви две числа. Кое свойство е това?", ["масовост", "крайност", "резултатност", "дискретност"], 0, ["Решава цял клас задачи.", "„Масово“ – за много случаи."], "Един и същ алгоритъм събира и 2 + 3, и 150 + 48. Ако ставаше само за една двойка числа, нямаше да има масовост. Крайността е само за това да свърши."),
      C("Какво прави компилаторът?", ["превежда цялата програма предварително", "превежда и изпълнява програмата ред по ред", "рисува интерфейса", "пази файловете"], 0, ["Помисли: преди или по време на изпълнението се прави преводът?", "Другият вид преводач, интерпретаторът, върви стъпка по стъпка."], "Той превежда целия код като преводач на книга: първо превод, после четене. Интерпретаторът е като преводач на живо – превежда ред по ред, докато програмата работи."),
      C("Алгоритъм с условие „ако … иначе …“ е:", ["разклонен", "линеен", "цикличен", "безкраен"], 0, ["Пътят се разделя.", "Изпълнява се само единият от двата пътя."], "При „ако“ пътят се дели на два клона и се минава само по единия. При цикличния стъпките се повтарят, а при линейния вървят една след друга."),
      M("Кои са езици за програмиране?", ["Python", "C++", "Java", "HTML"], [0, 1, 2], ["HTML описва страници, не алгоритми.", "Другите пишат програми."], "Python, C++ и Java (HTML е език за маркиране)."),
      C("Кой е създал езика Python?", ["Гвидо ван Росум", "Бил Гейтс", "Ада Лъвлейс", "Джон Атанасов"], 0, ["Холандски програмист.", "1991 г."], "Той пуска първата версия на Python през 1991 г. Ада Лъвлейс е живяла през XIX век, а Джон Атанасов е създал електронен компютър."),
      C("Какво прави интерпретаторът?", ["превежда и изпълнява програмата ред по ред", "превежда цялата програма, преди тя да се изпълни", "рисува схема", "трие грешките сам"], 0, ["Компилаторът превежда предварително.", "Тук няма превод на всичко предварително."], "Той взема ред, превежда го, изпълнява го и минава на следващия. Ако грешката е на ред 10, редовете преди него често вече са изпълнени."),
      C("Алгоритъм без условия и повторения, със стъпки една след друга, е:", ["линеен", "разклонен", "цикличен", "безкраен"], 0, ["Няма „ако“ и няма „повтори“.", "Стъпките са на една линия."], "Всяка стъпка се изпълнява точно веднъж, отгоре надолу, като по права линия. Щом има „ако“, е разклонен, а с повторение – цикличен."),
      C("Кое свойство изисква всяка стъпка да е еднозначна?", ["детерминираност", "масовост", "крайност", "резултатност"], 0, ["Стъпката не бива да се тълкува различно.", "Другото име е определеност."], "„Сложи малко сол“ не е еднозначно, а „сложи 5 грама сол“ е. При еднозначни стъпки всеки, който ги изпълнява, получава същото."),
      N("През коя година се появява езикът FORTRAN?", 1957, ["Същата година е изстрелян и първият спътник.", "Това е 50-те години на XX век."], "FORTRAN на IBM е първият широко използван език от високо ниво. Името идва от „Formula Translation“ – превод на формули. Python идва чак през 1991 г.")
    ] });

  add({ id: "it.g8.errors",
    lesson: [
      { type: "text", html: "<ul><li><b>Синтактична</b> грешка – нарушено е правило на езика (липсва скоба, грешна дума). Програмата не тръгва.</li><li><b>Грешка по време на изпълнение</b> – програмата тръгва, но спира аварийно (деление на нула, липсващ файл).</li><li><b>Логическа</b> грешка – програмата работи, но дава грешен резултат (+ вместо *).</li></ul>" },
      { type: "example", html: "<p><code>print(\"Здравей\"</code> – синтактична (липсва скоба).<br><code>x = 5 / 0</code> – по време на изпълнение.<br>Лице на правоъгълник <code>s = a + b</code> – логическа.</p>" },
      { type: "tip", html: "<p><b>Тестването</b> с примери с известен отговор открива логическите грешки. <b>Дебъгерът</b> изпълнява програмата стъпка по стъпка и показва стойностите на променливите.</p>" }
    ],
    exercises: [
      C("Програмата пресмята лицето на правоъгълник като a + b. Каква е грешката?", ["логическа", "синтактична", "по време на изпълнение", "няма грешка"], 0, ["Програмата работи без прекъсване.", "Но резултатът е грешен."], "Програмата работи и показва число, но лицето е a · b. При страни 3 и 4 тя дава 7 вместо 12. Компютърът не знае какво си искал да сметнеш."),
      C("Липсва затваряща скоба. Каква е грешката?", ["синтактична", "логическа", "по време на изпълнение", "няма грешка"], 0, ["Нарушено е правило на езика.", "Програмата изобщо не тръгва."], "Скобите трябва да са по двойки – това е правило на езика. Python го забелязва, преди да изпълни програмата, и посочва мястото."),
      C("Програмата спира с „division by zero“. Каква е грешката?", ["по време на изпълнение", "синтактична", "логическа", "няма грешка"], 0, ["Програмата е тръгнала.", "Делението на нула е невъзможно."], "Кодът е написан по правилата и тръгва, но при деление на нула няма отговор и програмата спира. Синтактичната грешка се хваща още преди старта."),
      C("Кой инструмент изпълнява програмата стъпка по стъпка?", ["дебъгер", "компилатор", "браузър", "архиватор"], 0, ["„Debug“ – махане на бъгове.", "Показва стойностите."], "С дебъгера спираш на всеки ред и гледаш колко е всяка променлива. Компилаторът превежда програмата, но не ти показва стъпките ѝ."),
      C("Коя грешка е най-трудна за откриване?", ["логическата", "синтактичната", "липсващата скоба", "грешно написаната дума print"], 0, ["Програмата не съобщава нищо.", "Само резултатът е грешен."], "Логическата – програмата не дава съобщение."),
      M("Как се откриват логически грешки?", ["тестване с известни отговори", "проследяване с дебъгер", "проверка на стойностите на променливите", "по-голям шрифт на кода"], [0, 1, 2], ["Шрифтът не помага.", "Другите помагат."], "При логическа грешка няма съобщение, затова сам сравняваш: знаеш, че лицето е 12, а програмата дава 7. Шрифтът променя само вида на кода."),
      C("Програмата пише „Pirnt“ вместо „print“. Каква е грешката?", ["синтактична", "логическа", "по време на изпълнение", "няма грешка"], 0, ["Думата не съществува в езика.", "Нарушено е правило на езика."], "Синтактична – грешна дума."),
      C("Програмата търси файл „data.txt“, който го няма, и спира. Каква е грешката?", ["по време на изпълнение", "синтактична", "логическа", "няма грешка"], 0, ["Програмата тръгва, но спира по пътя.", "Кодът е написан правилно и тръгва. Кога се появява проблемът?"], "Правилата на езика са спазени, затова не е синтактична. Чак когато програмата стигне до отварянето, се вижда, че файла го няма."),
      C("Средното на 4 и 6 се смята като (4 + 6) / 3. Каква е грешката?", ["логическа", "синтактична", "по време на изпълнение", "няма грешка"], 0, ["Програмата работи, но резултатът е грешен.", "Делиш на 3, а числата са 2."], "Логическа – трябва да се дели на 2."),
      N("Програма за лице на правоъгълник смята a + b. Колко връща при a = 3 и b = 5?", 8, ["Изпълни грешната формула.", "3 + 5."], "Връща 8, а вярното лице е 15. Това е логическа грешка.")
    ] });

  add({ id: "it.g8.int-ops", generator: "itCodeIntOps",
    lesson: [
      { type: "text", html: "<p>Целочислени операции в Python:</p><ul><li><code>//</code> – цяла част от делението: <code>17 // 5</code> = 3;</li><li><code>%</code> – остатък: <code>17 % 5</code> = 2;</li><li><code>/</code> – обикновено деление, винаги дробно число: <code>17 / 5</code> = 3.4.</li></ul>" },
      { type: "example", html: "<p>За трицифрено n = 472: <code>n // 100</code> = 4 (стотици), <code>n // 10 % 10</code> = 7 (десетици), <code>n % 10</code> = 2 (единици).</p>" },
      { type: "tip", html: "<p><code>n % 2 == 0</code> проверява дали n е четно. <code>t // 60</code> и <code>t % 60</code> превръщат минути в часове и минути.</p>" }
    ],
    exercises: [
      N("Колко е 23 // 4 в Python?", 5, ["Цялата част от делението.", "Колко цели пъти 4 се побира в 23?"], "4 · 5 = 20 се побира в 23, а 4 · 6 = 24 вече е повече. Затова // дава 5, без да закръгля нагоре до 6, макар че 23 : 4 = 5,75."),
      N("Колко е 23 % 4 в Python?", 3, ["Остатъкът.", "23 − 20."], "4 се побира 5 пъти в 23, тоест 20, и остават 23 − 20 = 3. Знакът % в Python не е процент, а остатък."),
      C("Какво връща 10 / 4 в Python?", ["2.5", "2", "2 ост. 2", "3"], 0, ["/ е обикновено деление.", "Резултатът е дробен."], "10 : 4 = 2,5, а в Python дробната част се пише след точка. За цялата част 2 се ползва 10 // 4, а за остатъка 2 – 10 % 4."),
      C("Кой израз дава последната цифра на n?", ["n % 10", "n // 10", "n / 10", "n * 10"], 0, ["Остатъкът при деление на 10.", "Например 472 % 10."], "472 = 47 · 10 + 2, затова 472 % 10 дава 2 – последната цифра. 472 // 10 прави обратното: маха я и остава 47.")
    ] });

  add({ id: "it.g8.expressions", generator: "itCodeExpr",
    lesson: [
      { type: "text", html: "<p>Приоритет на операциите (от най-висок):</p><ol><li>скоби и функции: <code>( )</code>, <code>abs()</code>, <code>round()</code>;</li><li>степен <code>**</code>;</li><li><code>*</code>, <code>/</code>, <code>//</code>, <code>%</code> – отляво надясно;</li><li><code>+</code>, <code>-</code> – отляво надясно.</li></ol>" },
      { type: "example", html: "<p><code>2 + 3 * 4 ** 2</code> = 2 + 3 · 16 = 50.<br><code>abs(3 - 10)</code> = 7.<br><code>round(7 / 2.5)</code> = round(2.8) = 3.<br><code>pow(2, 5)</code> = 32.</p>" },
      { type: "tip", html: "<p>Математическият израз <i>a</i>² + 2<i>ab</i> се пише <code>a ** 2 + 2 * a * b</code> – знакът * не се изпуска.</p>" }
    ],
    exercises: [
      N("Колко е 2 + 3 * 4 ** 2 в Python?", 50, ["Първо степента: 4 ** 2 = 16.", "После 3 · 16, накрая + 2."], "2 + 48 = 50."),
      N("Колко е abs(4 - 13)?", 9, ["4 − 13 = −9.", "abs маха знака минус."], "|−9| = 9."),
      C("Как се записва a² + 2ab в Python?", ["a ** 2 + 2 * a * b", "a2 + 2ab", "a ^ 2 + 2ab", "a * 2 + 2 * a * b"], 0, ["Степента е **.", "Умножението винаги се пише."], "a ** 2 е a на втора степен, а a * 2 е само удвояване. 2ab се пише с двете звездички, защото Python не разбира слепеното „2ab“. Знакът ^ не е степен."),
      N("Колко е (8 + 4) // 5 * 2?", 4, ["Скобите: 12.", "12 // 5 = 2, после · 2."], "12 // 5 = 2; 2 · 2 = 4.")
    ] });

  add({ id: "it.g8.boolean", generator: "itCodeBool",
    lesson: [
      { type: "text", html: "<p><b>Булевият тип</b> (<code>bool</code>) има две стойности: <code>True</code> (истина) и <code>False</code> (лъжа). Сравненията дават булева стойност: <code>5 &gt; 3</code> е True.</p><table><tr><th>A</th><th>B</th><th>A and B</th><th>A or B</th><th>not A</th></tr><tr><td>True</td><td>True</td><td>True</td><td>True</td><td>False</td></tr><tr><td>True</td><td>False</td><td>False</td><td>True</td><td>False</td></tr><tr><td>False</td><td>True</td><td>False</td><td>True</td><td>True</td></tr><tr><td>False</td><td>False</td><td>False</td><td>False</td><td>True</td></tr></table>" },
      { type: "tip", html: "<p>Приоритет: първо сравненията, после <code>not</code>, после <code>and</code>, накрая <code>or</code>. Използвай скоби, когато се съмняваш.</p>" }
    ],
    exercises: [
      C("Какво е True and False?", ["False", "True", "грешка", "None"], 0, ["and изисква и двете да са верни.", "Едното не е."], "При and една лъжа стига целият израз да е лъжа. С or щеше да е обратното: True or False е True, защото стига едното да е вярно."),
      C("Какво е not (3 &gt; 5)?", ["True", "False", "3", "5"], 0, ["3 &gt; 5 е False.", "not го обръща."], "3 &gt; 5 е невярно, значи в скобите имаме False. not обръща стойността: not False = True. Резултатът е истина или лъжа, а не число."),
      C("Кой израз проверява дали x е между 1 и 10 включително?", ["x &gt;= 1 and x &lt;= 10", "x &gt;= 1 or x &lt;= 10", "not x &gt; 1", "x == 1 and x == 10"], 0, ["Двете условия трябва да са верни едновременно.", "Свързваш ги с and."], "x &gt;= 1 and x &lt;= 10."),
      C("Колко стойности има булевият тип?", ["2", "1", "10", "безброй"], 0, ["True и …", "Истина и лъжа."], "Две: True и False."),
      N("x = 7. Колко от изразите са True: x &gt; 5, x % 2 == 0, x &lt; 10 and x != 7?", 1, ["Провери всеки поотделно.", "7 е нечетно; x != 7 е False."], "7 &gt; 5 е True. 7 % 2 е 1, а не 0, затова второто е False. В третото 7 &lt; 10 е вярно, но 7 != 7 не е, а and иска и двете.")
    ] });

  add({ id: "it.g8.if", generator: "itCodeIf",
    lesson: [
      { type: "text", html: "<p><b>Условният оператор</b> има кратка форма (само if) и пълна форма (if … else). За повече случаи – <code>elif</code>:</p><p><code>if t &lt; 0:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"лед\")</code><br><code>elif t &lt; 100:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"вода\")</code><br><code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"пара\")</code></p>" },
      { type: "example", html: "<p>Условията се проверяват отгоре надолу. Изпълнява се <b>само първият</b> клон с вярно условие.</p><p><b>Вложен</b> if е if вътре в друг if – вътрешното условие се проверява само ако външното е вярно.</p>" },
      { type: "tip", html: "<p>Условният оператор се ползва и за проверка на входа: <code>if age &lt; 0: print(\"Грешна възраст\")</code>.</p>" }
    ],
    exercises: [
      C("t = 100. Какво извежда програмата?<br><code>if t &lt; 0:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"лед\")</code><br><code>elif t &lt; 100:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"вода\")</code><br><code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(\"пара\")</code>", ["пара", "вода", "лед", "нищо"], 0, ["100 &lt; 100 е False.", "Остава else."], "Проверките са t &lt; 0 и t &lt; 100. При t = 100 и двете са неверни, защото 100 не е по-малко от 100. Затова се изпълнява else."),
      C("Колко клона на if/elif/else се изпълняват най-много?", ["един", "два", "всички с вярно условие", "нито един"], 0, ["Проверката спира при първия верен.", "Само той."], "Python проверява отгоре надолу и щом намери вярно условие, прескача останалите. Дори да са верни още две, те вече не се гледат."),
      C("Кога се проверява вътрешното условие на вложен if?", ["само ако външното е вярно", "винаги", "никога", "само ако външното е невярно"], 0, ["То е вътре в блока на външния if.", "Отстъпът показва това."], "Ако външното условие е невярно, целият му блок се прескача заедно с вътрешния if. Например няма смисъл да питаш „вали ли силно?“, ако не вали."),
      C("Как се нарича формата само с if, без else?", ["кратка форма", "пълна форма", "цикъл", "функция"], 0, ["Има само една част.", "Обратното на пълна."], "Кратката форма прави нещо само ако условието е вярно, иначе просто продължава. Пълната форма има и else – какво да стане в другия случай."),
      N("a = 12. Какво извежда програмата?<br><code>if a % 3 == 0:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>a = a // 3</code><br><code>else:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>a = a + 1</code><br><code>print(a)</code>", 4, ["12 % 3 е 0.", "Изпълнява се 12 // 3."], "12 се дели на 3, затова a = 4.")
    ] });

  add({ id: "it.g8.loops", generator: "itCodeLoops8",
    lesson: [
      { type: "text", html: "<p>Елементи на цикъла: <b>инициализация</b> (начални стойности), <b>условие</b>, <b>тяло</b> (какво се повтаря).</p><ul><li>Цикъл, управляван от брояч: <code>for i in range(1, 11):</code></li><li>Цикъл с предусловие: <code>while n &gt; 0:</code> – условието се проверява преди всяко повторение.</li></ul>" },
      { type: "example", html: "<p>Най-голям елемент:</p><p><code>m = nums[0]</code><br><code>for x in nums:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>if x &gt; m:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;<code>m = x</code></p><p>Сума на цифрите: <code>s = s + n % 10</code> и <code>n = n // 10</code>, докато n &gt; 0.</p>" },
      { type: "tip", html: "<p>for с брояч може да се замени с while: <br><code>i = 1</code><br><code>while i &lt;= 10:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>…</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>i = i + 1</code><br>Забравиш ли <code>i = i + 1</code>, цикълът е безкраен.</p>" }
    ],
    exercises: [
      C("Кое е тялото на цикъла?", ["командите, които се повтарят", "условието", "началната стойност", "името на променливата"], 0, ["То е с отстъп.", "Изпълнява се многократно."], "Те са написани с отстъп под for или while. Условието само решава дали да има още едно повторение, а началната стойност се задава веднъж."),
      N("Колко пъти се изпълнява тялото на for i in range(0, 20, 5)?", 4, ["i е 0, 5, 10, 15.", "20 не влиза."], "i започва от 0 и расте с 5: 0, 5, 10, 15. Следващото е 20, но краят не влиза. Сметката е 20 : 5 = 4."),
      C("Какъв е проблемът в програмата?<br><code>i = 1</code><br><code>while i &lt;= 5:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>print(i)</code>", ["безкраен цикъл – i не се увеличава", "синтактична грешка", "извежда 1–5", "не извежда нищо"], 0, ["i остава 1.", "Липсва i = i + 1."], "i остава 1, а 1 &lt;= 5 е винаги вярно. Затова програмата печата 1 отново и отново. С i = i + 1 в тялото щеше да изведе числата от 1 до 5."),
      C("Как започва алгоритъмът за най-малък елемент?", ["m = първият елемент", "m = 0", "m = 1000000", "m = последният индекс"], 0, ["Ако започнеш с 0, може в списъка да няма по-малко число от нея.", "Сигурното начало е елемент от списъка."], "Първият елемент е от списъка, затова сравнението е честно. Ако започнеш с m = 0, а списъкът е 7, 4, 9, нищо не е по-малко от 0. С m = 1000000 ще сгрешиш, ако всички числа са по-големи от него.")
    ] });

  add({ id: "it.g8.software",
    lesson: [
      { type: "text", html: "<p><b>Системен софтуер</b> управлява компютъра: операционна система (Windows, Linux, macOS, Android, iOS), драйвери, помощни програми. <b>Приложен софтуер</b> решава задачи на потребителя: браузър, текстообработка, игри, графичен редактор.</p>" },
      { type: "example", html: "<p>Функции на ОС: управлява процесора и паметта, файловете, устройствата (чрез драйвери), потребителите и правата им, дава интерфейс.</p>" },
      { type: "tip", html: "<p><b>Актуализациите</b> поправят уязвимости в сигурността. Инсталирай програми само от официални източници (сайта на производителя, официален магазин за приложения). Ненужните програми деинсталирай от настройките.</p>" }
    ],
    exercises: [
      C("Кое е системен софтуер?", ["операционна система", "игра", "браузър", "графичен редактор"], 0, ["Управлява самия компютър.", "Без него нищо не тръгва."], "Тя управлява паметта, файловете и устройствата, за да работят другите програми. Играта, браузърът и редакторът решават задача на човека – те са приложен софтуер."),
      C("Какво е драйвер?", ["програма, чрез която ОС управлява устройство", "вид вирус", "игра", "кабел"], 0, ["Свързва ОС с хардуера.", "Например за принтера."], "Драйверът е „преводач“: операционната система казва „печатай“, а той го превежда на команди за точно този принтер. Той е програма, а не кабел."),
      C("Защо се правят актуализации на ОС и браузъра?", ["за да се поправят уязвимости", "за да се изтрият файловете", "за да стане по-бавно", "за реклама"], 0, ["Хакерите търсят пролуки.", "Актуализацията ги затваря."], "През уязвимост – пролука в програмата – може да влезе вирус. Щом производителят я открие, пуска поправка. Файловете ти остават на мястото си."),
      M("Кои са приложен софтуер?", ["браузър", "текстообработка", "игра", "драйвер за видеокарта"], [0, 1, 2], ["Драйверът е системен.", "Другите са за потребителя."], "С тях човек прави нещо за себе си: чете сайтове, пише, играе. Драйверът служи на операционната система, за да работи видеокартата."),
      C("Откъде е най-безопасно да инсталираш приложение?", ["от официалния магазин или сайта на производителя", "от непознат сайт с „безплатна“ версия", "от прикачен файл в непознат имейл", "от реклама"], 0, ["Неофициалните копия често носят вируси.", "Кой е направил приложението и къде го предлага?"], "Производителят и магазинът проверяват какво предлагат. В копие от непознат сайт или писмо някой може да е добавил вреден код, а рекламата може да води навсякъде."),
      M("Кои са операционни системи за мобилни устройства?", ["Android", "iOS", "Windows Server", "Excel"], [0, 1], ["Excel е приложение.", "Windows Server е за сървъри."], "Android е на телефони и таблети от много марки, а iOS – на iPhone. Windows Server управлява сървъри, а Excel е програма за таблици, не ОС."),
      C("Кое е приложен софтуер?", ["графичен редактор", "драйвер за принтер", "операционна система", "помощна програма за диска"], 0, ["Приложният решава задача на потребителя.", "С кое рисуваш?"], "С него човек рисува и обработва снимки – това е негова задача. Другите три помагат на самия компютър: управляват го, диска или принтера."),
      C("Свързваш нов принтер и той не печата. Какво най-вероятно липсва?", ["драйвер", "браузър", "игра", "шрифт"], 0, ["ОС управлява устройствата чрез специална програма.", "Всеки принтер има своя такава програма от производителя."], "Без драйвер операционната система вижда, че има устройство, но не знае как да му говори. Браузърът и шрифтът не управляват принтера."),
      C("Как махаш ненужна програма?", ["деинсталирам я от настройките", "трия иконата от работния плот", "изключвам компютъра", "трия папката Windows"], 0, ["Иконата е само пряк път.", "Къде е списъкът с всички инсталирани програми?"], "Деинсталирането маха файловете на програмата от диска. Ако изтриеш само иконата, тя си остава инсталирана. Папката Windows не се пипа."),
      M("Кои са функции на операционната система?", ["управлява паметта", "управлява файловете", "управлява потребителите и правата им", "пише домашни"], [0, 1, 2], ["Едно от нещата е работа на ученика.", "ОС управлява компютъра."], "Тя раздава памет на програмите, подрежда файловете и решава кой потребител до какво има достъп. Домашните ги пишеш ти, с приложна програма.")
    ] });

  add({ id: "it.g8.archive", generator: "itCompress",
    lesson: [
      { type: "text", html: "<p><b>Архивирането</b> събира файлове в един архив (.zip, .7z, .rar) и обикновено ги <b>компресира</b> – намалява размера им. <b>Разархивирането</b> връща файловете.</p><p>Резервното копие (backup) се пази на друг носител или в облак.</p>" },
      { type: "example", html: "<p>Файл от 50 MB се компресира до 20 MB. Намалението е 30 MB, т.е. 30 : 50 = 60 %.</p>" },
      { type: "tip", html: "<p>Текстовете се компресират много добре. Снимките .jpg и видеата .mp4 почти не се свиват – те вече са компресирани.</p>" }
    ],
    exercises: [
      C("Кой е формат на архив?", [".zip", ".mp3", ".docx", ".png"], 0, ["Архив събира много файлове.", "Най-разпространеният започва със z."], "В един .zip файл можеш да сложиш цяла папка и да я пратиш наведнъж. .png е картинка, .mp3 – звук, а .docx – текстов документ."),
      N("Файл от 40 MB след компресиране е 10 MB. С колко процента е намалял?", 75, ["Намалението е 30 MB.", "30 от 40 е какъв процент?"], "30 : 40 = 75 %.", "%"),
      C("Кои файлове се компресират най-добре?", ["текстовите", "снимките .jpg", "видеата .mp4", "архивите .zip"], 0, ["Някои формати вече са компресирани.", "Къде има много повторения?"], "В текста едни и същи букви и думи се повтарят и могат да се запишат по-кратко. .jpg, .mp4 и .zip вече са свити и почти не намаляват повече."),
      C("Къде е най-добре да пазиш резервно копие?", ["на друг носител или в облак", "в същата папка", "в кошчето", "никъде"], 0, ["Ако дискът се повреди, копието трябва да оцелее.", "Отделно място."], "Ако дискът се повреди, губиш всичко на него – и оригинала, и копието в същата папка. Копието на друго място остава цяло.")
    ] });

  add({ id: "it.g8.cybersecurity", generator: "itPasswords",
    lesson: [
      { type: "text", html: "<p><b>Киберсигурност</b> е защитата на устройства, мрежи и данни от атаки и злоупотреби.</p><p>Силна парола: дълга (поне 12 знака), с малки и главни букви, цифри и знаци, различна за всеки профил. Удобно е да се ползва <b>фраза</b> от няколко думи или <b>мениджър на пароли</b>.</p>" },
      { type: "example", html: "<p>С правилото за умножение: ПИН от 4 цифри има 10 · 10 · 10 · 10 = 10<sup>4</sup> = 10 000 възможности. Парола от 8 знака с 62 възможности за знак (малки, главни букви и цифри) има 62<sup>8</sup> ≈ 218 трилиона възможности.</p>" },
      { type: "tip", html: "<p>Отговорност: публикуваното в социалните мрежи и форумите остава и може да навреди. Спазвай етичните норми – без обиди, без чужди лични данни.</p>" }
    ],
    exercises: [
      C("Коя парола е най-силна?", ["Kotka-Pie-Mlqko-7!", "123456", "ivan2010", "qwerty"], 0, ["Дължина и разнообразие.", "Лесните думи и редици се отгатват веднага."], "Kotka-Pie-Mlqko-7! – дълга и смесена."),
      C("Защо всеки профил трябва да е с различна парола?", ["ако изтече една, другите остават защитени", "така е по-бързо", "не е нужно", "за да ги забравим"], 0, ["Паролите понякога изтичат при пробив на сайт.", "Една парола за всичко е голям риск."], "Изтичането на една парола не отключва другите."),
      N("Колко възможни ПИН кода от 4 цифри има?", 10000, ["За всяка позиция има 10 цифри.", "10 на степен 4."], "10⁴ = 10 000."),
      M("Кои навици подобряват киберсигурността?", ["мениджър на пароли", "различни пароли", "двуфакторна защита", "една парола, записана на листче до монитора"], [0, 1, 2], ["Листче до монитора вижда всеки.", "Другите пазят."], "Различните пароли спират крадеца до един профил, мениджърът ги помни вместо теб, а двуфакторната защита иска и втори код. Листчето го вижда всеки в стаята.")
    ] });

  add({ id: "it.g8.ai",
    lesson: [
      { type: "text", html: "<p><b>Изкуственият интелект (ИИ)</b> са програми, които се учат от данни и разпознават, предсказват или създават съдържание. Търсачките, социалните мрежи и платформите за видео ползват ИИ, за да ти показват <b>персонализирано</b> съдържание – според това, което си гледал и харесвал.</p>" },
      { type: "example", html: "<p><b>Дълбок фалшификат</b> (deepfake) е видео, снимка или запис на глас, създадени с ИИ, които показват събитие, което не се е случило. Често не могат да се различат от истинските.</p>" },
      { type: "tip", html: "<p>Каквото споделиш публично (снимки, глас, текст), може да се използва за обучение на ИИ. При заявки към „умни“ асистенти пиши ясно и конкретно, без лични данни.</p>" }
    ],
    exercises: [
      C("Защо в социалната мрежа виждаш различни видеа от приятеля си?", ["ИИ подбира видеата според интересите ти", "случайно е", "мрежата е повредена", "всички виждат едно и също, но в друг ред"], 0, ["Алгоритъмът следи какво гледаш.", "С приятеля ти гледате различни неща."], "ИИ персонализира съдържанието."),
      C("Какво е deepfake?", ["фалшиво видео или запис, създаден с ИИ", "вид антивирус", "програма за таблици", "филм, който е заснет преди много години"], 0, ["„Fake“ значи фалшив.", "Създава събития, които не са станали."], "Програмата се учи от истински снимки и гласове и прави запис на нещо, което не се е случило. Старият филм може да изглежда странно, но е сниман наистина."),
      M("Кое е добра заявка към ИИ асистент?", ["ясна", "конкретна", "без лични данни", "с паролата ми за проверка"], [0, 1, 2], ["Паролата никога не се дава.", "Другото помага."], "ИИ асистентът отговаря по-добре, когато знае точно какво искаш. Паролата не му трябва за нищо, а написаното може да се запази на чужд сървър."),
      C("Публикуваш снимки и гласови записи публично. Какво може да стане с тях?", ["да се използват за фалшификати", "нищо", "изтриват се сами", "стават частни след една седмица"], 0, ["Публичното е достъпно за всички.", "Включително за програми."], "От публични снимки и гласове програма може да се научи да имитира човек. Те не изчезват сами, затова е по-добре да ги виждат само познати."),
      C("Как проверяваш съмнително видео с известна личност?", ["търся новината в надеждни медии", "вярвам, щом е видео", "споделям го веднага", "питам в коментарите под самото видео"], 0, ["Видеото може да е deepfake.", "Кой би писал за това, ако е истина?"], "Търсиш потвърждение в надеждни медии."),
      T("Как се казва на английски фалшивото видео, създадено с ИИ? (една дума)", ["deepfake", "deep fake", "дийпфейк"], ["deep + fake.", "Пише се с латински букви."], "„Deep“ идва от „deep learning“ – вид обучение на компютър с много данни, а „fake“ значи „фалшив“. На български се казва „дълбок фалшификат“."),
      C("Какво е изкуствен интелект?", ["програми, които се учат от данни", "робот, който се движи като човек", "много бърз интернет", "голям екран"], 0, ["Не е машина с ръце и крака.", "Показват му хиляди примери."], "Показваш на програмата хиляди снимки на котки и тя се научава да разпознава котка на нова снимка. Робот може да се движи и без ИИ, само по готови команди."),
      C("Кое НЕ бива да пишеш в заявка към ИИ асистент?", ["паролата си", "темата на въпроса", "за кой клас е", "в колко точки да е отговорът"], 0, ["Личните данни се пазят.", "Кое отваря профила ти?"], "Паролата не се пише никъде."),
      C("Видео показва директора да обявява ваканция, но училището не е обявило нищо. Какво е най-вероятно?", ["фалшификат", "истина", "грешка в интернет", "реклама за ваканция"], 0, ["Провери в официален източник.", "ИИ може да направи такова видео."], "Истинската ваканция щеше да е обявена и на сайта на училището. Щом новината я има само във видеото, първо попитай учител и не я препращай."),
      M("Къде ИИ подбира съдържание за теб?", ["търсачки", "социални мрежи", "платформи за видео", "хартиена книга"], [0, 1, 2], ["Едно от нещата не е дигитално.", "Книгата не се променя."], "Те следят какво си гледал и харесвал и ти показват подобно. Хартиената книга е еднаква за всички и не знае кой я чете.")
    ] });

  add({ id: "it.g8.web",
    lesson: [
      { type: "text", html: "<p><b>HTML</b> (HyperText Markup Language) е език за описание на уеб страници с <b>тагове</b>:</p><ul><li><code>&lt;h1&gt;</code> – заглавие;</li><li><code>&lt;p&gt;</code> – абзац;</li><li><code>&lt;a href=\"…\"&gt;</code> – хипервръзка;</li><li><code>&lt;img src=\"…\"&gt;</code> – изображение.</li></ul>" },
      { type: "example", html: "<p><b>Статичен</b> сайт – страниците са едни и същи за всички. <b>Динамичен</b> – съдържанието се създава при поискване (вход с профил, търсене, коментари).</p><p>Публикуване: избор на <b>домейн</b> (име, напр. moyat-klas.bg) → <b>хостинг</b> (място на уеб сървър) → качване на файловете → проверка.</p>" },
      { type: "tip", html: "<p><b>HTTPS</b> и сертификатът за сигурност шифроват данните между браузъра и сайта. Ти отговаряш за публикуваното: авторски права, лични данни, верни факти.</p>" }
    ],
    exercises: [
      C("Кой таг прави хипервръзка?", ["&lt;a&gt;", "&lt;p&gt;", "&lt;h1&gt;", "&lt;img&gt;"], 0, ["От „anchor“ – котва.", "Има атрибут href."], "В &lt;a&gt; се пише href с адреса, към който води връзката. &lt;img&gt; показва картинка, &lt;p&gt; е абзац, а &lt;h1&gt; – заглавие."),
      C("Какво означава HTML?", ["език за маркиране на хипертекст", "език за програмиране на игри", "формат на снимки", "вид мрежа"], 0, ["M – Markup.", "Описва страници."], "HyperText Markup Language – език за маркиране на хипертекст."),
      C("Кой таг вмъква изображение?", ["&lt;img&gt;", "&lt;a&gt;", "&lt;p&gt;", "&lt;h1&gt;"], 0, ["img – image.", "Има атрибут src."], "„img“ е съкратено от „image“ – изображение, а в src пишеш кой файл да се покаже. С &lt;a&gt; само ще сложиш връзка към картинката."),
      C("Сайт с вход в профил и търсене е:", ["динамичен", "статичен", "архив", "драйвер"], 0, ["Съдържанието се създава при поискване.", "Различно е за всеки потребител."], "След вход всеки вижда своя профил, а при търсене – своите резултати. Сървърът прави страницата в момента. При статичния сайт всички виждат едно и също."),
      C("Какво е хостинг?", ["място на уеб сървър, където са файловете на сайта", "името на сайта", "вид таг", "браузър"], 0, ["Домейнът е името.", "Файловете трябва да са някъде в интернет."], "Файловете на сайта трябва да стоят на компютър, който работи денонощно и е в интернет. Домейнът е само името, по което хората стигат до тях."),
      M("Кои стъпки са нужни за публикуване на сайт?", ["домейн", "хостинг", "качване на файловете", "инсталиране на игра"], [0, 1, 2], ["Играта няма връзка.", "Другите са стъпки."], "Домейнът е името, хостингът – мястото, а качването слага файловете там. Липсва ли едно от трите, хората няма да отворят сайта по името му."),
      C("Кой таг прави абзац?", ["&lt;p&gt;", "&lt;h1&gt;", "&lt;a&gt;", "&lt;img&gt;"], 0, ["Абзац на английски е paragraph.", "Първата буква е p."], "Буквата p идва от „paragraph“ – абзац. Текстът между &lt;p&gt; и &lt;/p&gt; се показва като отделен абзац. За заглавие е &lt;h1&gt;."),
      C("Кой таг е за голямо заглавие?", ["&lt;h1&gt;", "&lt;p&gt;", "&lt;img&gt;", "&lt;a&gt;"], 0, ["Заглавие на английски е heading.", "h и число."], "h идва от „heading“ – заглавие, а 1 значи най-важното. Има и по-малки заглавия: &lt;h2&gt;, &lt;h3&gt; и така до &lt;h6&gt;."),
      C("Какво е домейн?", ["името на сайта, напр. moyat-klas.bg", "мястото на сървъра", "картинка в сайта", "браузър"], 0, ["Хостингът е мястото.", "Пишеш го в адресния ред."], "Домейнът е като адрес на къща, а хостингът – като самата къща, където са файловете. Браузърът само показва сайта."),
      C("Сайт с едни и същи страници за всички посетители е:", ["статичен", "динамичен", "шифрован", "мобилен"], 0, ["Няма вход и търсене.", "Страниците не се променят."], "Страниците са готови файлове и сървърът ги праща еднакви на всеки. При динамичния сайт те се създават в момента, например след вход в профил.")
    ] });

  /* =================== 9. КЛАС =================== */
  add({ id: "it.g9.mobile", generator: "itDownload",
    lesson: [
      { type: "text", html: "<p>Безжични връзки:</p><ul><li><b>Bluetooth</b> – на къси разстояния (около 10 m): слушалки, часовник, мишка;</li><li><b>Wi-Fi</b> – локална безжична мрежа в дома или училището (десетки метри);</li><li><b>мобилен интернет</b> (4G, 5G) – чрез базовите станции на мобилния оператор, почти навсякъде.</li></ul>" },
      { type: "example", html: "<p>Скоростта се дава в <b>мегабити</b> в секунда (Mbit/s), а размерът на файла – в <b>мегабайти</b> (MB). 1 байт = 8 бита.</p><p>Файл 25 MB при 40 Mbit/s: 25 · 8 = 200 Mbit; 200 : 40 = <b>5 s</b>. Това е като задачите за път, скорост и време: <i>t</i> = <i>s</i> : <i>v</i>.</p>" },
      { type: "tip", html: "<p>Мобилните данни по договор са ограничени. Големите изтегляния (обновления, видеа) прави през Wi-Fi.</p>" }
    ],
    exercises: [
      C("С коя връзка безжичните слушалки се свързват с телефона?", ["Bluetooth", "мобилен интернет 5G", "оптичен кабел", "GPS"], 0, ["Разстоянието е много малко.", "Синият зъб."], "Bluetooth е безжична връзка за около 10 метра – точно колкото е нужно между телефона и ушите. GPS само определя мястото, а 5G свързва телефона с оператора."),
      N("Колко бита има в 1 байт?", 8, ["Един байт е група битове.", "2³."], "Всеки бит е 0 или 1. Байтът е група от 8 бита и може да запише 2<sup>8</sup> = 256 различни стойности – от 0 до 255."),
      N("Файл от 30 MB се изтегля при 60 Mbit/s. За колко секунди?", 4, ["30 MB = 240 Mbit.", "240 : 60."], "Скоростта е в мегабитове, а файлът – в мегабайтове. 1 байт = 8 бита, затова 30 MB = 30 · 8 = 240 Mbit. Времето е 240 : 60 = 4 s. Ако разделиш направо 30 на 60, смесваш две различни единици.", "s"),
      C("Какво означава 5G?", ["пето поколение мобилни мрежи", "5 гигабайта памет", "5 устройства в мрежата", "вид Wi-Fi рутер"], 0, ["G – generation.", "Преди него е 4G."], "G идва от английската дума generation – поколение. 5G идва след 4G и е по-бърза, а числото не показва нито памет, нито брой устройства.")
    ] });

  add({ id: "it.g9.gps",
    lesson: [
      { type: "text", html: "<p><b>Системите за глобално позициониране</b> определят мястото на приемника по сигнали от спътници. Всеки спътник изпраща точното си време и положение. Приемникът смята разстоянията до спътниците по времето, за което е пристигнал сигналът.</p><p>Системи: <b>GPS</b> (САЩ), <b>Galileo</b> (Европейски съюз), <b>ГЛОНАСС</b> (Русия), <b>BeiDou</b> (Китай). Телефоните често ползват няколко наведнъж.</p>" },
      { type: "example", html: "<p>За местоположение в пространството (и точен час) приемникът трябва да „вижда“ поне <b>4 спътника</b>.</p><p>Мястото се дава с <b>географска ширина и дължина</b>: 42,70° с.ш., 23,32° и.д. е в центъра на София.</p>" },
      { type: "tip", html: "<p>Приложенията виждат местоположението ти. Давай достъп само на тези, които наистина го ползват (карти, навигация). Снимките могат да пазят координатите на мястото, където са направени.</p>" }
    ],
    exercises: [
      N("От поне колко спътника се нуждае приемникът, за да определи мястото си в пространството?", 4, ["Три не стигат, защото трябва да се уточни и часът.", "Повече от три."], "Търсят се четири неизвестни: ширина, дължина, височина и точното време. За четири неизвестни трябват сигнали от поне 4 спътника."),
      C("Коя система за позициониране е на Европейския съюз?", ["Galileo", "GPS", "ГЛОНАСС", "BeiDou"], 0, ["Носи името на италиански учен.", "GPS е на САЩ."], "Системата е наречена на италианския астроном Галилео Галилей. GPS е на САЩ, ГЛОНАСС – на Русия, а BeiDou – на Китай."),
      C("Как приемникът смята разстоянието до спътника?", ["по времето, за което сигналът е пристигнал", "по цвета на сигнала", "по размера на спътника", "пита мобилния оператор"], 0, ["Сигналът се движи със скоростта на светлината.", "Разстояние = скорост · време."], "Спътникът изпраща и точния час на сигнала. Приемникът вижда колко време е пътувал сигналът и го умножава по скоростта на светлината: s = v · t."),
      C("Какво се записва с „42,70° с.ш., 23,32° и.д.“?", ["географски координати", "IP адрес", "скорост на връзката", "размер на файл"], 0, ["Ширина и дължина.", "Като в географията."], "„с.ш.“ е северна ширина, а „и.д.“ – източна дължина. Двете числа заедно дават една точка на Земята – тук тя е в центъра на София."),
      M("Как пазиш местоположението си?", ["давам достъп само на нужните приложения", "проверявам дали снимките пазят координати", "не споделям публично къде съм в момента", "публикувам адреса си"], [0, 1, 2], ["Адресът е личен.", "Другото пази."], "Ограниченият достъп, проверката на снимките и мълчанието къде си в момента пазят местоположението. Публикуваният адрес го издава."),
      T("Как се казва американската система за позициониране? (съкращение)", ["GPS", "ДжиПиЕс"], ["Global Positioning System.", "Три латински букви."], "Съкращението идва от Global Positioning System – система за глобално позициониране. Другите три системи са Galileo, ГЛОНАСС и BeiDou."),
      C("Коя система за позициониране е на Китай?", ["BeiDou", "GPS", "Galileo", "ГЛОНАСС"], 0, ["GPS е на САЩ, Galileo – на ЕС.", "ГЛОНАСС е на Русия."], "BeiDou е китайското име на седемте ярки звезди в Голямата мечка, по които хората открай време намират север. GPS е на САЩ, а Galileo – на ЕС."),
      C("Коя система е на Русия?", ["ГЛОНАСС", "Galileo", "BeiDou", "GPS"], 0, ["Името е на кирилица.", "Galileo е на ЕС."], "ГЛОНАСС е съкращение от руски думи: „глобална навигационна спътникова система“. BeiDou е на Китай, Galileo – на ЕС, GPS – на САЩ."),
      N("Сигналът от спътник пътува 0,07 s със скорост 300 000 km/s. Колко километра е разстоянието?", 21000, ["Разстояние = скорост · време.", "300 000 · 0,07."], "Разстояние = скорост · време: 300 000 · 0,07 = 21 000 km. Приемникът мери точно това време и така намира колко далеч е спътникът.", "km"),
      C("Какво може да издаде снимка, качена в мрежата?", ["координатите на мястото, където е направена", "паролата ти", "оценките ти", "нищо"], 0, ["Телефонът записва данни към снимката.", "Отвори подробностите на някоя снимка в телефона. Какво пише там?"], "Ако камерата има достъп до местоположението, телефонът записва координатите в самия файл. Така чужд човек може да разбере къде живееш или учиш.")
    ] });

  add({ id: "it.g9.networks",
    lesson: [
      { type: "text", html: "<p><b>Компютърна мрежа</b> са свързани устройства, които обменят данни.</p><ul><li><b>LAN</b> (локална) – в стая, дом, училище;</li><li><b>WAN</b> (глобална) – между градове и държави. Най-голямата е <b>интернет</b>.</li></ul>" },
      { type: "example", html: "<p>Устройства и преносни среди:</p><ul><li><b>комутатор</b> (switch) – свързва устройствата в локалната мрежа;</li><li><b>рутер</b> (маршрутизатор) – свързва различни мрежи, напр. домашната с интернет;</li><li><b>мрежова карта</b> – във всеки компютър;</li><li>среди: усукана двойка (UTP кабел), <b>оптичен кабел</b> (светлина – най-бърз), радиовълни (Wi-Fi).</li></ul>" },
      { type: "tip", html: "<p><b>Сървърът</b> предлага услуга (уеб страници, поща, файлове). <b>Клиентът</b> я ползва – напр. браузърът е клиент на уеб сървъра.</p>" }
    ],
    exercises: [
      C("Мрежата в компютърния кабинет е:", ["локална (LAN)", "глобална (WAN)", "спътникова", "мобилна"], 0, ["Малка територия.", "Local Area Network."], "Компютрите са в една стая, а мрежа в стая, дом или училище е локална (LAN). Глобалната мрежа (WAN) свързва градове и държави."),
      C("Кое устройство свързва домашната мрежа с интернет?", ["рутер", "мишка", "принтер", "монитор"], 0, ["Свързва различни мрежи.", "Маршрутизатор."], "Домашната мрежа и интернет са две различни мрежи. Рутерът е устройството, което ги свързва и насочва данните между тях."),
      C("По кой кабел данните се пренасят със светлина?", ["оптичен", "UTP (усукана двойка)", "захранващ", "USB"], 0, ["Стъклени влакна.", "Най-бърз."], "В оптичния кабел има тънки стъклени влакна, по които пътува светлина. В усуканата двойка (UTP) данните минават като електрически сигнали по медни жици."),
      C("Браузърът спрямо уеб сървъра е:", ["клиент", "сървър", "рутер", "комутатор"], 0, ["Той иска страницата.", "Ползва услугата."], "Браузърът иска страницата, а уеб сървърът я изпраща. Който ползва услугата, е клиент; който я предлага, е сървър."),
      C("Коя е най-голямата глобална мрежа?", ["интернет", "Bluetooth", "LAN на училището", "Wi-Fi у дома"], 0, ["Свързва целия свят.", "Мрежа от мрежи."], "Интернет свързва милиони по-малки мрежи по целия свят. Мрежата у дома и тази в училището са локални, а Bluetooth стига до около 10 метра."),
      M("Кои са мрежови устройства?", ["рутер", "комутатор", "мрежова карта", "клавиатура"], [0, 1, 2], ["Клавиатурата е входно устройство.", "Другите пренасят данни в мрежата."], "Рутерът, комутаторът и мрежовата карта пренасят данни между устройства. Клавиатурата само въвежда данни в един компютър."),
      C("Мрежа между клонове на банка в различни градове е:", ["глобална (WAN)", "локална (LAN)", "Bluetooth", "кабел за принтер"], 0, ["Свързва различни градове.", "Голямото разстояние значи WAN."], "Клоновете са в различни градове, а мрежа на такова разстояние е глобална (WAN). Локалната (LAN) стига до една сграда или училище."),
      C("Кое устройство свързва компютрите в един кабинет в локална мрежа?", ["комутатор (switch)", "модем", "принтер", "скенер"], 0, ["Рутерът свързва различни мрежи.", "Има много еднакви портове за кабели."], "Кабелите от всички компютри влизат в комутатора и той предава данните на точния компютър. Рутерът е за друго: той свързва различни мрежи."),
      C("По каква среда работи Wi-Fi?", ["радиовълни", "оптичен кабел", "усукана двойка", "звук"], 0, ["Wi-Fi е безжичен.", "Без кабел – чрез вълни."], "Рутерът и телефонът имат антени, които излъчват и приемат радиовълни. Затова кабел не е нужен, но дебелите стени отслабват сигнала."),
      C("Кой предлага услуга – уеб страници, поща, файлове?", ["сървърът", "клиентът", "мишката", "мониторът"], 0, ["Клиентът ползва услугата.", "Другият я предлага."], "Сървърът пази страниците, пощата и файловете и отговаря на заявки. Клиентът, например браузърът, само ги иска и ползва.")
    ] });

  add({ id: "it.g9.addresses", generator: "itIp",
    lesson: [
      { type: "text", html: "<p>Всяко устройство в мрежата има <b>IP адрес</b>. Адресът по IPv4 е от 4 числа от 0 до 255, разделени с точки: 192.168.1.15. Всяко число е 1 байт (8 бита) – общо 32 бита.</p><p>Новият стандарт <b>IPv6</b> има 128 бита и много повече адреси.</p>" },
      { type: "example", html: "<p>Хората помнят имена, а не числа. <b>DNS</b> (системата за имена на домейни) превръща името, напр. obr.education, в IP адрес.</p><p>Името се чете отдясно наляво: <b>.bg</b>, .eu, .com, .education са домейни от първо ниво.</p>" },
      { type: "tip", html: "<p>Защо числата са до 255? С 8 бита най-голямото число е 11111111<sub>2</sub> = 255.</p>" }
    ],
    exercises: [
      N("Колко бита има IPv4 адресът?", 32, ["4 числа по 1 байт.", "4 · 8."], "IPv4 адресът е от 4 числа, например 192.168.1.10. Всяко число е от 0 до 255 и заема 1 байт, тоест 8 бита: 4 · 8 = 32."),
      N("Кое е най-голямото число в IPv4 адрес?", 255, ["Всяко число е 8 бита.", "2⁸ − 1."], "Всяко от четирите числа е 1 байт, тоест 8 бита. С 8 бита най-голямото число е 2<sup>8</sup> − 1 = 255."),
      C("Какво прави DNS?", ["превръща име на домейн в IP адрес", "изтегля файлове", "пази паролите", "ускорява процесора"], 0, ["Като телефонен указател.", "Име → число."], "Компютрите се намират по IP адрес, а хората помнят имена. DNS работи като указател: по името, например obr.education, намира адреса."),
      C("Кой е домейнът от първо ниво в адреса www.example.bg?", [".bg", "www", "example", ".example.bg"], 0, ["Чети отдясно наляво.", "Последната част."], "Името се чете отдясно наляво. Последната част, .bg, е домейнът от първо ниво – тук на България; example е второто ниво, а www е отпред.")
    ] });

  add({ id: "it.g9.security",
    lesson: [
      { type: "text", html: "<p><b>Фишинг</b> е измама: писмо или съобщение, което се представя за банка, куриер или познат и иска парола, код или плащане. Белези: спешност („до 24 часа“), странен адрес на подателя, връзка към сходен, но различен сайт, грешки в текста.</p>" },
      { type: "example", html: "<p>Средства за защита в мрежата:</p><ul><li><b>антивирусна програма</b> – открива зловреден софтуер;</li><li><b>защитна стена</b> (firewall) – пропуска само разрешените връзки;</li><li><b>HTTPS</b> – шифрована връзка със сайта;</li><li><b>актуализации</b> и <b>резервни копия</b>.</li></ul>" },
      { type: "tip", html: "<p>Закони: личните данни пази Законът за защита на личните данни (и Общият регламент на ЕС – GDPR); компютърните престъпления са в Наказателния кодекс; програмите и данните пази Законът за авторското право и сродните му права. Ако някой те тормози онлайн, кажи на възрастен и запази доказателства.</p>" }
    ],
    exercises: [
      C("Получаваш писмо „Профилът ви ще бъде спрян до 24 часа! Въведете паролата тук.“ Какво е това?", ["вероятно фишинг", "нормално писмо", "актуализация", "реклама на банка"], 0, ["Спешност и искане за парола.", "Истинските услуги не искат паролата ти по пощата."], "Писмото те плаши с кратък срок и иска парола – два типични белега на измама. Истинските услуги не искат паролата ти с писмо."),
      C("Какво прави защитната стена (firewall)?", ["пропуска само разрешените мрежови връзки", "почиства екрана", "ускорява интернета", "прави резервно копие на важните ти файлове"], 0, ["Стена между компютъра и мрежата.", "Пази като портиер на входа."], "Защитната стена проверява всяка връзка между компютъра и мрежата. Разрешените минават, останалите спира – като портиер на входа."),
      C("Кой адрес е подозрителен за сайт на банка „Примерна банка“ (primernabanka.bg)?", ["primerna-banka-login.xyz", "primernabanka.bg", "www.primernabanka.bg", "https://primernabanka.bg"], 0, ["Сравни имената внимателно.", "Сходно, но различно име и домейн."], "Истинският домейн е primernabanka.bg, с „www.“ или „https://“ отпред. Тук и името е друго (с тирета и „login“), и окончанието е .xyz вместо .bg. Такъв адрес може да регистрира всеки."),
      M("Кои са белези на фишинг?", ["спешност и заплахи", "искане на парола или код", "странен адрес на подателя", "писмо от учителя с домашното, което очакваш"], [0, 1, 2], ["Очакваното писмо от познат е нормално.", "Другите са тревожни знаци."], "Измамникът те кара да бързаш, иска тайна информация и пише от чужд адрес. Писмо от учителя, което очакваш, няма нито един от тези белези."),
      C("Кой закон пази личните данни в България?", ["Законът за защита на личните данни", "Законът за движението по пътищата", "Кодексът на труда", "Законът за туризма"], 0, ["Името му казва всичко.", "Заедно с GDPR на ЕС."], "Името на закона казва какво пази. Заедно с него важи и Общият регламент на ЕС – GDPR. Кодексът на труда е за работата, а не за данните."),
      C("Какво правиш, ако някой те тормози онлайн?", ["казвам на възрастен и пазя доказателства", "отвръщам със същото", "трия всичко", "не казвам на никого и чакам да му омръзне"], 0, ["Не си сам.", "Какво ще покажеш, когато потърсиш помощ?"], "Запазените съобщения и снимки на екрана доказват какво е станало, а възрастен може да го спре. Ако изтриеш всичко, губиш доказателствата."),
      C("Какво прави HTTPS?", ["шифрова връзката между браузъра и сайта", "трие вирусите от сайта, преди да го отвориш", "прави паролата по-дълга", "ускорява интернет"], 0, ["S е от secure – сигурен.", "Друг в същата мрежа не може да прочете паролата ти."], "S идва от secure – сигурен. Данните пътуват шифровани и чужд човек в мрежата не може да ги прочете. Това не значи, че самият сайт е честен."),
      C("Какво е фишинг?", ["измамно съобщение, което иска парола", "програма, която пази паролите ти на сигурно", "мрежов кабел", "игра"], 0, ["Думата идва от „риболов“.", "Измамникът „лови“ пароли."], "Измамникът се представя за банка, куриер или познат и те кара сам да дадеш паролата си. Програмата, която пази пароли, е мениджър на пароли – тя ти помага, а не те мами."),
      C("В кой закон са компютърните престъпления?", ["Наказателния кодекс", "Закона за движението по пътищата", "Кодекса на труда", "Закона за горите"], 0, ["Престъпленията са в един общ закон.", "Той казва и какво следва при кражба."], "Наказателният кодекс казва кои деяния са престъпления и какво е наказанието. Влизането в чужд профил или пускането на вирус също са там."),
      M("Кои средства пазят компютъра в мрежата?", ["антивирус", "защитна стена", "актуализации", "една и съща парола навсякъде"], [0, 1, 2], ["Едно от нещата е лош навик.", "Една парола навсякъде е риск."], "Антивирусът открива зловреден софтуер, стената спира чужди връзки, а актуализациите поправят слаби места. С една парола навсякъде една кражба отваря всичко.")
    ] });

  add({ id: "it.g9.eid",
    lesson: [
      { type: "text", html: "<p><b>Двуфакторното удостоверяване</b> иска две различни доказателства, че си ти:</p><ul><li>нещо, което <b>знаеш</b> (парола, ПИН);</li><li>нещо, което <b>имаш</b> (телефон с код, ключ);</li><li>нещо, което <b>си</b> (пръстов отпечатък, лице).</li></ul><p>Дори паролата да изтече, без втория фактор никой не влиза.</p>" },
      { type: "example", html: "<p><b>Квалифицираният електронен подпис</b> (КЕП) идентифицира човека в интернет и има силата на саморъчен подпис. С него възрастните подават документи до държавата онлайн. Уредено е в Закона за електронния документ и електронните удостоверителни услуги.</p>" },
      { type: "tip", html: "<p>Държавни институции и неправителствени организации дават информация и услуги онлайн: справки, заявления, записване. Ползвай само официалните им сайтове.</p>" }
    ],
    exercises: [
      C("Парола + код по SMS е пример за:", ["двуфакторно удостоверяване", "само парола", "фишинг", "биометрично удостоверяване"], 0, ["Две различни неща.", "Знаеш + имаш."], "Паролата е нещо, което знаеш, а телефонът с кода – нещо, което имаш. Два фактора от различен вид правят удостоверяването двуфакторно."),
      C("Пръстовият отпечатък е фактор от вида:", ["нещо, което си", "нещо, което знаеш", "нещо, което имаш", "не е фактор"], 0, ["Част от тялото.", "Биометрия."], "Отпечатъкът е част от тялото ти: не го помниш като парола и не го носиш като ключ. Такова удостоверяване се нарича биометрично."),
      C("Каква сила има квалифицираният електронен подпис?", ["на саморъчен подпис", "никаква", "на обикновен имейл без подпис", "на парола за Wi-Fi"], 0, ["Ползва се за официални документи.", "Важи и при договори, и пред държавата."], "Законът приравнява този подпис на подписа с ръка, защото той сигурно показва кой подписва. Затова с него се подават документи до държавата онлайн."),
      N("Колко различни фактора има двуфакторното удостоверяване?", 2, ["„Дву-“.", "Например парола и код."], "„Дву-“ значи две доказателства, и то от различен вид – например парола (знаеш я) и телефон с код (имаш го). Две пароли са пак един вид фактор."),
      C("Някой ти пише: „Кажи ми кода, който току-що получи по SMS.“ Какво правиш?", ["не го казвам на никого", "казвам го, ако пише, че е от банката", "публикувам го", "пращам и паролата"], 0, ["Кодът е вторият фактор.", "С него влизат в профила ти."], "Кодът от SMS е вторият фактор. Който го поиска, често вече има паролата ти и му трябва само той. Истинската банка не иска този код."),
      M("Кои са фактори „нещо, което имаш“?", ["телефон с приложение за кодове", "физически ключ за сигурност", "банкова карта", "паролата ми"], [0, 1, 2], ["Паролата я знаеш.", "Другото е предмет."], "Картата, телефонът и физическият ключ са предмети – можеш да ги държиш в ръка или да ги загубиш. Паролата е в главата ти, тя е „нещо, което знаеш“."),
      C("ПИН кодът е фактор от вида:", ["нещо, което знаеш", "нещо, което имаш", "нещо, което си", "не е фактор"], 0, ["ПИН-ът е в главата ти.", "Помниш го."], "ПИН кодът се помни, както и паролата. Картата, с която го въвеждаш, е другият фактор – нещо, което имаш."),
      C("Разпознаването на лице е фактор от вида:", ["нещо, което си", "нещо, което знаеш", "нещо, което имаш", "не е фактор"], 0, ["Лицето е част от теб.", "Това е биометрия."], "Камерата сравнява чертите на лицето ти, а те са част от теб. Нито ги помниш като парола, нито ги носиш като ключ или карта."),
      C("Кой закон урежда електронния подпис?", ["Законът за електронния документ и електронните удостоверителни услуги", "Законът за електронната търговия", "Кодексът на труда", "Законът за електронните съобщения"], 0, ["С него подписваш нещо, което не е на хартия.", "Какво всъщност подписваш?"], "С електронния подпис се подписва електронен документ, затова двете са в един закон. Законът за електронната търговия е за продажбите в интернет."),
      C("Паролата ти е изтекла, но имаш двуфакторна защита. Какво става?", ["без втория фактор никой не влиза", "всеки, който знае паролата, влиза веднага", "профилът се трие сам", "паролата става по-дълга"], 0, ["Трябват два различни фактора.", "Паролата е само единият."], "Паролата е само единият фактор. На крадеца му липсва другият, например кодът от телефона ти. Все пак смени паролата веднага.")
    ] });

  add({ id: "it.g9.payments",
    lesson: [
      { type: "text", html: "<p><b>Електронно разплащане</b>: с карта в онлайн магазин, по банков път, с телефон или часовник, чрез платежни услуги. Удобно е, но крие рискове.</p>" },
      { type: "example", html: "<p>Безопасно плащане:</p><ul><li>сайтът е с <b>HTTPS</b> и е познат магазин с адрес и контакти;</li><li>плащането се потвърждава с код или приложение на банката;</li><li>ПИН и код от банката <b>никога</b> не се казват на никого;</li><li>от 14 до 18 години сам плащаш само дребни всекидневни неща; за голяма покупка трябва съгласие на родител.</li></ul>" },
      { type: "tip", html: "<p>Опасности: фалшиви магазини с „твърде ниски“ цени, фалшиви SMS за „неплатена пратка“, кражба на данни от карта. При съмнение – спри и попитай възрастен.</p>" }
    ],
    exercises: [
      C("Маратонки за 300 € се продават на непознат сайт за 15 €. Какво е най-вероятно?", ["измама", "голяма отстъпка", "грешка в моя полза", "подарък"], 0, ["Твърде добро, за да е вярно.", "Фалшиви магазини."], "15 € е двайсет пъти по-малко от 300 €. Никой магазин не продава така на загуба, а непознатият сайт е още един тревожен знак."),
      C("Банката ти „звъни“ и иска ПИН кода. Какво правиш?", ["затварям – банката не иска ПИН", "казвам го", "пращам го по SMS", "казвам половината"], 0, ["ПИН не се казва на никого.", "Истинската банка не го иска."], "С ПИН кода се теглят пари, затова банката никога не го иска по телефона. Който го иска, е измамник. Затвори и се обади на номера от картата."),
      M("Кои са признаци на сигурен онлайн магазин?", ["HTTPS", "адрес и контакти", "потвърждение на плащането от банката", "искане да платиш на непознат по телефона"], [0, 1, 2], ["Плащане на непознат е риск.", "Другите са добри знаци."], "Адресът показва кой продава, банката проверява, че плащаш ти, а HTTPS шифрова връзката. Ако платиш на непознат по телефона, нищо не те пази."),
      C("SMS: „Пратката ви чака. Платете 1 € такса на този линк.“ Не чакаш пратка. Какво е това?", ["вероятна измама", "известие от куриер", "реклама", "грешка"], 0, ["Не чакаш нищо.", "Линк за плащане от непознат."], "Не чакаш пратка, а те карат да платиш през линк. Таксата е малка нарочно: измамникът иска данните на картата ти, а не едното евро."),
      N("Купуваш 3 книги по 12 € и доставка 4 €. Колко ще платиш общо?", 40, ["3 · 12 = 36.", "Добави доставката."], "Книгите струват 3 · 12 = 36 €. Доставката се плаща веднъж за цялата поръчка, а не за всяка книга: 36 + 4 = 40 €.", "€"),
      C("На 15 г. си и искаш да направиш голяма покупка онлайн, например телефон. Чие съгласие трябва?", ["родител", "никой", "приятел", "продавачът"], 0, ["Още не си пълнолетен.", "Кой отговаря за теб пред закона?"], "От 14 до 18 г. сам плащаш дребните неща за всекидневието. Сам решаваш и за парите, които си заработил. За голяма покупка трябва съгласие на родител."),
      N("Купуваш 2 тетрадки по 3,50 € и химикалка за 2 €. Колко плащаш?", 9, ["Първо 2 · 3,50.", "7 + 2."], "2 · 3,50 + 2 = 9 €.", "€"),
      C("Кое е признак на фалшив магазин?", ["няма адрес и контакти", "има HTTPS", "плащането се потвърждава от банката", "има ясни условия за връщане"], 0, ["Истинският магазин казва кой е.", "Кое липсва при измамника?"], "Истинският магазин казва кой е и къде да го намериш, ако има проблем. HTTPS, потвърждение от банката и условия за връщане са добри знаци."),
      C("Как се потвърждава безопасно онлайн плащане?", ["с код или приложение на банката", "като кажеш ПИН на продавача", "като пратиш снимка на картата", "без потвърждение"], 0, ["Банката проверява, че си ти.", "ПИН-ът не се казва на никого."], "Кодът или приложението показват на банката, че плаща собственикът на картата. ПИН кодът и снимката на картата не се дават на никого."),
      C("Платил си на съмнителен сайт и се притесняваш. Какво правиш?", ["казвам на възрастен и се свързваме с банката", "чакам", "плащам още", "трия историята"], 0, ["Банката може да спре картата.", "Не оставай сам с проблема."], "Банката може да блокира картата и да спре следващи тегления, затова времето е важно. Ако чакаш или триеш историята, измамникът печели време.")
    ] });

  add({ id: "it.g9.templates",
    lesson: [
      { type: "text", html: "<p><b>Шаблонът</b> е готов документ с оформление, в който се попълва само съдържанието (покана, грамота, CV).</p><p><b>Циркулярното писмо</b> (сливане на поща) прави много лични писма от един шаблон и списък: в писмото стоят <b>полета</b>, напр. «Име», «Клас», които се попълват от таблицата.</p>" },
      { type: "example", html: "<p>Шаблон: „Скъпа/и «Име», каним те на тържеството на «Клас» клас.“</p><p>Списък с 24 реда → 24 писма, всяко с името и класа на един ученик.</p>" },
      { type: "tip", html: "<p>Първият ред на таблицата съдържа имената на полетата (Име, Клас). Провери данните, преди да слееш – грешка в таблицата става грешка в писмото.</p>" }
    ],
    exercises: [
      N("Списъкът има заглавен ред и 30 реда с ученици. Колко писма ще се получат?", 30, ["Заглавният ред не е писмо.", "По едно писмо за всеки ученик."], "Всеки ред с ученик дава едно писмо, значи 30. Заглавният ред не се брои, защото съдържа само имената на полетата."),
      C("Какво е «Име» в циркулярното писмо?", ["поле, което се попълва от таблицата", "грешка", "заглавие", "картинка"], 0, ["Заменя се при сливането.", "Връзка към колона."], "При сливането на мястото на «Име» влиза стойността от колоната „Име“ – във всяко писмо от следващия ред на таблицата."),
      C("Какво съдържа първият ред на списъка?", ["имената на полетата", "първото писмо", "подписа", "датата на печат"], 0, ["Име, Клас, …", "Заглавен ред."], "По първия ред програмата разбира коя колона за кое поле е: Име, Клас. Данните за писмата започват от следващия ред."),
      C("В таблицата има „Иванн“ вместо „Иван“. Какво ще стане?", ["писмото ще е с „Иванн“", "програмата ще поправи сама", "писмото няма да се създаде", "всички писма ще са грешни"], 0, ["Сливането копира данните точно.", "Грешката отива в едно писмо."], "Сливането копира данните такива, каквито са, и не проверява правописа. Грешката е в един ред, затова е само в едно писмо."),
      C("Кое е добър пример за шаблон?", ["покана с място за име и дата", "снимка от екскурзия", "песен", "парола"], 0, ["Шаблонът се попълва многократно.", "Еднакво оформление, различно съдържание."], "Оформлението на поканата остава същото, а името и датата се сменят всеки път. Снимката и песента са готови – в тях няма какво да се попълва."),
      M("Какво е нужно за циркулярни писма?", ["основен документ с полета", "таблица с данни", "сливане", "микрофон"], [0, 1, 2], ["Микрофонът не е нужен.", "Документ + данни + сливане."], "Документът казва какво да пише, таблицата – на кого, а сливането ги събира. Микрофонът е за звук и тук няма работа."),
      N("Три класа по 25 ученици получават покана чрез сливане на поща. Колко писма ще се получат?", 75, ["Едно писмо за всеки ученик.", "3 · 25."], "При сливането на поща шаблонът е един, но за всеки ред от списъка се прави отделно писмо. В списъка има 3 · 25 = 75 ученици, значи и писмата са 75."),
      C("Как се казва сливането на шаблон със списък от данни?", ["циркулярно писмо", "презентация", "архив", "диаграма"], 0, ["Прави много лични писма от един шаблон.", "Казва се и „сливане на поща“."], "От един шаблон и един списък излизат много лични писма, всяко с данните от своя ред. Архивът само събира и смалява файлове."),
      C("Кое е поле в шаблона?", ["«Клас»", "„Скъпи“", "подписът на директора", "логото на училището"], 0, ["Полето се попълва от таблицата.", "То е в двойни ъглови скоби."], "Ъгловите скоби « » показват мястото, където влиза стойност от таблицата. „Скъпи“, логото и подписът остават еднакви във всички писма."),
      C("На първия ред, вместо Име и Клас, стоят данните на Ани от 9 а. Какво ще стане с писмата?", ["Ани няма да получи писмо", "всички писма ще са за Ани", "нищо, програмата ще се досети", "писмата ще се отпечатат два пъти"], 0, ["За какво програмата ползва първия ред?", "Писмата се правят от втория ред нататък."], "Програмата взема първия ред за имена на полета, а не за данни. Затова Ани изпада, а полетата „Име“ и „Клас“ липсват в списъка.")
    ] });

  add({ id: "it.g9.sheet-logic", generator: "itCountIf",
    lesson: [
      { type: "text", html: "<p>Функции с условие (в българската версия аргументите се делят с „;“):</p><ul><li><code>=COUNTIF(B2:B7;\"&gt;=5\")</code> – брои клетките, които отговарят на условието;</li><li><code>=SUMIF(B2:B7;\"&gt;4\")</code> – събира само тези клетки;</li><li><code>=IF(B2&gt;=50;\"да\";\"не\")</code> – показва едно или друго според условието.</li></ul>" },
      { type: "example", html: "<p>B2:B7 = 6, 4, 5, 3, 6, 5. <code>=COUNTIF(B2:B7;\"&gt;=5\")</code> = 4 (6, 5, 6, 5). <code>=SUMIF(B2:B7;\"&gt;5\")</code> = 12 (6 + 6).</p>" },
      { type: "tip", html: "<p><b>Филтърът</b> скрива редовете, които не отговарят на условието. Той не ги трие – като махнеш филтъра, те се показват отново.</p>" }
    ],
    exercises: [
      N("A1:A5 = 2, 7, 9, 4, 7. Какво показва =COUNTIF(A1:A5;7)?", 2, ["Брои клетките, равни на 7.", "Колко пъти се среща 7?"], "COUNTIF брои клетките, които отговарят на условието, а не ги събира. Сред 2, 7, 9, 4, 7 числото 7 стои в две клетки – A2 и A5. Сборът 14 би дала функцията SUMIF."),
      N("A1:A5 = 2, 7, 9, 4, 7. Какво показва =SUMIF(A1:A5;\"&lt;5\")?", 6, ["Числата под 5 са 2 и 4.", "Събери ги."], "SUMIF събира само числата, които отговарят на условието „по-малко от 5“. Това са 2 и 4: 2 + 4 = 6. Ако търсиш колко са тези числа, функцията е COUNTIF и резултатът е 2."),
      C("Какво става с редовете, които филтърът скрива?", ["остават в таблицата", "изтриват се", "отиват в кошчето", "сортират се"], 0, ["Филтърът само скрива.", "Махни филтъра и ще ги видиш."], "Филтърът само скрива редовете, които не отговарят на условието. Махнеш ли го, те се показват отново с всичките си данни."),
      C("A2 = 3. Какво показва =IF(A2&gt;5;\"много\";\"малко\")?", ["малко", "много", "3", "FALSE"], 0, ["3 &gt; 5 е невярно.", "Тогава е третият аргумент."], "Проверяваме условието: 3 &gt; 5 е невярно. Тогава IF показва третия аргумент, „малко“. Ако A2 беше 6, щеше да покаже „много“.")
    ] });

  /* =================== 10. КЛАС =================== */
  add({ id: "it.g10.misinformation",
    lesson: [
      { type: "text", html: "<ul><li><b>Погрешна информация</b> – невярна, но разпространена без умисъл (човек е сбъркал).</li><li><b>Дезинформация</b> – невярна и разпространена <b>умишлено</b>, за да заблуди, да навреди или да спечели някой.</li></ul>" },
      { type: "example", html: "<p>Как проверяваш:</p><ol><li><b>Кой</b> е източникът? Има ли автор, контакти, история?</li><li><b>Кога</b> е публикувано? Старите новини често се пускат като нови.</li><li>Пишат ли същото <b>други надеждни</b> източници?</li><li>Снимката от същото събитие ли е? Обратното търсене на изображения показва къде се е появявала по-рано.</li></ol>" },
      { type: "tip", html: "<p>Силните чувства (гняв, страх) карат хората да споделят, без да проверят. Спри за минута преди да споделиш.</p>" }
    ],
    exercises: [
      C("Някой сбъркал датата на концерт и споделил поста. Това е:", ["погрешна информация", "дезинформация", "реклама", "deepfake"], 0, ["Няма умисъл.", "Просто грешка."], "Датата е сбъркана без умисъл – човекът сам е вярвал в нея. Ако знаеше, че е невярна, и нарочно я споделеше, щеше да е дезинформация."),
      C("Сайт нарочно публикува измислена новина, за да привлече гласове. Това е:", ["дезинформация", "погрешна информация", "мнение", "реклама"], 0, ["Има умисъл.", "Цел да заблуди."], "Две неща правят новината дезинформация: тя е измислена и е пусната нарочно, с цел – да спечели гласове. При погрешната информация няма умисъл."),
      C("Как проверяваш дали снимката не е от друго, по-старо събитие?", ["с обратно търсене на изображения", "по броя на харесванията и коментарите", "по цвета", "по размера на файла"], 0, ["Търсиш по самата снимка.", "Показва къде се е появявала."], "Качваш снимката в търсачка и виждаш къде и кога се е появявала. Ако я има отпреди години, не е от новото събитие. Харесванията не доказват нищо."),
      M("Какво проверяваш при съмнителна новина?", ["източника и автора", "датата", "дали надеждни медии пишат същото", "колко пъти е споделена"], [0, 1, 2], ["Много споделяния не значат истина.", "Другото е важно."], "Автор, дата и други надеждни медии могат да се проверят и показват откъде идва новината. Броят споделяния показва само колко е популярна, а фалшивите новини често се споделят много."),
      C("Защо дезинформацията често предизвиква гняв или страх?", ["за да я споделяме, без да мислим", "по случайност", "защото е вярна", "за да е по-кратка и по-лесна за четене"], 0, ["Силните чувства пречат на проверката.", "Целта е бързо разпространение."], "Ядосаният или уплашен човек бърза да предупреди другите и пропуска проверката. Така лъжата се разпространява сама, а авторът ѝ печели."),
      T("Как се казва умишлено разпространената невярна информация? (една дума)", ["дезинформация"], ["Започва с „дез“.", "Обратното на „по грешка“."], "Разликата е в умисъла. Дезинформацията се пуска, за да заблуди или навреди; погрешната информация е невярна, но споделена по грешка."),
      C("Стара снимка от наводнение е пусната като новина от днес. Какъв е проблемът?", ["подвеждаща дата", "снимката е черно-бяла", "няма проблем, щом снимката е истинска", "снимката е голяма"], 0, ["Старите новини се пускат като нови.", "Провери кога е направена."], "Снимката може да е истинска, но показва старо събитие, а е представена като днешна. Така заблуждава, без да е подправена. Обратното търсене на изображения показва кога се е появила по-рано."),
      C("Кое е добър въпрос към съмнителна новина?", ["Кой е източникът?", "Колко е цветна?", "Колко харесвания има?", "Колко е дълга?"], 0, ["Харесванията не доказват истина.", "Важно е откъде идва."], "Ако знаеш кой пише, можеш да провериш дали разбира от темата и дали има интерес да те подведе. Цветът, дължината и харесванията не казват нищо за верността."),
      C("Новина те кара да се ядосаш силно. Какво е разумно?", ["спирам и проверявам, преди да споделя", "споделям веднага, за да предупредя всички", "пиша гневен коментар", "пращам на всички"], 0, ["Силните чувства пречат на мисленето.", "Спри за минута."], "Силният гняв е сигнал, че новината може да е направена точно за това. Една минута стига да видиш кой е авторът и дали други медии пишат същото."),
      M("Кои са надеждни признаци за сайт с новини?", ["посочен автор", "контакти и история", "дата на публикуване", "много удивителни в заглавието"], [0, 1, 2], ["Едно от нещата е признак за примамка.", "Удивителните са белег на clickbait."], "Авторът, контактите и датата позволяват проверка: кой пише, кой отговаря и кога е станало. Многото удивителни търсят чувства, а не доверие.")
    ] });

  add({ id: "it.g10.clickbait-deepfake",
    lesson: [
      { type: "text", html: "<p><b>Примамващо заглавие</b> (clickbait) иска да кликнеш, а не да те информира. Белези: „Няма да повярвате…“, „Шокиращо!“, много удивителни, скрит отговор, заглавие, което не отговаря на текста.</p>" },
      { type: "example", html: "<p><b>Дълбокият фалшификат</b> (deepfake) е видео, снимка или глас, създадени с ИИ. Възможни белези: неестествено мигане, устни, които не съвпадат с думите, размазани краища на лицето, странни ръце и пръсти, светлина и сенки, които не пасват, монотонен глас.</p>" },
      { type: "tip", html: "<p>Новите фалшификати често нямат видими белези. Затова най-важното е <b>източникът</b>: къде е публикувано първо и потвърждават ли го надеждни медии.</p>" }
    ],
    exercises: [
      C("Кое заглавие е clickbait?", ["„Няма да повярвате какво направи тя!!!“", "„Общината ремонтира моста на реката до 30 юни“", "„Училищата започват на 15 септември“", "„Утре ще вали в Западна България“"], 0, ["Скрива информацията.", "Иска само клик."], "Заглавието крие какво се е случило и коя е „тя“, за да кликнеш от любопитство. Другите три казват направо какво, къде или кога."),
      M("Кои са възможни белези на deepfake видео?", ["устните не съвпадат с думите", "неестествено мигане", "размазани краища на лицето", "видеото е в хоризонтален формат"], [0, 1, 2], ["Форматът не е белег.", "Другите са."], "Компютърът трудно напасва устните, мигането и краищата на лицето във всеки кадър. Форматът зависи само от това как е държана камерата."),
      C("Видео с известен човек изглежда напълно истинско, но казва нещо шокиращо. Какво правиш?", ["проверявам източника и надеждни медии", "споделям веднага, за да видят и другите", "вярвам, щом няма белези", "пиша гневен коментар"], 0, ["Новите фалшификати често нямат видими белези.", "Кой го е публикувал пръв?"], "Новите фалшификати често нямат видими белези, затова „изглежда истинско“ не е доказателство. Ако думите са верни, ще ги има и в надеждни медии."),
      C("Каква е целта на clickbait заглавието?", ["да те накара да кликнеш", "да те информира точно и ясно", "да е кратко", "да пази данните ти"], 0, ["Click + bait (примамка).", "Кликовете носят пари от реклама."], "Bait значи примамка. Сайтът печели от реклами при всяко отваряне, затова му трябва кликът ти, а не да научиш нещо."),
      C("Чий глас може да се фалшифицира с ИИ?", ["на всеки, чийто запис е достъпен", "само на известни актьори и певци", "ничий", "само на роботи"], 0, ["Достатъчни са кратки записи.", "Хората качват гласа си във видеа и съобщения."], "ИИ се учи да имитира глас от запис, а много хора качват видеа и гласови съобщения. Затова при странно обаждане от „близък“ му звънни сам."),
      C("Обаждане „от брат ти“ с неговия глас иска спешно пари. Какво правиш?", ["затварям и му звъня сам на неговия номер", "превеждам веднага, защото познавам гласа", "давам данните на картата", "пращам код от SMS"], 0, ["Гласът може да е фалшив.", "Провери по друг канал."], "Гласът може да е копиран с изкуствен интелект, затова не е доказателство. Като затвориш и сам набереш познатия номер, говориш с истинския си брат. Измамникът разчита да бързаш."),
      C("Кое заглавие е информативно, а не примамващо?", ["„Общината ремонтира три училища през лятото“", "„Шокиращо! Не повярвахме на очите си!“", "„Няма да познаете какво стана!!!“", "„Тази тайна ще промени живота ви!“"], 0, ["Информативното заглавие казва какво се е случило.", "Не крие отговора."], "„Общината ремонтира три училища през лятото“ ясно казва новината."),
      C("Какво е най-важно при проверка на нов, добре направен deepfake?", ["източникът и надеждните медии", "броят харесвания", "дали е цветно", "дължината на видеото и качеството на звука"], 0, ["Новите фалшификати често нямат видими белези.", "Провери кой го е публикувал първи."], "Добрият фалшификат няма грешки в образа, звука или цвета. Остава да провериш кой го е пуснал пръв и дали надеждни медии го потвърждават."),
      C("Заглавието казва едно, а текстът – друго. Какво е това?", ["белег на clickbait", "добра журналистика", "грешка в шрифта", "реклама на храна"], 0, ["Заглавието иска само клик.", "То не отговаря на текста."], "Заглавието обещава нещо, което текстът не дава. Целта е да отвориш страницата, а в добрата журналистика заглавието предава главното от текста."),
      M("Кои са възможни белези на фалшив запис на глас?", ["монотонен глас", "странни паузи", "иска спешно пари", "говори познат човек на живо пред теб"], [0, 1, 2], ["Едно от нещата не е запис.", "Разговорът на живо не е фалшификат."], "Монотонният глас, странните паузи и спешната молба за пари са тревожни белези.")
    ] });

  add({ id: "it.g10.cloud",
    lesson: [
      { type: "text", html: "<p><b>Облачните услуги</b> пазят файлове и пускат програми на сървъри в интернет. Предимства: достъп от всяко устройство, <b>синхронизация</b>, съвместна работа върху един документ, резервно копие.</p>" },
      { type: "example", html: "<p>Споделяне с права:</p><ul><li><b>преглед</b> – само четене;</li><li><b>коментиране</b> – бележки без промяна на текста;</li><li><b>редактиране</b> – пълна промяна.</li></ul><p>„Всеки с връзката“ значи всеки, до когото тя стигне. За лични файлове споделяй само с конкретни хора.</p>" },
      { type: "tip", html: "<p>Рискове: нужен е интернет; данните са при доставчика; слаба парола отключва всичко. Пази профила с двуфакторна защита.</p>" }
    ],
    exercises: [
      C("Искаш съучениците да четат, но да не променят доклада. Кое право даваш?", ["преглед", "редактиране", "собственик", "изтриване"], 0, ["Само четене.", "Без промени."], "Правото „преглед“ е само за четене. С „редактиране“ съучениците ще могат да сменят текста, а собственикът решава и кой има достъп."),
      N("Облакът има 15 GB свободно място. Снимка е 3 MB. Колко снимки се побират? (1 GB = 1000 MB)", 5000, ["15 GB = 15 000 MB.", "15 000 : 3."], "Първо изравни единиците: 15 GB = 15 · 1000 = 15 000 MB. После раздели мястото на размера на една снимка: 15 000 : 3 = 5000."),
      C("Какво е синхронизация?", ["една и съща версия на файла на всички устройства", "изтриване на файлове", "печат", "компресиране"], 0, ["Промяна на телефона се вижда на компютъра.", "Като часовници, които показват еднакво."], "Промяната на едно устройство се изпраща в облака и оттам стига до другите. Затова пишеш на компютъра, а на телефона виждаш същия текст."),
      C("Какво значи „Всеки с връзката може да редактира“?", ["всеки, който получи връзката, може да променя файла", "само аз", "никой", "само учителят"], 0, ["Връзката може да се препраща.", "Няма проверка кой е."], "Връзката не проверява кой я отваря, а може да се препрати на всекиго. За лични файлове дай достъп само на конкретни хора."),
      M("Кои са предимства на облака?", ["достъп от всяко устройство", "съвместна работа", "резервно копие", "работи без интернет винаги"], [0, 1, 2], ["Облакът иска интернет.", "Другите са предимства."], "Файлът е на сървър в интернет, затова го отваряш отвсякъде, работите заедно и имаш копие. По същата причина обаче без интернет достъпът е ограничен."),
      N("Трима души редактират общ документ. Всеки пише по 4 страници, а уводът е 2 страници. Колко страници е документът?", 14, ["3 · 4 = 12.", "Добави увода."], "Тримата пишат общо 3 · 4 = 12 страници. Уводът е един за целия документ, затова се добавя само веднъж: 12 + 2 = 14."),
      N("Облакът има 2 GB свободно. Видео е 400 MB. Колко видеа се побират? (1 GB = 1000 MB)", 5, ["2 GB = 2000 MB.", "2000 : 400."], "Мястото и видеото трябва да са в една и съща единица: 2 GB = 2000 MB. В тях 400 MB се побират 2000 : 400 = 5 пъти."),
      C("Искаш съучениците да пишат бележки, но да не променят текста. Кое право даваш?", ["коментиране", "редактиране", "преглед", "собственост"], 0, ["Бележки без промяна на текста.", "Това е средното право."], "Това право е между другите две: повече от „преглед“, при който само се чете, и по-малко от „редактиране“, при което се сменя и текстът."),
      C("Кое е риск при облачните услуги?", ["слаба парола отключва всички файлове", "достъп от всяко устройство", "съвместна работа", "резервно копие"], 0, ["Другите са предимства.", "Кое може да навреди?"], "Всички файлове са зад една парола и се отварят от всяко място с интернет. Който я познае, стига до всичко. Общата работа, копието и достъпът от много устройства са предимства."),
      C("Как пазиш облачния си профил най-добре?", ["двуфакторна защита", "кратка парола", "една парола за всичко", "споделена парола"], 0, ["Една парола не е достатъчна.", "Дори паролата да изтече, профилът е защитен."], "Ако някой научи паролата ти, пак му трябва вторият фактор, например код от телефона. Кратка, обща или споделена парола се разкрива лесно.")
    ] });

  add({ id: "it.g10.wellbeing",
    lesson: [
      { type: "text", html: "<p><b>Здраве</b>: правилна стойка, екран на нивото на очите, почивки. Правило <b>20-20-20</b>: на всеки 20 минути гледай на около 6 метра (20 фута) за 20 секунди. Без екрани поне час преди сън – светлината и съдържанието пречат на заспиването.</p>" },
      { type: "example", html: "<p><b>Природа</b>: старите устройства са <b>електронни отпадъци</b> – съдържат ценни и вредни вещества. Предават се в пунктове за събиране, не в кофата за боклук. Центровете за данни ползват много електроенергия и вода за охлаждане.</p>" },
      { type: "tip", html: "<p>Разумна употреба: поправяй вместо да купуваш ново, спирай известията, които не ти трябват, и пази време за движение и хора без екран.</p>" }
    ],
    exercises: [
      N("По правилото 20-20-20: на колко минути правиш почивка за очите?", 20, ["Първото число.", "Минутите."], "На всеки 20 минути очите почиват, като гледаш на около 6 метра (20 фута) за 20 секунди. Отблизо очният мускул е напрегнат, надалече се отпуска."),
      N("По правилото 20-20-20: колко секунди гледаш в далечината?", 20, ["Третото число.", "Секундите."], "Трите двайсетици са: 20 минути работа, 20 фута (около 6 метра) разстояние и 20 секунди гледане надалече. Въпросът е за последната."),
      C("Къде изхвърляш стар телефон?", ["в пункт за електронни отпадъци", "в кофата за смет", "в реката", "в контейнера за хартия и картон"], 0, ["Съдържа вредни вещества.", "Там приемат и стари лаптопи."], "В телефона има батерия и вредни вещества, които замърсяват почвата и водата, но и ценни метали. В пункта ги отделят и използват отново."),
      C("Защо не е добре да гледаш екран точно преди сън?", ["пречи на заспиването", "изхабява екрана", "харчи интернет", "няма значение"], 0, ["Светлината и съдържанието възбуждат.", "Сънят идва по-трудно."], "Ярката светлина подсказва на мозъка, че още е ден, а видеата и съобщенията го държат буден. Затова сънят идва по-късно."),
      M("Кои са добри навици?", ["екранът е на нивото на очите", "почивки и движение", "спиране на ненужните известия", "телефонът в леглото цяла нощ"], [0, 1, 2], ["Телефонът в леглото пречи на съня.", "Другото помага."], "Екранът на нивото на очите пази врата, почивките – очите и гърба, а без излишни известия се съсредоточаваш по-лесно. Телефонът в леглото пречи на съня."),
      C("Защо центровете за данни влияят на природата?", ["ползват много енергия и вода", "не влияят", "изхвърлят много хартия и картон", "произвеждат кислород"], 0, ["Сървърите работят денонощно.", "И трябва да се охлаждат."], "Хиляди сървъри работят денонощно и харчат ток. Те се нагряват, а за охлаждането им отива още енергия, често и вода."),
      N("По правилото 20-20-20: на колко метра приблизително гледаш?", 6, ["20 фута.", "Един фут е около 0,3 m. Умножи."], "Правилото е за 20 фута. Един фут е около 0,3 m, затова 20 · 0,3 = 6 m. Когато гледаш толкова надалеч, очите си почиват от близкия екран.", "m"),
      C("Какво съдържат електронните отпадъци?", ["ценни и вредни вещества", "само пластмаса и стъкло", "само хартия", "нищо ценно"], 0, ["Вътре има метали и химикали.", "Помисли за златото по контактите и за оловото в спойките."], "По контактите има злато и мед, които могат да се извлекат и използват пак. В спойките и батериите има олово и други вредни метали. Затова уредите се предават в пункт, а не в кофата."),
      C("Колко време преди сън е добре да няма екрани?", ["поне час", "5 минути", "нищо не пречи", "само в неделя"], 0, ["Светлината и съдържанието пречат на съня.", "Мозъкът има нужда от време да се успокои, а минутите не стигат."], "Мозъкът има нужда от време, за да се успокои след светлината и съдържанието на екрана. Пет минути са твърде малко за това."),
      C("Кое е по-добро за природата, ако телефонът има счупен екран?", ["да го поправя", "да купя нов веднага", "да го хвърля в кофата", "да го изгоря"], 0, ["Новото устройство харчи ресурси.", "Кой избор оставя най-малко отпадъци?"], "Счупен е само екранът, а останалите части работят. С ремонта не се хаби цял телефон и не се добиват метали за нов. В кофата или в огъня вредните вещества отиват в почвата и въздуха.")
    ] });

  add({ id: "it.g10.algorithm-props",
    lesson: [
      { type: "text", html: "<p>Свойства на алгоритъма:</p><ul><li><b>дискретност</b> – състои се от отделни стъпки;</li><li><b>определеност</b> – всяка стъпка е точна и еднозначна;</li><li><b>формалност</b> – изпълнителят следва стъпките, без да разбира смисъла на задачата;</li><li><b>крайност</b> – завършва след краен брой стъпки;</li><li><b>резултатност</b> – дава резултат;</li><li><b>масовост</b> – решава цял клас задачи.</li></ul>" },
      { type: "example", html: "<p>„Сложи малко сол“ нарушава <b>определеността</b> – колко е „малко“?</p><p>„Докато числото е положително, прибави 1“ при положително число нарушава <b>крайността</b> – никога не спира.</p>" },
      { type: "tip", html: "<p>Компютърът е формален изпълнител: прави точно написаното, не каквото сме искали. Затова алгоритъмът трябва да е точен.</p>" }
    ],
    exercises: [
      C("„Сложи малко сол“. Кое свойство е нарушено?", ["определеност", "масовост", "дискретност", "крайност"], 0, ["Колко е „малко“?", "Стъпката не е точна."], "Определеност значи всяка стъпка да е точна и еднозначна. „Малко“ е различно за всеки готвач; „сложи 5 грама сол“ би било определено."),
      C("Програмата брои 1, 2, 3, … без да спира. Кое свойство е нарушено?", ["крайност", "определеност", "масовост", "дискретност"], 0, ["Никога не свършва.", "Краен брой стъпки."], "След всяко число има следващо, а условие за край липсва. Крайността иска алгоритъмът да спре след краен брой стъпки, например при 100."),
      C("Алгоритъмът намира НОД на всеки две естествени числа. Кое свойство показва това?", ["масовост", "крайност", "дискретност", "формалност"], 0, ["Не само за едно число.", "За цял клас задачи."], "Един и същ алгоритъм работи за 12 и 18, за 35 и 50 и за всяка друга двойка. Решаването на цял клас задачи се нарича масовост."),
      C("Робот следва стъпките, без да знае, че прави торта. Кое свойство е това?", ["формалност", "масовост", "резултатност", "крайност"], 0, ["Не разбира смисъла.", "Механично изпълнение."], "Роботът изпълнява точно, без да разбира смисъла – това е формалност. Резултатността би значела, че накрая има торта, а въпросът не е за това."),
      C("Рецепта за палачинки работи и за 4, и за 40 палачинки. Кое свойство на алгоритъма показва това?", ["масовост", "формалност", "дискретност", "определеност"], 0, ["Един и същ алгоритъм решава много подобни задачи.", "Помисли за „много“ – „маса“."], "Масовост значи, че един алгоритъм решава цял клас подобни задачи, а не само една. Тук се менят само количествата, стъпките са същите. Определеността е друго: всяка стъпка да е точна."),
      T("Как се казва свойството „състои се от отделни стъпки“? (една дума)", ["дискретност"], ["Отделни, разделени.", "Започва с „диск“."], "Дискретно значи прекъснато, разделено на части. Не го бъркай с крайността: тя казва, че стъпките свършват, а не че са отделни."),
      C("Рецептата казва „печи, докато стане готово“. Кое свойство е нарушено?", ["определеност", "масовост", "дискретност", "резултатност"], 0, ["Колко е „готово“?", "Стъпката не е точна."], "„Докато стане готово“ всеки разбира различно: за един е 10 минути, за друг – 20. Определеността иска точна стъпка, например „печи 20 минути на 180 градуса“."),
      C("Алгоритъмът сортира всеки списък от числа, не само един. Кое свойство е това?", ["масовост", "крайност", "формалност", "дискретност"], 0, ["Работи за цял клас задачи.", "Масово – за много случаи."], "Масовостта значи, че един алгоритъм решава всички задачи от даден вид. Тук видът е „подреди списък от числа“, какъвто и да е списъкът."),
      C("Алгоритъмът завършва, но не дава отговор. Кое свойство е нарушено?", ["резултатност", "крайност", "дискретност", "формалност"], 0, ["Не е крайността, защото той завършва.", "Свойството е „резултат…“."], "Алгоритъмът спира, значи крайността е спазена. Липсва отговорът, а резултатността иска накрая да има резултат, дори той да е „няма решение“."),
      N("Програмата прави: x = 10; докато x > 0: x = x − 2. Колко пъти се изпълнява тялото на цикъла?", 5, ["x става 8, 6, 4, 2, 0.", "Брой стъпките до 0."], "x минава през 8, 6, 4, 2, 0 – 5 пъти. Цикълът е краен.")
    ] });

  add({ id: "it.g10.pseudocode", generator: "itCodePseudo",
    lesson: [
      { type: "text", html: "<p><b>Псевдокодът</b> описва алгоритъм с думи и прости команди, без строгите правила на език. Python е близо до псевдокода, затова тук пишем на Python.</p><p>За да намериш резултата, <b>проследи</b> програмата: пиши таблица със стойностите на променливите след всяка стъпка.</p>" },
      { type: "example", html: "<p><code>a = 3</code><br><code>for i in range(3):</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>a = a * 2</code><br><code>print(a)</code></p><table><tr><th>i</th><th>a</th></tr><tr><td>–</td><td>3</td></tr><tr><td>0</td><td>6</td></tr><tr><td>1</td><td>12</td></tr><tr><td>2</td><td>24</td></tr></table><p>Резултат: <b>24</b>.</p>" },
      { type: "tip", html: "<p>Алгоритъмът на Евклид за НОД: докато b ≠ 0, замени (a, b) с (b, a % b). Отговорът е a – връзка с делимостта в математиката.</p>" }
    ],
    exercises: [
      N("Какво извежда програмата?<br>" + code(["s = 0", "for i in range(1, 5):", "    s = s + i", "print(s)"]), 10, ["i е 1, 2, 3, 4.", "1 + 2 + 3 + 4."], "range(1, 5) дава 1, 2, 3, 4 – без 5. Стойностите на s са 1, 3, 6, 10. print е извън цикъла и показва само последната: 10."),
      N("Какво извежда програмата?<br>" + code(["a = 24", "b = 18", "while b != 0:", "    a, b = b, a % b", "print(a)"]), 6, ["Това е алгоритъмът на Евклид.", "(24, 18) → (18, 24 % 18) → … Продължи, докато b стане 0."], "(24, 18) → (18, 6) → (6, 0). Сега b = 0, цикълът спира и се извежда a = 6. Това е НОД(24, 18)."),
      C("Какво е псевдокод?", ["описание на алгоритъм с прости команди и думи", "вид вирус", "фалшив код", "двоичен код"], 0, ["Близо до естествения език.", "Без строги правила."], "С псевдокода обмисляш стъпките, без да се грижиш за строгите правила на език. Той е за хора, а двоичният код от 0 и 1 е за машината."),
      N("Колко пъти се извежда „*“?<br>" + code(["for i in range(3):", "    for j in range(4):", "        print(\"*\")"]), 12, ["Вътрешният цикъл е 4 пъти при всяко i.", "3 · 4."], "За всяка от 3-те стойности на i вътрешният цикъл минава отначало и извежда 4 звездички: 4 + 4 + 4 = 3 · 4 = 12. Броят на повторенията се умножава, а не се събира (3 + 4).")
    ] });

  add({ id: "it.g10.data", generator: "itCodeData",
    lesson: [
      { type: "text", html: "<p>Наборът от данни в Python често е <b>списък</b>: <code>data = [5, 8, 3, 8]</code>. <code>len(data)</code> е броят елементи (4), <code>data[0]</code> е първият (5) – номерирането започва от 0.</p>" },
      { type: "example", html: "<p>Средно аритметично (както в математиката):</p><p><code>s = 0</code><br><code>for x in data:</code><br>&nbsp;&nbsp;&nbsp;&nbsp;<code>s = s + x</code><br><code>print(s / len(data))</code></p><p>За [5, 8, 3, 8]: 24 : 4 = <b>6.0</b>.</p>" },
      { type: "tip", html: "<p>Броене с условие: <code>if x % 2 == 0: c = c + 1</code>. Търсене на първа позиция: обхождаш с индекс и спираш при първото съвпадение.</p>" }
    ],
    exercises: [
      N("data = [4, 9, 2, 7]. Колко е len(data)?", 4, ["Брой елементи.", "Преброй."], "len връща броя на елементите: 4, 9, 2 и 7 са четири числа. Не го бъркай с последния индекс, който е 3, защото броенето на местата започва от 0."),
      N("data = [4, 9, 2, 7]. Колко е data[1]?", 9, ["Номерата започват от 0.", "data[0] е 4."], "Местата се номерират от 0: data[0] = 4, data[1] = 9, data[2] = 2, data[3] = 7. Затова индекс 1 е второто число."),
      N("data = [6, 2, 7, 5]. Какво извежда програмата за средно аритметично от урока?", 5, ["Сборът е 20.", "20 : 4."], "Цикълът събира числата: 6 + 2 + 7 + 5 = 20. После сборът се дели на броя им, len(data) = 4: 20 : 4 = 5. Python ще изведе 5.0, защото делението с / дава дробно число."),
      C("Кой е индексът на първия елемент в списък в Python?", ["0", "1", "−1", "len(data)"], 0, ["Номерирането започва от …", "data[0]."], "Индексът показва колко елемента има преди този, а преди първия няма нито един. Индекс −1 в Python дава последния елемент.")
    ] });

  add({ id: "it.g10.ai",
    lesson: [
      { type: "text", html: "<p><b>Машинното обучение</b> е начин ИИ да се учи от примери вместо от правила, написани от човек. При <b>обучение с учител</b> моделът получава примери с верни отговори (снимка + „котка“) и се нагласява, докато греши по-рядко. После се проверява с <b>нови</b> примери, които не е виждал.</p>" },
      { type: "example", html: "<p>Качеството зависи от <b>данните</b>. Ако за обучение има само снимки на бели котки, моделът ще греши при черни. Това е <b>пристрастие</b> (bias), дошло от данните.</p><p>Езиковите модели понякога „<b>халюцинират</b>“ – дават уверен, но измислен отговор. Затова проверявай фактите в надеждни източници.</p>" },
      { type: "tip", html: "<p>Добра заявка: <b>задача</b> + <b>контекст</b> + <b>формат</b>. Например: „Обясни фотосинтезата за 10. клас в 5 точки.“ Не въвеждай лични данни и пароли. Отбелязвай, когато използваш ИИ в своя работа.</p>" }
    ],
    exercises: [
      C("Как се учи ИИ при обучение с учител?", ["от примери с верни отговори", "от правила, написани ръчно за всеки случай", "сам, без данни", "от паролите на хората"], 0, ["Снимка + етикет.", "Някой предварително е написал какво има на всяка снимка."], "Ролята на учителя играят верните отговори, например снимка с етикет „котка“. Моделът сравнява своя отговор с верния и се нагласява."),
      C("Моделът е учен само на снимки на бели котки и греши при черни. Защо?", ["пристрастие в данните за обучение", "вирус", "бавен интернет по време на обучението", "твърде много данни"], 0, ["Данните не са разнообразни.", "Bias."], "Моделът знае само това, което е видял. Щом всички котки в примерите са бели, той приема белия цвят за признак на котка и подминава черните."),
      C("Какво е „халюцинация“ на езиков модел?", ["уверен, но измислен отговор", "грешка в звука", "видео", "отговор, който идва твърде бавно"], 0, ["Звучи вярно, но не е.", "Затова проверяваш фактите."], "Езиковият модел подбира вероятни думи, а не проверява факти. Затова измисленото звучи също толкова уверено, колкото и вярното."),
      M("Кои неща правят заявката към ИИ по-добра?", ["ясна задача", "контекст (за кого, за какво)", "желан формат на отговора", "личните ми данни"], [0, 1, 2], ["Личните данни не се дават.", "Задача + контекст + формат."], "Задачата казва какво искаш, контекстът – за кого и за какво, а форматът – как да изглежда. Личните данни не помагат, а могат да изтекат."),
      N("Имаш 1000 снимки. 80 % са за обучение, останалите – за проверка. Колко снимки са за проверка?", 200, ["Остават 20 %.", "20 % от 1000."], "За проверка остава частта, която не е за обучение: 100 % − 80 % = 20 %. От 1000 снимки това са 1000 · 0,2 = 200. Числото 800 е броят на снимките за обучение."),
      C("Защо моделът се проверява с нови примери?", ["за да видим дали работи с непознати данни", "за да е по-бърз", "за да се изтрият старите данни от обучението", "не е нужно"], 0, ["Наизустените примери не са доказателство.", "Като контролно с нови задачи."], "С вече видените примери моделът може да се справи само защото ги е запомнил. Новите показват дали е научил общото, като контролно с нови задачи."),
      N("Имаш 500 снимки. 90 % са за обучение, останалите – за проверка. Колко са за проверка?", 50, ["За проверка са 10 %.", "10 % от 500."], "Цялото е 100 %, за обучение отиват 90 %, значи за проверка остават 10 %. Една десета от 500 е 500 : 10 = 50 снимки."),
      C("Модел за лица е учен само на снимки на възрастни. Какво може да стане?", ["да греши при деца", "да работи по-добре при деца", "да спре да работи", "нищо"], 0, ["Моделът знае само това, което е видял.", "Данните определят качеството."], "Моделът търси признаците, които е видял при обучението. Детските лица имат други пропорции, а такива примери е нямало. Програмата не спира – дава отговор, но по-често погрешен."),
      C("ИИ ти дава точна година на събитие. Какво правиш?", ["проверявам в надежден източник", "вярвам, защото годината е точна", "трия въпроса", "питам същото пак"], 0, ["Моделите понякога „халюцинират“.", "Фактите се проверяват."], "Точното число не е доказателство: моделът може да измисли година и да я каже уверено. Ако питаш пак, може да повтори същата грешка."),
      C("Какво правиш, когато ползваш ИИ в своя работа?", ["отбелязвам, че съм го ползвал", "казвам, че работата е изцяло моя", "крия го", "трия работата"], 0, ["Честността е важна.", "Кой трябва да знае как е направена работата?"], "Така учителят знае кое е твое и кое е от ИИ и може да те оцени честно. Да представиш чужда работа за своя е измама.")
    ] });

  /* =================== КАТАЛОГ =================== */
  /* Всички умения по класове. Ако едно id е и готово (add), и planned (P), важи готовото:
     то взима заглавие, summary и предпоставки от каталога. */
  var planned = {};
  function P(id, title, summary, prereqs) {
    planned[id] = { id: id, subject: S, title: title, summary: summary, prereqs: prereqs || [], planned: true };
  }

  /* ---------- 3. клас ---------- */
  P("it.g3.information", "Видове информация", "Ще различаваш текст, число, звук, изображение и видео.", []);
  P("it.g3.devices", "Дигитални устройства", "Ще познаеш стационарни и мобилни устройства и частите им: клавиатура, мишка, екран, принтер, тонколони.", ["it.g3.information"]);
  P("it.g3.keyboard", "Работа с клавиатурата", "Ще пишеш и триеш текст и ще сменяш езика и главните букви.", ["it.g3.devices"]);
  P("it.g3.health", "Здраве и работно място", "Ще знаеш как да седиш, колко да почиваш и как да пазиш очите и слуха си.", ["it.g3.devices"]);
  P("it.g3.identity", "Профил, парола и аватар", "Ще различаваш дигитална и физическа идентичност и ще пазиш паролата си.", ["it.g3.devices"]);
  P("it.g3.personal-data", "Лични данни и опасности в мрежата", "Ще знаеш кои данни са лични и какво да правиш, ако нещо в мрежата те притесни.", ["it.g3.identity"]);
  P("it.g3.algorithm", "Алгоритъм – стъпка по стъпка", "Ще подреждаш стъпки в правилен ред, за да се свърши една работа.", ["it.g3.information"]);
  P("it.g3.moves", "Команди за движение", "Ще следиш как герой се движи по решетка нагоре, надолу, наляво и надясно.", ["it.g3.algorithm"]);
  P("it.g3.repeat", "Блок „повтори“", "Ще използваш повторение, за да кажеш кратко едно и също действие много пъти.", ["it.g3.moves", "math.arith.multiplication-table"]);
  P("it.g3.bugs", "Грешки в кода", "Ще откриваш грешна или липсваща стъпка в готов алгоритъм.", ["it.g3.moves"]);
  P("it.g3.stage", "Сцена, герой и костюм", "Ще познаваш частите на визуалната среда за програмиране.", ["it.g3.algorithm"]);
  P("it.g3.files", "Файл и папка", "Ще знаеш как се запазва, именува и изтрива файл и защо подреждаме файловете в папки.", ["it.g3.stage"]);

  /* ---------- 4. клас ---------- */
  P("it.g4.os", "Операционна система", "Ще разбереш защо устройството има нужда от операционна система и какви са основните му части.", ["it.g3.devices"]);
  P("it.g4.file-types", "Видове файлове", "Ще разпознаваш файлове с текст, изображение, звук и видео.", ["it.g3.files"]);
  P("it.g4.file-size", "Големина на файл", "Ще сравняваш файлове по големина в байтове, килобайти, мегабайти и гигабайти.", ["it.g4.file-types", "math.multidigit.place-value"]);
  P("it.g4.copyright", "Чие е това съдържание?", "Ще знаеш, че снимки, музика и игри в мрежата имат автори и не всичко е свободно за копиране.", ["it.g3.files"]);
  P("it.g4.help", "Кибертормоз и къде да потърсиш помощ", "Ще разпознаваш опасни ситуации в мрежата и ще знаеш към кого да се обърнеш.", ["it.g3.personal-data", "bulgarian.g4.online"]);
  P("it.g4.conditions", "Условие „ако … иначе“", "Ще определяш какво прави програмата, когато условието е вярно и когато не е.", ["it.g3.repeat"]);
  P("it.g4.repeat-until", "Повторение с условие", "Ще броиш колко пъти се повтаря действие, докато се изпълни условие.", ["it.g4.conditions"]);
  P("it.g4.animation", "Анимация с няколко героя", "Ще планираш проект с няколко героя, звук, текст и събития.", ["it.g4.conditions", "it.g3.stage"]);

  /* ---------- 5. клас ---------- */
  P("it.g5.hardware-software", "Хардуер и софтуер", "Ще различаваш хардуер и софтуер и ще знаеш какво е компютърна система.", ["it.g4.os"]);
  P("it.g5.io-devices", "Входни и изходни устройства", "Ще разпределяш устройствата във входни, изходни и входно-изходни.", ["it.g5.hardware-software"]);
  P("it.g5.window", "Прозорец и диалог с компютъра", "Ще познаваш частите на прозореца и елементите в диалоговия прозорец.", ["it.g5.hardware-software"]);
  P("it.g5.storage", "Носители на информация", "Ще познаваш носителите на информация и правилата за работа с тях.", ["it.g5.hardware-software"]);
  P("it.g5.file-structure", "Файлова структура", "Ще четеш пътя до файл, ще знаеш разширенията и ще именуваш файловете добре.", ["it.g5.storage", "it.g4.file-types"]);
  P("it.g5.web", "Браузър, адрес и хипервръзка", "Ще отваряш сайт по адрес, ще се движиш с хипервръзки и ще спазваш правилата за безопасност.", ["it.g5.window"]);
  P("it.g5.email", "Електронна поща", "Ще познаваш частите на имейла, прикачения файл и правилата за безопасна поща.", ["it.g5.web"]);
  P("it.g5.search", "Търсене по ключови думи", "Ще избираш добри ключови думи и ще проверяваш намереното.", ["it.g5.web"]);
  P("it.g5.sound-video", "Звук и видео", "Ще познаваш частите на компютъра за звук и видео и ще управляваш възпроизвеждането.", ["it.g5.io-devices"]);
  P("it.g5.raster-vector", "Пиксели, растер и вектор", "Ще различаваш растерно и векторно изображение и ще броиш пикселите.", ["it.g5.file-structure", "math.geometry.area-rectangle"]);
  P("it.g5.transform", "Промяна на изображение", "Ще завърташ, обръщаш, изрязваш и мащабираш изображение, без да го изкривиш.", ["it.g5.raster-vector"]);
  P("it.g5.shapes-code", "Чертане на фигури с код", "Ще чертаеш правилни многоъгълници с повторение и собствен блок.", ["it.g4.repeat-until", "math.g4.degrees"]);
  P("it.g5.swap-max", "Размяна, броене, най-голямо", "Ще проследяваш алгоритми за размяна, броене и намиране на най-голямото от три числа.", ["it.g5.shapes-code"]);
  P("it.g5.text", "Въвеждане и редактиране на текст", "Ще познаваш символ, дума, абзац и правилата за въвеждане на текст.", ["it.g3.keyboard"]);
  P("it.g5.format", "Форматиране на символи и абзаци", "Ще различаваш форматиране на ниво символ и на ниво абзац.", ["it.g5.text"]);
  P("it.g5.spreadsheet", "Електронна таблица: клетка и адрес", "Ще намираш клетка по адрес и ще броиш клетките в област.", ["it.g5.window"]);
  P("it.g5.charts", "Разчитане на диаграма", "Ще четеш данни от диаграма, направена по таблица.", ["it.g5.spreadsheet", "math.g5.data-diagrams"]);
  P("it.g5.presentation", "Компютърна презентация", "Ще познаваш слайда и правилата за ясна презентация.", ["it.g5.format"]);

  /* ---------- 6. клас ---------- */
  P("it.g6.units", "Бит, байт и килобайт", "Ще превръщаш единиците за информация и ще различаваш килобайт и кибибайт.", ["it.g4.file-size", "math.powers.squares-cubes"]);
  P("it.g6.formats", "Файлови формати и програми", "Ще свързваш файловите формати с програмите, които ги отварят.", ["it.g5.file-structure"]);
  P("it.g6.symbols-images", "Символи и изображения в текст", "Ще вмъкваш специални знаци и картинки и ще избираш как картинката стои спрямо текста.", ["it.g5.format"]);
  P("it.g6.find-replace", "Търсене и замяна", "Ще предвиждаш резултата от търсене и замяна в текст.", ["it.g5.text"]);
  P("it.g6.print", "Страница и печат", "Ще настройваш страницата и ще смяташ колко страници ще се отпечатат.", ["it.g6.symbols-images"]);
  P("it.g6.data-formats", "Формати на данните в таблица", "Ще различаваш число, текст, дата, процент и валута в клетка.", ["it.g5.spreadsheet"]);
  P("it.g6.formulas", "Формули в електронна таблица", "Ще пресмяташ стойността на клетка с формула и ще спазваш реда на действията.", ["it.g6.data-formats", "math.arith.order-of-operations"]);
  P("it.g6.functions", "Функции SUM, AVERAGE, MIN, MAX", "Ще пресмяташ сума, средно, най-малко и най-голямо в област от клетки.", ["it.g6.formulas", "math.stats.mean"]);
  P("it.g6.image-formats", "Формати на изображенията", "Ще избираш формат на изображение според целта: снимка, рисунка, прозрачност.", ["it.g5.raster-vector", "it.g6.formats"]);
  P("it.g6.resolution", "Разделителна способност", "Ще смяташ мегапиксели и размер на изображение в пиксели.", ["it.g6.image-formats", "math.ratio.proportion"]);
  P("it.g6.presentation", "Ефекти и представяне на презентация", "Ще избираш ефекти разумно и ще спазваш правилата за представяне пред публика.", ["it.g5.presentation"]);
  P("it.g6.internet", "Как се свързваме с интернет", "Ще знаеш какво е интернет и какво правят модемът и рутерът.", ["it.g5.web"]);
  P("it.g6.chat-safety", "Разговори в реално време и безопасност", "Ще настройваш профила си безопасно и ще знаеш как да реагираш на непознати.", ["it.g6.internet", "it.g4.help"]);
  P("it.g6.copyright", "Авторско право и лицензи", "Ще цитираш източници и ще знаеш какво позволяват лицензите Creative Commons и GPL.", ["it.g4.copyright", "it.g5.search"]);
  P("it.g6.variables", "Променлива и присвояване", "Ще проследяваш как се менят стойностите на променливите в кратка програма.", ["it.g5.swap-max"]);
  P("it.g6.branch-loop", "Условие и цикъл в текстов код", "Ще посочваш какво ще изведе кратка програма с if и цикъл.", ["it.g6.variables"]);
  P("it.g6.animation", "Сценарий на анимация", "Ще разделяш сценарий на герои, действия и събития, които могат да се програмират.", ["it.g6.branch-loop", "it.g4.animation"]);

  /* ---------- 7. клас ---------- */
  P("it.g7.components", "Части на компютъра и параметри", "Ще разчиташ описание на компютърна конфигурация: процесор, памет, диск.", ["it.g5.hardware-software", "it.g6.units"]);
  P("it.g7.malware", "Вируси и защита", "Ще знаеш какво е зловреден софтуер и как да се пазиш от него.", ["it.g7.components"]);
  P("it.g7.word-tables", "Таблици в текстов документ", "Ще променяш структурата на таблица: редове, колони, обединени клетки.", ["it.g6.symbols-images"]);
  P("it.g7.addressing", "Относителни и абсолютни адреси", "Ще предвиждаш как се променя формулата, когато я копираш.", ["it.g6.functions"]);
  P("it.g7.sort", "Сортиране и търсене на данни", "Ще подреждаш данни по даден критерий и ще намираш нужния ред.", ["it.g6.functions"]);
  P("it.g7.charts", "Видове диаграми", "Ще избираш подходяща диаграма и ще познаваш заглавие, легенда и скала.", ["it.g5.charts", "math.g7.pie-charts"]);
  P("it.g7.data-types", "Типове данни", "Ще определяш типа на стойност: цяло число, дробно число, текст или логическа стойност.", ["it.g6.variables"]);
  P("it.g7.loops", "Цикли: сума и броене", "Ще проследяваш цикли, които събират, броят и повтарят действия.", ["it.g7.data-types", "it.g6.branch-loop"]);
  P("it.g7.project", "Работа по проект", "Ще познаваш фазите на проекта и как се представя и защитава.", ["it.g6.copyright"]);
  P("it.g7.video", "Видео: кадри и формати", "Ще смяташ кадри и продължителност и ще познаваш форматите за видео.", ["it.g5.sound-video"]);
  P("it.g7.presentation", "Мултимедия и диаграми в презентация", "Ще вграждаш звук, видео и диаграми в презентация и ще ги показваш ясно.", ["it.g6.presentation", "it.g7.charts"]);
  P("it.g7.social", "Социални мрежи и лична неприкосновеност", "Ще пазиш личната си информация в социалните мрежи и ще знаеш какво да правиш при нарушение.", ["it.g6.chat-safety"]);

  /* ---------- 8. клас ---------- */
  P("it.g8.number-systems", "Бройни системи", "Ще различаваш позиционни и непозиционни бройни системи.", ["math.g4.roman"]);
  P("it.g8.binary", "Двоична бройна система", "Ще превръщаш числа от десетична в двоична система и обратно.", ["it.g8.number-systems", "math.powers.squares-cubes"]);
  P("it.g8.binary-ops", "Действия в двоична система", "Ще събираш, изваждаш и умножаваш двоични числа.", ["it.g8.binary"]);
  P("it.g8.hex", "Шестнадесетична бройна система", "Ще превръщаш числа между шестнадесетична, двоична и десетична система.", ["it.g8.binary"]);
  P("it.g8.info-data", "Информация и данни", "Ще различаваш информация и данни и ще познаваш информационните дейности.", ["it.g6.units"]);
  P("it.g8.algorithm", "Алгоритъм и език за програмиране", "Ще познаваш свойствата на алгоритъма и какво правят компилаторът и интерпретаторът.", ["it.g8.info-data", "it.g7.loops"]);
  P("it.g8.errors", "Грешки в програмата", "Ще различаваш синтактични, логически грешки и грешки по време на изпълнение.", ["it.g8.algorithm"]);
  P("it.g8.int-ops", "Целочислено деление и остатък", "Ще пресмяташ // и % и ще ги използваш за цифри и четност.", ["it.g8.algorithm", "math.arith.division-remainder"]);
  P("it.g8.expressions", "Изрази и вградени функции", "Ще пресмяташ изрази с приоритет на операциите и функциите abs, round, pow.", ["it.g8.int-ops"]);
  P("it.g8.boolean", "Булеви изрази", "Ще пресмяташ изрази с and, or и not и сравнения.", ["it.g8.expressions", "math.g8.logic-connectives"]);
  P("it.g8.if", "Условен оператор", "Ще проследяваш програми с if, elif, else и вложени условия.", ["it.g8.boolean"]);
  P("it.g8.loops", "Цикли с брояч и с условие", "Ще проследяваш цикли for и while и алгоритми за сума, минимум и максимум.", ["it.g8.if"]);
  P("it.g8.software", "Системен и приложен софтуер", "Ще различаваш операционна система и приложения и ще знаеш защо се правят актуализации.", ["it.g7.components"]);
  P("it.g8.archive", "Архивиране и компресия", "Ще знаеш защо се архивират данни и ще смяташ колко е намалял файлът.", ["it.g8.software", "math.percent.intro"]);
  P("it.g8.cybersecurity", "Киберсигурност и силни пароли", "Ще оценяваш колко е силна една парола и как се пазят личните данни.", ["it.g7.social", "math.g8.combinatorics-sum-product-rule"]);
  P("it.g8.ai", "Изкуствен интелект около нас", "Ще знаеш как ИИ персонализира съдържанието и защо фалшивите видеа са опасни.", ["it.g8.cybersecurity"]);
  P("it.g8.web", "Уеб страница и HTML", "Ще познаваш основните тагове на HTML и стъпките за публикуване на сайт.", ["it.g6.copyright", "it.g8.software"]);

  /* ---------- 9. клас ---------- */
  P("it.g9.mobile", "Мобилни технологии и пренос на данни", "Ще сравняваш Wi-Fi, Bluetooth и мобилен интернет и ще смяташ време за изтегляне.", ["it.g8.software", "physics.motion.speed"]);
  P("it.g9.gps", "Глобално позициониране", "Ще знаеш как GPS намира местоположение и как се чете то.", ["it.g9.mobile", "geography.maps.coordinates"]);
  P("it.g9.networks", "Компютърни мрежи", "Ще различаваш локална и глобална мрежа, клиент и сървър и мрежовите устройства.", ["it.g6.internet"]);
  P("it.g9.addresses", "IP адрес и имена на домейни", "Ще разпознаваш правилен IP адрес и ще знаеш как DNS свързва име с адрес.", ["it.g9.networks", "it.g8.binary"]);
  P("it.g9.security", "Защита в мрежова среда", "Ще разпознаваш фишинг и ще знаеш как се пазят мрежата и данните.", ["it.g9.networks", "it.g8.cybersecurity"]);
  P("it.g9.eid", "Двуфакторна защита и електронен подпис", "Ще знаеш как работи двуфакторното удостоверяване и за какво е електронният подпис.", ["it.g9.security"]);
  P("it.g9.payments", "Електронни разплащания", "Ще знаеш как се плаща безопасно в интернет и кои са рисковете.", ["it.g9.eid"]);
  P("it.g9.templates", "Шаблони и циркулярни писма", "Ще знаеш как от шаблон и списък се правят много лични писма.", ["it.g7.word-tables"]);
  P("it.g9.sheet-logic", "Филтри и функции с условие", "Ще пресмяташ COUNTIF, SUMIF и IF и ще знаеш какво прави филтърът.", ["it.g7.sort", "it.g8.boolean"]);

  /* ---------- 10. клас ---------- */
  P("it.g10.misinformation", "Погрешна информация и дезинформация", "Ще проверяваш източника и ще различаваш грешка от умишлена лъжа.", ["it.g8.ai"]);
  P("it.g10.clickbait-deepfake", "Примамващи заглавия и дълбоки фалшификати", "Ще разпознаваш clickbait и белезите на deepfake.", ["it.g10.misinformation"]);
  P("it.g10.cloud", "Облачни услуги", "Ще знаеш какво дава облакът и как се споделя съдържание между устройства.", ["it.g9.networks"]);
  P("it.g10.wellbeing", "Технологии, здраве и околна среда", "Ще знаеш как технологиите влияят на здравето и природата и как да ги ползваш разумно.", ["it.g3.health"]);
  P("it.g10.algorithm-props", "Свойства на алгоритмите", "Ще разпознаваш определеност, масовост, крайност, резултатност, дискретност и формалност.", ["it.g8.algorithm"]);
  P("it.g10.pseudocode", "Резултат от програма", "Ще посочваш резултата от кратък алгоритъм на псевдокод или Python.", ["it.g10.algorithm-props", "it.g8.loops"]);
  P("it.g10.data", "Обработка на набор от данни", "Ще проследяваш програма, която брои, сумира и търси в списък от данни.", ["it.g10.pseudocode", "math.stats.mean"]);
  P("it.g10.ai", "Как се учи изкуственият интелект", "Ще знаеш как ИИ се обучава с данни, как се пише добра заявка и защо отговорите се проверяват.", ["it.g10.data", "it.g8.ai"]);

  /* Раздели. Всеки ред: [id на раздел, клас, заглавие, документ, бележка, [[умение, страница, тема], ...]].
     Страниците са на PDF файловете на МОН (виж koren/sources/mon/). */
  var KM3 = "УП Компютърно моделиране, 3 кл.", ND4 = "Наредба 5, прил. 4", MEM = "клас по памет – за проверка";
  var K5 = "УП Компютърно моделиране и информационни технологии, 5 кл.";
  var K6 = "УП Компютърно моделиране и информационни технологии, 6 кл.";
  var K7 = "УП Компютърно моделиране и информационни технологии, 7 кл.";
  var INF8 = "УП Информатика, 8 кл.", IT8 = "УП Информационни технологии, 8 кл.";
  var IT9 = "УП Информационни технологии, 9 кл.", IT10 = "УП Информационни технологии, 10 кл.";
  var CAT = [
    ["it.g3.devices", 3, "Информация и дигитални устройства", KM3, "", [["it.g3.information", 3, "1"], ["it.g3.devices", 3, "1"], ["it.g3.keyboard", 3, "1"]]],
    ["it.g3.safety", 3, "Безопасна работа в дигитална среда", KM3, "", [["it.g3.health", 3, "2"], ["it.g3.identity", 3, "2"], ["it.g3.personal-data", 3, "2"]]],
    ["it.g3.algorithms", 3, "Последователни и повтарящи се действия", KM3, "", [["it.g3.algorithm", 4, "3"], ["it.g3.moves", 4, "3"], ["it.g3.repeat", 4, "3"], ["it.g3.bugs", 4, "3"]]],
    ["it.g3.visual", 3, "Визуална среда за програмиране", KM3, "", [["it.g3.stage", 4, "4"], ["it.g3.files", 4, "4"]]],

    ["it.g4.devices", 4, "Устройства и файлове", ND4, MEM, [["it.g4.os", 59, ""], ["it.g4.file-types", 60, ""], ["it.g4.file-size", 60, ""]]],
    ["it.g4.digital", 4, "Дигитален свят", ND4, MEM, [["it.g4.copyright", 60, ""], ["it.g4.help", 60, ""]]],
    ["it.g4.programming", 4, "Програми с условия и повторения", ND4, MEM, [["it.g4.conditions", 60, ""], ["it.g4.repeat-until", 60, ""], ["it.g4.animation", 60, ""]]],

    ["it.g5.system", 5, "Компютърна система", K5, "", [["it.g5.hardware-software", 3, "1.1"], ["it.g5.io-devices", 3, "1.1"], ["it.g5.window", 3, "1.1"], ["it.g5.storage", 4, "1.2"], ["it.g5.file-structure", 4, "1.3"]]],
    ["it.g5.internet", 5, "Интернет", K5, "", [["it.g5.web", 4, "2.1"], ["it.g5.email", 4, "2.2–2.3"], ["it.g5.search", 5, "2.4"]]],
    ["it.g5.media", 5, "Звук, видео и графика", K5, "", [["it.g5.sound-video", 5, "3.1"], ["it.g5.raster-vector", 5, "4.1–4.2"], ["it.g5.transform", 6, "4.5"]]],
    ["it.g5.modeling", 5, "Компютърно моделиране", K5, "", [["it.g5.shapes-code", 6, "5.1–5.2"], ["it.g5.swap-max", 6, "5.3"]]],
    ["it.g5.office", 5, "Текст, таблици и презентации", K5, "", [["it.g5.text", 6, "6.1"], ["it.g5.format", 7, "6.3"], ["it.g5.spreadsheet", 7, "7.1"], ["it.g5.charts", 7, "7.2"], ["it.g5.presentation", 7, "8"]]],

    ["it.g6.os", 6, "Информация и операционна система", K6, "", [["it.g6.units", 3, "1.1"], ["it.g6.formats", 3, "1.2"]]],
    ["it.g6.text", 6, "Текстообработка", K6, "", [["it.g6.symbols-images", 3, "2.1–2.2"], ["it.g6.find-replace", 4, "2.3"], ["it.g6.print", 4, "2.4"]]],
    ["it.g6.sheets", 6, "Таблични данни", K6, "", [["it.g6.data-formats", 4, "3.1"], ["it.g6.formulas", 4, "3.2"], ["it.g6.functions", 4, "3.2"]]],
    ["it.g6.graphics", 6, "Графика и презентация", K6, "", [["it.g6.image-formats", 5, "4.1"], ["it.g6.resolution", 5, "4.2–4.3"], ["it.g6.presentation", 5, "5.1–5.3"]]],
    ["it.g6.internet", 6, "Интернет", K6, "", [["it.g6.internet", 6, "6.1"], ["it.g6.chat-safety", 6, "6.2"], ["it.g6.copyright", 6, "6.3"]]],
    ["it.g6.modeling", 6, "Текстов език за програмиране", K6, "", [["it.g6.variables", 7, "7.1"], ["it.g6.branch-loop", 7, "7.1"], ["it.g6.animation", 7, "7.2"]]],

    ["it.g7.system", 7, "Компютърна система и защита", K7, "", [["it.g7.components", 3, "1.1"], ["it.g7.malware", 3, "1.2"]]],
    ["it.g7.tables", 7, "Таблици и електронни таблици", K7, "", [["it.g7.word-tables", 3, "2.1"], ["it.g7.addressing", 4, "3.2"], ["it.g7.sort", 4, "3.3"], ["it.g7.charts", 4, "3.4"]]],
    ["it.g7.modeling", 7, "Компютърно моделиране", K7, "", [["it.g7.data-types", 5, "4.1"], ["it.g7.loops", 5, "4.2"]]],
    ["it.g7.project", 7, "Проект и мултимедия", K7, "", [["it.g7.project", 5, "5.1–5.3"], ["it.g7.video", 6, "6.1"], ["it.g7.presentation", 6, "7.1–7.2"]]],
    ["it.g7.internet", 7, "Интернет", K7, "", [["it.g7.social", 6, "8.1"]]],

    ["it.g8.numbers", 8, "Бройни системи", INF8, "", [["it.g8.number-systems", 3, "1"], ["it.g8.binary", 3, "1.1"], ["it.g8.binary-ops", 3, "1.1"], ["it.g8.hex", 3, "1.1"]]],
    ["it.g8.algorithms", 8, "Информация и алгоритми", INF8, "", [["it.g8.info-data", 3, "1.2"], ["it.g8.algorithm", 4, "1.2–1.3"], ["it.g8.errors", 5, "2.2"]]],
    ["it.g8.programming", 8, "Програмиране", INF8, "", [["it.g8.int-ops", 6, "3.1.2"], ["it.g8.expressions", 7, "3.1.4"], ["it.g8.boolean", 8, "3.3.1"], ["it.g8.if", 8, "3.3.2–3.3.3"], ["it.g8.loops", 9, "3.4"]]],
    ["it.g8.it", 8, "Информационни технологии", IT8, "", [["it.g8.software", 4, "2–3"], ["it.g8.archive", 4, "3"], ["it.g8.cybersecurity", 3, "1"], ["it.g8.ai", 5, "4"], ["it.g8.web", 5, "5"]]],

    ["it.g9.mobile", 9, "Мобилни технологии и GPS", IT9, "", [["it.g9.mobile", 3, "1"], ["it.g9.gps", 4, "1"]]],
    ["it.g9.networks", 9, "Компютърни мрежи и защита", IT9, "", [["it.g9.networks", 4, "2"], ["it.g9.addresses", 4, "2"], ["it.g9.security", 5, "2"]]],
    ["it.g9.services", 9, "Услуги в интернет", IT9, "", [["it.g9.eid", 5, "3"], ["it.g9.payments", 5, "3"]]],
    ["it.g9.office", 9, "Приложни програми", IT9, "", [["it.g9.templates", 5, "4"], ["it.g9.sheet-logic", 5, "4"]]],

    ["it.g10.info", 10, "Информация и комуникация", IT10, "", [["it.g10.misinformation", 3, "1"], ["it.g10.clickbait-deepfake", 3, "1"], ["it.g10.cloud", 3, "1"], ["it.g10.wellbeing", 2, ""]]],
    ["it.g10.programming", 10, "Програмиране и изкуствен интелект", IT10, "", [["it.g10.algorithm-props", 3, "2"], ["it.g10.pseudocode", 3, "2"], ["it.g10.data", 3, "2"], ["it.g10.ai", 3, "2"]]]
  ];

  (function applyCatalog() {
    var ready = {}, units = [], out = [], used = {}, nextOrder = {};
    skills.forEach(function (s) {
      ready[s.id] = s;
      var p = planned[s.id];
      if (p) { if (!s.title) s.title = p.title; if (!s.summary) s.summary = p.summary; if (!s.prereqs) s.prereqs = p.prereqs.slice(); }
    });
    CAT.forEach(function (row, ui) {
      var unitId = row[0], grade = row[1];
      units.push({ id: unitId, subject: S, title: row[2], grade: grade, order: ui + 1 });
      row[5].forEach(function (it) {
        var id = it[0], s = ready[id] || planned[id];
        if (!s || used[id]) { if (window.console) console.warn("ИТ: каталогът сочи липсващо или повторено умение " + id); return; }
        used[id] = true;
        nextOrder[grade] = (nextOrder[grade] || 0) + 1;
        s.unitId = unitId; s.grade = grade; s.order = nextOrder[grade];
        s.source = { doc: row[3], page: it[1] };
        if (it[2]) s.source.topic = it[2];
        if (row[4]) s.source.note = row[4];
        out.push(s);
      });
    });
    skills.forEach(function (s) { if (!used[s.id] && window.console) console.warn("ИТ: умението " + s.id + " не е в каталога"); });
    K.registerUnits(units);
    skills = out;
  })();

  K.registerSkills(skills);
})(window.KOREN);
