#!/usr/bin/env python3
"""Измененията на кодексите, за които записът пази само текста при приемането.

    python tools/zakon/enacted.py <копие на lexifina/bulgaria-law> [<папка с данни>]

Пуска се след build_data.py и consolidate.py, преди stats.py и feeds.py.

За тези кодекси няма консолидиран текст с бележки. build_data.py взема измененията от бележките и
затова намираше само броеве отпреди приемането (от параграфите, които изменят други закони).
Тук измененията се търсят в самите изменящи закони: „Закон за изменение … на Изборния кодекс“ и
„§ 5. В Изборния кодекс (обн., ДВ, …) се правят следните изменения“ в други закони, обнародвани
след приемането и преди отмяната. Указанията им се прилагат напред към приетия текст (consolidate.py).
"""
import csv
import datetime
import json
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data as B  # noqa: E402
import consolidate as C  # noqa: E402

# act: (issue of the act, issue of the act that replaced it)
ACTS = {
    'kodeks-2005-dv042-292': ('42/2005', None),
    'kodeks-2005-dv103-1172': ('103/2005', '102/2015'),
    'kodeks-2011-dv009-10005': ('9/2011', '19/2014'),
    'kodeks-2014-dv019-82965': ('19/2014', None),
    'kodeks-2015-dv102-15535': ('102/2015', None),
    'zakon-2005-dv099-1115': ('99/2005', None),
    'zakon-2006-dv095-2858': ('95/2006', None),
    'zakon-2015-dv079-15077': ('79/2015', None),
    'zakon-2006-dv105-3005': ('105/2006', None),
    'zakon-2009-dv006-14584': ('6/2009', None),
    'zakon-2016-dv013-15520': ('13/2016', None),
    'zakon-2018-dv105-78250': ('105/2018', None),
    'zakon-2019-dv024-156809': ('24/2019', None),
    'zakon-2007-dv064-4034': ('64/2007', None),
    'zakon-2014-dv053-14662': ('53/2014', None),
    'zakon-2020-dv052-77797': ('52/2020', None),
    'zakon-2012-dv053-13631': ('53/2012', None),
    'zakon-2011-dv019-10047': ('19/2011', None),
    'zakon-2013-dv030-14039': ('30/2013', None),
    'zakon-2010-dv018-9663': ('18/2010', None),
    'zakon-2004-dv055-19994': ('55/2004', None),
    'zakon-2008-dv013-4750': ('13/2008', None),
    'zakon-2005-dv028-15118': ('28/2005', None),
    'zakon-2009-dv044-21933': ('44/2009', None),
    'zakon-2005-dv079-891': ('79/2005', None),
    'zakon-2018-dv105-78259': ('105/2018', None),
    'zakon-2007-dv031-3514': ('31/2007', None),
    'zakon-2007-dv041-3690': ('41/2007', None),
    'zakon-2013-dv015-14142': ('15/2013', None),
    'zakon-2018-dv020-77832': ('20/2018', None),
    'zakon-2026-dv051-166967': ('51/2026', None),
    'zakon-2018-dv027-77757': ('27/2018', None),
    'zakon-2010-dv073-9914': ('73/2010', None),
    'zakon-2009-dv025-17813': ('25/2009', None),
    'zakon-2024-dv070-165589': ('70/2024', None),
    'zakon-2016-dv059-20984': ('59/2016', None),
    'zakon-2015-dv035-15191': ('35/2015', None),
    'zakon-2011-dv035-11317': ('35/2011', None),
    'zakon-2007-dv046-3791': ('46/2007', None),
    'zakon-2012-dv026-13713': ('26/2012', None),
    'zakon-2025-dv031-165848': ('31/2025', None),
    'zakon-2023-dv011-164632': ('11/2023', None),
    'zakon-2008-dv102-12141': ('102/2008', None),
    'zakon-2026-dv032-166824': ('32/2026', None),
    'zakon-2005-dv091-1027': ('91/2005', None),
    'zakon-2021-dv023-163477': ('23/2021', None),
    'zakon-2015-dv095-15501': ('95/2015', None),
    'zakon-2018-dv094-78098': ('94/2018', None),
    'zakon-2025-dv054-166260': ('54/2025', None),
    'zakon-2006-dv102-2971': ('102/2006', None),
    'zakon-2018-dv010-77752': ('10/2018', None),
    'zakon-2015-dv012-15118': ('12/2015', None),
    'zakon-2006-dv102-2973': ('102/2006', None),
    'zakon-2016-dv038-15565': ('38/2016', None),
    'zakon-2010-dv038-9818': ('38/2010', None),
    'zakon-2021-dv009-163380': ('9/2021', None),
    'zakon-2008-dv102-12062': ('102/2008', None),
    'zakon-2008-dv069-7281': ('69/2008', None),
    'zakon-2012-dv031-13844': ('31/2012', None),
    'zakon-2006-dv051-2096': ('51/2006', None),
    'zakon-2016-dv033-15643': ('33/2016', None),
    'zakon-2004-dv096-18469': ('96/2004', None),
    'zakon-2004-dv110-18126': ('110/2004', None),
    'zakon-2011-dv016-10068': ('16/2011', None),
    'zakon-2018-dv015-77846': ('15/2018', None),
    'zakon-2015-dv062-15435': ('62/2015', None),
    'zakon-2011-dv077-13584': ('77/2011', None),
    'zakon-2012-dv045-13789': ('45/2012', None),
    'zakon-2025-dv054-165936': ('54/2025', None),
    'zakon-2019-dv098-157029': ('98/2019', None),
    'zakon-2016-dv095-42141': ('95/2016', None),
    'zakon-2022-dv025-163886': ('25/2022', None),
    'zakon-2025-dv050-165829': ('50/2025', None),
    'zakon-2021-dv021-163480': ('21/2021', None),
    'zakon-2018-dv021-77744': ('21/2018', None),
    'zakon-2013-dv015-14101': ('15/2013', None),
    'zakon-2005-dv027-15110': ('27/2005', None),
    'zakon-2015-dv061-15267': ('61/2015', None),
    'zakon-2015-dv079-15269': ('79/2015', None),
    'zakon-2008-dv013-4752': ('13/2008', None),
    'zakon-2016-dv033-15672': ('33/2016', None),
    'zakon-2012-dv014-13706': ('14/2012', None),
    'zakon-2011-dv026-10078': ('26/2011', None),
    'zakon-2024-dv039-165305': ('39/2024', None),
    'zakon-2016-dv076-42247': ('76/2016', None),
    'zakon-2015-dv101-15516': ('101/2015', None),
    'zakon-2006-dv055-2160': ('55/2006', None),
    'zakon-2008-dv043-5130': ('43/2008', None),
    'zakon-2021-dv021-163316': ('21/2021', None),
    'zakon-2011-dv008-9867': ('8/2011', None),
    'zakon-2017-dv085-74375': ('85/2017', None),
    'zakon-2016-dv103-42252': ('103/2016', None),
    'zakon-2010-dv015-9749': ('15/2010', None),
    'zakon-2010-dv015-9812': ('15/2010', None),
    'zakon-2012-dv020-13761': ('20/2012', None),
    'zakon-2006-dv029-1639': ('29/2006', None),
    'zakon-2015-dv062-15143': ('62/2015', None),
    'zakon-2005-dv046-385': ('46/2005', None),
    'zakon-2018-dv016-77874': ('16/2018', None),
    'zakon-2026-dv016-166718': ('16/2026', None),
    'zakon-2007-dv057-3920': ('57/2007', None),
    'zakon-2019-dv045-156895': ('45/2019', None),
    'zakon-2007-dv078-4183': ('78/2007', None),
    'zakon-2015-dv088-15268': ('88/2015', None),
    'zakon-2020-dv009-156960': ('9/2020', None),
    'zakon-2012-dv025-13783': ('25/2012', None),
    'zakon-2006-dv033-1708': ('33/2006', None),
    'zakon-2019-dv079-157027': ('79/2019', None),
    'zakon-2005-dv018-14899': ('18/2005', None),
    'zakon-2006-dv075-2527': ('75/2006', None),
    'zakon-2011-dv048-12703': ('48/2011', None),
    'zakon-2005-dv103-1178': ('103/2005', None),
    'zakon-2016-dv033-15441': ('33/2016', None),
    'zakon-2007-dv089-4376': ('89/2007', None),
    'zakon-2015-dv095-15466': ('95/2015', None),
    'zakon-2008-dv098-10763': ('98/2008', None),
    'zakon-2005-dv074-820': ('74/2005', None),
    'zakon-2010-dv019-9826': ('19/2010', None),
    'zakon-2008-dv098-10760': ('98/2008', None),
    'zakon-2008-dv050-5256': ('50/2008', None),
    'zakon-2006-dv106-3040': ('106/2006', None),
    'zakon-2005-dv034-15233': ('34/2005', None),
    'zakon-2007-dv048-3805': ('48/2007', None),
    'zakon-2005-dv088-993': ('88/2005', None),
    'zakon-2019-dv028-156840': ('28/2019', None),
    'zakon-2016-dv044-19126': ('44/2016', None),
    'zakon-2006-dv088-2750': ('88/2006', None),
    'zakon-2006-dv108-3061': ('108/2006', None),
    'zakon-2009-dv037-20604': ('37/2009', None),
    'zakon-2026-dv030-242221': ('30/2026', None),
    'zakon-2015-dv061-15270': ('61/2015', None),
    'zakon-2020-dv082-157484': ('82/2020', None),
    'zakon-2012-dv040-13918': ('40/2012', None),
    'zakon-2006-dv068-2394': ('68/2006', None),
    'zakon-2015-dv041-15289': ('41/2015', None),
    'zakon-2014-dv001-14623': ('1/2014', None),
    'zakon-2004-dv037-21121': ('37/2004', None),
    'zakon-2011-dv099-13732': ('99/2011', None),
    'zakon-2006-dv021-1523': ('21/2006', None),
    'zakon-2004-dv103-18357': ('103/2004', None),
    'zakon-2008-dv043-5134': ('43/2008', None),
    'zakon-2015-dv029-15213': ('29/2015', None),
    'zakon-2008-dv013-4753': ('13/2008', None),
    'zakon-2010-dv098-9911': ('98/2010', None),
    'zakon-2005-dv102-1154': ('102/2005', None),
    'zakon-2005-dv027-15109': ('27/2005', None),
    'zakon-2008-dv102-12061': ('102/2008', None),
    'zakon-2008-dv023-4865': ('23/2008', None),
    'zakon-2009-dv019-16943': ('19/2009', None),
    'zakon-2023-dv008-164508': ('8/2023', None),
    'zakon-2005-dv034-15235': ('34/2005', None),
    'zakon-2011-dv026-10073': ('26/2011', None),
    'zakon-2012-dv089-14054': ('89/2012', None),
    'zakon-2016-dv080-42106': ('80/2016', None),
    'zakon-2008-dv098-10766': ('98/2008', None),
}


def order(dv):
    n, y = map(int, dv.split('/'))
    return y, n


def published(lex, path):
    p = os.path.join(lex, path, 'README.md')
    m = re.search(r'^Published: (\d{4}-\d\d-\d\d)', open(p, encoding='utf-8').read(), re.M) if os.path.exists(p) else None
    return m.group(1) if m else None


def dates_known(lex, data, idx):
    """{ДВ: date} from the gazette lines of the other acts, on the site and in the record."""
    out, votes = {}, {}
    rx = re.compile(r'бр\.\s*(\d+)\s*от\s*(\d{1,2})[.\s]\s*(\d{1,2}|[А-Яа-я]+)\.?\s*(\d{4})')
    for kind in ('zakon', 'kodeks'):
        for y in os.listdir(os.path.join(lex, kind)):
            for d in os.listdir(os.path.join(lex, kind, y)) if y.isdigit() else []:
                p = os.path.join(lex, kind, y, d, 'full-text.md')
                if not os.path.exists(p):
                    continue
                for m in rx.finditer(open(p, encoding='utf-8').read()[:20000]):
                    mon = int(m[3]) if m[3].isdigit() else B.MONTHS.get(m[3].lower(), 0)
                    if 1 <= mon <= 12:
                        v = votes.setdefault(f'{int(m[1])}/{m[4]}', {})
                        k = f'{m[4]}-{mon:02d}-{int(m[2]):02d}'
                        v[k] = v.get(k, 0) + 1
    for dv, v in votes.items():
        if len(v) == 1 or max(v.values()) > sum(v.values()) / 2:
            out[dv] = max(v, key=v.get)
    for it in idx['acts']:
        for e in json.load(open(os.path.join(data, it['slug'] + '.json'), encoding='utf-8'))['amend']:
            if e.get('date'):
                out.setdefault(e['dv'], e['date'])
    p = os.path.join(lex, 'data', 'laws.csv')  # the dates of publication in the record itself: the first source
    pub = {}
    for r in csv.DictReader(open(p, encoding='utf-8')) if os.path.exists(p) else []:
        m = re.search(r'(\d{4})-dv0*(\d+)-', r['key'])
        if m and re.match(r'\d{4}-\d\d-\d\d$', r['published']) and r['published'][:4] == m[1]:
            pub.setdefault(f'{m[2]}/{m[1]}', {}).setdefault(r['published'], []).append(1)
    for dv, v in pub.items():
        out[dv] = max(v, key=lambda d: len(v[d]))
    return out


def from_force(act, known_from):
    """The date of issue from the date of entry into force, only where the act leaves no doubt: it says nothing (three
    days after the issue; true for all 174 acts with a known date) or a paragraph of its own says "on the day of issue"."""
    if not known_from:
        return None
    tx, d = B.amender_text(act['path']), datetime.date.fromisoformat(known_from)
    if 'влиза в сила' not in tx:
        return (d - datetime.timedelta(days=3)).isoformat()
    if len(re.findall('влиза в сила', tx)) == 1 and re.search(
            r'^§\s*\d+\. Законът влиза в сила от деня на обнародването му в "Държавен вестник"\.\s*$', tx, re.M):
        return known_from
    return None


def find(gen, lo, hi, issues):
    """[(ДВ, [(act, excerpt)])]: the acts that amend `gen` in the issues between lo and hi."""
    par = re.compile(r'^§\s*\d+[а-я]?\.\s*(?:\([^)]*\)\s*)?(?:В|Във)\s+(?:(?:чл|ал|т|§)[^"„“\n]{0,90}?\s(?:от|на)\s+)?' + B.name_rx(gen) + r'\s*(?:\(|се\s|,|чл\.|ал\.)', re.M)
    out = []
    for dv in sorted(issues, key=order):
        if not order(lo) < order(dv) or hi and not order(dv) < order(hi):
            continue
        got, seen = [], set()
        for a in issues[dv]:
            tx = B.amender_text(a['path'])
            zid = B.own_zid(a['title'], gen)
            if not zid and not B.names_act(tx, gen):  # in its own title the name can be split between two lines
                continue
            if not zid and not par.search(tx) and B.named(tx, gen):
                continue
            ex = B.excerpt_for(tx, gen, zid)
            if ex and ex not in seen:  # the record keeps some acts twice
                seen.add(ex)
                got.append((a, ex, zid))
        if got:
            got.sort(key=lambda x: not x[2])
            out.append((dv, got))
    return out


def cited(gen, found):
    """All issues that the amending acts themselves list: "(обн., ДВ, бр. 19 от 2014 г.; изм., бр. 35, 53 и 98 от 2014 г., …)"."""
    out = set()
    for _, got in found:
        for _, ex, _ in got:
            m = re.search(B.name_rx(gen) + r'\s*\((обн[^()]*(?:\([^()]*\)[^()]*)*)\)', ex)
            for x in re.finditer(r'бр\.\s*([\d, и]+?)\s*от\s*(?:\d{1,2}\.\d{1,2}\.)?(\d{4})', m.group(1) if m else ''):
                out |= {f'{int(n)}/{x.group(2)}' for n in re.findall(r'\d+', x.group(1))}
    return out


def why_missing(gen, dv, found, issues):
    n, y = dv.split('/')
    for _, got in found:
        for _, ex, _ in got:
            m = re.search(r'Решение № (\d+) на Конституционния съд от (\d{4}) г\. ?[-–] ?бр\. ' + n + ' от ' + y, ex)
            if m:
                return (f'Решение № {m.group(1)} на Конституционния съд от {m.group(2)} г. Текстът му не е намерен в източника. '
                        'Затова не е отразено в текста.')
    for a in issues.get(dv, []):
        if re.search(r'В Закона за (?:изменение|допълнение|изменение и допълнение) на ' + B.name_rx(gen), B.amender_text(a['path'])):
            return 'Променени са преходните разпоредби на по-ранен изменящ закон, а не самият акт.'
    return 'Посочено е в по-късен изменящ закон. Самото изменение не е намерено в източника и не е отразено в текста.'


def main():
    lex = sys.argv[1]
    data = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'zakon', 'data')
    B.LEX = lex
    ip = os.path.join(data, 'index.json')
    idx = json.load(open(ip, encoding='utf-8'))
    known = dates_known(lex, data, idx)
    issues = B.issue_index(json.load(open(os.path.join(lex, 'data', 'acts.json'), encoding='utf-8'))['acts'])
    for it in idx['acts']:
        if it['slug'] not in ACTS:
            continue
        lo, hi = ACTS[it['slug']]
        fn = os.path.join(data, it['slug'] + '.json')
        a = json.load(open(fn, encoding='utf-8'))
        amend = [{'what': 'обн.', 'dv': lo, 'date': published(lex, a['path']) or known.get(lo), 'touched': []}]
        B.born_in(a['gen'], lo, issues)
        fnd = find(a['gen'], lo, hi, issues)
        have = {dv for dv, _ in fnd}
        miss = [dv for dv in cited(a['gen'], fnd) if dv not in have and order(lo) < order(dv) and (not hi or order(dv) < order(hi))]
        if miss:
            print('  в изменящите закони са посочени и:', ', '.join(sorted(miss, key=order)))
        for dv, got in sorted(fnd + [(dv, []) for dv in miss], key=lambda x: order(x[0])):
            if not got:  # an amendment (or a court decision) whose instructions are not in the record
                amend.append({'what': 'изм.', 'dv': dv, 'date': known.get(dv), 'touched': [], 'sum': why_missing(a['gen'], dv, fnd, issues)})
                continue
            by = [{'title': re.sub(r'\s*\(ДВ.*', '', x['title']), 'path': x['path']} for x, _, _ in got]
            rec = {'what': 'изм.', 'dv': dv, 'touched': [], 'by': by[0],
                   'date': known.get(dv) or next((d for d in (published(lex, x['path']) or from_force(x, x.get('from')) for x, _, _ in got) if d), None)}
            if len(by) > 1:
                rec['also'] = by[1:]
            rec['ops'] = [o for _, ex, _ in got for o in B.parse_ops(ex)]
            rec['ex'] = '\n\n'.join(ex for _, ex, _ in got)[:6000]
            amend.append(rec)
        a['amend'] = amend
        a['enacted'] = 1
        r = C.build_hist(a, lex)
        unread = 0
        for i, e in enumerate(amend[1:], 1):
            ks = [k for k in r['keys'] if k in r['ev_ops'][i] or (
                any(o['k'] == 'repl' for o in r['ev_glob'][i])
                and C.render(r['states'][k][i]) != C.render(r['states'][k][i - 1]))]
            e['touched'] = ks
            if not e.get('by'):
                continue
            e['sum'] = B.summary(e, e['ops'], ks)
            if not ks:
                e['sum'] = 'Променени са преходните разпоредби на по-ранен изменящ закон.' if e['ops'] else ''
            bad = [o for o in r['ev_glob'][i] if o['k'] == 'unparsed_global']
            unread += len(bad)
            if '--debug' in sys.argv and (bad or not ks):
                print('  ?', it['slug'], e['dv'], 'touched', len(ks), 'ops', len(e['ops']), 'date', e['date'])
                for o in bad[:6]:
                    print('      ', {x: str(y)[:230] for x, y in o.items() if x != 'qs'})
        json.dump(a, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        out = C.to_json(a, r)
        hf = os.path.join(data, it['slug'] + '.hist.json')
        json.dump(out, open(hf, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        last = amend[-1]
        it.update({'amend': len(amend) - 1, 'found': sum(1 for e in amend if e.get('by')), 'kb': os.path.getsize(fn) // 1024,
                   'hist': os.path.getsize(hf) // 1024, 'enacted': 1,
                   'last': {k: last[k] for k in ('date', 'dv', 'sum') if k in last}})
        if hi:
            it['till'] = hi
        print(f"{a['title'][:42]:42} {lo:>9} | изменения {len(amend) - 1:3} | указания {r['stats']['ops']:4}, неразчетени "
              f"{r['stats']['unparsed']:3}, без място {unread:3} | накрая: изцяло {out['cov'][-1][0]}, отчасти {out['cov'][-1][1]} "
              f"от {out['cov'][-1][2]} члена | без дата {sum(not e['date'] for e in amend)}", flush=True)
    recent = []
    for it in idx['acts']:
        for e in json.load(open(os.path.join(data, it['slug'] + '.json'), encoding='utf-8'))['amend']:
            if e.get('sum'):
                recent.append({'slug': it['slug'], 'title': it['title'], 'date': e.get('date'), 'dv': e['dv'],
                               'sum': e['sum'], 'by': e.get('by', {}).get('title')})
    recent.sort(key=lambda r: order(r['dv']), reverse=True)
    idx['recent'] = recent[:40]
    json.dump(idx, open(ip, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))


if __name__ == '__main__':
    main()
