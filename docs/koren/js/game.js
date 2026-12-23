/* Корен — игрови елементи (спецификация, раздел 16.2). Собственик: агент „Игра“.
 * „Успех“ (✦) за учене, постижения с емотикони, албум, аватар по части и Голяма награда.
 * Каталогът е в data/rewards.js (KOREN.rewards). Стилът – в css/game.css.
 * Без случайни награди, покупки, реклами и класиране между деца. Без натиск и заплахи за загуба.
 *
 * API (KOREN.game):
 *   onEvent(type, data) → {type, success, total, unlocked:[…], grand, messages:[…], reason?}
 *     type: "task-correct" {skillId, key?, exercise?, usedHint?, noPoints?}
 *           "level-up"     {skillId, oldLevel, newLevel, inferred?}  (слуша се и сам от engine.on("levelup"))
 *           "checkup-done" {total, correct, up?, down?, changes?}
 *           "exam-paper-done" {paperId, correct, total, exam?}
 *           "experience-opened" {id, app?}
 *           "task-revealed" {skillId, key}  (верният отговор е показан – после задачата не дава ✦)
 *           "streak"       {date?}  (ден с учене)
 *   state() · achievements() · rules() · exportState() · importState(obj|json) · reset()
 *   setDailyCap(n|null) · setAvatar(part, id) · avatarSVG(avatar?, opts?)
 *   renderAvatar(el, {editable}) · renderAlbum(el) · renderMini(el) · toast(msg, {emoji, timeout})
 *   attach(engine) · config({albumHref, autoToast})
 * Пази се в localStorage под ключ "koren.game.v1" (за други профили на устройството – "koren.game.v1.pN", виж engine.profileKey).
 */
window.KOREN = window.KOREN || {};
(function (K) {
  "use strict";

  var KEY = "koren.game.v1";
  var CAP_MSG = "Днес събра много ✦. Ученето продължава да качва нивата на уменията.";
  var cfg = { albumHref: "#/album", autoToast: true };

  /* ---------------- Време и дни ---------------- */
  var nowFn = function () { return Date.now(); };
  function now() { return nowFn(); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function dateKey(t) { var d = new Date(t); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function keyDate(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(k, n) { var d = keyDate(k); d.setDate(d.getDate() + n); return dateKey(d.getTime()); }
  function weekKey(k) { var d = keyDate(k); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return dateKey(d.getTime()); }
  function isDateKey(k) { return typeof k === "string" && /^\d{4}-\d{2}-\d{2}$/.test(k); }
  function humanDate(k) { var p = k.split("-"); return (+p[2]) + "." + p[1] + "." + p[0]; }
  function today() { return dateKey(now()); }

  /* ---------------- Помощни ---------------- */
  function isObj(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
  function clone(x) { return JSON.parse(JSON.stringify(x)); }
  function int(x, lo, hi, def) { x = Math.round(+x); if (!isFinite(x)) return def; return Math.max(lo, Math.min(hi, x)); }
  function hash(str) {
    var h = 5381; str = String(str);
    for (var i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    return h.toString(36);
  }
  function pl(n, one, many) { return n + " " + (n === 1 ? one : many); }
  function R() { return (K.rewards && K.rewards.rules) || {}; }
  function catalog() { return K.rewards || { achievements: [], groups: [], avatarParts: {}, freeParts: [], avatarDefault: {}, grand: null }; }
  function rule(name, def) { var r = R(); return r[name] == null ? def : r[name]; }

  /* ---------------- Хранилище ---------------- */
  var ls = null;
  try { ls = window.localStorage; var probe = KEY + ".probe"; ls.setItem(probe, "1"); ls.removeItem(probe); } catch (e) { ls = null; }

  function newId() {
    // Номер на браузъра – само за кода на Голямата награда. Не е лична информация.
    var a = "abcdefghijkmnpqrstuvwxyz23456789", s = "";
    for (var i = 0; i < 10; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return s;
  }
  function emptyState() {
    return {
      v: 1, id: newId(), created: today(), success: 0,
      todayGot: { date: "", got: 0, capNoted: false },
      tasks: {}, levels: {}, exams: {}, exps: {}, checkups: {},
      counts: { tasks: 0, bestCheckupUp: 0 },
      days: {}, bestStreak: 0, unlocked: {}, grand: null,
      avatar: clone(catalog().avatarDefault || {}),
      // T05-6: по подразбиране таван 200 ✦ на ден; възрастен може да го смени в албума.
      settings: { dailyCap: rule("dailyCapDefault", 200), capSet: false }, log: []
    };
  }
  function partIds(cat) { var p = catalog().avatarParts[cat]; return p ? p.items.map(function (x) { return x.id; }) : []; }
  function sanitize(o) {
    if (!isObj(o) || o.v !== 1) return null;
    var S = emptyState();
    if (typeof o.id === "string" && /^[a-z0-9]{4,20}$/.test(o.id)) S.id = o.id;
    if (isDateKey(o.created)) S.created = o.created;
    S.success = int(o.success, 0, 1e9, 0);
    if (isObj(o.todayGot) && isDateKey(o.todayGot.date)) S.todayGot = { date: o.todayGot.date, got: int(o.todayGot.got, 0, 1e6, 0), capNoted: !!o.todayGot.capNoted };
    var idRe = /^[a-z][a-z0-9-]*\.[a-z0-9.-]+$/;
    if (isObj(o.tasks)) Object.keys(o.tasks).forEach(function (k) {
      if (idRe.test(k) && Array.isArray(o.tasks[k])) S.tasks[k] = o.tasks[k].filter(function (h) { return typeof h === "string" && h.length < 20; }).slice(-300);
    });
    if (isObj(o.levels)) Object.keys(o.levels).forEach(function (k) { if (idRe.test(k)) { var l = int(o.levels[k], 0, 4, 0); if (l) S.levels[k] = l; } });
    if (isObj(o.exams)) Object.keys(o.exams).forEach(function (k) {
      var x = o.exams[k];
      if (k.length < 120 && isObj(x)) S.exams[k] = { best: int(x.best, 0, 1000, 0), total: int(x.total, 1, 1000, 1), date: isDateKey(x.date) ? x.date : today(),
        first: x.first == null ? int(x.best, 0, 1000, 0) : int(x.first, 0, 1000, 0), ok: x.ok !== false };
    });
    if (isObj(o.exps)) Object.keys(o.exps).forEach(function (k) {
      var x = o.exps[k];
      if (k.length < 120 && isObj(x)) S.exps[k] = { date: isDateKey(x.date) ? x.date : today(), app: typeof x.app === "string" ? x.app.slice(0, 20) : "" };
    });
    if (isObj(o.checkups)) Object.keys(o.checkups).forEach(function (k) { if (isDateKey(k)) S.checkups[k] = int(o.checkups[k], 0, 10000, 0); });
    if (isObj(o.counts)) { S.counts.tasks = int(o.counts.tasks, 0, 1e7, 0); S.counts.bestCheckupUp = int(o.counts.bestCheckupUp, 0, 1e4, 0); }
    if (isObj(o.days)) Object.keys(o.days).sort().slice(-1000).forEach(function (k) {
      var d = o.days[k];
      if (isDateKey(k) && isObj(d)) S.days[k] = { t: int(d.t, 0, 1e6, 0), l: int(d.l, 0, 1e6, 0), s: int(d.s, 0, 1e7, 0) };
    });
    S.bestStreak = int(o.bestStreak, 0, 1e5, 0);
    var known = {};
    catalog().achievements.forEach(function (a) { known[a.id] = 1; });
    if (isObj(o.unlocked)) Object.keys(o.unlocked).forEach(function (k) { if (known[k] && isDateKey(o.unlocked[k])) S.unlocked[k] = o.unlocked[k]; });
    if (isObj(o.grand) && isDateKey(o.grand.date) && typeof o.grand.code === "string" && /^[A-Z0-9-]{6,24}$/.test(o.grand.code)) S.grand = { date: o.grand.date, code: o.grand.code };
    if (isObj(o.avatar)) Object.keys(S.avatar).forEach(function (cat) {
      if (partIds(cat).indexOf(o.avatar[cat]) >= 0) S.avatar[cat] = o.avatar[cat];
    });
    // Стар запис без capSet: число е избор на възрастен (старото подразбиране беше „без таван“) – пазим го.
    if (isObj(o.settings) && (o.settings.capSet === true || typeof o.settings.dailyCap === "number")) { var c = o.settings.dailyCap; S.settings.dailyCap = c == null ? null : int(c, 10, 100000, null); S.settings.capSet = true; }
    if (Array.isArray(o.log)) S.log = o.log.filter(function (x) { return isObj(x) && isDateKey(x.d) && typeof x.w === "string"; })
      .slice(-40).map(function (x) { return { d: x.d, n: int(x.n, 0, 1e6, 0), w: x.w.slice(0, 20) }; });
    return S;
  }

  var S = null, mem = null;
  // Р1-В3: всеки профил има своя игра.
  function key() { var e = K.engine; return e && typeof e.profileKey === "function" ? e.profileKey(KEY) : KEY; }
  function load() {
    var raw = null;
    try { raw = ls ? ls.getItem(key()) : mem; } catch (e) { raw = mem; }
    var obj = null;
    if (raw) { try { obj = sanitize(JSON.parse(raw)); } catch (e) { obj = null; } }
    S = obj || emptyState();
  }
  function st() { if (!S) load(); return S; }
  // Друг раздел е записал играта: взимаме неговия запис (доклад 15, т. 6).
  if (typeof window !== "undefined" && window.addEventListener) {
    window.addEventListener("storage", function (ev) {
      if (!ev || !ls || ev.storageArea !== ls || ev.key !== key() || ev.newValue == null) return;
      var o = null;
      try { o = sanitize(JSON.parse(ev.newValue)); } catch (e) { o = null; }
      if (o) { S = o; mem = ev.newValue; }
    });
  }
  function save() {
    var raw = JSON.stringify(st());
    mem = raw;
    if (ls) { try { ls.setItem(key(), raw); } catch (e) { /* няма място – остава в паметта */ } }
  }

  /* ---------------- Контекст (умения и клончета от ядрото) ---------------- */
  var ctxOverride = null, cache = {}, cacheSig = -1;
  function E() { return K.engine; }
  function practicable(id) { var e = E(); return e && e.isPracticable ? e.isPracticable(id) : true; }
  var defaultCtx = {
    skills: function (f) {
      var e = E(); if (!e || !e.getSkills) return [];
      var q = {}; if (f.subject) q.subject = f.subject; if (f.grade != null) q.grade = f.grade;
      return e.getSkills(q).map(function (s) { return s.id; }).filter(practicable);
    },
    branchSkills: function (id) { var e = E(); return e && e.branchSkills ? e.branchSkills(id).filter(practicable) : []; },
    branches: function (kind) { var e = E(); return e && e.branches ? e.branches({ kind: kind }).map(function (b) { return b.id; }) : []; },
    skill: function (id) { var e = E(); var s = e && e.getSkill ? e.getSkill(id) : null; return s ? { subject: s.subject, grade: s.grade } : null; },
    subjects: function () { var e = E(); return e && e.getSubjects ? e.getSubjects().map(function (s) { return s.id; }) : []; },
    // Минути учене (време за решаване на задачи) – от ядрото.
    minutes: function () { var e = E(); var t = e && e.totals ? e.totals() : null; return t ? +t.minutes || 0 : 0; }
  };
  function ctx() { return ctxOverride || defaultCtx; }
  function cached(key, fn) {
    var sig = (K.content && K.content.skills ? K.content.skills.length : 0) + (ctxOverride ? 1e7 : 0);
    if (sig !== cacheSig) { cache = {}; cacheSig = sig; }
    if (!(key in cache)) { var v = fn(); if (v && v.length === 0) return v; cache[key] = v; }
    return cache[key];
  }
  function listSkills(f) { return cached("s|" + (f.subject || "") + "|" + (f.grade == null ? "" : f.grade), function () { return ctx().skills(f); }); }
  function listBranch(id) { return cached("b|" + id, function () { return ctx().branchSkills(id); }); }
  function listBranches(kind) { return cached("k|" + kind, function () { return ctx().branches(kind); }); }
  function metaOf(id) { var c = cached("m|" + id, function () { var m = ctx().skill(id); return m ? [m] : []; }); return c[0] || null; }

  /* ---------------- Условия ---------------- */
  // Доклад 15, т. 5: брои се сегашното ниво (забравено умение вече не е „доказано“). Постиженията, взети веднъж, остават.
  function lv(id) {
    var g = st().levels[id] || 0, e = E();
    if (!g || !e || typeof e.getSkillState !== "function") return g;
    var cur = e.getSkillState(id);
    return cur && typeof cur.level === "number" ? Math.min(g, cur.level) : g;
  }
  function countAt(ids, level) { var n = 0; for (var i = 0; i < ids.length; i++) if (lv(ids[i]) >= level) n++; return n; }
  function need(len, pct) { return Math.ceil(len * (pct == null ? 100 : pct) / 100); }
  function res(ok, cur, nd, note) { return { ok: !!ok, cur: Math.min(cur, nd), need: nd, note: note || "" }; }

  function evalCond(c) {
    var s = st();
    switch (c && c.type) {
      case "tasks": return res(s.counts.tasks >= c.n, s.counts.tasks, c.n);
      case "hours": {
        var mins = ctx().minutes ? +ctx().minutes() || 0 : 0;
        return res(mins >= c.n * 60, Math.floor(mins / 60), c.n);
      }
      case "levels": {
        var n = 0;
        Object.keys(s.levels).forEach(function (id) {
          if (s.levels[id] < c.level) return;
          if (c.subject || c.grades) {
            var m = metaOf(id); if (!m) return;
            if (c.subject && m.subject !== c.subject) return;
            if (c.grades && !(m.grade >= c.grades[0] && m.grade <= c.grades[1])) return;
          }
          n++;
        });
        return res(n >= c.n, n, c.n);
      }
      case "subjects": {
        var seen = {};
        Object.keys(s.levels).forEach(function (id) { if (s.levels[id] >= c.level) { var m = metaOf(id); if (m) seen[m.subject] = 1; } });
        var k = Object.keys(seen).length;
        return res(k >= c.n, k, c.n);
      }
      case "grade": {
        var ids = listSkills({ subject: c.subject, grade: c.grade });
        if (!ids.length) return res(false, 0, 0, "няма умения");
        var nd = need(ids.length, c.pct), cur = countAt(ids, c.level);
        return res(cur >= nd, cur, nd);
      }
      case "anyGrade": {
        var best = null, min = c.minSkills || 1;
        var groupsList = [];
        var g0 = Math.max(1, Math.min(12, c.minGrade | 0 || 1));
        if (c.allSubjects) for (var g = g0; g <= 12; g++) groupsList.push({ f: { grade: g }, label: g + ". клас" });
        else ctx().subjects().forEach(function (sub) { for (var g2 = g0; g2 <= 12; g2++) groupsList.push({ f: { subject: sub, grade: g2 }, label: g2 + ". клас", sub: sub }); });
        groupsList.forEach(function (G) {
          var list = listSkills(G.f);
          if (list.length < min) return;
          var nd2 = need(list.length, c.pct), cur2 = countAt(list, c.level), r = cur2 / nd2;
          if (!best || r > best.r) best = { r: r, cur: cur2, need: nd2, label: G.label, sub: G.sub };
        });
        if (!best) return res(false, 0, 0, "няма умения");
        var subName = "";
        if (best.sub && E() && E().getSubject) { var so = E().getSubject(best.sub); subName = so ? so.name + ", " : ""; }
        return res(best.cur >= best.need, best.cur, best.need, "най-близо: " + subName + best.label);
      }
      case "branch": {
        var bl = listBranch(c.id);
        if (!bl.length) return res(false, 0, 0, "няма умения");
        var nd3 = need(bl.length, c.pct), cur3 = countAt(bl, c.level);
        return res(cur3 >= nd3, cur3, nd3);
      }
      case "branchKind": {
        var done = 0;
        listBranches(c.kind).forEach(function (id) {
          var l = listBranch(id);
          if (l.length && countAt(l, c.level) >= need(l.length, c.pct)) done++;
        });
        return res(done >= c.n, done, c.n);
      }
      case "checkups": { var ck = Object.keys(s.checkups).length; return res(ck >= c.n, ck, c.n); }
      case "checkupUp": return res(s.counts.bestCheckupUp >= c.n, s.counts.bestCheckupUp, c.n);
      case "exams": { var ex = Object.keys(s.exams).filter(function (k) { return s.exams[k].ok !== false; }).length; return res(ex >= c.n, ex, c.n); }
      case "examPct": {
        var bp = 0;
        Object.keys(s.exams).forEach(function (k) { var x = s.exams[k]; if (x.ok !== false) bp = Math.max(bp, Math.floor(100 * (x.first == null ? x.best : x.first) / x.total)); });
        return res(bp >= c.pct, bp, c.pct, "%");
      }
      case "experiences": { var xp = Object.keys(s.exps).length; return res(xp >= c.n, xp, c.n); }
      case "experienceApps": {
        var apps = {};
        Object.keys(s.exps).forEach(function (k) { apps[s.exps[k].app] = 1; });
        var have = c.apps.filter(function (a) { return apps[a]; }).length;
        return res(have >= c.apps.length, have, c.apps.length);
      }
      case "streak": { var b = Math.max(s.bestStreak, streakInfo().days); return res(b >= c.n, b, c.n); }
      case "activeDays": { var ad = Object.keys(s.days).length; return res(ad >= c.n, ad, c.n); }
      case "any": case "all": {
        var rs = (c.of || []).map(evalCond);
        var ok = c.type === "any" ? rs.some(function (r) { return r.ok; }) : rs.every(function (r) { return r.ok; });
        var pick = rs.slice().sort(function (a, b2) { return (b2.need ? b2.cur / b2.need : 0) - (a.need ? a.cur / a.need : 0); })[0] || res(false, 0, 0);
        return res(ok, pick.cur, pick.need, pick.note);
      }
    }
    return res(false, 0, 0, "непознато условие");
  }

  /* ---------------- Поредица дни (с почивни дни) ---------------- */
  function streakInfo() {
    var s = st(), t = today(), rest = rule("restDaysPerWeek", 2);
    var keys = Object.keys(s.days).sort(), first = keys[0];
    var info = { days: 0, best: s.bestStreak, activeToday: !!s.days[t], restUsed: 0, restLeft: rest, rest: rest };
    if (!first) return info;
    var d = s.days[t] ? t : addDays(t, -1), n = 0, missed = {};
    for (var i = 0; i < 2000 && d >= first; i++) {
      if (s.days[d]) n++;
      else { var w = weekKey(d); missed[w] = (missed[w] || 0) + 1; if (missed[w] > rest) break; }
      d = addDays(d, -1);
    }
    var used = 0;
    for (var x = weekKey(t); x < t; x = addDays(x, 1)) if (x >= first && !s.days[x]) used++;
    info.days = n; info.best = Math.max(s.bestStreak, n);
    info.restUsed = Math.min(used, rest); info.restLeft = Math.max(0, rest - used);
    return info;
  }

  /* ---------------- „Успех“ ---------------- */
  function day(k) { var s = st(); k = k || today(); return s.days[k] || (s.days[k] = { t: 0, l: 0, s: 0 }); }
  function markDay(k) {
    var s = st(); day(k);
    var keys = Object.keys(s.days);
    if (keys.length > 1000) keys.sort().slice(0, keys.length - 1000).forEach(function (x) { delete s.days[x]; });
    s.bestStreak = Math.max(s.bestStreak, streakInfo().days);
  }
  function award(n, why, out) {
    var s = st(); if (!(n > 0)) return 0;
    var t = today();
    if (s.todayGot.date !== t) s.todayGot = { date: t, got: 0, capNoted: false };
    var cap = s.settings.dailyCap, give = n;
    if (cap) give = Math.max(0, Math.min(n, cap - s.todayGot.got));
    if (give < n) { out.reason = out.reason || "cap"; if (!s.todayGot.capNoted) { s.todayGot.capNoted = true; out.messages.push(CAP_MSG); } }
    if (!give) return 0;
    s.todayGot.got += give; s.success += give; day().s += give;
    s.log.push({ d: t, n: give, w: why }); if (s.log.length > 40) s.log = s.log.slice(-40);
    out.success += give;
    return give;
  }

  function normType(t) {
    t = String(t || "").toLowerCase();
    return { levelup: "level-up", "level-up": "level-up", "task-correct": "task-correct", "checkup-done": "checkup-done",
      "exam-paper-done": "exam-paper-done", "task-revealed": "task-revealed", "experience-opened": "experience-opened", streak: "streak" }[t] || null;
  }
  function str(x, max) { return typeof x === "string" ? x.slice(0, max || 160) : (typeof x === "number" ? String(x) : ""); }

  function onEvent(type, data) {
    var s = st(); data = isObj(data) ? data : {};
    var out = { type: normType(type) || String(type), success: 0, total: 0, unlocked: [], grand: false, messages: [] };
    var r = R();
    switch (out.type) {
      case "task-correct": {
        var sid = str(data.skillId);
        if (!sid) { out.reason = "no-skill"; break; }
        var ex = isObj(data.exercise) ? data.exercise : null;
        var key = data.key != null ? String(data.key) : (ex ? (ex.prompt || "") + "|" + JSON.stringify(ex.answer) : "");
        if (!key) { out.reason = "no-key"; markDay(); break; }
        var h = hash(sid + "|" + key), list = s.tasks[sid] || (s.tasks[sid] = []);
        markDay();
        if (list.indexOf(h) >= 0) { out.reason = "repeat"; break; }
        // T05-1: задача без ✦ (повторение, изпит с вече видян ключ) не се брои и за Голямата награда.
        if (data.noPoints) { out.reason = "repeat"; break; }
        list.push(h); if (list.length > 300) list.shift();
        s.counts.tasks++; day().t++;
        // Доклад 15, т. 2: задачите в изпит носят ✦ само накрая (10 + 2 за вярна), не и след всяка задача.
        if (data.examTask) { out.reason = "exam-task"; break; }
        // Г-03: тестът за напредъка дава ✦ за верните задачи накрая и само при поне 40 % верни (checkup-done, earned).
        if (data.atEnd) { out.reason = "at-end"; break; }
        award(data.usedHint ? rule("taskHint", 1) : rule("task", 2), "task", out);
        break;
      }
      // T05-4: верният отговор е бил показан (грешка или „Не знам“). Задачата се помни като видяна: по-късно вярно
      // решение не дава ✦ и не се брои за Голямата награда.
      case "task-revealed": {
        var rsid = str(data.skillId), rkey = data.key != null ? String(data.key) : "";
        if (!rsid || !rkey) { out.reason = "no-key"; break; }
        var rh = hash(rsid + "|" + rkey), rl = s.tasks[rsid] || (s.tasks[rsid] = []);
        if (rl.indexOf(rh) < 0) { rl.push(rh); if (rl.length > 300) rl.shift(); }
        out.reason = "revealed";
        markDay();
        save();
        return out;
      }
      case "level-up": {
        var id = str(data.skillId);
        var nl = int(data.newLevel != null ? data.newLevel : data.level, 0, 4, 0), prev = s.levels[id] || 0;
        if (!id || nl <= prev) { out.reason = "known"; break; }
        // Доклад 15, т. 13: ниво „по извод“ (от теста за ниво) не се брои за постижения.
        if (data.inferred) { out.reason = "inferred"; break; }
        s.levels[id] = nl;
        markDay(); day().l++;
        var pts = 0, table = r.level || { 2: 5, 3: 10, 4: 15 };
        for (var L = prev + 1; L <= nl; L++) pts += table[L] || 0;
        award(pts, "level", out);
        break;
      }
      case "checkup-done": {
        var total = int(data.total, 0, 10000, 0);
        var up = data.up != null ? int(data.up, 0, 10000, 0)
          : (Array.isArray(data.changes) ? data.changes.filter(function (c) { return c && c.newLevel > c.oldLevel; }).length : 0);
        if (!total) { out.reason = "empty"; break; }
        var t = today(), already = t in s.checkups;
        markDay();
        s.counts.bestCheckupUp = Math.max(s.counts.bestCheckupUp, up);
        if (data.low) { out.reason = "low-score"; break; }
        award(rule("task", 2) * int(data.earned, 0, total, 0), "task", out);
        if (total < rule("checkupMin", 10)) { out.reason = "short"; break; }
        // Молба на Б (T06-6): тест само с „Не знам“ или без нито един верен отговор не дава ✦.
        var ansd = data.answered == null ? total : int(data.answered, 0, total, 0);
        if (int(data.correct, 0, total, 0) < 1 || ansd * 2 < total) { out.reason = "not-tried"; break; }
        s.checkups[t] = Math.max(s.checkups[t] || 0, up);
        if (already) { out.reason = "repeat"; break; }
        award(rule("checkup", 5), "checkup", out);
        break;
      }
      case "exam-paper-done": {
        var pid = str(data.paperId, 120), tot = int(data.total, 0, 1000, 0), cor = int(data.correct, 0, tot, 0);
        if (!pid || !tot) { out.reason = "empty"; break; }
        markDay();
        // T05-1: ✦ и постижения само за първото истинско решаване: поне половината задачи с отговор (не „Не знам“)
        // и поне една вярна. Повторно решаване (ключът вече е видян) не дава ✦ и не брои за „Половината“.
        var old = s.exams[pid], answered = data.answered == null ? tot : int(data.answered, 0, tot, 0);
        var tried = answered * 2 >= tot && cor >= 1, p2 = 0;
        if (old) {
          old.best = Math.max(old.best, cor); old.total = tot;
          if (!old.ok && tried && !data.repeat) { old.ok = true; old.first = cor; p2 = rule("examFirst", 10) + rule("examTask", 2) * cor; }
        } else if (!tried) { out.reason = "not-tried"; break; }
        else {
          s.exams[pid] = { best: cor, total: tot, date: today(), first: data.repeat ? 0 : cor, ok: !data.repeat };
          if (!data.repeat) p2 = rule("examFirst", 10) + rule("examTask", 2) * cor;
        }
        if (!p2) { out.reason = "repeat"; break; }
        award(p2, "exam", out);
        break;
      }
      case "experience-opened": {
        var xid = str(data.id, 120);
        if (!xid) { out.reason = "empty"; break; }
        markDay();
        if (s.exps[xid]) { out.reason = "repeat"; break; }
        // T05-2: в браузъра ✦ идват, когато ученикът се върне след поне минута в преживяването (не за клик).
        if (!data.done && typeof document !== "undefined" && document.addEventListener) {
          xpPending[xid] = { t: now(), app: str(data.app, 20) };
          watchReturn();
          out.reason = "pending";
          break;
        }
        s.exps[xid] = { date: today(), app: str(data.app, 20) || (xid.split(".")[1] || "") };
        award(rule("experience", 3), "xp", out);
        break;
      }
      case "streak": markDay(isDateKey(data.date) ? data.date : undefined); break;
      default: out.reason = "unknown";
    }
    checkAchievements(out);
    save();
    out.total = s.success;
    if (cfg.autoToast) announce(out);
    return out;
  }

  // T05-2: отворени 3D преживявания чакат връщане в „Корен“. Брои се времето от отварянето до връщането.
  var xpPending = {}, xpWatching = false;
  function settleExperiences() {
    if (typeof document !== "undefined" && document.visibilityState === "hidden") return;
    var min = rule("experienceMinSec", 60) * 1000, best = null;
    Object.keys(xpPending).forEach(function (id) {
      var p = xpPending[id];
      if (!p.away) return;                       // още не е излизал от страницата
      delete xpPending[id];
      // T05-2: едно връщане носи ✦ най-много за една сцена – последната отворена, гледана поне минута.
      if (now() - p.t >= min && (!best || p.t > best.p.t)) best = { id: id, p: p };
    });
    if (best) onEvent("experience-opened", { id: best.id, app: best.p.app, done: true });
  }
  function markAway() { Object.keys(xpPending).forEach(function (id) { xpPending[id].away = true; }); }
  function watchReturn() {
    if (xpWatching || typeof document === "undefined" || !document.addEventListener) return;
    xpWatching = true;
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") markAway(); else settleExperiences(); });
    if (typeof window !== "undefined" && window.addEventListener) {
      window.addEventListener("blur", markAway);
      window.addEventListener("focus", settleExperiences);
    }
  }

  /* ---------------- Постижения и Голяма награда ---------------- */
  function grandCode(s, date) {
    var a = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", h = hash("grand|" + s.id + "|" + date), out = "";
    for (var i = 0; i < 8; i++) { h = hash(h + i); out += a.charAt(parseInt(h, 36) % a.length); }
    return "KOREN-" + out.slice(0, 4) + "-" + out.slice(4);
  }
  function checkAchievements(out) {
    var s = st(), t = today();
    catalog().achievements.forEach(function (a) {
      if (s.unlocked[a.id]) return;
      if (evalCond(a.when).ok) { s.unlocked[a.id] = t; out.unlocked.push(publicAch(a)); }
    });
    var g = catalog().grand;
    if (g && !s.grand && evalCond(g.when).ok) { s.grand = { date: t, code: grandCode(s, t) }; out.grand = true; }
  }
  function partInfo(id) {
    if (!id) return null;
    var cat = id.split(".")[0], p = catalog().avatarParts[cat];
    var it = p ? p.items.filter(function (x) { return x.id === id; })[0] : null;
    return it ? { id: id, category: cat, categoryTitle: p.title, label: it.label } : null;
  }
  function publicAch(a) {
    return { id: a.id, emoji: a.emoji, title: a.title, need: a.need, group: a.group, ages: a.ages, avatar: partInfo(a.avatar) };
  }
  function achievements() {
    var s = st();
    return catalog().achievements.map(function (a) {
      var p = publicAch(a), r = evalCond(a.when);
      p.unlocked = !!s.unlocked[a.id]; p.date = s.unlocked[a.id] || null;
      p.progress = { cur: p.unlocked ? r.need : r.cur, need: r.need, note: r.note };
      return p;
    });
  }
  function unlockedParts() {
    var s = st(), set = {};
    (catalog().freeParts || []).forEach(function (id) { set[id] = 1; });
    catalog().achievements.forEach(function (a) { if (a.avatar && s.unlocked[a.id]) set[a.avatar] = 1; });
    var g = catalog().grand; if (g && g.avatar && s.grand) set[g.avatar] = 1;
    return set;
  }
  function unlockSource(partId) {
    var a = catalog().achievements.filter(function (x) { return x.avatar === partId; })[0];
    if (a) return { title: a.title, need: a.need, emoji: a.emoji };
    var g = catalog().grand;
    if (g && g.avatar === partId) return { title: g.title, need: g.need, emoji: g.emoji };
    return null;
  }

  /* ---------------- Връзка с ядрото ---------------- */
  var attached = null;
  function syncFromEngine(quiet) {
    var e = E(); if (!e || !e.exportProgress) return [];
    var obj; try { obj = JSON.parse(e.exportProgress()); } catch (err) { return []; }
    var s = st();
    if (isObj(obj.skills)) Object.keys(obj.skills).forEach(function (id) {
      var l = int(obj.skills[id] && obj.skills[id].level, 0, 4, 0);
      if (l > (s.levels[id] || 0)) s.levels[id] = l;   // доказано без ✦ (напр. тест за ниво) – брои се за постиженията
    });
    if (isObj(obj.activity)) Object.keys(obj.activity).forEach(function (k) {
      var a = obj.activity[k];
      if (isDateKey(k) && isObj(a) && a.correct > 0 && !s.days[k]) s.days[k] = { t: 0, l: 0, s: 0 };
    });
    s.bestStreak = Math.max(s.bestStreak, streakInfo().days);
    var out = { success: 0, unlocked: [], grand: false, messages: [] };
    checkAchievements(out);
    save();
    if (!quiet && cfg.autoToast && out.unlocked.length) {
      toast(out.unlocked.length === 1 ? "Ново постижение: " + out.unlocked[0].title : "Нови постижения от досегашното учене: " + out.unlocked.length,
        { emoji: out.unlocked[0].emoji, href: cfg.albumHref, linkText: "Виж албума" });
    }
    if (!quiet && cfg.autoToast && out.grand) grandToast();
    return out.unlocked;
  }
  function attach(engine) {
    engine = engine || E();
    if (!engine || !engine.on || attached === engine) return false;
    attached = engine;
    engine.on("levelup", function (c) { if (c && !c.inferred) onEvent("level-up", c); });
    engine.on("profile", function () { S = null; mem = null; load(); syncFromEngine(true); });
    engine.on("progress", function (p) {
      if (!p || p.profile) return;
      if (p.reset) { reset(); return; }
      if (p.finished || p.imported) syncFromEngine(false);
    });
    syncFromEngine(true);
    return true;
  }

  /* ---------------- Износ, внос, настройки ---------------- */
  function exportState() { return clone(st()); }
  function importState(json) {
    var o = json;
    if (typeof json === "string") { try { o = JSON.parse(json); } catch (e) { return false; } }
    var clean = sanitize(o);
    if (!clean) return false;
    // Доклад 15, т. 8: ✦ не може да е повече от възможното за решените задачи и нивата (с малък запас).
    var maxPts = clean.counts.tasks * rule("task", 2) + Object.keys(clean.levels).length * 30 + Object.keys(clean.exams).length * 400 +
      Object.keys(clean.exps).length * 3 + Object.keys(clean.checkups).length * 5 + 500;
    if (clean.success > maxPts) { clean.success = maxPts; clean.suspect = true; }
    S = clean; save();
    return true;
  }
  function reset() { S = emptyState(); save(); }
  function setDailyCap(n) { st().settings.dailyCap = n == null || n === "" || +n <= 0 ? null : int(n, 10, 100000, null); st().settings.capSet = true; save(); return st().settings.dailyCap; }
  function setAvatar(cat, id) {
    var s = st();
    if (!(cat in s.avatar) || partIds(cat).indexOf(id) < 0) return false;
    if (!unlockedParts()[id]) return false;
    s.avatar[cat] = id; save();
    return true;
  }
  function weekStats(startKey) {
    var s = st(), o = { tasks: 0, levels: 0, success: 0, days: 0 };
    for (var i = 0; i < 7; i++) { var d = s.days[addDays(startKey, i)]; if (d) { o.tasks += d.t; o.levels += d.l; o.success += d.s; o.days++; } }
    return o;
  }
  function state() {
    var s = st(), t = today(), wk = weekKey(t);
    var unl = Object.keys(s.unlocked);
    return {
      success: s.success, todaySuccess: s.todayGot.date === t ? s.todayGot.got : 0, dailyCap: s.settings.dailyCap,
      tasks: s.counts.tasks, levels: clone(s.levels), streak: streakInfo(),
      thisWeek: weekStats(wk), lastWeek: weekStats(addDays(wk, -7)),
      unlocked: unl, achievementsTotal: catalog().achievements.length,
      avatar: clone(s.avatar), grand: s.grand ? clone(s.grand) : null,
      exams: Object.keys(s.exams).length, experiences: Object.keys(s.exps).length, checkups: Object.keys(s.checkups).length,
      log: clone(s.log)
    };
  }
  function rulesText() {
    var r = R(), L = r.level || {};
    return [
      "Вярна задача, решена за първи път: " + rule("task", 2) + " ✦ (с подсказка: " + rule("taskHint", 1) + " ✦).",
      "Ново ниво на умение: „Запознат“ " + (L[2] || 0) + " ✦, „Владее“ " + (L[3] || 0) + " ✦, „Усвоено“ " + (L[4] || 0) + " ✦. Само първия път.",
      "Тест за напредъка с поне " + rule("checkupMin", 10) + " задачи: " + rule("checkup", 5) + " ✦, веднъж на ден (ако отговориш на поне половината). ✦ за верните задачи идват накрая. При под 40% верни отговори няма ✦ и нивата не се вдигат.",
      "Истински изпит: " + rule("examFirst", 10) + " ✦ и по " + rule("examTask", 2) + " ✦ за всяка вярна задача – само първия път, когато отговориш на поне половината задачи. После вече знаеш отговорите и ✦ няма.",
      "Ново 3D преживяване: " + rule("experience", 3) + " ✦, когато се върнеш след поне " + Math.round(rule("experienceMinSec", 60) / 60) + " минута в него. Брои се по една сцена наведнъж.",
      "Повторение на същите задачи не дава ✦. Времето в приложението не дава ✦.",
      "Поредицата дни: до " + rule("restDaysPerWeek", 2) + " почивни дни в седмицата не я прекъсват."
    ];
  }

  /* ---------------- Аватар (SVG) ---------------- */
  function colorOf(id) {
    var p = partInfo(id); if (!p) return "--text";
    var it = catalog().avatarParts[p.category].items.filter(function (x) { return x.id === id; })[0];
    return it.color || "--text";
  }
  function F(v) { return 'style="fill:var(' + v + ')"'; }
  function FS(f, s, w) { return 'style="fill:' + (f ? "var(" + f + ")" : "none") + ";stroke:var(" + s + ");stroke-width:" + (w || 2) + ';stroke-linecap:round;stroke-linejoin:round"'; }
  function emojiOf(id) {
    var p = partInfo(id); if (!p) return "";
    var it = catalog().avatarParts[p.category].items.filter(function (x) { return x.id === id; })[0];
    return it.emoji || "";
  }
  function star(cx, cy, r) {
    var pts = [];
    for (var i = 0; i < 10; i++) { var a = Math.PI / 5 * i - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; pts.push((cx + rr * Math.cos(a)).toFixed(1) + "," + (cy + rr * Math.sin(a)).toFixed(1)); }
    return pts.join(" ");
  }
  function avatarLabel(av) {
    var parts = ["skin", "face", "hair", "hairColor", "shirt", "hat", "glasses", "scarf", "badge", "crown"];
    return "Аватар: " + parts.map(function (c) { var p = partInfo(av[c]); return p && !/\.none$/.test(av[c]) ? p.categoryTitle.toLowerCase() + " – " + p.label.toLowerCase() : null; })
      .filter(Boolean).join(", ");
  }
  function avatarSVG(av, opts) {
    opts = opts || {};
    av = av || st().avatar;
    var d = catalog().avatarDefault || {};
    function g(c) { return av[c] || d[c] || ""; }
    var skin = colorOf(g("skin")), hairC = colorOf(g("hairColor")), shirt = colorOf(g("shirt"));
    var bg = g("bg"), hair = g("hair"), face = g("face"), hat = g("hat"), gl = g("glasses"), sc = g("scarf"), bd = g("badge"), cr = g("crown");
    var o = [];
    // Фон
    var bgFill = { "bg.sun": "--sky-soft", "bg.mountains": "--green-soft", "bg.night": "--navy" }[bg] || colorOf(bg);
    o.push('<circle cx="60" cy="60" r="60" ' + F(bgFill) + "/>");
    if (bg === "bg.sun") o.push('<circle cx="96" cy="26" r="11" ' + F("--accent") + "/>");
    if (bg === "bg.mountains") o.push('<path d="M0 92 L28 58 L48 80 L72 50 L120 96 L120 120 L0 120Z" ' + F("--teal") + '/><path d="M64 60 L72 50 L80 58 L74 56Z" ' + F("--white") + "/>");
    if (bg === "bg.night") o.push('<polygon points="' + star(22, 26, 5) + '" ' + F("--accent") + '/><polygon points="' + star(98, 34, 4) + '" ' + F("--white") + '/><circle cx="30" cy="54" r="1.6" ' + F("--white") + '/><circle cx="92" cy="14" r="1.6" ' + F("--white") + "/>");
    // Коса отзад
    if (hair === "hair.long") o.push('<path d="M28 56 C26 26 94 26 92 56 L95 98 C80 104 40 104 25 98 Z" ' + F(hairC) + "/>");
    if (hair === "hair.afro") o.push('<circle cx="60" cy="48" r="38" ' + F(hairC) + "/>");
    if (hair === "hair.buns") o.push('<circle cx="33" cy="27" r="11" ' + F(hairC) + '/><circle cx="87" cy="27" r="11" ' + F(hairC) + "/>");
    // Тяло, врат
    o.push('<path d="M18 120 C18 94 36 82 60 82 C84 82 102 94 102 120 Z" ' + F(shirt) + "/>");
    o.push('<rect x="52" y="72" width="16" height="14" rx="4" ' + F(skin) + "/>");
    // Шал
    var scC = { "scarf.orange": "--accent", "scarf.teal": "--teal", "scarf.sky": "--sky", "scarf.navy": "--navy", "scarf.striped": "--btn", "scarf.flame": "--accent" }[sc];
    if (scC) {
      o.push('<path d="M38 80 C50 90 70 90 82 80 L84 89 C70 99 50 99 36 89 Z" ' + F(scC) + '/><path d="M70 90 L76 112 L66 112 L63 92 Z" ' + F(scC) + "/>");
      if (sc === "scarf.striped") o.push('<path d="M47 86 L45 95 M57 88 L57 97 M67 87 L69 96 M66 100 L74 100 M68 106 L75 106" ' + FS(null, "--white", 2.5) + "/>");
      if (sc === "scarf.flame") o.push('<path d="M44 88 Q48 82 52 89 Q56 83 60 90 Q64 83 68 89 Q72 82 76 88" ' + FS(null, "--orange-large", 2.5) + "/>");
    }
    // Значка
    if (bd && bd !== "badge.none") o.push('<circle cx="40" cy="106" r="9" ' + FS("--white", "--line", 1.5) + '/><text x="40" y="110.5" text-anchor="middle" font-size="11">' + emojiOf(bd) + "</text>");
    // Уши, глава
    o.push('<circle cx="31" cy="58" r="6" ' + F(skin) + '/><circle cx="89" cy="58" r="6" ' + F(skin) + "/>");
    o.push('<ellipse cx="60" cy="55" rx="29" ry="31" ' + F(skin) + "/>");
    // Коса отпред
    var front = {
      "hair.short": '<path d="M31 54 C29 28 47 20 62 21 C79 22 92 32 89 54 C83 42 72 36 60 37 C47 37 37 44 31 54 Z" ',
      "hair.long": '<path d="M31 56 C29 28 47 20 62 21 C79 22 92 32 89 56 C84 44 76 38 66 37 C62 44 50 46 40 44 C36 47 33 51 31 56 Z" ',
      "hair.buns": '<path d="M31 52 C30 30 46 22 60 22 C74 22 90 30 89 52 C80 40 70 36 60 36 C50 36 40 40 31 52 Z" ',
      "hair.afro": '<path d="M30 50 C30 26 46 18 60 18 C74 18 90 26 90 50 C82 40 72 36 60 36 C48 36 38 40 30 50 Z" ',
      "hair.spiky": '<path d="M30 52 L32 30 L40 38 L44 20 L52 32 L60 16 L68 32 L76 20 L80 38 L88 30 L90 52 C82 42 72 37 60 37 C48 37 38 42 30 52 Z" '
    }[hair];
    if (front) o.push(front + F(hairC) + "/>");
    if (hair === "hair.curly") {
      [[34, 44], [38, 34], [46, 27], [56, 23], [66, 23], [75, 27], [82, 34], [86, 44]].forEach(function (p) { o.push('<circle cx="' + p[0] + '" cy="' + p[1] + '" r="8" ' + F(hairC) + "/>"); });
    }
    // Лице
    var eye = "--text";
    var eyesDots = '<circle cx="49" cy="57" r="3.2" ' + F(eye) + '/><circle cx="71" cy="57" r="3.2" ' + F(eye) + "/>";
    var smile = '<path d="M50 69 Q60 77 70 69" ' + FS(null, eye, 2.5) + "/>";
    var faces = {
      "face.smile": eyesDots + smile,
      "face.calm": '<path d="M45 58 Q49 55 53 58 M67 58 Q71 55 75 58" ' + FS(null, eye, 2.5) + '/><path d="M53 71 Q60 74 67 71" ' + FS(null, eye, 2.5) + "/>",
      "face.wow": eyesDots + '<ellipse cx="60" cy="72" rx="4" ry="5" ' + F(eye) + "/>",
      "face.grin": eyesDots + '<path d="M48 67 Q60 82 72 67 Z" ' + F(eye) + '/><path d="M51 68.5 L69 68.5" ' + FS(null, "--white", 2) + "/>",
      "face.wink": '<circle cx="49" cy="57" r="3.2" ' + F(eye) + '/><path d="M67 58 Q71 54 75 58" ' + FS(null, eye, 2.5) + "/>" + smile,
      "face.starry": '<polygon points="' + star(49, 57, 5.5) + '" ' + F("--accent") + '/><polygon points="' + star(71, 57, 5.5) + '" ' + F("--accent") + "/>" + smile,
      "face.proud": '<path d="M45 58 Q49 53 53 58 M67 58 Q71 53 75 58" ' + FS(null, eye, 2.5) + '/><path d="M48 67 Q60 80 72 67" ' + FS(null, eye, 2.5) + "/>"
    };
    o.push(faces[face] || faces["face.smile"]);
    o.push('<circle cx="42" cy="66" r="4" style="fill:var(--accent);opacity:.18"/><circle cx="78" cy="66" r="4" style="fill:var(--accent);opacity:.18"/>');
    // Очила
    var glasses = {
      "glasses.round": '<circle cx="49" cy="57" r="8" ' + FS(null, "--navy", 2.2) + '/><circle cx="71" cy="57" r="8" ' + FS(null, "--navy", 2.2) + '/><path d="M57 57 L63 57 M41 56 L32 54 M79 56 L88 54" ' + FS(null, "--navy", 2.2) + "/>",
      "glasses.square": '<rect x="40" y="50" width="17" height="13" rx="2" ' + FS(null, "--navy", 2.2) + '/><rect x="63" y="50" width="17" height="13" rx="2" ' + FS(null, "--navy", 2.2) + '/><path d="M57 56 L63 56 M40 55 L32 53 M80 55 L88 53" ' + FS(null, "--navy", 2.2) + "/>",
      "glasses.reading": '<path d="M40 57 L57 57 L56 63 Q48 67 41 63 Z M63 57 L80 57 L79 63 Q71 67 64 63 Z" ' + FS(null, "--orange-large", 2) + '/><path d="M57 57 L63 57 M40 57 L32 54 M80 57 L88 54" ' + FS(null, "--orange-large", 2) + "/>",
      "glasses.goggles": '<path d="M30 56 L90 56" ' + FS(null, "--teal", 4) + '/><rect x="38" y="48" width="44" height="17" rx="8" style="fill:var(--sky-soft);opacity:.85;stroke:var(--teal);stroke-width:2.5"/><path d="M60 50 L60 63" ' + FS(null, "--teal", 2) + "/>",
      "glasses.star": '<polygon points="' + star(49, 57, 10) + '" ' + FS(null, "--accent", 2.2) + '/><polygon points="' + star(71, 57, 10) + '" ' + FS(null, "--accent", 2.2) + "/>",
      "glasses.vr": '<rect x="36" y="47" width="48" height="19" rx="6" ' + F("--navy") + '/><rect x="41" y="52" width="16" height="9" rx="3" ' + F("--sky") + '/><rect x="63" y="52" width="16" height="9" rx="3" ' + F("--sky") + '/><path d="M36 56 L30 55 M84 56 L90 55" ' + FS(null, "--navy", 3) + "/>"
    };
    if (glasses[gl]) o.push(glasses[gl]);
    // Шапка
    var hats = {
      "hat.cap": '<path d="M31 42 C31 20 89 20 89 42 Z" ' + F("--btn") + '/><path d="M58 40 L98 42 Q98 47 90 47 L58 44 Z" ' + F("--btn-dark") + '/><circle cx="60" cy="22" r="2.5" ' + F("--white") + "/>",
      "hat.beanie": '<path d="M30 44 C30 16 90 16 90 44 Z" ' + F("--sky") + '/><rect x="28" y="38" width="64" height="9" rx="4" ' + F("--navy") + '/><circle cx="60" cy="15" r="6" ' + F("--accent") + "/>",
      "hat.beret": '<ellipse cx="56" cy="30" rx="32" ry="11" transform="rotate(-8 56 30)" ' + F("--navy") + '/><circle cx="52" cy="19" r="2.5" ' + F("--navy") + "/>",
      "hat.explorer": '<ellipse cx="60" cy="40" rx="40" ry="7" ' + F("--accent-soft") + ' /><path d="M34 40 C34 14 86 14 86 40 Z" ' + F("--accent-soft") + '/><path d="M35 34 L85 34" ' + FS(null, "--orange-large", 4) + '/><ellipse cx="60" cy="40" rx="40" ry="7" ' + FS(null, "--orange-large", 1.5) + "/>",
      "hat.hardhat": '<path d="M32 40 C32 14 88 14 88 40 Z" ' + F("--accent") + '/><rect x="26" y="37" width="68" height="7" rx="3" ' + F("--accent") + '/><path d="M60 15 L60 38" ' + FS(null, "--orange-large", 4) + "/>",
      "hat.graduation": '<path d="M38 32 L38 40 Q60 48 82 40 L82 32 Z" ' + F("--navy") + '/><polygon points="60,14 100,28 60,40 20,28" ' + F("--navy") + '/><path d="M60 27 L92 32 L92 46" ' + FS(null, "--accent", 2.5) + '/><circle cx="92" cy="48" r="3" ' + F("--accent") + "/>",
      "hat.wizard": '<polygon points="60,0 86,40 34,40" ' + F("--navy") + '/><rect x="28" y="36" width="64" height="7" rx="3" ' + F("--navy-dark") + '/><polygon points="' + star(58, 22, 5) + '" ' + F("--accent") + '/><circle cx="68" cy="31" r="2" ' + F("--white") + "/>",
      "hat.space": '<circle cx="60" cy="56" r="44" style="fill:var(--sky-soft);opacity:.35;stroke:var(--sky);stroke-width:4"/><path d="M34 30 Q44 18 58 16" ' + FS(null, "--white", 4) + "/>"
    };
    if (hats[hat]) o.push(hats[hat]);
    // Корона
    if (cr === "crown.laurel") {
      var leaves = [];
      [[32, 46, -60], [35, 36, -40], [42, 28, -20], [78, 28, 20], [85, 36, 40], [88, 46, 60]].forEach(function (p) {
        leaves.push('<ellipse cx="' + p[0] + '" cy="' + p[1] + '" rx="7" ry="3.5" transform="rotate(' + p[2] + " " + p[0] + " " + p[1] + ')" ' + F("--green") + "/>");
      });
      o.push(leaves.join(""));
    }
    if (cr === "crown.gold") o.push('<polygon points="38,30 42,10 52,22 60,6 68,22 78,10 82,30" ' + FS("--accent", "--orange-large", 1.5) + '/><circle cx="60" cy="20" r="3" ' + F("--sky") + '/><circle cx="46" cy="24" r="2.2" ' + F("--teal") + '/><circle cx="74" cy="24" r="2.2" ' + F("--teal") + "/>");

    var size = opts.size || 120;
    var label = opts.decorative ? "" : ' role="img" aria-label="' + avatarLabel(av).replace(/"/g, "&quot;") + '"';
    return '<svg class="kg-avatar-svg" viewBox="0 0 120 120" width="' + size + '" height="' + size + '"' + (opts.decorative ? ' aria-hidden="true" focusable="false"' : label) + ">" +
      '<clipPath id="kgc' + (opts.uid || "") + '"><circle cx="60" cy="60" r="60"/></clipPath><g clip-path="url(#kgc' + (opts.uid || "") + ')">' + o.join("") + "</g></svg>";
  }

  /* ---------------- DOM помощни ---------------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "text") el.textContent = v;
      else if (k === "className") el.className = v;
      else if (k.indexOf("on") === 0 && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    });
    (kids || []).forEach(function (c) { if (c != null) el.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return el;
  }
  function svgEl(markup) { var w = document.createElement("span"); w.className = "kg-svgwrap"; w.innerHTML = markup; return w; }
  var uidN = 0;

  /* ---------------- Тостове ---------------- */
  var toastLog = [];
  function toastRoot() {
    var r = document.getElementById("kg-toasts");
    if (!r) { r = h("div", { id: "kg-toasts", className: "kg-toasts", role: "status", "aria-live": "polite" }); document.body.appendChild(r); }
    return r;
  }
  // М-30: едно съобщение наведнъж; следващите чакат реда си. waiting: [{msg, opts}], shown – видимото сега.
  var waiting = [], shown = null;
  function toast(msg, opts) {
    opts = opts || {};
    toastLog.push({ msg: String(msg), emoji: opts.emoji || "" });
    if (typeof document === "undefined" || !document.body) return null;
    waiting.push({ msg: String(msg), opts: opts });
    return shown ? shown.el : nextToast();
  }
  function nextToast() {
    var t = waiting.shift();
    if (!t) { document.body.classList.remove("kg-has-toast"); return null; }
    var opts = t.opts;
    var close = h("button", { type: "button", className: "kg-toast-x", "aria-label": "Затвори", text: "✕" });
    var body = h("div", { className: "kg-toast-body" }, [h("span", { text: t.msg })]);
    if (opts.href) body.appendChild(h("a", { href: opts.href, className: "kg-toast-link", text: opts.linkText || "Виж" }));
    var el = h("div", { className: "kg-toast" + (opts.big ? " kg-toast-big" : "") }, [
      opts.emoji ? h("span", { className: "kg-toast-emoji", "aria-hidden": "true", text: opts.emoji }) : null, body, close]);
    // T06-5: съобщение с връзка стои по-дълго (15 с); спира, докато мишката или фокусът са върху него; Escape го затваря.
    var timer = null, ms = opts.timeout == null ? (opts.href ? 15000 : 6000) : opts.timeout, hover = false, focus = false;
    function gone() { if (timer) clearTimeout(timer); timer = null; if (el.parentNode) el.parentNode.removeChild(el); shown = null; }
    function hide() { if (shown && shown.el === el) { gone(); nextToast(); } }
    function arm() { if (timer) clearTimeout(timer); timer = ms > 0 && !hover && !focus ? setTimeout(hide, ms) : null; }
    close.addEventListener("click", hide);
    el.addEventListener("mouseenter", function () { hover = true; arm(); });
    el.addEventListener("mouseleave", function () { hover = false; arm(); });
    el.addEventListener("focusin", function () { focus = true; arm(); });
    el.addEventListener("focusout", function (ev) { if (!el.contains(ev.relatedTarget)) { focus = false; arm(); } });
    el.addEventListener("keydown", function (ev) { if (ev.key === "Escape" || ev.key === "Esc") { hide(); } });
    shown = { el: el, item: t, gone: gone };
    toastRoot().appendChild(el);
    document.body.classList.add("kg-has-toast"); // на телефон: място в края на страницата, за да не закрива последните бутони
    arm();
    return el;
  }
  // По време на упражнение или изпит наградите чакат до резултата (тестери 03, 07): не закриват задачата.
  // М-30: и вече показаното съобщение се прибира, щом започне задача, и чака края ѝ.
  var held = null; // [{msg, opts}]
  function hold(on) {
    if (on) {
      if (!held) held = [];
      if (shown) { held.push(shown.item); shown.gone(); }
      held = held.concat(waiting); waiting = [];
      if (typeof document !== "undefined" && document.body) document.body.classList.remove("kg-has-toast");
      return;
    }
    var q = held; held = null;
    if (q) q.forEach(function (t) { toast(t.msg, t.opts); });
  }
  // takeHeld() → [{text, emoji, href, linkText}] за страницата с резултата: наградите са част от нея, а не съобщение отгоре.
  function takeHeld() {
    var q = held || [], u = []; held = null;
    q.forEach(function (t) { u = u.concat(t.opts.unlocked || []); });
    if (u.length > 1) { // няколко постижения от едно упражнение – един ред
      var first = q.filter(function (t) { return t.opts.unlocked; })[0];
      q = q.filter(function (t) { return t === first || !t.opts.unlocked; }).map(function (t) { return t === first ? { msg: unlockedNews(u), opts: t.opts } : t; });
    }
    return q.map(function (t) { return { text: t.msg, emoji: t.opts.emoji || "", href: t.opts.href || "", linkText: t.opts.linkText || "" }; });
  }
  function say(msg, opts) { if (held) held.push({ msg: msg, opts: opts }); else toast(msg, opts); }
  function unlockedNews(u) {
    if (u.length > 1) return "Нови постижения: " + u.map(function (a) { return a.title; }).join(", ") + ".";
    return "Ново постижение: " + u[0].title + "." + (u[0].avatar ? " За аватара: " + u[0].avatar.categoryTitle.toLowerCase() + " „" + u[0].avatar.label + "“." : "");
  }
  function grandToast() {
    var g = catalog().grand; if (!g) return;
    say("Голяма награда: " + g.title + "! Виж кода в албума.", { emoji: g.emoji, big: true, timeout: 0, href: cfg.albumHref, linkText: "Към албума" });
  }
  function announce(out) {
    out.messages.forEach(function (m) { say(m, { emoji: "✦" }); });
    if (out.unlocked.length) say(unlockedNews(out.unlocked), { emoji: out.unlocked[0].emoji, unlocked: out.unlocked, href: cfg.albumHref, linkText: "Виж албума" });
    if (out.grand) grandToast();
  }

  /* ---------------- Изглед: аватар ---------------- */
  var CATS = ["skin", "face", "hair", "hairColor", "shirt", "hat", "glasses", "scarf", "badge", "crown", "bg"];
  var PREVIEW_CATS = { face: 1, hair: 1, hat: 1, glasses: 1, scarf: 1, crown: 1, bg: 1 };
  function renderAvatar(container, opts) {
    if (!container) return;
    opts = opts || {};
    var editable = opts.editable !== false;
    container.textContent = "";
    var wrap = h("div", { className: "kg kg-avatar-editor" });
    var preview = h("div", { className: "kg-avatar-preview" });
    var status = h("p", { className: "kg-status", role: "status", "aria-live": "polite" });
    function drawPreview() { preview.textContent = ""; preview.appendChild(svgEl(avatarSVG(st().avatar, { size: 160, uid: "p" + (++uidN) }))); }
    drawPreview();
    var head = h("div", { className: "kg-avatar-head" }, [preview, h("div", { className: "kg-avatar-intro" }, [
      h("h2", { className: "kg-h2", text: "Моят аватар" }),
      h("p", { className: "kg-muted", text: "Избери как да изглежда. Някои части се отключват с постижения." })
    ])]);
    wrap.appendChild(head);
    if (!editable) { container.appendChild(wrap); return wrap; }
    wrap.appendChild(status);
    var unl = unlockedParts();
    CATS.forEach(function (cat) {
      var P = catalog().avatarParts[cat]; if (!P) return;
      var fs = h("fieldset", { className: "kg-parts" }, [h("legend", { className: "kg-legend", text: P.title })]);
      var grid = h("div", { className: "kg-part-grid" });
      P.items.forEach(function (it) {
        var open = !!unl[it.id], sel = st().avatar[cat] === it.id;
        var btn = h("button", { type: "button", className: "kg-part" + (sel ? " is-selected" : "") + (open ? "" : " is-locked"),
          "aria-pressed": sel ? "true" : "false", "data-locked": open ? null : "true", "data-part": it.id });
        if (it.color && !PREVIEW_CATS[cat]) btn.appendChild(h("span", { className: "kg-swatch", style: "background:var(" + it.color + ")", "aria-hidden": "true" }));
        else if (it.emoji) btn.appendChild(h("span", { className: "kg-part-emoji", "aria-hidden": "true", text: it.emoji }));
        else {
          var tmp = clone(st().avatar); tmp[cat] = it.id;
          var m = svgEl(avatarSVG(tmp, { size: 48, decorative: true, uid: "m" + (++uidN) }));
          m.className = "kg-svgwrap kg-part-preview"; btn.appendChild(m);
        }
        btn.appendChild(h("span", { className: "kg-part-label", text: it.label }));
        if (sel) btn.appendChild(h("span", { className: "kg-part-mark", "aria-hidden": "true", text: "✓" }));
        if (!open) {
          var src = unlockSource(it.id);
          btn.appendChild(h("span", { className: "kg-part-lock", text: "🔒 " + (src ? src.title : "Заключено") }));
        }
        btn.addEventListener("click", function () {
          if (!open) {
            var s2 = unlockSource(it.id);
            status.textContent = "🔒 „" + it.label + "“ се отключва с „" + (s2 ? s2.title : "постижение") + "“. " + (s2 ? s2.need : "");
            return;
          }
          setAvatar(cat, it.id);
          status.textContent = P.title + ": " + it.label + ".";
          renderAvatar(container, opts);
          var again = container.querySelector('[data-part="' + it.id + '"]');
          if (again) again.focus();
          var st2 = container.querySelector(".kg-status"); if (st2) st2.textContent = P.title + ": " + it.label + ".";
        });
        grid.appendChild(btn);
      });
      fs.appendChild(grid);
      wrap.appendChild(fs);
    });
    container.appendChild(wrap);
    return wrap;
  }
  function renderMini(container) {
    if (!container) return;
    container.textContent = "";
    var s = st();
    var a = h("a", { className: "kg kg-mini", href: cfg.albumHref, "aria-label": "Моят аватар и албум. Успех: " + s.success + " ✦" }, [
      svgEl(avatarSVG(s.avatar, { size: 36, decorative: true, uid: "n" + (++uidN) })),
      h("span", { className: "kg-mini-success", "aria-hidden": "true", text: "✦ " + s.success })
    ]);
    container.appendChild(a);
    return a;
  }

  /* ---------------- Изглед: албум ---------------- */
  function plural(n, one, many) { return n === 1 ? one : many; }
  function progressBar(cur, nd, label) {
    var pct = nd ? Math.round(100 * cur / nd) : 0;
    return h("div", { className: "kg-bar", role: "progressbar", "aria-valuemin": "0", "aria-valuemax": String(nd || 0), "aria-valuenow": String(cur), "aria-label": label },
      [h("span", { className: "kg-bar-fill", style: "width:" + pct + "%" })]);
  }
  function grandCard() {
    var g = catalog().grand; if (!g) return null;
    var s = st(), r = evalCond(g.when);
    var card = h("section", { className: "kg-card kg-grand" + (s.grand ? " is-open" : ""), "aria-labelledby": "kg-grand-h" });
    card.appendChild(h("div", { className: "kg-grand-top" }, [
      h("span", { className: "kg-grand-emoji", "aria-hidden": "true", text: g.emoji }),
      h("div", {}, [h("p", { className: "kg-kicker", text: "Голяма награда" }), h("h2", { id: "kg-grand-h", className: "kg-h2", text: g.title })])
    ]));
    card.appendChild(h("p", { text: g.summary }));
    if (s.grand) {
      card.appendChild(h("p", { className: "kg-done", text: "✓ Отключена на " + humanDate(s.grand.date) + "." }));
      card.appendChild(h("p", { className: "kg-code-wrap" }, [h("span", { className: "kg-muted", text: "Код: " }), h("strong", { className: "kg-code", text: s.grand.code })]));
      card.appendChild(h("p", { className: "kg-strong", text: g.showText }));
      card.appendChild(h("p", {}, [h("a", { className: "kg-btn", href: g.contactUrl, target: "_blank", rel: "noopener", text: g.contactLabel + " ↗" })]));
      card.appendChild(h("p", { className: "kg-muted", text: g.codeNote }));
    } else {
      card.appendChild(h("p", { text: "Как: " + g.need }));
      // Частите на условието, където и да са във вложените „all“/„any“.
      var parts = {};
      (function walk(c) { if (!c) return; if (c.of) c.of.forEach(walk); else if (!parts[c.type]) parts[c.type] = c; })(g.when);
      if (parts.hours) {
        var hr = evalCond(parts.hours);
        card.appendChild(h("p", { className: "kg-muted", text: "Сега: " + hr.cur + " от " + hr.need + " часа учене." }));
        card.appendChild(progressBar(hr.cur, hr.need, "Часове: " + hr.cur + " от " + hr.need));
      }
      if (parts.tasks) {
        var tk = evalCond(parts.tasks);
        card.appendChild(h("p", { className: "kg-muted", text: "Сега: " + tk.cur + " от " + tk.need + " вярно решени задачи." }));
        card.appendChild(progressBar(tk.cur, tk.need, "Задачи: " + tk.cur + " от " + tk.need));
      }
      if (parts.levels) {
        var lvl = evalCond(parts.levels);
        card.appendChild(h("p", { className: "kg-muted", text: "Доказани умения: " + lvl.cur + " от " + lvl.need + "." }));
        card.appendChild(progressBar(lvl.cur, lvl.need, "Умения: " + lvl.cur + " от " + lvl.need));
      }
      if (parts.anyGrade) {
        var gr = evalCond(parts.anyGrade);
        if (gr.need) card.appendChild(h("p", { className: "kg-muted", text: (parts.levels ? "Или цял клас" : "Цял клас") + " по всички предмети" +
          (gr.note ? " (" + gr.note + ")" : "") + ": " + gr.cur + " от " + gr.need + " умения." }));
      }
    }
    card.appendChild(h("p", { className: "kg-note", text: g.conditionsNote }));
    return card;
  }
  function achCard(a) {
    var card = h("li", { className: "kg-ach" + (a.unlocked ? " is-open" : " is-locked") });
    card.appendChild(h("span", { className: "kg-ach-emoji", "aria-hidden": "true", text: a.emoji }));
    var body = h("div", { className: "kg-ach-body" });
    body.appendChild(h("h4", { className: "kg-ach-title", text: a.title }));
    body.appendChild(h("p", { className: "kg-ach-need", text: a.need }));
    if (a.ages) body.appendChild(h("p", { className: "kg-ach-ages", text: a.ages }));
    if (a.avatar) body.appendChild(h("p", { className: "kg-ach-reward", text: "За аватара: " + a.avatar.categoryTitle.toLowerCase() + " „" + a.avatar.label + "“" }));
    if (a.unlocked) body.appendChild(h("p", { className: "kg-done", text: "✓ Получено на " + humanDate(a.date) }));
    else {
      var p = a.progress;
      var txt = "🔒 Още не";
      if (p.need) txt += p.note === "%" ? " · най-добре: " + p.cur + " %" : " · " + p.cur + " от " + p.need;
      if (p.note && p.note !== "%" && p.need) txt += " (" + p.note + ")";
      body.appendChild(h("p", { className: "kg-ach-state", text: txt }));
      if (p.need && p.note !== "%") body.appendChild(progressBar(p.cur, p.need, a.title + ": " + p.cur + " от " + p.need));
    }
    card.appendChild(body);
    return card;
  }
  function renderAlbum(container) {
    if (!container) return;
    container.textContent = "";
    var s = st(), info = state(), list = achievements();
    var wrap = h("div", { className: "kg kg-album" });
    // Обобщение
    var sum = h("section", { className: "kg-card kg-summary", "aria-label": "Моят успех" });
    sum.appendChild(h("div", { className: "kg-summary-top" }, [
      svgEl(avatarSVG(s.avatar, { size: 72, uid: "a" + (++uidN) })),
      h("div", {}, [
        h("p", { className: "kg-success" }, [h("span", { className: "kg-star", "aria-hidden": "true", text: "✦ " }), String(s.success), h("span", { className: "kg-success-word", text: " Успех" })]),
        h("p", { className: "kg-muted", text: "Днес: +" + info.todaySuccess + " ✦" + (info.dailyCap ? " (таван " + info.dailyCap + ")" : "") })
      ])
    ]));
    var stk = info.streak;
    sum.appendChild(h("p", { text: "🔥 Поредица: " + stk.days + " " + plural(stk.days, "ден", "дни") + " учене. Най-дълга: " + stk.best + "." }));
    sum.appendChild(h("p", { className: "kg-muted", text: "Можеш да почиваш до " + stk.rest + " дни в седмицата, без да прекъснеш поредицата. Тази седмица остават " + stk.restLeft + "." }));
    sum.appendChild(h("p", { text: "Тази седмица: " + pl(info.thisWeek.tasks, "нова задача", "нови задачи") + " и " + pl(info.thisWeek.levels, "ново ниво", "нови нива") + ". Миналата: " + info.lastWeek.tasks + " и " + info.lastWeek.levels + "." }));
    var got = list.filter(function (a) { return a.unlocked; }).length;
    sum.appendChild(h("p", { className: "kg-strong", text: "Постижения: " + got + " от " + list.length }));
    wrap.appendChild(sum);
    var gc = grandCard(); if (gc) wrap.appendChild(gc);
    // Албум
    wrap.appendChild(h("h2", { className: "kg-h2", text: "Албум" }));
    catalog().groups.forEach(function (g) {
      var items = list.filter(function (a) { return a.group === g.id; });
      if (!items.length) return;
      var n = items.filter(function (a) { return a.unlocked; }).length;
      var sec = h("section", { className: "kg-group", "aria-label": g.title });
      sec.appendChild(h("h3", { className: "kg-h3", text: g.title + " · " + n + " от " + items.length }));
      var ul = h("ul", { className: "kg-ach-grid" });
      items.forEach(function (a) { ul.appendChild(achCard(a)); });
      sec.appendChild(ul);
      wrap.appendChild(sec);
    });
    // За родители и учители
    var det = h("details", { className: "kg-card kg-parents" }, [h("summary", { text: "Как се печели ✦ · за родители и учители" })]);
    var ul2 = h("ul", { className: "kg-rules" });
    rulesText().forEach(function (t) { ul2.appendChild(h("li", { text: t })); });
    det.appendChild(ul2);
    det.appendChild(h("p", { className: "kg-muted", text: "Няма случайни награди, покупки, реклами и класиране между деца. Наградите се пазят само в този браузър." }));
    var sel = h("select", { id: "kg-cap", className: "kg-select" });
    (rule("capOptions", [null, 100, 200, 300])).forEach(function (v) {
      var o = h("option", { value: v == null ? "" : String(v), text: v == null ? "Без таван" : v + " ✦ на ден" });
      if ((s.settings.dailyCap || null) === v) o.selected = true;
      sel.appendChild(o);
    });
    var capStatus = h("span", { className: "kg-muted", role: "status", "aria-live": "polite" });
    // Доклад 15, т. 7: таванът е за възрастни – кратка проверка, преди да се смени.
    var capPrev = sel.value;
    sel.addEventListener("change", function () {
      var a = 12 + Math.floor(Math.random() * 8), b = 13 + Math.floor(Math.random() * 7);
      var ans = typeof window.prompt === "function" ? window.prompt("За родители и учители: колко е " + a + " × " + b + "?") : null;
      if (ans == null || +String(ans).replace(/\s/g, "") !== a * b) { sel.value = capPrev; capStatus.textContent = "Таванът не е сменен."; return; }
      capPrev = sel.value;
      var v = setDailyCap(sel.value ? +sel.value : null); capStatus.textContent = v ? "Таванът е " + v + " ✦ на ден." : "Без таван.";
    });
    det.appendChild(h("p", { className: "kg-cap-row" }, [h("label", { "for": "kg-cap", text: "Таван на „Успех“ за ден: " }), sel, " ", capStatus]));
    wrap.appendChild(det);
    container.appendChild(wrap);
    return wrap;
  }

  /* ---------------- Публично API ---------------- */
  K.game = {
    KEY: KEY,
    streakDays: function () { return streakInfo().days; },   // едно и също число в Албума, началото и „Моят напредък“ (М-08)
    state: state, onEvent: onEvent, achievements: achievements, rules: rulesText,
    exportState: exportState, importState: importState, reset: reset,
    setDailyCap: setDailyCap, setAvatar: setAvatar, unlockedParts: function () { return Object.keys(unlockedParts()); },
    avatarSVG: avatarSVG, renderAvatar: renderAvatar, renderAlbum: renderAlbum, renderMini: renderMini, toast: toast, hold: hold, takeHeld: takeHeld,
    attach: attach, sync: function () { return syncFromEngine(false); },
    config: function (o) { if (isObj(o)) Object.keys(o).forEach(function (k) { if (k in cfg) cfg[k] = o[k]; }); return clone(cfg); },
    // Само за тестове
    _setNow: function (fn) { nowFn = typeof fn === "function" ? fn : function () { return Date.now(); }; },
    _setContext: function (c) { ctxOverride = c || null; cache = {}; cacheSig = -1; },
    _reload: function () { S = null; load(); },
    _evalCond: evalCond, _toasts: toastLog
  };
  if (K.engine && K.engine.on) attach(K.engine);
})(window.KOREN);
