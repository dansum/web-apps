/* Корен — регистър на съдържанието. Зарежда се първи. Собственик: координатор.
   v0.6.12: зареждане при нужда. index.html зарежда само data/catalog.js – списъка на уменията без уроци и задачи
   (създава го koren/tools/build-catalog.js). Файловете на предметите (data/math.js и др.) идват с K.loader,
   когато са нужни. Тогава registerSkills допълва вече познатите умения, вместо да ги добавя втори път. */
window.KOREN = window.KOREN || {};
(function (K) {
  K.content = K.content || { subjects: [], units: [], skills: [], generators: {} };
  var seen = { subject: {}, unit: {}, skill: {} };
  function known(kind, id) { return K.catalogMode && id && seen[kind][id]; }
  K.registerSubject = function (s) {
    if (known("subject", s && s.id)) return;
    K.content.subjects.push(s); if (s && s.id) seen.subject[s.id] = s;
  };
  K.registerUnits = function (arr) {
    arr.forEach(function (u) { if (known("unit", u && u.id)) return; K.content.units.push(u); if (u && u.id) seen.unit[u.id] = u; });
  };
  K.registerSkills = function (arr) {
    arr.forEach(function (s) {
      var old = known("skill", s && s.id);
      // Същият обект остава (индексът на ядрото и връзките към него не се губят); добавят се урокът, задачите и генераторът.
      if (old) { Object.keys(s).forEach(function (k) { old[k] = s[k]; }); old.stub = false; addExtra(old); return; }
      K.content.skills.push(s); if (s && s.id) { seen.skill[s.id] = s; addExtra(s); }
    });
  };
  /* v0.7.4: обяснение само от сметка („S = 8 · 4 : 2 = 16 cm².“) не казва защо се смята така.
     Тогава отпред идва правилото от първата подсказка, казано с „ние“: „Събери страните.“ → „Събираме страните.“
     Където подсказката не стига (само въпрос или само указание), изречението е в WHY. */
  var L = "а-яА-Я", VERB = { "събери": "събираме", "извади": "изваждаме", "умножи": "умножаваме", "раздели": "делим", "намери": "намираме", "преброй": "броим",
    "прочети": "прочитаме", "замести": "заместваме", "запиши": "записваме", "приведи": "привеждаме", "разложи": "разлагаме", "подреди": "подреждаме",
    "построй": "построяваме", "означи": "означаваме", "търси": "търсим", "търсиш": "търсим", "гледай": "гледаме", "определи": "определяме", "провери": "проверяваме",
    "премести": "преместваме", "пиши": "пишем", "пази": "пазим", "започни": "започваме", "вземи": "вземаме", "приложи": "прилагаме", "добави": "добавяме", "прибави": "прибавяме",
    "тръгни": "тръгваме", "направи": "правим", "намериш": "намерим", "внимавай": "внимаваме", "стигни": "стигаме", "пресметни": "пресмятаме", "плащаш": "плащаме", "спуснеш": "спуснем", "избираш": "избираме", "виж": "гледаме" };
  var WHY = [
    [/^Започни от най-голямото число/, "Събираме стойностите на всички пари."],
    [/^Преброй колко са на картинката/, function (x) { return /\+/.test(x) ? "Събираме, защото стават повече." : "Изваждаме, защото остават по-малко."; }],
    [/^Събери двете части/, "Цялата отсечка е двете части заедно."],
    [/^От сбора извади известното/, "Неизвестното събираемо е сборът без известното."],
    [/^Извади по-малкото|^„С колко повече“ се намира|^Намери в таблицата числата|^Едно деление на скалата/, function (x) { return /\+/.test(x) ? "Събираме двете числа." : "„С колко“ значи, че от по-голямото число вадим по-малкото."; }],
    [/^Делението е обратно на умножението/, "Делението е обратно на умножението."],
    [/^Събери дължините на трите страни/, "Обиколката е сборът от дължините на всички страни."],
    [/^Първо: колко (книги стават|са всички ученици)/, "Първо намираме колко са всички, после изваждаме."],
    [/^Първо: колко молива/, "Първо намираме колко са всички моливи, после вадим раздадените."],
    [/^Обиколката е сборът на трите страни/, "Обиколката е сборът на трите страни. Затова вадим двете известни."],
    [/^Събери първо числата, които/, "Числата може да се събират в друг ред. Започваме с тези, които дават кръгла десетица."],
    [/^Умножи първо \d+ · \d+ = /, "Множителите може да се умножават в друг ред. Започваме с тези, които дават кръгло число."],
    [/^Преброй равните части/, "Лентата е от равни части, затова делим цялата дължина на броя им."],
    [/^На всеки пълен ред има/, "Първо намираме колко топчета са в пълните групи, после колко остават."],
    [/^Следи стъпка по стъпка/, "Слизат – изваждаме. Качват се – събираме."],
    [/^Прочети цените, които ти трябват/, "Първо намираме цената на всички покупки, после рестото."],
    [/^Преброй всички точки/, "Търсим една от равните части, затова делим."],
    [/^Подреди числата едно под друго: умаляемото/, "Изваждаме отдясно наляво и проверяваме със събиране."],
    [/^Намери лицето на всяка от четирите части/, "Лицето на целия правоъгълник е сборът от четирите части."],
    [/^Знаменателите са равни\.$/, "Знаменателите са равни, затова сравняваме числителите."],
    [/^Кутиите са \d+\. Запиши/, "Кутиите тежат еднакво, затова делим общата маса на броя им."],
    [/^Горната стена е еднаква с долната/, "Горната стена е правоъгълник с дължината и ширината на тялото."],
    [/^(Колко пъти по 100 m има|Колко mm е спаднало|С колко mm е намаляло)/, "На всеки 100 m височина налягането намалява с 10 mm."],
    [/^Кой катет лежи срещу ъгъла от 30/, "Катетът срещу ъгъл 30° е половината от хипотенузата."],
    [/^Гледай △ABC\. Какъв е ъгълът при B/, "В △ABC ъгълът при B е прав, затова другите два имат сбор 90°."],
    [/^M и N са средите на две страни/, "MN е средна отсечка. Тя е половината от третата страна."],
    [/^Бедрата са равни – трапецът е равнобедрен/, "В равнобедрен трапец ъглите при едната основа са равни, а двата ъгъла при едно бедро имат сбор 180°."],
    [/^Двата ъгъла се опират на една и съща дъга/, "Централният ъгъл е два пъти по-голям от вписания върху същата дъга."],
    [/^Гледай четириъгълника с върхове C, H/, "Двете основи на височините, C и H са върхове на четириъгълник с два прави ъгъла. Другите два ъгъла имат сбор 180°."],
    [/^Определи вида на двойката ъгли/, function (x) { return /180°/.test(x) ? "Правите са успоредни и тези два ъгъла имат сбор 180°." : "Правите са успоредни, затова тези два ъгъла са равни."; }],
    [/^Двата ъгъла са при една страна/, "Двата ъгъла са при една страна на успоредника и имат сбор 180°."],
    [/^Двата отбелязани ъгъла имат общо рамо/, "Двата ъгъла са съседни и имат сбор 180°."],
    [/^Радиусите към допирните точки са/, "Радиусите към допирните точки са перпендикулярни на допирателните. В четириъгълника остават два ъгъла със сбор 180°."],
    [/^Северният полюс е на 90° с\.ш\./, ""],
    [/^S = p · r/, "Лицето е S = p · r, където p е половината от обиколката. Затова r = S : p."],
    [/^Възрастите растат отдолу/, "Децата са в най-долната лента. Събираме момчетата и момичетата."],
    [/^Механичният прираст идва/, "Механичният прираст е разликата между заселените и изселените."],
    [/^Естественият прираст не зависи/, "Естественият прираст е разликата между родените и починалите."],
    [/^Прочети координатите: A\(/, "AB е хипотенуза на правоъгълен триъгълник. Катетите са разликите в x и в y."],
    [/^Обиколката е сборът от дължините на всички страни\. Правоъг/, "Обиколката е сборът от дължините на всички страни."],
    [/^Кои оценки са /, "Събираме броя на учениците от тези стълбове."],
    [/^√\d+ · √\d+ = /, function (x) { return /– рационално/.test(x) ? "Под корена се получава точен квадрат, затова числото е рационално." : ""; }],
    [/^S = 4 · π|^V = \(4\/3\)/, function (x) { return x.charAt(0) === "S" ? "Повърхнината на сфера е 4 · π · r<sup>2</sup>." : "Обемът на кълбо е (4/3) · π · r<sup>3</sup>."; }],
    [/^D = b² − 4ac/, "Дискриминантата е D = b² − 4ac."],
    [/^Острите ъгли имат сбор 90°\. Колко/, "Другият остър ъгъл също е 45°, затова двата катета са равни."]
  ];
  function plain(t) { return String(t == null ? "" : t).replace(/<[^>]+>/g, ""); }
  function bareExpl(x) { return (plain(x).match(new RegExp("[" + L + "]{4,}", "g")) || []).filter(function (w) { return !/^(затова|значи|отговор|проверка)$/i.test(w); }).length < 2; }
  function rule(e) {
    var h = String((e.hints || [])[0] || ""), x = plain(e.explanation), i, r;
    // правилото вече е вътре: „…, защото…“, „1 км е 1000 м“, броене на нотите, готово увеличение
    if (!h || /защото|^По формулата|^1 \S+ е |^Броим от|^Увеличението е|^Десет и|^От a/.test(x)) return "";
    for (i = 0; i < WHY.length; i++) if (WHY[i][0].test(plain(h))) { r = WHY[i][1]; return typeof r === "function" ? r(x) : r; }
    return (h.match(/[^.!?]+(?:[.!?](?!\s|$)[^.!?]*)*[.!?]*(?:\s+|$)/g) || []).filter(function (s) { return !/\?\s*$/.test(s); }).join("").trim()
      .replace(new RegExp("(^|[^" + L + "])([" + L + "]+)(?![" + L + "])", "g"), function (m, a, w) {
        var v = VERB[w.toLowerCase()] || (w === "Дели" ? "делим" : w === "Брой" ? "броим" : ""); return v ? a + (w.charAt(0) !== w.charAt(0).toLowerCase() ? v.charAt(0).toUpperCase() + v.slice(1) : v) : m;
      });
  }
  K.isBareExplanation = bareExpl; K.explanationRule = rule;
  // „със 7“, „със 100“ (седем, седемнайсет, сто); големите числа се групират: „11 880“. Двоичните числа и кодът не се пипат.
  function tidy(t) {
    if (typeof t !== "string" || /<(code|pre)/i.test(t)) return t;
    return t.replace(/(\d)%(?!\s*[\dA-Za-z(])/g, "$1 %").replace(/(^|[\s(„])([сС]) (?=(?:7\d*|17|17\d{3}|1\d\d|1\d{5})(?![\d]))(?!11[26])/g, "$1$2ъс ")
      .replace(/(^|[^\d,.#A-Za-z_"'=\/-])(\d{5,7})(?![\dA-Za-z_"'])/g, function (m, a, n) { return /^[01]+$/.test(n) && !/^10+$/.test(n) ? m : a + n.replace(/\B(?=(\d{3})+$)/g, " "); });
  }
  // „… над екватора: h = 90° − φ. h = 90° − φ = 19°“ – формулата не се пише два пъти подред.
  function noRepeat(r, x) { return r && r.replace(/: ([^:]+)\.\s*$/, function (m, f) { return /=/.test(f) && x.indexOf(plain(f)) === 0 ? "." : m; }); }
  function tidyEx(e) {
    if (!e) return e;
    ["prompt", "explanation"].forEach(function (k) { e[k] = tidy(e[k]); });
    if (Array.isArray(e.hints)) e.hints = e.hints.map(tidy);
    if (e.fig && e.fig.alt) e.fig.alt = tidy(e.fig.alt);
    return e;
  }
  K.registerGenerator = function (name, fn) {
    K.content.generators[name] = function (rng) {
      var e = fn(rng), r;
      if (e && e.explanation && /\d/.test(e.explanation) && bareExpl(e.explanation) && (r = noRepeat(rule(e), plain(e.explanation))) && plain(e.explanation).indexOf(plain(r).replace(/[.\s]+$/, "")) < 0) e.explanation = r + (/[.!?…]$/.test(plain(r)) ? " " : ". ") + e.explanation;
      return tidyEx(e);
    };
  };
  /* v0.7.0: още задачи към умения от друг файл (data/tasks-*.js), напр. задачи с картинка.
     K.registerTasks({ "умение": [задача, …] })            – добавят се след готовите задачи на умението;
     K.registerTaskGenerator("умение", "име", fn)          – задачите от fn се редуват с тези от генератора на умението.
     Задача с картинка: fig: { alt, svg } – SVG с класовете на .lesson-fig. Редът на файловете няма значение. */
  var extra = {}, extraGen = {};
  function addExtra(s) {
    var x = extra[s.id], g = extraGen[s.id];
    if (x) { s.exercises = (s.exercises || []).concat(x); delete extra[s.id]; }
    if (g) {
      delete extraGen[s.id];
      var own = s.generator, G = K.content.generators;
      if (!own) { s.generator = g; return; }
      G["mix:" + s.id] = function (rng) { return (rng() < 0.5 || typeof G[own] !== "function" ? G[g] : G[own])(rng); };
      G["mix:" + s.id].parts = [own, g];
      s.generator = "mix:" + s.id;
    }
  }
  function ready(id) { var s = seen.skill[id]; return s && !s.stub ? s : null; }
  K.registerTasks = function (map) {
    Object.keys(map || {}).forEach(function (id) {
      extra[id] = (extra[id] || []).concat(map[id]);
      var s = ready(id); if (s) addExtra(s);
    });
  };
  K.registerTaskGenerator = function (id, name, fn) {
    K.registerGenerator(name, fn); extraGen[id] = name;
    var s = ready(id); if (s) addExtra(s);
  };
  /* v0.6.13: картинки и схеми в уроците (data/figures-*.js).
     K.registerFigures([{ id, skills: ["умение", {id: "умение", after: 1}], title, alt, caption, svg }])
     after = след кой блок на урока (от 0); без него – след първия. svg е SVG с класовете от css/style.css (.lesson-fig). */
  K.registerFigures = function (arr) {
    var C = K.content, F = C.figures = C.figures || {}, M = C.figureSkills = C.figureSkills || {};
    (arr || []).forEach(function (f) {
      if (!f || !f.id || F[f.id] || typeof f.svg !== "string") return;
      F[f.id] = f;
      (f.skills || []).forEach(function (x) {
        var sid = typeof x === "string" ? x : x && x.id, after = x && typeof x.after === "number" ? x.after : 0;
        if (sid) (M[sid] = M[sid] || []).push({ figure: f.id, after: after });
      });
    });
  };
  K.figuresFor = function (skillId) {
    var C = K.content, M = C.figureSkills || {}, F = C.figures || {};
    return (M[skillId] || []).map(function (x) { var f = F[x.figure]; return f ? { fig: f, after: x.after } : null; }).filter(Boolean);
  };
  // v0.5: клончета (data/branches.js). Списъкът и уменията им идват от ядрото: KOREN.branches(), KOREN.branch(id).
  K.registerBranch = function (b) { (K.content.branches = K.content.branches || []).push(b); };
  K.branches = function (f) { return K.engine && K.engine.branches ? K.engine.branches(f) : []; };
  K.branch = function (id) { return K.engine && K.engine.branch ? K.engine.branch(id) : null; };

  /* ---------- Зареждане на предметите при нужда ----------
     K.loader.ensure(["math", "physics"]) / ensureSkill(id) / ensureAll() → Promise (true, ако всичко се зареди).
     Без каталог (напр. в проверките с Node) всичко е заредено и Promise-ът се изпълнява веднага. */
  var loaded = {}, pending = {}, skipped = {};
  // Без видеата и схемите уроците и задачите работят. Ако такъв файл не дойде, не спираме детето; опитваме пак при следващия предмет.
  function optional(f) { return /^(resources|figures-)/.test(f); }
  function base() {
    var s = typeof document !== "undefined" && document.querySelector && document.querySelector('script[src$="data/catalog.js"]');
    return s ? s.getAttribute("src").replace(/catalog\.js$/, "") : "data/";
  }
  function loadFile(f) {
    if (loaded[f]) return Promise.resolve(true);
    if (pending[f]) return pending[f];
    pending[f] = new Promise(function (resolve) {
      var el = document.createElement("script");
      el.src = base() + f + (K.catalog && K.catalog.v ? "?v=" + K.catalog.v : "");
      el.async = false;
      el.onload = function () { loaded[f] = true; delete pending[f]; resolve(true); if (K.loader.onload) K.loader.onload(f); };
      el.onerror = function () { delete pending[f]; if (optional(f)) skipped[f] = true; resolve(optional(f)); };
      document.head.appendChild(el);
    });
    return pending[f];
  }
  function filesFor(subjects) {
    var map = (K.catalog && K.catalog.files) || {}, out = ((K.catalog && K.catalog.extra) || []).slice();   // напр. връзките към видеа (resources.js)
    subjects.forEach(function (id) { (map[id] || []).forEach(function (f) { if (out.indexOf(f) < 0) out.push(f); }); });
    return out;
  }
  function all(list) { return Promise.all(list.map(loadFile)).then(function (r) { return r.every(Boolean); }); }
  K.loader = {
    active: function () { return !!K.catalogMode; },
    isLoaded: function (subjectId) { return !K.catalogMode || filesFor([subjectId]).every(function (f) { return loaded[f] || skipped[f]; }); },
    allLoaded: function () { return !K.catalogMode || Object.keys((K.catalog && K.catalog.files) || {}).every(K.loader.isLoaded); },
    loadedCount: function () { return Object.keys(loaded).length; },
    ensure: function (subjects) { return K.catalogMode ? all(filesFor(subjects || [])) : Promise.resolve(true); },
    ensureSkill: function (id) {
      if (!K.catalogMode) return Promise.resolve(true);
      var s = seen.skill[id];
      return K.loader.ensure(s ? [s.subject] : Object.keys((K.catalog && K.catalog.files) || {}));
    },
    ensureAll: function () { return K.catalogMode ? K.loader.ensure(Object.keys((K.catalog && K.catalog.files) || {})) : Promise.resolve(true); }
  };
})(window.KOREN);
