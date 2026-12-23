#!/usr/bin/env python3
"""Колко точно е сглобяването напред: за кодексите с приет и с днешен официален текст прилага измененията към приетия
текст и сравнява резултата с днешния. Записва броя в index.json (checkf); страницата „Как е направено“ го показва.

    python tools/zakon/check_forward.py <копие на lexifina/bulgaria-law> <папка с данни>
"""
import copy
import json
import multiprocessing
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data as B  # noqa: E402
import consolidate as C  # noqa: E402

# the Social Security Code is left out: most of its amendments before 2003 are not in the record
SKIP = {'konstitutsiya', 'kodeks-1999-dv110-65242'}


def one(job):
    lex, data, slug = job
    B.LEX = lex
    a = json.load(open(os.path.join(data, slug + '.json'), encoding='utf-8'))
    if a.get('enacted') or len(a['commits']) < 2 or a['commits'][0]['kind'] != 'as-enacted':
        return None
    r0 = C.build_hist(a, lex)
    last, b = r0['latest'], copy.deepcopy(a)
    b['enacted'], b['commits'] = 1, b['commits'][:1]
    b['files'] = {k: v for k, v in ((k, [x for x in vs if x['ci'] == 0]) for k, vs in b['files'].items()) if v}
    b['order'] = [k for k in b['order'] if k in b['files']]
    r = C.build_hist(b, lex)
    c, bad = {'ok': 0, 'bad': 0, 'part': 0, 'unk': 0}, []
    for k in sorted(set(r['keys']) | set(r0['keys'])):
        if not k.startswith('art-') or k.endswith('-d'):
            continue
        g = r['states'][k][last] if k in r['states'] else C.ABSENT
        w = r0['states'][k][last] if k in r0['states'] else C.ABSENT
        if g is C.ABSENT and w is C.ABSENT:
            continue
        if g is None:
            c['unk'] += 1
        elif not C.known(g):
            c['part'] += 1
        else:
            x, y = str(C.render(g)), str(C.render(w))
            same = x == y or C.loose(x) == C.loose(y) or C.typo_eq(x, y)
            c['ok' if same else 'bad'] += 1
            if not same:
                bad.append(k)
    return a['title'], c, bad


def main():
    lex, data = sys.argv[1:3]
    ip = os.path.join(data, 'index.json')
    idx = json.load(open(ip, encoding='utf-8'))
    with multiprocessing.Pool(3) as pool:
        got = [x for x in pool.map(one, [(lex, data, a['slug']) for a in idx['acts'] if a['slug'] not in SKIP], chunksize=1) if x]
    for t, c, bad in got:
        print(t, c, bad if '--debug' in sys.argv else '')
    idx['checkf'] = {**{k: sum(c[k] for _, c, _ in got) for k in ('ok', 'bad', 'part', 'unk')}, 'list': [t for t, _, _ in got]}
    print(idx['checkf'])
    json.dump(idx, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
