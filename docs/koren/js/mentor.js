/* Корен — Ментор и напредък. Собственик: агент „Ментор и напредък“.
   API (раздел 7 на спецификацията):
     KOREN.mentor.renderProgressView(el)   „Моят напредък“
     KOREN.mentor.renderMentorView(el)     „Ментор“
     KOREN.mentor.renderTeacherView(el)    „За учители и ментори“ (демо клас или внесени файлове на учениците – Р1-В4:
       parseStudentFile(text, name), rosterAdd(student), rosterRemove(i), rosterClear(), roster(); данните са само в паметта)
     KOREN.mentor.onWrongAnswer(exercise, userAnswer, attemptNo) → {message, kind, suggestHint}
     KOREN.mentor.celebrate(result) → string
   Допълнително: KOREN.mentor.todayPlan(limit) → [{skillId, kind:"retest"|"path"|"review"|"new"|"continue", why, href?, count?} | {kind:"placement", subject, grade, href, title, why}], KOREN.mentor.escape(str)
   v0.3: KOREN.mentor.provenSummary() → {proven, due:[id], next, history:[…], lost:[…]}, KOREN.mentor.gradeProgress(subjectId) → [{grade, percent, skills, planned}],
         KOREN.mentor.nextOnPath(subjectId?, grade?) → {skillId, pathTitle, grade} | null, KOREN.mentor.recordSession(result, session)
   Новото API на ядрото (grades, gradeMastery, isPracticable, dueForRetest, paths, activePath…) се ползва само ако го има (typeof).
   Без външни библиотеки, без eval. Потребителски текст се вмъква само чрез textContent. */
window.KOREN = window.KOREN || {};
(function (K) {
  "use strict";
  var M = {};
  var STORE_KEY = "mentor";
  var DAY = 86400000;
  var FALLBACK_LEVELS = [
    { id: 0, name: "Не е започнато", points: 0 }, { id: 1, name: "Опитано", points: 0 },
    { id: 2, name: "Запознат", points: 50 }, { id: 3, name: "Владее", points: 80 }, { id: 4, name: "Усвоено", points: 100 }
  ];

  /* ---------- помощни ---------- */
  function E() { return K.engine || null; }
  function safe(fn, fallback) { try { var v = fn(); return v === undefined ? fallback : v; } catch (e) { return fallback; } }
  function levels() { var e = E(); return (e && e.LEVELS && e.LEVELS.length === 5) ? e.LEVELS : FALLBACK_LEVELS; }
  function levelName(n) { var L = levels(); return (L[n] || L[0]).name; }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  M.escape = escapeHtml;

  /* Съдържанието може да има <sup>/<sub>/<b>. За обикновен текст го превръщаме безопасно. */
  var SUP = { "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺" };
  var SUB = { "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉" };
  function plain(s) {
    s = String(s == null ? "" : s);
    s = s.replace(/<sup>([^<]*)<\/sup>/gi, function (m, t) { return t.split("").map(function (c) { return SUP[c] || c; }).join(""); });
    s = s.replace(/<sub>([^<]*)<\/sub>/gi, function (m, t) { return t.split("").map(function (c) { return SUB[c] || c; }).join(""); });
    s = s.replace(/<br\s*\/?>/gi, " ").replace(/<[^>]*>/g, "");
    return s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
  }

  /* DOM builder: h("div", {class:"x", text:"...", onclick:fn, title:"..."}, child, ...). Низовете стават текстови възли. */
  function h(tag, props) {
    var el = document.createElement(tag);
    if (props) {
      Object.keys(props).forEach(function (k) {
        var v = props[k];
        if (v == null || v === false) return;
        if (k === "class") el.className = v;
        else if (k === "text") el.textContent = v;
        else if (k === "style" && typeof v === "object") Object.keys(v).forEach(function (s) { el.style[s] = v[s]; });
        else if (k.indexOf("on") === 0 && typeof v === "function") el.addEventListener(k.slice(2), v);
        else if (k === "value") el.value = v;
        else el.setAttribute(k, v === true ? "" : String(v));
      });
    }
    for (var i = 2; i < arguments.length; i++) append(el, arguments[i]);
    return el;
  }
  function append(el, c) {
    if (c == null || c === false) return;
    if (Array.isArray(c)) { c.forEach(function (x) { append(el, x); }); return; }
    el.appendChild(typeof c === "object" ? c : document.createTextNode(String(c)));
  }
  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); }

  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  function dateKey(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parseKey(k) { var p = String(k).split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function startOfDay(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function mondayOf(d) { d = startOfDay(d || new Date()); var wd = (d.getDay() + 6) % 7; var r = new Date(d); r.setDate(d.getDate() - wd); return r; }
  function weekKey(d) { return dateKey(mondayOf(d)); }
  function bgDate(k) { var p = String(k).split("-"); return p.length === 3 ? p[2] + "." + p[1] + "." + p[0] : String(k); }   // „04.12.2026“
  function toMs(v) {
    if (v == null || v === "") return null;
    if (typeof v === "number") return v;
    if (v instanceof Date) return v.getTime();
    var t = Date.parse(v); return isNaN(t) ? null : t;
  }
  function daysAgoText(ms) {
    if (!ms) return "никога";
    var d = Math.floor((startOfDay(new Date()).getTime() - startOfDay(new Date(ms)).getTime()) / DAY);
    if (d <= 0) return "днес"; if (d === 1) return "вчера"; return "преди " + d + " дни";
  }
  function pct(a, b) { return b > 0 ? Math.round(100 * a / b) : 0; }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ---------- данни на ментора ---------- */
  var memStore = null;
  function loadData() {
    var e = E(), d = null;
    if (e && e.storage && e.storage.get) d = safe(function () { return e.storage.get(STORE_KEY); }, null);
    else d = memStore;
    if (typeof d === "string") d = safe(function () { return JSON.parse(d); }, null);
    return sanitizeData(d);
  }
  /* Данните може да идват от внесен файл — проверяваме типовете. */
  function str(v, max) { return typeof v === "string" ? v.slice(0, max || 500) : ""; }
  function num(v, def, lo, hi) { v = Number(v); return isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : def; }
  function isDateKey(k) { return typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k); }
  function sanitizeData(d) {
    if (!d || typeof d !== "object" || Array.isArray(d)) d = {};
    var g = d.goals && typeof d.goals === "object" ? d.goals : {};
    var out = {
      goals: { skills: num(g.skills, 5, 1, 50), minutes: num(g.minutes, 60, 5, 1000), subject: str(g.subject, 40),
        set: g.set === true, week: isDateKey(g.week) ? g.week : null },
      journal: [], snaps: {}, levelups: [], weeks: [],
      // v0.3: история на препитванията и загубени нива
      retests: [], lost: [],
      // снимка на нивата в началото на седмицата (за „какво се промени тази седмица“)
      wk: { week: null, levels: {} },
      // кога за последно сме показали съвета „забави“ (ms) и колко пъти тази седмица
      guess: { last: 0, week: null, count: 0 },
      // T07-8: последно избраният клас в „За учители“
      teacherGrade: null
    };
    var tgr = Math.floor(+d.teacherGrade);
    if (tgr >= 1 && tgr <= 12) out.teacherGrade = tgr;
    if (d.wk && typeof d.wk === "object" && isDateKey(d.wk.week) && d.wk.levels && typeof d.wk.levels === "object") {
      out.wk.week = d.wk.week;
      Object.keys(d.wk.levels).slice(0, 3000).forEach(function (k) {
        if (typeof k === "string" && k.length <= 120 && /^[a-z0-9.\-_]+$/.test(k)) out.wk.levels[k] = num(d.wk.levels[k], 0, 0, 4);
      });
    }
    if (d.guess && typeof d.guess === "object") {
      out.guess.last = num(d.guess.last, 0, 0, 9e15);
      out.guess.week = isDateKey(d.guess.week) ? d.guess.week : null;
      out.guess.count = num(d.guess.count, 0, 0, 100000);
    }
    (Array.isArray(d.journal) ? d.journal : []).slice(-200).forEach(function (e) {
      if (!e || typeof e !== "object") return;
      var en = { date: str(e.date, 40), skillId: e.skillId ? str(e.skillId, 120) : null,
        learned: str(e.learned), hard: str(e.hard), next: str(e.next) };
      if (en.learned || en.hard || en.next) out.journal.push(en);
    });
    if (d.snaps && typeof d.snaps === "object") Object.keys(d.snaps).forEach(function (k) {
      if (isDateKey(k) && isFinite(+d.snaps[k])) out.snaps[k] = +d.snaps[k];
    });
    (Array.isArray(d.levelups) ? d.levelups : []).slice(-500).forEach(function (x) {
      if (x && isDateKey(x.date) && typeof x.skillId === "string") out.levelups.push({ date: x.date, skillId: str(x.skillId, 120), level: num(x.level, 0, 0, 4) });
    });
    (Array.isArray(d.weeks) ? d.weeks : []).slice(-26).forEach(function (w) {
      if (w && isDateKey(w.week)) out.weeks.push({ week: w.week, skillsTarget: num(w.skillsTarget, 0, 0, 50), minutesTarget: num(w.minutesTarget, 0, 0, 1000),
        subject: str(w.subject, 40), skillsDone: num(w.skillsDone, 0, 0, 10000), newLevels: num(w.newLevels, 0, 0, 10000), minutesDone: num(w.minutesDone, 0, 0, 100000) });
    });
    (Array.isArray(d.retests) ? d.retests : []).slice(-60).forEach(function (r) {
      if (r && isDateKey(r.date)) out.retests.push({ date: r.date, total: num(r.total, 0, 0, 1000), correct: num(r.correct, 0, 0, 1000),
        lost: (Array.isArray(r.lost) ? r.lost : []).slice(0, 20).filter(function (x) { return typeof x === "string"; }).map(function (x) { return x.slice(0, 120); }) });
    });
    (Array.isArray(d.lost) ? d.lost : []).slice(-200).forEach(function (x) {
      if (x && isDateKey(x.date) && typeof x.skillId === "string") out.lost.push({ date: x.date, skillId: x.skillId.slice(0, 120), from: num(x.from, 0, 0, 4), to: num(x.to, 0, 0, 4) });
    });
    return out;
  }
  var saving = false, wiping = false;
  function saveData(d) {
    if (saving) return; saving = true;
    try {
      var e = E();
      if (e && e.storage && e.storage.set) e.storage.set(STORE_KEY, d); else memStore = d;
    } catch (err) { /* препълнено хранилище — пропускаме */ }
    saving = false;
  }

  function totals() {
    var e = E();
    var t = e ? safe(function () { return e.totals(); }, null) : null;
    return t || { points: 0, streakDays: 0, activeDays: 0, attempts: 0, correct: 0, minutes: 0 };
  }

  function snapshotMinutes(d) {
    var t = totals(), k = dateKey();
    d.snaps[k] = t.minutes || 0;
    var keys = Object.keys(d.snaps).sort();
    while (keys.length > 70) { delete d.snaps[keys.shift()]; }
  }
  function minutesSince(d, fromDate) {
    var fk = dateKey(fromDate);
    var days = Math.max(1, Math.round((startOfDay(new Date()) - startOfDay(fromDate)) / DAY) + 1);
    var act = safe(function () { return E().activity(days); }, []) || [];
    if (act.length && (act[0].ms != null || act[0].minutes != null)) {
      var sum = 0;
      act.forEach(function (a) { if (a.date >= fk) sum += a.minutes != null ? +a.minutes || 0 : (+a.ms || 0) / 60000; });
      return Math.round(sum);
    }
    var t = totals(), base = 0;
    Object.keys(d.snaps).sort().forEach(function (k) { if (k < fk) base = d.snaps[k]; });
    return Math.max(0, Math.round((t.minutes || 0) - base));
  }

  function allSkills(subjectId) {
    var e = E(); if (!e) return [];
    var arr = safe(function () { return subjectId ? e.getSkills({ subject: subjectId }) : e.getSkills({}); }, null);
    if (!arr) arr = (K.content && K.content.skills || []).filter(function (s) { return !subjectId || s.subject === subjectId; });
    return arr || [];
  }
  function subjects() {
    var e = E();
    return (e && safe(function () { return e.getSubjects(); }, null)) || (K.content && K.content.subjects) || [];
  }
  function subjectById(id) { var s = subjects().filter(function (x) { return x.id === id; })[0]; return s || null; }
  function skillById(id) {
    var e = E();
    var s = e ? safe(function () { return e.getSkill(id); }, null) : null;
    if (!s && K.content) s = K.content.skills.filter(function (x) { return x.id === id; })[0];
    return s || null;
  }
  function skillTitle(id) { if (!id) return "умение"; var s = skillById(id); return s ? plain(s.title) : String(id); }
  function state(id) {
    var e = E();
    var st = e ? safe(function () { return e.getSkillState(id); }, null) : null;
    return st || { level: 0, points: 0, attempts: 0, correct: 0, lastPracticed: null, nextReview: null, streak: 0, history: [] };
  }
  function unitsOf(subjectId) {
    var e = E();
    var u = e ? safe(function () { return e.getUnits(subjectId); }, null) : null;
    if (!u && K.content) u = K.content.units.filter(function (x) { return x.subject === subjectId; });
    return (u || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function orderedSkills(subjectId) {
    var units = unitsOf(subjectId), ord = {};
    units.forEach(function (u, i) { ord[u.id] = i; });
    var list = allSkills(subjectId).map(function (s, i) { return { s: s, i: i }; });
    list.sort(function (a, b) {
      var ua = ord[a.s.unitId] == null ? 999 : ord[a.s.unitId], ub = ord[b.s.unitId] == null ? 999 : ord[b.s.unitId];
      return ua - ub || (a.s.grade || 0) - (b.s.grade || 0) || a.i - b.i;
    });
    return list.map(function (x) { return x.s; });
  }
  function isOverdue(st, now) {
    var nr = toMs(st.nextReview);
    return st.level >= 2 && nr != null && nr < (now || Date.now());
  }
  function dueList() {
    var e = E();
    var d = e ? safe(function () { return e.dueForReview(); }, null) : null;
    if (d) return d.map(function (x) { return typeof x === "string" ? x : x.skillId; });
    var now = Date.now();
    return allSkills().filter(function (s) { return isOverdue(state(s.id), now); }).map(function (s) { return s.id; });
  }

  /* ---------- v0.3: умения с урок и предстоящи, класове, препитване, пътища ---------- */
  function idOf(x) { return typeof x === "string" ? x : (x && (x.skillId || x.id)) || null; }
  function isPlannedSkill(s) { return !!(s && s.planned === true); }
  /* Може ли да се упражнява. Planned умение (само в каталога) — не. */
  function practicable(s) {
    if (typeof s === "string") s = skillById(s);
    if (!s) return false;
    var e = E();
    if (e && typeof e.isPracticable === "function") {
      var v = safe(function () { return e.isPracticable(s.id); }, null);
      if (typeof v === "boolean") return v;
    }
    if (s.planned === true) return false;
    if (s.stub === true) return s.practicable === true;
    return !!((Array.isArray(s.exercises) && s.exercises.length) || s.generator);
  }
  function practSkills(subjectId) { return allSkills(subjectId).filter(practicable); }
  function gradeNum(g) { g = g && typeof g === "object" ? g.grade : g; g = +g; return isFinite(g) && g >= 1 && g <= 12 ? Math.round(g) : null; }
  function gradesOf(subjectId) {
    var e = E(), out = [], seen = {};
    var gs = e && typeof e.grades === "function" ? safe(function () { return e.grades(subjectId); }, null) : null;
    function add(g) { var n = gradeNum(g); if (n && !seen[n]) { seen[n] = 1; out.push(n); } }
    if (Array.isArray(gs)) gs.forEach(add);
    allSkills(subjectId).forEach(function (s) { add(s.grade); });
    return out.sort(function (a, b) { return a - b; });
  }
  function skillsOfGrade(subjectId, grade) {
    return allSkills(subjectId).filter(function (s) { return gradeNum(s.grade) === grade; });
  }
  /* Ниво на класа по предмет. Процентът е само от уменията с урок; предстоящите се броят отделно. */
  function gradeM(subjectId, grade) {
    var all = skillsOfGrade(subjectId, grade), pr = all.filter(practicable), e = E(), m = null;
    if (e && typeof e.gradeMastery === "function") m = safe(function () { return e.gradeMastery(subjectId, grade); }, null);
    if (!goodMastery(m) || (m.skills != null && m.skills !== pr.length)) m = masteryOf(pr, curLevel);
    return { percent: +m.percent || 0, counts: m.counts, points: m.points, maxPoints: m.maxPoints, skills: pr.length,
      planned: all.length - pr.length, total: all.length, grade: grade };
  }
  M.gradeProgress = function (subjectId) {
    return gradesOf(subjectId).map(function (g) { return gradeM(subjectId, g); }).filter(function (m) { return m.total > 0; });
  };
  function gradeLabel(g) { return g + ". клас"; }

  /* Предпочитан клас: от настройките на Интерфейс (ui.grade / ui.grades[subject]), иначе класът на последно упражняваното умение. */
  function preferredGrade(subjectId) {
    var p = uiPrefs(), g = null;
    if (p.grades && typeof p.grades === "object" && subjectId) g = gradeNum(p.grades[subjectId]);
    if (!g) g = gradeNum(p.grade);
    var gs = gradesOf(subjectId);
    if (g && gs.indexOf(g) >= 0) return g;
    var last = null, lastMs = 0;
    allSkills(subjectId).forEach(function (s) { var lp = toMs(state(s.id).lastPracticed); if (lp && lp > lastMs) { lastMs = lp; last = s; } });
    if (last && gradeNum(last.grade)) return gradeNum(last.grade);
    if (g) return g;
    var withLessons = gs.filter(function (x) { return skillsOfGrade(subjectId, x).some(practicable); });
    return withLessons[0] || gs[0] || null;
  }
  /* Предмет за плана: целта за седмицата, иначе последно упражняваният. */
  function focusSubject() {
    var d = loadData();
    if (d.goals.subject && subjectById(d.goals.subject)) return d.goals.subject;
    var last = null, lastMs = 0;
    allSkills().forEach(function (s) { var lp = toMs(state(s.id).lastPracticed); if (lp && lp > lastMs) { lastMs = lp; last = s; } });
    return last ? last.subject : null;
  }

  /* Активен път (МОН / учебник / мой учебник). Без API на ядрото — редът на програмата (grade, order). */
  function activePathOf(subjectId, grade) {
    var e = E(); if (!e || typeof e.paths !== "function") return null;
    var ps = safe(function () { return e.paths(subjectId, grade); }, null);
    if (!Array.isArray(ps) || !ps.length) return null;
    var act = typeof e.activePath === "function" ? safe(function () { return e.activePath(subjectId, grade); }, null) : null;
    var aid = typeof act === "string" ? act : act && act.id;
    var p = act && typeof act === "object" && Array.isArray(act.chapters) ? act : (ps.filter(function (x) { return x && x.id === aid; })[0] || ps[0]);
    return p && Array.isArray(p.chapters) ? p : null;
  }
  function programOrder(subjectId, grade) {
    return skillsOfGrade(subjectId, grade).map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) {
      var oa = isFinite(+a.s.order) ? +a.s.order : 1e6, ob = isFinite(+b.s.order) ? +b.s.order : 1e6;
      return oa - ob || a.i - b.i;
    }).map(function (x) { return x.s.id; });
  }
  function unlocked(id) {
    var e = E();
    if (e && typeof e.isUnlocked === "function") { var v = safe(function () { return e.isUnlocked(id); }, null); if (typeof v === "boolean") return v; }
    return true;
  }
  M.nextOnPath = function (subjectId, grade, onlyGrade) {
    subjectId = subjectId || focusSubject();
    if (!subjectId) return null;
    grade = gradeNum(grade) || preferredGrade(subjectId);
    if (!grade) return null;
    // активният път за класа; ако в него всичко е минато — следващите класове по програмата
    var gs = onlyGrade ? [grade] : gradesOf(subjectId).filter(function (g) { return g >= grade; });
    if (gs.indexOf(grade) < 0) gs.unshift(grade);
    for (var k = 0; k < gs.length && k < 4; k++) {
      var g = gs[k], p = activePathOf(subjectId, g), ids = [];
      if (p) p.chapters.forEach(function (c) { ((c && c.skills) || []).forEach(function (x) { var id = idOf(x); if (id) ids.push(id); }); });
      else ids = programOrder(subjectId, g);
      for (var i = 0; i < ids.length; i++) {
        var sk = skillById(ids[i]);
        if (!sk || !practicable(sk) || curLevel(sk.id) >= 2 || !unlocked(sk.id)) continue;
        return { skillId: sk.id, subject: subjectId, grade: gradeNum(sk.grade) || g, pathTitle: p && p.title ? plain(p.title) : "Учебна програма на МОН",
          kind: p && p.kind ? p.kind : "mon" };
      }
    }
    return null;
  };

  /* Препитване: доказани умения (ниво ≥ „Владее“) се питат отново през 3, 7, 16, 35, 90 дни. */
  function hasRetestApi() { var e = E(); return !!(e && (typeof e.dueForRetest === "function" || typeof e.startRetest === "function")); }
  function retestDue() {
    var e = E();
    if (e && typeof e.dueForRetest === "function") {
      var d = safe(function () { return e.dueForRetest(); }, null);
      if (Array.isArray(d)) return d.map(idOf).filter(Boolean);
    }
    var now = Date.now();
    return allSkills().filter(function (s) { var st = state(s.id), t = toMs(st.nextRetest); return st.level >= 3 && t != null && t <= now; })
      .map(function (s) { return s.id; });
  }
  function retestHref() { var e = E(); return e && typeof e.startRetest === "function" ? "#/retest" : "#/review"; }
  /* Препитванията от историята на уменията (ако ядрото ги отбелязва) — групирани по дни. */
  function retestsFromHistory() {
    var byDay = {};
    allSkills().forEach(function (s) {
      (state(s.id).history || []).forEach(function (x) {
        if (!x || (x.kind || x.mode || x.session) !== "retest") return;
        var t = toMs(x.t); if (t == null) return;
        var k = dateKey(new Date(t)), r = byDay[k] = byDay[k] || { date: k, total: 0, correct: 0, lost: [] };
        r.total++; if (x.correct) r.correct++;
      });
    });
    return Object.keys(byDay).sort().map(function (k) { return byDay[k]; });
  }
  M.provenSummary = function () {
    var now = Date.now(), list = [], next = null, d = loadData();
    allSkills().forEach(function (s) {
      var st = state(s.id);
      if ((st.level || 0) < 3 || !practicable(s)) return;
      var t = toMs(st.nextRetest);
      list.push({ skillId: s.id, level: st.level, next: t });
      if (t != null && (next == null || t < next)) next = t;
    });
    var due = retestDue();
    var hist = d.retests.length ? d.retests.slice() : retestsFromHistory();
    // загубени нива (от препитвания и от смесени прегледи) за последните 45 дни; най-новото за всяко умение
    var since = dateKey(new Date(now - 45 * DAY)), seen = {}, lost = [];
    var e = E(), drops = e && typeof e.levelDrops === "function" ? safe(function () { return e.levelDrops(45); }, null) : null;
    var src = d.lost.slice();
    if (Array.isArray(drops)) drops.forEach(function (x) {
      var t = x && toMs(x.t);
      if (x && x.skillId && t != null && x.from > x.to) src.push({ date: dateKey(new Date(t)), skillId: String(x.skillId), from: num(x.from, 0, 0, 4), to: num(x.to, 0, 0, 4), t: t });
    });
    src.sort(function (a, b) { return (a.t || toMs(a.date) || 0) - (b.t || toMs(b.date) || 0); });
    src.reverse().forEach(function (x) {
      if (x.date < since || seen[x.skillId] || !skillById(x.skillId)) return;
      seen[x.skillId] = 1;
      var cur = curLevel(x.skillId);
      lost.push({ skillId: x.skillId, date: x.date, from: x.from, to: x.to, now: cur, back: cur >= x.from });
    });
    return { proven: list.length, list: list, due: due, next: next, history: hist.slice(-12).reverse(), lost: lost, api: hasRetestApi() };
  };
  function recordLost(d, skillId, from, to) {
    if (!skillId || !(from > to)) return;
    d.lost.push({ date: dateKey(), skillId: String(skillId).slice(0, 120), from: num(from, 0, 0, 4), to: num(to, 0, 0, 4) });
    if (d.lost.length > 200) d.lost = d.lost.slice(-200);
  }
  /* Загубени нива в сесията: result.retest.failed (Ядро v0.3) и changes с по-ниско ниво. */
  function retestDowns(result) {
    var out = [], seen = {};
    function add(c) { if (c && c.skillId && c.newLevel < c.oldLevel && !seen[c.skillId]) { seen[c.skillId] = 1; out.push(c); } }
    if (result && result.retest && Array.isArray(result.retest.failed)) result.retest.failed.forEach(function (x) { if (x && typeof x === "object") add(x); });
    (result && Array.isArray(result.changes) ? result.changes : []).forEach(add);
    return out;
  }
  function sessionKind(result, session) {
    if (result && result.placement && typeof result.placement === "object") return "placement";
    if (result && result.retest && typeof result.retest === "object") return "retest";
    var k = (result && (result.kind || result.type)) || (session && (session.kind || session.type)) || "";
    return String(k);
  }
  /* Записва препитването в историята на ментора и загубените нива. Вика се от celebrate(); безопасно е да се вика и от Интерфейс. */
  M.recordSession = function (result, session) {
    if (!result || typeof result !== "object" || result.__mnRecorded) return false;
    try { Object.defineProperty(result, "__mnRecorded", { value: true, enumerable: false }); } catch (e) { result.__mnRecorded = true; }
    var kind = sessionKind(result, session);
    var downs = retestDowns(result);
    if (kind !== "retest" && !downs.length) return false;
    var d = loadData();
    downs.forEach(function (c) { recordLost(d, c.skillId, c.oldLevel, c.newLevel); });
    if (kind === "retest") {
      d.retests.push({ date: dateKey(), total: num(result.total, 0, 0, 1000), correct: num(result.correct, 0, 0, 1000),
        lost: downs.slice(0, 20).map(function (c) { return String(c.skillId).slice(0, 120); }) });
      if (d.retests.length > 60) d.retests = d.retests.slice(-60);
    }
    saveData(d);
    return true;
  };

  /* Следим събитията на ядрото: минути по дни и нови нива (за седмичните цели). */
  function hookEngine() {
    var e = E();
    if (!e || !e.on || M._hooked) return;
    M._hooked = true;
    safe(function () {
      e.on("progress", function (p) {
        if (p && p.correct === true) wrongLog = [];
        if (wiping) return; var d = loadData(); ensureWeekBase(d); snapshotMinutes(d); saveData(d);
      });
      e.on("levelup", function (p) {
        var list = Array.isArray(p) ? p : [p];
        var d = loadData();
        list.forEach(function (x) {
          if (!x) return;
          var id = typeof x === "string" ? x : (x.skillId || x.id);
          if (id) d.levelups.push({ date: dateKey(), skillId: id, level: x.newLevel != null ? x.newLevel : x.level });
        });
        if (d.levelups.length > 500) d.levelups = d.levelups.slice(-500);
        saveData(d);
      });
    });
  }

  /* ---------- стил ---------- */
  var CSS = [
    /* Всички цветове са променливи. Взимат цветовете на Интерфейс, ако ги има. */
    ":root{--mn-accent:var(--btn-primary,var(--obr-blue-dark,#267A34));--mn-link:var(--link,#0B7A60);--mn-ink:var(--ink,#333333);--mn-head:var(--heading,#0A2A66);--mn-muted:var(--muted,#666666);" +
      "--mn-line:var(--line,#E6E6E6);--mn-card:var(--card,#FFFFFF);--mn-soft:var(--obr-blue-soft,#F7F7F7);--mn-on-accent:#FFFFFF;--mn-track:#ECEFF1;" +
      "--mn-l0:var(--lvl0,#ECEFF1);--mn-l1:var(--lvl1,#FFE0B2);--mn-l2:var(--lvl2,#B3E5FC);--mn-l3:var(--lvl3,#A5D6A7);--mn-l4:var(--lvl4,#1B7A3E);" +
      "--mn-l0-line:var(--lvl0-line,#90A4AE);--mn-l1-line:var(--lvl1-line,#E67E00);--mn-l2-line:var(--lvl2-line,#0277BD);--mn-l3-line:var(--lvl3-line,#2E7D32);--mn-l4-line:var(--lvl4-line,#0F4D26);" +
      "--mn-l0-ink:#333333;--mn-l1-ink:#3D2400;--mn-l2-ink:#0B3550;--mn-l3-ink:#123D17;--mn-l4-ink:#FFFFFF;" +
      "--mn-cal0:#EBEDF0;--mn-cal1:#C6E48B;--mn-cal2:#7BC96F;--mn-cal3:#239A3B;--mn-cal4:#196127;" +
      "--mn-danger:#B71C1C;--mn-danger-soft:#FDECEA;--mn-danger-line:#E7B4B4;--mn-ok-soft:#E8F5E9;--mn-ok-line:#A5D6A7;--mn-ok-ink:#1B5E20;" +
      "--mn-warn-soft:#FFF3CD;--mn-warn-ink:#664D03;--mn-warn-line:#E0A800;--mn-rev-soft:#E3F2FD;--mn-rev-ink:#0D47A1;--mn-done-soft:#FFF8E1;--mn-done-ink:#6D4C00;" +
      "--mn-up:#1B5E20;--mn-down:#B71C1C;--mn-focus:#0B7BB0;--mn-shadow:rgba(0,0,0,.04)}",
    ".mn-wrap{color:var(--mn-ink);font:inherit;line-height:1.45;max-width:1100px;margin:0 auto;overflow-wrap:anywhere}",
    ".mn-wrap h1.mn-title{margin:.2em 0 .4em}.mn-wrap h2{font-size:1.1rem;margin:0 0 .6em;color:var(--mn-head)}",
    ".mn-lead{color:var(--mn-muted);margin:0 0 1rem}",
    ".mn-grid{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}",
    ".mn-card{background:var(--mn-card);border:1px solid var(--mn-line);border-radius:var(--radius,14px);padding:16px;margin:0 0 14px;box-shadow:0 1px 2px var(--mn-shadow);min-width:0}",
    ".mn-stats{display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr));margin-bottom:14px}",
    ".mn-stat{background:var(--mn-soft);border-radius:12px;padding:12px}.mn-stat b{display:block;font-size:1.6rem;line-height:1.1;color:var(--mn-head)}.mn-stat span{color:var(--mn-muted);font-size:.9rem}",
    ".mn-bar{display:flex;height:14px;border-radius:7px;overflow:hidden;background:var(--mn-track);margin:6px 0}",
    ".mn-bar.mn-thin{height:8px;border-radius:4px;margin:4px 0}",
    ".mn-bar i{display:block;height:100%}",
    ".mn-l0{background:var(--mn-l0);color:var(--mn-l0-ink)}.mn-l1{background:var(--mn-l1);color:var(--mn-l1-ink)}.mn-l2{background:var(--mn-l2);color:var(--mn-l2-ink)}.mn-l3{background:var(--mn-l3);color:var(--mn-l3-ink)}.mn-l4{background:var(--mn-l4);color:var(--mn-l4-ink)}",
    ".mn-chip.mn-l0{border-color:var(--mn-l0-line)}.mn-chip.mn-l1{border-color:var(--mn-l1-line)}.mn-chip.mn-l2{border-color:var(--mn-l2-line)}.mn-chip.mn-l3{border-color:var(--mn-l3-line)}.mn-chip.mn-l4{border-color:var(--mn-l4-line)}",
    ".mn-legend{display:flex;flex-wrap:wrap;gap:10px;font-size:.85rem;color:var(--mn-muted);margin:6px 0}",
    ".mn-legend span{display:inline-flex;align-items:center;gap:5px}.mn-legend i{width:12px;height:12px;border-radius:3px;display:inline-block}",
    ".mn-subj{display:flex;align-items:center;gap:8px;font-weight:700}.mn-subj .mn-pct{margin-left:auto;font-variant-numeric:tabular-nums}",
    ".mn-courses{align-items:start;gap:8px}.mn-course>summary .mn-pct{white-space:nowrap;flex-shrink:0}.mn-course>summary>span:nth-child(2){min-width:0}.mn-course>summary{cursor:pointer;list-style:none;min-height:32px}.mn-course>summary::-webkit-details-marker{display:none}" +
    ".mn-course>summary::after{content:'▸';color:var(--mn-muted);margin-left:4px}.mn-course[open]>summary::after{content:'▾'}" +
    ".mn-course[open]>summary{margin-bottom:8px}.mn-course>summary:focus-visible{outline:3px solid var(--mn-head);outline-offset:2px}",
    ".mn-course{border:1px solid var(--mn-line);border-radius:12px;padding:12px;background:var(--mn-card);min-width:0}",
    ".mn-course .mn-big{font-size:1.7rem;font-weight:700;color:var(--mn-head);line-height:1;font-variant-numeric:tabular-nums}",
    ".mn-course .mn-big small{font-size:.85rem;font-weight:400;color:var(--mn-muted);margin-left:6px}",
    ".mn-counts{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:.85rem;color:var(--mn-muted);margin:4px 0}",
    ".mn-counts b{color:var(--mn-ink)}",
    ".mn-delta{font-size:.88rem;font-weight:700}.mn-delta.mn-up{color:var(--mn-up)}.mn-delta.mn-down{color:var(--mn-down)}.mn-delta.mn-same{color:var(--mn-muted);font-weight:400}",
    ".mn-tabs{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}",
    ".mn-tab{border:1px solid var(--mn-line);background:var(--mn-card);border-radius:20px;padding:8px 12px;min-height:44px;cursor:pointer;font:inherit;color:inherit}",
    ".mn-tab[aria-pressed=true]{background:var(--mn-accent);border-color:var(--mn-accent);color:var(--mn-on-accent)}",
    ".mn-unit{margin:0 0 14px}.mn-unit h3{margin:0;font-size:.95rem;color:var(--mn-head);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}",
    ".mn-unit h3 .mn-pct{margin-left:auto;font-variant-numeric:tabular-nums}.mn-unit h3 small{color:var(--mn-muted);font-weight:400}",
    ".mn-chips{display:flex;flex-wrap:wrap;gap:6px}",
    ".mn-chip{display:inline-block;border-radius:8px;padding:5px 9px;font-size:.85rem;text-decoration:none;border:1px solid var(--mn-line)}",
    ".mn-chip:focus-visible,.mn-btn:focus-visible,.mn-tab:focus-visible,.mn-switch input:focus-visible{outline:3px solid var(--mn-focus);outline-offset:2px}",
    ".mn-cal{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,16px);gap:3px;width:max-content}",
    ".mn-cal i{width:16px;height:16px;border-radius:3px;background:var(--mn-cal0);display:block}",
    ".mn-cal .c1{background:var(--mn-cal1)}.mn-cal .c2{background:var(--mn-cal2)}.mn-cal .c3{background:var(--mn-cal3)}.mn-cal .c4{background:var(--mn-cal4)}.mn-cal .cf{background:transparent}",
    ".mn-cal-wrap{display:flex;gap:6px;align-items:flex-start;overflow-x:auto;max-width:100%}.mn-cal-days{display:grid;grid-template-rows:repeat(7,16px);gap:3px;font-size:10px;color:var(--mn-muted)}",
    ".mn-list{list-style:none;padding:0;margin:0}.mn-list li{padding:8px 0;border-bottom:1px solid var(--mn-line);display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mn-list li:last-child{border-bottom:0}",
    ".mn-why{color:var(--mn-muted);font-size:.88rem;flex-basis:100%}",
    ".mn-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;border:0;border-radius:10px;padding:8px 14px;background:var(--mn-accent);color:var(--mn-on-accent);font:inherit;font-weight:700;cursor:pointer;text-decoration:none}",
    ".mn-btn.mn-ghost{background:transparent;color:var(--mn-accent);border:1px solid var(--mn-accent)}",
    ".mn-btn.mn-small{padding:4px 12px;font-size:.9rem;margin-left:auto}",
    ".mn-form{display:grid;gap:10px}.mn-form label{display:grid;gap:4px;font-weight:700;font-size:.92rem}",
    ".mn-form input,.mn-form select,.mn-form textarea,.mn-wrap select{font:inherit;padding:8px;min-height:44px;border:1px solid var(--mn-l0-line);border-radius:8px;background:var(--mn-card);color:inherit;box-sizing:border-box}",
    ".mn-form textarea{min-height:56px;resize:vertical}",
    ".mn-fields label{display:grid;gap:4px;font-weight:700;font-size:.92rem}.mn-fields input,.mn-fields select,.mn-okbox input{font:inherit;font-size:16px;font-weight:400;padding:8px;min-height:44px;border:1px solid var(--mn-l0-line);border-radius:8px;background:var(--mn-card);color:inherit;box-sizing:border-box;width:100%}",
    ".mn-hw-skills{display:grid;gap:6px;margin:4px 0 10px}.mn-okbox .mn-list{margin:6px 0 0}",
    ".mn-okbox{background:var(--mn-soft);border-radius:10px;padding:12px 14px;margin:10px 0}.mn-okbox p{margin:0 0 8px}.mn-check{display:flex;gap:8px;align-items:flex-start}.mn-check input{width:22px;height:22px;flex:none;margin-top:2px}",
    ".mn-row{display:flex;gap:10px;flex-wrap:wrap;align-items:end}.mn-row>*{flex:1 1 140px;min-width:0}.mn-wrap select{max-width:100%;min-width:0;width:100%}",
    ".mn-goal{margin:8px 0}.mn-goal .mn-bar{height:12px}.mn-goal .mn-bar i{background:var(--mn-accent)}",
    ".mn-tag{display:inline-block;font-size:.75rem;font-weight:700;border-radius:6px;padding:2px 7px;background:var(--mn-soft)}",
    ".mn-tag.mn-l0{background:var(--mn-l0);color:var(--mn-l0-ink)}.mn-tag.mn-l1{background:var(--mn-l1);color:var(--mn-l1-ink)}.mn-tag.mn-l2{background:var(--mn-l2);color:var(--mn-l2-ink)}.mn-tag.mn-l3{background:var(--mn-l3);color:var(--mn-l3-ink)}.mn-tag.mn-l4{background:var(--mn-l4);color:var(--mn-l4-ink)}" +
    ".mn-tag.mn-rev{background:var(--mn-rev-soft);color:var(--mn-rev-ink)}.mn-tag.mn-new{background:var(--mn-ok-soft);color:var(--mn-ok-ink)}.mn-tag.mn-done{background:var(--mn-done-soft);color:var(--mn-done-ink)}",
    ".mn-entry{background:var(--mn-soft);border-radius:10px;padding:10px 12px;margin:8px 0}.mn-entry p{margin:4px 0;white-space:pre-wrap;word-break:break-word}.mn-entry small{color:var(--mn-muted)}",
    ".mn-tip{border-left:4px solid var(--mn-accent);padding:6px 12px;margin:10px 0;background:var(--mn-soft);border-radius:0 10px 10px 0}.mn-tip p{margin:4px 0}.mn-tip small{color:var(--mn-muted)}",
    ".mn-msg{min-height:1.3em;color:var(--mn-accent);font-weight:700}.mn-msg.mn-err{color:var(--mn-danger)}",
    ".mn-demo{display:inline-block;background:var(--mn-warn-soft);color:var(--mn-warn-ink);border:2px dashed var(--mn-warn-line);border-radius:10px;padding:6px 12px;font-weight:700;letter-spacing:.04em;margin:0 0 10px}",
    ".mn-heat-wrap{overflow:auto;max-height:85vh;max-width:100%;border:1px solid var(--mn-line);border-radius:10px}",
    ".mn-heat{border-collapse:separate;border-spacing:2px;font-size:.82rem}",
    ".mn-heat th{position:sticky;top:0;background:var(--mn-card);z-index:1;font-weight:700}",
    ".mn-heat th.mn-sk{writing-mode:vertical-rl;transform:rotate(180deg);height:150px;max-height:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;vertical-align:bottom;padding:4px 0;width:22px;max-width:22px}",
    ".mn-heat th.mn-name,.mn-heat td.mn-name{position:sticky;left:0;background:var(--mn-card);z-index:2;text-align:left;white-space:nowrap;padding:0 8px 0 4px}",
    ".mn-heat td.mn-c{width:22px;height:22px;min-width:22px;border-radius:4px;padding:0;text-align:center}",
    ".mn-heat td.mn-p{min-width:44px;height:26px;border-radius:4px;text-align:center;font-variant-numeric:tabular-nums;padding:0 4px}",
    ".mn-heat th.mn-subjh{white-space:nowrap;padding:4px 6px;font-size:.8rem}",
    ".mn-heat tr.mn-me td.mn-name{font-weight:700;color:var(--mn-accent)}.mn-heat tr.mn-me td.mn-c,.mn-heat tr.mn-me td.mn-p{box-shadow:inset 0 0 0 2px var(--mn-rev-ink)}",
    "@media print{.mn-heat-wrap{overflow:visible;max-height:none;border:0}.mn-heat{font-size:.68rem;border-spacing:1px}.mn-heat th,.mn-heat th.mn-name,.mn-heat td.mn-name{position:static}.mn-heat th.mn-subjh{writing-mode:vertical-rl;transform:rotate(180deg);padding:2px}.mn-heat td.mn-p{min-width:0;padding:0 2px}.mn-heat td.mn-name{white-space:normal;padding:0 4px 0 0}.mn-heat td,.mn-legend *{-webkit-print-color-adjust:exact;print-color-adjust:exact}}",
    ".mn-heat tfoot td{font-size:.75rem;color:var(--mn-muted);text-align:center}",
    ".mn-heat tr.mn-unbacked td.mn-name{color:var(--mn-warn-ink);font-weight:700}.mn-heat td.mn-unb{box-shadow:inset 0 0 0 2px var(--mn-warn-line);color:var(--mn-warn-ink);font-weight:700}",
    ".mn-risk{color:var(--mn-danger);font-weight:700}",
    ".mn-warn{background:var(--mn-warn-soft);color:var(--mn-warn-ink);border-left:4px solid var(--mn-warn-line);padding:8px 10px;border-radius:6px}" +
    ".mn-danger{border-color:var(--mn-danger-line)}.mn-btn.mn-del{background:var(--mn-danger)}.mn-btn.mn-del-ghost{background:transparent;color:var(--mn-danger);border:1px solid var(--mn-danger)}",
    ".mn-confirm{background:var(--mn-danger-soft);border:1px solid var(--mn-danger-line);border-radius:10px;padding:12px;margin-top:10px}.mn-confirm p{margin:0 0 10px}",
    ".mn-done{background:var(--mn-ok-soft);border:1px solid var(--mn-ok-line);border-radius:10px;padding:10px 12px;margin:0 0 14px;font-weight:700}",
    ".mn-muted{color:var(--mn-muted)}",
    ".mn-cal-row{display:grid;grid-template-columns:minmax(0,9.5em) minmax(0,1fr) auto;gap:8px;align-items:center;margin:6px 0;font-size:.92rem}",
    ".mn-cal-row .mn-bar{margin:0}.mn-cal-row .mn-bar i{background:var(--mn-accent)}.mn-cal-row b{font-variant-numeric:tabular-nums}",
    ".mn-verdict{background:var(--mn-soft);border-radius:10px;padding:10px 12px;margin:10px 0 0}",
    ".mn-switch{display:flex;gap:10px;align-items:center;font-weight:700;cursor:pointer;min-height:44px}.mn-switch input{width:22px;height:22px;margin:0;flex:none;accent-color:var(--mn-accent)}",
    /* v0.3: класове, предстоящи умения, препитване */
    ".mn-grades{display:grid;gap:6px;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));margin:10px 0 4px}",
    ".mn-grade{display:flex;flex-direction:column;align-items:flex-start;gap:1px;min-height:44px;border:1px solid var(--mn-line);border-radius:10px;background:var(--mn-card);padding:6px 8px;font:inherit;color:inherit;cursor:pointer;text-align:left;min-width:0}",
    ".mn-grade b{font-size:.85rem;color:var(--mn-head)}.mn-grade .mn-gp{font-weight:700;font-variant-numeric:tabular-nums}.mn-grade small{color:var(--mn-muted);font-size:.75rem}",
    ".mn-grade .mn-bar{width:100%}.mn-grade .mn-fill,.mn-fill{background:var(--mn-accent)}",
    ".mn-grade.mn-soon{border-style:dashed;background:var(--mn-soft)}.mn-grade.mn-soon .mn-gp{color:var(--mn-muted);font-weight:400}",
    ".mn-grade:hover{border-color:var(--mn-accent)}.mn-grade:focus-visible{outline:3px solid var(--mn-focus);outline-offset:2px}",
    ".mn-gtabs .mn-tab{padding:6px 10px;min-width:44px}.mn-gsum{margin:0 0 10px}",
    ".mn-chip.mn-planned{border:1px dashed var(--mn-l0-line);background:transparent;color:var(--mn-muted)}.mn-chip.mn-planned .mn-soon-tag{font-size:.75rem}",
    ".mn-legend .mn-planned-key{border:1px dashed var(--mn-l0-line);background:transparent}",
    ".mn-notes summary{cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}.mn-notes .mn-note-list li{flex-wrap:wrap}.mn-tag.mn-warn-tag{background:var(--mn-warn-soft);color:var(--mn-warn-ink)}" +
    ".mn-tag.mn-retest{background:var(--mn-warn-soft);color:var(--mn-warn-ink)}.mn-tag.mn-path{background:var(--mn-rev-soft);color:var(--mn-rev-ink)}",
    ".mn-subj-select{display:none;font:inherit;font-size:1rem;padding:8px 10px;border:2px solid var(--mn-line);border-radius:10px;background:var(--mn-card);color:var(--mn-ink);min-height:44px;width:100%;max-width:100%;margin-bottom:8px}" +
    ".mn-review-opts{border:0;padding:0;margin:0 0 10px;display:flex;flex-wrap:wrap;gap:6px 18px}.mn-review-opts label{display:flex;align-items:center;gap:6px;min-height:44px;cursor:pointer}" +
    ".mn-review-opts input{width:20px;height:20px;accent-color:var(--mn-accent)}",
    "@media (max-width:600px){.mn-subj-select{display:block}.mn-tabs.mn-subj-tabs{display:none}}",
    "@media (max-width:600px){.mn-card{padding:12px}.mn-cal-row{grid-template-columns:minmax(0,1fr) auto}.mn-cal-row .mn-bar{grid-column:1/-1;grid-row:2}}"
  ].join("\n");
  function injectStyle() {
    if (typeof document === "undefined" || document.getElementById("mentor-style")) return;
    var st = document.createElement("style");
    st.id = "mentor-style";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  function noEngine(el, title) {
    clear(el);
    el.appendChild(h("div", { class: "mn-wrap" }, h("h2", { text: title }),
      h("p", { class: "mn-lead", text: "Ядрото на „Корен“ още не е заредено. Опитай да презаредиш страницата." })));
  }
  function levelBar(counts) {
    var total = counts.reduce(function (a, b) { return a + b; }, 0) || 1;
    var bar = h("div", { class: "mn-bar", role: "img",
      "aria-label": counts.map(function (c, i) { return levelName(i) + ": " + c; }).join(", ") });
    for (var i = 4; i >= 0; i--) {
      if (!counts[i]) continue;
      bar.appendChild(h("i", { class: "mn-l" + i, style: { width: (100 * counts[i] / total) + "%" }, title: levelName(i) + ": " + counts[i] }));
    }
    return bar;
  }
  function legend() {
    var lg = h("div", { class: "mn-legend", "aria-hidden": "true" });
    for (var i = 4; i >= 0; i--) lg.appendChild(h("span", null, h("i", { class: "mn-l" + i }), levelName(i)));
    return lg;
  }
  function link(href, text, cls) { return h("a", { href: href, class: cls || "mn-btn mn-small" }, text); }

  /* ---------- ниво на курса и на раздела (като в Кан Академия) ---------- */
  /* Точки на ниво: 0, 0, 50, 80, 100 (engine.LEVELS). Процент = точки / (умения · 100). */
  function masteryOf(skills, levelFn) {
    var counts = [0, 0, 0, 0, 0], pts = 0, L = levels();
    skills.forEach(function (s) { var l = num(levelFn(s.id), 0, 0, 4); counts[l]++; pts += L[l].points; });
    var max = skills.length * 100;
    return { percent: max ? Math.round(100 * pts / max) : 0, counts: counts, points: pts, maxPoints: max, skills: skills.length };
  }
  function curLevel(id) { return state(id).level || 0; }
  function goodMastery(m) { return m && typeof m === "object" && Array.isArray(m.counts) && m.counts.length === 5 && isFinite(+m.percent); }
  /* v0.3: процентите са само от уменията с урок. Числото на ядрото се ползва, ако брои същите умения. */
  function sameCount(m, n) {
    if (!goodMastery(m)) return false;
    var c = m.skills != null ? +m.skills : m.counts.reduce(function (a, b) { return a + b; }, 0);
    return c === n;
  }
  function courseM(subjectId) {
    var e = E(), m = null, all = allSkills(subjectId), pr = all.filter(practicable);
    if (e && typeof e.courseMastery === "function") m = safe(function () { return e.courseMastery(subjectId); }, null);
    if (!sameCount(m, pr.length) && e && typeof e.subjectMastery === "function") m = safe(function () { return e.subjectMastery(subjectId); }, null);
    if (!sameCount(m, pr.length)) m = masteryOf(pr, curLevel);
    return { percent: +m.percent || 0, counts: m.counts, points: m.points, maxPoints: m.maxPoints, skills: pr.length, planned: all.length - pr.length, total: all.length };
  }
  function unitM(unitId, subjectId) {
    var e = E(), m = null, all = allSkills(subjectId).filter(function (s) { return s.unitId === unitId; }), pr = all.filter(practicable);
    if (e && typeof e.unitMastery === "function") m = safe(function () { return e.unitMastery(unitId); }, null);
    if (!sameCount(m, pr.length)) m = masteryOf(pr, curLevel);
    return { percent: +m.percent || 0, counts: m.counts, points: m.points, maxPoints: m.maxPoints, skills: pr.length, planned: all.length - pr.length, total: all.length };
  }
  function mastery(subjectId) { return courseM(subjectId); }
  M._courseMastery = courseM;
  M._unitMastery = unitM;

  /* Снимка на нивата в началото на седмицата. Взима се при първото събитие
     в новата седмица (преди finishSession да смени нивата) или при първото отваряне. */
  function ensureWeekBase(d) {
    var wk = weekKey();
    if (d.wk.week === wk) return false;
    var lv = {};
    allSkills().forEach(function (s) { var l = curLevel(s.id); if (l) lv[s.id] = l; });
    d.wk = { week: wk, levels: lv };
    return true;
  }
  function baseLevel(d, id) { return d.wk.week === weekKey() ? (d.wk.levels[id] || 0) : curLevel(id); }
  /* Промяна за седмицата по предмет: {now, before, delta, ups, downs, list:[{skillId, from, to}]} */
  function weekChange(d, subjectId) {
    var sk = practSkills(subjectId);
    var now = courseM(subjectId);
    var before = masteryOf(sk, function (id) { return baseLevel(d, id); });
    var list = [];
    sk.forEach(function (s) { var a = baseLevel(d, s.id), b = curLevel(s.id); if (a !== b) list.push({ skillId: s.id, from: a, to: b }); });
    var nowLocal = masteryOf(sk, curLevel);
    return { now: now.percent, before: before.percent, delta: nowLocal.percent - before.percent,
      // T06-6: 0 → „Опитано“ не е умение нагоре (както в ядрото и в теста за напредъка); брои се отделно като „опитано“.
      ups: list.filter(function (x) { return x.to > x.from && x.to >= 2; }).length, downs: list.filter(function (x) { return x.to < x.from; }).length,
      tried: list.filter(function (x) { return x.to > x.from && x.to < 2; }).length, list: list };
  }
  M._weekChange = function (subjectId) { var d = loadData(); ensureWeekBase(d); return weekChange(d, subjectId); };

  /* ========== 1. Моят напредък ========== */
  var progressSubject = null, progressGrade = null;

  M.renderProgressView = function (el) {
    injectStyle(); hookEngine();
    if (!E()) return noEngine(el, "Моят напредък");
    clear(el);
    var wrap = h("div", { class: "mn-wrap" });
    el.appendChild(wrap);
    var t = totals();
    var subs = subjects();

    wrap.appendChild(h("h1", { class: "page-title mn-title", text: "Моят напредък" }));
    wrap.appendChild(h("p", { class: "mn-lead", text: "Как растат знанията ти — по предмети, по умения и по дни." }));
    if (E().isPersistent && E().isPersistent() === false)
      wrap.appendChild(h("p", { class: "mn-card mn-risk", role: "note", text: "Внимание: браузърът не позволява запис. Напредъкът ще изчезне, когато затвориш страницата — изтегли го като файл (най-долу)." }));

    var acc = t.attempts ? pct(t.correct, t.attempts) + "%" : "—";
    wrap.appendChild(h("div", { class: "mn-stats" },
      (typeof window !== "undefined" && window.KOREN && KOREN.game && typeof KOREN.game.state === "function"
        ? stat(safe(function () { return KOREN.game.state().success | 0; }, 0), "✦ „Успех“") : null),
      stat(t.streakDays || 0, (t.streakDays === 1 ? "ден" : "дни") + " поред"),
      stat(acc, "точност"),
      stat(t.correct || 0, t.correct === 1 ? "вярно решена задача" : "вярно решени задачи"),   // T05-5: „решени“ са само верните
      stat(t.attempts || 0, t.attempts === 1 ? "опит" : "опита"),
      stat(t.activeDays || 0, t.activeDays === 1 ? "активен ден" : "активни дни"),
      stat(Math.round(t.minutes || 0), Math.round(t.minutes || 0) === 1 ? "минута учене" : "минути учене")));   // T04-7

    var d = loadData();
    if (ensureWeekBase(d)) saveData(d);

    wrap.appendChild(pendingBox());
    if (classOn() && !M._pendHooked) {
      M._pendHooked = true;
      CL().onChange(function () { // нов опит на заден план е успял или е добавено искане
        var b = document.getElementById("mn-pend");
        if (b && +b.getAttribute("data-n") !== CL().pendingDeletes().length) refreshPending();
      });
    }

    // „Клас онлайн“ с домашни – най-горе, за да се виждат веднага
    var classTop = classOn() && CL().link() && CL().assignments().length > 0;
    if (classTop) wrap.appendChild(classJoinCard(el));

    // Ниво на курса по предмети и по класове
    wrap.appendChild(coursesCard(subs, d));

    // Доказани умения и препитване
    wrap.appendChild(provenCard(false));

    // Тази седмица + увереност
    var g2 = h("div", { class: "mn-grid" });
    g2.appendChild(weekCard(subs, d));
    g2.appendChild(calibrationCard());
    wrap.appendChild(g2);

    // Раздели и умения
    wrap.appendChild(skillGridCard(subs));

    // Активност + силни/слаби
    var two = h("div", { class: "mn-grid" });
    two.appendChild(activityCard());
    two.appendChild(strengthsCard());
    wrap.appendChild(two);

    // „Клас онлайн“ – само ако е включен
    if (classOn() && !classTop) wrap.appendChild(classJoinCard(el));

    // Износ / внос
    wrap.appendChild(exportCard(el));

    // Изтриване на данните
    wrap.appendChild(deleteCard(el));

    // Съобщението за изтриването, ако страницата се е презаредила заради статистиката.
    var dm = safe(function () { var v = sessionStorage.getItem(DEL_MSG); sessionStorage.removeItem(DEL_MSG); return v; }, null);
    if (dm) showDeleted(el, dm);
  };

  var CONF_NAMES = { 1: "Предполагам", 2: "Мисля, че знам", 3: "Знам го" };   // същите като бутоните в ui.js
  var gridRedraw = null;

  function countsLine(c) {
    var row = h("div", { class: "mn-counts" });
    [4, 3, 2, 1, 0].forEach(function (i) { row.appendChild(h("span", null, levelName(i) + " ", h("b", null, String(c[i] || 0)))); });
    return row;
  }
  function deltaText(wc) {
    if (!wc || !wc.list.length) return h("span", { class: "mn-delta mn-same" }, "Без промяна тази седмица");
    var parts = [];
    if (wc.ups) parts.push(plural(wc.ups, "умение нагоре", "умения нагоре"));
    if (wc.downs) parts.push(plural(wc.downs, "умение надолу", "умения надолу"));
    if (wc.tried) parts.push(plural(wc.tried, "умение опитано", "умения опитани"));
    var sign = wc.delta > 0 ? "+" + wc.delta + "%" : wc.delta < 0 ? "−" + Math.abs(wc.delta) + "%" : "±0%";
    return h("span", { class: "mn-delta " + (wc.delta > 0 ? "mn-up" : wc.delta < 0 ? "mn-down" : "mn-same") },
      sign + " тази седмица" + (parts.length ? " (" + parts.join(", ") + ")" : ""));
  }

  function coursesCard(subs, d) {
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-subj" },
      h("h2", { id: "mn-h-subj", text: "Ниво на курса" }),
      h("p", { class: "mn-muted", style: { marginTop: "-.3em" } }, "Процентът показва колко от курса знаеш. „Запознат“ се брои за половин умение, „Владее“ – за 80 %, „Усвоено“ – за цяло."));
    // v0.4: 17 предмета. Всеки предмет е сгъваем ред; отворени са само започнатите.
    card.appendChild(h("p", { class: "mn-muted", style: { marginTop: "-.3em", fontSize: ".9rem" } }, "Натисни предмет, за да видиш класовете и нивата в него."));
    var grid = h("div", { class: "mn-grid mn-courses" });
    function fold(s, pctText, open, body) {
      return h("details", { class: "mn-course", open: open },
        h("summary", { class: "mn-subj" }, h("span", { "aria-hidden": "true" }, s.icon || ""), h("span", null, s.name),
          h("span", { class: "mn-pct" }, pctText)),
        body);
    }
    subs.forEach(function (s) {
      var m = courseM(s.id), n = m.skills != null ? m.skills : m.counts.reduce(function (a, b) { return a + b; }, 0);
      var started = (m.counts || []).some(function (c, i) { return i > 0 && c > 0; });
      var wc = weekChange(d, s.id);
      var btn = h("button", { type: "button", class: "mn-btn mn-ghost mn-small", style: { marginLeft: 0, marginTop: "6px" },
        "aria-label": "Раздели по " + s.name, onclick: function () {
          progressSubject = s.id; progressGrade = null;
          if (gridRedraw) gridRedraw();
          var hd = document.getElementById("mn-h-grid");
          if (hd) { hd.setAttribute("tabindex", "-1"); hd.scrollIntoView({ block: "start" }); hd.focus({ preventScroll: true }); }
        } }, "Раздели");
      if (!n) {
        grid.appendChild(fold(s, "скоро", false, [
          h("div", { class: "mn-big" }, "скоро", h("small", null, m.planned ? m.planned + " умения предстоят" : "")),
          h("p", { class: "mn-muted", style: { margin: "4px 0" } }, "Уроците се подготвят. Уменията вече се виждат в картата на знанието."),
          gradesGrid(s)]));
        return;
      }
      grid.appendChild(fold(s, (m.percent || 0) + "%", started, [
        h("div", { class: "mn-big" }, (m.percent || 0) + "%", h("small", null, plural(n, "умение с урок", "умения с урок") + (m.planned ? " · " + m.planned + " предстоят" : ""))),
        levelBar(m.counts),
        countsLine(m.counts),
        deltaText(wc),
        gradesGrid(s),
        h("div", null, btn)]));
    });
    if (!subs.length) grid.appendChild(h("p", { class: "mn-muted", text: "Още няма заредени предмети." }));
    card.appendChild(grid);
    card.appendChild(legend());
    card.appendChild(h("p", { class: "mn-muted", style: { fontSize: ".88rem" } }, "„Предстоят“ са умения от учебната програма, за които урокът още се подготвя. Те не влизат в процента."));
    return card;
  }

  /* Класовете на предмета: процент, умения с урок и предстоящи. Бутонът отваря уменията на класа. */
  function gradesGrid(s) {
    var gp = M.gradeProgress(s.id);
    if (!gp.length) return null;
    var box = h("div", { class: "mn-grades", role: "group", "aria-label": "Класове по " + s.name });
    gp.forEach(function (g) {
      var lab = gradeLabel(g.grade) + ": " + (g.skills ? g.percent + "%, " + plural(g.skills, "умение с урок", "умения с урок") : "още няма уроци") +
        (g.planned ? ", " + g.planned + " предстоят" : "");
      box.appendChild(h("button", { type: "button", class: "mn-grade" + (g.skills ? "" : " mn-soon"), "aria-label": lab, title: lab,
        onclick: function () {
          progressSubject = s.id; progressGrade = g.grade;
          if (gridRedraw) gridRedraw();
          var hd = document.getElementById("mn-h-grid");
          if (hd) { hd.setAttribute("tabindex", "-1"); hd.scrollIntoView({ block: "start" }); hd.focus({ preventScroll: true }); }
        } },
        h("b", null, g.grade + " кл."),
        h("span", { class: "mn-gp" }, g.skills ? g.percent + "%" : "скоро"),
        h("span", { class: "mn-bar mn-thin", "aria-hidden": "true" }, g.skills ? h("i", { class: "mn-fill", style: { width: g.percent + "%" } }) : null),
        g.skills ? h("small", null, g.skills + " с урок") : null, g.planned ? h("small", null, (g.skills ? "+" : "") + g.planned + " скоро") : null));
    });
    return box;
  }

  /* ---------- Доказани умения и препитване ---------- */
  function inDaysText(ms) {
    if (ms == null) return "";
    var d = Math.round((startOfDay(new Date(ms)).getTime() - startOfDay(new Date()).getTime()) / DAY);
    if (d <= 0) return "днес"; if (d === 1) return "утре"; return "след " + d + " дни";
  }
  function provenCard(compact) {
    var ps = M.provenSummary();
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-proven" }, h("h2", { id: "mn-h-proven", text: "Доказани умения" }));
    card.appendChild(h("p", { class: "mn-muted", style: { marginTop: "-.3em" } },
      "Умение е доказано, когато е на ниво „Владее“ или „Усвоено“. С времето те питаме отново, за да не се забрави. Верен отговор — следващото препитване е по-късно. Грешен — умението слиза с едно ниво."));
    var row = h("div", { class: "mn-stats" },
      stat(ps.proven, ps.proven === 1 ? "доказано умение" : "доказани умения"),
      stat(ps.due.length, "чакат препитване"),
      stat(ps.due.length ? "сега" : ps.next != null ? inDaysText(ps.next) : "—", "следващо препитване"));
    card.appendChild(row);
    if (ps.due.length) {
      card.appendChild(h("p", null, h("b", null, plural(ps.due.length, "умение чака", "умения чакат") + " препитване. "),
        "Отнема няколко минути. Грешка сваля едно ниво, но един преговор го връща."));
      card.appendChild(link(retestHref(), "Започни препитването", "mn-btn"));
    } else if (!ps.proven) {
      card.appendChild(h("p", { class: "mn-muted", text: "Още нямаш доказани умения. Упражнение без грешка води до „Владее“. Тест за ниво доказва наведнъж това, което вече знаеш." }));
    } else if (ps.next == null && !ps.api) {
      card.appendChild(h("p", { class: "mn-muted", text: "Препитването скоро ще е включено. Дотогава преговорът пази знанието." }));
    }
    if (compact) return card;
    // следващите препитвания (най-близките)
    var up = ps.list.filter(function (x) { return x.next != null && x.next > Date.now(); }).sort(function (a, b) { return a.next - b.next; }).slice(0, 4);
    if (up.length && !ps.due.length) card.appendChild(h("p", { class: "mn-muted" }, "Скоро: " + up.map(function (x) { return "„" + skillTitle(x.skillId) + "“ " + inDaysText(x.next); }).join(", ") + "."));
    // загубени нива — честно и без срам
    if (ps.lost.length) {
      card.appendChild(h("h2", { text: "Загубени нива", style: { marginTop: "14px" } }));
      var ul = h("ul", { class: "mn-list" });
      ps.lost.slice(0, 8).forEach(function (x) {
        ul.appendChild(h("li", null,
          subjIcon(skillById(x.skillId)),
          h("a", { href: "#/skill/" + encodeURIComponent(x.skillId), style: { color: "var(--mn-link)" } }, skillTitle(x.skillId)),
          x.back ? h("span", { class: "mn-tag mn-done" }, "✓ върнато") : link("#/practice/" + encodeURIComponent(x.skillId), "Преговори"),
          h("span", { class: "mn-why" },
            h("span", { class: "mn-tag mn-l" + x.from }, levelName(x.from)), " ↓ ", h("span", { class: "mn-tag mn-l" + x.to }, levelName(x.to)),
            " · " + bgDate(x.date) + (x.back ? " · Нивото е върнато." : " · Загуби ниво — един преговор и си обратно."))));
      });
      card.appendChild(ul);
      card.appendChild(h("p", { class: "mn-muted", style: { fontSize: ".88rem" } }, "Да забравиш малко е нормално. Важното е да си спомниш отново — така паметта става по-здрава."));
    }
    if (ps.history.length) {
      card.appendChild(h("h2", { text: "Последни препитвания", style: { marginTop: "14px" } }));
      var ul2 = h("ul", { class: "mn-list" });
      ps.history.slice(0, 6).forEach(function (r) {
        ul2.appendChild(h("li", null, h("b", null, bgDate(r.date)),
          h("span", null, r.correct + " от " + r.total + " верни"),
          r.lost && r.lost.length ? h("span", { class: "mn-muted" }, "· " + plural(r.lost.length, "умение слезе", "умения слязоха") + " с ниво")
            : h("span", { class: "mn-muted" }, "· без загубени нива")));
      });
      card.appendChild(ul2);
    }
    return card;
  }

  function weekCard(subs, d) {
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-week" }, h("h2", { id: "mn-h-week", text: "Какво се промени тази седмица" }));
    var ws = dateKey(mondayOf(new Date()));
    var act = safe(function () { return E().activity(7); }, []) || [], tasks = 0, good = 0;
    act.forEach(function (a) { if (a.date >= ws) { tasks += a.attempts || 0; good += a.correct || 0; } });
    card.appendChild(h("p", null, "От понеделник: ", h("b", null, plural(tasks, "задача", "задачи")),
      tasks ? " · " + pct(good, tasks) + "% верни" : ""));
    var all = [];
    subs.forEach(function (s) { var wc = weekChange(d, s.id); wc.list.forEach(function (x) { x.subject = s; all.push(x); }); });
    all.sort(function (a, b) { return (b.to - b.from) - (a.to - a.from) || b.to - a.to; });
    if (!all.length) {
      card.appendChild(h("p", { class: "mn-muted", text: tasks ? "Нивата още не са се променили. Едно упражнение без грешка вдига нивото." : "Тази седмица още не си учил(а). Започни с плана в „Ментор“." }));
      return card;
    }
    var ul = h("ul", { class: "mn-list" });
    all.slice(0, 8).forEach(function (x) {
      ul.appendChild(h("li", null,
        h("span", { "aria-hidden": "true" }, x.subject.icon || ""),
        h("a", { href: "#/skill/" + encodeURIComponent(x.skillId), style: { color: "var(--mn-link)" } }, skillTitle(x.skillId)),
        h("span", { class: "mn-why" },
          h("span", { class: "mn-tag mn-l" + x.from }, levelName(x.from)), x.to > x.from ? " → " : " ↓ ",
          h("span", { class: "mn-tag mn-l" + x.to }, levelName(x.to)))));
    });
    card.appendChild(ul);
    if (all.length > 8) card.appendChild(h("p", { class: "mn-muted" }, "И още " + (all.length - 8) + "."));
    return card;
  }

  /* ---------- увереност и калибриране (метапознание) ---------- */
  function emptyCal() { return { sure: { n: 0, correct: 0, rate: null }, maybe: { n: 0, correct: 0, rate: null }, unsure: { n: 0, correct: 0, rate: null }, total: 0 }; }
  function calibrationData(skillId) {
    var e = E(), c = null;
    if (e && typeof e.calibration === "function") c = safe(function () { return e.calibration(skillId || null); }, null);
    var out = emptyCal();
    if (c && typeof c === "object" && c.sure && c.maybe && c.unsure) {
      ["sure", "maybe", "unsure"].forEach(function (k) {
        var n = num(c[k].n, 0, 0, 1e7), cr = num(c[k].correct, 0, 0, n);
        out[k] = { n: n, correct: cr, rate: n ? cr / n : null };
      });
    } else {
      // резервно: четем полето conf в историята на уменията
      var key = { 1: "unsure", 2: "maybe", 3: "sure" };
      (skillId ? [{ id: skillId }] : allSkills()).forEach(function (s) {
        (state(s.id).history || []).slice(-50).forEach(function (x) {
          var k = x && key[x.conf != null ? x.conf : x.confidence];
          if (!k) return;
          out[k].n++; if (x.correct) out[k].correct++;
        });
      });
      ["sure", "maybe", "unsure"].forEach(function (k) { out[k].rate = out[k].n ? out[k].correct / out[k].n : null; });
    }
    out.total = out.sure.n + out.maybe.n + out.unsure.n;
    return out;
  }
  /* Кратка оценка: {kind, text}. kind: few | over | under | good | ok */
  function calibrationVerdict(c) {
    if (c.total < 5) return { kind: "few", text: "Още са малко отговорите с отбелязана увереност. Отбележи я при поне 5 задачи и тук ще видиш картина." };
    var S = c.sure, U = c.unsure;
    if (S.n >= 3 && S.rate < 0.7) return { kind: "over", text: "Понякога си сигурен(на), а грешиш. Когато се чувстваш сигурен(на), провери отговора още веднъж." };
    if (U.n >= 3 && U.rate >= 0.7) return { kind: "under", text: "Знаеш повече, отколкото мислиш. Довери се малко повече на себе си." };
    if (S.n >= 3 && S.rate >= 0.85 && (U.n < 3 || U.rate <= S.rate - 0.2)) return { kind: "good", text: "Добре усещаш кога знаеш и кога не. Това помага да учиш точно това, което ти липсва." };
    return { kind: "ok", text: "Усещането ти още се настройва. Продължавай да отбелязваш колко си сигурен(на)." };
  }
  M.calibrationSummary = function (skillId) { var c = calibrationData(skillId); return { data: c, verdict: calibrationVerdict(c) }; };

  function calibrationCard() {
    var c = calibrationData(null), v = calibrationVerdict(c), ask = M.wantsConfidence();
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-cal" },
      h("h2", { id: "mn-h-cal", text: "Знаеш ли кога знаеш?" }),
      h("p", { class: "mn-muted" }, "Преди отговор можеш да кажеш колко си сигурен(на). Тук виждаш колко често си прав(а) при всеки избор."));
    if (!c.total) {
      card.appendChild(h("p", null, ask
        ? "Още няма отговори с отбелязана увереност. При следващото упражнение избери колко си сигурен(на), преди да провериш."
        : "Въпросът „Колко е сигурен отговорът ти?“ е скрит. Можеш да го включиш пак в „Ментор“."));
      if (!ask) card.appendChild(link("#/mentor", "Към „Ментор“", "mn-btn mn-ghost"));
      return card;
    }
    [["sure", 3], ["maybe", 2], ["unsure", 1]].forEach(function (k) {
      var x = c[k[0]], p = x.rate == null ? 0 : Math.round(100 * x.rate);
      card.appendChild(h("div", { class: "mn-cal-row" },
        h("span", null, CONF_NAMES[k[1]]),
        h("div", { class: "mn-bar", role: "img", "aria-label": CONF_NAMES[k[1]] + ": " + (x.n ? p + "% верни от " + x.n : "няма отговори") },
          h("i", { style: { width: p + "%" } })),
        h("span", null, x.n ? h("b", null, p + "%") : "—", x.n ? h("small", { class: "mn-muted" }, " от " + x.n) : null)));
    });
    card.appendChild(h("p", { class: "mn-verdict", role: "note" }, v.text));
    card.appendChild(h("p", { class: "mn-muted", style: { fontSize: ".88rem" } }, "Да знаеш какво знаеш се нарича метапознание. То помага да избереш какво да преговориш."));
    return card;
  }

  function hasClassCopy() { return !!(classOn() && CL().hasCopy()); }
  function profileCount() { var e = E(); return e && typeof e.profiles === "function" ? safe(function () { return e.profiles().length; }, 1) : 1; }
  /* Изтрива целия напредък и данните на ментора. Потвърждението е в страницата (без confirm()).
     → {ok: изтрито ли е всичко от браузъра, cls: Promise {ok, error?} за данните в „Клас онлайн“ или null}.
     Изборът за статистиката се нулира отделно (resetConsent), защото може да презареди страницата. */
  M.deleteMyData = function () {
    var e = E();
    // „Клас онлайн“: трием и мястото на сървъра (връзката на устройството се маха веднага).
    // А-31: и копията от класове, от които ученикът вече е излязъл.
    var cls = hasClassCopy() ? safe(function () { return CL().deleteAll(); }, null) : null;
    // А-23: искането за изтриване от класа остава, докато сървърът не го потвърди.
    var keep = classOn() ? CL().PENDING_KEY : null;
    // Р1-В3: при няколко профила на устройството се трие само текущият профил (другите деца не губят напредъка си).
    var multi = !!(e && typeof e.profiles === "function" && safe(function () { return e.profiles().length; }, 1) > 1);
    wiping = true;
    try {
      if (e && e.storage && e.storage.set) safe(function () { e.storage.set(STORE_KEY, null); });
      if (e && e.resetProgress) e.resetProgress();
      memStore = null;
    } finally { wiping = false; }
    // Ключът и разговорите с ментора (sessionStorage) и всички други записи на „Корен“ в браузъра.
    if (typeof window !== "undefined" && window.KOREN && KOREN.tutor && typeof KOREN.tutor.forget === "function") safe(function () { KOREN.tutor.forget(); });
    [typeof sessionStorage !== "undefined" ? sessionStorage : null, !multi && typeof localStorage !== "undefined" ? localStorage : null].forEach(function (st) {
      safe(function () {
        if (!st) return;
        var ks = [];
        for (var i = 0; i < st.length; i++) { var k = st.key(i); if (k && k.indexOf("koren.") === 0 && k !== keep) ks.push(k); }
        ks.forEach(function (k) { st.removeItem(k); });
      });
    });
    // Започнатата сесия (koren.active.v1) е в localStorage – трием я и при няколко профила.
    if (e && typeof e.forgetSession === "function") safe(function () { e.forgetSession(); });
    var left = e && e.storage ? safe(function () { return e.storage.get(STORE_KEY); }, null) : null;
    return { ok: left == null, cls: cls };
  };
  // Изборът за статистика (docs/koren/consent.js, ключ koren-consent): прозорчето ще се появи отново.
  // Ако статистиката е била разрешена, consent.js презарежда страницата, за да спре. Тогава съобщението се показва след това.
  var DEL_MSG = "koren.delmsg";
  function resetConsent(msg) {
    if (typeof window === "undefined" || !window.d4Consent || typeof window.d4Consent.reset !== "function") return false;
    var reload = safe(function () { return localStorage.getItem("koren-consent") === "granted"; }, false);
    if (reload) safe(function () { sessionStorage.setItem(DEL_MSG, msg); });
    safe(function () { window.d4Consent.reset(); });
    return reload;
  }
  function delMessage(ok, cls) {
    if (!ok) return "Напредъкът е изтрит, но част от данните на ментора не можа да се изтрие. Опитай пак.";
    if (cls && !cls.ok) return "Данните ти на това устройство са изтрити. Данните в класа още не са изтрити. " + cls.error + " Ще опитаме пак сами.";
    return "Данните ти са изтрити. Можеш да започнеш отначало.";
  }
  // А-33: съобщение, че данните в класа чакат изтриване. Щом сървърът потвърди, classWaitDone го сменя на екрана.
  var WAITS = /в класа още не са изтрити|в „Клас онлайн“ още не са изтрити/;
  M.classWaitDone = function () {
    if (typeof document === "undefined" || !document.querySelectorAll || !classOn() || CL().pendingDeletes().length) return;
    Array.prototype.forEach.call(document.querySelectorAll("[data-class-wait]"), function (n) {
      n.removeAttribute("data-class-wait");
      n.textContent = "Готово. Данните ти в класа вече са изтрити и от сървъра.";
      if (n.classList.contains("mn-warn")) { n.classList.remove("mn-warn"); n.classList.add("mn-done"); }
    });
  };
  function showDeleted(rootEl, text) {
    var w = rootEl.querySelector(".mn-wrap"), t = rootEl.querySelector("h1");
    if (!w) return;
    var msg = h("p", { class: /още не са изтрити|не можа/.test(text) ? "mn-warn" : "mn-done", role: "status", tabindex: "-1" }, text);
    if (WAITS.test(text)) msg.setAttribute("data-class-wait", "");
    if (t && t.nextSibling) w.insertBefore(msg, t.nextSibling); else w.insertBefore(msg, w.firstChild);
    msg.focus();
  }

  /* А-23: данни в „Клас онлайн“, които още чакат изтриване от сървъра. Стои най-горе, докато сървърът потвърди. */
  function pendingBox(note) {
    var list = classOn() ? CL().pendingDeletes() : [];
    var box = h("section", { class: "mn-card" + (list.length ? " mn-danger" : ""), id: "mn-pend", "data-n": list.length, "aria-labelledby": "mn-h-pend", hidden: !list.length && !note });
    if (note) box.appendChild(h("p", { class: list.length ? "mn-warn" : "mn-done", role: "status", tabindex: "-1", "data-pend-note": "" }, note));
    if (!list.length) { if (note) box.appendChild(h("h2", { id: "mn-h-pend", class: "sr-only", text: "Изтриване от класа" })); return box; }
    box.appendChild(h("h2", { id: "mn-h-pend", text: "Има данни в класа, които още не са изтрити" }));
    list.forEach(function (x) {
      box.appendChild(h("p", null, "Клас ", h("b", null, "„" + (x.label || CL().fmtCode(x.code)) + "“"), ", № " + x.number + ". Напредъкът още е на сървъра" +
        (x.expires ? " и учителят го вижда. Най-късно на " + CL().fmtDate(x.expires) + " ще се изтрие сам." : ".")));
    });
    box.appendChild(h("p", { class: "mn-muted", text: "Ще опитаме пак сами, когато отвориш „Корен“ с интернет. Можеш и да помолиш учителя да освободи номера." }));
    var again = h("button", { type: "button", class: "mn-btn", id: "mn-pend-go" }, "Опитай пак");
    again.addEventListener("click", function () {
      again.disabled = true; again.textContent = "Изтривам…";
      CL().flushDeletes().then(function (r) {
        refreshPending(r.ok ? "Данните в класа са изтрити." : "Пак не стана. Данните още са на сървъра.");
        var n = document.querySelector("#mn-pend [data-pend-note]"); if (n) n.focus();
      });
    });
    box.appendChild(again);
    return box;
  }
  function refreshPending(note) {
    var old = typeof document !== "undefined" && document.getElementById("mn-pend");
    if (old && old.parentNode) old.parentNode.replaceChild(pendingBox(note), old);
  }

  function deleteCard(rootEl) {
    var card = h("section", { class: "mn-card mn-danger", id: "mn-del-card", "aria-labelledby": "mn-h-del" },
      h("h2", { id: "mn-h-del", text: "Изтрий моите данни" }),
      h("p", { class: "mn-muted", text: "Изтрива нивата, ✦ „Успех“, активността, целите, дневника и избора ти за статистиката (въпросът за нея ще се появи отново) от този браузър. Не може да се върне. Ако искаш копие, първо изтегли напредъка." }),
      profileCount() > 1 ? h("p", { class: "mn-muted", text: "На това устройство има няколко профила. Трие се само напредъкът на текущия профил. Другите профили остават." }) : null,
      hasClassCopy() ? h("p", { class: "mn-muted", text: "Трием и данните ти от „Клас онлайн“." }) : null);
    var panel = h("div", { class: "mn-confirm", id: "mn-del-confirm", role: "group", "aria-labelledby": "mn-del-q", hidden: true });
    var open = h("button", { type: "button", class: "mn-btn mn-del-ghost", "aria-expanded": "false", "aria-controls": "mn-del-confirm", id: "mn-del-open" }, "Изтрий моите данни");
    var yes = h("button", { type: "button", class: "mn-btn mn-del", id: "mn-del-yes" }, "Да, изтрий всичко");
    var no = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Отказ");
    panel.appendChild(h("p", { id: "mn-del-q" }, h("b", null, "Сигурен(на) ли си? "), "Всичко ще бъде изтрито от този браузър" + (hasClassCopy() ? " и от „Клас онлайн“" : "") + " завинаги."));
    panel.appendChild(h("div", null, yes, no));
    open.addEventListener("click", function () { panel.hidden = false; open.setAttribute("aria-expanded", "true"); open.disabled = true; no.focus(); });
    no.addEventListener("click", function () { panel.hidden = true; open.setAttribute("aria-expanded", "false"); open.disabled = false; open.focus(); });
    yes.addEventListener("click", function () {
      if (yes.disabled) return;
      yes.disabled = no.disabled = true; yes.textContent = "Изтривам…";
      var r = M.deleteMyData();
      function finish(cls) {
        var text = delMessage(r.ok, cls);
        if (resetConsent(text)) return;                        // страницата се презарежда; съобщението излиза след това
        if (!document.body.contains(card)) return;             // ученикът вече е на друга страница
        M.renderProgressView(rootEl);
        showDeleted(rootEl, text);
      }
      if (r.cls && r.cls.then) r.cls.then(finish, function () { finish({ ok: false, error: "нещо не стана." }); });
      else finish(null);
    });
    card.appendChild(open);
    card.appendChild(panel);
    return card;
  }

  function stat(v, label) { return h("div", { class: "mn-stat" }, h("b", null, String(v)), h("span", null, label)); }

  function activityCard() {
    var e = E();
    var act = safe(function () { return e.activity(56); }, []) || [];
    var map = {};
    act.forEach(function (a) { map[a.date] = a; });
    var today = startOfDay(new Date());
    var start = mondayOf(today); start.setDate(start.getDate() - 7 * 7);
    var cal = h("div", { class: "mn-cal", role: "img" });
    var totalA = 0, activeD = 0;
    for (var i = 0; i < 56; i++) {
      var d = new Date(start); d.setDate(start.getDate() + i);
      if (d > today) { cal.appendChild(h("i", { class: "cf" })); continue; }
      var k = dateKey(d), a = map[k], n = a ? a.attempts || 0 : 0;
      if (n) { totalA += n; activeD++; }
      var c = n === 0 ? "" : n < 5 ? "c1" : n < 10 ? "c2" : n < 20 ? "c3" : "c4";
      cal.appendChild(h("i", { class: c, title: bgDate(k) + ": " + plural(n, "задача", "задачи") + (a && a.correct != null ? " (" + a.correct + " верни)" : "") }));
    }
    cal.setAttribute("aria-label", "Активност за последните 8 седмици: " + activeD + " активни дни, " + totalA + " задачи");
    var days = h("div", { class: "mn-cal-days", "aria-hidden": "true" });
    ["пн", "", "ср", "", "пт", "", "нд"].forEach(function (x) { days.appendChild(h("span", null, x)); });
    var t = totals();
    return h("section", { class: "mn-card", "aria-labelledby": "mn-h-act" },
      h("h2", { id: "mn-h-act", text: "Активност — 8 седмици" }),
      h("div", { class: "mn-cal-wrap" }, days, cal),
      h("div", { class: "mn-legend", "aria-hidden": "true" }, "по-малко ",
        [0, 1, 2, 3, 4].map(function (k) { return h("i", { style: { background: "var(--mn-cal" + k + ")" } }); }), " повече"),
      h("p", null, "Поредица: ", h("b", null, plural(t.streakDays || 0, "ден", "дни")), " · ", activeD + " активни дни от 56."),
      h("p", { class: "mn-muted" }, (t.streakDays || 0) > 0 ? "Малко всеки ден е по-силно от много наведнъж." : "Започни поредица днес — дори 5 минути се броят."));
  }

  function skillInsights() {
    var now = Date.now(), strong = [], weak = [];
    allSkills().forEach(function (s) {
      var st = state(s.id);
      var att = st.attempts || 0, acc = att ? (st.correct || 0) / att : 0;
      if (st.level >= 3 && !isOverdue(st, now)) strong.push({ s: s, st: st, score: st.level * 10 + acc });
      var reasons = [];
      if (isOverdue(st, now)) reasons.push("време е за преговор");
      if (att >= 3 && acc < 0.6) reasons.push("точност " + Math.round(acc * 100) + "%");
      if (st.level === 1 && att >= 5) reasons.push("още е „Опитано“ след " + att + " опита");
      if (reasons.length) weak.push({ s: s, st: st, reasons: reasons, score: reasons.length * 10 + (1 - acc) });
    });
    strong.sort(function (a, b) { return b.score - a.score; });
    weak.sort(function (a, b) { return b.score - a.score; });
    return { strong: strong, weak: weak };
  }

  function subjIcon(sk) { var su = sk && subjectById(sk.subject); return su && su.icon ? h("span", { "aria-hidden": "true", title: su.name }, su.icon) : null; }
  function strengthsCard() {
    var ins = skillInsights();
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-str" }, h("h2", { id: "mn-h-str", text: "Силни страни" }));
    var ul = h("ul", { class: "mn-list" });
    ins.strong.slice(0, 5).forEach(function (x) {
      ul.appendChild(h("li", null, h("span", { class: "mn-tag mn-l" + x.st.level }, levelName(x.st.level)), subjIcon(x.s), h("span", null, plain(x.s.title))));
    });
    if (!ins.strong.length) ul.appendChild(h("li", { class: "mn-muted" }, "Още няма умения на ниво „Владее“. Едно упражнение без грешка те води дотам."));
    card.appendChild(ul);
    card.appendChild(h("h2", { text: "Нужда от внимание", style: { marginTop: "14px" } }));
    var ul2 = h("ul", { class: "mn-list" });
    ins.weak.slice(0, 6).forEach(function (x) {
      ul2.appendChild(h("li", null, subjIcon(x.s), h("span", null, plain(x.s.title)),
        link("#/practice/" + encodeURIComponent(x.s.id), "Упражнявай"),
        h("span", { class: "mn-why" }, x.reasons.join(" · "))));
    });
    if (!ins.weak.length) ul2.appendChild(h("li", { class: "mn-muted" }, "Няма умения с много грешки или просрочен преговор."));
    card.appendChild(ul2);
    return card;
  }

  function skillGridCard(subs) {
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-grid" }, h("h2", { id: "mn-h-grid", text: "Раздели и умения" }));
    if (!subs.length) { card.appendChild(h("p", { class: "mn-muted", text: "Няма предмети." })); return card; }
    if (!progressSubject || !subjectById(progressSubject)) {
      // по подразбиране: предметът с най-много активност
      var best = subs[0].id, bestN = -1;
      subs.forEach(function (s) { var m = mastery(s.id), n = m.counts[1] + m.counts[2] + m.counts[3] + m.counts[4]; if (n > bestN) { bestN = n; best = s.id; } });
      progressSubject = best;
    }
    var tabs = h("div", { class: "mn-tabs mn-subj-tabs", role: "group", "aria-label": "Избери предмет" });
    var gradeBox = h("div", { class: "mn-tabs mn-gtabs", role: "group", "aria-label": "Избери клас" });
    var body = h("div");
    function drawGrades() {
      clear(gradeBox);
      var gs = gradesOf(progressSubject);
      if (progressGrade !== "all" && (progressGrade == null || gs.indexOf(progressGrade) < 0)) progressGrade = preferredGrade(progressSubject) || "all";
      if (gs.length <= 1) return;
      gs.concat(["all"]).forEach(function (g) {
        gradeBox.appendChild(h("button", { type: "button", class: "mn-tab mn-gtab", "aria-pressed": g === progressGrade ? "true" : "false",
          onclick: function () { progressGrade = g; draw(); } }, g === "all" ? "Всички класове" : g + " кл."));
      });
    }
    function draw() {
      clear(body);
      Array.prototype.forEach.call(tabs.children, function (b) { b.setAttribute("aria-pressed", b.getAttribute("data-id") === progressSubject ? "true" : "false"); });
      subjSel.value = progressSubject;
      drawGrades();
      var units = unitsOf(progressSubject), sk = orderedSkills(progressSubject), byUnit = {};
      if (progressGrade !== "all") sk = sk.filter(function (s) { return gradeNum(s.grade) === progressGrade; });
      sk.forEach(function (s) { (byUnit[s.unitId] = byUnit[s.unitId] || []).push(s); });
      if (progressGrade !== "all" && sk.length) {
        var gm = gradeM(progressSubject, progressGrade);
        body.appendChild(h("p", { class: "mn-gsum" }, h("b", null, gradeLabel(progressGrade) + ": " + (gm.skills ? gm.percent + "%" : "още няма уроци")),
          " · " + plural(gm.skills, "умение с урок", "умения с урок") + (gm.planned ? " · " + gm.planned + " предстоят" : "")));
      }
      var shown = {};
      units.concat([{ id: "__other", title: "Други" }]).forEach(function (u) {
        var list = u.id === "__other" ? sk.filter(function (s) { return !shown[s.unitId]; }) : byUnit[u.id];
        if (!list || !list.length) return;
        if (u.id !== "__other") shown[u.id] = true;
        var chips = h("div", { class: "mn-chips" }), pr = 0;
        list.forEach(function (s) {
          if (!practicable(s)) {
            chips.appendChild(h("a", { class: "mn-chip mn-planned", href: "#/skill/" + encodeURIComponent(s.id),
              title: plain(s.title) + " — предстои: урокът се подготвя" }, plain(s.title), h("span", { class: "mn-soon-tag" }, " · скоро")));
            return;
          }
          pr++;
          var st = state(s.id);
          chips.appendChild(h("a", { class: "mn-chip mn-l" + (st.level || 0), href: "#/skill/" + encodeURIComponent(s.id),
            title: plain(s.title) + " — " + levelName(st.level || 0) + (st.attempts ? " · " + st.correct + "/" + st.attempts + " верни" : "") },
            plain(s.title)));
        });
        var gs = list.map(function (s) { return +s.grade || 0; }).filter(Boolean);
        var g1 = gs.length ? Math.min.apply(null, gs) : (+u.grade || 0), g2 = gs.length ? Math.max.apply(null, gs) : g1;
        var um = masteryOf(list.filter(practicable), curLevel), plannedN = list.length - pr;
        body.appendChild(h("div", { class: "mn-unit" },
          h("h3", null, h("span", null, plain(u.title)), g1 && progressGrade === "all" ? h("small", null, (g1 === g2 ? g1 : g1 + ".–" + g2) + ". клас") : null,
            plannedN ? h("small", null, plannedN === list.length ? "предстои" : plannedN + " предстоят") : null,
            h("span", { class: "mn-pct" }, pr ? (um.percent || 0) + "%" : "скоро")),
          pr ? h("div", { class: "mn-bar mn-thin", role: "img", "aria-label": "Раздел „" + plain(u.title) + "“: " + (um.percent || 0) + "%. " +
            um.counts.map(function (c, i) { return levelName(i) + ": " + c; }).join(", ") + (plannedN ? ". Предстоят: " + plannedN : "") },
            [4, 3, 2, 1].map(function (i) { return um.counts[i] ? h("i", { class: "mn-l" + i, style: { width: (100 * um.counts[i] / Math.max(1, pr)) + "%" } }) : null; })) : null,
          chips));
      });
      if (!sk.length) body.appendChild(h("p", { class: "mn-muted", text: "Няма умения тук." }));
    }
    // На телефон 17 бутона заемат цял екран — там е падащ списък (CSS показва едното или другото).
    var subjSel = h("select", { class: "mn-subj-select", "aria-label": "Избери предмет",
      onchange: function () { progressSubject = subjSel.value; progressGrade = null; draw(); } },
      subs.map(function (s) { return h("option", { value: s.id }, (s.icon ? s.icon + " " : "") + s.name); }));
    subs.forEach(function (s) {
      tabs.appendChild(h("button", { type: "button", class: "mn-tab", "data-id": s.id, "aria-pressed": "false",
        onclick: function () { progressSubject = s.id; progressGrade = null; draw(); } }, (s.icon ? s.icon + " " : "") + s.name));
    });
    var lg = legend();
    lg.appendChild(h("span", null, h("i", { class: "mn-planned-key" }), "Предстои"));
    card.appendChild(subjSel); card.appendChild(tabs); card.appendChild(gradeBox); card.appendChild(lg); card.appendChild(body);
    gridRedraw = draw;
    draw();
    return card;
  }

  // Етикет за името на файла: букви, цифри, точка и тире; до 20 знака.
  // Кирилицата става латиница: някои браузъри не приемат кирилица в името на изтеглен файл.
  var TRANSLIT = { а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p",
    р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sht", ъ: "a", ь: "y", ю: "yu", я: "ya" };
  function fileTag(v) {
    return String(v || "").normalize("NFC").replace(/[А-Яа-яЁё]/g, function (c) {
      var lo = c.toLowerCase(), t = TRANSLIT[lo] || "";
      return c !== lo && t ? t.charAt(0).toUpperCase() + t.slice(1) : t;
    }).replace(/[^0-9A-Za-z.\-]+/g, "-").replace(/^[-.]+|[-.]+$/g, "").slice(0, 20);
  }
  function download(name, text, mime) {
    var blob = new Blob([text], { type: mime });
    var url = URL.createObjectURL(blob);
    var a = h("a", { href: url, download: name, style: { display: "none" } });
    document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 500);
  }

  function exportCard(rootEl) {
    var e = E();
    var msg = h("p", { class: "mn-msg", role: "status", "aria-live": "polite" });
    var file = h("input", { type: "file", accept: ".json,application/json", id: "mn-import", style: { maxWidth: "100%" } });
    // T07-9: номер или инициали за учителя – отиват само в името на файла.
    var tag = h("input", { type: "text", id: "mn-exp-tag", maxlength: "20", autocomplete: "off", placeholder: "напр. 12 или И.П.", style: { maxWidth: "12em" } });
    var exp = h("button", { type: "button", class: "mn-btn", onclick: function () {
      var data = safe(function () { return e.exportProgress(); }, null);
      if (data == null) { msg.textContent = "Износът не успя."; return; }
      var text = typeof data === "string" ? data : JSON.stringify(data, null, 2);
      var tg = fileTag(tag.value);
      download("koren-napredak-" + (tg ? tg + "-" : "") + dateKey() + ".json", text, "application/json");
      msg.textContent = "Файлът е изтеглен. Пази го — с него можеш да пренесеш напредъка на друго устройство.";
    } }, "Изтегли напредъка");
    // Внос: първо четем и проверяваме файла, после питаме в страницата дали да заменим.
    var panel = h("div", { class: "mn-confirm", id: "mn-imp-confirm", hidden: true });
    var pending = null;
    function hidePanel() { panel.hidden = true; clear(panel); pending = null; }
    var imp = h("button", { type: "button", class: "mn-btn mn-ghost", id: "mn-imp-check", onclick: function () {
      hidePanel();
      var f = file.files && file.files[0];
      if (!f) { msg.textContent = "Първо избери файл."; return; }
      if (f.size > 5 * 1024 * 1024) { msg.textContent = "Файлът е твърде голям."; return; }
      var r = new FileReader();
      r.onload = function () {
        var text = String(r.result || "");
        var obj = safe(function () { return JSON.parse(text); }, null);
        // Строга проверка в ядрото (доклад 8, т. 2): файл от „Мой учебник“ или друг JSON не е напредък.
        var chk = typeof e.checkProgressFile === "function" ? safe(function () { return e.checkProgressFile(obj); }, null) : null;
        var valid = chk ? chk.ok : (obj && typeof obj === "object" && !Array.isArray(obj) && obj.version === 1 && typeof obj.format !== "string" &&
          obj.skills && typeof obj.skills === "object" && !Array.isArray(obj.skills));
        if (!valid) { msg.textContent = "Това не е файл с напредък. Нищо не е променено."; return; }
        var nSkills = chk ? chk.skills : Object.keys(obj.skills).length;
        var pts = chk ? chk.points : (typeof obj.points === "number" && obj.points >= 0 ? Math.round(obj.points) : 0);
        var emptyFile = chk ? chk.empty : (!nSkills && !pts);
        var haveNow = typeof e.hasProgress === "function" ? !!safe(function () { return e.hasProgress(); }, true) : true;
        pending = obj; msg.textContent = "";
        var yes = h("button", { type: "button", class: "mn-btn mn-del", id: "mn-imp-yes" }, "Да, замени");
        var no = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Отказ");
        panel.appendChild(h("p", null, h("b", null, "Файлът е наред: "), plural(nSkills, "умение", "умения") + ". " +
          "Внасянето ще замени сегашния напредък на това устройство. Продължаваш ли?"));
        if (chk && chk.unbacked > 0) {
          panel.appendChild(h("p", { class: "mn-warn", role: "alert" }, h("b", null, "Внимание: "),
            plural(chk.unbacked, "умение има", "умения имат") + " ниво без нито една решена задача. Файлът може да е променен на ръка. Такива нива не показват какво знае ученикът."));
        }
        panel.appendChild(h("div", null, yes, no));
        panel.hidden = false;
        no.addEventListener("click", function () { hidePanel(); msg.textContent = "Внасянето е отказано."; imp.focus(); });
        function doImport() {
          var data = pending; hidePanel();
          var res = safe(function () { var x = e.importProgress(JSON.stringify(data)); return x === undefined ? true : x; }, false);
          if (res === false || (res && res.ok === false)) { msg.textContent = "Внасянето не успя — провери файла. Нищо не е променено."; return; }
          M.renderProgressView(rootEl);
          var m2 = rootEl.querySelector("#mn-h-exp ~ .mn-msg") || rootEl.querySelector(".mn-msg");
          if (m2) m2.textContent = "Напредъкът е внесен.";
        }
        yes.addEventListener("click", function () {
          // Празен файл върху истински напредък: второ, изрично потвърждение.
          if (emptyFile && haveNow) {
            clear(panel);
            var yes2 = h("button", { type: "button", class: "mn-btn mn-del", id: "mn-imp-yes2" }, "Да, изтрий напредъка");
            var no2 = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Не, остави го");
            panel.appendChild(h("p", null, h("b", null, "Внимание: "), "файлът е празен. Ако продължиш, целият ти сегашен напредък ще бъде изтрит. Сигурен(на) ли си?"));
            panel.appendChild(h("div", null, yes2, no2));
            no2.addEventListener("click", function () { hidePanel(); msg.textContent = "Внасянето е отказано. Напредъкът ти е непроменен."; imp.focus(); });
            yes2.addEventListener("click", doImport);
            no2.focus();
            return;
          }
          doImport();
        });
        no.focus();
      };
      r.onerror = function () { msg.textContent = "Файлът не може да се прочете."; };
      r.readAsText(f);
    } }, "Внеси");
    return h("section", { class: "mn-card", "aria-labelledby": "mn-h-exp" },
      h("h2", { id: "mn-h-exp", text: "Пренеси напредъка си" }),
      h("p", { class: "mn-muted", text: (CL() && CL().whereText ? CL().whereText() : "Напредъкът ти се пази само в този браузър.") + " Изтегли го като файл, за да го пазиш или да продължиш на друго устройство." }),
      h("p", { class: "mn-muted", text: "Даваш файла на учителя? Напиши номера си в класа или инициалите си. Те влизат само в името на файла. Не пиши цялото си име." }),
      h("div", { class: "mn-row" }, h("label", { for: "mn-exp-tag" }, "За учителя (по желание) ", tag)),
      h("div", { class: "mn-row" }, h("div", null, exp), h("label", { for: "mn-import" }, "Файл за внасяне", file), h("div", null, imp)),
      panel, msg);
  }

  /* ========== „Клас онлайн“ (по желание; само ако KOREN.config.classServer е зададен) ========== */
  function CL() { return typeof window !== "undefined" && window.KOREN && KOREN.classroom && typeof KOREN.classroom.enabled === "function" ? KOREN.classroom : null; }
  function classOn() { var c = CL(); return !!(c && safe(function () { return c.enabled(); }, false)); }
  function hhmm(t) { var d = new Date(t); return pad(d.getHours()) + ":" + pad(d.getMinutes()) + ", " + d.getDate() + "." + pad(d.getMonth() + 1); }
  function classSentList() {
    return h("details", { class: "mn-muted" }, h("summary", null, "Какво се изпраща"),
      h("ul", null,
        h("li", null, "Номерът ти в класа. Без име."),
        h("li", null, "За всяко умение: ниво, брой опити и верни, кога си упражнявал."),
        h("li", null, "Последните 50 опита на умение: верен ли е, подсказка, време, колко си сигурен."),
        h("li", null, "Минутите учене и броя задачи по дни."),
        h("li", null, "Не се изпращат: отговорите ти, разговорите с ментора, ✦ и аватарът.")),
      h("p", null, "Повече: ", h("a", { href: "#/about/data" }, "Лични данни"), "."));
  }
  // Домашни от учителя (ученик). Умението е готово след C.HW_CORRECT верни отговора след задаването.
  function fmtDue(d) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ""); return m ? (+m[3]) + "." + m[2] : ""; }
  function overdue(d) { return !!d && d < dateKey(); }
  function homeworkBox(C) {
    var list = C.assignments().slice().sort(function (a, b) { return (a.due || "9") < (b.due || "9") ? -1 : 1; });
    var box = h("div", { id: "mn-hw" }, h("h3", { style: { fontSize: "1rem", margin: "14px 0 4px" }, text: "Домашни от учителя" }));
    if (!list.length && !C.homeworkReady()) return h("div", { id: "mn-hw", hidden: true });   // У-15: сървърът още не приема домашни
    if (!list.length) { box.appendChild(h("p", { class: "mn-muted", text: "Учителят още не е задал домашна." })); return box; }
    box.appendChild(h("p", { class: "mn-muted", text: "Умението е готово, когато решиш вярно " + C.HW_CORRECT + " задачи по него след задаването." }));
    list.forEach(function (a) {
      var sk = a.skills || [], done = 0;
      var ul = h("ul", { class: "mn-list" });
      sk.forEach(function (id) {
        var r = C.hwSkill(state(id), a); if (r.done) done++;
        var s = skillById(id);
        ul.appendChild(h("li", null, s ? h("a", { href: "#/practice/" + encodeURIComponent(id) }, plain(s.title)) : h("span", null, "Умение, което вече го няма"),
          h("span", { class: "mn-why" }, r.done ? "✓ готово" : r.correct + " от " + C.HW_CORRECT + " верни")));
      });
      var all = done >= sk.length && sk.length > 0;
      box.appendChild(h("div", { class: "mn-okbox" },
        h("p", null, h("b", null, a.title || "Домашна"), a.due ? " · до " + fmtDue(a.due) : "",
          all ? h("span", { class: "mn-why" }, "✓ Готова") : overdue(a.due) ? h("span", { class: "mn-why mn-risk" }, "Срокът мина. Още можеш да я довършиш.") : null),
        h("p", { class: "mn-muted", text: "Готови: " + done + " от " + plural(sk.length, "умение", "умения") + "." }),
        ul));
    });
    return box;
  }
  /* А-31: ученикът е излязъл от клас, но изпратеното е още там. Казваме го и пак може да го изтрие. */
  function leftBox(redraw) {
    var C = CL(), list = C.left();
    if (!list.length) return null;
    var box = h("div", { id: "mn-cl-left" });
    list.forEach(function (x) {
      box.appendChild(h("p", null, "Излезе от класа ", h("b", null, "„" + (x.label || C.fmtCode(x.code)) + "“"), ", но изпратеното преди това остана там (№ " + x.number + ")" +
        (x.expires ? " до " + C.fmtDate(x.expires) : "") + ". Учителят го вижда."));
    });
    var del = h("button", { type: "button", class: "mn-btn mn-del-ghost", id: "mn-cl-delleft" }, "Изтрий данните ми от класа");
    del.addEventListener("click", function () {
      del.disabled = true; del.textContent = "Изтривам…";
      C.deleteLeft().then(function (r) {
        refreshPending();
        redraw(r.ok ? "Данните ти в класа са изтрити." : "Данните ти в класа още не са изтрити. " + r.error + " Ще опитаме пак сами.");
      });
    });
    box.appendChild(h("p", null, del));
    return box;
  }
  function classJoinCard(rootEl, note) {
    var C = CL(), l = C.link();
    var card = h("section", { class: "mn-card", id: "mn-class", "aria-labelledby": "mn-h-class" }, h("h2", { id: "mn-h-class", text: "Клас онлайн" }));
    var msg = h("p", { class: "mn-msg", role: "status", "aria-live": "polite", tabindex: "-1" }, note || "");
    if (WAITS.test(note)) msg.setAttribute("data-class-wait", "");
    function redraw(text) {
      var n = classJoinCard(rootEl, text);
      if (card.parentNode) card.parentNode.replaceChild(n, card);
      var m = n.querySelector(".mn-msg"); if (m && text) m.focus();
      var dc = document.getElementById("mn-del-card"); if (dc && dc.parentNode) dc.parentNode.replaceChild(deleteCard(rootEl), dc);   // текстът му зависи от класа
    }
    var left = leftBox(redraw); if (left) card.appendChild(left);
    if (!l) {
      var gone = C.goneNote ? C.goneNote() : null;
      if (gone) card.appendChild(h("p", { class: "mn-warn", text: "Вече не си в класа" + (gone.label ? " „" + gone.label + "“" : "") + ": учителят е изтрил класа или е освободил номера ти. Напредъкът на това устройство е непокътнат." }));
      card.appendChild(h("p", { class: "mn-muted", text: "Учителят ти е дал код на класа? Свържи се и той ще вижда напредъка ти, без да му пращаш файлове. Не изпращаме име." }));
      var code = h("input", { type: "text", id: "mn-cl-code", maxlength: "14", autocomplete: "off", autocapitalize: "characters", spellcheck: "false", placeholder: "напр. ABC-123" });
      var num = h("input", { type: "text", id: "mn-cl-num", maxlength: "2", inputmode: "numeric", autocomplete: "off", placeholder: "1–40" });
      var pin = h("input", { type: "password", id: "mn-cl-pin", maxlength: "6", inputmode: "numeric", autocomplete: "off", placeholder: "4–6 цифри" });
      var ok = h("input", { type: "checkbox", id: "mn-cl-ok" });
      var go = h("button", { type: "button", class: "mn-btn", id: "mn-cl-join" }, "Свържи се с класа");
      card.appendChild(h("div", { class: "mn-row mn-fields" },
        h("label", { for: "mn-cl-code" }, "Код на класа ", code),
        h("label", { for: "mn-cl-num" }, "Номер в класа ", num),
        h("label", { for: "mn-cl-pin" }, "ПИН ", pin)));
      card.appendChild(h("p", { class: "mn-muted", text: "ПИН-а го измисляш ти. Трябва ти, ако влизаш от друго устройство. Не го казвай на никого." }));
      card.appendChild(classSentList());
      card.appendChild(h("p", null, h("label", { for: "mn-cl-ok", class: "mn-check" }, ok, h("span", null, "Прочетох какво се изпраща. Ако съм под 14 години, родителят ми е съгласен."))));
      card.appendChild(h("div", { class: "mn-row" }, h("div", null, go)));
      var choice = h("div", { class: "mn-confirm", hidden: true });
      card.appendChild(choice);
      // Enter в полетата изпраща (доклад 16, т. 9).
      [code, num, pin].forEach(function (inp) { inp.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); go.click(); } }); });
      go.addEventListener("click", function () {
        var c = code.value.replace(/[\s-]/g, "").toUpperCase(), n = parseInt(num.value, 10), p = pin.value.trim();
        if (!/^[A-Z0-9]{6}$/.test(c)) { msg.textContent = "Кодът на класа е 6 знака, напр. ABC-123."; code.focus(); return; }
        if (!(n >= 1 && n <= 40) || !/^\d{1,2}$/.test(num.value.trim())) { msg.textContent = "Номерът в класа е от 1 до 40."; num.focus(); return; }
        if (!/^\d{4,6}$/.test(p)) { msg.textContent = "ПИН-ът е от 4 до 6 цифри."; pin.focus(); return; }
        if (!ok.checked) { msg.textContent = "Първо отбележи, че си прочел(а) какво се изпраща."; ok.focus(); return; }
        go.disabled = true; msg.textContent = "Свързвам се…";
        C.join(c, n, p).then(function (res) {
          go.disabled = false;
          if (!res.ok) { failMsg(msg, res.error); return; }
          if (!res.remote) { redraw("Готово. Вече си в класа. Учителят вижда напредъка ти."); return; }
          // Номерът вече има напредък от друго устройство.
          msg.textContent = "";
          clear(choice); choice.hidden = false;
          var a = h("button", { type: "button", class: "mn-btn", id: "mn-cl-remote" }, "Вземи напредъка от класа");
          var b = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Събери двата");
          var x = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Отказ");
          choice.appendChild(h("p", null, h("b", null, "Този номер вече има напредък в класа. "), "Вероятно от друго твое устройство. Какво да направим?"));
          choice.appendChild(h("ul", { class: "mn-muted" },
            h("li", null, "„Вземи напредъка от класа“: напредъкът на това устройство се заменя с този от класа. ✦ и аватарът остават."),
            h("li", null, "„Събери двата“: напредъкът на устройството остава, а в класа учителят вижда и двата.")));
          choice.appendChild(h("p", { class: "mn-muted", text: "Докато не избереш, не си в класа." }));
          choice.appendChild(h("div", null, a, b, x));
          x.addEventListener("click", function () { C.cancelJoin(); redraw("Не се свърза. Нищо не е изпратено."); });
          a.focus();
          a.addEventListener("click", function () {
            var done = C.useRemote(res.remote);
            M.renderProgressView(rootEl);
            var m = rootEl.querySelector("#mn-class .mn-msg");
            if (m) { m.textContent = done ? "Напредъкът от класа е зареден на това устройство." : "Напредъкът от класа не се зареди. Нищо не е променено."; m.focus(); }
          });
          b.addEventListener("click", function () {
            C.confirmJoin(); b.disabled = true; msg.textContent = "Изпращам…";
            C.syncNow().then(function (r) { redraw(r.ok ? "Готово. В класа са събрани двата напредъка." : "Свързан(а) си, но изпращането не успя. Ще опитаме пак."); });
          });
        });
      });
      card.appendChild(msg);
      return card;
    }
    var until = C.fmtDate(l.expires);
    card.appendChild(h("p", null, "Ти си в класа ", h("b", null, "„" + (l.label || C.fmtCode(l.code)) + "“"), " с № " + l.number + ". Учителят вижда напредъка ти."));
    var hwBox = homeworkBox(C);
    card.appendChild(hwBox);
    card.appendChild(h("p", { class: l.lastError ? "mn-warn" : "mn-muted" },
      l.lastError ? "Последното изпращане не успя: " + l.lastError : l.lastSync ? "Последно изпращане: " + hhmm(l.lastSync) + "." : "Още нищо не е изпратено."));
    if (until) card.appendChild(h("p", { class: "mn-muted", text: "Данните в класа се трият сами на " + until + "." }));
    C.refreshAssignments(2 * 60 * 1000).then(function (r) {
      if (!r || !r.ok || r.cached || !card.parentNode) return;
      var old = card.querySelector("#mn-hw"); if (old) old.parentNode.replaceChild(homeworkBox(C), old);
    });
    card.appendChild(classSentList());
    var send = h("button", { type: "button", class: "mn-btn mn-ghost", id: "mn-cl-send" }, "Изпрати сега");
    var leave = h("button", { type: "button", class: "mn-btn mn-ghost", id: "mn-cl-leave" }, "Излез от класа");
    var del = h("button", { type: "button", class: "mn-btn mn-del-ghost", id: "mn-cl-del" }, "Изтрий данните ми от класа");
    var panel = h("div", { class: "mn-confirm", hidden: true, role: "group" });
    card.appendChild(h("div", { class: "mn-row" }, h("div", null, send), h("div", null, leave), h("div", null, del)));
    card.appendChild(panel);
    send.addEventListener("click", function () {
      send.disabled = true; msg.textContent = "Изпращам…";
      C.syncNow().then(function (r) { redraw(r.ok ? "Изпратено." : r.gone ? "Класът вече го няма. Връзката е махната." : "Изпращането не успя. Опитай пак."); });
    });
    function ask(text, yesText, fn) {
      clear(panel); panel.hidden = false;
      var y = h("button", { type: "button", class: "mn-btn mn-del", id: "mn-cl-yes" }, yesText);
      var n = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Отказ");
      panel.appendChild(h("p", null, text));
      panel.appendChild(h("div", null, y, n));
      n.addEventListener("click", function () { panel.hidden = true; clear(panel); });
      y.addEventListener("click", fn);
      n.focus();
    }
    leave.addEventListener("click", function () {
      ask("Вече няма да изпращаме напредъка ти. Изпратеното остава при учителя до " + (until || "края на учебната година") + ". За да го изтриеш, избери „Изтрий данните ми от класа“. Излизаш ли?", "Да, излез", function () {
        C.leave(); redraw("Излезе от класа. Вече нищо не се изпраща.");
      });
    });
    del.addEventListener("click", function () {
      ask("Ще изтрием напредъка ти от класа на сървъра. Напредъкът на това устройство остава. Продължаваш ли?", "Да, изтрий", function () {
        var yb = panel.querySelector("#mn-cl-yes"); if (yb) { yb.disabled = true; yb.textContent = "Изтривам…"; }
        C.deleteRemote().then(function (r) {
          refreshPending();
          redraw(r.ok ? "Данните ти в класа са изтрити. Вече не си в класа." : "Вече не си в класа, но данните ти в класа още не са изтрити. " + r.error + " Ще опитаме пак сами. Можеш и да помолиш учителя да освободи номера ти.");
        });
      });
    });
    card.appendChild(msg);
    return card;
  }

  /* ========== 2. Ментор ========== */
  // М-26: към кое умение води големият бутон на „Начало“. Последното упражнявано – само докато не е на ниво „Владее“;
  // иначе първото ново от „План за днес“ (преговорът има своя карта). → {id, cont: „Продължи“ или „Започни“} или null.
  /* „Начало“: последното незавършено умение, планът без него и накъде води големият бутон.
     gapOf(id) → пропускът под заключено умение или null. → {last, lastFor, plan, goal} */
  M.homeNext = function (gapOf) {
    var last = null, lastT = 0, lastFor = null, my = gradeNum(uiPrefs().grade), knows = {};
    allSkills().forEach(function (s) {
      var st = state(s.id), t = toMs(st.lastPracticed) || 0;
      if (!(t > lastT && (st.level | 0) < 4)) return;
      // М-40: задача от тест за по-долен клас, който ученикът вече знае, не е „започнато“ умение.
      var g = gradeNum(s.grade), k = s.subject + "|" + g;
      if (my && g && g < my && !st.practicedAt && (k in knows ? knows[k] : (knows[k] = M.knowsGrade(s.subject, g)))) return;
      lastT = t; last = s.id;
    });
    // Последното умение е заключено: продължаваме от пропуска под него (доклад 04, т. 4).
    if (last && !unlocked(last) && gapOf) {
      var lg = gapOf(last), sg = gradeNum(uiPrefs().grade);
      if (lg && (!sg || readyFor(lg, sg))) { lastFor = last; last = lg; }
    }
    var plan = (safe(function () { return M.todayPlan(5); }, []) || []).filter(function (p) {
      if (p && p.kind === "placement") return /^#\/placement/.test(String(p.href || ""));
      return p && p.kind !== "retest" && p.skillId && p.skillId !== last && !!skillById(p.skillId);
    }).slice(0, 5);
    return { last: last, lastFor: lastFor, plan: plan, goal: M.homeGoal(last, plan) };
  };
  /* М-40: знае ли ученикът материала от този клас – тестван е поне 2/5 от него и поне 3/4 от пробваното е „Запознат“ или нагоре.
     (Тест за ниво с 80 % верни стига; с 60 % – не.) */
  M.knowsGrade = function (sid, g) {
    var all = skillsOfGrade(sid, g).filter(practicable), t = all.filter(function (s) { return tried(s.id); });
    return t.length > 0 && t.length >= all.length * 0.4 && t.filter(function (s) { return curLevel(s.id) >= 2; }).length >= t.length * 0.75;
  };
  /* М-40: „Следващо“ след упражнение – същият избор като големия бутон на „Начало“ (skip: умения, които да прескочи).
     1.–4. клас: предметите се редуват. Умение от по-долен клас, който ученикът вече знае → материалът на неговия клас
     (от 5. клас – в същия предмет, Г-21). null → решава engine.nextAfter. */
  M.nextAfter = function (id, skip) {
    var s = skillById(id), sg = gradeNum(uiPrefs().grade), g = s && gradeNum(s.grade);
    if (!sg || !g || g > sg || (g === sg ? sg > 4 : !M.knowsGrade(s.subject, g))) return null;
    var no = { }; [id].concat(skip || []).forEach(function (x) { no[x] = 1; });
    var r = M.nextForGrade(sg, no, sg > 4 ? s.subject : undefined);
    return r && r.stage < 3 ? r.skillId : null;
  };
  /* М-40: „Учи: …“ след тест за ниво по предмет: каквото дава големият бутон, но в предмета на теста. null, ако няма избран клас. */
  M.nextAfterTest = function (sid, gapOf) {
    var sg = gradeNum(uiPrefs().grade); if (!sg) return null;
    var goal = M.homeNext(gapOf).goal;
    if (goal && (skillById(goal.id) || {}).subject === sid) return goal.id;
    var r = M.nextForGrade(sg, {}, sid);
    return r && r.stage < 3 ? r.skillId : null;
  };
  M.homeGoal = function (last, plan) {
    var skills = (plan || []).filter(function (p) { return p && p.skillId && p.skillId !== last && p.kind !== "retest"; });
    var ahead = skills.filter(function (p) { return p.kind !== "review"; })[0];
    // М-34: умение, което след 2 упражнения още не е „Владее“, не задържа ученика на едно място. Връща се по-късно.
    if (last && curLevel(last) < 3 && !(ahead && (state(last).attempts | 0) >= STUCK)) return { id: last, cont: true };
    var go = ahead || skills[0] || (last ? { skillId: last, kind: "continue" } : null);
    return go ? { id: go.skillId, cont: go.kind === "continue" } : null;
  };
  /* М-34: кое е следващото за ученик, който е избрал клас. Общо за големия бутон на „Начало“ и „План за днес“.
     – Предметите се редуват: математика, български, един от другите, пак математика… Така никой предмет не изчезва.
     – Предпоставките от същия клас трябва да са готови. Непробваните от по-долните класове не спират: ученикът е избрал клас и
       те се приемат за познати (иначе в 2. клас математиката и българският никога не идват). Пробвана и слаба предпоставка спира.
     – Първо непробваните умения, после слабите (и пропуските от по-долните класове), после „Запознат“, накрая най-отдавна упражняваното. Затова няма кръг.
     → {skillId, subject, stage: 0–3, ready: готови ли са всички предпоставки} или null. */
  var STUCK = 14;   // 14 отговора = 2 упражнения: после големият бутон води напред, а умението се връща по-късно
  function tried(id) { return curLevel(id) > 0 || (state(id).attempts | 0) > 0; }
  function readyFor(id, sg) {
    var s = skillById(id);
    return curLevel(id) >= 2 || ((s && s.prereqs) || []).every(function (p) {
      if (curLevel(p) >= 2 || !practicable(p)) return true;
      var g = gradeNum((skillById(p) || {}).grade);
      return !!g && g < sg && !tried(p);
    });
  }
  M.nextForGrade = function (sg, skip, onlySubject) {
    skip = skip || {};
    var count = {};
    var sids = subjects().map(function (s) { return s.id; }).filter(function (sid) {
      if (onlySubject && sid !== onlySubject) return false;
      var pr = skillsOfGrade(sid, sg).filter(practicable);
      count[sid] = pr.filter(function (s) { return tried(s.id); }).length;
      return pr.length > 0;
    });
    function done(list) { return list.reduce(function (n, sid) { return n + count[sid]; }, 0); }
    var rest = sids.filter(function (sid) { return sid !== "math" && sid !== "bulgarian"; });
    rest = rest.map(function (sid, i) { return { s: sid, b: done([sid]), i: i }; }).sort(function (a, b) { return a.b - b.b || a.i - b.i; }).map(function (x) { return x.s; });
    var order = [["math"], ["bulgarian"], rest].map(function (g, i) { g = g.filter(function (sid) { return sids.indexOf(sid) >= 0; }); return { g: g, b: done(g), i: i }; })
      .sort(function (a, b) { return a.b - b.b || a.i - b.i; }).reduce(function (l, x) { return l.concat(x.g); }, []);
    function idsOf(sid) {
      var p = activePathOf(sid, sg), ids = [];
      if (p) p.chapters.forEach(function (c) { ((c && c.skills) || []).forEach(function (x) { var id = idOf(x); if (id && ids.indexOf(id) < 0) ids.push(id); }); });
      programOrder(sid, sg).forEach(function (id) { if (ids.indexOf(id) < 0) ids.push(id); });
      return ids.filter(function (id) { var s = skillById(id); return s && gradeNum(s.grade) === sg && practicable(s) && !skip[id]; });
    }
    function oldest(list) { return list.sort(function (a, b) { return (toMs(state(a).lastPracticed) || 0) - (toMs(state(b).lastPracticed) || 0); })[0]; }
    function found(id, stage) { return id ? { skillId: id, subject: skillById(id).subject, stage: stage, ready: unlocked(id) } : null; }
    var i, id, all = [];
    for (i = 0; i < order.length; i++) {
      id = idsOf(order[i]).filter(function (x) { return !tried(x) && readyFor(x, sg); })[0];
      if (id) return found(id, 0);
    }
    order.forEach(function (sid) {
      all = all.concat(idsOf(sid), allSkills(sid).filter(function (s) { return gradeNum(s.grade) < sg && practicable(s) && !skip[s.id] && tried(s.id) && curLevel(s.id) < 2; }).map(idOf));
    });
    function atLevel(lo, hi) { return all.filter(function (x) { var l = curLevel(x); return l >= lo && l <= hi && tried(x) && readyFor(x, sg); }); }
    return found(oldest(atLevel(0, 1)), 1) || found(oldest(atLevel(2, 2)), 2) || found(oldest(atLevel(3, 4)), 3);
  };
  M.todayPlan = function (limit) {
    limit = limit || 5;
    var e = E(); if (!e) return [];
    var d = loadData(), subj = d.goals.subject || undefined;
    var plan = [], seen = {};
    // 1) чакащото препитване — един елемент за всички доказани умения, които чакат
    var rd = retestDue().filter(function (id) { return !!skillById(id); });
    rd.forEach(function (id) { seen[id] = 1; });
    var retestItem = null;
    if (rd.length) retestItem = ({ skillId: rd[0], kind: "retest", href: retestHref(), count: rd.length,
      why: "Препитване: " + plural(rd.length, "доказано умение чака", "доказани умения чакат") + ". Грешка сваля едно ниво — един преговор и си обратно. Да си спомниш навреме пази знанието за години." });
    // След провал (слабо упражнение или тест за ниво): първо пропускът или тест за по-долния клас (рояк, доклади 03–04).
    var stg = uiPrefs().struggle;
    if (stg && typeof stg === "object" && stg.at && Date.now() - stg.at < 7 * DAY) {
      if (stg.gap && skillById(stg.gap) && curLevel(stg.gap) < 2 && practicable(stg.gap) && !seen[stg.gap]) {
        seen[stg.gap] = 1;
        plan.push({ skillId: stg.gap, kind: "path", why: "Нужно за „" + skillTitle(stg.skillId) + "“. Започни оттук – после ще е по-лесно." });
      } else if (stg.subject && stg.lower && subjectById(stg.subject)) {
        var ssb = subjectById(stg.subject);
        plan.push({ kind: "placement", subject: stg.subject, grade: stg.lower, href: "#/placement/go?s=" + encodeURIComponent(stg.subject) + "&g=" + stg.lower,
          title: "Тест за ниво: " + plain(ssb.name) + ", " + gradeLabel(stg.lower),
          why: "Миналият тест беше труден. Този показва откъде да започнеш." });
      }
    }
    // Избраният клас на ученика (началната страница → „Твоят клас“). Планът тръгва оттам.
    var sg = gradeNum(uiPrefs().grade);
    var lowerFresh = {};
    function noLowerProgress(sid) {
      if (!(sid in lowerFresh)) lowerFresh[sid] = !allSkills(sid).some(function (s) {
        var g = gradeNum(s.grade), st = state(s.id);
        return g && g < sg && ((st.level | 0) > 0 || (st.attempts | 0) > 0);
      });
      return lowerFresh[sid];
    }
    // предметите на избрания клас: първо целта/последният предмет, после по реда на регистъра
    var fs = subj || focusSubject();
    var gradeSubs = sg ? subjects().map(function (s) { return s.id; }).filter(function (sid) { return skillsOfGrade(sid, sg).some(practicable); }) : [];
    if (fs && gradeSubs.indexOf(fs) > 0) { gradeSubs.splice(gradeSubs.indexOf(fs), 1); gradeSubs.unshift(fs); }
    // 2) следващото умение по активния път (МОН или учебник)
    var np = null;
    // Доклад 8, т. 3: при избран клас — само умения от този клас (без прескачане към 5. или 9. клас).
    if (sg) {
      // М-34: две умения от класа, вторият е запасен, ако първото е току-що упражняваното.
      for (var nk = 0, want = subj; nk < 2; nk++) {
        var nf = want ? M.nextForGrade(sg, seen, want) : null;
        if (!nf || nf.stage > 2) nf = M.nextForGrade(sg, seen) || nf;
        if (!nf) break;
        seen[nf.skillId] = 1;
        var nt = "„" + plain((subjectById(nf.subject) || {}).name || "") + "“", low = gradeNum((skillById(nf.skillId) || {}).grade) < sg;
        plan.push(nf.stage === 3 ? { skillId: nf.skillId, kind: "review", why: "Упражнявал си го най-отдавна. Припомни си го." } : { skillId: nf.skillId, kind: "path", why:
          low ? "Нужно е за " + gradeLabel(sg) + ", а още не е сигурно. Оправи го и продължаваш нататък." :
          nf.stage ? "Започнал си го. Още малко и го владееш." :
          nf.ready ? "Следващото по " + nt + ", " + gradeLabel(sg) + ". Предпоставките са готови – сега е най-лесно да надградиш." :
          "Следващото по " + nt + ", " + gradeLabel(sg) + ". Ползва неща от по-долен клас. Ако е трудно, направи теста за ниво." });
      }
    } else np = safe(function () { return M.nextOnPath(subj); }, null);
    if (np && !seen[np.skillId]) {
      seen[np.skillId] = 1;
      plan.push({ skillId: np.skillId, kind: "path", why: "Следващото по пътя „" + np.pathTitle + "“, " + gradeLabel(np.grade) + ". Предпоставките са готови — сега е най-лесно да надградиш." });
    }
    // 3) избран клас, а в по-долните класове няма напредък → тест за ниво за предишния клас, не умения от 1. клас
    if (sg) {
      var nPl = 0;
      gradeSubs.forEach(function (sid) {
        if (nPl >= 2 || plan.length >= limit || !noLowerProgress(sid)) return;
        var lower = gradesOf(sid).filter(function (g) { return g < sg && skillsOfGrade(sid, g).some(practicable); });
        if (!lower.length) return;
        var pg = Math.max.apply(null, lower), sb = subjectById(sid) || { name: sid };
        nPl++;
        plan.push({ kind: "placement", subject: sid, grade: pg, href: "#/placement/go?s=" + encodeURIComponent(sid) + "&g=" + pg,
          title: "Тест за ниво: " + plain(sb.name) + ", " + gradeLabel(pg),
          why: "Покажи какво знаеш от " + gradeLabel(pg) + ". Така продължаваш направо от " + gradeLabel(sg) + "." });
      });
    }
    var due = dueList().filter(function (id) { return !seen[id]; });
    var notRev = function (x) { return x && x.kind !== "review" && x.kind !== "retest"; };
    var next = (safe(function () { return e.nextUp(subj, 30); }, []) || []).filter(notRev);
    if (subj && next.length < 3) next = next.concat((safe(function () { return e.nextUp(undefined, 30); }, []) || []).filter(notRev));
    next = next.filter(function (x) { var id = idOf(x); return id && practicable(id); });
    if (sg) {
      // без нови умения от по-долни класове: пропуските там покрива тестът за ниво (започнатите остават)
      next = next.filter(function (x) {
        var sk = skillById(idOf(x)); if (!sk) return false;
        var g = gradeNum(sk.grade);
        return (x && x.kind === "continue" && g <= sg) || !g || g === sg;
      });
      // нови отключени умения от избрания клас, по реда на програмата
      var have = {}; next.forEach(function (x) { have[idOf(x)] = 1; });
      gradeSubs.forEach(function (sid) {
        if (subj && sid !== subj) return;
        programOrder(sid, sg).forEach(function (id) {
          if (have[id] || seen[id] || curLevel(id) > 0 || !practicable(id) || !unlocked(id)) return;
          have[id] = 1;
          next.push({ skillId: id, kind: "new", reason: "Ново умение за " + gradeLabel(sg) });
        });
      });
    }
    // смес: до 2–3 за преговор + нови; редуваме, за да е смесена практика
    var reviews = due.slice(0, Math.min(3, Math.ceil(limit / 2))).map(function (id) {
      var st = state(id);
      return { skillId: id, kind: "review", why: "Преговор: последно " + daysAgoText(toMs(st.lastPracticed)) +
        ". Да си спомниш точно когато започваш да забравяш, прави паметта по-трайна." };
    });
    var news = next.map(function (x) {
      var id = idOf(x);
      var reason = (x && x.reason) ? plain(x.reason) : "Следваща стъпка в дървото.";
      var kind = x && (x.kind === "continue" || x.kind === "path") ? x.kind : "new";
      var sk = skillById(id), hasPre = sk && sk.prereqs && sk.prereqs.length;
      reason = reason.replace(/[.\s]+$/, "");
      if (kind === "path") reason += ". Следва по избрания път.";
      else if (/^Видя го в теста/.test(reason)) reason += ".";
      else if (kind === "new") reason += hasPre ? ". Предпоставките са готови — сега е най-лесно да надградиш." : ". Не изисква нищо предварително.";
      else reason += ". Да довършиш започнатото, докато е прясно, пести време.";
      return { skillId: id, kind: kind, why: reason };
    });
    // Ред: първо умения от избрания клас (пътят и до още едно ново от класа), после препитване и преговор.
    var j = 0;
    if (sg) {
      var lead = plan.filter(function (x) { return x.kind === "path" || x.kind === "review"; }), rest = plan.filter(function (x) { return x.kind === "placement"; });
      while (lead.length < 2 && j < news.length) {
        var nx = news[j++], sk2 = skillById(nx.skillId);
        if (nx && !seen[nx.skillId] && sk2 && gradeNum(sk2.grade) === sg) { seen[nx.skillId] = 1; lead.push(nx); }
      }
      plan = lead.concat(retestItem ? [retestItem] : [], rest);
    } else if (retestItem) plan.unshift(retestItem);
    var i = 0;
    while (plan.length < limit && (i < reviews.length || j < news.length)) {
      var pick = (plan.length % 2 === 0 && i < reviews.length) || j >= news.length ? reviews[i++] : news[j++];
      if (pick && pick.skillId && !seen[pick.skillId]) { seen[pick.skillId] = 1; plan.push(pick); }
    }
    return plan;
  };

  function currentGoals(d) {
    var wk = weekKey();
    if (d.goals.week && d.goals.week !== wk && d.goals.set) {
      // архив на изминалата седмица
      var ws = parseKey(d.goals.week), we = new Date(ws); we.setDate(ws.getDate() + 7);
      d.weeks.push({ week: d.goals.week, skillsTarget: d.goals.skills, minutesTarget: d.goals.minutes, subject: d.goals.subject,
        skillsDone: weekSkills(d, ws, we).length, newLevels: d.levelups.filter(function (x) { return x.date >= d.goals.week && x.date < dateKey(we); }).length });
      if (d.weeks.length > 26) d.weeks = d.weeks.slice(-26);
    }
    d.goals.week = wk;
    return d.goals;
  }
  function weekSkills(d, from, to) {
    var f = from.getTime(), t = to ? to.getTime() : Infinity, subj = d.goals.subject;
    return allSkills(subj || null).filter(function (s) {
      var lp = toMs(state(s.id).lastPracticed); return lp != null && lp >= f && lp < t;
    });
  }

  M.renderMentorView = function (el) {
    injectStyle(); hookEngine();
    if (!E()) return noEngine(el, "Ментор");
    clear(el);
    var d = loadData();
    snapshotMinutes(d);
    currentGoals(d);
    saveData(d);
    var wrap = h("div", { class: "mn-wrap" });
    el.appendChild(wrap);
    wrap.appendChild(h("h1", { class: "page-title mn-title", text: "Ментор" }));
    wrap.appendChild(h("p", { class: "mn-lead", text: "Твоят план, твоите цели, твоите мисли. Ученето е умение — и то се тренира." }));
    var grid = h("div", { class: "mn-grid" });
    grid.appendChild(planCard());
    grid.appendChild(goalsCard(el));
    wrap.appendChild(grid);
    var grid2 = h("div", { class: "mn-grid" });
    grid2.appendChild(weekBySubjectCard(d));
    var psum = M.provenSummary();
    if (psum.proven || psum.due.length) grid2.appendChild(provenCard(true));
    grid2.appendChild(confidenceSettingCard(el));
    wrap.appendChild(grid2);
    wrap.appendChild(tipsCard());
    wrap.appendChild(journalCard(el));
  };

  /* Седмичен преглед по предмети: задачи, точност и промяна на нивото на курса. */
  function weekStats() {
    var from = mondayOf(new Date()).getTime(), per = {};
    allSkills().forEach(function (s) {
      (state(s.id).history || []).forEach(function (x) {
        var t = toMs(x && x.t); if (t == null || t < from) return;
        var p = per[s.subject] = per[s.subject] || { n: 0, c: 0 };
        p.n++; if (x.correct) p.c++;
      });
    });
    return per;
  }
  function weekBySubjectCard(d) {
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-wsub" }, h("h2", { id: "mn-h-wsub", text: "Седмицата по предмети" }));
    var per = weekStats(), ul = h("ul", { class: "mn-list" }), any = false;
    subjects().forEach(function (s) {
      var p = per[s.id], wc = weekChange(d, s.id);
      if (!p && !wc.list.length) return;
      any = true;
      ul.appendChild(h("li", null, h("span", { "aria-hidden": "true" }, s.icon || ""), h("b", null, s.name),
        h("span", { class: "mn-why" }, (p ? plural(p.n, "задача", "задачи") + " · " + pct(p.c, p.n) + "% верни · " : "") + "курс " + courseM(s.id).percent + "% ", deltaText(wc))));
    });
    if (!any) {
      card.appendChild(h("p", { class: "mn-muted", text: "Тази седмица още няма решени задачи. Започни с плана за днес." }));
      return card;
    }
    card.appendChild(ul);
    var n = Object.keys(per).length;
    card.appendChild(h("p", { class: "mn-muted" }, n >= 2 ? "Учиш " + n + " предмета — смесването помага да помниш по-дълго."
      : "Тази седмица учиш един предмет. Опитай и друг — редуването помага да помниш."));
    return card;
  }

  /* Настройка: да пита ли упражнението „Колко си сигурен(на)?“ преди отговор. */
  function confidenceSettingCard(rootEl) {
    var c = calibrationData(null), v = calibrationVerdict(c);
    var box = h("input", { type: "checkbox", id: "mn-conf-on" });
    box.checked = M.wantsConfidence();
    var msg = h("p", { class: "mn-msg", role: "status", "aria-live": "polite" });
    box.addEventListener("change", function () {
      M.setWantsConfidence(box.checked);
      msg.textContent = box.checked ? "Включено. Ще те питам при следващото упражнение." : "Изключено.";
    });
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-conf" },
      h("h2", { id: "mn-h-conf", text: "Колко е сигурен отговорът ти?" }),
      h("p", { class: "mn-muted" }, "Преди да провериш отговора, избери: „Знам го“, „Мисля, че знам“ или „Предполагам“. Изборът е по желание. Така се учиш да усещаш какво знаеш."),
      h("label", { class: "mn-switch", for: "mn-conf-on" }, box, "Питай ме преди всеки отговор"),
      msg);
    if (c.total) card.appendChild(h("p", { class: "mn-verdict" }, v.text));
    return card;
  }

  var PLAN_TAG = { placement: ["mn-path", "Тест за ниво"], retest: ["mn-retest", "Препитване"], path: ["mn-path", "По пътя"], review: ["mn-rev", "Преговор"], "continue": ["mn-new", "Продължи"], "new": ["mn-new", "Ново"] };
  function planCard() {
    var plan = M.todayPlan(5), today = startOfDay(new Date()).getTime();
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-plan" }, h("h2", { id: "mn-h-plan", text: "План за днес" }));
    if (!plan.length) {
      card.appendChild(h("p", { class: "mn-muted", text: "Няма какво да се предложи — изглежда съдържанието още се зарежда." }));
      return card;
    }
    var ul = h("ul", { class: "mn-list" }), subjSet = {}, doneN = 0;
    plan.forEach(function (p) {
      var s = skillById(p.skillId), st = state(p.skillId), lp = toMs(st.lastPracticed);
      var tag = PLAN_TAG[p.kind] || PLAN_TAG["new"];
      if (p.kind === "retest") {
        ul.appendChild(h("li", null, h("span", { class: "mn-tag " + tag[0] }, tag[1]),
          h("span", null, plural(p.count || 1, "доказано умение", "доказани умения")),
          link(p.href || retestHref(), "Започни"),
          h("span", { class: "mn-why" }, p.why)));
        return;
      }
      if (p.kind === "placement") {
        ul.appendChild(h("li", null, h("span", { class: "mn-tag " + tag[0] }, tag[1]),
          h("span", null, p.title || "Тест за ниво"),
          link(p.href || "#/placement", "Започни"),
          h("span", { class: "mn-why" }, p.why)));
        return;
      }
      // T04-10: „✓ днес“ само след упражнение (practicedAt), не след задача в тест.
      var pa = toMs(st.practicedAt);
      var done = pa != null && pa >= today;
      if (done) doneN++;
      if (s) subjSet[s.subject] = 1;
      ul.appendChild(h("li", null,
        h("span", { class: "mn-tag " + tag[0] }, tag[1]),
        h("span", null, skillTitle(p.skillId)),
        done ? h("span", { class: "mn-tag mn-done" }, "✓ днес") : null,
        link("#/practice/" + encodeURIComponent(p.skillId), done ? "Пак" : "Започни"),
        h("span", { class: "mn-why" }, p.why)));
    });
    card.appendChild(ul);
    var nSk = plan.filter(function (p) { return p.kind !== "retest" && p.kind !== "placement"; }).length;
    if (nSk) card.appendChild(h("p", { class: "mn-muted" }, "Упражнения днес: " + doneN + " от " + nSk + (nSk < plan.length ? " (тестът и препитването не се броят тук)" : "") + ". " +
      (Object.keys(subjSet).length > 1 || plan.some(function (p) { return p.kind === "review" || p.kind === "retest"; }) && plan.some(function (p) { return p.kind === "new" || p.kind === "path"; })
        ? "Планът смесва преговор и нови умения — така мозъкът се учи да избира кой подход да ползва."
        : "Започни отгоре надолу.")));
    var dl = dueList().length;
    if (dl) card.appendChild(link("#/review", "Целият преговор (" + dl + ")", "mn-btn mn-ghost"));
    return card;
  }

  function goalsCard(rootEl) {
    var d = loadData(), g = currentGoals(d);
    var ws = mondayOf(new Date());
    var doneSkills = weekSkills(d, ws).length;
    var doneMin = minutesSince(d, ws);
    var act = safe(function () { return E().activity(7); }, []) || [];
    var wsKey = dateKey(ws), weekTasks = 0;
    act.forEach(function (a) { if (a.date >= wsKey) weekTasks += a.attempts || 0; });
    var newLv = d.levelups.filter(function (x) { return x.date >= wsKey; }).length;
    var subj = g.subject ? subjectById(g.subject) : null;

    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-goal" }, h("h2", { id: "mn-h-goal", text: "Цели за седмицата" }));
    if (g.set) {
      card.appendChild(goalBar("Упражнени умения" + (subj ? " (" + subj.name + ")" : ""), doneSkills, g.skills, ""));
      card.appendChild(goalBar("Минути учене", doneMin, g.minutes, " мин"));
      card.appendChild(h("p", { class: "mn-muted" }, "Тази седмица: " + plural(weekTasks, "задача", "задачи") + ", " + plural(newLv, "ново ниво", "нови нива") + "."));
      var left = 7 - ((new Date().getDay() + 6) % 7);
      if (doneSkills >= g.skills && doneMin >= g.minutes) card.appendChild(h("p", { class: "mn-msg" }, "Целите за седмицата са изпълнени. Можеш да вдигнеш летвата за следващата."));
      else card.appendChild(h("p", { class: "mn-muted" }, "Остават " + plural(left, "ден", "дни") + ". " +
        (g.skills > doneSkills ? (function (k) { return k === 1 ? "По 1 умение на ден стига." : "По " + k + " умения на ден стигат."; })(Math.ceil((g.skills - doneSkills) / left)) : "")));
    } else {
      card.appendChild(h("p", { class: "mn-muted", text: "Постави си цел. Хората с конкретна цел („5 умения тази седмица“) учат по-редовно от тези с обща („ще уча повече“)." }));
    }
    // форма
    var sel = h("select", { id: "mn-g-subj" }, h("option", { value: "" }, "Всички предмети"));
    subjects().forEach(function (s) { var o = h("option", { value: s.id }, s.name); if (s.id === g.subject) o.selected = true; sel.appendChild(o); });
    var inS = h("input", { type: "number", id: "mn-g-sk", min: "1", max: "50", step: "1", value: String(g.skills || 5), inputmode: "numeric" });
    var inM = h("input", { type: "number", id: "mn-g-min", min: "5", max: "1000", step: "5", value: String(g.minutes || 60), inputmode: "numeric" });
    var msg = h("p", { class: "mn-msg", role: "status", "aria-live": "polite" });
    var form = h("form", { class: "mn-form", onsubmit: function (ev) {
      ev.preventDefault();
      var si = parseInt(inS.value, 10), mi = parseInt(inM.value, 10);
      if (!(si >= 1 && si <= 50) || !(mi >= 5 && mi <= 1000)) {
        msg.textContent = "Попълни двете полета: умения от 1 до 50 и минути от 5 до 1000.";
        (!(si >= 1 && si <= 50) ? inS : inM).focus();
        return;
      }
      var s = si, m = mi;
      var subjId = subjectById(sel.value) ? sel.value : "";
      var d2 = loadData(); currentGoals(d2);
      d2.goals.skills = s; d2.goals.minutes = m; d2.goals.subject = subjId; d2.goals.set = true; d2.goals.week = weekKey();
      saveData(d2);
      M.renderMentorView(rootEl);
      var m2 = rootEl.querySelector("#mn-goal-msg"); if (m2) m2.textContent = "Целта е запазена.";
    } },
      h("div", { class: "mn-row" }, h("label", { for: "mn-g-sk" }, "Умения", inS), h("label", { for: "mn-g-min" }, "Минути", inM)),
      h("label", { for: "mn-g-subj" }, "Предмет", sel),
      h("div", null, h("button", { type: "submit", class: "mn-btn" }, g.set ? "Промени целта" : "Запази целта")));
    msg.id = "mn-goal-msg";
    form.noValidate = true;   // нашето съобщение вместо невидимото балонче на браузъра
    card.appendChild(form); card.appendChild(msg);
    if (d.weeks.length) {
      var ul = h("ul", { class: "mn-list" });
      d.weeks.slice(-4).reverse().forEach(function (w) {
        ul.appendChild(h("li", null, "Седмица от " + bgDate(w.week) + ": " + w.skillsDone + "/" + w.skillsTarget + " умения" + (w.skillsDone >= w.skillsTarget ? " ✓" : "")));
      });
      card.appendChild(h("h2", { text: "Минали седмици", style: { marginTop: "12px" } }));
      card.appendChild(ul);
    }
    return card;
  }
  function goalBar(label, done, target, unit) {
    var p = Math.min(100, pct(done, target || 1));
    return h("div", { class: "mn-goal" },
      h("div", { class: "mn-subj" }, h("span", null, label), h("span", { class: "mn-pct" }, done + " / " + target + unit)),
      h("div", { class: "mn-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(target), "aria-valuenow": String(Math.min(done, target)), "aria-label": label },
        h("i", { style: { width: p + "%" } })));
  }

  /* Съвети, основани на доказателства — избират се според поведението. */
  function behavior() {
    var t = totals(), now = Date.now();
    var act = safe(function () { return E().activity(14); }, []) || [];
    var activeDays = act.filter(function (a) { return a.attempts > 0; }).length;
    var lastActive = null;
    act.forEach(function (a) { if (a.attempts > 0 && (!lastActive || a.date > lastActive)) lastActive = a.date; });
    var daysSince = lastActive ? Math.round((startOfDay(new Date()) - parseKey(lastActive)) / DAY) : null;
    var weekAgo = now - 7 * DAY, subjRecent = {}, stuck = [], massed = 0;
    allSkills().forEach(function (s) {
      var st = state(s.id), lp = toMs(st.lastPracticed);
      if (lp && lp >= weekAgo) subjRecent[s.subject] = (subjRecent[s.subject] || 0) + 1;
      if (st.level <= 1 && (st.attempts || 0) >= 8) stuck.push(s);
      if ((st.attempts || 0) >= 25 && st.level <= 2) massed++;
    });
    return { t: t, acc: t.attempts ? t.correct / t.attempts : null, activeDays: activeDays, daysSince: daysSince,
      due: dueList().length, subjCount: Object.keys(subjRecent).length, recentSkills: Object.keys(subjRecent).reduce(function (a, k) { return a + subjRecent[k]; }, 0),
      stuck: stuck, massed: massed, guessCount: guessThisWeek(), calKind: calibrationVerdict(calibrationData(null)).kind,
      retest: retestDue().length, lost: M.provenSummary().lost.filter(function (x) { return !x.back; }) };
  }
  function guessThisWeek() { var d = loadData(); return d.guess.week === weekKey() ? d.guess.count : 0; }

  var TIPS = [
    { id: "start", when: function (b) { return !b.t.attempts; },
      title: "Започни с малко", text: "Избери едно умение и реши няколко задачи. 10 минути днес са по-добри от час „някой ден“.",
      why: "Малките, редовни сесии изграждат навик по-лесно от големите и редки." },
    { id: "retest", when: function (b) { return b.retest > 0; },
      title: "Препитване: спомни си навреме", text: function (b) { return plural(b.retest, "доказано умение чака", "доказани умения чакат") + " препитване. Ако сгрешиш, умението слиза с едно ниво — не е срамно, а знак какво да преговориш."; },
      why: "Ефект на тестването: опитът да си спомниш след пауза прави паметта по-трайна от препрочитането (Roediger и Karpicke, 2006)." },
    { id: "lost", when: function (b) { return b.lost.length > 0; },
      title: "Загуби ниво — един преговор и си обратно", text: function (b) { return "„" + skillTitle(b.lost[0].skillId) + "“ слезе с едно ниво. Едно упражнение без грешка го връща."; },
      why: "Забравянето е нормално. Всяко ново спомняне го забавя (крива на забравянето, Ebbinghaus)." },
    { id: "spaced", when: function (b) { return b.due > 0; },
      title: "Преговори, преди да забравиш", text: function (b) { return "Имаш " + plural(b.due, "умение", "умения") + " за преговор. Кратък преговор сега пази знанието за месеци."; },
      why: "Интервално повторение: стотици изследвания (напр. Cepeda и съавт., 2006) показват, че разпределеното учене се помни по-дълго от наблъсканото." },
    { id: "gap", when: function (b) { return b.daysSince != null && b.daysSince >= 3; },
      title: "Върни се постепенно", text: function (b) { return "Последно си учил(а) преди " + b.daysSince + " дни. Започни с преговор — така ще видиш какво е останало."; },
      why: "Опитът да си спомниш (дори неуспешен) засилва паметта повече от препрочитането." },
    { id: "slow", when: function (b) { return b.guessCount > 0; },
      title: "Забави малко", text: "Тази седмица някои отговори бяха много бързи и грешни. Прочети условието два пъти, преди да отговориш. Ако не знаеш — натисни „Не знам“ и виж решението.",
      why: "Когато бързаме, мозъкът гадае, вместо да мисли. Пауза от няколко секунди често стига." },
    { id: "overconf", when: function (b) { return b.calKind === "over"; },
      title: "Провери, когато си сигурен(на)", text: "Понякога се чувстваш сигурен(на), а отговорът е грешен. Точно тези задачи си струва да прегледаш отново.",
      why: "Грешките, в които сме били сигурни, се помнят най-добре, когато ги разберем (ефект на хиперкорекцията)." },
    { id: "underconf", when: function (b) { return b.calKind === "under"; },
      title: "Довери се повече", text: "Често казваш „Не съм сигурен“, а отговаряш вярно. Знаеш повече, отколкото мислиш.",
      why: "Точната представа за собственото знание помага да решиш какво да учиш (метапознание)." },
    { id: "retrieval", when: function (b) { return b.t.attempts > 0; },
      title: "Изпитвай се, не само препрочитай", text: "Преди да отвориш урока, опитай задача. Ако не стане — тогава урока. Тестовете на раздел са тренировка, не наказание.",
      why: "Извличане от паметта (Roediger и Karpicke, 2006): който се изпитва, помни повече след седмица от който само препрочита." },
    { id: "interleave", when: function (b) { return b.recentSkills >= 3 && b.subjCount <= 1; },
      title: "Смесвай темите", text: "Тази седмица учиш само един предмет. Опитай да редуваш умения — например тест на раздел или преговор.",
      why: "Смесена практика (Rohrer и Taylor, 2007): разбърканите задачи са по-трудни в момента, но се помнят и прилагат по-добре." },
    { id: "accuracy", when: function (b) { return b.acc != null && b.t.attempts >= 10 && b.acc < 0.6; },
      title: "По-бавно е по-бързо", text: "Точността ти е под 60%. Преди да отговориш, прочети условието два пъти и опиши наум какво се търси.",
      why: "Грешките са полезни, когато ги разбираш. Самообяснението („защо това е вярно?“) подобрява ученето." },
    { id: "stuck", when: function (b) { return b.stuck.length > 0; },
      title: "Слез едно стъпало", text: function (b) { return "„" + plain(b.stuck[0].title) + "“ още не се получава. Виж предпоставките му в дървото — често там е ключът."; },
      why: "Новото знание стъпва на старото. Пропуските отдолу правят горното трудно." },
    { id: "massed", when: function (b) { return b.massed > 0; },
      title: "Почивката също учи", text: "Много опити наведнъж по едно умение дават по-малко от същите опити в различни дни.",
      why: "Ефект на разпределението: сънят и паузите помагат на мозъка да подреди наученото." },
    { id: "streak", when: function (b) { return b.t.streakDays >= 3; },
      title: "Пази поредицата, не се изтощавай", text: function (b) { return plural(b.t.streakDays, "ден", "дни") + " поред — чудесен навик. Кратък преговор в лошите дни също се брои."; },
      why: "Навиците се крепят на редовност, не на героични усилия." },
    { id: "reflect", when: function () { return true; },
      title: "Помисли след учене", text: "Запиши в дневника едно нещо, което научи, и едно, което те затрудни. Отнема минута.",
      why: "Размисълът (метапознание) помага да планираш следващата стъпка по-умно." }
  ];
  function tipsCard() {
    var b = behavior();
    var chosen = TIPS.filter(function (t) { return safe(function () { return t.when(b); }, false); }).slice(0, 3);
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-tips" }, h("h2", { id: "mn-h-tips", text: "Съвети за учене — според това как учиш" }));
    chosen.forEach(function (t) {
      card.appendChild(h("div", { class: "mn-tip" }, h("p", null, h("b", null, t.title)),
        h("p", null, typeof t.text === "function" ? t.text(b) : t.text),
        h("p", null, h("small", null, "Защо: " + t.why))));
    });
    return card;
  }

  var JQ = [["learned", "Какво научих?"], ["hard", "Какво ме затрудни?"], ["next", "Какво ще пробвам следващия път?"]];
  function journalCard(rootEl) {
    var d = loadData();
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-jr" }, h("h2", { id: "mn-h-jr", text: "Дневник на ученето" }));
    card.appendChild(h("p", { class: "mn-muted", text: "Кратко, с твои думи. Остава само в този браузър." }));
    // последно упражнявано умение (за контекст)
    var last = null, lastMs = 0;
    allSkills().forEach(function (s) { var lp = toMs(state(s.id).lastPracticed); if (lp && lp > lastMs) { lastMs = lp; last = s; } });
    var fields = {};
    var form = h("form", { class: "mn-form" });
    JQ.forEach(function (q) {
      var ta = h("textarea", { id: "mn-j-" + q[0], maxlength: "500", rows: "2" });
      fields[q[0]] = ta;
      form.appendChild(h("label", { for: "mn-j-" + q[0] }, q[1], ta));
    });
    var msg = h("p", { class: "mn-msg", role: "status", "aria-live": "polite", id: "mn-j-msg" });
    form.appendChild(h("div", null, h("button", { type: "submit", class: "mn-btn" }, "Запиши"),
      last ? h("span", { class: "mn-muted", style: { marginLeft: "10px" } }, "за: " + plain(last.title)) : null));
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var entry = { date: new Date().toISOString(), skillId: last ? last.id : null };
      var any = false;
      JQ.forEach(function (q) { var v = String(fields[q[0]].value || "").trim().slice(0, 500); entry[q[0]] = v; if (v) any = true; });
      if (!any) { msg.textContent = "Напиши поне едно изречение."; return; }
      var d2 = loadData();
      d2.journal.push(entry);
      if (d2.journal.length > 200) d2.journal = d2.journal.slice(-200);
      saveData(d2);
      M.renderMentorView(rootEl);
      var m2 = rootEl.querySelector("#mn-j-msg"); if (m2) m2.textContent = "Записано. Мисленето за ученето е част от ученето.";
    });
    card.appendChild(form); card.appendChild(msg);
    var entries = d.journal.slice(-8).reverse();
    if (entries.length) {
      card.appendChild(h("h2", { text: "Последни записи", style: { marginTop: "12px" } }));
      entries.forEach(function (en) {
        var dt = new Date(en.date);
        var box = h("div", { class: "mn-entry" }, h("small", null, (isNaN(dt) ? "" : pad(dt.getDate()) + "." + pad(dt.getMonth() + 1) + "." + dt.getFullYear()) + (en.skillId ? " · " + skillTitle(en.skillId) : "")));
        JQ.forEach(function (q) { if (en[q[0]]) box.appendChild(h("p", null, h("b", null, q[1] + " "), String(en[q[0]]))); });
        card.appendChild(box);
      });
    }
    return card;
  }

  /* ========== 3. Насочващ (сократов) ментор ========== */
  var vary = 0;
  function pick(arr) { vary++; return arr[(vary * 7 + arr.length) % arr.length]; }
  var GROWTH = [
    "Грешките помагат на мозъка да расте.",
    "Затруднението е знак, че учиш нещо ново.",
    "Всяка грешка показва къде да погледнем.",
    "Още не — но с всеки опит научаваш нещо.",
    "Мозъкът запомня по-добре това, над което се е потрудил."
  ];
  function normText(s) { return String(s == null ? "" : s).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim(); }
  function lev(a, b) {
    if (a === b) return 0;
    var m = a.length, n = b.length; if (!m) return n; if (!n) return m;
    var prev = [], cur = [], i, j;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = cur;
    }
    return prev[n];
  }
  M._lev = lev;
  M._ordered = function (sid) { return orderedSkills(sid); };
  function parseNum(v) {
    if (typeof v === "number") return v;
    var e = E();
    if (e && typeof e.parseNumber === "function") { var p = safe(function () { return e.parseNumber(v); }, NaN); if (typeof p === "number" && !isNaN(p)) return p; }
    var s = String(v == null ? "" : v).replace(/\s+/g, "").replace(",", ".").replace(/[−–]/g, "-");
    var m = s.match(/^[+-]?(\d+\.?\d*|\.\d+)/);
    return m ? parseFloat(m[0]) : NaN;
  }
  function numsInPrompt(p) {
    var s = plain(p).replace(/(\d)\s(?=\d{3}\b)/g, "$1");
    var out = [], re = /-?\d+(?:[.,]\d+)?/g, m;
    while ((m = re.exec(s))) { var x = parseFloat(m[0].replace(",", ".")); if (!isNaN(x)) out.push(x); }
    return out.slice(0, 8);
  }
  function near(a, b, tol) { return Math.abs(a - b) <= Math.max(tol || 0, 1e-9 * Math.max(1, Math.abs(b))); }

  /* Въпроси според предмета — без числа и без думи от отговора. */
  var SUBJ_NUM = {
    physics: ["Коя формула свързва дадените величини? Запиши я, преди да заместиш.",
      "Провери мерните единици: в едни и същи единици ли са всички величини, преди да смяташ?"],
    chemistry: ["Коя формула или кое правило от урока ползваш тук? Запиши го, преди да смяташ.",
      "Провери индексите във формулата: колко атома от всеки вид има?"],
    biology: ["Кое правило от урока описва това? Запиши го с думи, после с числа.",
      "Какво се случва на всяка стъпка: увеличава ли се, или намалява?"],
    geography: ["Коя формула или кое правило от урока ползваш? Запиши го, преди да смяташ.",
      "Какво е дадено и какво се търси? Помогни си с карта или скица."],
    history: ["Подреди събитията по време: кое е преди и кое след?",
      "Помисли за века: първи век е от 1 до 100 г., втори — от 101 до 200 г. Кой век съдържа тази година?"],
    bulgarian: ["Преброй още веднъж, бавно, като отбелязваш всяко нещо, което броиш.",
      "Прочети текста отново и потърси точно това, за което пита задачата."],
    nature: ["Какво е дадено и какво се търси? Запиши го първо с думи, после с числа.",
      "Провери мерните единици: еднакви ли са, преди да сравняваш или да смяташ?"]
  };
  var RECALL_Q = ["Това е въпрос за факт от урока. Какво помниш за него? Ако не помниш, виж подсказката.",
    "Прочети пак условието: какво точно се пита? Свържи го с урока."];
  var SIMPLE_Q = "Прочети пак условието: какво точно се пита? Преброй или пресметни още веднъж, бавно.";
  var SIMPLE_CLOSE = "Много близо си! Преброй или пресметни още веднъж, бавно.";
  /* Гимназиални теми по математика (и сродни): насочващ въпрос според вида на задачата. Никога не съдържа число. */
  var HS_MATH = [
    [/\b(sin|cos|tg|cotg|ctg)\b|синус|косинус|тангенс|котангенс/i, ["В коя четвърт е ъгълът? Какъв знак има функцията там?",
      "Спомни си стойностите за основните ъгли. Коя формула свързва дадените функции?"]],
    [/\blog|логаритъм|логаритм/i, ["Използвай определението: на каква степен трябва да повдигнеш основата, за да получиш числото?",
      "Кое свойство на логаритмите ти трябва тук — за произведение, частно или степен?"]],
    [/производн/i, ["Коя формула за производна важи тук? Приложи я стъпка по стъпка.", "Сложна функция ли е? Тогава кое е вътрешното и кое — външното?"]],
    [/прогреси/i, ["Аритметична или геометрична е прогресията? Коя формула за n-тия член или за сбора важи?"]],
    [/вероятност/i, ["Колко са всички възможни случаи и колко от тях са благоприятни?", "Събитията независими ли са? Тогава умножаваш, а при „или“ — събираш."]],
    [/вектор/i, ["Начертай векторите. Как се събират — по правилото на триъгълника или на успоредника?"]],
    // Доклад 8, т. 5: по-точни правила — произведение = 0, съкращаване, квадратно уравнение, корен, степен.
    [/\)\s*[.·×]?\s*\([^)]*\)\s*=\s*0|произведени[ея][^.?]*=\s*0/i, ["Произведението е нула, когато поне един множител е нула. Кога всеки множител става нула?"]],
    [/съкрат|несъкратим/i, ["Разложи числителя и знаменателя на множители. Кой множител е общ?", "Има ли формула за съкратено умножение, която разлага числителя?"]],
    [/квадратн[оа] уравнени|дискриминант/i, ["Колко е дискриминантата? Тя казва колко корена има уравнението.", "Провери формулата за корените: знака пред b и знаменателя."]],
    [/неравенств/i, ["Умножаваш или делиш на отрицателно число? Тогава знакът на неравенството се обръща."]],
    [/√|квадратен корен|корен квадратен|кубичен корен/i, ["Може ли изразът под корена да се представи като пълен квадрат?", "Кое правило за корените ползваш? Запиши го, преди да смяташ."]],
    [/степен|<sup>/i, ["Кое свойство на степените ползваш? Запиши го, преди да смяташ."]],
    [/уравнени|корен/i, ["Какво правиш и с двете страни на уравнението? Провери отговора, като го заместиш."]],
    [/функци/i, ["Замести стойността на аргумента във формулата на функцията. Провери скобите и знаците."]],
    [/(лице|обем|повърхнин)/i, ["Коя формула за лице или обем важи за тази фигура? Начертай я и отбележи дадените."]]
  ];
  function hsMathHint(P) {
    for (var i = 0; i < HS_MATH.length; i++) if (HS_MATH[i][0].test(P)) return HS_MATH[i][1];
    return null;
  }
  /* Литература (БЕЛ, особено 8–12 клас). */
  var LIT_RE = /автор|творб|произведени|стихотворени|роман|разказ|повест|поем|балад|геро[йия]|персонаж|жанр|литератур|лирическ|епос|епическ|драма|трагеди|комеди|мотив|символ/i;
  var LIT_Q = ["Какво точно се пита: автор, заглавие, герой, жанр или похват?",
    "Спомни си творбата: кой е героят и какво прави? Кой отговор пасва на нея?",
    "Свържи с урока: кой автор, кой период, каква тема?"];
  /* Истинска мерна единица (см, кг, м/с, °…), а не дума за брой („пъти“, „деца“). */
  var MEASURE_RE = /^(мм|см|дм|м|км|мг|г|кг|т|мл|л|дка|ха|с|сек|мин|ч|ден|дни|години|год\.|век|°c?|°|%|‰|€|евро|н|n|дж|j|кдж|kj|вт|w|квт|в|v|а|a|ом|па|pa|хц|hz|мол|mol|кал|ккал|кл|ом|ω|mm|cm|dm|m|km|mg|g|kg|t|ml|l|ha|s|ms|min|h|kwh|kw|mw|kj|mj|kpa|hpa|mn|kn|ma|mv|kv|kω|c|µc|µf|µm|nm|k|ev|mev|mhz|khz|db|kcal|cal|mgy|msv|mpc|wb)$/i;
  function isMeasure(u) {
    var t = plain(u).toLowerCase().replace(/\s+/g, "").replace(/[²³23]$/, "");
    return /\//.test(t) || /^кв\.|^куб\./.test(t) || MEASURE_RE.test(t);
  }
  /* Всички приети числа на задачата: answer може да е число, низ или масив ([500, 499]). */
  function numAnswers(ex) {
    return [].concat(ex && ex.answer != null ? ex.answer : []).map(function (x) { return typeof x === "number" ? x : parseNum(x); })
      .filter(function (x) { return typeof x === "number" && isFinite(x); });
  }
  /* Текст при нечислов отговор в числово поле (ядрото дава invalid: true). Не е опит и не издава отговора. */
  // T07-6: „(за дроб — със запетая или точка)“ само когато отговорът не е цяло число (в 1. клас дроби няма).
  function fracNote(ex) { var a = numAnswers(ex || {}); return a.length && a.every(function (x) { return Math.round(x) === x; }) ? "" : " (за дроб — със запетая или точка)"; }
  M.invalidNumberMessage = function (ex) {
    var unit = ex && ex.unit ? (isMeasure(ex.unit) ? " Мерната единица (" : " Думата („") + plain(ex.unit) + (isMeasure(ex.unit) ? ")" : "“)") + " е до полето — не е нужно да я пишеш." : "";
    return "Тук отговорът е число. Напиши го с цифри" + fracNote(ex) + "." + unit + " Това не се брои за опит.";
  };
  M.invalidAnswerNote = M.invalidNumberMessage;   // името, което търси ui.js
  var EXPR_Q = ["Провери реда на действията: първо скобите, после умножение и деление, накрая събиране и изваждане. Кое направи първо?",
    "Пресметни израза на части и запиши всеки междинен резултат. Къде може да е грешката — в действието или в знака?",
    "Провери знаците: минус по минус дава плюс, минус по плюс дава минус. Важи ли това на всяка стъпка?"];
  // Едно-единствено действие: „ред на действията“ и „на части“ не пасват (−9 · 9).
  var ONE_OP_Q = ["Пресметни действието още веднъж, бавно. После провери с обратното действие.", "Кое действие показва знакът между двете числа? Пресметни го още веднъж."];
  function opsCount(ex) { return (plain(ex.prompt).match(/[\d)²³⁴]\s*[+\-−–·*×:]\s*(?=[(\-−–\s]*\d)/g) || []).length; }
  // Съвет за знаците само когато в условието или в отговора има минус.
  function exprQ(ex) {
    if (opsCount(ex) < 2) return ONE_OP_Q;
    return exprSigns(ex);
  }
  function exprSigns(ex) {
    var P = plain(ex.prompt), mixed = /[·×:(]/.test(P) && /[+−–-]/.test(P); // „ред на действията“ само при различни действия или скоби
    var q = exprAll(ex); return mixed ? q : q.slice(1);
  }
  function exprAll(ex) { return /[−–-]\s*[\d(a-z]/i.test(plain(ex.prompt)) || numAnswers(ex).some(function (x) { return x < 0; }) ? EXPR_Q : EXPR_Q.slice(0, 2); }
  // Съвет за знака според задачата: температура, координати, умножение/деление или няколко стъпки.
  function signQ(ex) {
    var P = plain(ex.prompt).toLowerCase(), q = ["Помисли за знака: трябва ли резултатът да е положителен или отрицателен? Защо?"];
    if (numAnswers(ex).every(function (x) { return x > 0; }) && !/[−–-]\s*\d/.test(P)) return ["Може ли търсеното тук да е отрицателно число? Защо?"];
    if (/разлик|амплитуд|с колко/.test(P)) return ["Може ли разликата тук да е отрицателна? Коя стойност е по-голяма?"];
    if (ex.unit ? /°\s*c/i.test(plain(ex.unit)) : /температур|°c/.test(P)) return ["Над или под нулата е температурата? Как показваш това в отговора?"];
    if (/координат|абсцис|ординат/.test(P)) return ["От коя страна на нулата е точката по тази ос? Как показваш това в отговора?"];
    if (/[·×]|\d\)?\s*:\s*[(\-−–]*\d|умнож|раздел|произведен|частно/.test(P)) q.push("Провери знаците: колко отрицателни числа умножаваш или делиш? Какъв става знакът на резултата?");
    if (opsCount(ex) >= 2) q.push("Провери знака на всяка стъпка. Къде плюс може да е станал минус или обратно?");
    return q;
  }
  /* Аритметичен израз → { v, add, mul, eq, nodes }: стойност, само + ли е, само · ли е, стойностите на вътрешните действия, числата в него. */
  function evalExpr(s) {
    var k = 0, nodes = [], leaves = [], ops = "";
    function ws() { while (s.charAt(k) === " ") k++; }
    function atom() {
      ws();
      if (s.charAt(k) === "−") { k++; return -atom(); }
      if (s.charAt(k) === "(") { k++; var v = sum(); ws(); if (s.charAt(k) !== ")") throw 0; k++; return v; }
      var m = /^\d+(?:,\d+)?/.exec(s.slice(k)); if (!m) throw 0;
      k += m[0].length; var x = Number(m[0].replace(",", ".")); leaves.push(x); return x;
    }
    function chain(next, re) {
      var v = next();
      for (ws(); re.test(s.charAt(k)); ws()) { var o = s.charAt(k++), y = next(); ops += o; v = o === "·" ? v * y : o === ":" ? v / y : o === "+" ? v + y : v - y; nodes.push(v); }
      return v;
    }
    function prod() { return chain(atom, /[·:]/); }
    function sum() { return chain(prod, /[+−]/); }
    try { var v = sum(); ws(); if (k < s.length || !ops || !isFinite(v)) return null; return { v: v, ops: ops, nodes: nodes.slice(0, -1), leaves: leaves }; } catch (e) { return null; }
  }
  /* Вярна междинна стъпка ли е числото? „Да“ само ако подсказка или обяснение смята верния отговор през него:
     „(4 + 8 + 12) : 3 = 8“ → 24. Изречение, което говори за грешка („Честа грешка е 2 · 4 = 8“), не се брои. */
  function isMidStep(ex, u, tol) {
    var all = numAnswers(ex), given = numsInPrompt(ex.prompt), final = [], shown = [];
    var hit = function (list) { return list.some(function (x) { return near(x, u, tol); }); };
    if (hit(given)) return false;
    [].concat(ex.hints || [], ex.explanation || []).map(plain).join(" | ").replace(/\u00a0/g, " ").replace(/(\d) (?=\d{3}(?!\d))/g, "$1").replace(/[-–](?=\s*[\d(])/g, "−").replace(/(\d): /g, "$1. ") // „Сборът е 0: 8 + (−8)“ – двоеточие от текста; делението е с интервал отпред
      .replace(/(\d)\s*[a-zа-яµω€%°][a-zа-яµω°²³\/]{0,6}(?=\s*[·:+−=)])/gi, "$1").split(/[.;!?]\s+|\|/).forEach(function (s) {
        if (/греш|пропус|вместо|бърка|(^|\s)не\s/i.test(s)) return;
        var re = /([(\d−][\d,()·:+− ]*)=\s*(−?\d+(?:,\d+)?)?/g, m;
        while ((m = re.exec(s))) {
          var e = evalExpr(m[1].trim());
          if (m[2]) re.lastIndex = m.index + m[0].length - m[2].length; // „1 m = 100 cm“ не е сметка
          if (!e) continue;
          shown.push(e.v); shown = shown.concat(e.nodes);
          if (all.some(function (a) { return near(e.v, a, tol); })) final.push(e);
        }
        var q = /√\s*(\d+(?:,\d+)?)\s*=\s*(\d+(?:,\d+)?)/.exec(s);
        if (q && all.some(function (a) { return near(Number(q[2].replace(",", ".")), a, tol); })) final.push({ ops: "√", nodes: [], leaves: [Number(q[1].replace(",", "."))] });
      });
    return final.some(function (e) {
      var same = /^[+]+$/.test(e.ops) || (/^·+$/.test(e.ops) && e.leaves.every(function (x) { return x === e.leaves[0]; })); // сбор на части и степен
      return (!same && hit(e.nodes)) || (hit(e.leaves) && (e.ops === "√" || hit(shown)));
    });
  }
  /* Различни единици за една и съща величина в условието („2 m“, а отговорът е в cm)? Само тогава съветваме за превръщане. */
  var UNIT_SAME = { "мм": "mm", "см": "cm", "дм": "dm", "м": "m", "км": "km", "мг": "mg", "г": "g", "кг": "kg", "т": "t", "мл": "ml", "л": "l", "литра": "l", "с": "s", "сек": "s", "секунди": "s", "мин": "min", "минути": "min", "минута": "min",
    "ч": "h", "час": "h", "часа": "h", "дни": "ден", "дена": "ден", "вт": "w", "квт": "kw", "дж": "j", "кдж": "kj", "метра": "m", "километра": "km", "сантиметра": "cm" };
  var UNIT_GROUPS = ["mm cm dm m km", "mg g kg t", "ml l cl dl cm³ dm³ m³", "s min h ms ден", "w kw mw", "kwh wh j kj mj", "pa kpa mpa hpa bar", "a ma µa", "v kv mv", "cm² dm² m² km² ha mm² дка", "mol mmol"].map(function (g) { return g.split(" "); });
  function mixedUnits(ex) {
    var un = plain(ex.unit).toLowerCase().trim(), P = plain(String(ex.prompt).replace(/\d*Mg(?![a-zа-я])/g, " ").replace(/<sup>2<\/sup>/g, "²").replace(/<sup>3<\/sup>/g, "³")).toLowerCase();
    un = un.replace(/([a-zа-я])2$/, "$1²").replace(/([a-zа-я])3$/, "$1³");
    un = UNIT_SAME[un] || un;
    var g = UNIT_GROUPS.filter(function (x) { return x.indexOf(un) >= 0; })[0];
    return !!g && (P.match(/\d\s*([a-zа-яµ.]+[²³]?)(?![\/a-zа-я])/g) || []).some(function (x) { var w = x.replace(/^\d\s*/, "").replace(/\.$/, ""); w = UNIT_SAME[w] || w; return w !== un && g.indexOf(w) >= 0; });
  }
  function fromOps(nums, u, tol) {
    return nums.some(function (x, i) { return nums.some(function (y, j) { return i !== j && [x + y, x - y, x * y, y ? x / y : NaN].some(function (o) { return !isNaN(o) && near(o, u, tol); }); }); });
  }
  function numberHint(ex, ua, subj) {
    ua = String(ua == null ? "" : ua).replace(/^\s*\(\s*([-+−–]?[\d.,]+)\s*\)\s*$/, "$1");
    var u = parseNum(ua), tol = Number(ex.tolerance) || 0, all = numAnswers(ex);
    // сравняваме с най-близкия приет отговор
    var a = all.length ? all.reduce(function (b, x) { return isNaN(u) || Math.abs(x - u) >= Math.abs(b - u) ? b : x; }, all[0]) : NaN;
    var nearAny = function (v) { return all.some(function (x) { return near(v, x, tol); }); };
    var raw = String(ua == null ? "" : ua).trim();
    if (raw === "") return { kind: "empty", q: "Полето е празно. Какво число според теб е отговорът? Дори предположение помага." };
    if (isNaN(u)) return { kind: "format", q: "Напиши само число" + fracNote(ex) + ". Кое число описва отговора?" };
    if (isNaN(a)) return { kind: "number", q: "Провери сметката стъпка по стъпка. Коя стъпка е най-несигурна?" };
    if (/[a-zа-яё]/i.test(raw)) {
      var unitTxt = ex.unit ? " Мерната единица (" + plain(ex.unit) + ") вече е написана до полето." : "";
      if (nearAny(u)) return { kind: "letters", q: "Пиши само числото — без мерни единици и думи." + unitTxt };
      // правилната единица вече се приема от ядрото — съдим само по числото
      return numberHint(ex, String(u), subj);
    }
    if (a !== 0 && u !== 0 && nearAny(-u)) return { kind: "sign", q: pick(signQ(ex)) };
    var calcSubj = !subj || subj === "math" || subj === "physics" || subj === "chemistry" || subj === "nature";
    // T04-2: числов израз без неизвестно („(−15) : 3 − 1“) – съвети за реда на действията и знаците, не за „ключови думи“.
    var PX = plain(ex.prompt).toLowerCase();
    // Само при предмети със сметки: „2-5“ в полето „Страници“ или двоично 100 − 1 не са такъв израз.
    // Без други думи в условието: „отнасят се както 1 : 2“ и „6 – 9 ученици“ не са сметка.
    var isExpr = calcSubj && PX.length < 140 && /[\d)]\s*[+\-−–·*×:]\s*[(\-−–\s]*\d/.test(PX) && !/(^|[^a-zа-я])[a-z]([^a-z]|$)|=\s*\?/.test(PX) &&
      !/[а-я]{3,}/.test(PX.replace(/пресметн(и|ете)|сметни|изчисли|намери|стойността|израза?|колко (е|прави)|резултата?|устно|(по )?удобен|начин|десетична|дроб/g, " "));
    var nums = numsInPrompt(ex.prompt);
    if (nums.some(function (x) { return near(x, u, tol); }) && !nums.some(function (x) { return nearAny(x); }))
      // По история и при броене („колко пъти“, „колко от“) съвпадението е случайно: казваме подсказката на задачата.
      return subj === "history" || /колко (пъти|от)(?![а-я])/.test(PX) ? null
        : { kind: "copied", q: "Това число вече е в условието. Какво трябва да направиш с него, за да стигнеш до търсеното?" };
    if ((calcSubj || subj === "tech" || subj === "geography" || subj === "biology") && !nearAny(u) && isMidStep(ex, u, tol)) return { kind: "midstep", q: "Това е вярна междинна стъпка. Каква стъпка остава, за да стигнеш до търсеното?" };
    // Въпрос за факт („Колко национални парка има…?“): без числа в условието няма сметка — питаме за урока.
    if (!nums.length && subj !== "math") return { kind: "recall", q: pick(RECALL_Q) };
    if (calcSubj && a !== 0 && u !== 0 && (u > 0) === (a > 0)) {
      var r = Math.log(Math.abs(u / a)) / Math.LN10, k = Math.round(r);
      if (k !== 0 && Math.abs(r - k) < 0.02) {
        if (ex.unit && mixedUnits(ex) && isMeasure(ex.unit) && !/°|%|‰|век|год|ден|дни/i.test(plain(ex.unit))) return { kind: "unit", q: pick([
          "Отговорът е в „" + plain(ex.unit) + "“. Има ли нужда да преобразуваш мерни единици?",
          "Погледни мерната единица (" + plain(ex.unit) + "). На колко от по-малките единици отговаря една по-голяма?"]) };
        // Само при десетични дроби и когато числото не идва от сметка или от обяснението: 100 при c² = 6² + 8² не е грешка в запетаята.
        var dec = function (x) { return Math.round(x) !== x; };
        if ((dec(u) || dec(a) || nums.some(dec)) && !fromOps(nums, u, tol) && numsInPrompt([].concat(ex.hints || [], ex.explanation || []).join(" | ")).every(function (x) { return !near(x, u, tol); }))
          return { kind: "magnitude", q: "Провери мястото на десетичната запетая. Около колко трябва да е отговорът?" };
      }
    }
    // Алгебра (има латинска променлива): въпрос по вида на задачата, не „кое действие“ (доклад 8, т. 5).
    var P0 = plain(ex.prompt).toLowerCase();
    // T04-2: уравнение – проверка чрез заместване и пренасяне със смяна на знака.
    if (isEquation(P0, ex.prompt)) return { kind: "equation", q: pick([
      "Замести своя отговор на мястото на x. Двете страни равни ли са? Ако не са, коя е по-голяма?",
      "Събери неизвестните от едната страна, а числата – от другата. Смени ли знака на всяко пренесено число?",
      "Провери стъпката, в която делиш на коефициента пред x. Знакът му плюс ли е или минус?"]) };
    if (subj === "math" && /(^|[^a-z])[xyabn]([^a-z]|$)/.test(P0)) { var hq0 = hsMathHint(P0); if (hq0) return { kind: "math-topic", q: pick(hq0) }; }
    // избрано друго действие?
    if (subj !== "it") for (var i = 0; i < nums.length; i++) for (var j = 0; j < nums.length; j++) {
      if (i === j) continue;
      var x = nums[i], y = nums[j];
      var ops = [x + y, x - y, x * y, y !== 0 ? x / y : NaN];
      if (ops.some(function (o) { return !isNaN(o) && near(o, u, tol); }))
        return isExpr ? { kind: "order", q: pick(exprQ(ex)) } : { kind: "operation", q: "Изглежда си направил(а) действие с числата от условието. Кое действие наистина пасва — събиране, изваждане, умножение или деление? Подчертай ключовите думи." };
    }
    var rel = Math.abs(u - a) / Math.max(Math.abs(a), 1e-9);
    var P = plain(ex.prompt).toLowerCase();
    if (isExpr && subj !== "history") return { kind: "order", q: pick(exprQ(ex)) };
    var hsq = subj === "math" && rel > 0.05 ? hsMathHint(P) : null;
    if (hsq) return { kind: "math-topic", q: pick(hsq) };
    if (subj === "history" && nums.length >= 2 && /колко (години|века|столетия|дни|месеца)|продължил|траял/.test(P))
      return { kind: "duration", q: pick(["Коя година е по-ранна и коя по-късна? Как се смята колко време е минало между тях?",
        "Подреди двете дати по време. После помисли: с кое действие се намира разликата?"]) };
    if (subj === "history" && /век/.test(P) && a > 0 && a <= 21 && Math.round(a) === a) return { kind: "century", q: SUBJ_NUM.history[1] };
    var yearLike = subj === "history" && Math.round(a) === a && a >= 100 && a <= 2100;
    if (yearLike) return { kind: "year", q: pick(SUBJ_NUM.history.concat(["Спомни си от урока какво е станало точно тогава. Какво е било преди това?"])) };
    if (subj === "geography" && /мащаб/.test(P)) return { kind: "scale", q: "Провери мащаба: на колко на терена отговаря 1 cm на картата?" };
    if (SUBJ_NUM[subj] && rel > 0.05 && Math.abs(u - a) > 1) return { kind: "subject-number", q: pick(SUBJ_NUM[subj]) };
    var hasUnknown = !/римск/.test(P) && /(^|[^a-zа-я])[a-z]([^a-z]|$)|уравнени|неизвестн/.test(P);
    // М-28: без „последните две действия“ и „закръглена“ – задачата може да няма нито едно от тях.
    // Обикновено след „Много близо си!“ идва подсказката на самата задача (вж. feedback).
    // „Близо“: до 5 %, или с 1 встрани при цели числа от 3 нагоре; номер на фигура или изречение не е „близо“.
    var isLabel = /номер|поред|кое изречение|коя (фигура|картина|буква)/.test(P);
    if (!isLabel && (rel <= 0.05 || (Math.abs(u - a) <= 1 && Math.round(u) === u && Math.round(a) === a && Math.abs(a) >= 3))) return { kind: "close", q: hasUnknown
      ? (/<code>/.test(String(ex.prompt)) ? "Много близо си. Проследи програмата още веднъж, ред по ред." : "Разликата е малка. Направи проверка: ако заместиш отговора си в условието, излиза ли сметката?")
      : /закръгл|приблизително|с точност|≈/.test(P) ? "Много близо си. Провери как закръгли отговора." : "Много близо си. Прочети пак условието и провери още веднъж." };
    if (rel > 0.5) return { kind: "far", q: pick([
      "Направи груба оценка: приблизително колко трябва да е отговорът? Твоят по-голям или по-малък е от нея?",
      "Нека започнем отначало: какво е дадено и какво се търси?",
      "Какъв би бил разумен отговор? Твоят изглежда далеч от него — коя стъпка би могла да го отклони?"]) };
    return { kind: "number", q: pick([
      "Запиши сметката ред по ред. Коя стъпка не си сигурен(на), че е вярна?",
      "Провери отговора обратно: ако е вярен, какво би трябвало да се получи в условието?"]) };
  }

  var SUBJ_CHOICE = {
    math: ["Опитай всеки вариант: замести го в условието. Кой пасва?"],
    physics: ["Коя физична величина или кой закон е в основата на въпроса?", "Представи си опита от урока. Какво би се случило наистина?"],
    chemistry: ["Кое свойство или правило от урока решава въпроса?", "Провери означенията: главни и малки букви, индекси."],
    biology: ["Помисли за ролята: каква работа върши това в организма или в природата?", "Свържи с урока: в коя част или на кой етап става това?"],
    history: ["Свържи с времето: какво е станало преди и какво след това?", "Кой е участвал в това събитие и защо е важно?"],
    bulgarian: ["Кое правило от урока важи тук? Има ли изключение?", "Прочети откъса пак. Коя дума или изречение подкрепя отговора?"],
    geography: ["Представи си картата: къде се намира това?", "Какви са климатът, релефът или водите там? Кое от тях решава въпроса?"],
    nature: ["Свържи с наблюдение от урока или от живота: какво става наистина?", "Помисли за причината и следствието: кое води до кое?",
      "Живо или неживо, растение или животно? От коя група е това и какво я отличава?"]
  };
  function choiceHint(ex, ua, subj) {
    var idx = typeof ua === "number" ? ua : parseInt(ua, 10);
    var chosen = ex.choices && ex.choices[idx] != null ? plain(ex.choices[idx]) : null;
    var qs = [
      "Коя от другите възможности изключваш и защо?",
      "Прочети пак въпроса. Коя дума в него е най-важна?",
      "Опитай да отхвърлиш грешните отговори един по един. Кой остава?"
    ];
    if (chosen) qs.push("Ако „" + chosen + "“ беше верният отговор, какво още трябваше да е вярно? Вярно ли е?");
    if (chosen) qs.push("Какво те накара да избереш „" + chosen + "“? Има ли друг вариант, който пасва по-точно?");
    var P = plain(ex.prompt);
    if (subj === "bulgarian" && LIT_RE.test(P)) return { kind: "choice-lit", q: pick(LIT_Q.concat(qs.slice(0, 1))) };
    var hs = subj === "math" ? hsMathHint(P) : null;
    if (hs) return { kind: "choice-math", q: pick(hs.concat(qs.slice(0, 1))) };
    if (SUBJ_CHOICE[subj]) qs = qs.concat(SUBJ_CHOICE[subj]);
    return { kind: "choice", q: pick(qs) };
  }

  function multiHint(ex, ua) {
    var sel = Array.isArray(ua) ? ua.map(Number) : [];
    var ans = Array.isArray(ex.answer) ? ex.answer.map(Number) : [];
    var missing = ans.filter(function (x) { return sel.indexOf(x) < 0; }).length;
    var extra = sel.filter(function (x) { return ans.indexOf(x) < 0; }).length;
    if (!sel.length) return { kind: "multi-empty", q: "Тук може да има няколко верни отговора. Провери всеки поотделно: вярно ли е твърдението?" };
    if (extra && !missing) return { kind: "multi-extra", q: "Всеки избран вариант ли е наистина верен? Има поне един, който не пасва — кой?" };
    if (missing && !extra) return { kind: "multi-missing", q: "Добре започна. Има още верни отговори. Кой от останалите също пасва?" };
    return { kind: "multi", q: pick([
      "Провери вариантите един по един: „Вярно ли е това?“ — да или не.",
      "Може да има повече от един верен отговор. Кои варианти са сигурни и кои — съмнителни?"]) };
  }

  var CONCEPT_RE = /как се (нарич|казв|чет|запис)|(^|[\s„"(])(какво (е|са|наричаме)|кое е|коя е|кой е|кои са)(?=[\s?.,!:]|$)|термин|понятие|с кое действие/i;
  /* М-12: близка по букви дума често е друга дума („седем“ – „осем“), а не правописна грешка.
     Познатите думи са от уроците, обясненията и верните отговори в заредените предмети (без грешните избори). */
  var known = null, knownSig = "";
  function knownWords() {
    var C = (K.content && K.content.skills) || [], sig = C.length + ":" + C.filter(function (s) { return s && s.lesson; }).length;
    if (known && sig === knownSig) return known;
    known = {}; knownSig = sig;
    function add(t) { (plain(t).toLowerCase().match(/[а-я]{3,}/g) || []).forEach(function (w) { known[w] = 1; }); }
    C.forEach(function (s) {
      (s.lesson || []).forEach(function (b) { if (b && b.html) add(b.html); });
      (s.exercises || []).forEach(function (x) {
        add(x.explanation);
        if (x.type === "text") (Array.isArray(x.answer) ? x.answer : [x.answer]).forEach(add);
      });
    });
    return known;
  }
  function allKnown(u) { var w = u.match(/[а-я]+/g) || [], k = knownWords(); return w.length > 0 && w.every(function (x) { return x.length < 3 || k[x] === 1; }) && w.some(function (x) { return x.length >= 3; }); }

  function textHint(ex, ua, subj) {
    var u = normText(ua);
    var answers = (Array.isArray(ex.answer) ? ex.answer : [ex.answer]).map(normText);
    var numeric = answers.some(function (a) { return /\d/.test(a); });
    var P = plain(ex.prompt).toLowerCase();
    var isWords = /с думи/.test(P);
    var isConcept = !isWords && (CONCEPT_RE.test(P) || (subj === "math" && !numeric));
    if (!u) return { kind: "empty", q: isConcept ? "Полето е празно. Каква дума от урока описва това? Дори предположение помага."
      : isWords ? "Полето е празно. Как се казва числото на глас? Запиши го с букви."
      : subj === "math" || (numeric && !subj) ? "Полето е празно. Пресметни на чернова и запиши само резултата."
      : "Полето е празно. Какъв е отговорът според теб? Запиши го така, както иска задачата." };
    // Само главната буква е сбъркана („рила“ за „Рила“) – казваме точно това.
    var rawU = String(ua).trim().replace(/[.!]+$/, "");
    if ([].concat(ex.answer).some(function (a) { a = String(a); return a !== rawU && a.toLowerCase() === rawU.toLowerCase(); })) return { kind: "capital", q: "Думата е вярна. Провери главните и малките букви." };
    // Една буква не се чете „по срички“.
    if (/^[а-я]$/i.test(rawU) && answers.every(function (a) { return a.length === 1; })) return { kind: "letter", q: "Кажи думата бавно на глас. Кой звук чуваш на това място?" };
    var best0 = Infinity;
    answers.forEach(function (a) { best0 = Math.min(best0, lev(u, a)); });
    var near0 = best0 <= (Math.min.apply(null, answers.map(function (a) { return a.length; })) <= 4 ? 1 : 2);
    var other = near0 && allKnown(u);                        // истинска, но друга дума – не е правопис
    if (other) near0 = false;
    if (isWords) {
      if (near0) return { kind: "words-spelling", q: "Почти — провери как се пише всяка дума, буква по буква." };
      return { kind: "words", q: pick([
        "Кажи числото на глас. Как звучи? Запиши го точно така, с букви.",
        "Раздели числото на части: колко има от всеки вид (единици, десетици…)? Как се казва всяка част?"]) };
    }
    if (subj === "bulgarian" && LIT_RE.test(P) && !near0 && !numeric) return { kind: "text-lit", q: pick(LIT_Q) };
    if (isConcept) {
      if (near0 && !numeric) return { kind: "concept-spelling", q: "Много близо! Провери как се пише думата." };
      if (answers.some(function (a) { return u.length >= 3 && (a.indexOf(u) >= 0 || (a.length >= 3 && u.indexOf(a) >= 0)); }))
        return { kind: "concept-partial", q: "Част от отговора е вярна. Какво липсва или е в повече?" };
      return { kind: "concept", q: pick([
        "Спомни си определението от урока. Какво точно описва условието?",
        "Прочети пак урока: как се казва това в правилото или определението?",
        "Каква е ролята на това в задачата? С каква дума го назовава урокът?",
        "Опиши го първо с твои думи, после потърси точната дума в урока."]) };
    }
    if (subj === "math" || (numeric && !subj)) {
      // при сметки близкият запис е друга стойност, не „правописна грешка“
      if (numeric && /[a-zа-яё]{2,}/i.test(u) && !answers.some(function (a) { return /[a-zа-яё]{2,}/i.test(a); }))
        return { kind: "math-words", q: "Запиши само резултата — с числа и знаци, без думи." };
      if (/подреди/.test(P)) return { kind: "math-order", q: "Сравни числата две по две. Кое е най-малкото? Кое е следващото? Пиши ги със запетаи." };
      var allFrac = answers.every(function (a) { return a.indexOf("/") >= 0; });
      if (allFrac && u.indexOf("/") < 0)
        return { kind: "math-format", q: "Провери записа: дробта се пише с наклонена черта, без излишни думи." };
      if (answers.every(function (a) { return a.indexOf(":") >= 0; }) && u.indexOf(":") < 0)
        return { kind: "math-format", q: "Отношението се записва с двоеточие — в реда, в който го пита задачата." };
      var rawAns = (Array.isArray(ex.answer) ? ex.answer : [ex.answer]).map(function (a) { return String(a); });
      if (rawAns.every(function (a) { return /^\s*[\[(].*[;,].*[\])]\s*$/.test(a); }))
        return { kind: "math-interval", q: "Провери краищата на интервала: включени ли са (квадратна скоба) или не (кръгла)? И накъде сочи неравенството?" };
      if (rawAns.some(function (a) { return /√/.test(a); }) && u.indexOf("√") < 0 && !/sqrt|корен/.test(u))
        return { kind: "math-root", q: "Отговорът може да остане с корен. Опрости го: има ли пълен квадрат под знака?" };
      if (rawAns.some(function (a) { return /π|pi/i.test(a); }) && !/π|pi/i.test(u))
        return { kind: "math-pi", q: "Остави отговора с π — не го смятай приблизително." };
      if (/корени|решения|реши уравнението/.test(P) && rawAns.some(function (a) { return /[;,]/.test(a); }))
        return { kind: "math-roots", q: "Колко решения има уравнението? Провери дали си намерил(а) всички и дали всяко става при проверка." };
      var hsT = hsMathHint(P);
      if (hsT) return { kind: "math-topic", q: pick(hsT) };
      var qs = ["Пресметни на чернова стъпка по стъпка. Коя стъпка може да е объркана?",
        "Какво действие иска задачата? Подчертай ключовите думи в условието."];
      if (allFrac) qs.push("Съкратена ли е дробта докрай? Имат ли горното и долното число общ делител?");
      return { kind: "math-text", q: pick(qs) };
    }
    // T08-2: отговор-формула (H2SO4) – съвет за формулата, не „прочети по срички“.
    var rawF = (Array.isArray(ex.answer) ? ex.answer : [ex.answer]).map(function (a) { return String(a == null ? "" : a).trim(); });
    if (rawF.some(function (a) { return /[A-Z]/.test(a) && /\d/.test(a) && /^[A-Za-z0-9()\[\]₀-₉⁰-⁹⁺⁻+\-−=→·.\s]+$/.test(a); }) || /формула/.test(P))
      return { kind: "formula", q: pick([
        "Провери формулата: кои елементи участват и колко атома има от всеки (индексите)?",
        "Провери символите на елементите (главна и малка буква) и цифрите след тях.",
        "Каква е валентността на всеки елемент? Сходят ли се индексите с нея?"]) };
    var best = Infinity, bestAns = "";
    answers.forEach(function (a) { var dd = lev(u, a); if (dd < best) { best = dd; bestAns = a; } });
    var limit = bestAns.length <= 4 ? 1 : bestAns.length <= 8 ? 2 : 3;
    if (best <= limit && !numeric && !other && !allKnown(u)) return { kind: "spelling", q: pick([
      "Близо си. Прочети написаното буква по буква: това ли искаше да напишеш?",
      "Близо си. Прочети думата си бавно, по срички."]) };
    var uw = u.split(" ").length, aw = Math.max.apply(null, answers.map(function (a) { return a.split(" ").length; }));
    if (uw > aw + 2) return { kind: "too-long", q: "Отговорът тук е кратък — от една до три думи. Коя е ключовата дума?" };
    if (answers.some(function (a) { return a.indexOf(u) >= 0 || (a.length >= 3 && u.indexOf(a) >= 0); }))
      return { kind: "partial", q: "Част от отговора е вярна. Какво липсва или е в повече?" };
    if (subj === "physics" || subj === "chemistry" || subj === "biology" || subj === "nature") return { kind: "text-science", q: pick([
      "Кой научен термин от урока описва точно това?",
      subj === "chemistry" ? "Провери означението: главни и малки букви, индекси." : "Провери названието — точно ли е записано?",
      "Върни се към примера в урока. Коя дума отговаря на същия въпрос там?"]) };
    if (subj === "history") return { kind: "text-history", q: pick([
      "Какво точно се пита: име, място, година или събитие?",
      "Свържи с времето: какво е станало преди и какво след това? Кой е участвал?",
      "Върни се към урока. Кое име или място е свързано с това събитие?"]) };
    if (subj === "geography") return { kind: "text-geo", q: pick([
      "Представи си картата: къде се намира това? Какво има около него?",
      "Какво точно се пита: име на място, понятие или посока?",
      "Върни се към урока. Как е наречено това там?"]) };
    if (subj === "bulgarian" && LIT_RE.test(P)) return { kind: "text-lit", q: pick(LIT_Q) };
    if (subj === "bulgarian") return { kind: "text-bg", q: pick([
      "Кое правило от урока важи тук? Провери го дума по дума.",
      "Прочети думата или изречението на глас. Как звучи? Как се пише според правилото?",
      "Върни се към примера в урока. Какво е направено там?"]) };
    return { kind: "text", q: pick([
      "Препрочети условието. Кой термин от урока пасва тук?",
      "Върни се към примера в урока. Коя дума отговаря на същия въпрос там?"]) };
  }

  /* От кой предмет е задачата: поле в задачата, 4-ти аргумент (skillId или {skillId, subject}), или търсене по условието. */
  var promptIndex = null, promptIndexN = -1;
  function subjectOfExercise(ex, ctx) {
    var id = ex.skillId || ex._skillId || ex.skill || (ctx && (typeof ctx === "string" ? ctx : ctx.skillId)) || null;
    if (ex.subject) return ex.subject;
    if (ctx && typeof ctx === "object" && ctx.subject) return ctx.subject;
    if (id) { var sk = skillById(id); if (sk) return sk.subject; var m = String(id).match(/^([a-z]+)\./); if (m) return m[1]; }
    var all = (K.content && K.content.skills) || [];
    var pkey = all.length + ":" + (K.loader && K.loader.loadedCount ? K.loader.loadedCount() : 0);
    if (promptIndexN !== pkey) {
      promptIndex = {}; promptIndexN = pkey;
      all.forEach(function (sk) { (sk.exercises || []).forEach(function (e) { if (e && e.prompt) promptIndex[e.prompt] = sk.subject; }); });
    }
    if (ex.prompt && promptIndex[ex.prompt]) return promptIndex[ex.prompt];
    var subs = subjects();
    if (subs.length === 1) return subs[0].id;
    return null;
  }
  M._subjectOf = subjectOfExercise;

  /* ---------- предпазител: съобщението никога не съдържа верния отговор ---------- */
  function tokens(s) { return " " + normText(plain(s)).replace(/[^0-9a-zа-яёѝ]+/gi, " ").trim() + " "; }
  function expectedTexts(ex) {
    var out = [];
    if (ex.type === "text") out = (Array.isArray(ex.answer) ? ex.answer : [ex.answer]);
    else if (ex.type === "choice" && ex.choices) out = [ex.choices[ex.answer]];
    else if (ex.type === "multi" && ex.choices && Array.isArray(ex.answer)) out = ex.answer.map(function (i) { return ex.choices[i]; });
    else if (ex.type === "number") numAnswers(ex).forEach(function (n) { out.push(String(n), String(n).replace(".", ",")); });
    return out.filter(function (x) { return x != null; }).map(function (x) { return tokens(x).trim(); }).filter(function (x) { return x.length >= 1; });
  }
  var NUM_WORDS = { 0: "нула", 1: "един една едно", 2: "два две", 3: "три", 4: "четири", 5: "пет", 6: "шест", 7: "седем", 8: "осем", 9: "девет", 10: "десет", 12: "дванадесет дванайсет" };
  function leaks(msg, ex) {
    var m = tokens(msg);
    // Числото може да е издадено и с дума („Ду- значи две“) или като степен („32 = 2⁵“).
    if (ex.type === "number") {
      var raw = plain(msg), sup = (raw.match(/\d[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g) || []).map(function (x) { return x.slice(1).split("").map(function (c) { return "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c); }).join(""); });
      if (numAnswers(ex).some(function (n) { return (NUM_WORDS[n] && NUM_WORDS[n].split(" ").some(function (w) { return m.indexOf(" " + w + " ") >= 0; })) || (/=/.test(raw) && sup.indexOf(String(n)) >= 0); })) return true;
    }
    return expectedTexts(ex).some(function (t) { return m.indexOf(" " + t + " ") >= 0; });
  }
  M._leaks = leaks;
  // Съвети, които са за самата грешка на ученика (знак, единица, правопис…), а не общи за темата.
  var DIAGNOSTIC = {};
  ("midstep empty format letters sign order unit magnitude duration close wrong-unit multi-empty multi-extra multi-missing " +
   "capital words-spelling concept-spelling concept-partial math-words math-order math-format math-interval math-root math-pi spelling too-long partial")
    .split(" ").forEach(function (k) { DIAGNOSTIC[k] = 1; });
  var SAFE_GENERIC = ["Какво точно се пита в задачата? Опиши го с твои думи.", "Прочети условието отново. Какво е дадено и какво се търси?",
    "Върни се към урока и потърси правилото за този случай."];

  /* ---------- засичане на гадаене (много бързи грешни отговори) ---------- */
  var GUESS_FAST_MS = 4000, GUESS_STREAK = 3, GUESS_GAP_MS = 3 * 60000;
  function isBlank(ua) { return ua == null || ua === "" || ua === -1 || (Array.isArray(ua) && !ua.length) || (typeof ua === "string" && !ua.trim()); }
  function fastMs() { var e = E(); return (e && e.GUESS && +e.GUESS.fastMs) || GUESS_FAST_MS; }
  function isFastWrong(a) { return a && !a.correct && a.timeMs > 0 && a.timeMs < fastMs() && !isBlank(a.userAnswer); }
  /* Брой поредни бързи грешни отговори в края на сесията (празните „Не знам“ не се броят). */
  function trailingFastWrong(session) {
    var ans = (session && Array.isArray(session.answers)) ? session.answers : [], k = 0;
    for (var i = ans.length - 1; i >= 0; i--) { if (isFastWrong(ans[i])) k++; else if (!isBlank(ans[i] && ans[i].userAnswer) || (ans[i] && ans[i].correct)) break; }
    return k;
  }
  function guessingNow(session) {
    if (session && Array.isArray(session.answers)) {
      var e = E(), sig = null;
      if (e && typeof e.guessingSignal === "function") sig = safe(function () { return e.guessingSignal(session); }, null);
      var local = trailingFastWrong(session) >= ((E() && E().GUESS && +E().GUESS.streak) || GUESS_STREAK);
      if (sig && typeof sig === "object" && typeof sig.guessing === "boolean") return sig.guessing && trailingFastWrong(session) >= 2 || local;
      return local;
    }
    // Без сесия: дневник на първите опити, за които ui.js вика onWrongAnswer (празното „Не знам“ не стига дотук).
    // Верен отговор (събитие "progress") го нулира; бавна грешка прекъсва поредицата.
    var now = Date.now(), k = 0;
    for (var j = wrongLog.length - 1; j >= 0; j--) {
      if (!wrongLog[j].fast || now - wrongLog[j].t > 120000) break;
      k++;
    }
    return k >= GUESS_STREAK;
  }
  var wrongLog = [];
  /* Записва първия грешен опит: бърз ли е (по полето ms в историята на умението). */
  function logWrong(skillId) {
    var hs = skillId ? (state(skillId).history || []) : [], last = hs[hs.length - 1];
    var fresh = last && toMs(last.t) && Date.now() - toMs(last.t) < 10000;
    var ms = fresh ? +last.ms || 0 : 0;
    wrongLog.push({ t: Date.now(), fast: ms > 0 && ms < fastMs() });
    if (wrongLog.length > 10) wrongLog.shift();
  }
  var lastGuessTip = 0;
  var SLOW_TIPS = ["Изглежда бързаш. Няма закъде — забави и прочети условието пак.",
    "Няколко бързи отговора подред. Спри за малко и прочети задачата още веднъж, бавно.",
    "По-бавно е по-бързо: прочети условието пак и чак тогава отговори."];
  /* Мек съвет „забави“ или "". Най-много веднъж на 3 минути. */
  M.paceTip = function (session) {
    if (!safe(function () { return guessingNow(session); }, false)) return "";
    var now = Date.now(), d = loadData();
    if (now - Math.max(lastGuessTip, d.guess.last) < GUESS_GAP_MS) return "";
    lastGuessTip = now;
    var wk = weekKey();
    if (d.guess.week !== wk) { d.guess.week = wk; d.guess.count = 0; }
    d.guess.count++; d.guess.last = now; saveData(d);
    return SLOW_TIPS[d.guess.count % SLOW_TIPS.length];
  };

  /* ctx: skillId (низ) или {skillId, session, wrongUnit, confidence}; extra (5-и аргумент от ui.js): {confidence, session}. */
  // Общ съвет, който пасва на всяка задача от този вид.
  function neutralQ(ex, shown, n) {
    if (shown > 0 && n % 2) return ex.type === "number" ? "Прочети пак подсказките и направи всяка стъпка на чернова." : "Прочети пак подсказките. Кой отговор пасва на тях?";
    if (ex.type === "number") return /\d.*\d/.test(plain(ex.prompt)) ? "Запиши какво е дадено и какво се търси. После провери всяка стъпка." : "Прочети пак въпроса. Какво точно се търси?";
    return ex.type === "text" ? "Прочети пак въпроса. Какво точно се пита?" : "Прочети пак въпроса. После провери всеки отговор: пасва ли?";
  }
  M.onWrongAnswer = function (exercise, userAnswer, attemptNo, ctx, extra) {
    var ex = exercise || {}, n = Math.max(1, parseInt(attemptNo, 10) || 1), r;
    var o = {};
    [ctx, extra].forEach(function (x) { if (x && typeof x === "object") Object.keys(x).forEach(function (k) { if (o[k] == null) o[k] = x[k]; }); });
    if (typeof ctx === "string") o.skillId = ctx;
    var subj = safe(function () { return subjectOfExercise(ex, o.skillId ? o : null); }, null);
    var session = o.session && typeof o.session === "object" ? o.session : null;
    var conf = +o.confidence;
    var wrongUnit = !!o.wrongUnit, invalid = !!o.invalid;
    if (ex.type === "number" && E() && E().checkAnswer) {
      var chk = safe(function () { return E().checkAnswer(ex, userAnswer); }, null) || {};
      if (!wrongUnit) wrongUnit = !!chk.wrongUnit;
      if (!invalid) invalid = !!chk.invalid;
    }
    try {
      // Двоичен запис: „близо“ като десетично число нищо не значи.
      if (!invalid && /двоич/i.test(plain(ex.prompt)) && ex.type === "number" && numAnswers(ex).every(function (a) { return /^[01]+$/.test(String(a)); })) {
        if (/[2-9]/.test(String(userAnswer))) r = { kind: "format", q: "В двоичния запис има само цифрите 0 и 1." };
        else r = { kind: "binary", q: "Провери отдясно наляво: всяка цифра струва два пъти повече от предишната." };
      }
      else if (invalid) r = { kind: "invalid", q: M.invalidNumberMessage(ex) };
      else if (wrongUnit) r = ex.unit ? { kind: "wrong-unit", q: "Провери мерната единица — какво пита задачата?" }
        : { kind: "wrong-unit", q: "Тук отговорът е само число — без мерна единица и букви. Какво пита задачата?" };
      else if (ex.type === "number") r = numberHint(ex, userAnswer, subj);
      else if (ex.type === "choice") r = choiceHint(ex, userAnswer, subj);
      else if (ex.type === "multi") r = multiHint(ex, userAnswer);
      else if (ex.type === "text") r = textHint(ex, userAnswer, subj);
    } catch (e) { r = null; }
    // 1.–2. клас: кратък и прост въпрос вместо „дадено/търсено“ и порядъци.
    var skObj = o.skillId ? safe(function () { return skillById(o.skillId); }, null) : null;
    if (r && !invalid && skObj && +skObj.grade <= 2 && ex.type === "number" && ["empty", "format", "sign", "copied", "close", "letters", "wrong-unit"].indexOf(r.kind) < 0) r = { kind: "simple", q: SIMPLE_Q };
    // T03-4: „близо“ за 1.–2. клас – без „закръглена“ и „последните две действия“.
    // М-28: иначе казваме подсказката на самата задача, защото „близо“ не показва какво да се провери.
    if (r && r.kind === "close") {
      var near1 = ex.hints && ex.hints[Math.max(+o.hintsShown || 0, n - 1)];
      // „36 : (−4)“ → −8: знакът вече е верен, затова подсказка само за знака не помага.
      if (near1 && /знак/i.test(near1) && !/\d/.test(plain(near1)) && ex.hints[1] && near1 !== ex.hints[1]) near1 = ex.hints[1];
      if (near1 && !leaks(plain(near1), ex)) r = { kind: "close", q: "Много близо си! " + plain(near1), own: true, raw: "Много близо си! " + near1 };
      else if (skObj && +skObj.grade <= 2) r = { kind: "close", q: SIMPLE_CLOSE };
    }
    if (invalid && r) return { message: leaks(r.q, ex) ? "Тук отговорът е число. Напиши го с цифри. Това не се брои за опит." : r.q,
      kind: "invalid", suggestHint: false, guessing: false, subject: subj, invalid: true };
    // М-04: до 5. клас няма отрицателни числа, а до 4. клас – и десетична запетая.
    if (r && !invalid && skObj && ex.type === "number") {
      if (r.kind === "sign" && +skObj.grade <= 5 && !numAnswers(ex).some(function (x) { return x < 0; })) r = { kind: "sign", q: "Тук няма минус пред числото. Кое число търсим?" };
      else if ((r.kind === "order" && +skObj.grade <= 5) || ((r.kind === "magnitude" || r.kind === "unit") && +skObj.grade <= 4)) r = { kind: "young", q: SIMPLE_Q };
    }
    // Г-15: общият съвет по вид задача често не пасва. Тогава казваме следващата подсказка на самата задача.
    if (!invalid && (!r || !DIAGNOSTIC[r.kind])) {
      var from = Math.max(+o.hintsShown || 0, n - 1), own = ex.hints && ex.hints[from];
      if (own && leaks(plain(own), ex) && ex.hints[from + 1]) own = ex.hints[from + 1];   // първата издава отговора – опитваме следващата
      if (own && !leaks(plain(own), ex)) r = { kind: "own-hint", q: plain(own), raw: own };
      // Подсказката издава отговора: общ въпрос вместо догадка за действие, формула или тема.
      // 1.–2. клас: без „Ако „зима“ беше верният отговор, какво още трябваше да е вярно?“.
      else if (r && skObj && +skObj.grade <= 2 && ex.type !== "number") r = { kind: "simple", q: ex.type === "text" ? "Прочети пак въпроса, бавно. Какво точно се пита?" : "Прочети пак въпроса. После провери всеки отговор: пасва ли?" };
      // Подсказките свършиха или издават отговора: спокоен общ съвет, а не догадка по предмета (той често не пасва на задачата).
      else if (r && !((!skObj || +skObj.grade >= 7) && /^(math-topic|choice-math|equation|scale)$/.test(r.kind)) && !/-lit$|^(sign|order)$/.test(r.kind)) r = { kind: "neutral", q: neutralQ(ex, +o.hintsShown || 0, n) };
    }
    if (!r) r = { kind: "generic", q: SAFE_GENERIC[0] };
    if (leaks(r.q, ex)) {
      var alt = SAFE_GENERIC.filter(function (g) { return !leaks(g, ex); });
      r = { kind: "generic", q: alt[0] || "Прочети условието отново, бавно." };
    }
    var parts = [r.q];
    var hasHints = ex.hints && ex.hints.length;
    var more = hasHints && (+o.hintsShown || 0) < ex.hints.length;   // има ли още неотворена подсказка
    if (n >= 3 && (more || !hasHints)) parts.push(hasHints ? "Отвори подсказка — тя е стъпка, не изневяра. После опитай пак." : "Върни се за минута на урока и опитай пак.");
    else if (n === 2 && more && r.kind !== "own-hint" && !r.own) parts.push(+o.hintsShown ? "Ако искаш, виж още една подсказка." : "Ако искаш, виж подсказка.");
    if (n === 1 && !session) logWrong(o.skillId || ex.skillId || null);
    var slow = n === 1 ? M.paceTip(session) : "";
    if (slow) parts.unshift(slow);
    else if (n >= 2 || vary % 3 === 0) parts.push(GROWTH[(vary + n) % GROWTH.length]);
    // последна проверка на цялото съобщение: махаме всяко изречение, което съдържа отговора
    parts = parts.filter(function (x) { return !leaks(x, ex); });
    if (!parts.length) parts = [SAFE_GENERIC.filter(function (g) { return !leaks(g, ex); })[0] || "Прочети условието отново, бавно."];
    // html: същото съобщение, но подсказката пази степените и индексите си (3<sup>x</sup>); интерфейсът го чисти с inline()
    var html = r.raw && /<su[pb]>/i.test(r.raw) ? parts.map(function (x) { return x === r.q ? r.raw : escapeHtml(x); }).join(" ") : "";
    return { message: parts.join(" "), html: html, kind: r.kind, hint: r.kind === "own-hint" || r.own ? (ex.hints || []).map(plain).indexOf(plain(r.raw || r.q).replace(/^Много близо си! /, "")) : -1, suggestHint: n >= 2 && !!hasHints, guessing: !!slow, subject: subj };
  };

  /* Календарни дни до деня t: вечер „след 3 дни“ пак е 3, а не 2 (М-09). */
  function daysTill(t) { var a = new Date(t), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); return Math.max(1, Math.round((a - b) / DAY)); }
  M._daysTill = daysTill;
  /* ========== 4. Поздравление ========== */
  /* Истинско качване = ново ниво поне „Запознат“, което носи точки. „Опитано“ след грешка не е успех. */
  function realUp(c) {
    return c && c.newLevel > c.oldLevel && c.newLevel >= 2 && c.pointsDelta !== 0 && !c.attemptedOnly;
  }
  function countHinted(result, session) {
    if (result && typeof result.hinted === "number") return result.hinted;
    if (result && typeof result.usedHints === "number") return result.usedHints;
    var ans = (session && session.answers) || (result && result.answers) || [];
    return Array.isArray(ans) ? ans.filter(function (a) { return a && a.usedHint && a.correct; }).length : 0;
  }
  function listTitles(arr, max) {
    var t = arr.slice(0, max).map(function (c) { return "„" + skillTitle(c.skillId) + "“"; }).join(", ");
    return arr.length > max ? t + " и още " + (arr.length - max) : t;
  }
  function attemptedOf(result) {
    var a = result && Array.isArray(result.attempted) ? result.attempted : [];
    var ch = result && Array.isArray(result.changes) ? result.changes.filter(function (c) { return c && c.attemptedOnly; }).map(function (c) { return c.skillId; }) : [];
    return a.concat(ch.filter(function (x) { return a.indexOf(x) < 0; }));
  }
  function attemptedLine(n) {
    return n === 1 ? "1 ново умение вече е „Опитано“ — видя го за първи път." : n + " нови умения вече са „Опитано“ — видя ги за първи път.";
  }
  /* Текст за празния списък „Промени в нивата“ (нисък бъг 3). */
  // Г-20: упражнение без грешка, но с отговори, които ученикът вече е видял – казваме какво наистина вдига нивото.
  function rememberedNote(r) {
    return (r.seen ? "Вече видя верния отговор на " + (r.seen === 1 ? "една от тези задачи" : r.seen + " от тези задачи") : "Тези задачи вече си ги решавал(а)") +
      ", затова те още не доказват „" + levelName(3) + "“. Мини теста на раздела" + (r.days ? " или опитай пак след " + plural(r.days, "ден", "дни") : " или опитай пак друг път") + ".";
  }
  M.levelChangesNote = function (result) {
    if (result && result.remembered) return "Нивото остава „" + levelName(state(result.remembered.skillId).level | 0) + "“.";
    var n = attemptedOf(result).length;
    if (n) return "Нивата не се качиха. " + attemptedLine(n) + " „Опитано“ не е оценка — само показва, че си започнал(а).";
    var tot = result && +result.total || 0, ok = result && +result.correct || 0;
    if (tot && ok === tot) return "Всичко е вярно! Нивото се вдига постепенно – върни се към умението след няколко дни.";
    return "Този път нивата не се промениха. Всеки нов опит помага.";
  };
  var OLD_NOTE = "Този път нивата не се промениха.";
  /* Временно: докато Интерфейс не ползва levelChangesNote, поправяме стария ред в екрана с резултата. */
  function patchOldNote(result) {
    if (typeof document === "undefined" || !attemptedOf(result).length) return;
    var ps = document.querySelectorAll("#app p.muted");
    for (var i = 0; i < ps.length; i++) {
      if (ps[i].textContent.indexOf(OLD_NOTE) === 0 && !ps[i].closest(".mn-wrap")) { ps[i].textContent = M.levelChangesNote(result); break; }
    }
  }
  /* Брой отговори „сигурен съм“, които са грешни, и обратното. */
  function confidenceStats(session) {
    var ans = (session && Array.isArray(session.answers)) ? session.answers : [], o = { sureWrong: 0, unsureRight: 0, n: 0 };
    ans.forEach(function (a) {
      var c = a && (a.confidence != null ? a.confidence : a.conf);
      if (c !== 1 && c !== 2 && c !== 3) return;
      o.n++;
      if (c === 3 && !a.correct) o.sureWrong++;
      if (c === 1 && a.correct) o.unsureRight++;
    });
    return o;
  }
  function fastWrongTotal(session) {
    var ans = (session && Array.isArray(session.answers)) ? session.answers : [];
    return ans.filter(isFastWrong).length;
  }
  /* Най-ниското и най-високото текущо ниво на уменията в сесията. */
  function sessionLevels(result, session) {
    var ids = {};
    if (session && session.skillId) ids[session.skillId] = 1;
    ((session && session.items) || []).forEach(function (it) { if (it && it.skillId) ids[it.skillId] = 1; });
    ((session && session.answers) || []).forEach(function (a) { if (a && a.skillId) ids[a.skillId] = 1; });
    var list = Object.keys(ids), lv = list.map(curLevel);
    return { n: list.length, min: lv.length ? Math.min.apply(null, lv) : 0, max: lv.length ? Math.max.apply(null, lv) : 0 };
  }
  /* Тест за ниво: колко умения доказа и колко се отвориха — конкретно и без преувеличение.
     Ядро: result.placement = {tested, raised:[{skillId, oldLevel, newLevel}], inferred:[…], failed:[id]}; result.unlocked = [id] (новоотворени за учене). */
  function placementParts(result) {
    var pl = result.placement && typeof result.placement === "object" ? result.placement : null;
    var changes = Array.isArray(result.changes) ? result.changes : [];
    var raised = [], inferred = [], seen = {};
    function add(arr, x) { var id = idOf(x); if (id && !seen[id]) { seen[id] = 1; arr.push({ skillId: id }); } }
    if (pl) {
      (Array.isArray(pl.raised) ? pl.raised : []).forEach(function (x) { add(raised, x); });
      (Array.isArray(pl.inferred) ? pl.inferred : []).forEach(function (x) { add(inferred, x); });
    } else {
      changes.forEach(function (c) {
        if (!c || !(c.newLevel > c.oldLevel) || c.attemptedOnly) return;
        if (c.inferred) add(inferred, c); else if (c.newLevel >= 3) add(raised, c); else if (c.newLevel >= 2) add(inferred, c);
      });
    }
    var opened = (Array.isArray(result.unlocked) ? result.unlocked : []).map(idOf).filter(function (id) { return id && !seen[id]; });
    return { raised: raised, inferred: inferred, opened: opened, tested: pl && Array.isArray(pl.tested) ? pl.tested.length : null };
  }
  function placementMessage(result) {
    var correct = result.correct || 0, total = result.total || 0, parts = [];
    var P = placementParts(result), n = P.raised.length + P.inferred.length;
    if (total) parts.push(correct + " от " + total + " верни.");
    if (!n) {
      parts.push("Този път не доказа нови умения. Нищо не губиш — грешките в теста не свалят нивото.");
      parts.push("Започни от първото умение по пътя. Урокът и задачите ще ти покажат какво да наваксаш.");
      return parts.join(" ");
    }
    // Думите: „доказа“ = мина теста; „отвориха се“ = нови умения, които вече може да учи.
    if (P.raised.length) parts.push(P.raised.length === 1 ? "Доказа „" + skillTitle(P.raised[0].skillId) + "“ — то е на ниво „Владее“."
      : "Доказа " + P.raised.length + " умения — те са на ниво „Владее“, например " + listTitles(P.raised, 2) + ".");
    if (P.inferred.length) parts.push(P.inferred.length === 1 ? (P.raised.length ? "Още 1 умение отдолу е „Запознат“" : "1 умение отдолу е „Запознат“") + ", защото го ползваш в доказаните."
      : (P.raised.length ? "Още " : "") + P.inferred.length + " умения отдолу са „Запознат“, защото ги ползваш в доказаните.");
    if (P.opened.length) parts.push(P.opened.length === 1 ? "Отвори се 1 ново умение за учене." : "Отвориха се " + P.opened.length + " нови умения за учене.");
    if (correct < total) parts.push("Грешките в теста не свалят нивото.");
    if (P.raised.length) parts.push("Доказаните умения ще влязат в препитванията, за да не се забравят.");
    return parts.join(" ");
  }
  /* Препитване: колко остават доказани, кога е следващото, кои загубиха ниво. */
  function retestMessage(result, session) {
    var correct = result.correct || 0, total = result.total || 0, parts = [];
    var changes = Array.isArray(result.changes) ? result.changes : [];
    var downs = retestDowns(result);
    var downIds = {}; downs.forEach(function (c) { downIds[c.skillId] = 1; });
    if (result.retest && Array.isArray(result.retest.passed)) result.retest.passed.forEach(function (x) { var id = idOf(x); if (id && !downIds[id]) changes = changes.concat([{ skillId: id }]); });
    var ids = {};
    ((session && session.items) || []).forEach(function (it) { if (it && it.skillId) ids[it.skillId] = 1; });
    changes.forEach(function (c) { if (c && c.skillId) ids[c.skillId] = 1; });
    var kept = Object.keys(ids).filter(function (id) { return !downIds[id] && curLevel(id) >= 3; });
    var isReview = String((session && session.kind) || result.kind || "") === "review";
    if (total) parts.push((isReview ? "Преговор: " : "Препитване: ") + correct + " от " + total + " верни.");
    if (kept.length) {
      parts.push(plural(kept.length, "умение остава доказано", "умения остават доказани") + ".");
      var nx = null;
      kept.forEach(function (id) { var t = toMs(state(id).nextRetest); if (t != null && t > Date.now() && (nx == null || t < nx)) nx = t; });
      if (nx != null) parts.push("Следващото препитване за " + (kept.length === 1 ? "него" : "тях") + " е " + inDaysText(nx) + ".");
    }
    if (downs.length) {
      if (downs.length === 1) parts.push("„" + skillTitle(downs[0].skillId) + "“ загуби ниво (" + levelName(downs[0].oldLevel) + " → " + levelName(downs[0].newLevel) + "). Един преговор и си обратно.");
      else parts.push(plural(downs.length, "умение загуби", "умения загубиха") + " ниво: " + listTitles(downs, 2) + ". Един преговор за всяко и си обратно.");
    } else if (total && correct === total) parts.push("Нищо не е забравено.");
    return parts.join(" ");
  }
  M.celebrate = function (result, session) {
    result = result || {};
    safe(function () { M.recordSession(result, session); });
    var skind = sessionKind(result, session);
    if (skind === "placement") return placementMessage(result, session);
    if (skind === "retest") return retestMessage(result, session);
    var correct = result.correct || 0, total = result.total || 0;
    var changes = Array.isArray(result.changes) ? result.changes : [];
    var ups = changes.filter(realUp);
    var downs = changes.filter(function (c) { return c.newLevel < c.oldLevel; });
    var hinted = countHinted(result, session);
    var attempted = attemptedOf(result);
    var fw = fastWrongTotal(session), answered = session && session.answers ? session.answers.length : total;
    var slowLine = fw >= GUESS_STREAK && fw >= 0.3 * Math.max(1, answered)
      ? "Някои отговори бяха много бързи. Следващия път забави и прочети условието пак — така ще научиш повече." : "";
    var cs = confidenceStats(session);
    var parts = [];
    try { patchOldNote(result); } catch (e) { /* екранът не е наш — пропускаме */ }
    if (total) parts.push(correct + " от " + total + " верни.");

    if (total && correct === 0) {
      // 0% — насърчение и конкретна следваща стъпка, без празнуване и без „преговор“
      var sid = (session && session.skillId) || result.skillId || (changes.length === 1 ? changes[0].skillId : null);
      parts.push("Този път не се получи — това е нормално в началото на нещо ново.");
      if (attempted.length > 1) parts.push(attemptedLine(attempted.length));
      if (slowLine) parts.push(slowLine);
      // Г-05: темата идва от екрана (най-много 2 класа назад). Без екран – от ядрото, но пак не по-далеч.
      var ng = result.nearGap, gp = ng ? ng.id : sid ? safe(function () { var e = E(); return e && e.gapFor ? e.gapFor(sid) : null; }, null) : null;
      var gs0 = !ng && gp ? skillById(gp) : null, ss0 = skillById(sid);
      if (gs0 && ss0 && +gs0.grade < +ss0.grade - 2) { gp = null; ng = { test: true }; }
      if (!gp && ng && ng.test) { parts.push("Може да ти липсва нещо от по-долните класове. Направи теста за ниво – той ще покаже откъде да започнеш."); return parts.join(" "); }
      if (gp) { parts.push("Първо ти трябва „" + skillTitle(gp) + "“. Започни от него – бутонът е по-долу."); return parts.join(" "); }
      parts.push(sid ? "Следваща стъпка: прочети урока „" + skillTitle(sid) + "“, разгледай примера и опитай пак. Подсказките ще ти помогнат да разбереш."
        : "Следваща стъпка: в „Моят напредък“ избери едно умение от „Нужда от внимание“, прочети урока му и го упражни с подсказките.");
      return parts.join(" ");
    }

    var mastered = ups.filter(function (c) { return c.newLevel === 4; });
    if (mastered.length) {
      parts.push(mastered.length === 1 ? "„" + skillTitle(mastered[0].skillId) + "“ е усвоено — най-високото ниво."
        : "Усвои " + mastered.length + " умения: " + listTitles(mastered, 3) + ".");
    }
    var other = ups.filter(function (c) { return c.newLevel !== 4; });
    if (other.length === 1) parts.push("„" + skillTitle(other[0].skillId) + "“ вече е на ниво „" + levelName(other[0].newLevel) + "“.");
    else if (other.length > 1) parts.push((mastered.length ? "Още " : "") + other.length + " умения качиха ниво.");
    if (downs.length === 1) parts.push("„" + skillTitle(downs[0].skillId) + "“ слезе до „" + levelName(downs[0].newLevel) + "“ — кратък преговор ще го върне.");
    else if (downs.length > 1) parts.push(downs.length + " умения слязоха с ниво: " + listTitles(downs, 3) + ". Кратък преговор ще ги върне.");
    if (attempted.length && (session && session.kind !== "practice")) parts.push(attemptedLine(attempted.length));
    if (hinted > 0) parts.push((hinted === 1 ? "1 задача е решена с подсказка — за нивото тя се брои като грешна."
      : hinted + " задачи са решени с подсказка — за нивото те се броят като грешни.") + " Следващия път опитай първо без подсказка.");
    var pts = typeof result.points === "number" ? result.points : ups.reduce(function (a, c) { return a + (c.pointsDelta || 0); }, 0);
    if (ups.length) {
      var st = state(ups[0].skillId), nr = toMs(st.nextReview);
      if (nr && nr > Date.now()) { var days = daysTill(nr); parts.push("Ще ти напомним за преговор след " + plural(days, "ден", "дни") + "."); }
    } else if (!downs.length) {
      var sc = total ? correct / total : 0;
      var lv = sessionLevels(result, session);
      if (total && sc === 1 && !hinted && lv.min >= 4) parts.push(lv.n === 1 ? "Без нито една грешка. Умението вече е „Усвоено“ — редовният преговор ще го пази."
        : "Без нито една грешка. Уменията вече са „Усвоено“ — редовният преговор ще ги пази.");
      else if (total && sc === 1 && !hinted && lv.min >= 3) parts.push("Без нито една грешка. Следващата стъпка: тест на раздела, за да стигнеш до „Усвоено“.");
      else if (total && sc === 1 && !hinted) parts.push("Без нито една грешка." + (result.remembered ? " " + rememberedNote(result.remembered) : ""));
      else if (total && sc === 1) parts.push("Всички са верни — опитай още веднъж без подсказки, за да качиш нивото.");
      else if (sc >= 0.7) parts.push("Още малко до следващото ниво — нужни са всички верни без подсказка в едно упражнение.");
      else if (total) parts.push("Нивото още не се качи. Прегледай урока и опитай отново след кратка почивка — така се учи по-добре.");
    }
    if (cs.sureWrong) parts.push(cs.sureWrong === 1 ? "При 1 задача избра „Знам го“, но сгреши. Разгледай я пак – такива грешки учат най-много."
      : "При " + cs.sureWrong + " задачи избра „Знам го“, но сгреши. Разгледай ги пак – такива грешки учат най-много.");
    else if (cs.unsureRight >= 2) parts.push("Позна " + cs.unsureRight + " задачи, за които избра „Предполагам“. Знаеш повече, отколкото мислиш.");
    if (slowLine) parts.push(slowLine);
    return parts.join(" ") || "Сесията приключи.";
  };

  /* ========== Увереност преди отговор (по желание на ученика) ========== */
  /* Настройката е на Интерфейс: engine.storage "ui" → {askConfidence:false}, ако ученикът е скрил въпроса. По подразбиране е включена. */
  function uiPrefs() {
    var e = E(), v = e && e.storage ? safe(function () { return e.storage.get("ui"); }, null) : null;
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  }
  M.wantsConfidence = function () { return uiPrefs().askConfidence !== false; };
  M.setWantsConfidence = function (on) {
    var e = E(); if (!e || !e.storage) return M.wantsConfidence();
    var v = uiPrefs(), out = {};
    Object.keys(v).forEach(function (k) { out[k] = v[k]; });
    out.askConfidence = !!on;
    safe(function () { e.storage.set("ui", out); });
    return M.wantsConfidence();
  };
  /* Кратък текст след отговора (или ""), ако увереността не съвпада с резултата. */
  M.confidenceFeedback = function (conf, correct) {
    conf = +conf;
    if (conf === 3 && !correct) return "Избра „Знам го“, но не е вярно. Разгледай решението – такива изненади се помнят най-добре.";
    if (conf === 1 && correct) return "Позна, макар че избра „Предполагам“. Знаеш повече, отколкото мислиш.";
    if (conf === 3 && correct) return "„Знам го“ и вярно – добре усещаш какво знаеш.";
    return "";
  };

  /* ========== 5. За учители и ментори (ДЕМО) ========== */
  var FIRST = ["Александър", "Мария", "Георги", "Виктория", "Николай", "Елена", "Иван", "Габриела", "Димитър", "Ния", "Мартин", "Рая",
    "Калоян", "Божидара", "Стефан", "Йоана", "Теодор", "Сияна", "Валентин", "Деница", "Кристиян", "Ива", "Борис", "Анелия"];
  var LASTI = ["П.", "Д.", "К.", "С.", "Т.", "Г.", "М.", "Н.", "В.", "Й.", "Л.", "Х."];
  function hashStr(s) { var x = 2166136261; for (var i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619); } return x >>> 0; }
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }

  /* Детерминистичен демо клас за даден предмет и списък умения. */
  M.demoClass = function (subjectId, skills) {
    var n = skills.length, out = [];
    // всеки предмет е малко по-лесен или по-труден за класа
    var shift = (rngFrom(hashStr("koren-subj-" + String(subjectId).split("|")[0]))() - 0.5) * 0.4;
    for (var i = 0; i < 24; i++) {
      var name = FIRST[i] + " " + LASTI[(i * 5) % LASTI.length];
      var base = rngFrom(hashStr("koren-demo-" + name));
      var ability = 0.15 + base() * 0.8, engage = base(), guessy = base() < 0.13;
      var r = rngFrom(hashStr("koren-demo-" + name + "-" + subjectId));
      ability = clamp(ability + shift + (r() - 0.5) * 0.2, 0.05, 0.98);
      var lastActive = engage > 0.15 ? Math.floor((1 - engage) * 5 * r()) : 7 + Math.floor(r() * 14);
      // докъде е стигнал(а) в курса (0..1) и колко здраво е наученото зад тази граница
      var frontier = clamp(0.15 + ability * 0.45 + engage * 0.25 + (r() - 0.5) * 0.15, 0.08, 1);
      var cells = [], att = 0, cor = 0, overdue = 0;
      for (var j = 0; j < n; j++) {
        var d = n > 1 ? j / (n - 1) : 0;
        var lvl = 0, a = 0, c = 0, od = false;
        if (d <= frontier) {
          var s = ability * 0.7 + (frontier - d) * 1.6 + (r() - 0.5) * 0.5;
          lvl = s < 0.35 ? 1 : s < 0.65 ? 2 : s < 0.95 ? 3 : 4;
          a = 4 + Math.floor(r() * 14);
          var accS = clamp(0.35 + lvl * 0.14 + (ability - 0.5) * 0.25 + (r() - 0.5) * 0.3, 0.1, 1);
          c = Math.round(a * accS);
          od = lvl >= 2 && d < frontier - 0.1 && r() < (1 - engage) * 0.2;
        }
        if (od) overdue++;
        att += a; cor += c;
        cells.push({ level: lvl, attempts: a, correct: c, overdue: od });
      }
      out.push({ name: name, cells: cells, attempts: att, correct: cor, accuracy: att ? cor / att : 0, lastActive: lastActive, overdue: overdue, guessy: guessy && att > 0, demo: true });
    }
    return out;
  };

  /* ---------- Р1-В4: истински клас от файлове с напредък ----------
     Учителят внася файловете „Изтегли напредъка“ на учениците. Те се четат само в този браузър и се пазят
     само в паметта на страницата (без localStorage и без мрежа): при презареждане изчезват.
     Нива без нито една решена задача (unbacked, както в checkProgressFile) се отбелязват. */
  var roster = [];
  var ROSTER_MAX = 60, FILE_MAX = 5 * 1024 * 1024, ROSTER_SKILLS_MAX = 6000;
  function num0(v) { v = +v; return isFinite(v) && v >= 0 ? v : 0; }
  // Уравнение е само ако се търси x: „Реши…“, „Намери x“, „корените на…“ или само равенство с x. „y = −cos 3x“ и „при x = 5“ не са.
  function isEquation(p, raw) {
    if (/<sup>|[²³⁴ˣ√|]|систем|(^|[^a-z])y([^a-z]|$)|log|sin|cos|tg|\/\s*\(?\s*\d*x|x\s*\(|\)\s*·?\s*\(/i.test(String(raw || p))) return false; // съветите са само за линейни уравнения
    if (!/=/.test(p) || !/(^|[^a-z])\d*x([^a-z]|$)/.test(p)) return false;
    if (/f\s*\(|графика|функци|(^|[^a-z])y\s*=/.test(p) && !/уравнени|реши/.test(p)) return false;
    if (/колко[^.]{0,30}(корен|решени)|сбор[аъ]?т?\s+на|произведени|умножиш|губим|дискриминант/.test(p)) return false;   // пита за брой или сбор, не за x
    var q = p.replace(/при\s+x\s*=\s*[-−–]?[\d.,\/]+/g, " ");
    if (!/=/.test(q)) return false;
    return /уравнени|(^|[^а-я])реши|корен|(намери|колко е|на колко е равно|стойност(та)? на)\s+(неизвестното\s+)?x([^a-z²³(]|$)/.test(q) || !/[а-я]{4,}/.test(q);
  }
  M._isEquation = isEquation;
  function cleanStudentName(n, i) {
    n = String(n == null ? "" : n).replace(/\.json$/i, "").replace(/\s*\(\d+\)$/, "")
      .replace(/^koren-napredak-?/i, "").replace(/-?\d{4}-\d{2}-\d{2}$/, "").replace(/[\u0000-\u001f<>"'`\\]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
    // „И.П.“ отива в името на файла като „I.P“ – връщаме го на кирилица.
    if (/^[A-Z][a-z]{0,2}(\.[A-Z][a-z]{0,2})+\.?$/.test(n)) {
      var back = {}; Object.keys(TRANSLIT).forEach(function (c) { if (!back[TRANSLIT[c]]) back[TRANSLIT[c]] = c.toUpperCase(); });
      n = n.replace(/\.$/, "").split(".").map(function (x) { return back[x.toLowerCase()] || x; }).join(".") + ".";
    }
    return n || "Ученик " + (i + 1);
  }
  // parseStudentFile(text|obj, name) → {ok:true, student} | {ok:false, reason}
  M.parseStudentFile = function (text, name) {
    var e = E();
    var obj = typeof text === "string" ? safe(function () { return JSON.parse(text); }, null) : text;
    var chk = e && typeof e.checkProgressFile === "function" ? safe(function () { return e.checkProgressFile(obj); }, null) : null;
    if (!chk || !chk.ok) return { ok: false, reason: (chk && chk.reason) || "Това не е файл с напредък от „Корен“." };
    var skills = {}, unbacked = 0, lastAt = 0, fast = 0, timed = 0;
    Object.keys(obj.skills).slice(0, ROSTER_SKILLS_MAX).forEach(function (id) {
      var x = obj.skills[id];
      var lv = Math.max(0, Math.min(4, Math.floor(num0(x.level))));
      var att = Math.floor(num0(x.attempts)), cor = Math.min(att, Math.floor(num0(x.correct)));
      if (lv === 0 && att > 0) lv = 1; // У-19: недовършено упражнение – има отговори, значи е „Опитано“
      var lp = typeof x.lastPracticed === "number" && isFinite(x.lastPracticed) ? x.lastPracticed : null;
      var nr = typeof x.nextReview === "number" && isFinite(x.nextReview) ? x.nextReview : null;
      var inf = x.inferred === true;
      var unb = e && typeof e.isUnbacked === "function" ? !!safe(function () { return e.isUnbacked(x); }, false) : lv >= 2 && !(att > 0) && !inf;
      if (unb) unbacked++;
      if (lp && lp > lastAt) lastAt = lp;
      var dk = 0;
      (Array.isArray(x.history) ? x.history.slice(-50) : []).forEach(function (hh) {
        if (hh && hh.dk === 1 && hh.correct === false) dk++;
        if (!hh || typeof hh !== "object" || !(+hh.ms > 0)) return;
        if (hh.dk === 1) return;                               // У-33: „Не знам“ е честен отговор, не налучкване
        timed++; if (hh.correct === false && +hh.ms < 4000) fast++;
      });
      skills[id] = { level: lv, attempts: att, correct: cor, lastPracticed: lp, nextReview: nr, inferred: inf, unbacked: unb, dontKnow: dk };
    });
    Object.keys(obj.activity || {}).forEach(function (k) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) return;
      var t = parseKey(k).getTime(); if (t > lastAt && num0((obj.activity[k] || {}).attempts) > 0) lastAt = t;
    });
    var sig = typeof text === "string" ? textSig(text) : null;
    return { ok: true, student: { name: cleanStudentName(name, roster.length), sig: sig, skills: skills, unbacked: unbacked,
      guessy: fast >= 8 && fast / Math.max(1, timed) >= 0.3, lastAt: lastAt || null, points: chk.points, created: num0(obj.created) || null } };
  };
  function textSig(t) {
    var x = 2166136261;
    for (var i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; }
    return t.length + ":" + x;
  }
  // T07-10: същият файл втори път → не се добавя.
  M.rosterHas = function (student) { return !!(student && student.sig && roster.some(function (r) { return r.sig === student.sig; })); };
  // v0.7.0: по-нов файл на същия ученик (същото име и същият напредък по дата на създаване) сменя стария.
  // Връща "new" (сменен), "old" (внесеният е по-нов) или null (друг ученик).
  M.rosterUpdate = function (student) {
    if (!student || !student.created) return null;
    for (var i = 0; i < roster.length; i++) {
      var r = roster[i];
      if (r.created !== student.created || (r.base || r.name) !== student.name) continue;
      if ((student.lastAt || 0) < (r.lastAt || 0)) return "old";
      student.base = student.name; student.name = r.name; roster[i] = student;
      return "new";
    }
    return null;
  };
  M.rosterAdd = function (student) {
    if (!student || roster.length >= ROSTER_MAX || M.rosterHas(student)) return false;
    var base = student.base = student.name, n = 2;
    while (roster.some(function (r) { return r.name === student.name; })) student.name = base + " (" + (n++) + ")";
    roster.push(student);
    return true;
  };
  M.rosterRemove = function (i) { if (i >= 0 && i < roster.length) roster.splice(i, 1); };
  M.rosterClear = function () { roster = []; onlineClass = null; };
  M.roster = function () { return roster.map(function (r) { return { name: r.name, unbacked: r.unbacked, skills: Object.keys(r.skills).length }; }); };
  function daysSince(t) { return t ? Math.max(0, Math.floor((startOfDay(new Date()) - startOfDay(new Date(t))) / DAY)) : null; }
  function rosterRows(skills) {
    var now = Date.now();
    return roster.map(function (r) {
      var att = 0, cor = 0, overdue = 0, unb = 0, dk = 0;
      var cells = skills.map(function (s) {
        var c = r.skills[s.id] || { level: 0, attempts: 0, correct: 0, nextReview: null, unbacked: false };
        var od = isOverdue(c, now);
        att += c.attempts; cor += c.correct; dk += c.dontKnow || 0; if (od) overdue++; if (c.unbacked) unb++;
        return { level: c.level, attempts: c.attempts, correct: c.correct, overdue: od, unbacked: !!c.unbacked };
      });
      return { name: r.name, cells: cells, attempts: att, correct: cor, accuracy: att ? cor / att : 0, lastActive: daysSince(r.lastAt),
        overdue: overdue, guessy: r.guessy, dontKnow: dk, unbacked: unb, fileUnbacked: r.unbacked, real: true };
    });
  }
  // Истинските ученици, ако има внесени файлове; иначе демо класът.
  function classRows(key, skills) { return roster.length ? rosterRows(skills) : M.demoClass(key, skills); }
  function isReal() { return roster.length > 0; }
  M._classRows = classRows;
  // T07-11: още малко данни, но повечето отговори са грешни.
  // У-33: „Не знам“ не е грешка от налучкване. Броим го отделно, когато го има във файла (сървърът на класа не го пази).
  function fewWrong(st) {
    return (st.attempts >= 15 ? "малко верни отговори" : "малко задачи и малко верни отговори") + " (" + st.correct + " от " + st.attempts +
      (st.dontKnow ? "; „Не знам“ – " + plural(st.dontKnow, "път", "пъти") : "") + ")";
  }
  M._fewWrong = fewWrong;
  function unbackedWhy(n) { return plural(n, "ниво", "нива") + " без решени задачи (файлът може да е променен)"; }

  function rosterCard(el) {
    var card = h("section", { class: "mn-card", "aria-labelledby": "mn-h-roster" }, h("h2", { id: "mn-h-roster", text: "Внеси напредъка на учениците" }));
    card.appendChild(h("p", { class: "mn-muted", text: "Всеки ученик изтегля файла си от „Моят напредък“ → „Изтегли напредъка“ и ти го дава. Избери един или много файлове." }));
    card.appendChild(h("p", { class: "mn-muted", text: "Файловете се четат само в този браузър. Нищо не се изпраща. Данните изчезват, когато затвориш или презаредиш страницата. Името на ученика идва от файла: номерът или инициалите, които е написал при „Изтегли напредъка“. Ако ги няма, е името на файла." }));
    var file = h("input", { type: "file", accept: ".json,application/json", multiple: true, id: "mn-roster-file", style: { maxWidth: "100%" } });
    var msg = h("div", { class: "mn-msg", role: "status", "aria-live": "polite" });
    card.appendChild(h("label", { for: "mn-roster-file", class: "sr-only" }, "Файлове с напредък на учениците"));
    card.appendChild(h("div", { class: "mn-row" }, file));
    file.addEventListener("change", function () {
      var files = Array.prototype.slice.call(file.files || []), left = files.length, bad = [], added = 0, renewed = 0, flagged = 0;
      if (!left) return;
      msg.textContent = "Чета файловете…";
      function done() {
        if (--left > 0) return;
        M.renderTeacherView(el);
        var m = el.querySelector("#mn-roster-msg");
        if (m) {
          var t = added || !renewed ? "Внесени: " + plural(added, "ученик", "ученици") + "." : "";
          if (renewed) t += (t ? " " : "") + "Обновени с по-нов файл: " + plural(renewed, "ученик", "ученици") + ".";
          if (flagged) t += " При " + plural(flagged, "ученик", "ученици") + " има нива без решени задачи – отбелязани са с ⚠.";
          if (bad.length) t += " Не са внесени: " + bad.join("; ") + ".";
          m.textContent = t;
          var f = el.querySelector("#mn-roster-file"); if (f) f.focus();
        }
      }
      files.forEach(function (f) {
        var nm = cleanStudentName(f.name, 0);
        if (f.size > FILE_MAX) { bad.push(nm + " (твърде голям)"); done(); return; }
        if (roster.length + added >= ROSTER_MAX) { bad.push(nm + " (най-много " + ROSTER_MAX + " ученици)"); done(); return; }
        var r = new FileReader();
        r.onload = function () {
          var res = M.parseStudentFile(String(r.result || ""), f.name);
          var upd = res.ok && !M.rosterHas(res.student) ? M.rosterUpdate(res.student) : null;
          if (res.ok && M.rosterHas(res.student) && !upd) bad.push(nm + " (вече е внесен)");
          else if (upd === "new") { renewed++; if (res.student.unbacked) flagged++; }
          else if (upd === "old") bad.push(nm + " (вече има по-нов файл)");
          else if (res.ok && M.rosterAdd(res.student)) { added++; if (res.student.unbacked) flagged++; }
          else bad.push(nm + " (" + (res.reason || "не е файл с напредък").replace(/\.$/, "") + ")");
          done();
        };
        r.onerror = function () { bad.push(nm + " (не се чете)"); done(); };
        r.readAsText(f);
      });
    });
    msg.id = "mn-roster-msg";
    // T07-1: профилите на това устройство (братя и сестри, един таблет за няколко деца) – с един бутон.
    var e = E(), profs = e && typeof e.profiles === "function" && typeof e.exportProfile === "function" ? safe(function () { return e.profiles(); }, []) : [];
    if (profs.length > 1) {
      card.appendChild(h("div", { class: "mn-row" }, h("button", { type: "button", class: "mn-btn mn-ghost", onclick: function () {
        var added = 0, flagged = 0;
        profs.forEach(function (p) {
          if (roster.some(function (r) { return r.profile === p.id; })) return;
          var res = M.parseStudentFile(safe(function () { return e.exportProfile(p.id); }, null), p.name);
          if (res.ok) { res.student.profile = p.id; if (M.rosterAdd(res.student)) { added++; if (res.student.unbacked) flagged++; } }
        });
        M.renderTeacherView(el);
        var m = el.querySelector("#mn-roster-msg");
        if (m) m.textContent = "Добавени профили: " + added + "." + (flagged ? " При " + plural(flagged, "профил", "профила") + " има нива без решени задачи – отбелязани са с ⚠." : "");
      } }, "Добави профилите от това устройство (" + profs.length + ")")));
    }
    card.appendChild(msg);
    if (roster.length) {
      var ul = h("ul", { class: "mn-list" });
      roster.forEach(function (r, i) {
        ul.appendChild(h("li", null, h("b", null, r.name + (r.unbacked ? " ⚠" : "")),
          r.unbacked ? h("span", { class: "mn-why mn-risk" }, unbackedWhy(r.unbacked)) : null,
          h("button", { type: "button", class: "mn-btn mn-ghost mn-small", "aria-label": "Махни " + r.name, onclick: function () { M.rosterRemove(i); M.renderTeacherView(el); } }, "Махни")));
      });
      card.appendChild(ul);
      card.appendChild(h("button", { type: "button", class: "mn-btn mn-ghost", onclick: function () { M.rosterClear(); M.renderTeacherView(el); } }, "Махни всички (обратно към демото)"));
    }
    return card;
  }

  // „Клас онлайн“ за учителя: създай клас, зареди го в таблото, освободи номер, изтрий класа.
  var onlineClass = null, onlineNote = "", onlineNew = null, keyTry = "", showDemo = false;
  function loadOnline(el, key, note) {
    var C = CL();
    return C.fetchClass(key).then(function (res) {
      if (!res.ok) { onlineNote = res.error; onlineBad = true; M.renderTeacherView(el); focusOnline(el); return; }
      keyTry = "";
      var k = res.cls, n = 0;
      M.rosterClear();
      (k.students || []).forEach(function (s) {
        var r = M.parseStudentFile(s.progress || { version: 1, skills: {}, activity: {} }, "№ " + s.number);
        if (r.ok) { r.student.number = s.number; if (M.rosterAdd(r.student)) n++; }
      });
      var raw = {};
      (k.students || []).forEach(function (s) { raw[s.number] = s.progress || null; });
      onlineClass = { key: key, code: k.code, label: k.label, grade: k.grade, expires: k.expires, at: Date.now(), raw: raw,
        assignments: Array.isArray(k.assignments) ? k.assignments : [], homework: Array.isArray(k.assignments), numbers: (k.students || []).map(function (s) { return s.number; }) };
      if (k.grade && teacherGrades().some(function (x) { return x.grade === k.grade; })) { teacherSel.grade = k.grade; teacherSel.unit = ""; }
      onlineNote = note || ("Зареден е класът „" + k.label + "“: " + plural(n, "ученик", "ученици") + ".");
      M.renderTeacherView(el); focusOnline(el);
    });
  }
  function focusOnline(el) { var m = el.querySelector("#mn-co-msg"); if (m && m.textContent) m.focus(); }
  // Домашни (учител): списък с напредъка на класа и форма за нова домашна.
  var hwDraft = { unit: "", picked: null };
  function homeworkSection(el, C, msg) {
    var oc = onlineClass, list = oc.assignments || [];
    var sec = h("div", { id: "mn-co-hw" }, h("h3", { style: { fontSize: "1rem", margin: "14px 0 4px" }, text: "Домашни" }));
    // У-15: сървърът още не приема домашни → казваме го направо и не показваме форма, която не работи.
    if (!oc.homework) { sec.appendChild(h("p", { class: "mn-muted", text: "Домашните още не работят. Дотогава кажи на учениците кое умение да упражнят – напредъкът им се вижда тук." })); return sec; }
    sec.appendChild(h("p", { class: "mn-muted", text: "Учениците виждат домашната в „Моят напредък“. Умението е готово, когато ученикът реши вярно " + C.HW_CORRECT + " задачи по него след задаването. Натисни „Обнови“, за да видиш новото." }));
    function save(newList, okText) {
      msg.textContent = "Записвам…";
      C.setAssignments(oc.key, newList).then(function (r) {
        if (!r.ok) { failMsg(msg, r.error); return; }
        oc.assignments = r.assignments; onlineNote = okText;
        M.renderTeacherView(el); focusOnline(el);
      });
    }
    list.forEach(function (a) {
      var ready = [], started = [], none = [];
      (oc.numbers || []).forEach(function (n) {
        var st = C.hwStatus(oc.raw && oc.raw[n], a);
        (st.complete ? ready : st.done > 0 || hwTouched(oc.raw && oc.raw[n], a) ? started : none).push("№ " + n);
      });
      var rm = h("button", { type: "button", class: "mn-btn mn-ghost mn-small", "aria-label": "Махни домашната " + (a.title || "") }, "Махни");
      rm.addEventListener("click", function () { save(list.filter(function (x) { return x.id !== a.id; }), "Домашната е махната."); });
      sec.appendChild(h("div", { class: "mn-okbox" },
        h("p", null, h("b", null, a.title || "Домашна"), a.due ? " · до " + fmtDue(a.due) : "", " · " + plural((a.skills || []).length, "умение", "умения"), rm),
        h("p", null, "Готови: " + ready.length + " от " + (oc.numbers || []).length + (ready.length ? " (" + ready.join(", ") + ")" : "") + "."),
        started.length ? h("p", { class: "mn-muted", text: "Започнали: " + started.join(", ") + "." }) : null,
        none.length ? h("p", { class: "mn-muted", text: "Не са започнали: " + none.join(", ") + "." }) : null));
    });
    if (list.length >= 20) { sec.appendChild(h("p", { class: "mn-muted", text: "Най-много 20 домашни. Махни стара, за да зададеш нова." })); return sec; }
    // Нова домашна: раздел от класа на таблото, после умения
    var g = oc.grade || teacherSel.grade;
    var units = [];
    subjects().forEach(function (s) { unitsOf(s.id).forEach(function (u) { if (u.grade === g && allSkills(s.id).some(function (k) { return k.unitId === u.id; })) units.push({ u: u, s: s }); }); });
    if (!units.length) return sec;
    if (!units.some(function (x) { return x.u.id === hwDraft.unit; })) { hwDraft.unit = units[0].u.id; hwDraft.picked = null; }
    var sel = h("select", { id: "mn-hw-unit" });
    var groups = {};
    units.forEach(function (x) {
      if (!groups[x.s.id]) { groups[x.s.id] = h("optgroup", { label: x.s.name }); sel.appendChild(groups[x.s.id]); }
      groups[x.s.id].appendChild(h("option", { value: x.u.id, selected: x.u.id === hwDraft.unit ? "selected" : null }, plain(x.u.title)));
    });
    sel.addEventListener("change", function () { hwDraft.unit = sel.value; hwDraft.picked = null; M.renderTeacherView(el); var f = el.querySelector("#mn-hw-unit"); if (f) f.focus(); });
    var cur = units.filter(function (x) { return x.u.id === hwDraft.unit; })[0];
    var skills = allSkills(cur.s.id).filter(function (k) { return k.unitId === cur.u.id; }).slice(0, 30);
    if (!hwDraft.picked) { hwDraft.picked = {}; skills.forEach(function (k) { hwDraft.picked[k.id] = true; }); }
    var title = h("input", { type: "text", id: "mn-hw-title", maxlength: "60", autocomplete: "off", value: plain(cur.u.title).slice(0, 60) });
    var d7 = new Date(Date.now() + 7 * DAY);
    var due = h("input", { type: "date", id: "mn-hw-due", value: dateKey(d7), min: dateKey() });
    var boxes = h("div", { class: "mn-hw-skills" });
    skills.forEach(function (k) {
      var cb = h("input", { type: "checkbox", id: "mn-hw-s-" + k.id.replace(/[^a-z0-9]/gi, "-"), checked: hwDraft.picked[k.id] ? "checked" : null });
      cb.addEventListener("change", function () { hwDraft.picked[k.id] = cb.checked; });
      boxes.appendChild(h("label", { class: "mn-check", for: cb.id }, cb, h("span", null, plain(k.title))));
    });
    var go = h("button", { type: "button", class: "mn-btn", id: "mn-hw-add" }, "Задай домашната");
    go.addEventListener("click", function () {
      var ids = skills.filter(function (k) { return hwDraft.picked[k.id]; }).map(function (k) { return k.id; });
      if (!ids.length) { msg.textContent = "Избери поне едно умение."; return; }
      var a = { id: C.newAssignmentId(), title: title.value.trim().slice(0, 60), due: due.value || "", created: Math.floor(Date.now() / 1000), skills: ids };
      hwDraft.picked = null;
      save(list.concat([a]), "Домашната „" + (a.title || "Домашна") + "“ е зададена.");
    });
    sec.appendChild(h("details", { open: list.length ? null : "open" }, h("summary", null, "Нова домашна"),
      h("div", { class: "mn-row mn-fields" }, h("label", { for: "mn-hw-unit" }, "Раздел (" + g + ". клас) ", sel)),
      h("p", { class: "mn-muted", text: "Умения:" }), boxes,
      h("div", { class: "mn-row mn-fields" }, h("label", { for: "mn-hw-title" }, "Заглавие ", title), h("label", { for: "mn-hw-due" }, "Срок ", due)),
      h("div", { class: "mn-row" }, h("div", null, go))));
    return sec;
  }
  function hwTouched(progress, a) {
    var sk = (progress && progress.skills) || {}, from = (+a.created || 0) * 1000;
    return (a.skills || []).some(function (id) { return ((sk[id] && sk[id].history) || []).some(function (x) { return x && +x.t >= from; }); });
  }
  // Грешка: в червено, докато текстът не се смени.
  var onlineBad = false;
  function failMsg(msg, text) {
    msg.textContent = text; msg.classList.add("mn-err");
    if (typeof MutationObserver !== "function") return;
    var o = new MutationObserver(function () { o.disconnect(); msg.classList.remove("mn-err"); });
    o.observe(msg, { childList: true, characterData: true, subtree: true });
  }
  function classOnlineCard(el) {
    var C = CL();
    var card = h("section", { class: "mn-card", id: "mn-co", "aria-labelledby": "mn-h-co" }, h("h2", { id: "mn-h-co", text: "Клас онлайн" }));
    var msg = h("p", { class: "mn-msg", id: "mn-co-msg", role: "status", "aria-live": "polite", tabindex: "-1" });
    if (onlineBad) failMsg(msg, onlineNote); else msg.textContent = onlineNote;
    onlineNote = ""; onlineBad = false;
    card.appendChild(h("p", { class: "mn-muted", text: "Създай клас и кажи кода на учениците. Всеки се свързва от „Моят напредък“ → „Клас онлайн“ с номера си в класа. Така виждаш напредъка им без файлове." }));
    card.appendChild(h("p", { class: "mn-muted", text: "Не пиши имена на ученици и името на училището. Данните се трият сами на 31 август." }));
    // Нов клас
    var label = h("input", { type: "text", id: "mn-co-label", maxlength: "30", autocomplete: "off", placeholder: "напр. 5 б" });
    var grade = h("select", { id: "mn-co-grade" });
    grade.appendChild(h("option", { value: "" }, "—"));
    for (var g = 1; g <= 12; g++) grade.appendChild(h("option", { value: String(g) }, g + ". клас"));
    var mk = h("button", { type: "button", class: "mn-btn", id: "mn-co-create" }, "Създай клас");
    card.appendChild(h("div", { class: "mn-row mn-fields" },
      h("label", { for: "mn-co-label" }, "Име на класа ", label),
      h("label", { for: "mn-co-grade" }, "Клас ", grade),
      h("div", null, mk)));
    label.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); mk.click(); } });
    mk.addEventListener("click", function () {
      var t = label.value.trim();
      if (!t) { msg.textContent = "Напиши име на класа, напр. „5 б“."; label.focus(); return; }
      mk.disabled = true; msg.textContent = "Създавам класа…";
      C.createClass(t, parseInt(grade.value, 10) || null).then(function (res) {
        mk.disabled = false;
        if (!res.ok) { failMsg(msg, res.error); return; }
        onlineNew = res.cls;
        loadOnline(el, res.cls.teacherKey, "Класът „" + res.cls.label + "“ е създаден. Кодът е " + C.fmtCode(res.cls.code) + ".");
      });
    });
    if (onlineNew) {
      var keyBox = h("input", { type: "text", id: "mn-co-key", readonly: true, value: onlineNew.teacherKey, style: { width: "100%" } });
      var copy = h("button", { type: "button", class: "mn-btn mn-ghost mn-small" }, "Копирай ключа");
      copy.addEventListener("click", function () {
        keyBox.select();
        var done = function () { msg.textContent = "Ключът е копиран. Запиши го на сигурно място."; };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(onlineNew.teacherKey).then(done, function () { msg.textContent = "Копирай ключа ръчно."; });
        else { safe(function () { document.execCommand("copy"); }); done(); }
      });
      card.appendChild(h("div", { class: "mn-okbox", role: "note" },
        h("p", null, "Код на класа (кажи го на учениците): ", h("b", { style: { fontSize: "1.4rem", letterSpacing: ".08em" } }, C.fmtCode(onlineNew.code))),
        h("p", null, h("label", { for: "mn-co-key" }, h("b", null, "Ключ на учителя"), " – с него отваряш класа от друго устройство. Запиши го. Не го давай на учениците."), keyBox),
        h("div", null, copy)));
    }
    // Запазените класове
    var list = C.classes();
    if (list.length) {
      var ul = h("ul", { class: "mn-list" });
      list.forEach(function (k) {
        var open = onlineClass && onlineClass.key === k.key;
        var b1 = h("button", { type: "button", class: "mn-btn mn-small" + (open ? " mn-ghost" : ""), "aria-label": "Зареди класа " + k.label }, open ? "Обнови" : "Зареди класа");
        var b3 = h("button", { type: "button", class: "mn-btn mn-ghost mn-small", "aria-label": "Изтрий класа " + k.label }, "Изтрий класа");
        var b2 = h("button", { type: "button", class: "mn-btn mn-ghost mn-small", "aria-label": "Покажи ключа на класа " + k.label, "aria-expanded": "false" }, "Покажи ключа");
        var keyOut = h("p", { class: "mn-muted", hidden: true }, "Ключ на учителя (запиши го, не го давай на учениците): ", h("code", { style: { wordBreak: "break-all" } }, k.key));
        b2.addEventListener("click", function () { keyOut.hidden = !keyOut.hidden; b2.setAttribute("aria-expanded", String(!keyOut.hidden)); b2.textContent = keyOut.hidden ? "Покажи ключа" : "Скрий ключа"; });
        b1.addEventListener("click", function () { b1.disabled = true; msg.textContent = "Зареждам…"; loadOnline(el, k.key); });
        b3.addEventListener("click", function () {
          clear(confirmBox); confirmBox.hidden = false;
          var y = h("button", { type: "button", class: "mn-btn mn-del", id: "mn-co-del-yes" }, "Да, изтрий класа");
          var n = h("button", { type: "button", class: "mn-btn mn-ghost", style: { marginLeft: "8px" } }, "Отказ");
          confirmBox.appendChild(h("p", null, h("b", null, "Изтриваш класа „" + k.label + "“. "), "Напредъкът на всички ученици в него се трие от сървъра. Не може да се върне."));
          confirmBox.appendChild(h("div", null, y, n));
          n.addEventListener("click", function () { confirmBox.hidden = true; clear(confirmBox); });
          y.addEventListener("click", function () {
            y.disabled = true; n.disabled = true; y.textContent = "Изтривам…"; msg.textContent = "Изтривам класа…";
            C.deleteClass(k.key).then(function (r) {
              if (r.ok && onlineClass && onlineClass.key === k.key) { onlineClass = null; M.rosterClear(); }
              if (r.ok && onlineNew && onlineNew.teacherKey === k.key) onlineNew = null;
              onlineNote = r.ok ? "Класът „" + k.label + "“ е изтрит." : r.error; onlineBad = !r.ok;
              M.renderTeacherView(el); focusOnline(el);
            });
          });
          n.focus();
        });
        ul.appendChild(h("li", null, h("b", null, "„" + k.label + "“"),
          h("span", { class: "mn-why" }, "код " + C.fmtCode(k.code) + (k.grade ? " · " + k.grade + ". клас" : "") + " · до " + C.fmtDate(k.expires)), b1, b2, b3, keyOut));
      });
      card.appendChild(h("h3", { style: { fontSize: "1rem", margin: "14px 0 4px" }, text: "Твоите класове на това устройство" }));
      card.appendChild(ul);
    }
    var confirmBox = h("div", { class: "mn-confirm", hidden: true, role: "group" });
    card.appendChild(confirmBox);
    // Освободи номер (забравен ПИН)
    if (onlineClass) {
      var seat = h("input", { type: "text", id: "mn-co-seat", maxlength: "2", inputmode: "numeric", autocomplete: "off", placeholder: "напр. 7" });
      var free = h("button", { type: "button", class: "mn-btn mn-ghost" }, "Освободи номера");
      free.addEventListener("click", function () {
        var n = parseInt(seat.value, 10);
        if (!(n >= 1 && n <= 40)) { msg.textContent = "Напиши номер от 1 до 40."; seat.focus(); return; }
        if (free.getAttribute("data-sure") !== String(n)) {
          free.setAttribute("data-sure", String(n)); free.textContent = "Да, освободи № " + n;
          msg.textContent = "Напредъкът на № " + n + " в класа ще се изтрие. Натисни пак, за да потвърдиш.";
          return;
        }
        free.removeAttribute("data-sure");
        free.disabled = true; free.textContent = "Освобождавам…"; msg.textContent = "Освобождавам номер " + n + "…";
        C.removeSeat(onlineClass.key, n).then(function (r) {
          free.disabled = false; free.textContent = "Освободи номера";
          if (!r.ok) { failMsg(msg, r.error); return; }
          if (!r.deleted) { msg.textContent = "Номер " + n + " не е зает."; return; }
          loadOnline(el, onlineClass.key, "Номер " + n + " е освободен. Напредъкът му в класа е изтрит. Ученикът може да се свърже пак с нов ПИН.");
        });
      });
      card.appendChild(h("p", { class: "mn-muted", text: "Ученик е забравил ПИН-а си? Освободи номера му. Напредъкът му в класа се трие, а на неговото устройство остава. После той се свързва пак с нов ПИН." }));
      seat.addEventListener("input", function () { free.removeAttribute("data-sure"); free.textContent = "Освободи номера"; });
      seat.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); free.click(); } });
      card.appendChild(h("div", { class: "mn-row mn-fields" }, h("label", { for: "mn-co-seat" }, "Номер ", seat), h("div", null, free)));
    }
    if (onlineClass) card.appendChild(homeworkSection(el, C, msg));
    // Ключ от друго устройство
    var key = h("input", { type: "text", id: "mn-co-keyin", autocomplete: "off", spellcheck: "false", placeholder: "T-…" });
    var add = h("button", { type: "button", class: "mn-btn mn-ghost" }, "Отвори класа");
    // У-18: при грешен ключ полето остава отворено с написаното, за да се поправи.
    if (keyTry) key.value = keyTry;
    add.addEventListener("click", function () { msg.textContent = "Зареждам…"; keyTry = key.value.trim(); loadOnline(el, keyTry); });
    key.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); add.click(); } });
    card.appendChild(h("details", { open: keyTry ? "open" : null }, h("summary", null, "Имам ключ на учителя"),
      h("div", { class: "mn-row mn-fields" }, h("label", { for: "mn-co-keyin" }, "Ключ на учителя ", key), h("div", null, add))));
    card.appendChild(msg);
    return card;
  }

  function meRow(skills) {
    var now = Date.now(), att = 0, cor = 0, overdue = 0, last = 0;
    var cells = skills.map(function (s) {
      var st = state(s.id), od = isOverdue(st, now);
      att += st.attempts || 0; cor += st.correct || 0; if (od) overdue++;
      var lp = toMs(st.lastPracticed); if (lp && lp > last) last = lp;
      return { level: st.level || 0, attempts: st.attempts || 0, correct: st.correct || 0, overdue: od };
    });
    var t = totals();
    if (!last && t.attempts) last = now;
    return { name: "Аз", me: true, cells: cells, attempts: att, correct: cor, accuracy: att ? cor / att : 0,
      lastActive: last ? Math.floor((startOfDay(new Date()) - startOfDay(new Date(last))) / DAY) : null, overdue: overdue };
  }

  function struggling(c) { return c.level >= 1 && ((c.level === 1 && c.attempts >= 6) || (c.attempts >= 4 && c.correct / c.attempts < 0.55)); }

  M.analyzeClass = function (students, skills) {
    var risk = [];
    students.forEach(function (st) {
      if (st.me) return;
      var why = [];
      if (st.lastActive != null && st.lastActive >= 7) why.push("не е учил(а) " + st.lastActive + " дни");
      if (st.attempts >= 20 && st.accuracy < 0.55) why.push("много грешки (точност " + Math.round(st.accuracy * 100) + "%)");
      else if (st.attempts >= 5 && st.accuracy < 0.4) why.push(fewWrong(st));
      if (st.overdue >= 4) why.push(st.overdue + " умения с просрочен преговор");
      if (st.guessy) why.push("често отговаря много бързо и грешно");
      if (!st.attempts) why.push("още не е започнал(а)");
      if (st.unbacked) why.push(unbackedWhy(st.unbacked));
      if (why.length) risk.push({ name: st.name, why: why });
    });
    risk.sort(function (a, b) { return b.why.length - a.why.length; });
    var idx = {}; skills.forEach(function (s, i) { idx[s.id] = i; });
    var groups = skills.map(function (s, j) {
      return { skill: s, names: students.filter(function (st) { return !st.me && struggling(st.cells[j]); }).map(function (st) { return st.name; }) };
    }).filter(function (g) { return g.names.length >= 2; }).sort(function (a, b) { return b.names.length - a.names.length; }).slice(0, 4);
    var demo = students.filter(function (s) { return !s.me; });
    var recs = skills.map(function (s, j) {
      var pre = (s.prereqs || []).filter(function (p) { return idx[p] != null; });
      var ready = 0, need = 0;
      demo.forEach(function (st) {
        var ok = pre.every(function (p) { return st.cells[idx[p]].level >= 2; }) && (j === 0 || st.cells[j - 1].level >= 2);
        var lowHere = st.cells[j].level <= 1;
        if (ok && lowHere) ready++;
        if (lowHere) need++;
      });
      // по-ранните умения в курса имат предимство: класът върви напред заедно
      return { skill: s, ready: ready, need: need, total: demo.length, j: j };
    }).filter(function (x) { return x.need > 0 && x.ready >= 1; })
      .sort(function (a, b) { return b.ready - a.ready || b.need - a.need || a.j - b.j; });
    var avg = skills.map(function (s, j) {
      var k = demo.filter(function (st) { return st.cells[j].level >= 2; }).length;
      return demo.length ? Math.round(100 * k / demo.length) : 0;
    });
    return { risk: risk, groups: groups, recs: recs.slice(0, 2), avg: avg };
  };

  function csvCell(v) {
    var s = String(v == null ? "" : v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;          // защита от „CSV инжекция“ в Excel
    return /[",;\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  M.toCSV = function (students, skills) {
    var head = ["Ученик"].concat(skills.map(function (s) { return plain(s.title); }), ["Точност %", "Опити", "Дни без активност", "Просрочен преговор", "Нива без решени задачи", "Демо"]);
    var rows = [head].concat(students.map(function (st) {
      return [st.name].concat(st.cells.map(function (c) { return levelName(c.level) + (c.unbacked ? " (без решени задачи)" : ""); }),
        [st.attempts ? Math.round(st.accuracy * 100) : "", st.attempts, st.lastActive == null ? "" : st.lastActive, st.overdue, st.unbacked || 0, st.demo ? "да" : "не"]);
    }));
    return "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(";"); }).join("\r\n") + "\r\n";
  };

  var ALL = "__all";
  var teacherSel = { subject: ALL, unit: "", grade: null };
  /* Класове с поне едно умение с урок: [{grade, skills, planned}] (по всички предмети). */
  function teacherGrades() {
    var by = {};
    allSkills().forEach(function (s) {
      var g = gradeNum(s.grade); if (!g) return;
      var x = by[g] = by[g] || { grade: g, skills: 0, planned: 0 };
      if (practicable(s)) x.skills++; else x.planned++;
    });
    return Object.keys(by).map(function (k) { return by[k]; }).filter(function (x) { return x.skills > 0; }).sort(function (a, b) { return a.grade - b.grade; });
  }
  function classSkills(subjectId, grade) {
    return orderedSkills(subjectId).filter(function (s) { return (!grade || gradeNum(s.grade) === grade) && practicable(s); });
  }
  function bandClass(p) { return p >= 80 ? "mn-l4" : p >= 55 ? "mn-l3" : p >= 30 ? "mn-l2" : p > 0 ? "mn-l1" : "mn-l0"; }
  function levelsPct(cells) {
    if (!cells.length) return 0;
    var L = levels(), pts = 0; cells.forEach(function (c) { pts += L[c.level].points; });
    return Math.round(pts / cells.length);
  }
  /* Обзор на класа по всички предмети: ученик × предмет = ниво на курса (%). */
  M.classOverview = function (grade) {
    grade = gradeNum(grade);
    var subs = subjects().filter(function (s) { return classSkills(s.id, grade).length; });
    var rows = {}, order = [];
    var me = { name: "Аз", me: true, pct: {}, attempts: 0, correct: 0, lastActive: null };
    subs.forEach(function (s) {
      var skills = classSkills(s.id, grade);
      me.pct[s.id] = grade ? gradeM(s.id, grade).percent : courseM(s.id).percent;
      var mr = meRow(skills);
      me.attempts += mr.attempts; me.correct += mr.correct;
      if (mr.lastActive != null && (me.lastActive == null || mr.lastActive < me.lastActive)) me.lastActive = mr.lastActive;
      classRows(s.id + (grade ? "|g" + grade : "") + "|all", skills).forEach(function (st) {
        var r = rows[st.name];
        if (!r) { r = rows[st.name] = { name: st.name, pct: {}, attempts: 0, correct: 0, lastActive: st.lastActive, guessy: st.guessy, demo: !st.real, unbacked: 0, fileUnbacked: st.fileUnbacked || 0 }; order.push(st.name); }
        r.pct[s.id] = levelsPct(st.cells);
        r.attempts += st.attempts; r.correct += st.correct;
        r.lastActive = r.lastActive == null ? st.lastActive : st.lastActive == null ? r.lastActive : Math.min(r.lastActive, st.lastActive);
        r.guessy = r.guessy || st.guessy;
        r.unbacked += st.unbacked || 0;
        r.dontKnow = (r.dontKnow || 0) + (st.dontKnow || 0);
      });
    });
    // С внесени файлове: само учениците (без реда „Аз“).
    var students = (isReal() ? [] : [me]).concat(order.map(function (n) { return rows[n]; }));
    students.forEach(function (st) { st.accuracy = st.attempts ? st.correct / st.attempts : 0; });
    var demo = students.filter(function (x) { return !x.me; });
    var avg = {};
    subs.forEach(function (s) { avg[s.id] = demo.length ? Math.round(demo.reduce(function (a, x) { return a + (x.pct[s.id] || 0); }, 0) / demo.length) : 0; });
    var risk = [];
    demo.forEach(function (st) {
      var why = [];
      if (st.lastActive >= 7) why.push("не е учил(а) " + st.lastActive + " дни");
      if (st.attempts >= 40 && st.accuracy < 0.55) why.push("много грешки (точност " + Math.round(st.accuracy * 100) + "%)");
      else if (st.attempts >= 5 && st.accuracy < 0.4) why.push(fewWrong(st));
      if (st.guessy) why.push("често отговаря много бързо и грешно");
      var behind = subs.filter(function (s) { return (st.pct[s.id] || 0) < avg[s.id] - 25; }).map(function (s) { return s.name; });
      if (behind.length) why.push("изостава по " + behind.join(", "));
      if (st.unbacked) why.push(unbackedWhy(st.unbacked));
      if (why.length) risk.push({ name: st.name, why: why });
    });
    risk.sort(function (a, b) { return b.why.length - a.why.length; });
    var weakest = subs.slice().sort(function (a, b) { return avg[a.id] - avg[b.id]; });
    return { subjects: subs, students: students, avg: avg, risk: risk, weakest: weakest, grade: grade, real: isReal() };
  };
  function overviewCSV(ov) {
    var head = ["Ученик"].concat(ov.subjects.map(function (s) { return s.name + " %"; }), ["Точност %", "Опити", "Дни без активност", "Нива без решени задачи", "Демо"]);
    var rows = [head].concat(ov.students.map(function (st) {
      return [st.me ? "Аз" : st.name].concat(ov.subjects.map(function (s) { return st.pct[s.id] || 0; }),
        [st.attempts ? Math.round(st.accuracy * 100) : "", st.attempts, st.lastActive == null ? "" : st.lastActive, st.unbacked || 0, st.demo ? "да" : "не"]);
    }));
    return "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(";"); }).join("\r\n") + "\r\n";
  }
  function renderOverview(wrap, el) {
    var ov = M.classOverview(teacherSel.grade);
    if (!ov.subjects.length) { wrap.appendChild(h("p", { class: "mn-muted", text: "В този клас още няма умения с урок." })); return ov; }
    var grid = h("div", { class: "mn-grid" });
    var help = h("section", { class: "mn-card", "aria-labelledby": "mn-h-need" }, h("h2", { id: "mn-h-need", text: "Къде класът има нужда от помощ" }));
    var ul = h("ul", { class: "mn-list" });
    ov.weakest.slice(0, 3).forEach(function (s) {
      ul.appendChild(h("li", null, h("span", { "aria-hidden": "true" }, s.icon || ""), h("b", null, s.name),
        h("span", { class: "mn-muted" }, "средно " + ov.avg[s.id] + "%"),
        h("button", { type: "button", class: "mn-btn mn-ghost mn-small", onclick: function () { teacherSel.subject = s.id; teacherSel.unit = ""; M.renderTeacherView(el); } }, "Подробно")));
    });
    help.appendChild(ul);
    help.appendChild(h("p", { class: "mn-muted", style: { fontSize: ".88rem" } }, "Процентът е нивото по предмета в " + gradeLabel(ov.grade) + ": „Запознат“ се брои за половин умение, „Владее“ – за 80 %, „Усвоено“ – за цяло. Броят се само уменията с урок. „Подробно“ отваря уменията и групите за работа."));
    grid.appendChild(help);
    var rk = h("section", { class: "mn-card", "aria-labelledby": "mn-h-risk" }, h("h2", { id: "mn-h-risk", text: "Нужна е подкрепа (" + ov.risk.length + ")" }));
    var ul2 = h("ul", { class: "mn-list" });
    ov.risk.forEach(function (r) { ul2.appendChild(h("li", null, h("b", null, r.name), h("span", { class: "mn-why mn-risk" }, r.why.join(" · ")))); });
    if (!ov.risk.length) ul2.appendChild(h("li", { class: "mn-muted" }, "Засега никой няма нужда от допълнителна подкрепа."));
    rk.appendChild(ul2);
    grid.appendChild(rk);
    wrap.appendChild(grid);

    var heat = h("section", { class: "mn-card", "aria-labelledby": "mn-h-heat" }, h("h2", { id: "mn-h-heat", text: "Карта: ученици × предмети, " + gradeLabel(ov.grade) }));
    var lg = h("div", { class: "mn-legend", "aria-hidden": "true" });
    [["mn-l4", "80–100%"], ["mn-l3", "55–79%"], ["mn-l2", "30–54%"], ["mn-l1", "1–29%"], ["mn-l0", "0%"]].forEach(function (x) { lg.appendChild(h("span", null, h("i", { class: x[0] }), x[1])); });
    heat.appendChild(lg);
    var table = h("table", { class: "mn-heat" });
    table.appendChild(h("caption", { class: "mn-muted", style: { textAlign: "left" } }, "Ниво по предмета за " + gradeLabel(ov.grade) + " в %" + (ov.real ? "" : " (ДЕМО)") + ". Последните колони: точност и дни без активност." + (ov.real ? " ⚠ – има нива без решени задачи." : "")));
    var trh = h("tr", null, h("th", { scope: "col", class: "mn-name" }, "Ученик"));
    // T07-8: кратко име; ако първата дума се повтаря („Човекът и природата“ / „Човекът и обществото“) – последната дума.
    var firstW = {}; ov.subjects.forEach(function (s) { var w = s.name.split(" ")[0]; firstW[w] = (firstW[w] || 0) + 1; });
    var shortName = function (s) { var w = s.name.split(" "); if (firstW[w[0]] < 2 || w.length < 2) return w[0]; var l = w[w.length - 1]; return l.charAt(0).toUpperCase() + l.slice(1); };
    ov.subjects.forEach(function (s) { trh.appendChild(h("th", { scope: "col", class: "mn-subjh", title: s.name }, h("span", { "aria-hidden": "true" }, (s.icon || "") + " "), shortName(s))); });
    trh.appendChild(h("th", { scope: "col", class: "mn-subjh" }, "точност"));
    trh.appendChild(h("th", { scope: "col", class: "mn-subjh", title: "Дни без активност" }, "дни"));
    table.appendChild(h("thead", null, trh));
    var tb = h("tbody");
    ov.students.forEach(function (st) {
      var tr = h("tr", { class: st.me ? "mn-me" : st.unbacked ? "mn-unbacked" : null },
        h("td", { class: "mn-name", title: st.unbacked ? unbackedWhy(st.unbacked) : null }, st.me ? "Аз (истински)" : st.name + (st.unbacked ? " ⚠" : "")));
      ov.subjects.forEach(function (s) {
        var p = st.pct[s.id] || 0;
        tr.appendChild(h("td", { class: "mn-p " + bandClass(p), title: (st.me ? "Аз" : st.name) + " — " + s.name + ": " + p + "%" }, String(p)));
      });
      tr.appendChild(h("td", { class: st.attempts >= 40 && st.accuracy < 0.55 ? "mn-risk" : null }, st.attempts ? Math.round(st.accuracy * 100) + "%" : "—"));
      tr.appendChild(h("td", { class: st.lastActive != null && st.lastActive >= 7 ? "mn-risk" : null }, st.lastActive == null ? "—" : String(st.lastActive)));
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    var tf = h("tr", null, h("td", { class: "mn-name" }, "Средно за класа"));
    ov.subjects.forEach(function (s) { tf.appendChild(h("td", null, ov.avg[s.id] + "%")); });
    tf.appendChild(h("td")); tf.appendChild(h("td"));
    table.appendChild(h("tfoot", null, tf));
    heat.appendChild(h("div", { class: "mn-heat-wrap" }, table));
    wrap.appendChild(heat);
    return ov;
  }

  /* Бележки към източниците — само за учители (ученикът вижда само документа и страницата).
     „клас по памет — за проверка“: класът не е сверен с учебната програма на МОН. */
  function sourceNote(s) { return s && s.source && typeof s.source === "object" && s.source.note ? teacherNote(plain(String(s.source.note))) : ""; }
  // Вътрешната бележка на роя → текст за учителя (само в изгледа и CSV; данните не се пипат). Доклад 8, т. 8.
  function teacherNote(t) {
    return String(t || "").replace(/няма файл на стандарта в koren\/sources\s*[;—–-]?\s*(за проверка)?/i, function (m, chk) {
      return "Още няма сверен източник" + (chk ? " – за проверка" : "");
    });
  }
  M._teacherNote = teacherNote;
  function isCheckNote(t) { return /за проверка/i.test(t); }
  function notesCard(subjectIds, grade) {
    var rows = [];
    subjectIds.forEach(function (sid) {
      skillsOfGrade(sid, grade).forEach(function (s) { var t = sourceNote(s); if (t) rows.push({ s: s, note: t, check: isCheckNote(t) }); });
    });
    if (!rows.length) return null;
    var check = rows.filter(function (r) { return r.check; }).length;
    var total = subjectIds.reduce(function (a, sid) { return a + skillsOfGrade(sid, grade).length; }, 0);
    var box = h("details", { class: "mn-card mn-notes" },
      h("summary", null, h("b", null, "Бележки към източниците"), " ",
        h("span", { class: "mn-tag mn-warn-tag" }, check ? "клас за проверка: " + check + " от " + total : plural(rows.length, "бележка", "бележки"))));
    if (check) box.appendChild(h("p", { class: "mn-muted" }, "При " + plural(check, "умение", "умения") + " класът е ориентировъчен: не е сверен с учебната програма на МОН. Ученикът вижда „Класът е ориентировъчен“ на страницата на умението."));
    var ul = h("ul", { class: "mn-list mn-note-list" });
    rows.slice(0, 200).forEach(function (r) {
      ul.appendChild(h("li", null, link("#/skill/" + encodeURIComponent(r.s.id), plain(r.s.title), "mn-sklink"),
        subjectIds.length > 1 ? h("span", { class: "mn-muted" }, (subjectById(r.s.subject) || {}).name || "") : null,
        h("span", { class: "mn-why" }, r.note)));
    });
    box.appendChild(ul);
    if (rows.length > 200) box.appendChild(h("p", { class: "mn-muted", text: "Показани са първите 200. Избери предмет, за да видиш по-малко." }));
    return box;
  }

  /* ---------- Проверка на класа от учител (v0.4, раздел 13.4) ----------
     Таблица с всички умения от каталога: учителят попълва „Верен клас?“ и „Коментар“.
     UTF-8 с BOM и разделител „;“ — така се отваря направо в Excel с български настройки
     (там запетаята е десетичен знак); LibreOffice и Google Таблици разпознават „;“ сами.
     Файлът се прави в браузъра, без мрежа. */
  var REVIEW_HEAD = ["Предмет", "Клас", "Раздел", "id", "Умение", "Източник", "Страница", "Бележка", "Верен клас?", "Коментар"];
  function reviewRows(onlyCheck) {
    var e = E(), rows = [];
    subjects().forEach(function (su) {
      allSkills(su.id).slice().sort(function (a, b) {
        return (gradeNum(a.grade) || 0) - (gradeNum(b.grade) || 0) || (+a.order || 0) - (+b.order || 0);
      }).forEach(function (s) {
        var src = s.source && typeof s.source === "object" ? s.source : {};
        var note = src.note ? teacherNote(plain(String(src.note))) : "";
        if (onlyCheck && !isCheckNote(note)) return;
        var u = safe(function () { return e.getUnit(s.unitId); }, null);
        rows.push([su.name, gradeNum(s.grade) || "", u ? plain(u.title) : (s.unitId || ""), s.id, plain(s.title),
          src.doc && src.page && !/по памет/i.test(String(src.doc)) ? plain(String(src.doc)) : "още няма сверен източник", typeof src.page === "number" ? src.page : "", note, "", ""]);
      });
    });
    return rows;
  }
  M.reviewCSV = function (onlyCheck) {
    return "\uFEFF" + [REVIEW_HEAD].concat(reviewRows(!!onlyCheck)).map(function (r) {
      return r.map(csvCell).join(";");
    }).join("\r\n") + "\r\n";
  };
  function reviewCard() {
    var nAll = reviewRows(false).length, nCheck = reviewRows(true).length;
    var card = h("section", { class: "mn-card mn-review", "aria-labelledby": "mn-h-review" },
      h("h2", { id: "mn-h-review", text: "Проверка на класа" }),
      h("p", { class: "mn-muted", style: { marginTop: "-.3em" } },
        "При " + plural(nCheck, "умение", "умения") + " класът е ориентировъчен и чака проверка от учител. " +
        "Изтегли таблицата и попълни колоните „Верен клас?“ и „Коментар“. Файлът се отваря в Excel."));
    var fs = h("fieldset", { class: "mn-review-opts" }, h("legend", { class: "sr-only" }, "Кои умения"));
    var rCheck = h("input", { type: "radio", name: "mn-review", value: "check", id: "mn-review-check" });
    var rAll = h("input", { type: "radio", name: "mn-review", value: "all", id: "mn-review-all" });
    if (nCheck) rCheck.checked = true; else rAll.checked = true;
    fs.appendChild(h("label", { for: "mn-review-check" }, rCheck, " Само „за проверка“ (" + nCheck + ")"));
    fs.appendChild(h("label", { for: "mn-review-all" }, rAll, " Всички умения (" + nAll + ")"));
    card.appendChild(fs);
    var msg = h("p", { class: "mn-muted", role: "status", "aria-live": "polite" });
    card.appendChild(h("div", null, h("button", { type: "button", class: "mn-btn", "data-review-csv": "", onclick: function () {
      var only = rCheck.checked;
      download("koren-proverka-na-klasa-" + (only ? "za-proverka-" : "vsichki-") + dateKey() + ".csv", M.reviewCSV(only), "text/csv;charset=utf-8");
      msg.textContent = "Готово: " + plural(only ? nCheck : nAll, "ред", "реда") + " в таблицата.";
    } }, "Изтегли таблица за проверка (CSV)")));
    card.appendChild(msg);
    return card;
  }

  M.renderTeacherView = function (el) {
    injectStyle(); hookEngine();
    if (!E()) return noEngine(el, "За учители и ментори");
    clear(el);
    var subs = subjects();
    var wrap = h("div", { class: "mn-wrap" });
    el.appendChild(wrap);
    wrap.appendChild(h("h1", { class: "page-title mn-title", text: "За учители и ментори" }));
    var tg = teacherGrades();
    if (!teacherSel.grade || !tg.some(function (x) { return x.grade === teacherSel.grade; })) {
      // T07-8: първо последно избраният клас тук, после „Твоят клас“ от Началото, после класа, в който се учи най-много.
      var saved = loadData().teacherGrade, mine = gradeNum(uiPrefs().grade);
      var fs = focusSubject(), pg = saved && tg.some(function (x) { return x.grade === saved; }) ? saved
        : mine && tg.some(function (x) { return x.grade === mine; }) ? mine : fs ? preferredGrade(fs) : null;
      var best = tg.slice().sort(function (a, b) { return b.skills - a.skills || a.grade - b.grade; })[0];
      teacherSel.grade = pg && tg.some(function (x) { return x.grade === pg; }) ? pg : best ? best.grade : null;
    }
    var gradeTxt = teacherSel.grade ? gradeLabel(teacherSel.grade) : "клас";
    // У-16: учителят вече има клас → първо той, а измислените данни са само по желание.
    var myClasses = classOn() && !isReal() && !onlineClass ? safe(function () { return CL().classes(); }, []) || [] : [];
    if ((myClasses.length || (classOn() && onlineClass && !isReal())) && !showDemo) {
      if (myClasses.length) {
        var wait = h("p", { class: "mn-msg", role: "status", "aria-live": "polite" });
        wrap.appendChild(h("section", { class: "mn-card", id: "mn-myclass", "aria-labelledby": "mn-h-my" }, h("h2", { id: "mn-h-my", text: myClasses.length === 1 ? "Твоят клас" : "Твоите класове" }),
          h("div", { class: "mn-row" }, myClasses.map(function (k) {
            var b = h("button", { type: "button", class: "mn-btn" }, "Отвори „" + k.label + "“");
            b.addEventListener("click", function () { b.disabled = true; wait.textContent = "Зареждам…"; loadOnline(el, k.key); });
            return b;
          })), wait));
      } else wrap.appendChild(h("p", { class: "mn-lead", text: "Клас онлайн „" + onlineClass.label + "“: още няма свързани ученици. Кажи им кода. После натисни „Обнови“." }));
      wrap.appendChild(classOnlineCard(el));
      wrap.appendChild(rosterCard(el));
      wrap.appendChild(h("section", { class: "mn-card" }, h("h2", { text: "Как изглежда таблото" }),
        h("p", { class: "mn-muted", text: "Можеш да разгледаш таблото с измислени ученици." }),
        h("button", { type: "button", class: "mn-btn mn-ghost", id: "mn-demo-on", onclick: function () { showDemo = true; M.renderTeacherView(el); var f = el.querySelector(".mn-demo"); if (f) { f.setAttribute("tabindex", "-1"); f.focus(); } } }, "Виж примера")));
      wrap.appendChild(reviewCard());
      return;
    }
    if (isReal() && onlineClass) {
      wrap.appendChild(h("p", { class: "mn-lead", text: "Клас онлайн „" + onlineClass.label + "“: " + plural(roster.length, "ученик", "ученици") + ". Заредено в " + hhmm(onlineClass.at) + ". Натисни „Обнови“ за нови данни." }));
      var nUnb0 = roster.filter(function (r) { return r.unbacked; }).length;
      if (nUnb0) wrap.appendChild(h("p", { class: "mn-warn", role: "note" }, h("b", null, "⚠ "), "При " + plural(nUnb0, "ученик", "ученици") +
        " има нива без нито една решена задача. Такива нива не показват какво знае ученикът."));
    } else if (isReal()) {
      wrap.appendChild(h("p", { class: "mn-lead", text: "Внесени файлове: " + plural(roster.length, "ученик", "ученици") + ". Данните са само в този браузър, докато страницата е отворена." }));
      var nUnb = roster.filter(function (r) { return r.unbacked; }).length;
      if (nUnb) wrap.appendChild(h("p", { class: "mn-warn", role: "note" }, h("b", null, "⚠ "), "При " + plural(nUnb, "ученик", "ученици") +
        " има нива без нито една решена задача. Файлът може да е променен на ръка. Такива нива не показват какво знае ученикът."));
    } else {
      if (onlineClass) wrap.appendChild(h("p", { class: "mn-lead", text: "Клас онлайн „" + onlineClass.label + "“: още няма свързани ученици. Докато се свържат, долу е демо таблото." }));
      wrap.appendChild(h("div", { class: "mn-demo", role: "note" }, "ДЕМО ДАННИ — измислен " + gradeTxt + " от 24 ученици"));
      wrap.appendChild(h("p", { class: "mn-lead", text: "Така ще изглежда таблото на класа. Имената и резултатите са измислени. Редът „Аз“ е твоят истински напредък от този браузър. Внеси файловете на учениците, за да видиш истинския клас." }));
    }
    if (classOn()) wrap.appendChild(classOnlineCard(el));
    wrap.appendChild(rosterCard(el));
    if (!subs.length || !tg.length) { wrap.appendChild(h("p", { class: "mn-muted", text: "Още няма умения с урок." })); return; }
    var subsG = subs.filter(function (s) { return classSkills(s.id, teacherSel.grade).length; });
    if (!teacherSel.subject || (teacherSel.subject !== ALL && !subsG.some(function (s) { return s.id === teacherSel.subject; }))) { teacherSel.subject = ALL; teacherSel.unit = ""; }

    var selG = h("select", { id: "mn-t-grade" });
    tg.forEach(function (x) {
      var o = h("option", { value: String(x.grade) }, gradeLabel(x.grade) + " (" + x.skills + ")");
      if (x.grade === teacherSel.grade) o.selected = true; selG.appendChild(o);
    });
    selG.addEventListener("change", function () { teacherSel.grade = gradeNum(selG.value); teacherSel.unit = ""; var dd = loadData(); dd.teacherGrade = teacherSel.grade; saveData(dd); M.renderTeacherView(el); var f = el.querySelector("#mn-t-grade"); if (f) f.focus(); });

    var selS = h("select", { id: "mn-t-subj" }, h("option", { value: ALL }, "Всички предмети"));
    subsG.forEach(function (s) { var o = h("option", { value: s.id }, s.name); if (s.id === teacherSel.subject) o.selected = true; selS.appendChild(o); });
    if (teacherSel.subject === ALL) selS.firstChild.selected = true;
    selS.addEventListener("change", function () { teacherSel.subject = selS.value; teacherSel.unit = ""; M.renderTeacherView(el); var f = el.querySelector("#mn-t-subj"); if (f) f.focus(); });

    if (teacherSel.subject === ALL) {
      var ovRef = null;
      var csvAll = h("button", { type: "button", class: "mn-btn", onclick: function () {
        download("koren-klas-" + (isReal() ? "" : "DEMO-") + teacherSel.grade + "-klas-" + dateKey() + ".csv", overviewCSV(ovRef || M.classOverview(teacherSel.grade)), "text/csv;charset=utf-8");
      } }, "Изтегли CSV");
      wrap.appendChild(h("div", { class: "mn-card" }, h("div", { class: "mn-row mn-form" },
        h("label", { for: "mn-t-grade" }, "Клас", selG), h("label", { for: "mn-t-subj" }, "Предмет", selS), h("div", null, csvAll))));
      ovRef = renderOverview(wrap, el);
      var ncAll = notesCard(subsG.map(function (s) { return s.id; }), teacherSel.grade);
      if (ncAll) wrap.appendChild(ncAll);
      wrap.appendChild(reviewCard());
      return;
    }

    var all = classSkills(teacherSel.subject, teacherSel.grade);
    var unitIds = {}; all.forEach(function (s) { unitIds[s.unitId] = 1; });
    if (teacherSel.unit && !unitIds[teacherSel.unit]) teacherSel.unit = "";
    var selU = h("select", { id: "mn-t-unit" }, h("option", { value: "" }, "Всички раздели"));
    unitsOf(teacherSel.subject).filter(function (u) { return unitIds[u.id]; }).forEach(function (u) { var o = h("option", { value: u.id }, plain(u.title)); if (u.id === teacherSel.unit) o.selected = true; selU.appendChild(o); });
    selU.addEventListener("change", function () { teacherSel.unit = selU.value; M.renderTeacherView(el); var f = el.querySelector("#mn-t-unit"); if (f) f.focus(); });

    var skills = all.filter(function (s) { return !teacherSel.unit || s.unitId === teacherSel.unit; });
    var MAXC = 40, cut = skills.length > MAXC;
    if (cut) skills = skills.slice(0, MAXC);
    var students = (isReal() ? [] : [meRow(skills)]).concat(classRows(teacherSel.subject + "|g" + teacherSel.grade + "|" + (teacherSel.unit || "all"), skills));
    var an = M.analyzeClass(students, skills);

    var csvBtn = h("button", { type: "button", class: "mn-btn", onclick: function () {
      download("koren-klas-" + (isReal() ? "" : "DEMO-") + teacherSel.grade + "-klas-" + teacherSel.subject + "-" + dateKey() + ".csv", M.toCSV(students, skills), "text/csv;charset=utf-8");
    } }, "Изтегли CSV");
    var gmT = gradeM(teacherSel.subject, teacherSel.grade);
    wrap.appendChild(h("div", { class: "mn-card" }, h("div", { class: "mn-row mn-form" },
      h("label", { for: "mn-t-grade" }, "Клас", selG), h("label", { for: "mn-t-subj" }, "Предмет", selS), h("label", { for: "mn-t-unit" }, "Раздел", selU), h("div", null, csvBtn)),
      gmT.planned ? h("p", { class: "mn-muted", style: { margin: "8px 0 0" } }, plural(gmT.skills, "умение", "умения") + " с урок. Още " + gmT.planned +
        " от програмата за " + gradeLabel(teacherSel.grade) + " предстоят — урокът се подготвя.") : null));

    // препоръка + рискове + групи
    var grid = h("div", { class: "mn-grid" });
    var rec = h("section", { class: "mn-card", "aria-labelledby": "mn-h-rec" }, h("h2", { id: "mn-h-rec", text: "Следващ урок за класа" }));
    if (an.recs.length) {
      an.recs.forEach(function (x, i) {
        rec.appendChild(h("p", null, h("b", null, (i === 0 ? "Препоръка: " : "Алтернатива: ") + plain(x.skill.title)),
          h("br"), h("span", { class: "mn-muted" }, "Готови: " + x.ready + " от " + x.total + " ученици. Още не са поне „Запознат“: " + x.need + ".")));
      });
      if (an.recs[0].ready < an.recs[0].total * 0.25 && !teacherSel.unit)
        rec.appendChild(h("p", { class: "mn-muted" }, "Класът е на различни места в курса, затова готовите за едно умение са малко. Избери раздел горе за по-точна препоръка."));
      rec.appendChild(h("p", { class: "mn-muted", style: { fontSize: ".88rem" } }, "Как се брои „готов“: ученикът е поне „Запознат“ с предпоставките на умението и с предишното умение в курса, но самото умение още не е поне „Запознат“. Препоръчваме умението с най-много готови ученици."));
      rec.appendChild(link("#/skill/" + encodeURIComponent(an.recs[0].skill.id), "Отвори урока", "mn-btn mn-ghost"));
    } else rec.appendChild(h("p", { class: "mn-muted", text: "Класът владее всички избрани умения." }));
    grid.appendChild(rec);

    var rk = h("section", { class: "mn-card", "aria-labelledby": "mn-h-risk" }, h("h2", { id: "mn-h-risk", text: "Нужна е подкрепа (" + an.risk.length + ")" }));
    var ul = h("ul", { class: "mn-list" });
    an.risk.forEach(function (r) { ul.appendChild(h("li", null, h("b", null, r.name), h("span", { class: "mn-why mn-risk" }, r.why.join(" · ")))); });
    if (!an.risk.length) ul.appendChild(h("li", { class: "mn-muted" }, "Засега никой няма нужда от допълнителна подкрепа."));
    rk.appendChild(ul);
    grid.appendChild(rk);

    var gr = h("section", { class: "mn-card", "aria-labelledby": "mn-h-grp" }, h("h2", { id: "mn-h-grp", text: "Групи за работа" }));
    gr.appendChild(h("p", { class: "mn-muted", text: "Ученици, които се затрудняват с едно и също умение. Подходящо за 10-минутен мини-урок." }));
    an.groups.forEach(function (g) {
      gr.appendChild(h("div", { class: "mn-entry" }, h("b", null, plain(g.skill.title) + " (" + g.names.length + ")"), h("p", null, g.names.join(", "))));
    });
    if (!an.groups.length) gr.appendChild(h("p", { class: "mn-muted", text: "Няма общи затруднения." }));
    grid.appendChild(gr);
    wrap.appendChild(grid);

    // топлинна карта
    var heat = h("section", { class: "mn-card", "aria-labelledby": "mn-h-heat" }, h("h2", { id: "mn-h-heat", text: "Карта: ученици × умения" }));
    if (cut) heat.appendChild(h("p", { class: "mn-muted", text: "Показани са първите " + MAXC + " умения. Избери раздел, за да видиш останалите." }));
    heat.appendChild(legend());
    var table = h("table", { class: "mn-heat" });
    table.appendChild(h("caption", { class: "mn-muted", style: { textAlign: "left" } }, "Нива на усвояване" + (isReal() ? "" : " (ДЕМО)") + ". Последните колони: точност и дни без активност."));
    var trh = h("tr", null, h("th", { scope: "col", class: "mn-name" }, "Ученик"));
    skills.forEach(function (s) { trh.appendChild(h("th", { scope: "col", class: "mn-sk", title: plain(s.title) }, plain(s.title))); });
    trh.appendChild(h("th", { scope: "col" }, "%"));
    trh.appendChild(h("th", { scope: "col", title: "Дни без активност" }, "дни"));
    table.appendChild(h("thead", null, trh));
    var tb = h("tbody");
    students.forEach(function (st) {
      var tr = h("tr", { class: st.me ? "mn-me" : st.unbacked ? "mn-unbacked" : null },
        h("td", { class: "mn-name", title: st.unbacked ? unbackedWhy(st.unbacked) : null }, st.me ? "Аз (истински)" : st.name + (st.unbacked ? " ⚠" : "")));
      st.cells.forEach(function (c, j) {
        var lab = st.name + " — " + plain(skills[j].title) + ": " + levelName(c.level) + (c.attempts ? " (" + c.correct + "/" + c.attempts + ")" : "") + (c.overdue ? ", за преговор" : "") + (c.unbacked ? ", без решени задачи" : "");
        tr.appendChild(h("td", { class: "mn-c mn-l" + c.level + (c.unbacked ? " mn-unb" : ""), title: lab, "aria-label": lab }, c.unbacked ? "?" : c.overdue ? "↻" : ""));
      });
      tr.appendChild(h("td", { class: st.attempts >= 20 && st.accuracy < 0.55 ? "mn-risk" : null }, st.attempts ? Math.round(st.accuracy * 100) + "" : "—"));
      tr.appendChild(h("td", { class: st.lastActive != null && st.lastActive >= 7 ? "mn-risk" : null }, st.lastActive == null ? "—" : String(st.lastActive)));
      tb.appendChild(tr);
    });
    table.appendChild(tb);
    var tf = h("tr", null, h("td", { class: "mn-name" }, "Класът ≥ Запознат"));
    an.avg.forEach(function (a) { tf.appendChild(h("td", null, a + "")); });
    tf.appendChild(h("td")); tf.appendChild(h("td"));
    table.appendChild(h("tfoot", null, tf));
    heat.appendChild(h("div", { class: "mn-heat-wrap" }, table));
    heat.appendChild(h("p", { class: "mn-muted", text: "↻ — умението чака преговор." + (isReal() ? " ? — ниво без нито една решена задача (файлът може да е променен)." : "") + " Задръж мишката над клетка за подробности." }));
    wrap.appendChild(heat);
    var nc = notesCard([teacherSel.subject], teacherSel.grade);
    if (nc) wrap.appendChild(nc);
    wrap.appendChild(reviewCard());
  };

  /* закачаме се към ядрото, щом е налично */
  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { injectStyle(); hookEngine(); });
    else { injectStyle(); hookEngine(); }
  }
  hookEngine();

  K.mentor = M;
})(window.KOREN);
