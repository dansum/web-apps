"""Words changed by each amendment, for the page "Статистики". Run after consolidate.py.

    python tools/zakon/stats.py docs/zakon

Writes data/stat.json: {from, to, nodata: [act], ev: {act: [[ДВ, words added, words removed, words rewritten, provisions not counted]]}}.

How the words are counted, for each provision that an amendment changes:
- both texts are known: the words added and removed (word by word comparison);
- the old text is not known, because the law only gives a new text ("се изменя така"): all words of the new text ("rewritten");
- otherwise the provision is not counted, and is reported as such.
Only the provisions that the amendment touches are compared: where two official sources meet, other provisions
differ in layout and punctuation, which is not a change of the law.
"""
import difflib
import json
import os
import re
import sys

UNK = '⟨?⟩'
YEARS = 20


def lines(t):
    """The text as lists of words by line, without the heading and the paragraph numbers."""
    out = []
    for x in (t or '').split('\n'):
        x = x.strip()
        if not x or x.startswith('# '):
            continue
        x = re.sub(r'^(?:##\s+|\(\d+[а-я]?\)\s*|\d+[а-я]?\.\s+|[а-я]\)\s+|§\s*\d+[а-я]?\.\s*)', '', x)
        if x and not re.fullmatch(r'\(отм\.?\)|-{5,}', x, re.I):
            out.append(x)
    return out


def count(a, b, rewritten):
    """(added, removed, rewritten, not counted) between two texts of one provision."""
    la, lb = lines(a), lines(b)
    rest = list(la)
    nb = []
    for x in lb:  # equal lines, also when moved or renumbered
        if x in rest:
            rest.remove(x)
        else:
            nb.append(x)
    unk_a = any(UNK in x for x in rest)
    if any(UNK in x for x in nb):
        return 0, 0, 0, 1
    wa = ' '.join(x for x in rest if UNK not in x).split()
    wb = ' '.join(nb).split()
    m = sum(s.size for s in difflib.SequenceMatcher(None, wa, wb, autojunk=False).get_matching_blocks())
    add, rem = len(wb) - m, len(wa) - m
    if unk_a:
        return (0, rem, add, 0) if rewritten else (0, 0, 0, 1)
    return add, rem, 0, 0


def before(dv, slug):
    """Is this issue older than the act itself (a known mistake in the data)?"""
    g = re.search(r'-(\d{4})-dv(\d+)', slug)
    n, y = map(int, dv.split('/'))
    return bool(g) and (y, n) <= (int(g[1]), int(g[2]))


def main():
    data = os.path.join(sys.argv[1], 'data')
    rd = lambda n: json.load(open(os.path.join(data, n), encoding='utf-8'))
    idx = rd('index.json')
    to = int(idx['built'][:4])
    frm = to - YEARS + 1
    ev, nodata = {}, []
    for m in idx['acts']:
        s = m['slug']
        a = rd(s + '.json')
        am = a['amend']
        res = {}
        ok = [i for i, e in enumerate(am) if not before(e['dv'], s) and int(e['dv'].split('/')[1]) >= frm and (i or s == 'konstitutsiya')]
        if not any(not before(e['dv'], s) for e in am):
            nodata.append(s)
        for i in ok:
            res[i] = [0, 0, 0, 0]

        def put(i, c):
            res[i] = [x + y for x, y in zip(res[i], c)]
        if m.get('hist'):
            h = rd(s + '.hist.json')
            for k, v in h['u'].items():
                if k.startswith('h-'):
                    continue
                why = dict((i, w) for i, w in h['why'].get(k, []))
                bad = set(h['confl'].get(k, []))
                moved = {i for i, _ in v[1:]}
                for i in ok:  # changed, but the text is not known before and after: no step in the history
                    if i not in moved and k in am[i]['touched']:
                        t = next((t for j, t in reversed(v) if j <= i), 0)
                        if t is None or t and UNK in t:
                            put(i, (0, 0, 0, 1))
                for (_, t0), (i, t) in zip(v, v[1:]):
                    if i not in res or k not in am[i]['touched']:
                        continue
                    rew = why.get(i) == 'rew' and (i - 1) not in bad
                    if t is None or (t0 is None and not rew):
                        put(i, (0, 0, 0, 1))
                    else:
                        put(i, count(UNK if t0 is None else t0 or '', t or '', rew))
        else:  # the Constitution: the official versions themselves
            seen, gone = set(), lambda t: 'Източникът не дава текста' in (t or '')
            for ci, c in enumerate(a['commits']):
                g = re.search(r'бр\. (\d+/\d+)', c['label'])
                i = next((j for j in ok if g and am[j]['dv'] == g[1]), None)
                if i is None or not ci:
                    continue
                for k, vs in a['files'].items():
                    if k not in am[i]['touched']:
                        continue
                    new = [x for x in vs if x['ci'] == ci]
                    old = [x for x in vs if x['ci'] < ci]
                    if new and (gone(new[0]['text']) or old and gone(old[-1]['text'])):
                        seen.add((i, k))
                        put(i, (0, 0, 0, 1))
                    elif new:
                        seen.add((i, k))
                        strip = lambda t: re.sub(r'\((?=[^()]*ДВ)(?:[^()]|\([^()]*\))*\)\s*', '', t or '')
                        put(i, count(strip(old[-1]['text']) if old else '', strip(new[0]['text']), False))
            for i in ok:
                for k in am[i]['touched']:
                    if (i, k) not in seen:
                        put(i, (0, 0, 0, 1))
        ev[s] = [[am[i]['dv'], *res[i]] for i in ok]
    json.dump({'from': frm, 'to': to, 'nodata': nodata, 'ev': ev},
              open(os.path.join(data, 'stat.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for s, x in ev.items():
        print(s, len(x), [sum(r[j] for r in x) for j in range(1, 5)], 'zero', sum(not any(r[1:]) for r in x))
    print('без данни:', nodata)


if __name__ == '__main__':
    main()
