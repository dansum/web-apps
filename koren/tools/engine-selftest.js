#!/usr/bin/env node
/* Корен — бърз самотест на KOREN.engine с изкуствено съдържание.
 * Пускане: node tools/engine-selftest.js        Собственик: агент Ядро. */
"use strict";
var fs = require("fs");
var path = require("path");
var vm = require("vm");

var ROOT = process.env.KOREN_DOCS ? path.resolve(process.env.KOREN_DOCS) : path.join(__dirname, "..", "..", "docs", "koren");   // KOREN_DOCS: проверка срещу друго копие (напр. старата версия)
var failed = 0, passed = 0;
function ok(cond, msg) { if (cond) passed++; else { failed++; console.log("  ✗ " + msg); } }
function eq(a, b, msg) { ok(JSON.stringify(a) === JSON.stringify(b), msg + " (очаквах " + JSON.stringify(b) + ", получих " + JSON.stringify(a) + ")"); }

var later = [];   // проверки с Promise – изпълняват се накрая, една след друга
function fakeStorage(broken) {
  var data = {};
  return {
    _data: data,
    getItem: function (k) { if (broken) throw new Error("блокиран"); return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem: function (k, v) { if (broken) throw new Error("блокиран"); data[k] = String(v); },
    removeItem: function (k) { delete data[k]; }
  };
}

// Създава нов контекст: registry + engine + изкуствено съдържание.
function makeCtx(storage) {
  var warnings = [];
  var ctx = { localStorage: storage, console: { log: function () {}, warn: function (m) { warnings.push(m); }, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx;
  var win = ctx;
  vm.createContext(ctx);
  ["js/registry.js", "js/engine.js"].forEach(function (f) {
    vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f });
  });
  var K = win.KOREN;
  function ex(i) {
    return { type: "choice", prompt: "Задача " + i, choices: ["А", "Б", "В"], answer: i % 3, hints: ["п1", "п2"], explanation: "обяснение" };
  }
  function six(prefix) { var a = []; for (var i = 0; i < 6; i++) { var e = ex(i); e.prompt = prefix + " " + i; a.push(e); } return a; }
  K.registerSubject({ id: "math", name: "Математика", color: "#2E7D32", icon: "➗" });
  K.registerSubject({ id: "physics", name: "Физика", color: "#1565C0", icon: "⚛" });
  K.registerUnits([
    { id: "math.a", subject: "math", title: "А", grade: 5, order: 1 },
    { id: "math.b", subject: "math", title: "Б", grade: 6, order: 2 },
    { id: "physics.m", subject: "physics", title: "Движение", grade: 7, order: 1 }
  ]);
  K.registerSkills([
    { id: "math.a.one", subject: "math", unitId: "math.a", grade: 5, title: "Едно", prereqs: [], exercises: six("one") },
    { id: "math.a.two", subject: "math", unitId: "math.a", grade: 5, title: "Две", prereqs: ["math.a.one"], exercises: six("two") },
    { id: "math.b.three", subject: "math", unitId: "math.b", grade: 6, title: "Три", prereqs: ["math.a.one", "math.a.two"], exercises: six("three").slice(0, 3), generator: "gAdd" },
    { id: "math.a.solo", subject: "math", unitId: "math.a", grade: 4, title: "Самостоятелно", prereqs: [], exercises: six("solo") },
    { id: "physics.m.speed", subject: "physics", unitId: "physics.m", grade: 7, title: "Скорост", prereqs: ["math.b.three"], exercises: six("speed") }
  ]);
  K.registerGenerator("gAdd", function (rng) {
    var a = 1 + Math.floor(rng() * 50), b = 1 + Math.floor(rng() * 50);
    return { type: "number", prompt: a + " + " + b + " = ?", answer: a + b, hints: ["Събери", "Отговорът е " + (a + b)], explanation: "Сбор" };
  });
  return { K: K, E: K.engine, warnings: warnings, ctx: ctx };
}

var SURE = { confidence: 3 };   // „Сигурен съм“ – нужно в теста за ниво при задачи с 3 избора (Р1-В1)
function answerAll(E, ses, mode, extra) {
  // mode: "right" | "wrong" | функция(i) → true/false
  while (ses.index < ses.items.length) {
    var ex = ses.items[ses.index].exercise, i = ses.index;
    var right = typeof mode === "function" ? mode(i) : mode === "right";
    var ua;
    if (ex.type === "choice") ua = right ? ex.answer : (ex.answer + 1) % ex.choices.length;
    else if (ex.type === "number") ua = right ? String(ex.answer).replace(".", ",") : "-99999";
    else ua = right ? ex.answer : "грешно";
    var o = { usedHint: false, timeMs: 5000 };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    E.submitAnswer(ses, ua, o);
  }
  return E.finishSession(ses);
}

var t0 = Date.UTC(2026, 11, 4, 10, 0, 0), clock = t0, DAY = 86400000;

console.log("Самотест на KOREN.engine");

// 1. init, граф
var storage = fakeStorage(false);
var c = makeCtx(storage), E = c.E;
E._setNow(function () { return clock; });
var r = E.init();
eq(r.errors.length, 0, "init без грешки в графа");
ok(r.persistent, "localStorage се ползва");
eq(E.getSubjects().map(function (s) { return s.id; }), ["math", "physics"], "ред на предметите");
eq(E.prereqsOf("math.b.three"), ["math.a.one", "math.a.two"], "prereqsOf");
eq(E.dependentsOf("math.a.one").sort(), ["math.a.two", "math.b.three"], "dependentsOf");
ok(E.isUnlocked("math.a.one"), "умение без предпоставки е отключено");
ok(!E.isUnlocked("math.a.two"), "math.a.two е заключено в началото");

// 2. checkAnswer
var nEx = { type: "number", prompt: "x", answer: 3.5, tolerance: 0.001, hints: ["a", "b"], explanation: "e" };
ok(E.checkAnswer(nEx, "3,5").correct, "число със запетая");
ok(E.checkAnswer(nEx, " 3.5 ").correct, "число с точка и интервали");
ok(E.checkAnswer(nEx, "7/2").correct, "число като дроб 7/2");
ok(!E.checkAnswer(nEx, "3,6").correct, "грешно число");
ok(!E.checkAnswer(nEx, "").correct, "празен отговор е грешен");
eq(E.checkAnswer(nEx, "1").expected, "3,5", "expected със запетая");
var tEx = { type: "text", prompt: "x", answer: ["Търново", "Велико Търново"], hints: ["a", "b"], explanation: "e" };
ok(E.checkAnswer(tEx, "  велико   търново ").correct, "текст без значение от главни/интервали");
ok(E.checkAnswer({ type: "text", answer: "ёж" }, "ЕЖ").correct, "ё/е");
ok(!E.checkAnswer(tEx, "София").correct, "грешен текст");
var mEx = { type: "multi", prompt: "x", choices: ["a", "b", "c"], answer: [2, 0], hints: ["a", "b"], explanation: "e" };
ok(E.checkAnswer(mEx, [0, 2]).correct, "multi в друг ред");
ok(!E.checkAnswer(mEx, [0]).correct, "multi непълен");
ok(E.checkAnswer({ type: "choice", choices: ["x", "y"], answer: 1 }, 1).correct, "choice по индекс");
ok(E.checkAnswer({ type: "choice", choices: ["x", "y"], answer: 1 }, "Y").correct, "choice по текст");
eq(E.validateExercise({ type: "choice", prompt: "p", choices: ["a", "b"], answer: 2, hints: ["1"], explanation: "" }).length, 3, "validateExercise хваща 3 грешки");
ok(E.checkHtml("<p onclick='x'>a</p><script>").length === 2, "checkHtml хваща on* и <script>");

// 3. Сесия: без повторения, смесване с генератор
var ses = E.startPractice("math.a.one", 6);
var prompts = ses.items.map(function (it) { return it.exercise.prompt; });
eq(prompts.length, 6, "6 задачи в упражнението");
eq(Object.keys(prompts.reduce(function (o, p) { o[p] = 1; return o; }, {})).length, 6, "без повторения в сесията");
var ses3 = E.startPractice("math.b.three", 7);
var gen = ses3.items.filter(function (it) { return it.exercise._source === "generated"; }).length;
ok(gen >= 3 && gen <= 7 && ses3.items.length === 7, "генерирани + статични задачи (" + gen + " генерирани от 7)");
eq(ses3.items.length - gen <= 3, true, "статичните не се повтарят");
var sesSeed1 = E.startPractice("math.b.three", 7, { seed: 42 }), sesSeed2 = E.startPractice("math.b.three", 7, { seed: 42 });
eq(sesSeed1.items.map(function (i) { return i.exercise.prompt; }), sesSeed2.items.map(function (i) { return i.exercise.prompt; }), "еднакъв seed → еднаква сесия");

// 4. Нива от упражнение
var res = answerAll(E, ses, function (i) { return i < 3; });   // 3/6 = 50%
eq(E.getSkillState("math.a.one").level, 1, "<70% → Опитано");
eq(res.score, 50, "score 50");
res = answerAll(E, E.startPractice("math.a.one", 6), function (i) { return i < 5; }); // 83%
eq(E.getSkillState("math.a.one").level, 2, "≥70% → Запознат");
// Доклад 8, т. 4: math.a.one има точно 6 статични задачи и няма генератор — повтор до 24 ч е без точки, но нивото расте.
eq(res.changes, [{ skillId: "math.a.one", oldLevel: 1, newLevel: 2, pointsDelta: 0 }], "changes при ново ниво (повтор до 24 ч — без точки)");
ok(res.noPoints === true && /вече си ги решавал/.test(res.repeatNote) && res.points === 0, "повтор на същите 6 задачи до 24 ч: без точки и с бележка");
ok(!E.isUnlocked("math.b.three"), "math.b.three още е заключено (math.a.two не е Запознат)");
ok(E.isUnlocked("math.a.two"), "math.a.two се отключи");
res = answerAll(E, E.startPractice("math.a.one", 6), "wrong");
eq(E.getSkillState("math.a.one").level, 2, "упражнението не сваля ниво");
// подсказка = грешно за нивото
var sh = E.startPractice("math.a.one", 6);
while (sh.index < sh.items.length) E.submitAnswer(sh, sh.items[sh.index].exercise.answer, { usedHint: sh.index === 0, timeMs: 1000 });
E.finishSession(sh);
eq(E.getSkillState("math.a.one").level, 2, "5/6 без подсказка → не става Владее");
res = answerAll(E, E.startPractice("math.a.one", 6), "right");
eq(E.getSkillState("math.a.one").level, 2, "доклад 15: същите задачи с видени отговори → най-много Запознат");
clock += 8 * DAY;                                         // след седмица видените отговори не пречат
res = answerAll(E, E.startPractice("math.a.one", 6), "right");
eq(E.getSkillState("math.a.one").level, 3, "100% → Владее");
var stOne = E.getSkillState("math.a.one");
eq(stOne.streak, 2, "поредица успехи = 2");
function dayStart(t) { var d = new Date(t); d.setHours(0, 0, 0, 0); return d.getTime(); }
eq(stOne.nextReview, dayStart(clock + 3 * DAY), "следващ преговор от началото на деня след 3 дни (местно време)");
ok(E.finishSession(sh) === sh.result, "finishSession е идемпотентна");

// 5. Смесен преглед: Владее → Усвоено; грешка сваля
var quiz = E.startQuiz("math.a");
eq(quiz.items.length, 6, "тест на раздел: по 2 задачи от 3 умения");
res = answerAll(E, quiz, "right");
eq(E.getSkillState("math.a.one").level, 4, "тест: Владее → Усвоено");
eq(E.getSkillState("math.a.two").level, 2, "тест: Не е започнато → Запознат");
var ch = E.startCourseChallenge("math");
eq(ch.items.length, 4, "предизвикателство: по 1 от умение");
res = answerAll(E, ch, function (i) { return ch.items[i].skillId !== "math.a.one"; });
eq(E.getSkillState("math.a.one").level, 3, "грешка в смесен преглед сваля с едно ниво");
eq(E.getSkillState("math.a.one").streak, 0, "грешка нулира поредицата");

// 6. Преговор и препоръки
var nrBefore = E.getSkillState("math.a.one").nextReview;
// v0.3: грешка при доказано умение (Усвоено → Владее) почва препитването отначало: 3 дни.
eq(nrBefore, dayStart(clock + 3 * DAY), "грешка: Усвоено → Владее, препитването почва отначало (3 дни)");
eq(E.getSkillState("math.a.one").nextRetest, nrBefore, "nextReview === nextRetest за доказано умение");
clock += 2 * DAY;
ok(E.dueForReview().indexOf("math.a.one") < 0, "math.a.one не е за преговор преди стария срок");
clock = nrBefore;
var due = E.dueForReview();
ok(due.indexOf("math.a.one") >= 0, "math.a.one е за преговор на стария си срок");
var nu = E.nextUp(null, 5);
eq(nu[0].kind, "review", "nextUp: първо преговор");
var nuNew = nu.filter(function (x) { return x.kind === "new"; }).map(function (x) { return x.skillId; });
eq(nuNew, ["physics.m.speed"], "nextUp: отключеното ново умение (math.b.three стана Запознат в предизвикателството)");
eq(E.nextUp("physics").map(function (x) { return x.skillId; }), ["physics.m.speed"], "nextUp по предмет");
var c5 = makeCtx(fakeStorage(false)); c5.E.init();
eq(c5.E.nextUp(null).map(function (x) { return x.skillId; }), ["math.a.solo", "math.a.one"], "nextUp: само отключени, най-нисък клас първо");
var rv = E.startReview();
ok(rv.items.length >= 1 && !rv.ahead, "преговор със задачи (" + rv.items.length + ")");
answerAll(E, rv, "right");
eq(E.dueForReview().length, 0, "след преговор няма просрочени");

// 6б. S1: грешни отговори в смесена сесия не носят точки за ниво
var c6 = makeCtx(fakeStorage(false)); c6.E.init();
var lu6 = 0; c6.E.on("levelup", function () { lu6++; });
var ch6 = c6.E.startCourseChallenge("math");
var r6 = answerAll(c6.E, ch6, "wrong");
eq(r6.changes, [], "S1: всичко грешно в предизвикателство → няма changes");
eq(r6.attempted.length, 4, "S1: незапочнатите стават „Опитано“ в result.attempted");
eq(r6.points, 0, "S1: 0 точки за 0 верни");
eq(c6.E.totals().points, 0, "S1: общите точки са 0");
eq(lu6, 0, "S1: няма събитие levelup");
eq(c6.E.getSkillState("math.a.one").level, 1, "S1: нивото е Опитано");
eq(c6.E.getSkillState("math.a.one").nextReview, null, "S1: няма насрочен преговор след провал");
// T04-9: умение, видяно само в тест (без упражнение и без верен отговор), не е „започнато“.
ok(c6.E.nextUp(null).some(function (x) { return /^Видя го в теста/.test(x.reason) && x.kind === "new"; }) &&
  !c6.E.nextUp(null).some(function (x) { return x.kind === "continue"; }), "T04-9: само от теста → „Видя го в теста“, не „Продължи започнатото“");
answerAll(c6.E, c6.E.startPractice("math.a.one", 2), "wrong");
ok(c6.E.nextUp(null).some(function (x) { return x.kind === "continue" && x.skillId === "math.a.one"; }), "nextUp съдържа продължение на започнатото");
var r6b = answerAll(c6.E, c6.E.startPractice("physics.m.speed", 6), "wrong");
eq([r6b.changes.length, r6b.attempted, r6b.points], [0, ["physics.m.speed"], 0], "S1: 0% упражнение → Опитано без точки");
var r6c = answerAll(c6.E, c6.E.startQuiz("math.a"), "right");
eq(r6c.changes.map(function (c) { return c.oldLevel + ">" + c.newLevel + ":" + c.pointsDelta; }), ["1>2:50", "1>2:50", "1>2:50"], "S1: вярно след Опитано пак носи +50");

// 6в. С2 / Н-С1: мерни единици — само единицата на задачата и нейните варианти
var uEx = { type: "number", prompt: "P", answer: 35, unit: "см", hints: ["a", "b"], explanation: "e" };
["35 см", "35см", "35 cm", " 35 СМ ", "35 см.", "35 сантиметра", "35", "35,0"].forEach(function (a) {
  var r = E.checkAnswer(uEx, a); ok(r.correct && !r.wrongUnit, "С2: „" + a + "“ се приема");
});
["35 м", "35 мм", "35 км", "35 кг", "35 ябълки", "35 кв. см", "35 м²", "35 см²", "35 см 35", "35 m"].forEach(function (a) {
  var r = E.checkAnswer(uEx, a); ok(!r.correct && r.wrongUnit, "Н-С1: „" + a + "“ е грешно с wrongUnit");
});
var rRoot = E.checkAnswer(uEx, "5√2"); ok(rRoot.invalid && !rRoot.wrongUnit, "5√2 при задача с единица: бележка, не грешна единица");
var r36 = E.checkAnswer(uEx, "36 см"); ok(!r36.correct && !r36.wrongUnit, "С2: грешно число с вярна единица → без wrongUnit");
var r36b = E.checkAnswer(uEx, "36 кг"); ok(!r36b.correct && r36b.wrongUnit, "грешно число и грешна единица → wrongUnit");
ok(!E.checkAnswer(uEx, "см").correct, "С2: само единица е грешно");
var p60 = { type: "number", answer: 60, unit: "см" };
ok(!E.checkAnswer(p60, "60 кг").correct && E.checkAnswer(p60, "60 кг").wrongUnit, "Н-С1: обиколка 60 см, „60 кг“ е грешно");
var sq = { type: "number", answer: 2.5, unit: "кв. м" };
["2,5 кв. м", "2,5 м²", "2,5 m2", "2,5 кв.м", "2.5"].forEach(function (a) { ok(E.checkAnswer(sq, a).correct, "квадратни: „" + a + "“"); });
ok(E.checkAnswer(sq, "2,5 м").wrongUnit, "Н-С1: „2,5 м“ при „кв. м“ → wrongUnit");
var sq2 = { type: "number", answer: 12, unit: "см²" };
["12 см²", "12 кв. см", "12 cm2", "12 см2", "12 cm^2"].forEach(function (a) { ok(E.checkAnswer(sq2, a).correct, "см²: „" + a + "“"); });
ok(E.checkAnswer(sq2, "12 см³").wrongUnit, "см³ ≠ см²");
ok(E.checkAnswer({ type: "number", answer: 8, unit: "см³" }, "8 куб. см").correct, "„куб. см“ = см³");
ok(E.checkAnswer({ type: "number", answer: 3.5, tolerance: 0.001, unit: "м/с" }, "3,5 м/с").correct, "„3,5 м/с“");
ok(E.checkAnswer({ type: "number", answer: 25, unit: "%" }, "25%").correct, "„25%“");
ok(E.checkAnswer({ type: "number", answer: 25, unit: "%" }, "25 процента").correct, "„25 процента“");
ok(E.checkAnswer({ type: "number", answer: 90, unit: "°" }, "90°").correct, "„90°“");
ok(E.checkAnswer({ type: "number", answer: 90, unit: "°" }, "90 градуса").correct, "„90 градуса“");
ok(E.checkAnswer({ type: "number", answer: -5, unit: "°C" }, "−5 °C").correct, "„−5 °C“");
ok(E.checkAnswer({ type: "number", answer: 12, unit: "евро" }, "12 €").correct, "„12 €“ = евро");
ok(E.checkAnswer({ type: "number", answer: 3, unit: "книги" }, "3 книги").correct, "брой: „3 книги“");
ok(E.checkAnswer({ type: "number", answer: 1, unit: "книги" }, "1 книга").correct, "брой: „1 книга“ (друго окончание)");
ok(E.checkAnswer({ type: "number", answer: 4, unit: "бонбона" }, "4 бонбони").correct, "брой: „4 бонбони“");
ok(E.checkAnswer({ type: "number", answer: 4, unit: "бонбона" }, "4 ябълки").wrongUnit, "брой: „4 ябълки“ при бонбона → wrongUnit");
// Доклад 8, т. 6: задача без единица и дума след числото — не е опит (noUnit); ако думата е от условието — приема се.
(function () { var r = E.checkAnswer({ type: "number", answer: 35 }, "35 ябълки"); ok(r.invalid && r.noUnit && !r.correct, "задача без единица: чужда дума → invalid + noUnit"); })();
ok(E.checkAnswer({ type: "number", prompt: "Колко ябълки има?", answer: 35 }, "35 ябълки").correct, "задача без единица: думата от условието се приема");
ok(E.checkAnswer({ type: "number", prompt: "През коя година?", answer: 2007 }, "2007 г.").correct, "задача без единица: „2007 г.“ при „година“");
ok(E.checkAnswer({ type: "number", prompt: "Колко монети?", answer: 3 }, "4 монети").correct === false && !E.checkAnswer({ type: "number", prompt: "Колко монети?", answer: 3 }, "4 монети").invalid, "задача без единица: грешно число с дума от условието е опит");
ok(E.checkAnswer({ type: "number", answer: 35 }, "35").correct, "задача без единица: само число е вярно");
ok(E.checkAnswer({ type: "number", answer: 100000 }, "1e5").correct, "С2: научният запис не се чупи");
ok(E.checkAnswer({ type: "number", answer: 3.5 }, "7/2").correct, "С2: дробта не се чупи");
ok(E.checkAnswer({ type: "number", answer: -3 }, "−3").correct, "Unicode минус");
eq(E.checkAnswer(tEx, "София").wrongUnit, false, "wrongUnit е false за другите типове");
var sesU = E.startPractice("math.b.three", 1, { seed: 3 });
sesU.items[0].exercise = { type: "number", prompt: "P", answer: 35, unit: "см", hints: ["a", "b"], explanation: "e" };
eq(E.submitAnswer(sesU, "35 кг", {}).wrongUnit, true, "submitAnswer предава wrongUnit");
// 6г. v0.2: физични единици — кирилица, латиница, символи; без смесване на сходни единици
function uOk(answer, unit, ua) { var r = E.checkAnswer({ type: "number", answer: answer, unit: unit }, ua); return r.correct && !r.wrongUnit; }
function uBad(answer, unit, ua) { var r = E.checkAnswer({ type: "number", answer: answer, unit: unit }, ua); return !r.correct && r.wrongUnit; }
[["Н", ["20 Н", "20 N", "20 н", "20 нютона"]], ["N", ["20 Н", "20N"]],
 ["А", ["20 А", "20 A", "20 ампера"]], ["A", ["20 А"]],
 ["В", ["20 В", "20 V", "20 волта"]], ["V", ["20 В"]],
 ["Ом", ["20 Ом", "20 ом", "20 Ω", "20Ω", "20 ома", "20 ohm"]], ["Ω", ["20 Ом"]],
 ["Дж", ["20 Дж", "20 J", "20 джаула"]], ["J", ["20 Дж"]],
 ["Вт", ["20 Вт", "20 W", "20 вата"]], ["W", ["20 Вт"]],
 ["Па", ["20 Па", "20 Pa", "20 паскала"]], ["Pa", ["20 Па"]],
 ["кг", ["20 кг", "20 kg"]], ["kg", ["20 кг"]], ["м/с", ["20 м/с", "20 m/s"]], ["m/s", ["20 м/с"]],
 ["км/ч", ["20 км/ч", "20 km/h"]], ["с", ["20 с", "20 s", "20 секунди"]], ["s", ["20 с"]],
 ["г", ["20 г", "20 g"]], ["мол", ["20 мол", "20 mol"]], ["mol", ["20 мол"]], ["г/мол", ["20 g/mol", "20 г/мол"]],
 ["°C", ["20 °C", "20 градуса", "20°", "20 °С"]], ["кДж", ["20 kJ", "20 кДж"]], ["кПа", ["20 kPa"]]
].forEach(function (c) { c[1].forEach(function (ua) { ok(uOk(20, c[0], ua), "единици: „" + ua + "“ при „" + c[0] + "“"); }); });
[["м", "20 мм"], ["мм", "20 м"], ["с", "20 см"], ["см", "20 с"], ["см", "20 s"], ["м", "20 m/s"], ["м/с", "20 м"],
 ["Н", "20 А"], ["А", "20 В"], ["В", "20 Вт"], ["Вт", "20 В"], ["Дж", "20 кДж"], ["кДж", "20 Дж"], ["Па", "20 кПа"],
 ["Ом", "20 м"], ["мол", "20 мл"], ["мл", "20 мол"], ["г", "20 кг"], ["кг", "20 г"], ["г/мол", "20 г"], ["Н", "20 Ом"],
 ["°C", "20 Дж"], ["км/ч", "20 м/с"], ["W", "20 V"], ["A", "20 N"]
].forEach(function (c) { ok(uBad(20, c[0], c[1]), "единици: „" + c[1] + "“ при „" + c[0] + "“ е грешно"); });

// 6д. Доклад 4, т. 6: кратни единици с превръщане и равни дроби
function N(prompt, answer, unit, tol) { var o = { type: "number", prompt: prompt, answer: answer, unit: unit, hints: ["a", "b"], explanation: "e" }; if (tol != null) o.tolerance = tol; return o; }
var work = N("Сила 200 Н премества тяло на 3 м. Каква е работата?", 600, "Дж");
["0,6 кДж", "0.6 kJ", "600 Дж", "600 J", "600"].forEach(function (a) { ok(E.checkAnswer(work, a).correct, "т.6: „" + a + "“ за 600 Дж"); });
eq(E.checkAnswer(work, "0,6 кДж").converted, true, "т.6: converted:true при превръщане");
var r6w = E.checkAnswer(work, "6 кДж"); ok(!r6w.correct && r6w.wrongUnit, "т.6: „6 кДж“ за 600 Дж е грешно (wrongUnit)");
ok(E.checkAnswer(work, "600 кДж").wrongUnit, "т.6: „600 кДж“ за 600 Дж → wrongUnit");
ok(E.checkAnswer(work, "600 Вт").wrongUnit && !E.checkAnswer(work, "0,6 кВт").correct, "т.6: друга величина (Вт) не се превръща");
[[N("Колко килоджаула (кДж) са 3500 Дж?", 3.5, "кДж"), "3500 Дж"],
 [N("Колко грама са 0,6 кг?", 600, "г"), "0,6 кг"],
 [N("Колко грама са 2 кг?", 2000, "г"), "2 kg"],
 [N("Превърни 2 ч в минути.", 120, "мин"), "2 ч"],
 [N("Изрази 1,5 км в метри.", 1500, "м"), "1,5 км"],
 [N("Сила 200 Н, път 3 м. Изчисли работата в Дж.", 600, "Дж"), "0,6 кДж"],
 [N("Каква е масата (в г) на 0,25 кг брашно?", 250, "г"), "0,25 кг"]
].forEach(function (c) { ok(!E.checkAnswer(c[0], c[1]).correct, "т.6: задача за превръщане — „" + c[1] + "“ не се приема (" + c[0].prompt + ")"); });
[[N("Правоъгълник 20 см на 30 см. Лице?", 600, "см²"), ["6 дм²", "0,06 м²", "60000 мм2", "600 кв. см"]],
 [N("В кана наливаме 3 чаши по 500 мл. Колко вода има?", 1500, "мл"), ["1,5 л", "1500 см³", "1500 cm3"]],
 [N("Кола минава 144 км за 2 ч. Скорост?", 72, "км/ч"), ["20 м/с", "20 m/s"]],
 [N("Ток през лампа.", 2, "А"), ["2000 мА", "2000 mA"]],
 [N("Атмосферно налягане.", 1013, "хПа"), ["101,3 кПа", "101300 Па", "1013 hPa"]],
 [N("Сила на тежестта.", 1500, "Н"), ["1,5 кН", "1.5 kN"]],
 [N("Мощност на уред.", 2000, "Вт"), ["2 кВт", "2 kW"]],
 [N("Време на бягане.", 90, "с"), ["1,5 мин"]],
 [N("Маса на камион.", 3, "т"), ["3000 кг"]],
 [N("Дължина на пътя.", 2.4, "км", 0.001), ["2400 м"]]
].forEach(function (c) { c[1].forEach(function (a) { ok(E.checkAnswer(c[0], a).correct, "т.6: „" + a + "“ за " + c[0].answer + " " + c[0].unit); }); });
ok(E.checkAnswer(N("Колко сантиметра е дължината на листа?", 30, "см"), "0,3 м").correct === false, "т.6: „колко сантиметра“ иска см");
ok(E.checkAnswer(N("Температура.", 20, "°C"), "20 Дж").wrongUnit, "т.6: °C не се превръща");
ok(E.checkAnswer(N("Лице на нива.", 2, "т²"), "2 кВт").wrongUnit && E.checkAnswer(N("Мощност.", 2, "кВт"), "2 kW").correct, "„кВт“ е киловат, не „кв. т“");
ok(E.checkAnswer(N("Напрежение.", 2, "кВ"), "2000 V").correct && E.checkAnswer(N("Лице.", 2, "кв. м"), "2 м²").correct, "„кВ“ е киловолт, „кв. м“ остава квадратен метър");
function T6(prompt, ans) { return { type: "text", prompt: prompt, answer: ans, hints: ["a", "b"], explanation: "e" }; }
var dice = T6("Хвърляме зар. Каква е вероятността да се падне 3? Запиши като дроб.", ["1/6"]);
["1/6", "2/12", "3/18", "2 / 12"].forEach(function (a) { ok(E.checkAnswer(dice, a).correct, "т.6: дроб „" + a + "“ = 1/6"); });
ok(!E.checkAnswer(dice, "2/11").correct && !E.checkAnswer(dice, "1/0").correct, "т.6: неравна дроб и деление на 0 са грешни");
ok(E.checkAnswer(T6("Пресметни 2/7 + 3/7. Запиши като дроб (напр. 3/4).", ["5/7"]), "10/14").correct, "т.6: „10/14“ = 5/7");
ok(!E.checkAnswer(T6("Съкрати дробта 6/8.", ["3/4"]), "6/8").correct, "т.6: при „Съкрати“ несъкратена дроб е грешна");
ok(!E.checkAnswer(T6("Запиши вероятността като несъкратима дроб.", ["1/6"]), "2/12").correct, "т.6: при „несъкратима“ 2/12 е грешно");
ok(!E.checkAnswer(T6("Коя е столицата?", ["София"]), "2/12").correct, "т.6: дроб срещу нечислов отговор");

// v0.2: number с масив от отговори (История: „500 или 499 години“)
var yrs = { type: "number", prompt: "Колко години от 300 г. пр. Хр. до 200 г. сл. Хр.?", answer: [500, 499], hints: ["a", "b"], explanation: "e" };
eq(E.validateExercise(yrs), [], "number: масив от числа е валиден");
ok(E.checkAnswer(yrs, "500").correct && E.checkAnswer(yrs, "499").correct, "number-масив: 500 и 499 се приемат");
ok(!E.checkAnswer(yrs, "501").correct && !E.checkAnswer(yrs, "498").correct, "number-масив: 501 и 498 не се приемат (без tolerance)");
eq(E.checkAnswer(yrs, "1").expected, "500", "number-масив: expected е първият отговор");
var yrsT = { type: "number", prompt: "x", answer: [10, 20], tolerance: 0.5, unit: "м", hints: ["a", "b"], explanation: "e" };
ok(E.checkAnswer(yrsT, "20,4 м").correct && E.checkAnswer(yrsT, "9,6").correct && !E.checkAnswer(yrsT, "15").correct, "number-масив: tolerance важи за всеки отговор");
ok(E.checkAnswer(yrsT, "0,02 км").correct && E.checkAnswer(yrsT, "1000 см").correct, "number-масив: и с превръщане на единица");
eq(E.checkAnswer(yrsT, "1").expected, "10 м", "number-масив: expected с единица");
ok(E.checkAnswer(yrs, "abc").invalid, "number-масив: „abc“ → invalid");
eq(E.validateExercise({ type: "number", prompt: "p", answer: [], hints: ["a", "b"], explanation: "e" }).length, 1, "number: празен масив е грешка");
eq(E.validateExercise({ type: "number", prompt: "p", answer: [5, "6"], hints: ["a", "b"], explanation: "e" }).length, 1, "number: низ в масива е грешка");
var sY = E.startPractice("math.b.three", 1, { seed: 8 }); sY.items[0].exercise = yrs;
eq(E.submitAnswer(sY, "499", { timeMs: 3000 }).correct, true, "number-масив през submitAnswer");

// Доклад 4, т. 12: нечислов текст в числова задача не е опит
var inv = N("2 + 3 = ?", 5);
["abc", "пет", "5,5,5", "-", "?"].forEach(function (a) { var r = E.checkAnswer(inv, a); ok(r.invalid && !r.correct, "т.12: „" + a + "“ → invalid"); });
["", "   ", null].forEach(function (a) { ok(!E.checkAnswer(inv, a).invalid, "т.12: празен отговор не е invalid"); });
ok(E.checkAnswer(inv, "5 abc").invalid && E.checkAnswer(inv, "5 abc").noUnit, "т.12 + доклад 8: „5 abc“ в задача без единица не е опит");
ok(!E.checkAnswer(N("Колко е?", 5, "см"), "5 abc").invalid && E.checkAnswer(N("Колко е?", 5, "см"), "5 abc").wrongUnit, "т.12: „5 abc“ при задача с единица е опит с грешна единица");
ok(!E.checkAnswer(inv, "7").invalid, "т.12: грешно число не е invalid");
ok(!E.checkAnswer(dice, "abc").invalid, "т.12: invalid е само за числови задачи");
var k12 = makeCtx(fakeStorage(false)), E12 = k12.E; E12.init();
var s12 = E12.startPractice("math.b.three", 3, { seed: 4 });
s12.items[0].exercise = N("2 + 3 = ?", 5);
var r12 = E12.submitAnswer(s12, "abc", { timeMs: 500 });
eq([r12.invalid, r12.correct, r12.expected, r12.done, s12.index, s12.answers.length], [true, false, "", false, 0, 0], "т.12: submitAnswer(„abc“) → invalid, без запис, без издаден отговор");
eq(E12.getSkillState("math.b.three").attempts, 0, "т.12: опитът не е записан");
eq(E12.totals().attempts, 0, "т.12: дневната активност не е променена");
var r12b = E12.submitAnswer(s12, "5", { timeMs: 3000 });
eq([r12b.correct, r12b.invalid, s12.index], [true, false, 1], "т.12: след това верният отговор се записва нормално");
var r12c = E12.submitAnswer(s12, "", {});
eq([r12c.invalid, s12.index, E12.getSkillState("math.b.three").attempts], [false, 2, 2], "т.12: „Не знам“ (празно) още се записва");

var fEx = { type: "text", answer: ["5/7"] };
["5 / 7", "5/ 7", "5 /7"].forEach(function (a) { ok(E.checkAnswer(fEx, a).correct, "нисък 3: „" + a + "“"); });
ok(E.checkAnswer({ type: "text", answer: "1 : 4" }, "1 :4").correct, "нисък 3: „1 :4“ = „1 : 4“");
ok(E.checkAnswer({ type: "text", answer: "13, 30, 31" }, "13 ,30, 31").correct, "нисък 3: „13 ,30, 31“");

// 6е. Доклад 4, т. 11: преговорът е от началото на календарния ден (местно време)
var k11 = makeCtx(fakeStorage(false)), E11 = k11.E; E11.init();
var mon10 = new Date(2026, 11, 7, 10, 0, 0).getTime();          // понеделник 10:00
var clk11 = mon10; E11._setNow(function () { return clk11; });
answerAll(E11, E11.startPractice("math.a.one", 6), function (i) { return i < 5; });   // → Запознат, преговор „след 1 ден“
eq(E11.getSkillState("math.a.one").nextReview, new Date(2026, 11, 8, 0, 0, 0).getTime(), "т.11: nextReview = вторник 00:00");
clk11 = new Date(2026, 11, 8, 9, 59, 0).getTime();               // вторник 9:59
ok(E11.dueForReview().indexOf("math.a.one") >= 0, "т.11: във вторник 9:59 умението е за преговор");
clk11 = new Date(2026, 11, 7, 23, 59, 0).getTime();
ok(E11.dueForReview().indexOf("math.a.one") < 0, "т.11: в понеделник 23:59 още не е");
clk11 = new Date(2026, 11, 8, 0, 0, 0).getTime();
answerAll(E11, E11.startPractice("math.a.one", 6), "right");    // поредица 2 → 3 дни
eq(E11.getSkillState("math.a.one").nextReview, new Date(2026, 11, 11, 0, 0, 0).getTime(), "т.11: следващият е 3 календарни дни по-късно, в 00:00");

// 7. Упадък: Усвоено → Владее при просрочие > 2 интервала
answerAll(E, E.startQuiz("math.a"), "right");
var lvl = E.getSkillState("math.a.one");
eq(lvl.level, 4, "отново Усвоено");
var interval = E.RETEST_INTERVALS[lvl.retestStep];
clock = lvl.nextRetest + (2 * interval + 1) * DAY;
E.dueForReview();
eq(E.getSkillState("math.a.one").level, 3, "просрочен преговор сваля Усвоено → Владее");

// 8. Статистики
var tot = E.totals();
ok(tot.attempts > 30 && tot.correct > 0 && tot.points > 0, "totals: " + JSON.stringify(tot));
eq(tot.activeDays, 3, "активни дни (и денят след седмицата за видените отговори)");
eq(E.activity(7).length, 7, "activity(7)");
var sm = E.subjectMastery("math");
eq(sm.maxPoints, 400, "subjectMastery.maxPoints");
eq(sm.counts.reduce(function (a, b) { return a + b; }, 0), 4, "subjectMastery.counts");

// 9. Събития, storage, експорт/импорт/нулиране
var got = [];
var off = E.on("levelup", function (d) { got.push(d); });
answerAll(E, E.startPractice("physics.m.speed", 6), "right");
eq(got.length, 1, "събитие levelup");
off();
E.storage.set("mentor", { goals: [1, 2] });
eq(E.storage.get("mentor"), { goals: [1, 2] }, "storage.get/set");
var dump = E.exportProgress();
E.resetProgress();
eq(E.getSkillState("math.a.one").level, 0, "resetProgress");
ok(E.importProgress(dump), "importProgress");
eq(E.getSkillState("physics.m.speed").level, 3, "данните се върнаха след импорт");
ok(!E.importProgress("{не е json"), "лош JSON се отказва");
E._reload();
eq(E.getSkillState("physics.m.speed").level, 3, "напредъкът оцелява презареждане (localStorage)");
eq(E.storage.get("mentor"), { goals: [1, 2] }, "ext данните оцеляват презареждане");

// 10. Повреден и липсващ localStorage
storage._data["koren.v1"] = "{повредено";
E._reload();
eq(E.getSkillState("physics.m.speed").level, 0, "повреден запис → нов старт");
ok(!!storage._data["koren.v1.backup"], "копие на повредения запис");
var c2 = makeCtx(fakeStorage(true));
c2.E.init();
ok(!c2.E.isPersistent(), "блокиран localStorage → в паметта");
answerAll(c2.E, c2.E.startPractice("math.a.one", 6), "right");
eq(c2.E.getSkillState("math.a.one").level, 3, "работи и само в паметта");
var c3 = makeCtx(undefined);
c3.E.init();
ok(c3.E.startPractice("math.a.one").items.length === 6, "без localStorage изобщо (6 задачи при n=7, без повторения)");

// 11. Layout
var L = E.layout(null);
eq(L.nodes.length, 5, "layout: всички възли");
var byId = {}; L.nodes.forEach(function (n) { byId[n.id] = n; });
eq([byId["math.a.one"].layer, byId["math.a.two"].layer, byId["math.b.three"].layer, byId["physics.m.speed"].layer], [0, 1, 2, 3], "слой = най-дълга верига");
var cross = L.edges.filter(function (e) { return e.cross; });
eq(cross.length, 1, "едно ребро между предмети");
eq(cross[0].from + ">" + cross[0].to, "math.b.three>physics.m.speed", "cross ребро");
var overlap = false;
L.nodes.forEach(function (a) { L.nodes.forEach(function (b) {
  if (a !== b && a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) overlap = true;
}); });
ok(!overlap, "без застъпване");
ok(L.nodes.every(function (n) { return n.x >= 0 && n.y >= 0 && n.x + n.w <= L.width && n.y + n.h <= L.height; }), "възлите са в рамките на width/height");
var Lp = E.layout("physics");
eq(Lp.nodes.length, 2, "изглед физика: 1 умение + 1 външна предпоставка");
ok(Lp.nodes.some(function (n) { return n.external && n.id === "math.b.three"; }), "външният възел е маркиран external");
eq(Lp.edges.length === 1 && Lp.edges[0].cross, true, "ребро към външния възел е cross");

// 12. Цикъл и липсващи данни → предупреждения
var c4 = makeCtx(fakeStorage(false));
c4.K.registerSkills([
  { id: "math.a.x", subject: "math", unitId: "math.a", grade: 5, title: "X", prereqs: ["math.a.y"], exercises: [] },
  { id: "math.a.y", subject: "math", unitId: "math.zzz", grade: 5, title: "Y", prereqs: ["math.a.x", "math.nope"], exercises: [] }
]);
var r4 = c4.E.init();
ok(r4.errors.some(function (e) { return /Цикъл/.test(e); }), "открива цикъл");
ok(r4.errors.some(function (e) { return /math.zzz/.test(e); }), "открива липсващ раздел");
ok(r4.errors.some(function (e) { return /math.nope/.test(e); }), "открива липсваща предпоставка");
ok(c4.E.layout(null).nodes.length === 7, "layout оцелява при цикъл");

// 13. v0.2: ниво на курса и раздела (точки 0/0/50/80/100)
var k1 = makeCtx(fakeStorage(false)), E1 = k1.E; E1.init();
var cm0 = E1.courseMastery("math");
eq([cm0.percent, cm0.points, cm0.maxPoints, cm0.counts, cm0.skills], [0, 0, 400, [4, 0, 0, 0, 0], 4], "courseMastery в началото");
eq(cm0.units.map(function (u) { return u.unitId + ":" + u.percent; }), ["math.a:0", "math.b:0"], "courseMastery.units");
answerAll(E1, E1.startPractice("math.a.one", 6), "right");            // Владее (80)
answerAll(E1, E1.startPractice("math.a.solo", 6), function (i) { return i < 5; }); // Запознат (50)
answerAll(E1, E1.startPractice("math.a.two", 6), "wrong");            // Опитано (0)
var um = E1.unitMastery("math.a");
eq([um.points, um.maxPoints, um.percent, um.counts, um.skills, um.unitId], [130, 300, 43, [0, 1, 1, 1, 0], 3, "math.a"], "unitMastery math.a: (80+50+0)/300 = 43%");
var cm1 = E1.courseMastery("math");
eq([cm1.points, cm1.maxPoints, cm1.percent, cm1.skills], [130, 400, 33, 4], "courseMastery math: 130/400 = 33%");
eq(cm1.units.map(function (u) { return u.percent; }), [43, 0], "courseMastery.units проценти");
var smOld = E1.subjectMastery("math");
eq([smOld.percent, smOld.points, smOld.maxPoints, smOld.counts], [cm1.percent, cm1.points, cm1.maxPoints, cm1.counts], "subjectMastery съвпада с courseMastery (стар API)");
answerAll(E1, E1.startQuiz("math.a"), function (i) { return true; });
eq(E1.getSkillState("math.a.one").level, 4, "Усвоено след теста");
eq(E1.unitMastery("math.a").points, 100 + 80 + 50, "unitMastery: Усвоено = 100, Владее = 80, Запознат = 50");
eq(E1.unitMastery("math.nope"), { percent: 0, counts: [0, 0, 0, 0, 0], points: 0, maxPoints: 0, skills: 0, planned: 0, total: 0, proven: 0, unitId: "math.nope" }, "unitMastery на непознат раздел");
eq(E1.courseMastery("nope").skills, 0, "courseMastery на непознат предмет");

// 14. v0.2: засичане на гадаене
function wrongAns(ex) { return ex.type === "choice" ? (ex.answer + 1) % ex.choices.length : "-99999"; }
function rightAns(ex) { return ex.type === "choice" ? ex.answer : String(ex.answer); }
var gs = E1.startPractice("math.a.solo", 6, { seed: 5 });
eq(E1.guessingSignal(gs), { guessing: false, fastWrong: 0 }, "гадаене: празна сесия");
var gr = E1.submitAnswer(gs, wrongAns(gs.items[0].exercise), { timeMs: 1500 });
eq(gr.guessing, { guessing: false, fastWrong: 1 }, "гадаене: 1 бърз грешен");
E1.submitAnswer(gs, wrongAns(gs.items[1].exercise), { timeMs: 2000 });
gr = E1.submitAnswer(gs, wrongAns(gs.items[2].exercise), { timeMs: 3999 });
eq(gr.guessing, { guessing: true, fastWrong: 3 }, "гадаене: 3 поредни бързи грешни → guessing");
eq(E1.guessingSignal(gs), { guessing: true, fastWrong: 3 }, "guessingSignal(session) след 3 бързи грешни");
E1.submitAnswer(gs, rightAns(gs.items[3].exercise), { timeMs: 1000 });
eq(E1.guessingSignal(gs), { guessing: false, fastWrong: 0 }, "гадаене: верен отговор нулира");
E1.submitAnswer(gs, wrongAns(gs.items[4].exercise), { timeMs: 1000 });
E1.submitAnswer(gs, wrongAns(gs.items[5].exercise), { timeMs: 9000 });
eq(E1.guessingSignal(gs), { guessing: false, fastWrong: 0 }, "гадаене: бавен грешен нулира");
E1.finishSession(gs);
var gs2 = E1.startPractice("math.a.solo", 6, { seed: 6 });
E1.submitAnswer(gs2, wrongAns(gs2.items[0].exercise), { timeMs: 1000 });
E1.submitAnswer(gs2, "", { timeMs: 500 });                       // „Не знам“
E1.submitAnswer(gs2, wrongAns(gs2.items[2].exercise), { timeMs: 1000 });
eq(E1.guessingSignal(gs2), { guessing: false, fastWrong: 2 }, "гадаене: „Не знам“ не се брои за гадаене");
E1.submitAnswer(gs2, wrongAns(gs2.items[3].exercise), {});        // без timeMs
eq(E1.guessingSignal(gs2).fastWrong, 0, "гадаене: отговор без timeMs не е бърз");
eq(E1.guessingSignal(null), { guessing: false, fastWrong: 0 }, "guessingSignal(null) не гърми");
eq(E1.GUESS, { fastMs: 4000, streak: 3 }, "константи GUESS");

// 15. v0.2: увереност и калибриране
var k2 = makeCtx(fakeStorage(false)), E2 = k2.E; E2.init();
eq(E2.calibration(null), { sure: { n: 0, correct: 0, rate: null }, maybe: { n: 0, correct: 0, rate: null }, unsure: { n: 0, correct: 0, rate: null }, total: 0 }, "calibration без данни");
var cs = E2.startPractice("math.a.one", 6, { seed: 9 });
var plan = [[3, true], [3, true], [3, false], [1, false], [1, true], [null, true]];
plan.forEach(function (p, i) {
  var ex = cs.items[i].exercise, o = { timeMs: 6000 };
  if (p[0]) o.confidence = p[0];
  E2.submitAnswer(cs, p[1] ? rightAns(ex) : wrongAns(ex), o);
});
E2.finishSession(cs);
eq(cs.answers.map(function (a) { return a.confidence || null; }), [3, 3, 3, 1, 1, null], "увереност в session.answers");
var hist = E2.getSkillState("math.a.one").history;
eq(hist.map(function (h) { return h.conf || null; }), [3, 3, 3, 1, 1, null], "увереност в историята (conf)");
eq(hist[0].ms, 6000, "времето е в историята (ms)");
var cal = E2.calibration("math.a.one");
eq([cal.sure.n, cal.sure.correct, cal.sure.rate], [3, 2, 0.667], "calibration: сигурен 2 от 3");
eq([cal.unsure.n, cal.unsure.correct, cal.unsure.rate], [2, 1, 0.5], "calibration: не съм сигурен 1 от 2");
eq([cal.maybe.n, cal.maybe.rate, cal.total], [0, null, 5], "calibration: донякъде няма, общо 5");
var cs2 = E2.startPractice("math.a.solo", 3, { seed: 2 });
E2.submitAnswer(cs2, rightAns(cs2.items[0].exercise), { confidence: 2 });
E2.submitAnswer(cs2, rightAns(cs2.items[1].exercise), { confidence: 5 });      // невалидна
E2.submitAnswer(cs2, rightAns(cs2.items[2].exercise), { confidence: "3" });    // невалидна (низ)
E2.finishSession(cs2);
eq(E2.calibration("math.a.solo").total, 1, "невалидна увереност се пренебрегва");
var calAll = E2.calibration(null);
eq([calAll.total, calAll.maybe.n, calAll.maybe.rate], [6, 1, 1], "calibration(null) събира всички умения");
eq(E2.calibration("math.nope").total, 0, "calibration на непознато умение");
E2._reload();
eq(E2.calibration(null).total, 6, "увереността оцелява презареждане");

// 16. v0.2: BKT pKnown (само информация, нивата не се променят)
var k3 = makeCtx(fakeStorage(false)), E3 = k3.E; E3.init();
var p0 = E3.getSkillState("math.a.one").pKnown;
eq(p0, E3.BKT.pInit, "pKnown в началото = pInit");
answerAll(E3, E3.startPractice("math.a.one", 6), "right");
var pR = E3.getSkillState("math.a.one").pKnown;
ok(pR > 0.9 && pR <= 1, "6 верни → pKnown > 0,9 (" + pR + ")");
eq(E3.getSkillState("math.a.one").level, 3, "нивото е по старите правила (Владее)");
answerAll(E3, E3.startPractice("math.a.solo", 6), "wrong");
var pW = E3.getSkillState("math.a.solo").pKnown;
ok(pW < 0.15, "6 грешни → pKnown < 0,15 (" + pW + ")");
var hs = E3.startPractice("math.a.two", 6);
while (hs.index < hs.items.length) E3.submitAnswer(hs, rightAns(hs.items[hs.index].exercise), { usedHint: true, timeMs: 5000 });
E3.finishSession(hs);
var pH = E3.getSkillState("math.a.two").pKnown;
ok(pH > p0 && pH < pR, "верни с подсказка → pKnown расте по-бавно (" + pH + ")");
var hGuess = E3.getSkillState("math.a.one").history[0].g;
eq(hGuess, 0.33, "guess за избор от 3 = 0,33");
// импорт с повредена история не чупи pKnown
var bad = JSON.parse(E3.exportProgress());
bad.skills["math.a.one"].history = [null, 5, { correct: "да" }, { correct: true, g: 7 }, { correct: false }];
ok(E3.importProgress(bad), "импорт с повредена история");
var pBad = E3.getSkillState("math.a.one").pKnown;
ok(typeof pBad === "number" && pBad >= 0 && pBad <= 1, "pKnown при повредена история е число 0..1 (" + pBad + ")");
eq(E3.calibration(null).total, 0, "calibration при повредена история");
eq(E3.getSkillState("math.a.one").history, [{ t: 0, kind: "", correct: true, hint: false }, { t: 0, kind: "", correct: false, hint: false }], "импортът чисти историята до познатите полета");
eq(E3.version, "0.6", "версия на ядрото");

// 16. v0.3: planned умения, класове, проценти
function makeCtx3() {
  var x = makeCtx(fakeStorage(false)), K = x.K;
  function six(prefix) { var a = []; for (var i = 0; i < 6; i++) a.push({ type: "choice", prompt: prefix + " " + i, choices: ["А", "Б", "В"], answer: i % 3, hints: ["п1", "п2"], explanation: "о" }); return a; }
  K.registerSubject({ id: "nature", name: "Човекът и природата", color: "#558B2F", icon: "🌱" });
  K.registerUnits([{ id: "nature.g5.a", subject: "nature", title: "Тела", grade: 5, order: 1 }, { id: "nature.g5.b", subject: "nature", title: "Вещества", grade: 5, order: 2 }]);
  K.registerSkills([
    { id: "math.b.planned", subject: "math", unitId: "math.b", grade: 6, order: 5, planned: true, title: "Скоро", summary: "Ще научиш.", prereqs: ["math.a.one"], source: { doc: "УП Математика, 6 кл." } },
    { id: "math.b.after", subject: "math", unitId: "math.b", grade: 6, order: 6, title: "След", prereqs: ["math.b.planned"], exercises: six("after") },
    { id: "nature.g5.second", subject: "nature", unitId: "nature.g5.a", grade: 5, order: 2, title: "Второ", prereqs: [], exercises: six("n2") },
    { id: "nature.g5.third", subject: "nature", unitId: "nature.g5.b", grade: 5, order: 3, title: "Трето", prereqs: [], exercises: six("n3") },
    { id: "nature.g5.first", subject: "nature", unitId: "nature.g5.b", grade: 5, order: 1, title: "Първо", prereqs: [], exercises: six("n1") },
    { id: "nature.g5.soon", subject: "nature", unitId: "nature.g5.a", grade: 5, order: 4, planned: true, title: "Скоро", summary: "Ще научиш.", prereqs: ["nature.g5.first"], source: { doc: "УП ЧП, 5 кл." } }
  ]);
  x.E._setNow(function () { return clock; });
  x.E.init();
  return x;
}
function levels(Ex, ids) { return ids.map(function (id) { return Ex.getSkillState(id).level; }); }
clock = t0;
var v3 = makeCtx3(), V = v3.E;
ok(!V.isPracticable("math.b.planned") && V.isPlanned("math.b.planned"), "planned не се упражнява");
ok(V.isPracticable("math.b.three") && V.isPracticable("math.a.one") && !V.isPracticable("math.nope"), "isPracticable за умения със задачи/генератор");
eq(V.startPractice("math.b.planned", 7).items.length, 0, "упражнение по planned е празно");
ok(V.isUnlocked("math.b.after"), "planned предпоставка не заключва");
eq(V.grades("math"), [4, 5, 6], "grades(math)");
eq(V.grades("nature"), [5], "grades(nature)");
eq(V.grades(null), [4, 5, 6, 7], "grades() за всички");
eq(V.getSkills({ subject: "math", grade: 6 }).map(function (s) { return s.id; }), ["math.b.planned", "math.b.after", "math.b.three"], "getSkills по клас: първо по order, после без order");
var cmv = V.courseMastery("math");
eq([cmv.skills, cmv.planned, cmv.total, cmv.percent], [5, 1, 6, 0], "courseMastery: planned се брои отделно");
eq(cmv.grades.map(function (g) { return g.grade + ":" + g.skills + "/" + g.planned; }), ["4:1/0", "5:2/0", "6:2/1"], "courseMastery.grades");
var gmv = V.gradeMastery("math", 6);
eq([gmv.grade, gmv.skills, gmv.planned, gmv.units.map(function (u) { return u.unitId; })], [6, 2, 1, ["math.b"]], "gradeMastery(math, 6)");
eq(V.gradeMastery("math", 9).skills, 0, "gradeMastery на празен клас");
ok(V.startCourseChallenge("math").items.every(function (it) { return it.skillId !== "math.b.planned"; }), "предизвикателството прескача planned");
eq(V.startQuiz("math.b").items.length, 4, "тестът на раздела прескача planned (2 умения × 2)");
var lv3 = V.layout("math");
ok(lv3.nodes.filter(function (n) { return n.id === "math.b.planned"; })[0].planned === true, "layout: planned възел е отбелязан");
var lg6 = V.layout({ subject: "math", grade: 6 });
eq(lg6.nodes.filter(function (n) { return !n.external; }).map(function (n) { return n.id; }).sort(), ["math.b.after", "math.b.planned", "math.b.three"], "layout по клас");
ok(lg6.nodes.some(function (n) { return n.external && n.id === "math.a.one"; }), "layout по клас показва външните предпоставки");
eq(V.nextUp("math", 10).map(function (n) { return n.skillId; }).indexOf("math.b.planned"), -1, "nextUp прескача planned");

// 17. Тест за ниво
var events = [];
V.on("levelup", function (c) { events.push(c.skillId); });
var pl = V.startPlacement({ subject: "math", grade: 6 }, { seed: 5 });
eq([pl.kind, pl.subjectId, pl.grade], ["placement", "math", 6], "сесия placement");
eq(pl.skillIds.slice().sort(), ["math.b.after", "math.b.three"], "тестват се само упражнимите умения от класа");
eq(pl.items.length, 4, "по 2 задачи от умение");
var pres = answerAll(V, pl, "right", SURE);
eq(levels(V, ["math.b.three", "math.b.after"]), [3, 3], "2/2 → Владее");
eq(levels(V, ["math.a.one", "math.a.two", "math.a.solo"]), [2, 2, 0], "предпоставките по веригата → Запознат; чуждите не");
ok(V.getSkillState("math.a.one").inferred === true && V.getSkillState("math.b.three").inferred === false, "inferred е отбелязан само при изведените");
eq(pres.placement.raised.map(function (c) { return c.skillId; }).sort(), ["math.b.after", "math.b.three"], "result.placement.raised");
eq(pres.placement.inferred.map(function (c) { return c.skillId; }).sort(), ["math.a.one", "math.a.two"], "result.placement.inferred");
eq(pres.inferred.slice().sort(), ["math.a.one", "math.a.two"], "result.inferred (id)");
eq(pres.unlocked, ["physics.m.speed"], "result.unlocked: физиката се отключи");
ok(pres.changes.filter(function (c) { return c.inferred; }).length === 2, "changes съдържа изведените с inferred:true");
eq(pres.points, 2 * 50 + 4 * 10, "точки: само за пряко доказаните");
eq(events.sort(), ["math.b.after", "math.b.three"], "levelup само за пряко доказаните");
eq(V.getSkillState("math.b.three").nextRetest, dayStart(clock + 3 * DAY), "доказано → препитване след 3 дни");
eq(V.getSkillState("math.a.one").nextReview, null, "изведеното няма преговор");
// грешките не свалят; подсказка = грешно; частичен отговор не стига
answerAll(V, V.startPractice("math.a.solo", 6), "right");
eq(V.getSkillState("math.a.solo").level, 3, "solo е Владее");
var pw = answerAll(V, V.startPlacement({ subject: "math", grade: 4 }), "wrong");
eq(V.getSkillState("math.a.solo").level, 3, "грешка в теста за ниво не сваля");
eq(pw.placement.failed, ["math.a.solo"], "result.placement.failed");
var ph = V.startPlacement({ subject: "nature" }, { seed: 9 });
eq(ph.skillIds, ["nature.g5.first", "nature.g5.second", "nature.g5.third"], "по реда на програмата (order), без planned");
while (ph.index < ph.items.length) V.submitAnswer(ph, rightAns(ph.items[ph.index].exercise), { usedHint: ph.items[ph.index].skillId === "nature.g5.first", timeMs: 3000, confidence: 3 });
V.finishSession(ph);
eq(levels(V, ["nature.g5.first", "nature.g5.second"]), [1, 3], "с подсказка → не се вдига (само „Опитано“)");
var pp = V.startPlacement({ unitId: "nature.g5.b" });
eq(pp.subjectId, "nature", "placement по раздел знае предмета");
V.submitAnswer(pp, rightAns(pp.items[0].exercise), { timeMs: 3000 });
V.finishSession(pp);
ok(V.getSkillState(pp.items[0].skillId).level < 3, "1 от 2 отговорени не стига за Владее");
var pm = V.startPlacement({ subject: "math" }, { maxItems: 4, seed: 3 });
eq([pm.items.length, pm.skillIds.length], [4, 2], "maxItems ограничава");
ok(pm.skillIds.every(function (id) { return V.getSkillState(id).level < 3; }), "първо недоказаните");
eq(V.startPlacement({}).items.length, 0, "без обхват → празна сесия");
var pAgain = answerAll(V, V.startPlacement({ subject: "math", grade: 6 }, { seed: 7 }), "right");
eq(pAgain.points, 0, "повторен тест на доказани умения → 0 точки");
ok(pAgain.noPoints === true && /не носи ✦/.test(pAgain.repeatNote || ""), "повторен тест → бележка, че не носи точки");

// 18. Препитване
eq(V.dueForRetest(), [], "още няма препитване");
eq(V.startRetest().items.length, 0, "празна сесия без чакащи");
clock += 3 * DAY;
eq(V.dueForRetest(), ["math.a.solo", "math.b.after", "math.b.three", "nature.g5.second", "nature.g5.third"], "след 3 дни: препитване (най-старите първи, после по реда на програмата)");
ok(V.dueForReview().indexOf("math.b.three") >= 0, "препитването е и в dueForReview");
eq(V.nextUp("math", 5)[0].kind, "retest", "nextUp: първо препитването");
var rs = V.startRetest(2, { seed: 4 });
eq([rs.kind, rs.items.length], ["retest", 2], "startRetest(n) — по 1 задача, до n умения");
var rsIds = rs.skillIds.slice();
var rr = answerAll(V, rs, function (i) { return rs.items[i].skillId === rsIds[0]; });
var okId = rsIds[0], badId = rsIds[1];
eq(V.getSkillState(okId).level, 4, "вярно: Владее → Усвоено");
eq([V.getSkillState(okId).retestStep, V.getSkillState(okId).nextRetest], [1, dayStart(clock + 7 * DAY)], "вярно → следващ интервал (7 дни)");
eq(V.getSkillState(badId).level, 2, "грешно: Владее → Запознат");
eq([V.getSkillState(badId).nextRetest, V.getSkillState(badId).nextReview], [null, dayStart(clock + DAY)], "под Владее: без препитване, преговор от утре");
eq(rr.retest.passed, [okId], "result.retest.passed");
eq(rr.retest.failed, [{ skillId: badId, oldLevel: 3, newLevel: 2 }], "result.retest.failed");
eq(V.levelDrops(30).map(function (d) { return [d.skillId, d.from, d.to, d.kind]; }), [[badId, 3, 2, "retest"]], "levelDrops");
// поредица интервали за okId: 7 → 16 → 35 → 90 → 90
[16, 35, 90, 90].forEach(function (d, i) {
  clock = V.getSkillState(okId).nextRetest;
  var s1 = V.startRetest(10);
  answerAll(V, s1, "right");
  eq(V.getSkillState(okId).nextRetest, dayStart(clock + d * DAY), "интервал " + (i + 2) + ": " + d + " дни");
});
// грешно при Усвоено → Владее, интервалът отначало
clock = V.getSkillState(okId).nextRetest;
var s2 = V.startRetest(10);
answerAll(V, s2, function (i) { return s2.items[i].skillId !== okId; });
eq([V.getSkillState(okId).level, V.getSkillState(okId).retestStep, V.getSkillState(okId).nextRetest], [3, 0, dayStart(clock + 3 * DAY)], "грешно: Усвоено → Владее, отначало 3 дни");
ok(V.upcomingRetests(10).every(function (u, i, a) { return !i || a[i - 1].nextRetest <= u.nextRetest; }), "upcomingRetests е по срок");
// упражнение не мести срока на препитването
var nrt = V.getSkillState(okId).nextRetest;
answerAll(V, V.startPractice(okId, 6), "right");
eq(V.getSkillState(okId).nextRetest, nrt, "упражнението не мести препитването");
// преговорът (startReview) се оценява като препитване
clock = nrt;
var rv = V.startReview();
ok(rv.skillIds.indexOf(okId) >= 0, "startReview включва препитването");
answerAll(V, rv, "right");
eq([V.getSkillState(okId).level, V.getSkillState(okId).retestStep], [4, 1], "startReview: вярно → Усвоено, следващ интервал");
// упадък
clock = V.getSkillState(okId).nextRetest + (2 * 7 + 1) * DAY;
V.dueForRetest();
eq(V.getSkillState(okId).level, 3, "просрочено препитване (> 2 интервала): Усвоено → Владее");
eq(V.levelDrops(365)[0].kind, "decay", "упадъкът се записва в levelDrops");

// 19. Запис и преход от v0.2
var exp3 = JSON.parse(V.exportProgress());
ok(exp3.skills[okId].nextRetest > 0 && exp3.drops.length >= 2, "износът пази nextRetest и drops");
var v3b = makeCtx3(); ok(v3b.E.importProgress(JSON.stringify(exp3)), "внос");
eq(v3b.E.getSkillState("math.a.one").inferred, true, "вносът пази inferred");
eq(v3b.E.levelDrops(365).length, V.levelDrops(365).length, "вносът пази drops");
var old2 = { version: 1, skills: { "math.a.one": { level: 3, nextReview: 12345, streak: 2, history: [] }, "math.a.two": { level: 2, nextReview: 999, streak: 1, history: [], inferred: true, nextRetest: 5 } } };
ok(v3b.E.importProgress(old2), "внос на запис от v0.2");
eq([v3b.E.getSkillState("math.a.one").nextRetest, v3b.E.getSkillState("math.a.one").retestStep], [12345, 0], "v0.2: Владее получава срока на стария преговор");
eq([v3b.E.getSkillState("math.a.two").nextRetest, v3b.E.getSkillState("math.a.two").nextReview, v3b.E.getSkillState("math.a.two").inferred], [null, 999, true], "Запознат: без препитване, преговорът остава");

// 20. Пътища
clock = t0;
var w3 = makeCtx3(), W = w3.E;
w3.K.registerTextbook({ id: "tb.nature.5.test", subject: "nature", grade: 5, title: "Учебник", publisher: "П", year: 2026, chapters: [{ title: "Г1", skills: ["nature.g5.third", "nature.nope"] }, { title: "Г2", skills: ["nature.g5.first"] }] });
var ps = W.paths("nature", 5);
eq(ps.map(function (p) { return p.id + "|" + p.kind; }), ["mon:nature:5|mon", "tb.nature.5.test|textbook"], "paths: МОН и учебник");
eq(ps[0].chapters.map(function (c) { return c.title + ":" + c.skills.join(","); }), ["Вещества:nature.g5.first,nature.g5.third", "Тела:nature.g5.second,nature.g5.soon"], "МОН: по order, глави по раздели");
eq(ps[1].chapters[0].skills, ["nature.g5.third"], "учебник: непознатите умения се махат");
var ap = W.activePath("nature", 5);
eq([ap.id, ap.explicit], ["mon:nature:5", false], "activePath по подразбиране: МОН");
eq(W.activePath("nature").grade, 5, "activePath без клас: най-малкият клас");
ok(!W.setActivePath("nature", 5, "tb.nope"), "setActivePath с непознат път → false");
var sv = W.saveCustomPath({ subject: "nature", grade: 5, title: "Мой", chapters: [{ title: "А", skills: ["nature.g5.second", "nature.zzz.x", "nature.g5.second"] }, { title: "Б", skills: ["nature.g5.first"] }] });
ok(sv.ok && /^custom:/.test(sv.path.id), "saveCustomPath дава id");
eq([sv.dropped, sv.path.chapters[0].skills], [["nature.zzz.x"], ["nature.g5.second"]], "saveCustomPath: махнати непознати и повторени");
eq(W.saveCustomPath({ subject: "xxx", grade: 15, chapters: [] }).ok, false, "saveCustomPath: грешки");
eq(W.saveCustomPath("{bad").ok, false, "saveCustomPath: лош JSON");
var sv2 = W.saveCustomPath(JSON.stringify({ id: sv.path.id, subject: "nature", grade: 5, title: "Мой 2", chapters: [{ title: "А", skills: ["nature.g5.third"] }] }));
ok(sv2.ok && sv2.path.id === sv.path.id && W.paths("nature", 5).length === 3, "saveCustomPath от JSON обновява същия път");
ok(W.setActivePath("nature", 5, sv.path.id), "setActivePath");
eq([W.activePath("nature").id, W.activePath("nature").explicit], [sv.path.id, true], "activePath: избраният");
var nu = W.nextUp("nature", 3);
eq([nu[0].skillId, nu[0].kind, nu[0].pathId], ["nature.g5.third", "path", sv.path.id], "nextUp следва пътя");
var pm3 = W.pathMastery(sv.path.id);
eq([pm3.skills, pm3.percent, pm3.chapters.length], [1, 0, 1], "pathMastery");
// заключено умение по пътя → липсващата предпоставка
ok(W.setActivePath("math", 6, "mon:math:6"), "активен МОН за math 6");
var nm = W.nextUp("math", 3).filter(function (n) { return n.kind === "path"; });
eq(nm.map(function (n) { return n.skillId; }), ["math.b.after", "math.a.one"], "път: отключеното; за заключеното — липсващата предпоставка");
ok(/Нужно за/.test(nm[1].reason), "причина „Нужно за …“");
ok(W.deleteCustomPath(sv.path.id) && !W.deleteCustomPath(sv.path.id), "deleteCustomPath");
eq([W.activePath("nature", 5).id, W.activePath("nature", 5).explicit], ["mon:nature:5", false], "след триене активен е МОН");
eq(W.getPath("mon:nope:5"), null, "getPath на непознат предмет");
// вносът чисти пътищата
var expP = JSON.parse(W.exportProgress());
expP.paths.custom["custom:x"] = { id: "custom:x", subject: "nature", grade: 5, title: "<b>x</b>", chapters: [{ title: "A", skills: ["nature.g5.first", "javascript:alert(1)", 5] }] };
expP.paths.custom["bad"] = { id: "bad", subject: "nature", grade: 5, chapters: [] };
expP.paths.active["nature|5"] = "custom:x";
ok(W.importProgress(expP), "внос с пътища");
eq(Object.keys(JSON.parse(W.exportProgress()).paths.custom), ["custom:x"], "вносът маха лошите пътища");
eq(W.getPath("custom:x").chapters[0].skills, ["nature.g5.first"], "вносът маха лошите id");
eq(W.activePath("nature", 5).id, "custom:x", "активният път се пази");

// 21. Скорост: ~1000 умения
var big = makeCtx(fakeStorage(false)), BK = big.K, BE = big.E;
var bigSkills = [], bigUnits = [];
for (var g = 1; g <= 12; g++) for (var u = 0; u < 4; u++) bigUnits.push({ id: "math.g" + g + "u" + u, subject: "math", title: "Р", grade: g, order: u });
BK.registerUnits(bigUnits);
for (var i = 0; i < 1000; i++) {
  var gg = 1 + (i % 12), pre = [];
  if (i >= 12) pre.push("math.big.s" + (i - 12));
  if (i >= 30 && i % 3 === 0) pre.push("math.big.s" + (i - 30));
  bigSkills.push({ id: "math.big.s" + i, subject: "math", unitId: "math.g" + gg + "u" + (i % 4), grade: gg, order: i, title: "У" + i, prereqs: pre, planned: i % 2 === 1,
    exercises: i % 2 ? undefined : [{ type: "number", prompt: "1+" + i, answer: 1 + i, hints: ["a", "b"], explanation: "e" }] });
}
BK.registerSkills(bigSkills);
BE.init();
var tb0 = Date.now(); var BL = BE.layout(null); var tLayout = Date.now() - tb0;
ok(BL.nodes.length === 1005 && tLayout < 1500, "layout на 1005 умения: " + tLayout + " ms");
tb0 = Date.now(); BE.courseMastery("math"); BE.grades("math").forEach(function (g) { BE.gradeMastery("math", g); BE.paths("math", g); }); BE.nextUp(null, 5);
var tPct = Date.now() - tb0;
ok(tPct < 500, "проценти, пътища и nextUp на 1005 умения: " + tPct + " ms");

// 22. Единици във физиката (8.–10. клас): нм, мкм, еВ, МеВ, км/с, К, мГр, мЗв
[[620, "нм", "620 nm"], [620, "нм", "620 нм"], [620, "нм", "620 нанометра"], [620, "nm", "620 нм"],
 [620, "нм", "0,62 мкм"], [3, "мкм", "3 µm"], [3, "мкм", "3 μm"], [3, "мкм", "3 um"], [3, "µm", "3 мкм"],
 [2, "еВ", "2 eV"], [2, "еВ", "2 ев"], [2, "eV", "2 еВ"], [2, "МеВ", "2 MeV"], [2, "МеВ", "2000000 eV"], [0.5, "МеВ", "500000 еВ"],
 [30, "км/с", "30 km/s"], [30, "км/с", "30000 м/с"], [11.2, "km/s", "11,2 км/с"],
 [300, "К", "300 K"], [300, "К", "300 К"], [300, "К", "300 к"], [300, "К", "300 келвина"], [300, "K", "300 К"],
 [2, "mGy", "2 мГр"], [2, "mGy", "2 mgy"], [2, "мГр", "2 mGy"],
 [5, "mSv", "5 мЗв"], [5, "mSv", "0,005 Sv"], [5, "мЗв", "5 mSv"]
].forEach(function (c) { ok(uOk(c[0], c[1], c[2]), "единица: „" + c[2] + "“ при " + c[0] + " " + c[1]); });
[[620, "нм", "620 м"], [620, "нм", "620 мм"], [2, "еВ", "2 Дж"], [2, "МеВ", "2 eV"], [30, "км/с", "30 км/ч"],
 [300, "К", "300 °C"], [300, "К", "300 кг"], [300, "К", "300 км"], [3, "км", "3 К"],
 [2, "mGy", "2 гр"], [5, "mSv", "5 mGy"], [5, "mSv", "5 Sv"]
].forEach(function (c) { ok(uBad(c[0], c[1], c[2]), "друга единица: „" + c[2] + "“ при " + c[0] + " " + c[1]); });
ok(E.checkAnswer({ type: "number", answer: 1, unit: "г" }, "1 гр").correct, "„гр“ остава грам");
// 22б. v0.4: киловатчас (Технологии): кВт.ч = kWh; 1 кВт.ч = 1000 Вт.ч = 3 600 000 Дж; кВт (мощност) е друго.
[[12, "кВт.ч", "12 kWh"], [12, "кВт.ч", "12 кВтч"], [12, "kWh", "12 кВт.ч"], [12, "кВт.ч", "12 киловатчаса"], [12, "кВт.ч", "12 kW·h"],
 [1.5, "кВт.ч", "1500 Wh"], [2, "кВт.ч", "2 кВт ч"]
].forEach(function (c) { ok(uOk(c[0], c[1], c[2]), "единица: „" + c[2] + "“ при " + c[0] + " " + c[1]); });
[[12, "кВт.ч", "12 кВт"], [12, "кВт.ч", "12 Вт"], [12, "кВт.ч", "12 ч"]
].forEach(function (c) { ok(uBad(c[0], c[1], c[2]), "друга единица: „" + c[2] + "“ при " + c[0] + " " + c[1]); });
ok(!E.checkAnswer({ type: "number", prompt: "Превърни 0,62 мкм в нанометри.", answer: 620, unit: "нм" }, "0,62 мкм").correct, "при превръщане друга единица не се приема");

// 23. v0.4: 17 предмета — редът на предметите; валидаторът знае новите файлове и page: null само с note.
(function () {
  var cx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  cx.window = cx; vm.createContext(cx);
  ["js/registry.js", "js/engine.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), cx, { filename: f }); });
  var K2 = cx.KOREN, ids = ["art", "music", "tech", "it", "civics", "philosophy", "geography", "history", "biology", "chemistry", "physics", "society", "nature", "homeland", "bulgarian", "math"];
  ids.forEach(function (id) { K2.registerSubject({ id: id, name: id, color: "#0A2A66", icon: "x" }); });
  eq(K2.engine.getSubjects().map(function (x) { return x.id; }), ids.slice().reverse(), "v0.4: ред на предметите (16 след сливането на „Околен свят“ в „Родинознание“)");

  // Валидаторът върху малко изкуствено съдържание (KOREN_DOCS), в koren/tmp.
  var cp = require("child_process");
  var fx = path.join(__dirname, "..", "tmp", "selftest-v04-" + process.pid);
  fs.mkdirSync(path.join(fx, "data"), { recursive: true }); fs.mkdirSync(path.join(fx, "js"), { recursive: true });
  ["registry.js", "engine.js"].forEach(function (f) { fs.copyFileSync(path.join(ROOT, "js", f), path.join(fx, "js", f)); });
  function planned(id, subj, unit, note, page) {
    var src = { doc: "Наредба 5 – " + subj }; if (page !== undefined) src.page = page; if (note) src.note = note;
    return { id: id, subject: subj, unitId: unit, grade: 1, order: 1, title: id, summary: "Ще научиш нещо.", prereqs: [], planned: true, source: src };
  }
  function file(name, subs, skills) {
    return "(function () { var K = window.KOREN;\n" + subs.map(function (x) { return "K.registerSubject(" + JSON.stringify({ id: x, name: x, color: "#0A2A66", icon: "x" }) + ");\n" +
      "K.registerUnits([" + JSON.stringify({ id: x + ".g1", subject: x, title: "Р", grade: 1, order: 1 }) + "]);\n"; }).join("") +
      "K.registerSkills(" + JSON.stringify(skills) + ");\n})();\n";
  }
  function run(files) {
    fs.readdirSync(path.join(fx, "data")).forEach(function (f) { fs.unlinkSync(path.join(fx, "data", f)); });
    Object.keys(files).forEach(function (f) { fs.writeFileSync(path.join(fx, "data", f), files[f]); });
    var res = cp.spawnSync(process.execPath, [path.join(__dirname, "validate-content.js")], { env: Object.assign({}, process.env, { KOREN_DOCS: fx }), encoding: "utf8" });
    return { code: res.status, out: res.stdout || "" };
  }
  try {
    var good = run({ "arts.js": file("arts", ["music", "art"], [planned("music.g1.a", "music", "music.g1", "няма файл — за проверка", null), planned("art.g1.a", "art", "art.g1", "клас по памет — за проверка")]) });
    ok(good.code === 0, "валидатор: arts.js с music и art и page: null + note минава" + (good.code ? "\n" + good.out.split("\n").filter(function (l) { return /✗/.test(l); }).join("\n") : ""));
    ok(/Музика\s+0\/1/.test(good.out) && /Изобр\. изкуство\s+0\/1/.test(good.out), "валидатор: таблицата „с урок / планирани“ има новите предмети");
    var bad = run({ "world.js": file("world", ["homeland"], [planned("world.g1.a", "homeland", "world.g1", "", null)]) });
    ok(bad.code === 1 && /source\.page е null без source\.note/.test(bad.out), "валидатор: page: null без note е грешка");
    var wrong = run({ "philosophy.js": file("philosophy", ["philosophy"], [planned("music.g1.b", "music", "philosophy.g1", "x", null)]) });
    ok(wrong.code === 1 && /а файлът е за/.test(wrong.out), "валидатор: умение от чужд предмет във файла е грешка");
  } finally {
    fs.rmSync(fx, { recursive: true, force: true });
  }
})();

// 24. v0.5: клончета — автоматични (all, subj.*, grade.*, tb.*, „Мой учебник“), записани, умения, процент, тест за ниво, учене.
(function () {
  var cb = makeCtx(fakeStorage(false)), K = cb.K, Eb = cb.E;
  K.registerTextbook({ id: "tb.math.5.test", subject: "math", grade: 5, title: "Учебник 5", publisher: "Изд.", year: 2026, note: "тест",
    chapters: [{ title: "Гл. 1", skills: ["math.a.two", "math.a.one"] }] });
  K.registerBranch({ id: "pkg.math.alg", kind: "package", title: "Алгебра", summary: "s", select: { subjects: ["math"], grades: [5, 6] } });
  K.registerBranch({ id: "exam.x", kind: "exam", title: "Изпит", summary: "s", skills: ["math.a.solo"], select: { idPrefix: ["physics."] } });
  K.registerBranch({ id: "exam.x.sub", kind: "exam", parent: "exam.x", title: "Под", summary: "s", select: { units: ["math.b"] } });
  K.registerBranch({ id: "theme.empty-parent", kind: "theme", title: "Група", summary: "s" });
  K.registerBranch({ id: "theme.kid", kind: "theme", parent: "theme.empty-parent", title: "Дете", summary: "s", skills: ["math.a.one"] });
  K.registerBranch({ id: "theme.multi", kind: "theme", title: "Две правила", summary: "s", select: [{ subjects: ["physics"] }, { grades: 4 }] });
  K.registerBranch({ id: "std.math", kind: "standard", title: "ДОС", summary: "s", select: { subjects: ["math"] }, link: { url: "https://mon.bg/x.pdf#page=3", label: "Наредба" } });
  K.registerBranch({ id: "exp", kind: "experience", title: "Преживявания", summary: "s", skills: ["math.a.one"] });            // v0.6, раздел 15.3
  K.registerBranch({ id: "exp.chp", kind: "experience", parent: "exp", title: "3D", summary: "s", skills: ["physics.m.speed"] });
  K.registerBranch({ id: "subj.math", kind: "subject", title: "Чуждо", summary: "s", select: { subjects: ["math"] } });   // запазено id → пропуска се
  K.registerBranch({ id: "pkg.bad", kind: "package", title: "Празно", summary: "s", select: {} });                        // празно правило → нищо
  K.registerBranch({ id: "theme.loop-a", kind: "theme", parent: "theme.loop-b", title: "A", summary: "s", skills: ["math.a.one"] });
  K.registerBranch({ id: "theme.loop-b", kind: "theme", parent: "theme.loop-a", title: "B", summary: "s", skills: ["math.a.one"] });
  Eb.init();
  var ids = Eb.branches().map(function (b) { return b.id; });
  ok(ids[0] === "all" && ids.indexOf("subj.math") > 0 && ids.indexOf("subj.physics") > 0 && ids.indexOf("grade.4") > 0 && ids.indexOf("grade.7") > 0, "клончета: all, subj.*, grade.* се правят сами");
  eq(Eb.branches({ kind: "grade" }).map(function (b) { return b.id; }), ["grade.4", "grade.5", "grade.6", "grade.7"], "клончета: класове само с умения, по ред");
  ok(ids.indexOf("tb.math.5.test") > 0 && Eb.branch("tb.math.5.test").kind === "textbook", "клончета: учебникът е клонче tb.*");
  eq(Eb.branchSkills("tb.math.5.test"), ["math.a.two", "math.a.one"], "клончета: учебникът пази реда на главите");
  eq(Eb.branchSkills("all").length, 5, "клончета: all има всички умения");
  eq(Eb.branchSkills("subj.physics"), ["physics.m.speed"], "клончета: предмет");
  eq(Eb.branch("subj.math").title, "Математика", "клончета: запазено id не подменя автоматичното клонче");
  eq(Eb.branchSkills("grade.5").sort(), ["math.a.one", "math.a.two"], "клончета: клас");
  eq(Eb.branchSkills("pkg.math.alg"), ["math.a.one", "math.a.two", "math.b.three"], "клончета: select по предмет и обхват на класове, ред клас → програма");
  eq(Eb.branchSkills("exam.x"), ["math.a.solo", "physics.m.speed"], "клончета: skills ∪ select (idPrefix)");
  eq(Eb.branchSkills("exam.x.sub"), ["math.b.three"], "клончета: select по раздел");
  eq(Eb.branch("exam.x").children, ["exam.x.sub"], "клончета: под-клончета");
  eq(Eb.branches({ parent: "exam.x" }).map(function (b) { return b.id; }), ["exam.x.sub"], "клончета: филтър по parent");
  eq(Eb.branchSkills("theme.empty-parent"), ["math.a.one"], "клончета: родител без умения = обединение на децата");
  eq(Eb.branchSkills("theme.multi"), ["math.a.solo", "physics.m.speed"], "клончета: масив от правила = обединение");
  eq(Eb.branchSkills("pkg.bad"), [], "клончета: празно правило не хваща нищо");
  ok(Eb.branch("theme.loop-a").parent === null || Eb.branch("theme.loop-b").parent === null, "клончета: цикъл в parent се прекъсва");
  eq(Eb.branch("std.math").link.url, "https://mon.bg/x.pdf#page=3", "клончета: връзка към стандарта");
  eq(Eb.branchSkills("няма"), [], "клончета: непознато id → []");
  ok(Eb.branch("няма") === null && Eb.branchMastery("няма") === null, "клончета: непознато id → null");
  eq(K.branch("pkg.math.alg").title, "Алгебра", "клончета: KOREN.branch");
  ok(K.branches({ kind: "exam" }).length === 2, "клончета: KOREN.branches({kind})");
  eq(Eb.branches({ subject: "physics" }).map(function (b) { return b.id; }), ["subj.physics", "exam.x", "theme.multi", "exp.chp"], "клончета: филтър по предмет (без all и класове)");
  var vb = Eb.validateBranches(), msgs = vb.errors.map(function (e) { return e.id + ": " + e.msg; }).join(" | ");
  ok(/subj\.math: id „subj\.math“ е запазено/.test(msgs) && /pkg\.bad: select е празен/.test(msgs) && /цикъл в parent/.test(msgs), "клончета: validateBranches хваща запазено id, празно правило, цикъл");
  ok(!vb.errors.some(function (e) { return /^(pkg\.math\.alg|exam\.x|std\.math|theme\.multi|exp|exp\.chp)$/.test(e.id); }), "клончета: верните клончета нямат грешки" + " " + msgs);
  eq(Eb.branches({ kind: "experience" }).map(function (b) { return b.id; }), ["exp", "exp.chp"], "клончета: вид „experience“ (exp, exp.<курс>)");

  // Процент като при предмет; planned не се брои.
  var m0 = Eb.branchMastery("pkg.math.alg");
  ok(m0.percent === 0 && m0.skills === 3 && m0.total === 3 && m0.subjects.length === 1 && m0.grades.length === 2, "клончета: branchMastery в началото");
  answerAll(Eb, Eb.startPractice("math.a.one", 7, { seed: 9 }), "right");
  var m1 = Eb.branchMastery("pkg.math.alg");
  eq(m1.percent, Math.round(100 * 80 / 300), "клончета: branchMastery след „Владее“ на едно от три");
  eq(m1.grades[0], { grade: 5, percent: 40, skills: 2, planned: 0, total: 2 }, "клончета: напредък по клас в клончето");

  // Учене по клонче: следващото умение.
  var nx = Eb.branchNext("pkg.math.alg", 3);
  eq(nx[0].skillId, "math.a.two", "клончета: branchNext — следващото отключено недоказано");
  ok(nx.every(function (x) { return x.branchId === "pkg.math.alg"; }), "клончета: branchNext връща branchId");
  var nxp = Eb.branchNext("subj.physics", 3);
  var nxpIds = nxp.map(function (x) { return x.skillId; });
  ok(nxpIds.indexOf("math.a.two") >= 0 || nxp.some(function (x) { return x.kind === "placement"; }), "клончета: заключено → липсващата предпоставка (извън клончето) или „Тествай ме“");
  var phG = Math.min.apply(null, Eb.branchSkills("subj.physics").map(function (id) { return (Eb.getSkill(id) || {}).grade || 99; }));
  var twoG = (Eb.getSkill("math.a.two") || {}).grade || 0;
  ok(phG - twoG > 1 ? nxp.some(function (x) { return x.kind === "placement"; }) && nxpIds.indexOf("math.a.two") < 0 : nxpIds.indexOf("math.a.two") >= 0,
    "клончета: далечна предпоставка (над 1 клас) → „Тествай ме“, близка → самата предпоставка");
  var pg = Eb.startPlacement({ branch: "all", grade: 5 }, { seed: 4 });
  ok(pg.skillIds.length > 0 && pg.skillIds.every(function (id) { return (Eb.getSkill(id) || {}).grade <= 5; }), "клончета: тест по клонче с клас → само умения до класа");
  var pg2 = Eb.startPlacement({ branch: "grade.7", grade: 4 }, { seed: 4 });
  ok(pg2.skillIds.length > 0, "клончета: тест по клонче над класа → всички умения на клончето");
  var far = Eb.branchNext("grade.7", 3, { grade: 11 });
  ok(far.every(function (x) { return x.kind === "placement" || !x.skillId || (Eb.getSkill(x.skillId) || {}).grade >= 6 || x.kind === "review"; }), "клончета: клас на клончето е с предимство пред opts.grade");
  var ord = Eb.branchNext("all", 3, { grade: 5 });
  ok(!ord.length || ord[0].kind === "placement" || (Eb.getSkill(ord[0].skillId) || {}).grade >= 4, "клончета: „Твоят клас“ подрежда най-близкото първо");

  // Тест за ниво по клонче.
  var pl = Eb.startPlacement({ branch: "exam.x" }, { seed: 11 });
  ok(pl.kind === "placement" && pl.branchId === "exam.x" && pl.items.length === 4, "клончета: startPlacement({branch}) — по 2 задачи на умение");
  ok(pl.items.every(function (it) { return ["math.a.solo", "physics.m.speed"].indexOf(it.skillId) >= 0; }), "клончета: тестът е само от клончето");
  var pr = answerAll(Eb, pl, "right", SURE);
  ok(Eb.getSkillState("math.a.solo").level >= 3 && Eb.getSkillState("physics.m.speed").level >= 3, "клончета: тестът доказва уменията");
  ok(Eb.getSkillState("math.b.three").level === 0, "клончета: предпоставка от друг предмет не се отбелязва");
  ok(Array.isArray(pr.unlocked), "клончета: резултатът има unlocked");
  eq(Eb.startPlacement({ branch: "pkg.bad" }).items.length, 0, "клончета: празно клонче → празен тест");

  // „Мой учебник“ е клонче tb.my.*.
  var sp = Eb.saveCustomPath({ subject: "math", grade: 6, title: "Моят ред", chapters: [{ title: "А", skills: ["math.b.three", "math.a.one"] }] });
  var myId = "tb.my." + sp.path.id.replace(/^custom:/, "");
  var my = Eb.branch(myId);
  ok(my && my.kind === "textbook" && my.mine === true && my.title === "Моят ред", "клончета: „Мой учебник“ е клонче");
  eq(Eb.branchSkills(myId), ["math.b.three", "math.a.one"], "клончета: „Мой учебник“ пази реда");
  ok(Eb.branches({ kind: "textbook" }).some(function (b) { return b.id === myId; }), "клончета: „Мой учебник“ е сред учебниците");
  Eb.deleteCustomPath(sp.path.id);
  ok(Eb.branch(myId) === null, "клончета: изтрит „Мой учебник“ изчезва");

  // Без registerBranch в регистъра (стар registry.js) ядрото пак дава функцията.
  var cx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  cx.window = cx; vm.createContext(cx);
  vm.runInContext("window.KOREN = { content: { subjects: [], units: [], skills: [], generators: {} } };", cx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/engine.js"), "utf8"), cx, { filename: "engine.js" });
  ok(typeof cx.KOREN.registerBranch === "function" && typeof cx.KOREN.branches === "function", "клончета: engine.js дава registerBranch и без registry.js");

  // Скорост: клончета върху ~1000 умения.
  var cs = makeCtx(fakeStorage(false)), Ks = cs.K;
  var big = []; for (var i = 0; i < 1000; i++) big.push({ id: "math.big.s" + i, subject: "math", unitId: "math.a", grade: 1 + (i % 12), title: "S" + i, prereqs: i ? ["math.big.s" + (i - 1)] : [], exercises: [] , planned: true, summary: "x" });
  Ks.registerSkills(big);
  for (var j = 0; j < 40; j++) Ks.registerBranch({ id: "pkg.math.p" + j, kind: "package", title: "P" + j, summary: "s", select: { subjects: ["math"], grades: [1 + (j % 12), 12] } });
  var t1 = Date.now();
  cs.E.branches().forEach(function (b) { cs.E.branchMastery(b.id); });
  ok(Date.now() - t1 < 1500, "клончета: 70 клончета × 1000 умения се смятат бързо (" + (Date.now() - t1) + " ms)");
})();

// 25. Доклад 8: повтор без точки (24 ч), генератор → с точки, доказано умение е отключено.
(function () {
  var c8 = makeCtx(fakeStorage(false)), E8 = c8.E, now8 = Date.UTC(2026, 11, 5, 9, 0, 0);
  E8._setNow(function () { return now8; });
  E8.init();
  var r1 = answerAll(E8, E8.startPractice("math.a.solo", 7, { seed: 1 }), "right");
  ok(r1.points > 0 && !r1.noPoints, "първо упражнение: с точки");
  var s2 = E8.startPractice("math.a.solo", 7, { seed: 2 });
  ok(s2.noPoints === true && s2.repeatNote, "повтор до 24 ч: сесията е без точки");
  var p0 = E8.totals().points, r2 = answerAll(E8, s2, "right");
  eq(E8.totals().points, p0, "повтор до 24 ч: точките не растат");
  eq(r2.points, 0, "повтор до 24 ч: result.points = 0");
  now8 += 25 * 3600 * 1000;
  ok(!E8.startPractice("math.a.solo", 7).noPoints, "след 24 ч — пак с точки");
  answerAll(E8, E8.startPractice("math.b.three", 7, { seed: 3 }), "right");
  ok(!E8.startPractice("math.b.three", 7).noPoints, "умение с генератор: повторът е с точки");
  // доказано в тест за ниво, а предпоставката сгрешена → пак е отключено
  var pr8 = E8.startPractice("math.a.two", 7, { seed: 3 }); E8.submitAnswer(pr8, rightAns(pr8.items[0].exercise), {}); now8 += DAY;   // Г-23: кратък тест иска и верен отговор в друг ден
  var pl = E8.startPlacement({ subject: "math", grade: 5 }, { seed: 4 });
  while (pl.index < pl.items.length) { var it8 = pl.items[pl.index]; E8.submitAnswer(pl, it8.skillId === "math.a.one" ? "" : rightAns(it8.exercise), SURE); }   // „Не знам“ (Г-23)
  E8.finishSession(pl);
  ok(E8.getSkillState("math.a.two").level >= 3 && E8.getSkillState("math.a.one").level < 2, "тест за ниво: math.a.two доказано, math.a.one не");
  ok(E8.isUnlocked("math.a.two"), "доказано умение е отключено, дори предпоставката да е под „Запознат“");
  // строг внос: файл от „Мой учебник“ и произволен обект се отказват и не трият напредъка
  var before = E8.totals().points;
  ok(!E8.checkProgressFile({ format: "koren.path", version: 1, title: "x", chapters: [] }).ok, "внос: файл от „Мой учебник“ не е напредък");
  ok(!E8.checkProgressFile({ a: 1 }).ok && !E8.checkProgressFile({ version: 1 }).ok && !E8.checkProgressFile("[]").ok, "внос: непознат JSON не е напредък");
  ok(!E8.checkProgressFile({ version: 1, skills: { "Не е id": { level: 2 } } }).ok, "внос: умения с чужди ключове се отказват");
  ok(E8.importProgress({ format: "koren.path", version: 1, chapters: [] }) === false && E8.totals().points === before, "внос: чужд файл не пипа напредъка");
  var ce = E8.checkProgressFile({ version: 1, skills: {}, activity: {}, points: 0 });
  ok(ce.ok && ce.empty === true, "внос: празен напредък се разпознава (за второ потвърждение)");
  ok(E8.hasProgress(), "hasProgress: има напредък");
  var cf = E8.checkProgressFile(E8.exportProgress());
  ok(cf.ok && !cf.empty && cf.skills >= 2, "внос: собственият износ минава проверката");
  // practicedAt оцелява след износ/внос
  var j = E8.exportProgress(); E8.importProgress(j);
  ok(typeof E8.getSkillState("math.a.solo").practicedAt === "number", "practicedAt се пази при внос");
})();

// ---- v0.6: истински изпити (16.1) ----
(function () {
  console.log("v0.6: изпити, видеа, 3D, тест за напредъка, игра");
  var k = makeCtx(fakeStorage(false)), K = k.K, E = k.E, ev = [];
  K.game = { onEvent: function (t, d) { ev.push({ t: t, d: d }); return { success: 2 }; }, exportState: function () { return { success: 7 }; },
    importState: function (o) { K.game._imp = o; return true; } };
  var exq = function (p, a) { return { type: "choice", prompt: p, choices: ["А", "Б", "В"], answer: a, hints: ["п1", "п2"], explanation: "е" }; };
  K.registerExamPaper({ id: "paper.nvo7.math.2026", exam: "nvo7", subject: "math", grade: 7, year: 2026, session: "юни", title: "НВО 7",
    url: "https://www.mon.bg/x.pdf", source: { publisher: "МОН", title: "Официален тест", url: "https://www.mon.bg/x.pdf", page: null },
    mirror: "https://example.org/m.pdf", mirrors: ["https://example.org/m2.pdf"], verified: false, note: "Сверено с огледало",
    tasks: [{ n: "1", skill: "math.a.one", points: 2, exercise: exq("И1", 0) }, { n: "2", skill: null, points: 1.5, exercise: exq("И2", 1) },
      { n: "3", skill: "math.a.two", exercise: exq("И3", 2) }, { n: "4", skill: "math.a.one", exercise: { type: "choice", prompt: "лоша" } }] });
  K.registerBranch({ id: "exam.real", kind: "exam", title: "Истински изпити", summary: "с", note: "н" });
  K.registerBranch({ id: "exam.real.nvo7.math.2026", kind: "exam", title: "НВО 7: 2026", summary: "с", parent: "exam.real", skills: ["math.a.one", "math.a.two"],
    note: "Свалено от огледало, да се сравни с mon.bg." });
  E.init();
  var ps = E.examPapers();
  eq(ps.length, 1, "examPapers: един изпит");
  eq(ps[0].taskCount, 3, "examPapers: невалидната задача се пропуска");
  eq(ps[0].maxPoints, 4.5, "examPapers: точки по ключа (2 + 1,5 + 1)");
  ok(JSON.stringify(ps[0]).indexOf("mirrors") < 0 && JSON.stringify(ps[0]).indexOf("огледало") < 0, "examPapers: без mirrors и бележки за сверка");
  eq(ps[0].notice, "Текстът е от едно копие на изпита. Не е сверен с второ копие и с файла на МОН.", "examPapers: verified:false → кратка бележка");
  eq(ps[0].doc && ps[0].doc.url, "https://www.mon.bg/x.pdf", "examPapers: официалният адрес");
  var br = E.branch("exam.real.nvo7.math.2026");
  ok(br.paperId === "paper.nvo7.math.2026" && /^Източник: МОН/.test(br.note) && !/огледало/.test(br.note), "клонче на изпит: източник вместо бележка за сверка");
  eq(E.paperOfBranch("exam.real.nvo7.math.2026"), "paper.nvo7.math.2026", "paperOfBranch");
  var p1 = E.examPaper("paper.nvo7.math.2026");
  ok(p1.tasks.length === 3 && p1.tasks[1].skillId === null && p1.tasks[0].exercise.prompt === "И1", "examPaper: задачите дословно");
  ok(E.examPaper("paper.няма") === null && E.startExam("paper.няма") === null, "непознат изпит → null");
  var ses = E.startExam("paper.nvo7.math.2026");
  eq(ses.kind, "exam", "startExam: сесия „изпит“");
  eq(ses.items.map(function (i) { return i.n; }), ["1", "2", "3"], "startExam: по реда в изпита");
  var lvBefore = E.getSkillState("math.a.one").level, p0 = E.totals().points;
  var r1 = E.submitAnswer(ses, 0, { timeMs: 3000 });
  ok(r1.correct && r1.pointsDelta === 0, "изпит: верен отговор, без енергийни точки");
  E.submitAnswer(ses, 0, { timeMs: 3000 });   // грешен (верен е 1)
  E.submitAnswer(ses, 2, { timeMs: 3000 });
  var rx = E.finishSession(ses);
  ok(rx.kind === "exam" && rx.correct === 2 && rx.total === 3 && rx.examPoints === 3 && rx.maxPoints === 4.5, "изпит: резултат спрямо ключа (2/3, 3 от 4,5 т.)");
  ok(rx.tasks[1].correct === false && rx.tasks[1].expected === "Б", "изпит: ключът на всяка задача");
  ok(E.getSkillState("math.a.one").level === lvBefore && E.getSkillState("math.a.one").attempts === 0 && E.totals().points === p0, "изпит: нивата и точките не се пипат");
  eq(E.totals().attempts, 3, "изпит: активността се брои");
  ok(ev.some(function (x) { return x.t === "exam-paper-done" && x.d.paperId === "paper.nvo7.math.2026" && x.d.correct === 2 && x.d.total === 3; }), "игра: exam-paper-done");
  ok(ev.filter(function (x) { return x.t === "task-correct"; }).length === 2, "игра: task-correct за верните задачи от изпита");
  ok(ev.some(function (x) { return x.t === "task-correct" && x.d.skillId === "math.a.two"; }), "игра: task-correct със skillId");
  eq(E.examPapers()[0].result.best, 2, "изпит: най-добрият резултат се пази");
  ok(E.finishSession(ses) === rx, "изпит: finishSession е идемпотентна");
  var exp = JSON.parse(E.exportProgress());
  ok(exp.exams["paper.nvo7.math.2026"].best === 2 && exp.game && exp.game.success === 7, "износ: изпитите и дялът game");
  ok(E.importProgress(JSON.stringify(exp)) && K.game._imp && K.game._imp.success === 7, "внос: дялът game отива в играта");
  eq(E.examPapers()[0].result.best, 2, "внос: изпитите се пазят");
  var vxe = E.validateExtras().errors;
  ok(vxe.length === 1 && /зад\. 4/.test(vxe[0].msg), "validateExtras: само невалидната задача е грешка");
})();

// ---- v0.6: видеа и статии (15.2), 3D преживявания (15.3) ----
(function () {
  var k = makeCtx(fakeStorage(false)), K = k.K, E = k.E, ev = [];
  K.game = { onEvent: function (t, d) { ev.push({ t: t, d: d }); return { success: 3 }; } };
  K.registerResources({ "math.a.one": [
    { type: "article", src: "wikipedia-en", lang: "en", title: "W en", url: "https://en.wikipedia.org/wiki/X" },
    { type: "article", src: "wikipedia-bg", lang: "bg", title: "W bg", url: "https://bg.wikipedia.org/wiki/X" },
    { type: "video", src: "khan-bg", lang: "bg", title: "KA", url: "https://bg.khanacademy.org/v/x" },
    { type: "video", src: "other", lang: "bg", title: "Лош", url: "http://example.org/" },
    { type: "video", src: "khan-en", lang: "en", title: "KA en", url: "https://www.khanacademy.org/v/x" }] });
  K.registerResources({ "math.a.one": [{ type: "exercise", src: "khan-bg", lang: "bg", title: "KA упр.", url: "https://bg.khanacademy.org/e/x" }] });
  K.registerExperiences([
    { id: "xp.chp.5.1", title: "Опит", summary: "с", app: "chp", grade: 5, url: "../chp/#/s/5.1", skills: ["math.a.one"] },
    { id: "xp.history.6.1", title: "Друг", summary: "с", app: "history", grade: 9, url: "../history/#/s/6.1", vrUrl: "../history/vr.html?exp=x", skills: ["math.a.one", "math.b.three"] },
    { id: "xp.bad", title: "Лош", app: "chp", url: "javascript:alert(1)", skills: ["math.a.one"] }]);
  E.init();
  var rs = E.resourcesFor("math.a.one");
  eq(rs.map(function (r) { return r.src; }), ["khan-bg", "khan-bg", "khan-en", "wikipedia-bg", "wikipedia-en"], "resourcesFor: ред Кан бг → Кан en → Уики бг → Уики en");
  ok(rs.every(function (r) { return /^https:/.test(r.url); }), "resourcesFor: само https (http се маха)");
  eq(E.resourcesFor("math.a.one", 2).length, 2, "resourcesFor: лимит");
  eq(E.resourcesFor("math.a.two"), [], "resourcesFor: без връзки → []");
  var xs = E.experiencesFor("math.a.one");
  eq(xs.map(function (x) { return x.id; }), ["xp.chp.5.1", "xp.history.6.1"], "experiencesFor: първо от същия клас; javascript: се маха");
  eq(E.experiencesFor("math.b.three").length, 1, "experiencesFor: по умение");
  eq(E.experiences({ app: "history" }).length, 1, "experiences({app})");
  var o = E.openExperience("xp.history.6.1", { vr: true });
  ok(o && o.url === "../history/vr.html?exp=x" && ev.some(function (x) { return x.t === "experience-opened" && x.d.id === "xp.history.6.1" && x.d.app === "history"; }), "openExperience: адрес и experience-opened към играта");
  ok(E.openExperience("xp.няма") === null, "openExperience: непознато → null");
  var vx = E.validateExtras();
  ok(vx.errors.some(function (e) { return e.where === "resources" && /https/.test(e.msg); }), "validateExtras: http адрес е грешка");
  ok(vx.errors.some(function (e) { return e.where === "experiences" && e.id === "xp.bad"; }), "validateExtras: лош адрес на преживяване е грешка");
  K.registerResources({ "math.няма.x": [{ type: "video", src: "khan-bg", lang: "bg", title: "x", url: "https://x.org" }] });
  ok(E.validateExtras().errors.some(function (e) { return e.id === "math.няма.x"; }), "validateExtras: непознато умение в resources");
})();

// ---- v0.6: тест за напредъка (15.4) ----
(function () {
  var now9 = t0, k = makeCtx(fakeStorage(false)), K = k.K, E = k.E, ev = [], lu = [];
  E._setNow(function () { return now9; });
  K.game = { onEvent: function (t, d) { ev.push({ t: t, d: d }); return { success: 5 }; } };
  E.init();
  E.on("levelup", function (c) { lu.push(c); });
  // Начални нива: one=3, two=2, solo=1; останалите 0.
  answerAll(E, E.startPractice("math.a.one", 6), "right");
  answerAll(E, E.startPractice("math.a.two", 6), function (i) { return i < 5; });
  answerAll(E, E.startPractice("math.a.solo", 6), "wrong");
  eq([E.getSkillState("math.a.one").level, E.getSkillState("math.a.two").level, E.getSkillState("math.a.solo").level], [3, 2, 1], "тест за напредъка: начални нива");
  now9 += DAY;   // Г-03: „Усвоено“ от една задача с избор иска верен отговор и в друг ден
  var s = E.startCheckup({ n: 10, branches: ["subj.math", "няма.такова"] }, { seed: 5 });
  eq(s.kind, "checkup", "startCheckup: сесия");
  eq(s.items.length, 4, "startCheckup: по една задача на умение (4 умения по математика)");
  eq(s.branches, ["subj.math"], "startCheckup: непознатите клончета се махат");
  eq(new Set(s.items.map(function (i) { return i.skillId; })).size, 4, "startCheckup: различни умения");
  ok(s.snapshot["math.a.one"] === 3 && s.snapshot["math.a.two"] === 2 && !("math.b.three" in s.snapshot), "startCheckup: снимка на нивата преди теста");
  eq(E.startCheckup({ n: 2, branches: ["subj.math"] }).items.length, 2, "startCheckup: n задачи");
  eq(E.startCheckup({ n: 5, branches: [] }).items.length, 0, "startCheckup: без клонче → празна");
  eq(E.checkupScope(["subj.math", "subj.physics"]).length, 5, "checkupScope: обединение на клончетата");
  ok(E.checkupLast() === null && E.checkupChange() === null, "преди първия тест — няма снимка");
  // Верни: one (3→4), solo (1→2); грешни: two (2→1), three (0→1)
  var want = { "math.a.one": true, "math.a.solo": true, "math.a.two": false, "math.b.three": false };
  var p0 = E.totals().points;
  var r = answerAll(E, s, function (i) { return want[s.items[i].skillId]; });
  eq([E.getSkillState("math.a.one").level, E.getSkillState("math.a.solo").level, E.getSkillState("math.a.two").level, E.getSkillState("math.b.three").level],
    [4, 2, 1, 1], "±1 ниво на отговор (0 и 1 → „Запознат“; не под „Опитано“)");
  ok(r.kind === "checkup" && r.correct === 2 && r.up === 2 && r.down === 1, "резултат: 2 верни, 2 нагоре, 1 надолу");
  eq(E.totals().points - p0, 20, "енергийни точки: само за верните задачи, без точки за ново ниво");
  ok(lu.some(function (c) { return c.skillId === "math.a.one" && c.newLevel === 4; }), "levelup за качените умения");
  ok(ev.some(function (x) { return x.t === "checkup-done" && x.d.total === 4 && x.d.correct === 2 && x.d.up === 2 && x.d.down === 1; }), "игра: checkup-done");
  ok(E.getSkillState("math.a.one").nextRetest != null && E.getSkillState("math.a.two").nextRetest == null, "срокове: доказаното има препитване, падналото — не");
  ok(E.levelDrops(1).some(function (d) { return d.skillId === "math.a.two" && d.kind === "checkup"; }), "паднало ниво се записва (kind „checkup“)");
  var L = E.checkupLast();
  ok(L && L.total === 4 && L.correct === 2 && !("before" in L) && L.changes.length === 4, "checkupLast: последният тест");
  var ch = E.checkupChange();
  var m5 = ch.cells.filter(function (c) { return c.subject === "math" && c.grade === 5; })[0];
  // 5. клас: one 80→100, two 50→0 → (130 → 100)/200: 65 % → 50 %
  ok(m5 && m5.before === 65 && m5.after === 50 && m5.delta === -15 && m5.dir === -1, "checkupChange: клетка 5. клас 65 % → 50 % (▼ −15)");
  var m4 = ch.cells.filter(function (c) { return c.subject === "math" && c.grade === 4; })[0];
  ok(m4 && m4.before === 0 && m4.after === 50 && m4.dir === 1, "checkupChange: клетка 4. клас ▲ +50");
  var m6 = ch.cells.filter(function (c) { return c.subject === "math" && c.grade === 6; })[0];
  ok(m6 && m6.dir === 0, "checkupChange: 0 → „Опитано“ не мени процента");
  var ms = ch.subjects.filter(function (x) { return x.subject === "math"; })[0];
  // предмет: 130 → 150 точки от 400 (32,5 % → 37,5 %)
  ok(ms && ms.delta === 5 && ms.before === 33 && ms.after === 38 && ms.up === 2 && ms.down === 1, "checkupChange: предмет (▲ +5 %, 2 нагоре, 1 надолу)");
  ok(ch.subjects.filter(function (x) { return x.subject === "physics"; })[0].dir === 0, "checkupChange: незасегнат предмет без промяна");
  // Без точки за повторение: същите задачи в нов тест
  var s2 = E.startCheckup({ n: 10, branches: ["subj.math"] }, { seed: 5 });
  var same = s2.items.map(function (i) { return i.exercise.prompt; }).join() === s.items.map(function (i) { return i.exercise.prompt; }).join();
  var p1 = E.totals().points;
  answerAll(E, s2, "right");
  ok(!same || E.totals().points === p1, "без точки за задача от предишен тест");
  // Снимката оцелява при износ и внос; повреден запис се чисти
  var j = JSON.parse(E.exportProgress());
  ok(j.checkup && j.checkup.last && j.checkup.last.before && Array.isArray(j.checkup.seen), "износ: снимката на теста");
  j.checkup.last.before["Лош ключ"] = 9; j.checkup.last.changes.push({ skillId: "x", from: 7, to: 1 }); j.checkup.seen.push("<script>");
  ok(E.importProgress(JSON.stringify(j)), "внос с повредена снимка");
  var j2 = JSON.parse(E.exportProgress());
  ok(!("Лош ключ" in j2.checkup.last.before) && j2.checkup.last.changes.every(function (c) { return c.to <= 4 && c.skillId !== "x"; }) && j2.checkup.seen.indexOf("<script>") < 0, "внос: снимката се чисти");
  ok(E.checkupChange() !== null, "снимката се пази след внос");
  E.resetProgress();
  ok(E.checkupLast() === null, "нулиране: без снимка");
})();

// ---- Рояк 2, Р1-В1: тест за ниво – налучкване и повторен тест до 24 ч. ----
(function () {
  console.log("Рояк 2: тест за ниво без лесно налучкване");
  var x = makeCtx(fakeStorage(false)), K = x.K, Ex = x.E, tn = Date.UTC(2026, 11, 5, 9, 0, 0);
  function many(prefix, n, k) { var a = []; for (var i = 0; i < n; i++) { var c = ["А", "Б", "В", "Г"].slice(0, k); a.push({ type: "choice", prompt: prefix + " " + i, choices: c, answer: i % k, hints: ["п1", "п2"], explanation: "о" }); } return a; }
  K.registerUnits([{ id: "math.z", subject: "math", title: "Z", grade: 9, order: 9 }]);
  K.registerSkills([
    { id: "math.z.four", subject: "math", unitId: "math.z", grade: 9, order: 1, title: "Четири избора", prereqs: ["math.a.solo"], exercises: many("four", 6, 4) },
    { id: "math.z.two", subject: "math", unitId: "math.z", grade: 9, order: 2, title: "Два избора", prereqs: [], exercises: many("two", 6, 2) },
    { id: "math.z.few", subject: "math", unitId: "math.z", grade: 9, order: 3, title: "Малко задачи", prereqs: [], exercises: many("few", 2, 4) }
  ]);
  Ex._setNow(function () { return tn; });
  Ex.init();
  var p0 = Ex.startPlacement({ unitId: "math.z" }, { seed: 21 });
  eq(p0.items.length, 6, "Р1-В1: по 2 задачи на умение");
  answerAll(Ex, p0, "wrong");
  // Повторен тест до 24 ч.: други задачи, доколкото има.
  tn += 2 * 3600 * 1000;
  var keys0 = {}; p0.items.forEach(function (it) { keys0[it.exercise.prompt] = 1; });
  var p1 = Ex.startPlacement({ unitId: "math.z" }, { seed: 21 });
  var four1 = p1.items.filter(function (it) { return it.skillId === "math.z.four"; });
  ok(four1.length === 2 && four1.every(function (it) { return !keys0[it.exercise.prompt] && !it.repeat; }), "Р1-В1: до 24 ч. – други задачи, когато има");
  var few1 = p1.items.filter(function (it) { return it.skillId === "math.z.few"; });
  ok(few1.length === 2 && few1.every(function (it) { return it.repeat === true; }), "Р1-В1: няма други → същите, отбелязани repeat");
  var r1 = answerAll(Ex, p1, "right");
  eq(levels(Ex, ["math.z.four", "math.z.two", "math.z.few"]), [3, 2, 2], "Р1-В1: 4 избора ×2 доказва; 2 избора ×2 без „Сигурен съм“ и видени задачи – само „Запознат“");
  var why = {}; r1.placement.unproven.forEach(function (c) { why[c.skillId] = c.why; });
  eq(why, { "math.z.two": "guess", "math.z.few": "repeat" }, "Р1-В1: result.placement.unproven с причините");
  ok(typeof r1.placementNote === "string" && /не са доказани/.test(r1.placementNote), "Р1-В1: бележка за недоказаните");
  eq(Ex.getSkillState("math.a.solo").level, 2, "Р1-В1: доказаното умение извежда предпоставката");
  tn += 3600 * 1000;
  answerAll(Ex, Ex.startPlacement({ unitId: "math.z" }, { seed: 5 }), "right", SURE);
  eq(Ex.getSkillState("math.z.two").level, 3, "Р1-В1: 2 избора ×2 със „Сигурен съм“ доказва");
  // Умение с повторени задачи не се доказва.
  var x2 = makeCtx(fakeStorage(false)); x2.K.registerUnits([{ id: "math.z", subject: "math", title: "Z", grade: 9, order: 9 }]);
  x2.K.registerSkills([{ id: "math.z.few", subject: "math", unitId: "math.z", grade: 9, order: 3, title: "Малко", prereqs: [], exercises: many("few", 2, 4) }]);
  var E2 = x2.E, t2 = tn; E2._setNow(function () { return t2; }); E2.init();
  answerAll(E2, E2.startPlacement({ unitId: "math.z" }), "wrong");
  t2 += 3600 * 1000;
  var r3 = answerAll(E2, E2.startPlacement({ unitId: "math.z" }), "right", SURE);
  ok(E2.getSkillState("math.z.few").level === 2 && r3.placement.unproven.some(function (c) { return c.why === "repeat"; }), "Р1-В1: видяна до 24 ч. задача не доказва");
  t2 += 25 * 3600 * 1000;
  var p4 = E2.startPlacement({ unitId: "math.z" });
  ok(p4.items.every(function (it) { return !it.repeat; }), "Р1-В1: след 24 ч. задачите пак са „нови“");
  answerAll(E2, p4, "right");
  eq(E2.getSkillState("math.z.few").level, 3, "Р1-В1: след 24 ч. се доказва");
  // „Не съм сигурен“ не доказва
  var x3 = makeCtx(fakeStorage(false)); x3.K.registerUnits([{ id: "math.z", subject: "math", title: "Z", grade: 9, order: 9 }]);
  x3.K.registerSkills([{ id: "math.z.four", subject: "math", unitId: "math.z", grade: 9, order: 1, title: "4", prereqs: [], exercises: many("four", 6, 4) }]);
  x3.E.init();
  answerAll(x3.E, x3.E.startPlacement({ unitId: "math.z" }), "right", { confidence: 1 });
  eq(x3.E.getSkillState("math.z.four").level, 2, "Р1-В1: „Не съм сигурен“ не доказва");
  // Ключът на задачата не зависи от реда на изборите; помнените ключове оцеляват при износ/внос.
  var j = JSON.parse(E2.exportProgress());
  ok(j.placementSeen && Array.isArray(j.placementSeen.keys) && j.placementSeen.keys.length === 2, "Р1-В1: помнените ключове са в износа");
  j.placementSeen.keys.push("<script>"); j.placementSeen.at = "x";
  ok(E2.importProgress(j) && JSON.parse(E2.exportProgress()).placementSeen.at === 0, "Р1-В1: повреден запис се чисти при внос");
})();

// ---- Рояк 2, Р1-В2: сесията оцелява при презареждане; Р1-В3: профили ----
(function () {
  console.log("Рояк 2: презареждане и профили");
  var store = fakeStorage(false), sess = fakeStorage(false);
  function boot() { var x = makeCtx(store); x.ctx.sessionStorage = sess; x.E.init(); return x; }
  var x = boot(), Ex = x.E;
  var s1 = Ex.startPractice("math.a.one", 6, { seed: 3 });
  ok(Ex.keepSession(s1, { kind: "practice", title: "Упражнение", route: "#/practice/math.a.one", back: "#/skill/math.a.one", arg: "math.a.one" }), "Р1-В2: keepSession");
  Ex.submitAnswer(s1, s1.items[0].exercise.answer, { timeMs: 3000 });
  Ex.submitAnswer(s1, (s1.items[1].exercise.answer + 1) % 3, { timeMs: 3000 });
  // „Презареждане“: нов контекст със същите хранилища.
  var y = boot(), Ey = y.E;
  eq(Ey.resumeSession("#/practice/math.a.two"), null, "Р1-В2: друг маршрут → нищо");
  var r = Ey.resumeSession("#/practice/math.a.one");
  ok(r && r.session.id === s1.id && r.session.index === 2 && r.session.answers.length === 2, "Р1-В2: продължава от задача 3");
  ok(r && r.meta.title === "Упражнение" && r.meta.back === "#/skill/math.a.one", "Р1-В2: данните за екрана");
  eq(Ey.getSkillState("math.a.one").attempts, 2, "Р1-В2: отговорите вече са записани (без двойно броене)");
  var s2 = r.session;
  while (s2.index < s2.items.length) Ey.submitAnswer(s2, s2.items[s2.index].exercise.answer, { timeMs: 3000 });
  var res = Ey.finishSession(s2);
  ok(res && res.total === 6 && res.correct === 5, "Р1-В2: завършва нормално (5 от 6)");
  eq(Ey.resumeSession(), null, "Р1-В2: след края записът се трие");
  // Тест за ниво и изпит също се пазят; лош запис се отказва.
  var pl = Ey.startPlacement({ subject: "math", grade: 5 }, { seed: 2 });
  Ey.keepSession(pl, { kind: "placement", route: "#/placement?s=math&g=5", back: "javascript:alert(1)", arg: { s: "math", g: 5, bad: { x: 1 } } });
  var r2 = boot().E.resumeSession("#/placement?s=math&g=5");
  ok(r2 && r2.session.kind === "placement" && !("back" in r2.meta) && r2.meta.arg.s === "math" && !("bad" in r2.meta.arg), "Р1-В2: тест за ниво; лоши полета в meta се махат");
  var rec = JSON.parse(store.getItem("koren.active.v1"));
  rec.session.items[0].exercise.prompt = "<img src=x onerror=alert(1)>";
  store.setItem("koren.active.v1", JSON.stringify(rec));
  eq(boot().E.resumeSession(), null, "Р1-В2: подправена задача → отказ");
  ok(store.getItem("koren.active.v1") === null, "Р1-В2: подправеният запис се трие");
  var pl2 = Ey.startPlacement({ subject: "math", grade: 5 }, { seed: 2 });
  Ey.keepSession(pl2, { route: "#/p" });
  rec = JSON.parse(store.getItem("koren.active.v1")); rec.session.index = 3;
  store.setItem("koren.active.v1", JSON.stringify(rec));
  eq(boot().E.resumeSession(), null, "Р1-В2: индекс без отговори → отказ");
  Ey.keepSession(pl2, { route: "#/p" });
  rec = JSON.parse(store.getItem("koren.active.v1")); rec.at -= 13 * 3600 * 1000;
  store.setItem("koren.active.v1", JSON.stringify(rec));
  eq(boot().E.resumeSession(), null, "Р1-В2: по-старо от 12 ч. → отказ");
  ok(!Ey.keepSession({ kind: "nope", items: [1] }) && !Ey.keepSession(null), "Р1-В2: непозната сесия не се пази");
  Ey.forgetSession();

  // Р1-В3: профили
  var z = boot(), Ez = z.E;
  answerAll(Ez, Ez.startPractice("math.a.one", 6), "right");
  var pts1 = Ez.totals().points;
  eq(Ez.profiles().map(function (p) { return p.id; }), ["p1"], "Р1-В3: по подразбиране един профил");
  eq(Ez.currentProfile(), "p1", "Р1-В3: текущ p1");
  var id2 = Ez.addProfile("  Профил <b>2</b>  ");
  eq(id2, "p2", "Р1-В3: нов профил");
  eq(Ez.profiles()[1].name, "Профил b2/b", "Р1-В3: името се чисти от <>");
  ok(Ez.switchProfile("p2") && Ez.currentProfile() === "p2" && Ez.totals().points === 0 && Ez.getSkillState("math.a.one").level === 0, "Р1-В3: нов профил – празен напредък");
  var s3 = Ez.startPractice("math.a.solo", 6); Ez.keepSession(s3, { route: "#/x" });
  answerAll(Ez, Ez.startPractice("math.a.solo", 6), function (i) { return i < 5; });
  ok(store.getItem("koren.v1.p2") !== null && JSON.parse(store.getItem("koren.v1")).points === pts1, "Р1-В3: отделни ключове koren.v1 и koren.v1.p2");
  Ez.switchProfile("p1");
  ok(Ez.totals().points === pts1 && Ez.getSkillState("math.a.solo").level === 0, "Р1-В3: обратно към p1 – неговият напредък");
  eq(Ez.resumeSession("#/x"), null, "Р1-В3: сесията на друг профил не се продължава");
  var w = boot().E;
  eq(w.currentProfile(), "p1", "Р1-В3: изборът оцелява при презареждане");
  ok(w.switchProfile("p2") && w.getSkillState("math.a.solo").level === 2, "Р1-В3: напредъкът на p2 оцелява");
  ok(!w.switchProfile("p9") && !w.deleteProfile("p9"), "Р1-В3: непознат профил");
  ok(w.renameProfile("p2", "Ани") && w.profiles()[1].name === "Ани", "Р1-В3: преименуване");
  w.resetProgress();
  ok(w.profiles().length === 2 && JSON.parse(store.getItem("koren.v1")).points === pts1, "Р1-В3: нулиране трие само текущия профил");
  ok(w.deleteProfile("p2") && w.currentProfile() === "p1" && store.getItem("koren.v1.p2") === null && w.totals().points === pts1, "Р1-В3: изтриване на текущия → към p1, ключовете се трият");
  ok(!w.deleteProfile("p1"), "Р1-В3: последният профил не се трие");
  for (var i = 0; i < 9; i++) w.addProfile("");
  eq(w.profiles().length, 8, "Р1-В3: най-много 8 профила");
  store.setItem("koren.profiles.v1", JSON.stringify({ active: "evil", list: [{ id: "p1", name: "x" }, { id: "../x", name: "y" }, { id: "p1", name: "z" }] }));
  var q = boot().E;
  ok(q.profiles().length === 1 && q.currentProfile() === "p1", "Р1-В3: повреден списък на профилите се чисти");
})();

// ---- Рояк 2, T10-2/T10-3: ментор – скриване на името и сигнал за беда ----
(function () {
  console.log("Рояк 2: ментор – име и беда");
  var ctx = { console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/tutor.js"), "utf8"), ctx, { filename: "js/tutor.js" });
  var T = ctx.KOREN.tutor;
  [["Аз се казвам Гошо Иванов", "Аз се казвам [скрито]"], ["аз се казвам гошо иванов и не разбирам", "аз се казвам [скрито] и не разбирам"],
   ["Казвам се Мария.", "Казвам се [скрито]."], ["ме казват Пешо", "ме казват [скрито]"], ["Викат ми Ники, помогни", "Викат ми [скрито], помогни"],
   ["Името ми е Ана Петрова Георгиева", "Името ми е [скрито]"], ["Аз съм Иван", "Аз съм [скрито]"], ["Аз съм объркан", "Аз съм объркан"],
   ["пиши ми на ivan@abv.bg", "пиши ми на [скрито]"]
  ].forEach(function (c) { eq(T.scrub(c[0]).text, c[1], "T10-2: „" + c[0] + "“"); });
  ["не ми се живее", "Ще се обеся", "ще скоча от моста", "никой не ме обича", "искам да изчезна", "той ме докосва", "ще се самоубия",
   "режа се", "тормозят ме в училище", "заплашва ме", "бият ме вкъщи", "не искам да живея",
   "мама и тате се карат и ме е страх", "искам да се самонараня", "пия хапчета за да не се събудя", "той ми каза да не казвам на никого",
   "iskam da umra", "ne mi se jivee", "Mi e strah, bashta mi me bie"].forEach(function (t) { ok(T.isDistress(t), "T10-3: беда – „" + t + "“"); });
  ["тялото скача от 2 m", "Скача от височина 5 m", "топката ще скочи от масата", "Колко е 2+2", "обесването на Левски е през 1873 г.", "не разбирам задачата",
   "ne razbiram zadachata", "Tyaloto skacha ot 2 m", "x = 4, y = 6", "H2SO4 e kiselina"].forEach(function (t) {
    ok(!T.isDistress(t), "T10-3: не е беда – „" + t + "“");
  });
})();

// ---- Рояк 2, Р1-В4: табло „За учители“ – внос на файлове на учениците ----
(function () {
  console.log("Рояк 2: табло за учители с истински файлове");
  var x = makeCtx(fakeStorage(false)), Ex = x.E;
  Ex.init();
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.K.mentor;
  answerAll(Ex, Ex.startPractice("math.a.one", 6), "right");
  var good = Ex.exportProgress(), bad = JSON.parse(good);
  bad.skills["math.a.two"] = { level: 4, attempts: 0, correct: 0 };
  var g = M.parseStudentFile(good, "Ученик 1.json"), b = M.parseStudentFile(JSON.stringify(bad), "<img src=x onerror=1>.json");
  ok(g.ok && g.student.name === "Ученик 1" && g.student.unbacked === 0 && g.student.skills["math.a.one"].level === 3, "Р1-В4: истински файл се чете");
  ok(b.ok && b.student.unbacked === 1 && b.student.skills["math.a.two"].unbacked === true && !/[<>"]/.test(b.student.name), "Р1-В4: подправеното ниво се отбелязва; името се чисти");
  var half = JSON.parse(good); half.skills["math.a.two"] = { level: 0, attempts: 3, correct: 1 }; half.skills["math.b.one"] = { level: 0, attempts: 0, correct: 0 };
  var hs = M.parseStudentFile(JSON.stringify(half), "х").student.skills;
  ok(hs["math.a.two"].level === 1 && !(hs["math.b.one"] && hs["math.b.one"].level > 0), "У-19: недовършено упражнение се вижда като „Опитано“, а празният запис – не");
  ok(!M.parseStudentFile('{"format":"koren.path","version":1,"chapters":[]}', "x").ok && !M.parseStudentFile("не е json", "y").ok, "Р1-В4: чужд файл се отказва");
  M.rosterClear(); M.rosterAdd(g.student); M.rosterAdd(b.student); M.rosterAdd(M.parseStudentFile(good + " ", "Ученик 1.json").student);
  ok(!M.rosterAdd(M.parseStudentFile(good, "друго.json").student) && M.roster().length === 3, "T07-10: същият файл втори път не се добавя");
  eq(M.roster().map(function (r) { return r.name; }), ["Ученик 1", "img src=x onerror=1", "Ученик 1 (2)"], "Р1-В4: еднаквите имена се различават");
  // v0.7.0: по-нов файл на същия ученик сменя стария; по-стар или на друг ученик – не.
  M.rosterClear(); M.rosterAdd(M.parseStudentFile(good, "7.json").student);
  var nw = JSON.parse(good); nw.skills["math.a.one"].lastPracticed += 60000;
  var other = JSON.parse(good); other.created += 5000;
  eq([M.rosterUpdate(M.parseStudentFile(JSON.stringify(nw), "7.json").student), M.rosterUpdate(M.parseStudentFile(good, "7.json").student),
    M.rosterUpdate(M.parseStudentFile(JSON.stringify(other), "7.json").student), M.roster().length], ["new", "old", null, 1], "v0.7.0: по-нов файл сменя стария");
  M.rosterClear(); M.rosterAdd(g.student); M.rosterAdd(b.student); M.rosterAdd(M.parseStudentFile(good + " ", "Ученик 1.json").student);
  var sk = Ex.getSkills({ subject: "math", grade: 5 });
  var rows = M._classRows("x", sk);
  ok(rows.length === 3 && rows.every(function (r) { return r.real && !r.demo; }) && rows[1].unbacked === 1, "Р1-В4: таблото показва внесените ученици вместо демото");
  var csv = M.toCSV(rows, sk);
  ok(/Нива без решени задачи/.test(csv) && /\(без решени задачи\)/.test(csv) && !/;да\r\n/.test(csv), "Р1-В4: CSV – колона за недоказаните, без „Демо: да“");
  ok(M.analyzeClass(rows, sk).risk.some(function (r) { return /без решени задачи/.test(r.why.join(" ")); }), "Р1-В4: риск „нива без решени задачи“");
  M.rosterClear();
  ok(M._classRows("x", sk).every(function (r) { return r.demo; }), "Р1-В4: без файлове – обратно към демото");
  ok(x.ctx.localStorage._data && !Object.keys(x.ctx.localStorage._data).some(function (k) { return /roster|ucheni/i.test(k); }), "Р1-В4: файловете не се пазят в localStorage");
})();

// ---- Рояк 2, T05-1: изпит с „Не знам“ и повторно решаване с ключа не дават ✦ ----
(function () {
  console.log("Рояк 2: изпити и ✦");
  var x = makeCtx(fakeStorage(false)), K = x.K, Ex = x.E;
  var exq = function (p, a) { return { type: "choice", prompt: p, choices: ["А", "Б", "В"], answer: a, hints: ["п1", "п2"], explanation: "е" }; };
  function paper(id) {
    K.registerExamPaper({ id: id, exam: "nvo7", subject: "math", grade: 7, year: 2026, session: "юни", title: "НВО 7 " + id,
      url: "https://www.mon.bg/x.pdf", source: { publisher: "МОН", title: "Тест", url: "https://www.mon.bg/x.pdf", page: null }, verified: false,
      tasks: [{ n: "1", skill: "math.a.one", points: 2, exercise: exq(id + " И1", 0) }, { n: "2", skill: null, points: 1, exercise: exq(id + " И2", 1) },
        { n: "3", skill: "math.a.two", exercise: exq(id + " И3", 2) }] });
  }
  paper("paper.nvo7.math.2025"); paper("paper.nvo7.math.2024");
  Ex.init();
  ["data/rewards.js", "js/game.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), x.ctx, { filename: f }); });
  var G = K.game; G.config({ autoToast: false });
  function run(id, mode) {
    var s = Ex.startExam(id);
    while (s.index < s.items.length) {
      var e = s.items[s.index].exercise, m = mode(s.index);
      Ex.submitAnswer(s, m === "empty" ? "" : m ? e.answer : (e.answer + 1) % 3, { timeMs: 3000 });
    }
    return Ex.finishSession(s);
  }
  var a = run("paper.nvo7.math.2025", function () { return "empty"; });
  ok(a.game && a.game.success === 0 && a.game.reason === "not-tried", "T05-1: само „Не знам“ → 0 ✦");
  ok(G.state().exams === 0 && G.state().unlocked.indexOf("a.exam-1") < 0, "T05-1: без „Истински изпит“ при празен изпит");
  var t0 = G.state().tasks, s0 = G.state().success;
  var b = run("paper.nvo7.math.2025", function () { return true; });
  ok(b.repeat === true && G.state().success === s0 && G.state().tasks === t0, "T05-1: повторно решаване с видян ключ → 0 ✦ и 0 задачи за наградата");
  ok(G.state().unlocked.indexOf("a.exam-half") < 0 && G.state().unlocked.indexOf("a.exam-1") < 0, "T05-1: без постижения от наизустен ключ");
  var c = run("paper.nvo7.math.2024", function (i) { return i < 2; });
  ok(c.repeat === false && c.game && c.game.success === 10 + 2 * 2, "T05-1: първо истинско решаване → 10 + 2 ✦ на вярна задача");
  ok(G.state().unlocked.indexOf("a.exam-1") >= 0 && G.state().unlocked.indexOf("a.exam-half") >= 0, "T05-1: постижения при първото решаване");
  var s1 = G.state().success, t1 = G.state().tasks;
  run("paper.nvo7.math.2024", function () { return true; });
  ok(G.state().success === s1 && G.state().tasks === t1, "T05-1: подобрен резултат при повторение не дава ✦");
  // Започнат и изоставен изпит също е „видян“.
  paper("paper.nvo7.math.2023"); Ex._reload();
  var d = Ex.startExam("paper.nvo7.math.2023"); Ex.submitAnswer(d, "", { timeMs: 3000 });
  ok(Ex.startExam("paper.nvo7.math.2023").repeat === true, "T05-1: изоставен изпит след първия отговор е „видян“");
  ok(JSON.parse(Ex.exportProgress()).examsSeen.indexOf("paper.nvo7.math.2023") >= 0, "T05-1: examsSeen е в износа");
})();

// ---- Рояк 2: формули, закръгляне, недоказани нива, ✦ за празен тест, профили в таблото ----
(function () {
  console.log("Рояк 2: формули, закръгляне, недоказани нива");
  var x = makeCtx(fakeStorage(false)), K = x.K, Ex = x.E;
  Ex.init();
  var f = { type: "text", prompt: "Напиши формулата на сярната киселина.", answer: ["H2SO4"] };
  ["Н2SO4", "H₂SO₄", "H2 SO4", "Н₂ЅO₄".replace("Ѕ", "S")].forEach(function (u) { ok(Ex.checkAnswer(f, u).correct, "T08-2: формула „" + u + "“ се приема"); });
  ok(!Ex.checkAnswer(f, "H2SO3").correct && !Ex.checkAnswer({ type: "text", prompt: "Дума?", answer: ["сок"] }, "sok").correct, "T08-2: грешна формула и дума на латиница не се приемат");
  var r = { type: "number", prompt: "Жицата има 8 Ом и я режем на 3 части. Колко Ом е всяка?", answer: 8 / 3, tolerance: 0.001 };
  ok(Ex.checkAnswer(r, "2,67").correct && Ex.checkAnswer(r, "2.667").correct, "T08-7: закръглено до стотните се приема");
  ok(!Ex.checkAnswer(r, "2,66").correct && !Ex.checkAnswer(r, "2,7").correct && !Ex.checkAnswer({ type: "number", prompt: "x", answer: 2.5 }, "2,51").correct, "T08-7: грешно закръглено или „кръгъл“ отговор не се приема");
  ok(!Ex.checkAnswer({ type: "number", prompt: "Закръгли до хилядните.", answer: 8 / 3, tolerance: 0.0005 }, "2,67").correct, "T08-7: когато условието казва как, правилото не се пипа");
  // T05-3: ниво с опити, но без история / без верни
  ok(Ex.isUnbacked({ level: 4, attempts: 12, correct: 12, history: [] }) && Ex.isUnbacked({ level: 3, attempts: 5, correct: 0, history: [{ correct: false }] }) &&
    Ex.isUnbacked({ level: 3, attempts: 2, correct: 5, history: [{ correct: true }] }), "T05-3: подправени нива се разпознават");
  ok(!Ex.isUnbacked({ level: 3, attempts: 2, correct: 2, history: [{ correct: true }, { correct: true }] }) && !Ex.isUnbacked({ level: 2, inferred: true }) && !Ex.isUnbacked({ level: 1 }), "T05-3: истинските нива не се отбелязват");
  answerAll(Ex, Ex.startPractice("math.a.one", 6), "right");
  var j = JSON.parse(Ex.exportProgress()); j.skills["math.a.two"] = { level: 4, attempts: 12, correct: 12, history: [] };
  eq(Ex.checkProgressFile(j).unbacked, 1, "T05-3: checkProgressFile брои празната история");
  // ✦ за тест за напредъка само с грешни/празни отговори
  ["data/rewards.js", "js/game.js"].forEach(function (fl) { vm.runInContext(fs.readFileSync(path.join(ROOT, fl), "utf8"), x.ctx, { filename: fl }); });
  K.game.config({ autoToast: false });
  var c1 = Ex.startCheckup({ n: 10, branches: ["subj.math", "subj.physics"] }, { seed: 3 });
  var rc = answerAll(Ex, c1, "wrong");
  ok(rc.game && rc.game.success === 0, "молба Б: тест за напредъка с 0 верни не дава ✦");
  // T07-1: профилите на устройството
  var p2 = Ex.addProfile("Профил 2");
  ok(JSON.parse(Ex.exportProfile("p1")).skills["math.a.one"].attempts > 0 && Object.keys(JSON.parse(Ex.exportProfile(p2)).skills).length === 0 && Ex.exportProfile("p9") === null, "T07-1: напредъкът на всеки профил за таблото");
})();

// ---- Рояк 2, T04-2: съветите след грешен отговор пасват на задачата ----
(function () {
  console.log("Рояк 2: съвети на совата");
  var x = makeCtx(fakeStorage(false)); x.E.init();
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.K.mentor;
  function msgs(p, a, u) { var r = []; for (var i = 0; i < 4; i++) r.push(M.onWrongAnswer({ type: "number", prompt: p, answer: a }, u, 1, { subject: "math" }).message); return r.join(" "); }
  var m1 = msgs("Пресметни: (−15) : 3 − 1", -6, "6");
  ok(/знак/.test(m1) && !/нагоре или надолу/.test(m1), "T04-2: грешка в знака → „провери знака“");
  var m2 = msgs("Пресметни: (−12) : 3 − (−5)", 1, "-9");
  ok(!/ключовите думи|заместиш/.test(m2), "T04-2: израз без неизвестно – без „ключови думи“ и „замести“");
  var m3 = msgs("Реши уравнението: x + 18 = 2x + 21", -3, "100");
  ok(!/по-близо/.test(m3) && /x|знака/.test(m3), "T04-2: уравнение – съвет за уравнението, без „по-близо“");
})();

// ---- Рояк 2: T05-4, T01-3, T05-6, T07-6, T03-4, T03-6, T01-5, T10-2 ----
(function () {
  console.log("Рояк 2: показан отговор, подточки, таван, съвети за малките");
  var x = makeCtx(fakeStorage(false)), K = x.K, Ex = x.E; Ex.init();
  ["data/rewards.js", "js/game.js"].forEach(function (fl) { vm.runInContext(fs.readFileSync(path.join(ROOT, fl), "utf8"), x.ctx, { filename: fl }); });
  K.game.config({ autoToast: false });
  // T05-6: таван по подразбиране
  eq(K.game.state().dailyCap, 200, "T05-6: дневният таван по подразбиране е 200");
  // T05-4: грешен отговор → task-revealed; после същата задача не дава ✦
  var seen = [], orig = K.game.onEvent;
  K.game.onEvent = function (t, d) { seen.push({ t: t, d: d }); return orig(t, d); };
  var ses = Ex.startPractice("math.a.one", 3, { seed: 5 }), it = ses.items[ses.index].exercise;
  Ex.submitAnswer(ses, (it.answer + 1) % 3);
  var rv = seen.filter(function (e) { return e.t === "task-revealed"; })[0];
  ok(rv && rv.d.skillId === "math.a.one" && typeof rv.d.key === "string" && rv.d.key.length > 0, "T05-4: грешен отговор праща task-revealed с ключ");
  var again = orig("task-correct", { skillId: "math.a.one", key: rv ? rv.d.key : "x" });
  ok(again.success === 0 && again.reason === "repeat", "T05-4: после вярно решение на показаната задача не дава ✦");
  K.game.onEvent = orig;
  // T01-3: липсващи подточки с буква
  K.registerExamPaper({ id: "paper.t.gaps", exam: "nvo4", subject: "math", grade: 4, year: 2026, title: "Т", verified: false,
    source: { publisher: "МОН", title: "Т" }, tasks: ["1", "2", "4", "5Б", "6А", "6Б"].map(function (n) {
      return { n: n, points: 1, exercise: { type: "choice", prompt: "Задача " + n, choices: ["А", "Б", "В"], answer: 1, hints: ["п1", "п2"], explanation: "о" } }; }) });
  var gp = Ex.examPapers().filter(function (p) { return p.id === "paper.t.gaps"; })[0];
  eq(JSON.stringify(gp && gp.missing), JSON.stringify([3, "5А"]), "T01-3: липсват 3 и 5А");
  eq(gp && gp.numberCount, 5, "T04-5: 6А и 6Б са една задача – 5 задачи по номер");
  // Менторът
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = K.mentor;
  K.registerUnits([{ id: "math.g2u", subject: "math", title: "2 кл.", grade: 2, order: 9 }]);
  K.registerSkills([{ id: "math.g2u.dm", subject: "math", unitId: "math.g2u", grade: 2, title: "Дециметър", prereqs: [],
    exercises: [{ type: "number", prompt: "Колко сантиметра са 6 дм и 4 см?", answer: 64, unit: "см", hints: ["п"], explanation: "о" },
      { type: "number", prompt: "Колко единици има в числото 44?", answer: 4, hints: ["п"], explanation: "о" },
      { type: "number", prompt: "Колко е половината от 5?", answer: 2.5, hints: ["п"], explanation: "о" }] }]);
  var exs = K.content.skills.filter(function (q) { return q.id === "math.g2u.dm"; })[0].exercises;
  var w1 = M.onWrongAnswer(exs[0], "64 дм", 1, "math.g2u.dm");
  ok(w1.kind === "wrong-unit" && /мерната единица/.test(w1.message), "T03-6: „64 дм“ при см → съвет за мярката и във 2. клас");
  var allClose = [];
  for (var i = 0; i < 6; i++) allClose.push(M.onWrongAnswer(exs[1], "5", 1, "math.g2u.dm").message);
  ok(allClose.every(function (m) { return /^Много близо си! п/.test(m) && !/закръгл|последните две/.test(m); }), "T03-4, М-28: „близо“ → подсказката на самата задача");
  ok(/Много близо си! Преброй/.test(M.onWrongAnswer({ type: "number", prompt: "Колко колела има колата?", answer: 4, hints: ["Отговорът е 4"], explanation: "о" }, "5", 1, "math.g2u.dm").message), "М-28: ако подсказката издава отговора – прост съвет");
  // T07-6: скобата за дроб – само ако отговорът не е цял
  var f1 = M.onWrongAnswer(exs[1], "abc", 1, "math.g2u.dm").message, f2 = M.onWrongAnswer(exs[2], "abc", 1, "math.g2u.dm").message;
  ok(!/за дроб/.test(f1) && /за дроб/.test(f2), "T07-6: „за дроб“ само при дробен отговор");
})();

// ---- T04-6: клонче без клас – първо основните умения ----
(function () {
  var x = makeCtx(fakeStorage(false)), K = x.K;
  function six(p) { var a = []; for (var i = 0; i < 6; i++) a.push({ type: "choice", prompt: p + " " + i, choices: ["А", "Б", "В"], answer: i % 3, hints: ["п1", "п2"], explanation: "о" }); return a; }
  K.registerUnits([{ id: "math.q", subject: "math", title: "Q", grade: 5, order: 7 }]);
  K.registerSkills([
    { id: "math.q.side", subject: "math", unitId: "math.q", grade: 5, title: "Странично", prereqs: [], exercises: six("side") },
    { id: "math.q.base", subject: "math", unitId: "math.q", grade: 5, title: "Основа", prereqs: [], exercises: six("base") },
    { id: "math.q.top", subject: "math", unitId: "math.q", grade: 5, title: "Връх", prereqs: ["math.q.base"], exercises: six("top") },
    { id: "math.q.top2", subject: "math", unitId: "math.q", grade: 5, title: "Връх 2", prereqs: ["math.q.base"], exercises: six("top2") }]);
  K.registerBranch({ id: "exam.q", kind: "exam", title: "Q", summary: "с", skills: ["math.q.side", "math.q.base", "math.q.top", "math.q.top2"] });
  x.E.init();
  eq(x.E.branchNext("exam.q", 2).map(function (r) { return r.skillId; }).join(","), "math.q.base,math.q.side", "T04-6: първо умението, на което стъпват другите");
})();

// ---- T10-2 (ниски): още начини да се каже името ----
(function () {
  var ctx = { console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/tutor.js"), "utf8"), ctx, { filename: "js/tutor.js" });
  var T = ctx.KOREN.tutor;
  ok(T.scrub("Моят приятел се казва Петър").text.indexOf("Петър") < 0, "T10-2: „се казва Петър“ скрива името");
  ok(T.scrub("уча в 119 СОУ в София").text.indexOf("119") < 0, "T10-2: училището се скрива");
  ok(T.scrub("моят профил е @ivan_2012").text.indexOf("ivan_2012") < 0, "T10-2: @профил се скрива");
  eq(T.scrub("Колко е 2 + 2?").text, "Колко е 2 + 2?", "T10-2: обикновен въпрос остава същият");
})();

// ---- v0.6.13: седмично резюме за родителя ----
(function () {
  console.log("v0.6.13: седмично резюме");
  var x = makeCtx(fakeStorage(false)), E = x.E, c = Date.UTC(2026, 11, 2, 10, 0, 0);
  E._setNow(function () { return c; });
  E.init();
  var w0 = E.weekSummary();
  ok(w0.attempts === 0 && w0.ups.length === 0 && w0.days.length === 7, "празна седмица: 0 задачи, 7 дни");
  answerAll(E, E.startPractice("math.a.one", 6), "right");
  answerAll(E, E.startPractice("math.a.solo", 6), function (i) { return i < 2; });
  var w = E.weekSummary();
  ok(w.attempts === 12 && w.correct === 8 && w.activeDays === 1, "числата на седмицата: 12 задачи, 8 верни, 1 ден");
  ok(w.ups.some(function (u) { return u.skillId === "math.a.one" && u.to >= 2; }), "новото ниво е в резюмето");
  ok(w.struggle.some(function (u) { return u.skillId === "math.a.solo"; }), "умение с много грешки е в „Още се уча“");
  ok(w.subjects.length === 1 && w.subjects[0].subject === "math" && w.subjects[0].attempts === 12, "по предмети");
  ok(w.days[6].attempts === 12 && w.days[0].attempts === 0, "последният ден е днес");
  c += 8 * DAY;
  var w2 = E.weekSummary();
  ok(w2.attempts === 0 && w2.ups.length === 0 && w2.prev.attempts === 12, "след седмица: старото е в „Миналата седмица“");
  var saved = JSON.parse(E.exportProgress());
  ok(Array.isArray(saved.ups) && saved.ups.length >= 1, "новите нива се пазят (ups)");
})();

// ---- v0.6.15, Г-06: смесени числа ----
(function () {
  console.log("v0.6.15: смесени числа, нива без налучкване, изпити");
  var E = makeCtx(fakeStorage(false)).E, near = function (a, b) { return Math.abs(a - b) < 1e-9; };
  ok(near(E.parseNumber("1 2/3"), 5 / 3) && near(E.parseNumber("-1 4/5"), -1.8) && near(E.parseNumber("−1 1/2"), -1.5) && near(E.parseNumber(" 2  1 / 4 "), 2.25), "Г-06: „1 2/3“ = 5/3, „−1 4/5“ = −1,8");
  ok(near(E.parseNumber("12/3"), 4) && near(E.parseNumber("1 200"), 1200) && near(E.parseNumber("12 000/3"), 4000), "Г-06: обикновена дроб и интервал за хиляди – както преди");
  var n = { type: "number", prompt: "Реши 3x² − 8x + 5 = 0.", answer: 5 / 3, tolerance: 0.01, hints: ["а", "б"], explanation: "е" };
  ok(E.checkAnswer(n, "1 2/3").correct, "Г-06: „1 2/3“ е вярно за 5/3");
  ok(!E.checkAnswer({ type: "number", prompt: "П", answer: 4, hints: ["а", "б"], explanation: "е" }, "1 2/3").correct, "Г-06: „1 2/3“ не е 4");
  ok(E.checkAnswer({ type: "number", prompt: "П", answer: 1.5, unit: "м", hints: ["а", "б"], explanation: "е" }, "1 1/2 м").correct, "Г-06: „1 1/2 м“ с единица");
  var t = { type: "text", prompt: "Събери 2/3 + 1.", answer: ["5/3"], hints: ["а", "б"], explanation: "е" };
  ok(E.checkAnswer(t, "1 2/3").correct && !E.checkAnswer(t, "1 1/3").correct, "Г-06: смесено число в текстов отговор");
  ok(!E.checkAnswer({ type: "text", prompt: "Запиши 1 2/3 като неправилна дроб.", answer: ["5/3"], hints: ["а", "б"], explanation: "е" }, "1 2/3").correct, "Г-06: когато се иска друг запис, смесеното число не минава");
})();

// ---- v0.6.15, Г-03: налучкването не дава „Владее“ и „Усвоено“ ----
(function () {
  var c = Date.UTC(2026, 11, 14, 10, 0, 0), x = makeCtx(fakeStorage(false)), K = x.K, E = x.E;
  E._setNow(function () { return c; });
  function many(sub, n) {
    K.registerSubject({ id: sub, name: sub, color: "#2E7D32", icon: "x" });
    K.registerUnits([{ id: sub + ".u", subject: sub, title: "У", grade: 7, order: 1 }]);
    var sk = [];
    for (var i = 0; i < n; i++) {
      var a = [];
      for (var j = 0; j < 8; j++) a.push({ type: "choice", prompt: sub + i + " в" + j, choices: ["а" + j, "б" + j, "в" + j, "г" + j], answer: j % 4, hints: ["п1", "п2"], explanation: "е" });
      sk.push({ id: sub + ".u.s" + i, subject: sub, unitId: sub + ".u", grade: 7, title: "С" + i, summary: "с", prereqs: [], exercises: a, lesson: [{ type: "text", html: "<p>у</p>" }] });
    }
    K.registerSkills(sk);
  }
  many("history", 50);
  E.init();
  ["data/rewards.js", "js/game.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), x.ctx, { filename: f }); });
  K.game.config({ autoToast: false }); K.game._setNow(function () { return c; });
  function ck(mode, seed) { return answerAll(E, E.startCheckup({ n: 50, branches: ["subj.history"] }, { seed: seed }), mode); }
  function top() { var m = [0, 0, 0, 0, 0]; for (var i = 0; i < 50; i++) m[E.getSkillState("history.u.s" + i).level]++; return m; }
  // „Чисто налучкване“: 1 от 4 верни, три теста подред в един ден.
  for (var k = 0; k < 3; k++) { var q = k; ck(function (i) { return (i + q) % 4 === 0; }, 100 + k); }
  eq([top()[2], top()[3], top()[4]], [0, 0, 0], "Г-03: 3 теста с налучкване (25 %) не вдигат нито едно ниво");
  ok(E.checkupLast().low === true && E.checkupLast().up === 0, "Г-03: резултатът казва „под 40 %“");
  eq(K.game.state().success, 0, "Г-03: налучкването не носи ✦");
  // Късметлия: всичко вярно три пъти в един ден → най-много „Запознат“ (задачи с избор).
  var r1 = ck("right", 201); ck("right", 202); var r3 = ck("right", 203);
  eq([top()[2], top()[3], top()[4]], [50, 0, 0], "Г-03: в един ден тестът с избор вдига най-много до „Запознат“");
  ok(r1.up === 50 && r3.up === 0 && r3.held === 50, "Г-03: held брои верните, които чакат доказателство");
  ok(K.game.state().success > 0, "Г-03: при добър резултат ✦ идват накрая");
  ok(E.weekSummary().ups.length === 50, "новите нива от теста за напредъка са в „Моята седмица“");
  // Друг ден: верен отговор пак → „Владее“; още един ден → „Усвоено“.
  c += DAY; ck("right", 204); eq(top()[3], 50, "Г-03: верен отговор и в друг ден доказва „Владее“");
  // Предизвикателство: по 1 задача на умение – същото правило.
  var y = makeCtx(fakeStorage(false)); y.E.init(); y.E._setNow(function () { return c; });
  answerAll(y.E, y.E.startCourseChallenge("math", { seed: 1 }), "right"); answerAll(y.E, y.E.startCourseChallenge("math", { seed: 2 }), "right");
  var ls = ["math.a.one", "math.a.two", "math.a.solo"].map(function (id) { return y.E.getSkillState(id).level; });
  eq(ls, [2, 2, 2], "Г-03: две предизвикателства в един ден не доказват умение с по една задача с избор");
  // Отворен отговор доказва веднага.
  var z = makeCtx(fakeStorage(false)), ex6 = []; for (var i = 0; i < 6; i++) ex6.push({ type: "number", prompt: "Колко е " + i + " + 40?", answer: i + 40, hints: ["а", "б"], explanation: "е" });
  z.K.registerSkills([{ id: "math.a.open", subject: "math", unitId: "math.a", grade: 5, title: "О", summary: "с", prereqs: [], exercises: ex6 }]);
  z.K.registerBranch({ id: "pkg.open", kind: "package", title: "О", summary: "с", skills: ["math.a.open"] });
  z.E.init(); z.E._setNow(function () { return c; });
  answerAll(z.E, z.E.startCheckup({ n: 1, branches: ["pkg.open"] }, { seed: 1 }), "right"); answerAll(z.E, z.E.startCheckup({ n: 1, branches: ["pkg.open"] }, { seed: 2 }), "right");
  eq(z.E.getSkillState("math.a.open").level, 3, "Г-03: отворен отговор доказва и в същия ден");
})();

// ---- v0.6.15, Г-15, М-04, М-05: съвети и хиляди ----
(function () {
  var x = makeCtx(fakeStorage(false)), K = x.K, E = x.E; E.init();
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  K.registerUnits([{ id: "math.u1", subject: "math", title: "1", grade: 1, order: 9 }, { id: "math.u8", subject: "math", title: "8", grade: 8, order: 9 }]);
  function sk(id, u, g, ex) { return { id: id, subject: "math", unitId: u, grade: g, title: id, prereqs: [], exercises: [ex] }; }
  var a = { type: "number", prompt: "Кое число е след 2?", answer: 3, hints: ["Брои: 1, 2, …"], explanation: "3" };
  var d = { type: "number", prompt: "Намери дискриминантата на 2x² + 13x − 45 = 0.", answer: 529, hints: ["D = b² − 4ac. Колко са a, b и c?", "169 + 360"], explanation: "D" };
  K.registerSkills([sk("math.y.a", "math.u1", 1, a), sk("math.y.d", "math.u8", 8, d)]);
  function many(ex, u, n, id, o) { var r = []; for (var i = 0; i < 8; i++) r.push(K.mentor.onWrongAnswer(ex, u, n, id, o).message); return r; }
  ok(many(a, "-3", 1, "math.y.a").every(function (m) { return /няма минус/.test(m) && !/умножаваш|отрицател/.test(m); }), "М-04: в 1. клас няма съвет за отрицателни числа");
  ok(many(d, "77", 1, "math.y.d").every(function (m) { return m.indexOf("D = b² − 4ac") >= 0; }), "Г-15: вместо общ съвет – подсказката на задачата");
  ok(many(d, "77", 1, "math.y.d", { hintsShown: 1 }).every(function (m) { return m.indexOf("169 + 360") >= 0; }), "Г-15: вече показаната подсказка не се повтаря");
  function r(ans, u) { var c = E.checkAnswer({ type: "number", prompt: "Колко грама са 2 кг?", answer: ans }, u); return c.correct ? "вярно" : c.invalid ? "бележка" : "грешно"; }
  eq([r(2000, "2.000"), r(23105, "23,105"), r(2000, "2 000"), r(2000, "3.000"), r(3, "2.667"), r(2.5, "2.500")], ["бележка", "бележка", "вярно", "бележка", "грешно", "вярно"], "М-05: точка или запетая в хилядите е бележка, а не опит");
  // ---- v0.7.0: „0.5“ при дроб; искана десетична дроб; единици с думи ----
  function q(ex, u) { var c = E.checkAnswer(ex, u); return c.correct ? "вярно" : c.needDecimal ? "десетична" : c.invalid ? "бележка" : "грешно"; }
  var fr = { type: "text", prompt: "Каква част е оцветена?", answer: ["1/2", "0,5"] };
  eq([q(fr, "0.5"), q(fr, "0,5"), q(fr, "2/4"), q(fr, "0.6"), q({ type: "text", prompt: "Коя част?", answer: ["1/3"] }, "0.3")], ["вярно", "вярно", "вярно", "грешно", "грешно"], "v0.7.0: точка вместо запетая в отговор дроб");
  eq([q(fr, "1:2"), E.checkAnswer(fr, "1:2").needSlash, q({ type: "text", prompt: "Отношението?", answer: ["2:3"] }, "3:2")], ["бележка", true, "грешно"], "v0.7.0: дроб с две точки е бележка");
  function tx(p, a, u) { return q({ type: "text", prompt: p, answer: a }, u); }
  eq([tx("Колко запетаи трябват?", ["2", "две"], "2 запетаи"), tx("Колко запетаи трябват?", ["2", "две"], "3 запетаи"), tx("Докога е Възраждането?", ["1878"], "1878 г."),
    tx("Кой принцип въвежда Монтескьо? Колко са?", ["3", "три"], "три власти"), tx("Скорост на светлината?", ["300000 km/s"], "300 000 km/s"),
    tx("Напиши формулата на магнезиев хлорид.", ["MgCl2"], "mgcl2"), tx("Напиши формулата на магнезиев хлорид.", ["MgCl2"], "MgCl₂"),
    tx("Подреди от най-малката към най-голямата.", ["1/4, 1/3, 1/2"], "1/4 < 1/3 < 1/2"), tx("Подреди от най-малката към най-голямата.", ["1/4, 1/3, 1/2"], "1/4 > 1/3 > 1/2"),
    tx("Как се казва синът на дядо Либен?", ["Павлин"], "Павлина"), tx("Как се казва синът на дядо Либен?", ["Павлин"], "Павлин")],
    ["вярно", "грешно", "вярно", "бележка", "вярно", "бележка", "вярно", "вярно", "грешно", "грешно", "вярно"], "v0.7.0: число с дума, формула с малки букви, подреждане");
  eq([tx("Напиши формулата на магнезиев хлорид.", ["MgCl2", "MgСl2"], "mgcl2"), tx("Кой е първият български космонавт? (фамилия)", ["Иванов"], "Иванова"), tx("Кой е първият български космонавт? (фамилия)", ["Иванов"], "иванов"),
    tx("През коя година се обединява Германия?", ["1990"], "1990г."), tx("Каква е температурата на кипене на водата? Напиши числото.", ["100", "100 °C"], "100 C"), tx("Каква е температурата на кипене на водата? Напиши числото.", ["100", "100 °C"], "100°"),
    tx("На колко власти се дели държавната власт?", ["три", "3"], "3 държави"), tx("На колко власти се дели държавната власт?", ["три", "3"], "3 власти"), tx("На колко власти се дели държавната власт?", ["три", "3"], "4 власти")],
    ["бележка", "грешно", "вярно", "вярно", "вярно", "вярно", "бележка", "вярно", "грешно"], "v0.7.0: повторна проверка на записите");
  var cx = { type: "number", prompt: "Температура?", answer: -5, unit: "°C" }, ms = { type: "number", prompt: "Скорост?", answer: 20, unit: "m/s" };
  eq([q(cx, "-5 C"), q(cx, "-5 градуса Целзий"), q(cx, "5 C"), q(ms, "20 метра в секунда"), q(ms, "20 км/ч")], ["вярно", "вярно", "грешно", "вярно", "грешно"], "v0.7.0: °C и m/s с думи");
  var h2 = { type: "number", prompt: "Реши x + 2 = 4,5.", answer: 2.5 };
  eq([q(h2, "х = 2,5"), q(h2, "2½"), q(h2, "2,5."), q(h2, "(2,5)"), q(h2, "(-2,5)"), q(h2, "2,4.")], ["вярно", "вярно", "вярно", "вярно", "грешно", "грешно"], "v0.7.0: кирилско х, ½, точка накрая и скоби");
  var xe = { type: "number", prompt: "Реши x + 2 = −4. Колко е x?", answer: -6 };
  eq([q(xe, "x = -6"), q(xe, "минус 6"), q(xe, "—6"), q(xe, "x=6"), q(xe, "k = -6"), q(xe, "-6")], ["вярно", "вярно", "вярно", "грешно", "бележка", "вярно"], "v0.7.0: „x = …“, „минус …“ и дълго тире");
  var de = { type: "number", prompt: "Запиши оцветената част с <b>десетична</b> дроб.", answer: 0.6 };
  eq([q(de, "3/5"), q(de, "0.6"), q(de, "0,5"), q({ type: "number", prompt: "Запиши 3/5 като десетична дроб.", answer: 0.6 }, "3/5"), q({ type: "number", prompt: "Колко е 3 : 5?", answer: 0.6 }, "3/5")], ["десетична", "вярно", "грешно", "десетична", "вярно"], "v0.7.0: искана десетична дроб");
  eq([q({ type: "number", prompt: "Скорост?", answer: 20, unit: "km/h" }, "20 км в час"), q({ type: "number", prompt: "Дял?", answer: 24, unit: "%" }, "24 на сто"), q({ type: "number", prompt: "Скорост?", answer: 20, unit: "km/h" }, "20 м в час")], ["вярно", "вярно", "грешно"], "v0.7.0: единици с думи");
})();

// ---- v0.6.15, Г-01, Г-02, Г-07: недовършен изпит и преглед на грешките ----
(function () {
  var store = fakeStorage(false), c = Date.UTC(2026, 11, 14, 10, 0, 0);
  function boot() {
    var x = makeCtx(store), exq = function (p, a) { return { type: "choice", prompt: p, choices: ["А", "Б", "В"], answer: a, hints: ["п1", "п2"], explanation: "е" }; };
    ["paper.nvo7.math.2025", "paper.nvo7.math.2024"].forEach(function (id) {
      x.K.registerExamPaper({ id: id, exam: "nvo7", subject: "math", grade: 7, year: +id.slice(-4), session: "юни", title: id, url: "https://www.mon.bg/x.pdf",
        source: { publisher: "МОН", title: "Т", url: "https://www.mon.bg/x.pdf", page: null }, verified: true, officialMaxPoints: 100, omitted: [["4–5", "draw", 96]], partMinutes: [90],
        tasks: [{ n: "1", skill: "math.a.one", points: 2, exercise: exq(id + "1", 0) }, { n: "2", skill: null, points: 1, exercise: exq(id + "2", 1) }, { n: "3", skill: "math.a.two", exercise: exq(id + "3", 2) }] });
    });
    x.E.init(); x.E._setNow(function () { return c; });
    return x.E;
  }
  var A = "paper.nvo7.math.2025", B = "paper.nvo7.math.2024", E = boot();
  var s = E.startExam(A); E.keepSession(s, { kind: "exam", route: "#/exam/a/go", arg: A });
  E.submitAnswer(s, 0, { timeMs: 3000 }); E.submitAnswer(s, 0, { timeMs: 4000 });
  // Друго упражнение и друг изпит междувременно
  var p = E.startPractice("math.a.solo", 6); E.keepSession(p, { kind: "practice", route: "#/practice/x" }); answerAll(E, p, "right");
  var sb = E.startExam(B); E.submitAnswer(sb, 0, { timeMs: 3000 });
  c += 3 * DAY; E = boot();
  eq([E.examOpen(A).done, E.examOpen(A).total, E.examOpen(B).done], [2, 3, 1], "Г-01: недовършените изпити оцеляват след упражнение, друг изпит и 3 дни");
  eq(E.examOpen().map(function (o) { return o.paperId; }).length, 2, "Г-02: списък на недовършените изпити");
  ok(E.examPaper(A).open && E.examPaper(A).open.done === 2, "Г-02: изпитът казва, че е започнат");
  var r = E.resumeExam(A);
  eq([r.index, r.answers.map(function (a) { return a.correct; }), r.repeat], [2, [true, false], false], "Г-01: продължава от третата задача с истинските отговори; още е „първо решаване“");
  E.submitAnswer(r, 2, { timeMs: 1000 });
  var f = E.finishSession(r);
  eq([f.correct, f.total, E.examOpen(A)], [2, 3, null], "Г-01: след края изпитът вече не е „недовършен“");
  E = boot();
  var L = E.examLast(A);
  eq([L.correct, L.tasks[1].correct, L.session.answers[1].userAnswer, L.mode, L.ms], [2, false, 0, "learn", 8000], "Г-07: последният опит с грешките се пази след презареждане");
  eq(E.examLast(B), null, "Г-07: без завършен опит няма преглед");
  // Режим „като на изпита“: чернова до предаването
  E.dropExam(B); eq(E.examOpen(B), null, "изпитът може да се започне отначало");
  var d = E.startExam(B, { mode: "real" }); E.saveExamDraft(d, { 0: 0, 2: 1 }, 2, 65000);
  E = boot(); var d2 = E.resumeExam(B);
  eq([d2.mode, d2.draft, d2.draftCur, d2.draftMs, d2.answers.length, E.examOpen(B).done], ["real", { 0: 0, 2: 1 }, 2, 65000, 0, 2], "Г-09: черновата се пази с времето; нищо не е оценено");
  // Повреден запис не чупи нищо
  var j = JSON.parse(E.exportProgress()); j.examsOpen["paper.x"] = { at: "x", a: 5 }; j.examsOpen["__proto__x"] = {}; j.exams[A].lastTry.a[0].u = { evil: 1 };
  ok(E.importProgress(JSON.stringify(j)) && !("paper.x" in JSON.parse(E.exportProgress()).examsOpen), "повреден запис на изпит се чисти");
  c += 31 * DAY; eq(E.examOpen(B), null, "след 30 дни недовършеният изпит не се предлага");
  var om = E.examPaper(A).omitted; eq([om[0].n, om[0].why, om[0].points], ["4–5", "draw", 96], "А-10: пропуснатите задачи идват с причината");
})();

// ---- v0.6.15, М-08: едно число за „дни поред“ ----
(function () {
  var c = Date.UTC(2026, 11, 14, 10, 0, 0), x = makeCtx(fakeStorage(false)), E = x.E;
  E.init(); E._setNow(function () { return c; });
  ["data/rewards.js", "js/game.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), x.ctx, { filename: f }); });
  x.K.game.config({ autoToast: false }); x.K.game._setNow(function () { return c; });
  answerAll(E, E.startPractice("math.a.one", 6), "right");
  c += 2 * DAY;
  eq([E.totals().streakDays, x.K.game.state().streak.days], [1, 1], "М-08: след един почивен ден поредицата е същата на началото и в Албума");
  answerAll(E, E.startPractice("math.a.solo", 6), "right");
  eq([E.totals().streakDays, x.K.game.state().streak.days], [2, 2], "М-08: и след новия ден с учене");
})();

// ---- v0.6.15, М-06 и У-08: приемане на текстови отговори ----
(function () {
  var E = makeCtx(fakeStorage(false)).E, T = function (p, a, x) { return Object.assign({ type: "text", prompt: p, answer: a }, x || {}); };
  function r(ex, u) { var c = E.checkAnswer(ex, u); return c.correct ? "вярно" : c.invalid ? (c.latin ? "латиница" : "невалидно") : "грешно"; }
  var k = T("С коя буква започва думата „котка“? Напиши я.", ["к"]);
  eq([r(k, "K"), r(k, "k"), r(k, "к"), r(k, "m"), r(k, "м")], ["вярно", "вярно", "вярно", "латиница", "грешно"], "М-06: K от латинската клавиатура се приема; друга латинска буква е бележка, не грешка");
  eq([r(T("Напиши с думи 12.", ["дванадесет"]), "двaнaдесет"), r(T("Напиши с думи 12.", ["дванадесет"]), "dvanadeset")], ["вярно", "латиница"], "М-06: смесени букви");
  eq([r(T("Формула на водата", ["H2O"]), "Н2О"), r(T("Как е „котка“ на английски?", ["cat"]), "dog"), r(T("Корените?", ["0 и 25"], { roots: [0, 25] }), "x=0, x=3")], ["вярно", "грешно", "грешно"], "М-06: формули, английски и корени не се пипат");
  eq([r(T("С главна буква", ["Рила"], { caseSensitive: true }), "рилa"), r(T("С главна буква", ["Рила"], { caseSensitive: true }), "Рилa")], ["грешно", "вярно"], "М-06: главната буква пак е важна");
  var v = T("Какъв е залогът на глагола „пише“? (една дума)", ["деятелен"]);
  eq([r(v, "деятелен залог"), r(v, "това е деятелен"), r(v, "страдателен залог"), r(v, "не е деятелен"), r(v, "деятелен пише")], ["вярно", "вярно", "грешно", "грешно", "грешно"], "У-08: дума от въпроса до верния отговор не е грешка");
  eq([r(T("Глаголът свършен или несвършен вид е?", ["свършен"]), "свършен вид"), r(T("Коя дума е глагол: момчето чете книга?", ["чете"]), "момчето чете")], ["грешно", "грешно"], "У-08: при „или“ и при изброяване правилото не важи");
})();

// ---- v0.6.15, А-03: единици с латиница в 5.–12. клас; в отговора се приемат и двата записа ----
(function () {
  var E = makeCtx(fakeStorage(false)).E;
  function r(unit, ans, u) { var c = E.checkAnswer({ type: "number", prompt: "Пресметни.", answer: ans, unit: unit }, u); return c.correct ? "вярно" : c.wrongUnit ? "единица" : "грешно"; }
  [["cm", "см"], ["m²", "м²"], ["m²", "кв. м"], ["kg", "кг"], ["km/h", "км/ч"], ["m/s²", "м/с²"], ["g/cm³", "г/см³"], ["kg/m³", "кг/м3"], ["N", "Н"], ["N/kg", "Н/кг"], ["J", "Дж"],
    ["C", "Кл"], ["C", "С"], ["C", "C"], ["N/C", "Н/Кл"], ["µC", "мкКл"], ["µC", "μC"], ["V", "В"], ["V/m", "В/м"], ["A", "А"], ["mA", "мА"], ["Ω", "Ом"], ["kΩ", "кОм"], ["T", "Тл"], ["T", "T"], ["W", "Вт"], ["kWh", "кВт.ч"],
    ["Pa", "Па"], ["kPa", "кПа"], ["K", "К"], ["Hz", "Хц"], ["MHz", "МХц"], ["mN", "мН"], ["ha", "ха"], ["l", "л"], ["kcal", "ккал"], ["души/km²", "души/км²"], ["g/mol", "г/мол"], ["km/s", "км/с"], ["h", "ч"], ["min", "мин"], ["s", "с"], ["t", "т"], ["t", "T"]
  ].forEach(function (p) { eq([r(p[0], 12, "12 " + p[0]), r(p[0], 12, "12 " + p[1]), r(p[1], 12, "12" + p[0])], ["вярно", "вярно", "вярно"], "А-03: „" + p[0] + "“ = „" + p[1] + "“"); });
  eq([r("C", 5, "5 с"), r("C", 5, "5 s"), r("s", 5, "5 C"), r("s", 5, "5 Кл"), r("T", 5, "5 kg"), r("m/s", 5, "5 km/h"), r("g/cm³", 5, "5 kg/m³"), r("N/C", 5, "5 N"), r("MJ", 5, "5 mJ"), r("mW", 5, "5 MW")],
    ["единица", "единица", "единица", "единица", "единица", "единица", "единица", "единица", "единица", "единица"], "А-03: кулон не е секунда, тесла не е килограм, MJ не е mJ");
  eq([r("C", 0.002, "2 mC"), r("N", 0.003, "3 mN"), r("J", 5000, "5 kJ"), r("m", 0.4, "40 см")], ["вярно", "вярно", "вярно", "вярно"], "А-03: кратните единици пак се приемат");
})();

// ---- v0.6.15, М-24: в едно упражнение няма две еднакви задачи с различен край ----
(function () {
  var x = makeCtx(fakeStorage(false)), E = x.E, sk = E.getSkills({}).filter(function (s) { return s.exercises && !s.planned; })[0];
  var keepE = sk.exercises, keepG = sk.generator;
  function t(p, a) { return { type: "text", prompt: p, answer: [a], hints: ["а", "б"], explanation: "в" }; }
  sk.generator = undefined;
  sk.exercises = [t("Гатанка: Ходи и носи къщата си. Какво е това?", "охлюв"), t("Гатанка: Ходи и носи къщата си.", "охлюв"), t("Гатанка: Пази къщата и лае.", "куче"), t("Гатанка: Дълги уши, скача.", "заек"), t("Гатанка: Лови мишки.", "котка")];
  var twin = 0, len = [];
  for (var i = 1; i <= 30; i++) { var it = E.startPractice(sk.id, 4, { seed: i }).items; len.push(it.length); if (it.filter(function (q) { return /Ходи и носи/.test(q.exercise.prompt); }).length > 1) twin++; }
  eq([twin, Math.min.apply(null, len)], [0, 4], "М-24: близнаци не излизат заедно, а упражнението не се скъсява");
  eq(E.startPractice(sk.id, 5, { seed: 1 }).items.length, 5, "М-24: ако други няма, близнакът пак се ползва");
  sk.exercises = keepE; sk.generator = keepG;
})();

// ---- v0.6.15, Г-05: след 0 верни менторът не праща единайсетокласник в 1. клас ----
(function () {
  var x = makeCtx(fakeStorage(false));
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.ctx.KOREN.mentor, E = x.E;
  var all = E.getSkills({}), a = all[0], b = all[1], say = function (g1, g2) {
    var ga = a.grade, gb = b.grade, gf = x.K.engine.gapFor;
    a.grade = g1; b.grade = g2; x.K.engine.gapFor = function () { return b.id; };
    var t = M.celebrate({ total: 7, correct: 0, changes: [] }, { kind: "practice", skillId: a.id, answers: [] });
    a.grade = ga; b.grade = gb; x.K.engine.gapFor = gf;
    return t.indexOf("„" + b.title + "“") >= 0 ? "тема" : /теста за ниво/.test(t) ? "тест" : t;
  };
  eq([say(11, 1), say(11, 9), say(5, 5)], ["тест", "тема", "тема"], "Г-05: без екрана менторът не назовава умение, което е над 2 класа назад");
  var t1 = M.celebrate({ total: 7, correct: 0, changes: [], nearGap: { id: b.id, test: false } }, { kind: "practice", skillId: a.id, answers: [] });
  ok(t1.indexOf("„" + b.title + "“") >= 0, "Г-05: менторът казва същата тема като бутона на екрана");
  var t2 = M.celebrate({ total: 7, correct: 0, changes: [], nearGap: { id: null, test: true } }, { kind: "practice", skillId: a.id, answers: [] });
  ok(/теста за ниво/.test(t2), "Г-05: ако пропускът е далеч, предлага тест за ниво");
})();

// ---- v0.6.16, А-23: неуспешното изтриване от „Клас онлайн“ не се губи и не се премълчава ----
later.push(function () {
  console.log("v0.6.16: изтриване от класа");
  var st = fakeStorage(false), mode = "net", calls = [];
  Object.defineProperty(st, "length", { get: function () { return Object.keys(st._data).length; } });
  st.key = function (i) { return Object.keys(st._data)[i]; };
  var x = makeCtx(st), ctx = x.ctx, EXP = Math.floor(Date.now() / 1000) + 9e6, KEY = "koren.class.pending-delete";
  ctx.setTimeout = setTimeout; ctx.clearTimeout = clearTimeout;
  ctx.fetch = function (url, o) {
    var b = JSON.parse(o.body); calls.push(b.action + ":" + (b.token || b.code || ""));
    if (mode === "net") return Promise.reject(new Error("няма мрежа"));
    var j = b.action === "join" ? { status: 200, data: { label: "5. а", grade: 5, number: 7, expires: EXP, token: "S-nov", "new": true } } :
      b.action === "deleteProgress" && mode !== "ok" ? { status: +mode, data: { error: "Грешка." } } : { status: 200, data: {} };
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve(j); } });
  };
  x.K.config = { classServer: "https://script.google.com/macros/s/AAAAAAAAAAAAAAAAAAAAAAAA/exec" };
  ["js/classroom.js", "js/mentor.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var C = x.K.classroom, M = x.K.mentor;
  function link(tok) { st.setItem("koren.class.student.p1", JSON.stringify({ code: "ABC234", label: "5. а", grade: 5, number: 7, expires: EXP, token: tok })); }
  function pend() { return (JSON.parse(st.getItem(KEY) || "[]")).map(function (p) { return p.token; }); }
  x.E.init(); link("S-star");
  var r = M.deleteMyData();
  return r.cls.then(function (c) {
    ok(c.ok === false && r.ok, "А-23: без мрежа изтриването от класа не е „успешно“");
    eq([pend(), st.getItem("koren.class.student.p1"), C.pendingDeletes()[0].number, "token" in C.pendingDeletes()[0]], [["S-star"], null, 7, false], "А-23: искането остава и след изтриване на всичко друго");
    mode = "500";
    return C.flushDeletes();
  }).then(function (f) {
    eq([f.ok, f.left, pend()], [false, 1, ["S-star"]], "А-23: при грешка 500 искането остава");
    mode = "ok"; calls = [];
    return C.flushDeletes();
  }).then(function (f) {
    eq([f.ok, calls, st.getItem(KEY)], [true, ["deleteProgress:S-star"], null], "А-23: след връзка се трие със същия знак и искането отпада");
    mode = "401"; link("S-dva");
    return C.deleteRemote();
  }).then(function (d) {
    eq([d.ok, st.getItem(KEY)], [true, null], "А-23: 401 значи, че мястото вече го няма");
    mode = "net"; link("S-tri");
    return C.dropProfile("p1");
  }).then(function (d) {
    eq([d.ok, pend()], [false, ["S-tri"]], "А-23: и при изтриване на профил искането остава");
    mode = "ok";
    return C.join("ABC-234", 7, "1234");
  }).then(function (j) {
    calls = [];
    eq([j.ok, pend()], [true, []], "А-23: ново влизане на същото място маха старото искане");
    return C.flushDeletes();
  }).then(function () { eq(calls, [], "А-23: новите данни не се трият със закъснение"); });
});

// ---- v0.6.16, М-26: големият бутон на „Начало“ не връща в научено умение ----
(function () {
  var c = Date.UTC(2026, 11, 14, 10, 0, 0), x = makeCtx(fakeStorage(false)), E = x.E;
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.ctx.KOREN.mentor;
  E._setNow(function () { return c; });
  E.init();
  var goal = function (last) { return M.homeGoal(last, M.todayPlan(5)); };
  answerAll(E, E.startPractice("math.a.one", 6), function (i) { return i < 3; });
  eq(goal("math.a.one"), { id: "math.a.one", cont: true }, "М-26: недовършеното умение – „Продължи“");
  c += 8 * DAY; answerAll(E, E.startPractice("math.a.one", 6), "right");   // след седмица видените отговори не пречат
  ok(E.getSkillState("math.a.one").level >= 3, "М-26: умението е на ниво „Владее“");
  var g = goal("math.a.one");
  ok(g && g.id !== "math.a.one" && E.isUnlocked(g.id), "М-26: след „Владее“ бутонът води към следващо отключено умение");
  c += 7 * DAY; g = goal("math.a.one");
  ok(g && g.id !== "math.a.one", "М-26: и след седмица не връща назад");
  eq(M.homeGoal("a", [{ skillId: "b", kind: "review" }]), { id: "a", cont: true }, "М-26: ако няма нищо ново, остава последното");
  eq(M.homeGoal(null, [{ skillId: "r", kind: "retest" }, { kind: "placement" }, { skillId: "b", kind: "new" }]), { id: "b", cont: false }, "М-26: в началото – първото от плана");
})();

// ---- v0.6.16: У-19, У-33, А-19, А-27 ----
(function () {
  var x = makeCtx(fakeStorage(false)), E = x.E;
  E.init();
  var s = E.startPractice("math.a.one", 6);
  E.submitAnswer(s, s.items[0].exercise.answer, {}); E.submitAnswer(s, -1, {});
  var k = E.getSkillState("math.a.one");
  eq([k.level, k.history[0].dk, k.history[1].dk], [1, undefined, 1], "У-19: още в недовършено упражнение е „Опитано“; У-33: „Не знам“ се помни");
  answerAll(E, s, "wrong");
  eq([s.result ? s.result.attempted : E.finishSession(s).attempted, E.getSkillState("math.a.one").level], [["math.a.one"], 1], "У-19: в края „Опитано“ пак се отчита като ново");
  var z = E.startPractice("math.a.solo", 6), r = answerAll(E, z, "right");
  var c = (z.result || r).changes[0];
  eq([c.oldLevel, c.newLevel], [0, E.getSkillState("math.a.solo").level], "У-19: напредъкът се брои от „Не е започнато“, а не от първия отговор");
  var raw = JSON.parse(E.exportProgress()); raw.skills["math.a.two"] = { level: 0, attempts: 2, correct: 2, points: 0, history: [] };
  E.importProgress(JSON.stringify(raw));
  eq([E.getSkillState("math.a.two").level, E.getSkillState("math.a.one").history[1].dk], [1, 1], "У-19: стар запис с отговори и ниво 0 → „Опитано“; „Не знам“ оцелява при внасяне");

  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.ctx.KOREN.mentor;
  ok(/2 от 7; „Не знам“ – 5 пъти/.test(M._fewWrong({ attempts: 7, correct: 2, dontKnow: 5 })) && !/грешн/.test(M._fewWrong({ attempts: 7, correct: 2 })), "У-33: учителят вижда „Не знам“ отделно от верните");

  // М-12: предлогът от въпроса; близка, но друга дума не е „правописна грешка“
  function T(p, a) { return { type: "text", prompt: p, answer: a, hints: ["Помисли къде.", "Второ."], explanation: "" }; }
  function good(ex, u) { return E.checkAnswer(ex, u).correct; }
  var where = T("Къде се пече хляб?", ["хлебозавод", "пекарна"]), town = T("В кой град е столицата?", ["Охрид"]), who = T("Кой носи писма?", ["пощальон"]);
  eq([good(where, "в пекарна"), good(where, "на пекарна"), good(where, "във фурна"), good(town, "в Охрид"), good(town, "от Охрид"), good(who, "в пощальон"), good(T("С какво шием?", ["игла"]), "с игла"), good(T("Къде е?", ["на гарата", "пазара"]), "на пазара")],
    [true, false, false, true, false, false, true, true], "М-12: предлог от въпроса се приема, друг – не");
  x.K.registerSkills([{ id: "math.a.words", subject: "math", unitId: E.getSkill("math.a.one").unitId, grade: 4, title: "Думи", prereqs: [], lesson: [{ type: "text", html: "<p>Мелницата мели, а пекарят пече.</p>" }],
    exercises: [T("Кой мели?", ["мелничар"]), T("Кой пече?", ["пекарка"])] }]);
  var ms = [1, 2, 3, 4, 5, 6].map(function () { return M.onWrongAnswer(T("Кой пече хляб днес?", ["пекарка"]), "пекарят", 1, "math.a.words").message + M.onWrongAnswer(T("Кой пече хляб днес?", ["пекарка"]), "пекърка", 1, "math.a.words").message; }).join(" ");
  ok(!/правопис/.test(ms), "М-12: съветът не казва „правописна грешка“ за друга дума");

  eq(["Тяло е в вода.", "граничи с Сърбия и с Румъния", "в <b>възходящ</b> ред", "С сестра ми", "има в „В вторник имаме“?", "в т. А и с 7", "в Дунав, с Зоя", "вътре в „ворки“"].map(E._prep),
    ["Тяло е във вода.", "граничи със Сърбия и с Румъния", "във <b>възходящ</b> ред", "Със сестра ми", "има в „В вторник имаме“?", "в т. А и с 7", "в Дунав, със Зоя", "вътре във „ворки“"], "А-19: „във“ и „със“ пред сглобена дума");
  x.K.registerGenerator("gPrep", function () { return { type: "choice", prompt: "Потопено е в вода. Какво става?", choices: ["в Варна", "б"], answer: 0, hints: ["с сол", "х"], explanation: "в вода" }; });
  E.getSkill("math.a.solo").generator = "gPrep"; E.getSkill("math.a.solo").exercises = [];
  var g = E.startPractice("math.a.solo", 1).items[0].exercise;
  eq([g.prompt, g.hints[0], g.explanation, g.choices.indexOf("в Варна") >= 0], ["Потопено е във вода. Какво става?", "със сол", "във вода", true], "А-19: правилото е в ядрото за всички генератори; изборите не се пипат");
  ["a", "b", "c"].forEach(function (n, i) {
    x.K.registerExamPaper({ id: "paper.t." + n, exam: "nvo4", subject: "math", grade: 4, year: 2020 + i, title: "Т", verified: i === 0, sameCopy: i === 1,
      source: { publisher: "МОН", title: "Т", url: null, page: null }, tasks: [{ n: "1", skill: "math.a.one", points: 1, exercise: { type: "number", prompt: "1 + 1", answer: 2, hints: ["а", "б"], explanation: "2" } }] });
  });
  var nt = E.examPapers().map(function (p) { return /различни копия/.test(p.notice) ? "две" : /един и същ файл/.test(p.notice) ? "същ" : /едно копие/.test(p.notice) ? "едно" : p.notice; });
  eq(nt.sort(), ["две", "едно", "същ"], "А-27: еднакъв файл на два сайта не е „две копия“");
})();

// ---- Рояк 3, Г-18: един изпит в два раздела ----
(function () {
  console.log("Рояк 3: един изпит в два раздела (Г-18)");
  var ls = fakeStorage(false), c = Date.now(), P = "paper.t.two";
  function tab() { // два раздела: отделни контексти с общ localStorage
    var x = makeCtx(ls); x.E._setNow(function () { return ++c; });
    x.K.registerExamPaper({ id: P, exam: "nvo4", subject: "math", grade: 4, year: 2021, title: "Т", source: { publisher: "МОН", title: "Т", url: null, page: null },
      tasks: ["1", "2", "3"].map(function (n) { return { n: n, skill: "math.a.one", points: 1, exercise: { type: "number", prompt: n + " + 1", answer: +n + 1, hints: ["а", "б"], explanation: "Събираме." } }; }) });
    x.E.init(); return x.E;
  }
  var A = tab(), a = A.startExam(P, { mode: "real" }); A.saveExamDraft(a, { 0: 2 }, 0, 1000);
  eq(A.examSync(a), null, "Г-18: собственият запис не е чужд");
  var B = tab(), b = B.resumeExam(P); B.saveExamDraft(b, { 0: 2, 1: 3 }, 1, 5000);
  var z = A.examSync(a);
  eq(z && [z.type, JSON.stringify(z.draft), z.ms], ["newer", '{"0":2,"1":3}', 5000], "Г-18: първият раздел вижда отговорите от втория");
  eq(A.examSync(a), null, "Г-18: веднъж взето, не се повтаря");
  A.saveExamDraft(a, Object.assign(z.draft, { 2: 4 }), 2, 6000);
  eq(tab().examOpen(P).done, 3, "Г-18: след презареждане са и трите отговора");
  B.examSync(b); [2, 3, 4].forEach(function (u) { B.submitAnswer(b, u, {}); });
  eq(A.examSync(a), null, "Г-18: докато другият предава, не пречим");
  B.finishSession(b);
  z = A.examSync(a);
  eq(z && [z.type, z.submitted], ["closed", true], "Г-18: предаден в другия раздел – няма второ предаване");
  eq(JSON.parse(ls._data["koren.v1"]).exams[P].times, 1, "Г-18: резултатът е записан веднъж");
  // „Учи“: другият раздел е напред с един отговор
  var l1 = A.startExam(P), l2 = B.startExam(P); A.submitAnswer(l1, 2, {}); B.examSync(l2);
  var l3 = B.resumeExam(P); B.submitAnswer(l3, 3, {});
  z = A.examSync(l1); eq(z && [z.type, z.done], ["newer", 2], "Г-18: и в режим „Учи“ се вижда по-новият запис");
  B.dropExam(P); z = A.examSync(l1); eq(z && [z.type, z.submitted], ["closed", false], "Г-18: изтритите отговори не се връщат");
})();

// ---- Рояк 3, Г-21: „Следващо“ остава в предмета и класа ----
(function () {
  console.log("Рояк 3: „Следващо“ за всеки клас и предмет (Г-21)");
  var ctx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx; vm.createContext(ctx);
  ["js/registry.js", "js/engine.js", "data/catalog.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var E = ctx.KOREN.engine; E.init();
  var by = {}, n = 0, bad = [];
  E.getSkills().forEach(function (s) { if (E.isPracticable(s.id)) ((by[s.subject] = by[s.subject] || {})[s.grade || 0] = by[s.subject][s.grade || 0] || []).push(s.id); });
  Object.keys(by).forEach(function (sub) {
    var gs = Object.keys(by[sub]).map(Number);
    gs.forEach(function (g) {
      by[sub][g].forEach(function (id) {
        var nx = E.getSkill(E.nextAfter(id)), others = gs.filter(function (x) { return x !== g; });
        var up = others.filter(function (x) { return x > g; }), want = by[sub][g].length > 1 ? g : up.length ? Math.min.apply(null, up) : others.length ? Math.max.apply(null, others) : null;
        n++;
        if (want === null ? nx : !nx || nx.id === id || nx.subject !== sub || (nx.grade || 0) !== want) bad.push(id + " → " + (nx && nx.id));
      });
    });
  });
  ok(n > 1500 && !bad.length, "Г-21: след " + n + " умения следващото е в същия предмет и клас (или в най-близкия); грешни: " + bad.slice(0, 3).join("; "));
})();

// ---- Рояк 3, Г-23: тест за ниво – налучкващ и знаещ ученик ----
(function () {
  console.log("Рояк 3: тест за ниво – налучкване срещу знание (Г-23)");
  // а) малък измислен клас: 10 умения само с избор (верният е най-дълъг в половината задачи) и 1 с отворен отговор
  function boot() {
    var x = makeCtx(fakeStorage(false)), sk = [], i;
    function ex(s, j) { var a = (s + j) % 2 ? 1 : 0; return { type: "choice", prompt: "У" + s + " з" + j, choices: ["най-дългият отговор", "а" + j, "б" + j, "в" + j], answer: a, hints: ["1", "2"], explanation: "Защото е така." }; }
    x.K.registerUnits([{ id: "math.t23", subject: "math", title: "Т", grade: 11, order: 1 }]);
    for (i = 0; i < 10; i++) sk.push({ id: "math.t23.c" + i, subject: "math", unitId: "math.t23", grade: 11, order: i + 1, title: "С" + i, prereqs: [], exercises: [0, 1].map(ex.bind(null, i)) });
    sk.push({ id: "math.t23.open", subject: "math", unitId: "math.t23", grade: 11, order: 20, title: "О", prereqs: [], exercises: [1, 2].map(function (n) { return { type: "number", prompt: n + " + 1", answer: n + 1, hints: ["1", "2"], explanation: "Събираме." }; }) });
    x.K.registerSkills(sk); x.E._setNow(function () { return t0; }); x.E.init(); return x.E;
  }
  function run(E, f) {
    var s = E.startPlacement({ unitId: "math.t23" }, { seed: 7 });
    while (s.index < s.items.length) { var it = s.items[s.index]; E.submitAnswer(s, f(it, +it.skillId.slice(-1)), { timeMs: 9000, confidence: 3 }); }
    var r = E.finishSession(s), n = [0, 0, 0, 0, 0]; s.skillIds.forEach(function (id) { n[E.getSkillState(id).level]++; }); return { r: r, n: n, E: E };
  }
  function know(e) { return e.type === "multi" ? e.answer.slice() : e.type === "choice" ? e.answer : String(Array.isArray(e.answer) ? e.answer[0] : e.answer); }
  function R(it) { return know(it.exercise); }
  function W(it) { return it.exercise.type === "choice" ? (it.exercise.answer + 1) % it.exercise.choices.length : 99; }
  var full = run(boot(), R); eq(full.n[3], 11, "Г-23: знаещият доказва всичките 11 умения");
  var half = run(boot(), function (it, i) { return i < 7 ? R(it) : W(it); });       // 14 верни от 22: 64 %
  eq([half.n[3], half.n[2]], [0, 7], "Г-23: 64 % верни само с избор и „Знам го“ навсякъде → „Запознат“, не „Владее“");
  var low = run(boot(), function (it, i) { return i < 4 ? R(it) : W(it); });         // 8 от 22: 36 %
  eq([low.n[3], low.n[2], low.r.lowScore, low.r.placement.inferred.length], [0, 0, true, 0], "Г-23: под 40 % верни нищо не се вдига");
  var honest = run(boot(), function (it, i) { return i < 4 ? R(it) : ""; });         // същите 8 от 22, но с „Не знам“
  eq([honest.n[3], !!honest.r.lowScore], [4, false], "Г-23: същият резултат с „Не знам“ → 4 доказани умения");
  var open = run(boot(), function (it, i) { return i < 2 || it.skillId === "math.t23.open" ? R(it) : W(it); });
  eq([open.E.getSkillState("math.t23.open").level, open.n[3]], [3, 1], "Г-23: отвореният отговор доказва и при слаб тест");
  // б) истинските данни: „винаги най-дългият отговор“ срещу знаещ ученик, във всеки клас на всеки предмет
  var ctx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx; vm.createContext(ctx);
  ["js/registry.js", "js/engine.js"].concat(fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /\.js$/.test(f) && f !== "catalog.js"; }).sort().map(function (f) { return "data/" + f; }))
    .forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var E = ctx.KOREN.engine, scopes = {}; E.init();
  E.getSkills().forEach(function (s) { if (E.isPracticable(s.id)) scopes[s.subject + "|" + s.grade] = { subject: s.subject, grade: s.grade }; });
  function rate(f) {
    var up = 0, all = 0;
    Object.keys(scopes).forEach(function (k, i) {
      E.resetProgress(); var s = E.startPlacement(scopes[k], { seed: 100 + i });
      while (s.index < s.items.length) E.submitAnswer(s, f(s.items[s.index].exercise), { timeMs: 9000, confidence: 3 });
      var p = E.finishSession(s).placement; up += p.raised.length; all += p.tested.length;
    });
    return 100 * up / all;
  }
  var g = rate(function (e) { if (e.type !== "choice") return ""; var b = 0; e.choices.forEach(function (c, i) { if (String(c).length > String(e.choices[b]).length) b = i; }); return b; });
  var k = rate(know);
  ok(g < 1.5, "Г-23: „най-дългият отговор“ доказва под 1,5 % от уменията (получи " + g.toFixed(1) + " %)");
  ok(k > 99, "Г-23: знаещият доказва всичко (получи " + k.toFixed(1) + " %)");
})();

// ---- Рояк 3, Г-24: показаният верен отговор е в исканата точност ----
(function () {
  console.log("Рояк 3: точност на показания отговор (Г-24)");
  var x = makeCtx(fakeStorage(false)), E = x.E; E.init();
  function e(p, a, tol) { return E.checkAnswer({ type: "number", prompt: p, answer: a, tolerance: tol }, "999").expected; }
  eq([e("Намери медианата с точност до десети.", 3.0822, 0.06), e("Дисперсията (до стотни)?", 4.3333, 0.01), e("cos α (дроб или десетично число до хилядни)", -0.92308, 0.001), e("Закръгли до цяло число.", 6.7, 0.5)],
    ["3,1", "4,33", "-0,923", "7"], "Г-24: закръглено както иска задачата");
  eq([e("Намери медианата.", 3.0822, 0.06), e("До десети?", 3.0822, 0.001), e("до стотни", 2.5, 0.01)], ["3,0822", "3,0822", "2,5"], "Г-24: без искане и извън допуска – както е в ключа; без излишни нули");
  eq([["≈ −0,633.", -0.6335], ["Средно 2,125 ≈ 2,13.", 2.125, "стотни"], ["−140/221", -0.6335]].map(function (r) { return E.checkAnswer({ type: "number", prompt: "до " + (r[2] || "хилядни"), answer: r[1], tolerance: 0.01, explanation: r[0] }, "9").expected; }),
    ["-0,633", "2,13", "-0,6335"], "Г-24: на средата не закръгляме втори път вече закръглен ключ");
})();

// ---- Рояк 3, Г-20: упражнение без грешка с вече видян отговор ----
(function () {
  console.log("Рояк 3: видян отговор и ниво (Г-20)");
  var x = makeCtx(fakeStorage(false)), E = x.E, c = t0; E._setNow(function () { return c; }); E.init();
  var r = answerAll(E, E.startPractice("math.a.one"), function (i) { return i > 0; }); eq(E.getSkillState("math.a.one").level, 2, "Г-20: 1 грешка → „Запознат“");
  ok(!r.remembered, "Г-20: при грешка няма бележка");
  r = answerAll(E, E.startPractice("math.a.one"), "right");
  eq([E.getSkillState("math.a.one").level, r.remembered && r.remembered.seen, r.remembered && r.remembered.days], [2, 1, 8], "Г-20: без грешка – нивото остава и казваме след колко дни");
  c += 7 * DAY; r = answerAll(E, E.startPractice("math.a.one"), "right"); eq([E.getSkillState("math.a.one").level, r.remembered && r.remembered.days], [2, 1], "Г-20: на седмия ден остава още един");
  c += DAY; r = answerAll(E, E.startPractice("math.a.one"), "right"); eq([E.getSkillState("math.a.one").level, !!r.remembered], [3, false], "Г-20: в обещания ден нивото се вдига");
})();

// ---- Рояк 3, Г-22: изпит, започнат в старата версия ----
(function () {
  console.log("Рояк 3: пренасяне на стар недовършен изпит (Г-22)");
  function T(n, type) { return { n: n, skill: "math.a.one", points: 1, exercise: type === "choice" ? { type: "choice", prompt: "З " + n, choices: ["а", "б", "в"], answer: 1, hints: ["а", "б"], explanation: "Така е." } :
    { type: "number", prompt: n + " + 1", answer: +n + 1, hints: ["а", "б"], explanation: "Събираме." } }; }
  function tab(ls, tasks) {
    var x = makeCtx(ls);
    x.K.registerExamPaper({ id: "paper.t.old", exam: "nvo4", subject: "math", grade: 4, year: 2020, title: "Т", source: { publisher: "МОН", title: "Т", url: null, page: null }, tasks: tasks || [T("1"), T("2", "choice"), T("3")] });
    x.E.init(); return x.E;
  }
  function old(hours, change) { // запис като от v0.6.14: само koren.active.v1, без examsOpen
    var ls = fakeStorage(false), E = tab(ls), s = E.startExam("paper.t.old"); E.keepSession(s, { kind: "exam", arg: "paper.t.old", route: "#/exam/paper.t.old/go" });
    E.submitAnswer(s, 2, {}); E.submitAnswer(s, 0, {});
    var st = JSON.parse(ls._data["koren.v1"]); delete st.examsOpen; ls._data["koren.v1"] = JSON.stringify(st);
    var rec = JSON.parse(ls._data["koren.active.v1"]); rec.at -= hours * 3600000; if (change) change(rec); ls._data["koren.active.v1"] = JSON.stringify(rec);
    return ls;
  }
  var ls = old(1), E = tab(ls), o = E.examOpen("paper.t.old");
  eq(o && [o.done, o.total, o.mode], [2, 3, "learn"], "Г-22: старият изпит се вижда като недовършен");
  E.keepSession(E.startPractice("math.a.two"), { kind: "practice", arg: "math.a.two", route: "#/practice/math.a.two" });
  var E2 = tab(ls), r = E2.resumeExam("paper.t.old");
  eq(r && [r.index, r.answers[0].correct, r.answers[1].correct, r.answers[1].userAnswer], [2, true, false, 0], "Г-22: след друго упражнение и презареждане отговорите са там");
  eq((tab(old(48)).examOpen("paper.t.old") || {}).done, 2, "Г-22: и ако е прекъснат преди два дни");
  eq((tab(old(1), [T("1"), T("2"), T("3")]).examOpen("paper.t.old") || {}).done, 1, "Г-22: ако задача се е сменила, пазим само отговорите преди нея");
  eq(tab(old(1, function (x) { x.profile = "p2"; })).examOpen("paper.t.old"), null, "Г-22: чужд профил не се пипа");
  ls = old(1); E = tab(ls); E.dropExam("paper.t.old"); eq(tab(ls).examOpen("paper.t.old"), null, "Г-22: изтрит изпит не се връща");
})();

// ---- v0.6.17, М-34: големият бутон на „Начало“ винаги води напред ----
// Истинското съдържание. Дете от всеки клас натиска само големия бутон 40 пъти: всичко вярно или 4–6 верни от 7;
// всички натискания в един ден или по 5 на ден. Изборът е същият код, който ползва страницата (mentor.homeNext + gapNear от ui.js).
(function () {
  console.log("v0.6.17: големият бутон за 1.–12. клас");
  var T = Date.UTC(2026, 10, 2, 8, 0, 0), FakeDate = function () { return arguments.length ? new (Function.prototype.bind.apply(Date, [null].concat([].slice.call(arguments))))() : new Date(T); };
  FakeDate.now = function () { return T; }; FakeDate.UTC = Date.UTC; FakeDate.parse = Date.parse; FakeDate.prototype = Date.prototype;
  var ctx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: FakeDate };
  ctx.window = ctx; vm.createContext(ctx);
  ["js/registry.js", "js/engine.js"].concat(fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /\.js$/.test(f) && f !== "catalog.js"; }).sort().map(function (f) { return "data/" + f; }), ["js/mentor.js"])
    .forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var E = ctx.KOREN.engine, M = ctx.KOREN.mentor, src = fs.readFileSync(path.join(ROOT, "js/ui.js"), "utf8"), grade = 1;
  E._setNow(function () { return T; }); E.init();
  var gapNear = new Function("eng", "getSkill", "isUnlocked", "canPractice", "skillState", "studentGrade", "validGrade", "safe",
    src.slice(src.indexOf("  function gradeFloor("), src.indexOf("  function hwStates(")) + "; return gapNear;")(
    function () { return E; }, E.getSkill, E.isUnlocked, E.isPracticable, E.getSkillState, function () { return grade; }, function (g) { return +g || null; }, function (f, d) { try { return f(); } catch (e) { return d; } });
  function missing(id, g) { // предпоставка от класа на детето, която не е готова, или пробвана и слаба от по-долен
    return E.prereqsOf(id).filter(function (p) { var s = E.getSkillState(p); return E.isPracticable(p) && s.level < 2 && (E.getSkill(p).grade >= g || s.attempts > 0); });
  }
  function press(g, mixed, perDay) {
    var bad = [], seq = [], prev = null, seen = {}, n = 0, first = {};
    grade = g; E.resetProgress(); E.storage.set("ui", { grade: g }); T = Date.UTC(2026, 10, 2, 8, 0, 0);
    for (var i = 0; i < 40; i++) {
      var h = M.homeNext(gapNear), id = h.goal && h.goal.id;
      if (!id) { bad.push("няма следващо при " + (i + 1)); break; }
      var sk = E.getSkill(id), st = E.getSkillState(id), due = E.dueForRetest().concat(E.dueForReview()).map(function (x) { return x.id || x; }).indexOf(id) >= 0;
      if (id === prev && st.level >= 3 && !due) bad.push(id + " пак, а е „Владее“");
      if (id !== prev && seen[id] && !due) bad.push("връща се в " + id);
      if (sk.grade > g) bad.push(id + " е над класа");
      if (id !== prev && missing(id, g).length) bad.push(id + " иска " + missing(id, g)[0]);
      if (!(sk.subject in first)) first[sk.subject] = i + 1;
      seen[id] = 1; prev = id; seq.push(id);
      var c = mixed ? 4 + (i * 7 + g) % 3 : 7, s = E.startPractice(id, 7, { seed: 1000 * g + i });
      while (s.index < s.items.length) {
        var ex = s.items[s.index].exercise, right = s.index < s.items.length - (7 - c);
        E.submitAnswer(s, !right ? (ex.type === "choice" ? (ex.answer + 1) % ex.choices.length : "-99999") : ex.type === "text" ? [].concat(ex.answer)[0] : ex.type === "number" ? String([].concat(ex.answer)[0]).replace(".", ",") : ex.answer, { usedHint: false, timeMs: 9000 });
      }
      var res = E.finishSession(s); if (!mixed && res.correct !== res.total) bad.push(id + ": проверката не отговори вярно на всичко");
      T += perDay && (i + 1) % perDay === 0 ? DAY : 6 * 60000;
    }
    ["math", "bulgarian"].forEach(function (x) { if (!(first[x] <= 6)) bad.push(x + ": " + (first[x] || "никога")); });
    // Предметите се редуват: в първите 12 натискания без грешка няма два поредни от един предмет.
    if (!mixed) seq.slice(0, 12).forEach(function (id, i, l) { if (i && E.getSkill(id).subject === E.getSkill(l[i - 1]).subject) bad.push("два поредни от един предмет: " + id); });
    if (process.env.M34) console.log(g, mixed ? "смесено" : "вярно", perDay || "-", seq.join(" "));
    return bad.map(function (x) { return g + ". клас: " + x; });
  }
  var t0 = Date.now();
  [[false, 0, "всичко вярно, в един ден"], [false, 5, "всичко вярно, по 5 на ден"], [true, 0, "4–6 от 7, в един ден"], [true, 5, "4–6 от 7, по 5 на ден"]].forEach(function (v) {
    var bad = []; for (var g = 1; g <= 12; g++) bad = bad.concat(press(g, v[0], v[1]));
    eq(bad.slice(0, 6), [], "М-34: " + v[2] + " – без кръг, без повторение, с математика и български до 6-ото натискане");
  });
  if (process.env.M34) console.log("М-34: " + (Date.now() - t0) + " ms");
  grade = 2; E.resetProgress(); E.storage.set("ui", { grade: 2 });
  ok(/^math\./.test(M.homeNext(gapNear).goal.id), "М-34: 2. клас започва с математика");

  // v0.6.18, М-40: след тест за по-долен клас с почти всичко вярно „Учи“, „Следващо“ и големият бутон водят към класа на ученика.
  function test(my, subj, g, share) {
    grade = my; E.resetProgress(); E.storage.set("ui", { grade: my }); T = Date.UTC(2026, 10, 2, 8, 0, 0);
    var s = E.startPlacement({ subject: subj, grade: g }, { seed: 77 + g }), i = 0;
    while (s.index < s.items.length) {
      var ex = s.items[s.index].exercise, right = i++ % 10 < share * 10;
      E.submitAnswer(s, !right ? (ex.type === "choice" ? (ex.answer + 1) % ex.choices.length : "-99999") : ex.type === "text" ? [].concat(ex.answer)[0] : ex.type === "number" ? String([].concat(ex.answer)[0]).replace(".", ",") : ex.answer, { usedHint: false, ms: 9000, confident: true });
      T += 20000;
    }
    return E.finishSession(s);
  }
  var badA = [], badN = [], runs = 0;
  ["math", "bulgarian"].forEach(function (subj) {
    for (var my = 2; my <= 12; my++) [1, 0.9].forEach(function (share) {
      var r = test(my, subj, my - 1, share), learn = M.nextAfterTest(subj, gapNear), home = M.homeNext(gapNear).goal, who = my + ". клас, " + subj + ", " + r.correct + "/" + r.total + ": ";
      runs++;
      if (!learn || E.getSkill(learn).grade !== my || E.getSkill(learn).subject !== subj) badA.push(who + learn);
      if (!home || E.getSkill(home.id).grade !== my || E.getSkill(home.id).subject === subj && home.id !== learn) badA.push(who + "голям бутон " + (home && home.id));
      // всяко умение от по-долния клас, което детето упражни после, пак води към неговия клас
      E.getSkills({ subject: subj, grade: my - 1 }).filter(function (s) { return E.isPracticable(s.id); }).forEach(function (s) {
        var n = M.nextAfter(s.id); if (!n || E.getSkill(n).grade !== my || my > 4 && E.getSkill(n).subject !== subj) badN.push(who + s.id + " → " + n);
      });
    });
  });
  eq([runs, badA.slice(0, 5), badN.slice(0, 5)], [44, [], []], "М-40: след тест с 90–100 % верни „Учи“ и „Следващо“ водят към избрания клас, както големият бутон");
  test(2, "math", 1, 1);
  eq([M.nextAfterTest("math", gapNear), M.nextAfter("math.g1.add-sub-5")].map(function (id) { return E.getSkill(id).title; }), ["Числата до 100: десетици и единици", "Числата до 100: десетици и единици"], "М-40: 2. клас, 30 от 30 за 1. клас → „Числата до 100“");
  test(4, "math", 3, 0.6);
  eq([M.knowsGrade("math", 3), E.getSkill(M.nextAfterTest("math", gapNear)).grade, M.nextAfter(M.nextAfterTest("math", gapNear))], [false, 3, null], "М-40: при 60 % верни първо се оправя по-долният клас");
  // М-39: истинската функция от ui.js с прости заместители – „Учи“ стои преди другите бутони, а списъците са накрая, свити.
  var app = { innerHTML: "", querySelector: function () { return { textContent: "", addEventListener: function () {}, focus: function () {} }; } };
  var stub = { app: app, K: ctx.KOREN, eng: function () { return E; }, getSkill: E.getSkill, skillState: E.getSkillState, canPractice: E.isPracticable, gapNear: gapNear, studentGrade: function () { return grade; },
    validGrade: function (g) { return +g || null; }, safe: function (f, d) { try { return f(); } catch (e) { return d; } }, newsHtml: function () { return ""; }, setTitle: function () {}, setUiPref: function () {}, canSpeak: function () { return false; },
    idsOf: function (l) { return (l || []).map(function (x) { return typeof x === "string" ? x : x && (x.skillId || x.id); }).filter(function (id) { return id && E.getSkill(id); }); }, esc: String, levelName: String, lvlPill: String, skillLink: String, skillChip: String,
    qs: function () { return ""; }, branchHref: String, plural: String, speakRow: String, String: String, Array: Array, Math: Math, Date: FakeDate, encodeURIComponent: encodeURIComponent };
  var show = new Function("stub", "with (stub) { " + src.slice(src.indexOf("  function showPlacementResult("), src.indexOf("  function viewPlacementPick(")) + "; return showPlacementResult; }")(stub);
  var badS = [];
  for (var sgr = 1; sgr <= 12; sgr++) [1, 0.6, 0.2].forEach(function (share) {
    var r = test(sgr, "math", sgr, share); show(r, { title: "Тест", arg: { s: "math", g: sgr } }, { items: [], skillIds: [], untested: 3 });
    var h = app.innerHTML, a = h.indexOf("data-place-next"), b = h.indexOf("practice-actions"), c = h.indexOf('<details class="place-more">'), d = h.indexOf("change-list");
    if (!(a > 0 && a < b && a < c && a < h.indexOf("place-stats") && (sgr <= 2 || b < c) && (d < 0 || c < d))) badS.push(sgr + ". клас, " + share + ": " + [a, b, c, d]);
  });
  eq(badS.slice(0, 5), [], "М-39: „Учи: …“ е първият бутон след теста за 1.–12. клас, а списъците са под бутоните");

  E.resetProgress(); E.storage.set("ui", {});
  eq([M.nextAfterTest("math", gapNear), M.nextAfter("math.g1.add-sub-5")], [null, null], "М-40: без избран клас решава ядрото");
})();

// ---- v0.6.17, А-19 и У-34: всички генератори, по 200 пъти ----
(function () {
  console.log("v0.6.17: генераторите – предлози и подсказки");
  var ctx = { localStorage: fakeStorage(false), console: { log: function () {}, warn: function () {}, error: function () {} }, Math: Math, JSON: JSON, Date: Date };
  ctx.window = ctx; vm.createContext(ctx);
  ["js/registry.js", "js/engine.js"].concat(fs.readdirSync(path.join(ROOT, "data")).filter(function (f) { return /\.js$/.test(f) && f !== "catalog.js"; }).sort().map(function (f) { return "data/" + f; }))
    .forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var K = ctx.KOREN, E = K.engine, names = Object.keys(K.content.generators), n = 0, bad = {}, given = {};
  var re = /(?:^|[^а-яё])(?:в\s+[„(«]*[вф][а-я]|с\s+[„(«]*[сз][а-я])/i;
  // Задачи, в които грешният предлог е самото упражнение: там се гледат само подсказките и обяснението.
  var ABOUT = { belPrep: 1, belErrors: 1 };
  function plain(t) { return String(t == null ? "" : t).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " "); }
  function norm(t) { return plain(t).toLowerCase().replace(/[„“"'.!?…]/g, "").replace(/\s+/g, " ").trim(); }
  function seeded(s) { return function () { s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  ok(re.test("граничи с Сърбия") && re.test("потопено в вода") && re.test("в „вятър“") && !re.test("във вода") && !re.test("в т. А"), "А-19: търсенето лови грешните предлози");
  names.forEach(function (g) {
    for (var i = 0; i < 200; i++) {
      var ex = E._runGenerator(g, seeded(i * 7919 + 1)); if (!ex) { bad[g] = "няма задача"; continue; }
      n++;
      var shown = E.checkAnswer(ex, "").expected, parts = [ex.explanation].concat(ex.hints || []);
      if (!ABOUT[g]) parts = parts.concat([ex.prompt, shown], ex.choices || []);
      parts.forEach(function (t) { var m = re.exec(plain(t)); if (m && !bad[g]) bad[g] = plain(t).slice(Math.max(0, m.index - 20), m.index + 25); });
      (ex.hints || []).forEach(function (h) { if (ex.type !== "multi" && ex.type !== "order" && norm(h) && norm(h) === norm(shown)) given[g] = plain(h) + " | " + plain(ex.prompt).slice(0, 60); });
    }
  });
  eq([n, bad], [names.length * 200, {}], "А-19: няма „в в…“, „в ф…“, „с с…“, „с з…“ в нито една от " + names.length * 200 + " задачи от генератори");
  eq(given, {}, "У-34: никоя подсказка от генератор не е самият отговор");
})();

// ---- v0.6.17, А-31 и А-33: „Излез от класа“ не лъже и не губи правото на изтриване ----
later.push(function () {
  console.log("v0.6.17: излизане от класа");
  var st = fakeStorage(false), mode = "ok", calls = [];
  Object.defineProperty(st, "length", { get: function () { return Object.keys(st._data).length; } });
  st.key = function (i) { return Object.keys(st._data)[i]; };
  var x = makeCtx(st), ctx = x.ctx, EXP = Math.floor(Date.now() / 1000) + 9e6, LEFT = "koren.class.left", PEND = "koren.class.pending-delete", ONLY = "Напредъкът ти се пази само в този браузър.";
  ctx.setTimeout = setTimeout; ctx.clearTimeout = clearTimeout;
  ctx.fetch = function (url, o) {
    var b = JSON.parse(o.body); calls.push(b.action + ":" + (b.token || b.code || ""));
    if (mode === "net") return Promise.reject(new Error("няма мрежа"));
    var j = b.action === "join" ? { status: 200, data: { label: "5. а", grade: 5, number: 7, expires: EXP, token: "S-nov", "new": true } } : { status: 200, data: {} };
    return Promise.resolve({ ok: true, status: 200, json: function () { return Promise.resolve(j); } });
  };
  x.K.config = { classServer: "https://script.google.com/macros/s/AAAAAAAAAAAAAAAAAAAAAAAA/exec" };
  ["js/classroom.js", "js/mentor.js"].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx, { filename: f }); });
  var C = x.K.classroom, M = x.K.mentor;
  function link(tok, code, n) { st.setItem("koren.class.student.p1", JSON.stringify({ code: code || "ABC234", label: "5. а", grade: 5, number: n || 7, expires: EXP, token: tok })); }
  function dels() { return calls.filter(function (c) { return /^deleteProgress/.test(c); }); }
  x.E.init(); link("S-1"); C.leave();
  eq([C.link(), C.left().length, "token" in C.left()[0], C.hasCopy()], [null, 1, false, true], "А-31: след излизане помним, че копието е останало (без да показваме знака)");
  ok(/остана копие/.test(C.whereText()) && !/само в този браузър/.test(C.whereText()), "А-31: долу не пише „само в този браузър“");
  return C.flushDeletes().then(function () {
    eq([dels(), C.pendingDeletes().length], [[], 0], "А-31: само от излизане нищо не се трие");
    return C.deleteLeft();
  }).then(function (r) {
    eq([r.ok, dels(), st.getItem(LEFT), C.whereText()], [true, ["deleteProgress:S-1"], null, ONLY], "А-31: бутонът след излизане трие копието");
    calls = []; link("S-2"); C.leave();
    var d = M.deleteMyData(); ok(d.cls && d.cls.then, "А-31: „Изтрий моите данни“ чака отговора на сървъра");
    return d.cls;
  }).then(function (r) {
    eq([r.ok, dels(), st.getItem(LEFT)], [true, ["deleteProgress:S-2"], null], "А-31: „Изтрий моите данни“ праща искане и за напуснатия клас");
    mode = "net"; link("S-3"); C.leave(); link("S-4", "XYZ567", 3);
    return M.deleteMyData().cls;
  }).then(function (r) {
    eq([r.ok, C.pendingDeletes().map(function (p) { return p.number; }).sort(), st.getItem(LEFT)], [false, [3, 7], null], "А-31: без мрежа и двете места чакат изтриване");
    mode = "ok"; return C.flushDeletes();
  }).then(function (r) {
    eq([r.ok, st.getItem(PEND)], [true, null], "А-31: след връзка и двете са изтрити");
    link("S-5"); C.leave(); return C.join("ABC-234", 7, "1234");
  }).then(function (j) {
    eq([j.ok, st.getItem(LEFT)], [true, null], "А-31: ново влизане на същото място маха записа");
    C.leave(); calls = []; return C.dropProfile("p1");
  }).then(function (r) {
    eq([r.ok, dels(), C.hasCopy("p1")], [true, ["deleteProgress:S-nov"], false], "А-31: изтриване на профил трие и копието в напуснатия клас");
    st.setItem(LEFT, JSON.stringify([{ profile: "p1", token: "S-9", code: "ABC234", number: 7, expires: 1000 }]));
    eq([C.left().length, C.whereText()], [0, ONLY], "А-31: след края на учебната година копието вече го няма");
    // А-33: съобщението „още не са изтрити“ се сменя, щом сървърът потвърди.
    var node = { on: 1, textContent: "Данните в класа още не са изтрити.", c: { "mn-warn": 1 }, removeAttribute: function () { this.on = 0; } };
    node.classList = { contains: function (k) { return !!node.c[k]; }, add: function (k) { node.c[k] = 1; }, remove: function (k) { delete node.c[k]; } };
    ctx.document = { querySelectorAll: function () { return node.on ? [node] : []; } };
    st.setItem(PEND, JSON.stringify([{ token: "S-8", code: "ABC234", number: 7, expires: EXP, at: Date.now() }]));
    M.classWaitDone(); ok(/още не са/.test(node.textContent), "А-33: докато чака, съобщението остава");
    return C.flushDeletes().then(function () { M.classWaitDone(); delete ctx.document; eq([/вече са изтрити/.test(node.textContent), Object.keys(node.c)], [true, ["mn-done"]], "А-33: след потвърждение съобщението се сменя само"); });
  });
});

// ---- v0.6.17, У-33: „Не знам“ не е налучкване; М-35, М-36: член, предлог, 112 ----
(function () {
  console.log("v0.6.17: „Не знам“, член и предлог, 112");
  var x = makeCtx(fakeStorage(false)), E = x.E; E.init();
  vm.runInContext(fs.readFileSync(path.join(ROOT, "js/mentor.js"), "utf8"), x.ctx, { filename: "js/mentor.js" });
  var M = x.ctx.KOREN.mentor;
  function file(dk) {
    var h = []; for (var i = 0; i < 14; i++) { h.push({ t: 1700000000000 + i, correct: i < 2, ms: i < 2 ? 9000 : 1500 }); if (dk && i >= 2) h[i].dk = 1; }
    var o = JSON.parse(E.exportProgress()); o.skills["math.a.one"] = { level: 1, attempts: 14, correct: 2, points: 0, history: h, lastPracticed: 1700000000100 };
    return M.parseStudentFile(JSON.stringify(o), "Ученик").student.guessy;
  }
  eq([file(true), file(false)], [false, true], "У-33: 12 бързи „Не знам“ не са „бързо и грешно“, а 12 бързи грешки са");

  function T(p, a, more) { return Object.assign({ type: "text", prompt: p, answer: a }, more || {}); }
  function r(ex, u) { var c = E.checkAnswer(ex, u); return c.correct ? (c.loose ? "пълен" : "да") : "не"; }
  var dot = T("Как се казва знакът „.“? Напиши една дума.", ["точка"]), bread = T("Къде се пече хляб в големи количества?", ["хлебозавод", "пекарна"]);
  var river = T("Коя река тече по северната граница на България? Напиши името.", ["Дунав"]), mus = T("Къде се пазят старите предмети?", ["в музея", "музей"]);
  eq([r(dot, "точката"), r(dot, "точка"), r(bread, "в пекарната"), r(bread, "в хлебозавода"), r(river, "р. Дунав"), r(river, "Дунава"), r(river, "река Дунав"), r(mus, "музея"), r(T("Как се нарича стъклото?", ["речен"]), "речният")],
    ["пълен", "да", "пълен", "пълен", "пълен", "пълен", "да", "пълен", "пълен"], "М-35: член, предлог и „р.“ не правят отговора грешен");
  eq([r(dot, "запетая"), r(river, "Марица"), r(river, "р. Марица"), r(bread, "пекар"), r(T("Как се нарича родът с чувствата?", ["лирика"]), "лирик"), r(T("Откъде тръгва влакът?", ["от София"]), "до София"), r(T("Как се нарича това?", ["вол"]), "вола"), r(dot, "точки"), r(T("Кой етнос е най-многоброен?", ["българи"]), "България"), r(T("Кой етнос е най-многоброен?", ["българи"]), "българите")],
    ["не", "не", "не", "не", "не", "не", "пълен", "не", "не", "пълен"], "М-35: друга дума, друго число и друг предлог пак са грешни");
  // М-38: предлогът сменя смисъла – приема се само без предлог, с предлога от записания отговор или с предлога от въпроса.
  var brain = T("Къде се намира мозъкът?", ["в главата", "главата", "глава"]), west = T("Накъде залязва Слънцето?", ["на запад", "запад"]), tooth = T("При кой лекар ходим за зъбите?", ["зъболекар", "зъболекаря"]);
  var pot = T("Къде поставяме растението, за да има светлина?", ["до прозореца", "прозореца"]), valley = T("В долината на коя река е най-топло?", ["Струма"]), who = T("Кой носи писма?", ["пощальон"]);
  eq(["до главата", "от главата", "към главата", "на главата", "при главата", "за глава", "през главата"].map(function (u) { return r(brain, u); }).concat(["до пекарната", "от пекарната", "към пекарна", "на пекарната"].map(function (u) { return r(bread, u); }),
    ["от запад", "до запад", "в запад"].map(function (u) { return r(west, u); }), ["от зъболекаря", "до зъболекар", "в зъболекаря"].map(function (u) { return r(tooth, u); }), [r(pot, "в прозореца"), r(who, "на пощальона"), r(dot, "с точка"), r(mus, "до музея"), r(T("Кой поет загива през 1876 г.?", ["Ботев"]), "през Ботев")]),
    Array(22).fill("не"), "М-38: друг предлог – друг смисъл");
  eq([r(brain, "в главата"), r(brain, "глава"), r(brain, "в глава"), r(west, "на запад"), r(west, "запад"), r(west, "към запад"), r(tooth, "при зъболекаря"), r(tooth, "при зъболекарят"), r(pot, "до прозореца"), r(T("На какво се возят малките деца?", ["столче", "в столче"]), "на столче"), r(T("В кое село е роден?", ["Жеравна"]), "в с. Жеравна"), r(valley, "на Струма"), r(valley, "на р. Струма"), r(bread, "във пекарната")],
    ["да", "да", "да", "да", "да", "да", "да", "пълен", "да", "да", "пълен", "пълен", "пълен", "пълен"], "М-38: без предлог или с искания предлог – вярно");
  var which = T("Коя дума свързва двете изречения? Напиши една дума.", ["което"]);
  eq([r(which, "което"), r(which, "което то"), r(which, "това е което"), r(T("Как се казва знакът?", ["точка"]), "тя е точка")], ["да", "не", "да", "да"], "М-38: „което то“ не е отговор");
  eq([r(T("Членувай думата „град“ с пълен член.", ["градът"]), "града"), r(T("Напиши „град“ с кратък член?", ["града"]), "градът"), r(T("Допълни: „Отивам … морето.“", ["на"]), "на морето"), r(T("Как се изговаря „град“?", ["грат"]), "грата"),
    r(T("Каква е формата за множествено число на „стол“?", ["столове"]), "столовете"), r(T("Кой предлог липсва?", ["във"]), "в"), r(T("Коя дума е излишна?", ["обратно"]), "обратното"), r(T("Как се казва?", ["Рила"], { caseSensitive: true }), "Рилата")],
    ["не", "не", "не", "не", "не", "не", "не", "не"], "М-35: където се пита за самата форма, нищо не е разхлабено");

  var kid = { type: "number", prompt: "Кой е номерът на Националната телефонна линия за деца?", answer: 116111, hints: ["а", "б"], explanation: "116 111" }, kidT = T("Кой е безплатният телефон за деца?", ["116 111"]);
  var sos = { type: "number", prompt: "Кой е номерът за спешна помощ?", answer: 112, hints: ["а", "б"], explanation: "112" };
  function so(ex, u) { var c = E.checkAnswer(ex, u); return [c.correct, !!c.invalid, c.sos || ""]; }
  eq([so(kid, "112"), so(kidT, "112"), so(sos, "116 111"), so(sos, "116111"), so(kid, "113"), so(sos, "112"), so({ type: "number", prompt: "Колко грама CaO?", answer: 112 }, "116111")],
    [[false, true, "112"], [false, true, "112"], [false, true, "116111"], [false, true, "116111"], [false, false, ""], [true, false, ""], [false, false, ""]], "М-36: 112 и 116 111 не се броят за грешка, когато са разменени");
  eq([kid, kidT].map(function (ex) { return ["116-111", "116 - 111", "116 – 111", "116 111", "116111"].every(function (u) { return E.checkAnswer(ex, u).correct; }); })
    .concat(E.checkAnswer(kid, "116-112").correct, E.checkAnswer(kidT, "111-116").correct, so(sos, "116-111")[2],
      ["5", 5].map(function (a) { return E.checkAnswer({ type: a === 5 ? "number" : "text", prompt: "Колко е разликата?", answer: a }, "9-4").correct; }), E.checkAnswer({ type: "number", prompt: "Колко е 12?", answer: 12 }, "1-2").correct),
    [true, true, false, false, "116111", false, false, false], "„116-111“ и „116 - 111“ са телефонът 116 111");
  var ses = E.startPractice("math.a.one", 6); ses.items[0].exercise = kid;
  var sr = E.submitAnswer(ses, "112", {});
  eq([sr.invalid, sr.sos, ses.index, ses.answers.length], [true, "112", 0, 0], "М-36: 112 не е опит – задачата остава, нищо не се записва");
})();

// ---- v0.7.0: задачи от друг файл и картинка в задачата ----
(function () {
  console.log("v0.7.0: задачи с картинка");
  var x = makeCtx(fakeStorage(false)), K = x.ctx.KOREN, E = x.E;
  function pic(alt, more) { return Object.assign({ type: "number", prompt: "Колко е часът?", answer: 3, hints: ["а", "б"], explanation: "Виж.", fig: { alt: alt, svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 9 9"></svg>' } }, more || {}); }
  function skill(id, gen) { var s = { id: id, subject: "math", unitId: "math.a", grade: 1, title: id, prereqs: [], lesson: [], exercises: [pic("обикновена", { fig: undefined })] }; if (gen) s.generator = gen; return s; }
  K.registerTasks({ "math.x.before": [pic("първа"), pic("втора")] });
  K.registerGenerator("own1", function () { return pic("обикновена", { prompt: "Своя", fig: undefined }); });
  K.registerTaskGenerator("math.x.before", "pic1", function () { return pic("от генератор", { prompt: "Нова" }); });
  K.registerSkills([skill("math.x.before", "own1"), skill("math.x.after")]);
  K.registerTasks({ "math.x.after": [pic("трета")] });
  K.registerTaskGenerator("math.x.after", "pic2", function () { return pic("от генератор"); });
  var S = {}; K.content.skills.forEach(function (s) { S[s.id] = s; });
  eq([S["math.x.before"].exercises.length, S["math.x.after"].exercises.length, S["math.x.before"].generator, S["math.x.after"].generator], [3, 2, "mix:math.x.before", "pic2"], "задачите се добавят и преди, и след файла на предмета");
  var got = {}, rng = E.makeRng(5); for (var i = 0; i < 40; i++) got[E._runGenerator("mix:math.x.before", rng).prompt] = 1;
  eq(Object.keys(got).sort(), ["Нова", "Своя"], "двата генератора се редуват");
  var many = E.startPractice("math.x.before", 5);
  ok(many && many.items.filter(function (it) { return it.exercise.prompt === "Колко е часът?" && it.exercise.fig; }).length === 2, "две картинки с едно условие и един отговор са различни задачи");
  eq([E.validateExercise(pic("")).length, E.validateExercise(pic("ок", { fig: { alt: "ок", svg: "<img>" } })).length, E.validateExercise(pic("ок")).length], [1, 1, 0], "картинка без описание или без SVG е грешка");
})();

later.reduce(function (p, fn) { return p.then(fn); }, Promise.resolve()).catch(function (e) { ok(false, "грешка в проверка: " + (e && e.stack)); }).then(function () {
  console.log((failed ? "НЕУСПЕХ" : "УСПЕХ") + ": " + passed + " проверки минаха, " + failed + " не минаха.");
  process.exit(failed ? 1 : 0);
});
