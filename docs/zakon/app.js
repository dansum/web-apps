/* Законите във времето. Данните са в data/ (вижте tools/zakon/build_data.py). */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, w) => String(n).padStart(w, '0');
const fmt = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
const today = () => { const t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1, 2) + '-' + pad(t.getDate(), 2); };
const LET = 'абвгдежзиклмнопрстуфхцчшщюя';
const GHT = 'https://github.com/lexifina/bulgaria-law/tree/main/';
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const view = $('#view');

let IDX = null, LAWRX = null, GEN2PATH = {}, PATH2SLUG = {}, PATH2GEN = {};
const CACHE = {};
const S = { slug: null, key: null, tab: 'text', si: 0, ev: null, q: '', a: null, b: null, more: 30, cmore: 25 };
let A = null, ST = [], BACK = {};

/* ---------------- loading ---------------- */
async function getJSON(url, onProgress) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(r.status);
  if (!r.body || !onProgress) return r.json();
  const rd = r.body.getReader(), parts = []; let got = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; onProgress(got); }
  const all = new Uint8Array(got); let o = 0; for (const p of parts) { all.set(p, o); o += p.length; }
  return JSON.parse(new TextDecoder().decode(all));
}
async function loadIndex() {
  IDX = await getJSON('data/index.json');
  const names = IDX.links.map(l => l[0]).concat(['Конституцията на Република България', 'Конституцията']);
  for (const [g, p] of IDX.links) { GEN2PATH[g] = p; PATH2GEN[p] = PATH2GEN[p] || g; }
  GEN2PATH['Конституцията'] = GEN2PATH['Конституцията на Република България'] = 'konstitutsiya';
  for (const a of IDX.acts) { PATH2SLUG[a.path] = a.slug; PATH2GEN[a.path] = a.gen; }
  names.sort((x, y) => y.length - x.length);
  LAWRX = new RegExp(names.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
}
async function loadAct(slug) {
  if (CACHE[slug]) return CACHE[slug];
  const meta = IDX.acts.find(a => a.slug === slug);
  view.innerHTML = `<p class="load" id="ld">Зареждане на „${esc(meta.title)}“…</p>`;
  const d = await getJSON('data/' + slug + '.json', got => { const el = $('#ld'); if (el) el.textContent = `Зареждане на „${meta.title}“… ${(got / 1048576).toFixed(1)} MB`; });
  d.meta = meta;
  d.c2i = {};
  d.amend.forEach((e, i) => { e.i = i; d.c2i[e.dv] = i; });
  CACHE[slug] = d;
  return d;
}
function nominative(g) {
  if (!g) return '';
  let t = g.replace(/^Закона /, 'Закон ').replace(/^Кодекса /, 'Кодекс ').replace(/^Конституцията/, 'Конституция');
  t = t.replace(/^Семейния /, 'Семеен ').replace(/^(\S+)ния (кодекс|закон)/, '$1ен $2').replace(/^(\S+)ския (кодекс|закон)/, '$1ски $2');
  return t;
}
function actTitle(a) {
  const dup = IDX.acts.filter(x => x.title === a.title).length > 1;
  return a.title + (dup ? ' (' + a.path.split('/')[1] + ')' : '');
}

/* ---------------- model: versions ---------------- */
function setupAct(d) {
  A = d;
  const by = {};
  d.commits.forEach((c, i) => { (by[c.date] = by[c.date] || []).push(i); });
  ST = Object.keys(by).sort().map(date => ({ date, cs: by[date], last: Math.max(...by[date]) }));
}
const verAtCi = (k, ci) => { let r = null; for (const v of A.files[k] || []) if (v.ci <= ci) r = v; return r; };
const verAt = (k, si) => verAtCi(k, ST[si].last);
const textAt = (k, si) => verAt(k, si)?.text ?? null;
const isHead = k => k.startsWith('h-') || k.includes('heading');
const latest = k => { const vs = A.files[k]; for (let i = vs.length - 1; i >= 0; i--) if (vs[i].text) return vs[i].text; return ''; };
function title(k, t) {
  if (k === 'preambyl') return 'Преамбюл';
  const m = (t || '').match(/^# (.+)/); return m ? m[1].trim() : k;
}
const label = k => title(k, latest(k));
function keyOf(n, l) { const k = 'art-' + pad(n, 3) + (l ? '-' + pad(LET.indexOf(l) + 1, 2) : ''); return A.files[k] ? k : null; }
function artNum(k) { const m = k.match(/^art-(\d+)(?:-(\d+))?$/); return m ? String(+m[1]) + (m[2] ? LET[+m[2] - 1] : '') : null; }

/* ---------------- rule 1: legislator's notes ---------------- */
const ACTS = [[/обявен[аио]?\s+за\s+противоконституционн/i, 'обявена за противоконституционна'], [/предишн[аиео]\s+((?:ал|т|чл)\.\s*[\dа-я]+)/i, 'преномерирана (предишна $1)'], [/отм\./i, 'отменена'], [/изм\.\s*и\s*доп\./i, 'изменена и допълнена'], [/доп\./i, 'допълнена'], [/изм\./i, 'изменена'], [/загл\./i, 'изменено заглавие'], [/(^|[^а-яА-Я])нов[аио]?([^а-яА-Я]|$)/i, 'създадена']];
function events(note) {
  const out = []; let prev = 0, act = null, m;
  const rx = /бр\.\s*(\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.|\d{1,2}\s+[а-я]+\s+)?(\d{4})\s*г\./g;
  while ((m = rx.exec(note))) {
    const seg = note.slice(prev, m.index);
    for (const [r, a] of ACTS) { const x = seg.match(r); if (x) { act = a.replace('$1', x[1] || ''); break; } }
    const tail = note.slice(rx.lastIndex).match(/^,?\s*в сила от (\d\d\.\d\d\.\d{4})/);
    out.push({ act: act || 'изменена', dv: (+m[1]) + '/' + m[2], from: tail ? tail[1] : null, court: /противоконст|РКС|Решение/.test(seg) });
    prev = rx.lastIndex;
  }
  return out;
}
function chips(notes) {
  if (!notes.length) return '';
  return '<div class="chips">' + notes.map(n => {
    const ev = events(n);
    if (!ev.length) return `<span class="chip" title="Бележката не е разчетена">${esc(n)}</span>`;
    return ev.map(e => {
      const t = esc(e.act) + ' · ДВ ' + esc(e.dv) + (e.from ? ' · в сила от ' + esc(e.from) : '');
      const i = A.c2i[e.dv];
      return i != null ? `<a class="chip${e.court ? ' court' : ''}" href="#${A.slug}/!izm" data-ev="${i}" title="${esc(n)}">${t}</a>` : `<span class="chip${e.court ? ' court' : ''}" title="${esc(n)}">${t}</span>`;
    }).join('');
  }).join('') + '</div>';
}

/* ---------------- rule 2: structure ---------------- */
function lead(s) {
  const notes = []; let num = null;
  for (;;) {
    s = s.replace(/^\s+/, ''); if (s[0] !== '(') break;
    let d = 0, e = -1;
    for (let i = 0; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')' && --d === 0) { e = i; break; } }
    if (e < 0) break;
    const inner = s.slice(1, e);
    if (/^\d+$/.test(inner)) { if (num) break; num = inner; }
    else if (/ДВ|бр\.|РКС|изм\.|доп\.|нов|отм\.|предишн|обявен|загл\./i.test(inner)) notes.push(inner); else break;
    s = s.slice(e + 1);
  }
  return { notes, num, rest: s };
}
function parse(k, t) {
  const L = (t || '').split('\n'); const out = { title: title(k, t), sub: '', cap: '', art: [], paras: [] }; let i = 0;
  if (L[0].startsWith('# ')) { i = 1; if (isHead(k)) { out.sub = L.slice(1).join(' ').trim(); return out; } }
  if (L[i] && L[i].startsWith('## ')) { out.cap = L[i].slice(3); i++; }
  let struck = false, cur = null;
  for (; i < L.length; i++) {
    let s = L[i].trim(); if (!s) continue;
    if (/^-{5,}$/.test(s)) { struck = !struck; continue; }
    const it = s.match(/^(\d+)\.\s+(.*)$/) || s.match(/^([а-я])\)\s+(.*)$/);
    if (it && cur) { const r = lead(it[2]); cur.items.push({ num: it[1], notes: r.notes, text: r.rest, struck }); continue; }
    let sec = ''; const sm = s.match(/^(§\s*\d+[а-я]?)\.\s*(.*)$/); if (sm) { sec = sm[1]; s = sm[2]; }
    const r = lead(s);
    if (!out.paras.length && !sec && r.notes.length && r.num) { out.art = r.notes.slice(0, 1); r.notes.shift(); }
    else if (!out.paras.length && !sec && r.notes.length && !r.num && !r.rest.trim()) { out.art = r.notes; continue; }
    if (!r.num && !sec && cur && !cur.text && !cur.items.length) { cur.text = r.rest; cur.struck = struck; cur.notes.push(...r.notes); continue; }
    cur = { num: r.num, sec, notes: r.notes, text: r.rest, struck, items: [] }; out.paras.push(cur);
  }
  return out;
}

/* ---------------- rule 3: references inside the act and to other acts ---------------- */
const RX = /(?<![а-яА-Я])(?:чл\.\s*(\d+)([абвгдежзиклмнопрстуфхцчшщюя])?(?:,\s*ал\.\s*(\d+))?(?:,\s*т\.\s*(\d+))?|ал\.\s*(\d+)(?:,\s*т\.\s*(\d+))?|т\.\s*(\d+))/g;
const EXT = /^\s*(?:от|на)\s+(?!тази|настоящ|този)[А-Я„"]/;
function refsSeg(k, seg, ctxP, nextPath) {
  return esc(seg).replace(RX, (m, an, al, ap, at, pp, pt, ti, off, str) => {
    if (an && EXT.test(str.slice(off + m.length).replace(/&quot;/g, '"'))) {
      const rest = str.slice(off + m.length);
      if (nextPath && /^\s*(?:от|на)\s*$/.test(rest)) {
        const slug = PATH2SLUG[nextPath];
        if (slug) return `<a class="ref" href="#${slug}/art-${pad(an, 3)}${al ? '-' + pad(LET.indexOf(al) + 1, 2) : ''}">${m}</a>`;
      }
      return m;
    }
    let tk = k, p = null, t = null;
    if (an) { tk = keyOf(an, al); p = ap || null; t = at || null; } else if (pp) { p = pp; t = pt || null; } else { p = ctxP; t = ti; }
    if (!tk) return m;
    return `<a class="ref" href="#${A.slug}/${tk}" data-k="${tk}" data-p="${p ?? ''}" data-t="${t ?? ''}">${m}</a>`;
  });
}
function linkify(k, text, ctxP) {
  let out = '', last = 0, m; LAWRX.lastIndex = 0;
  const found = [];
  while ((m = LAWRX.exec(text))) found.push([m.index, m[0]]);
  for (const [i, name] of found) {
    const path = GEN2PATH[name];
    out += refsSeg(k, text.slice(last, i), ctxP, path);
    const slug = PATH2SLUG[path];
    if (slug === A.slug) out += esc(name);
    else out += `<a class="lawref" href="${slug ? '#' + slug : GHT + path}"${slug ? '' : ' target="_blank" rel="noopener"'} title="${esc(nominative(name))}">${esc(name)}</a>`;
    last = i + name.length;
  }
  return out + refsSeg(k, text.slice(last), ctxP, null);
}
function outRefs(k, t) {
  const o = new Set(); let m; const rx = new RegExp(RX.source, 'g');
  while ((m = rx.exec(t))) { if (m[1]) { if (EXT.test(t.slice(m.index + m[0].length))) continue; const x = keyOf(m[1], m[2]); if (x && x !== k) o.add(x); } }
  return [...o];
}
function backlinks() {
  BACK = {};
  for (const k of A.order) { const t = textAt(k, S.si); if (!t || isHead(k)) continue; for (const x of outRefs(k, t)) (BACK[x] = BACK[x] || []).push(k); }
}

/* ---------------- diffs ---------------- */
const words = t => (t || '').match(/\S+\s*/g) || [];
function lcs(A1, B1) {
  const n = A1.length, m = B1.length;
  if (n * m > 4e6) return null;
  const L = new Uint32Array((n + 1) * (m + 1));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--)
    L[i * (m + 1) + j] = A1[i] === B1[j] ? L[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(L[(i + 1) * (m + 1) + j], L[i * (m + 1) + j + 1]);
  const ops = []; let i = 0, j = 0;
  while (i < n && j < m) {
    if (A1[i] === B1[j]) { ops.push(['=', A1[i], B1[j]]); i++; j++; }
    else if (L[(i + 1) * (m + 1) + j] >= L[i * (m + 1) + j + 1]) ops.push(['-', A1[i++]]);
    else ops.push(['+', B1[j++]]);
  }
  while (i < n) ops.push(['-', A1[i++]]); while (j < m) ops.push(['+', B1[j++]]);
  return ops;
}
function wordPair(a, b) {
  const ops = lcs(words(a), words(b));
  if (!ops) return [`<del>${esc(a)}</del>`, `<ins>${esc(b)}</ins>`];
  let l = '', r = '';
  for (const o of ops) { if (o[0] === '=') { l += esc(o[1]); r += esc(o[2]); } else if (o[0] === '-') l += `<del>${esc(o[1])}</del>`; else r += `<ins>${esc(o[1])}</ins>`; }
  return [l.replace(/<\/del><del>/g, ''), r.replace(/<\/ins><ins>/g, '')];
}
const body = t => (t || '').split('\n').filter((l, i) => !(i === 0 && l.startsWith('# ')) && l.trim());
function diffTable(a, b) {
  const la = body(a), lb = body(b);
  const ops = lcs(la, lb) || [...la.map(x => ['-', x]), ...lb.map(x => ['+', x])];
  const rows = [];
  for (let i = 0; i < ops.length;) {
    if (ops[i][0] === '=') { rows.push(['=', ops[i][1]]); i++; continue; }
    const dels = [], inss = [];
    while (i < ops.length && ops[i][0] !== '=') { (ops[i][0] === '-' ? dels : inss).push(ops[i][1]); i++; }
    for (let j = 0; j < Math.max(dels.length, inss.length); j++) rows.push(['~', dels[j], inss[j]]);
  }
  const show = rows.map((r, i) => r[0] !== '=' || (rows[i - 1] && rows[i - 1][0] !== '=') || (rows[i + 1] && rows[i + 1][0] !== '='));
  let h = '', gap = false;
  rows.forEach((r, i) => {
    if (!show[i]) { if (!gap) h += '<tr class="gap"><td colspan="4">…</td></tr>'; gap = true; return; }
    gap = false;
    if (r[0] === '=') { h += `<tr><td class="mk"></td><td class="l ctx">${esc(r[1])}</td><td class="mk"></td><td class="r ctx">${esc(r[1])}</td></tr>`; return; }
    const [l, rr] = r[1] != null && r[2] != null ? wordPair(r[1], r[2]) : [r[1] != null ? `<del>${esc(r[1])}</del>` : '', r[2] != null ? `<ins>${esc(r[2])}</ins>` : ''];
    h += `<tr><td class="mk">${r[1] != null ? '−' : ''}</td><td class="l${r[1] != null ? ' c' : ''}">${l}</td><td class="mk">${r[2] != null ? '+' : ''}</td><td class="r${r[2] != null ? ' c' : ''}">${rr}</td></tr>`;
  });
  return h;
}
/* a short plain description of how one provision changed */
function describe(k, a, b) {
  if (!a) return 'Нова разпоредба.';
  if (!b) return 'Разпоредбата е махната от текста.';
  const pa = parse(k, a), pb = parse(k, b);
  if (/^\(?Отм\./.test(body(b)[0] || '') && !/^\(?Отм\./.test(body(a)[0] || '')) return 'Разпоредбата е отменена.';
  const key = p => p.num || p.sec || '';
  const ma = new Map(pa.paras.map(p => [key(p), p])), mb = new Map(pb.paras.map(p => [key(p), p]));
  const add = [], del = [], chg = [];
  for (const [n, p] of mb) { if (!ma.has(n)) add.push(n); else { const q = ma.get(n); if (JSON.stringify([q.text, q.items.map(x => x.text)]) !== JSON.stringify([p.text, p.items.map(x => x.text)])) chg.push(n); } }
  for (const n of ma.keys()) if (!mb.has(n)) del.push(n);
  const al = xs => xs.map(n => n ? 'ал. ' + n : 'текстът').join(', ');
  const parts = [];
  if (chg.length) parts.push('изменена ' + al(chg));
  if (add.length) parts.push('добавена ' + al(add));
  if (del.length) parts.push('махната ' + al(del));
  const ops = lcs(words(body(a).join(' ')), words(body(b).join(' ')));
  let w = '';
  if (ops) { const p = ops.filter(o => o[0] === '+').length, m = ops.filter(o => o[0] === '-').length; w = ` (+${p} / −${m} думи)`; }
  if (!parts.length) parts.push('променени са бележки или оформление');
  const s = parts.join('; '); return s[0].toUpperCase() + s.slice(1) + w + '.';
}

/* ---------------- home ---------------- */
function home() {
  document.title = 'Законите във времето';
  const q = S.q.trim().toLowerCase();
  const grp = (kind, name) => {
    const xs = IDX.acts.filter(a => a.kind === kind && (!q || a.title.toLowerCase().includes(q)));
    if (!xs.length) return '';
    return `<h2 class="grp">${name}</h2><div class="cards">${xs.map(a => `<a class="card" href="#${a.slug}"><h3>${esc(actTitle(a))}</h3>
      <span class="m">${plural(a.amend, 'изменение', 'изменения')} в „Държавен вестник“ · ${plural(a.versions, 'редакция', 'редакции')} в записа</span>
      ${a.last ? `<span class="s">Последно: ${fmt(a.last.date)}, ДВ ${esc(a.last.dv)}. ${esc(a.last.sum || '')}</span>` : ''}</a>`).join('')}</div>`;
  };
  view.innerHTML = `<div class="home"><h1>Законите във времето</h1>
  <p class="lead">Как се променят Конституцията, кодексите и десет често ползвани закона: кога, с какъв акт и какво точно. Изберете акт, после член. Ще видите текста, всяка промяна по него и сравнение на редакциите.</p>
  <input class="search" id="hq" type="search" placeholder="Търсене по име на закон…" value="${esc(S.q)}" aria-label="Търсене по име на закон">
  <div id="hl">${grp('konstitutsiya', 'Конституция') + grp('kodeks', 'Кодекси') + grp('zakon', 'Закони')}</div>
  <h2 class="grp">Последни изменения</h2>
  <ul class="feed">${IDX.recent.slice(0, 15).map(r => `<li><span class="d">${fmt(r.date)}</span><a class="t" href="#${r.slug}/!izm">${esc(r.title)}</a><span class="x">${esc(r.sum)}${r.by ? ` <span class="d">(${esc(r.by)})</span>` : ''}</span></li>`).join('')}</ul>
  ${about()}</div>`;
}
function about() {
  return `<h2 class="grp" id="za">Как е направено</h2><div class="law" style="font-size:16px">
  <p>Текстовете са от отворения запис <a href="https://github.com/lexifina/bulgaria-law" target="_blank" rel="noopener">lexifina/bulgaria-law</a>. Той пази всяка редакция като промяна в git. За кодексите и Конституцията има няколко редакции. За законите има само днешният текст.</p>
  <p>Историята на законите е изградена от два източника. Първият са бележките в текста, например „(Изм. - ДВ, бр. 16 от 2026 г.)“. Вторият са самите изменящи закони от същия брой на „Държавен вестник“. От тях е извадено какво точно се променя.</p>
  <p>Краткото описание на всяка промяна е направено по шаблон от тези указания, без да се измисля нищо. Програмата, която чете текстовете, е писана с изкуствен интелект. Затова може да има грешки. Изменения отпреди 2003 г. са само от бележките в текста.</p>
  <p>Сравнението на редакции работи само там, където записът има повече от една редакция.</p></div>`;
}

/* ---------------- act ---------------- */
function timeline() {
  const dated = A.amend.filter(e => e.date);
  const t0d = [A.commits[0].date, ...dated.map(e => e.date)].filter(Boolean).sort()[0];
  const t0 = Date.parse(t0d) - 864e5 * 200, t1 = Date.parse(today()) + 864e5 * 120;
  const X = d => ((Date.parse(d) - t0) / (t1 - t0) * 100).toFixed(3) + '%';
  const y0 = +t0d.slice(0, 4), y1 = +today().slice(0, 4), step = [1, 2, 5, 10, 20].find(s => (y1 - y0) / s <= 8) || 20;
  let h = '';
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) h += `<span class="yr" style="left:${X(y + '-01-01')}">${y}</span>`;
  const mine = new Set(S.key ? A.amend.filter(e => e.touched.includes(S.key)).map(e => e.i) : []);
  for (const e of dated) h += `<button class="tk${mine.has(e.i) ? ' me' : ''}${S.ev === e.i ? ' on' : ''}" style="left:${X(e.date)}" data-ev="${e.i}" title="${fmt(e.date)} · ДВ ${esc(e.dv)}" aria-label="Изменение от ${fmt(e.date)}"></button>`;
  if (A.commits.length > 1) ST.forEach((s, i) => { h += `<button class="vd${i === S.si ? ' on' : ''}" style="left:${X(s.date)}" data-si="${i}" title="Редакция от ${fmt(s.date)}" aria-label="Редакция от ${fmt(s.date)}"></button>`; });
  return `<div class="tl">${h}</div><div class="tlk"><span><i class="n"></i>изменение в „Държавен вестник“</span>${S.key ? '<span><i></i>изменение на избраната разпоредба</span>' : ''}${A.commits.length > 1 ? '<span><b></b>редакция в записа (може да се сравнява)</span>' : ''}</div>`;
}
function actHead() {
  const m = A.meta, c = A.commits[A.commits.length - 1];
  const t = (tab, name) => `<a href="#${A.slug}/!${tab}" class="${S.tab === tab ? 'on' : ''}">${name}</a>`;
  return `<a class="back" href="#">← Всички актове</a><div class="act"><h1>${esc(actTitle(m))}</h1>
  <p class="facts">${plural(A.amend.length, 'изменение', 'изменения')} в „Държавен вестник“ · ${plural(A.commits.length, 'редакция', 'редакции')} в записа · последна от ${fmt(c.date)} (${esc(c.label)}) · <a href="${GHT + A.path}" target="_blank" rel="noopener">източник</a></p>
  ${timeline()}
  <nav class="tabs">${t('text', 'Текст')}${t('izm', 'Изменения (' + A.amend.length + ')')}${A.commits.length > 1 ? t('sr', 'Сравни редакции') : ''}${t('vr', 'Връзки')}</nav></div>`;
}
function tocHtml() {
  const q = S.q.trim().toLowerCase(); let n = 0, h = '';
  const ev = S.ev != null ? new Set(A.amend[S.ev].touched) : null;
  for (const k of A.order) {
    const t = textAt(k, S.si);
    if (isHead(k)) { if (!q && t) { const p = parse(k, t); h += `<div class="h">${esc(p.title)}${p.sub ? '. ' + esc(p.sub) : ''}</div>`; } continue; }
    if (q && !(t || '').toLowerCase().includes(q)) continue; n++;
    h += `<a href="#${A.slug}/${k}" class="${k === S.key ? 'on' : ''}${ev && ev.has(k) ? ' ch' : ''}${t ? '' : ' gone'}">${esc(label(k))}</a>`;
  }
  const note = q ? `${n} разпоредби съдържат „${esc(S.q)}“` : ev ? `• изменени на ${fmt(A.amend[S.ev].date) || 'ДВ ' + esc(A.amend[S.ev].dv)}` : 'Изберете разпоредба';
  return `<input class="search" id="q" type="search" placeholder="Търсене в текста…" value="${esc(S.q)}" aria-label="Търсене в текста"><div class="cnt">${note}</div><nav>${h}</nav>`;
}
function paraHtml(k, P, pi) {
  const id = 'p-' + (P.num || (P.sec || 'x' + pi).replace(/\s/g, '')), lab = (P.sec ? P.sec + '. ' : '') + (P.num ? '(' + P.num + ')' : '');
  let h = `<div class="p" id="${esc(id)}">${lab ? `<span class="n">${esc(lab)}</span>` : ''}${chips(P.notes)}`;
  if (P.text) h += P.struck ? `<span class="void">Обявено за противоконституционно, не се прилага</span><span class="struck">${linkify(k, P.text, P.num)}</span>` : linkify(k, P.text, P.num);
  for (const it of P.items) h += `<div class="it" id="${esc(id)}-t-${esc(it.num)}">${chips(it.notes)}${esc(it.num)}${/\d/.test(it.num) ? '.' : ')'} ${it.struck ? '<span class="struck">' : ''}${linkify(k, it.text, P.num)}${it.struck ? '</span>' : ''}</div>`;
  if (P.num) h += `<button class="cite" data-p="${esc(P.num)}">цитат</button>`;
  return h + '</div>';
}
function cite(k, p) {
  const v = verAt(k, S.si), c = A.commits[v.ci], T = title(k, v.text);
  const where = T.replace(/^Чл\./, 'чл.') + (p ? ', ал. ' + p : '');
  const name = A.slug === 'konstitutsiya' ? 'Конституцията на Република България' : A.meta.gen;
  return `${where[0].toUpperCase() + where.slice(1)} от ${name}, в редакцията към ${fmt(ST[S.si].date)} г. (${c.label}).`;
}
function opHtml(o) {
  const K = { replace: 'смяна на думи', rewrite: 'нов текст', add: 'добавяне', repeal: 'отмяна', delete: 'заличаване' };
  let t = esc(o.t);
  for (const [a, b] of o.p || []) t = t.replace(esc(a), `<del>${esc(a)}</del>`).replace(esc(b), `<ins>${esc(b)}</ins>`);
  return `<div class="op"><span class="k">${K[o.k] || o.k}</span>${t}</div>`;
}
function unitHistory(k) {
  const num = artNum(k);
  const evs = A.amend.filter(e => e.touched.includes(k)).reverse();
  if (!evs.length) return '<p class="cnt">Бележките в текста не сочат изменения на тази разпоредба.</p>';
  return '<ul class="hist">' + evs.map(e => {
    const ops = (e.ops || []).filter(o => num && o.a === num);
    return `<li><span class="d">${e.date ? fmt(e.date) : ''}</span> · ДВ ${esc(e.dv)} ${e.what ? '· ' + esc(e.what) : ''}
      ${e.by ? `<div><a href="${GHT + e.by.path}" target="_blank" rel="noopener">${esc(e.by.title)}</a></div>` : ''}
      ${ops.length ? ops.slice(0, 6).map(opHtml).join('') : e.by ? '<div class="cnt">Указанията за този член не са разчетени. Вижте изменящия акт.</div>' : '<div class="cnt">Изменящият акт не е в записа (преди 2003 г. или в друг вид акт).</div>'}
      <a href="#${A.slug}/!izm" data-ev="${e.i}">Цялото изменение</a></li>`;
  }).join('') + '</ul>';
}
function textTab() {
  const k = S.key || A.order.find(x => !isHead(x));
  S.key = k;
  const v = verAt(k, S.si), vs = A.files[k];
  let art = '';
  if (!v || !v.text) {
    const first = vs.find(x => x.text);
    art = `<h2>${esc(label(k))}</h2><div class="note">Към ${fmt(ST[S.si].date)} г. тази разпоредба я няма в текста.${first ? ` Има я в редакцията от ${fmt(A.commits[first.ci].date)} г.` : ''}</div>`;
  } else {
    const P = parse(k, v.text);
    const evs = A.amend.filter(e => e.touched.includes(k)).length;
    art = `<div class="unit"><h2>${esc(P.title)}</h2>${P.cap ? `<p class="cap">${esc(P.cap)}</p>` : ''}${P.sub ? `<p class="cap">${esc(P.sub)}</p>` : ''}
      <div class="meta"><span>Редакция от ${fmt(A.commits[v.ci].date)} г. · ${esc(A.commits[v.ci].label)}</span><span>${evs ? plural(evs, 'изменение', 'изменения') + ' според бележките' : 'Без изменения според бележките'}</span></div>
      ${S.ev != null && A.amend[S.ev].touched.includes(k) ? `<div class="note">Тази разпоредба е изменена на ${fmt(A.amend[S.ev].date)} (ДВ ${esc(A.amend[S.ev].dv)}). ${esc(A.amend[S.ev].sum || '')}</div>` : ''}
      ${P.art.length ? chips(P.art) : ''}
      ${/Източникът не дава текста/.test(v.text) ? '<div class="note">Източникът не дава текста, действащ на тази дата.</div>' : ''}
      <div class="law">${P.paras.map((p, i) => paraHtml(k, p, i)).join('')}</div></div>`;
  }
  let side = '';
  if (v && v.text && !isHead(k)) side += `<section><h3>Цитиране</h3><p class="cit" id="cit">${esc(cite(k))}</p><button class="btn" data-copy="cit">Копирай</button></section>`;
  side += `<section><h3>История на разпоредбата</h3>${unitHistory(k)}</section>`;
  if (A.commits.length > 1) side += `<section><h3>Редакции в записа</h3><ul class="hist">${vs.filter(x => x.ci > 0 || true).map((x, i) => `<li><span class="d">${fmt(A.commits[x.ci].date)}</span> · ${esc(A.commits[x.ci].label)}${i ? ` · <a href="#${A.slug}/!sr" data-cmpk="${k}" data-ca="${vs[i - 1].ci}" data-cb="${x.ci}">сравни с предишната</a>` : ''}</li>`).join('')}</ul></section>`;
  if (v && v.text) {
    const o = outRefs(k, v.text), b = BACK[k] || [];
    side += `<section><h3>Препраща към</h3><div class="links">${o.length ? o.map(x => `<a href="#${A.slug}/${x}">${esc(label(x))}</a>`).join('') : '<span class="cnt">—</span>'}</div></section>`;
    side += `<section><h3>Към нея препращат</h3><div class="links">${b.length ? b.slice(0, 40).map(x => `<a href="#${A.slug}/${x}">${esc(label(x))}</a>`).join('') : '<span class="cnt">—</span>'}</div></section>`;
  }
  const t = tocHtml();
  return `<div class="grid"><div class="toc" id="toc">${t}</div><div><details class="tocd" id="tocd"><summary>Съдържание и търсене</summary><div class="toc">${t}</div></details>${art}</div><aside>${side}</aside></div>`;
}
function izmTab() {
  const list = A.amend.slice().reverse();
  const shown = list.slice(0, Math.max(S.more, S.ev != null ? list.findIndex(e => e.i === S.ev) + 5 : 0));
  const found = A.amend.filter(e => e.by).length;
  return `<p class="lead">${plural(A.amend.length, 'изменение', 'изменения')}, най-новите първи. За ${found} от тях изменящият акт е намерен в записа и указанията му са разчетени. Описанията са по шаблон от тези указания.</p>
  ${shown.map(e => `<article class="am${e.i === S.ev ? ' on' : ''}" id="ev-${e.i}"><h3>${e.date ? fmt(e.date) + ' · ' : ''}ДВ, бр. ${esc(e.dv)}${e.what ? ' · ' + esc(e.what) : ''}</h3>
    ${e.by ? `<div class="by"><a href="${GHT + e.by.path}" target="_blank" rel="noopener">${esc(e.by.title)}</a></div>` : ''}
    ${e.sum ? `<p class="sum">${esc(e.sum)}</p>` : '<p class="sum cnt">Няма данни кои разпоредби са засегнати.</p>'}
    ${e.touched.length ? `<div class="tch">Засегнати разпоредби: ${e.touched.slice(0, 40).map(k => `<a href="#${A.slug}/${k}" data-ev="${e.i}" data-go="${k}">${esc(label(k))}</a>`).join('')}${e.touched.length > 40 ? ' и още ' + (e.touched.length - 40) : ''}</div>` : ''}
    ${e.ops && e.ops.length ? `<details><summary>Указанията в изменящия акт (${e.ops.length})</summary>${e.ops.map(opHtml).join('')}</details>` : ''}
  </article>`).join('')}
  ${shown.length < list.length ? `<button class="btn more" data-more="1">Покажи още (${list.length - shown.length})</button>` : ''}`;
}
function srTab() {
  const n = A.commits.length;
  const a = S.a ?? n - 2, b = S.b ?? n - 1;
  const opts = sel => A.commits.map((c, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${fmt(c.date)} · ${esc(c.label)}</option>`).join('');
  const changed = [];
  for (const k of A.order) {
    if (isHead(k)) continue;
    const ta = verAtCi(k, a)?.text ?? null, tb = verAtCi(k, b)?.text ?? null;
    if (ta !== tb && (ta || tb)) changed.push([k, ta, tb]);
  }
  const added = changed.filter(c => !c[1]).length, gone = changed.filter(c => !c[2]).length;
  const gaz = A.amend.filter(e => e.date && e.date > A.commits[Math.min(a, b)].date && e.date <= A.commits[Math.max(a, b)].date).length;
  const items = changed.slice(0, S.cmore);
  return `<div class="ctl"><label>Стара редакция <select id="sa">${opts(a)}</select></label><label>Нова редакция <select id="sb">${opts(b)}</select></label></div>
  <div class="cmpsum"><b>Накратко:</b> ${changed.length ? `променени са ${plural(changed.length, 'разпоредба', 'разпоредби')}${added ? `, от тях ${added} нови` : ''}${gone ? `, ${gone} махнати` : ''}.` : 'няма разлика в текста.'}
  ${gaz > 1 ? ` Между двете редакции има ${gaz} изменения в „Държавен вестник“. Записът ги няма поотделно, затова тук те са събрани в едно.` : ''}
  ${A.commits[a].kind !== A.commits[b].kind ? ' Двете редакции са от различни източници, затова част от разликите може да са само в оформлението.' : ''}</div>
  ${items.map(([k, ta, tb]) => `<section class="du"><header><a href="#${A.slug}/${k}">${esc(label(k))}</a><span>${esc(describe(k, ta, tb))}</span></header>
    <table class="wd"><thead><tr><th colspan="2">${fmt(A.commits[a].date)}</th><th colspan="2">${fmt(A.commits[b].date)}</th></tr></thead><tbody>${diffTable(ta, tb)}</tbody></table></section>`).join('')}
  ${items.length < changed.length ? `<button class="btn more" data-cmore="1">Покажи още (${changed.length - items.length})</button>` : ''}`;
}
function vrTab() {
  const m = A.meta;
  const name = p => { const s = PATH2SLUG[p]; const a = s && IDX.acts.find(x => x.slug === s); return a ? actTitle(a) : nominative(PATH2GEN[p] || p); };
  const href = p => PATH2SLUG[p] ? '#' + PATH2SLUG[p] : GHT + p;
  const max = Math.max(1, ...m.out.map(x => x[1]));
  const outs = m.out.map(([p, n]) => `<li><a href="${href(p)}"${PATH2SLUG[p] ? '' : ' target="_blank" rel="noopener"'}>${esc(name(p))}</a><span class="n">${n}</span><span class="b"><i style="width:${(n / max * 100).toFixed(1)}%"></i></span></li>`).join('');
  const maxi = Math.max(1, ...m.in.map(x => x[1]));
  const ins = m.in.map(([s, n]) => { const a = IDX.acts.find(x => x.slug === s); return `<li><a href="#${s}">${esc(actTitle(a))}</a><span class="n">${n}</span><span class="b"><i style="width:${(n / maxi * 100).toFixed(1)}%"></i></span></li>`; }).join('');
  return `<p class="lead">Колко пъти текстът назовава други закони и колко пъти другите актове на сайта назовават него. В самия текст имената на законите са връзки.</p>
  <div class="two"><section><h2 class="grp">Този акт назовава</h2><ul class="bars">${outs || '<li class="cnt">Не назовава други закони по име.</li>'}</ul></section>
  <section><h2 class="grp">Назовават го</h2><ul class="bars">${ins || '<li class="cnt">Никой от актовете на сайта.</li>'}</ul><p class="cnt">Само актовете на този сайт. Броят е колко пъти се среща името.</p></section></div>`;
}
function renderAct(scrollTop) {
  document.title = A.meta.title + ' · Законите във времето';
  backlinks();
  let h = actHead();
  if (S.tab === 'izm') h += izmTab(); else if (S.tab === 'sr' && A.commits.length > 1) h += srTab(); else if (S.tab === 'vr') h += vrTab(); else h += textTab();
  view.innerHTML = h;
  if (S.tab === 'text') { const a = $('#toc a.on'), nv = a?.parentElement; if (nv) nv.scrollTop += a.getBoundingClientRect().top - nv.getBoundingClientRect().top - nv.clientHeight / 3; }
  if (S.tab === 'izm' && S.ev != null) $('#ev-' + S.ev)?.scrollIntoView({ block: 'start' });
  else if (scrollTop) scrollTo({ top: 0 });
}

/* ---------------- router ---------------- */
async function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === 'za') { S.slug = null; home(); if (h === 'za') $('#za')?.scrollIntoView(); return; }
  const [slug, rest] = h.split('/');
  if (!IDX.acts.find(a => a.slug === slug)) { home(); return; }
  if (slug !== S.slug) {
    const d = await loadAct(slug);
    setupAct(d); S.slug = slug; S.key = null; S.si = ST.length - 1; S.ev = null; S.q = ''; S.a = S.b = null; S.more = 30; S.cmore = 25;
  }
  const prevKey = S.key;
  if (rest && rest.startsWith('!')) S.tab = rest.slice(1);
  else { S.tab = 'text'; if (rest && A.files[rest]) S.key = rest; }
  renderAct(S.key !== prevKey && S.tab !== 'text' ? true : !rest);
}

/* ---------------- events ---------------- */
function flash(p, t) {
  const el = document.getElementById(t ? `p-${p}-t-${t}` : `p-${p}`); if (!el) return;
  el.classList.add('tgt'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => el.classList.remove('tgt'), 1800);
}
function toast(s) { const t = $('#toast'); t.textContent = s; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 1800); }
async function copy(s) { try { await navigator.clipboard.writeText(s); toast('Копирано'); } catch (e) { toast('Копирането не е разрешено'); } }
document.addEventListener('click', e => {
  const ev = e.target.closest('[data-ev]');
  if (ev && A) {
    S.ev = +ev.dataset.ev;
    if (ev.dataset.go) { S.key = ev.dataset.go; S.tab = 'text'; e.preventDefault(); history.pushState(null, '', '#' + A.slug + '/' + S.key); renderAct(true); return; }
    if (ev.classList.contains('tk')) { S.tab = 'izm'; history.pushState(null, '', '#' + A.slug + '/!izm'); renderAct(); e.preventDefault(); return; }
    if (location.hash === '#' + A.slug + '/!izm') { e.preventDefault(); renderAct(); } return;
  }
  const vd = e.target.closest('[data-si]'); if (vd) { S.si = +vd.dataset.si; S.tab = 'text'; history.pushState(null, '', '#' + A.slug + (S.key ? '/' + S.key : '')); renderAct(); return; }
  const ck = e.target.closest('[data-cmpk]'); if (ck) { S.a = +ck.dataset.ca; S.b = +ck.dataset.cb; return; }
  const mo = e.target.closest('[data-more]'); if (mo) { S.more += 30; renderAct(); return; }
  const cm = e.target.closest('[data-cmore]'); if (cm) { S.cmore += 25; renderAct(); return; }
  const r = e.target.closest('a.ref[data-k]');
  if (r && r.dataset.k === S.key) { e.preventDefault(); $('#pop').style.display = 'none'; flash(r.dataset.p, r.dataset.t); return; }
  const ct = e.target.closest('.cite'); if (ct) { copy(cite(S.key, ct.dataset.p)); return; }
  const cp = e.target.closest('[data-copy]'); if (cp) copy($('#' + cp.dataset.copy).textContent);
});
document.addEventListener('change', e => {
  if (e.target.id === 'sa' || e.target.id === 'sb') { S.a = +$('#sa').value; S.b = +$('#sb').value; S.cmore = 25; renderAct(); }
});
document.addEventListener('input', e => {
  if (e.target.id === 'hq') { S.q = e.target.value; const pos = e.target.selectionStart; home(); const q = $('#hq'); q.focus(); q.setSelectionRange(pos, pos); }
  if (e.target.id === 'q') {
    S.q = e.target.value; const pos = e.target.selectionStart, inD = !!e.target.closest('details');
    const t = tocHtml(); $('#toc').innerHTML = t; $('#tocd .toc').innerHTML = t;
    const q = inD ? $('#tocd #q') : $('#toc #q'); q.focus(); q.setSelectionRange(pos, pos);
  }
});
function showPop(r) {
  const k = r.dataset.k, p = r.dataset.p, t = r.dataset.t, tx = textAt(k, S.si); if (!tx) return;
  const P = parse(k, tx); let b = '';
  const para = p ? P.paras.find(x => x.num === p) : null;
  if (para && t) { const it = para.items.find(x => x.num === t); b = it ? it.text : ''; }
  else if (para) b = para.text + (para.items.length ? ' ' + para.items.map(i => i.num + '. ' + i.text).join(' ') : '');
  else b = P.paras.map(x => (x.num ? '(' + x.num + ') ' : '') + x.text + ' ' + x.items.map(i => i.num + '. ' + i.text).join(' ')).join(' ');
  if (!b) return; if (b.length > 420) b = b.slice(0, 420) + '…';
  const el = $('#pop'); el.innerHTML = `<b>${esc(title(k, tx) + (p ? ', ал. ' + p : '') + (t ? ', т. ' + t : ''))}</b>${esc(b)}`; el.style.display = 'block';
  const bb = r.getBoundingClientRect(), w = el.offsetWidth, hh = el.offsetHeight;
  el.style.left = Math.max(8, Math.min(innerWidth - w - 8, bb.left)) + 'px';
  el.style.top = (bb.bottom + hh + 12 < innerHeight ? bb.bottom + 8 : bb.top - hh - 8) + 'px';
}
document.addEventListener('mouseover', e => { const r = e.target.closest('a.ref[data-k]'); if (r && A) showPop(r); });
document.addEventListener('mouseout', e => { if (e.target.closest('a.ref')) $('#pop').style.display = 'none'; });
document.addEventListener('focusin', e => { const r = e.target.closest('a.ref[data-k]'); if (r && A) showPop(r); });
document.addEventListener('focusout', e => { if (e.target.closest('a.ref')) $('#pop').style.display = 'none'; });
addEventListener('hashchange', () => { $('#pop').style.display = 'none'; route().catch(fail); });
addEventListener('popstate', () => route().catch(fail));
function fail(err) { view.innerHTML = `<p class="load">Данните не се заредиха (${esc(err.message)}). Презаредете страницата.</p>`; }

loadIndex().then(route).catch(fail);
})();
