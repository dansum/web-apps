/* Корен — интерфейс (KOREN.ui). Собственик: агент Интерфейс.
   Hash рутер, екрани, SVG карта на знанието, упражнения.
   Правило: всеки динамичен текст минава през esc(); HTML от съдържанието — само през sanitize(). */
window.KOREN = window.KOREN || {};
(function (K) {
  "use strict";

  var ui = K.ui = K.ui || {};
  var app;            // <div id="app">
  var started = false;
  var firstRender = true;
  var mapCleanup = null;  // функция за махане на слушатели на картата

  /* ================= Помощни ================= */

  function esc(s) {
    if (s === null || s === undefined) return "";
    return String(s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  ui.esc = esc;

  function eng() { return K.engine; }

  function levels() {
    var e = eng();
    return (e && e.LEVELS) || [
      { id: 0, name: "Не е започнато" }, { id: 1, name: "Опитано" }, { id: 2, name: "Запознат" },
      { id: 3, name: "Владее" }, { id: 4, name: "Усвоено" }
    ];
  }
  function levelName(n) { var L = levels()[n]; return L ? L.name : ""; }
  ui.levelName = levelName;

  function navigate(hash) {
    if (location.hash === hash) render(); else location.hash = hash;
  }
  ui.navigate = navigate;

  function subjectColor(id) {
    var s = safe(function () { return eng().getSubject(id); });
    return (s && s.color) || "var(--sky)";
  }
  ui.subjectColor = subjectColor;

  // Цвят: приемаме само #RGB/#RRGGBB (цветът на предмета идва от съдържанието), за да е безопасно в style атрибут.
  function cssColor(c) { return /^#[0-9a-fA-F]{3}([0-9a-fA-F]{3})?$/.test(c || "") ? c : "var(--sky)"; }

  // Цветът на предмета е CSS променлива в style.css (:root, --subj-<id>). Ако я няма (нов предмет) —
  // ползваме subject.color от съдържанието.
  function subjColorCss(id, fallback) {
    if (/^[a-z0-9-]+$/.test(id || "")) {
      var v = safe(function () { return getComputedStyle(document.documentElement).getPropertyValue("--subj-" + id).trim(); }, "");
      if (v) return "var(--subj-" + id + ")";
    }
    if (!fallback) { var s = safe(function () { return eng().getSubject(id); }); fallback = s && s.color; }
    return cssColor(fallback);
  }
  ui.subjColorCss = subjColorCss;

  function safe(fn, fallback) {
    try { var v = fn(); return v === undefined ? fallback : v; }
    catch (err) { console.warn("[Корен/Интерфейс]", err); return fallback; }
  }

  function skillState(id) {
    return safe(function () { return eng().getSkillState(id); }, null) || { level: 0, points: 0 };
  }
  function isUnlocked(id) { return safe(function () { return eng().isUnlocked(id); }, true) !== false; }

  function lvlPill(level, locked) {
    if (locked) return '<span class="lvl lvl-locked"><span aria-hidden="true">🔒</span> Заключено</span>';
    var n = Math.max(0, Math.min(4, level | 0));
    return '<span class="lvl lvl-' + n + '">' + (n === 4 ? '<span aria-hidden="true">★</span> ' : "") + esc(levelName(n)) + "</span>";
  }

  function skillLink(id, cls) {
    var sk = safe(function () { return eng().getSkill(id); });
    var title = sk ? sk.title : id;
    return '<a class="' + (cls || "") + '" href="#/skill/' + encodeURIComponent(id) + '">' + esc(title) + "</a>";
  }

  /* ---------- Напредък в курса и в раздела (като в Кан Академия) ---------- */
  // Ядро дава courseMastery(subjectId) и unitMastery(unitId). Докато ги няма — смятаме сами:
  // точки по нивата (0/0/50/80/100) ÷ (100 × броя умения).
  function levelPoints(n) {
    var L = levels()[n];
    if (L && typeof L.points === "number") return L.points;
    return [0, 0, 50, 80, 100][n] || 0;
  }
  function computeMastery(skills) {
    var counts = [0, 0, 0, 0, 0], pts = 0;
    skills.forEach(function (sk) {
      var lv = Math.max(0, Math.min(4, skillState(sk.id || sk).level | 0));
      counts[lv]++; pts += levelPoints(lv);
    });
    var max = 100 * skills.length;
    return { percent: max ? 100 * pts / max : 0, counts: counts, points: pts, maxPoints: max, total: skills.length };
  }
  function normMastery(r, skills) {
    var base = computeMastery(skills);
    if (typeof r === "number" && isFinite(r)) { base.percent = r; return base; }
    if (r && typeof r === "object") {
      if (typeof r.percent === "number" && isFinite(r.percent)) base.percent = r.percent;
      if (Array.isArray(r.counts) && r.counts.length === 5) base.counts = r.counts.map(function (x) { return x | 0; });
    }
    base.percent = Math.max(0, Math.min(100, base.percent));
    return base;
  }
  function courseMastery(subjectId) {
    var e = eng();
    var skills = safe(function () { return e.getSkills({ subject: subjectId }); }, []) || [];
    var r = null;
    if (typeof e.courseMastery === "function") r = safe(function () { return e.courseMastery(subjectId); }, null);
    else if (typeof e.subjectMastery === "function") r = safe(function () { return e.subjectMastery(subjectId); }, null);
    return normMastery(r, skills);
  }
  function unitMastery(unitId) {
    var e = eng();
    var skills = safe(function () { return e.getSkills({ unitId: unitId }); }, []) || [];
    var r = typeof e.unitMastery === "function" ? safe(function () { return e.unitMastery(unitId); }, null) : null;
    return normMastery(r, skills);
  }
  ui.courseMastery = courseMastery;
  ui.unitMastery = unitMastery;

  // Сегментирана лента: Усвоено, Владее, Запознат, Опитано (отляво надясно), останалото е сиво.
  function stackedBar(m) {
    var total = m.total || m.counts.reduce(function (a, b) { return a + b; }, 0) || 1;
    var label = "Усвоено в курса: " + Math.round(m.percent) + " процента. " +
      [4, 3, 2, 1, 0].map(function (i) { return levelName(i) + ": " + (m.counts[i] | 0); }).join(", ");
    return '<div class="stacked-bar" role="img" aria-label="' + esc(label) + '">' +
      [4, 3, 2, 1].map(function (i) {
        return m.counts[i] ? '<span class="seg-' + i + '" style="width:' + (100 * m.counts[i] / total).toFixed(2) + '%"></span>' : "";
      }).join("") + "</div>";
  }
  function masteryBlock(m, label) {
    return '<div class="mastery"><div class="mastery-head"><span class="mastery-pct">' + Math.round(m.percent) + '%</span>' +
      '<span class="mastery-label">' + esc(label) + "</span></div>" + stackedBar(m) +
      '<div class="mastery-legend" aria-hidden="true">' + [4, 3, 2, 1, 0].map(function (i) {
        return '<span><span class="dot seg-' + i + '"></span>' + esc(levelName(i)) + ": " + (m.counts[i] | 0) + "</span>";
      }).join("") + "</div></div>";
  }

  // Връзки между предметите: {from, to} където from е предпоставка от друг предмет.
  function crossLinks(subjectId) {
    var e = eng(), out = [];
    var all = safe(function () { return e.getSkills({}); }, []) || [];
    all.forEach(function (sk) {
      (sk.prereqs || []).forEach(function (pid) {
        var p = safe(function () { return e.getSkill(pid); });
        if (!p || p.subject === sk.subject) return;
        if (!subjectId || p.subject === subjectId || sk.subject === subjectId) out.push({ from: p, to: sk });
      });
    });
    return out;
  }

  /* ---------- v0.3: класове, планирани умения, пътища (с резерва, докато Ядро ги няма) ---------- */

  // Функция от ядрото или null (кодът работи и преди Ядро да я добави).
  function api(name) {
    var e = eng();
    return e && typeof e[name] === "function" ? function () { return e[name].apply(e, arguments); } : null;
  }
  function getSkill(id) { return safe(function () { return eng().getSkill(id); }, null); }
  function getSkillsF(filter) { return safe(function () { return eng().getSkills(filter || {}); }, []) || []; }
  function subjectsList() { return safe(function () { return eng().getSubjects(); }, []) || []; }
  function subjectOf(id) { return safe(function () { return eng().getSubject(id); }, null); }
  function validGrade(g) { g = parseInt(g, 10); return g >= 1 && g <= 12 ? g : 0; }

  // Може ли умението да се упражнява (има урок и задачи)? Planned умения — не.
  function canPractice(id) {
    var f = api("isPracticable");
    if (f) { var r = safe(function () { return f(id); }, null); if (typeof r === "boolean") return r; }
    var sk = getSkill(id);
    return !!sk && !sk.planned && (((sk.exercises || []).length > 0) || !!sk.generator);
  }
  ui.canPractice = canPractice;

  // Класовете с умения (за предмет или за всички).
  function gradesOf(subjectId) {
    var f = api("grades"), seen = {}, out = [];
    var r = f ? safe(function () { return f(subjectId || null); }, null) : null;
    var src = Array.isArray(r) && r.length ? r : getSkillsF(subjectId ? { subject: subjectId } : {}).map(function (s) { return s.grade; });
    src.forEach(function (g) { g = validGrade(g); if (g && !seen[g]) { seen[g] = 1; out.push(g); } });
    return out.sort(function (a, b) { return a - b; });
  }

  // Класът на ученика (по избор) — в storage "ui" → grade.
  function studentGrade() { return validGrade(uiPrefs().grade); }
  function setStudentGrade(g) { setUiPref("grade", validGrade(g) || null); }

  // Източник на умението: „УП Математика, 5 кл., стр. 4, тема 1.2“.
  function sourceText(src) {
    if (!src || typeof src !== "object") return "";
    var parts = [];
    if (src.doc) parts.push(String(src.doc));
    if (src.page) parts.push("стр. " + src.page);
    if (src.topic) parts.push("тема " + src.topic);
    return parts.join(", ");
  }

  // Дата за хора: „12 декември“ (или „днес“).
  function humanDate(t) {
    var d = typeof t === "number" ? new Date(t) : new Date(String(t || ""));
    if (isNaN(d.getTime())) return "";
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var day = new Date(d.getTime()); day.setHours(0, 0, 0, 0);
    var diff = Math.round((day - today) / 864e5);
    if (diff <= 0) return "днес";
    if (diff === 1) return "утре";
    var M = ["януари", "февруари", "март", "април", "май", "юни", "юли", "август", "септември", "октомври", "ноември", "декември"];
    return d.getDate() + " " + M[d.getMonth()] + (d.getFullYear() !== today.getFullYear() ? " " + d.getFullYear() : "");
  }

  /* ----- Препитване ----- */
  function dueRetest() {
    var f = api("dueForRetest");
    var r = f ? safe(function () { return f(); }, []) : [];
    return (Array.isArray(r) ? r : []).map(function (x) { return typeof x === "string" ? x : x && (x.skillId || x.id); })
      .filter(function (id) { return id && getSkill(id); });
  }

  /* ----- Пътища: Учебна програма на МОН, учебник, мой учебник ----- */
  var PATH_KIND = { mon: "Учебна програма на МОН", textbook: "Учебник", custom: "Мой учебник" };

  // Пътят на МОН (резерва): глави = разделите на класа, умения по order.
  function monPathFallback(subjectId, grade) {
    var skills = getSkillsF({ subject: subjectId }).filter(function (s) { return (s.grade | 0) === grade; });
    var byUnit = {}, units = [];
    skills.forEach(function (s, i) {
      if (!byUnit[s.unitId]) { byUnit[s.unitId] = { unitId: s.unitId, skills: [], first: i }; units.push(byUnit[s.unitId]); }
      byUnit[s.unitId].skills.push(s);
    });
    units.forEach(function (u) {
      var uo = safe(function () { return eng().getUnit(u.unitId); }, null);
      u.title = uo ? uo.title : "Раздел";
      u.order = uo && typeof uo.order === "number" ? uo.order : 1e6 + u.first;
      u.skills.sort(function (a, b) { return (a.order || 1e6) - (b.order || 1e6); });
    });
    units.sort(function (a, b) { return a.order - b.order || a.first - b.first; });
    return { id: "mon", kind: "mon", title: PATH_KIND.mon, subject: subjectId, grade: grade,
      chapters: units.map(function (u) { return { title: u.title, unitId: u.unitId, skills: u.skills.map(function (s) { return s.id; }) }; }) };
  }

  function localCustomPaths() {
    var v = uiPrefs().customPaths;
    return Array.isArray(v) ? v.filter(function (p) { return p && typeof p === "object" && p.id && Array.isArray(p.chapters); }) : [];
  }
  function engineHasCustom() { return !!(api("saveCustomPath") && api("paths")); }

  function pathsFor(subjectId, grade) {
    var f = api("paths"), list = null;
    if (f) {
      var r = safe(function () { return f(subjectId, grade); }, null);
      if (Array.isArray(r)) list = r.filter(function (p) { return p && p.id && Array.isArray(p.chapters); });
    }
    if (!list || !list.length) list = [monPathFallback(subjectId, grade)];
    if (!engineHasCustom()) {
      localCustomPaths().forEach(function (p) {
        if (p.subject === subjectId && (!validGrade(p.grade) || validGrade(p.grade) === grade)) list.push(p);
      });
    }
    return list;
  }

  function activePathId(subjectId, grade, list) {
    var f = api("activePath"), id = null;
    if (f) {
      var r = safe(function () { return f(subjectId, grade); }, null);
      id = r && typeof r === "object" ? r.id : r;
    } else {
      var ap = uiPrefs().activePaths || {};
      id = ap[subjectId + "|" + grade] || null;
    }
    list = list || pathsFor(subjectId, grade);
    var ok = list.some(function (p) { return p.id === id; });
    return ok ? id : (list[0] && list[0].id);
  }

  function setActive(subjectId, grade, pathId) {
    var f = api("setActivePath");
    if (f) { safe(function () { return f(subjectId, grade, pathId); }); return; }
    var ap = uiPrefs().activePaths;
    ap = ap && typeof ap === "object" && !Array.isArray(ap) ? ap : {};
    ap[subjectId + "|" + grade] = pathId;
    setUiPref("activePaths", ap);
  }

  // Всички „Мой учебник“ (за списъка).
  function allCustomPaths() {
    if (!engineHasCustom()) return localCustomPaths();
    var lf = api("customPaths");
    if (lf) { var r = safe(function () { return lf(); }, null); if (Array.isArray(r)) return r.filter(function (p) { return p && p.id; }); }
    var seen = {}, out = [];
    subjectsList().forEach(function (s) {
      gradesOf(s.id).forEach(function (g) {
        (safe(function () { return eng().paths(s.id, g); }, []) || []).forEach(function (p) {
          if (p && p.kind === "custom" && p.id && !seen[p.id]) { seen[p.id] = 1; out.push(p); }
        });
      });
    });
    return out;
  }
  function findCustomPath(id) {
    var f = null;
    allCustomPaths().forEach(function (p) { if (p.id === id) f = p; });
    return f;
  }
  function saveCustom(path) {
    var clean = { id: path.id || undefined, kind: "custom", title: path.title, subject: path.subject,
      grade: validGrade(path.grade) || null, chapters: path.chapters.map(function (c) { return { title: c.title, skills: c.skills.slice() }; }) };
    if (!clean.id) delete clean.id;
    var f = api("saveCustomPath");
    if (f) {
      var r = safe(function () { return f(clean); }, null);
      if (r && typeof r === "object" && r.id) return r;
      if (typeof r === "string" && r) { clean.id = r; return clean; }
      if (r === false || r === null) return null;
      return clean.id ? clean : null;
    }
    if (!clean.id) clean.id = "custom-" + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36);
    var list = localCustomPaths().filter(function (p) { return p.id !== clean.id; });
    list.push(clean);
    setUiPref("customPaths", list);
    return clean;
  }
  function deleteCustom(id) {
    var f = api("deleteCustomPath");
    if (f) { safe(function () { return f(id); }); return; }
    setUiPref("customPaths", localCustomPaths().filter(function (p) { return p.id !== id; }));
  }

  function pathLabel(p) {
    if (!p) return "";
    if (p.kind === "mon") return p.title || PATH_KIND.mon;
    return (PATH_KIND[p.kind] || "Път") + (p.title && p.title !== PATH_KIND[p.kind] ? ": " + p.title : "");
  }

  /* ---------- Санитайзер за доверено съдържание ---------- */
  var LESSON_TAGS = { P:1, B:1, I:1, U:1, EM:1, STRONG:1, UL:1, OL:1, LI:1, BR:1, SUB:1, SUP:1, CODE:1, TABLE:1, TBODY:1, THEAD:1, TR:1, TD:1, TH:1 };
  var INLINE_TAGS = { B:1, I:1, U:1, EM:1, STRONG:1, BR:1, SUB:1, SUP:1, CODE:1 };
  var DROP_TAGS = { SCRIPT:1, STYLE:1, IFRAME:1, OBJECT:1, EMBED:1, TEMPLATE:1, NOSCRIPT:1, SVG:1, MATH:1, LINK:1, META:1 };

  // Връща DocumentFragment само с разрешени тагове и без атрибути (освен colspan/rowspan с числа).
  function sanitize(html, allowed) {
    allowed = allowed || LESSON_TAGS;
    var tpl = document.createElement("template");
    tpl.innerHTML = String(html == null ? "" : html); // template е инертен: не изпълнява скриптове и не зарежда ресурси
    var out = document.createDocumentFragment();
    (function walk(src, dst) {
      for (var n = src.firstChild; n; n = n.nextSibling) {
        if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); continue; }
        if (n.nodeType !== 1) continue;
        var tag = n.tagName.toUpperCase();
        if (DROP_TAGS[tag]) continue;
        if (allowed[tag]) {
          var el = document.createElement(tag.toLowerCase());
          if (tag === "TD" || tag === "TH") {
            ["colspan", "rowspan"].forEach(function (a) {
              var v = n.getAttribute(a);
              if (v && /^\d{1,2}$/.test(v)) el.setAttribute(a, v);
            });
          }
          walk(n, el);
          dst.appendChild(el);
        } else {
          walk(n, dst); // непознат таг: пазим само съдържанието
        }
      }
    })(tpl.content, out);
    return out;
  }
  ui.sanitize = sanitize;
  function inline(html) { return sanitize(html, INLINE_TAGS); }

  // Попълва <... data-slot="x"> с фрагменти.
  function fill(root, slots) {
    Object.keys(slots).forEach(function (k) {
      var el = root.querySelector('[data-slot="' + k + '"]');
      if (el) el.appendChild(slots[k]);
    });
  }

  function setTitle(t) { document.title = (t ? t + " — " : "") + "Корен | Образование без раници"; }

  function comingSoon(title) {
    return '<h1 class="page-title">' + esc(title) + '</h1><div class="empty"><p><b>Скоро!</b></p><p>Този раздел се подготвя. Междувременно разгледай <a href="#/map">картата на знанието</a>.</p></div>';
  }

  function notFound(what) {
    return '<div class="empty"><p><b>Не намерихме ' + esc(what) + '.</b></p><p><a class="btn btn-primary" href="#/">Към началото</a></p></div>';
  }

  /* ================= Рутер ================= */

  var routes = [
    [/^\/?$/, viewHome],
    [/^\/subjects$/, viewSubjects],
    [/^\/map$/, function () { viewMap(); }],
    [/^\/subject\/([^/]+)$/, function (m) { viewSubjectRoute(m[1]); }],
    [/^\/skill\/([^/]+)$/, function (m) { viewSkill(m[1]); }],
    [/^\/practice\/([^/]+)$/, function (m) { viewSession("practice", m[1]); }],
    [/^\/quiz\/([^/]+)$/, function (m) { viewSession("quiz", m[1]); }],
    [/^\/challenge\/([^/]+)$/, function (m) { viewSession("challenge", m[1]); }],
    [/^\/review$/, function () { viewSession("review", null); }],
    [/^\/retest$/, function () { viewSession("retest", null); }],
    [/^\/placement$/, function () { viewPlacementPick(); }],
    [/^\/placement\/go$/, function () { viewSession("placement", Q); }],
    [/^\/mybook$/, function () { viewMyBooks(); }],
    [/^\/mybook\/([^/]+)$/, function (m) { viewMyBookEdit(m[1]); }],
    [/^\/progress$/, function () { viewMentor("progress"); }],
    [/^\/mentor$/, function () { viewMentor("mentor"); }],
    [/^\/teacher$/, function () { viewMentor("teacher"); }]
  ];

  var NAV_FOR = { "": "home", subjects: "subjects", map: "map", subject: "subjects", skill: "map",
    practice: "map", quiz: "map", challenge: "map", review: "home", retest: "home", placement: "subjects",
    mybook: "subjects", progress: "progress", mentor: "mentor", teacher: "teacher" };

  // Адрес: #/път?ключ=стойност. Q държи параметрите на текущия маршрут.
  var Q = {};
  function rawRoute() {
    var h = location.hash || "#/";
    if (h.indexOf("#/") !== 0) h = "#/";
    return h.replace(/^#/, "");
  }
  function currentPath() {
    var p = rawRoute().split("?")[0];
    if (p.charAt(0) !== "/") p = "/" + p;
    return p;
  }
  function currentQuery() {
    var r = rawRoute(), i = r.indexOf("?"), q = {};
    if (i < 0) return q;
    r.slice(i + 1).split("&").forEach(function (kv) {
      var j = kv.indexOf("="), k = safeDecode(j < 0 ? kv : kv.slice(0, j)), v = j < 0 ? "" : safeDecode(kv.slice(j + 1).replace(/\+/g, " "));
      if (/^[a-z]{1,4}$/.test(k)) q[k] = v.slice(0, 200);
    });
    return q;
  }
  function qs(obj) {
    var parts = [];
    Object.keys(obj).forEach(function (k) {
      if (obj[k] !== null && obj[k] !== undefined && obj[k] !== "") parts.push(k + "=" + encodeURIComponent(obj[k]));
    });
    return parts.length ? "?" + parts.join("&") : "";
  }
  // Сменя адреса без ново показване (филтри на картата и др.).
  function replaceHash(hash) {
    try { history.replaceState(null, "", hash); } catch (e) { /* без история */ }
  }

  function render() {
    var rawHash = location.hash || "";
    if (rawHash && rawHash.indexOf("#/") !== 0 && !firstRender) return; // напр. #main — не е маршрут
    if (mapCleanup) { mapCleanup(); mapCleanup = null; }
    hideTooltip();
    var path = currentPath();
    Q = currentQuery();
    var first = path.split("/")[1] || "";
    var navKey = NAV_FOR[first] || "";
    document.querySelectorAll(".main-nav a").forEach(function (a) {
      if (a.getAttribute("data-route") === navKey) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    var nav = document.getElementById("main-nav");
    var tgl = document.querySelector(".nav-toggle");
    if (nav) nav.classList.remove("open");
    if (tgl) tgl.setAttribute("aria-expanded", "false");

    if (!eng()) {
      app.innerHTML = '<div class="empty"><p><b>Ядрото на Корен още не е заредено.</b></p><p class="muted">Опитай да презаредиш страницата.</p></div>';
      return;
    }
    var handled = false;
    for (var i = 0; i < routes.length && !handled; i++) {
      var m = path.match(routes[i][0]);
      if (m) {
        var args = m.map(function (x, j) { return j === 0 ? x : safeDecode(x); });
        try { routes[i][1](args); }
        catch (err) {
          console.error("[Корен/Интерфейс] Грешка при показване на", path, err);
          app.innerHTML = '<div class="empty"><p><b>Нещо се обърка при зареждането на тази страница.</b></p><p><a class="btn btn-primary" href="#/">Към началото</a></p></div>';
        }
        handled = true;
      }
    }
    if (!handled) { setTitle("Няма такава страница"); app.innerHTML = notFound("тази страница"); }

    if (!firstRender) {
      window.scrollTo(0, 0);
      var h1 = app.querySelector("h1");
      if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
    }
    firstRender = false;
  }

  function safeDecode(s) { try { return decodeURIComponent(s); } catch (e) { return s; } }

  /* ================= Начало ================= */

  function greeting() {
    var h = new Date().getHours();
    if (h < 11) return "Добро утро!";
    if (h < 18) return "Добър ден!";
    return "Добър вечер!";
  }

  // Седемте предмета по спецификацията — за карта „Скоро“, ако файлът на предмета още липсва.
  var PLANNED = [
    { id: "math", name: "Математика" },
    { id: "physics", name: "Физика" },
    { id: "chemistry", name: "Химия" },
    { id: "biology", name: "Биология" },
    { id: "history", name: "История" },
    { id: "bulgarian", name: "Български език и литература" },
    { id: "geography", name: "География" }
  ];

  function gradeRange(skills) {
    var g = skills.map(function (s) { return s.grade | 0; }).filter(function (x) { return x > 0; });
    if (!g.length) return "";
    var lo = Math.min.apply(null, g), hi = Math.max.apply(null, g);
    return lo === hi ? lo + " клас" : lo + "–" + hi + " клас";
  }

  function linkedSubjects(subjectId) {
    var seen = {}, out = [];
    crossLinks(subjectId).forEach(function (l) {
      var other = l.from.subject === subjectId ? l.to.subject : l.from.subject;
      if (!seen[other]) { seen[other] = 1; out.push(other); }
    });
    return out;
  }

  function subjectCards(opts) {
    opts = opts || {};
    var e = eng();
    var subs = safe(function () { return e.getSubjects(); }, []) || [];
    if (!subs.length && !opts.planned) return '<div class="empty">Предметите се подготвят.</div>';
    var have = {};
    subs.forEach(function (s) { have[s.id] = 1; });
    var html = subs.map(function (s) {
      var skills = safe(function () { return e.getSkills({ subject: s.id }); }, []) || [];
      var units = safe(function () { return e.getUnits(s.id); }, []) || [];
      var m = courseMastery(s.id);
      var pct = Math.round(m.percent);
      var c = subjColorCss(s.id, s.color);
      var linked = opts.links ? linkedSubjects(s.id).map(function (id) {
        var o = safe(function () { return e.getSubject(id); });
        return o ? o.name : null;
      }).filter(Boolean) : [];
      return '<a class="card subject-card" style="--c:' + c + '" href="#/subject/' + encodeURIComponent(s.id) + '">' +
        '<div class="subject-head"><span class="subject-icon" aria-hidden="true">' + esc(s.icon || "📘") + '</span>' +
        '<div><h3>' + esc(s.name) + '</h3><span class="subject-meta muted small"><span>' + units.length + " " + (units.length === 1 ? "раздел" : "раздела") +
        "</span><span>" + skills.length + " умения</span>" + (gradeRange(skills) ? "<span>" + esc(gradeRange(skills)) + "</span>" : "") + "</span></div></div>" +
        '<div class="subject-progress">' + stackedBar(m) + '<span class="percent">' + pct + '%<span class="sr-only"> от курса</span></span></div>' +
        (linked.length ? '<p class="small muted" style="margin:0">Връзки: ' + esc(linked.join(", ")) + "</p>" : "") +
        "</a>";
    }).join("");
    if (opts.planned) {
      html += PLANNED.filter(function (p) { return !have[p.id]; }).map(function (p) {
        return '<div class="card subject-card soon" style="--c:' + subjColorCss(p.id) + '" aria-disabled="true">' +
          '<div class="subject-head"><span class="subject-icon" aria-hidden="true">📘</span>' +
          "<div><h3>" + esc(p.name) + '</h3><span class="muted small">Скоро</span></div></div></div>';
      }).join("");
    }
    return '<div class="card-grid">' + html + "</div>";
  }

  function nextItem(id, reason) {
    var sk = safe(function () { return eng().getSkill(id); });
    if (!sk) return "";
    var st = skillState(id);
    return '<a class="next-item" style="--c:' + subjColorCss(sk.subject) + '" href="#/skill/' + encodeURIComponent(id) + '">' +
      '<span class="dot" aria-hidden="true"></span><span class="ni-body"><span class="ni-title">' + esc(sk.title) + "</span>" +
      (reason ? '<br><span class="ni-reason">' + esc(reason) + "</span>" : "") + "</span>" + lvlPill(st.level) + "</a>";
  }

  function viewHome() {
    setTitle("");
    var e = eng();
    var t = safe(function () { return e.totals(); }, null) || {};
    var next = safe(function () { return e.nextUp(null, 5); }, []) || [];
    var due = safe(function () { return e.dueForReview(); }, []) || [];

    var html = '<section class="hero"><h1>' + esc(greeting()) + " Какво ще научиш днес?</h1>" +
      "<p>Всеки може да научи всичко — стъпка по стъпка. Избери умение от картата или продължи оттам, където спря.</p>" +
      '<p><span class="stat-inline"><b>' + (t.points | 0) + '</b> точки</span>' +
      '<span class="stat-inline"><b>' + (t.streakDays | 0) + '</b> ' + ((t.streakDays | 0) === 1 ? "ден" : "дни") + ' поред</span></p>' +
      '<div class="row"><a class="btn btn-secondary" href="#/map">Към картата на знанието</a></div></section>';

    if (e.isPersistent && e.isPersistent() === false) {
      html += '<p class="lock-note" role="note">Този браузър не позволява запис — напредъкът ще се загуби, когато затвориш страницата.</p>';
    }
    // „Продължи оттук“: последно упражняваното незавършено умение (не повтаря „План за днес“).
    var last = null, lastT = 0;
    (safe(function () { return e.getSkills({}); }, []) || []).forEach(function (sk) {
      var id = typeof sk === "string" ? sk : sk.id;
      var st = skillState(id);
      var t = st.lastPracticed ? +new Date(st.lastPracticed) : 0;
      if (t > lastT && (st.level | 0) < 4) { lastT = t; last = id; }
    });
    var plan = (K.mentor && typeof K.mentor.todayPlan === "function") ? (safe(function () { return K.mentor.todayPlan(5); }, []) || []) : [];
    plan = plan.filter(function (p) { return p && p.skillId && p.skillId !== last && safe(function () { return e.getSkill(p.skillId); }); }).slice(0, 5);
    if (plan.length) {
      var KIND = { review: "Преговор", "new": "Ново", "continue": "Продължи" };
      html += '<section class="card today-plan"><div class="row"><h2 style="margin:0">План за днес</h2><span class="spacer"></span>' +
        '<a class="btn btn-ghost btn-small" href="#/mentor">Към ментора →</a></div><ol class="list-plain plan-list">' +
        plan.map(function (p) { return "<li>" + nextItem(p.skillId, p.why || KIND[p.kind] || "") + "</li>"; }).join("") +
        "</ol></section>";
    }
    var cont = "";
    if (last) {
      var lsk = e.getSkill(last), lst = skillState(last);
      cont = '<section class="card continue-card" style="--c:' + subjColorCss(lsk.subject) + '"><h2>Продължи оттук</h2>' +
        '<p class="continue-title">' + esc(lsk.title) + " " + lvlPill(lst.level) + "</p>" +
        (lsk.summary ? '<p class="muted">' + esc(lsk.summary) + "</p>" : "") +
        '<div class="row"><a class="btn btn-primary" href="#/practice/' + encodeURIComponent(last) + '">Упражнявай</a>' +
        '<a class="btn btn-ghost" href="#/skill/' + encodeURIComponent(last) + '">Към урока</a></div></section>';
    } else if (!plan.length) {
      cont = '<section class="card"><h2>Продължи оттук</h2>' +
        (next.length ? next.map(function (n) { return nextItem(n.skillId, n.reason); }).join("") :
          '<p class="muted">Избери предмет по-долу и започни с първото умение.</p>') + "</section>";
    }
    html += '<div class="home-grid' + (cont ? "" : " single") + '">' + cont;
    html += '<section class="card"><h2>За преговор днес</h2>';
    if (due.length) {
      html += due.slice(0, 5).map(function (id) { return nextItem(id, "Време е за преговор"); }).join("");
      html += '<p style="margin-top:12px"><a class="btn btn-primary" href="#/review">Започни преговор (' + due.length + ")</a></p>";
    } else {
      html += '<p class="muted">Днес няма нищо за преговор. Чудесно! Когато усвоиш умения, тук ще ти напомняме да ги освежиш.</p>';
    }
    html += "</section></div>";

    html += '<h2 class="section-title">Предмети</h2>' + subjectCards();
    app.innerHTML = html;
  }

  function viewSubjects() {
    setTitle("Предмети");
    var links = crossLinks(null).length;
    app.innerHTML = '<h1 class="page-title">Предмети</h1><p class="lead">Избери предмет, за да видиш уменията и напредъка си в него.</p>' +
      subjectCards({ planned: true, links: true }) +
      (links ? '<p class="muted small" style="margin-top:16px">Предметите са свързани: ' + links + ' умения ползват знания от друг предмет. ' +
        '<a href="#/map">Виж връзките на картата</a>.</p>' : "");
  }

  /* ================= Карта на знанието ================= */

  // Скрити предмети на голямата карта (филтър). Пази се само за този раздел на браузъра.
  var MAP_FILTER_KEY = "koren.ui.mapOnly";
  function loadSelected() { try { return sessionStorage.getItem(MAP_FILTER_KEY) || null; } catch (e) { return null; } }
  function saveSelected(id) { try { if (id) sessionStorage.setItem(MAP_FILTER_KEY, id); else sessionStorage.removeItem(MAP_FILTER_KEY); } catch (e) { /* без запис */ } }

  function subjectTabs(active) {
    var subs = safe(function () { return eng().getSubjects(); }, []) || [];
    return '<nav class="subject-tabs tabs-wide" aria-label="Дърво на предмет">' +
      '<a href="#/map"' + (active ? "" : ' aria-current="page"') + ' style="--c:var(--navy)">Всички предмети</a>' +
      subs.map(function (s) {
        return '<a href="#/subject/' + encodeURIComponent(s.id) + '" style="--c:' + subjColorCss(s.id, s.color) + '"' +
          (active === s.id ? ' aria-current="page"' : "") + '><span class="sdot" aria-hidden="true"></span>' + esc(s.name) + "</a>";
      }).join("") + "</nav>";
  }

  // Филтър: „Всички“ или само един предмет. selected = null | subjectId.
  function filterChips(selected) {
    var subs = safe(function () { return eng().getSubjects(); }, []) || [];
    return '<div class="subject-tabs" role="group" aria-label="Покажи на картата">' +
      '<button type="button" data-show-all style="--c:var(--navy)" aria-pressed="' + (selected ? "false" : "true") + '">Всички</button>' +
      subs.map(function (s) {
        return '<button type="button" data-subj="' + esc(s.id) + '" style="--c:' + subjColorCss(s.id, s.color) + '" aria-pressed="' + (selected === s.id ? "true" : "false") + '">' +
          '<span class="sdot" aria-hidden="true"></span>' + esc(s.name) + "</button>";
      }).join("") + "</div>";
  }

  function legend() {
    var items = [0, 1, 2, 3, 4].map(function (n) {
      return '<span class="lg-item"><span class="swatch sw-' + n + '"></span>' + esc(levelName(n)) + "</span>";
    });
    items.push('<span class="lg-item"><span class="swatch sw-locked"></span>Заключено</span>');
    items.push('<span class="lg-item"><span class="line-sample"></span>предпоставка</span>');
    items.push('<span class="lg-item"><span class="line-sample dashed"></span>връзка с друг предмет</span>');
    var open = (window.innerWidth || 1000) >= 600 ? " open" : "";
    return '<details class="map-legend-box"' + open + '><summary>Легенда</summary><div class="map-legend">' + items.join("") + "</div></details>";
  }

  function mapShell(label, hint) {
    return legend() + '<div class="map-wrap"><div class="map-controls" role="group" aria-label="Мащаб на картата">' +
      '<button type="button" class="btn btn-icon" data-zoom="in" aria-label="Увеличи">+</button>' +
      '<button type="button" class="btn btn-icon" data-zoom="out" aria-label="Намали">−</button>' +
      '<button type="button" class="btn btn-icon" data-zoom="fit" aria-label="Покажи цялата карта" title="Цялата карта">⤢</button></div>' +
      '<svg class="map-svg" role="group" aria-label="' + esc(label) + '"></svg>' +
      '<span class="map-hint" aria-hidden="true">' + esc(hint) + "</span></div>";
  }

  function viewMap(subjectId) {
    var e = eng();
    var subj = null;
    if (subjectId) {
      subj = safe(function () { return e.getSubject(subjectId); });
      if (!subj) { setTitle("Няма такъв предмет"); app.innerHTML = notFound("такъв предмет"); return; }
      return viewSubject(subj);
    }
    setTitle("Карта на знанието");
    var subs = safe(function () { return e.getSubjects(); }, []) || [];
    var selected = loadSelected();
    if (!subs.some(function (s) { return s.id === selected; })) selected = null;
    function hiddenList() { return selected ? subs.filter(function (s) { return s.id !== selected; }).map(function (s) { return s.id; }) : []; }

    var allSkills = safe(function () { return e.getSkills({}); }, []) || [];
    var html = '<h1 class="page-title">Карта на знанието</h1>' +
      '<p class="lead">Всички умения и връзките между тях. Пунктирът е връзка между два предмета.</p>';
    html += '<div data-slot-chips>' + filterChips(selected) + "</div>";
    html += '<div class="map-tools"><form class="map-search" role="search" data-map-search>' +
      '<label class="sr-only" for="map-q">Намери умение</label>' +
      '<input id="map-q" type="search" list="map-skills" placeholder="Намери умение…" autocomplete="off">' +
      '<datalist id="map-skills">' + allSkills.map(function (sk) { return '<option value="' + esc(sk.title) + '"></option>'; }).join("") + "</datalist>" +
      '<button type="submit" class="btn btn-secondary btn-small">Намери</button></form>' +
      '<label class="row small" style="gap:6px"><input type="checkbox" data-cross-only> Само връзките между предметите</label></div>';
    html += '<p class="small muted" data-map-msg role="status" aria-live="polite" style="margin:0 0 8px"></p>';
    html += mapShell("Карта на знанието", "Докосни предмет, за да го приближиш · влачи, за да местиш");
    app.innerHTML = html;

    var api = null;
    function draw() {
      var world = worldAll(hiddenList());
      var old = app.querySelector(".map-svg");
      if (!world.nodes.length) {
        old.outerHTML = '<div class="empty map-svg" style="margin:16px;height:auto;min-height:0">Още няма умения за показване.</div>';
        return;
      }
      // Нов svg и нови бутони — без стари слушатели.
      if (mapCleanup) { mapCleanup(); mapCleanup = null; }
      var svg = old.cloneNode(false);
      old.parentNode.replaceChild(svg, old);
      var oc = app.querySelector(".map-controls"), nc = oc.cloneNode(true);
      oc.parentNode.replaceChild(nc, oc);
      api = drawMap(svg, world, nc, { overview: true });
      svg.classList.toggle("cross-only", !!app.querySelector("[data-cross-only]").checked);
    }
    draw();

    app.querySelector("[data-slot-chips]").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      var id = b.hasAttribute("data-show-all") ? null : b.getAttribute("data-subj");
      if (id === selected) return;
      selected = id;
      saveSelected(selected);
      app.querySelector("[data-slot-chips]").innerHTML = filterChips(selected);
      var nb = app.querySelector(b.hasAttribute("data-show-all") ? "[data-show-all]" : '[data-subj="' + b.getAttribute("data-subj") + '"]');
      if (nb) nb.focus();
      draw();
    });
    app.querySelector("[data-cross-only]").addEventListener("change", function (ev) {
      var svg = app.querySelector(".map-svg");
      if (svg) svg.classList.toggle("cross-only", ev.target.checked);
    });
    app.querySelector("[data-map-search]").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var q = app.querySelector("#map-q").value.trim().toLowerCase();
      var msg = app.querySelector("[data-map-msg]");
      msg.textContent = "";
      if (!q) return;
      var hit = null;
      allSkills.forEach(function (sk) { if (!hit && String(sk.title).toLowerCase() === q) hit = sk; });
      allSkills.forEach(function (sk) { if (!hit && String(sk.title).toLowerCase().indexOf(q) >= 0) hit = sk; });
      if (!hit) { msg.textContent = "Няма умение с такова име. Опитай с друга дума."; return; }
      if (selected && selected !== hit.subject) {
        selected = null;
        saveSelected(null);
        app.querySelector("[data-slot-chips]").innerHTML = filterChips(null);
        draw();
      }
      if (api) api.focusNode(hit.id);
      // Връзка към урока — работи и на телефон (там няма Enter).
      msg.textContent = "Намерено: " + hit.title + " (оградено на картата). ";
      var go = document.createElement("a");
      go.href = "#/skill/" + encodeURIComponent(hit.id);
      go.textContent = "Отвори урока";
      msg.appendChild(go);
    });
  }

  /* ----- Свят на картата: възли с центрове в световни координати ----- */

  // Цялата карта: всеки предмет е отделна „лента“ с неговото дърво; лентите се подреждат на редове.
  function worldAll(hidden) {
    var e = eng();
    var off = {};
    (hidden || []).forEach(function (id) { off[id] = 1; });
    var subs = (safe(function () { return e.getSubjects(); }, []) || []).filter(function (s) { return !off[s.id]; });
    var PADB = 24, HEAD = 56, GAP = 56;
    var bands = [];
    subs.forEach(function (s) {
      var L = safe(function () { return e.layout(s.id); }, null);
      if (!L || !L.nodes) return;
      var ns = L.nodes.filter(function (n) { return !n.external; });
      if (!ns.length) return;
      var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      ns.forEach(function (n) {
        var w = n.w || 168, h = n.h || 60;
        var x = typeof n.x === "number" ? n.x : n.cx - w / 2, y = typeof n.y === "number" ? n.y : n.cy - h / 2;
        minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x + w); maxY = Math.max(maxY, y + h);
      });
      var bw = maxX - minX + 2 * PADB, MINW = 440;
      // Тясно дърво: центрираме го в по-широка лента, за да се побере името на предмета.
      if (bw < MINW) { minX -= (MINW - bw) / 2; bw = MINW; }
      bands.push({ subject: s, nodes: ns, minX: minX, minY: minY, w: bw, h: maxY - minY + PADB + HEAD });
    });
    if (!bands.length) return { nodes: [], edges: [], bands: [], width: 0, height: 0 };

    // Ширина на ред според формата на екрана: на телефон — една под друга, на компютър — по няколко в ред.
    var area = 0, maxW = 0;
    bands.forEach(function (b) { area += b.w * b.h; maxW = Math.max(maxW, b.w); });
    var aspect = Math.max(0.6, Math.min(2.2, (window.innerWidth || 1000) / Math.max(300, (window.innerHeight || 700) * 0.7)));
    var rowMax = (window.innerWidth || 1000) < 600 ? maxW : Math.max(maxW, Math.sqrt(area * aspect) * 1.05);
    var x = 0, y = 0, rowH = 0, W = 0;
    bands.forEach(function (b) {
      if (x > 0 && x + b.w > rowMax) { x = 0; y += rowH + GAP; rowH = 0; }
      b.x = x; b.y = y; x += b.w + GAP; rowH = Math.max(rowH, b.h); W = Math.max(W, b.x + b.w);
    });
    var H = y + rowH;

    var nodes = [], byId = {};
    bands.forEach(function (b) {
      b.nodes.forEach(function (n) {
        var w = n.w || 168, h = n.h || 60;
        var x0 = typeof n.x === "number" ? n.x : n.cx - w / 2, y0 = typeof n.y === "number" ? n.y : n.cy - h / 2;
        var nn = { id: n.id, subject: b.subject.id, external: false, w: w, h: h,
          x: b.x + PADB + (x0 - b.minX) + w / 2, y: b.y + HEAD + (y0 - b.minY) + h / 2 };
        nodes.push(nn); byId[n.id] = nn;
      });
    });
    var edges = [];
    nodes.forEach(function (n) {
      var sk = safe(function () { return e.getSkill(n.id); });
      ((sk && sk.prereqs) || []).forEach(function (pid) {
        var p = byId[pid];
        if (p) edges.push({ from: pid, to: n.id, cross: p.subject !== n.subject });
      });
    });
    return { nodes: nodes, edges: edges, bands: bands, width: W, height: H };
  }

  // Дървото на един предмет (с преките предпоставки от други предмети, по ядрото).
  function worldSubject(subjectId) {
    var e = eng();
    var L = safe(function () { return e.layout(subjectId); }, null);
    if (!L || !L.nodes || !L.nodes.length) return { nodes: [], edges: [], bands: [], width: 0, height: 0 };
    var nodes = L.nodes.map(function (n) {
      var w = n.w || 168, h = n.h || 60;
      var sk = safe(function () { return e.getSkill(n.id); });
      return { id: n.id, subject: n.subject || (sk && sk.subject), external: !!n.external, w: w, h: h,
        x: typeof n.cx === "number" ? n.cx : n.x + w / 2, y: typeof n.cy === "number" ? n.cy : n.y + h / 2 };
    });
    return { nodes: nodes, edges: L.edges || [], bands: [], width: L.width, height: L.height };
  }

  /* ----- Страница на предмета ----- */

  function viewSubject(subj) {
    var e = eng();
    setTitle(subj.name);
    var m = courseMastery(subj.id);
    var c = subjColorCss(subj.id, subj.color);
    var html = '<div class="breadcrumbs"><a href="#/subjects">Предмети</a> › ' + esc(subj.name) + "</div>";
    html += '<div class="row"><h1 class="page-title" style="margin:0"><span aria-hidden="true">' + esc(subj.icon || "") + "</span> " + esc(subj.name) + "</h1></div>";
    html += '<section class="card course-card" style="--c:' + c + '"><div class="row" style="align-items:flex-start">' +
      '<div style="flex:1 1 260px;min-width:0">' + masteryBlock(m, "от курса") + "</div>" +
      '<a class="btn btn-primary" href="#/challenge/' + encodeURIComponent(subj.id) + '">Предизвикателство за курса</a></div>' +
      '<p class="small muted" style="margin:10px 0 0">Запознат = 50 точки, Владее = 80, Усвоено = 100 за всяко умение. Започни от отключените умения.</p></section>';
    html += subjectTabs(subj.id);
    html += mapShell("Дърво на уменията: " + subj.name, "Влачи, за да местиш · колелце или щипване за мащаб");
    html += crossSection(subj.id);
    html += unitList(subj.id);
    app.innerHTML = html;

    var world = worldSubject(subj.id);
    var svg = app.querySelector(".map-svg");
    if (!world.nodes.length) {
      svg.outerHTML = '<div class="empty" style="margin:16px">Още няма умения за показване.</div>';
      return;
    }
    drawMap(svg, world, app.querySelector(".map-controls"), { overview: false });
  }

  function crossSection(subjectId) {
    var e = eng();
    var links = crossLinks(subjectId);
    if (!links.length) return "";
    function chip(l) {
      var fs = safe(function () { return e.getSubject(l.from.subject); }) || { name: l.from.subject };
      var ts = safe(function () { return e.getSubject(l.to.subject); }) || { name: l.to.subject };
      return '<a class="cross-chip" href="#/skill/' + encodeURIComponent(l.from.subject === subjectId ? l.to.id : l.from.id) + '">' +
        "<span>" + esc(l.from.title) + ' <span class="muted">(' + esc(fs.name) + ')</span></span><span class="arrow" aria-label="е нужно за">→</span>' +
        "<span>" + esc(l.to.title) + ' <span class="muted">(' + esc(ts.name) + ")</span></span></a>";
    }
    var inn = links.filter(function (l) { return l.to.subject === subjectId; });
    var out = links.filter(function (l) { return l.from.subject === subjectId; });
    var html = '<section class="card" style="margin-top:18px"><h2 style="margin-bottom:6px">Връзки с други предмети</h2>';
    if (inn.length) html += '<p class="small muted" style="margin:8px 0 4px">Тук ще ти трябва:</p><div class="cross-links">' + inn.map(chip).join("") + "</div>";
    if (out.length) html += '<p class="small muted" style="margin:12px 0 4px">Това, което учиш тук, помага в:</p><div class="cross-links">' + out.map(chip).join("") + "</div>";
    return html + "</section>";
  }

  function unitList(subjectId) {
    var e = eng();
    var units = (safe(function () { return e.getUnits(subjectId); }, []) || []).slice()
      .sort(function (a, b) { return (a.order || 0) - (b.order || 0) || (a.grade || 0) - (b.grade || 0); });
    if (!units.length) return "";
    var html = '<section class="unit-list"><h2 class="section-title">Раздели</h2>';
    units.forEach(function (u) {
      var skills = safe(function () { return e.getSkills({ unitId: u.id }); }, []) || [];
      var um = unitMastery(u.id);
      html += '<div class="card unit-row"><div class="unit-info"><div class="unit-top"><h3>' + esc(u.title) + "</h3>" +
        '<span class="unit-pct">' + Math.round(um.percent) + "%</span></div>" +
        '<span class="muted small">' + (u.grade ? esc(u.grade) + " клас · " : "") + skills.length + " умения</span>" + stackedBar(um) +
        '<div class="unit-skills">' + skills.map(function (s) {
          var st = skillState(s.id);
          var locked = !isUnlocked(s.id);
          return '<a href="#/skill/' + encodeURIComponent(s.id) + '" title="' + esc(locked ? "Заключено" : levelName(st.level)) + '">' +
            '<span class="lvl ' + (locked ? "lvl-locked" : "lvl-" + (st.level | 0)) + '">' + esc(s.title) +
            '<span class="sr-only">, ' + esc(locked ? "заключено" : levelName(st.level)) + "</span></span></a>";
        }).join("") + "</div></div>" +
        '<a class="btn btn-secondary" href="#/quiz/' + encodeURIComponent(u.id) + '">Тест на раздела</a></div>';
    });
    html += '<div class="card unit-row" style="margin-top:12px"><div class="unit-info"><h3>Предизвикателство за курса</h3>' +
      '<span class="muted small">Смесени задачи от целия предмет. Верните отговори на умения, които владееш, ги правят „Усвоено“.</span></div>' +
      '<a class="btn btn-primary" href="#/challenge/' + encodeURIComponent(subjectId) + '">Започни предизвикателството</a></div>';
    return html + "</section>";
  }

  var SVGNS = "http://www.w3.org/2000/svg";
  function sv(tag, attrs, parent) {
    var el = document.createElementNS(SVGNS, tag);
    if (attrs) Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
    if (parent) parent.appendChild(el);
    return el;
  }

  function wrapLabel(text, maxChars, maxLines) {
    var words = String(text || "").split(/\s+/), lines = [], cur = "";
    for (var i = 0; i < words.length; i++) {
      var w = words[i];
      var test = cur ? cur + " " + w : w;
      if (test.length <= maxChars) { cur = test; continue; }
      if (cur) lines.push(cur);
      cur = w.length > maxChars ? w.slice(0, maxChars - 1) + "…" : w;
      if (lines.length === maxLines) break;
    }
    if (lines.length < maxLines && cur) lines.push(cur);
    if (lines.length > maxLines) lines.length = maxLines;
    var used = lines.join(" ").length;
    if (used < String(text).trim().length - 1) {
      var last = lines[lines.length - 1];
      lines[lines.length - 1] = (last.length >= maxChars ? last.slice(0, maxChars - 1) : last) + "…";
    }
    return lines;
  }

  // world: {nodes:[{id, subject, external, x, y (център), w, h}], edges:[{from, to, cross}], bands:[...]}
  // opts.overview: голямата карта — при малък мащаб „поглед отгоре“, докосване приближава.
  function drawMap(svg, world, controls, opts) {
    var e = eng();
    opts = opts || {};
    var FAR = 0.5; // под този мащаб надписите по възлите не се четат
    var nodes = world.nodes;
    var W = nodes[0].w || 168, H = nodes[0].h || 60;
    var byId = {};
    nodes.forEach(function (n) { byId[n.id] = n; });
    var maxChars = Math.max(8, Math.floor((W - 28) / 6.8));

    var pad = 40;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    nodes.forEach(function (n) {
      minX = Math.min(minX, n.x - n.w / 2); minY = Math.min(minY, n.y - n.h / 2);
      maxX = Math.max(maxX, n.x + n.w / 2); maxY = Math.max(maxY, n.y + n.h / 2);
    });
    (world.bands || []).forEach(function (b) {
      minX = Math.min(minX, b.x); minY = Math.min(minY, b.y); maxX = Math.max(maxX, b.x + b.w); maxY = Math.max(maxY, b.y + b.h);
    });
    var worldW = maxX - minX + 2 * pad, worldH = maxY - minY + 2 * pad;
    var offX = -minX + pad, offY = -minY + pad;

    var defs = sv("defs", null, svg);
    var mk = sv("marker", { id: "arr", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
    sv("path", { d: "M0,0 L10,5 L0,10 z", "class": "arrow-head" }, mk);
    var mk2 = sv("marker", { id: "arr-x", viewBox: "0 0 10 10", refX: "9", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" }, defs);
    sv("path", { d: "M0,0 L10,5 L0,10 z", "class": "arrow-head x" }, mk2);

    var worldG = sv("g", { "class": "map-world" }, svg);
    var gBands = sv("g", null, worldG);
    var gEdges = sv("g", null, worldG);
    var gNodes = sv("g", null, worldG);
    var gLabels = sv("g", null, worldG);

    // Ленти на предметите
    var bandLabels = [];
    (world.bands || []).forEach(function (b) {
      var bx = b.x + offX, by = b.y + offY;
      sv("rect", { x: bx, y: by, width: b.w, height: b.h, rx: 16, ry: 16, "class": "band-bg" }, gBands);
      sv("rect", { x: bx, y: by + 14, width: 6, height: 30, rx: 3, style: "fill:" + subjColorCss(b.subject.id, b.subject.color), "class": "band-stripe" }, gBands);
      var hit = sv("rect", { x: bx, y: by, width: b.w, height: b.h, "class": "band-hit" }, gLabels);
      hit._band = b;
      var pct = Math.round(courseMastery(b.subject.id).percent);
      var t = sv("text", { x: bx + 18, y: by + 36, "class": "band-label" }, gLabels);
      var near = (b.subject.icon ? b.subject.icon + " " : "") + b.subject.name + " · " + pct + "%";
      var farLines = wrapLabel(b.subject.name, 16, 3).concat([pct + "%"]);
      bandLabels.push({ el: t, x: bx + 18, y: by + 36, b: b, near: near, far: farLines });
    });

    var edgeEls = [];
    (world.edges || []).forEach(function (ed) {
      var A = byId[ed.from], B = byId[ed.to];
      if (!A || !B) return;
      var x1 = A.x + offX, y1 = A.y + offY + A.h / 2, x2 = B.x + offX, y2 = B.y + offY - B.h / 2 - 2;
      if (y2 < y1) { y1 = A.y + offY - A.h / 2; y2 = B.y + offY + B.h / 2 + 2; }
      var my = (y1 + y2) / 2;
      var d = "M" + x1 + "," + y1 + " C" + x1 + "," + my + " " + x2 + "," + my + " " + x2 + "," + y2;
      var p = sv("path", { d: d, "class": "edge" + (ed.cross ? " cross" : ""), "marker-end": ed.cross ? "url(#arr-x)" : "url(#arr)" }, gEdges);
      edgeEls.push({ el: p, from: ed.from, to: ed.to });
      if (ed.cross) { A.hasCross = true; B.hasCross = true; }
    });

    var nodeEls = {};
    nodes.forEach(function (n) {
      var sk = safe(function () { return e.getSkill(n.id); });
      if (!sk) return;
      var st = skillState(n.id);
      var locked = !isUnlocked(n.id);
      var lvl = Math.max(0, Math.min(4, st.level | 0));
      var w = n.w, h = n.h;
      var cx = n.x + offX, cy = n.y + offY;
      var subjName = (safe(function () { return e.getSubject(sk.subject); }) || {}).name || "";
      var g = sv("g", {
        "class": "node " + (locked ? "locked" : "lvl-n" + lvl) + (n.external ? " external" : "") + (n.hasCross ? " has-cross" : ""),
        transform: "translate(" + (cx - w / 2) + "," + (cy - h / 2) + ")",
        tabindex: "0", role: "link",
        "aria-label": sk.title + ", " + (n.external ? subjName + ", " : "") + (locked ? "заключено" : levelName(lvl))
      }, gNodes);
      sv("rect", { width: w, height: h, rx: 11, ry: 11, "class": "node-box" }, g);
      sv("rect", { width: 6, height: h - 14, x: 4, y: 7, rx: 3, style: "fill:" + subjColorCss(sk.subject) + ";stroke:none", "class": "subj-stripe" }, g);
      var prefix = locked ? "🔒 " : (lvl === 4 ? "★ " : "");
      var maxLines = h >= 56 ? 3 : h >= 40 ? 2 : 1;
      var lines = wrapLabel(prefix + sk.title, maxChars, maxLines);
      var fs = 12.5;
      var startY = h / 2 - ((lines.length - 1) * (fs + 2)) / 2 + fs * 0.36;
      lines.forEach(function (ln, k) {
        var t = sv("text", { x: w / 2 + 4, y: startY + k * (fs + 2), "text-anchor": "middle", "font-size": fs, "class": "node-label" }, g);
        t.textContent = ln;
      });
      nodeEls[n.id] = g;
      g._skill = sk; g._locked = locked; g._lvl = lvl;
    });

    /* ----- Подсказка и осветяване ----- */
    function highlight(id, on) {
      edgeEls.forEach(function (x) {
        var rel = x.from === id || x.to === id;
        x.el.classList.toggle("hl", on && rel);
      });
    }
    function showTip(g, clientX, clientY) {
      var sk = g._skill;
      var tip = document.getElementById("tooltip");
      if (!tip) return;
      tip.textContent = "";
      var b = document.createElement("b"); b.textContent = sk.title; tip.appendChild(b);
      if (sk.summary) { var s = document.createElement("div"); s.textContent = sk.summary; tip.appendChild(s); }
      var meta = document.createElement("div"); meta.className = "tt-meta";
      var subj = safe(function () { return e.getSubject(sk.subject); });
      meta.textContent = (subj ? subj.name + " · " : "") + (sk.grade ? sk.grade + " клас · " : "") +
        (g._locked ? "Заключено — първо упражни предпоставките" : levelName(g._lvl));
      tip.appendChild(meta);
      tip.hidden = false;
      var r = tip.getBoundingClientRect();
      var x = clientX + 14, y = clientY + 14;
      if (x + r.width > window.innerWidth - 8) x = clientX - r.width - 14;
      if (y + r.height > window.innerHeight - 8) y = clientY - r.height - 14;
      tip.style.left = Math.max(8, x) + "px"; tip.style.top = Math.max(8, y) + "px";
    }

    gNodes.addEventListener("pointerover", function (ev) {
      var g = ev.target.closest && ev.target.closest(".node");
      if (!g || ev.pointerType === "touch") return;
      highlight(idOf(g), true); showTip(g, ev.clientX, ev.clientY);
    });
    gNodes.addEventListener("pointermove", function (ev) {
      var g = ev.target.closest && ev.target.closest(".node");
      if (g && ev.pointerType !== "touch" && !drag) showTip(g, ev.clientX, ev.clientY);
    });
    gNodes.addEventListener("pointerout", function (ev) {
      var g = ev.target.closest && ev.target.closest(".node");
      if (!g) return;
      highlight(idOf(g), false); hideTooltip();
    });
    gNodes.addEventListener("focusin", function (ev) {
      var g = ev.target.closest(".node"); if (!g) return;
      if (drag || searching) { highlight(idOf(g), true); return; } // фокус от докосване, мишка или търсене — без местене и подсказка
      if (isFar()) centerOn(g);
      var r = g.getBoundingClientRect();
      highlight(idOf(g), true); showTip(g, r.right, r.top);
      ensureVisible(g);
    });
    gNodes.addEventListener("focusout", function (ev) {
      var g = ev.target.closest(".node"); if (!g) return;
      highlight(idOf(g), false); hideTooltip();
    });
    function idOf(g) { return g._skill && g._skill.id; }

    function open(g) { navigate("#/skill/" + encodeURIComponent(idOf(g))); }
    gNodes.addEventListener("keydown", function (ev) {
      var g = ev.target.closest(".node");
      if (g && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); open(g); }
    });

    /* ----- Мащаб и местене ----- */
    var view = { k: 1, x: 0, y: 0 };
    var searching = false;
    function isFar() { return !!opts.overview && view.k < FAR; }
    function apply() {
      worldG.setAttribute("transform", "translate(" + view.x + "," + view.y + ") scale(" + view.k + ")");
      var far = isFar();
      svg.classList.toggle("far", far);
      // Имената на предметите остават четими при всякакъв мащаб (около 15–22 px на екрана).
      bandLabels.forEach(function (l) {
        var lines = far ? l.far : [l.near];
        var len = Math.max.apply(null, lines.map(function (x) { return x.length; })) || 1;
        var want = far ? 17 / view.k : Math.max(20, 15 / view.k);
        var fsz = Math.max(far ? 10 / view.k : 12, Math.min(want, (l.b.w - 30) / (len * 0.58)));
        if (l.mode !== far) {
          l.mode = far;
          l.el.textContent = "";
          lines.forEach(function (ln, i) {
            var ts = sv("tspan", { x: l.x }, l.el);
            ts.textContent = ln;
            ts._i = i;
          });
        }
        l.el.setAttribute("font-size", fsz.toFixed(1));
        l.el.setAttribute("stroke-width", (far ? 5 / view.k : 0).toFixed(1));
        var y0 = far ? l.y - 20 + fsz * 0.9 : l.y;
        Array.prototype.forEach.call(l.el.childNodes, function (ts, i) { ts.setAttribute("y", (y0 + i * fsz * 1.15).toFixed(1)); });
      });
    }
    function rect() { return svg.getBoundingClientRect(); }
    function fit(byWidth) {
      var r = rect();
      var k = Math.min(r.width / worldW, r.height / worldH);
      k = Math.min(1.1, k);
      if (opts.overview && byWidth === true && worldH * Math.min(1.1, r.width / worldW) > r.height) {
        // Първи поглед: по ширина, отгоре — останалите предмети са надолу.
        view.k = Math.max(0.08, Math.min(1.1, r.width / worldW));
        view.x = (r.width - worldW * view.k) / 2;
        view.y = 0;
        apply();
        return;
      }
      if (opts.overview) {
        // Цялата карта: показваме всички предмети отгоре, дори с дребни възли.
        view.k = Math.max(0.08, k);
        view.x = (r.width - worldW * view.k) / 2;
        view.y = Math.max(0, (r.height - worldH * view.k) / 2);
        apply();
        return;
      }
      var MIN_READABLE = 0.45;            // под това текстът не се чете
      if (k < MIN_READABLE) {             // показваме началото (горе, центрирано)
        view.k = r.width < 600 ? 0.8 : 1;
        view.x = (r.width - worldW * view.k) / 2;
        view.y = 10;
        apply();
        return;
      }
      view.k = k;
      view.x = (r.width - worldW * k) / 2;
      view.y = Math.max(0, (r.height - worldH * k) / 2);
      apply();
    }
    function zoomAt(factor, px, py) {
      var k2 = Math.max(0.06, Math.min(3, view.k * factor));
      factor = k2 / view.k;
      view.x = px - (px - view.x) * factor;
      view.y = py - (py - view.y) * factor;
      view.k = k2;
      apply();
    }
    function centerOnWorld(wx, wy, k) {
      var r = rect();
      view.k = k;
      view.x = r.width / 2 - wx * k;
      view.y = r.height / 2 - wy * k;
      apply();
    }
    function centerOn(g) {
      var n = byId[idOf(g)];
      if (n) centerOnWorld(n.x + offX, n.y + offY, Math.max(view.k, 0.9));
    }
    function zoomToBand(b) {
      var r = rect();
      var k = Math.min(1, Math.max(r.width < 600 ? 0.75 : 0.8, Math.min(r.width / (b.w + 40), r.height / (b.h + 40))));
      view.k = k;
      view.x = r.width / 2 - (b.x + offX + b.w / 2) * k;
      view.y = 10 - (b.y + offY) * k;
      apply();
    }
    function ensureVisible(g) {
      var r = rect(), b = g.getBoundingClientRect();
      var dx = 0, dy = 0;
      if (b.left < r.left + 10) dx = r.left + 10 - b.left; else if (b.right > r.right - 60) dx = r.right - 60 - b.right;
      if (b.top < r.top + 10) dy = r.top + 10 - b.top; else if (b.bottom > r.bottom - 10) dy = r.bottom - 10 - b.bottom;
      if (dx || dy) { view.x += dx; view.y += dy; apply(); }
    }

    function onWheel(ev) {
      ev.preventDefault();
      var r = rect();
      zoomAt(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
    }
    svg.addEventListener("wheel", onWheel, { passive: false });

    var pointers = {}, drag = null, moved = 0, pinch = null;
    svg.addEventListener("pointerdown", function (ev) {
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);
      if (ids.length === 1) {
        drag = { x: ev.clientX, y: ev.clientY, vx: view.x, vy: view.y,
          target: ev.target.closest && ev.target.closest(".node"),
          band: ev.target._band || null };
        moved = 0;
      } else if (ids.length === 2) {
        var p1 = pointers[ids[0]], p2 = pointers[ids[1]];
        pinch = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y), k: view.k };
        drag = null; moved = 99;
      }
    });
    svg.addEventListener("pointermove", function (ev) {
      if (!pointers[ev.pointerId]) return;
      pointers[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
      var ids = Object.keys(pointers);
      if (pinch && ids.length === 2) {
        var p1 = pointers[ids[0]], p2 = pointers[ids[1]];
        var d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
        var r = rect();
        zoomAt((pinch.k * d / pinch.d) / view.k, (p1.x + p2.x) / 2 - r.left, (p1.y + p2.y) / 2 - r.top);
        return;
      }
      if (!drag) return;
      var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
      moved = Math.max(moved, Math.abs(dx) + Math.abs(dy));
      if (moved > 4) {
        if (!svg.classList.contains("dragging")) { svg.classList.add("dragging"); try { svg.setPointerCapture(ev.pointerId); } catch (x) {} hideTooltip(); }
        view.x = drag.vx + dx; view.y = drag.vy + dy; apply();
      }
    });
    function endPointer(ev) {
      var wasDrag = drag;
      delete pointers[ev.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      svg.classList.remove("dragging");
      if (ev.type === "pointerup" && wasDrag && moved <= 4) {
        if (isFar()) {
          // Поглед отгоре: докосването приближава предмета, а не отваря умението.
          var b = wasDrag.band;
          if (!b && wasDrag.target) { var n = byId[idOf(wasDrag.target)]; b = n && bandOf(n.subject); }
          if (b) zoomToBand(b);
          else { var r = rect(); zoomAt(0.9 / view.k, ev.clientX - r.left, ev.clientY - r.top); }
        } else if (wasDrag.target) open(wasDrag.target);
      }
      drag = null;
    }
    function bandOf(sid) {
      var f = null;
      (world.bands || []).forEach(function (b) { if (b.subject.id === sid) f = b; });
      return f;
    }
    svg.addEventListener("pointerup", endPointer);
    svg.addEventListener("pointercancel", endPointer);

    controls.addEventListener("click", function (ev) {
      var b = ev.target.closest("[data-zoom]"); if (!b) return;
      var r = rect();
      var z = b.getAttribute("data-zoom");
      if (z === "fit") fit(false); else zoomAt(z === "in" ? 1.25 : 0.8, r.width / 2, r.height / 2);
    });
    function onKey(ev) {
      if (ev.target && /INPUT|TEXTAREA/.test(ev.target.tagName)) return;
      if (!svg.contains(document.activeElement) && document.activeElement !== document.body) return;
      if (ev.key === "+" || ev.key === "=") { var r = rect(); zoomAt(1.25, r.width / 2, r.height / 2); }
      else if (ev.key === "-") { var r2 = rect(); zoomAt(0.8, r2.width / 2, r2.height / 2); }
    }
    document.addEventListener("keydown", onKey);
    var lastW = window.innerWidth;
    function onResize() { if (Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; fit(true); } }
    window.addEventListener("resize", onResize);
    mapCleanup = function () {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };

    fit(true);
    return {
      focusNode: function (id) {
        var g = nodeEls[id]; if (!g) return;
        Object.keys(nodeEls).forEach(function (k) { nodeEls[k].classList.remove("found"); });
        g.classList.add("found");
        var n = byId[id];
        centerOnWorld(n.x + offX, n.y + offY, Math.max(1, view.k));
        searching = true;
        try { g.focus({ preventScroll: true }); } catch (x) { g.focus(); }
        searching = false;
        highlight(id, true);
        hideTooltip(); // подсказката би закрила намереното умение
      }
    };
  }

  function hideTooltip() { var t = document.getElementById("tooltip"); if (t) t.hidden = true; }

  /* ================= Урок ================= */

  var BLOCK_LABEL = { text: "", example: "Пример", tip: "Съвет" };

  function viewSkill(id) {
    var e = eng();
    var sk = safe(function () { return e.getSkill(id); });
    if (!sk) { setTitle("Няма такова умение"); app.innerHTML = notFound("такова умение"); return; }
    setTitle(sk.title);
    var subj = safe(function () { return e.getSubject(sk.subject); }) || { name: sk.subject };
    var unit = safe(function () { return e.getUnit(sk.unitId); });
    var st = skillState(id);
    var locked = !isUnlocked(id);
    var pre = safe(function () { return e.prereqsOf(id); }, null) || sk.prereqs || [];
    var deps = safe(function () { return e.dependentsOf(id); }, []) || [];
    pre = pre.map(function (p) { return typeof p === "string" ? p : p && p.id; }).filter(Boolean);
    deps = deps.map(function (p) { return typeof p === "string" ? p : p && p.id; }).filter(Boolean);

    var html = '<div class="breadcrumbs"><a href="#/subject/' + encodeURIComponent(sk.subject) + '">' + esc(subj.name) + "</a>" +
      (unit ? " › " + esc(unit.title) : "") + "</div>";
    html += '<div class="lesson-head"><h1 class="page-title" style="margin:0">' + esc(sk.title) + "</h1>" + lvlPill(st.level, locked) +
      (sk.grade ? '<span class="pill">' + esc(sk.grade) + " клас</span>" : "") + "</div>";
    if (sk.summary) html += '<p class="lead">' + esc(sk.summary) + "</p>";

    html += '<div class="lesson-layout"><div>';
    if (locked) {
      html += '<p class="lock-note"><b>Това умение още е заключено.</b> Първо упражни предпоставките до ниво „' + esc(levelName(2)) +
        '“. Можеш да прочетеш урока и сега.</p>';
    }
    (sk.lesson || []).forEach(function (b, i) {
      var type = BLOCK_LABEL.hasOwnProperty(b.type) ? b.type : "text";
      html += '<section class="lesson-block ' + type + '">' + (BLOCK_LABEL[type] ? '<div class="block-label">' + BLOCK_LABEL[type] + "</div>" : "") +
        '<div data-slot="b' + i + '"></div></section>';
    });
    if (!(sk.lesson || []).length) html += '<div class="empty">Урокът се подготвя. Можеш да започнеш направо с упражненията.</div>';
    html += '<div class="practice-actions"><a class="btn btn-primary" href="#/practice/' + encodeURIComponent(id) + '">' +
      (locked ? "Все пак упражнявай" : "Упражнявай") + "</a>" +
      (unit ? '<a class="btn btn-ghost" href="#/quiz/' + encodeURIComponent(unit.id) + '">Тест на раздела</a>' : "") + "</div>";
    html += "</div><aside>";

    function otherTag(id) {
      var o = safe(function () { return e.getSkill(id); });
      if (!o || o.subject === sk.subject) return "";
      var os = safe(function () { return e.getSubject(o.subject); });
      return '<br><span class="subj-tag">' + esc(os ? os.name : o.subject) + "</span>";
    }
    html += '<div class="card side-card"><h3>Нужно е да знаеш</h3>';
    if (pre.length) {
      html += '<ul class="link-list">' + pre.map(function (p) {
        var ps = skillState(p);
        return "<li>" + skillLink(p) + " " + lvlPill(ps.level) + otherTag(p) + "</li>";
      }).join("") + "</ul>";
    } else html += '<p class="muted small">Нищо — това е начална стъпка.</p>';
    html += "</div>";

    html += '<div class="card side-card"><h3>Отключва</h3>';
    if (deps.length) html += '<ul class="link-list">' + deps.map(function (d) { return "<li>" + skillLink(d) + otherTag(d) + "</li>"; }).join("") + "</ul>";
    else html += '<p class="muted small">Засега нищо ново — ти си на върха на този клон!</p>';
    html += "</div>";

    if (st.attempts) {
      html += '<div class="card side-card"><h3>Твоят напредък</h3><p class="small">Опити: <b>' + (st.attempts | 0) + "</b> · верни: <b>" +
        (st.correct | 0) + "</b><br>Точки: <b>" + (st.points | 0) + "</b></p></div>";
    }
    html += "</aside></div>";
    app.innerHTML = html;

    var slots = {};
    (sk.lesson || []).forEach(function (b, i) { slots["b" + i] = sanitize(b.html); });
    fill(app, slots);
  }

  /* ================= Сесии: упражнение, тест, предизвикателство, преговор ================= */

  /* ---------- Увереност преди отговора (по избор на ученика) ---------- */
  // 3 = „Сигурен съм“, 2 = „Мисля, че“, 1 = „Предполагам“. Договор с Ментор и Ядро — виж Бележки.md.
  var CONF = [[3, "Сигурен съм"], [2, "Мисля, че"], [1, "Предполагам"]];
  function uiPrefs() {
    var v = safe(function () { return eng().storage.get("ui"); }, null);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  function setUiPref(key, val) {
    var v = uiPrefs(); v[key] = val;
    safe(function () { eng().storage.set("ui", v); });
  }
  function askConfidence() { return uiPrefs().askConfidence !== false; }

  var KIND_TITLE = { practice: "Упражнение", quiz: "Тест на раздела", challenge: "Предизвикателство за курса", review: "Преговор" };
  var LETTERS = ["А", "Б", "В", "Г", "Д", "Е", "Ж", "З"];

  function viewSession(kind, arg) {
    var e = eng();
    var session = null, back = "#/", title = KIND_TITLE[kind], subtitle = "";
    if (kind === "practice") {
      var sk = safe(function () { return e.getSkill(arg); });
      if (!sk) { app.innerHTML = notFound("такова умение"); return; }
      subtitle = sk.title; back = "#/skill/" + encodeURIComponent(arg);
      session = safe(function () { return e.startPractice(arg, 7); });
    } else if (kind === "quiz") {
      var u = safe(function () { return e.getUnit(arg); });
      if (!u) { app.innerHTML = notFound("такъв раздел"); return; }
      subtitle = u.title; back = "#/subject/" + encodeURIComponent(u.subject);
      session = safe(function () { return e.startQuiz(arg); });
    } else if (kind === "challenge") {
      var s = safe(function () { return e.getSubject(arg); });
      if (!s) { app.innerHTML = notFound("такъв предмет"); return; }
      subtitle = s.name; back = "#/subject/" + encodeURIComponent(arg);
      session = safe(function () { return e.startCourseChallenge(arg); });
    } else if (kind === "review") {
      session = safe(function () { return e.startReview(); });
    }
    setTitle(title + (subtitle ? ": " + subtitle : ""));

    if (!session || !session.items || !session.items.length) {
      app.innerHTML = '<h1 class="page-title">' + esc(title) + "</h1>" +
        '<div class="empty"><p><b>' + (kind === "review" ? "Днес няма нищо за преговор." : "Още няма задачи тук.") + "</b></p>" +
        '<p><a class="btn btn-primary" href="' + esc(back) + '">Назад</a></p></div>';
      return;
    }
    if (kind === "review" && session.ahead) subtitle = "напред (нищо не е просрочено)";
    runSession(session, { kind: kind, title: title, subtitle: subtitle, back: back, arg: arg });
  }

  function runSession(session, meta) {
    var e = eng();
    var marks = []; // "ok" | "bad" | "hint"
    var cur = typeof session.index === "number" ? session.index : 0;

    function shell() {
      var total = session.items.length;
      var pct = Math.round(100 * cur / total);
      var dots = session.items.map(function (_, i) {
        return '<span class="' + (marks[i] || (i === cur ? "cur" : "")) + '"></span>';
      }).join("");
      return '<div class="practice">' +
        '<div class="breadcrumbs"><a href="' + esc(meta.back) + '">← Назад</a></div>' +
        '<h1 class="page-title" style="font-size:1.5rem">' + esc(meta.title) + (meta.subtitle ? ": " + esc(meta.subtitle) : "") + "</h1>" +
        '<div class="practice-top"><div class="bar thick" role="progressbar" aria-label="Напредък в сесията" aria-valuemin="0" aria-valuemax="' + total +
        '" aria-valuenow="' + cur + '"><span style="width:' + pct + '%"></span></div><span class="small muted"><b>' + Math.min(cur + 1, total) + "</b> от " + total + "</span></div>" +
        '<div class="session-dots" aria-hidden="true">' + dots + "</div>" +
        '<div data-slot="q"></div></div>';
    }

    function showQuestion() {
      if (cur >= session.items.length) return finish();
      app.innerHTML = shell();
      var holder = app.querySelector('[data-slot="q"]');
      holder.appendChild(questionCard(session.items[cur]));
    }

    function questionCard(item) {
      var ex = item.exercise || {};
      var sk = safe(function () { return e.getSkill(item.skillId); });
      var state = { hintsShown: 0, checked: false, attemptNo: 0, start: Date.now(), graded: false, confidence: 0 };
      var hints = ex.hints || [];
      var qid = "q" + cur;

      var card = document.createElement("form");
      card.className = "card question-card pop";
      card.setAttribute("novalidate", "");
      card.setAttribute("aria-labelledby", qid + "-prompt");
      var html = "";
      if (sk && meta.kind !== "practice") html += '<div class="question-skill">' + esc(sk.title) + "</div>";
      html += '<div class="prompt" id="' + qid + '-prompt" data-slot="prompt"></div>';

      if (ex.type === "choice" || ex.type === "multi") {
        if (ex.type === "multi") html += '<p class="multi-note">Избери всички верни отговори.</p>';
        html += '<div class="choices" role="' + (ex.type === "choice" ? "radiogroup" : "group") + '" aria-labelledby="' + qid + '-prompt">';
        (ex.choices || []).forEach(function (c, i) {
          html += '<label class="choice" data-i="' + i + '"><input type="' + (ex.type === "choice" ? "radio" : "checkbox") +
            '" name="' + qid + '" value="' + i + '"><span class="letter" aria-hidden="true">' + (LETTERS[i] || i + 1) + "</span>" +
            '<span data-slot="c' + i + '"></span></label>';
        });
        html += "</div>";
      } else {
        var isNum = ex.type === "number";
        html += '<div class="answer-input"><label class="sr-only" for="' + qid + '-in">Твоят отговор</label>' +
          '<input id="' + qid + '-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" ' +
          (isNum ? 'inputmode="decimal" placeholder="Число"' : 'placeholder="Отговор"') + ">" +
          (isNum ? '<button type="button" class="btn btn-ghost btn-icon sign-btn" data-act="sign" aria-label="Смени знака: плюс или минус" title="Смени знака (±)">±</button>' : "") +
          (isNum && ex.unit ? '<span class="unit">' + esc(ex.unit) + "</span>" : "") + "</div>" +
          '<p class="input-note" id="' + qid + '-note" aria-live="polite" hidden></p>';
      }
      if (askConfidence()) {
        html += '<div class="confidence" role="group" aria-labelledby="' + qid + '-conf"><div class="conf-head">' +
          '<span id="' + qid + '-conf">Колко си сигурен? <span class="muted">(по желание)</span></span>' +
          '<button type="button" class="conf-off" data-act="conf-off">Не питай</button></div><div class="conf-opts">' +
          CONF.map(function (c) { return '<button type="button" class="conf-btn" data-conf="' + c[0] + '" aria-pressed="false">' + esc(c[1]) + "</button>"; }).join("") +
          "</div></div>";
      }
      html += '<div class="hints" aria-live="polite"></div>';
      html += '<div class="feedback" role="status" aria-live="polite"></div>';
      html += '<div class="practice-actions">' +
        '<button type="submit" class="btn btn-primary" data-act="check">Провери</button>' +
        (hints.length ? '<button type="button" class="btn btn-ghost" data-act="hint">Подсказка (' + hints.length + ")</button>" : "") +
        '<span class="spacer"></span><button type="button" class="btn btn-ghost btn-small" data-act="skip">Не знам</button></div>';
      card.innerHTML = html;

      var slots = { prompt: inline(ex.prompt) };
      (ex.choices || []).forEach(function (c, i) { slots["c" + i] = inline(c); });
      fill(card, slots);

      var fb = card.querySelector(".feedback");
      var hintBox = card.querySelector(".hints");
      var actions = card.querySelector(".practice-actions");

      function readAnswer() {
        if (ex.type === "choice") {
          var r = card.querySelector("input:checked");
          return r ? parseInt(r.value, 10) : null;
        }
        if (ex.type === "multi") {
          var arr = [];
          card.querySelectorAll("input:checked").forEach(function (x) { arr.push(parseInt(x.value, 10)); });
          return arr.length ? arr.sort(function (a, b) { return a - b; }) : null;
        }
        var v = card.querySelector(".answer-input input").value;
        return v.trim() === "" ? null : v;
      }

      function setInputsDisabled(dis) {
        card.querySelectorAll("input").forEach(function (x) { x.disabled = dis; });
      }

      function showHint() {
        if (state.hintsShown >= hints.length) return;
        var i = state.hintsShown++;
        var d = document.createElement("div");
        d.className = "hint pop";
        var lab = document.createElement("div"); lab.className = "hint-n";
        lab.textContent = "Подсказка " + (i + 1) + " от " + hints.length;
        d.appendChild(lab);
        var body = document.createElement("div"); body.appendChild(inline(hints[i])); d.appendChild(body);
        hintBox.appendChild(d);
        var hb = card.querySelector('[data-act="hint"]');
        if (hb) {
          var left = hints.length - state.hintsShown;
          if (left <= 0) hb.disabled = true;
          hb.textContent = left > 0 ? "Още подсказка (" + left + ")" : "Няма още подсказки";
        }
      }

      function mentorMessage(ans) {
        if (!K.mentor || typeof K.mentor.onWrongAnswer !== "function") return "";
        var r = safe(function () { return K.mentor.onWrongAnswer(ex, ans, state.attemptNo, item.skillId, { confidence: state.confidence || null, session: session }); }, null);
        if (!r) return "";
        return typeof r === "string" ? r : (r.message || "");
      }

      function renderFeedback(ok, res, ans, final) {
        fb.className = "feedback pop " + (ok ? "ok" : "bad");
        fb.textContent = "";
        var t = document.createElement("div"); t.className = "fb-title";
        t.textContent = ok ? pick(["Вярно! Браво!", "Точно така!", "Отлично!", "Супер, вярно е!"]) : (final ? "Не е вярно." : "Още не е вярно.");
        fb.appendChild(t);
        if (!ok && !final) {
          var msg = mentorMessage(ans);
          if (msg) {
            var m = document.createElement("div"); m.className = "mentor-msg";
            var av = document.createElement("span"); av.className = "avatar"; av.setAttribute("aria-hidden", "true"); av.textContent = "🦉";
            var mt = document.createElement("div"); mt.textContent = msg;
            m.appendChild(av); m.appendChild(mt); fb.appendChild(m);
          } else {
            var p = document.createElement("p"); p.style.margin = "6px 0 0";
            p.textContent = "Помисли още веднъж или вземи подсказка.";
            fb.appendChild(p);
          }
        }
        if (ok || final) {
          if (!ok && res && res.expected !== undefined && res.expected !== "") {
            var exp = document.createElement("p"); exp.style.margin = "6px 0 0";
            var b = document.createElement("b"); b.textContent = "Верен отговор: ";
            exp.appendChild(b); exp.appendChild(document.createTextNode(String(res.expected)));
            fb.appendChild(exp);
          }
          if (ex.explanation) {
            var ed = document.createElement("div"); ed.className = "explanation";
            var eb = document.createElement("b"); eb.textContent = "Защо: ";
            ed.appendChild(eb); ed.appendChild(inline(ex.explanation));
            fb.appendChild(ed);
          }
        }
      }

      function markChoices() {
        if (ex.type !== "choice" && ex.type !== "multi") return;
        var good = ex.type === "choice" ? [ex.answer] : (ex.answer || []);
        card.querySelectorAll(".choice").forEach(function (lab) {
          var i = parseInt(lab.getAttribute("data-i"), 10);
          var checked = lab.querySelector("input").checked;
          if (good.indexOf(i) >= 0) lab.classList.add("correct");
          else if (checked) lab.classList.add("wrong");
        });
      }

      function toNextButtons(ok) {
        actions.innerHTML = "";
        var next = document.createElement("button");
        next.type = "button"; next.className = "btn btn-primary"; next.setAttribute("data-act", "next");
        next.textContent = cur + 1 >= session.items.length ? "Виж резултата" : "Следваща задача →";
        actions.appendChild(next);
        state.checked = true;
        setInputsDisabled(true);
        setTimeout(function () { next.focus(); }, 30);
      }

      function toRetryButtons() {
        actions.innerHTML = "";
        var retry = document.createElement("button");
        retry.type = "submit"; retry.className = "btn btn-primary"; retry.setAttribute("data-act", "check");
        retry.textContent = "Провери пак";
        actions.appendChild(retry);
        if (state.hintsShown < hints.length) {
          var h = document.createElement("button");
          h.type = "button"; h.className = "btn btn-ghost"; h.setAttribute("data-act", "hint");
          h.textContent = "Подсказка (" + (hints.length - state.hintsShown) + ")";
          actions.appendChild(h);
        }
        var sol = document.createElement("button");
        sol.type = "button"; sol.className = "btn btn-ghost"; sol.setAttribute("data-act", "solution");
        sol.textContent = "Покажи решението";
        actions.appendChild(sol);
      }

      // Първата проверка се записва в ядрото (оценява се); следващите опити са само за учене.
      function check() {
        if (state.checked) return;
        var ans = readAnswer();
        if (ans === null) {
          fb.className = "feedback bad pop"; fb.textContent = "";
          var t = document.createElement("div"); t.className = "fb-title";
          t.textContent = ex.type === "choice" || ex.type === "multi" ? "Избери отговор." : "Напиши отговор.";
          fb.appendChild(t);
          return;
        }
        // Нечислов текст в числово поле („abc“) не е опит: казваме как да се пише и оставаме на задачата.
        var pre = ex.type === "number" ? safe(function () { return e.checkAnswer(ex, ans); }, null) : null;
        if (pre && pre.invalid) { showInvalid(); return; }
        state.attemptNo++;
        var res;
        if (!state.graded) {
          state.graded = true;
          var usedHint = state.hintsShown > 0;
          session.index = cur;
          var opts = { usedHint: usedHint, timeMs: Date.now() - state.start };
          if (state.confidence) opts.confidence = state.confidence;
          var nAns = (session.answers || []).length;
          res = safe(function () { return e.submitAnswer(session, ans, opts); }, null) ||
            safe(function () { return e.checkAnswer(ex, ans); }, { correct: false, expected: "" });
          if (res.invalid) { state.graded = false; state.attemptNo--; session.index = cur; showInvalid(); return; }
          rememberConfidence(nAns);
          lockConfidence();
          marks[cur] = res.correct ? (usedHint ? "hint" : "ok") : "bad";
        } else {
          res = safe(function () { return e.checkAnswer(ex, ans); }, { correct: false, expected: "" });
        }
        clearInvalid();
        var dots = app.querySelectorAll(".session-dots span");
        if (dots[cur]) dots[cur].className = marks[cur];

        var firstConf = state.attemptNo === 1 ? state.confidence : 0;
        if (res.correct) {
          renderFeedback(true, res, ans, true); markChoices(); toNextButtons(true);
        } else if (state.attemptNo >= 3) {
          renderFeedback(false, res, ans, true); markChoices(); toNextButtons(false);
        } else {
          renderFeedback(false, res, ans, false); toRetryButtons();
        }
        if (firstConf && K.mentor && typeof K.mentor.confidenceFeedback === "function") {
          var cf = safe(function () { return K.mentor.confidenceFeedback(firstConf, !!res.correct); }, "");
          if (cf) { var cp = document.createElement("p"); cp.className = "small muted"; cp.style.margin = "8px 0 0"; cp.textContent = String(cf); fb.appendChild(cp); }
        }
      }

      // Ако ядрото още не пази увереността, я добавяме към записа на отговора (за ментора).
      function rememberConfidence(nBefore) {
        if (!state.confidence || !session.answers) return;
        var a = session.answers[session.answers.length - 1];
        if (session.answers.length > nBefore && a && typeof a === "object" && a.confidence == null) a.confidence = state.confidence;
      }
      function lockConfidence() {
        var fs = card.querySelector(".confidence");
        if (!fs) return;
        if (!state.confidence) { fs.remove(); return; }
        fs.classList.add("done");
        fs.querySelectorAll(".conf-btn").forEach(function (b) { b.disabled = true; });
      }

      function invalidText() {
        var m = K.mentor;
        var fns = m ? ["invalidAnswerNote", "invalidNumberMessage"] : [];
        for (var i = 0; i < fns.length; i++) {
          if (typeof m[fns[i]] === "function") {
            var t = safe(function () { return m[fns[i]](ex); }, "");
            if (t && typeof t === "string") return t;
          }
        }
        return "Тук отговорът е число. Напиши го с цифри."; // без примерни числа — да не издават отговора
      }
      function showInvalid() {
        var note = card.querySelector(".input-note");
        var inp = card.querySelector(".answer-input input");
        if (note) { note.textContent = invalidText(); note.hidden = false; }
        if (inp) {
          inp.setAttribute("aria-invalid", "true");
          if (note) inp.setAttribute("aria-describedby", note.id);
          inp.focus();
          inp.select();
        }
      }
      function clearInvalid() {
        var note = card.querySelector(".input-note");
        var inp = card.querySelector(".answer-input input");
        if (note && !note.hidden) { note.hidden = true; note.textContent = ""; }
        if (inp) { inp.removeAttribute("aria-invalid"); inp.removeAttribute("aria-describedby"); }
      }

      function giveUp() {
        if (state.checked) return;
        clearInvalid();
        if (!state.graded) {
          state.graded = true;
          session.index = cur;
          // „Не знам“ се записва като грешен опит с празен отговор.
          var nAns = (session.answers || []).length;
          var gOpts = { usedHint: state.hintsShown > 0, timeMs: Date.now() - state.start };
          if (state.confidence) gOpts.confidence = state.confidence;
          safe(function () { return e.submitAnswer(session, ex.type === "multi" ? [] : (ex.type === "choice" ? -1 : ""), gOpts); });
          rememberConfidence(nAns);
          lockConfidence();
          marks[cur] = "bad";
          var dots = app.querySelectorAll(".session-dots span");
          if (dots[cur]) dots[cur].className = "bad";
        }
        var res = safe(function () { return e.checkAnswer(ex, ex.type === "multi" ? [] : ""); }, { correct: false, expected: "" });
        renderFeedback(false, res, null, true); markChoices(); toNextButtons(false);
      }

      card.addEventListener("submit", function (ev) { ev.preventDefault(); if (!state.checked) check(); else goNext(); });
      card.addEventListener("input", function (ev) { if (ev.target.matches && ev.target.matches(".answer-input input")) clearInvalid(); });
      card.addEventListener("click", function (ev) {
        var b = ev.target.closest("[data-act], [data-conf]"); if (!b) return;
        var act = b.getAttribute("data-act");
        if (act === "conf-off") {
          setUiPref("askConfidence", false);
          state.confidence = 0;
          var fs = card.querySelector(".confidence"); if (fs) fs.remove();
          var chk = card.querySelector('[data-act="check"]'); if (chk) chk.focus();
          return;
        }
        if (b.hasAttribute("data-conf")) {
          if (state.graded) return;
          var v = parseInt(b.getAttribute("data-conf"), 10);
          state.confidence = state.confidence === v ? 0 : v;
          card.querySelectorAll(".conf-btn").forEach(function (x) {
            x.setAttribute("aria-pressed", parseInt(x.getAttribute("data-conf"), 10) === state.confidence ? "true" : "false");
          });
          return;
        }
        if (act === "hint") showHint();
        else if (act === "skip" || act === "solution") giveUp();
        else if (act === "next") goNext();
        else if (act === "sign" && !state.checked) {
          var inp = card.querySelector(".answer-input input");
          var v = inp.value.replace(/^\s+/, "");
          inp.value = /^[-−–]/.test(v) ? v.replace(/^[-−–]\s*/, "") : "-" + v;
          inp.focus();
        }
      });
      // Enter върху избран отговор (радио/отметка) също проверява.
      card.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && ev.target.tagName === "INPUT" && (ev.target.type === "radio" || ev.target.type === "checkbox")) {
          ev.preventDefault(); if (!state.checked) check(); else goNext();
        }
      });

      setTimeout(function () {
        var first = card.querySelector(".answer-input input") || card.querySelector(".choice input");
        if (first && !firstRender) first.focus({ preventScroll: true });
      }, 30);
      return card;
    }

    function goNext() {
      cur++;
      if (typeof session.index !== "number" || session.index < cur) session.index = cur;
      showQuestion();
      var h1 = app.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); }
      var inp = app.querySelector(".answer-input input, .choice input");
      if (inp) inp.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }

    function finish() {
      var res = safe(function () { return e.finishSession(session); }, null) || { score: 0, correct: 0, total: session.items.length, changes: [] };
      // „С подсказка“ = верни отговори с подсказка (броят се за грешни при нивото) — същото като в mentor.js.
      var hinted = typeof res.hinted === "number" ? res.hinted :
        (session.answers || []).filter(function (a) { return a && a.usedHint && a.correct; }).length;
      showResult(res, meta, hinted, session);
    }

    showQuestion();
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  function showResult(res, meta, hinted, session) {
    hinted = hinted | 0;
    if (res && typeof res === "object") res.hinted = hinted; // за KOREN.mentor.celebrate
    var e = eng();
    var total = res.total || 0, correct = res.correct || 0;
    var pct = total ? Math.round(100 * correct / total) : 0; // ядрото дава score в проценти; смятаме същото
    setTitle("Резултат");
    var changes = (res.changes || []).filter(function (c) { return c && (c.newLevel !== c.oldLevel || c.pointsDelta); });

    var html = '<div class="practice"><div class="card result-hero pop"><h1 class="page-title">Готово!</h1>' +
      '<div class="result-score">' + correct + "/" + total + "</div>" +
      '<p class="muted">' + esc(meta.title) + (meta.subtitle ? ": " + esc(meta.subtitle) : "") + " · " +
      (hinted ? correct + "/" + total + " верни · " + hinted + " с подсказка" : pct + "% верни") +
      (res.points ? ' · <span class="points-delta">+' + (res.points | 0) + " точки</span>" : "") + "</p>" +
      '<p class="celebrate" aria-live="polite"></p></div>';

    html += '<section class="card" style="margin-top:16px"><h2>Промени в нивата</h2>';
    if (changes.length) {
      html += '<ul class="change-list">' + changes.map(function (c) {
        var sk = safe(function () { return e.getSkill(c.skillId); });
        return '<li><span class="ch-title">' + (sk ? skillLink(c.skillId) : esc(c.skillId)) + "</span>" +
          lvlPill(c.oldLevel) + '<span class="arrow" aria-label="става">→</span>' + lvlPill(c.newLevel) +
          (c.pointsDelta ? '<span class="points-delta">+' + (c.pointsDelta | 0) + " т.</span>" : "") + "</li>";
      }).join("") + "</ul>";
    } else {
      var note = (K.mentor && typeof K.mentor.levelChangesNote === "function") ? safe(function () { return K.mentor.levelChangesNote(res); }, "") : "";
      html += '<p class="muted">' + esc(note || "Този път нивата не се промениха. Опитай пак — с всеки опит ставаш по-добър!") + "</p>";
    }
    html += "</section>";

    var again = meta.kind === "practice" ? "#/practice/" + encodeURIComponent(meta.arg) :
      meta.kind === "quiz" ? "#/quiz/" + encodeURIComponent(meta.arg) :
      meta.kind === "challenge" ? "#/challenge/" + encodeURIComponent(meta.arg) : "#/review";
    html += '<div class="practice-actions"><button type="button" class="btn btn-primary" data-again>Още веднъж</button>' +
      '<a class="btn btn-secondary" href="' + esc(meta.back) + '">' + (meta.kind === "practice" ? "Към урока" : "Назад") + "</a>" +
      '<a class="btn btn-ghost" href="#/">Начало</a></div>' +
      (askConfidence() ? "" : '<p class="small muted" style="margin-top:14px">Скрил си въпроса „Колко си сигурен?“. ' +
        '<button type="button" class="conf-off" data-conf-on>Покажи го пак</button></p>') + "</div>";
    app.innerHTML = html;
    var confOn = app.querySelector("[data-conf-on]");
    if (confOn) confOn.addEventListener("click", function () {
      setUiPref("askConfidence", true);
      confOn.parentNode.textContent = "Готово — пак ще те питаме колко си сигурен.";
    });

    var cel = "";
    if (K.mentor && typeof K.mentor.celebrate === "function") cel = safe(function () { return K.mentor.celebrate(res, session); }, "") || "";
    if (hinted && !cel) cel = "Подсказките помагат да научиш, но задачите с подсказка не вдигат нивото. Опитай следващия път без тях!";
    if (!cel) cel = pct >= 80 ? "Страхотна работа! Продължавай така." : pct >= 50 ? "Добър напредък! Още малко упражнения и ще го владееш." : "Всеки опит те учи. Прочети урока пак и опитай отново!";
    app.querySelector(".celebrate").textContent = String(cel);
    app.querySelector("[data-again]").addEventListener("click", function () { navigate(again); });
    var h1 = app.querySelector("h1"); if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
  }

  /* ================= Ментор, напредък, учители ================= */

  var MENTOR_VIEWS = {
    progress: ["renderProgressView", "Моят напредък"],
    mentor: ["renderMentorView", "Ментор"],
    teacher: ["renderTeacherView", "За учители"]
  };

  function viewMentor(which) {
    var v = MENTOR_VIEWS[which];
    setTitle(v[1]);
    var fn = K.mentor && K.mentor[v[0]];
    if (typeof fn !== "function") { app.innerHTML = comingSoon(v[1]); return; }
    app.innerHTML = "";
    var el = document.createElement("div");
    el.className = "mentor-root";
    app.appendChild(el);
    try { fn.call(K.mentor, el); }
    catch (err) {
      console.error("[Корен/Интерфейс] Грешка в " + v[0], err);
      app.innerHTML = comingSoon(v[1]);
      return;
    }
    liftCaptions(el);
    // Менторът прерисува таблиците (напр. при смяна на предмета) — повтаряме.
    if (typeof MutationObserver === "function") {
      var mo = new MutationObserver(function () { liftCaptions(el); });
      mo.observe(el, { childList: true, subtree: true });
      var prev = mapCleanup;
      mapCleanup = function () { mo.disconnect(); if (prev) prev(); };
    }
  }

  // Надписът на широка таблица в рамка с плъзгане се отрязва на телефон. Показваме го над рамката;
  // самият <caption> остава само за екранните четци (името на таблицата).
  function liftCaptions(root) {
    root.querySelectorAll(".mn-heat-wrap > table > caption").forEach(function (cap) {
      if (cap.getAttribute("data-lifted")) return;
      var wrap = cap.parentNode.parentNode;
      var p = document.createElement("p");
      p.className = "table-note small muted";
      p.setAttribute("aria-hidden", "true");
      p.textContent = cap.textContent;
      wrap.parentNode.insertBefore(p, wrap);
      cap.classList.add("sr-only");
      cap.setAttribute("data-lifted", "1");
    });
  }

  /* ================= Статистика за посещенията ================= */
  // Броячът е общият consent.js на ОбР. Бутонът в подвала връща въпроса за съгласие.
  function setupConsent() {
    document.querySelectorAll("[data-consent-open]").forEach(function (b) {
      b.addEventListener("click", function () {
        if (window.d4Consent && typeof window.d4Consent.reset === "function") window.d4Consent.reset();
      });
    });
  }

  /* ================= Старт ================= */

  ui.start = function () {
    if (started) return;
    started = true;
    app = document.getElementById("app");
    var e = eng();
    if (e && typeof e.init === "function" && !e._initialized) {
      try { e.init(); } catch (err) { console.error("[Корен/Интерфейс] engine.init() се провали", err); }
    }
    var tgl = document.querySelector(".nav-toggle");
    var nav = document.getElementById("main-nav");
    if (tgl && nav) tgl.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      tgl.setAttribute("aria-expanded", open ? "true" : "false");
    });
    window.addEventListener("hashchange", render);
    setupConsent();
    // Прескачане към съдържанието: фокус без смяна на адреса (иначе #main стига до рутера).
    var skip = document.querySelector(".skip-link");
    var main = document.getElementById("main");
    if (skip && main) skip.addEventListener("click", function (ev) {
      ev.preventDefault();
      main.focus();
      main.scrollIntoView();
    });
    if (e && typeof e.on === "function") {
      // При внос/нулиране на напредъка (извън сесия) — опресни екрана.
      safe(function () { e.on("reset", render); });
    }
    render();
  };
  ui.render = render;
})(window.KOREN);
