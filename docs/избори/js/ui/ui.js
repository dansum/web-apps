/* Обвивка и общи компоненти. Екраните се регистрират с G.UI.screen(...). */
(function () {
'use strict';
var U = G.UI = { S: null, cur: 'hq', screens: [], theme: 'dark' };
U.SHORT = { media: 'Медии', codex: 'Справки', rivals: 'Партии' };
var app;
U.$ = function (s, r) { return (r || document).querySelector(s); };
U.icon = function (n, cls) { return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + (G.ICONS[n] || G.ICONS.circle) + '</svg>'; };
/* Делегиране: U.on(root,'click','[data-act]', function(el, e){...}) — веднъж на възел, не се трупа при повторно рисуване */
U.on = function (root, ev, sel, fn) { root.addEventListener(ev, function (e) { var t = e.target.closest(sel); if (t && root.contains(t)) fn(t, e); }); };
/* Сив бутон, който казва защо не работи: натискането показва причината, вместо да мълчи */
U.off = function (why) { return ' aria-disabled="true" data-why="' + G.esc(why) + '"'; };
document.addEventListener('click', function (e) { var t = e.target.closest && e.target.closest('[data-why]'); if (!t) return; e.preventDefault(); e.stopImmediatePropagation(); U.toast(G.esc(t.dataset.why), 'down', 'lock'); }, true);
U.btn = function (label, attrs, o) { o = o || {}; return '<button type="button" class="btn ' + (o.cls || '') + '" ' + (attrs || '') + (o.disabled ? (o.why ? U.off(o.why) : ' disabled') : '') + '>' + (o.icon ? U.icon(o.icon) : '') + '<span>' + label + '</span></button>'; };
U.bar = function (v, o) { o = o || {}; v = G.clamp(v, 0, 100); return '<span class="bar" role="img" aria-label="' + (o.label || '') + ' ' + Math.round(v) + ' от 100"><i style="width:' + v + '%;' + (o.color ? 'background:' + o.color : '') + '"></i></span>'; };
U.chips = function (S, fx) { var l = Array.isArray(fx) ? fx : G.fx.list(S, fx); return l.length ? '<ul class="chips">' + l.map(function (c) { return '<li class="chip ' + c.tone + '">' + U.icon(c.icon) + '<span>' + c.label + '</span><b>' + c.val + '</b></li>'; }).join('') + '</ul>' : ''; };
/* ---- Ефект преди решението: само толкова, колкото играчът е научил ---- */
var DIR = { '1': ['', 'нагоре', 'слабо нагоре', 'нагоре', 'силно нагоре'], '-1': ['', 'надолу', 'слабо надолу', 'надолу', 'силно надолу'] };
U.arrow = function (dir, force) { return '<span class="dirw" aria-hidden="true">' + new Array(Math.max(1, force) + 1).join(dir > 0 ? '↑' : '↓') + '</span><span class="vh">' + DIR[dir][force ? force + 1 : 1] + '</span>'; };
U.hideAll = function (S) { return !!(G.Meta && G.Meta.hideFx && G.Meta.hideFx(S)); };
/* fx или готов списък → знаци; tag: 'ul' или 'span' (в бутон) */
U.hint = function (S, fx, area, tag, lvl) {
  var l = Array.isArray(fx) ? fx : G.fx.list(S, fx); if (!l.length) return ''; var hid = U.hideAll(S); l = G.Learn.blur(S, l, area, lvl); if (hid) l = l.filter(function (c) { return !c.dir && !c.text && c.val && c.val.indexOf('от') !== 0 && c.val.indexOf('около') !== 0; }); if (!l.length) return '';
  /* най-много шест: първо цената, после най-силните */ if (l.length > 6) { var more = l.length - 5; l = l.slice(0, 5).concat([{ icon: 'plus', label: 'и още ' + more + ' по-слаби', tone: '', text: ' ' }]); }
  var a = tag === 'span' ? 'span' : 'ul', b = tag === 'span' ? 'span' : 'li';
  return '<' + a + ' class="chips fxh">' + l.map(function (c) { return '<' + b + ' class="chip ' + (c.tone || '') + '">' + U.icon(c.icon) + '<span>' + c.label + '</span><b>' + (c.val || c.text || U.arrow(c.dir, c.force)) + '</b></' + b + '>'; }).join('') + '</' + a + '>'; };
U.cap1 = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
U.clear = function (S, area) { var a = G.Learn.area(area), n = G.Learn.level(S, area); return '<p class="clr small muted">' + U.icon('graduation-cap') + '<span>Яснота по „' + a.name + '“: степен ' + n + ' от 3. ' + (n < 3 ? G.Learn.SEE[n] + ' Точният ефект се вижда след решението. С „Учене“ виждаш повече.' : 'Числата са приблизителни. Точните се виждат след решението.') + '</span></p>'; };
/* След решението: точният ефект */
U.pack = function (S, l) { var g = l.filter(function (c) { return G.GROUPS.some(function (x) { return x.name === c.label; }); }); return g.length > 4 && g.every(function (c) { return c.val === g[0].val; }) ? [{ icon: 'users-round', label: g.length === G.GROUPS.length ? 'Всички групи' : 'Повечето групи', val: g[0].val, tone: g[0].tone }].concat(l.filter(function (c) { return g.indexOf(c) < 0; })) : l; };
U.outcome = function (S, title, fx, extra) { document.querySelectorAll('.toast .outc').forEach(function (n) { n.closest('.toast').remove(); }); var l = U.pack(S, Array.isArray(fx) ? fx : G.fx.list(S, fx)); return '<span class="outc"><b>' + title + '</b>' + (extra ? '<span>' + extra + '</span>' : '') + (l.length ? '<span class="chips">' + l.slice(0, U.phone() ? 5 : 8).map(function (c) { return '<span class="chip ' + c.tone + '">' + U.icon(c.icon) + '<span>' + c.label + '</span><b>' + c.val + '</b></span>'; }).join('') + '</span>' : '') + '</span>'; };
U.party = function (S, pid) { var p = S.parties[pid]; return '<span class="pty"><i style="background:' + p.color + '">' + U.icon(p.icon) + '</i><span>' + G.esc(p.name) + '</span></span>'; };
U.empty = function (icon, text) { return '<div class="empty">' + U.icon(icon) + '<p>' + text + '</p></div>'; };

/* Прозорец. o: {title, icon, body(html) , cls, actions:[{label,icon,cls,fn}], close:bool(true), onClose, after(node)}. Връща {node, close} */
U.modal = function (o) {
  var prev = document.activeElement, d = document.createElement('div'); d.className = 'modal ' + (o.cls || '');
  d.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true" aria-label="' + G.esc(o.title || '') + '" tabindex="-1"><header>' + (o.icon ? U.icon(o.icon) : '') + '<h2>' + (o.title || '') + '</h2>' + (o.close === false ? '' : '<button class="icon-btn" data-close aria-label="Затвори">' + U.icon('x') + '</button>') + '</header><div class="modal-body">' + (o.body || '') + '</div>' +
    (o.actions ? '<footer>' + o.actions.map(function (a, i) { return U.btn(a.label, 'data-i="' + i + '"', { icon: a.icon, cls: a.cls }); }).join('') + '</footer>' : '') + '</div>';
  var rec = { close: close, can: o.close !== false };
  function close() { if (!d.parentNode) return; d.remove(); var ix = hi.mods.indexOf(rec); if (ix >= 0) { hi.mods.splice(ix, 1); if (!hi.pop) hfree(1); } document.removeEventListener('keydown', key, true); setTimeout(next, 60); if (o.onClose) o.onClose(); if (prev && prev.isConnected) prev.focus({ preventScroll: true }); }
  function key(e) { var all = document.querySelectorAll('.modal'); if (all[all.length - 1] !== d) return;
    if (e.key === 'Escape' && o.close !== false) { e.stopPropagation(); close(); }
    if (e.key === 'Tab') { var f = d.querySelectorAll('button:not([disabled]),input,select,textarea,a[href],[tabindex="0"]'); if (!f.length) return; var a = f[0], z = f[f.length - 1]; if (e.shiftKey && (document.activeElement === a || document.activeElement === d.firstChild)) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && document.activeElement === z) { a.focus(); e.preventDefault(); } } }
  d.addEventListener('click', function (e) { if (e.target === d && Date.now() - born < 350) return; /* вторият клик от двоен */ if ((e.target === d && o.close !== false) || e.target.closest('[data-close]')) return close(); var b = e.target.closest('footer [data-i]'); if (b) { var a = o.actions[+b.dataset.i]; if (!a.fn || a.fn(d) !== false) close(); } });
  var born = Date.now(); document.addEventListener('keydown', key, true); document.body.appendChild(d); hi.mods.push(rec); hold(); hpush({ m: 1 }); d.firstChild.focus({ preventScroll: true }); if (o.after) o.after(d); return { node: d, close: close };
};
U.confirm = function (title, text, yes, fn, cls, no) { U.modal({ title: title, icon: 'circle-help', body: '<p>' + text + '</p>', actions: [{ label: no || 'Отказ', cls: 'ghost' }, { label: yes, cls: cls || 'primary', fn: function () { fn(); } }] }); };
/* Съобщения: над долните бутони, едно по едно на телефон. Натискането ги маха. Постиженията чакат края на сцената. */
var later = [];
U.phone = function () { return innerWidth <= 860; };
function place(w) { /* над най-горната лента, залепена долу */
  var box = document.querySelector('.modal:last-of-type') || document.querySelector('.scene') || document, y = innerHeight;
  box.querySelectorAll('.nav, .endweek .btn, .pw-next, .pw-foot, .db-bar, .modal-box > footer').forEach(function (n) { var r = n.getBoundingClientRect(); if (r.height && r.height < innerHeight * .5 && r.top > innerHeight * .35 && r.top < y && r.bottom > innerHeight - 130) y = r.top; });
  w.style.bottom = innerHeight - y + 10 + 'px'; w.style.left = '';
  /* в сцена или прозорец съобщението не бива да лежи върху бутон: търси свободно място нагоре, после отляво */
  if (box === document && U.phone() && w.children.length) { /* на телефон: горе, под лентата, за да не покрива „Изпълни“ */ var hd = document.querySelector('header'), hb = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0, hh = w.getBoundingClientRect().height; if (hb < innerHeight * .4) { w.style.bottom = Math.max(8, innerHeight - hb - 8 - hh) + 'px'; } return; }
  if (box === document || !w.children.length) return;
  var bs = [].map.call(box.querySelectorAll('button, a, input, select, summary'), function (n) { return n.getBoundingClientRect(); }).filter(function (r) { return r.height; }), r0 = w.getBoundingClientRect(), xs = U.phone() ? [r0.left] : [r0.left, 16];
  for (var i = 0; i < xs.length; i++) for (var t = r0.top; t >= 8; t -= 12) if (!bs.some(function (b) { return b.left < xs[i] + r0.width + 4 && b.right > xs[i] - 4 && b.top < t + r0.height + 4 && b.bottom > t - 4; })) { w.style.bottom = innerHeight - t - r0.height + 'px'; if (i) w.style.left = '16px'; return; } }
function seat() { var w = U.$('#toasts'); if (w && w.children.length) requestAnimationFrame(function () { place(w); }); }
document.addEventListener('click', seat); document.addEventListener('keyup', seat); document.addEventListener('scroll', function () { if (U.sceneOpen || hi.mods.length) seat(); }, true); addEventListener('resize', seat);
function hold() { document.querySelectorAll('.toast.is-ach').forEach(function (t) { later.unshift(t.arg); t.remove(); }); seat(); }
U.toast = function (text, tone, icon) {
  var w = U.$('#toasts'), ach = /^Постижение/.test(text); if (!w) { w = document.createElement('div'); w.id = 'toasts'; w.setAttribute('aria-live', 'polite'); document.body.appendChild(w); w.addEventListener('click', function (e) { var t = e.target.closest('.toast'); if (t) t.end(); }); }
  if (ach && (U.sceneOpen || hi.mods.length || w.children.length)) { later.push([text, tone, icon]); return; }
  var t = document.createElement('div'); t.className = 'toast ' + (tone || '') + (ach ? ' is-ach' : ''); t.arg = [text, tone, icon]; t.innerHTML = U.icon(icon || (tone === 'down' ? 'triangle-alert' : 'info')) + '<span>' + text + '</span>' + U.icon('x', 'tx');
  w.appendChild(t); while (w.children.length > (U.phone() ? 1 : 2)) w.firstChild.remove(); requestAnimationFrame(function () { place(w); }); place(w);
  t.end = function () { t.remove(); next(); }; setTimeout(function () { if (t.isConnected) t.end(); }, G.clamp(1800 + t.textContent.length * 45, 3200, t.querySelector('.outc') ? 11000 : 7000)); };
function next() { var w = U.$('#toasts'); if (later.length && !U.sceneOpen && !hi.mods.length && !(w && w.children.length)) U.toast.apply(null, later.shift()); }

/* На телефон второстепенните карти се сгъват. L: [[селектор, ключ, отворена]]. Заглавието на картата става бутон. */
var folds = {};
U.folds = function (root, L) { if (!U.phone()) return; L.forEach(function (x) { root.querySelectorAll(x[0]).forEach(function (c, i) {
  var h = c.firstElementChild, k = x[1] + i; if (!h || !/^H[2-4]$/.test(h.tagName) || c.tagName === 'DETAILS') return; var d = document.createElement('details'), s = document.createElement('summary'); d.className = c.className + ' fold'; if (c.id) d.id = c.id; s.id = 'fold-' + k;
  c.parentNode.insertBefore(d, c); d.appendChild(s); s.appendChild(h); while (c.firstChild) d.appendChild(c.firstChild); c.remove(); d.open = k in folds ? folds[k] : !!x[2]; d.addEventListener('toggle', function () { folds[k] = d.open; }); }); }); };

/* Бутонът „Назад“ на браузъра: всеки екран и всеки прозорец е запис в историята. Без история (някои вградени рамки) играта върви както преди. */
var hi = { ok: true, pos: 0, free: 0, mute: 0, mods: [], pop: false, going: false, key: '' };
function hset(o, rep) { if (!hi.ok) return; o.g240 = 1; o.n = hi.pos; try { history[rep ? 'replaceState' : 'pushState'](o, ''); } catch (e) { hi.ok = false; } }
function here(y) { return { scr: U.cur, ph: U.ph, y: y || 0 }; }
function hpush(o) { if (!hi.ok) return; if (hi.free) { hi.free = 0; return hset(o, true); } hi.pos++; hset(o); }
function hgo(k) { if (!k) return; hi.mute++; try { history.go(k); } catch (e) { hi.ok = false; } clearTimeout(hi.timer); hi.timer = setTimeout(function () { hi.mute = 0; }, 400); }
function hfree(k) { if (!hi.ok) return; hi.free += k; setTimeout(function () { var f = hi.free; hi.free = 0; if (f && hi.ok) { hi.pos -= f; hgo(-f); } }, 0); }
function hsync() { var k = U.cur + '|' + U.ph; if (k === hi.key || hi.going || hi.mods.length || hi.free) return; hi.key = k; hset(here(), true); }
function hpop(e) {
  var st = e.state, from = hi.pos, top = hi.mods[hi.mods.length - 1]; if (hi.mute) { hi.mute--; return; } if (!st || !st.g240 || !U.S) return; hi.pos = st.n;
  function stay() { hi.pos = from; hgo(from - st.n); }
  if (st.n > from) { if (st.m) { hi.pos = from; return hgo(from - st.n); } return show(); }
  if (top) { if (!top.can) return stay(); hi.pop = true; try { top.close(); } finally { hi.pop = false; } return; }
  if (U.sceneOpen) { stay(); return U.toast('Първо реши ситуацията на екрана.'); }
  if (!st.n) U.toast('Натисни „Назад“ още веднъж, за да излезеш от играта.'); if (st.m) return st.n && history.back(); show();
  function show() { var ok = st.ph === U.ph && st.scr !== U.cur && U.screens.some(function (s) { return s.id === st.scr && s.phases.indexOf(U.S.phase) >= 0; }); if (!ok) { if (st.n && st.n < from) history.back(); return; } U.cur = st.scr; U.arg = null; U.refresh(); window.scrollTo(0, st.y || 0); }
}
/* Пояснение: сложи data-tip="текст" на бутон или елемент с tabindex="0". */
function tips() { var tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip);
  function show(e) { var t = e.target.closest && e.target.closest('[data-tip]'); if (!t) { tip.className = ''; return; } tip.innerHTML = t.dataset.tip; tip.className = 'on'; if (e.type === 'focusin') t.setAttribute('aria-describedby', 'tip'); var r = t.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = G.clamp(r.left + r.width / 2 - w / 2, 8, innerWidth - w - 8) + 'px'; tip.style.top = (r.top - h - 8 > 8 ? r.top - h - 8 : r.bottom + 8) + 'px'; }
  document.addEventListener('mouseover', show); document.addEventListener('focusin', show); document.addEventListener('focusout', function () { tip.className = ''; }); document.addEventListener('scroll', function () { tip.className = ''; }, true); }

/* Екран: { id, name, icon, order, phases:['campaign'], badge:fn(S)->число|'' , render:fn(root,S), hidden:bool } — render получава празен <section> при всяко рисуване */
U.screen = function (s) { s.phases = s.phases || ['campaign']; U.screens.push(s); U.screens.sort(function (a, b) { return (a.order || 50) - (b.order || 50); }); };
U.visible = function () { var S = U.S; return U.screens.filter(function (s) { return !s.hidden && s.phases.indexOf(S.phase) >= 0 && (!s.show || s.show(S)); }); };
U.go = function (id, arg) { var old = U.cur, live = !hi.mods.length && !hi.free; if (live) hset(here(scrollY), true); U.cur = id; U.arg = arg; hi.going = true; try { U.refresh(); } finally { hi.going = false; } if (U.cur !== old) hpush(here()); hi.key = U.cur + '|' + U.ph; window.scrollTo(0, 0); };

function res(icon, label, val, tip, tone) { return '<li class="' + (tone || '') + '" tabindex="0" data-tip="' + tip + '">' + U.icon(icon) + '<span class="r-l">' + label + '</span><b>' + val + '</b></li>'; }
/* Оценка за играча: последно проучване, не истинският дял */
U.pollShare = function (S) { var t = G.Media && G.Media.trend && S.phase === 'campaign' ? G.Media.trend(S) : null, p = S.polls && S.polls[0]; return t ? G.pct(t.me.v) : p ? G.pct(p.s.me) : 'няма'; };
U.pollAge = function (S) { var p = S.polls && S.polls[0]; return p && p.w && S.phase === 'campaign' && p.w < S.week ? 'Средно към ' + p.w + '. седм.' : S.polls && S.polls.length > 1 ? 'Средно от проучв.' : 'Проучване'; };
function top(S) {
  var me = S.parties.me, yr = '<b class="yr">' + G.Economy.year(S, 0) + ' г.</b>', camp = S.phase === 'campaign', left = S.weeks - S.week + 1;
  return '<header class="top"><button class="brand" id="brandBtn" aria-label="Меню на играта"><b>240</b></button>' +
    (S.phase === 'start' ? '<span class="grow"></span>' : '<div class="when"><strong>' + (camp ? 'Седмица ' + S.week + ' от ' + S.weeks : ({ election: 'Избори', coalition: 'Преговори', government: 'Управление', over: 'Край' })[S.phase] || '') + '</strong><span>' + (camp ? (G.Engine.isOfficial(S) ? yr + ', официална кампания' : yr + (U.phone() ? ', още ' + left + ' седм.' : ', до вота: ' + G.pl(left, 'седмица', 'седмици'))) : S.phase === 'government' && S.m.government && S.m.government.q ? yr + ', тримесечие ' + ((Math.min(S.m.government.q, G.Government.MAX) - 1) % 4 + 1) : yr) + '</span></div>' +
    '<ul class="res">' + (camp ? res('clock', 'Време', S.ap + '/' + S.apMax, 'Време за действия тази седмица. Възстановява се с нова седмица.', S.ap ? '' : 'low') : '') +
    res('wallet', 'Каса', G.eur(S.money), 'Пари в касата. Изразходвани: ' + G.eur(S.spent) + ' от законовия таван ' + G.eur(G.RULES.SPEND_CAP) + '.', S.money < 10000 ? 'low' : '') +
    (camp ? res('battery-medium', 'Енергия', Math.round(S.energy), 'Сили на лидера. При енергия под 35 действията са по-слаби, а рискът от гаф расте.', S.energy < 35 ? 'low' : '') : '') +
    res('shield-check', 'Доверие', Math.round(me.trust), 'Доверието влияе на вота във всички групи, на даренията и на преговорите.', me.trust < 40 ? 'low' : '') +
    res('users', 'Единство', Math.round(me.unity), 'Единство в партията. При ниско единство хора напускат, а после падат и правителства.', me.unity < 40 ? 'low' : '') +
    res('key-round', 'Влияние', Math.round(S.infl), 'Връзки и политическа тежест. Плащаш с тях за преговори и услуги.') +
    (camp ? res('chart-line', U.pollAge(S), U.pollShare(S), 'Средното от проучванията, по-новите тежат повече. Не се мести след всяко действие, а чак с ново проучване. Истинският ти резултат може да е друг.') : '') + '</ul>') +
    '<div class="top-r" id="topSlot"></div><button class="icon-btn" id="themeBtn" aria-label="Превключи между светла и тъмна тема">' + U.icon(U.theme === 'dark' ? 'sun' : 'moon') + '</button></header>';
}
function draw() {
  var S = U.S; if (U.ph !== S.phase + S.cycle) { U.ph = S.phase + S.cycle; U.cur = null; } var vis = U.visible(); if (!vis.some(function (s) { return s.id === U.cur; }) && !U.screens.some(function (s) { return s.id === U.cur && s.hidden && s.phases.indexOf(S.phase) >= 0; })) U.cur = (vis[0] || U.screens.filter(function (s) { return s.phases.indexOf(S.phase) >= 0; })[0] || {}).id;
  document.documentElement.style.setProperty('--party', S.parties ? S.parties.me.color : '#FA961E');
  var camp = S.phase === 'campaign';
  app.className = 'ph-' + S.phase;
  app.innerHTML = '<a class="skip" href="#main">Към съдържанието</a>' + top(S) + (vis.length > 1 ? '<nav class="nav" aria-label="Екрани">' + vis.map(function (s, i) { var b = s.badge ? s.badge(S) : ''; return '<button data-go="' + s.id + '"' + (vis.length > 5 && i > 3 ? ' class="xtra"' : '') + (s.id === U.cur ? ' aria-current="page"' : '') + '>' + U.icon(s.icon) + (U.SHORT[s.id] ? '<span class="ln">' + s.name + '</span><span class="sh">' + U.SHORT[s.id] + '</span>' : '<span>' + s.name + '</span>') + (b ? '<em>' + b + '</em>' : '') + '</button>'; }).join('') + (vis.length > 5 ? (function () { var r = vis.slice(4), on = r.filter(function (s) { return s.id === U.cur; })[0], n = r.filter(function (s) { return s.badge && s.badge(S); }).length; return '<button class="more" id="moreBtn"' + (on ? ' aria-current="page"' : '') + '>' + U.icon('layers') + '<span>' + 'Още' + '</span>' + (n ? '<em>' + n + '</em>' : '') + '</button>'; })() : '') + (camp ? '<div class="endweek">' + (S.queue.length ? U.btn('Реши ситуацията', 'id="sceneBtn"', { icon: 'siren', cls: 'primary big' }) : U.btn(S.week === S.weeks ? 'Към изборния ден' : 'Край на седмицата', 'id="endBtn"', { icon: 'skip-forward', cls: S.ap > 0 ? 'big wait' : 'primary big' })) + '</div>' : '') + '</nav>' : '') +
    '<main id="main" tabindex="-1"><section class="scr scr-' + U.cur + '"></section></main>' +
    '';
  var s = G.byId(U.screens, U.cur); if (s) { s.render(U.$('.scr', app), S, U.arg); var sr = U.$('.scr', app); if (S.phase !== 'over' || U.cur !== 'codex') U.gloss(sr); if (!sr.querySelector('h1')) sr.insertAdjacentHTML('afterbegin', '<h1 class="vh">' + s.name + '</h1>'); }
  G.emit('ui', S, U.cur);
}
/* Трудните думи: първата поява на екран се подчертава и се обяснява при докосване */
var TERMS = [[/п\.п\./, 'п.п.'], [/БВП/, 'БВП'], [/[Вв]ъншн(?:ия|ият) дълг|[Вв]ъншен дълг/, 'Външен дълг'], [/[Дд]ържавн(?:ия|ият) дълг|[Дд]ържавен дълг/, 'Държавен дълг'], [/[Ии]звеждане(?:то)? на вота/, 'Извеждане на вота'], [/[Сс]труктур(?:ите|ата|а|и)(?![а-я])/, 'Структура'], [/[Аа]кциз(?:ите|и)/, 'Акцизи'], [/[Ии]нерция(?:та)?/, 'Инерция'], [/[Рр]отация(?:та)?/, 'Ротация'], [/[Сс]ондаж/, 'Сондаж'], [/[Кк]онтролиран(?:ия|ият)? вот/, 'Контролиран вот'], [/[Зз]астъпниц(?:ите|и)/, 'Застъпник'], [/[Кк]онтрастна(?:та)? атака/, 'Контрастна атака'], [/[Кк]вота(?:та)?(?![а-я])/, 'Квота'], [/[Оо]статъ(?:к|кът|ка|ци)(?![а-я])/, 'Остатък']];
U.gloss = function (root) {
  if (!root || !G.GLOSS || !document.createTreeWalker) return; var left = TERMS.filter(function (t) { return !root.querySelector('[data-term="' + t[1] + '"]'); }), w = document.createTreeWalker(root, 4), L = [], n;
  while ((n = w.nextNode())) if (n.nodeValue.length > 2 && !n.parentElement.closest('button,a,summary,label,select,svg,script,style,textarea,[data-tip],[role=tab],[role=img],h1,h2,h3,h4,dt')) L.push(n);
  L.forEach(function (x) { for (var i = 0; i < left.length; i++) { var m = left[i][0].exec(x.nodeValue), d = m && G.GLOSS.filter(function (q) { return q[0] === left[i][1]; })[0]; if (!d) continue; var r = x.splitText(m.index); r.nodeValue = r.nodeValue.slice(m[0].length); var s = document.createElement('span'); s.className = 'term'; s.tabIndex = 0; s.dataset.term = d[0]; s.dataset.tip = '<b>' + d[0] + '</b><br>' + d[1]; s.textContent = m[0]; r.parentNode.insertBefore(s, r); left.splice(i, 1); break; } });
};
/* Фокусът се връща на същия бутон и след прерисуване: по id или по data-данните му */
function mark() { var a = document.activeElement, d; if (!a || a === document.body || !app.contains(a)) return null; if (a.id) return { id: a.id }; d = JSON.stringify(a.dataset); return { tag: a.tagName, d: d === '{}' ? null : d }; }
function refocus(f) { if (!f || U.sceneOpen || hi.mods.length) return; var n = f.id ? document.getElementById(f.id) : f.d ? [].filter.call(app.querySelectorAll(f.tag), function (x) { return JSON.stringify(x.dataset) === f.d; })[0] : null; if (n && !n.disabled) n.focus({ preventScroll: true }); if (!app.contains(document.activeElement)) { var m = U.$('#main'); if (m) m.focus({ preventScroll: true }); } }
U.refresh = function () { if (U.auto) U.auto.run(U.S); var y = window.scrollY, f = mark(); draw(); window.scrollTo(0, y); refocus(f); hsync(); if (G.save) G.save(U.S); };

/* Сцени на цял екран: G.scenes[type] = { title:fn(S,item)->текст, icon, cls, render:fn(root,S,item,done), auto:fn(S,item,skill) } */
U.openScene = function () { document.querySelectorAll('.toast .outc').forEach(function (n) { n.closest('.toast').remove(); });
  var S = U.S, it = S.queue[0]; if (!it || U.sceneOpen) return; var sc = G.scenes[it.type]; U.sceneOpen = true;
  var d = document.createElement('div'); d.className = 'scene ' + (sc.cls || ''); d.innerHTML = '<div class="scene-box" role="dialog" aria-modal="true" aria-label="' + G.esc(sc.title ? sc.title(S, it) : '') + '" tabindex="-1"></div>';
  document.body.appendChild(d); document.body.classList.add('noscroll'); d.firstChild.focus(); app.inert = true; hold(); document.addEventListener('keydown', keys);
  /* 1 … 9 избират отговор и в сцените, които нямат свои клавиши */
  function keys(e) { if (!d.isConnected) return document.removeEventListener('keydown', keys); if (!(e.key >= '1' && e.key <= '9') || G.Meta.settings().keys === false || e.ctrlKey || e.metaKey || e.altKey || e.repeat || hi.mods.length) return; var b = d.querySelectorAll('.pw-ch > button, .pp-opt')[+e.key - 1]; if (b && !b.disabled) { e.preventDefault(); b.click(); } }
  /* Вторият клик на „Продължи“ не бива да избере отговор в следващата ситуация */
  if (Date.now() - U.sceneEnd < 300) { var from = Date.now(); d.addEventListener('click', function (e) { if (Date.now() - from < 600) { e.stopPropagation(); e.preventDefault(); } }, true); }
  sc.render(d.firstChild, S, it, function () { U.sceneEnd = Date.now(); d.remove(); document.body.classList.remove('noscroll'); U.sceneOpen = false; app.inert = false; if (S.queue[0] === it) G.Engine.done(S); U.refresh(); if (S.queue.length) U.openScene(); else { var m = U.$('#main'); if (m) m.focus({ preventScroll: true }); next(); } });
  U.gloss(d.firstChild);
};
/* Изпълнява действие от интерфейса, показва резултата и прерисува */
U.act = function (id, t) { var S = U.S, camp = S.phase === 'campaign', n0 = camp ? G.Model.national(S) : 0, r = G.Actions.run(S, id, t); if (r.error) { U.toast(r.error, 'down'); return r; }
  var d = camp && S.phase === 'campaign' ? G.Model.national(S) - n0 : 0, list = r.fx ? G.fx.list(S, r.fx) : [], nat = Math.abs(d) >= .005 ? 'Дял в страната: ' + G.sign(d, 2) + ' п.п.' : '';
  if (nat || list.length) G.Learn.setLast(S, id, { w: S.week, c: S.cycle, t: t === undefined ? null : t, nat: Math.round(d * 100) / 100 });
  if (r.text) U.toast(id !== 'study' && (nat || list.length) ? U.outcome(S, r.text, list, nat) : r.text, r.tone); if (G.sound) G.sound('act'); U.refresh(); if (S.queue.length) U.openScene(); return r; };
/* На телефон долу има четири екрана и „Още“ с останалите */
U.more = function () { var S = U.S, vis = U.visible().slice(4); U.modal({ title: 'Още екрани', icon: 'layers', body: '<div class="more-grid">' + vis.map(function (s) { var b = s.badge ? s.badge(S) : ''; return '<button data-more="' + s.id + '"' + (s.id === U.cur ? ' aria-current="page"' : '') + '>' + U.icon(s.icon) + '<span>' + s.name + '</span>' + (b ? '<em>' + b + '</em>' : '') + '</button>'; }).join('') + '<button data-moremenu>' + U.icon('settings') + '<span>Записи и настройки</span></button></div>', after: function (d) { U.on(d, 'click', '[data-more]', function (b) { d.querySelector('[data-close]').click(); U.go(b.dataset.more); }); U.on(d, 'click', '[data-moremenu]', function () { d.querySelector('[data-close]').click(); U.menu(); }); } }); };
var endAt = 0;
U.endWeek = function () { var S = U.S; if (Date.now() - endAt < 350) return; endAt = Date.now(); if (S.queue.length) return U.openScene();
  function go() { var r = G.Engine.endWeek(S); if (r !== true) return U.toast(r, 'down'); if (G.sound) G.sound('week'); if (S.phase === 'campaign') { U.cur = 'hq'; U.arg = null; } U.refresh(); window.scrollTo(0, 0); if (S.queue.length) U.openScene(); }
  if (S.ap >= 2) U.confirm('Остава ти време', 'Остават ти ' + S.ap + ' от ' + S.apMax + ' единици време за тази седмица. Неизползваното време не се пренася.', 'Приключи седмицата', go); else go(); };
/* истина, докато затварянето на прозорец връща историята: тогава popstate не е бутонът „Назад“ */
U.histBusy = function () { return hi.mute > 0 || hi.free > 0 || hi.mods.length > 0; };
U.start = function (S) { if (G.Editor) G.Editor.use(G.Editor.of(S)); if (hi.mods.length) { hfree(hi.mods.length); hi.mods = []; } U.S = S; U.cur = null; U.sceneOpen = false; app.inert = false; if (S.phase !== 'start' && G.Meta && G.Meta.claim) G.Meta.claim(); document.querySelectorAll('.scene,.modal').forEach(function (n) { n.remove(); }); document.body.classList.remove('noscroll'); U.refresh(); window.scrollTo(0, 0); if (S.queue && S.queue.length) U.openScene(); };
U.setTheme = function (t) { U.theme = t; document.documentElement.setAttribute('data-theme', t); try { localStorage.setItem('izbori240.theme', t); } catch (e) {} };
U.boot = function () {
  app = document.getElementById('app'); var t = null; try { t = localStorage.getItem('izbori240.theme'); } catch (e) {}
  U.setTheme(t || document.documentElement.getAttribute('data-theme') || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark')); tips();
  U.on(app, 'click', '[data-go]', function (b) { document.querySelectorAll('.toast').forEach(function (t) { t.end(); }); U.go(b.dataset.go); }); U.on(app, 'click', '#moreBtn', U.more); U.on(app, 'click', '#endBtn', U.endWeek); U.on(app, 'click', '#sceneBtn', U.openScene);
  U.on(app, 'click', '#themeBtn', function () { U.setTheme(U.theme === 'dark' ? 'light' : 'dark'); U.refresh(); }); U.on(app, 'click', '#brandBtn', function () { if (U.menu) U.menu(); });
  try { var h0 = history.state; if (h0 && h0.g240) hi.pos = h0.n || 0; else hset({ scr: '' }, true); } catch (e) { hi.ok = false; }
  addEventListener('popstate', hpop); document.addEventListener('click', function () { if (hi.ok && !hi.pos && U.S && !hi.mods.length) { hi.pos = 1; hset(here()); } }, true);
  if (U.boot2) U.boot2(); else U.start(G.Engine.newGame({ seed: 5 }));
};
})();
