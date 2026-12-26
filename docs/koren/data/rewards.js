/* Корен – каталог на игровите елементи (спецификация, раздел 16.2). Собственик: агент „Игра“.
 * Тук са правилата за „Успех“ (✦), постиженията, частите на аватара и Голямата награда.
 * Логиката и изгледът са в js/game.js. Без случайни награди, покупки, реклами и класиране.
 *
 * Условия (when):
 *   tasks {n}                       – n различни задачи, решени вярно
 *   levels {level, n, subject?, grades?:[от, до]} – n умения поне на ниво level
 *   subjects {level, n}             – поне едно умение на ниво level в n различни предмета
 *   grade {subject, grade, level, pct?} – pct % (по подразбиране 100) от уменията по предмета за класа
 *   anyGrade {level, pct?, allSubjects?, minSkills?} – някой клас по някой предмет (или по всички предмети)
 *   branch {id, level, pct}         – pct % от уменията в клончето
 *   branchKind {kind, level, pct, n} – n клончета от вида (напр. пакети)
 *   checkups {n} · checkupUp {n}    – тестове за напредъка (в различни дни) · умения, качени в един тест
 *   exams {n} · examPct {pct}       – решени истински изпити · изпит с поне pct % верни
 *   experiences {n} · experienceApps {apps} – 3D преживявания
 *   streak {n} · activeDays {n}     – поредица дни учене (с почивни дни) · дни с учене общо
 *   any [усл.] · all [усл.]         – поне едно / всички
 * Нива: 1 Опитано, 2 Запознат, 3 Владее, 4 Усвоено.
 */
window.KOREN = window.KOREN || {};
(function (K) {
  var rules = {
    task: 2,            // вярна задача за първи път, без подсказка
    taskHint: 1,        // вярна задача за първи път, с подсказка
    level: { 2: 5, 3: 10, 4: 15 },   // ново ниво на умение (само първия път, когато се стигне)
    checkup: 5,         // тест за напредъка с поне checkupMin задачи, веднъж на ден
    checkupMin: 10,
    examFirst: 10,      // първо решаване на истински изпит
    examTask: 2,        // за всяка вярна задача над досегашния най-добър резултат в същия изпит
    experience: 3,      // ново 3D преживяване (само първия път)
    restDaysPerWeek: 2, // почивни дни, които не прекъсват поредицата
    capOptions: [null, 100, 200, 300]   // таван на ден (null = без таван); избира се от родител или учител
  };

  var groups = [
    { id: "start", title: "Първи стъпки" },
    { id: "skills", title: "Умения" },
    { id: "grades", title: "Класове" },
    { id: "packages", title: "Пакети и теми" },
    { id: "checkup", title: "Тест за напредъка" },
    { id: "exams", title: "Истински изпити" },
    { id: "xp", title: "3D преживявания" },
    { id: "habit", title: "Навик" }
  ];

  var A = function (id, group, emoji, title, need, when, avatar, ages) {
    return { id: id, group: group, emoji: emoji, title: title, need: need, when: when, avatar: avatar || null, ages: ages || null };
  };

  var achievements = [
    // Първи стъпки (за всички)
    A("a.first-task", "start", "✏️", "Първа задача", "Реши вярно една задача.", { type: "tasks", n: 1 }, "badge.pencil"),
    A("a.first-skill", "start", "🌱", "Първо умение", "Стигни „Запознат“ в едно умение.", { type: "levels", level: 2, n: 1 }, "face.grin"),
    A("a.tasks-50", "start", "🧩", "50 задачи", "Реши вярно 50 различни задачи.", { type: "tasks", n: 50 }, "hairColor.sky"),
    A("a.tasks-250", "start", "🎯", "250 задачи", "Реши вярно 250 различни задачи.", { type: "tasks", n: 250 }, "glasses.round"),
    A("a.tasks-1000", "start", "🏅", "1000 задачи", "Реши вярно 1000 различни задачи.", { type: "tasks", n: 1000 }, "badge.medal"),

    // Умения
    A("a.mastered-1", "skills", "⭐", "Владее", "Стигни „Владее“ в едно умение.", { type: "levels", level: 3, n: 1 }, "scarf.orange"),
    A("a.mastered-10", "skills", "🌿", "10 умения", "Стигни „Владее“ в 10 умения.", { type: "levels", level: 3, n: 10 }, "hat.beanie"),
    A("a.mastered-50", "skills", "🌳", "50 умения", "Стигни „Владее“ в 50 умения.", { type: "levels", level: 3, n: 50 }, "scarf.striped"),
    A("a.mastered-150", "skills", "🏔️", "150 умения", "Стигни „Владее“ в 150 умения.", { type: "levels", level: 3, n: 150 }, "hat.explorer"),
    A("a.proven-1", "skills", "💎", "Усвоено", "Стигни „Усвоено“ в едно умение (вярно в преговор или препитване).", { type: "levels", level: 4, n: 1 }, "badge.gem"),
    A("a.proven-25", "skills", "🔷", "25 усвоени", "Стигни „Усвоено“ в 25 умения.", { type: "levels", level: 4, n: 25 }, "bg.night"),
    A("a.curious", "skills", "🧭", "Любопитен ум", "Стигни „Запознат“ в поне едно умение по 5 различни предмета.", { type: "subjects", level: 2, n: 5 }, "badge.compass"),
    A("a.wide", "skills", "🌈", "Широк поглед", "Стигни „Владее“ в поне едно умение по 10 различни предмета.", { type: "subjects", level: 3, n: 10 }, "hairColor.teal"),

    // Класове – от 1. до 12. клас
    A("a.g1-start", "grades", "🐣", "Първи клас", "Стигни „Запознат“ в 5 умения от 1. или 2. клас.", { type: "levels", level: 2, n: 5, grades: [1, 2] }, "bg.sun", "1.–2. клас"),
    A("a.g1-homeland", "grades", "🏡", "Родинознание", "Всички умения по родинознание за 1. клас на „Владее“.", { type: "grade", subject: "homeland", grade: 1, level: 3 }, "badge.home", "1. клас"),
    A("a.g1-math", "grades", "🔢", "Математика за 1. клас", "Всички умения по математика за 1. клас на „Владее“.", { type: "grade", subject: "math", grade: 1, level: 3 }, "badge.numbers", "1. клас"),
    A("a.g2-reading", "grades", "📚", "Четец", "Всички умения по български език и литература за 2. клас на „Владее“.", { type: "grade", subject: "bulgarian", grade: 2, level: 3 }, "glasses.reading", "2. клас"),
    A("a.g4-society", "grades", "🗺️", "Родината ми", "Всички умения по „Човекът и обществото“ за 4. клас на „Владее“.", { type: "grade", subject: "society", grade: 4, level: 3 }, "hat.cap", "4. клас"),
    A("a.g5-history", "grades", "🏛️", "История за 5. клас", "Всички умения по история за 5. клас на „Владее“.", { type: "grade", subject: "history", grade: 5, level: 3 }, "crown.laurel", "5. клас"),
    A("a.g6-nature", "grades", "🔬", "Природа за 6. клас", "Всички умения по „Човекът и природата“ за 6. клас на „Владее“.", { type: "grade", subject: "nature", grade: 6, level: 3 }, "glasses.goggles", "6. клас"),
    A("a.g7-chemistry", "grades", "⚗️", "Химия за 7. клас", "Всички умения по химия за 7. клас на „Владее“.", { type: "grade", subject: "chemistry", grade: 7, level: 3 }, "badge.flask", "7. клас"),
    A("a.g8-physics", "grades", "⚡", "Физика за 8. клас", "Всички умения по физика за 8. клас на „Владее“.", { type: "grade", subject: "physics", grade: 8, level: 3 }, "badge.bolt", "8. клас"),
    A("a.g9-biology", "grades", "🧫", "Биология за 9. клас", "Всички умения по биология за 9. клас на „Владее“.", { type: "grade", subject: "biology", grade: 9, level: 3 }, "scarf.teal", "9. клас"),
    A("a.g10-philosophy", "grades", "🦉", "Философия за 10. клас", "Всички умения по философия за 10. клас на „Владее“.", { type: "grade", subject: "philosophy", grade: 10, level: 3 }, "glasses.square", "10. клас"),
    A("a.g11-civics", "grades", "⚖️", "Гражданин", "Всички умения по гражданско образование за 11. клас на „Владее“.", { type: "grade", subject: "civics", grade: 11, level: 3 }, "scarf.navy", "11. клас"),
    A("a.g12-math", "grades", "📈", "Математика за 12. клас", "Всички умения по математика за 12. клас на „Владее“.", { type: "grade", subject: "math", grade: 12, level: 3 }, "hat.graduation", "12. клас"),
    A("a.grade-any", "grades", "🏆", "Цял клас по предмет", "Всички умения по един предмет за един клас на „Владее“ (който и да е).", { type: "anyGrade", level: 3, minSkills: 5 }, "badge.star"),

    // Пакети и теми (клончета)
    A("a.pkg-any", "packages", "📦", "Пакет знание", "Поне 80 % от уменията в един пакет (клонче) на „Владее“.", { type: "branchKind", kind: "package", level: 3, pct: 80, n: 1 }, "hairColor.orange"),
    A("a.pkg-3", "packages", "🗃️", "Три пакета", "Поне 80 % от уменията в 3 пакета на „Владее“.", { type: "branchKind", kind: "package", level: 3, pct: 80, n: 3 }, "hat.beret"),
    A("a.pkg-algebra", "packages", "🧮", "Алгебра", "Поне 80 % от уменията в пакета „Алгебра“ на „Владее“.", { type: "branch", id: "pkg.math.algebra", level: 3, pct: 80 }, "badge.abacus", "5.–12. клас"),
    A("a.pkg-spelling", "packages", "✍️", "Правопис", "Поне 80 % от уменията в пакета „Правопис“ по български език на „Владее“.", { type: "branch", id: "pkg.bulgarian.spelling", level: 3, pct: 80 }, "scarf.sky"),
    A("a.pkg-mechanics", "packages", "⚙️", "Механика", "Поне 80 % от уменията в пакета „Механика“ на „Владее“.", { type: "branch", id: "pkg.physics.mechanics", level: 3, pct: 80 }, "hat.hardhat", "7.–10. клас"),
    A("a.pkg-cell", "packages", "🧬", "Клетката", "Поне 80 % от уменията в пакета „Клетката“ по биология на „Владее“.", { type: "branch", id: "pkg.biology.cell", level: 3, pct: 80 }, "badge.dna"),
    A("a.theme-environment", "packages", "♻️", "Пазя природата", "Половината умения в темата „Опазване на околната среда“ на „Владее“.", { type: "branch", id: "theme.environment", level: 3, pct: 50 }, "badge.leaf"),
    A("a.nvo4", "packages", "🎒", "Готов за НВО в 4. клас", "Поне 80 % от уменията в клончето „НВО 4. клас“ на „Владее“.", { type: "branch", id: "exam.nvo4", level: 3, pct: 80 }, "bg.mountains", "4. клас"),
    A("a.nvo7", "packages", "🧠", "Готов за НВО в 7. клас", "Поне 80 % от уменията в клончето „НВО 7. клас“ на „Владее“.", { type: "branch", id: "exam.nvo7", level: 3, pct: 80 }, "hair.spiky", "7. клас"),
    A("a.dzi-bel", "packages", "🎓", "Готов за матурата по БЕЛ", "Поне 80 % от уменията в клончето „ДЗИ – БЕЛ“ на „Владее“.", { type: "branch", id: "exam.dzi.bulgarian", level: 3, pct: 80 }, "badge.cap", "12. клас"),

    // Тест за напредъка
    A("a.checkup-1", "checkup", "🔎", "Проверка", "Направи тест за напредъка с поне 10 задачи.", { type: "checkups", n: 1 }, "badge.magnifier"),
    A("a.checkup-up", "checkup", "📈", "Крачка напред", "В един тест за напредъка качи поне 5 умения.", { type: "checkupUp", n: 5 }, "face.starry"),

    // Истински изпити
    A("a.exam-1", "exams", "📜", "Истински изпит", "Реши истински изпит (НВО или матура). Отговори на поне половината задачи.", { type: "exams", n: 1 }, "badge.scroll"),
    A("a.exam-half", "exams", "🖋️", "Половината", "Реши вярно поне половината задачи в истински изпит.", { type: "examPct", pct: 50 }, "glasses.star"),
    A("a.exam-5", "exams", "🗂️", "Пет изпита", "Реши 5 различни истински изпита. Във всеки отговори на поне половината задачи.", { type: "exams", n: 5 }, "hat.wizard"),

    // 3D преживявания
    A("a.xp-1", "xp", "🧪", "3D преживяване", "Отвори едно 3D преживяване.", { type: "experiences", n: 1 }, "glasses.vr", "3.–10. клас"),
    A("a.xp-both", "xp", "🧭", "Природа и история", "Отвори 3D преживяване и по природа, и по история.", { type: "experienceApps", apps: ["chp", "history"] }, "badge.globe"),
    A("a.xp-10", "xp", "🪐", "10 преживявания", "Отвори 10 различни 3D преживявания.", { type: "experiences", n: 10 }, "hat.space"),

    // Навик – почивните дни не прекъсват поредицата
    A("a.streak-3", "habit", "🌤️", "Три дни", "Учи 3 дни подред. До 2 почивни дни в седмицата не прекъсват поредицата.", { type: "streak", n: 3 }, "bg.sky"),
    A("a.streak-7", "habit", "🔥", "Седмица учене", "Учи 7 дни подред. До 2 почивни дни в седмицата не прекъсват поредицата.", { type: "streak", n: 7 }, "scarf.flame"),
    A("a.streak-30", "habit", "🌕", "Месец учене", "Учи 30 дни подред. До 2 почивни дни в седмицата не прекъсват поредицата.", { type: "streak", n: 30 }, "face.proud"),
    A("a.days-100", "habit", "📅", "100 дни", "Учи в 100 различни дни (не е нужно подред).", { type: "activeDays", n: 100 }, "badge.calendar")
  ];

  // Части на аватара. unlock: null – свободна от началото; иначе се отключва от постижението с avatar = id.
  // Цветовете са CSS променливи (game.css и style.css). Подразбиране – без пол: къса коса, усмивка.
  var avatarParts = {
    skin: { title: "Кожа", items: [
      { id: "skin.1", label: "Нюанс 1", color: "--kg-skin-1" }, { id: "skin.2", label: "Нюанс 2", color: "--kg-skin-2" },
      { id: "skin.3", label: "Нюанс 3", color: "--kg-skin-3" }, { id: "skin.4", label: "Нюанс 4", color: "--kg-skin-4" },
      { id: "skin.5", label: "Нюанс 5", color: "--kg-skin-5" }, { id: "skin.6", label: "Нюанс 6", color: "--kg-skin-6" }] },
    face: { title: "Лице", items: [
      { id: "face.smile", label: "Усмивка" }, { id: "face.calm", label: "Спокойно" }, { id: "face.wow", label: "Учудване" },
      { id: "face.grin", label: "Широка усмивка" }, { id: "face.wink", label: "Намигване" },
      { id: "face.starry", label: "Звезди в очите" }, { id: "face.proud", label: "Гордост" }] },
    hair: { title: "Коса", items: [
      { id: "hair.short", label: "Къса" }, { id: "hair.curly", label: "Къдрава" }, { id: "hair.long", label: "Дълга" },
      { id: "hair.buns", label: "Две кокчета" }, { id: "hair.afro", label: "Пухкава" }, { id: "hair.none", label: "Без коса" },
      { id: "hair.spiky", label: "Щръкнала" }] },
    hairColor: { title: "Цвят на косата", items: [
      { id: "hairColor.black", label: "Черна", color: "--kg-hair-black" }, { id: "hairColor.brown", label: "Кестенява", color: "--kg-hair-brown" },
      { id: "hairColor.blond", label: "Руса", color: "--kg-hair-blond" }, { id: "hairColor.auburn", label: "Червеникава", color: "--kg-hair-auburn" },
      { id: "hairColor.grey", label: "Сива", color: "--kg-hair-grey" },
      { id: "hairColor.sky", label: "Синя", color: "--sky" }, { id: "hairColor.teal", label: "Тюркоазена", color: "--teal" },
      { id: "hairColor.orange", label: "Оранжева", color: "--accent" }, { id: "hairColor.navy", label: "Тъмносиня", color: "--navy" }] },
    shirt: { title: "Дреха", items: [
      { id: "shirt.navy", label: "Тъмносиня", color: "--navy" }, { id: "shirt.green", label: "Зелена", color: "--btn" },
      { id: "shirt.sky", label: "Синя", color: "--sky" }, { id: "shirt.teal", label: "Тюркоазена", color: "--teal" },
      { id: "shirt.orange", label: "Оранжева", color: "--accent" }] },
    hat: { title: "Шапка", items: [
      { id: "hat.none", label: "Без шапка" }, { id: "hat.cap", label: "Шапка с козирка" }, { id: "hat.beanie", label: "Плетена шапка" },
      { id: "hat.beret", label: "Барета" }, { id: "hat.explorer", label: "Шапка на изследовател" }, { id: "hat.hardhat", label: "Каска" },
      { id: "hat.graduation", label: "Шапка на абсолвент" }, { id: "hat.wizard", label: "Шапка на мъдрец" }, { id: "hat.space", label: "Шлем на космонавт" }] },
    glasses: { title: "Очила", items: [
      { id: "glasses.none", label: "Без очила" }, { id: "glasses.round", label: "Кръгли" }, { id: "glasses.square", label: "Квадратни" },
      { id: "glasses.reading", label: "За четене" }, { id: "glasses.goggles", label: "Лабораторни" }, { id: "glasses.star", label: "Звезди" },
      { id: "glasses.vr", label: "За 3D" }] },
    scarf: { title: "Шал", items: [
      { id: "scarf.none", label: "Без шал" }, { id: "scarf.orange", label: "Оранжев" }, { id: "scarf.teal", label: "Тюркоазен" },
      { id: "scarf.sky", label: "Син" }, { id: "scarf.navy", label: "Тъмносин" }, { id: "scarf.striped", label: "На райета" },
      { id: "scarf.flame", label: "Огнен" }] },
    badge: { title: "Значка", items: [
      { id: "badge.none", label: "Без значка" }, { id: "badge.pencil", label: "Молив", emoji: "✏️" }, { id: "badge.medal", label: "Медал", emoji: "🏅" },
      { id: "badge.gem", label: "Кристал", emoji: "💎" }, { id: "badge.compass", label: "Компас", emoji: "🧭" }, { id: "badge.home", label: "Къща", emoji: "🏡" },
      { id: "badge.numbers", label: "Числа", emoji: "🔢" }, { id: "badge.flask", label: "Колба", emoji: "⚗️" }, { id: "badge.bolt", label: "Мълния", emoji: "⚡" },
      { id: "badge.star", label: "Звезда", emoji: "🏆" }, { id: "badge.abacus", label: "Сметало", emoji: "🧮" },       { id: "badge.dna", label: "ДНК", emoji: "🧬" }, { id: "badge.leaf", label: "Листо", emoji: "♻️" },
      { id: "badge.cap", label: "Абсолвент", emoji: "🎓" }, { id: "badge.magnifier", label: "Лупа", emoji: "🔎" }, { id: "badge.scroll", label: "Свитък", emoji: "📜" },
      { id: "badge.globe", label: "Глобус", emoji: "🌍" }, { id: "badge.calendar", label: "Календар", emoji: "📅" }] },
    crown: { title: "Корона", items: [
      { id: "crown.none", label: "Без корона" }, { id: "crown.laurel", label: "Лавров венец" }, { id: "crown.gold", label: "Корона" }] },
    bg: { title: "Фон", items: [
      { id: "bg.soft", label: "Светлосин", color: "--navy-soft" }, { id: "bg.green", label: "Светлозелен", color: "--green-soft" },
      { id: "bg.orange", label: "Светлооранжев", color: "--accent-soft" }, { id: "bg.sky", label: "Небе", color: "--sky-soft" },
      { id: "bg.sun", label: "Слънце" }, { id: "bg.mountains", label: "Планина" }, { id: "bg.night", label: "Звездна нощ" }] }
  };
  // Свободни от началото (останалите се отключват с постижение).
  var freeParts = [
    "skin.1", "skin.2", "skin.3", "skin.4", "skin.5", "skin.6",
    "face.smile", "face.calm", "face.wow", "face.wink",
    "hair.short", "hair.curly", "hair.long", "hair.buns", "hair.afro", "hair.none",
    "hairColor.black", "hairColor.brown", "hairColor.blond", "hairColor.auburn", "hairColor.grey", "hairColor.navy",
    "shirt.navy", "shirt.green", "shirt.sky", "shirt.teal", "shirt.orange",
    "hat.none", "glasses.none", "scarf.none", "badge.none", "crown.none",
    "bg.soft", "bg.green", "bg.orange"
  ];
  var avatarDefault = { skin: "skin.3", face: "face.smile", hair: "hair.short", hairColor: "hairColor.brown", shirt: "shirt.navy",
    hat: "hat.none", glasses: "glasses.none", scarf: "scarf.none", badge: "badge.none", crown: "crown.none", bg: "bg.soft" };

  // Голяма награда. Условията са решение на ОбР (05.12.2026): поне 100 часа учене и поне 500 доказани умения.
  // Кой е гостът се уточнява от ОбР.
  var grand = {
    id: "grand.meeting",
    emoji: "🤝",
    title: "Среща с успял българин",
    summary: "Мотивираща среща, която „Образование без раници“ организира.",
    need: "Учи поне 100 часа в „Корен“ и докажи поне 500 умения (ниво „Владее“ или „Усвоено“).",
    when: { type: "all", of: [
      { type: "hours", n: 100 },
      { type: "levels", level: 3, n: 500 }
    ] },
    avatar: "crown.gold",
    showText: "Покажи това на родител или учител. Те могат да пишат на ОбР.",
    conditionsNote: "Броим времето, в което решаваш задачи. Кой е гостът се уточнява от ОбР. Когато наградата се отключи, ще получиш код. Само кодът не стига: ОбР проверява знанията с кратък разговор с ученика и учителя. Срещата е само със съгласие на родител. Подробните условия още се уточняват.",
    codeNote: "Покажи кода и напредъка си на учителя. Той пише на ОбР, а ОбР урежда разговора. Приложението не пази лични данни.",
    contactUrl: "https://obr.education/kontakti/",
    contactLabel: "Пиши на ОбР"
  };

  K.rewards = { version: 1, rules: rules, groups: groups, achievements: achievements,
    avatarParts: avatarParts, freeParts: freeParts, avatarDefault: avatarDefault, grand: grand };
})(window.KOREN);
