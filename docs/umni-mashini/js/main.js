import { L, set, setLang, lang, tr } from './core/i18n.js';
import { h, makeUI } from './core/ui.js';
import { GAMES, THEMES } from './catalog.js';
const $ = s => document.querySelector(s), app = $('#app');
const store = { get(k, d) { try { return localStorage.getItem('um-' + k) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('um-' + k, v); } catch (e) { /* без запомняне */ } } };
let level = store.get('level', 'easy') === 'pro' ? 'pro' : 'easy', game = null, fTheme = 'all', fView = 'all', nav = 0;
const best = (id, lv) => { const s = parseInt(store.get(`best-${id}-${lv}`, '')); return isNaN(s) ? null : s; };
const nStars = s => (s >= 80 ? 3 : s >= 55 ? 2 : s >= 25 ? 1 : 0);
const LV = { easy: L('Лесно', 'Easy'), pro: L('Пълно', 'Full') };
const VIEW = { '3d': L('3D', '3D'), '2d': L('2D', '2D'), text: L('Текст', 'Text') };

function seg(root, opts, value, on) {
  root.className = 'seg'; root.setAttribute('role', 'group'); root.textContent = '';
  opts.forEach(o => { const b = h('button', '', o.l); b.type = 'button'; b.dataset.v = o.v; b.setAttribute('aria-pressed', o.v === value); if (o.title) b.title = o.title; b.onclick = () => { root.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); on(o.v); }; root.append(b); });
  return root;
}
function chrome() {
  set($('#home'), L('⚙️ Умни машини', '⚙️ Smart Machines'));
  seg($('#lang'), [{ v: 'bg', l: 'БГ' }, { v: 'en', l: 'EN' }], lang(), v => { store.set('lang', v); setLang(v); links(); title(); });
  set($('#donate'), L('Стани дарител', 'Donate'));
  const f = $('#foot'), ln = h('div', 'ln');
  const about = h('a', '', L('Образование без раници', 'Education Without Backpacks')); about.dataset.k = 'obr'; about.target = '_blank'; about.rel = 'noopener';
  const don = h('a', '', L('Подкрепи ни с дарение', 'Support us with a donation')); don.dataset.k = 'don'; don.target = '_blank'; don.rel = 'noopener';
  const ck = h('button', '', L('Бисквитки', 'Cookies')); ck.type = 'button'; ck.onclick = () => window.d4Consent && d4Consent.reset();
  const all = h('a', '', L('Още проекти', 'More projects')); all.href = '../';
  ln.append(about, don, all, ck); f.append(ln, h('div', '', L('Симулациите са опростени и са за учене. Не ги ползвай за настройка на истински машини.', 'The simulations are simplified and are for learning. Do not use them to set up real machines.')));
}
function links() {
  const en = lang() === 'en', d = en ? 'https://obr.education/en/donate/' : 'https://obr.education/stani-daritel/', o = en ? 'https://obr.education/en/' : 'https://obr.education/';
  $('#donate').href = d; $('#obr').href = o; document.querySelectorAll('[data-k=don]').forEach(a => { a.href = d; }); document.querySelectorAll('[data-k=obr]').forEach(a => { a.href = o; });
}
const title = () => { const m = game && game.meta; document.title = (m ? tr(m.t) + ' – ' : '') + tr(L('Умни машини – 20 игри за физически ИИ', 'Smart Machines – 20 games about physical AI')); };
const levelSeg = on => seg(h('div'), [{ v: 'easy', l: L('Лесно · 12+', 'Easy · age 12+') }, { v: 'pro', l: L('Пълно · професионалист', 'Full · professional') }], level, on);

function hub() {
  app.textContent = '';
  const hero = h('div', 'hero');
  hero.append(h('h1', '', L('20 игри за физически ИИ', '20 games about physical AI')),
    h('p', '', L('Физическият изкуствен интелект вижда, решава и движи истински машини. Тук го учиш, настройваш и проверяваш – в мината, в завода и по пътя до клиента.', 'Physical AI sees, decides and moves real machines. Here you teach it, tune it and test it – in the mine, in the factory and on the way to the customer.')));
  const fl = h('div', 'filters'), grid = h('div');
  const add = (l, s) => { const d = h('div'); d.append(h('span', 'lab', l), s); fl.append(d); };
  add(L('Ниво', 'Level'), levelSeg(v => { level = v; store.set('level', v); draw(); }));
  add(L('Тема', 'Topic'), seg(h('div'), [{ v: 'all', l: L('Всички', 'All') }, { v: 'mine', l: L('Рудодобив', 'Mining') }, { v: 'make', l: L('Производство', 'Manufacturing') }, { v: 'ship', l: L('Доставки', 'Deliveries') }], fTheme, v => { fTheme = v; draw(); }));
  add(L('Изглед', 'View'), seg(h('div'), [{ v: 'all', l: L('Всички', 'All') }, ...Object.keys(VIEW).map(v => ({ v, l: VIEW[v] }))], fView, v => { fView = v; draw(); }));
  app.append(hero, fl, grid);
  function draw() {
    grid.textContent = '';
    for (const th in THEMES) {
      const items = GAMES.filter(g => g.theme === th && (fTheme === 'all' || fTheme === th) && (fView === 'all' || fView === g.view));
      if (!items.length) continue;
      const s = h('section', 'theme ' + th), c = h('div', 'cards');
      s.append(h('h2', '', THEMES[th].t), h('p', '', THEMES[th].d), c);
      items.forEach(g => {
        const a = h('a', 'card'); a.href = `#/${g.id}/${level}`;
        const p = h('div', 'pic'), im = h('img'); im.src = `media/thumbs/${g.id}.webp`; im.alt = ''; im.loading = 'lazy'; im.width = 480; im.height = 300; p.append(im);
        const i = h('div', 'in'), t = h('div', 'tags'), b = best(g.id, level);
        i.append(h('h3', '', g.t), h('p', '', g.d));
        t.append(h('span', 'tag', VIEW[g.view]), h('span', 'tag', g.idea));
        if (g.train) t.append(h('span', 'tag' + (g.train > 1 ? ' hv' : ''), g.train > 1 ? L('Тренираш модел (до 1 мин)', 'You train a model (up to 1 min)') : L('Мини-модел', 'Mini model')));
        if (b !== null) t.append(h('span', 'stars', '★'.repeat(nStars(b)) + '☆'.repeat(3 - nStars(b)) + ' ' + b));
        i.append(t); a.append(p, i); c.append(a);
      });
      grid.append(s);
    }
  }
  draw();
}

function close() { if (!game) return; game.dead = true; game.off.forEach(f => { try { f(); } catch (e) { console.error(e); } }); game = null; }

async function play(meta) {
  const my = ++nav; let mod;
  app.textContent = ''; app.append(h('p', 'note', L('Зареждам…', 'Loading…')));
  try { mod = await import(`./games/${meta.id}.js`); } catch (e) { console.error(e); if (my === nav) { app.textContent = ''; app.append(h('p', '', L('Играта не се зареди. Провери връзката и опитай пак.', 'The game did not load. Check your connection and try again.'))); } return; }
  if (my !== nav) return;
  const lv = level, I = mod.info, root = h('div', meta.theme);
  const head = h('div', 'ghead'), back = h('a', 'back', L('← Всички игри', '← All games')); back.href = '#/';
  head.append(back, h('h1', '', meta.t), levelSeg(v => { store.set('level', v); location.hash = `#/${meta.id}/${v}`; }));
  const goal = h('div', 'goal'), gt = h('div'), ol = h('ol');
  gt.append(h('b', 't', L('Цел: ', 'Goal: ')), h('span', '', I.goal[lv], true)); I.steps[lv].forEach(s => ol.append(h('li', '', s, true))); goal.append(gt, ol);
  const wrap = h('div', 'play'), left = h('div'), frame = h('div', 'stage' + (meta.view === '3d' ? ' d3' : '')), stage = h('div'), msg = h('div', 'msg'), res = h('div'), panel = h('div', 'panel');
  msg.setAttribute('role', 'status'); res.setAttribute('aria-live', 'polite');
  frame.append(stage, msg); left.append(frame, res); wrap.append(left, panel);
  const learn = h('div', 'learn');
  const sec = (t, body) => { const s = h('section'); s.append(h('h2', '', t)); [].concat(body).forEach(p => s.append(h('p', '', p, true))); learn.append(s); return s; };
  sec(L('Какво се случва в процеса', 'What happens in the process'), I.process[lv]);
  sec(L('Какво прави ИИ', 'What the AI does'), I.ai[lv]);
  sec(L('В истинския свят', 'In the real world'), I.real[lv]);
  const qz = I.quiz[lv] || I.quiz, qs = h('section', 'quiz'), qa = h('p', '', ''); qa.setAttribute('role', 'status');
  qs.append(h('h2', '', L('Провери се', 'Check yourself')), h('p', '', qz.q));
  qz.a.forEach((a, i) => { const b = h('button', 'btn', a); b.type = 'button'; b.onclick = () => { b.classList.add(i === qz.ok ? 'right' : 'wrong'); if (i === qz.ok) { qs.querySelectorAll('.btn').forEach(x => { x.disabled = true; }); set(qa, qz.why); } else { b.disabled = true; set(qa, L('Не е това. Опитай пак.', 'Not this one. Try again.')); } }; qs.append(b); });
  qs.append(qa); learn.append(qs);
  root.append(head, goal, wrap, learn); app.textContent = ''; app.append(root);

  let ctx;
  function begin() {
    close(); stage.textContent = ''; panel.textContent = ''; res.textContent = ''; msg.className = 'msg'; set(msg, '');
    const off = [];
    ctx = game = {
      meta, level: lv, pro: lv === 'pro', stage, off, dead: false, busy: false,
      onDispose: f => off.push(f),
      msg: (t, k = '') => { msg.className = 'msg ' + k; set(msg, t, true); },
      loop(f) { let id, last = performance.now(), t = 0; const me = ctx; const go = now => { if (me.dead) return; const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; t += dt; f(dt, t); id = requestAnimationFrame(go); }; id = requestAnimationFrame(go); off.push(() => cancelAnimationFrame(id)); },
      after(ms, f) { const me = ctx, id = setTimeout(() => { if (!me.dead) f(); }, ms); off.push(() => clearTimeout(id)); return id; },
      wait(ms) { return new Promise(ok => ctx.after(ms, ok)); },
      restart: begin,
      finish(score, lines = []) {
        score = Math.round(Math.max(0, Math.min(100, score))); const n = nStars(score), old = best(meta.id, lv);
        if (old === null || score > old) store.set(`best-${meta.id}-${lv}`, score);
        res.textContent = ''; const c = h('div', 'result'), st = h('div', 'big'); st.append(h('span', '', '★'.repeat(n)), h('span', 'off', '★'.repeat(3 - n))); st.setAttribute('role', 'img'); st.setAttribute('aria-label', n + '/3');
        const hd = h('h2', '', L(`${score} от 100 точки`, `${score} out of 100 points`)), ul = h('ul'); lines.forEach(l => ul.append(h('li', '', l, true)));
        const rw = h('div', 'row'), u = makeUI(rw, ctx), nx = GAMES[(GAMES.indexOf(meta) + 1) % GAMES.length];
        u.button(L('Играй пак', 'Play again'), begin, 'primary');
        if (lv === 'easy') u.button(L('Опитай пълното ниво', 'Try the full level'), () => { store.set('level', 'pro'); location.hash = `#/${meta.id}/pro`; });
        u.button(L(`Следваща: ${nx.t.bg}`, `Next: ${nx.t.en}`), () => { location.hash = `#/${nx.id}/${lv}`; });
        c.append(st, hd, ul, rw); res.append(c); c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
    };
    ctx.ui = makeUI(panel, ctx); window.__um = ctx;
    title();
    try { mod.start(ctx); } catch (e) { console.error(e); ctx.msg(e.code === 'nogl' ? L('Този браузър не може да покаже 3D. Опитай с друг браузър или избери 2D игра.', 'This browser cannot show 3D. Try another browser or pick a 2D game.') : L('Играта спря с грешка. Презареди страницата.', 'The game stopped with an error. Reload the page.'), 'bad'); }
  }
  begin(); links(); scrollTo(0, 0);
}
function route() {
  const [, id, lv] = location.hash.split('/'), m = GAMES.find(g => g.id === id);
  if (lv === 'easy' || lv === 'pro') level = lv;
  close(); if (m) play(m); else { nav++; hub(); links(); title(); scrollTo(0, 0); }
}
let l0 = new URLSearchParams(location.search).get('lang') || store.get('lang', null) || 'bg';
setLang(l0); chrome(); addEventListener('hashchange', route); route();
