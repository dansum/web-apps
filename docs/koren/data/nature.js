/* Корен — Човекът и природата, 3.–6. клас. Собственик: агент Човекът и природата (ЧП).
   Източник: учебните програми на МОН по „Човекът и природата“ за 3.–6. клас
   (koren/sources/mon/other-subjects.json) и Наредба № 5, прил. 14.
   Каталог: всички теми и очаквани резултати като умения. Умение без урок е planned.
   Генераторите получават rng() → [0,1) от ядрото и връщат нова задача. Имената им започват с „nat“.
   Файлът се сглобява от koren/tmp/nature/p*.js (build.sh). */
(function (K) {
  "use strict";
  var S = "nature";

  /* ---------- помощни функции за статичните задачи ---------- */
  function N(prompt, answer, hints, explanation, unit, tolerance) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tolerance != null) e.tolerance = tolerance;
    else if (typeof answer === "number" && answer % 1 !== 0) e.tolerance = 0.001;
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
  /* число за показване: десетична запетая, минус като „−“ */
  function fmt(x) { return String(round(x, 6)).replace(".", ",").replace(/^-/, "−"); }
  function num(prompt, answer, hints, explanation, unit, tol) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    if (tol != null) e.tolerance = tol;
    else if (answer % 1 !== 0) e.tolerance = 0.001;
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
  /* генератор от банка: всеки ред е [въпрос, верен, [грешни], [подсказки], обяснение] */
  function bankGen(rows) {
    return function (rng) {
      var r = pick(rng, rows);
      return choiceEx(rng, r[0], r[1], shuffle(rng, r[2]), r[3], r[4]);
    };
  }

  K.registerSubject({ id: "nature", name: "Човекът и природата", color: "#3CB44B", icon: "🌿" });

  /* ---------- раздели: по клас и тема от учебната програма ---------- */
  var UNITS = [
    ["nature.g3.matter", 3, "Тела и вещества"],
    ["nature.g3.living", 3, "Организмите и тяхната среда"],
    ["nature.g3.body", 3, "Тялото и здравето"],
    ["nature.g4.matter", 4, "Тела и вещества"],
    ["nature.g4.motion", 4, "Движение и енергия"],
    ["nature.g4.living", 4, "Организмите и тяхната среда"],
    ["nature.g4.body", 4, "Човекът и здравето"],
    ["nature.g5.bodies", 5, "Тела и вещества"],
    ["nature.g5.heat", 5, "Топлинни явления"],
    ["nature.g5.space", 5, "Земята и Космосът"],
    ["nature.g5.mixtures", 5, "Вещества и смеси"],
    ["nature.g5.air", 5, "Въздух"],
    ["nature.g5.water", 5, "Вода и водни разтвори"],
    ["nature.g5.cells", 5, "Клетъчен строеж"],
    ["nature.g5.processes", 5, "Жизнени процеси"],
    ["nature.g5.human", 5, "Жизнени процеси при човека"],
    ["nature.g5.unity", 5, "Единство на природата"],
    ["nature.g6.motion", 6, "Движение и сили"],
    ["nature.g6.electricity", 6, "Електрични и магнитни явления"],
    ["nature.g6.particles", 6, "Вещества и градивните им частици"],
    ["nature.g6.reactions", 6, "Вещества и химични реакции"],
    ["nature.g6.applications", 6, "Значение на веществата и реакциите"],
    ["nature.g6.organisms", 6, "Жизнени процеси при многоклетъчните"],
    ["nature.g6.human", 6, "Човешкият организъм"],
    ["nature.g6.unity", 6, "Единство на природата"]
  ];
  K.registerUnits(UNITS.map(function (u, i) {
    return { id: u[0], subject: S, title: u[2], grade: u[1], order: i + 1 };
  }));

  var DOC = {
    3: "УП Човекът и природата, 3 кл.", 4: "УП Човекът и природата, 4 кл.",
    5: "УП Човекът и природата, 5 кл.", 6: "УП Човекът и природата, 6 кл."
  };

  /* ---------- каталог ----------
     [id, раздел, заглавие, summary, страница, тема в УП, предпоставки, бележка]
     Редът в масива е редът в годината (order). Страниците са на PDF файла на програмата. */
  var CAT = [
    /* ===== 3. клас ===== */
    ["nature.g3.bodies-substances", "nature.g3.matter", "Тела и вещества", "Научаваш, че телата са изградени от вещества и имат обем и маса.", 3, "1", []],
    ["nature.g3.materials", "nature.g3.matter", "Свойства на материалите", "Сравняваш материали по прозрачност, твърдост и дали пропускат вода и ги свързваш с употребата им.", 3, "1", ["nature.g3.bodies-substances"]],
    ["nature.g3.states", "nature.g3.matter", "Твърди тела, течности и газове", "Различаваш твърди тела, течности и газове по това дали текат и имат ли собствена форма и обем.", 3, "1", ["nature.g3.bodies-substances"]],
    ["nature.g3.air-water", "nature.g3.matter", "Въздух и вода", "Научаваш основните свойства на въздуха и водата и защо те са важни за живота.", 3, "1", ["nature.g3.states"]],
    ["nature.g3.clean-water-air", "nature.g3.matter", "Чиста вода и чист въздух", "Даваш примери за замърсяване на водата и въздуха и за начини да ги пазим.", 3, "1", ["nature.g3.air-water"]],
    ["nature.g3.living-nonliving", "nature.g3.living", "Живо и неживо", "Различаваш живите организми от неживите тела по храненето, растежа и размножаването.", 3, "2", []],
    ["nature.g3.organism-groups", "nature.g3.living", "Растения, гъби и животни", "Групираш живите организми на растения, гъби и животни.", 3, "2", ["nature.g3.living-nonliving"]],
    ["nature.g3.plant-needs", "nature.g3.living", "От какво се нуждаят растенията", "Научаваш, че растенията сами си правят храна с вода, въздух и светлина.", 3, "2", ["nature.g3.organism-groups"]],
    ["nature.g3.animal-food", "nature.g3.living", "Растителноядни, месоядни и всеядни", "Групираш животните според храната, която ядат.", 3, "2", ["nature.g3.organism-groups"]],
    ["nature.g3.habitats", "nature.g3.living", "Среда на живот и приспособления", "Свързваш растенията и животните с тяхната среда и даваш примери за приспособления.", 3, "2", ["nature.g3.organism-groups"]],
    ["nature.g3.animal-movement", "nature.g3.living", "Как се движат животните", "Описваш начините, по които се движат животните: ходене, летене, плуване, пълзене.", 2, "Очаквани резултати", ["nature.g3.habitats"]],
    ["nature.g3.food-chains", "nature.g3.living", "Хранителни вериги", "Съставяш проста хранителна верига от растение и животни.", 3, "2", ["nature.g3.plant-needs", "nature.g3.animal-food"]],
    ["nature.g3.protect-nature", "nature.g3.living", "Да пазим природата", "Даваш примери как да опазваме растенията, животните и тяхната среда.", 3, "2", ["nature.g3.habitats"]],
    ["nature.g3.body-organs", "nature.g3.body", "Органите на човешкото тяло", "Разпознаваш мозъка, сърцето, белите дробове, стомаха и червата и знаеш за какво служат.", 4, "2", []],
    ["nature.g3.skeleton-muscles", "nature.g3.body", "Скелет и мускули", "Научаваш как скелетът и мускулите държат и движат тялото и как се помага при малка травма.", 4, "2", ["nature.g3.body-organs"]],
    ["nature.g3.hygiene", "nature.g3.body", "Стойка и хигиена", "Научаваш правила за правилна стойка и за грижа за зъбите.", 4, "2", ["nature.g3.skeleton-muscles"]],
    ["nature.g3.healthy-food", "nature.g3.body", "Здравословно хранене", "Избираш полезни храни и начини на хранене, които помагат за растежа и здравето.", 4, "2", ["nature.g3.body-organs"]],

    /* ===== 4. клас ===== */
    ["nature.g4.substance-properties", "nature.g4.matter", "Свойства на веществата", "Сравняваш вещества по това дали горят, привличат ли се от магнит, провеждат ли топлина, разтварят ли се и плават ли.", 4, "1", ["nature.g3.materials"]],
    ["nature.g4.soil", "nature.g4.matter", "Почвата", "Научаваш от какво е съставена почвата и от какво зависи плодородието ѝ.", 4, "1", ["nature.g4.substance-properties"]],
    ["nature.g4.thermometer", "nature.g4.matter", "Термометър и температура", "Измерваш температура в градуси Целзий и разчиташ термометър.", 4, "1", ["math.numbers.to-100"]],
    ["nature.g4.water-states", "nature.g4.matter", "Трите състояния на водата", "Описваш как ледът, водата и водните пари преминават едно в друго при нагряване и охлаждане.", 4, "1", ["nature.g4.thermometer", "nature.g3.states"]],
    ["nature.g4.water-cycle", "nature.g4.matter", "Кръговрат на водата", "Проследяваш по схема кръговрата на водата и видовете валежи.", 4, "1", ["nature.g4.water-states"]],
    ["nature.g4.pollution", "nature.g4.matter", "Замърсяване на въздуха, водата и почвата", "Изброяваш замърсители на въздуха, водата и почвата и начини да ги пазим.", 4, "1", ["nature.g4.soil", "nature.g3.clean-water-air"]],
    ["nature.g4.motion-types", "nature.g4.motion", "Видове движение", "Разпознаваш праволинейно и криволинейно движение, въртене и трептене.", 4, "2", [], "темата е на стр. 4–6"],
    ["nature.g4.sound", "nature.g4.motion", "Звук и шум", "Научаваш, че звукът идва от трептящи тела и че силният шум вреди на здравето.", 4, "2", ["nature.g4.motion-types"], "темата е на стр. 4–6"],
    ["nature.g4.light", "nature.g4.motion", "Светлина", "Даваш примери за източници на светлина и научаваш, че тя се разпространява по права линия.", 4, "2", [], "темата е на стр. 4–6"],
    ["nature.g4.forces", "nature.g4.motion", "Сили около нас", "Даваш примери как мускулната сила, земното притегляне и триенето променят движението и формата на телата.", 4, "2", ["nature.g4.motion-types"], "темата е на стр. 4–6"],
    ["nature.g4.energy", "nature.g4.motion", "Енергия и пестене на енергия", "Изброяваш видове енергия, как ги ползваме и как да пестим енергия.", 4, "2", ["nature.g4.forces"], "темата е на стр. 4–6"],
    ["nature.g4.earth-moon", "nature.g4.motion", "Земята и Луната", "Описваш формата и движението на Земята и свързваш деня и нощта с въртенето ѝ.", 4, "2", ["nature.g4.light"], "темата е на стр. 4–6"],
    ["nature.g4.solar-system", "nature.g4.motion", "Слънчевата система", "Разграничаваш звезда, планета и спътник и назоваваш планетите от Слънчевата система.", 4, "2", ["nature.g4.earth-moon"], "темата е на стр. 4–6"],
    ["nature.g4.plant-life", "nature.g4.motion", "Как живеят растенията", "Описваш по схема как растението прави храна, отделя кислород и се размножава.", 4, "2", ["nature.g3.plant-needs"], "темата е на стр. 4–6"],
    ["nature.g4.animal-life", "nature.g4.motion", "Дишане и развитие при животните", "Различаваш животни, които дишат с бели дробове или с хриле, и такива, които снасят яйца или раждат малки.", 4, "2", ["nature.g3.animal-food"], "темата е на стр. 4–6"],
    ["nature.g4.energy-living", "nature.g4.motion", "Енергията на живите организми", "Обясняваш откъде организмите получават енергия и за какво я използват.", 4, "2", ["nature.g4.energy", "nature.g4.plant-life"], "темата е на стр. 4–6"],
    ["nature.g4.vertebrates", "nature.g4.living", "Гръбначни и безгръбначни животни", "Групираш животните на безгръбначни и гръбначни, а гръбначните — на риби, земноводни, влечуги, птици и бозайници.", 6, "3", ["nature.g4.animal-life"]],
    ["nature.g4.communities", "nature.g4.living", "Съобщества", "Различаваш естествени и изкуствени съобщества и хранителните връзки в тях.", 6, "3", ["nature.g4.vertebrates", "nature.g3.food-chains"]],
    ["nature.g4.nature-balance", "nature.g4.living", "Равновесието в природата", "Назоваваш дейности на човека, които нарушават равновесието в природата, и мерки за опазването ѝ.", 6, "3", ["nature.g4.communities", "nature.g4.pollution"]],
    ["nature.g4.digestion-breathing", "nature.g4.body", "Органи за хранене и дишане", "Разпознаваш на схема органите, с които човек се храни и диша.", 6, "4", ["nature.g3.body-organs"]],
    ["nature.g4.growing-up", "nature.g4.body", "Растеж и съзряване", "Описваш как човек расте и какви промени настъпват в тялото през пубертета.", 6, "4", ["nature.g4.digestion-breathing"]],
    ["nature.g4.nutrients", "nature.g4.body", "Хранителни вещества", "Изброяваш въглехидрати, мазнини, белтъци, витамини и минерали и храните, които ги съдържат.", 6, "4", ["nature.g3.healthy-food"]],
    ["nature.g4.diseases", "nature.g4.body", "Заразни болести", "Научаваш какво причинява заразните болести и как да се пазиш от тях.", 6, "4", ["nature.g4.nutrients"]],
    ["nature.g4.harmful-habits", "nature.g4.body", "Вредни навици", "Разбираш защо никотинът, алкохолът и наркотиците вредят на здравето.", 3, "Очаквани резултати", ["nature.g4.diseases"]],

    /* ===== 5. клас ===== */
    ["nature.g5.volume-mass", "nature.g5.bodies", "Обем и маса", "Измерваш обем на течност и твърдо тяло с мерителен цилиндър и маса с везна.", 4, "1.1", ["nature.g3.bodies-substances", "math.decimals.intro"]],
    ["nature.g5.particles", "nature.g5.bodies", "Градивни частици", "Описваш с модел, че веществата са изградени от движещи се частици с разстояния между тях.", 4, "1.2", ["nature.g5.volume-mass", "nature.g3.states"]],
    ["nature.g5.diffusion", "nature.g5.bodies", "Дифузия", "Обясняваш дифузията с движението на частиците и даваш примери за нея.", 4, "1.2", ["nature.g5.particles"]],
    ["nature.g5.temperature", "nature.g5.heat", "Температура", "Измерваш положителни и отрицателни температури по скалата на Целзий и пресмяташ промяната им.", 4, "2.1", ["nature.g4.thermometer"]],
    ["nature.g5.expansion", "nature.g5.heat", "Топлинно разширение", "Обясняваш с примери как телата се разширяват при нагряване и се свиват при охлаждане.", 4, "2.1", ["nature.g5.temperature", "nature.g5.particles"]],
    ["nature.g5.heat-transfer", "nature.g5.heat", "Топлопроводност и конвекция", "Различаваш добри и лоши проводници на топлина и описваш конвекцията във въздуха и водата.", 5, "2.2", ["nature.g5.expansion"]],
    ["nature.g5.state-changes", "nature.g5.heat", "Преходи между състоянията", "Описваш топене, втвърдяване, изпарение, кипене и кондензация с примери.", 5, "2.2", ["nature.g5.temperature", "nature.g4.water-states"]],
    ["nature.g5.light-rays", "nature.g5.space", "Светлина, сянка и отражение", "Описваш с лъчи как светлината се разпространява, как се образува сянка и как светлината се отразява.", 5, "3.1", ["nature.g4.light"]],
    ["nature.g5.seasons", "nature.g5.space", "Сезоните", "Обясняваш смяната на сезоните с наклона на земната ос и обикалянето на Земята около Слънцето.", 5, "3.2", ["nature.g4.earth-moon"]],
    ["nature.g5.moon-phases", "nature.g5.space", "Фази на Луната и затъмнения", "Обясняваш фазите на Луната и слънчевите и лунните затъмнения с движението на Земята и Луната.", 5, "3.2", ["nature.g5.light-rays", "nature.g4.earth-moon"]],
    ["nature.g5.gravity-orbits", "nature.g5.space", "Гравитация и орбити", "Свързваш движението на планетите и спътниците по орбити с гравитационните сили.", 5, "3.2", ["nature.g4.solar-system"]],
    ["nature.g5.planets", "nature.g5.space", "Земна група и газови гиганти", "Разделяш планетите от Слънчевата система на планети от земната група и газови гиганти.", 5, "3.2", ["nature.g5.gravity-orbits"]],
    ["nature.g5.space-exploration", "nature.g5.space", "Космически изследвания", "Назоваваш основни моменти от развитието на космонавтиката: спътници, сонди и станции.", 5, "3.3", ["nature.g5.gravity-orbits"]],
    ["nature.g5.stars", "nature.g5.space", "Звезди и галактики", "Разпознаваш Голяма и Малка мечка и Полярната звезда и описваш Слънцето като звезда от Млечния път.", 5, "3.3", ["nature.g5.planets"]],
    ["nature.g5.mixtures", "nature.g5.mixtures", "Вещества и смеси", "Различаваш вещества от смеси и еднородни от нееднородни смеси.", 6, "Част II, 1.1", ["nature.g5.particles"]],
    ["nature.g5.separation", "nature.g5.mixtures", "Разделяне на смеси", "Избираш метод за разделяне на смес: пресяване, утаяване, филтруване, изпаряване, с магнит.", 6, "Част II, 1.2", ["nature.g5.mixtures"]],
    ["nature.g5.mixtures-use", "nature.g5.mixtures", "Смесите около нас", "Даваш примери за значението на веществата и смесите — храни, лекарства, сплави — и спазваш правилата за безопасни опити.", 6, "Част II, 1.3", ["nature.g5.mixtures"]],
    ["nature.g5.air-composition", "nature.g5.air", "Състав на въздуха", "Описваш въздуха като смес от азот, кислород, въглероден диоксид и други газове и пресмяташ дела им.", 6, "Част II, 2.1", ["nature.g5.mixtures", "math.fractions.of-number"]],
    ["nature.g5.oxygen-co2", "nature.g5.air", "Кислород и въглероден диоксид", "Свързваш кислорода с горенето и дишането, а въглеродния диоксид — с храненето на растенията и климата.", 6, "Част II, 2.2", ["nature.g5.air-composition"]],
    ["nature.g5.air-pollution", "nature.g5.air", "Чист въздух", "Посочваш източници на замърсяване на въздуха и начини да го пазим чист.", 6, "Част II, 2.3", ["nature.g5.oxygen-co2"], "темата е на стр. 6–7"],
    ["nature.g5.water-properties", "nature.g5.water", "Свойства на водата", "Описваш свойствата на водата и особеното ѝ поведение при 4 °C.", 7, "Част II, 3.1", ["nature.g5.state-changes"]],
    ["nature.g5.solutions", "nature.g5.water", "Водни разтвори", "Описваш разтвора като еднородна смес от разтворител и разтворено вещество и различаваш наситен от ненаситен разтвор.", 7, "Част II, 3.2", ["nature.g5.water-properties", "nature.g5.mixtures"]],
    ["nature.g5.solubility", "nature.g5.water", "Разтворимост", "Делиш веществата на разтворими, малко разтворими и практически неразтворими във вода.", 7, "Част II, 3.2", ["nature.g5.solutions"]],
    ["nature.g5.clean-water", "nature.g5.water", "Чиста вода", "Даваш примери за замърсители на водата и описваш как се пречиства водата.", 7, "Част II, 3.3", ["nature.g5.solubility", "nature.g5.separation"], "темата е на стр. 7–8"],
    ["nature.g5.cell", "nature.g5.cells", "Клетката", "Описваш клетката и нейните части: мембрана, цитоплазма и наследствено вещество.", 8, "Част III, 1", ["nature.g3.living-nonliving"]],
    ["nature.g5.unicellular", "nature.g5.cells", "Едноклетъчни и многоклетъчни", "Различаваш едноклетъчни и многоклетъчни организми и даваш примери.", 8, "Част III, 1", ["nature.g5.cell"]],
    ["nature.g5.microscope", "nature.g5.cells", "Лупа и микроскоп", "Научаваш как работят лупата и микроскопът и пресмяташ увеличението.", 8, "Част III, 1", ["nature.g5.cell", "math.arith.multiplication-table"]],
    ["nature.g5.nutrition", "nature.g5.processes", "Хранене", "Различаваш самостойно хранене (фотосинтеза) при растенията и несамостойно хранене при животните.", 8, "Част III, 2.1", ["nature.g5.cell", "nature.g4.plant-life", "nature.g5.oxygen-co2"]],
    ["nature.g5.digestion", "nature.g5.processes", "Храносмилане при животните", "Определяш органите на храносмилателната система и ролята на кръвта за храненето на клетките.", 8, "Част III, 2.1", ["nature.g5.nutrition"]],
    ["nature.g5.respiration", "nature.g5.processes", "Дишане", "Описваш дишането при растения и животни: приемане на кислород и отделяне на въглероден диоксид.", 8, "Част III, 2.2", ["nature.g5.nutrition"], "темата е на стр. 8–9"],
    ["nature.g5.excretion", "nature.g5.processes", "Отделяне", "Описваш как растенията и животните отделят ненужните вещества.", 9, "Част III, 2.3", ["nature.g5.respiration"]],
    ["nature.g5.human-digestion", "nature.g5.human", "Храносмилането при човека", "Посочваш органите на храносмилателната система на човека и правила за здравословно хранене.", 9, "Част III, 3.1", ["nature.g5.digestion", "nature.g4.nutrients"]],
    ["nature.g5.human-breathing", "nature.g5.human", "Дишането при човека", "Посочваш органите на дихателната система и обясняваш вредата от тютюнопушенето и замърсения въздух.", 10, "Част III, 3.2", ["nature.g5.respiration", "nature.g4.digestion-breathing"]],
    ["nature.g5.human-excretion", "nature.g5.human", "Отделянето при човека", "Посочваш органите на отделителната система и други органи с отделителна функция — бял дроб и кожа.", 10, "Част III, 3.3", ["nature.g5.excretion"]],
    ["nature.g5.living-nonliving", "nature.g5.unity", "Жива и нежива природа", "Сравняваш общите и различните свойства на живата и неживата природа.", 10, "Част IV, 1", ["nature.g5.cell", "nature.g5.particles"]],
    ["nature.g5.human-nature", "nature.g5.unity", "Човекът — част от природата", "Свързваш състоянието на околната среда със здравето на човека и даваш примери за опазване на природата.", 10, "Част IV, 2", ["nature.g5.living-nonliving", "nature.g5.air-pollution", "nature.g5.clean-water"], "темата е на стр. 10–11"],

    /* ===== 6. клас ===== */
    ["nature.g6.motion-types", "nature.g6.motion", "Видове движение", "Различаваш движенията по траектория (праволинейни и криволинейни) и по скорост (равномерни и неравномерни).", 5, "1.1", ["nature.g4.motion-types"]],
    ["nature.g6.speed", "nature.g6.motion", "Скорост, път и време", "Пресмяташ скорост, път и време при равномерно движение.", 5, "1.1", ["nature.g6.motion-types", "math.arith.division", "math.decimals.multiply-divide"]],
    ["nature.g6.road-safety", "nature.g6.motion", "Безопасно движение по пътищата", "Определяш фактори за безопасно движение и правила за пешеходци.", 5, "1.1", ["nature.g6.speed"]],
    ["nature.g6.force", "nature.g6.motion", "Сила", "Описваш силата с големина, посока и приложна точка, измерваш я в нютони и уравновесяваш две сили.", 5, "1.2", ["nature.g4.forces"]],
    ["nature.g6.gravity", "nature.g6.motion", "Сила на тежестта", "Обясняваш силата на тежестта с привличането на телата към центъра на Земята и я пресмяташ.", 5, "1.2", ["nature.g6.force"]],
    ["nature.g6.friction", "nature.g6.motion", "Триене", "Описваш силите на триене, ползата и вредата от тях при движенията на хора и превозни средства.", 5, "1.2", ["nature.g6.force"]],
    ["nature.g6.levers", "nature.g6.motion", "Лост и макара", "Описваш предимствата на лоста и макарата и намираш условието за равновесие на лост.", 5, "1.3", ["nature.g6.force", "math.ratio.proportion"]],
    ["nature.g6.pressure", "nature.g6.motion", "Натиск и налягане", "Пресмяташ налягане от силата на натиск и площта.", 5, "1.4", ["nature.g6.gravity", "math.geometry.area-rectangle"], "темата е на стр. 5–6"],
    ["nature.g6.fluid-pressure", "nature.g6.motion", "Атмосферно и хидростатично налягане", "Обясняваш как атмосферното налягане зависи от височината, а хидростатичното — от дълбочината.", 5, "1.4", ["nature.g6.pressure"], "темата е на стр. 5–6"],
    ["nature.g6.density", "nature.g6.motion", "Плътност", "Пресмяташ плътност на вещество от масата и обема на тялото.", 5, "1.4", ["nature.g5.volume-mass", "math.decimals.multiply-divide"], "темата е на стр. 5–6"],
    ["nature.g6.floating", "nature.g6.motion", "Плаване и потъване", "Описваш изтласкващата сила и условията за плаване и потъване на телата.", 5, "1.4", ["nature.g6.density", "nature.g6.fluid-pressure"], "темата е на стр. 5–6"],
    ["nature.g6.charges", "nature.g6.electricity", "Наелектризиране", "Обясняваш привличането и отблъскването на наелектризирани тела с електрични сили.", 6, "2.1", ["nature.g5.particles"]],
    ["nature.g6.atom", "nature.g6.electricity", "Строеж на атома", "Описваш опростено атома: ядро с протони и електрони около него.", 6, "2.1", ["nature.g6.charges"]],
    ["nature.g6.conductors", "nature.g6.electricity", "Проводници и изолатори", "Разграничаваш проводници и изолатори и даваш примери за приложението им.", 6, "2.2", ["nature.g6.atom"]],
    ["nature.g6.circuits", "nature.g6.electricity", "Електрическа верига", "Описваш батерията, лампата и прекъсвача и разчиташ схема на проста електрическа верига.", 6, "2.2", ["nature.g6.conductors"], "темата е на стр. 6–7"],
    ["nature.g6.current-effects", "nature.g6.electricity", "Действия на тока и безопасност", "Описваш топлинното, светлинното и механичното действие на тока и правилата за безопасност.", 6, "2.2", ["nature.g6.circuits"], "темата е на стр. 6–7"],
    ["nature.g6.magnets", "nature.g6.electricity", "Магнити и електромагнит", "Обясняваш привличането и отблъскването на магнитните полюси и действието на електромагнита.", 6, "2.3", ["nature.g6.current-effects"], "темата е на стр. 6–7"],
    ["nature.g6.atoms-molecules-ions", "nature.g6.particles", "Атоми, молекули и йони", "Различаваш атоми, молекули и йони — основните градивни частици на веществата.", 7, "Част II, 1.1", ["nature.g6.atom"]],
    ["nature.g6.element", "nature.g6.particles", "Химичен елемент", "Определяш химичния елемент като атоми и йони с еднакъв брой протони в ядрото.", 7, "Част II, 1.1", ["nature.g6.atoms-molecules-ions"]],
    ["nature.g6.simple-compound", "nature.g6.particles", "Прости и сложни вещества", "Различаваш прости и сложни вещества по състав или по модел.", 7, "Част II, 1.2", ["nature.g6.element", "nature.g5.mixtures"]],
    ["nature.g6.physical-chemical", "nature.g6.reactions", "Физични и химични промени", "Различаваш промени, при които веществото се запазва, от промени, при които се превръща в друго.", 8, "Част II, 2.1", ["nature.g6.simple-compound", "nature.g5.state-changes"]],
    ["nature.g6.reactions", "nature.g6.reactions", "Химична реакция", "Определяш изходни вещества и продукти и прилагаш закона за запазване на масата.", 8, "Част II, 2.1", ["nature.g6.physical-chemical"]],
    ["nature.g6.reaction-types", "nature.g6.reactions", "Съединяване и разлагане", "Разпознаваш реакции на химично съединяване и химично разлагане.", 8, "Част II, 2.1", ["nature.g6.reactions"]],
    ["nature.g6.oxygen", "nature.g6.reactions", "Кислород", "Описваш свойствата на кислорода и начини за получаването му.", 8, "Част II, 2.2", ["nature.g6.reaction-types", "nature.g5.oxygen-co2"]],
    ["nature.g6.hydrogen", "nature.g6.reactions", "Водород", "Описваш свойствата на водорода и начини за получаването му.", 8, "Част II, 2.3", ["nature.g6.reaction-types"]],
    ["nature.g6.iron", "nature.g6.reactions", "Желязо", "Описваш свойствата на желязото и корозията.", 8, "Част II, 2.4", ["nature.g6.oxygen"], "темата е на стр. 8–9"],
    ["nature.g6.combustion", "nature.g6.applications", "Горене и горива", "Описваш горенето като реакция с кислород и сравняваш горивата.", 9, "Част II, 3.1", ["nature.g6.oxygen"]],
    ["nature.g6.reaction-speed-heat", "nature.g6.applications", "Скорост и топлина на реакциите", "Даваш примери за бързи и бавни реакции и за реакции, които отделят или поглъщат топлина.", 9, "Част II, 3.2", ["nature.g6.combustion", "nature.g6.iron"]],
    ["nature.g6.environment", "nature.g6.applications", "Замърсители и екологични проблеми", "Свързваш серния диоксид, въглеродния оксид и въглеродния диоксид с киселинния дъжд, парниковия ефект и здравето.", 9, "Част II, 3.3", ["nature.g6.combustion", "nature.g5.air-pollution"], "темата е на стр. 9–10"],
    ["nature.g6.transport", "nature.g6.organisms", "Движение на веществата в организмите", "Описваш как проводящата система на растенията и кръвоносната система на животните пренасят вещества.", 10, "Част III, 1", ["nature.g5.digestion", "nature.g5.respiration"]],
    ["nature.g6.irritability-movement", "nature.g6.organisms", "Дразнимост и движение", "Даваш примери за дразнимост и движение при растения и животни и свързваш нервната и опорно-двигателната система.", 10, "Част III, 2.1", ["nature.g6.transport"]],
    ["nature.g6.reproduction", "nature.g6.organisms", "Размножаване", "Сравняваш безполово и полово размножаване при растения и животни.", 10, "Част III, 2.2", ["nature.g5.cell"]],
    ["nature.g6.growth-development", "nature.g6.organisms", "Растеж и развитие", "Описваш етапите в развитието на растения и животни, пряко и непряко развитие.", 10, "Част III, 2.3", ["nature.g6.reproduction"], "темата е на стр. 10–11"],
    ["nature.g6.circulation", "nature.g6.human", "Кръвоносна система", "Назоваваш сърцето и кръвоносните съдове, проследяваш движението на кръвта и знаеш как се помага при кръвоизлив.", 11, "Част III, 3", ["nature.g6.transport", "nature.g5.human-breathing"]],
    ["nature.g6.nervous-system", "nature.g6.human", "Нервна система", "Назоваваш главния и гръбначния мозък и нервите и фактори, които вредят на нервната система.", 12, "Част III, 4.1", ["nature.g6.irritability-movement"]],
    ["nature.g6.musculoskeletal", "nature.g6.human", "Опорно-двигателна система", "Описваш костите и мускулите, уврежданията им и долекарската помощ.", 12, "Част III, 4.1", ["nature.g6.nervous-system"]],
    ["nature.g6.human-development", "nature.g6.human", "Размножаване и развитие на човека", "Описваш етапите от развитието на човека и правила за опазване на здравето при съзряването.", 12, "Част III, 4.2", ["nature.g6.growth-development", "nature.g4.growing-up"], "темата е на стр. 12–13"],
    ["nature.g6.motion-in-nature", "nature.g6.unity", "Движението в природата", "Даваш примери за движения в неживата и живата природа и аргументираш единството на природата.", 13, "Част IV, 1", ["nature.g6.motion-types", "nature.g6.irritability-movement"]],
    ["nature.g6.human-nature", "nature.g6.unity", "Човекът и природата", "Оценяваш връзката природа — човек и предлагаш решения за опазване на здравето и природата.", 13, "Част IV, 2", ["nature.g6.motion-in-nature", "nature.g6.environment"]]
  ];

  var G = K.registerGenerator;
  var CONTENT = {};
  /* съдържание на умение: { lesson, exercises, generator } */
  function L(id, obj) { CONTENT[id] = obj; }

  /* ---------- сглобяване: каталог + съдържание ---------- */
  var skills = [], orderIn = {};
  CAT.forEach(function (r) {
    var grade = Number(r[0].split(".")[1].slice(1));
    orderIn[grade] = (orderIn[grade] || 0) + 1;
    var s = {
      id: r[0], subject: S, unitId: r[1], grade: grade, title: r[2], summary: r[3],
      prereqs: r[6] || [], order: orderIn[grade],
      source: { doc: DOC[grade], page: r[4], topic: r[5] }
    };
    if (r[7]) s.source.note = r[7];
    var c = CONTENT[r[0]];
    if (c) {
      s.lesson = c.lesson;
      s.exercises = c.exercises;
      if (c.generator) s.generator = c.generator;
    } else {
      s.planned = true;
    }
    skills.push(s);
  });
  /*CONTENT-ONLY*/
  K.registerSkills(skills);
})(window.KOREN);
