#!/usr/bin/env python3
"""Добавя закони към сайта само от местното копие на записа, без GitHub API.

    python tools/zakon/add_laws.py <копие на lexifina/bulgaria-law> <папка с данни> <път в записа> [<път> …]
    напр. … zakon/2000/dv048-zzd zakon/2015/dv079-15077

За закони с днешен текст (папка с full-text.md и „Consolidated text“ в README) това стига. За закони само с приет
текст добавете акта и в ACTS в enacted.py. После пуснете consolidate.py, enacted.py, stats.py и feeds.py.
Съществуващите актове не се променят, освен връзките им към новите.
С --refresh вместо пътища чете наново откъсите от изменящите закони за актовете, които вече са в сайта.
"""
import json
import os
import re
import subprocess
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data as B  # noqa: E402
from enacted import cited, dates_known, find, order, why_missing  # noqa: E402

# the notes of this act begin in 1993; later laws list its older amendments
OLDER = {'zakon-1950-dv275-zzd': ['275/1950', '69/1951', '92/1952', '85/1963', '27/1973', '16/1977', '28/1982', '30/1990']}


def local_version(lex, path):
    rd = open(os.path.join(lex, path, 'README.md'), encoding='utf-8').read()
    title = re.sub(r'\s*\((?:ДВ|[Зз]агл).*', '', rd.split('\n')[0].lstrip('# ').strip())
    title = title.replace('века българия', 'века България')
    sha = subprocess.run(['git', '-C', lex, 'rev-parse', 'HEAD'], capture_output=True, check=True, text=True).stdout.strip()
    m = re.search(r'newest amendment it names, ДВ бр\. (\d+) от (\d{4})', rd)
    if m:
        date = re.search(r'^In force: (\S+)', rd, re.M).group(1)
        src = re.search(r'as published by ([^(\n]+?)\s*\(', rd)
        return (sha, title, {'Kind': 'consolidated', 'In-force': date, 'Law': f'ДВ бр. {m[1]}/{m[2]}'},
                f'as of ДВ бр. {m[1]}/{m[2]} ({src.group(1) if src else ""})', ['local'])
    n = re.match(r'dv(\d+)', path.split('/')[2])
    date = re.search(r'versions?, from (\d{4}-\d\d-\d\d)', rd).group(1)
    return (sha, title, {'Kind': 'as-enacted', 'In-force': date, 'Law': f'ДВ бр. {int(n[1])}/{path.split("/")[1]}'},
            f'ДВ бр. {int(n[1])}/{path.split("/")[1]}', ['local'])


def is_name(l):
    """A line that is the name of a section: no number and no punctuation at the end."""
    return (bool(re.match(r'[А-Я]', l)) and not re.search(r'[.;:,!?"”“]$', l) and len(l) < 260
            and not re.match(r'(?:Чл\.|§|Приложение|Забележка|Параграф)', l) and not re.search(r'[A-Za-z], [a-z]', l))


def section_names(units):
    """In an act kept as adopted the name of a section stands at the end of the article before it, one line for each
    heading ("Раздел II") that follows. It goes to its heading."""
    for i, (k, t) in enumerate(units):
        if k.startswith('h-') or not t:
            continue
        hs = []
        for u in units[i + 1:]:
            if not u[0].startswith('h-'):
                break
            hs.append(u)
        ls = t.rstrip('\n').split('\n')
        n = 0
        while len(ls) - n > 2 and is_name(ls[-1 - n].strip()):
            n += 1
        if not hs or not n or any('\n' in (u[1] or '').strip() for u in hs) or n > 4:
            continue
        names = ls[-n:]
        if n > len(hs):  # a name on several lines, or a heading that the record does not mark
            names = [' '.join(names[:n - len(hs) + 1])] + names[n - len(hs) + 1:]
        for u, x in zip(hs[-len(names):], names):
            u[1] = u[1].rstrip('\n') + '\n' + x.strip() + '\n'
        units[i][1] = '\n'.join(ls[:-n]) + '\n'
    return units


def refit(a):
    """Captions and headings to the right units (build_data.fix_units) in every version of the act."""
    files, order, n = {}, [], len(a['commits'])

    def at(ci):
        us = ((k, next((v['text'] for v in reversed(a['files'].get(k, [])) if v['ci'] <= ci), None)) for k in a['order'])
        return [(k, t) for k, t in us if t is not None]
    # articles of other acts quoted in a "§": gone from the newest text, so not articles in the older ones either
    gone = set(a['order']) - {k for k, _ in B.fix_articles(at(n - 1))}
    for ci in range(n):
        units = [list(u) for u in B.fix_articles(at(ci))]
        for k, t in [u for u in units if u[0] in gone and u[0].startswith('art-')]:
            name = t.split('\n')[0][2:]
            rx = re.compile(r'(?<!\w)(?:%s|(?<=, )%s|(?<= и )%s)(?!\w)' % tuple(map(re.escape, (name, name[4:], name[4:]))), re.I)
            host = next((u for u in units if u[0].startswith('par-') and 'създава' in u[1].lower() and re.search(r'\n(?:\(.*\) ?)?В (?:Закона|[А-Я]\S+ )', u[1]) and rx.search(u[1])), None)
            if host:
                host[1] += t[2:].replace('\n', '. ', 1)
                units.remove([k, t])
        units = B.fix_units(units)
        if a.get('enacted'):
            units = section_names([list(u) for u in units])
        keys = [k for k, _ in units]
        for i, k in enumerate(order):  # the units of the older versions keep their places
            if k not in keys:
                prev = next((order[j] for j in range(i - 1, -1, -1) if order[j] in keys), None)
                keys.insert(keys.index(prev) + 1 if prev else 0, k)
        order = keys
        now = dict(units)
        for k in set(files) | set(now):
            vs = files.setdefault(k, [])
            if (vs[-1]['text'] if vs else None) != now.get(k):
                vs.append({'ci': ci, 'text': now.get(k)})
    a['files'], a['order'] = {k: files[k] for k in order if files.get(k)}, order


def refresh(lex, data):
    """Reads the instructions of the acts already on the site again (after a change in build_data.py)."""
    B.LEX = lex
    n = 0
    idx = json.load(open(os.path.join(data, 'index.json'), encoding='utf-8'))
    known = dates_known(lex, data, idx)
    issues = B.issue_index(json.load(open(os.path.join(lex, 'data', 'acts.json'), encoding='utf-8'))['acts'])
    for it in idx['acts']:
        fn = os.path.join(data, it['slug'] + '.json')
        a = json.load(open(fn, encoding='utf-8'))
        if it['slug'] != 'konstitutsiya':
            refit(a)
        if a.get('enacted'):  # enacted.py makes these
            json.dump(a, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
            continue
        a['amend'] = [e for e in a['amend'] if not e.get('later') and not e.get('cited')]  # found again below
        krb = it['slug'] == 'konstitutsiya'
        notes = B.notes_index({k: v[-1]['text'] for k, v in a['files'].items()})
        for dv in OLDER.get(it['slug'], []):
            if all(e['dv'] != dv for e in a['amend']):
                a['amend'].append({'what': 'изм.', 'dv': dv, 'date': None, 'touched': notes.get(dv, [])})
        if not krb:  # notes also name issues that amended other acts: older than the act, or not in its official line
            g = re.search(r'-(\d{4})-dv(\d+)', it['slug'])
            born = f'{int(g[2])}/{g[1]}'
            B.born_in(a['gen'], born, issues)
            line = {x['dv'] for x in B.gazette_line_short(a['intro'])}
            top = max(map(order, line), default=None)
            keep = [e for e in a['amend'] if order(e['dv']) >= order(born) and (not line or e['dv'] in line or order(e['dv']) > top
                                                                               or sum(k.startswith('art-') for k in e['touched']) > 1)]
            if len(keep) < len(a['amend']):
                print('  ', it['slug'], 'излишни изменения:', len(a['amend']) - len(keep))
            a['amend'] = keep
            if all(e['dv'] != born for e in keep):
                a['amend'].append({'what': 'обн.', 'dv': born, 'date': known.get(born), 'touched': []})
                print('  ', it['slug'], 'добавено обнародването', born)
            for e in a['amend']:
                if e['dv'] == born:
                    e['what'] = 'обн.'
        have = {e['dv']: e for e in a['amend']}
        for x in B.gazette_line_short(a['intro']):
            if x['dv'] in have:
                have[x['dv']].update(date=x['date'] or have[x['dv']].get('date'))
            else:
                e = {**x, 'touched': notes.get(x['dv'], [])}
                B.read_event(e, a['gen'], a['path'], issues)
                a['amend'].append(e)
                print('  ново', it['slug'], x['dv'], (e.get('by') or {}).get('title', '-')[:60])
        if not krb:  # the notes are read again: the units of the text may have been split since the last time
            have = {e['dv']: e for e in a['amend']}
            place = {k: i for i, k in enumerate(a['order'])}
            for dv, ks in notes.items():
                if dv in have:
                    e = have[dv]
                    e['touched'] = sorted({k for k in e['touched'] + ks if k in place}, key=place.get)
                elif order(dv) > order(born) and sum(k.startswith('art-') for k in ks) > 3:  # missing in the official line
                    a['amend'].append({'what': 'изм. и доп.', 'dv': dv, 'date': known.get(dv), 'touched': ks})
                    print('  само в бележките', it['slug'], dv, len(ks))
        a['amend'].sort(key=lambda e: order(e['dv']))
        for e in a['amend']:
            e['date'] = e.get('date') or known.get(e['dv'])
        for e in a['amend']:
            if not e.get('by'):
                if not krb and e['what'] != 'обн.':
                    B.read_event(e, a['gen'], a['path'], issues)
                    if e.get('by'):
                        print('  намерен акт', it['slug'], e['dv'], e['by']['title'][:60])
                continue
            got = []
            for by in [e['by']] + e.get('also', []):
                whole = B.own_zid(by['title'], a['gen'])
                ex = B.excerpt_for(B.amender_text(by['path']), a['gen'], whole)
                if ex and all(ex != x for _, x in got):
                    got.append((by, ex))
            old = e.get('ex')
            for k in ('by', 'also', 'ops', 'ex', 'sum'):
                e.pop(k, None)
            if got:
                e['by'] = got[0][0]
                if len(got) > 1:
                    e['also'] = [b for b, _ in got[1:]]
                e['ops'] = [o for _, x in got for o in B.parse_ops(x)]
                e['ex'] = '\n\n'.join(x for _, x in got)[:6000]
            if got or e['touched']:
                e['sum'] = B.summary(e, e.get('ops', []), e['touched'])
            if e.get('ex') != old:
                n += 1
                print(' ', it['slug'], e['dv'], len(old or ''), '->', len(e.get('ex', '')))
        if not krb:
            fnd = [(e['dv'], [(e['by'], e['ex'], False)]) for e in a['amend'] if e.get('ex')]
            # amendments newer than the text in the source: consolidate.py applies them forwards
            for dv, got in find(a['gen'], a['amend'][-1]['dv'], None, issues):
                got = [x for x in got if x[0]['path'] != a['path']]
                if not got:
                    continue
                by = [{'title': re.sub(r'\s*\(ДВ.*', '', x['title']), 'path': x['path']} for x, _, _ in got]
                e = {'what': 'изм.', 'dv': dv, 'date': known.get(dv), 'touched': [], 'later': 1, 'by': by[0],
                     'ops': [o for _, ex, _ in got for o in B.parse_ops(ex)], 'ex': '\n\n'.join(ex for _, ex, _ in got)[:6000]}
                if len(by) > 1:
                    e['also'] = by[1:]
                a['amend'].append(e)
                print('  по-ново от текста', it['slug'], dv, by[0]['title'][:70])
            # issues that at least two later laws (and a fifth of all: a misprint is copied too) list, but neither the notes nor the official line have
            n_c = {}
            for x in fnd:
                for dv in cited(a['gen'], [x]):
                    n_c[dv] = n_c.get(dv, 0) + 1
            dvs, last = {e['dv'] for e in a['amend']}, max(order(e['dv']) for e in a['amend'])
            for dv, c in sorted(n_c.items(), key=lambda x: order(x[0])):
                if c > 1 and c >= .2 * sum(order(x[0]) > order(dv) for x in fnd) and dv not in dvs and order(born) < order(dv) < last:
                    a['amend'].append({'what': 'изм.', 'dv': dv, 'date': known.get(dv), 'touched': [], 'cited': 1,
                                       'sum': why_missing(a['gen'], dv, fnd, issues)})
                    e = a['amend'][-1]
                    B.read_event(e, a['gen'], a['path'], issues)
                    if e.get('by'):  # the source has it after all
                        del e['cited']
                    print('  само цитирано', it['slug'], dv, c, (e.get('by') or {}).get('title', '-')[:60])
            a['amend'].sort(key=lambda e: order(e['dv']))
            for _, got in fnd:  # decisions of the Constitutional Court
                for m in re.finditer(r'(Решение № \d+) на Конституционния съд от \d{4} г\. ?[-–] ?бр\. (\d+) от (\d{4})', got[0][1]):
                    for e in a['amend']:
                        if e['dv'] == f'{m[2]}/{m[3]}' and not e.get('by'):
                            e['what'] = m[1] + ' на Конституционния съд'
        for e in a['amend']:  # the list of provisions may have grown
            if not e.get('by') and re.match('Засегнат|Променен', e.get('sum') or ''):
                e['sum'] = B.summary(e, [], e['touched']) or e['sum']
        json.dump(a, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        it.update({k: v for k, v in B.index_entry(a, a['kind'], it['kb']).items() if k in ('amend', 'found', 'last')})
        no = [e['dv'] for e in a['amend'] if not e['date']]
        ds = [(order(e['dv']), e['date']) for e in a['amend'] if e['date']]
        bad = [y for x, y in zip(ds, ds[1:]) if x[1] > y[1]]
        if no or bad:
            print('  ', it['slug'], 'без дата', len(no), no[:12], 'разместени', bad[:8])
    idx['built'] = subprocess.run(['git', '-C', lex, 'log', '-1', '--format=%cs'], capture_output=True, check=True, text=True).stdout.strip()
    json.dump(idx, open(os.path.join(data, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('променени откъси:', n)


def main():
    if '--refresh' in sys.argv:
        return refresh(sys.argv[1], sys.argv[2])
    lex, data, paths = sys.argv[1], sys.argv[2], sys.argv[3:]
    B.LEX, B.OUT = lex, data
    ip = os.path.join(data, 'index.json')
    idx = json.load(open(ip, encoding='utf-8'))
    acts = json.load(open(os.path.join(lex, 'data', 'acts.json'), encoding='utf-8'))['acts']
    issues, cat = B.issue_index(acts), dict(idx['links'])
    for path in paths:
        kind = path.split('/')[0]
        v = local_version(lex, path)
        a = B.build_act(path, kind, acts, issues, cat, [v])
        cat[a['gen']] = path
        a['commits'][0]['law'] = re.search(r'\d+/\d{4}', v[2]['Law']).group(0)
        a['commits'][0]['label'], a['commits'][0]['kname'] = B.commit_label(v[2]['Kind'], v[3], a['commits'][0]['law'])
        fn = os.path.join(data, a['slug'] + '.json')
        json.dump(a, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        it = B.index_entry(a, kind, os.path.getsize(fn) // 1024)
        idx['acts'] = [x for x in idx['acts'] if x['slug'] != it['slug']] + [it]
        print(f"{a['title'][:55]:55} | членове {it['arts']:3} | изменения {it['amend']:3}, намерени {it['found']:3} | {a['commits'][0]['label']}")
    idx['recent'] = B.finish_index(idx['acts'], cat)[:40]
    idx['links'] = sorted(([g, p] for g, p in cat.items() if len(g) > 12), key=lambda x: -len(x[0]))
    json.dump(idx, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
