/* Начален екран, съветник, записи, меню, обучение, енциклопедия, край, постижения, звук, клавиши. */
(function () {
'use strict';
var U = G.UI, M = G.Meta, e = G.esc, I = U.icon, NB = '\u00a0';
var W = null, step = 0, busy = false;

/* ================= Настройки и звук ================= */
function apply() { var s = M.settings(), h = document.documentElement; h.setAttribute('data-text', s.text); h.setAttribute('data-motion', s.motion ? 'less' : 'auto'); }
var AC = null, armed = false;
function arm() { armed = true; if (AC && AC.state === 'suspended') AC.resume().catch(function () {}); }
['pointerdown', 'keydown'].forEach(function (x) { document.addEventListener(x, arm, true); });
/* Всеки звук е списък от ноти [начало s, честота, дължина, форма, сила, крайна честота] */
var SND = {
  act: [[0, 420, .05, 'triangle', .5], [.045, 560, .07, 'triangle', .45]], tick: [[0, 900, .025, 'square', .12]], click: [[0, 700, .025, 'triangle', .25]],
  week: [[0, 262, .16, 'sine', .5], [.09, 330, .16, 'sine', .45], [.18, 392, .26, 'sine', .45]], scene: [[0, 220, .22, 'sawtooth', .18], [.16, 294, .3, 'sawtooth', .16]],
  win: [[0, 392, .16, 'triangle', .5], [.14, 494, .16, 'triangle', .5], [.28, 587, .16, 'triangle', .5], [.42, 784, .5, 'triangle', .55], [.42, 494, .5, 'sine', .3]],
  lose: [[0, 330, .24, 'sine', .45], [.22, 277, .24, 'sine', .42], [.44, 220, .6, 'sine', .45]], achieve: [[0, 659, .1, 'triangle', .4], [.09, 880, .1, 'triangle', .4], [.18, 1047, .3, 'triangle', .4]],
  good: [[0, 523, .09, 'triangle', .4], [.08, 659, .16, 'triangle', .4]], bad: [[0, 233, .16, 'triangle', .45], [.12, 196, .22, 'triangle', .4]], gavel: [[0, 170, .07, 'square', .4, 80], [.16, 170, .09, 'square', .4, 80]], applause: 'noise'
};
G.sound = function (name) {
  var s = M.settings(); if (!s.sound || !armed || s.vol <= 0) return; try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume().catch(function () {});
    var def = SND[name] || SND.tick, t = AC.currentTime + .01, out = AC.createGain(); out.gain.value = s.vol * .5; out.connect(AC.destination);
    if (def === 'noise') { var n = Math.floor(AC.sampleRate * 1.3), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0), k; for (k = 0; k < n; k++) d[k] = 0; for (var i = 0; i < 230; i++) { var at = Math.floor(Math.random() * Math.random() * n * .95), a = .15 + Math.random() * .5; for (k = 0; k < 420 && at + k < n; k++) d[at + k] += (Math.random() * 2 - 1) * a * Math.exp(-k / 70); } var q = AC.createBufferSource(), f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = .6; q.buffer = b; q.connect(f); f.connect(out); q.start(t); return; }
    def.forEach(function (x) { var o = AC.createOscillator(), g = AC.createGain(); o.type = x[3]; o.frequency.setValueAtTime(x[1], t + x[0]); if (x[5]) o.frequency.exponentialRampToValueAtTime(x[5], t + x[0] + x[2]); g.gain.setValueAtTime(.0001, t + x[0]); g.gain.exponentialRampToValueAtTime(x[4], t + x[0] + .012); g.gain.exponentialRampToValueAtTime(.0001, t + x[0] + x[2]); o.connect(g); g.connect(out); o.start(t + x[0]); o.stop(t + x[0] + x[2] + .03); });
  } catch (x) {}
};

/* ================= Начален екран ================= */
function blank() { return { v: 1, phase: 'start', seed: 1, rng: 1, difficulty: 'normal', scenario: 'classic', mode: 'mix', cycle: 1, week: 1, weeks: 20, ap: 0, apMax: 0, money: 0, spent: 0, energy: 100, infl: 0, xp: 0, risk: 0, order: ['me'], parties: { me: { id: 'me', name: '', short: '', icon: 'sprout', color: '#FA961E', leader: '', pos: [0, 0], issues: {}, org: {}, rel: {}, reg: {}, aff: {}, trust: 50, unity: 50, ent: 50, momentum: 0, base: 0 } }, att: {}, gotv: {}, mob: {}, salience: {}, turnoutMood: 1, queue: [], log: [], flags: {}, m: {}, polls: [], hist: [], used: {}, result: null, stats: { actions: 0, decisions: 0 } }; }
function home() { W = null; closeHint(); U.start(blank()); }
U.boot2 = function () {
  apply(); home();
  var hot = window.claude && window.claude.hot; if (!hot) return;
  try {
    if (hot.snapshot) hot.snapshot(function () { return { s: U.S && U.S.phase !== 'start' ? U.S : null, cur: U.cur, w: W, step: step }; });
    var back = function (d) { if (!d || !U.S || U.S.phase !== 'start') return; if (d.s && M.validate(d.s) === true) { U.start(d.s); if (d.cur && d.cur !== U.cur && !U.sceneOpen) U.go(d.cur); } else if (d.w && G.byId(M.SCENARIOS, d.w.scenario)) { W = d.w; step = d.step || 0; U.go('new'); } };
    if (hot.ready) hot.ready(back); else back(hot.data);
  } catch (x) {}
};
/* Илюстрация: сградата на парламента вечер, над нея 240 места в полукръг */
var ART = null;
function art() {
  if (ART) return ART; var cx = 400, cy = 452, rows = [232, 254, 276, 298, 320, 342, 364, 386], tot = G.sum(rows), left = 240, pts = [];
  rows.forEach(function (r, i) { var n = i === rows.length - 1 ? left : Math.round(240 * r / tot); left -= n; for (var k = 0; k < n; k++) pts.push([k / (n - 1), r]); });
  pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
  var order = [['hora', 40], ['eco', 14], ['me', 44], ['prog', 30], ['reg', 24], ['red', 52], ['nova', 20], ['narod', 16]], col = [], w = 0; order.forEach(function (o) { var p = G.byId(G.RIVALS, o[0]); for (var k = 0; k < o[1]; k++) col.push(p ? p.color : 'var(--accent)'); });
  var seats = pts.map(function (p, i) { var a = Math.PI * (1 - p[0]), x = cx + p[1] * Math.cos(a), y = cy - p[1] * Math.sin(a); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="7.6" style="fill:' + col[i] + ';--i:' + i + '"/>'; }).join('');
  function rect(x, y, ww, h, c, r) { return '<rect x="' + x + '" y="' + y + '" width="' + ww + '" height="' + h + '"' + (r ? ' rx="' + r + '"' : '') + ' class="' + c + '"/>'; }
  var cols = '', win = '', i; for (i = 0; i < 6; i++) cols += rect(341 + i * 21.6, 372, 9, 58, 'a-stone'); for (i = 0; i < 6; i++) { win += rect(236 + i * 15.5, 366, 8, 20, 'a-lit', 4) + rect(236 + i * 15.5, 398, 8, 20, i % 3 === 1 ? 'a-dim' : 'a-lit', 2); win += rect(478.500 + i * 15.5, 366, 8, 20, 'a-lit', 4) + rect(478.5 + i * 15.5, 398, 8, 20, i % 3 === 2 ? 'a-dim' : 'a-lit', 2); }
  var dw = ''; for (i = 0; i < 7; i++) dw += rect(354 + i * 13.6, 306, 7, 18, 'a-lit', 3.5);
  var crowd = '', hs = 7919, rn = function () { hs = (hs * 16807) % 2147483647; return hs / 2147483647; };
  for (var rw = 0; rw < 3; rw++) for (i = 0; i < 26; i++) { var x = i * 32 - 10 + rn() * 18 + rw * 9, y = 500 + rw * 24 + rn() * 8, s = 9 + rw * 2.2; crowd += '<g class="a-p' + rw + '"><circle cx="' + x.toFixed(0) + '" cy="' + y.toFixed(0) + '" r="' + s.toFixed(1) + '"/><path d="M' + (x - s * 2).toFixed(0) + ' ' + (y + s * 4).toFixed(0) + 'q0-' + (s * 2.8).toFixed(0) + ' ' + (s * 2).toFixed(0) + '-' + (s * 2.8).toFixed(0) + 't' + (s * 2).toFixed(0) + ' ' + (s * 2.8).toFixed(0) + 'z"/>' + (rn() > .8 && rw ? '<path class="a-pole" d="M' + (x + s * 1.6).toFixed(0) + ' ' + (y + s).toFixed(0) + 'v-62"/>' + (rn() > .5 ? '<path class="a-flag" d="M' + (x + s * 1.6).toFixed(0) + ' ' + (y + s - 62).toFixed(0) + 'q13-7 26 0t24 0v24q-12 7-25 0t-25 0z"/>' : '<rect class="a-sign" x="' + (x + s * 1.6 - 22).toFixed(0) + '" y="' + (y + s - 74).toFixed(0) + '" width="44" height="28" rx="3"/>') : '') + '</g>'; }
  return (ART = '<svg class="art" viewBox="0 40 800 540" role="img" aria-label="Парламентът вечер, а над него 240-те места в полукръг"><defs><radialGradient id="glow" cx=".5" cy=".78" r=".6"><stop offset="0" class="g0"/><stop offset="1" class="g1"/></radialGradient></defs><rect y="40" width="800" height="540" fill="url(#glow)"/><g class="seats">' + seats + '</g>' +
    '<path class="a-pole" d="M400 246V196"/><path class="a-flag" d="M400 197q12-6 23 0t23 0v24q-11 6-23 0t-23 0z"/><path class="a-stone" d="M344 300c2-32 25-54 56-54s54 22 56 54z"/><path class="a-rib" d="M372 300c0-26 10-44 28-54 18 10 28 28 28 54M400 246v54"/>' + rect(338, 299, 124, 30, 'a-wall') + dw + rect(332, 326, 136, 6, 'a-stone') +
    '<path class="a-stone" d="M326 364l74-34 74 34z"/><path class="a-wall" d="M350 359l50-23 50 23z"/>' + rect(222, 350, 356, 84, 'a-wall') + rect(216, 344, 110, 8, 'a-stone') + rect(474, 344, 110, 8, 'a-stone') + rect(330, 362, 140, 72, 'a-door') + rect(326, 362, 148, 9, 'a-stone') + cols + rect(389, 392, 22, 38, 'a-lit', 2) + win + rect(312, 430, 176, 8, 'a-stone') + rect(300, 438, 200, 8, 'a-stone') + rect(212, 446, 376, 9, 'a-stone') +
    '<rect y="455" width="800" height="125" class="a-ground"/><g class="crowd">' + crowd + '</g></svg>');
}
function when(t) { var d = new Date(t), p = function (n) { return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ', ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
function stage(p) { return p.phase === 'campaign' ? 'седмица ' + p.week + ' от ' + p.weeks : ({ election: 'изборна нощ', coalition: 'преговори', government: 'управление', over: 'равносметка' })[p.phase] || ''; }
U.screen({ id: 'home', name: 'Начало', icon: 'home', order: 1, phases: ['start'], render: function (root) {
  var a = M.read('auto'), got = Object.keys(M.achieved()).length, best = M.records()[0];
  root.innerHTML = '<div class="hm"><div class="hm-art">' + art() + '</div><div class="hm-txt"><h1>240<span>играта на властта</span></h1><p class="hm-lead">Двайсет седмици, 31 района, седем съперници. Направи партия, изведи я до парламента и опитай да управляваш.</p>' +
    '<div class="hm-btns">' + (a ? U.btn('Продължи<small>' + e(a.party) + ', ' + stage(a) + '</small>', 'id="hmCont"', { icon: 'play', cls: 'primary big' }) : '') + U.btn('Нова игра', 'id="hmNew"', { icon: 'plus', cls: 'big ' + (a ? '' : 'primary') }) + U.btn('За час<small>Готова партия, 10–60 минути</small>', 'id="hmClass"', { icon: 'graduation-cap', cls: 'big' }) + '</div>' +
    '<div class="hm-more">' + U.btn('Записи', 'id="hmSaves"', { icon: 'folder', cls: 'ghost' }) + U.btn('Как се играе', 'id="hmHow"', { icon: 'circle-help', cls: 'ghost' }) + U.btn('Постижения ' + got + '/' + M.ACH.length, 'id="hmAch"', { icon: 'award', cls: 'ghost' }) + U.btn('Енциклопедия', 'id="hmCodex"', { icon: 'library', cls: 'ghost' }) + U.btn('Настройки', 'id="hmSet"', { icon: 'settings', cls: 'ghost' }) + '</div>' +
    (best ? '<p class="small muted">Личен рекорд: ' + G.num(best.total) + ' точки с „' + e(best.name) + '“.</p>' : '') + '</div></div>' +
    '<footer class="hm-foot"><a href="https://obr.education/" target="_blank" rel="noopener"><img class="lg-l" src="img/obr-logo-dark.svg" alt="Образование без раници" width="172" height="40"><img class="lg-d" src="img/obr-logo-light.svg" alt="Образование без раници" width="172" height="40"></a><p class="small muted">Партиите и хората в играта са измислени, освен в бележките „Какво стана наистина“. Изборните правила са истински. Съдържанието е направено с помощта на изкуствен интелект.</p><a class="btn" href="https://obr.education/stani-daritel/" target="_blank" rel="noopener">' + I('heart') + '<span>Стани дарител</span></a></footer>';
  U.on(root, 'click', '#hmCont', function () { play(M.load('auto')); }); U.on(root, 'click', '#hmClass', function () { U.go('class'); }); U.on(root, 'click', '#hmNew', function () { if (!W) { W = M.draft(newSeed()); var l = M.settings().last; if (l) ['name', 'short', 'slogan', 'icon', 'color', 'leaderName', 'leader', 'issues', 'template', 'difficulty', 'weeks', 'mode'].forEach(function (k) { if (l[k] !== undefined) W[k] = G.clone(l[k]); }); else W.difficulty = 'easy'; step = 0; } U.go('new'); });
  U.on(root, 'click', '#hmSaves', function () { saves(); }); U.on(root, 'click', '#hmHow', howto); U.on(root, 'click', '#hmAch', achievements); U.on(root, 'click', '#hmCodex', function () { U.go('codex0'); }); U.on(root, 'click', '#hmSet', settings);
} });
/* ================= Режим за час ================= */
var C = null;
var KIND = [['lesson', 'graduation-cap', 'Кампания за един час', 'Последните пет седмици, осем действия, пет екрана. После изборната нощ и преговорите.', 'около 40–60 минути'], ['night', 'vote', 'Направо в изборната нощ', 'Кампанията е изиграна. Гласовете се броят пред теб, после започват преговорите.', 'около 20–30 минути'], ['talks', 'handshake', 'Направо в преговорите', 'Резултатът е ясен. Търсиш партньори за 121 места.', 'около 15–20 минути']];
U.screen({ id: 'class', name: 'За час', icon: 'graduation-cap', order: 3, phases: ['start'], hidden: true, render: function (root) {
  if (!C) C = { kind: 'lesson', size: 'mid', seed: 1000 + Math.floor(Math.random() * 9000), name: '', hide: true };
  var z = G.byId(M.SIZES, C.size);
  root.innerHTML = '<div class="nw-top"><h1>За час</h1><div class="row">' + U.btn('Лист за учителя', 'id="clSheet" data-cdx="teacher"', { icon: 'clipboard-list' }) + U.btn('Начало', 'id="clHome"', { icon: 'chevron-left', cls: 'ghost' }) + '</div></div><p class="cl-lead">Партията, парите и програмата са готови. Ти вземаш само важните решения.</p>' +
    '<div class="cl-k" role="group" aria-label="Откъде започваш">' + KIND.map(function (k) { return '<button type="button" class="m-pick" id="ck-' + k[0] + '" data-ck="' + k[0] + '" aria-pressed="' + (k[0] === C.kind) + '"><b>' + I(k[1]) + ' ' + k[2] + '</b><small>' + k[3] + '</small><span>' + k[4] + '</span></button>'; }).join('') + '</div>' +
    '<div class="m-two"><section class="card stack">' + (C.kind === 'lesson' ? '' : '<div><h3>Колко силна е партията ти</h3>' + seg('Сила на партията', C.size, M.SIZES.map(function (s) { return [s.id, s.name, s.id, 'size']; })) + '<p class="small muted mt">Тръгваш с ' + z.line.replace(/^около/, 'около') + '.</p></div>') +
    '<div><label for="clSeed"><b>Число на класа</b></label><div class="row nowrap"><input type="text" id="clSeed" inputmode="numeric" maxlength="9" value="' + C.seed + '" autocomplete="off">' + U.btn('Друго', 'id="clDice"', { icon: 'dices' }) + '</div><p class="small muted mt">Въведи едно и също число на всички устройства. Партията, програмата и страната ще са еднакви, разликите ще идват само от решенията.</p></div></section>' +
    '<section class="card stack"><div><label for="clName"><b>Име на партията</b></label><input type="text" id="clName" maxlength="34" value="' + e(C.name) + '" placeholder="' + e(M.NAMES[C.seed % M.NAMES.length][0]) + '" autocomplete="off"></div>' + '<label class="m-sw" for="clHide"><input type="checkbox" id="clHide"' + (C.hide ? ' checked' : '') + '><span>Скрий ефектите до избора<small>Първо решаваш, после виждаш кой печели и кой губи.</small></span></label></section></div>' +
    '<div class="nw-foot"><div class="nw-sum"><b>' + G.byId(M.SCENARIOS, C.kind).name + '</b></div><div class="row">' + U.btn('Започни', 'id="clGo"', { icon: 'play', cls: 'primary' }) + '</div></div>';
  U.on(root, 'click', '[data-ck]', function (b) { C.kind = b.dataset.ck; U.refresh(); }); U.on(root, 'click', '[data-size]', function (b) { C.size = b.dataset.size; U.refresh(); });
  U.on(root, 'input', '#clSeed', function (i) { var v = parseInt(i.value.replace(/\D/g, '').slice(0, 9), 10); if (v) C.seed = v; }); U.on(root, 'change', '#clSeed', function (i) { i.value = C.seed; U.$('#clName', root).placeholder = M.NAMES[C.seed % M.NAMES.length][0]; });
  U.on(root, 'click', '#clDice', function () { C.seed = 1000 + Math.floor(Math.random() * 9000); U.refresh(); }); U.on(root, 'input', '#clName', function (i) { C.name = i.value; }); U.on(root, 'change', '#clHide', function (i) { C.hide = i.checked; });
  U.on(root, 'click', '#clHome', function () { U.go('home'); });
  U.on(root, 'click', '#clGo', function (b) { if (busy) return; b.disabled = true; b.querySelector('span').textContent = C.kind === 'lesson' ? 'Започваме…' : 'Играем кампанията…'; var d = M.classDraft(C.kind, C.seed, C.size); if (C.name.trim()) { d.name = C.name.trim(); d.short = initials(d.name); d.slogan = ''; } d.hide = C.hide; startDraft(d); });
} });
function initials(n) { var w = n.replace(/[^A-Za-zА-Яа-я0-9 ]/g, '').split(/\s+/).filter(Boolean); return (w.length > 1 ? w.map(function (x) { return x[0]; }).join('') : (w[0] || 'НП').slice(0, 3)).toUpperCase().slice(0, 4); }
/* Готовата кампания се смята около секунда: първо се рисува бутонът, после се работи */
function startDraft(d) { if (busy) return; busy = true; setTimeout(function () { try { var S = M.create(d), old = M.keepOld(); U.start(S); if (old) U.toast('Недовършената игра с ' + e(old.party) + ' е в „Записи“, като „Предишна игра“.'); G.sound('week'); if (S.scenario === 'lesson') first(S); } finally { busy = false; } }, 40); }
/* Извън кампанията и в другите сценарии всичко е както преди */
var visible0 = U.visible; U.visible = function () { var S = U.S; return visible0().filter(function (s) { return M.screenOn(S, s.id); }); };
function endClass(S) {
  if (S.phase !== 'government' || !M.scenario(S).cls || S.cycle > 1 || S.m.meta.asked || U.sceneOpen || document.querySelector('.modal')) return; S.m.meta.asked = true; G.save(S);
  U.modal({ title: 'Дотук за часа', icon: 'graduation-cap', body: '<p>Кабинетът е избран. Можеш да видиш равносметката и въпросите за обсъждане или да продължиш с управлението.</p>', actions: [{ label: 'Продължи с управлението', cls: 'ghost' }, { label: 'Към равносметката', cls: 'primary', icon: 'trophy', fn: function () { G.Engine.setPhase(S, 'over'); U.start(S); } }] });
}
/* Първите пет минути: три стъпки, само веднъж */
function first(S, done) {
  var cl = M.scenario(S).cls, a = [['target', 'Прочети „Най-важното сега“', 'Щабът подрежда какво гори. Бутонът при съвета те води право при действието.'], ['clock', 'Похарчи петте единици време', cl ? 'Добро начало са един митинг, една среща с група и едно интервю.' : 'Добро начало са две структури в големи райони и една среща с група.'], ['skip-forward', 'Приключи седмицата', 'Идват приходите, съперниците отговарят и може да се случи нещо. Делът ти горе се сменя чак с ново проучване.']];
  U.modal({ title: 'Първите пет минути', icon: 'sprout', body: '<ol class="m-first">' + a.map(function (x) { return '<li>' + I(x[0]) + '<div><b>' + x[1] + '</b><p>' + x[2] + '</p></div></li>'; }).join('') + '</ol>', actions: [{ label: 'Към щаба', cls: 'primary' }], onClose: function () { if (U.S === S && !U.sceneOpen) hint(); } });
}
function play(r) { if (r.error) return U.toast(r.error, 'down'); U.start(r.S); }
function newSeed() { return 1 + Math.floor(Math.random() * 999999); }

/* ================= Съветник ================= */
var STEPS = [['Сценарий', 'map'], ['Партия', 'flag'], ['Лидер и корени', 'user'], ['Програма', 'layers']];
function seg(name, cur, opts) { return '<div class="m-seg" role="group" aria-label="' + name + '">' + opts.map(function (o) { return '<button type="button" id="sg-' + o[0] + '" data-' + (o[3] || 'set') + '="' + o[0] + '" aria-pressed="' + (String(cur) === String(o[2] === undefined ? o[0] : o[2])) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
function begin() { if (busy) return; busy = true; try { var d = G.clone(W), nov = !M.settings().last && !M.settings().played; if (d.scenario !== 'lesson') M.setting('last', d); M.setting('played', 1); W = null; var S = M.create(d); U.start(S); G.sound('week'); if (nov || d.scenario === 'lesson') first(S); } finally { busy = false; } }
U.screen({ id: 'new', name: 'Нова игра', icon: 'plus', order: 2, phases: ['start'], hidden: true, render: function (root) {
  if (!W) W = M.draft(newSeed()); var sc = G.byId(M.SCENARIOS, W.scenario), h = '';
  if (step === 0) h = stepScenario(sc); if (step === 1) h = stepParty(); if (step === 2) h = stepLeader(sc); if (step === 3) h = stepProgram();
  root.innerHTML = '<div class="nw-top"><h1>Нова игра</h1><div class="row">' + U.btn('Бърз старт', 'id="nwFast" data-tip="Започва веднага със случайна партия и класическия сценарий."', { icon: 'zap' }) + U.btn('Начало', 'id="nwHome"', { icon: 'chevron-left', cls: 'ghost' }) + '</div></div>' +
    '<div class="tabs" role="tablist" aria-label="Стъпки">' + STEPS.map(function (s, i) { return '<button role="tab" id="st' + i + '" data-step="' + i + '" aria-selected="' + (i === step) + '">' + I(s[1]) + ' ' + s[0] + '</button>'; }).join('') + '</div><div class="nw-body">' + h + '</div>' +
    '<div class="nw-foot"><div class="nw-sum">' + sumLine(sc) + '</div><div class="row">' + (step ? U.btn('Назад', 'id="nwBack"', { icon: 'chevron-left', cls: 'ghost' }) : '') + (step < 3 ? U.btn('Напред', 'id="nwNext"', { icon: 'chevron-right' }) : '') + U.btn('Започни', 'id="nwGo"', { icon: 'play', cls: 'primary' }) + '</div></div>';
  U.on(root, 'click', '[data-step]', function (b) { step = +b.dataset.step; U.refresh(); }); U.on(root, 'click', '#nwNext', function () { step++; U.refresh(); window.scrollTo(0, 0); }); U.on(root, 'click', '#nwBack', function () { step--; U.refresh(); window.scrollTo(0, 0); });
  U.on(root, 'click', '#nwHome', function () { U.go('home'); }); U.on(root, 'click', '#nwGo', begin); U.on(root, 'click', '#nwFast', function () { var df = W.difficulty; W = M.draft(newSeed()); W.difficulty = df; begin(); });
  /* сценарий */
  U.on(root, 'click', '[data-scn]', function (b) { W.scenario = b.dataset.scn; var s = G.byId(M.SCENARIOS, W.scenario); if (!s.lock) W.weeks = s.weeks; U.refresh(); });
  U.on(root, 'click', '[data-diff]', function (b) { W.difficulty = b.dataset.diff; U.refresh(); }); U.on(root, 'click', '[data-wk]', function (b) { W.weeks = +b.dataset.wk; U.refresh(); }); U.on(root, 'click', '[data-md]', function (b) { W.mode = b.dataset.md; U.refresh(); });
  U.on(root, 'click', '[data-home]', function (b) { W.home = b.dataset.home; U.refresh(); }); U.on(root, 'click', '#seedDice', function () { W.seed = newSeed(); U.refresh(); });
  U.on(root, 'input', '#seed', function (i) { var v = parseInt(i.value.replace(/\D/g, '').slice(0, 9), 10); if (v) W.seed = v; }); U.on(root, 'change', '#seed', function (i) { i.value = W.seed; });
  /* партия */
  U.on(root, 'input', '[data-in]', function (i) { W[i.dataset.in] = i.value; preview(root); }); U.on(root, 'click', '[data-icon]', function (b) { W.icon = b.dataset.icon; U.refresh(); }); U.on(root, 'click', '[data-color]', function (b) { W.color = b.dataset.color; U.refresh(); });
  U.on(root, 'click', '#nameDice', function () { var i = M.NAMES.findIndex(function (n) { return n[0] === W.name; }), n = M.NAMES[(i + 1) % M.NAMES.length]; W.name = n[0]; W.short = n[1]; W.slogan = n[2]; U.refresh(); });
  /* лидер */
  U.on(root, 'click', '[data-lead]', function (b) { W.leader = b.dataset.lead; U.refresh(); });
  U.on(root, 'click', '[data-bon]', function (b) { var g = b.dataset.bon, v = (W.bonus[g] || 0) + +b.dataset.d; if (v) W.bonus[g] = v; else delete W.bonus[g]; U.refresh(); });
  /* програма */
  U.on(root, 'click', '[data-tpl]', function (b) { W.template = b.dataset.tpl; W.issues = M.issues(W.template); U.refresh(); });
  U.on(root, 'input', '[data-iss]', function (i) { var k = i.dataset.iss; W.issues[k] = +i.value; W.template = ''; i.setAttribute('aria-valuetext', stance(k, W.issues[k])); U.$('#iv-' + k, root).innerHTML = stance(k, W.issues[k]); U.$('#live', root).innerHTML = live(); root.querySelectorAll('[data-tpl]').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); });
} });
function sumLine(sc) { var left = M.bonusLeft(W.bonus), d = G.byId(G.DIFFICULTIES, W.difficulty), L = G.byId(M.LEADERS, W.leader); return '<b>' + d.name + ' · ' + sc.name + '</b><span class="nw-more">' + G.pl(sc.lock || W.weeks, 'седмица', 'седмици') + '. Каса ' + G.eur((sc.money + Math.max(0, left) * M.BONUS.cash + (L.money || 0)) * d.money) + ', начален дял ' + G.pct(sc.start + (M.BONUS.free - Math.max(0, left)) * M.BONUS.share) + '.</span>'; }
function stepScenario(sc) {
  var phone = matchMedia('(max-width: 720px)').matches, nov = !M.settings().played, det = scnDetail(sc);
  return '<section class="card mb"><h3>Трудност</h3><div class="dif">' + G.DIFFICULTIES.map(function (d) { return '<button type="button" class="m-pick" id="df-' + d.id + '" data-diff="' + d.id + '" aria-pressed="' + (d.id === W.difficulty) + '"><b>' + d.name + (d.id === 'easy' && nov ? '<em class="m-rec">препоръчано</em>' : '') + '</b><small>' + d.line + '</small></button>'; }).join('') + '</div></section><h3>Сценарий</h3>' +
    '<div class="scn">' + M.SCENARIOS.filter(function (s) { return !s.gen; }).map(function (s) { var done = (M.store.get('goals') || []).indexOf(s.id) >= 0; return '<button type="button" class="scn-b" id="sc-' + s.id + '" data-scn="' + s.id + '" aria-pressed="' + (s.id === W.scenario) + '">' + I(s.icon) + '<span><b>' + s.name + (done ? ' ' + I('check') : '') + '</b><small>' + s.level + '</small></span></button>' + (phone && s.id === sc.id ? det : ''); }).join('') + '</div>' + (phone ? '' : det) + scnOpts(sc);
}
function scnDetail(sc) {
  return '<section class="card scn-d" aria-live="polite"><h2>' + I(sc.icon) + sc.name + '</h2><p>' + sc.line + '</p><div class="scn-i"><div><h4>Тръгваш с</h4><ul class="cx-list">' + sc.has.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div><div><h4>Ограничения</h4><p>' + sc.limit + '</p></div><div><h4>Цел</h4><p>' + sc.goal.text + '. Носи 100 точки в края.</p></div></div>' +
    (sc.home ? '<h4>Родният край</h4>' + seg('Родният край', W.home, M.HOMES.map(function (h) { return [h.id, h.name, h.id, 'home']; })) + '<p class="small muted mt">' + G.byId(M.HOMES, W.home).r.map(function (r) { return G.region(r).name; }).join(', ') + ': общо ' + G.pl(G.sum(G.byId(M.HOMES, W.home).r.map(function (r) { return G.region(r).seats; })), 'място', 'места') + '.</p>' : '') + '</section>';
}
function scnOpts(sc) {
  return '<div class="nw-opts"><section class="card stack"><div><h3>Дължина</h3>' + (sc.lock ? '<p class="muted">Сценарият е за ' + sc.lock + ' седмици.</p>' : seg('Дължина', W.weeks, [[12, '12 седмици', 12, 'wk'], [20, '20 седмици', 20, 'wk'], [26, '26 седмици', 26, 'wk']])) + '</div><div><h3>Истории</h3>' + seg('Истории', W.mode, [['mix', 'Смесени', 'mix', 'md'], ['real', 'По истински случаи', 'real', 'md'], ['fiction', 'Измислени', 'fiction', 'md']]) + '</div></section>' +
    '<section class="card stack"><div><h3><label for="seed">Число на играта</label></h3><div class="row nowrap"><input type="text" id="seed" inputmode="numeric" maxlength="9" value="' + W.seed + '" autocomplete="off">' + U.btn('Друго', 'id="seedDice"', { icon: 'dices' }) + '</div><p class="small muted mt">Със същото число и същите избори играта тръгва еднакво. Удобно за състезание с приятели.</p></div></section></div>';
}
function badge(big) { return '<div class="m-pv" id="pv"><i style="background:' + W.color + '">' + I(W.icon) + '</i><div><strong>' + e(W.name || 'Без име') + '</strong><span>' + e(W.short || '') + (W.slogan ? ', „' + e(W.slogan) + '“' : '') + '</span></div></div>'; }
function preview(root) { var p = U.$('#pv', root); if (p) p.outerHTML = badge(); }
function stepParty() {
  function inp(k, l, max, ph) { return '<div><label for="in-' + k + '">' + l + '</label><input type="text" id="in-' + k + '" data-in="' + k + '" maxlength="' + max + '" value="' + e(W[k] || '') + '" placeholder="' + (ph || '') + '" autocomplete="off"></div>'; }
  return '<div class="m-two"><section class="card stack">' + badge() + inp('name', 'Име на партията', 34) + '<div class="m-two-in">' + inp('short', 'Кратко име', 5) + inp('slogan', 'Слоган', 60) + '</div>' + U.btn('Друго предложение', 'id="nameDice"', { icon: 'dices' }) + '<p class="small muted">Избери измислено име. То ще стои в бюлетината, в новините и в крайната равносметка.</p></section>' +
    '<section class="card stack"><div><h3>Знак</h3><div class="m-ics">' + M.ICONS.map(function (n, i) { return '<button type="button" id="ic-' + n + '" data-icon="' + n + '" aria-label="Знак ' + (i + 1) + '" aria-pressed="' + (n === W.icon) + '">' + I(n) + '</button>'; }).join('') + '</div></div><div><h3>Цвят</h3><div class="m-ics">' + M.COLORS.map(function (x) { return '<button type="button" class="m-col" id="cl-' + x[0].slice(1) + '" data-color="' + x[0] + '" aria-label="' + x[1] + '" aria-pressed="' + (x[0] === W.color) + '"><i style="background:' + x[0] + '"></i></button>'; }).join('') + '</div></div></section></div>';
}
function stepLeader(sc) {
  var left = M.bonusLeft(W.bonus);
  return '<section class="card stack"><div class="m-two-in"><div><label for="in-leaderName">Име на лидера</label><input type="text" id="in-leaderName" data-in="leaderName" maxlength="32" value="' + e(W.leaderName || '') + '" placeholder="Измислено име" autocomplete="off"></div></div><div class="lds">' + M.LEADERS.map(function (l) { return '<button type="button" class="m-pick" id="ld-' + l.id + '" data-lead="' + l.id + '" aria-pressed="' + (l.id === W.leader) + '"><b>' + I(l.icon) + ' ' + l.name + '</b><small>' + l.line + '</small><span class="up">' + l.plus + '</span><span class="down">' + l.minus + '</span></button>'; }).join('') + '</div></section>' +
    '<section class="card mt2"><h3>Корени: кой те познава още преди старта</h3><p>Имаш ' + M.BONUS.free + ' точки. Плюсът струва, минусът връща. Всяка похарчена точка вдига началния дял ' + G.s(G.pct(M.BONUS.share, 2).replace('%', '')) + ' процентни пункта, всяка спестена носи ' + G.eur(M.BONUS.cash) + ' по коефициента на трудността.</p><p><b class="' + (left ? 'up' : '') + '">' + (left === 1 ? 'Остава ' : 'Остават ') + G.pl(left, 'точка', 'точки') + '</b></p><ul class="m-bons">' + G.GROUPS.map(function (g) {
      var v = W.bonus[g.id] || 0, pr = M.BONUS.price[g.id], base = (sc.bonus || {})[g.id] || 0, noUp = v >= M.BONUS.max || left < pr, noDn = v <= M.BONUS.min;
      return '<li>' + I(g.icon) + '<div><b>' + g.name + '</b><small>цена ' + pr + (base ? ', от сценария ' + G.sign(base) : '') + '</small></div><button type="button" class="icon-btn" id="bm-' + g.id + '" data-bon="' + g.id + '" data-d="-1" aria-label="По-малко: ' + g.name + '"' + (noDn ? ' disabled' : '') + '>' + I('minus') + '</button><b class="num ' + (v > 0 ? 'up' : v < 0 ? 'down' : '') + '">' + G.sign(v) + '</b><button type="button" class="icon-btn" id="bp-' + g.id + '" data-bon="' + g.id + '" data-d="1" aria-label="Повече: ' + g.name + '"' + (noUp ? ' disabled' : '') + '>' + I('plus') + '</button></li>'; }).join('') + '</ul></section>';
}
function stance(k, v) { var i = G.byId(G.ISSUES, k); return v === 0 ? 'по средата' : (Math.abs(v) === 2 ? 'твърдо: ' : 'по-скоро: ') + (v < 0 ? i.lo : i.hi); }
function compass(pos) {
  function X(v) { return 150 + v * 6.2; } function Y(v) { return 132 - v * 5.6; }
  return '<svg class="cmp" viewBox="0 0 300 264" role="img" aria-label="Компас: икономика ' + G.sign(pos[0]) + ', свободи ' + G.sign(pos[1]) + '"><rect x="26" y="20" width="248" height="224" rx="10" class="c-bg"/><path d="M150 20v224M26 132h248" class="c-ax"/><text x="150" y="14" text-anchor="middle">лични свободи</text><text x="150" y="259" text-anchor="middle">ред</text><text x="32" y="127">държава</text><text x="268" y="127" text-anchor="end">пазар</text>' +
    G.RIVALS.map(function (r) { var x = X(r.pos[0]), y = Y(r.pos[1]); return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + r.color + '"/><text x="' + (x + (x > 230 ? -11 : 11)) + '" y="' + (y + 4.5) + '"' + (x > 230 ? ' text-anchor="end"' : '') + '>' + r.short + '</text>'; }).join('') + '<circle cx="' + X(pos[0]) + '" cy="' + Y(pos[1]) + '" r="12" fill="' + W.color + '" class="c-me"/></svg>';
}
var RF = null; function rv(g) { if (!RF) RF = G.RIVALS.map(function (r) { var o = {}; G.ISSUE_IDS.forEach(function (i, k) { o[i] = r.issues[k]; }); return M.fit(o); }); return Math.max.apply(null, RF.map(function (x) { return x[g]; })); }
function live() { var p = M.compass(W.issues), f = M.fit(W.issues); return '<h3>Къде си на компаса</h3>' + compass(p) + '<h3 class="mt2">Колко се харесва програмата</h3><ul class="m-fit">' + G.GROUPS.map(function (g) { var v = f[g.id]; return '<li><span>' + I(g.icon) + g.name + '</span><i><u class="' + (v < 0 ? 'neg' : '') + '" style="width:' + Math.min(50, Math.abs(v) / 2) + '%"></u><s style="left:' + (50 + rv(g.id) / 2) + '%"></s></i><b class="num ' + (v > 0 ? 'up' : v < 0 ? 'down' : '') + '">' + G.sign(v) + '</b></li>'; }).join('') + '</ul><p class="small muted">От −100 до +100. Чертичката е най-добрата програма сред съперниците за същата група. Широката програма се харесва на много хора по малко, острата печели една група силно.</p>'; }
function stepProgram() {
  return '<div class="tpls">' + M.TEMPLATES.map(function (t) { return '<button type="button" class="m-pick" id="tp-' + t.id + '" data-tpl="' + t.id + '" aria-pressed="' + (t.id === W.template) + '"><b>' + t.name + '</b><small>' + t.line + '</small></button>'; }).join('') + '</div><div class="m-two prog"><section class="card iss">' +
    G.ISSUES.map(function (i) { var v = W.issues[i.id]; return '<div class="m-is"><label for="is-' + i.id + '">' + I(i.icon) + i.name + '</label><output id="iv-' + i.id + '" for="is-' + i.id + '">' + stance(i.id, v) + '</output><input type="range" id="is-' + i.id + '" data-iss="' + i.id + '" min="-2" max="2" step="1" value="' + v + '" aria-valuetext="' + stance(i.id, v) + '"><div class="m-ends"><span>' + i.lo + '</span><span>' + i.hi + '</span></div></div>'; }).join('') + '</section><aside class="card" id="live">' + live() + '</aside></div>';
}

/* ================= Записи ================= */
function copy(text, ok) {
  function fall() { U.modal({ title: 'Копирай текста', icon: 'copy', body: '<p>Маркирай всичко и копирай.</p><textarea id="cpText" readonly rows="6"></textarea>', after: function (d) { var t = U.$('#cpText', d); t.value = text; t.focus(); t.select(); } }); }
  try { navigator.clipboard.writeText(text).then(function () { U.toast(ok || 'Копирано.', '', 'copy'); }, fall); } catch (x) { fall(); }
}
function saves() {
  var S = U.S, inGame = S.phase !== 'start', iron = inGame && !M.canSlot(S);
  function row(k, name) { var p = M.read(k), i = k === 'auto' ? 0 : +k.slice(4), sc = p && G.byId(M.SCENARIOS, p.sc), ic = p && /^[a-z0-9-]+$/.test(p.icon) ? p.icon : 'folder', co = p && /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : '';
    return '<li>' + (p ? '<i class="sv-i" style="background:' + co + '">' + I(ic) + '</i>' : '<i class="sv-i none">' + I('folder') + '</i>') + '<div><b>' + (p ? e(p.label || p.party) : name) + '</b><small>' + (p ? (p.label ? e(p.party) + ', ' : '') + stage(p) + (p.cycle > 1 ? ', цикъл ' + p.cycle : '') + (sc ? ', „' + sc.name + '“' : '') + '<br>' + (i ? '' : k === 'prev' ? 'предишна игра, ' : 'автоматичен, ') + when(p.t) : 'празно') + '</small></div><span class="sv-b">' +
      (i && inGame && !iron ? '<button class="btn" data-sv="' + i + '">' + I('save') + '<span>Запиши</span></button>' : '') + (p ? '<button class="btn" data-ld="' + k + '">' + I('play') + '<span>Зареди</span></button><button class="icon-btn" data-rm="' + k + '" aria-label="Изтрий: ' + e(p.label || p.party) + '">' + I('x') + '</button>' : '') + '</span></li>'; }
  function body() { var h = ''; for (var i = 1; i <= M.SLOTS; i++) h += row('slot' + i, 'Място ' + i); return (iron ? '<p>На „Стоманен щаб“ има само автоматичен запис. Решенията остават.</p>' : '') + (M.lastSave === 'mem' ? '<p class="down">Браузърът не пази данни. Записите ще изчезнат при затваряне, затова изнеси играта като текст.</p>' : '') + '<ul class="svs">' + row('auto', 'Автоматичен запис') + (M.read('prev') ? row('prev', 'Предишна игра') : '') + h + '</ul><h3 class="mt2">Пренасяне на друго устройство</h3>' + (inGame && !iron ? U.btn('Копирай играта като текст', 'id="svExp"', { icon: 'copy' }) : '') + '<label for="svImp" class="mt lb">Постави текст от друга игра</label><textarea id="svImp" rows="3" spellcheck="false" placeholder="240.1…"></textarea><p id="svErr" class="down" role="alert"></p>' + U.btn('Зареди от текста', 'id="svIn"', { icon: 'upload' }); }
  var m = U.modal({ title: 'Записи', icon: 'folder', cls: 'mt-saves', body: body(), after: function (d) {
    var b = U.$('.modal-body', d), re = function () { b.innerHTML = body(); };
    U.on(d, 'click', '[data-sv]', function (x) { var i = +x.dataset.sv, old = M.read('slot' + i); U.modal({ title: 'Запис на място ' + i, icon: 'save', body: (old ? '<p>Старият запис „' + e(old.label || old.party) + '“ ще се замени.</p>' : '') + '<label for="svName">Име на записа</label><input type="text" id="svName" maxlength="40" value="' + e(S.parties.me.short + ', ' + stage(S)) + '">', actions: [{ label: 'Отказ', cls: 'ghost' }, { label: 'Запиши', cls: 'primary', icon: 'save', fn: function (n) { var r = M.saveSlot(S, i, U.$('#svName', n).value); U.toast(r === true ? 'Записано на място ' + i + '.' : r ? 'Паметта на браузъра е пълна или забранена. Записът е само докато страницата е отворена.' : 'Записът не стана.', r === true ? '' : 'down', 'save'); re(); } }] }); });
    U.on(d, 'click', '[data-ld]', function (x) { var go = function () { var r = x.dataset.ld === 'prev' ? M.loadPrev() : M.load(x.dataset.ld); if (r.error) return U.toast(r.error, 'down'); U.start(r.S); }; if (inGame && S.phase !== 'over' && x.dataset.ld !== 'auto') U.confirm('Зареждане', 'Сегашната игра ще се замени. Ако още ти трябва, първо я запиши.', 'Зареди', go); else go(); });
    U.on(d, 'click', '[data-rm]', function (x) { U.confirm('Изтриване', 'Записът ще изчезне завинаги.', 'Изтрий', function () { M.drop(x.dataset.rm); re(); if (!inGame) U.refresh(); }, 'danger'); });
    U.on(d, 'click', '#svExp', function () { copy(M.exportText(S), 'Играта е копирана. Постави я в бележка или писмо до себе си.'); });
    U.on(d, 'click', '#svIn', function () { var r = M.importText(U.$('#svImp', d).value); if (r.error) { U.$('#svErr', d).textContent = r.error; return; } var go = function () { U.start(r.S); U.toast('Играта е заредена.', '', 'check'); }; if (inGame && S.phase !== 'over') U.confirm('Зареждане', 'Сегашната игра ще се замени.', 'Зареди', go); else go(); });
  } });
  return m;
}

/* ================= Меню, настройки, помощ ================= */
U.menu = function () {
  var S = U.S, inGame = S.phase !== 'start', m, list = [];
  function add(id, icon, label, fn) { list.push({ id: id, icon: icon, label: label, fn: fn }); }
  if (inGame) { add('c', 'play', 'Продължи', function () {}); }
  add('s', 'folder', inGame ? 'Запис и зареждане' : 'Записи', saves); add('t', 'settings', 'Настройки', settings); add('k', 'keyboard', 'Клавиши', keys); add('h', 'circle-help', 'Как се играе', howto); if (!inGame || M.scenario(S).cls) add('w', 'clipboard-list', 'Лист за учителя', function () { openCodex('teacher'); });
  add('p', 'target', 'Стратегии за напреднали', function () { openCodex('openings'); }); add('x', 'library', 'Енциклопедия', function () { openCodex(); }); add('a', 'award', 'Постижения', achievements);
  if (inGame && S.phase !== 'over') add('e', 'flag', 'Приключи играта', function () { U.confirm('Край на играта', 'Партията спира тук и виждаш равносметката. Няма връщане.', 'Приключи', function () { G.Engine.setPhase(S, 'over'); U.start(S); }, 'danger'); });
  if (inGame) add('n', 'home', 'Начален екран', function () { G.save(S); home(); });
  var info = ''; if (inGame) { var sc = M.scenario(S); info = '<div class="mn-i"><p>' + U.party(S, 'me') + '</p><p class="small muted">Сценарий „' + sc.name + '“, ниво „' + G.Engine.diff(S).name + '“, число ' + S.seed + '.</p><p class="small"><b>Цел:</b> ' + sc.goal.text + '.</p></div>'; }
  m = U.modal({ title: 'Меню', icon: 'menu', cls: 'mt-menu', body: info + '<ul class="m-mn">' + list.map(function (x, i) { return '<li>' + U.btn(x.label, 'data-mn="' + i + '"', { icon: x.icon, cls: x.id === 'c' ? 'primary' : '' }) + '</li>'; }).join('') + '</ul>', after: function (d) { U.on(d, 'click', '[data-mn]', function (b) { m.close(); list[+b.dataset.mn].fn(); }); } });
};
function settings() {
  var s = M.settings();
  function chk(id, l, on, sub) { return '<label class="m-sw" for="' + id + '"><input type="checkbox" id="' + id + '"' + (on ? ' checked' : '') + '><span>' + l + (sub ? '<small>' + sub + '</small>' : '') + '</span></label>'; }
  U.modal({ title: 'Настройки', icon: 'settings', body: '<div class="stack">' + chk('seSnd', 'Звук', s.sound) + '<div><label for="seVol">Сила на звука</label><input type="range" id="seVol" min="0" max="100" step="5" value="' + Math.round(s.vol * 100) + '"></div>' + chk('seMot', 'Намалено движение', s.motion, 'Без плъзгания и анимации.') + chk('seFx', 'Скрий ефектите до избора', M.hideFx(U.S), 'В ситуациите виждаш само текста и цената. Кой печели и кой губи, разбираш след решението.') + chk('seHint', 'Подсказки в първите седмици', s.hints) + '<div><h4>Размер на текста</h4><div class="m-seg" role="group" aria-label="Размер на текста">' + [[100, 'Нормален'], [110, 'По-голям'], [120, 'Голям'], [150, 'Най-голям']].map(function (x) { return '<button type="button" data-tx="' + x[0] + '" aria-pressed="' + (s.text === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div></div>' + U.btn('Покажи подсказките отначало', 'id="seRe"', { icon: 'refresh-cw', cls: 'ghost' }) + '</div>', actions: [{ label: 'Готово', cls: 'primary' }], after: function (d) {
    U.on(d, 'change', '#seSnd', function (i) { M.setting('sound', i.checked); G.sound('good'); }); U.on(d, 'change', '#seVol', function (i) { M.setting('vol', +i.value / 100); G.sound('good'); }); U.on(d, 'change', '#seMot', function (i) { M.setting('motion', i.checked); apply(); });
    U.on(d, 'change', '#seFx', function (i) { M.setHide(U.S, i.checked); if (U.S.phase !== 'start') G.save(U.S); }); U.on(d, 'change', '#seHint', function (i) { M.setting('hints', i.checked); if (!i.checked) closeHint(); }); U.on(d, 'click', '[data-tx]', function (b) { M.setting('text', +b.dataset.tx); apply(); d.querySelectorAll('[data-tx]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); });
    U.on(d, 'click', '#seRe', function () { M.setting('seen', []); M.setting('hints', true); U.$('#seHint', d).checked = true; U.toast('Подсказките ще се появят в първите три седмици на кампанията.'); }); }, onClose: function () { if (U.S.phase === 'campaign' && !U.sceneOpen) hint(); } });
}
function keys() { var a = [['Shift + 1 … 9', 'екраните по реда в менюто'], ['M', 'меню на играта'], ['?', 'клавиши и помощ'], ['Enter', 'основният бутон на отворения прозорец'], ['Esc', 'затваря прозореца'], ['Tab', 'следващ бутон'], ['1 … 9', 'отговорите в ситуациите и действията в щаба'], ['E', 'край на седмицата в щаба']]; U.modal({ title: 'Клавиши', icon: 'keyboard', body: '<table class="ks"><tbody>' + a.map(function (x) { return '<tr><td><kbd>' + x[0] + '</kbd></td><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>', actions: [{ label: 'Как се играе', icon: 'circle-help', fn: function () { setTimeout(howto); } }, { label: 'Готово', cls: 'primary' }] }); }
function howto() { var S = U.S; U.modal({ title: 'Как се играе', icon: 'circle-help', cls: 'wide', body: '<div class="m-how">' + G.HOWTO.map(function (h) { return '<div>' + I(h[0]) + '<h3>' + h[1] + '</h3><p>' + h[2] + '</p></div>'; }).join('') + '</div>', actions: [{ label: 'Първите пет минути', icon: 'sprout', fn: function () { setTimeout(function () { first(S.phase === 'start' ? { scenario: 'classic', phase: 'start' } : S); }); } }, { label: 'Готово', cls: 'primary' }] }); }
function achievements() {
  var L = M.achieved(), n = Object.keys(L).length;
  U.modal({ title: 'Постижения', icon: 'award', cls: 'wide', body: '<p>Отключени: <b>' + n + '</b> от ' + M.ACH.length + '. Пазят се отделно от записите.</p>' + U.bar(100 * n / M.ACH.length, { label: 'Отключени постижения', color: 'var(--accent)' }) + '<ul class="ach">' + M.ACH.slice().sort(function (a, b) { return (L[b.id] ? 1 : 0) - (L[a.id] ? 1 : 0); }).map(function (a) { var on = L[a.id], h = a.hid && !on; return '<li class="' + (on ? 'on' : '') + '">' + I(h ? 'lock' : a.icon) + '<div><b>' + (h ? 'Скрито' : a.name) + '</b><small>' + (h ? 'Ще разбереш, когато стане.' : a.d) + (on ? '<br>Отключено: ' + when(on).split(',')[0] : '') + '</small></div></li>'; }).join('') + '</ul>' });
}
M.onAchieve = function (a) { U.toast('Постижение: <b>' + a.name + '</b>. ' + a.d, '', a.icon); G.sound('achieve'); };

/* ================= Обучение ================= */
var HINTS = [
  { id: 'week', w: 1, sel: '.res li:first-child', t: 'Това е времето ти', x: 'Пет единици на седмица. Неизползваното не се пренася. До него са парите, силите и доверието: посочи ги за обяснение.' },
  { id: 'act', w: 1, scr: 'hq', sel: '[data-act],.act,.acts button', t: 'Действията', x: 'Всяко показва цена и очакван ефект, преди да го направиш. За първата седмица добро начало са две структури и една среща.', cx: 'Всяко показва цена и очакван ефект, преди да го направиш. В режима за час са само осем.' },
  { id: 'map', w: 1, sel: '[data-go="map"]', t: 'Картата', x: 'Избери район и виж кой живее там. Започни с няколко района, не с всички.' },
  { id: 'end', w: 1, sel: '#endBtn', ap: 1, t: 'Край на седмицата', x: 'Времето почти свърши. Натисни „Край на седмицата“: идват приходите, съперниците правят своите ходове и може да се случи нещо.' },
  { id: 'poll', w: 2, sel: '.res li:nth-child(7)', t: 'Проучването не е истината', x: 'Всяко число има грешка. Гледай посоката в няколко проучвания.' },
  { id: 'res', w: 2, sel: '[data-go="resources"]', t: 'Ресурсите', x: 'Тук наемаш служители и им даваш маршрут, часове и бюджет. Човек без задача пак получава заплата.' },
  { id: 'people', w: 2, sel: '[data-go="people"],[data-go="party"]', t: 'Хората', x: 'Опитът се превръща в умения, а екипът работи всяка седмица. Наетите рано се изплащат.' },
  { id: 'program', w: 2, sel: '[data-go="program"]', t: 'Програмата', x: 'Позициите тежат във всяка група. Промяна по средата на кампанията помага на едни и струва доверие при други.' },
  { id: 'media', w: 2, sel: '[data-go="media"]', t: 'Медиите', x: 'Тук са проучванията и рекламата. Рекламата е бърза, но се топи и вдига разходите към законовия таван.' },
  { id: 'rivals', w: 3, sel: '[data-go="rivals"]', t: 'Съперниците', x: 'Виж кой се бори за същите хора. С някого от тях може да управляваш след вота.' },
  { id: 'codex', w: 3, sel: '[data-go="codex"]', t: 'Числата зад играта', x: 'В енциклопедията са всички формули и изборните правила. Има и търсене.' },
  { id: 'menu', w: 3, sel: '#brandBtn', t: 'Менюто е тук', x: 'Записи, настройки и клавиши. Играта се записва сама след всяко действие. Оттук нататък си знаеш работата.' }
], hn = null;
function closeHint() { if (hn) hn.remove(); hn = null; document.querySelectorAll('.hint-on').forEach(function (n) { n.classList.remove('hint-on'); }); }
function vis(n) { return n && n.offsetParent !== null || n && n.getClientRects().length; }
function hint() {
  var S = U.S, s = M.settings(); closeHint(); if (!s.hints || S.phase !== 'campaign' || U.cur !== 'hq' || S.cycle > 1 || S.week > 3 || S.queue.length || U.sceneOpen || document.querySelector('.modal')) return;
  var cl = M.scenario(S).cls, h = HINTS.filter(function (x) { return s.seen.indexOf(x.id) < 0 && x.w <= S.week && (!x.scr || x.scr === U.cur) && (x.ap === undefined || S.ap <= x.ap) && vis(document.querySelector(x.sel)); })[0]; if (!h) return;
  hn = document.createElement('div'); hn.className = 'hint'; hn.setAttribute('role', 'status'); hn.innerHTML = I('lightbulb') + '<p><b>' + h.t + '.</b> ' + (cl && h.cx || h.x) + '</p><div class="row"><button type="button" class="btn primary" data-h="ok">Ясно</button><button type="button" class="btn ghost" data-h="off">Спри подсказките</button></div>';
  hn.addEventListener('click', function (ev) { var b = ev.target.closest('[data-h]'); if (!b) return; if (b.dataset.h === 'off') { M.setting('hints', false); closeHint(); U.toast('Подсказките са спрени. Можеш да ги върнеш от настройките.'); } else { M.setting('seen', s.seen.concat(h.id)); hint(); } });
  var box = U.$('#main'); if (!box) return closeHint(); box.insertBefore(hn, box.firstChild); document.querySelector(h.sel).classList.add('hint-on');
}
G.on('ui', function (S) { closeHint(); if (S.phase === 'start') return; M.check(S); hint(); endClass(S); }, 90);

/* ================= Енциклопедия ================= */
var cx = { id: 'vote', q: '', open: {} };
function openCodex(id) { if (id) cx.id = id; cx.q = ''; if (U.sceneOpen) return codexModal(); U.go(U.S.phase === 'start' ? 'codex0' : 'codex'); if (id) { var a = U.$('.cx-a'); if (a && innerWidth < 861) a.scrollIntoView(); } }
function cxHtml(a) { return typeof a.html === 'function' ? a.html() : a.html; }
function find(q) { q = q.trim().toLowerCase(); if (!q) return G.CODEX; return G.CODEX.filter(function (a) { return (a.name + ' ' + a.tags + ' ' + cxHtml(a).replace(/<[^>]*>/g, ' ')).toLowerCase().indexOf(q) >= 0; }); }
function cxList() { var L = find(cx.q); return L.length ? G.CODEX_CATS.map(function (k) { var a = L.filter(function (x) { return x.cat === k.id; }); return a.length ? '<h3>' + I(k.icon) + k.name + '</h3><ul>' + a.map(function (x) { return '<li><button type="button" id="cx-' + x.id + '" data-cx="' + x.id + '"' + (x.id === cx.id ? ' aria-current="true"' : '') + '>' + x.name + '</button></li>'; }).join('') + '</ul>' : ''; }).join('') : U.empty('search', 'Няма статия с „' + e(cx.q) + '“. Опитай с по-кратка дума.'); }
function cxArt() { var a = G.byId(G.CODEX, cx.id) || G.CODEX[0], i = G.CODEX.indexOf(a), n = G.CODEX[i + 1]; cx.open[a.id] = 1; if (Object.keys(cx.open).length >= 12) M.achieve('reader'); return '<h2>' + I(a.icon) + a.name + '</h2>' + cxHtml(a) + cxLaw(a) + (n ? '<p class="mt2">' + U.btn(n.name, 'data-cx="' + n.id + '"', { icon: 'arrow-right', cls: 'ghost' }) + '</p>' : ''); }
function codex(root) {
  root.innerHTML = '<div class="nw-top"><h1>Енциклопедия</h1>' + (U.S.phase === 'start' ? U.btn('Начало', 'id="cxHome"', { icon: 'chevron-left', cls: 'ghost' }) : '') + '</div><div class="cx"><div class="cx-l"><label for="cxQ" class="vh">Търсене</label><input type="text" id="cxQ" placeholder="Търси: праг, митинг, остатък…" value="' + e(cx.q) + '" autocomplete="off"><div id="cxL">' + cxList() + '</div></div><article class="card cx-a" tabindex="-1">' + cxArt() + '</article></div>';
  U.on(root, 'input', '#cxQ', function (i) { cx.q = i.value; U.$('#cxL', root).innerHTML = cxList(); });
  U.on(root, 'click', '#cxHome', function () { U.go('home'); });
  U.on(root, 'click', '[data-cx]', function (b) { cx.id = b.dataset.cx; var a = U.$('.cx-a', root); a.innerHTML = cxArt(); U.$('#cxL', root).innerHTML = cxList(); a.focus({ preventScroll: true }); a.scrollIntoView({ block: innerWidth < 861 ? 'start' : 'nearest' }); });
}
function cxLaw(a) { return a.cat === 'law' ? '<p class="small muted">Актуално към ' + G.CODEX_DATE + ' Преди истински вот провери правилата на сайта на ЦИК.</p>' : ''; }
function codexModal() { U.modal({ title: 'Енциклопедия', icon: 'library', cls: 'wide', body: '<div class="cx-m"></div>', after: function (d) { codex(U.$('.cx-m', d)); } }); }
U.screen({ id: 'codex', name: 'Енциклопедия', icon: 'library', order: 80, phases: ['campaign', 'election', 'coalition', 'government', 'over'], render: codex });
U.screen({ id: 'codex0', name: 'Енциклопедия', icon: 'library', order: 81, phases: ['start'], hidden: true, render: codex });
U.openCodex = openCodex;
/* Всеки бутон с data-cdx="id" отваря статията, без да губиш екрана */
document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-cdx]'); if (!b) return; ev.preventDefault(); var a = G.byId(G.CODEX, b.dataset.cdx); if (a) U.modal({ title: a.name, icon: a.icon, cls: 'wide', body: '<div class="cx-a">' + cxHtml(a) + cxLaw(a) + '</div>' }); if (b.dataset.at) U.$$('.modal h3').forEach(function (h) { if (h.textContent === b.dataset.at) h.scrollIntoView({ block: 'start' }); }); });

/* ================= Край ================= */
function chart(box, S) {
  var H = S.hist || []; if (H.length < 2) { box.innerHTML = '<p class="muted">Няма достатъчно седмици за графика.</p>'; return; }
  var w = Math.max(300, box.clientWidth), h = w < 560 ? 260 : 320, L = 38, Rr = 52, T = 12, B = 30, last = H[H.length - 1].s, ids = S.order.filter(function (p) { return p !== 'oth' && last[p] !== undefined; }), max = 10; H.forEach(function (x) { ids.forEach(function (p) { max = Math.max(max, x.s[p] || 0); }); }); max = Math.ceil(max / 5) * 5;
  var X = function (i) { return L + (w - L - Rr) * i / (H.length - 1); }, Y = function (v) { return T + (h - T - B) * (1 - v / max); }, o = '', i, stp = max > 25 ? 10 : 5;
  for (i = 0; i <= max; i += stp) o += '<path class="c-ax" d="M' + L + ' ' + Y(i) + 'H' + (w - Rr) + '"/><text x="' + (L - 6) + '" y="' + (Y(i) + 4) + '" text-anchor="end">' + i + '%</text>';
  o += '<path class="thr" d="M' + L + ' ' + Y(4) + 'H' + (w - Rr) + '"/>';
  var every = Math.max(1, Math.ceil(H.length / (w < 560 ? 5 : 10))); H.forEach(function (x, k) { if (k % every === 0) o += '<text x="' + X(k) + '" y="' + (h - 8) + '" text-anchor="middle">' + (k ? x.w : 'старт') + '</text>'; if (k && x.c !== H[k - 1].c) o += '<path class="cyc" d="M' + X(k) + ' ' + T + 'V' + (h - B) + '"/>'; });
  ids.slice().reverse().forEach(function (p) { o += '<polyline class="' + (p === 'me' ? 'me' : '') + '" style="stroke:' + S.parties[p].color + '" points="' + H.map(function (x, k) { return X(k).toFixed(1) + ',' + Y(x.s[p] || 0).toFixed(1); }).join(' ') + '"/>'; });
  if (S.cycle === 1) (S.polls || []).forEach(function (p) { if (!p.s || typeof p.s.me !== 'number') return; var k = -1; H.forEach(function (x, j) { if (x.w === p.w && x.c === 1) k = j; }); if (k >= 0) o += '<circle class="pl" cx="' + X(k) + '" cy="' + Y(Math.min(max, p.s.me)) + '" r="4"/>'; });
  var lab = ids.map(function (p) { return { p: p, y: Y(last[p]) }; }).sort(function (a, b) { return a.y - b.y; }); for (i = 1; i < lab.length; i++) if (lab[i].y - lab[i - 1].y < 15) lab[i].y = lab[i - 1].y + 15; var ov = lab[lab.length - 1].y - (h - B); if (ov > 0) { lab[lab.length - 1].y -= ov; for (i = lab.length - 2; i >= 0; i--) if (lab[i + 1].y - lab[i].y < 15) lab[i].y = lab[i + 1].y - 15; }
  lab.forEach(function (l) { o += '<rect x="' + (w - Rr + 6) + '" y="' + (l.y - 4) + '" width="8" height="8" rx="2" fill="' + S.parties[l.p].color + '"/><text class="' + (l.p === 'me' ? 'me' : '') + '" x="' + (w - Rr + 18) + '" y="' + (l.y + 4.500) + '">' + e(S.parties[l.p].short) + '</text>'; });
  var bw = (w - L - Rr) / (H.length - 1); H.forEach(function (x, k) { var tip = '<b>' + (k ? 'След седмица ' + (x.w > 1 ? x.w - 1 : 'последна') : 'Старт') + '</b><br>' + ids.slice().sort(function (a, b) { return x.s[b] - x.s[a]; }).map(function (p) { return e(S.parties[p].name) + ' ' + G.pct(x.s[p] || 0); }).join('<br>'); o += '<rect class="hit" x="' + (X(k) - bw / 2) + '" y="' + T + '" width="' + bw + '" height="' + (h - T - B) + '" data-tip="' + e(tip) + '"/>'; });
  box.innerHTML = '<svg viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="Истинските дялове на партиите по седмици. Партията ти: от ' + G.pct(H[0].s.me) + ' до ' + G.pct(last.me) + '.">' + o + '</svg>';
}
function shareText(S, sc) { var b = sc.best; return '„' + S.parties.me.name + '“ в „240: играта на властта“\n' + (b ? G.pct(b.share) + ' от гласовете, ' + G.pl(b.seats, 'място', 'места') + ', ' + b.rank + '. място' : 'Без изборен резултат') + '\n' + G.num(sc.total) + ' точки, ранг „' + sc.rank + '“\nСценарий „' + M.scenario(S).name + '“, ниво „' + G.Engine.diff(S).name + '“, число ' + S.seed + (sc.goal ? '\nЦелта е изпълнена.' : ''); }
U.screen({ id: 'over', name: 'Равносметка', icon: 'trophy', order: 1, phases: ['over'], render: function (root, S) {
  var fresh = !(S.m.meta && S.m.meta.done), sc = M.finish(S), m = S.m.meta, d = m.done, R = M.records(), place = R.findIndex(function (r) { return r.total === d.total && r.seed === S.seed; }), sc0 = M.scenario(S), cf = (m.cf || []).filter(function (x) { return x.d >= .05; }).slice(0, 4), b = sc.best;
  root.innerHTML = '<section class="ov-h"><div class="ov-p" style="--c:' + S.parties.me.color + '"><i>' + I(S.parties.me.icon) + '</i></div><div><h1>' + sc.rank + '</h1><p>' + sc.line + '</p><p><b>' + e(S.parties.me.name) + '</b>' + (b ? ': ' + G.pct(b.share) + ', ' + G.pl(b.seats, 'място', 'места') + ', ' + b.rank + '. място.' : ' не стигна до изборния ден.') + '</p></div><div class="ov-n"><strong>' + G.num(sc.total) + '</strong><span>' + (Math.round(sc.total) === 1 ? 'точка' : 'точки') + '</span><small>' + (sc0.gen ? 'Готовите кампании не влизат в рекордите.' : d.record ? (d.prev ? 'Нов личен рекорд. Преди: ' + G.num(d.prev) + '.' : 'Първи записан резултат.') : 'Личен рекорд: ' + G.num((R[0] || { total: 0 }).total) + (place >= 0 ? '. Тази игра е ' + (place + 1) + '-а по ред.' : '.')) + '</small></div></section>' +
    '<div class="row ov-b">' + (sc0.cls ? U.btn('Въпроси за обсъждане', 'id="ovAsk" data-cdx="teacher" data-at="Въпроси за обсъждане"', { icon: 'messages-square' }) : '') + (m.draft ? U.btn('Играй пак със същото число', 'id="ovSame"', { icon: 'refresh-cw', cls: 'primary' }) : '') + U.btn('Нова игра', 'id="ovNew"', { icon: 'plus' }) + U.btn('Копирай резултата', 'id="ovShare"', { icon: 'copy' }) + U.btn('Постижения', 'id="ovAch"', { icon: 'award', cls: 'ghost' }) + U.btn('Начален екран', 'id="ovHome"', { icon: 'home', cls: 'ghost' }) + '</div>' +
    '<div class="ov-g"><section class="card"><h2>Точките</h2><ul class="ov-c">' + sc.cats.map(function (c) { return '<li><div class="row nowrap">' + I(c.icon) + '<b class="grow">' + c.name + '</b><span class="small muted">тежест ' + Math.round(c.w * 100) + '%</span><b class="num">' + c.v + '</b></div>' + U.bar(c.v, { label: c.name, color: 'var(--accent)' }) + '<p class="small muted">' + c.why.join(' ') + '</p></li>'; }).join('') + '</ul><p class="small">' + G.num(sc.base) + ' точки × ' + String(sc.coef).replace('.', ',') + ' за трудността' + (sc.goal ? ' + 100 за целта' : '') + ' = <b>' + G.num(sc.total) + '</b>.</p><p>' + I(sc.goal ? 'check' : 'x') + ' Цел на сценария: ' + sc.goalText + '. <b class="' + (sc.goal ? 'up' : 'down') + '">' + (sc.goal ? 'Изпълнена.' : 'Неизпълнена.') + '</b></p></section>' +
    '<section class="card"><h2>Какво би променило играта</h2>' + (cf.length ? '<p>Същият изборен ден, с едно различно нещо:</p><ul class="m-cf">' + cf.map(function (x) { return '<li><span>' + e(x.text) + '</span><b class="up num">+' + G.pct(x.d, x.d < 1 ? 2 : 1).replace('%', '') + NB + 'п.п.</b>' + (x.cost ? '<small>' + e(x.cost) + '</small>' : '') + '</li>'; }).join('') + '</ul><p class="small muted">Сметнато е с истинския модел. Ефектите не се събират точно. Числото мери само гласове, а не дали решението е добро за страната.</p>' : '<p class="muted">Без изборен ден няма какво да се преизчисли.</p>') + '<p>' + advice(S, sc) + '</p></section></div>' +
    '<section class="card mt2"><h2>Кампанията, както беше наистина</h2><p>Линиите са истинските дялове, скрити досега. ' + (S.cycle === 1 && (S.polls || []).length ? 'Кръгчетата са проучванията, които виждаше за своята партия. ' : '') + 'Пунктирът е прагът от 4%.</p><div class="ov-ch"></div></section>' +
    (m.el.length ? '<section class="card mt2"><h2>Изборите</h2><div class="tbl"><table><thead><tr><th>Вот</th><th class="n">Дял</th><th class="n">Места</th><th class="n">Ред</th><th class="n">Райони</th></tr></thead><tbody>' + m.el.map(function (x) { return '<tr><td>' + x.c + '. кампания</td><td class="n">' + G.pct(x.share, 2) + '</td><td class="n">' + x.seats + '</td><td class="n">' + x.rank + '</td><td class="n">' + x.regWon + '/32</td></tr>'; }).join('') + '</tbody></table></div></section>' : '') +
    (S.log.length ? '<section class="card mt2"><details><summary>Дневник на кампанията</summary><ul class="m-lg">' + S.log.slice(0, 160).map(function (l) { return '<li>' + I(l.i) + '<span class="muted small">' + (l.c > 1 ? 'К' + l.c + ', ' : '') + 'седм. ' + l.w + '</span><span>' + e(l.t) + '</span></li>'; }).join('') + '</ul></details></section>' : '');
  chart(U.$('.ov-ch', root), S); if (fresh) G.sound(sc.best && sc.best.seats ? 'win' : 'lose');
  U.on(root, 'click', '#ovSame', function () { startDraft(m.draft); }); U.on(root, 'click', '#ovNew', function () { home(); if (sc0.cls) return U.go('class'); W = m.draft ? G.clone(m.draft) : M.draft(1); W.seed = newSeed(); step = 0; U.go('new'); }); U.on(root, 'click', '#ovShare', function () { copy(shareText(S, sc), 'Резултатът е копиран.'); }); U.on(root, 'click', '#ovAch', achievements); U.on(root, 'click', '#ovHome', home);
} });
function advice(S, sc) {
  var m = S.m.meta, b = sc.best, a = []; if (!b) return 'Следващия път изкарай кампанията до края. Дори 1% носи опит и субсидия.';
  if (!b.seats) a.push('Под прага най-много помага съсредоточаването: две близки групи и пет-шест големи района вместо всичко по малко.');
  var cl = M.scenario(S); if (!cl.cls && G.sum(Object.keys(S.parties.me.org).map(function (k) { return S.parties.me.org[k]; })) < 10) a.push('Структурите са малко: ' + G.sum(Object.keys(S.parties.me.org).map(function (k) { return S.parties.me.org[k]; })) + ' нива общо. Те не се топят и усилват митингите, обиколките и извеждането на вота.');
  if (!cl.gen && !(m.acts.gotv > 2) && b.seats) a.push('Извеждането на вота в последните четири седмици остана почти неизползвано.');
  if (b.trust < 45) a.push('Доверието под 45 дърпаше надолу във всички групи едновременно.'); if (!cl.gen && b.money > 150000) a.push('В изборния ден в касата стояха ' + G.eur(b.money) + '. Парите не гласуват.');
  if (sc.cats[1].v < 20 && b.seats) a.push('Точките за управление са най-лесният резерв: добри отношения с двама възможни партньори преди вота.');
  return a.slice(0, 3).join(' ') || 'Кампанията е стегната. Следващото предизвикателство е по-висока трудност или друг сценарий.';
}
var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { var b = U.$('.ov-ch'); if (b && U.S.phase === 'over') chart(b, U.S); }, 150); });

/* ================= Клавиши и авария ================= */
document.addEventListener('keydown', function (ev) {
  if (ev.ctrlKey || ev.altKey || ev.metaKey || ev.defaultPrevented || ev.repeat || !U.S) return; var t = ev.target; if (t.closest && t.closest('input,textarea,select,[contenteditable]')) return; if (document.querySelector('.modal,.scene')) return;
  if (ev.shiftKey && /^Digit[1-9]$/.test(ev.code)) { var v = U.visible(), s = v[+ev.code.slice(5) - 1]; if (s && v.length > 1) { ev.preventDefault(); U.go(s.id); } return; }
  if (ev.key === '?' || (ev.shiftKey && ev.code === 'Slash')) { ev.preventDefault(); keys(); return; } if (ev.code === 'KeyM' && !ev.shiftKey) { ev.preventDefault(); U.menu(); }
});
M.onLost = function () { U.modal({ title: 'Играта е отворена и другаде', icon: 'layers', body: '<p>Същата игра върви в друг раздел на браузъра. За да не се презапише, този раздел спря да пази.</p>', actions: [{ label: 'Остави я там', cls: 'ghost' }, { label: 'Продължи тук', cls: 'primary', fn: function () { M.claim(); G.save(U.S); } }] }); };
M.onMem = function () { U.toast('Паметта на браузъра е пълна или забранена. Играта се пази само докато страницата е отворена. Изнеси я като текст от „Записи“.', 'down'); };
addEventListener('pagehide', function () { if (U.S) G.save(U.S); });
G.on('phase', function (S) { if (U.S === S) { closeHint(); } });
})();
