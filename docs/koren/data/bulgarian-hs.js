/* Корен — Български език и литература, 8.–12. клас. Собственик: агент БЕЛ 8–12.
   Предметът „bulgarian“ се регистрира в bulgarian.js. Тук са само раздели, умения и генератори.
   Каталог: очакваните резултати от ДОС (Наредба № 5, прил. 1) за 8.–12. клас, разпределени
   по класове. Умение без съдържание е planned. Генераторите са с префикс „belhs“.
   Правописът следва Официалния правописен речник на българския език (БАН).
   Литературните откъси са кратки и само от автори – обществено достояние. */
(function (K) {
  "use strict";
  var S = "bulgarian";

  /* ---------- помощни функции за статичните задачи ---------- */
  function C(prompt, choices, answer, hints, explanation) {
    return { type: "choice", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function M(prompt, choices, answer, hints, explanation) {
    return { type: "multi", prompt: prompt, choices: choices, answer: answer, hints: hints, explanation: explanation };
  }
  function T(prompt, answer, hints, explanation) {
    return { type: "text", prompt: prompt, answer: Array.isArray(answer) ? answer : [answer], hints: hints, explanation: explanation };
  }
  function N(prompt, answer, hints, explanation, unit) {
    var e = { type: "number", prompt: prompt, answer: answer, hints: hints, explanation: explanation };
    if (unit) e.unit = unit;
    return e;
  }

  /* ---------- помощни функции за генераторите ---------- */
  function pick(rng, arr) { return arr[Math.floor(rng() * arr.length)]; }
  function shuffle(rng, arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rng() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  /* задача с избор: верният отговор + различни грешни, разбъркани с rng */
  function choiceEx(rng, prompt, correct, wrong, hints, explanation) {
    var opts = [String(correct)];
    for (var i = 0; i < wrong.length && opts.length < 4; i++) {
      var w = String(wrong[i]);
      if (opts.indexOf(w) < 0) opts.push(w);
    }
    var sh = shuffle(rng, opts);
    return { type: "choice", prompt: prompt, choices: sh, answer: sh.indexOf(String(correct)), hints: hints, explanation: explanation };
  }
  var G = K.registerGenerator;
  /* =================== ГЕНЕРАТОРИ =================== */
  /* =================== КАТАЛОГ =================== */
  /* Източник: Наредба № 5 (ДОС), прил. 1, БЕЛ. Език: стр. 17–18 (8.–10. кл.), 19–20 (11.–12. кл.).
     Литература: стр. 25–27 (8.–10. кл.), 28–29 (11.–12. кл.).
     Класът е разпределен по действащата учебна програма по памет — за проверка. */
  var DOC = "Наредба 5, прил. 1";
  var NOTE = "клас по памет — за проверка";
  function src(page, topic) { return { doc: DOC, page: page, topic: topic, note: NOTE }; }
  var L1 = "Език, I гимназиален етап", L2 = "Език, II гимназиален етап";
  var T1 = "Литература, I гимназиален етап", T2 = "Литература, II гимназиален етап";

  K.registerUnits([
    { id: "bulgarian.g8.spelling", subject: S, title: "8. клас: Правоговор и правопис", grade: 8, order: 1 },
    { id: "bulgarian.g8.grammar", subject: S, title: "8. клас: Граматични и лексикални норми", grade: 8, order: 2 },
    { id: "bulgarian.g8.punctuation", subject: S, title: "8. клас: Пунктуация", grade: 8, order: 3 },
    { id: "bulgarian.g8.texts", subject: S, title: "8. клас: Текст и общуване", grade: 8, order: 4 },
    { id: "bulgarian.g8.theory", subject: S, title: "8. клас: Литературни понятия", grade: 8, order: 5 },
    { id: "bulgarian.g8.antiquity", subject: S, title: "8. клас: Античност и Библия", grade: 8, order: 6 },
    { id: "bulgarian.g8.medieval", subject: S, title: "8. клас: Средновековие и Ренесанс", grade: 8, order: 7 },

    { id: "bulgarian.g9.norms", subject: S, title: "9. клас: Правопис и пунктуация", grade: 9, order: 1 },
    { id: "bulgarian.g9.styles", subject: S, title: "9. клас: Функционални стилове", grade: 9, order: 2 },
    { id: "bulgarian.g9.texts", subject: S, title: "9. клас: Делови и научни текстове", grade: 9, order: 3 },
    { id: "bulgarian.g9.literature", subject: S, title: "9. клас: Просвещение и Романтизъм", grade: 9, order: 4 },
    { id: "bulgarian.g9.revival", subject: S, title: "9. клас: Българско възраждане", grade: 9, order: 5 },

    { id: "bulgarian.g10.norms", subject: S, title: "10. клас: Книжовни норми и стил", grade: 10, order: 1 },
    { id: "bulgarian.g10.texts", subject: S, title: "10. клас: Медии и общуване", grade: 10, order: 2 },
    { id: "bulgarian.g10.literature", subject: S, title: "10. клас: Реализъм и модернизъм", grade: 10, order: 3 },
    { id: "bulgarian.g10.liberation", subject: S, title: "10. клас: От Освобождението до Първата световна война", grade: 10, order: 4 },
    { id: "bulgarian.g10.interwar", subject: S, title: "10. клас: Между двете войни и след Втората световна война", grade: 10, order: 5 },

    { id: "bulgarian.g11.language", subject: S, title: "11. клас: Език и общуване", grade: 11, order: 1 },
    { id: "bulgarian.g11.literature", subject: S, title: "11. клас: Общочовешки теми в литературата", grade: 11, order: 2 },

    { id: "bulgarian.g12.language", subject: S, title: "12. клас: Език и общуване", grade: 12, order: 1 },
    { id: "bulgarian.g12.literature", subject: S, title: "12. клас: Общочовешки теми и матура", grade: 12, order: 2 }
  ]);

  /* [id, unit, grade, title, summary, prereqs, source] — редът в масива е редът в годината (order). */
  var CATALOG = [
    /* ---------- 8. клас: език ---------- */
    ["bulgarian.g8.orthoepy", "g8.spelling", 8, "Правоговорни норми", "Ще произнасяш думите книжовно: ударение, „я“ и „ъ“ в окончанията, без изпускане на звукове.", ["bulgarian.spelling.vowels"], src(18, L1)],
    ["bulgarian.g8.yat", "g8.spelling", 8, "Ятов преглас: я или е", "Ще пишеш правилно „я“ и „е“ в думи като „бял – бели“, „хляб – хлебар“.", ["bulgarian.g6.yat"], src(18, L1)],
    ["bulgarian.g8.consonants", "g8.spelling", 8, "Съгласни: звучни, беззвучни и двойни", "Ще проверяваш съгласните и ще пишеш правилно „нн“, „тт“, „дд“ на границата между морфемите.", ["bulgarian.spelling.consonants"], src(18, L1)],
    ["bulgarian.g8.compound-spelling", "g8.spelling", 8, "Слято, полуслято и разделно писане", "Ще решаваш дали думата се пише слято, с тире или разделно: сложни думи, „по-“ и „най-“, „не“.", ["bulgarian.spelling.compound-words"], src(18, L1)],
    ["bulgarian.g8.capitals", "g8.spelling", 8, "Главни букви", "Ще пишеш с главна буква имена на институции, празници, документи и географски обекти.", ["bulgarian.spelling.compound-words"], src(18, L1)],
    ["bulgarian.g8.yo-ia", "g8.spelling", 8, "„Йо“ и „ьо“, „ия“ и „ии“", "Ще пишеш правилно „йо“ и „ьо“ и окончанията на думи като „линия – линии“.", ["bulgarian.spelling.vowels"], src(18, L1)],
    ["bulgarian.g8.article", "g8.grammar", 8, "Пълен и кратък член: трудни случаи", "Ще пишеш правилно члена при сказуемно определение, приложение и в учтива форма.", ["bulgarian.spelling.article"], src(18, L1)],
    ["bulgarian.g8.count-form", "g8.grammar", 8, "Бройна форма", "Ще казваш и пишеш правилно „два стола“, но „двама ученици“.", ["bulgarian.g5.numerals"], src(18, L1)],
    ["bulgarian.g8.pronouns", "g8.grammar", 8, "Кой или кого, който или когото", "Ще избираш правилната форма на местоименията и ще пишеш учтивата форма.", ["bulgarian.g7.relative-pronouns"], src(18, L1)],
    ["bulgarian.g8.agreement", "g8.grammar", 8, "Съгласуване на сказуемото с подлога", "Ще съгласуваш сказуемото по число и род, и при учтива форма „Вие“.", ["bulgarian.grammar.subject-predicate"], src(18, L1)],
    ["bulgarian.g8.verb-forms", "g8.grammar", 8, "Книжовни глаголни форми", "Ще употребяваш правилно миналите и бъдещите глаголни форми, напр. „щях да дойда“, „ядохме“.", ["bulgarian.g6.verb-tenses"], src(18, L1)],
    ["bulgarian.g8.paronyms", "g8.grammar", 8, "Пароними: близки думи с различно значение", "Ще различаваш думи като „ефектен – ефективен“, „адресат – адресант“.", ["bulgarian.g5.lexis"], src(18, L1)],
    ["bulgarian.g8.comma-homogeneous", "g8.punctuation", 8, "Запетая при еднородни части", "Ще поставяш запетая между еднородни части и пред повторени или противопоставителни съюзи.", ["bulgarian.g5.vocative-lists"], src(18, L1)],
    ["bulgarian.g8.comma-address", "g8.punctuation", 8, "Обръщения и вметнати думи", "Ще отделяш със запетаи обръщенията и вметнатите думи като „разбира се“, „за съжаление“.", ["bulgarian.g5.vocative-lists"], src(18, L1)],
    ["bulgarian.g8.comma-detached", "g8.punctuation", 8, "Обособени части", "Ще отделяш със запетаи обособени определения, приложения и деепричастни изрази.", ["bulgarian.g8.comma-homogeneous", "bulgarian.g7.gerund"], src(18, L1)],
    ["bulgarian.g8.comma-compound", "g8.punctuation", 8, "Запетая в сложното съчинено изречение", "Ще поставяш запетая между простите изречения: пред „а“, „но“, „ала“, „затова“, и кога не се пише пред „и“.", ["bulgarian.g6.compound-sentence"], src(18, L1)],
    ["bulgarian.g8.comma-complex", "g8.punctuation", 8, "Запетая в сложното съставно изречение", "Ще отделяш подчиненото изречение със запетаи, и в началото, и в края му.", ["bulgarian.g7.subordinate-comma"], src(18, L1)],
    ["bulgarian.g8.direct-speech", "g8.punctuation", 8, "Пряка и непряка реч", "Ще оформяш пряка реч с кавички или тире и ще я превръщаш в непряка.", ["bulgarian.g6.direct-speech"], src(18, L1)],
    ["bulgarian.g8.text-types", "g8.texts", 8, "Описание, повествование, разсъждение", "Ще разпознаваш вида на текста и ще го ползваш според целта си.", ["bulgarian.reading.text-types"], src(18, L1)],
    ["bulgarian.g8.argument", "g8.texts", 8, "Теза и аргументи", "Ще формулираш теза и ще я подкрепяш с аргументи и примери.", ["bulgarian.g7.argument"], src(17, L1)],
    ["bulgarian.g8.email", "g8.texts", 8, "Електронно писмо", "Ще пишеш електронно писмо с ясна тема, обръщение и подпис.", ["bulgarian.g8.text-types"], src(18, L1)],
    ["bulgarian.g8.essay-moral", "g8.texts", 8, "Есе по морален проблем", "Ще пишеш есе по морален проблем от изучен текст: теза, размисъл и личен опит.", ["bulgarian.g8.argument", "bulgarian.g7.problem-position"], src(27, T1)],
    ["bulgarian.g8.speech", "g8.texts", 8, "Публично изказване по проблем", "Ще подготвяш кратко изказване по морален, житейски или граждански проблем.", ["bulgarian.g8.argument"], src(18, L1)],
    /* ---------- 8. клас: литература ---------- */
    ["bulgarian.g8.eras", "g8.theory", 8, "Културни епохи и литературни периоди", "Ще подреждаш епохите от Античността до модерността и периодите на българската литература.", ["bulgarian.g7.world-models"], src(25, T1)],
    ["bulgarian.g8.kinds-genres", "g8.theory", 8, "Литературни родове и жанрове", "Ще разпознаваш епос, лирика и драма и основните им жанрове.", ["bulgarian.g7.epic-genres"], src(26, T1)],
    ["bulgarian.g8.tropes", "g8.theory", 8, "Тропи и фигури", "Ще разпознаваш метафора, метонимия, епитет, сравнение, антитеза, градация и други средства.", ["bulgarian.g7.tropes"], src(27, T1)],
    ["bulgarian.g8.retelling", "g8.theory", 8, "Резюме на повествователен текст", "Ще предаваш накратко съдържанието на изучен разказ или откъс.", ["bulgarian.g7.retelling-types"], src(27, T1)],
    ["bulgarian.g8.myth", "g8.antiquity", 8, "Античната митология", "Ще се запознаеш с гръцките митове за боговете и героите и с ролята им в литературата.", ["bulgarian.g5.myth", "bulgarian.g8.eras", "history.ancient.greece"], src(25, T1)],
    ["bulgarian.g8.iliad", "g8.antiquity", 8, "Омир, „Илиада“", "Ще тълкуваш епоса за Троянската война и образите на Ахил и Хектор.", ["bulgarian.g8.myth", "bulgarian.g8.kinds-genres"], src(26, T1)],
    ["bulgarian.g8.antigone", "g8.antiquity", 8, "Софокъл, „Антигона“", "Ще тълкуваш трагедията и конфликта между закона на държавата и дълга към близките.", ["bulgarian.g8.myth", "bulgarian.g8.kinds-genres"], src(26, T1)],
    ["bulgarian.g8.bible", "g8.antiquity", 8, "Библията: Старият и Новият завет", "Ще познаваш Сътворението, Каин и Авел и притчата за блудния син и ще тълкуваш притчата като жанр.", ["bulgarian.g8.eras"], src(26, T1)],
    ["bulgarian.g8.proglas", "g8.medieval", 8, "Константин-Кирил Философ, „Проглас към Евангелието“", "Ще тълкуваш „Прогласа“ като възхвала на книгата на роден език.", ["bulgarian.g8.bible", "history.medieval.alphabet"], src(26, T1)],
    ["bulgarian.g8.hrabar", "g8.medieval", 8, "Черноризец Храбър, „За буквите“", "Ще разбереш как Храбър защитава славянската азбука с доводи.", ["bulgarian.g8.proglas"], src(26, T1)],
    ["bulgarian.g8.renaissance", "g8.medieval", 8, "Ренесансът и хуманизмът", "Ще научиш защо Ренесансът поставя човека в центъра на света.", ["bulgarian.g8.eras"], src(25, T1)],
    ["bulgarian.g8.hamlet", "g8.medieval", 8, "Шекспир, „Хамлет“", "Ще тълкуваш трагедията на героя, който се колебае между мисълта и действието.", ["bulgarian.g8.renaissance", "bulgarian.g8.kinds-genres"], src(26, T1)],
    ["bulgarian.g8.quixote", "g8.medieval", 8, "Сервантес, „Дон Кихот“", "Ще тълкуваш романа за рицаря мечтател и сблъсъка между идеала и действителността.", ["bulgarian.g8.renaissance"], src(26, T1)],

    /* ---------- 9. клас: език ---------- */
    ["bulgarian.g9.comma-conjunctions", "g9.norms", 9, "Запетая при съставни съюзи и „който“ в средата", "Ще слагаш запетаи при „тъй като“, „въпреки че“, „след като“ и при подчинено изречение в средата.", ["bulgarian.g8.comma-complex"], src(18, L1)],
    ["bulgarian.g9.dash-colon", "g9.norms", 9, "Тире, двоеточие, точка и запетая", "Ще ползваш тире, двоеточие и точка и запетая на правилното място.", ["bulgarian.g8.comma-compound"], src(18, L1)],
    ["bulgarian.g9.numerals", "g9.norms", 9, "Правопис на числителните и датите", "Ще пишеш правилно „двайсет и пет“, „5-и“, „21-ви“, „XIX век“ и дати.", ["bulgarian.g8.compound-spelling"], src(18, L1)],
    ["bulgarian.g9.style-functional", "g9.styles", 9, "Функционални стилове", "Ще различаваш разговорен, художествен, научен, официално-делови и публицистичен стил.", ["bulgarian.g8.text-types"], src(17, L1)],
    ["bulgarian.g9.style-conversational", "g9.styles", 9, "Разговорен стил", "Ще разпознаваш езика на всекидневното общуване и ще знаеш кога е уместен.", ["bulgarian.g9.style-functional"], src(17, L1)],
    ["bulgarian.g9.style-scientific", "g9.styles", 9, "Научен стил", "Ще разпознаваш научния стил по термините, точността и строгия ред.", ["bulgarian.g9.style-functional"], src(18, L1)],
    ["bulgarian.g9.style-official", "g9.styles", 9, "Официално-делови стил", "Ще разпознаваш езика на документите: точен, безличен, с устойчиви изрази.", ["bulgarian.g9.style-functional"], src(18, L1)],
    ["bulgarian.g9.speech-situation", "g9.styles", 9, "Речево поведение и ситуация", "Ще избираш как да говориш според това с кого, къде и защо общуваш.", ["bulgarian.g9.style-functional"], src(17, L1)],
    ["bulgarian.g9.application", "g9.texts", 9, "Заявление", "Ще пишеш заявление с всички задължителни части.", ["bulgarian.g9.style-official"], src(18, L1)],
    ["bulgarian.g9.cv", "g9.texts", 9, "Автобиография (CV)", "Ще съставяш CV: лични данни, образование, умения.", ["bulgarian.g9.style-official"], src(18, L1)],
    ["bulgarian.g9.science-summary", "g9.texts", 9, "Резюме на научен текст", "Ще съкращаваш научен текст до основните му твърдения.", ["bulgarian.g9.style-scientific", "bulgarian.g8.retelling"], src(18, L1)],
    ["bulgarian.g9.information", "g9.texts", 9, "Търсене и проверка на информация", "Ще намираш, сравняваш и проверяваш информация от различни източници.", ["bulgarian.reading.fact-opinion"], src(18, L1)],
    /* ---------- 9. клас: литература ---------- */
    ["bulgarian.g9.enlightenment", "g9.literature", 9, "Просвещението", "Ще научиш защо Просвещението вярва в разума и в силата на образованието.", ["bulgarian.g8.renaissance"], src(25, T1)],
    ["bulgarian.g9.romanticism", "g9.literature", 9, "Романтизмът", "Ще разпознаваш чертите на романтизма: бунт, идеал, силна личност, природа.", ["bulgarian.g9.enlightenment"], src(27, T1)],
    ["bulgarian.g9.motifs", "g9.literature", 9, "Мотиви и устойчиви сюжети", "Ще откриваш едни и същи мотиви (завръщане, жертва, изпитание) в творби от различни епохи.", ["bulgarian.g8.bible"], src(27, T1)],
    ["bulgarian.g9.revival-period", "g9.revival", 9, "Българското възраждане като литературен период", "Ще научиш кои са задачите на възрожденската литература: просвета, народностно и национално освобождение.", ["bulgarian.g8.eras", "history.revival.education"], src(27, T1)],
    ["bulgarian.g9.paisius", "g9.revival", 9, "Паисий Хилендарски, „История славянобългарска“", "Ще тълкуваш призива на Паисий към българите да познават и пазят рода си.", ["bulgarian.g9.revival-period", "history.revival.paisius"], src(26, T1)],
    ["bulgarian.g9.sofronius", "g9.revival", 9, "Софроний Врачански, „Житие и страдания грешнаго Софрония“", "Ще разбереш защо това е първата българска автобиография.", ["bulgarian.g9.paisius"], src(26, T1)],
    ["bulgarian.g9.slaveykov", "g9.revival", 9, "Петко Р. Славейков", "Ще се запознаеш с поезията на Петко Славейков и с идеята за просветата.", ["bulgarian.g9.revival-period"], src(26, T1)],
    ["bulgarian.g9.karavelov", "g9.revival", 9, "Любен Каравелов, „Българи от старо време“", "Ще тълкуваш повестта и образите на хаджи Генчо и дядо Либен.", ["bulgarian.g9.revival-period"], src(26, T1)],
    ["bulgarian.g9.botev-lyric", "g9.revival", 9, "Христо Ботев: лирика", "Ще тълкуваш стихотворенията „Майце си“, „На прощаване“, „Борба“ и „Моята молитва“.", ["bulgarian.g9.romanticism", "bulgarian.literature.revival-poets"], src(26, T1)],
    ["bulgarian.g9.hadzhi-dimitar", "g9.revival", 9, "Христо Ботев, „Хаджи Димитър“", "Ще тълкуваш баладата за безсмъртието на героя, паднал за свобода.", ["bulgarian.g9.botev-lyric", "history.revival.levski-botev"], src(26, T1)],
    ["bulgarian.g9.levski-hanging", "g9.revival", 9, "Христо Ботев, „Обесването на Васил Левски“", "Ще тълкуваш елегията за Левски и образа на майката България.", ["bulgarian.g9.botev-lyric"], src(26, T1)],

    /* ---------- 10. клас: език ---------- */
    ["bulgarian.g10.style-errors", "g10.norms", 10, "Стилно-езикови грешки", "Ще откриваш и поправяш плеоназми, тавтологии и неуместни думи.", ["bulgarian.g8.paronyms"], src(18, L1)],
    ["bulgarian.g10.punctuation-review", "g10.norms", 10, "Пунктуация: обобщение", "Ще прилагаш всички правила за запетая в цели изречения.", ["bulgarian.g9.comma-conjunctions", "bulgarian.g8.comma-detached"], src(18, L1)],
    ["bulgarian.g10.spelling-review", "g10.norms", 10, "Правопис: обобщение", "Ще откриваш правописни грешки в текст и ще ги поправяш по правило.", ["bulgarian.g8.yat", "bulgarian.g8.compound-spelling", "bulgarian.g7.errors"], src(18, L1)],
    ["bulgarian.g10.lexis", "g10.norms", 10, "Лексика: термини, чуждици, архаизми, неологизми", "Ще разпознаваш видовете думи по произход и употреба и ще ги ползваш уместно.", ["bulgarian.g9.style-scientific"], src(18, L1)],
    ["bulgarian.g10.style-journalistic", "g10.texts", 10, "Публицистичен стил", "Ще разпознаваш новина, коментар и интервю и как те въздействат на читателя.", ["bulgarian.g9.style-functional"], src(18, L1)],
    ["bulgarian.g10.style-artistic", "g10.texts", 10, "Художествен стил", "Ще разпознаваш образния език на художествената литература.", ["bulgarian.g9.style-functional", "bulgarian.g8.tropes"], src(18, L1)],
    ["bulgarian.g10.media-summary", "g10.texts", 10, "Резюме на медиен текст", "Ще отделяш фактите от мненията и ще съкращаваш медиен текст.", ["bulgarian.g10.style-journalistic"], src(18, L1)],
    ["bulgarian.g10.essay-civic", "g10.texts", 10, "Есе по граждански проблем", "Ще пишеш есе по граждански проблем с ясна позиция и доводи.", ["bulgarian.g8.essay-moral"], src(18, L1)],
    ["bulgarian.g10.discussion", "g10.texts", 10, "Диалог и дискусия", "Ще сравняваш позиции в дискусия и ще отговаряш с доводи, без да нападаш човека.", ["bulgarian.g8.argument", "bulgarian.g6.discussion"], src(18, L1)],
    /* ---------- 10. клас: литература ---------- */
    ["bulgarian.g10.realism", "g10.literature", 10, "Реализмът", "Ще разпознаваш чертите на реализма: типични герои, обществена среда, правдоподобност.", ["bulgarian.g9.romanticism"], src(27, T1)],
    ["bulgarian.g10.modernism", "g10.literature", 10, "Модернизмът: символизъм и експресионизъм", "Ще разпознаваш модернистичните черти: символ, музикалност, вътрешен свят, вик.", ["bulgarian.g10.realism"], src(27, T1)],
    ["bulgarian.g10.epopee", "g10.liberation", 10, "Иван Вазов, „Епопея на забравените“", "Ще тълкуваш одите „Левски“ и „Опълченците на Шипка“ като памет за героите.", ["bulgarian.g9.hadzhi-dimitar"], src(26, T1)],
    ["bulgarian.g10.under-yoke", "g10.liberation", 10, "Иван Вазов, „Под игото“", "Ще тълкуваш романа за живота в Бяла черква преди Априлското въстание.", ["bulgarian.g10.epopee", "bulgarian.g10.realism", "history.revival.april-uprising"], src(26, T1)],
    ["bulgarian.g10.bai-ganyo", "g10.liberation", 10, "Алеко Константинов, „Бай Ганьо“", "Ще тълкуваш сатирата и образа на бай Ганьо като герой между Изтока и Запада.", ["bulgarian.g10.realism"], src(26, T1)],
    ["bulgarian.g10.pencho", "g10.liberation", 10, "Пенчо Славейков", "Ще тълкуваш лириката на Пенчо Славейков и образа на твореца.", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.yavorov", "g10.liberation", 10, "Пейо Яворов", "Ще тълкуваш „Арменци“ и „Две хубави очи“ – от социалната към символистичната лирика.", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.debelyanov", "g10.liberation", 10, "Димчо Дебелянов", "Ще тълкуваш „Да се завърнеш в бащината къща“ и мотива за завръщането.", ["bulgarian.g10.modernism", "bulgarian.g9.motifs"], src(26, T1)],
    ["bulgarian.g10.elin-pelin", "g10.liberation", 10, "Елин Пелин", "Ще тълкуваш разказите „Ветрената мелница“ и „Косачи“ и света на българското село.", ["bulgarian.g10.realism"], src(26, T1)],
    ["bulgarian.g10.yovkov", "g10.interwar", 10, "Йордан Йовков", "Ще тълкуваш разказите „Албена“, „Шибил“ и „Песента на колелетата“.", ["bulgarian.g10.elin-pelin"], src(26, T1)],
    ["bulgarian.g10.smirnenski", "g10.interwar", 10, "Христо Смирненски", "Ще тълкуваш „Приказка за стълбата“ и „Зимни вечери“.", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.geo-milev", "g10.interwar", 10, "Гео Милев, „Септември“", "Ще тълкуваш поемата като експресионистичен вик.", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.vaptsarov", "g10.interwar", 10, "Никола Вапцаров", "Ще тълкуваш „Вяра“ и „Песен за човека“ и вярата в човека.", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.dalchev-bagryana", "g10.interwar", 10, "Атанас Далчев и Елисавета Багряна", "Ще се запознаеш с лириката на Далчев (предметния свят) и на Багряна (свободата).", ["bulgarian.g10.modernism"], src(26, T1)],
    ["bulgarian.g10.postwar", "g10.interwar", 10, "Литературата след Втората световна война", "Ще се запознаеш с основни автори и творби от втората половина на XX век.", ["bulgarian.g10.yovkov"], src(25, T1)],

    /* ---------- 11. клас ---------- */
    ["bulgarian.g11.sociocultural", "g11.language", 11, "Езикът в социокултурните сфери", "Ще съобразяваш изказа си със ситуацията: семейство, училище, институция, медия.", ["bulgarian.g9.speech-situation"], src(19, L2)],
    ["bulgarian.g11.language-means", "g11.language", 11, "Езикови средства и въздействие", "Ще подбираш думи и конструкции според целта и адресата на текста.", ["bulgarian.g10.style-artistic"], src(20, L2)],
    ["bulgarian.g11.style-editing", "g11.language", 11, "Редактиране на текст", "Ще откриваш и поправяш стилно-езикови грешки в свой и чужд текст.", ["bulgarian.g10.style-errors"], src(20, L2)],
    ["bulgarian.g11.outline", "g11.language", 11, "Конспект на научен текст", "Ще правиш конспект: основни понятия, твърдения и връзки между тях.", ["bulgarian.g9.science-summary"], src(20, L2)],
    ["bulgarian.g11.bibliography", "g11.language", 11, "Библиография и цитиране", "Ще описваш източници и ще цитираш, без да присвояваш чужд текст.", ["bulgarian.g9.information"], src(20, L2)],
    ["bulgarian.g11.paper", "g11.language", 11, "Реферат", "Ще пишеш реферат по тема с увод, изложение, заключение и библиография.", ["bulgarian.g11.outline", "bulgarian.g11.bibliography"], src(20, L2)],
    ["bulgarian.g11.science-talk", "g11.language", 11, "Публично изказване по научен проблем", "Ще представяш научен проблем ясно и с подходящи източници.", ["bulgarian.g11.outline"], src(20, L2)],
    ["bulgarian.g11.themes", "g11.literature", 11, "Общочовешки теми в литературата", "Ще разграничаваш тема, проблем и мотив и ще тълкуваш как творбата ги представя.", ["bulgarian.g9.motifs"], src(29, T2)],
    ["bulgarian.g11.native-foreign", "g11.literature", 11, "Родното и чуждото", "Ще тълкуваш как българските творби представят своето и чуждото, дома и света.", ["bulgarian.g11.themes", "bulgarian.g10.bai-ganyo"], src(28, T2)],
    ["bulgarian.g11.past-memory", "g11.literature", 11, "Миналото и паметта", "Ще тълкуваш как литературата пази паметта за героите и за родното минало.", ["bulgarian.g11.themes", "bulgarian.g10.epopee"], src(28, T2)],
    ["bulgarian.g11.society-power", "g11.literature", 11, "Обществото и властта", "Ще тълкуваш творби за властта, несправедливостта и отговорността на човека.", ["bulgarian.g11.themes", "bulgarian.g10.smirnenski"], src(28, T2)],
    ["bulgarian.g11.life-death", "g11.literature", 11, "Животът и смъртта", "Ще тълкуваш как творбите говорят за смисъла на живота и за безсмъртието.", ["bulgarian.g11.themes", "bulgarian.g9.hadzhi-dimitar"], src(28, T2)],
    ["bulgarian.g11.compare", "g11.literature", 11, "Съпоставяне на творби по тема", "Ще сравняваш две творби по една тема и ще откриваш приликите и разликите.", ["bulgarian.g11.themes"], src(29, T2)],
    ["bulgarian.g11.interpretive", "g11.literature", 11, "Интерпретативно съчинение", "Ще пишеш интерпретативно съчинение: теза, анализ на текста с цитати, извод.", ["bulgarian.g11.themes", "bulgarian.g8.argument"], src(29, T2)],

    /* ---------- 12. клас ---------- */
    ["bulgarian.g12.orthoepy", "g12.language", 12, "Правоговорна норма", "Ще говориш публично с книжовен изговор и правилно ударение.", ["bulgarian.g8.orthoepy"], src(20, L2)],
    ["bulgarian.g12.norms-review", "g12.language", 12, "Книжовни норми: преговор за матурата", "Ще прилагаш наведнъж правописните, граматичните и пунктуационните норми.", ["bulgarian.g10.punctuation-review", "bulgarian.g10.spelling-review"], src(20, L2)],
    ["bulgarian.g12.viewpoints", "g12.language", 12, "Гледни точки в текста", "Ще сравняваш гледни точки в текстове от различни стилове и в дискусия.", ["bulgarian.g10.discussion"], src(20, L2)],
    ["bulgarian.g12.motivation-letter", "g12.language", 12, "Мотивационно писмо", "Ще пишеш мотивационно писмо за работа или обучение.", ["bulgarian.g9.cv"], src(20, L2)],
    ["bulgarian.g12.interview", "g12.language", 12, "Интервю за работа или обучение", "Ще се подготвяш за интервю: представяне, въпроси и отговори.", ["bulgarian.g12.motivation-letter"], src(20, L2)],
    ["bulgarian.g12.essay-life", "g12.language", 12, "Есе по житейски проблем", "Ще пишеш есе по житейски проблем, тълкуван в една или няколко творби.", ["bulgarian.g10.essay-civic", "bulgarian.g11.themes"], src(29, T2)],
    ["bulgarian.g12.nature", "g12.literature", 12, "Природата", "Ще тълкуваш как творбите представят природата и мястото на човека в нея.", ["bulgarian.g11.themes"], src(28, T2)],
    ["bulgarian.g12.faith-hope", "g12.literature", 12, "Вярата и надеждата", "Ще тълкуваш творби за вярата в човека, в бъдещето и в доброто.", ["bulgarian.g11.themes", "bulgarian.g10.vaptsarov"], src(28, T2)],
    ["bulgarian.g12.love", "g12.literature", 12, "Любовта", "Ще тълкуваш различните лица на любовта в българската литература.", ["bulgarian.g11.themes", "bulgarian.g10.yavorov"], src(28, T2)],
    ["bulgarian.g12.work-creativity", "g12.literature", 12, "Трудът и творчеството", "Ще тълкуваш творби за труда, майсторството и твореца.", ["bulgarian.g11.themes", "bulgarian.g10.yovkov"], src(28, T2)],
    ["bulgarian.g12.genres-review", "g12.literature", 12, "Жанрове: обобщение", "Ще разпознаваш жанра на творбата и ще ползваш жанровите черти в тълкуването.", ["bulgarian.g8.kinds-genres"], src(29, T2)],
    ["bulgarian.g12.tropes-meaning", "g12.literature", 12, "Тропи и фигури в тълкуването", "Ще обясняваш как художествените средства изграждат смисъла на творбата.", ["bulgarian.g8.tropes"], src(29, T2)],
    ["bulgarian.g12.interpretive-multi", "g12.literature", 12, "Интерпретативно съчинение върху няколко творби", "Ще пишеш съчинение, което съпоставя няколко творби по един проблем.", ["bulgarian.g11.interpretive", "bulgarian.g11.compare"], src(29, T2)],
    ["bulgarian.g12.critical", "g12.literature", 12, "Критична оценка на текст", "Ще оценяваш свой и чужд текст: постига ли целта си, ясен ли е, верен ли е.", ["bulgarian.g11.style-editing"], src(29, T2)]
  ];
  var CONTENT = {};

  /* =================== СГЛОБЯВАНЕ =================== */
  var orderInGrade = {};
  var skills = CATALOG.map(function (c) {
    orderInGrade[c[2]] = (orderInGrade[c[2]] || (c[2] === 8 ? 1 : 0)) + 1;   // 8. клас: order 1 е bulgarian.literature.homeland (bulgarian.js)
    var s = { id: c[0], subject: S, unitId: "bulgarian." + c[1], grade: c[2], title: c[3], summary: c[4],
      prereqs: c[5], source: c[6], order: orderInGrade[c[2]] };
    var body = CONTENT[c[0]];
    if (body) {
      s.lesson = body.lesson;
      s.exercises = body.exercises;
      if (body.generator) s.generator = body.generator;
    } else {
      s.planned = true;
    }
    return s;
  });
  K.registerSkills(skills);
})(window.KOREN);
