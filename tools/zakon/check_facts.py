#!/usr/bin/env python3
"""Независима проверка на фактите в „Законите във времето“. Пуска се отново след всяка промяна:
    python3 -B scan_facts.py <папка с данни, напр. docs/zakon/data> [<копие на lexifina/bulgaria-law>] [--detail]
Не ползва кода на сайта. Чете само изменящите закони от 2003 г. насам (zakon/, kodeks/) и данните."""
import tempfile, collections, datetime, difflib, email.utils, json, os, random, re, sys
import xml.etree.ElementTree as ET
args = [x for x in sys.argv[1:] if not x.startswith('--')]
D = args[0].rstrip('/') + '/'
R = (args[1] if len(args) > 1 else '/home/user/lexifina/bulgaria-law').rstrip('/') + '/'
DET = '--detail' in sys.argv
LET = 'абвгдежзиклмнопрстуфхцчшщюя'
MON = {m: i + 1 for i, m in enumerate('януари февруари март април май юни юли август септември октомври ноември декември'.split())}
L = lambda n: json.load(open(D + n, encoding='utf-8'))
o = lambda dv: (int(dv.split('/')[1]), int(dv.split('/')[0]))
OUT = {}
def H(s): print('\n== ' + s)
def ex(xs, n=8):
    for x in list(xs)[:(10 ** 6 if DET else n)]: print('   ', x)

# ------------------------------------------------------------------ source
def fkey(n):
    b = n[:-3]
    m = re.match(r'^(?:0-heading-(\d+)|(art|par)-(\d+)(?:-(\d+))?(?:-zz-heading-(\d+))?)$', b)
    if not m: return (-1, 0, 0, 0, b)
    if m[1]: return (0, 0, 0, int(m[1]), b)
    return (1 if m[2] == 'art' else 2, int(m[3]), int(m[4] or 0), int(m[5] or 0), b)
def corpus():
    out = {}
    for y in range(2003, datetime.date.today().year + 1):
        for kind in ('zakon', 'kodeks'):
            base = f'{R}{kind}/{y}'
            for d in sorted(os.listdir(base)) if os.path.isdir(base) else []:
                if not d.startswith('dv'): continue
                p = f'{base}/{d}'; fs = [f for f in os.listdir(p) if f.endswith('.md')]
                ti = open(p + '/README.md', encoding='utf-8').readline().lstrip('# ').strip() if 'README.md' in fs else ''
                if 'full-text.md' in fs: tx = open(p + '/full-text.md', encoding='utf-8').read()
                else:
                    xs = []
                    for f in sorted((f for f in fs if f != 'README.md'), key=fkey):
                        s = open(p + '/' + f, encoding='utf-8').read().strip()
                        m = re.match(r'^# (Чл\.\s*\S+|§\s*\S+?)\.?\n(.*)', s, re.S)
                        xs.append(f'{m[1]}. {m[2]}' if m else re.sub(r'^# ', '', s))
                    tx = '\n'.join(xs)
                out[f'{kind}/{y}/{d}'] = (ti, tx)
    return out
C = corpus()
dvp = lambda p: '%d/%s' % (int(re.match(r'\w+/(\d{4})/dv(\d+)', p)[2]), p.split('/')[1])
I = L('index.json'); ACT = {a['slug']: L(a['slug'] + '.json') for a in I['acts']}
HIST = {a['slug']: L(a['slug'] + '.hist.json') for a in I['acts'] if os.path.exists(D + a['slug'] + '.hist.json')}
TITLE = L('titles.json'); STAT = L('stat.json'); TEME = L('teme.json')
born = {}
for a in I['acts']:
    m = re.search(r'-(\d{4})-dv(\d+)', a['slug']); born[a['slug']] = (int(m[1]), int(m[2])) if m else (1991, 56)

# ------------------------------------------------------------------ official gazette line of an act ("Обн., ДВ, бр. 110 от 17.12.1999 г., ...")
def official(slug):
    """{ДВ: (дата, в сила от)} от реда „Обн.“ в началото на текста."""
    j = ' '.join(ACT[slug]['intro']); m = re.search(r'Обн\.?,?\s*ДВ.*', j)
    if not m: return {}
    out = {}; s = m[0]
    for m in re.finditer(r'бр\.\s*(\d+)\s*от\s*(\d{1,2})(?:\.(\d{1,2})\.|\s+([А-Яа-я]+)\s+)(\d{4})\s*г\.?((?:(?!бр\.).)*)', s):
        mon = int(m[3]) if m[3] else MON.get(m[4].lower())
        f = re.search(r'в сила от\s*(\d{1,2})\.(\d{1,2})\.(\d{4})', m[6] or '')
        out[f'{int(m[1])}/{m[5]}'] = (f'{m[5]}-{mon:02d}-{int(m[2]):02d}', f'{f[3]}-{int(f[2]):02d}-{int(f[1]):02d}' if f else None)
    return out
OFF = {s: official(s) for s in ACT}

H('1. Списък на измененията: излишни, липсващи, без дата')
def cites(s):
    r = set()
    for m in re.finditer(r'бр\.\s*((?:\d+\s*(?:,|и)\s*)*\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.)?(\d{4})', s):
        for n in re.findall(r'\d+', m[1]): r.add(f'{int(n)}/{m[2]}')
    return r
tot = collections.Counter(); MISS = {}
for a in I['acts']:
    s = a['slug']; g = a['gen']; am = ACT[s]['amend']; site = {e['dv'] for e in am}
    till = o(a['till']) if a.get('till') else (9999, 0)
    p1 = re.compile(r'^§\s*\d+[а-я]?\.\s*(?:\([^)]*\)\s*)?(?:В|Във)\s+' + re.escape(g) + r'\s*(?:\(|се\s|чл\.|ал\.)', re.M)
    act = {}; votes = collections.Counter(); ncit = 0
    for p, (ti, tx) in C.items():
        if g not in tx and g not in ti or p == a['path']: continue
        dv = dvp(p)
        zid = re.match(r'^Закон за (?:изменение|допълнение)(?: и допълнение)? на ' + re.escape(g) + r'\s*(?:\(|$|за )', ti)
        if (zid or p1.search(tx)) and born[s] < o(dv) < till: act.setdefault(dv, p)
        for m in re.finditer(r'^§\s*\d+[а-я]?\.\s*(?:\([^)]*\)\s*)?(?:В|Във)\s+' + re.escape(g) + r'\s*\((обн[^()]*(?:\([^()]*\)[^()]*)*)\)', tx, re.M):
            ncit += 1; votes.update(x for x in cites(m[1]) if born[s] < o(x) < till)
    extra = {d for d in site if o(d) < born[s]} | ({d for d in site if d not in OFF[s] and d not in act and votes[d] < 2} if len(OFF[s]) > 5 else set())
    m_act = {d for d in act if d not in site}
    m_cit = {d for d in list(votes) + list(OFF[s]) if d not in site and d not in act and (votes[d] >= 3 or d in OFF[s])}
    nod = [e['dv'] for e in am if not e.get('date')]
    MISS[s] = (sorted(m_act, key=o), sorted(m_cit, key=o), sorted(extra, key=o))
    for k, v in (('изменения', len(am)), ('излишни', len(extra)), ('липсват, актът е в записа', len(m_act)), ('липсват, цитирани', len(m_cit)), ('без дата', len(nod))): tot[k] += v
    if extra or m_act or m_cit or nod or f'{born[s][1]}/{born[s][0]}' != am[0]['dv']:
        print(f"  {a['title'][:40]:40} на сайта {len(am):3} | официален ред {len(OFF[s]):3} | излишни {len(extra):2} | липсват {len(m_act)} (с акт) + {len(m_cit)} (цитирани) | без дата {len(nod):3} | първо {am[0]['dv']} | текст до {a['latest']}")
        if m_act: print('      с акт в записа:', [(d, act[d]) for d in sorted(m_act, key=o)][:8])
        if m_cit: print('      цитирани:', sorted(m_cit, key=o)[:12])
        if DET and extra: print('      излишни:', sorted(extra, key=o))
print('  ОБЩО', dict(tot)); OUT['1'] = dict(tot)

H('2. Дати')
dd = collections.defaultdict(set); bad = []
today = datetime.date.today().isoformat()
for s, a in ACT.items():
    seen = set(); prev = ''
    for e in a['amend']:
        d = e.get('date')
        if e['dv'] in seen: bad.append(('повторен брой', s, e['dv']))
        seen.add(e['dv'])
        if not d: continue
        dd[e['dv']].add(d)
        if d > today: bad.append(('бъдеща', s, e['dv'], d))
        if int(d[:4]) != o(e['dv'])[0]: bad.append(('година', s, e['dv'], d))
        if d < prev: bad.append(('ред', s, e['dv'], d))
        prev = d
        if OFF[s].get(e['dv'], (d,))[0] != d: bad.append(('различна от официалния ред', s, e['dv'], d, OFF[s][e['dv']][0]))
for s in OFF:
    for dv, (d, _) in OFF[s].items():
        if dd.get(dv) and d not in dd[dv]: bad.append(('различна от официалния ред на друг акт', s, dv, d, sorted(dd[dv])))
for dv, v in dd.items():
    if len(v) > 1: bad.append(('две дати за един брой', dv, sorted(v)))
    w = datetime.date.fromisoformat(min(v)).weekday()
    if w > 4 and int(min(v)[:4]) > 2002: bad.append(('събота/неделя (провери)', dv, min(v)))
yy = collections.defaultdict(list)
for dv, v in dd.items():
    for d in v: yy[o(dv)[0]].append((o(dv)[1], d))
for y, l in yy.items():
    l.sort()
    for (n1, d1), (n2, d2) in zip(l, l[1:]):
        if n1 < n2 and d1 > d2: bad.append(('номер/дата', y, n1, d1, n2, d2))
print('  броеве с дата', len(dd), '| бележки', len(bad)); ex(bad, 20)

# ------------------------------------------------------------------ entry into force
NUM = {'един': 1, 'една': 1, 'два': 2, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6, 'седем': 7, 'девет': 9, 'десет': 10, 'четиринадесет': 14, 'тридесет': 30,
       'едномесечен': 1, 'двумесечен': 2, 'тримесечен': 3, 'шестмесечен': 6, 'деветмесечен': 9, 'дванадесетмесечен': 12}
def addm(d, n):
    y, m = divmod(d.month - 1 + n, 12); y += d.year; m += 1
    for q in (d.day, 30, 29, 28):
        try: return datetime.date(y, m, q)
        except ValueError: pass
def nxt(d):
    """Срокът изтича и законът действа от следващия ден: така броят и бележките в официалните текстове."""
    return (d + datetime.timedelta(1)).isoformat()
def when(e, pub):
    """датата в израза след „влиза в сила“ или None (събитие)."""
    e = re.sub(r'\s+', ' ', e).strip().lower()
    m = re.match(r'(?:считано )?от (\d{1,2})(?: ([а-я]+) |\.(\d{1,2})\.)(\d{4})', e)
    if m and (m[3] or m[2] in MON): return datetime.date(int(m[4]), int(m[3] or MON[m[2]]), int(m[1])).isoformat()
    if not pub: return None
    p = datetime.date.fromisoformat(pub)
    if re.match(r'(?:от )?(?:деня|датата) на (?:обнародване|публикуване)', e): return pub
    if re.match(r'от деня,? следващ', e): return (p + datetime.timedelta(1)).isoformat()
    m = re.match(r'(?:в срок )?(?:от )?(\d+|[а-я]+) (ден|дни|седмиц[аи]|месец[а]?|годин[аи]) (?:след|от) (?:деня на )?(?:обнародване|публикуване)', e)
    if m:
        n = int(m[1]) if m[1].isdigit() else NUM.get(m[1])
        if n: return nxt(p + datetime.timedelta(n * (7 if m[2][0] == 'с' else 1)) if m[2][0] in 'дс' else addm(p, n * (12 if m[2][0] == 'г' else 1)))
    m = re.match(r'в (\d+|[а-я]+)-?\s?(дневен|месечен) срок (?:от|след) (?:деня на )?(?:обнародване|публикуване)', e)
    if m:
        n = int(m[1]) if m[1].isdigit() else {'три': 3, 'седем': 7, 'дву': 2, 'едно': 1, 'шест': 6, 'десет': 10, 'тридесет': 30}.get(m[1])
        if n: return nxt(p + datetime.timedelta(n) if m[2] == 'дневен' else addm(p, n))
    m = re.match(r'в (\S+месечен) срок (?:от|след) (?:деня на )?обнародване', e)
    if m and m[1] in NUM: return nxt(addm(p, NUM[m[1]]))
    return None
def clause(tx, pub):
    """(обща дата или 'събитие', {§: (дата/'събитие', само част ли е)}, изречението) — по собствения прочит на заключителните разпоредби."""
    ps = [x for x in re.split(r'\n+', tx) if re.search(r'влиза(?:т)?\s+в\s+сила', x)]
    gen, exc, src = None, {}, ''
    gi = None
    # само собственият край на закона: спира се преди добавените преходни разпоредби на по-късни закони
    cutp = re.search(r'\n[^\n]{0,40}(?:разпоредби|РАЗПОРЕДБИ|Разпоредби)[^\n]{0,40}\n?[^\n]{0,20}(?:към|КЪМ) [А-Я][^\n]*\n', tx)
    if cutp: ps = [x for x in re.split(r'\n+', tx[:cutp.start()]) if re.search(r'влиза(?:т)?\s+в\s+сила', x)] or ps
    for i, x in enumerate(ps):
        if re.match(r'^(?:§\s*\d+[а-я]?\.\s*)?(?:\(\d+\)\s*)?(?:Този |Настоящият )?(?:Законът|Кодексът|закон|кодекс)\s+влиза\s+в\s+сила', x): gi = i
    if gi is not None:
        x = ps[gi]; src = x
        m = re.search(r'влиза\s+в\s+сила\s+(.*)', x, re.S); c = re.split(r',?\s*с\s+изключение\s+на\s*', m[1], maxsplit=1)
        gen = when(c[0], pub) or 'събитие'
        if len(c) > 1: scan_exc(c[1], pub, exc)
    for i, x in enumerate(ps):
        if gi is not None and gi < i < gi + 12 and src.split(' // ')[0].rstrip().endswith('изключение на:') and re.match(r'^(?:\d+\.|[а-я]\)|-)\s*(?:разпоредб\w+ на )?(?:§|[Пп]араграф)', x):
            scan_exc(re.sub(r'^(?:\d+\.|[а-я]\)|-)\s*', '', x), pub, exc); src += ' // ' + x; continue
        m = re.match(r'^(?:§\s*\d+[а-я]?\.\s*)?((?:Разпоредб\w+ на )?(?:§|Параграф)[^"„]{0,300}?)\s+влизат?\s+в\s+сила\s+(.*)', x, re.S)
        if i != gi and m and (gi is None or abs(i - gi) < 6): scan_exc(x[m.start(1):], pub, exc); src += ' // ' + x
    if gen is None:
        gen = (datetime.date.fromisoformat(pub) + datetime.timedelta(4)).isoformat() if pub else None
    return gen, exc, src
def scan_exc(t, pub, exc):
    pos = 0
    for m in re.finditer(r'влизат?\s+в\s+сила\s+((?:(?!влизат?\s+в\s+сила).){3,140})', t, re.S):
        subj = t[pos:m.start()]; d = when(m[1], pub) or 'събитие'; pos = m.start(1)
        subj = re.sub(r'[Пп]араграфи?', '§', subj)
        subj = re.sub(r'(?:§[^§]*?)?\bот (?:преходните|заключителните|допълнителните)', lambda q: q[0], subj)
        subj = re.sub(r'\d{1,2}\s+(?:' + '|'.join(MON) + r')\s+\d{4}\s*г\.?', '', subj)
        for q in re.finditer(r'§\s*(\d+[а-я]?(?:\s*(?:,|и|-|–)\s*(?:§\s*)?\d+[а-я]?(?![\dа-я]*\s*г\.))*)([^§]*)', subj):
            nums = re.findall(r'\d+[а-я]?|[-–]', q[1]); last = None; got = []
            for j, z in enumerate(nums):
                if z in '-–': continue
                if j and nums[j - 1] in '-–' and last and last.isdigit() and z.isdigit(): got += [str(v) for v in range(int(last) + 1, int(z) + 1)]
                else: got.append(z)
                last = z
            part = bool(re.match(r'\s*,?\s*(?:т\.|точк|букв|относно|\(относно|в част|в\s+частта|ал\.|изр|досежно|по отношение)', q[2]))
            for z in got:
                exc.setdefault(z, []).append((d, part and z == got[-1]))
def lab(k):
    m = re.match(r'^art-(\d+)(?:-(\d+))?$', k)
    return str(int(m[1])) + (LET[int(m[2]) - 1] if m[2] else '') if m else None

H('3. Влизане в сила: сайтът срещу заключителните разпоредби (само членове, при които § се намира еднозначно)')
CL = {}; res = collections.Counter(); wrong = []; okrows = []
for s, h in HIST.items():
    a = ACT[s]; g = a['gen']
    for k, rows in h['f'].items():
        n = lab(k)
        if not n: continue
        for r in rows:
            e = a['amend'][r[0]]; pub = e.get('date') or OFF[s].get(e['dv'], (None,))[0]
            if not e.get('by') or e.get('also') or not pub: continue
            p = e['by']['path']
            if p not in C: continue
            tx = C[p][1]
            if (p, pub) not in CL:
                CL[p, pub] = (clause(tx, pub), re.split(r'\n(?=§\s*\d+[а-я]?\.)', '\n' + re.split(r'\n(?:ПРЕХОДН|ЗАКЛЮЧИТЕЛН|ДОПЪЛНИТЕЛН|Преходн|Заключителн)', tx)[0] if g in C[p][0] else '\n' + tx))
            (gen, exc, src), blocks = CL[p, pub]
            zid = g in C[p][0]
            rx = re.compile(r'(?:[Чч]л\.|[Чч]лен)\s*' + n + r'(?![\dа-я])')
            hit = []
            for b in blocks:
                m = re.match(r'\s*§\s*(\d+[а-я]?)\.\s*(.*)', b, re.S)
                if not m: continue
                body = m[2]
                if zid:
                    if re.match(r'(?:В|Във)\s+(?:Закона|Кодекса|\S+ния кодекс|\S+ския закон)', body): continue
                    if rx.search(re.split(r'["„]', body, maxsplit=1)[0][:120]): hit.append(m[1])
                elif re.match(r'(?:В|Във)\s+' + re.escape(g), body): hit.append(m[1])
            if len(set(hit)) != 1: res['§ не е еднозначен'] += 1; continue
            x = exc.get(hit[0]); 
            if x and (len(x) > 1 or x[0][1]): want = 'част'; cand = {d for d, _ in x} | {gen}
            else: want = x[0][0] if x else gen; cand = {want}
            got = r[1]; src2 = r[2]
            row = (s, k, e['dv'], '§ ' + hit[0], 'сайт', got or r[2], src2, 'по закона', want if want != 'част' else sorted(cand), src[:420], 'изкл' if x else ('общо' if exc else 'без изкл.'))
            if src2 == 'x': c = 'сайт: актът липсва'
            elif want == 'част': c = 'част: вярно (възможни дати)' if (got is None or got in cand) else 'част: дата извън възможните'
            elif want == 'събитие': c = 'събитие: сайт без дата' if got is None else 'събитие: сайт с дата'
            elif got is None: c = 'сайтът казва „не е ясно“, а е ясно (' + (r[4] if len(r) > 4 else '?') + ')'
            elif got == want: c = 'вярно'
            elif src2 == 'n' and 0 < abs((datetime.date.fromisoformat(got) - datetime.date.fromisoformat(want)).days) <= 3: c = 'бележката е с 1–3 дни различна от сметката'
            else: c = 'РАЗЛИЧНА ДАТА' + (' (бележка в текста)' if src2 == 'n' else '')
            res[c] += 1; row = (c,) + row
            (okrows if c == 'вярно' else wrong).append(row)
for c, v in res.most_common(): print(f'  {v:5} {c}')
bya = collections.Counter((w[0], w[1]) for w in wrong)
for c in ('РАЗЛИЧНА ДАТА', 'РАЗЛИЧНА ДАТА (бележка в текста)', 'част: дата извън възможните'):
    print('  *', c); seen = set(); xs = []
    for w in wrong:
        if w[0] == c and (w[1], w[3], w[4]) not in seen: seen.add((w[1], w[3], w[4])); xs.append(w[1:])
    ex(xs, 12)
OUT['3'] = dict(res)
json.dump({'wrong': wrong, 'ok': okrows}, open(os.path.join(tempfile.gettempdir(), 'facts_force.json'), 'w', encoding='utf-8'), ensure_ascii=False)

H('3б. Общата дата на измененията (ef) срещу официалния ред „в сила от“ и заключителните разпоредби')
c = collections.Counter(); xs = []
for s, h in HIST.items():
    for i, f in enumerate(h['ef']):
        e = ACT[s]['amend'][i]; off = OFF[s].get(e['dv'])
        if i == 0: continue
        if off and off[1] and f[0] is None: c['сайт без дата, а официалният ред я дава'] += 1; xs.append((s, e['dv'], 'сайт няма', off[1]))
        elif off and off[1]: c['съвпада' if off[1] == f[0] else 'различна от официалния ред'] += 1; (off[1] != f[0]) and xs.append((s, e['dv'], 'сайт', f, 'ред', off[1]))
        elif e.get('by') and e.get('date') and e['by']['path'] in C:
            q = clause(C[e['by']['path']][1], e['date']); w = q[0]
            t = 'съвпада със закона' if (f[0] or 'събитие') == w else 'различна от закона'; c[t] += 1
            if t[0] == 'р': xs.append((s, e['dv'], 'сайт', f, 'закон', w, q[2][:200]))
for k, v in c.most_common(): print(f'  {v:5} {k}')
ex([x for x in xs if x[2] != 'сайт няма'], 14)

# ------------------------------------------------------------------ words
H('4. Броят на думите: независимо преброяване')
def toks(t):
    out = []
    for l in (t or '').split('\n'):
        l = l.strip()
        if not l or l.startswith('# ') or re.fullmatch(r'\(отм\.?\)|-{5,}', l, re.I): continue
        l = re.sub(r'^(?:## |\(\d+[а-я]?\) ?|\d+[а-я]?\. |[а-я]\) |§ ?\d+[а-я]?\. ?)', '', l)
        if l: out.append(l.split())
    return out
UNK = '⟨?⟩'
pairs = []; diffs = []; T = collections.Counter(); DOM = []
for s, rows in STAT['ev'].items():
    if s not in HIST: continue
    h = HIST[s]; am = ACT[s]['amend']; ix = {e['dv']: i for i, e in enumerate(am)}; per = {}
    for k, v in h['u'].items():
        if k.startswith('h-'): continue
        why = dict(h['why'].get(k, [])); con = set(h['confl'].get(k, []))
        for (i0, a), (i, b) in zip(v, v[1:]):
            q = per.setdefault(i, [0, 0, 0, 0, 0, 0])
            if k not in am[i]['touched']: q[4] += 1; continue
            rw = why.get(i) == 'rew' and (i - 1) not in con
            if b is None or (a is None and not rw) or isinstance(b, str) and UNK in b and any(UNK in ' '.join(x) and x not in toks(a or '') for x in toks(b)): q[3] += 1; continue
            A = collections.Counter(); B_ = collections.Counter()
            la, lb = toks(a) if a else [], toks(b) if b else []
            rest = list(la); nb = []
            for x in lb: rest.remove(x) if x in rest else nb.append(x)
            unk = a is None or any(UNK in ' '.join(x) for x in rest)
            wa = [w for x in rest if UNK not in ' '.join(x) for w in x]; wb = [w for x in nb for w in x]
            # LCS с динамично програмиране вместо difflib (точният минимум)
            if len(wa) * len(wb) < 250000:
                pr = [0] * (len(wb) + 1)
                for w in wa:
                    cu = [0]
                    for j, z in enumerate(wb): cu.append(pr[j] + 1 if w == z else max(pr[j + 1], cu[j]))
                    pr = cu
                m = pr[-1]
            else: m = sum((collections.Counter(wa) & collections.Counter(wb)).values())
            ad, rm = len(wb) - m, len(wa) - m
            if unk:
                if a is None or rw: q[2] += ad; q[1] += rm
                else: q[3] += 1
            else: q[0] += ad; q[1] += rm
    for r in rows:
        mine = per.get(ix[r[0]], [0] * 6); pairs.append((s, r[0])); T['двойки'] += 1
        x, y = sum(r[1:4]), sum(mine[:3])
        T['сайт'] += x; T['мое'] += y; T['наново'] += r[3]; T['непреброени'] += r[4]
        if abs(x - y) > max(5, .05 * max(x, y)): diffs.append((s, r[0], 'сайт', r[1:], 'мое', mine[:4]))
        if not any(r[1:]): T['без никакво число'] += 1
print(' ', dict(T), '| разлика над 5 %:', len(diffs)); ex(diffs, 10)
cells = collections.defaultdict(list)
for t in TEME:
    for s in t['acts']:
        for r in STAT['ev'].get(s, []): cells[t['id'], o(r[0])[0]].append((sum(r[1:4]), s, r[0], r[3], r[4]))
big = [(k, sum(x[0] for x in v), max(v)) for k, v in cells.items() if sum(x[0] for x in v) >= 3000]
print('  полета с число', sum(1 for v in cells.values() if sum(x[0] for x in v)), '| „?“', sum(1 for v in cells.values() if not sum(x[0] for x in v)), '| ≥3000 думи', len(big),
      '| от тях едно изменение дава над 60 %:', sum(1 for b in big if b[2][0] > .6 * b[1]))
ex(sorted(((b[1], b[0], 'най-голямо', b[2][:3], f'{100 * b[2][0] // b[1]} %') for b in big), reverse=True), 12)
print('  дял „написани наново“ по тема:', {t['name']: f"{100 * sum(x[3] for k, v in cells.items() if k[0] == t['id'] for x in v) // max(1, sum(x[0] for k, v in cells.items() if k[0] == t['id'] for x in v))} %" for t in TEME})

H('5. Теми и „последни“')
allev = sorted(((e.get('date') or OFF[s].get(e['dv'], ('',))[0], s, e['dv'], bool(e.get('date'))) for s, a in ACT.items() for e in a['amend'][1:]), reverse=True)
rec = {(r['slug'], r['dv']) for r in I['recent'][:15]}
print('  липсват от първите 15 „последни“:', [(d, s, dv) for d, s, dv, _ in allev[:15] if (s, dv) not in rec])
for t in TEME:
    want = [(d, s, dv) for d, s, dv, _ in allev if s in t['acts']][:20]; got = {(x['slug'], x['dv']) for x in t['items']}
    m = [w for w in want if (w[1], w[2]) not in got]
    print(f"  {t['name']:28} {len(t['items']):2} записа, последно {t['items'][0]['date'] if t['items'] else '-'} | липсват от 20-те най-нови: {len(m)} {m[:3]}")

H('6. Числата в index.json')
for a in I['acts']:
    A_ = ACT[a['slug']]; chk = {'amend': len(A_['amend']) - (a['slug'] != 'konstitutsiya'), 'found': sum(1 for e in A_['amend'] if e.get('by')), 'arts': sum(k.startswith('art-') for k in A_['order']), 'versions': len(A_['commits'])}
    for k, v in chk.items():
        if a[k] != v: print('  разлика', a['slug'], k, a[k], v)
    ds = [(d, dv) for d, s, dv, _ in allev if s == a['slug']]
    if ds and a.get('last') and a['last']['dv'] != ds[0][1] or not a.get('last'): print('  „Последно“:', a['slug'], (a.get('last') or {}).get('dv'), 'а трябва', ds[0])
c = I.get('check') or {}
if c: print('  check: сбор по кодекси', {k: sum(x[k] for x in c['list']) for k in ('ok', 'bad', 'part', 'unk')}, 'общо', {k: v for k, v in c.items() if k != 'list'})
nt = collections.Counter()
for s, a in ACT.items():
    for e in a['amend'][1:]:
        nt['със заглавие' if TITLE.get(s, {}).get(e['dv']) else 'без: преди приемането' if o(e['dv']) < born[s] else 'без: друго'] += 1
print('  заглавия:', dict(nt), '| в titles.json', sum(len(v) for v in TITLE.values()))

H('7. RSS')
rd = os.path.join(D, '..', 'rss'); c = collections.Counter(); bad = []
ids = {t['id'] for t in TEME}
for f in sorted(os.listdir(rd)):
    try: root = ET.parse(os.path.join(rd, f)).getroot()
    except ET.ParseError as e_: bad.append((f, 'невалиден XML', str(e_))); continue
    its = root.findall('.//item'); c['емисии'] += 1; c['записи'] += len(its); pv = None; gs = set()
    if len(its) < 2: bad.append((f, 'записи', len(its)))
    for it in its:
        l = it.findtext('link'); m = re.match(r'https://dansum\.github\.io/web-apps/zakon/#([\w-]+)/!izm@(\d+)-(\d{4})$', l or '')
        if not m or m[1] not in ACT or not any(e['dv'] == f'{m[2]}/{m[3]}' for e in ACT[m[1]]['amend']): bad.append((f, 'връзка', l))
        d = email.utils.parsedate_to_datetime(it.findtext('pubDate'))
        if d.date().isoformat() > today: bad.append((f, 'бъдеща дата', l))
        if pv and d > pv: bad.append((f, 'ред', l))
        pv = d; g = it.findtext('guid')
        if g in gs: bad.append((f, 'повторен guid', g))
        gs.add(g)
print(' ', dict(c)); ex(bad, 30)

H('8. Други проверки')
rows_ak = [r for r in okrows if r[7] in 'ak']; wr_ak = [w for w in wrong if w[0] == 'РАЗЛИЧНА ДАТА']
print(f'  дати по закона или по Конституцията (без бележка): верни {len(rows_ak)}, грешни {len(wr_ak)}')
print('  ef от сменен акт в записа: дата повече от 3 години след обнародването:', [(s, ACT[s]['amend'][i]['dv'], f[0]) for s, h in HIST.items() for i, f in enumerate(h['ef']) if f[0] and ACT[s]['amend'][i].get('date') and int(f[0][:4]) - int(ACT[s]['amend'][i]['date'][:4]) > 3])
print('  броят „изменения“ включва обнародването:', sum(1 for s, a in ACT.items() if s != 'konstitutsiya' and (int(a['amend'][0]['dv'].split('/')[1]), int(a['amend'][0]['dv'].split('/')[0])) == born[s]), 'акта')
hid = 0; rep = sum(r[4] for v in STAT['ev'].values() for r in v)
for s, h in HIST.items():
    ix = {r[0] for r in STAT['ev'][s]}; chg = collections.defaultdict(set)
    for k, v in h['u'].items():
        for (_, _), (i, _) in zip(v, v[1:]): chg[i].add(k)
    for i, e in enumerate(ACT[s]['amend']):
        if e['dv'] not in ix: continue
        for k in e['touched']:
            if k.startswith('h-') or k in chg[i]: continue
            st = 0
            for q, t in h['u'].get(k, []):
                if q <= i: st = t
            if st is None or isinstance(st, str) and UNK in st: hid += 1
print(f'  разпоредби, които не се броят: сайтът показва {rep}, а още {hid} са засегнати и невъзстановени, без да се показват')
k_ = ACT['konstitutsiya']['files']; print('  Конституция: редакции с „Източникът не дава текста“:', sum('Източникът не дава текста' in (x['text'] or '') for v in k_.values() for x in v), '| думи', STAT['ev']['konstitutsiya'])
byi = collections.defaultdict(list)
for p in C: byi[dvp(p)].append(p)
fm = []; fm2 = []
for a in I['acts']:
    s = a['slug']; g = a['gen']; rx = re.compile(r'^(?:§\s*\d+[а-я]?\.|\d+\.)\s*(?:В|Във|Член)\s*(?:чл\.|§|ал\.|\d)[^\n"„]{0,80}?\bот\s+' + re.escape(g) + r'\s*\((?:обн|ДВ)', re.M)
    sd = {e['dv']: e for e in ACT[s]['amend']}
    for p, (ti, tx) in C.items():
        if g in tx and born[s] < o(dvp(p)) and rx.search(tx) and p != a['path'] and not (a.get('till') and o(dvp(p)) >= o(a['till'])):
            e = sd.get(dvp(p)); have = {b['path'] for b in ([e['by']] if e and e.get('by') else []) + (e.get('also', []) if e else [])}
            if p not in have: (fm if e else fm2).append((s, dvp(p), p, rx.search(tx)[0][:90]))
print('  „§ N. В чл. X от <закона> (обн. …)“: актът е в записа, а сайтът не го свързва', len(fm), '| изобщо няма такова изменение на сайта', len(fm2)); ex(fm, 20); ex(fm2)
kc = [(s, e['dv']) for s, a in ACT.items() for e in a['amend'] if re.search(r'(?:Конституционния съд|РКС|противоконст)[^;]{0,60}бр\. ' + e['dv'].split('/')[0] + ' от (?:[0-9.]+)?' + e['dv'].split('/')[1], ' '.join(x.get('ex', '')[:3000] for x in a['amend'][-8:]))]
print('  решения на Конституционния съд, показани като „изм.“:', len(kc), kc[:12])
