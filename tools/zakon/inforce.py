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
EURO = datetime.date(2026, 1, 1)  # Bulgaria adopts the euro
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


def day_after(d):
    """"Three days / one month after the publication": the act is in force on the day after the term has passed. The notes
    in the official texts count this way in all 87 cases that can be compared, also for the words "три дни след"."""
    return d + datetime.timedelta(days=1)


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
    if re.match(r'^(?:от\s+|на\s+)?датата,?\s+(?:определена\s+)?(?:в|с)\s+решение\s+на\s+съвета[^.;]{0,60}приемането\s+на\s+еврото', e) or \
            re.match(r'^(?:от|на)\s+датата\s+на\s+(?:въвеждане|приемане)(?:то)?\s+на\s+еврото', e):
        return EURO, 'от датата на въвеждане на еврото'
    if re.search(r'(?:обнародван|публикуван)е(?:то)?\s+на\s+(?:съобщени|решени|уведомлени|становищ|регламент|акт)', e[:140]):
        x = re.sub(r'\s+', ' ', expr).strip().rstrip('.')
        return None, x if len(x) <= 120 else re.sub(r'[\s,]+\S*$', '', x[:120]) + '…'
    if re.match(r'^(?:от\s+|в\s+)?(?:деня|датата)\s+на\s+(?:обнародван|публикуван)е(?:то)?', e):
        return pub, 'от деня на обнародването'
    if re.match(r'^от\s+деня,?\s+следващ\s+(?:деня\s+на\s+)?обнародването', e):
        return (pub + datetime.timedelta(days=1)) if pub else None, 'от деня след обнародването'
    m = re.match(r'^(\d+|[а-я]+)\s+(ден|дни|дена|седмица|седмици|месец|месеца|година|години)\s+(?:след|от)\s+'
                 r'(?:деня\s+на\s+)?(?:обнародван|публикуван)е(?:то)?', e)
    if m:
        n = int(m.group(1)) if m.group(1).isdigit() else NUMW.get(m.group(1))
        if n and pub:
            u = m.group(2)
            if u.startswith(('ден', 'дни')):
                return day_after(pub + datetime.timedelta(days=n)), f'{m.group(1)} {u} след обнародването'
            if u.startswith('седмиц'):
                return day_after(pub + datetime.timedelta(days=7 * n)), f'{m.group(1)} {u} след обнародването'
            if u.startswith('месец'):
                return day_after(add_months(pub, n)), f'{m.group(1)} {u} след обнародването'
            return day_after(add_months(pub, 12 * n)), f'{m.group(1)} {u} след обнародването'
    m = re.match(r'^в\s+([а-я]+?|\d+-)(месечен|годишен|дневен)\s+срок\s+от\s+(?:деня\s+на\s+)?обнародване(?:то)?', e)
    if m and pub and (m.group(1).rstrip('-').isdigit() or m.group(1) in ADJ):
        n = ADJ.get(m.group(1)) or int(m.group(1).rstrip('-'))
        if m.group(2) == 'месечен':
            return day_after(add_months(pub, n)), f'{n}-месечен срок от обнародването'
        if m.group(2) == 'годишен':
            return day_after(add_months(pub, 12 * n)), f'{n}-годишен срок от обнародването'
        return day_after(pub + datetime.timedelta(days=n)), f'{n}-дневен срок от обнародването'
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


# later laws that move the date on which an earlier amending law enters into force: (path of the amending law, old, new)
MOVED = [('zakon/2019/dv024-156809', '1 януари 2020 г.', '1 юли 2020 г.'),   # ДВ, бр. 101 от 2019 г.
         ('zakon/2020/dv105-163431', 'януари 2022 г.', 'април 2022 г.')]      # ДВ, бр. 8 от 2022 г., § 9


def act_rules(text, pub, path=''):
    """Rules of one act: {'gen': (date, label) or None, 'exc': [(pars, partial, date, label)], 'said': bool}."""
    out = {'gen': None, 'exc': [], 'said': False}
    if not text:
        return out
    for p, old, new in MOVED:
        if path.rstrip('/').endswith(p):
            text = re.sub(r'(в\s+сила\s+от\s+(?:1\s+)?)' + re.escape(old).replace(r'\ ', r'\s+'), lambda m: re.sub(r'(?:1\s+)?$', '', m[1]) + (new if new[0] == '1' else '1 ' + new), text)
    # a consolidated text also keeps the final provisions of later acts ("КЪМ ЗАКОНА ЗА ИЗМЕНЕНИЕ …"): not this act's own
    own = re.search(r'\n\s*(?:-{10,}\s*\n\s*(?:Законът|Кодексът) е приет|(?!\d+\.|[а-я]\)|§|\()[^\n]{0,60}(?:РАЗПОРЕДБ|[Рр]азпоредб)[^\n]{0,20}\s*\n?\s*(?:КЪМ|[Кк]ъм) (?:ЗАКОН|КОДЕКС|[Зз]акон|[Кк]одекс|[А-Я]+ЯТ?А? (?:ПРОЦЕСУАЛЕН )?КОДЕКС))', text)
    if own:
        text = text[:own.start()]
    text = re.sub(r'(\n\s*§\s*\d+[а-я]?\.)\s*\n\s*', r'\1 ', text)  # the number of the paragraph on a line of its own
    # the final provisions say when the act enters into force
    heads = [m.end() for m in re.finditer(r'\n\s*(?:ЗАКЛЮЧИТЕЛН|Заключителн)[^\n]{0,60}\n', text)]
    tail = text[heads[-1]:] if heads else text[-6000:]
    paras = [x for x in re.split(r'\n+', tail) if 'в сила' in x]
    if not any(GENERAL.search(x) for x in paras):  # annexes or other sections follow the final provisions
        far = [x for x in re.split(r'\n+', text) if 'в сила' in x and re.match(r'\s*§', x)]
        if any(GENERAL.search(x) for x in far):
            paras = far
    gi = max((j for j, x in enumerate(paras) if GENERAL.search(x)), default=None)
    for j, para in enumerate(paras):
        g = GENERAL.search(para) if j == gi else None
        if g:
            rest = para[g.end():]
            cut = re.split(r',?\s+с\s+изключение\s+на\s*', rest, maxsplit=1)
            out['gen'] = parse_when(cut[0], pub)
            out['said'] = True
            _excs(out, cut[-1], pub)
        else:
            _excs(out, re.sub(r'^\s*§\s*\d+[а-я]?\.\s*', '', para), pub)
    return out


def _excs(out, t, pub):
    """Every "§ 3, § 5, т. 2 и § 7, които влизат в сила от …": all §§ since the previous such clause get its date."""
    ms, start = list(CLAUSE.finditer(t)), 0
    for i, m in enumerate(ms):
        end = ms[i + 1].start() if i + 1 < len(ms) else len(t)
        stop = re.search(r';|,?\s+(?:и\s+)?(?:на\s+)?(?:§|[Пп]араграф)', t[m.end():end])
        stop = m.end() + stop.start() if stop else end
        pars, partial = refs_of(t[start:m.start()])
        if pars:
            out['exc'].append((pars, partial, *parse_when(t[m.end():stop], pub)))
        start = stop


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


def mixed_notes(text):
    """Issues that the notes name both with "в сила от" and without it: the date is only for a part of the unit."""
    plain = set()
    for line in (text or '').split('\n'):
        rest = NOTE_INFORCE.sub('', line)
        for m in re.finditer(r'бр\.\s*((?:\d+\s*(?:,|и)\s*)*\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.)?(\d{4})', rest):
            plain |= {f'{int(n)}/{m.group(2)}' for n in re.findall(r'\d+', m.group(1))}
    return plain


def default_date(pub):
    return day_after(pub + datetime.timedelta(days=3)) if pub else None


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
