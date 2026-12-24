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
  K.registerGenerator = function (name, fn) { K.content.generators[name] = fn; };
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
