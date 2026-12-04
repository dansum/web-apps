/* Корен — Компютърно моделиране и ИТ, 3.–10. клас. Собственик: агент „Компютърно моделиране и ИТ“.
   3.–4. кл.: Компютърно моделиране (Наредба 5, прил. 4; УП 3 кл.).
   5.–7. кл.: Компютърно моделиране и информационни технологии (прил. 5; УП 5–7 кл.).
   8.–10. кл.: Информационни технологии (прил. 7; УП 8–10 кл.) и Информатика 8 кл.
   Задачите се проверяват еднозначно: понятия, алгоритми, бройни системи, файлове, формули, безопасност.
   Кодът в задачите е на Python (скриптов език от програмите за 6.–10. клас).
   Генераторите получават rng() → [0,1) от ядрото и връщат нова задача.
   Сглобява се от koren/tmp/it/parts/ с koren/tmp/it/build.sh. */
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
  var KM3 = "УП Компютърно моделиране, 3 кл.", ND4 = "Наредба 5, прил. 4", MEM = "клас по памет — за проверка";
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
