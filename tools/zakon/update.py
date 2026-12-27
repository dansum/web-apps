#!/usr/bin/env python3
"""Седмичното обновяване на „Законите във времето“ от новия запис на lexifina/bulgaria-law.

    python tools/zakon/update.py <копие на lexifina/bulgaria-law> [<docs/zakon>] [--force]

Пуска го GitHub Actions (.github/workflows/zakon.yml). Може и ръчно. Копието трябва да има zakon/, kodeks/ и data/.

1. Ако записът не се е променил от последния път (index.json: src), спира.
2. Ако за закон от сайта има по-нов консолидиран текст, го добавя като нова редакция.
3. Пуска add_laws.py --refresh (новите изменения), consolidate.py, enacted.py, stats.py, feeds.py и check_forward.py.
4. Проверява резултата спрямо предишните данни. При съмнение излиза с грешка и нищо не се публикува.

Не прави сам: нови кратки заглавия (titles.json), нови закони, нови изменения на Конституцията и преминаване на закон,
сглобен от приетия текст, към официален днешен текст. За тях само пише предупреждение.
Отчетът се записва в update.md в текущата папка.
"""
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build_data as B  # noqa: E402
from add_laws import local_version  # noqa: E402
from enacted import order  # noqa: E402

load = lambda p: json.load(open(p, encoding='utf-8'))


def save(o, p):
    json.dump(o, open(p, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


def add_version(a, fresh, commit):
    """Adds the newer official text `fresh` (an act of build_act with one version) to the act `a`."""
    ci = len(a['commits'])
    a['commits'].append(commit)
    keys = fresh['order'][:]
    for i, k in enumerate(a['order']):  # provisions that are no longer in the text keep their places
        if k not in keys:
            prev = next((a['order'][j] for j in range(i - 1, -1, -1) if a['order'][j] in keys), None)
            keys.insert(keys.index(prev) + 1 if prev else 0, k)
    a['order'] = keys
    for k in keys:
        vs = a['files'].setdefault(k, [])
        now = fresh['files'][k][-1]['text'] if k in fresh['files'] else None
        if (vs[-1]['text'] if vs else None) != now:
            vs.append({'ci': ci, 'text': now})
    a['intro'] = fresh['intro']
    have = {e['dv'] for e in a['amend'] if not e.get('later') and not e.get('cited')}
    a['amend'] = sorted([e for e in a['amend'] if e['dv'] in have] + [e for e in fresh['amend'] if e['dv'] not in have],
                        key=lambda e: order(e['dv']))


def new_texts(lex, data):
    """Official texts in the record that are newer than those on the site. Returns [(slug, issue)] and warnings."""
    B.LEX = lex
    idx, acts = load(os.path.join(data, 'index.json')), None
    done, warn = [], []
    for it in idx['acts']:
        if it['slug'] == 'konstitutsiya' or not os.path.exists(os.path.join(lex, it['path'], 'README.md')):
            if it['slug'] != 'konstitutsiya':
                warn.append(f'{it["title"]}: няма го вече в записа ({it["path"]})')
            continue
        fn = os.path.join(data, it['slug'] + '.json')
        a = load(fn)
        rd = open(os.path.join(lex, it['path'], 'README.md'), encoding='utf-8').read()
        if not re.search(r'newest amendment it names, ДВ бр\. \d+ от \d{4}', rd):
            continue
        v = local_version(lex, it['path'])
        law = re.search(r'\d+/\d{4}', v[2]['Law']).group(0)
        last = a['commits'][-1]
        if a.get('enacted'):
            warn.append(f'{it["title"]}: вече има официален днешен текст (ДВ, бр. {law}). Да се добави наново с add_laws.py и да се махне от ACTS в enacted.py')
            continue
        if last.get('law') and order(law) <= order(last['law']):
            continue
        if acts is None:
            acts = load(os.path.join(lex, 'data', 'acts.json'))['acts']
            issues, cat = B.issue_index(acts), dict(idx['links'])
        f = B.build_act(it['path'], a['kind'], acts, issues, cat, [v])
        arts = lambda o: sum(k.startswith('art-') for k in o)
        now = [k for k in a['order'] if a['files'][k][-1]['text'] is not None]
        if arts(f['order']) < .9 * arts(now):  # a broken or a partial copy
            warn.append(f'{it["title"]}: новият текст (ДВ, бр. {law}) има само {arts(f["order"])} члена вместо {arts(now)}. Не е добавен')
            continue
        c = {**f['commits'][0], 'law': law}
        c['label'], c['kname'] = B.commit_label(v[2]['Kind'], v[3], law)
        add_version(a, f, c)
        save(a, fn)
        it.update(versions=len(a['commits']), latest=c['date'], arts=arts(a['order']))
        done.append((it['title'], law))
    save(idx, os.path.join(data, 'index.json'))
    return done, warn


def state(data):
    """What must not get worse: {slug: (issues, articles in the newest text)} and the accuracy of the check."""
    out = {}
    idx = load(os.path.join(data, 'index.json'))
    for it in idx['acts']:
        a = load(os.path.join(data, it['slug'] + '.json'))
        hp = os.path.join(data, it['slug'] + '.hist.json')
        h = load(hp) if os.path.exists(hp) else {'u': {}}  # the Constitution has none
        out[it['slug']] = ({e['dv']: e.get('date') for e in a['amend']},
                           sum(k.startswith('art-') and v[-1]['text'] is not None for k, v in a['files'].items()), len(h['u']), it['title'])
    return out, idx.get('checkf') or {}


def compare(old, new, today):
    """[problem], [(title, ДВ)]: the new amendments. A problem stops the publication."""
    (o, of), (n, nf) = old, new
    bad, fresh = [], []
    for s in o.keys() - n.keys():
        bad.append(f'{o[s][3]}: актът е изчезнал')
    for s, (ev, arts, units, title) in n.items():
        if s not in o:
            continue
        gone = set(o[s][0]) - set(ev)
        if len(gone) > 2:
            bad.append(f'{title}: изчезнали са {len(gone)} изменения ({", ".join(sorted(gone, key=order)[:5])})')
        if arts < .95 * o[s][1]:
            bad.append(f'{title}: членовете са {arts}, преди бяха {o[s][1]}')
        if units < .95 * o[s][2]:
            bad.append(f'{title}: разпоредбите с история са {units}, преди бяха {o[s][2]}')
        add = sorted(set(ev) - set(o[s][0]), key=order)
        if len(add) > 15:
            bad.append(f'{title}: наведнъж {len(add)} нови изменения')
        fresh += [(title, dv, ev[dv]) for dv in add]
        bad += [f'{title}: ДВ, бр. {dv} е с бъдеща дата {ev[dv]}' for dv in add if ev[dv] and ev[dv] > today]
    rate = lambda c: c.get('ok', 0) / max(1, c.get('ok', 0) + c.get('bad', 0))
    if rate(nf) < rate(of) - .005:
        bad.append(f'точността на сглобяването е {rate(nf):.1%}, преди беше {rate(of):.1%}')
    return bad, fresh


def run(*jobs):
    """Runs the scripts at the same time; stops at an error."""
    ps = [(j, subprocess.Popen([sys.executable, '-B', os.path.join(HERE, j[0]), *j[1:]], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)) for j in jobs]
    for j, p in ps:
        out = p.communicate()[0]
        print(f'== {j[0]}\n' + '\n'.join(x[:200] for x in out.split('\n')[-15:]), flush=True)
        if p.returncode:
            sys.exit(f'{j[0]} спря с грешка')


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    lex, root = args[0], args[1] if len(args) > 1 else os.path.join(HERE, '..', '..', 'docs', 'zakon')
    data = os.path.join(root, 'data')
    ip = os.path.join(data, 'index.json')
    src = subprocess.run(['git', '-C', lex, 'rev-parse', 'HEAD'], capture_output=True, check=True, text=True).stdout.strip()
    if load(ip).get('src') == src and '--force' not in sys.argv:
        return print('Записът не се е променил.')
    old = state(data)
    texts, warn = new_texts(lex, data)
    run(('add_laws.py', lex, data, '--refresh'))
    run(('consolidate.py', lex, data))
    run(('enacted.py', lex, data))
    run(('stats.py', root), ('feeds.py', root), ('check_forward.py', lex, data))
    idx = load(ip)
    if texts:
        B.OUT = data
        B.finish_index(idx['acts'], dict(idx['links']))  # the links between the acts
    idx['src'] = src
    save(idx, ip)
    import datetime
    bad, fresh = compare(old, state(data), datetime.date.today().isoformat())
    T = load(os.path.join(data, 'titles.json'))
    slug = {it['title']: it['slug'] for it in idx['acts']}
    md = ['## Обновяване на „Законите във времето“', '', f'Запис: lexifina/bulgaria-law@{src[:10]} от {idx["built"]}', '']
    sec = lambda h, xs: md.extend([f'### {h}', ''] + [f'- {x}' for x in xs] + ['']) if xs else None
    sec('Спряно: има проблеми', bad)
    sec('Нови изменения', [f'{t}, ДВ, бр. {dv}' + (f' ({d})' if d else '') + ('' if T.get(slug[t], {}).get(dv) else ' – без кратко заглавие') for t, dv, d in fresh])
    sec('По-нов официален текст', [f'{t}: до ДВ, бр. {dv}' for t, dv in texts])
    sec('За ръчна работа', warn)
    if not (bad or fresh or texts or warn):
        md.append('Няма нови изменения.')
    open('update.md', 'w', encoding='utf-8').write('\n'.join(md) + '\n')
    print('\n'.join(md))
    if bad:
        sys.exit(1)


if __name__ == '__main__':
    main()
