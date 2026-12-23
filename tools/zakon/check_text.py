#!/usr/bin/env python3
"""Търси белези за повреден текст в данните на „Законите във времето“.

  python3 -B scan_text.py <папка с данни> [--full] [--only=<част от slug>] [--kind=<вид>]

За всеки белег: колко члена (единици) засяга и примери. Мястото е:
  П/днес   - направено от програмата, личи в последния текст (при "enacted" последното състояние)
  П/минало - направено от програмата, личи само към минали дати
  О        - има го и в официалния текст в записа (files): грешка на източника или на разделянето на членове
"""
import collections, glob, json, os, re, sys

LET = 'абвгдежзийклмнопрстуфхцчшщъьюя'
NOTE = re.compile(r'\((?:[^()]|\([^()]*\))*?(?:ДВ|бр\.)(?:[^()]|\([^()]*\))*\)')
MARK = re.compile(r'^(?:\((\d+[а-я]?)\)|(\d+[а-я]?)\.(?=\s|$)|([а-я]{1,2})\))')
INSTR = re.compile(r'се правят следните|се\s+заменят?\s+със?\s+["„]|се\s+заличават?\s*[.;]|се\s+изменят?\s+така\s*:|'
                   r'[Сс]ъздават?\s+се\s+(?:нов[аи]?\s+)?(?:ал\.|т\.|чл\.|изречение|алинея)|'
                   r'[Дд]осегашн(?:ата|ият|ите)\s+(?:ал\.|т\.|чл\.|текст)[^.;]{0,60}\sстават?\s|накрая се добавя|се добавят?\s+["„]')
ENDP = re.compile(r'[.;:,)"“”!?…]$')


def nkey(x):
    m = re.match(r'^(\d+)([а-я]?)$', x)
    return (int(m[1]), LET.find(m[2]) if m[2] else -1) if m else (0, 0)


def squash(t):
    t = t.translate(str.maketrans({'„': '"', '“': '"', '”': '"', '–': '-', '—': '-', 'ѝ': 'й', '\xa0': ' '}))
    return re.sub(r'\s+', ' ', NOTE.sub('', t))


def blocks(t):
    """[(level, marker, line)] of the body, and the caption."""
    ls = t.rstrip('\n').split('\n')
    cap, body = None, []
    for x in ls[1:]:
        if x.startswith('## ') and not body:
            cap = x[3:]
        elif x.strip():
            m = MARK.match(NOTE.sub('', x.strip()).strip())
            body.append((0, m[1]) if m and m[1] else (1, m[2]) if m and m[2] else (2, m[3]) if m and m[3] and len(m[3]) == 1 else (3, None))
            body[-1] += (x.strip(),)
    return cap, body


def symptoms(key, t):
    """yield (kind, snippet)"""
    head = t.split('\n', 1)[0]
    if not head.startswith(('# Чл', '# §')):
        return
    cap, body = blocks(t)
    art = key.startswith('art-')
    s = '\n'.join(b[2] for b in body)
    clean = NOTE.sub('', s)
    if not clean.strip():
        yield 'празен член', head
        return
    if re.search('[⟦⟧\x01]', t):
        yield 'служебен знак', t[max(0, re.search('[⟦⟧\x01]', t).start() - 30):][:80]
    # order of paragraphs, points
    seen_al, last_al, seen_t, last_t = set(), None, set(), None
    for lv, mk, line in body:
        if lv == 0:
            if mk in seen_al:
                yield 'повторена алинея', line[:80]
            elif last_al is not None:
                a, b = nkey(last_al), nkey(mk)
                if b < a:
                    yield 'разместени алинеи', f'({last_al}) … {line[:60]}'
                elif b[0] > a[0] + 1:
                    yield 'пропусната алинея', f'({last_al}) … {line[:60]}'
            elif nkey(mk)[0] != 1:
                yield 'пропусната алинея', '(първа) ' + line[:60]
            seen_al.add(mk); last_al = mk; seen_t, last_t = set(), None
        elif lv == 1:
            if mk in seen_t:
                yield 'повторена точка', line[:80]
            elif last_t is not None:
                a, b = nkey(last_t), nkey(mk)
                if b < a:
                    yield 'разместени точки', f'{last_t}. … {line[:60]}'
                elif b[0] > a[0] + 1:
                    yield 'пропусната точка', f'{last_t}. … {line[:60]}'
            seen_t.add(mk); last_t = mk
    if art:
        m = INSTR.search(clean)
        if m:
            yield 'указание в текста', clean[max(0, m.start() - 40):m.end() + 40]
        m = re.search(r'(?m)^["„]?(?:Чл\.\s*\d+[а-я]?\.|§\s*\d+[а-я]?\.)', clean)
        if m:
            yield 'погълнат друг член', clean[m.start():m.start() + 80]
        m = re.search(r'(?m)^(?:Глава|ГЛАВА|Раздел|РАЗДЕЛ|Дял|ДЯЛ)\s+[^.;]{1,60}$', clean)
        if m:
            yield 'заглавие на глава или раздел в член', m[0]
    q = clean.replace('„', '"').replace('“', '"').replace('”', '"')
    if q.count('"') % 2:
        i = q.rfind('"')
        yield 'нечетен брой кавички', q[max(0, i - 60):i + 20]
    for m in re.finditer(r',\s*[,;.]|;\s*[;,]|\.\s*[;,](?!\s*\d)|(?<!\.)\.\.(?!\.)|:\s*[;.,]|\(\s*\)', clean):
        pre = clean[max(0, m.start() - 6):m.start() + 1]
        if m[0][0] == '.' and re.search(r'(?:\b(?:г|т|ал|чл|лв|др|пр|бр|стр|кв|м|в|ч|д|р|н|п|с|хил|млн|млрд|б|нар|изм|доп|обн|отм)|["\d])\.$', pre):
            continue
        yield 'двоен препинателен знак', clean[max(0, m.start() - 40):m.end() + 15]
        break
    for m in re.finditer(r'(?<![\w-])([А-Яа-я]{2,})\s+\1(?![\w-])', clean):
        if m[1].lower() in ('на', 'се', 'за') or len(m[1]) > 3:
            yield 'повторена дума', clean[max(0, m.start() - 40):m.end() + 40]
            break
    m = re.search(r'(?<![\w№])(?:чл|ал|т)\.\s*\d+[а-я]?\s+(?:\d+[а-я]?(?=[,.;\s])(?!\s*(?:г\.|лв|евро|на сто|дни|месец|дн|час))|чл\.\s*\d)', clean)
    if m:
        yield 'липсва запетая между позовавания', clean[max(0, m.start() - 30):m.end() + 30]
    m = re.search(r'([а-я]{3,})\s+((?:или|и) (?:съответно|на съответно))|[а-я]\s+както и [а-я]', clean)
    for lv, mk, line in body:
        l = NOTE.sub('', line).strip()
        if lv < 3 and l and not ENDP.search(l) and '⟨?⟩' not in l and not l.endswith(('или', 'и', 'отм.', '%')):
            yield 'без знак накрая', f'…{l[-90:]}'
            break
    if body and body[-1][0] == 3 and len(body) > 1 and art:
        l = NOTE.sub('', body[-1][2]).strip()
        if l and len(l) < 200 and not ENDP.search(l) and '|' not in l and '\t' not in l:
            yield 'чужд ред накрая', l[:120]
    m = re.search(r'(?<=[а-я])[A-Za-z](?=[а-я])', clean)
    if m:
        yield 'латинска буква в дума', clean[max(0, m.start() - 15):m.end() + 15]
    m = re.search(r'(?<![\w.)])[;,]\s*(?=\n|$)|^\s*[;,.]|(?m:^(?:\(\d+[а-я]?\)|\d+[а-я]?\.|[а-я]\))\s*[;,.]?$)', clean)
    if m and '(отм' not in clean[m.start():m.end() + 8]:
        yield 'празна част', repr(clean[max(0, m.start() - 20):m.end() + 40])
    if cap is not None and '⟨?⟩' not in cap:
        c = NOTE.sub('', cap).strip()
        if not c:
            yield 'празно заглавие', head
        elif re.search(r'[;:,]$|\.$', c) and not re.search(r'(?:др|пр|г)\.$', c) or len(c) > 260 or re.match(r'^(?:\(\d|\d+\.|[а-я]\))', c) or INSTR.search(c):
            yield 'съмнително заглавие', c[:120]
        elif re.search(r'(?:^|\s)(?:Глава|Раздел|Дял)\s+[IVXА-Я]', c) or re.match(r'^[а-я]', c):
            yield 'съмнително заглавие', c[:120]


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    opt = dict(x[2:].split('=', 1) if '=' in x else (x[2:], '1') for x in sys.argv[1:] if x.startswith('--'))
    data = args[0]
    out = collections.defaultdict(dict)   # kind -> {(slug, key, where): (dv, snippet)}
    units = 0
    for f in sorted(glob.glob(os.path.join(data, '*.json'))):
        slug = os.path.basename(f)[:-5]
        if not re.match(r'(kodeks|zakon|konst)', slug) or slug.endswith('.hist') or opt.get('only', '') not in slug:
            continue
        a = json.load(open(f, encoding='utf-8'))
        hf = f[:-5] + '.hist.json'
        h = json.load(open(hf, encoding='utf-8')) if os.path.exists(hf) else {'u': {}, 'ev': []}
        ent = a.get('enacted')
        # order of the articles
        arts = [k for k in a['order'] if k.startswith('art-') and (a['files'][k][-1]['text'])]
        for x, y in zip(arts, arts[1:]):
            if y[:10] < x[:10] and not y.endswith('-d'):
                out['разместени членове'][(slug, y, 'О')] = ('', f'{x} -> {y}')
        for k in arts:
            if k.endswith('-d'):
                out['член с два текста'][(slug, k, 'О')] = ('', (a['files'][k][-1]['text'] or '')[:70].replace('\n', ' '))
        for k in set(a['files']) | set(h['u']):
            units += 1
            off = [v['text'] for v in a['files'].get(k, []) if v['text']]
            offs = {(kd, squash(sn)[:60]) for t in off for kd, sn in symptoms(k, t)}
            offk = {kd for kd, _ in offs}
            if off:
                for kd, sn in symptoms(k, off[-1]):
                    out[kd].setdefault((slug, k, 'О'), ('', sn))
            seq = h['u'].get(k, [])
            for j, (i, t) in enumerate(seq):
                if not isinstance(t, str):
                    continue
                for kd, sn in symptoms(k, t):
                    if kd in offk:   # the official text has the same
                        continue
                    where = 'П/днес' if j == len(seq) - 1 else 'П/минало'
                    dv = h['ev'][i][0] if h['ev'] else ''
                    if (slug, k, 'П/днес') in out[kd]:
                        continue
                    if where == 'П/днес':
                        out[kd].pop((slug, k, 'П/минало'), None)
                    out[kd].setdefault((slug, k, where), (dv, sn))
    print('единици:', units)
    for kd in sorted(out, key=lambda x: -sum(1 for z in out[x] if z[2] != 'О')):
        if opt.get('kind') and opt['kind'] not in kd:
            continue
        c = collections.Counter(z[2] for z in out[kd])
        print(f"\n## {kd}: П/днес {c['П/днес']}, П/минало {c['П/минало']}, О {c['О']}")
        rows = sorted(out[kd].items(), key=lambda x: ('П/днес', 'П/минало', 'О').index(x[0][2]))
        lim = 10 ** 6 if 'full' in opt else 14
        show = [r for r in rows if r[0][2] != 'О'][:lim] + [r for r in rows if r[0][2] == 'О'][:lim if 'full' in opt else 5]
        for (slug, k, w), (dv, sn) in show:
            print(f'  {w:8} {slug} {k} {dv} | {sn!r}'[:330])


if __name__ == '__main__':
    main()
