"""When a change enters into force.

Sources, most certain first:
1. the legislator's note in today's text: "(Изм. - ДВ, бр. 30 от 2006 г., в сила от 01.03.2007 г.)";
2. the amending act's own final provisions: "Законът влиза в сила от 1 януари 2027 г., с изключение на § 5,
   който влиза в сила от деня на обнародването му";
3. the Constitution, art. 5(5): an act enters into force three days after its publication unless it says otherwise.

When the sources leave more than one date possible, the result says which dates and why.
"""
import datetime
import re

MONTHS = {m: i + 1 for i, m in enumerate(
    'януари февруари март април май юни юли август септември октомври ноември декември'.split())}
NUMW = {'един': 1, 'една': 1, 'едно': 1, 'два': 2, 'две': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6,
        'седем': 7, 'осем': 8, 'девет': 9, 'десет': 10, 'единадесет': 11, 'дванадесет': 12, 'четиринадесет': 14,
        'петнадесет': 15, 'двадесет': 20, 'тридесет': 30, 'шестдесет': 60, 'деветдесет': 90}
ADJ = {'едно': 1, 'дву': 2, 'три': 3, 'четири': 4, 'пет': 5, 'шест': 6, 'девет': 9, 'дванадесет': 12}


def iso(d):
    return d.isoformat() if d else None


def add_months(d, n):
    y, m = divmod(d.month - 1 + n, 12)
    y += d.year
    m += 1
    for day in (d.day, 30, 29, 28):
        try:
            return datetime.date(y, m, day)
        except ValueError:
            continue


def parse_when(expr, pub):
    """Text after "влиза в сила" -> (date or None, short label). pub: date of publication."""
    e = re.sub(r'\s+', ' ', expr).strip().lower()
    m = re.match(r'^от\s+(\d{1,2})\s+([а-я]+)\s+(\d{4})', e)
    if m and m.group(2) in MONTHS:
        d = datetime.date(int(m.group(3)), MONTHS[m.group(2)], int(m.group(1)))
        return d, None
    m = re.match(r'^от\s+(\d{1,2})\.(\d{1,2})\.(\d{4})', e)
    if m:
        return datetime.date(int(m.group(3)), int(m.group(2)), int(m.group(1))), None
    if re.match(r'^(?:от\s+)?(?:деня|датата)\s+на\s+(?:обнародването|публикуването)', e):
        return pub, 'от деня на обнародването'
    if re.match(r'^от\s+деня,?\s+следващ\s+(?:деня\s+на\s+)?обнародването', e):
        return (pub + datetime.timedelta(days=1)) if pub else None, 'от деня след обнародването'
    m = re.match(r'^(\d+|[а-я]+)\s+(ден|дни|дена|седмица|седмици|месец|месеца|година|години)\s+(?:след|от)\s+'
                 r'(?:деня\s+на\s+)?(?:обнародването|публикуването)', e)
    if m:
        n = int(m.group(1)) if m.group(1).isdigit() else NUMW.get(m.group(1))
        if n and pub:
            u = m.group(2)
            if u.startswith(('ден', 'дни')):
                return pub + datetime.timedelta(days=n), f'{m.group(1)} {u} след обнародването'
            if u.startswith('седмиц'):
                return pub + datetime.timedelta(days=7 * n), f'{m.group(1)} {u} след обнародването'
            if u.startswith('месец'):
                return add_months(pub, n), f'{m.group(1)} {u} след обнародването'
            return add_months(pub, 12 * n), f'{m.group(1)} {u} след обнародването'
    m = re.match(r'^в\s+([а-я]+?)(месечен|годишен|дневен)\s+срок\s+от\s+(?:деня\s+на\s+)?обнародването', e)
    if m and m.group(1) in ADJ and pub:
        n = ADJ[m.group(1)]
        if m.group(2) == 'месечен':
            return add_months(pub, n), f'{n}-месечен срок от обнародването'
        if m.group(2) == 'годишен':
            return add_months(pub, 12 * n), f'{n}-годишен срок от обнародването'
        return pub + datetime.timedelta(days=n), f'{n}-дневен срок от обнародването'
    x = re.sub(r'\s+', ' ', expr).strip().rstrip('.')
    if len(x) > 120:
        x = re.sub(r'[\s,]+\S*$', '', x[:120]) + '…'
    return None, x


GENERAL = re.compile(r'(?:^|[\s.(])(?:[Нн]астоящият|[Тт]ози|[Сс]ъщият)?\s*(?:[Зз]аконът|[Кк]одексът|закон|кодекс)\s+'
                     r'влиза\s+в\s+сила\s+')
CLAUSE = re.compile(r'(влиза|влизат)\s+в\s+сила\s+')


def refs_of(subj):
    """"§ 3, 5 и 7", "параграфи 3 - 6", "§ 12 относно чл. 5" -> (all §§, the §§ of which only a part is meant)."""
    s = re.sub(r'[Пп]араграфи?', '§', subj)
    s = re.sub(r'\b(?:чл\.|член|членове)\s*\d+[а-я]?(?:\s*,\s*ал\.\s*\d+)?', ' ART ', s)  # the amended act's articles
    pars, partial = set(), set()
    for m in re.finditer(r'§\s*(\d+[а-я]?)((?:\s*(?:,|и|-|–)\s*(?:§\s*)?\d+[а-я]?(?!\s*(?:г\.|ден|дни|месец)))*)', s):
        nums = re.findall(r'\d+[а-я]?|[-–]', m.group(1) + m.group(2))
        prev = None
        i = 0
        while i < len(nums):
            x = nums[i]
            if x in '-–' and prev and i + 1 < len(nums) and prev.isdigit() and nums[i + 1].isdigit():
                for v in range(int(prev) + 1, int(nums[i + 1]) + 1):
                    pars.add(str(v))
                prev = nums[i + 1]
                i += 2
                continue
            if x not in '-–':
                pars.add(x)
                prev = x
            i += 1
        tail = s[m.end():m.end() + 40]
        if re.match(r'\s*(?:,\s*)?(?:т\.|точк|букв|относно|в\s+частта|ал\.|изречение|ART)', tail):
            last = [x for x in nums if x not in '-–']
            if last:
                partial.add(last[-1])  # "§ 5, ал. 1": only part of § 5
    if not partial and re.search(r'относно|в\s+частта|\bт\.\s*\d|букв', s):
        partial = set(pars)
    return pars, partial


def act_rules(text, pub):
    """Rules of one act: {'gen': (date, label) or None, 'exc': [(pars, partial, date, label)], 'said': bool}."""
    out = {'gen': None, 'exc': [], 'said': False}
    if not text:
        return out
    # the final provisions say when the act enters into force: only look at its last part
    heads = [m.end() for m in re.finditer(r'\n\s*(?:ЗАКЛЮЧИТЕЛН|Заключителн)[^\n]{0,60}\n', text)]
    tail = text[heads[-1]:] if heads else text[-6000:]
    paras = [x for x in re.split(r'\n+', tail) if 'в сила' in x]
    gi = max((j for j, x in enumerate(paras) if GENERAL.search(x)), default=None)
    for j, para in enumerate(paras):
        g = GENERAL.search(para) if j == gi else None
        if g:
            rest = para[g.end():]
            cut = re.split(r',?\s+с\s+изключение\s+на\s*', rest, maxsplit=1)
            d, lab = parse_when(cut[0], pub)
            out['gen'] = (d, lab)
            out['said'] = True
            if len(cut) > 1:
                for seg in re.split(r';|\n|,\s+(?=(?:и\s+)?(?:§|параграф|чл\.))', cut[1]):
                    _exc(out, seg, pub)
            continue
        for seg in re.split(r';', para):
            if CLAUSE.search(seg) and re.search(r'§|[Пп]араграф', seg):
                _exc(out, seg, pub)
    return out


def _exc(out, seg, pub):
    m = CLAUSE.search(seg)
    if not m:
        return
    subj, expr = seg[:m.start()], seg[m.end():]
    pars, partial = refs_of(subj)
    if not pars:
        return
    d, lab = parse_when(expr, pub)
    out['exc'].append((pars, partial, d, lab))


NOTE_INFORCE = re.compile(r'бр\.\s*((?:\d+\s*(?:,|и)\s*)*\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.)?(\d{4})\s*г\.,?\s*'
                          r'в\s+сила\s+от\s+(\d{1,2})\.(\d{1,2})\.(\d{4})')


def note_dates(text):
    """{dv: {date: [markers]}} from the legislator's notes of one unit in today's text."""
    out = {}
    for line in (text or '').split('\n'):
        mk = re.match(r'^\s*(?:\((\d+[а-я]?)\)|(\d+[а-я]?)\.|([а-я])\)|(##))', line)
        mark = ''
        if mk:
            mark = ('ал. ' + mk.group(1)) if mk.group(1) else ('т. ' + mk.group(2)) if mk.group(2) else \
                ('буква „' + mk.group(3) + '“') if mk.group(3) else 'заглавието'
        for m in NOTE_INFORCE.finditer(line):
            try:
                d = datetime.date(int(m.group(5)), int(m.group(4)), int(m.group(3)))
            except ValueError:
                continue
            for n in re.findall(r'\d+', m.group(1)):
                out.setdefault(f'{int(n)}/{m.group(2)}', {}).setdefault(iso(d), []).append(mark)
    return out


def default_date(pub):
    return pub + datetime.timedelta(days=3) if pub else None


def decide(pars, rules, pub, notes_for_dv):
    """-> {'d': date or None, 's': source, 'c': [[date, why]] candidates when unclear, 'r': reason}."""
    if notes_for_dv:
        ds = sorted(notes_for_dv)
        if len(ds) == 1:
            return {'d': ds[0], 's': 'n'}
        return {'d': None, 's': 'u', 'r': 'parts',
                'c': [[d, 'за ' + ', '.join(x for x in notes_for_dv[d] if x) or 'част от текста'] for d in ds]}
    gen = rules['gen'] if rules else None
    if gen is None:
        dd = default_date(pub)
        g = (dd, 'три дни след обнародването (чл. 5, ал. 5 от Конституцията)')
    else:
        g = gen
    exc = rules['exc'] if rules else []
    if not exc:
        if g[0]:
            return {'d': iso(g[0]), 's': 'a' if gen else 'k'}
        return {'d': None, 's': 'u', 'r': 'expr', 'c': [[None, g[1]]]}
    if pars:
        hit = [x for x in exc if pars & x[0]]
        whole = [x for x in hit if not (x[1] & pars)]
        if hit and len({iso(x[2]) or x[3] for x in hit}) == 1 and whole and len(pars) == 1:
            x = hit[0]
            if x[2]:
                return {'d': iso(x[2]), 's': 'a'}
            return {'d': None, 's': 'u', 'r': 'expr', 'c': [[None, x[3]]]}
        if not hit:
            if g[0]:
                return {'d': iso(g[0]), 's': 'a' if gen else 'k'}
            return {'d': None, 's': 'u', 'r': 'expr', 'c': [[None, g[1]]]}
        cands = [[iso(g[0]), 'общото правило на закона']]
        for x in hit:
            cands.append([iso(x[2]), ('отделни части на ' if x[1] & pars else '') + '§ ' + ', '.join(sorted(x[0] & pars, key=_nk))
                          + (' (' + x[3] + ')' if not x[2] and x[3] else '')])
        return {'d': None, 's': 'u', 'r': 'partial' if any(x[1] & pars for x in hit) else 'mixed', 'c': _uniq(cands)}
    # only the notes say this unit was changed: which § of the amending act did it is not known
    cands = [[iso(g[0]), 'общото правило на закона']] + [[iso(x[2]), '§ ' + ', '.join(sorted(x[0], key=_nk))[:40]]
                                                         for x in exc]
    return {'d': None, 's': 'u', 'r': 'which', 'c': _uniq(cands)}


def _nk(x):
    m = re.match(r'(\d+)', x)
    return (int(m.group(1)) if m else 0, x)


def _uniq(c):
    out, seen = [], set()
    for d, w in c:
        if (d, w) in seen:
            continue
        seen.add((d, w))
        out.append([d, w])
    if len({d for d, _ in out}) == 1 and out[0][0]:
        return out[:1]
    return out
