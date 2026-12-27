#!/usr/bin/env python3
"""Попълване на текстове, които програмата не може да сглоби (filled.json).

  popalni.py <лекс> <данни> list [<акт>]              непълните разпоредби
  popalni.py <лекс> <данни> show <акт> <разпоредба>   текстът преди първата неприложена промяна, указанието и какво е направила програмата
  popalni.py <лекс> <данни> raw <акт> <ДВ> <израз>    търси в указанията на изменящия закон
  popalni.py <лекс> <данни> edit <акт> <разпоредба> <файл.json>   [["старо","ново"], ...] върху текста преди промяната
  popalni.py <лекс> <данни> put <акт> <разпоредба> <файл.txt>     целият текст след промяната
  popalni.py <лекс> <данни> skip <акт> <разпоредба> "<причина>"

Записът отива в $POPALNI (или filled.json). Всяка нова дума трябва да я има в стария текст или в указанието.
"""
import difflib
import json
import os
import re
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import consolidate as C  # noqa: E402
import build_data as B  # noqa: E402

LEX, DATA, CMD, *ARG = sys.argv[1:]
B.LEX = LEX
OUT = os.environ.get('POPALNI') or C.FILLED_FILE
OWN = json.load(open(OUT, encoding='utf-8')) if os.path.exists(OUT) else {}
for s_, us in OWN.items():
    if s_ != '_skip':
        for k_, evs in us.items():
            C.FILLED.setdefault(s_, {}).setdefault(k_, {}).update(evs)


def act(slug):
    return json.load(open(os.path.join(DATA, slug + '.json'), encoding='utf-8'))


def whole(u):
    return u is C.ABSENT or (u is not None and C.known(u))


def excerpt(a, e):
    tx = [B.amender_text(x['path']) for x in [e['by']] + e.get('also', [])] if e.get('by') else []
    ti = [x['title'] for x in [e['by']] + e.get('also', [])] if e.get('by') else []
    return '\n\n'.join(B.excerpt_for(t, a['gen'], bool(B.own_zid(n, a['gen']))) for t, n in zip(tx, ti))


def state(slug, k):
    """-> (act, result, index of the first event that is not applied or None, text before, state after)."""
    a = act(slug)
    r = C.build_hist(a, LEX, only=[k])
    st = r['states'].get(k)
    if st is None:
        sys.exit('няма такава разпоредба')
    if whole(st[-1]):
        return a, r, None, None, st[-1]
    i = len(st) - 1
    while i > 0 and not whole(st[i - 1]):
        i -= 1
    before = None if i == 0 else '' if st[i - 1] is C.ABSENT else C.render(st[i - 1])
    return a, r, i, before, st[i]


def name(k):
    """art-073-11 -> 73л (the keys leave out "й"; it is written 09-00)."""
    m = re.match(r'art-0*(\d+)(?:-(\d+))?(?:-(\d+))?', k)
    if not m:
        return None
    if m[2] == '09' and m[3] == '00':
        return m[1] + 'й'
    ab = 'абвгдежзиклмнопрстуфхцчшщюя'
    return m[1] + (ab[int(m[2]) - 1] if m[2] and 0 < int(m[2]) <= len(ab) else '') + (str(int(m[3])) if m[3] else '')


def pieces(ex, k, pars):
    n = name(k)
    rx = re.compile(r'(?:чл\.|[Чч]лен|[Чч]ленове|Чл\.)[^\n"„]{0,80}?(?<!\d)' + re.escape(n) + r'(?![а-я\d])') if n else None
    out = []
    for b in re.split(r'\n(?=§\s*\d+[а-я]?\.)', '\n' + ex):
        b = b.strip()
        p = re.match(r'§\s*(\d+[а-я]?)', b)
        hit = p and p[1] in pars
        if not hit and not (rx and rx.search(b)):
            continue
        if len(b) < 7000:
            out.append(b)
            continue
        its = re.split(r'\n(?=\d+[а-я]?\.\s+(?:В\s|Член|Чл\.|Създава|Досегашн|Навсякъде|Параграф|След|Отменя|Заглавие|Наименование))', b)
        out.append(its[0][:900] + ('\n[…]' if len(its[0]) > 900 else ''))
        out += [t[:9000] for t in its[1:] if (rx and rx.search(t[:400])) or re.match(r'\d+[а-я]?\.\s+Навсякъде', t)]
    return '\n'.join(out)


def show(slug, k):
    a, r, i, before, st = state(slug, k)
    if i is None:
        print('ГОТОВО. Днешният текст е цял:\n' + str(C.render(st)))
        return
    e = a['amend'][i]
    print(f'### {a["title"]} | {k} (чл. {name(k)}) | първа неприложена промяна: ДВ {e["dv"]} – {(e.get("by") or {}).get("title", "?")} [{(e.get("by") or {}).get("path", "")}]')
    print('--- ТЕКСТ ПРЕДИ ПРОМЯНАТА' + (':\n' + before if before else ': НЯМА (разпоредбата не е съществувала)' if before == '' else ': НЕИЗВЕСТЕН'))
    print('--- КАКВО Е НАПРАВИЛА ПРОГРАМАТА:\n' + (str(C.render(st)) if st is not None else 'нищо'))
    ops = r['ev_ops'][i].get(k, [])
    print('--- УКАЗАНИЕ:\n' + pieces(excerpt(a, e), k, {str(o.get('_par')) for o in ops}))
    g = [o['pairs'] for o in r['ev_glob'][i] if o['k'] == 'repl']
    if g:
        print('--- ЗАМЕНИ „НАВСЯКЪДЕ В ЗАКОНА“:', g)


def words(t):
    return set(re.findall(r'[\w№]+', t.lower()))


def put(slug, k, text, force=''):
    a, r, i, before, st = state(slug, k)
    if i is None:
        sys.exit('Текстът вече е цял.')
    if before is None:
        sys.exit('Текстът преди промяната не е известен: не може да се попълни.')
    e = a['amend'][i]
    text = text.strip('\n') + '\n'
    u = C.parse_unit(text)
    if not C.known(u) or C.UNKNOWN_MARK in text:
        sys.exit('ОТКАЗ: в текста има празнина.')
    if not text.startswith('# '):
        sys.exit('ОТКАЗ: първият ред трябва да е „# Чл. N“.')
    ex = excerpt(a, e)
    alien = sorted(words(text) - words(before) - words(ex) - {'отм', words(k) and 'чл'} - {name(k) or ''})
    if alien and not force:
        sys.exit('ОТКАЗ: думи, които ги няма нито в стария текст, нито в указанието: ' + ', '.join(alien[:30]))
    al = re.findall(r'(?m)^\((\d+[а-я]?)\)', text)
    if len(al) != len(set(al)):
        sys.exit('ОТКАЗ: повторен номер на алинея.')
    if C.LEAK.search(text) or ' се заменят с' in text and ' се заменят с' not in before:
        sys.exit('ОТКАЗ: в текста е останала част от указанието.')
    gone = sorted(words(before) - words(text) - words(ex))
    if gone:
        print('ВНИМАНИЕ, изчезнали думи, които указанието не споменава (нормално само при „се изменя така“ и отмяна):', ', '.join(gone[:40]))
    A, Z = before.split('\n'), text.split('\n')
    d = [[i1, i2, Z[j1:j2]] for o, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, Z, autojunk=False).get_opcodes() if o != 'equal']
    x = {'crc': C.crc(before), 'd': d}
    if force:
        x['note'] = force
    if C.fill(x, before) != text:
        sys.exit('ОТКАЗ: записът не се възпроизвежда.')
    OWN.setdefault(slug, {}).setdefault(k, {})[e['dv']] = x
    C.FILLED.setdefault(slug, {}).setdefault(k, {})[e['dv']] = x
    save()
    print('Записано за ДВ', e['dv'], '\n')
    show(slug, k)


def save():
    json.dump(OWN, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=0, sort_keys=True)


if CMD == 'list':
    for f in sorted(os.listdir(DATA)):
        if f.endswith('.hist.json') and (not ARG or f[:-10] in ARG):
            h = json.load(open(os.path.join(DATA, f), encoding='utf-8'))
            for k, v in h['u'].items():
                if v[-1][1] is None or C.UNKNOWN_MARK in str(v[-1][1]):
                    print(f[:-10], k, 'няма' if v[-1][1] is None else 'дупка')
elif CMD == 'show':
    show(*ARG)
elif CMD == 'raw':
    a = act(ARG[0])
    for e in a['amend']:
        if e['dv'] == ARG[1]:
            ex = excerpt(a, e)
            for m in list(re.finditer(ARG[2], ex))[:8]:
                print('…', ex[max(0, m.start() - 500):m.end() + 1500], '\n=====')
elif CMD == 'edit':
    a, r, i, before, st = state(ARG[0], ARG[1])
    if i is None:
        sys.exit('Текстът вече е цял.')
    t = before or ''
    for old, new in json.load(open(ARG[2], encoding='utf-8')):
        if t.count(old) != 1:
            sys.exit(f'ОТКАЗ: „{old[:80]}“ се среща {t.count(old)} пъти в текста, а трябва веднъж.')
        t = t.replace(old, new)
    put(ARG[0], ARG[1], t, ARG[3] if len(ARG) > 3 else '')
elif CMD == 'put':
    put(ARG[0], ARG[1], open(ARG[2], encoding='utf-8').read(), ARG[3] if len(ARG) > 3 else '')
elif CMD == 'skip':
    OWN.setdefault('_skip', {}).setdefault(ARG[0], {})[ARG[1]] = ARG[2]
    save()
