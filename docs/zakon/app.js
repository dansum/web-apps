/* Законите във времето. Данните са в data/ (вижте tools/zakon/build_data.py). */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = (n, w) => String(n).padStart(w, '0');
const fmt = d => d ? d.slice(8, 10) + '.' + d.slice(5, 7) + '.' + d.slice(0, 4) : '';
/* the date of an issue; a few recent dates are not in the source */
const dOf = e => e.date ? fmt(e.date) : e.dv.split('/')[1] + ' г.';
const today = () => { const t = new Date(); return t.getFullYear() + '-' + pad(t.getMonth() + 1, 2) + '-' + pad(t.getDate(), 2); };
const LET = 'абвгдежзиклмнопрстуфхцчшщюя';
const GHT = 'https://github.com/lexifina/bulgaria-law/tree/main/';
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);
const view = $('#view');

let IDX = null, TTL = {}, LAWRX = null, GEN2PATH = {}, PATH2SLUG = {}, PATH2GEN = {};
const CACHE = {};
const S = { slug: null, key: null, tab: 'text', si: 0, ev: null, q: '', a: null, b: null, more: 30, cmore: 25 };
let A = null, ST = [], BACK = {}, CMP = null;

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
  [IDX, TTL] = await Promise.all([getJSON('data/index.json'), getJSON('data/titles.json').catch(() => ({}))]);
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
  if (meta.hist) {
    d.H = await getJSON('data/' + slug + '.hist.json', got => { const el = $('#ld'); if (el) el.textContent = `Зареждане на историята на текста… ${(got / 1048576).toFixed(1)} MB`; });
    d.H.keys = A_keys(d);
  }
  CACHE[slug] = d;
  return d;
}
/* every unit in the order of the text, also those that existed only in the past */
function A_keys(d) {
  const out = d.order.slice(), seen = new Set(out);
  for (const k of Object.keys(d.H.u)) if (!seen.has(k)) {
    const m = k.match(/^art-(\d+)/); let pos = out.length;
    if (m) { const j = out.findIndex(x => /^art-(\d+)/.test(x) && x > k); if (j >= 0) pos = j; }
    if (d.enacted) {  // a new unit goes right after the one before it, not under the next chapter heading
      const pre = m ? 'art-' : k.slice(0, k.lastIndexOf('-') + 1);
      const j = out.findLastIndex(x => x.startsWith(pre) && x < k); if (j >= 0) pos = j + 1;
    }
    out.splice(pos, 0, k); seen.add(k);
  }
  return out;
}
function nominative(g) {
  if (!g) return '';
  let t = g.replace(/^Закона /, 'Закон ').replace(/^Кодекса /, 'Кодекс ').replace(/^Конституцията/, 'Конституция');
  t = t.replace(/^Семейния /, 'Семеен ').replace(/^(\S+)ния (кодекс|закон)/, '$1ен $2').replace(/^(\S+)ския (кодекс|закон)/, '$1ски $2');
  return t;
}
function actTitle(a) {
  const dup = IDX.acts.filter(x => x.title === a.title).length > 1;
  return a.title + (dup ? ' (' + a.path.split('/')[1] + (a.till ? ', отменен' : '') + ')' : '');
}

/* ---------------- short titles of the amendments, written by AI (data/titles.json) ---------------- */
const ttl = (slug, dv) => TTL[slug]?.[dv] || '';
const ttlOf = e => ttl(A.slug, e.dv);
const AI_NOTE = '<p class="ainote">Кратките заглавия са анализирани от ИИ и затова може да са грешни.</p>';
/* the themes of a list of amendments, the newest first */
function themes(evs) {
  if (!evs.length) return '';
  const li = e => `<li><a href="#${A.slug}/!izm@${e.dv.replace('/', '-')}">${esc(ttlOf(e) || 'Темата не е известна')}</a> <span class="cnt">${e.date ? fmt(e.date) + ' · ' : ''}ДВ ${esc(e.dv)}</span></li>`;
  const xs = evs.slice().reverse(), N = 12;
  return `<section class="themes"><h2>${xs.length === 1 ? 'Тема на промяната' : 'Теми на промените'}</h2>
  <p class="ainote">Анализирано от ИИ и затова може да е грешно.</p>
  <ul>${xs.slice(0, N).map(li).join('')}</ul>${xs.length > N ? `<details><summary>Още ${xs.length - N}</summary><ul>${xs.slice(N).map(li).join('')}</ul></details>` : ''}</section>`;
}

/* ---------------- a ready prompt for every page: explain it in plain language ---------------- */
const AI_URL = 7000;   // longest encoded prompt that is put in the link
const AI_TEXT = 24000; // longest text that is copied
const AI_CHATS = [['Claude', 'https://claude.ai/new', 'q'], ['ChatGPT', 'https://chatgpt.com/', 'q']];
const phone = matchMedia('(max-width:760px)');
const AI_SLOT = '<div class="aip" id="aip"></div>';
let PROMPT = '';
function cut(t, n) { return t.length > n ? t.slice(0, n) + '\n[Текстът е съкратен. Кажи ми, че не виждаш всичко.]' : t; }
/* text: a string, or a list of lines. A list is shortened so that the prompt fits in the link. */
function setPrompt(what, text) {
  const el = $('#aip'); if (!el) return;
  if (Array.isArray(text)) {
    let n = text.length; const all = n;
    const mk = () => promptOf(what, text.slice(0, n).join('\n') + (n < all ? `\n(Показани са първите ${n} от ${all}.)` : ''), true);
    PROMPT = mk();
    while (n > 1 && encodeURIComponent(PROMPT).length > AI_URL) { n--; PROMPT = mk(); }
  } else PROMPT = promptOf(what, text);
  paintPrompt(el);
}
const promptOf = (what, text, list) => `Обясни ми на прост човешки език ${what}. Не съм юрист.

1. Започни с най-важното в 2–3 изречения.
${list ? '2. Кажи накратко за какво е всяка промяна. Не обяснявай какво значи на практика, ако текстът не го казва. Кратките заглавия са от ИИ и може да са грешни. Датите са на обнародване, а не на влизане в сила.' : '2. Кажи кого засяга и какво значи на практика. Дай един пример от ежедневието.'}
3. Обясни трудните думи.
4. Ползвай само текста по-долу. Ако нещо липсва или не е ясно, кажи го и не гадай.
5. Накрая напомни, че това не е правен съвет и че сроковете и сумите трябва да се проверят в официалния текст.

Страница: ${location.href}

Текст:
${cut(text.trim(), AI_TEXT)}`;
function paintPrompt(el) {
  const enc = encodeURIComponent(PROMPT), fits = enc.length <= AI_URL;
  el.innerHTML = `<b>Обясни тази страница на прост език:</b>
    ${AI_CHATS.map(([n, u, q]) => `<a class="btn" href="${u}${fits ? '?' + q + '=' + enc.replace(/'/g, '%27') : ''}" target="_blank" rel="noopener noreferrer"${fits ? '' : ' data-prompt="1"'}>${fits ? '' : 'Копирай и отвори '}${n}</a>`).join('')}
    <button class="btn" data-prompt="1">Копирай промпта</button>
    ${fits ? '' : '<span class="cnt">Текстът е дълъг за връзка. Бутонът копира промпта, а вие го поставяте в чата.</span>'}
    <details><summary>Виж промпта</summary><pre>${esc(PROMPT)}</pre></details>`;
}
const short = t => { t = t || ''; return t.length > 90 ? t.slice(0, 90).replace(/\s+\S*$/, '') + '…' : t; };
const plain = t => (t || '').replace(/^#+ /gm, '').split(UNK).join('[текстът не е възстановен]').trim();
const evLine = e => `- ${e.date ? fmt(e.date) + ', ' : ''}ДВ, бр. ${e.dv}: ${ttlOf(e) ? ttlOf(e) + '. ' : ''}${e.sum || ''}${e.by ? ' (' + e.by.title + ')' : ''}`;
const evsBetween = (a, b) => A.amend.slice(Math.min(a, b) + 1, Math.max(a, b) + 1).filter(e => !S.cmpk || e.touched.includes(S.cmpk));
function actPrompt() {
  const T = '„' + actTitle(A.meta) + '“';
  if (S.tab === 'izm') {
    const e = S.ev != null ? A.amend[S.ev] : null;
    if (e) return setPrompt(`какво променя в ${T} изменението в „Държавен вестник“, бр. ${e.dv}`, evLine(e) + '\n\nУказания в изменящия закон:\n' + ((e.ops || []).map(o => (o.a ? '[чл. ' + o.a + '] ' : '') + o.t).join('\n') || 'Няма ги в източника.'));
    return setPrompt(`последните изменения в ${T}`, A.amend.slice(-15).reverse().map(e => `- ${e.date ? fmt(e.date) + ', ' : ''}ДВ ${e.dv}: ${ttlOf(e) || 'темата не е известна'}. ${short(e.sum)}`));
  }
  if (S.tab === 'sr' && (A.H || A.commits.length > 1)) {
    const c = CMP;
    return setPrompt(`какво се е променило в ${T} между две дати`, `Първи текст: ${c.la}\nВтори текст: ${c.lb}\n\nТеми на промените (заглавията са от ИИ и може да са грешни):\n${c.evs.slice().reverse().map(e => '- ' + (ttlOf(e) || 'без заглавие') + ' (ДВ, бр. ' + e.dv + ')').join('\n') || '- няма'}\n\nПроменени разпоредби: ${c.changed.length}\n\n`
      + c.changed.map(([k, x, y]) => `=== ${label(k)} ===\nПърви текст:\n${x === null && A.H ? '[текстът не е възстановен]' : plain(x || '') || '[няма я]'}\n\nВтори текст:\n${y === null && A.H ? '[текстът не е възстановен]' : plain(y || '') || '[няма я]'}`).join('\n\n'));
  }
  if (S.tab === 'vr') {
    const nm = p => { const a = IDX.acts.find(x => x.slug === (PATH2SLUG[p] || p)); return a ? actTitle(a) : nominative(PATH2GEN[p] || p); };
    return setPrompt(`как ${T} е свързан с други закони и защо това е важно`, ['Връзки с други закони (в скоби: колко пъти името се среща в текста)'].concat(
      A.meta.in.slice(0, 5).map(([p, n]) => `- ${nm(p)} го назовава (${n})`), A.meta.out.slice(0, 20).map(([p, n]) => `- той назовава ${nm(p)} (${n})`)));
  }
  const ny = notYet(S.key), c = curState(S.key), when = S.at != null && A.H ? evName(S.at) : 'в редакцията от ' + fmt(ST[S.si].date);
  setPrompt(`${label(S.key).replace(/^[А-Я](?=[а-я])/, c => c.toLowerCase())} от ${T}`, `Текст ${when}:\n` + (S.at != null ? (filledAt(S.key, S.at).length ? 'Част от промените в този текст е нанесена от ИИ. ' : '') + 'Това не е официален текст. Сглобен е от програма и може да има грешки. Кажи ми го в отговора.\n' : '') + (ny ? `Част от текста още не е в сила. Промяната влиза в сила на ${fmt(ny[1])}. Кажи ми го в отговора.\n` : '') + (MONEY.test(c.t || '') ? EURO + ' Кажи ми го в отговора.\n' : '') + (c.t && voidText(S.key, c.t) ? voidText(S.key, c.t) + ' Кажи ми го в отговора.\n' : '') + (c.t ? plain(c.t) : 'Текстът към тази дата липсва или не е възстановен.'));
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
const latest = k => {
  if (A.enacted || laterOf(k).length) { const hs = A.H.u[k] || []; for (let i = hs.length - 1; i >= 0; i--) if (typeof hs[i][1] === 'string') return hs[i][1]; }
  const vs = A.files[k] || []; for (let i = vs.length - 1; i >= 0; i--) if (vs[i].text) return vs[i].text;
  const hs = A.H?.u[k] || []; for (let i = hs.length - 1; i >= 0; i--) if (typeof hs[i][1] === 'string') return hs[i][1];
  return '';
};
/* codes kept only as enacted: "today" is the text rebuilt up to the last known amendment */
const nowAt = (k = S.key) => A.enacted || laterOf(k).length ? A.amend.length - 1 : null;
/* amendments newer than the text in the source: the program applies them to it */
const laterOf = k => A.H ? A.amend.filter(e => e.later && (!k || e.touched.includes(k))) : [];
const exists = k => !!(A.files[k] || A.H?.u[k]);

/* ---------------- model: the text at the date of each amendment (data/*.hist.json, tools/zakon/consolidate.py) ---------------- */
const UNK = '⟨?⟩';
function hAt(k, i) { const s = A.H.u[k]; if (!s) return 0; let r = 0; for (const [j, t] of s) { if (j <= i) r = t; else break; } return r; }
/* the unit as shown now: {t: text or null, st: ok | part | unk | abs} */
function curState(k) {
  if (S.at != null && A.H) { const t = hAt(k, S.at); return t === 0 ? { t: null, st: 'abs' } : t === null ? { t: null, st: 'unk' } : { t, st: t.includes(UNK) ? 'part' : 'ok' }; }
  const t = textAt(k, S.si); return { t, st: t ? 'ok' : 'abs' };
}
const curText = k => curState(k).t;
const keysNow = () => S.at != null && A.H ? A.H.keys : A.order;
const dvh = i => A.amend[i].dv.replace('/', '-');
/* address of a unit; a chosen past date stays in it */
const uh = k => '#' + A.slug + '/' + k + (S.at != null && A.H && S.at !== nowAt() ? '@' + dvh(S.at) : '');  // nowAt(): is the unit on the screen in its latest text
const cmpH = (a, b, k) => '#' + A.slug + '/!sr@' + (A.H ? dvh(a) + '..' + dvh(b) : 'r' + a + '..r' + b) + (k ? '/' + k : '');
const evH = i => '#' + A.slug + '/!izm@' + dvh(i);
const evName = i => { const e = A.amend[i]; return i === 0 ? `при обнародването (${e.date ? fmt(e.date) + ', ' : ''}ДВ, бр. ${e.dv})` : `след изменението ${e.date ? 'от ' + fmt(e.date) + ' ' : ''}(ДВ, бр. ${e.dv})`; };
const evOpt = i => { const e = A.amend[i]; return (e.date ? fmt(e.date) + ' · ' : '') + (i === 0 ? 'обнародване ДВ ' : 'след ДВ ') + e.dv; };

const evOptT = i => evOpt(i) + (ttlOf(A.amend[i]) && i ? ' · ' + ttlOf(A.amend[i]) : '');

/* ---------------- entry into force (tools/zakon/inforce.py) ---------------- */
const plus3 = d => { if (!d) return null; const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 4); return x.toISOString().slice(0, 10); };
const F_SRC = { n: 'според бележката в днешния текст', a: 'според заключителните разпоредби на изменящия закон', k: 'изменящият закон не казва друго, затова влиза в сила на четвъртия ден: 3 дни след обнародването, без да се брои денят на обнародването (чл. 5, ал. 5 от Конституцията)' };
const F_WHY = {
  parts: 'Различни части от разпоредбата влизат в сила на различни дати.',
  partial: 'Изменящият закон има общо правило и изключения за отделни части на своите параграфи. Програмата не може да прецени дали тази промяна е от изключенията.',
  which: 'Параграфите на изменящия закон влизат в сила на различни дати, а не е ясно кой от тях променя разпоредбата.',
  expr: 'Датата зависи от друго събитие, а не е записана като дата.',
  acts: 'В този брой на „Държавен вестник“ разпоредбата е променена от няколко закона с различни дати на влизане в сила.',
};
const fCand = c => c.map(([d, w]) => d ? `${fmt(d)}${w ? ' (' + esc(w.replace(/\.$/, '')) + ')' : ''}` : esc(w.replace(/\.$/, ''))).join('; ');
/* when the change of unit k at event i entered into force */
function forceHtml(k, i) {
  const r = A.H?.f?.[k]?.find(x => x[0] === i);
  if (!r) return '';
  const [, d, s, c, w] = r;
  if (s === 'u') return `<div class="force u"><b>В сила от: не е ясно.</b> Възможни дати: ${fCand(c || [])}. ${esc(F_WHY[w] || '')}</div>`;
  if (s === 'x') { const p = plus3(A.amend[i].date); return `<div class="force u"><b>В сила от: не е известно.</b> Изменящият акт не е в източника.${p ? ` Ако той не казва друго, датата е ${fmt(p)} (3 дни след обнародването).` : ''}</div>`; }
  return `<div class="force"><b>${d > today() ? 'Ще влезе в сила на' : 'В сила от'} ${fmt(d)}</b> <span class="cnt">· ${esc(F_SRC[s] || '')}${s === 'n' && w ? `. Датата е само за ${esc(w)}. За другите промени в члена бележките не дават отделна дата` : ''}</span></div>`;
}
/* a published change that is not in force yet: [event, date] of the earliest one in the shown text */
function notYet(k) {
  const past = S.at != null && A.H && S.at !== nowAt(k), t = past ? A.amend[S.at].date || today() : today();
  return (A.H?.f?.[k] || []).filter(x => x[1] && x[1] > t && x[0] > 0 && (S.at == null || x[0] <= S.at)).sort((x, y) => x[0] - y[0])[0] || null;
}
function notYetHtml(k) {
  const x = notYet(k); if (!x) return '';
  if (x[1] <= today()) return `<div class="note warn"><b>Към ${fmt(A.amend[S.at].date)} част от този текст още не е била в сила.</b> Промяната от ДВ, бр. ${esc(A.amend[x[0]].dv)} е в сила от ${fmt(x[1])}. Дотогава е важал предишният текст. <a href="#${A.slug}/${k}@${dvh(x[0] - 1)}">Виж предишния текст</a></div>`;
  return `<div class="note warn"><b>Внимание: част от този текст още не е в сила.</b> Промяната от ДВ, бр. ${esc(A.amend[x[0]].dv)} влиза в сила на ${fmt(x[1])}. Дотогава важи предишният текст. <a href="#${A.slug}/${k}@${dvh(x[0] - 1)}">Виж предишния текст</a></div>`;
}
/* the general date of a whole amendment */
function evForceHtml(i) {
  const f = A.H?.ef?.[i];
  if (!f || i === 0) return '';
  const [d, l, x] = f;
  const exc = x ? ` За ${plural(x, 'част', 'части')} от изменящия закон датата е друга. Вижте датата при всяка разпоредба.` : '';
  if (!d && l === 'k') return `<p class="force">В сила 3 дни след обнародването, защото законът не определя друга дата. Датата на броя не е в източника.${exc}</p>`;
  if (d && l === 'k') return `<p class="force">${d > today() ? 'Ще влезе в сила на' : 'В сила от'} ${fmt(d)}: законът не определя обща дата, затова влиза в сила 3 дни след обнародването.${exc}</p>`;
  if (d) return `<p class="force">${d > today() ? 'Ще влезе в сила на' : 'В сила от'} ${fmt(d)}${l ? ' (' + esc(l.replace(/\.$/, '')) + ')' : ''}.${exc}</p>`;
  if (l) return `<p class="force u">В сила ${esc(l.replace(/\.$/, ''))}. Точната дата не е записана в закона.${exc}</p>`;
  const p = plus3(A.amend[i].date);
  return `<p class="force u">Датата на влизане в сила не е известна: изменящият акт не е в източника.${p ? ` Ако той не казва друго, датата е ${fmt(p)}.` : ''}</p>`;
}
/* why the text of unit k at event i is not known */
const U_WHY = {
  noact: dv => `Изменението в ДВ, бр. ${dv} е направено с акт, който не е в източника.`,
  rew: dv => `Изменението в ДВ, бр. ${dv} дава само новия текст („се изменя така“, отмяна или заличаване). От него старият текст не може да се изведе.`,
  unparsed: dv => `Програмата не разчете указанието в изменението в ДВ, бр. ${dv}.`,
  renum: dv => `Бележката за изменението в ДВ, бр. ${dv} сочи днешните номера на алинеите и точките, а по-късно номерата са сменени.`,
  notes: dv => `Бележката в текста казва, че разпоредбата е изменена в ДВ, бр. ${dv}, но указанието не е намерено в изменящия акт.`,
  noexpl: dv => `Указанието за изменението в ДВ, бр. ${dv} не е намерено, а текстът няма бележки, които да покажат какво е сменено.`,
  other: dv => `Указанието за изменението в ДВ, бр. ${dv} не дава достатъчно, за да се изведе старият текст.`,
};
function unkWhy(k, i) {
  if ((A.H?.confl?.[k] || []).includes(i)) return 'Двата начина на възстановяване (назад от днешния текст и напред от по-стар официален текст) дават различен текст. Затова не е показан нито един.';
  const w = (A.H?.why?.[k] || []).find(([j]) => j > i);
  return w ? (U_WHY[w[1]] || U_WHY.other)(A.amend[w[0]].dv) : A.enacted ? 'Някое от указанията на изменящите закони не може да се приложи сигурно от програма.' : '';
}
function title(k, t) {
  if (k === 'preambyl') return 'Преамбюл';
  const m = (t || '').match(/^# (.+)/); return m ? m[1].trim() : k;
}
const label = k => title(k, latest(k));
/* '94', 'а1' -> art-094-01-01 */
const artKey = (n, l) => l === 'й' ? 'art-' + pad(n, 3) + '-09-00' : 'art-' + pad(n, 3) + (l ? '-' + pad(LET.indexOf(l[0]) + 1, 2) + (l[1] ? '-' + pad(l.slice(1), 2) : '') : '');
function keyOf(n, l) { const k = artKey(n, l); return exists(k) ? k : null; }
function artNum(k) { const m = k.match(/^art-(\d+)(?:-(\d+)(?:-(\d+))?)?$/); return m ? String(+m[1]) + (m[3] === '00' ? 'й' : m[2] ? LET[+m[2] - 1] || '' : '') + (+m[3] ? +m[3] : '') : null; }

/* ---------------- rule 1: legislator's notes ---------------- */
const ACTS = [[/обявен[аио]?\s+за\s+противоконституционн/i, 'обявена за противоконституционна'], [/предишн[аиео]\s+((?:ал|т|чл)\.\s*[\dа-я]+)/i, 'преномерирана (предишна $1)'], [/отм\./i, 'отменена'], [/изм\.\s*и\s*доп\./i, 'изменена и допълнена'], [/доп\./i, 'допълнена'], [/изм\./i, 'изменена'], [/загл\./i, 'изменено заглавие'], [/(^|[^а-яА-Я])нов[аио]?([^а-яА-Я]|$)/i, 'създадена']];
function events(note) {
  const out = []; let prev = 0, act = null, m;
  const rx = /бр\.\s*(\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.|\d{1,2}\s+[а-я]+\s+)?(\d{4})\s*г\./g;
  while ((m = rx.exec(note))) {
    const seg = note.slice(prev, m.index);
    for (const [r, a] of ACTS) { const x = seg.match(r); if (x) { act = a.replace('$1', x[1] || ''); break; } }
    const tail = note.slice(rx.lastIndex).match(/^,?\s*в сила от (\d{1,2})\.(\d{1,2})\.(\d{4})/);
    out.push({ act: act || 'изменена', dv: (+m[1]) + '/' + m[2], from: tail ? pad(tail[1], 2) + '.' + pad(tail[2], 2) + '.' + tail[3] : null, court: /противоконст|РКС|Решение/.test(seg) });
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
      return i != null ? `<a class="chip${e.court ? ' court' : ''}" href="${evH(i)}" title="${esc(n)}">${t}</a>` : `<span class="chip${e.court ? ' court' : ''}" title="${esc(n)}">${t}</span>`;
    }).join('');
  }).join('') + '</div>';
}

/* ---------------- provisions declared unconstitutional ---------------- */
const dvN = dv => { const [n, y] = dv.split('/'); return +y * 1000 + +n; };
const V_RX = /(изречени[ея][^,;()]{0,30}|(?:изм|доп|нов[аои]?)\.?\s+от\s+ДВ,\s*бр\.\s*\d+\s+от\s+\d{4}\s*г\.\s+е\s+)?обяв(?:ен[аои]?|ени)\s+за\s+противоконституцион[а-я]+((?:(?!бр\.).)*)бр\.\s*(\d+)\s+от\s+(\d{4})/i;
/* {dv, all, am, txt} of a legislator's note, or null when the provision has been changed after the decision */
function voidOf(note) {
  const m = note.match(V_RX); if (!m) return null;
  const rest = note.slice(m.index + m[0].length).replace(/в сила от [\d.]+/g, '');
  if (/(?:^|[^а-я])(?:изм|нов[аои]?|отм)(?:\.|\s|,)/i.test(rest)) return null;
  const am = /\sе\s+$/.test(m[1] || ''), all = !m[1] && !/част|относно|предл|думи/i.test(m[2]);
  const q = m[2].match(/["„“]([^"”“]+)["”“]/);
  return { dv: +m[3] + '/' + m[4], all, am, txt: q ? q[1] : (m[1] && !am ? m[1].trim() : '') };
}
const voidHtml = v => `<span class="void">${v.all ? 'Обявено за противоконституционно' : v.am ? 'Едно от измененията на този текст е обявено за противоконституционно' : v.txt ? 'Част от текста („' + esc(v.txt.replace(/^["„]|["“”]$/g, '')) + '“) е обявена за противоконституционна' : 'Част от този текст е обявена за противоконституционна'}${v.dv ? ` (ДВ, бр. ${esc(v.dv)})` : ''}${v.am ? '. Проверете дали текстът тук го отчита.' : v.all ? ', не се прилага' : ' и не се прилага'}</span>`;
/* decisions of 2026 that the texts in the source do not mention: read from the decisions themselves (caselaw/2026) */
const VOID_MORE = {
  'zakon-2007-dv041-3690': { dv: '60/2026', u: { 'art-251-02': 'в ал. 2, изречение първо: „както и за производства за нарушения на чл. 15 от Закона за защита на конкуренцията“', 'art-251-03': 'ал. 1, т. 6', 'art-251-04': 'в ал. 2: „или нарушения на чл. 15 от Закона за защита на конкуренцията“, и цялата ал. 9' } },
  'zakon-2018-dv062-zaridsnpnp': { dv: '70/2026', u: { 'art-004': 'в ал. 3: „с изключение на тези по глава четвърта „а““', 'art-027-01': 'в ал. 3: „както и в лице, извършващо съхраняване, транспорт или търговия на едро и дребно с нефт и продукти от нефтен произход“', 'art-027-03': 'части от ал. 1, т. 1 и от ал. 10, както и целите ал. 3 – 9' } },
  'zakon-2007-dv064-4034': { dv: '99/2026', u: { 'art-218': 'в ал. 2: „60 на сто от основното месечно възнаграждение на народен представител“' } },
};
const voidMore = k => { const x = VOID_MORE[A.slug]; return x && x.u[k] && (S.at == null || S.at === nowAt(k) || dvN(A.amend[S.at].dv) >= dvN(x.dv)) ? [x.dv, x.u[k]] : null; };
/* the notes are only in the latest text: for a past date they are taken from it, when the decision had been published */
function pastVoids(k, P) {
  if (S.at == null || !A.H) return;
  const N = parse(k, A.files[k] ? latest(k) : ''), at = dvN(A.amend[S.at].dv);
  const ok = ns => ns.map(voidOf).filter(v => v && dvN(v.dv) <= at);
  P.voids = ok(N.art);
  for (const p of P.paras) {
    const q = N.paras.find(x => x.num === p.num && x.sec === p.sec); if (!q) continue;
    p.voids = ok(q.notes);
    for (const it of p.items) { const j = q.items.find(x => x.num === it.num); if (j) it.voids = ok(j.notes); }
  }
}
const voids = x => (x.voids || x.notes.map(voidOf).filter(Boolean)).map(voidHtml).join('');

function voidText(k, t) {
  const P = parse(k, t); pastVoids(k, P); const out = [], vm = voidMore(k);
  const add = (x, where) => { for (const v of x.voids || (x.notes || []).map(voidOf).filter(Boolean)) out.push(`${where}: ${v.all ? 'обявено за противоконституционно' : 'част от текста е обявена за противоконституционна'} (ДВ, бр. ${v.dv}), не се прилага.`); };
  add({ notes: P.art, voids: P.voids }, 'Целият член');
  for (const p of P.paras) { add(p, p.num ? 'Ал. ' + p.num : 'Текстът'); for (const it of p.items) add(it, (p.num ? 'Ал. ' + p.num + ', ' : '') + 'т. ' + it.num); }
  if (vm) out.push(`Обявено за противоконституционно (ДВ, бр. ${vm[0]}), не се прилага: ${vm[1]}.`);
  return out.join(' ');
}

/* ---------------- what the reader should know about this text ---------------- */
const MONEY = /\d[\d ]*\s*(?:лв\.|лева)|(?:хил\.|хиляди|млн\.|милиона?)\s+(?:лв\.|лева)/;
const EURO = 'Сумите в левове се смятат за суми в евро от 1 януари 2026 г.: разделете на 1,95583 (чл. 11 – 13 от Закона за въвеждане на еврото в Република България). Проверете дали законът вече не определя нова сума.';
const CRISIS = '<b>В опасност ли сте? Обадете се на 112.</b> ';
const ADVICE = {
  'zakon-2005-dv027-zzdnzidbgsg': CRISIS + 'Молба за защита от домашно насилие се подава в съда до 3 месеца от случая, а при обективна пречка – до 6 месеца (чл. 10 от закона). При подаване не се плаща такса.',
  'zakon-2003-dv046-zbth': CRISIS, 'zakon-2000-dv048-zzd': CRISIS,
  'kodeks-1968-dv026-nk': 'За престъпление важи законът, който е бил в сила в деня на извършването. Ако законът се промени, преди присъдата да влезе в сила, прилага се по-благоприятният (чл. 2 от Наказателния кодекс). Проверете и датата на влизане в сила.',
  'zakon-1969-dv092-zann': 'За нарушение важи законът, който е бил в сила в деня на извършването. Ако законът се промени, преди наказателното постановление да влезе в сила, прилага се по-благоприятният (чл. 3 от закона). Проверете и датата на влизане в сила.',
};
const ADVICE_U = {
  'zakon-2006-dv095-2858/art-022-03': '<b>За 2026 г. сумите са други.</b> Според § 3 от Закона за държавния бюджет за 2026 г. (ДВ, бр. 69/2026) облекчението е 3067,75 евро за едно дете, 6135,50 евро за две и 9203,25 евро за три и повече деца.',
  'zakon-2006-dv095-2858/art-022-04': '<b>За 2026 г. сумата е друга:</b> 6135,50 евро според § 3 от Закона за държавния бюджет за 2026 г. (ДВ, бр. 69/2026).',
  'kodeks-1986-dv026-kt/art-358': '<b>Сроковете за дело са кратки.</b> При уволнение попитайте веднага адвокат, синдикат или Инспекцията по труда.',
  'kodeks-1986-dv026-kt/art-344': '<b>Сроковете за дело са кратки</b> (чл. 358). При уволнение попитайте веднага адвокат, синдикат или Инспекцията по труда.',
};
function adviceHtml(k, tx) {
  const vm = voidMore(k), out = [];
  if (A.meta.till) out.push(`<b>Този кодекс е отменен.</b> Заменен е с нов, обнародван в ДВ, бр. ${esc(A.meta.till)}.`);
  if (ADVICE[A.slug]) out.push(ADVICE[A.slug]);
  if (ADVICE_U[A.slug + '/' + k] && (S.at == null || S.at === nowAt(k))) out.push(ADVICE_U[A.slug + '/' + k]);
  if (vm) out.push(`<b>Обявено за противоконституционно и не се прилага</b> (решение на Конституционния съд, ДВ, бр. ${esc(vm[0])}): ${esc(vm[1])}.`);
  let h = out.map(x => `<div class="note warn">${x}</div>`).join('');
  if (MONEY.test(tx || '')) h += `<div class="note">${EURO}</div>`;
  return h;
}
/* the last known wording of what is not rebuilt: the whole unit, or its lines marked with ⟨?⟩ */
function lastKnown(k, at) {
  const s = (A.H?.u[k] || []).filter(([i]) => i <= at);
  const cur = s.length ? s[s.length - 1][1] : 0;
  if (cur === 0) return '';
  const dv = i => esc(A.amend[i].dv), after = j => s[j + 1] ? s[j + 1][0] : s[j][0];
  const box = (j, what, body) => `<details class="lk"><summary>Последният известен текст${what}</summary><div class="note warn"><b>Това е старият текст, преди ДВ, бр. ${dv(after(j))}. Той вече е променен.</b> Програмата не можа да приложи промяната. <a href="${evH(after(j))}">Виж указанието</a> и проверете в „Държавен вестник“.</div><div class="law">${body}</div></details>`;
  if (cur === null) {
    for (let j = s.length - 1; j >= 0; j--) if (typeof s[j][1] === 'string') return box(j, '', s[j][1].split('\n').slice(1).filter(x => x.trim()).map(x => `<div class="p">${unkify(esc(x.replace(/^## /, '')))}</div>`).join(''));
    return '';
  }
  const lines = t => { const m = new Map(); let al = ''; for (const l of t.split('\n').slice(1)) { const a = l.match(/^\((\d+[а-я]?)\)/), b = l.match(/^(\d+[а-я]?\.|[а-я]\))/); if (a) al = a[0]; const id = a ? a[0] : b ? al + ' ' + b[0] : ''; if (id && !m.has(id)) m.set(id, l); } return m; };
  const gaps = [...lines(cur)].filter(([, l]) => l.includes(UNK)).map(([id]) => id);
  return gaps.slice(0, 12).map(id => {
    for (let j = s.length - 2; j >= 0; j--) {
      if (typeof s[j][1] !== 'string') continue;
      const l = lines(s[j][1]).get(id);
      if (l && !l.includes(UNK)) return box(j, ' на ' + (id.startsWith('(') ? 'ал. ' + id.slice(1).replace(/\)\s*/, ', т. ').replace(/, т\. $/, '') : id), `<div class="p">${esc(l)}</div>`);
    }
    return '';
  }).join('');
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
    let s = L[i].replace(/—{5,}/g, ' ').trim(); if (!s) continue;
    if (/^-{5,}$/.test(s)) { if (A.slug === 'konstitutsiya') struck = !struck; continue; }  // only there the lines enclose repealed text; elsewhere they are a separator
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
const RX = /(?<![а-яА-Я])(?:чл\.\s*(\d+)([абвгдежзийклмнопрстуфхцчшщюя]\d{0,2})?(?:,\s*ал\.\s*(\d+))?(?:,\s*т\.\s*(\d+))?|ал\.\s*(\d+)(?:,\s*т\.\s*(\d+))?|т\.\s*(\d+))/g;
const EXT = /^\s*(?:от|на)\s+(?!тази|настоящ|този)[А-Я„"]/;
function refsSeg(k, seg, ctxP, nextPath) {
  return esc(seg).replace(RX, (m, an, al, ap, at, pp, pt, ti, off, str) => {
    if (an && EXT.test(str.slice(off + m.length).replace(/&quot;/g, '"'))) {
      const rest = str.slice(off + m.length);
      if (nextPath && /^\s*(?:от|на)\s*$/.test(rest)) {
        const slug = PATH2SLUG[nextPath];
        if (slug) return `<a class="ref" href="#${slug}/${artKey(an, al)}">${m}</a>`;
      }
      return m;
    }
    let tk = k, p = null, t = null;
    if (an) { tk = keyOf(an, al); p = ap || null; t = at || null; } else if (pp) { p = pp; t = pt || null; } else { p = ctxP; t = ti; }
    if (!tk) return m;
    return `<a class="ref" href="${uh(tk)}" data-k="${tk}" data-p="${p ?? ''}" data-t="${t ?? ''}">${m}</a>`;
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
  for (const k of keysNow()) { const t = curText(k); if (!t || isHead(k)) continue; for (const x of outRefs(k, t)) (BACK[x] = BACK[x] || []).push(k); }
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
const NOSRC = /Източникът не дава текста/;
const unsure = (x, y) => x === null || y === null || (x || '').includes(UNK) !== (y || '').includes(UNK);
function diffTable(a, b) {
  const cl = t => body(t).map(l => l.replace(/^## /, '')), la = cl(a), lb = cl(b);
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
  const first = t => body(t).filter(l => !l.startsWith('## '))[0] || '';
  if (/^\(?отм\./i.test(first(b)) && !/^\(?отм\./i.test(first(a))) return 'Разпоредбата е отменена.';
  const key = p => p.num || p.sec || '';
  /* paragraphs are matched by their content first, so that a renumbered paragraph is not "changed" */
  const sig = p => JSON.stringify([p.text, p.items.map(x => x.text)]);
  const freeB = new Map();
  pb.paras.forEach(p => { const s = sig(p); freeB.set(s, (freeB.get(s) || []).concat([p])); });
  const lostA = [];
  let renum = 0;
  for (const p of pa.paras) {
    const xs = freeB.get(sig(p));
    if (xs && xs.length) { const q = xs.shift(); if (key(q) !== key(p)) renum++; } else lostA.push(p);
  }
  const newB = [...freeB.values()].flat();
  const add = [], del = [], chg = [];
  const lostN = new Set(lostA.map(key));
  for (const p of newB) { if (lostN.has(key(p))) { chg.push(key(p)); lostN.delete(key(p)); } else add.push(key(p)); }
  for (const n of lostN) del.push(n);
  /* "изменена ал. 1, ал. 2" / "изменен текстът" (the text of an article without paragraphs) */
  const phr = (stem, xs) => { const n = xs.filter(Boolean), p = []; if (n.length) p.push(stem + 'а ' + n.map(x => 'ал. ' + x).join(', ')); if (xs.includes('')) p.push(stem + ' текстът'); return p.join('; '); };
  const parts = [];
  if (chg.length) parts.push(phr('изменен', chg));
  if (add.length) parts.push(phr('добавен', add));
  if (renum) parts.push(plural(renum, 'алинея е преномерирана', 'алинеи са преномерирани'));
  if (del.length) parts.push(phr('махнат', del));
  const ops = lcs(words(body(a).join(' ')), words(body(b).join(' ')));
  let w = '';
  if (ops && !(a + b).includes(UNK)) { const p = ops.filter(o => o[0] === '+').length, m = ops.filter(o => o[0] === '-').length; w = ` (+${p} / −${m} думи)`; }
  if (!parts.length) { if ((a + b).includes(UNK)) return 'Част от стария текст не е възстановена, затова не знаем какво точно е променено.'; parts.push('променени са бележки или оформление'); }
  const s = parts.join('; '); return s[0].toUpperCase() + s.slice(1) + w + '.';
}

/* ---------------- home ---------------- */
const ABBR = { 'zakon-2018-dv015-77846': 'ЗПФИ', 'zakon-2015-dv062-15435': 'ЗВПКИИП', 'zakon-2011-dv077-13584': 'ЗДКИСДПКИ', 'zakon-2012-dv045-13789': 'ЗВСН', 'zakon-2025-dv054-165936': 'ЗПКА', 'zakon-2019-dv098-157029': 'ЗМГО', 'zakon-2016-dv095-42141': 'ЗНФО', 'zakon-2022-dv025-163886': 'ЗПО', 'zakon-2025-dv050-165829': 'ЗЛОККК', 'zakon-2021-dv021-163480': 'ЗДСИЦДС', 'zakon-2018-dv021-77744': 'ЗЕСМФИ', 'zakon-2013-dv015-14101': 'ЗЗНН', 'zakon-2005-dv027-15110': 'ЗГМО', 'zakon-2015-dv061-15267': 'ЗНСО', 'zakon-2015-dv079-15269': 'ЗДАР', 'zakon-2008-dv013-4752': 'ЗППК', 'zakon-2016-dv033-15672': 'ЗТМТМ', 'zakon-2012-dv014-13706': 'ЗСВДЗН', 'zakon-2011-dv026-10078': 'ЗЕКПСОИТДУ', 'zakon-2024-dv039-165305': 'ЗННИИ', 'zakon-2016-dv076-42247': 'ЗПМПЗФИ', 'zakon-2015-dv101-15516': 'ЗУСЕСИФ', 'zakon-2006-dv055-2160': 'ЗФ', 'zakon-2008-dv043-5130': 'ЗОПОЕЩ', 'zakon-2021-dv021-163316': 'ЗИП', 'zakon-2011-dv008-9867': 'ЗБАБХ', 'zakon-2017-dv085-74375': 'ЗДП', 'zakon-2016-dv103-42252': 'ЗПТ', 'zakon-2010-dv015-9749': 'ЗПИИРКОРНФС', 'zakon-2010-dv015-9812': 'ЗДПУ', 'zakon-2012-dv020-13761': 'ЗРВСРБ', 'zakon-2006-dv029-1639': 'ЗГК', 'zakon-2015-dv062-15143': 'ЗГВБ', 'zakon-2005-dv046-385': 'ЗЕЕЗА', 'zakon-2018-dv016-77874': 'ЗЕЗР', 'zakon-2026-dv016-166718': 'ЗОИБПАУ', 'zakon-2007-dv057-3920': 'ЗНАФ', 'zakon-2019-dv045-156895': 'ЗПИИСАНЛС', 'zakon-2007-dv078-4183': 'ЗДипС', 'zakon-2015-dv088-15268': 'ЗВР', 'zakon-2020-dv009-156960': 'ЗМР', 'zakon-2012-dv025-13783': 'ЗПИИСРРП', 'zakon-2006-dv033-1708': 'ЗДФИ', 'zakon-2019-dv079-157027': 'ЗППр', 'zakon-2005-dv018-14899': 'ЗРВКУ', 'zakon-2006-dv075-2527': 'ЗСОМФ', 'zakon-2011-dv048-12703': 'ЗВП', 'zakon-2005-dv103-1178': 'ЗМец', 'zakon-2016-dv033-15441': 'ЗПИИАНМПП', 'zakon-2007-dv089-4376': 'ЗПоч', 'zakon-2008-dv098-10763': 'ЗНО', 'zakon-2005-dv074-820': 'ЗЗШОС', 'zakon-2010-dv019-9826': 'ЗДПД', 'zakon-2008-dv098-10760': 'ЗДФГУДПС', 'zakon-2008-dv050-5256': 'ЗРР', 'zakon-2006-dv106-3040': 'ЗУЗСО', 'zakon-2005-dv034-15233': 'ЗОД', 'zakon-2007-dv048-3805': 'ЗУЧК', 'zakon-2005-dv088-993': 'ЗНС', 'zakon-2019-dv028-156840': 'ЗЗТТ', 'zakon-2016-dv044-19126': 'ЗЦОРХВ', 'zakon-2006-dv108-3061': 'ЗКСт', 'zakon-2009-dv037-20604': 'ЗПР', 'zakon-2015-dv061-15270': 'ЗУФСЗНС', 'zakon-2012-dv040-13918': 'ЗСВТС', 'zakon-2006-dv068-2394': 'ЗДФО', 'zakon-2015-dv041-15289': 'ЗЕЗЗ', 'zakon-2004-dv037-21121': 'ЗГВРСНР', 'zakon-2011-dv099-13732': 'ЗБТА', 'zakon-2006-dv021-1523': 'ЗФУКПС', 'zakon-2004-dv103-18357': 'ЗЗЛЗВНП', 'zakon-2008-dv043-5134': 'ЗББР', 'zakon-2015-dv029-15213': 'ЗФСАКМ', 'zakon-2005-dv027-15109': 'ЗВВ', 'zakon-2008-dv102-12061': 'ЗИТ', 'zakon-2009-dv019-16943': 'ЗТранс', 'zakon-2011-dv026-10073': 'ЗУТОССР', 'zakon-1949-dv182-zls': 'ЗЛС', 'zakon-2000-dv010-zzvvhvs': 'ЗЗВВХВС', 'zakon-2006-dv096-zpoopzpeszid': 'ЗПООПЗПЕС', 'zakon-2003-dv020-zppm': 'ЗППМ', 'zakon-1998-dv079-zrkzgt': 'ЗРКЗГТ', 'zakon-2018-dv062-zaridsnpnp': 'ЗАРИДСНПНП', 'zakon-2002-dv046-zi': 'ЗИ', 'zakon-2005-dv100-znaoos': 'ЗНАООС', 'zakon-2005-dv074-zarpodmzidbg': 'ЗАРПОДМ', 'zakon-2000-dv008-zzhokthvtp': 'ЗЗХОКТХВТП', 'zakon-2002-dv047-zski': 'ЗСКИ',
  'zakon-2003-dv008-zkfn': 'ЗКФН', 'zakon-1972-dv094-zgv': 'ЗГВ', 'zakon-1999-dv023-zpb': 'ЗПБ', 'zakon-2014-dv061-zzr': 'ЗЗР', 'zakon-2002-dv063-zbiyae': 'ЗБИЯЕ', 'zakon-2002-dv092-zbn': 'ЗБН', 'zakon-1999-dv086-ztip': 'ЗТИП', 'zakon-2002-dv028-zpsk': 'ЗПСК', 'zakon-2000-dv029-zlr': 'ЗЛР', 'zakon-2020-dv051-zuav': 'ЗУАВ', 'zakon-2005-dv046-zsomsaamslaz': 'ЗСОМСА', 'zakon-1991-dv085-zban': 'ЗБАН', 'zakon-2007-dv031-3514': 'ЗЛПХМ', 'zakon-2007-dv041-3690': 'ЗЕС', 'zakon-2013-dv015-14142': 'ЗПФ', 'zakon-2018-dv020-77832': 'ЗПУПС', 'zakon-2026-dv051-166967': 'ЗПКор', 'zakon-2018-dv027-77757': 'ЗМИП', 'zakon-2010-dv073-9914': 'ЗОБВВПИ', 'zakon-2009-dv025-17813': 'ЗИНЗС', 'zakon-2024-dv070-165589': 'ЗВЕРБ', 'zakon-2016-dv059-20984': 'ЗКНИП', 'zakon-2015-dv035-15191': 'ЗЕЕ', 'zakon-2011-dv035-11317': 'ЗЕВИ', 'zakon-2007-dv046-3791': 'ЗМИ', 'zakon-2012-dv026-13713': 'ЗХаз', 'zakon-2025-dv031-165848': 'ЗИДПУ', 'zakon-2023-dv011-164632': 'ЗЗЛПСПОИН', 'zakon-2008-dv102-12141': 'ЗЗК', 'zakon-2026-dv032-166824': 'ЗОТ', 'zakon-2005-dv091-1027': 'ЗАДС', 'zakon-2021-dv023-163477': 'ЗПЦСЦУПС', 'zakon-2015-dv095-15501': 'ЗСч', 'zakon-2018-dv094-78098': 'ЗКС', 'zakon-2025-dv054-166260': 'ЗНФЛ', 'zakon-2006-dv102-2971': 'ЗЗБ', 'zakon-2018-dv010-77752': 'ЗЧОД', 'zakon-2015-dv012-15118': 'ЗСмП', 'zakon-2006-dv102-2973': 'ЗДРДОПБГДСРСБНА', 'zakon-2016-dv038-15565': 'ЗЕИ', 'zakon-2010-dv038-9818': 'ЗРАСРБ', 'zakon-2021-dv009-163380': 'ЗБЖЕ', 'zakon-2008-dv102-12062': 'ЗНССПЕЕН', 'zakon-2008-dv069-7281': 'ЗКСД', 'zakon-2012-dv031-13844': 'ЗМл', 'zakon-2006-dv051-2096': 'ЗЕТ', 'zakon-2016-dv033-15643': 'ЗРЖМ', 'zakon-2004-dv096-18469': 'ЗООРПСМ', 'zakon-2004-dv110-18126': 'ЗМед', 'zakon-2011-dv016-10068': 'ЗОПБ',
  'zakon-2003-dv107-ze': 'ЗЕ', 'zakon-2006-dv059-zki': 'ЗКИ', 'zakon-2009-dv035-zovs': 'ЗОВСРБ', 'zakon-1998-dv015-zm': 'ЗМ', 'zakon-2005-dv087-zvd': 'ЗВД', 'zakon-2000-dv097-zzht': 'ЗЖТ', 'zakon-1998-dv058-zpzp': 'ЗПЗП', 'zakon-2000-dv012-zmpvvpp': 'ЗМПВВППРБ', 'zakon-2000-dv065-zzh': 'ЗЖ', 'zakon-1997-dv097-znizidbg': 'ЗНИ', 'zakon-2020-dv028-zmdvipornsmg': 'ЗМДВИП', 'zakon-1996-dv100-zoz': 'ЗОЗ', 'zakon-1999-dv083-vz': 'ВЗ', 'zakon-2024-dv013-zbnb': 'ЗБНБ', 'zakon-2003-dv055-zoarakvsd': 'ЗОАРАКСД', 'zakon-2003-dv057-zp': 'ЗПч', 'zakon-1999-dv114-zpptsk': 'ЗППЦК', 'zakon-2007-dv064-4034': 'ЗСВ', 'zakon-2014-dv053-14662': 'ЗМВР', 'zakon-2020-dv052-77797': 'ЗХ', 'zakon-2012-dv053-13631': 'ЗУО', 'zakon-2011-dv019-10047': 'ЗГ', 'zakon-2013-dv030-14039': 'ЗТ', 'zakon-2010-dv018-9663': 'ЗПК', 'zakon-2004-dv055-19994': 'ЗАдв', 'zakon-2008-dv013-4750': 'ЗЗЖ', 'zakon-2005-dv028-15118': 'ЗПП', 'zakon-2009-dv044-21933': 'ЗПУГДВМС', 'zakon-2005-dv079-891': 'ЗПрП', 'zakon-2018-dv105-78259': 'ЗЛП',
  'zakon-1999-dv030-zkvnvp': 'ЗКНВП', 'zakon-2002-dv054-zub': 'ЗУБ', 'zakon-2009-dv019-zkn': 'ЗКН', 'zakon-1996-dv044-zds': 'ЗДС', 'zakon-1996-dv104-znndzidbg': 'ЗННД', 'zakon-2003-dv046-zbth': 'ЗБТХ', 'zakon-1998-dv083-zsolldmzidbg': 'ЗСОЛЛДМ', 'zakon-1973-dv027-zna': 'ЗНА', 'zakon-1998-dv130-za': 'ЗА', 'zakon-1999-dv050-zzrk': 'ЗЗРК', 'zakon-1990-dv021-zukts': 'ЗУКТС', 'zakon-2001-dv034-zedeuuzidbg': 'ЗЕДЕУУ', 'zakon-2006-dv034-ztrryulntszi': 'ЗТР', 'zakon-1995-dv063-zatu': 'ЗАТУРБ', 'zakon-1991-dv050-zpgrrl': 'ЗПГРРЛ', 'zakon-1996-dv035-zozz': 'ЗОЗЗ', 'zakon-1998-dv133-zzt': 'ЗЗТ', 'zakon-2002-dv077-zbr': 'ЗБР', 'zakon-1996-dv045-zchav': 'ЗЧАВ', 'zakon-2000-dv078-zlod': 'ЗЛОД', 'zakon-2001-dv041-zra': 'ЗРА', 'zakon-2000-dv064-zpu': 'ЗПУ', 'zakon-1999-dv082-zap': 'ЗАвП', 'zakon-2000-dv026-zp': 'ЗП', 'zakon-2002-dv045-zzki': 'ЗЗКИ', 'zakon-1993-dv101-zttsti': 'ЗТТСТИ', 'zakon-1999-dv084-zmsp': 'ЗМСП', 'zakon-2018-dv091-zpssi': 'ЗПССИ', 'zakon-1997-dv095-zsrs': 'ЗСРС', 'zakon-2000-dv108-zzdpdpordmuz': 'ЗЗДПДП',
  'zakon-2018-dv086-zfvs': 'ЗФВС', 'zakon-1958-dv013-zbsppmnziibg': 'ЗБППМН', 'zakon-1998-dv153-zch': 'ЗЧРБ', 'zakon-1988-dv060-zodovzidbgsg': 'ЗОДОВ', 'zakon-1996-dv044-zos': 'ЗОС', 'zakon-2009-dv042-zob': 'ЗОБ', 'zakon-2004-dv070-19423': 'ЗЗдр', 'zakon-1999-dv062-zlz': 'ЗЛЗ', 'zakon-1998-dv056-zsp': 'ЗСП', 'zakon-2001-dv112-znz': 'ЗНЗ', 'zakon-1997-dv124-zzbut': 'ЗЗБУТ', 'zakon-2003-dv048-106191': 'ЗОмб', 'zakon-2016-dv013-15520': 'ЗОП', 'zakon-2006-dv105-3005': 'ЗКПО', 'zakon-2009-dv006-14584': 'ЗУЕС', 'zakon-2018-dv105-78250': 'ЗХУ', 'zakon-2019-dv024-156809': 'ЗСУ', 'zakon-2007-dv046-zeu': 'ЗЕУ', 'zakon-1998-dv138-zrt': 'ЗРТ', 'zakon-2002-dv091-zoos': 'ЗООС', 'zakon-1999-dv067-zv': 'ЗВ', 'zakon-2000-dv034-zkir': 'ЗКИР', 'zakon-1991-dv017-zspzz': 'ЗСПЗЗ', 'zakon-2002-dv032-zspd': 'ЗСПД', 'zakon-1996-dv089-znch': 'ЗНЧ', 'zakon-1993-dv056-zapsmp': 'ЗАПСП', 'zakon-1991-dv077-zmsma': 'ЗМСМА', 'zakon-1999-dv067-zds': 'ЗДСл', 'zakon-1969-dv092-zann': 'ЗАНН', 'kodeks-1986-dv026-kt': 'КТ', 'kodeks-1999-dv110-65242': 'КСО', 'kodeks-1968-dv026-nk': 'НК', 'kodeks-2005-dv086-973': 'НПК', 'kodeks-2007-dv059-3951': 'ГПК', 'kodeks-2006-dv030-1655': 'АПК',
  'kodeks-2005-dv105-1225': 'ДОПК', 'kodeks-2009-dv047-22498': 'СК', 'kodeks-2014-dv019-82965': 'ИК', 'kodeks-2011-dv009-10005': 'ИК', 'kodeks-2015-dv102-15535': 'КЗ', 'kodeks-2005-dv103-1172': 'КЗ', 'kodeks-2005-dv042-292': 'КМЧП',
  'kodeks-1970-dv055-ktk': 'КТК', 'zakon-1991-dv048-tz': 'ТЗ', 'zakon-1950-dv275-zzd': 'ЗЗД', 'zakon-1949-dv022-zn': 'ЗН', 'zakon-2006-dv063-zdvds': 'ЗДДС', 'zakon-2001-dv001-zut': 'ЗУТ', 'zakon-1997-dv117-zmdt': 'ЗМДТ',
  'zakon-1998-dv070-zzo': 'ЗЗО', 'zakon-1999-dv020-zdp': 'ЗДвП', 'zakon-2000-dv055-zdoi': 'ЗДОИ', 'zakon-2002-dv001-zzld': 'ЗЗЛД', 'zakon-2015-dv079-15077': 'ЗПУО', 'zakon-1995-dv112-zvo': 'ЗВО', 'zakon-2000-dv048-zzd': 'ЗЗДет',
  'zakon-2000-dv081-zyulnts': 'ЗЮЛНЦ', 'zakon-2006-dv095-2858': 'ЗДДФЛ', 'zakon-2005-dv099-1115': 'ЗЗП', 'zakon-1998-dv093-zbldzidbg': 'ЗБЛД', 'zakon-1999-dv067-zgr': 'ЗГР', 'zakon-1998-dv136-zbg': 'ЗБГ',
  'zakon-2003-dv086-zzdzidbg': 'ЗЗДискр', 'zakon-2005-dv027-zzdnzidbgsg': 'ЗЗДН', 'zakon-1999-dv068-zpoo': 'ЗПОО', konstitutsiya: 'КРБ' };
/* "училище" also finds "училищното" */
const stem = w => w.length > 4 ? w.replace(/(ите|ата|ят|та|то|[аяоеиът])$/, '') : w;
/* a short word only at the beginning of a word: "лов" is not in "условия" */
const has = (t, w) => w.length > 4 ? t.includes(w) : (' ' + t.replace(/[^a-zа-я0-9]+/g, ' ')).includes(' ' + w);
/* every word of the search is in the name, or the search is the short name */
function hit(a) {
  const q = S.q.trim().toLowerCase(), t = a.title.toLowerCase();
  return !q || (ABBR[a.slug] || '').toLowerCase() === q || q.split(/\s+/).every(w => has(t, stem(w)));
}
/* the same search in the topics and in the captions of the articles of all acts (data/caps.json) */
let CAPS = null;
async function homeFind() {
  const q = S.q.trim().toLowerCase(), el = $('#hf'); if (!el) return;
  if (q.length < 2) { el.innerHTML = ''; return; }
  if (!CAPS) { el.innerHTML = '<p class="cnt">Търсене…</p>'; [CAPS, TEME] = await Promise.all([getJSON('data/caps.json'), TEME || getJSON('data/teme.json')]); }
  if (q !== S.q.trim().toLowerCase() || !$('#hf')) return;
  const ws = q.split(/\s+/).map(stem), all = t => { t = t.toLowerCase(); return ws.every(w => has(t, w)); };
  const ts = TEME.filter(x => all(x.name + ' ' + x.desc)), xs = [];
  for (const [s, list] of Object.entries(CAPS)) for (const [k, n, c] of list) if (all(c)) xs.push([s, k, n, c]);
  const nm = s => ABBR[s] && s !== 'konstitutsiya' ? actTitle(IDX.acts.find(a => a.slug === s)) : 'Конституция', N = 40;
  $('#hf').innerHTML = (ts.length ? `<h2 class="grp">Теми</h2><div class="chips teme">${ts.map(x => `<a class="chip" href="#teme/${x.id}">${esc(x.name)}</a>`).join('')}</div>` : '')
    + (xs.length ? `<h2 class="grp">Членове</h2><p class="cnt">${plural(xs.length, 'член има', 'члена имат')} „${esc(ws.join(' '))}“ в заглавието си.${xs.length > N ? ` Показани са първите ${N}.` : ''} Някои закони нямат заглавия на членовете. В тях търсете, като отворите закона.</p><ul class="hist found">${xs.slice(0, N).map(([s, k, n, c]) => `<li><a href="#${s}/${k}">${esc(n)}. ${esc(c)}</a> <span class="cnt">${esc(nm(s))}</span></li>`).join('')}</ul>` : '')
    || (IDX.acts.some(hit) ? '' : `<p class="note">Няма намерено за „${esc(S.q.trim())}“ в имената на законите, темите и заглавията на членовете. Опитайте с друга дума или отворете закон и търсете в текста му.</p>`);
}
function home(only) {
  document.title = 'Законите във времето';
  const grp = (kind, name) => {
    const xs = IDX.acts.filter(a => a.kind === kind && hit(a));
    if (!xs.length) return '';
    return `<h2 class="grp">${name}</h2><div class="cards">${xs.map(a => `<a class="card" href="#${a.slug}"><h3>${esc(actTitle(a))}</h3>
      <span class="m">${plural(a.amend, 'изменение', 'изменения')} в „Държавен вестник“</span>
      ${a.last ? `<span class="s">Последно: ${dOf(a.last)}, ДВ ${esc(a.last.dv)}. ${ttl(a.slug, a.last.dv) ? `<b>${esc(ttl(a.slug, a.last.dv))}.</b> ` : ''}${esc(a.last.sum || '')}</span>` : ''}</a>`).join('')}</div>`;
  };
  const list = () => grp('konstitutsiya', 'Конституция') + grp('kodeks', 'Кодекси') + grp('zakon', 'Закони');
  if (only) { $('#hl').innerHTML = list(); homeFind(); return; }
  view.innerHTML = `<div class="home"><h1>Законите във времето</h1>
  <p class="lead">Как се променят Конституцията, кодексите и ${IDX.acts.filter(a => a.kind === 'zakon').length} често ползвани закона: кога, с какъв акт и какво точно. Изберете акт, после член. Ще видите текста, всяка промяна по него, текста към избрана дата и сравнение между две дати.</p>
  ${AI_SLOT}
  <p class="pick"><a class="btn" href="#teme">Какво се промени за мен: по теми</a> <a class="btn" href="#stat">Статистики: колко се променят законите</a></p>
  <div id="fol"></div>
  <input class="search" id="hq" type="search" placeholder="Закон, съкращение или дума, например отпуск" value="${esc(S.q)}" aria-label="Търсене на закон, тема или член">
  <div id="hl">${list()}</div><div id="hf" aria-live="polite"></div>
  <h2 class="grp">Последни изменения <a class="rss" href="rss/vsichki.xml" title="Емисия RSS с всички изменения">RSS</a></h2>
  ${AI_NOTE}
  <ul class="feed">${IDX.recent.slice(0, 15).map(r => `<li><span class="d">${dOf(r)}</span><a class="t" href="#${r.slug}/!izm@${r.dv.replace('/', '-')}">${esc(r.title)}</a><span class="x">${ttl(r.slug, r.dv) ? `<b class="tt">${esc(ttl(r.slug, r.dv))}</b>` : ''}${esc(r.sum)}${r.by ? ` <span class="d">(${esc(r.by)})</span>` : ''}</span></li>`).join('')}</ul>
  ${about()}</div>`;
  setPrompt('последните промени в българските закони', IDX.recent.slice(0, 15).map(x => `- ${dOf(x)}, ${x.title}, ДВ, бр. ${x.dv}: ${ttl(x.slug, x.dv) ? ttl(x.slug, x.dv) + '. ' : ''}${short(x.sum)}`));
  folHome().catch(() => {});
  if (S.q) homeFind();
}
function about() {
  return `<h2 class="grp" id="za">Как е направено</h2><div class="law" style="font-size:16px">
  <p>Текстовете са от отворения запис <a href="https://github.com/lexifina/bulgaria-law" target="_blank" rel="noopener">lexifina/bulgaria-law</a>. Той пази всяка редакция като промяна в git. За кодексите и Конституцията има няколко редакции. За повечето закони има един консолидиран текст до определен брой на „Държавен вестник“, а за другите – само приетият. По-новите изменения е добавила програма. Затова текстът може да се различава от официалния. Официален е само текстът в „Държавен вестник“.</p>
  <p>Някои суми, прагове и срокове се определят за всяка година с друг закон, например със Закона за държавния бюджет. Тук те не винаги личат. Няма и наредби на министерства и общини. За местни данъци и такси проверете наредбата на вашата община.</p>
  <p>${EURO}</p>
  <p>Историята на законите е изградена от два източника. Първият са бележките в текста, например „(Изм. - ДВ, бр. 16 от 2026 г.)“. Вторият са самите изменящи закони от същия брой на „Държавен вестник“. От тях е извадено какво точно се променя.</p>
  <p>Краткото описание на всяка промяна е направено по шаблон от тези указания, без да се измисля нищо. Програмата, която чете текстовете, е писана с изкуствен интелект. Затова може да има грешки. Изменения отпреди 2003 г. са само от бележките в текста и техният стар текст обикновено не е възстановен.</p>
  <p>Кратките заглавия на промените (обикновено 3–7 думи) са анализирани от ИИ и затова може да са грешни. ИИ е чел извадка от указанията и темите на засегнатите членове. Когато указанията ги няма в източника, заглавието казва само за какво са засегнатите членове.</p>
  <p>Връзката „Обясни тази страница на прост език“ отваря Claude или ChatGPT с готов промпт. В него е текстът от страницата. Отговорът е на съответната услуга и също може да е грешен.</p>
  ${consHtml()}</div>`;
}
/* how the text at past dates is rebuilt, and how well it matches the official texts */
function consHtml() {
  const c = IDX.check;
  const pc = (a, b) => (100 * a / Math.max(1, a + b)).toLocaleString('bg-BG', { maximumFractionDigits: 1 });
  return `<h3>Текст към дата</h3>
  <p>Източникът дава днешния текст, а за някои кодекси и няколко по-стари официални текста. Текстът към всяка по-стара дата е възстановен от програма. Тя чете указанията на изменящите закони, например „думите … се заменят с …“, „създава се ал. 5“, „досегашната ал. 3 става ал. 4“. После ги прилага в обратен ред към днешния текст, а при кодексите и напред от първоначалния текст.</p>
  <p>Където старият текст не може да се изведе, програмата не гадае. Тогава пише „текстът не е възстановен“ и казва защо.</p>
  ${c ? `<p>Проверка: при ${new Set(c.list.map(x => x.slug)).size} кодекса източникът пази и по-стари официални текстове. Програмата ги възстанови само от днешния текст и ги сравни с тях. От ${c.ok + c.bad} члена, възстановени изцяло, ${c.ok} съвпадат с официалния текст (${pc(c.ok, c.bad)}%).${c.punct || c.typo ? ` В това число ${c.punct ? (c.punct === 1 ? '1 член се различава' : c.punct + ' члена се различават') + ' само в запетаи и интервали' : ''}${c.punct && c.typo ? ', а ' : ''}${c.typo ? c.typo + ' – само в печатни грешки на официалния текст, например латинска буква вместо кирилска' : ''}.` : ''} Грешни са ${c.bad}. Още ${c.part} члена са възстановени отчасти${c.bok + c.bbad ? `: в тях ${c.bok} части съвпадат, а ${c.bbad} се различават` : ''}. За ${c.unk} члена текстът не е възстановен.</p>` : ''}
  <p><b>Защо не е 100 %.</b> Старият текст не може да се изведе, когато указанието дава само новия текст („се изменя така“, отмяна, заличаване). Не може и когато изменящият акт не е в източника: така е с повечето изменения отпреди 2003 г. Някои указания са написани необичайно и програмата не ги разчита. Малка част от грешките идват от самите официални текстове: печатни грешки и разлики в оформлението. При законите източникът няма по-стари официални текстове, затова точността им не може да се измери.</p>
  <h3>Актове само с приет текст</h3>
  <p>За някои кодекси и закони (${IDX.acts.filter(a => a.enacted).map(a => esc(actTitle(a))).join('; ')}) източникът няма днешен текст, а само приетия. Измененията са намерени в самите изменящи закони и в заключителните разпоредби на други закони. Програмата ги прилага напред към приетия текст, затова последният текст е сглобен, а не официален. Някои указания са написани така, че програмата не може да ги приложи. Част от тях са нанесени от ИИ: новите думи идват само от указанието и от стария текст, а друг ИИ е сверил всяка промяна с указанието. На страницата на всеки такъв член има бележка. Където указанието не може да се приложи сигурно, например защото липсва междинно изменение, текстът остава с празнина. Решенията на Конституционния съд са в списъка, но не са отразени в текста, защото ги няма в източника.</p>
  ${IDX.checkf ? `<p>Проверка на сглобяването напред: направено е и за ${IDX.checkf.list.length} кодекса, за които източникът има и приетия, и днешния текст (${IDX.checkf.list.map(esc).join(', ')}). От ${IDX.checkf.ok + IDX.checkf.bad} члена, сглобени изцяло, ${IDX.checkf.ok} съвпадат с днешния текст (${pc(IDX.checkf.ok, IDX.checkf.bad)}%). Част от разликите идват от изменения, които липсват в източника.</p>` : ''}
  <h3>Изменения, по-нови от текста в източника</h3>
  <p>При някои закони източникът има по-нови изменения, които още не са отразени в текста му. Програмата ги прилага към него. Засегнатите членове имат предупреждение, че текстът не е официален.</p>
  <h3>Дата на влизане в сила</h3>
  <p>Датите в списъците са датите на обнародване в „Държавен вестник“. Кога влиза в сила всяка промяна, е показано при нея. Източниците, по ред: бележката в днешния текст („в сила от …“); заключителните разпоредби на изменящия закон, с изключенията за отделни параграфи; ако законът не казва нищо – 3 дни след обнародването (чл. 5, ал. 5 от Конституцията). Денят на обнародването не се брои, а третият ден изтича в 24:00 ч. Затова законът важи от четвъртия ден.</p>
  <p>Когато датата не е ясна, сайтът го казва и дава възможните дати и причината. Например различни части на члена влизат в сила на различни дати или изменящият закон има изключения само за части от своите параграфи.</p>
  <h3>Изменения чрез други закони</h3>
  <p>Освен законите „за изменение и допълнение“ програмата чете и преходните и заключителните разпоредби на другите закони от същия брой, например на закона за бюджета. Ако в един брой има няколко такива закона, при изменението са показани всички.</p>`;
}

/* ---------------- following articles (kept only in this browser) ---------------- */
const FK = 'zakon-sledya';
const folGet = () => { try { return JSON.parse(localStorage.getItem(FK)) || {}; } catch (e) { return {}; } };
const nCh = k => A.amend.filter(e => e.date && e.touched.includes(k)).length;  // changes known now
const folSet = f => { try { localStorage.setItem(FK, JSON.stringify(f)); } catch (e) { toast('Браузърът не позволява да се запази.'); } };
function followBox(k) {
  const f = folGet(), on = !!(f[A.slug] && k in f[A.slug]);
  if (on && f[A.slug][k] !== nCh(k)) { f[A.slug][k] = nCh(k); folSet(f); }  // seen now
  return `<section><h3>Следене</h3><button class="btn${on ? ' on' : ''}" data-follow="${k}">${on ? 'Спри да следиш този член' : 'Следи този член'}</button>
    <p class="cnt">${on ? 'Следите този член. ' : ''}Следените членове са на началната страница, а новите изменения по тях са отбелязани. Пази се само в този браузър. Ако друг човек ползва това устройство, той ще вижда какво следите. За известия ползвайте <a href="rss/${A.slug}.xml">емисията RSS</a> на акта.</p></section>`;
}
async function folHome() {
  const f = folGet(), slugs = Object.keys(f).filter(s => Object.keys(f[s]).length && IDX.acts.find(a => a.slug === s));
  if (!$('#fol') || !slugs.length) return;
  const rows = [];
  for (const s of slugs) {
    const ch = await getJSON('data/ch/' + s + '.json'), a = IDX.acts.find(x => x.slug === s);
    for (const [k, seen] of Object.entries(f[s])) {
      const xs = ch[k] || [], last = xs[xs.length - 1], nw = xs.slice(Math.min(xs.length, +seen || 0));
      const m = artNum(k), lab = m ? 'чл. ' + m : k;
      rows.push({ nw: nw.length, d: last ? last[0] : '', html: `<li${nw.length ? ' class="nw"' : ''}><a href="#${s}/${k}">${esc(actTitle(a))}, ${esc(lab)}</a>
        <div class="cnt">${nw.length ? `<b>${plural(nw.length, 'ново изменение', 'нови изменения')}</b> от последното ви посещение · ` : ''}${last ? `последно изменение ${fmt(last[0])}, ДВ ${esc(last[1])}` : 'без изменения според бележките'}</div></li>` });
    }
  }
  rows.sort((x, y) => y.nw - x.nw || (y.d > x.d ? 1 : y.d < x.d ? -1 : 0));
  const n = rows.filter(r => r.nw).length;
  if ($('#fol')) $('#fol').innerHTML = `<section class="fol"><h2 class="grp">Следени членове</h2>${n ? `<p class="cnt">${n === 1 ? '1 член е изменен' : n + ' члена са изменени'} след последното ви посещение. Отворете члена, за да го отбележите като видян.</p>` : ''}<ul class="hist">${rows.map(r => r.html).join('')}</ul></section>`;
}

/* ---------------- what changed for me: by topic ---------------- */
let TEME = null;
async function temePage(id) {
  document.title = 'Какво се промени за мен · Законите във времето';
  if (!TEME) { view.innerHTML = '<p class="load">Зареждане…</p>'; TEME = await getJSON('data/teme.json'); }
  const t = TEME.find(x => x.id === id) || null;
  const chips = TEME.map(x => `<a class="chip${t && x.id === t.id ? ' on' : ''}" href="#teme/${x.id}">${esc(x.name)}</a>`).join('');
  const acts = t ? t.acts.map(s => { const a = IDX.acts.find(x => x.slug === s); return `<a href="#${s}">${esc(actTitle(a))}</a>`; }).join(', ') : '';
  const items = t ? t.items.map(it => `<li><span class="d">${dOf(it)}</span><a class="t" href="#${it.slug}/!izm@${it.dv.replace('/', '-')}">${esc(it.title)}</a>
    <span class="x">${ttl(it.slug, it.dv) ? `<b class="tt">${esc(ttl(it.slug, it.dv))}</b>` : ''}${esc(it.sum || 'Няма данни кои разпоредби са засегнати.')}${it.force ? ` <b>${esc(it.force)}</b>` : ''}${it.by ? ` <span class="d">(${esc(it.by)})</span>` : ''}</span></li>`).join('') : '';
  view.innerHTML = `<div class="home"><a class="back" href="#">← Всички актове</a><h1>Какво се промени за мен</h1>
  <p class="lead">Изберете тема. Ще видите последните изменения на законите по нея, най-новите първи. Датата отляво е датата на обнародване в „Държавен вестник“.</p>
  ${AI_SLOT}
  <div class="chips teme">${chips}</div>
  ${t ? `<h2 class="grp">${esc(t.name)} <a class="rss" href="rss/tema-${t.id}.xml" title="Емисия RSS за темата">RSS</a></h2><p class="cnt">${esc(t.desc)} Закони: ${acts}.</p>${AI_NOTE}<ul class="feed">${items}</ul>` : '<p class="cnt">Темите са подбрани ръчно и включват само актовете на сайта.</p>'}
  ${subHtml()}</div>`;
  if (t) setPrompt(`последните промени в законите по темата „${t.name}“`, t.items.slice(0, 15).map(x => `- ${dOf(x)}, ${x.title}, ДВ, бр. ${x.dv}: ${ttl(x.slug, x.dv) ? ttl(x.slug, x.dv) + '. ' : ''}${short(x.sum)}`));
  else setPrompt('за какво се отнасят тези теми и коя да избера според моя случай. Първо ме попитай какъв е случаят', TEME.map(x => `- ${x.name}: ${x.desc}`));
  scrollTo({ top: 0 });
}
/* ---------------- statistics: words changed by topic and year (data/stat.json, tools/zakon/stats.py) ---------------- */
let STAT = null;
const BINS = [1, 100, 1000, 3000, 8000];
const num = n => n.toLocaleString('bg-BG', { useGrouping: 'always' });
const kilo = n => n < 1000 ? String(n) : (n / 1000).toLocaleString('bg-BG', { maximumFractionDigits: n < 10000 ? 1 : 0 }) + ' х.';
const words3 = e => e[1] + e[2] + e[3];
const narrow = matchMedia('(max-width:900px)');
/* the amendments of one topic in one year, the biggest first */
function statEvs(t, y) {
  return t.acts.flatMap(s => (STAT.ev[s] || []).filter(e => +e[0].split('/')[1] === y).map(e => ({ s, dv: e[0], n: words3(e), add: e[1], rem: e[2], rew: e[3], unk: e[4] })))
    .sort((a, b) => b.n - a.n || b.unk - a.unk);
}
function statCell(t, y, sel) {
  const xs = statEvs(t, y), n = xs.reduce((a, e) => a + e.n, 0), on = sel === t.id + y;
  if (!xs.length) return `<td class="none" title="Няма изменения в източника">·</td>`;
  const b = n ? BINS.filter(x => n >= x).length : 0;
  const what = n ? plural(n, 'дума', 'думи').replace(String(n), num(n)) : 'думите не могат да се преброят';
  return `<td><a class="hc b${b}${on ? ' on' : ''}" href="#stat/${t.id}/${y}"${on ? ' aria-current="true"' : ''} data-tip="${esc(t.name)}, ${y} г.|${what} · ${plural(xs.length, 'изменение', 'изменения')}" aria-label="${esc(t.name)}, ${y} г.: ${what}, ${plural(xs.length, 'изменение', 'изменения')}">${n ? kilo(n) : '?'}</a></td>`;
}
async function statPage(id, year, jump) {
  document.title = 'Статистики · Законите във времето';
  if (!TEME || !STAT) { view.innerHTML = '<p class="load">Зареждане…</p>'; [TEME, STAT] = await Promise.all([TEME || getJSON('data/teme.json'), STAT || getJSON('data/stat.json')]); }
  const t = TEME.find(x => x.id === id), y = +year, ok = t && y >= STAT.from && y <= STAT.to, sel = ok ? id + y : '';
  const ys = []; for (let i = STAT.from; i <= STAT.to; i++) ys.push(i);
  const th = x => `<th scope="${narrow.matches ? 'col' : 'row'}"><span>${esc(x.name)}${x.acts.some(s => STAT.nodata.includes(s)) ? ' *' : ''}</span></th>`;
  const grid = narrow.matches
    ? `<thead><tr><td></td>${TEME.map(th).join('')}</tr></thead><tbody>${ys.slice().reverse().map(i => `<tr><th scope="row">${i}</th>${TEME.map(x => statCell(x, i, sel)).join('')}</tr>`).join('')}</tbody>`
    : `<thead><tr><td></td>${ys.map(i => `<th scope="col">${i}</th>`).join('')}</tr></thead><tbody>${TEME.map(x => `<tr>${th(x)}${ys.map(i => statCell(x, i, sel)).join('')}</tr>`).join('')}</tbody>`;
  const miss = TEME.map(x => [x, x.acts.filter(s => STAT.nodata.includes(s)).map(s => actTitle(IDX.acts.find(a => a.slug === s)))]).filter(x => x[1].length);
  const lab = ['не може да се преброи', '1–99', '100–999', '1000–2999', '3000–7999', '8000 и повече'];
  let list = '<p class="cnt" id="sl">Изберете поле от графиката. Тук ще се покажат измененията зад него.</p>';
  const xs = ok ? statEvs(t, y) : [];
  if (ok) {
    const n = xs.reduce((a, e) => a + e.n, 0), max = Math.max(1, ...xs.map(e => e.n));
    list = `<section id="sl"><h2 class="grp">${esc(t.name)}, ${y} г.</h2>
    <p class="cnt">${xs.length ? `${plural(xs.length, 'изменение', 'изменения')}, общо ${num(n)} променени думи. Най-големите са първи. Изберете заглавие, за да видите промяната.` : 'Няма изменения в източника.'}</p>
    ${xs.length ? AI_NOTE : ''}<ul class="bars stl">${xs.map(e => `<li><span><a href="#${e.s}/!izm@${e.dv.replace('/', '-')}"><b>${esc(ttl(e.s, e.dv) || 'Темата не е известна')}</b></a><br><span class="cnt">${esc(actTitle(IDX.acts.find(a => a.slug === e.s)))} · ДВ, бр. ${esc(e.dv)}</span></span>
      <span class="n">${e.n ? num(e.n) : '?'}</span><span class="b"><i style="width:${(e.n / max * 100).toFixed(1)}%"></i></span>
      <span class="cnt w">${[e.add && `+${num(e.add)} добавени`, e.rem && `−${num(e.rem)} махнати`, e.rew && `${num(e.rew)} написани наново`, e.unk && `${plural(e.unk, 'разпоредба не може', 'разпоредби не могат')} да се ${e.unk === 1 ? 'преброи' : 'преброят'}`].filter(Boolean).join(' · ') || 'Няма промяна, която да се преброи'}</span></li>`).join('')}</ul></section>`;
  }
  view.innerHTML = `<div class="home"><a class="back" href="#">← Всички актове</a><h1>Статистики</h1>
  <p class="lead">Колко думи от законите се променят всяка година по теми, ${STAT.from}–${STAT.to} г. По-тъмното поле значи повече променени думи. Изберете поле, за да видите промените.</p>
  ${AI_SLOT}
  <div class="hmw"><h2>Променени думи по тема и година</h2>
  <div class="hl">${lab.map((x, i) => `<span><i class="b${i}">${i ? '' : '?'}</i>${x}</span>`).join('')}<span><i class="none">·</i>няма изменения</span></div>
  <table class="hm">${grid}</table>
  <p class="cnt">„х.“ значи хиляди. Данните за ${STAT.to} г. са непълни. Често едно голямо изменение дава почти цялото число.${miss.length ? ' * В източника липсват измененията на важен закон по темата. Празното поле не значи, че няма промени.' : ''}</p></div>
  ${list}
  <h2 class="grp">Как са преброени думите</h2><div class="law" style="font-size:16px">
  <p>Броят е сборът от добавените, махнатите и написаните наново думи. Годината е годината на „Държавен вестник“. Първоначалният текст на законите не се брои.</p>
  <p>Когато законът дава само нов текст („се изменя така“) и старият не е известен, се броят всички думи на новия текст. Затова числото може да е по-голямо от истинската разлика.</p>
  <p>Когато текстът не е възстановен, разпоредбата не се брои. Тогава истинското число е по-голямо. Броят на тези разпоредби е показан при всяко изменение.</p>
  <p>Законът за местните данъци и такси е в две теми: „Данъци“ и „Строителство и имоти“. Затова не събирайте темите.</p>
  ${miss.length ? `<p><b>* Липсват данни.</b> В източника няма измененията на тези актове: ${miss.map(([x, a]) => `${a.map(esc).join(', ')} (тема „${esc(x.name)}“)`).join('; ')}. Празните полета там не значат, че няма промени.</p>` : ''}</div></div>`;
  if (ok) setPrompt(`какво се е променило през ${y} г. в законите по темата „${t.name}“`, xs.length ? xs.map(e => `- ${actTitle(IDX.acts.find(a => a.slug === e.s))}, ДВ ${e.dv}: ${ttl(e.s, e.dv) || 'темата не е известна'} (${e.n ? num(e.n) + ' променени думи' : 'думите не са преброени'})`) : ['Няма изменения в източника.']);
  else setPrompt('в кои години и теми законите са се променяли най-много', ['Брой променени думи (10-те най-големи стойности):'].concat(TEME.flatMap(x => ys.map(i => [x.name, i, statEvs(x, i).reduce((a, e) => a + e.n, 0)])).sort((a, b) => b[2] - a[2]).slice(0, 10).map(x => `- ${x[0]}, ${x[1]} г.: ${num(x[2])}`)));
  if (jump && ok) { const el = $('#sl'); if (el.getBoundingClientRect().top > innerHeight * .6) el.scrollIntoView({ block: 'start' }); } else if (!ok) scrollTo({ top: 0 });
}
narrow.addEventListener('change', () => { if (location.hash.startsWith('#stat')) route().catch(fail); });
function showTip(c) {
  const [a, b] = c.dataset.tip.split('|'), el = $('#pop'); el.innerHTML = `<b>${esc(a)}</b>${esc(b)}`; el.style.display = 'block';
  const bb = c.getBoundingClientRect();
  el.style.left = Math.max(8, Math.min(innerWidth - el.offsetWidth - 8, bb.left + bb.width / 2 - el.offsetWidth / 2)) + 'px';
  el.style.top = (bb.top - el.offsetHeight - 8 > 0 ? bb.top - el.offsetHeight - 8 : bb.bottom + 8) + 'px';
}
for (const x of ['mouseover', 'focusin']) document.addEventListener(x, e => { const c = e.target.closest('[data-tip]'); if (c) showTip(c); });
for (const x of ['mouseout', 'focusout']) document.addEventListener(x, e => { if (e.target.closest('[data-tip]')) $('#pop').style.display = 'none'; });

function subHtml() {
  return `<h2 class="grp">Абонамент</h2><div class="law" style="font-size:16px">
  <p><b>RSS.</b> Всяка тема, всеки акт и списъкът с всички изменения имат емисия RSS. Добавете връзката в четец на новини и той ще ви показва новите изменения. Някои четци могат да ги пращат и по имейл.</p>
  <p><b>Следене на член.</b> На страницата на всеки член има бутон „Следи този член“. Следените членове са на началната страница, а новите изменения по тях са отбелязани. Списъкът се пази само в този браузър.</p>
  <p><b>Имейл.</b> Сайтът няма сървър и не събира адреси, затова не праща имейли сам.</p>
  <p class="cnt">Данните се обновяват сами всеки понеделник, ако в източника lexifina/bulgaria-law има нещо ново. Последният източник е от ${fmt(IDX.built)}. Най-новите изменения може още да нямат кратко заглавие.</p></div>`;
}

/* ---------------- act ---------------- */
function timeline() {
  const dated = A.amend.filter(e => e.date);
  if (!dated.length) return '<p class="cnt">Датите на измененията не са в източника. Вижте списъка в „Изменения“.</p>';
  const t0d = [A.commits[0].date, ...dated.map(e => e.date)].filter(Boolean).sort()[0];
  const t0 = Date.parse(t0d) - 864e5 * 200, t1 = Date.parse(today()) + 864e5 * 120;
  const X = d => ((Date.parse(d) - t0) / (t1 - t0) * 100).toFixed(3) + '%';
  const y0 = +t0d.slice(0, 4), y1 = +today().slice(0, 4), step = [1, 2, 5, 10, 20].find(s => (y1 - y0) / s <= 8) || 20;
  let h = '';
  for (let y = Math.ceil(y0 / step) * step; y <= y1; y += step) h += `<span class="yr" style="left:${X(y + '-01-01')}">${y}</span>`;
  const mine = new Set(S.key ? A.amend.filter(e => e.touched.includes(S.key)).map(e => e.i) : []);
  for (const e of dated) h += `<button tabindex="-1" class="tk${mine.has(e.i) ? ' me' : ''}${S.ev === e.i || S.at === e.i ? ' on' : ''}" style="left:${X(e.date)}" data-ev="${e.i}" title="${fmt(e.date)} · ДВ ${esc(e.dv)}${ttlOf(e) ? ' · ' + esc(ttlOf(e)) : ''}" aria-label="Изменение от ${fmt(e.date)}"></button>`;
  if (A.commits.length > 1) ST.forEach((s, i) => { h += `<button class="vd${i === S.si ? ' on' : ''}" style="left:${X(s.date)}" data-si="${i}" title="Редакция от ${fmt(s.date)}" aria-label="Редакция от ${fmt(s.date)}"></button>`; });
  return `<div class="tl" role="group" aria-label="Времева лента. Същите изменения са в „Изменения“.">${h}</div><div class="tlk"><span><i class="n"></i>изменение в „Държавен вестник“</span>${S.key ? '<span><i></i>изменение на избраната разпоредба</span>' : ''}${A.commits.length > 1 ? '<span><b></b>редакция в източника (може да се сравнява)</span>' : ''}</div>`;
}
function actHead() {
  const m = A.meta, c = A.commits[A.commits.length - 1];
  const t = (tab, name) => `<a href="#${A.slug}/!${tab}" class="${S.tab === tab ? 'on' : ''}">${name}</a>`;
  return `<a class="back" href="#">← Всички актове</a><div class="act"><h1>${esc(actTitle(m))}</h1>
  <p class="facts">${plural(m.amend, 'изменение', 'изменения')} в „Държавен вестник“ · ${A.enacted ? `официалният текст в източника е само от приемането (ДВ, бр. ${esc(A.amend[0].dv)}), по-новият е сглобен от програма и не е официален` : esc(c.label)} · <a href="${GHT + A.path}" target="_blank" rel="noopener">източник</a> · <a href="rss/${A.slug}.xml" title="Емисия RSS с измененията на този акт">RSS</a></p>
  ${m.till ? `<p class="note">Този кодекс е отменен. Заменен е с нов, обнародван в „Държавен вестник“, бр. ${esc(m.till)}.</p>` : ''}
  ${gapsNote()}${courtNote()}
  ${laterOf().length ? `<p class="note">Текстът в източника още не отразява ${plural(laterOf().length, 'по-ново изменение', 'по-нови изменения')}: ${laterOf().map(e => `<a href="${evH(e.i)}">ДВ, бр. ${esc(e.dv)}</a>`).join(', ')}. Програмата ги е приложила към засегнатите членове.</p>` : ''}
  ${timeline()}
  <nav class="tabs">${t('text', 'Текст')}${t('izm', 'Изменения (' + m.amend + ')')}${A.H ? t('sr', 'Сравни дати') : A.commits.length > 1 ? t('sr', 'Сравни редакции') : ''}${t('vr', 'Връзки')}</nav></div>${S.tab === 'text' && phone.matches ? '' : AI_SLOT}`;
}
/* how many articles have no full text now; decisions of the Constitutional Court that the text does not show */
/* places the program could not work out, filled in by AI from the text of the instruction (tools/zakon/popalni.py) */
const filledAt = (k, at) => ((A.H && A.H.filled || {})[k] || []).filter(i => i <= at);
function filledHtml(k, at) {
  const xs = filledAt(k, at);
  return xs.length ? `<div class="note warn">В този текст има ${xs.length === 1 ? 'промяна, нанесена' : 'промени, нанесени'} от ИИ по указанието в ${xs.map(i => `<a href="${evH(i)}">ДВ, бр. ${esc(A.amend[i].dv)}</a>`).join(', ')}, защото програмата не успя да я приложи сама. Може да има грешки.</div>`.replace('да я приложи', xs.length === 1 ? 'да я приложи' : 'да ги приложи') : '';
}
function gapsNote() {
  if (!A.enacted || !A.H) return '';
  const [f, p, t] = A.H.cov[A.amend.length - 1], no = t - f - p;
  const n = Object.keys(A.H.filled || {}).length;
  const ai = n ? `<p class="note">В ${n} ${n === 1 ? 'разпоредба' : 'разпоредби'} част от промените е нанесена от ИИ по указанието в „Държавен вестник“. Отбелязано е на ${n === 1 ? 'страницата ѝ' : 'страницата на всяка от тях'}.</p>` : '';
  return ai + (p + no ? `<p class="note">От ${t} члена ${no ? `${no} ${no === 1 ? 'няма' : 'нямат'} последен текст` : ''}${no && p ? ', а ' : ''}${p ? `на ${p} липсва част` : ''}. При тях е показан последният известен текст с предупреждение.</p>` : '');
}
function courtNote() {
  const xs = A.enacted ? A.amend.filter(e => !e.touched.length && /Конституционн/.test(e.sum || '')) : [];
  const more = VOID_MORE[A.slug], ex = more && !xs.some(e => e.dv === more.dv) ? `<p class="note warn">С решение на Конституционния съд (ДВ, бр. ${more.dv}) са обявени за противоконституционни части от ${Object.keys(more.u).map(k => `<a href="${uh(k)}">${esc(label(k))}</a>`).join(', ')}.</p>` : '';
  return ex + (xs.length ? `<p class="note warn">По този ${A.meta.kind === 'zakon' ? 'закон' : 'кодекс'} има ${xs.length === 1 ? 'решение' : 'решения'} на Конституционния съд, ${xs.length === 1 ? 'което не е отразено' : 'които не са отразени'} в текста: ${xs.map(e => `<a href="${evH(e.i)}">ДВ, бр. ${esc(e.dv)}</a>`).join(', ')}. Част от текста може да не се прилага.</p>` : '');
}
function tocHtml() {
  const q = S.q.trim().toLowerCase(); let n = 0, h = '';
  const ev = S.ev != null ? new Set(A.amend[S.ev].touched) : null;
  const past = S.at != null && A.H;
  for (const k of keysNow()) {
    const c = curState(k), t = c.t;
    if (isHead(k)) { if (!q && t) { const p = parse(k, t); h += `<div class="h">${esc(p.title)}${p.sub ? '. ' + esc(p.sub) : ''}</div>`; } continue; }
    if (past && c.st === 'abs' && !A.files[k]) continue;
    if (q && !(t || '').toLowerCase().includes(q)) continue; n++;
    const cls = (k === S.key ? 'on' : '') + (ev && ev.has(k) ? ' ch' : '') + (c.st === 'abs' ? ' gone' : '') + (c.st === 'unk' ? ' unk' : '') + (c.st === 'part' ? ' prt' : '');
    const cp = q ? parse(k, t).cap : '';
    h += `<a href="${uh(k)}" class="${cls}"${c.st === 'unk' ? ' title="Текстът към тази дата не е възстановен"' : c.st === 'part' ? ' title="Текстът е възстановен отчасти"' : ''}>${esc(label(k))}${cp ? '. ' + esc(cp) : ''}</a>`;
  }
  const note = q ? n ? `${plural(n, 'разпоредба съдържа', 'разпоредби съдържат')} „${esc(S.q)}“` : `Няма „${esc(S.q)}“ в текста. Законът може да ползва друга дума, например „осиновител“ или „баща“ вместо „бащинство“.` : ev ? `• изменени на ${fmt(A.amend[S.ev].date) || 'ДВ ' + esc(A.amend[S.ev].dv)}` : past ? 'Сиво и зачертано: още я няма. С „?“: текстът не е възстановен.' : 'Изберете разпоредба';
  return `<input class="search" id="q" type="search" placeholder="Търсене в текста…" value="${esc(S.q)}" aria-label="Търсене в текста"><div class="cnt">${note}</div><nav>${h}</nav>`;
}
function paraHtml(k, P, pi) {
  const id = 'p-' + (P.num || (P.sec || 'x' + pi).replace(/\s/g, '')), lab = (P.sec ? P.sec + '. ' : '') + (P.num ? '(' + P.num + ')' : '');
  let h = `<div class="p" id="${esc(id)}">${lab ? `<span class="n">${esc(lab)}</span>` : ''}${chips(P.notes)}`;
  if (!P.struck) h += voids(P);
  if (P.text) h += P.struck ? `<span class="void">Обявено за противоконституционно, не се прилага</span><span class="struck">${linkify(k, P.text, P.num)}</span>` : unkify(linkify(k, P.text, P.num));
  for (const it of P.items) h += `<div class="it" id="${esc(id)}-t-${esc(it.num)}">${chips(it.notes)}${it.struck ? '' : voids(it)}${esc(it.num)}${/\d/.test(it.num) ? '.' : ')'} ${it.struck ? '<span class="struck">' : ''}${unkify(linkify(k, it.text, P.num))}${it.struck ? '</span>' : ''}</div>`;
  if (P.num) h += `<button class="cite" data-p="${esc(P.num)}">цитат</button>`;
  return h + '</div>';
}
const unkify = h => h.replace(/⟨\?⟩/g, '<span class="unkt" title="Тази част от текста към тази дата не е възстановена">текстът не е възстановен</span>');
function cite(k, p) {
  const name = A.slug === 'konstitutsiya' ? 'Конституцията на Република България' : A.meta.gen;
  if (S.at != null && A.H) {
    const where = title(k, latest(k)).replace(/^Чл\./, 'чл.') + (p ? ', ал. ' + p : '');
    const e = A.amend[S.at];
    return `${where[0].toUpperCase() + where.slice(1)} от ${name}, в редакцията ${S.at === 0 ? 'при обнародването' : 'след изменението'} в ДВ, бр. ${e.dv}${e.date ? ' от ' + fmt(e.date) + ' г.' : ''} (текст, възстановен от „Законите във времето“).`;
  }
  const v = verAt(k, S.si), c = A.commits[v.ci], T = title(k, v.text);
  const where = T.replace(/^Чл\./, 'чл.') + (p ? ', ал. ' + p : '');
  return `${where[0].toUpperCase() + where.slice(1)} от ${name}, в редакцията към ${fmt(ST[S.si].date)} г. (${c.label}).`;
}
function opHtml(o) {
  const K = { replace: 'смяна на думи', rewrite: 'нов текст', add: 'добавяне', repeal: 'отмяна', delete: 'заличаване' };
  let t = esc(o.t);
  for (const [a, b] of o.p || []) t = t.replace(esc(a), `<del>${esc(a)}</del>`).replace(esc(b), `<ins>${esc(b)}</ins>`);
  return `<div class="op"><span class="k">${K[o.k] || o.k}</span>${t}</div>`;
}
/* the amending acts of one issue: the main one and the others that also amend this act */
function byHtml(e, tag) {
  if (!e.by) return '';
  const a = x => `<a href="${GHT + x.path}" target="_blank" rel="noopener">${esc(x.title)}</a>`;
  const t = tag.split(' ')[0];
  return `<${tag}>${a(e.by)}${(e.also || []).length ? `<br><span class="cnt">В същия брой и:</span> ${e.also.map(a).join(', ')}` : ''}</${t}>`;
}
function unitHistory(k) {
  const num = artNum(k);
  const evs = A.amend.filter(e => e.touched.includes(k)).reverse();
  if (!evs.length) return '<p class="cnt">Бележките в текста не сочат изменения на тази разпоредба.</p>';
  return '<ul class="hist">' + evs.map(e => {
    const ops = (e.ops || []).filter(o => num && o.a === num);
    return `<li><span class="d">${e.date ? fmt(e.date) : ''}</span> · ДВ ${esc(e.dv)} ${e.what ? '· ' + esc(e.what) : ''}
      ${ttlOf(e) ? `<div><b>${esc(ttlOf(e))}</b></div>` : ''}
      ${byHtml(e, 'div')}
      ${forceHtml(k, e.i)}
      ${ops.length ? ops.slice(0, 6).map(opHtml).join('') : e.by ? '<div class="cnt">Указанията за този член не са разчетени. Вижте изменящия акт.</div>' : '<div class="cnt">Изменящият акт не е в източника (преди 2003 г. или в друг вид акт).</div>'}
      <a href="${evH(e.i)}">Цялото изменение</a>${A.H && e.i > 0 ? ` · <a href="${cmpH(e.i - 1, e.i, k)}">преди и след</a>` : ''}</li>`;
  }).join('') + '</ul>';
}
/* the versions of one unit, from the rebuilt history */
function unitVersions(k) {
  const s = A.H?.u[k];
  if (!s) return '';
  const rows = [];
  s.forEach(([i, t], j) => {
    const prev = j ? s[j - 1][1] : 0;
    const what = t === 0 ? (j ? 'махната от текста' : 'я няма') : t === null ? 'текстът не е възстановен' : prev === 0 ? (i === 0 ? 'първоначален текст' : 'създадена') : /^\(отм\.\)$/m.test(t) && !/^\(отм\.\)$/m.test(prev || '') ? 'отменена' : 'изменена' + (t.includes(UNK) ? ' (отчасти възстановена)' : '');
    rows.push(`<li class="${S.at != null && hAt(k, S.at) === t && (j === s.length - 1 || s[j + 1][0] > S.at) && i <= S.at ? 'on' : ''}"><span class="d">${A.amend[i].date ? fmt(A.amend[i].date) : 'ДВ ' + esc(A.amend[i].dv)}</span> · ${esc(what)}
      ${i > 0 ? forceHtml(k, i) : ''}${t === null ? `<div class="cnt">${esc(unkWhy(k, i))}</div>` : ''}
      <div>${typeof t === 'string' ? `<a href="#${A.slug}/${k}" data-at="${i}">покажи</a>` : ''}${j && typeof t === 'string' && typeof prev === 'string' ? ` · <a href="${cmpH(s[j - 1][0], i, k)}">сравни с предишната</a>` : ''}</div></li>`);
  });
  return `<section><h3>Текстът във времето</h3><p class="cnt">Всяка дата, на която текстът на разпоредбата се е променил. Възстановено от указанията на изменящите закони.</p><ul class="hist">${rows.reverse().join('')}</ul></section>`;
}
/* amendments that the source does not have: the text rebuilt after them may be wrong */
function lostHtml() {
  const xs = A.amend.filter(e => e.i && e.i <= S.at && !e.by && !/преходните разпоредби/.test(e.sum || ''));
  return xs.length ? ` <b>Не ${xs.length === 1 ? 'е отразено' : 'са отразени'}</b> ${xs.map(e => 'ДВ, бр. ' + esc(e.dv)).join(', ')}, защото ${xs.length === 1 ? 'текстът му не е намерен' : 'текстовете им не са намерени'} в източника. Ако ${xs.length === 1 ? 'то променя' : 'те променят'} този член, тук няма да личи.` : '';
}
function atBar() {
  if (!A.H) return '';
  const n = A.amend.length;
  const opts = (A.enacted ? S.at == null ? ['<option value="" selected>официална редакция в източника</option>'] : [] : [`<option value=""${S.at == null ? ' selected' : ''}>днес (${A.commits.length > 1 && S.si !== ST.length - 1 ? 'избрана редакция' : A.H && laterOf().length ? 'последният текст в източника' : 'последният обнародван текст'})</option>`])
    .concat(A.amend.map((e, i) => i).reverse().map(i => `<option value="${i}"${S.at === i ? ' selected' : ''}>${esc(evOptT(i))}</option>`));
  let cov = '';
  if (S.at != null) { const [f, p, t] = A.H.cov[S.at]; cov = `<span class="cnt">Възстановени: ${f} от ${t} члена изцяло${p ? ', ' + p + ' отчасти' : ''}.</span>`; }
  return `<div class="ctl atbar"><label>Текст към <select id="at">${opts.join('')}</select></label>${cov}${S.at !== nowAt() ? `<button class="btn" data-at="">към последния текст</button>` : ''}</div>`;
}
function textTab() {
  const k = S.key || A.order.find(x => !isHead(x));
  S.key = k;
  const past = S.at != null && A.H;
  const v = past ? null : verAt(k, S.si), vs = A.files[k] || [];
  const c = curState(k);
  let art = '';
  if (past && c.st !== 'ok' && c.st !== 'part') {
    const s = A.H.u[k] || [];
    const later = s.find(([i, t]) => i > S.at && typeof t === 'string');
    art = `<div class="unit"><h2>${esc(label(k))}</h2>${c.st === 'abs'
      ? `<div class="note">${esc(evName(S.at).replace(/^./, c => c.toUpperCase()))} тази разпоредба я няма в текста.${later ? ` Появява се ${esc(evName(later[0]))}.` : ''}</div>`
      : `<div class="note">Текстът ${esc(evName(S.at))} не е възстановен. ${esc(unkWhy(k, S.at)) || (S.at > A.H.latest || A.enacted ? 'Някое от указанията на изменящите закони не може да се приложи сигурно.' : '') || 'Старият текст не може да се изведе от указанията на изменящите закони.'} Вижте „Текстът във времето“ на тази страница.</div>${adviceHtml(k, '')}${lastKnown(k, S.at)}`}</div>`;
  } else if (!past && (!v || !v.text)) {
    const first = vs.find(x => x.text);
    art = `<h2>${esc(label(k))}</h2><div class="note">Към ${fmt(ST[S.si].date)} г. тази разпоредба я няма в текста.${first ? ` Има я в редакцията от ${fmt(A.commits[first.ci].date)} г.` : ''}</div>`;
  } else {
    const tx = past ? c.t : v.text;
    const P = parse(k, tx);
    pastVoids(k, P);
    const evs = A.amend.filter(e => e.touched.includes(k)).length;
    const metaL = past ? `Текст ${esc(evName(S.at))}` : esc(A.commits[v.ci].label);
    art = `<div class="unit"><h2>${esc(P.title)}</h2>${P.cap ? `<p class="cap">${unkify(esc(P.cap))}</p>` : ''}${P.sub ? `<p class="cap">${esc(P.sub)}</p>` : ''}
      <div class="meta"><span>${metaL}</span><span>${evs ? plural(evs, 'изменение', 'изменения') + (A.enacted ? '' : ' според бележките') : 'Без изменения' + (A.enacted ? '' : ' според бележките')}</span></div>
      ${notYetHtml(k)}${adviceHtml(k, tx)}${voids({ notes: P.art, voids: P.voids })}
      ${past ? `<div class="note rb">${A.enacted ? (S.at === 0 ? 'Текстът, както е приет.' : `<b>Това не е официален текст.</b> Източникът пази ${A.meta.kind === 'zakon' ? 'закона' : 'кодекса'} само както е приет. Програмата е приложила към него измененията едно по едно${S.at === nowAt() ? ' до последното намерено' : ''}. Може да има грешки. Проверете в официален източник.${lostHtml()}`) : S.at > A.H.latest ? `<b>Това не е официален текст.</b> Последният текст в източника е отпреди ДВ, бр. ${esc(A.amend[A.H.latest + 1].dv)}. Програмата е приложила към него по-новите изменения. Може да има грешки. Проверете в официален източник.` : `Възстановен текст. Програмата е приложила в обратен ред указанията на изменящите закони към днешния текст${A.H.anchors.length > 1 ? ' и към по-старите официални редакции' : ''}.`} Бележките на законодателя не са показани.${c.st === 'part' ? ' Частите с надпис „текстът не е възстановен“ не могат да се изведат от указанията. ' + unkWhy(k, S.at) : ''} Датите са датите на обнародване. Кога влиза в сила всяка промяна, пише в „Текстът във времето“.</div>${(() => { const s = A.H.u[k] || []; let j = -1; for (const [x] of s) if (x <= S.at) j = x; return j > 0 ? forceHtml(k, j) : ''; })()}` : ''}
      ${past ? filledHtml(k, S.at) : ''}
      ${S.ev != null && A.amend[S.ev].touched.includes(k) ? `<div class="note">Тази разпоредба е изменена на ${fmt(A.amend[S.ev].date)} (ДВ ${esc(A.amend[S.ev].dv)}). ${esc(A.amend[S.ev].sum || '')}</div>` : ''}
      ${P.art.length ? chips(P.art) : ''}
      ${/Източникът не дава текста/.test(tx) ? '<div class="note">Източникът не дава текста, действащ на тази дата.</div>' : ''}
      <div class="law">${P.paras.map((p, i) => paraHtml(k, p, i)).join('')}</div>${past && tx.includes(UNK) ? lastKnown(k, S.at) : ''}</div>`;
  }
  const shown = past ? c.t : v && v.text;
  let side = '';
  if (!isHead(k)) side += followBox(k);
  if (shown && !isHead(k)) side += `<section><h3>Цитиране</h3><p class="cit" id="cit">${esc(cite(k))}</p><button class="btn" data-copy="cit">Копирай</button></section>`;
  side += unitVersions(k);
  side += `<section><h3>История на разпоредбата</h3><p class="ainote">Заглавията са за цялото изменение. Анализирани са от ИИ и затова може да са грешни.</p>${unitHistory(k)}</section>`;
  if (A.commits.length > 1 && vs.length) side += `<section><h3>Официални редакции в източника</h3><ul class="hist">${vs.map((x, i) => `<li><span class="d">${fmt(A.commits[x.ci].date)}</span> · ${esc(A.commits[x.ci].label)}</li>`).join('')}</ul></section>`;
  if (shown) {
    const o = outRefs(k, shown), b = BACK[k] || [];
    side += `<section><h3>Препраща към</h3><div class="links">${o.length ? o.map(x => `<a href="${uh(x)}">${esc(label(x))}</a>`).join('') : '<span class="cnt">—</span>'}</div></section>`;
    side += `<section><h3>Към нея препращат</h3><div class="links">${b.length ? b.slice(0, 40).map(x => `<a href="${uh(x)}">${esc(label(x))}</a>`).join('') : '<span class="cnt">—</span>'}</div></section>`;
  }
  const t = tocHtml();
  return `<div class="grid"><div class="toc" id="toc">${t}</div><div>${atBar()}<details class="tocd" id="tocd"><summary>Съдържание и търсене</summary><div class="toc">${t}</div></details>${art}${phone.matches ? AI_SLOT : ''}</div><aside>${side}</aside></div>`;
}
function izmTab() {
  const list = A.amend.slice().reverse();
  const shown = list.slice(0, Math.max(S.more, S.ev != null ? list.findIndex(e => e.i === S.ev) + 5 : 0));
  const found = A.amend.filter(e => e.by).length;
  return `<p class="lead">${plural(A.meta.amend, 'изменение', 'изменения')}, най-новите първи. За ${found} от тях изменящият акт е намерен в източника и указанията му са разчетени. Описанията са по шаблон от тези указания.</p>
  ${AI_NOTE}
  ${shown.map(e => `<article class="am${e.i === S.ev ? ' on' : ''}" id="ev-${e.i}">${ttlOf(e) ? `<h3>${esc(ttlOf(e))}</h3>` : ''}<${ttlOf(e) ? 'p class="dv"' : 'h3'}>${e.date ? fmt(e.date) + ' · ' : ''}ДВ, бр. ${esc(e.dv)}${e.date ? '' : ' (датата не е в източника)'}${e.what ? ' · ' + esc(e.what) : ''}</${ttlOf(e) ? 'p' : 'h3'}>
    ${byHtml(e, 'div class="by"')}
    ${evForceHtml(e.i)}
    ${e.sum ? `<p class="sum">${esc(e.sum)}</p>` : '<p class="sum cnt">Няма данни кои разпоредби са засегнати.</p>'}
    ${e.touched.length ? `<div class="tch">Засегнати разпоредби: ${e.touched.slice(0, 40).map(k => `<a href="#${A.slug}/${k}" data-ev="${e.i}" data-go="${k}">${esc(label(k))}</a>`).join('')}${e.touched.length > 40 ? ' и още ' + (e.touched.length - 40) : ''}</div>` : ''}
    ${A.H && e.i > 0 ? `<p><a href="${cmpH(e.i - 1, e.i)}">Какво се промени в текста: преди и след</a></p>` : ''}
    ${e.ops && e.ops.length ? `<details><summary>Указанията в изменящия акт (${e.ops.length})</summary>${e.ops.map(opHtml).join('')}</details>` : ''}
  </article>`).join('')}
  ${shown.length < list.length ? `<button class="btn more" data-more="1">Покажи още (${list.length - shown.length})</button>` : ''}`;
}
function srTab() {
  const n = A.commits.length;
  const holes = i => A.order.some(k => NOSRC.test(verAtCi(k, i)?.text || ''));
  let b = S.b, a = S.a;
  if (a == null) {  // by default: the newest pair of versions whose text is whole
    const full = A.commits.map((c, i) => i).filter(i => !holes(i));
    [a, b] = full.length > 1 ? full.slice(-2) : [n - 2, n - 1];
  }
  const opts = sel => A.commits.map((c, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${fmt(c.date)} · ${esc(c.label)}</option>`).join('');
  const changed = [], dim = [];
  for (const k of A.order) {
    if (isHead(k)) continue;
    const ta = verAtCi(k, a)?.text ?? null, tb = verAtCi(k, b)?.text ?? null;
    if (ta !== tb && (ta || tb)) (NOSRC.test(ta) || NOSRC.test(tb) ? dim : changed).push([k, ta, tb]);
  }
  const added = changed.filter(c => !c[1]).length, gone = changed.filter(c => !c[2]).length;
  const evs = A.amend.filter(e => e.date && e.date > A.commits[Math.min(a, b)].date && e.date <= A.commits[Math.max(a, b)].date), gaz = evs.length;
  CMP = { a, b, la: 'редакция от ' + fmt(A.commits[a].date), lb: 'редакция от ' + fmt(A.commits[b].date), evs, changed };
  const items = changed.slice(0, S.cmore);
  return `<div class="ctl"><label>Стара редакция <select id="sa">${opts(a)}</select></label><label>Нова редакция <select id="sb">${opts(b)}</select></label></div>
  <div class="cmpsum"><b>Накратко:</b> ${changed.length ? `променени са ${plural(changed.length, 'разпоредба', 'разпоредби')}${added ? `, от тях ${added} нови` : ''}${gone ? `, ${gone} махнати` : ''}.` : 'няма разлика в текста.'}
  ${gaz > 1 ? ` Между двете редакции има ${gaz} изменения в „Държавен вестник“. Източникът ги няма поотделно, затова тук те са събрани в едно.` : ''}
  ${dim.length ? ` Още ${plural(dim.length, 'разпоредба не може', 'разпоредби не могат')} да се ${dim.length === 1 ? 'сравни' : 'сравнят'}, защото източникът не дава текста към една от датите.` : ''}
  ${A.commits[a].kind !== A.commits[b].kind ? ' Двете редакции са от различни източници, затова част от разликите може да са само в оформлението.' : ''}</div>
  ${themes(evs)}
  ${items.map(([k, ta, tb]) => `<section class="du"><header><a href="#${A.slug}/${k}">${esc(label(k))}</a><span>${esc(describe(k, ta, tb))}</span></header>
    <table class="wd"><thead><tr><th colspan="2">${fmt(A.commits[a].date)}</th><th colspan="2">${fmt(A.commits[b].date)}</th></tr></thead><tbody>${diffTable(ta, tb)}</tbody></table></section>`).join('')}
  ${items.length < changed.length ? `<button class="btn more" data-cmore="1">Покажи още (${changed.length - items.length})</button>` : ''}
  ${dim.length ? `<details class="dim"><summary>Не може да се сравни: ${plural(dim.length, 'разпоредба', 'разпоредби')}</summary><p class="cnt">Текстът към една от датите липсва или не е възстановен изцяло.</p><div class="links">${dim.map(([k]) => `<a href="${A.H ? cmpH(a, b, k) : '#' + A.slug + '/' + k}">${esc(label(k))}</a>`).join('')}</div></details>` : ''}`;
}
function srTabH() {
  const n = A.amend.length;
  const a = S.a ?? Math.max(0, n - 2), b = S.b ?? n - 1;
  const opts = sel => A.amend.map((e, i) => i).reverse().map(i => `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(evOptT(i))}</option>`).join('');
  const changed = [], dim = [], touched = new Set(evsBetween(a, b).flatMap(e => e.touched));
  for (const k of A.H.keys) {
    if (isHead(k) || (S.cmpk && k !== S.cmpk)) continue;
    const ta = hAt(k, a), tb = hAt(k, b);
    if (ta === tb) continue;
    if (!unsure(ta, tb) || S.cmpk) changed.push([k, ta, tb]);
    else if (touched.has(k)) dim.push([k, ta, tb]);  // the notes list every changed provision: the others are not changed
  }
  const added = changed.filter(c => c[1] === 0).length, gone = changed.filter(c => c[2] === 0).length;
  const gaz = Math.abs(b - a), evs = evsBetween(a, b);
  CMP = { a, b, la: evName(a), lb: evName(b), evs, changed };
  const capOf = k => { const c = parse(k, latest(k)).cap; return c ? `<span class="cp">${esc(c)}</span>` : ''; };
  const items = changed.slice(0, S.cmore);
  const side = (i, t) => t === null ? `<div class="note">Текстът ${esc(evName(i))} не е възстановен, затова не може да се сравни.</div>` : '';
  return `<div class="ctl"><label>Текст към <select id="sa">${opts(a)}</select></label><label>с текст към <select id="sb">${opts(b)}</select></label></div>
  <div class="cmpsum"><b>Накратко:</b> ${changed.length ? `${S.cmpk ? (unsure(changed[0][1], changed[0][2]) ? 'част от текста не е възстановена, затова сравнението не е пълно' : 'разпоредбата е променена') : `намерени са промени в ${plural(changed.length, 'разпоредба', 'разпоредби')}${added ? `, от тях ${added} нови` : ''}${gone ? `, ${gone} махнати` : ''}`}.` : dim.length ? 'няма промени, които да се сравнят.' : 'няма разлика в текста.'}
  ${gaz > 1 ? ` Между двете дати има ${gaz} изменения в „Държавен вестник“.` : gaz === 1 ? ' Това е едно изменение в „Държавен вестник“.' : ''}
  ${dim.length ? ` ${changed.length ? 'Още ' : ''}${plural(dim.length, 'разпоредба е променена', 'разпоредби са променени')}, но старият или новият текст не е възстановен изцяло, затова не може да се ${dim.length === 1 ? 'сравни. Тя е' : 'сравнят. Те са'} в края на страницата.` : ''}
  ${S.cmpk ? ` Показана е само ${esc(label(S.cmpk).replace(/^Чл\./, 'чл.'))}. <a href="${cmpH(a, b)}">Покажи всички</a>` : ''}
  <br><span class="cnt">Текстовете са възстановени от указанията на изменящите закони, без бележките на законодателя.</span> <button class="btn" data-link="1">Копирай връзката</button></div>
  ${themes(evs)}
  ${items.map(([k, ta, tb]) => `<section class="du"><header><a href="#${A.slug}/${k}">${esc(label(k))}</a>${capOf(k)}<span>${ta === null || tb === null ? 'Не може да се сравни.' : esc(describe(k, ta || null, tb || null))}</span></header>
    ${ta === null || tb === null ? side(a, ta) + side(b, tb) : `<table class="wd"><thead><tr><th colspan="2">${esc(evOpt(a))}</th><th colspan="2">${esc(evOpt(b))}</th></tr></thead><tbody>${unkify(diffTable(ta || '', tb || ''))}</tbody></table>`}</section>`).join('')}
  ${items.length < changed.length ? `<button class="btn more" data-cmore="1">Покажи още (${changed.length - items.length})</button>` : ''}
  ${dim.length ? `<details class="dim"><summary>Не може да се сравни: ${plural(dim.length, 'разпоредба', 'разпоредби')}</summary><p class="cnt">Текстът към една от датите липсва или не е възстановен изцяло.</p><div class="links">${dim.map(([k]) => `<a href="${A.H ? cmpH(a, b, k) : '#' + A.slug + '/' + k}">${esc(label(k))}</a>`).join('')}</div></details>` : ''}`;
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
  backlinks();
  let h = actHead();
  if (S.tab === 'izm') h += izmTab(); else if (S.tab === 'sr' && A.H) h += srTabH(); else if (S.tab === 'sr' && A.commits.length > 1) h += srTab(); else if (S.tab === 'vr') h += vrTab(); else h += textTab();
  view.innerHTML = h;
  document.title = ({ izm: 'Изменения · ', sr: 'Сравнение · ', vr: 'Връзки · ' }[S.tab] || label(S.key) + ', ') + actTitle(A.meta) + ' · Законите във времето';
  if (S.tab === 'text' && A.H) history.replaceState(null, '', '#' + A.slug + '/' + S.key + (S.at != null && S.at !== nowAt() ? '@' + dvh(S.at) : ''));
  if (S.tab === 'sr' && S.a != null) history.replaceState(null, '', cmpH(S.a, S.b, S.cmpk));
  actPrompt();
  if (S.tab === 'text') { const a = $('#toc a.on'), nv = a?.parentElement; if (nv) nv.scrollTop += a.getBoundingClientRect().top - nv.getBoundingClientRect().top - nv.clientHeight / 3; }
  if (S.tab === 'izm' && S.ev != null) $('#ev-' + S.ev)?.scrollIntoView({ block: 'start' });
  else if (scrollTop) scrollTo({ top: 0 });
}

/* ---------------- router ---------------- */
const say = t => view.insertAdjacentHTML('afterbegin', `<div class="note warn" role="status">${esc(t)}</div>`);
async function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (!h || h === 'za') { if (S.slug) S.q = ''; S.slug = null; home(); if (h === 'za') $('#za')?.scrollIntoView(); return; }
  if (h === 'teme' || h.startsWith('teme/')) { S.slug = null; const id = h.split('/')[1]; await temePage(id || null); if (id && !TEME.find(x => x.id === id)) say('Няма такава тема. Изберете от списъка.'); return; }
  if (h === 'stat' || h.startsWith('stat/')) {
    const [, id, y] = h.split('/'), was = !!$('.hm'), top = scrollY;
    S.slug = null; await statPage(id, y, true); if (was && id && scrollY < top) scrollTo({ top });
    if (id) { const c = $('.hc.on'); if (was && c) c.focus({ preventScroll: true }); $('#pop').style.display = 'none'; }
    return;
  }
  const [slug, rest0, third] = h.split('/');
  const [rest, atp] = (rest0 || '').split('@');
  if (!IDX.acts.find(a => a.slug === slug)) { S.slug = null; S.q = ''; home(); say('Няма такъв закон на сайта. Ето всички.'); return; }
  if (slug !== S.slug) {
    const d = await loadAct(slug);
    setupAct(d); S.slug = slug; S.key = null; S.si = ST.length - 1; S.ev = null; S.q = ''; S.a = S.b = null; S.more = 30; S.cmore = 25; S.at = nowAt(); S.cmpk = null;
  }
  const ix = x => A.H ? A.c2i[x.replace('-', '/')] : /^r\d+$/.test(x) && A.commits[+x.slice(1)] ? +x.slice(1) : undefined;
  let msg = '';
  if (rest === '!sr') {
    const [x, y] = (atp || '').split('..').map(ix);
    if (x != null && y != null) { S.a = x; S.b = y; } else { S.a = S.b = null; if (atp) msg = 'Няма такова сравнение. Изберете датите отново.'; }
    S.cmpk = third && exists(third) ? third : null; S.cmore = 25;
  } else if (rest === '!izm') { S.ev = atp ? A.c2i[atp.replace('-', '/')] ?? null : null; if (atp && S.ev == null) msg = 'Няма такова изменение. Ето всички.'; }
  else if (rest && !rest.startsWith('!')) {
    S.at = nowAt(rest);  // an address without a date is the latest text
    if (atp && A.H) { const i = ix(atp); if (i != null) S.at = i; else msg = 'Няма такава дата. Показан е последният текст.'; }
    if (!exists(rest)) { const m = artNum(rest); S.key = null; msg = `В този закон няма ${m ? 'чл. ' + m : 'такава разпоредба'}. Показано е началото на текста.`; }
  }
  const prevKey = S.key;
  if (rest && rest.startsWith('!')) S.tab = rest.slice(1);
  else { S.tab = 'text'; if (rest && exists(rest)) S.key = rest; }
  renderAct(S.key !== prevKey && S.tab !== 'text' ? true : !rest || S.tab === 'sr');
  if (msg) say(msg);
}

/* ---------------- events ---------------- */
function flash(p, t) {
  const el = document.getElementById(t ? `p-${p}-t-${t}` : `p-${p}`); if (!el) return;
  el.classList.add('tgt'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); setTimeout(() => el.classList.remove('tgt'), 1800);
}
function toast(s) { const t = $('#toast'); t.textContent = s; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 1800); }
async function copy(s) { try { await navigator.clipboard.writeText(s); toast('Копирано'); } catch (e) { toast('Копирането не е разрешено'); } }
document.addEventListener('click', e => {
  const at = e.target.closest('[data-at]');
  if (at && A) {
    S.at = at.dataset.at === '' ? nowAt(S.key) : +at.dataset.at; S.tab = 'text'; e.preventDefault();
    if (S.at == null) history.pushState(null, '', '#' + A.slug + '/' + S.key);
    renderAct(); return;
  }
  const ev = e.target.closest('[data-ev]');
  if (ev && A) {
    S.ev = +ev.dataset.ev;
    if (ev.dataset.go) { S.key = ev.dataset.go; S.tab = 'text'; S.at = nowAt(ev.dataset.go); e.preventDefault(); history.pushState(null, '', '#' + A.slug + '/' + S.key); renderAct(true); return; }
    S.tab = 'izm'; history.pushState(null, '', evH(S.ev)); renderAct(); e.preventDefault(); return;
  }
  const vd = e.target.closest('[data-si]'); if (vd) { S.si = +vd.dataset.si; S.at = null; S.tab = 'text'; history.pushState(null, '', '#' + A.slug + (S.key ? '/' + S.key : '')); renderAct(); return; }
  const fo = e.target.closest('[data-follow]');
  if (fo && A) {
    const f = folGet(), k = fo.dataset.follow; f[A.slug] = f[A.slug] || {};
    if (k in f[A.slug]) delete f[A.slug][k]; else f[A.slug][k] = nCh(k);
    const on = k in f[A.slug]; if (!Object.keys(f[A.slug]).length) delete f[A.slug];
    folSet(f); toast(on ? 'Следите члена' : 'Вече не следите члена'); renderAct(); return;
  }
  const mo = e.target.closest('[data-more]'); if (mo) { S.more += 30; renderAct(); return; }
  const cm = e.target.closest('[data-cmore]'); if (cm) { S.cmore += 25; renderAct(); return; }
  const r = e.target.closest('a.ref[data-k]');
  if (r && r.dataset.k === S.key) { e.preventDefault(); $('#pop').style.display = 'none'; flash(r.dataset.p, r.dataset.t); return; }
  const ct = e.target.closest('.cite'); if (ct) { copy(cite(S.key, ct.dataset.p)); return; }
  if (e.target.closest('[data-link]')) { if (S.a == null) history.replaceState(null, '', cmpH(CMP.a, CMP.b)); copy(location.href); return; }
  if (e.target.closest('[data-prompt]')) { copy(PROMPT); return; }
  const cp = e.target.closest('[data-copy]'); if (cp) copy($('#' + cp.dataset.copy).textContent);
});
document.addEventListener('change', e => {
  if (e.target.id === 'sa' || e.target.id === 'sb') { S.a = +$('#sa').value; S.b = +$('#sb').value; S.cmore = 25; S.cmpk = null; renderAct(); }
  else if (e.target.id === 'at') { S.at = e.target.value === '' ? null : +e.target.value; renderAct(); }
  else return;
  $('#' + e.target.id)?.focus({ preventScroll: true });
});
document.addEventListener('input', e => {
  if (e.target.id === 'hq') { S.q = e.target.value; home(true); }
  if (e.target.id === 'q') {
    S.q = e.target.value; const pos = e.target.selectionStart, inD = !!e.target.closest('details');
    const t = tocHtml(); $('#toc').innerHTML = t; $('#tocd .toc').innerHTML = t;
    const q = inD ? $('#tocd #q') : $('#toc #q'); q.focus(); q.setSelectionRange(pos, pos);
  }
});
function showPop(r) {
  const k = r.dataset.k, p = r.dataset.p, t = r.dataset.t, tx = curText(k); if (!tx) return;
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
