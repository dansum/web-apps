/* Сцена „ситуация“ и екран „Истории“. */
(function () {
'use strict';
var U = G.UI, X = G.Events;
function names(l) { return l.map(function (x) { var g = G.byId(G.GROUPS, x.g); return '<span class="ev-g">' + U.icon(g.icon) + g.name + (x.big ? ' <b>силно</b>' : '') + '</span>'; }).join(''); }
function hidden(S) { return !!(G.Meta && G.Meta.hideFx && G.Meta.hideFx(S)); }
function num(v) { return parseFloat(String(v).replace(/[−–]/, '-').replace(',', '.').replace(/[^\d.+-]/g, '')) || 0; }
/* Кратко „защо“ за най-силния плюс и най-силния минус */
function whyHtml(o, d) {
  if (!G.Meta || !G.Meta.why || d.won === false) return ''; var l = []; d.chips.forEach(function (c) { var g = G.GROUPS.filter(function (x) { return x.name === c.label; })[0]; if (g) l.push({ g: g.id, v: num(c.val) }); });
  var w = G.Meta.why(o.dir, l); return w.length ? '<div class="ev-why"><b>Защо</b>' + w.map(function (x) { return '<p>' + U.icon(x.s > 0 ? 'trending-up' : 'trending-down', '') + '<span>' + x.text + '</span></p>'; }).join('') + '</div>' : '';
}
function areaOf(S, it) { var s = X.get(it.id); return s && s.issue ? G.Learn.areaOf(s.issue) : 'pol'; }
function optHtml(S, it, o, i, lock) {
  var v = X.preview(S, o, it.c), ok = lock === true, hid = hidden(S), ar = areaOf(S, it), n = G.Learn.level(S, ar), eff = '';
  if (hid) v = { up: [], down: [], cost: v.cost, gain: [], fit: 0, p: null, next: false, prom: false };
  else if (n !== 1) { eff = U.hint(S, G.fx.list(S, X.fxOf(S, o, it.c)).filter(function (c) { return !(num(c.val) < 0 && /^(Пари|Енергия|Влияние)$/.test(c.label)); }), ar, 'span'); v.up = []; v.down = []; v.gain = []; }
  else { v.up.forEach(function (x) { x.big = false; }); v.down.forEach(function (x) { x.big = false; }); }
  var tags = [];
  if (v.p !== null) tags.push('<span class="ev-tag warn">' + U.icon('dices') + (n > 1 ? G.pct(v.p * 100, 0) + ' шанс за успех' : G.Learn.odds(S, v.p, ar)) + '</span>');
  if (v.fit) tags.push('<span class="ev-tag ' + (v.fit > 0 ? 'up' : 'down') + '">' + U.icon(v.fit > 0 ? 'check' : 'triangle-alert') + (v.fit > 0 ? 'В духа на програмата ти' : 'Противоречи на програмата ти') + '</span>');
  if (v.next) tags.push('<span class="ev-tag">' + U.icon('git-branch') + 'Ще има продължение</span>');
  var eb = o.econ && Math.round((o.econ.b || 0) * 1280); if (eb && !hid) tags.push('<span class="ev-tag ' + (eb < 0 ? 'warn' : 'up') + '">' + U.icon('calculator') + 'Сметка на програмата: ' + G.sign(eb) + ' млн. € на година</span>');
  if (v.prom) tags.push('<span class="ev-tag">' + U.icon('clock') + 'Обещание със срок</span>');
  return '<button type="button" class="ev-opt" data-opt="' + i + '"' + (ok ? '' : ' aria-disabled="true"') + '><span class="ev-key" aria-hidden="true">' + (ok ? i + 1 : U.icon('lock')) + '</span><span class="ev-in">' +
    '<strong>' + G.esc(X.text(S, o.label, it.c)) + '</strong>' +
    (ok ? '' : '<span class="ev-line down">' + lock + '</span>') +
    (v.cost.length ? '<span class="ev-line"><em>Цена</em>' + v.cost.map(function (c) { return '<span class="ev-g">' + U.icon(c.icon) + c.t + '</span>'; }).join('') + '</span>' : '') +
    (eff ? '<span class="ev-line"><em>' + (n ? 'Ефект' : 'Посока') + '</em>' + eff + '</span>' : '') +
    (v.up.length ? '<span class="ev-line"><em class="up">Печелиш</em>' + names(v.up) + '</span>' : '') +
    (v.down.length ? '<span class="ev-line"><em class="down">Губиш</em>' + names(v.down) + '</span>' : '') +
    (v.gain.length ? '<span class="ev-line"><em>Още</em>' + v.gain.map(function (g) { var good = g.bad ? false : g.t === 'Риск от скандал' ? true : g.up; return '<span class="ev-g ' + (good ? 'up' : 'down') + '">' + U.icon(g.icon) + g.t + ' ' + (g.up ? 'нагоре' : 'надолу') + '</span>'; }).join('') + '</span>' : '') +
    (tags.length ? '<span class="ev-line">' + tags.join('') + '</span>' : '') + '</span></button>';
}
function srcHtml(s) { return s.src && s.src.length ? '<p class="small muted">Източник: ' + s.src.map(function (x) { return x.url ? '<a href="' + G.esc(x.url) + '" target="_blank" rel="noopener">' + G.esc(x.name) + '</a>' : G.esc(x.name); }).join(', ') + '</p>' : ''; }
G.scenes.situation.render = function (root, S, it, done) {
  var s = X.get(it.id), h = s.chain && X.chains(S).filter(function (x) { return x.id === s.chain; })[0], ch = s.chain && G.Crises.chains[s.chain];
  function key(e) {
    if (!root.isConnected) return document.removeEventListener('keydown', key);
    if (document.querySelector('.modal') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!it.done && e.key >= '1' && e.key <= '4') { var b = root.querySelector('[data-opt="' + (+e.key - 1) + '"]'); if (b) { e.preventDefault(); pick(+e.key - 1); } }
    else if (it.done && e.key === 'Enter' && !e.repeat && !(e.target.closest && e.target.closest('a,button'))) { e.preventDefault(); end(); }
  }
  function end() { document.removeEventListener('keydown', key); done(); }
  function pick(i) {
    if (it.done) return; var r = X.choose(S, it, i); if (r.error) return root.querySelector('[data-opt="' + i + '"]').focus(); /* причината е изписана в самата опция */
    if (G.save) G.save(S); if (G.sound) G.sound(r.won === false ? 'bad' : 'act'); draw(true);
  }
  function draw(after) {
    var place = it.c && it.c.r && /\{region\}/.test(s.head + s.body) ? G.region(it.c.r).name : '';
    var steps = h && h.steps.length && !(it.done && h.steps.length === 1) ? h.steps.slice(0, it.done ? -1 : undefined) : [];
    var head = '<header class="ev-head has-pic">' + U.pic(s.icon, s.id) + '<p class="ev-meta">' + U.icon(s.icon) + '<span>' + s.tag + '</span>' + (place ? '<span>' + G.esc(place) + '</span>' : '') + (s.real ? '<span class="ev-real">Истинска история' + (s.when ? ', ' + s.when : '') + '</span>' : '') + (ch ? '<span class="ev-real">' + ch.name + '</span>' : '') + '</p><h1>' + G.esc(X.text(S, s.head, it.c)) + '</h1>' +
      (steps.length ? '<p class="ev-prev small">' + U.icon('undo-2') + '<span>Дотук: ' + steps.map(function (x) { return G.esc(x.choice); }).join(' → ') + '</span></p>' : '') + (it.done ? '' : '<p class="ev-body">' + G.esc(X.text(S, s.body, it.c)) + '</p>') + '</header>';
    if (!it.done) {
      var lk = X.locks(S, it);
      root.innerHTML = head + '<div class="ev-opts" role="group" aria-label="Възможни решения">' + s.options.map(function (o, i) { return optHtml(S, it, o, i, lk[i]); }).join('') + '</div><p class="ev-foot small muted"><span class="ev-kbd">Клавиши 1–' + s.options.length + ' избират. </span>В касата: ' + G.eur(S.money) + ', влияние: ' + Math.floor(S.infl) + '.' + (hidden(S) ? ' Ефектите ще видиш след избора.' : '') + '</p>' + (hidden(S) ? '' : U.clear(S, areaOf(S, it)));
    } else {
      var d = it.done, o = s.options[d.i];
      root.innerHTML = head + '<p class="ev-choice"><span class="muted">Решението ти</span><strong>' + G.esc(X.text(S, o.label, it.c)) + '</strong></p>' +
        (d.won === null ? '' : '<p class="ev-roll ' + (d.won ? 'up' : 'down') + '">' + U.icon('dices') + (d.won ? 'Успя' : 'Не успя') + ' при ' + G.pct(d.p * 100, 0) + ' шанс</p>') +
        '<p class="ev-body">' + G.esc(d.text) + '</p>' + U.chips(S, d.chips) + U.voters.react(d.folk) + (U.econ ? U.econ.spot(S, s.id) : '') + whyHtml(o, d) + (d.region ? '<p class="small muted">Промените при групите са само в район „' + G.region(d.region).name + '“.</p>' : '') +
        (d.fit ? '<p class="small ' + (d.fit > 0 ? 'up' : 'down') + '">' + (d.fit > 0 ? 'Решението съвпада с програмата ти и това носи доверие.' : 'Решението противоречи на програмата ти и това струва доверие.') + '</p>' : '') +
        (d.prom ? '<p class="ev-note">' + U.icon('clock') + '<span>Обещание до края на седмица ' + d.prom.due + ': ' + G.esc(d.prom.text) + '.</span></p>' : '') + (d.next ? '<p class="ev-note">' + U.icon('git-branch') + '<span>Това още не е краят. Очаквай продължение.</span></p>' : '') +
        (s.fact ? '<aside class="ev-fact"><h2>' + U.icon('lightbulb') + (s.real ? 'Какво стана наистина' : 'Знаеш ли?') + '</h2><p>' + G.esc(s.fact) + '</p>' + srcHtml(s) + '</aside>' : '') +
        '<div class="ev-end">' + U.btn('Продължи', 'data-done', { cls: 'primary big', icon: 'arrow-right' }) + '</div>';
    }
    if (after) { var sc = root.closest('.scene'); if (sc) sc.scrollTop = 0; var b = root.querySelector('[data-done]'); if (b) b.focus({ preventScroll: true }); }
  }
  U.on(root, 'click', '[data-opt]', function (b) { pick(+b.dataset.opt); }); U.on(root, 'click', '[data-done]', end);
  document.addEventListener('keydown', key); draw();
};

/* ---- екран „Истории“ ---- */
var tab = 'open', STATE = { closed: 'приключи', cut: 'изборите я изпревариха', open: 'отворена' };
function openPr(S) { return X.promises(S).filter(function (p) { return p.state === 'open'; }); }
function openCh(S) { return X.chains(S).filter(function (h) { return h.state === 'open'; }); }
function chainCard(S, h) {
  var c = G.Crises.chains[h.id] || { name: h.id, icon: 'git-branch' };
  return '<article class="card"><h3>' + U.icon(c.icon) + c.name + '</h3><ol class="ev-steps">' + h.steps.map(function (x) { return '<li><span class="small muted">Седмица ' + x.w + '</span><b>' + G.esc(x.head) + '</b><span>' + G.esc(x.choice) + '</span></li>'; }).join('') + '</ol><p class="small muted ev-st">' +
    (h.state === 'open' && h.next ? 'Продължението се очаква ' + (h.next.from === h.next.to ? 'в седмица ' + h.next.from : 'между седмица ' + h.next.from + ' и ' + h.next.to) + '.' : h.state === 'open' ? 'Чака решение сега.' : 'Историята ' + STATE[h.state] + '.') + '</p></article>';
}
function promCard(S, p) {
  var g = X.progress(S, p), left = p.due - S.week;
  return '<article class="card"><h3>' + U.icon('clock') + G.esc(p.text) + '</h3>' + (g.n ? '<div class="ev-pr">' + U.bar(100 * g.v / g.n, { label: 'Изпълнение' }) + '<b class="num">' + g.v + ' от ' + g.n + '</b></div>' : '<p class="' + (g.ok ? 'up' : 'down') + '">' + (g.ok ? 'Засега е изпълнено.' : 'Още не е изпълнено.') + '</p>') +
    '<p class="small ' + (left <= 1 ? 'down' : 'muted') + ' ev-st">Срок: край на седмица ' + p.due + (left <= 0 ? ', тоест сега' : ', ' + (left === 1 ? 'остава' : 'остават') + ' ' + G.pl(left, 'седмица', 'седмици')) + '. Неизпълнено обещание сваля доверието.</p></article>';
}
U.screen({ id: 'story', name: 'Истории', icon: 'scroll-text', order: 70, badge: function (S) { return openPr(S).filter(function (p) { return p.due - S.week <= 1; }).length || ''; },
  render: function (root, S) {
    var ch = openCh(S), pr = openPr(S), hist = X.history(S), nw = X.news(S), old = X.chains(S).filter(function (h) { return h.state !== 'open'; }), html = '';
    if (tab === 'open') {
      html = '<h2>Обещания със срок</h2>' + (pr.length ? '<div class="grid">' + pr.map(function (p) { return promCard(S, p); }).join('') + '</div>' : '<p class="muted">Нямаш открити обещания. Щом дадеш дума в някоя ситуация, срокът ѝ ще се появи тук.</p>') +
        '<h2 class="ev-h">Отворени истории</h2>' + (ch.length ? '<div class="grid">' + ch.map(function (h) { return chainCard(S, h); }).join('') + '</div>' : '<p class="muted">В момента няма история с продължение.</p>') +
        (old.length ? '<h2 class="ev-h">Приключили истории</h2><div class="grid">' + old.map(function (h) { return chainCard(S, h); }).join('') + '</div>' : '');
    } else if (tab === 'past') {
      html = hist.length ? '<ul class="ev-hist">' + hist.map(function (h) { return '<li class="card"><p class="small muted ev-meta">' + U.icon(h.icon) + '<span>' + h.tag + '</span><span>седмица ' + h.w + (S.cycle > 1 ? ', кампания ' + h.c : '') + '</span></p><h3>' + G.esc(h.head) + '</h3><p><b>' + G.esc(h.choice) + '</b>' + (h.won === null ? '' : ' <span class="' + (h.won ? 'up' : 'down') + '">(' + (h.won ? 'рискът се изплати' : 'рискът не се изплати') + ')</span>') + '</p><p class="ev-st">' + G.esc(h.text) + '</p></li>'; }).join('') + '</ul>' : U.empty('scroll-text', 'Още няма решения. Първите ситуации идват от втората седмица.');
    } else {
      html = '<p class="muted">Новините местят интереса към темите. Колкото по-силен е интересът, толкова повече тежи позицията ти по темата. С времето той се връща към обичайното ниво.</p><div class="grid ev-news"><section class="card"><h3>' + U.icon('gauge') + 'Интерес към темите сега</h3><ul class="ev-sal">' +
        G.ISSUES.slice().sort(function (a, b) { return S.salience[b.id] - S.salience[a.id]; }).map(function (i) { var v = S.salience[i.id]; return '<li>' + U.icon(i.icon) + '<span>' + i.name + '</span>' + U.bar(v / 2.5 * 100, { label: i.name }) + '<b class="num">' + v.toFixed(1).replace('.', ',') + '×</b></li>'; }).join('') + '</ul></section>' +
        '<section class="card"><h3>' + U.icon('newspaper') + 'Последни новини</h3><ul class="ev-nl">' + nw.slice(0, 14).map(function (n) { return '<li>' + U.icon(n.icon) + '<div><span class="small muted">Седмица ' + n.w + '</span><p>' + G.esc(n.text) + '</p>' + U.chips(S, { sal: n.sal }) + '</div></li>'; }).join('') + '</ul></section></div>';
    }
    root.innerHTML = '<h1>Истории</h1><div class="tabs" role="group" aria-label="Изглед">' + [['open', 'Отворени', ch.length + pr.length], ['past', 'Минали решения', hist.filter(function (h) { return h.c === S.cycle; }).length], ['news', 'Новини и теми', 0]].map(function (t) { return '<button id="ev-t-' + t[0] + '" data-tab="' + t[0] + '" aria-pressed="' + (tab === t[0]) + '">' + t[1] + (t[2] ? ' (' + t[2] + ')' : '') + '</button>'; }).join('') + '</div>' + html;
    U.on(root, 'click', '[data-tab]', function (b) { tab = b.dataset.tab; U.refresh(); });
  } });
})();
