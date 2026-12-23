/* „Клас онлайн“ (по желание): ученикът изпраща напредъка си на сървъра на ОбР, учителят вижда класа.
   Включва се само ако KOREN.config.classServer е зададен (js/config.js). Иначе enabled() е false и нищо не се изпраща.
   Изпраща се само извадка от напредъка: нива, брой опити и верни, датите и последните 50 опита на умение
   (верен ли е, подсказка, време, увереност). Без отговори, без ✦, без имена.
   Сървърът и документите: koren/Клас-онлайн/. */
(function () {
  "use strict";
  var K = window.KOREN = window.KOREN || {};
  var C = K.classroom = {};
  var SYNC_DELAY = 20000;          // най-много веднъж на 20 секунди
  var HIST = 50;
  var KINDS = { practice: 1, quiz: 1, challenge: 1, review: 1, retest: 1, placement: 1, exam: 1, checkup: 1 };

  function E() { return K.engine; }
  // Адрес на Google Apps Script (вариант с Google Drive): https://script.google.com/macros/s/…/exec
  var GAS_RE = /^https:\/\/script\.google\.com\/(a\/macros\/[a-z0-9.-]+|macros)\/s\/[A-Za-z0-9_-]{20,}\/exec$/i;
  function base() {
    var c = K.config && K.config.classServer;
    if (typeof c !== "string") return "";
    c = c.trim().replace(/\/+$/, "");
    if (GAS_RE.test(c)) return c;
    // Собствен сървър: само HTTPS; HTTP само за проверка на това устройство.
    return /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(c) || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(c) ? c : "";
  }
  C.enabled = function () { return !!base(); };
  // "google" – данните са в Google Drive на ОбР; "server" – собствен сървър в ЕС.
  C.backend = function () { var b = base(); return !b ? "" : GAS_RE.test(b) ? "google" : "server"; };

  // Google Apps Script приема само прости заявки: POST с text/plain, без заглавки. Ключът отива в тялото.
  function gasAction(method, path) {
    if (path === "/api/classes") return { action: "createClass" };
    if (path === "/api/join") return { action: "join" };
    if (path === "/api/progress") return { action: method === "GET" ? "getProgress" : method === "PUT" ? "putProgress" : "deleteProgress" };
    if (path === "/api/teacher") return { action: method === "GET" ? "teacher" : "teacherDeleteClass" };
    if (path === "/api/teacher/assignments") return { action: "teacherSetAssignments" };
    if (path === "/api/assignments") return { action: "assignments" };
    var m = /^\/api\/teacher\/seat\/(\d+)$/.exec(path);
    if (m) return { action: "teacherDeleteSeat", number: +m[1] };
    return { action: "health" };
  }
  function gasApi(method, path, body, token, keepalive) {
    var a = gasAction(method, path), payload = {};
    Object.keys(body || {}).forEach(function (k) { payload[k] = body[k]; });
    Object.keys(a).forEach(function (k) { payload[k] = a[k]; });
    if (token) { if (/^T-/.test(token)) payload.key = token; else payload.token = token; }
    var opts = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload),
      cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", redirect: "follow" };
    if (keepalive && opts.body.length < 60000) opts.keepalive = true;
    return fetch(base(), opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) {
        var st = j && typeof j.status === "number" ? j.status : (r.ok ? 500 : r.status);
        return { ok: st >= 200 && st < 300, status: st, data: (j && j.data) || {} };
      });
    }, function () { return { ok: false, status: 0, data: { error: "Няма връзка със сървъра. Провери интернета." } }; });
  }

  function lsGet(k) { try { var v = window.localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) window.localStorage.removeItem(k); else window.localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* без запис */ } }
  function profile() { var e = E(); try { return (e && e.currentProfile && e.currentProfile()) || "p1"; } catch (x) { return "p1"; } }
  function studentKey(id) { return "koren.class.student." + (id || profile()); }
  function goneKey() { return "koren.class.gone." + profile(); }
  // Доклад 16, т. 11: класът е изтрит или номерът е освободен – казваме го веднъж.
  function markGone(l) { lsSet(goneKey(), { label: (l && (l.label || C.fmtCode(l.code))) || "", at: Date.now() }); }
  C.goneNote = function () { var g = lsGet(goneKey()); lsSet(goneKey(), null); return g && g.at && Date.now() - g.at < 30 * 86400000 ? g : null; };
  var TEACHER_KEY = "koren.class.teacher";

  function api(method, path, body, token, keepalive) {
    if (!C.enabled()) return Promise.resolve({ ok: false, status: 0, data: { error: "„Клас онлайн“ не е включен." } });
    if (C.backend() === "google") return gasApi(method, path, body, token, keepalive);
    var headers = {};
    var opts = { method: method, headers: headers, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer", mode: "cors" };
    if (body !== undefined) { headers["Content-Type"] = "application/json"; opts.body = JSON.stringify(body); }
    if (token) headers.Authorization = "Bearer " + token;
    if (keepalive && opts.body && opts.body.length < 60000) opts.keepalive = true;
    return fetch(base() + path, opts).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, data: j || {} }; });
    }, function () { return { ok: false, status: 0, data: { error: "Няма връзка със сървъра. Провери интернета." } }; });
  }
  function errText(res, fallback) { return (res && res.data && typeof res.data.error === "string" && res.data.error) || fallback || "Нещо не стана. Опитай пак."; }

  /* ---------- Извадка от напредъка (същите полета, които пази сървърът) ---------- */
  function num(v) { return typeof v === "number" && isFinite(v) ? v : null; }
  C.snapshot = function () {
    var e = E(), raw = null;
    try { raw = JSON.parse(e.exportProgress()); } catch (x) { return null; }
    if (!raw || typeof raw !== "object" || !raw.skills) return null;
    var skills = {};
    Object.keys(raw.skills).forEach(function (id) {
      var s = raw.skills[id];
      if (!s || typeof s !== "object") return;
      var o = { level: num(s.level) || 0, attempts: num(s.attempts) || 0, correct: num(s.correct) || 0 };
      ["lastPracticed", "nextReview", "practicedAt"].forEach(function (k) { if (num(s[k]) != null) o[k] = s[k]; });
      if (s.inferred === true) o.inferred = true;
      var hist = (Array.isArray(s.history) ? s.history.slice(-HIST) : []).filter(function (h) { return h && typeof h === "object"; }).map(function (h) {
        var x = { t: num(h.t) || 0, correct: h.correct === true };
        if (KINDS[h.kind]) x.kind = h.kind;
        if (h.hint === true) x.hint = true;
        if (num(h.ms) > 0) x.ms = Math.round(h.ms);
        if (h.conf === 1 || h.conf === 2 || h.conf === 3) x.conf = h.conf;
        if (num(h.g) != null && h.g >= 0 && h.g <= 1) x.g = Math.round(h.g * 1000) / 1000;
        return x;
      });
      if (hist.length) o.history = hist;
      skills[id] = o;
    });
    var act = {};
    Object.keys(raw.activity || {}).forEach(function (k) {
      var a = raw.activity[k];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || !a || typeof a !== "object") return;
      act[k] = { attempts: num(a.attempts) || 0, correct: num(a.correct) || 0, ms: num(a.ms) || 0 };
    });
    return { version: 1, skills: skills, activity: act };
  };

  /* ---------- Ученик ---------- */
  // link: { code, label, grade, number, expires, token, lastSync, lastError }
  C.link = function () {
    var l = lsGet(studentKey());
    if (!l || typeof l.token !== "string") return null;
    // Доклад 16, т. 3: свързването не е довършено (ученикът не избра кой напредък да остане) – не е в класа.
    if (l.pending) { if (!l.pendingAt || Date.now() - l.pendingAt > 10 * 60 * 1000) lsSet(studentKey(), null); return null; }
    if (l.expires && l.expires * 1000 < Date.now()) { lsSet(studentKey(), null); return null; }
    return l;
  };
  function saveLink(l) { lsSet(studentKey(), l); if (l && !l.pending) { var same = function (x) { return sameSeat(x, l); }; dropPending(same); dropLeft(same); } }
  var listeners = [];
  C.onChange = function (cb) { if (typeof cb === "function") listeners.push(cb); };
  function changed() { listeners.slice().forEach(function (cb) { try { cb(); } catch (e) { /* пропускаме */ } }); }

  // join → {ok, error?, remote?: напредъкът на сървъра, ако мястото вече има данни}
  C.join = function (code, number, pin) {
    return api("POST", "/api/join", { code: String(code || ""), number: number, pin: String(pin || "") }).then(function (res) {
      if (!res.ok) return { ok: false, error: errText(res) };
      var d = res.data;
      lastSent = null;
      var link = { code: String(code || "").replace(/[\s-]/g, "").toUpperCase(), label: d.label, grade: d.grade, number: d.number,
        expires: d.expires, token: d.token, lastSync: null, lastError: null };
      if (d["new"]) { saveLink(link); return C.syncNow().then(function () { changed(); return { ok: true }; }); }
      // Номерът вече има данни (друго устройство). Докато ученикът не избере, връзката е „недовършена“.
      link.pending = true; link.pendingAt = Date.now(); saveLink(link);
      return api("GET", "/api/progress", undefined, d.token).then(function (g) {
        var remote = g.ok && g.data && g.data.progress && Object.keys(g.data.progress.skills || {}).length ? g.data.progress : null;
        // Същият напредък (излизане и ново влизане от същото устройство) – не питаме.
        if (!remote || sameProgress(remote, C.snapshot())) { C.confirmJoin(); return C.syncNow().then(function () { changed(); return { ok: true }; }); }
        return { ok: true, remote: remote };
      });
    });
  };
  function sameProgress(a, b) {
    var sa = (a && a.skills) || {}, sb = (b && b.skills) || {}, ka = Object.keys(sa), kb = Object.keys(sb);
    if (ka.length !== kb.length) return false;
    return ka.every(function (id) { var x = sa[id], y = sb[id]; return y && (x.level | 0) === (y.level | 0) && (x.attempts | 0) === (y.attempts | 0); });
  }
  // Ученикът избра: връзката вече е истинска.
  C.confirmJoin = function () {
    var l = lsGet(studentKey());
    if (l && l.pending) { delete l.pending; delete l.pendingAt; saveLink(l); changed(); }
  };
  C.cancelJoin = function () { var l = lsGet(studentKey()); if (l && l.pending) { lsSet(studentKey(), null); changed(); } };
  // Вземи напредъка от класа на това устройство (заменя местния).
  C.useRemote = function (remote) {
    C.confirmJoin();
    var e = E();
    var ok = false;
    try { ok = e.importProgress(JSON.stringify(remote)) !== false; } catch (x) { ok = false; }
    return ok;
  };
  /* А-31: „Излез от класа“ само спира изпращането. Копието остава на сървъра, затова помним знака за достъп до него –
     иначе ученикът вече не може да го изтрие, а сайтът ще твърди, че данните са само в браузъра. Само не се трие.
     Запис: [{profile, token, code, number, label, expires, at}]. Маха се при изтриване или при ново влизане на същото място. */
  var LEFT_KEY = "koren.class.left";
  function leftAll() {
    var a = lsGet(LEFT_KEY);
    return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x.token === "string" && !(x.expires && x.expires * 1000 < Date.now()); });
  }
  function leftOf(id) { id = id || profile(); return leftAll().filter(function (x) { return x.profile === id; }); }
  function dropLeft(test) {
    if (!lsGet(LEFT_KEY)) return;
    var a = leftAll().filter(function (x) { return !test(x); });
    lsSet(LEFT_KEY, a.length ? a : null);
  }
  C.leave = function () {
    var l = C.link();
    if (l) {
      var a = leftAll().filter(function (x) { return !sameSeat(x, l); });
      a.push({ profile: profile(), token: l.token, code: l.code, number: l.number, label: l.label, expires: l.expires, at: Date.now() });
      lsSet(LEFT_KEY, a.slice(-20));
    }
    lsSet(studentKey(), null); changed();
  };
  // Копията от класове, от които ученикът е излязъл (без знаците за достъп).
  C.left = function (id) { return leftOf(id).map(function (x) { return { code: x.code, number: x.number, label: x.label, expires: x.expires }; }); };
  // Има ли профилът данни на сървъра – в клас, в който е, или в клас, от който е излязъл.
  C.hasCopy = function (id) { return !!C.linkOf(id) || leftOf(id).length > 0; };
  function deleteLeftOf(id) {
    var a = leftOf(id), ps = a.map(deleteSeat);              // първо искането за изтриване, после махаме записа
    dropLeft(function (x) { return a.some(function (y) { return y.token === x.token; }); });
    return ps;
  }
  function allDone(ps) {
    return Promise.all(ps).then(function (rs) { return rs.filter(function (r) { return !r.ok; })[0] || { ok: true }; });
  }
  C.deleteLeft = function () { var p = allDone(deleteLeftOf(profile())); changed(); return p; };
  // „Изтрий моите данни“: мястото в класа и всички останали копия на профила.
  C.deleteAll = function () { return allDone(deleteLeftOf(profile()).concat(C.deleteRemote())); };

  /* А-23: изтриването от сървъра не бива да се губи, ако мрежата или сървърът откаже. Искането се записва в браузъра
     преди заявката и се маха чак когато сървърът потвърди (или каже, че мястото го няма – 401). Нов опит: при всяко
     отваряне на „Корен“, когато интернетът се върне, и с бутона в „Моят напредък“.
     Запис: [{token, code, number, label, expires, at}]. Ако ученикът влезе пак на същото място, искането отпада –
     иначе закъснялото изтриване ще затрие новите му данни. */
  var DEL_KEY = "koren.class.pending-delete", DEL_WAIT = 15000;
  C.PENDING_KEY = DEL_KEY;
  function sameSeat(a, b) { return !!a && !!b && a.code === b.code && +a.number === +b.number; }
  function pendList() {
    var a = lsGet(DEL_KEY);
    return (Array.isArray(a) ? a : []).filter(function (x) { return x && typeof x.token === "string" && !(x.expires && x.expires * 1000 < Date.now()); });
  }
  function dropPending(test) {
    if (!lsGet(DEL_KEY)) return;
    var a = pendList().filter(function (x) { return !test(x); });
    lsSet(DEL_KEY, a.length ? a : null);
  }
  function deleteSeat(l) {
    var a = pendList().filter(function (x) { return x.token !== l.token; });
    a.push({ token: l.token, code: l.code, number: l.number, label: l.label, expires: l.expires, at: Date.now() });
    lsSet(DEL_KEY, a.slice(-20));
    return sendDelete(l.token);
  }
  function sendDelete(token) {
    return new Promise(function (done) {
      var late = false, t = setTimeout(function () { late = true; done({ ok: false, error: "Сървърът не отговори навреме." }); }, DEL_WAIT);
      api("DELETE", "/api/progress", undefined, token, true).then(function (res) {
        clearTimeout(t);
        var ok = res.ok || res.status === 401;
        if (ok) dropPending(function (x) { return x.token === token; });
        if (ok) changed();                                    // А-33: екранът и редът долу се обновяват, щом сървърът потвърди
        done(ok ? { ok: true } : { ok: false, error: errText(res) });
      });
    });
  }
  // Местата, които още чакат изтриване от сървъра (без знаците за достъп).
  C.pendingDeletes = function () { return pendList().map(function (x) { return { code: x.code, number: x.number, label: x.label, expires: x.expires }; }); };
  // Нов опит за всички чакащи → {ok: няма останали, left: брой}.
  C.flushDeletes = function () {
    if (!C.enabled()) return Promise.resolve({ ok: false, left: pendList().length });
    // Ученикът тъкмо избира дали да се върне на същото място – не трием, докато не реши.
    var cur = lsGet(studentKey());
    var a = pendList().filter(function (x) { return !(cur && cur.pending && sameSeat(cur, x)); });
    return Promise.all(a.map(function (x) { return sendDelete(x.token); })).then(function () {
      var left = pendList().length;
      if (a.length) changed();
      return { ok: !left, left: left };
    });
  };
  // Доклад 16, т. 1: профилът се трие – махаме връзката му и трием данните му в класа.
  C.dropProfile = function (id) {
    var l = lsGet(studentKey(id));
    lsSet(studentKey(id), null); lsSet("koren.class.gone." + id, null);
    if (!C.enabled()) return Promise.resolve({ ok: true });
    return allDone(deleteLeftOf(id).concat(l && typeof l.token === "string" ? deleteSeat(l) : []));
  };
  // А-26: къде е напредъкът – едно и също вярно изречение навсякъде (долу на страницата, „Моят напредък“).
  C.whereText = function () {
    if (C.enabled() && C.link()) return "Напредъкът ти се пази в този браузър и в „Клас онлайн“. Учителят го вижда.";
    if (C.enabled() && pendList().length) return "Напредъкът ти се пази в този браузър. В „Клас онлайн“ още има данни, които чакат изтриване.";
    if (C.enabled() && leftOf().length) return "Напредъкът ти се пази в този браузър. В „Клас онлайн“ остана копие отпреди да излезеш от класа.";
    return "Напредъкът ти се пази само в този браузър.";
  };
  C.linkOf = function (id) { var l = lsGet(studentKey(id)); return l && typeof l.token === "string" && !l.pending && !(l.expires && l.expires * 1000 < Date.now()) ? l : null; };
  // Трие мястото на сървъра. Връзката на това устройство се маха веднага (дори без интернет); при неуспех искането остава.
  C.deleteRemote = function () {
    var l = C.link();
    if (!l) return Promise.resolve({ ok: true });
    lsSet(studentKey(), null);
    var p = deleteSeat(l);
    changed();
    return p;
  };

  var timer = null, lastSent = null, busy = false;
  function sig(s) { var t = JSON.stringify(s); var x = 2166136261; for (var i = 0; i < t.length; i++) { x ^= t.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return t.length + ":" + x; }
  C.syncNow = function (keepalive) {
    if (timer) { clearTimeout(timer); timer = null; }
    var l = C.link();
    if (!l || !C.enabled()) return Promise.resolve({ ok: false });
    if (busy) { schedule(); return Promise.resolve({ ok: false, busy: true }); }
    var snap = C.snapshot();
    if (!snap) return Promise.resolve({ ok: false });
    var sg = profile() + "|" + sig(snap);
    if (sg === lastSent && !l.lastError) return Promise.resolve({ ok: true, same: true });
    busy = true;
    return api("PUT", "/api/progress", { progress: snap }, l.token, keepalive).then(function (res) {
      busy = false;
      if (!res.ok && res.status === 0) { var c0 = C.link(); if (c0 && c0.token === l.token) { c0.lastError = errText(res); saveLink(c0); changed(); } return { ok: false }; }
      var cur = C.link();
      if (!cur || cur.token !== l.token) return { ok: false };
      if (res.status === 401) {
        markGone(cur); lsSet(studentKey(), null); changed();
        return { ok: false, gone: true };
      }
      if (res.ok) { lastSent = sg; cur.lastSync = Date.now(); cur.lastError = null; }
      else cur.lastError = errText(res);
      saveLink(cur); changed();
      return { ok: res.ok };
    });
  };
  function schedule() {
    if (!C.enabled() || !C.link()) return;
    if (timer) return;
    timer = setTimeout(function () { timer = null; C.syncNow(); }, SYNC_DELAY);
  }
  C._hook = function () {
    var e = E();
    if (!e || typeof e.on !== "function" || C._hooked) return;
    C._hooked = true;
    e.on("progress", function (ev) {
      if (ev && ev.reset) return;     // изтриване на напредъка: не пращаме празно (връзката се маха от „Изтрий моите данни“)
      schedule();
    });
    if (typeof document !== "undefined") document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden" && timer) C.syncNow(true);
    });
    if (typeof window !== "undefined" && window.addEventListener) window.addEventListener("online", function () { C.flushDeletes(); });
    C.flushDeletes();
  };

  /* ---------- Учител ---------- */
  function teacherList() {
    var a = lsGet(TEACHER_KEY);
    a = Array.isArray(a) ? a.filter(function (x) { return x && typeof x.key === "string" && !(x.expires && x.expires * 1000 < Date.now()); }) : [];
    return a;
  }
  C.classes = function () { return teacherList().map(function (x) { return { code: x.code, label: x.label, grade: x.grade, expires: x.expires, key: x.key }; }); };
  function remember(d, key) {
    var a = teacherList().filter(function (x) { return x.key !== key; });
    a.unshift({ code: d.code, label: d.label, grade: d.grade, expires: d.expires, key: key });
    lsSet(TEACHER_KEY, a.slice(0, 20));
  }
  C.forgetClass = function (key) { lsSet(TEACHER_KEY, teacherList().filter(function (x) { return x.key !== key; })); };
  C.createClass = function (label, grade) {
    return api("POST", "/api/classes", { label: String(label || ""), grade: grade || null }).then(function (res) {
      if (!res.ok) return { ok: false, error: errText(res) };
      remember(res.data, res.data.teacherKey);
      return { ok: true, cls: res.data };
    });
  };
  // fetchClass(key) → {ok, cls: {code, label, grade, expires, students: [{number, updated, progress}]}}
  C.fetchClass = function (key) {
    key = String(key || "").trim();
    if (!/^T-[A-Za-z0-9_-]{20,90}$/.test(key)) return Promise.resolve({ ok: false, error: "Ключът на учителя започва с „T-“. Провери го." });
    return api("GET", "/api/teacher", undefined, key).then(function (res) {
      if (!res.ok) {
        if (res.status === 401) C.forgetClass(key);
        return { ok: false, error: errText(res) };
      }
      remember(res.data, key);
      return { ok: true, cls: res.data };
    });
  };
  C.removeSeat = function (key, number) {
    return api("DELETE", "/api/teacher/seat/" + (number | 0), undefined, key).then(function (res) {
      return res.ok ? { ok: true, deleted: !!res.data.deleted } : { ok: false, error: errText(res) };
    });
  };
  C.deleteClass = function (key) {
    return api("DELETE", "/api/teacher", undefined, key).then(function (res) {
      if (res.ok || res.status === 401) { C.forgetClass(key); return { ok: true }; }
      return { ok: false, error: errText(res) };
    });
  };
  /* ---------- Домашни ---------- */
  // Умение от домашната е „готово“, когато след задаването ученикът има поне HW_CORRECT верни отговора в него.
  var HW_CORRECT = 3;
  C.HW_CORRECT = HW_CORRECT;
  // hwSkillDone(skillState, assignment) → {correct, done}; skillState е от напредъка (history с t в милисекунди).
  C.hwSkill = function (st, a) {
    var from = (+a.created || 0) * 1000, n = 0;
    (st && Array.isArray(st.history) ? st.history : []).forEach(function (h) { if (h && h.correct === true && +h.t >= from) n++; });
    return { correct: n, done: n >= HW_CORRECT };
  };
  // Колко от уменията в домашната са готови за даден напредък ({skills: {...}}).
  C.hwStatus = function (progress, a) {
    var sk = (progress && progress.skills) || {}, done = 0;
    (a.skills || []).forEach(function (id) { if (C.hwSkill(sk[id], a).done) done++; });
    return { done: done, total: (a.skills || []).length, complete: done >= (a.skills || []).length && (a.skills || []).length > 0 };
  };
  C.newAssignmentId = function () { var s = ""; while (s.length < 10) s += Math.floor(Math.random() * 36).toString(36); return s; };
  C.setAssignments = function (key, list) {
    return api("PUT", "/api/teacher/assignments", { assignments: list }, key).then(function (res) {
      if (res.status === 404) return { ok: false, error: "Домашните още не работят. Опитай по-късно." };
      return res.ok ? { ok: true, assignments: res.data.assignments || [] } : { ok: false, error: errText(res) };
    });
  };
  // Ученик: домашните на класа. Пазим ги във връзката, за да се виждат и без интернет.
  C.homeworkReady = function () { var l = C.link(); return !!(l && (l.homework || l.assignmentsAt)); };
  C.assignments = function () { var l = C.link(); return l && Array.isArray(l.assignments) ? l.assignments : []; };
  C.refreshAssignments = function (maxAgeMs) {
    var l = C.link();
    if (!l) return Promise.resolve({ ok: false });
    if (maxAgeMs && l.assignmentsAt && Date.now() - l.assignmentsAt < maxAgeMs) return Promise.resolve({ ok: true, cached: true });
    return api("GET", "/api/assignments", undefined, l.token).then(function (res) {
      var cur = C.link();
      if (!cur || cur.token !== l.token) return { ok: false };
      if (res.status === 401) { markGone(cur); lsSet(studentKey(), null); changed(); return { ok: false, gone: true }; }
      if (!res.ok) return { ok: false, error: errText(res) };
      cur.homework = true;   // сървърът приема домашни (старият връща 404)
      cur.assignments = Array.isArray(res.data.assignments) ? res.data.assignments : [];
      cur.assignmentsAt = Date.now();
      saveLink(cur); changed();
      return { ok: true };
    });
  };

  C.fmtCode = function (c) { c = String(c || ""); return c.length === 6 ? c.slice(0, 3) + "-" + c.slice(3) : c; };
  C.fmtDate = function (sec) {
    if (!sec) return "";
    var d = new Date(sec * 1000);
    return d.getDate() + "." + (d.getMonth() + 1 < 10 ? "0" : "") + (d.getMonth() + 1) + "." + d.getFullYear();
  };

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", C._hook);
    else setTimeout(C._hook, 0);
  }
})();
