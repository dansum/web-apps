#!/usr/bin/env python3
"""Консолидиране: текстът на всеки член към датата на всяко изменение.

Пуска се след build_data.py:
  python tools/zakon/consolidate.py <копие на lexifina/bulgaria-law> [<папка с данни>] [--check]

Как работи (без езиков модел, само правила):
- Опорни текстове: последният консолидиран текст и, при кодексите, всяка друга редакция в git.
- Указанията на изменящите закони се разчитат на ниво член, алинея, точка, буква и изречение:
  „думите … се заменят с …“, „се заличават“, „след думите … се добавя …“, „накрая се добавя …“,
  „се изменя така“, „се създава“, „се отменя“, „досегашната ал. 3 става ал. 4“ и др.
- Назад: от опорния текст указанията се прилагат обратно. Където това е невъзможно
  (напр. отменена алинея), частта остава „неизвестна“.
- Напред: от по-стара редакция (или от новия текст в „се изменя така“) указанията се прилагат напред.
- Двете посоки се сливат. Където си противоречат, частта става „неизвестна“.
- Бележките в текста („(изм. - ДВ, бр. …)“, „(нова - …)“, „(отм. - …)“) показват кои части
  са засегнати и кога. Засегната част без разчетено указание става „неизвестна“.

С --check текстът, възстановен само от последната редакция, се сравнява с по-старите редакции
на кодексите в git. Така се мери точността.

Записва <slug>.hist.json до всеки <slug>.json:
  {"ev": [[бр., дата], ...], "u": {ключ: [[i, текст | null | 0], ...]}, "cov": [...], "check": {...}}
  i е поредният номер на изменението, от което важи текстът; null = неизвестен; 0 = няма такава разпоредба.
"""
import zlib
import json
import multiprocessing
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_data as B  # noqa: E402
import inforce as IF  # noqa: E402
import datetime  # noqa: E402

UNKNOWN_MARK = '⟨?⟩'
ABSENT = 0
LET = B.LET
ORD = {'първо': 1, 'второ': 2, 'трето': 3, 'четвърто': 4, 'пето': 5, 'шесто': 6, 'седмо': 7, 'осмо': 8,
       'девето': 9, 'десето': 10, 'последно': -1}

# ---------------------------------------------------------------- text normalization and notes
TR = str.maketrans({'ѝ': 'й', '„': '"', '“': '"', '”': '"', '«': '"', '»': '"', ' ': ' ', '–': '-', '—': '-',
                    '‑': '-', '–': '-', '­': ''})


def norm(s):
    s = s.translate(TR)
    s = re.sub(r'[ \t]+', ' ', s)
    s = re.sub(r' *\n *', '\n', s)
    return s.strip()


NOTE_HEAD = re.compile(r'^\s*(?:[Зз]агл|[Ии]зм|[Нн]ов|[Дд]оп|[Оо]тм|[Пп]опр|[Зз]ал|[Пп]реном|[Оо]бяв|[Тт]екст|[Ии]зр|'
                       r'[Сс]ъздад|[Пп]редиш|[Дд]осегашн|[Вв] сила|[Рр]еш|[Пп]рил|[Сс]успенд|[Зз]аглави|[Нн]аименован)')
NOTE_DV = re.compile(r'бр\.\s*((?:\d+\s*(?:,|и)\s*)*\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.)?(\d{4})')


def find_close(s, i):
    d = 0
    for j in range(i, len(s)):
        if s[j] == '(':
            d += 1
        elif s[j] == ')':
            d -= 1
            if d == 0:
                return j
    return -1


def strip_notes(s):
    """-> (text without the legislator's notes, [(dv, kinds, prev)])."""
    s = B.no_delay_notes(s)
    s = re.sub(r'(?m)^Редакция към ДВ,[^\n]*$', '', s)  # the record's mark of an older wording
    out, notes, i = [], [], 0
    while i < len(s):
        if s[i] == '(':
            j = find_close(s, i)
            if j > 0:
                inner = s[i + 1:j]
                if NOTE_HEAD.match(inner) and ('ДВ' in inner or NOTE_DV.search(inner)
                                               or re.match(r'\s*[Вв] сила от \d', inner)):
                    notes.extend(note_events(inner))
                    i = j + 1
                    continue
        out.append(s[i])
        i += 1
    t = re.sub(r'[ \t]+', ' ', ''.join(out))
    t = re.sub(r' ([,.;:])', r'\1', t)
    return t.strip(), notes


def note_events(inner):
    ev, last = [], 0
    for m in NOTE_DV.finditer(inner):
        seg = inner[last:m.start()].lower()
        last = m.end()
        kinds = set()
        if re.search(r'(^|[^а-я])нов', seg):
            kinds.add('new')
        if 'отм' in seg:
            kinds.add('rep')
        if re.search(r'изм|доп|попр|зал|изр|текст|заглави', seg):
            kinds.add('mod')
        prev = None
        p = re.search(r'предишн\w*\s+(.+?)\s*-\s*(?:дв|$)', seg)
        if p:
            prev = p.group(1).strip()
            kinds.add('prev')
        if 'обяв' in seg or 'реш' in seg:
            kinds.add('court')
        if not kinds:
            kinds.add('mod')
        for n in re.findall(r'\d+', m.group(1)):
            ev.append((f'{int(n)}/{m.group(2)}', kinds, prev))
    return ev


# ---------------------------------------------------------------- article model
# An article (or a § of the final provisions) is {'head': '# Чл. 5', 'cap': str, 'blocks': [[addr, text]]}.
# cap: '' = no caption, None = unknown. A block's text starts with its own marker ("(2) ", "3. ", "а) ");
# text None = unknown. addr is a tuple: ('2',) = ал. 2, ('2', '3') = ал. 2, т. 3, ('', '3') = т. 3 of an
# article without paragraphs, ('2', '3', 'а') = буква „а“.
M_AL = re.compile(r'^\((\d+[а-я]?)\)\s*')
M_T = re.compile(r'^(\d+[а-я]?)\.(?:\s+|$|(?=[;,]))')
M_B = re.compile(r'^([а-я])\)\s*')
M_ART = re.compile(r'^(?:Чл\.|Член)\s*(\d+)\s*([а-я]?(?:(?<=[а-я])\d{1,2})?)\s*\.\s*')
M_PAR = re.compile(r'^§\s*(\d+)\s*([а-я]?)\s*\.\s*')


def body_blocks(lines, notes_out=None, base=('',)):
    """Lines of an article body -> blocks. notes_out collects {addr: [(dv, kinds, prev)]}."""
    blocks = []
    al, t = base[0] if base else '', base[1] if len(base) > 1 else None
    first = True
    for raw in lines:
        if not raw.strip():
            continue
        art_notes = []
        if first and notes_out is not None:
            # notes before the first marker belong to the whole article: "(Изм. - ДВ ...) (1) Текст"
            s0 = raw.strip()
            while s0.startswith('('):
                j = find_close(s0, 0)
                inner = s0[1:j] if j > 0 else ''
                if j > 0 and NOTE_HEAD.match(inner) and ('ДВ' in inner or NOTE_DV.search(inner)):
                    art_notes.extend(note_events(inner))
                    s0 = s0[j + 1:].strip()
                else:
                    break
            if art_notes:
                notes_out.setdefault((), []).extend(art_notes)
                raw = s0
        first = False
        s, notes = strip_notes(norm(raw))
        if not s and not notes:
            continue
        if blocks and is_heading(s):  # a part/chapter heading glued to the article by the splitter
            continue
        m = M_AL.match(s)
        if m:
            al, t = m.group(1), None
            addr = (al,)
        elif M_T.match(s) and (blocks or True):
            t = M_T.match(s).group(1)
            addr = (al, t)
        elif M_B.match(s) and t is not None:
            addr = (al, t, M_B.match(s).group(1))
        elif not blocks:
            addr = (al,)
        else:
            # continuation line (tables, quoted lists): part of the previous block
            if blocks[-1][1] is not None:
                blocks[-1][1] += '\n' + s
            if notes_out is not None and notes:
                notes_out.setdefault(blocks[-1][0], []).extend(notes)
            continue
        gone = re.fullmatch(r'(\(\d+[а-я]?\)|\d+[а-я]?\.|[а-я]\))\s*[;.,]?', s)
        if gone and any('rep' in k for _, k, _ in notes):
            s = gone[1] + ' (отм.)'
        if notes_out is not None and notes:
            notes_out.setdefault(addr, []).extend(notes)
        if any(b[0] == addr for b in blocks):  # duplicate marker: keep as continuation
            blocks[-1][1] = (blocks[-1][1] or '') + '\n' + s
            continue
        blocks.append([addr, s])
    return blocks


def is_heading(s):
    if re.match(r'^([А-Я] ){2,}[А-Я]', s) or B.HEAD.match(s) or B.PART.match(s):
        return True
    if re.match(r'^(Глава|ГЛАВА|Раздел|РАЗДЕЛ|Дял|ДЯЛ|Част|ЧАСТ)\s', s) and len(s) < 120:
        return True
    return len(s) < 250 and B.is_caps(s) and not re.match(r'^(\(\d|\d+\.|[а-я]\))', s)


def parse_unit(text, notes_out=None):
    """Unit text as stored in the data files -> model."""
    lines = text.replace('\r', '').rstrip('\n').split('\n')
    head = lines[0]
    rest = lines[1:]
    cap = ''
    if rest and rest[0].startswith('## '):
        cap, cn = strip_notes(norm(rest[0][3:]))
        if notes_out is not None and cn:
            notes_out.setdefault(('cap',), []).extend(cn)
        rest = rest[1:]
    if not head.startswith(('# Чл.', '# §')):
        t, nn = strip_notes(norm('\n'.join(lines)))
        if notes_out is not None and nn:
            notes_out.setdefault((), []).extend(nn)
        return {'raw': t}
    local = {}
    blocks = body_blocks(rest, local)
    if notes_out is not None:
        for kk, vv in local.items():
            notes_out.setdefault(kk, []).extend(vv)
    art_rep = any('rep' in k for _, k, _ in local.get((), []))
    if not blocks:
        return {'head': head, 'cap': cap, 'blocks': [], 'rep': art_rep}
    rep = len(blocks) == 1 and blocks[0][1] in ('', '(отм.)') or (
        len(blocks) == 1 and art_rep and not (blocks[0][1] or '').strip(' .;'))
    if rep:
        return {'head': head, 'cap': cap, 'blocks': [], 'rep': True}
    return {'head': head, 'cap': cap, 'blocks': blocks, 'rep': False}


def marker(addr):
    if len(addr) == 1:
        return f'({addr[0]})' if addr[0] else ''
    if len(addr) == 2:
        return f'{addr[1]}.'
    return f'{addr[2]})'


def render(u):
    if u is None or u is ABSENT:
        return u
    if 'raw' in u:
        return u['raw']
    out = [u['head']]
    if u['cap'] is None:
        out.append('## ' + UNKNOWN_MARK)
    elif u['cap']:
        out.append('## ' + u['cap'])
    if u.get('rep'):
        out.append('(отм.)')
    for addr, t in u['blocks']:
        out.append(t if t is not None else (marker(addr) + ' ' + UNKNOWN_MARK).strip())
    return re.sub(r'\bевро\.,', 'евро,', '\n'.join(out)) + '\n'


def known(u):
    if u is None:
        return False
    if u is ABSENT or 'raw' in u:
        return True
    return u['cap'] is not None and all(t is not None for _, t in u['blocks'])


def copy(u):
    if u is None or u is ABSENT:
        return u
    if 'raw' in u:
        return dict(u)
    return {'head': u['head'], 'cap': u['cap'], 'blocks': [[a, t] for a, t in u['blocks']], 'rep': u.get('rep', False)}


def akey(addr):
    def one(x):
        m = re.match(r'^(\d*)([а-я]?)$', x or '')
        if not m:
            return (0, x)
        return (int(m.group(1)) if m.group(1) else 0, (LET.index(m.group(2)) + 1) if m.group(2) else 0)
    if len(addr) >= 3:
        return tuple(one(x) for x in addr[:2]) + ((LET.index(addr[2]) + 1 if addr[2] in LET else 0, 0),)
    return tuple(one(x) for x in addr)


def insert_block(u, addr, text):
    bl = u['blocks']
    for i, (a, _) in enumerate(bl):
        if a == addr:
            bl[i][1] = text
            return
    k = akey(addr)
    pos = len(bl)
    for i, (a, _) in enumerate(bl):
        if akey(a) > k:
            pos = i
            break
    bl.insert(pos, [addr, text])


def subtree(u, prefix):
    return [i for i, (a, _) in enumerate(u['blocks']) if a[:len(prefix)] == prefix]


def set_subtree(u, prefix, new_blocks):
    """Replace the blocks under prefix with new_blocks (list of [addr, text])."""
    idx = subtree(u, prefix)
    if idx:
        pos = idx[0]
        u['blocks'] = [b for i, b in enumerate(u['blocks']) if i not in set(idx)]
        for j, b in enumerate(new_blocks):
            u['blocks'].insert(pos + j, b)
    else:
        for b in new_blocks:
            insert_block(u, b[0], b[1])


def renumber_text(text, old, new):
    if text is None:
        return None
    if len(old) == 1:
        return re.sub(r'^\(' + re.escape(old[0]) + r'\)', f'({new[0]})', text)
    if len(old) == 2:
        return re.sub(r'^' + re.escape(old[1]) + r'\.', f'{new[1]}.', text)
    return re.sub(r'^' + re.escape(old[2]) + r'\)', f'{new[2]})', text)


# ---------------------------------------------------------------- quotes
QO, QC = '⟦', '⟧'
QRX = r'⟦(\d+)⟧'


R_NEXT = re.compile(r'§\s*\d+[а-я]?\.\s*(?:В|Във|Член|Чл\.|Създава|Създават|Отменя|Навсякъде|Досегашн\w+)\s|\d+[а-я]?\.\s+(?:(?:В|Във)\s+(?:чл\.|§|ал\.)|Член\s+\d+[а-я]?\s+се\s|Създава(?:т)?\s+се\s|Отменя(?:т)?\s+се\s|(?:Алинеи|Алинея|Точка|Точки|Заглавието|Параграф|Параграфи)\s[^"„“\n]{0,40}\sсе\s|Досегашн\w+\s)')
R_LETTER = re.compile(r'["„“][а-я]{1,3}["“”](?=[\s,.;:)]|$)')


def goes_on(s, i):
    """The quoted text continues on the next line with the next point, and that line is not an instruction."""
    m = re.match(r'\s*;[ \t]*\n\s*((?:\(\d+[а-я]?\)|\d+[а-я]?\.|[а-я]{1,2}\))\s[^\n]*)', s[i:])
    if not m:  # „… Агенция „Национална сигурност“.⏎(2) …“: the next paragraph of the same quotation
        m = re.match(r'\s*\.[ \t]*\n\s*(\(\d+[а-я]?\)\s[^\n]*)', s[i:])
    return bool(m and not R_NEXT.match(m[1]) and not re.search(r'["„“]\s+(?:навсякъде\s+)?се\s|\sсе\s+(?:изменя|създава|отменя|добавя|заличава)(?:т)?\b|създава(?:т)?\s+се', m[1]))


def protect(s):
    """Replace every top-level quoted text with ⟦n⟧ -> (masked text, [quoted texts])."""
    out, qs, buf, depth = [], [], [], 0
    skip = 0
    for i, c in enumerate(s):
        if i < skip:
            continue
        if depth and c == '\n' and R_NEXT.match(s, i + 1):  # the next instruction: the quotation has ended before it
            qs.append(''.join(buf))
            out.append(f' {QO}{len(qs) - 1}{QC} ')
            depth = 0
        if depth and c in '"„“':  # „буква „а““: a quoted letter does not open or close the long quotation
            m = R_LETTER.match(s, i)
            if m and (not i or not s[i - 1].isalnum()):
                buf.append(m[0])
                skip = m.end()
                continue
        if c in '"„“”':
            prev = s[i - 1] if i else ' '
            nxt = s[i + 1] if i + 1 < len(s) else ' '
            if c == '„':
                opening = True
            elif c == '”':
                opening = depth == 0
            elif depth == 0:
                opening = True
            else:
                opening = (prev.isspace() or prev in '(-:/„') and not nxt.isspace() and nxt not in ',.;:)'
            if opening:
                if depth == 0:
                    buf = []
                else:
                    buf.append('"')
                depth += 1
            else:
                depth -= 1
                if depth > 0 and goes_on(s, i + 1):  # „2. … „Име“;⏎3. …“: only the inner name ends here
                    buf.append('"')
                    continue
                if depth > 0 and re.match(r'(?:\s+(?:се\s+(?:заменя|заличава|добавя|изменя|създава|поставя)|навсякъде\s|(?:съюзът|думата|думите|запетаята|числото)\s+["„“])|\s*[;.]?\s*(?:\n|$))', s[i + 1:]):
                    # „... „Национална сигурност“ се добавя: one closing mark for both
                    buf.append('"')
                    depth = 0
                if depth == 0:
                    qs.append(''.join(buf))
                    out.append(f' {QO}{len(qs) - 1}{QC} ')
                else:
                    buf.append('"')
            continue
        (buf if depth else out).append(c)
    if depth:
        out.append('"' + ''.join(buf))
    masked = re.sub(r'[ \t]+', ' ', ''.join(out))
    masked = re.sub(r'(⟧) ([,.;:])', r'\1\2', masked)
    return masked, [norm(q) for q in qs]


# ---------------------------------------------------------------- reading the instructions
WORDS = (r'(?:думите|думата|текстът|текста|числото|числата|цифрата|цифрите|изразът|израза|абревиатурата|'
         r'абревиатурите|съкращението|съкращенията|буквата|буквите|съюзът|съюза|предлогът|предлога|частицата|'
         r'словосъчетанието|словосъчетанията|наименованието|знакът|символът|запетаята|точката|годината|'
         r'годините|сумата|числителното|местоимението|препратката|тирето|скобите|датата|частта)')
Q = r'⟦\d+⟧'
QC_ = '(' + Q + ')'
QL = Q + r'(?:\s*(?:,|и|или)\s*(?:' + WORDS + r'\s+)?' + Q + r')*'
NUM = r'\d+(?:[а-я](?:\d{1,2}(?!\d))?)?'
NUMLIST = NUM + r'(?:\s*(?:,|и|-)\s*' + NUM + r')*'

QLY = Q + r'(?:\s*(?:,|и|или)\s*(?:' + WORDS + r'\s+)?' + Q + r'(?!\s+(?:навсякъде\s+)?се\s+(?:заменя|заличава)))*'
R_REPL_PAIRS = re.compile(r'(?:' + WORDS + r'\s+)?(' + QL + r')(\s+и\s+запета(?:ята|я|ите)\s+(?:пред|след)(?:\s+и\s+след)?\s+(?:него|нея|тях))?\s+(?:навсякъде\s+)?се\s+заменя(?:т)?\s+'
                          r'(?:съответно\s+)?(?:(?:със|с|на)\s+)?(?:' + WORDS + r'\s+)?(' + QLY + r')')
R_CONJ = re.compile(r'след\s+(?:думите|думата)\s+' + QC_ + r'\s+съюзът\s+' + QC_ + r'\s+се\s+заменя\s+със\s+запетая')
R_DEL = re.compile(r'(?:' + WORDS + r'\s+)?(' + QL + r')(?:\s*(?:,|и)\s*(?:' + WORDS + r'\s+)?' + Q +
                   r')*(?:\s+и\s+запета(?:ята|я)\s+(?:пред|след)(?:\s+и\s+след)?\s+(?:него|нея|тях|това))?\s+(?:навсякъде\s+)?се\s+заличава(?:т)?')
R_TRUNC = re.compile(r'след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+(?:се\s+поставя\s+(точка|запетая|точка\s+и\s+запетая)'
                     r'\s+и\s+)?(?:текстът|текста)\s+(?:до\s+края|докрая)\s+се\s+заличава')
R_INS = re.compile(r'(след|пред)\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+(?:се\s+поставя\s+(запетая|точка|тире)\s+и\s+)?'
                   r'се\s+(?:добавя|добавят|поставя|поставят|допълва)\s+(?:' + WORDS + r'\s+)?' + QC_)
R_INS_PUNCT = re.compile(r'след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+се\s+поставя\s+(запетая|точка\s+и\s+запетая|точка|тире)'
                         r'(?!\s+и\s+(?:се|текстът|текста))')
# "след „А“ се добавя „Б“ и се поставя запетая": the comma comes after the added words
R_TAIL_PUNCT = re.compile(r',?\s+(?:и|като)\s+(?:след\s+(?:него|нея|тях)\s+)?се\s+поставя\s+(запетая|точка\s+и\s+запетая|точка)(?!\s+и\s+се)')
# "запетаята след думата „А“ се заличава / се заменя с „Б“": only the comma goes, not the word
R_COMMA_OF = re.compile(r'(?:[Зз]апетаята\s+след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'|след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+запетаята)'
                        r'\s+се\s+(?:заличава|заменя\s+със?\s+(?:' + WORDS + r'\s+)?' + QC_ + ')')
R_CONJ_OF = re.compile(r'съюзът\s+' + QC_ + r'\s+след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+се\s+(?:(заличава)|заменя\s+със?\s+(?:запетая|(?:' + WORDS + r'\s+)?' + QC_ + '))')
R_INS_COMMAS = re.compile(r'след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s+се\s+поставя\s+(запетая|наклонена\s+черта)\s*(?:,|и)\s*(?:се\s+добавя(?:т)?|добавя(?:т)?\s+се)\s+(?:'
                          + WORDS + r'\s+)?' + QC_ + r'(\s+и\s+се\s+поставя\s+запетая)?')
R_DEL_COMMA = re.compile(r'след\s+(?:' + WORDS + r'\s+)?' + QC_ + r'\s*,?\s+(?P<zap>запетаята\s+и\s+)?(?:' + WORDS + r')\s+' + QC_ + r'\s+се\s+заличава(?:т)?')
R_REPL_COMMA = re.compile(r'(?:' + WORDS + r'\s+)?' + QC_ + r'\s+се\s+заменя(?:т)?\s+със?\s+запетая')
# „А“ [и запетаята пред тях] се заменят с „Б“ [и пред тях се поставя запетая]
R_COMMA_TOO = re.compile(r'\s+и\s+(?:(пред|след)\s+(?:него|нея|тях)\s+)?се\s+поставя\s+запетая(?!\s+и\s+се)')
R_APPEND = re.compile(r'(?:накрая|в\s+края)\s+(?:на\s+\S+\s+)?(?:се\s+поставя\s+(запетая|точка\s+и\s+запетая|точка|тире)\s+и\s+)?'
                      r'се\s+(?:добавя|добавят|поставя)\s+(?:' + WORDS + r'\s+)?' + QC_)
R_PREPEND = re.compile(r'в\s+началото\s+(?:на\s+(?:текста|изречението|разпоредбата|\S+)\s+)?се\s+(?:добавя|добавят|поставя)\s+(?:' + WORDS + r'\s+)?' + QC_)
R_SENT_ADD = re.compile(r'(?:се\s+)?[Сс]ъздава(?:т)?\s+(?:се\s+)?(?:ново\s+|нови\s+)?изречени[ея]\s+(\w+)'
                        r'(?:\s*(?:,|и)\s*(\w+))*\s*:?\s*(' + Q + r'(?:\s*' + Q + r')*)')
R_SENT_ADD2 = re.compile(r'(?:накрая\s+)?се\s+(?:добавя|създава)\s+(?:ново\s+)?изречение\s*:?\s*(' + Q + r')')
R_SENT_REW = re.compile(r'изречени[ея]\s+(\w+)(?:\s+и\s+(\w+))?\s+се\s+изменя(?:т)?\s+така\s*:?\s*(' + Q + r')')
R_SENT_DEL = re.compile(r'изречени[ея]\s+(\w+)(?:\s*(?:,|и)\s*(\w+))*\s+се\s+(?:заличава(?:т)?|отменя(?:т)?)')
R_REW = re.compile(r'се\s+изменя(?:т)?\s+(?:така|както следва)\s*[:.]?\s*((?:' + Q + r'\s*)+)')
R_NEW = re.compile(r'(?:[Сс]ъздава(?:т)?(?:\s+се)?|се\s+създава(?:т)?|[Дд]обавя(?:т)?\s+се|се\s+добавя(?:т)?)\s+'
                   r'(?:нов[аиоя]?\s+)?([^⟦:]{0,300}?)\s*:?\s*((?:' + Q + r'\s*)+)')
R_REP = re.compile(r'се\s+отменя(?:т)?|[Оо]тменя(?:т)?\s+се')
R_RENUM = re.compile(r'[Дд]осегашн(?:ата|ият|ото|ите)\s+(ал\.|алинеи|алинея|т\.|точки|точка|чл\.|членове|букв[аи]|§|параграфи)\s*'
                     r'(' + NUMLIST + r'|(?:' + Q + r'(?:\s*(?:,|и)\s*' + Q + r')*))\s+става(?:т)?\s+(?:съответно\s+)?(?:нов[аи]\s+)?'
                     r'(ал\.|алинеи|алинея|т\.|точки|точка|чл\.|членове|букв[аи]|§|параграфи)\s*'
                     r'(' + NUMLIST + r'|(?:' + Q + r'(?:\s*(?:,|и)\s*' + Q + r')*))')
LVL_KEY = {'ал.': 'al', 'алинеи': 'al', 'алинея': 'al', 'т.': 't', 'точки': 't', 'точка': 't', 'буква': 'b', 'букви': 'b'}
R_TEXT_AL1 = re.compile(r'[Дд]осегашни(?:ят|я)\s+текст(?:\s+на\s+(?:чл\.|§)\s*' + NUM + r')?\s+става\s+(?:съответно\s+)?ал\.\s*(\d+[а-я]?)')
R_CAP_REW = re.compile(r'[Зз]аглавието(?:\s+на\s+(?:чл\.|§)\s*' + NUM + r')?\s+се\s+изменя\s+така\s*:?\s*' + QC_)
R_CAP_NEW = re.compile(r'(?:[Сс]ъздава\s+се|се\s+създава)\s+заглавие\s*:?\s*' + QC_)
R_EVERY = re.compile(r'^(?:§\s*\d+[а-я]?\.\s*|\d+\.\s*|[а-я]\)\s*)?(?:\(\*+\)\s*)?(?:[Нн]авсякъде\s+в\s+(?:кодекса|закона|текста)|[Вв]\s+целия\s+(?:кодекс|закон|текст)|[Вв]\s+останалите\s+(?:текстове|разпоредби|членове))')
R_VERB = re.compile(r'се\s+(?:заменя|заличава|добавя|създава|изменя|отменя|поставя|става|допълва|преномерира|'
                    r'премества|прехвърля)|(?:[Сс]ъздава|[Оо]тменя|[Дд]обавя|[Зз]аличава|[Ии]зменя)(?:т)?\s+се|\sстава(?:т)?\s+(?:нов[аи]\s+)?(?:ал\.|т\.|чл\.|букв)')


def expand(lst):
    """'2, 3 и 5' / '2 - 4' / '10а и 10б' -> ['2', '3', '5'] ..."""
    out = []
    for part in re.split(r'\s*,\s*|\s+и\s+|(?<=\d)и\s*(?=\d)', lst.strip()):  # "чл. 10и" is one article
        m = re.match(r'^(\d+)([а-я]?)\s*-\s*(\d+)([а-я]?)$', part)
        if m and not m.group(2) and not m.group(4) and int(m.group(3)) - int(m.group(1)) < 60:
            out += [str(n) for n in range(int(m.group(1)), int(m.group(3)) + 1)]
        elif m and not m.group(2) and int(m.group(3)) - int(m.group(1)) < 60:  # 103 - 116и
            out += [str(n) for n in range(int(m.group(1)), int(m.group(3)) + 1)]
            out += [m.group(3) + x for x in LET[:LET.index(m.group(4).replace('й', 'и')) + 1]]
        elif m and m.group(1) == m.group(3) and m.group(2) and m.group(4):
            a, b = LET.index(m.group(2).replace('й', 'и')), LET.index(m.group(4).replace('й', 'и'))
            out += [m.group(1) + LET[i] for i in range(a, b + 1)]
        elif re.match(r'^\d+[а-я]\d+\s*-\s*\d+[а-я]\d+$', part):  # 94а1 - 94щ1, 17а1 - 17а6
            m = re.match(r'^(\d+)([а-я])(\d+)\s*-\s*(\d+)([а-я])(\d+)$', part)
            if m[1] == m[4] and m[2] == m[5]:
                out += [m[1] + m[2] + str(i) for i in range(int(m[3]), int(m[6]) + 1)]
            elif m[1] == m[4] and m[3] == m[6]:
                out += [m[1] + LET[i] + m[3] for i in range(LET.index(m[2]), LET.index(m[5]) + 1)]
        elif re.match(r'^\d+(?:[а-я]\d*)?$', part):
            out.append(part)
    return out


REF = re.compile(r'(?P<art>(?:чл\.|[Чч]лен(?:ове)?|[Чч]л\.)\s*(?P<artn>' + NUMLIST + r'))|'
                 r'(?P<par>(?:§|[Пп]араграфи?(?=\s+\d))\s*(?P<parn>' + NUMLIST + r'))|'
                 r'(?P<al>(?:ал\.|[Аа]линеи|[Аа]линея|[Аа]л\.)\s*(?P<aln>' + NUMLIST + r'))|'
                 r'(?P<t>(?:т\.|[Тт]очки|[Тт]очка|[Тт]\.)\s*(?P<tn>' + NUMLIST + r'))|'
                 r'(?P<b>(?:букви|буква|[Бб]укви|[Бб]уква|б\.)\s*(?P<bn>' + Q + r'(?:\s*(?:,|и)\s*' + Q + r')*|[а-я]\b))|'
                 r'(?P<s>изречени[ея]\s+(?P<sn>първо|второ|трето|четвърто|пето|шесто|седмо|последно))|'
                 r'(?P<intro>текст(?:а|ът)\s+преди\s+(?:т\.|точка|буква)|(?:основния(?:т)?|уводния(?:т)?)\s+текст(?!\w))|'
                 r'(?P<cap>заглавието)|'
                 r'(?P<sec>(?:от|в|на)\s+(?:допълнителн|преходн|заключителн)\w*(?:\s+и\s+(?:преходн|заключителн)\w*)?\s+разпоредб[аи])')


def qv(qs, tok):
    return qs[int(re.search(r'\d+', tok).group())]


def letters(s, qs):
    return [qs[int(n)] for n in re.findall(QRX, s)] or [x for x in re.findall(r'[а-я]', s)]


def refs(text, qs):
    """The addresses named in text -> dict with lists (art, par, al, t, b) and sent, intro, cap, sec."""
    r = {}
    for m in REF.finditer(text):
        if m.group('art'):
            r.setdefault('art', expand(m.group('artn')))
            for k in ('al', 't', 'b', 's'):
                pass
        elif m.group('par'):
            r.setdefault('par', expand(m.group('parn')))
        elif m.group('al'):
            r.setdefault('al', expand(m.group('aln')))
        elif m.group('t'):
            r.setdefault('t', expand(m.group('tn')))
        elif m.group('b'):
            r.setdefault('b', letters(m.group('bn'), qs))
        elif m.group('s'):
            r.setdefault('sent', ORD.get(m.group('sn')))
        elif m.group('intro'):
            r['intro'] = True
        elif m.group('cap'):
            r['cap'] = True
        elif m.group('sec'):
            r['sec'] = m.group('sec').lower()
    return r


def merge_ctx(parent, own):
    """Child address = parent's, overridden from the first level the child names."""
    levels = ['unit', 'al', 't', 'b', 'sent']
    ctx = dict(parent)
    first = None
    if own.get('art') or own.get('par'):
        first = 'unit'
    elif own.get('al'):
        first = 'al'
    elif own.get('t'):
        first = 't'
    elif own.get('b'):
        first = 'b'
    elif own.get('sent'):
        first = 'sent'
    if first:
        for lv in levels[levels.index(first):]:
            ctx.pop(lv, None)
        ctx.pop('intro', None)
        ctx.pop('cap', None)
    if own.get('art'):
        ctx['unit'] = ('art', own['art'])
    elif own.get('par'):
        ctx['unit'] = ('par', own['par'], own.get('sec') or parent.get('sec'))
    if own.get('sec'):
        ctx['sec'] = own['sec']
    for k in ('al', 't', 'b'):
        if own.get(k):
            ctx[k] = own[k]
    for k in ('sent', 'intro', 'cap'):
        if own.get(k):
            ctx[k] = own[k]
    return ctx


def split_items(masked):
    """-> [(level, text)] ; level 0 = §, 1 = '1.', 2 = 'а)'."""
    items = []
    for line in masked.split('\n'):
        s = line.strip()
        if not s:
            continue
        if re.match(r'^§\s*\d+[а-я]?\.', s):
            items.append([0, s])
        elif re.match(r'^\d+[а-я]?\.\s', s):
            items.append([1, s])
        elif re.match(r'^[а-я]\)\s', s):
            items.append([2, s])
        elif re.match(r'^([а-я])\1{1,2}\)\s', s):
            items.append([3, s])
        elif items:
            items[-1][1] += ' ' + s
        else:
            items.append([-1, s])
    return items


R_AND_IN = re.compile(r'^(\s*(?:§\s*\d+[а-я]?\.|\d+[а-я]?\.|[а-я]{1,3}\))?\s*)(.*?[Дд]осегашн(?:ата|ият|ото|ия)\s+(?:текст(?:\s+на\s+(?:чл\.|§)\s*\d+[а-я]?)?|(?:ал\.|алинея|т\.|точка)\s*\d+[а-я]?)\s+става\s+'
                      r'(?:нова\s+)?((?:ал\.|алинея|т\.|точка)\s*\d+[а-я]?))\s*,?\s+(?:и|като)\s+в\s+(?:нея|него)\s*,?\s*(?=[^\s:])(.+)$', re.S)


def split_and_in(items):
    """"Досегашният текст става ал. 1 и в нея т. 2 се изменя така: …": two instructions, the second one inside ал. 1."""
    out = []
    for level, s in items:
        m = R_AND_IN.match(s)
        if not m or re.match(r'се\s+правят', m[4]):
            out.append((level, s))
            continue
        out.append((level, m[1] + m[2] + '.'))
        art = re.search(r'(?:чл\.|§)\s*\d+[а-я]?', m[2])
        out.append((level, m[1] + 'В ' + (art[0] + ', ' if art else '') + m[3] + ' ' + m[4]))
    return out


def subject_part(s):
    """Text of an item before its first quoted text or verb: where it says what is changed."""
    s = re.sub(r'^\s*(?:§\s*\d+[а-я]?\.|\d+[а-я]?\.|[а-я]{1,3}\))\s*(?:\(\*+\)\s*)?', '', s)  # the amending act's own number
    s = re.sub(r'\((?:обн|ДВ)[^()]*(?:\([^()]*\)[^()]*)*\)', ' ', s)  # "(обн., ДВ, бр. ...)"
    m = re.search(QRX + r'|' + R_VERB.pattern + r'|думите|думата|накрая|след\s+думите|след\s+думата|навсякъде', s)
    return s[:m.start()] if m else s


M_SECTION = re.compile(r'^(?:Дял|Част|Глава|Раздел|Подраздел)\s+[^.;:]{1,45}$', re.I)


def drop_sections(lines):
    """"Раздел XII / Последици след гласуването / Последици при неупражняване … / Чл. 242а. …": keep only the
    articles and their own captions. With one line between the section number and "Чл." it is the section's name."""
    if not lines or not M_SECTION.match(lines[0]) or not any(M_ART.match(l) for l in lines):
        return lines
    out, i = [], 0
    while i < len(lines):
        if not M_SECTION.match(lines[i]):
            out.append(lines[i])
            i += 1
            continue
        j = i
        while j < len(lines) and not M_ART.match(lines[j]):
            j += 1
        if j == len(lines):
            out += lines[i:]
            break
        head = [l for l in lines[i:j] if not M_SECTION.match(l)]
        last = max(x for x in range(i, j) if M_SECTION.match(lines[x]))
        if len(lines[last + 1:j]) >= 2:
            out.append(head[-1])
        i = j
    return out


def quoted_units(texts, ctx):
    """Quoted new texts -> list of ('art', key, unit_text) | ('blk', addr, text) | ('par', num, text)."""
    out = []
    joined = '\n'.join(texts)
    lines = [l for l in joined.split('\n') if l.strip()]
    lines = drop_sections(lines)
    # whole articles (maybe with a caption line before "Чл. N.")
    if any(M_ART.match(l) for l in lines[:2]):
        intro, units = B.split('\n'.join(lines))
        if intro and units and units[0][0].startswith('art-') and '## ' not in units[0][1]:
            cap = ' '.join(intro)
            k, t = units[0]
            parts = t.split('\n', 1)
            units[0] = (k, parts[0] + '\n## ' + cap + '\n' + (parts[1] if len(parts) > 1 else ''))
        for k, t in units:
            if k.startswith('art-'):
                out.append(('art', k, t))
        return out
    if lines and M_PAR.match(lines[0]):
        cur = None
        for l in lines:
            m = M_PAR.match(l)
            if m:
                cur = [m.group(1) + m.group(2), [l[m.end():]]]
                out.append(('par', cur[0], cur[1]))
            elif cur:
                cur[1].append(l)
        return [(k, n, '\n'.join(ls)) for k, n, ls in out]
    al = (ctx.get('al') or [''])[0]
    t = (ctx.get('t') or [None])[0]
    base = (al,) if t is None else (al, t)
    if lines and M_AL.match(lines[0]):
        base = ('',)
    elif lines and M_B.match(lines[0]):
        base = (al, t or '')
    bl = body_blocks(lines, None, base)
    if lines and M_B.match(lines[0]):
        bl = [[(al, t or '', M_B.match(x[1]).group(1)) if M_B.match(x[1] or '') else x[0], x[1]] for x in bl]
    elif lines and M_T.match(lines[0]):
        bl = [[(al,) + a[1:] if len(a) >= 2 else a, x] for a, x in bl]
    for a, x in bl:
        out.append(('blk', a, x))
    return out


def unit_keys(ctx, units_present):
    """Data keys for the unit the context names."""
    u = ctx.get('unit')
    if not u:
        return []
    if u[0] == 'art':
        keys = []
        for n in u[1]:
            keys.append(B.art_key(n))
        return keys
    out = []
    for n in u[1]:
        m = re.match(r'^(\d+)([а-я]?)$', n)
        suffix = '-%03d%s' % (int(m.group(1)), m.group(2))
        cands = [k for k in units_present if k.startswith('par-') and k.endswith(suffix)]
        main = [k for k in cands if not units_present[k].get('amender')]
        sec = (u[2] or '') if len(u) > 2 else ''
        if sec:
            want = 'допълнителн' if 'допълнителн' in sec else 'преходн' if 'преходн' in sec else 'заключителн'
            main = [k for k in main if want in units_present[k].get('sec', '')] or main
        if len(main) == 1:
            out.append(main[0])
        elif len(main) > 1:
            out.append(main[0])
    return out


def addr_of(ctx, model=None):
    """Block address from context (ал./т./буква), or () for the whole unit."""
    al = ctx.get('al')
    t = ctx.get('t')
    b = ctx.get('b')
    if not al and not t:
        return ()
    a = al[0] if al else ''
    if t:
        if not al and model and model.get('blocks') and not any(x[0][0] == '' for x in model['blocks'] if x[0]):
            # "т. 3" in an article with paragraphs, the parent context had no ал.: find the only match
            hits = [x[0][0] for x in model['blocks'] if len(x[0]) == 2 and x[0][1] == t[0]]
            if len(set(hits)) == 1:
                a = hits[0]
        if b:
            return (a, t[0], b[0])
        return (a, t[0])
    return (a,)


# глава тридесет и втора "а": the quotes round the letter would close the quoted new text too early
R_SEC_LETTER = re.compile(r'((?:^["„“]?|[Сс]ъздава(?:т)?\s+(?:се\s+)?(?:нов[аи]?\s+)?)(?:Глава|Раздел|Дял|Част|ЧАСТ|глава|раздел|дял|част)\s[^\n"„“”:.]{1,45}?)\s*["„“]([а-я])["“”]', re.M)


INNER = '\x01'
R_ANNEX = re.compile(r'^(?:§\s*\d+[а-я]?\.\s*|\d+\.\s*|[а-я]{1,2}\)\s*)?(?:(?:В|Във)\s+)?[Пп]риложени[ея]\w*\s+(?:№|⟦|към|[IVX])')
R_CREATE = re.compile(r'^[^\n]*[Сс]ъздава[^\n"„“”]*?чл\.\s*[^\n"„“”]*?(\d+(?:[а-я]\d{0,2})?)\s*:[ \t]*\n?["„“]', re.M)
R_ITEM = re.compile(r'(?:§\s*\d|\d+\.\s|[а-я]{1,2}\)\s|Преходн|Заключителн|Допълнителн|ПРЕХОДН|ЗАКЛЮЧИТЕЛН|ДОПЪЛНИТЕЛН)')


def inner_quotes(t):
    """In "създава се глава … с чл. 71а - 71ж: "…"" the quoted text runs to the end of чл. 71ж. Quotes inside it are
    marked, so that an odd one does not close the new text too early."""
    out, pos = [], 0
    for m in R_CREATE.finditer(t):
        if m.start() < pos:
            continue
        a = re.compile(r'^["„“]?Чл\.\s*' + m.group(1) + r'\.', re.M).search(t, m.end() - 1)
        nxt = re.compile(r'^§\s*\d+[а-я]?\.', re.M).search(t, m.end())
        if not a or nxt and nxt.start() < a.start():
            continue
        end = None
        for q in re.finditer(r'["“”][.;]?[ \t]*(?:\n|$)', t[a.end():]):
            e = a.end() + q.start()
            rest = t[a.end() + q.end():]
            if not rest.strip() or R_ITEM.match(rest):
                end = e
                break
        if end is None:
            continue
        out += [t[pos:m.end()], re.sub(r'["„“”]', INNER, t[m.end():end])]
        pos = end
    return ''.join(out) + t[pos:]

# "§ 5. В (§ 4 от) преходните и заключителните разпоредби на Закона за изменение и допълнение на …": not a § of the act itself
R_OTHER_ZID = re.compile(r'^(?:§\s*\d+[а-я]?|\d+)\.\s*(?:В\s+)?(?:(?:§|[Пп]араграфи?)\s*' + NUMLIST + r'\s+от\s+)?(?:(?:преходн|заключителн)\w+\s+'
                         r'(?:и\s+(?:преходн|заключителн)\w+\s+)?разпоредб[аи]\s+(?:на|към)\s+)?Закона\s+за\s+(?:изменение|допълнение)')


# "Държавна агенция "Електронно управление" и "агенцията"": one closing mark stands for both the inner and the outer quotes
R_AGENCY = re.compile(r'(?<=[\s(])"(?=\S)([^"\n]{0,60}[Аа]генция(?:та)?) "([^"\n]{2,40})"(?=(?:,|\s+и)\s+")')


# "След чл. 409 се създава допълнителна разпоредба с § 1": чл. 409 itself does not change
R_AFTER = re.compile(r'^(?:§\s*\d+[а-я]?\.|\d+[а-я]?\.)?\s*След\s+чл\.\s*' + NUM + r'\s+(?:се\s+създава(?:т)?|създава(?:т)?\s+се)\s+(?:допълнителн|преходн|заключителн|приложени)')


R_EVERY_LIST = re.compile(r'(?m)^(§\s*\d+[а-я]?\.\s*(?:Навсякъде\s+в\s+(?:закона|кодекса)|В\s+останалите\s+текстове\s+на\s+(?:закона|кодекса)))(\s+думите)?:[ \t]*\n((?:(?!§).+\n?)+)')


def every_list(m):
    """"Навсякъде в закона:⏎1. думите „А“ се заменят с „Б“;": every point is for the whole act."""
    def one(x):
        w = x[2]
        if w[:1] in '"„“' and m[2]:
            w = 'думите ' + w
        return f'{x[1]} Навсякъде в закона {w[:1].lower() + w[1:]}'
    return m[1] + ':\n' + re.sub(r'(?m)^(\d+[а-я]?\.)[ \t]+((?:["„“]|[Дд]умите|[Дд]умата|[Аа]бревиатур|[Сс]ъкращени|[Нн]аименовани).*)', one, m[3])


# в буква „а“ думите …: only that letter
R_IN_LETTER = re.compile(r'(?<!преди )(?<!преди\n)буква\s*(' + Q + r')\s*,?\s+(?:думите|думата|числото|числата|изразът|след\s+дум|накрая)')


def parse_instructions(excerpt):
    """Amending text -> list of ops. Each op: dict(k=kind, ctx=context, ...)."""
    excerpt = R_EVERY_LIST.sub(every_list, excerpt)
    excerpt = re.sub(r'(?<=[.\s])В\s+заглавието\s+и\s+навсякъде\s+в\s+(чл\.\s*\d+[а-я]?)\s+(?=дум)', r'Навсякъде в \1 ', excerpt)
    excerpt = re.sub(r'(?<=\s)(?:с|са)\s+(?=(?:заменя|заличава)т?\s)', 'се ', excerpt).replace('добвя', 'добавя')  # misprints in the gazette
    excerpt = R_AGENCY.sub(lambda m: '"' + m[1] + ' ' + INNER + m[2] + INNER + '"', excerpt)
    excerpt = re.sub(r'^([aeopcx])\)(?=\s)', lambda m: m[1].translate(B.LATIN) + ')', excerpt, flags=re.M)
    excerpt = re.sub(r',,(?=\(\d|(?:\d+[а-я]?|[а-я])[.)]\s)', '„', excerpt)
    excerpt = re.sub(r'(се\s+добавят?\s+)("[^\n]*?")(?=\s+и\s+се\s+поставя\s+запетая)', lambda m: m[0] if m[2].count('"') % 2 == 0 or 'се ' in m[2] else m[0] + '"', excerpt)
    excerpt = re.sub(r'(?m)(се\s+добавят?\s+)("[^\n]*"[а-я]")([;.])$', lambda m: m[0] if m[2].count('"') % 2 == 0 or 'се ' in m[2] else m[1] + m[2] + '"' + m[3], excerpt)
    excerpt = re.sub(r'(?m)(се\s+добавя[т]?\s+"[^"\n]*буква\s+"[а-я]")\.$', r'\1".', excerpt)  # one closing mark for the letter and the insertion
    excerpt = re.sub(r'(Чл\.\s*\d+[а-я])\.(\d{1,2})(?=\.?\s*[\s(])', r'\1\2', excerpt)
    masked, qs = protect(inner_quotes(R_SEC_LETTER.sub(r'\1 \2', excerpt)))
    qs = [q.replace(INNER, '"') for q in qs]
    masked = masked.replace(INNER, '"')
    items = split_items(masked)
    ops = []
    stack = {-1: {}, 0: {}, 1: {}, 2: {}, 3: {}}
    cur_par = None
    for level, s in split_and_in(items):
        if level == 0:
            mp = re.match(r'^§\s*(\d+[а-я]?)\.', s)
            cur_par = mp.group(1) if mp else None
        parent = stack.get(level - 1, {}) if level > 0 else {}
        annex = parent.get('annex') or bool(R_ANNEX.match(s) or R_OTHER_ZID.match(s) or R_AFTER.match(s))  # "В приложение № 1 към чл. 248": not a change of чл. 248
        own = {} if annex else refs(subject_part(s), qs)
        ctx = {'annex': True} if annex else merge_ctx(parent, own)
        stack[level] = ctx
        for lv in range(level + 1, 4):
            stack[lv] = ctx
        if annex:
            continue
        if re.search(r'се\s+правят\s+следните|се\s+изменя\s+и\s+допълва\s+така|:\s*$', s) and not re.search(QRX, s):
            for m in R_RENUM.finditer(s):  # "досегашната ал. 2 става ал. 6 и в нея:": the sub-items speak of the new number
                a, b = (expand(m.group(x)) if QO not in m.group(x) else letters(m.group(x), qs) for x in (2, 4))
                lvl = LVL_KEY.get(m.group(3))
                if len(a) == len(b):
                    ops.append({'k': 'renum', 'lvl': m.group(1), 'pairs': list(zip(a, b)), 'ctx': ctx, '_item': (len(ops), s[:40]), '_par': cur_par})
                    if lvl:
                        for lv in range(level, 4):
                            stack[lv] = {**{x: y for x, y in ctx.items() if x not in ('t', 'b')[('al', 't', 'b').index(lvl):]}, lvl: b}
            continue
        its = expand_targets(item_ops(s, qs, ctx), s, qs, parent, ctx)
        lt = R_IN_LETTER.search(s)
        if lt and len(re.findall(r'букв[аи]', s)) == 1:
            for o in its:
                if o['k'] in ('repl', 'ins', 'del', 'append') and not o['ctx'].get('b') and not o['ctx'].get('every') and (o['ctx'].get('t') or o['ctx'].get('al')):
                    o['ctx'] = dict(o['ctx'], b=letters(lt[1], qs))
        for o in its:
            o['_item'] = (len(ops), s[:40])
            o['_par'] = cur_par
        ops.extend(its)
    glob = {p for o in ops if o['k'] == 'repl' and o['ctx'].get('every') for p in o['pairs']}
    for o in ops:
        if o['k'] == 'repl' and not o['ctx'].get('every') and o['pairs'] and all(p in glob for p in o['pairs']):
            o['dup'] = True
    return ops


WORD_KINDS = ('repl', 'del', 'ins', 'append', 'prepend', 'trunc', 'unparsed')


def expand_targets(its, s, qs, parent, ctx):
    """"В чл. 41, ал. 3, чл. 75, ал. 2 и чл. 187, ал. 1, т. 1 и 3 думата ... се заменя": one op for each place."""
    sub = subject_part(s)
    pieces = [p for p in re.split(r'(?=чл\.\s*\d|§\s*\d)', sub) if re.match(r'(?:чл\.|§)\s*\d', p)]
    targets = [merge_ctx(parent, refs(p, qs)) for p in pieces] if len(pieces) > 1 else [ctx]
    out = []
    for op in its:
        c0 = op.get('ctx') or {}
        same = all(c0.get(x) == ctx.get(x) for x in ('unit', 'al', 't', 'b'))
        if op['k'] not in WORD_KINDS or not same:
            out.append(op)
            continue
        many = len(targets) > 1 or any(len(ctx.get(x) or []) > 1 for x in ('al', 't', 'b'))
        if not many:
            out.append(op)
            continue
        for tg in targets:
            for al in (tg.get('al') or [None]):
                for t in (tg.get('t') or [None]):
                    for b in (tg.get('b') or [None]):
                        c = {x: y for x, y in c0.items() if x not in ('unit', 'al', 't', 'b')}
                        if tg.get('unit'):
                            c['unit'] = tg['unit']
                        for key, v in (('al', al), ('t', t), ('b', b)):
                            if v is not None:
                                c[key] = [v]
                        out.append(dict(op, ctx=c))
    return out


# "глава двадесет и втора „Име“, раздел V „Име“ с чл. 191 - 193 се отменя": the names of the sections say nothing new
R_SEC_NAME = re.compile(r'((?:[Чч]аст|[Дд]ял|[Гг]лава|[Рр]аздел|[Пп]одраздел)\s+[^⟦⟧:;,.]{1,45}?)\s*' + Q +
                        r'(?=\s*(?:,|с\s+чл\.|със\s+чл\.|се\s+(?:отменя|създава)|(?:под)?раздел\s|глава\s))')


R_PLACE = re.compile(r'(?:^|[\s,;(])(?:в|във|на)\s+(?=изречени[ея]\s|ал\.\s*\d|т\.\s*\d|буква\s|основния\s+текст|текста\s+преди)')
R_SENTS = re.compile(r'изречени[ея]\s+((?:' + '|'.join(k for k in ORD) + r')(?:\s*(?:,|и)\s*(?:' + '|'.join(k for k in ORD) + r'))+)')
WORD_ORDER = {'del': 0, 'repl': 1, 'trunc': 1}


def place_words(ops, s, qs, ctx):
    """"В ал. 1, изречение първо след „А“ се добавя „Б“, а в изречение второ накрая се добавя „В“": each change of words
    belongs to the place named last before it. Words that go away are the old ones, so they go before the new ones come."""
    ws = [o for o in ops if o['k'] in ('repl', 'del', 'ins', 'append', 'prepend', 'trunc')]
    now, at = None, 0
    for o in sorted(ws, key=lambda o: o['_pos']):
        if at:  # the first change is where the item says
            ms = [m.end() for m in R_PLACE.finditer(s, at, o['_pos'])]
            if ms:
                own = refs(s[ms[0]:o['_pos']], qs)
                if own:
                    now = merge_ctx(now or ctx, own)
        if now is not None and not o['ctx'].get('cap'):
            o['ctx'] = dict(now, **({'every': True} if ctx.get('every') else {}))
        seg = s[at:o['_pos']]
        m = None
        for m in R_SENTS.finditer(seg):
            pass
        o.pop('_sents', None)
        if m:
            o['_sents'] = [ORD[x] for x in re.findall(r'\w+', m.group(1)) if x in ORD]
        at = o['_pos'] + 1
    for o in list(ws):
        sn = o.pop('_sents', None)
        if sn and len(sn) > 1:
            i = ops.index(o)
            ops[i:i + 1] = [dict(o, ctx=dict(o['ctx'], sent=n)) for n in sn]
    idx = [i for i, o in enumerate(ops) if o['k'] in WORD_KINDS and o['k'] != 'unparsed']
    for i, o in zip(idx, sorted((ops[i] for i in idx), key=lambda o: WORD_ORDER.get(o['k'], 2))):
        ops[i] = o


def item_ops(s, qs, ctx):
    ops, used = [], []
    if not re.search(r'[Сс]ъздава(?:т)?\s+се|[Нн]аименованието', s[:s.find(QO)] if QO in s else ''):
        s = R_SEC_NAME.sub(r'\1', s)
    s = re.sub(r'\bпреди(?=\s+(?:думите|думата)\s+' + Q + r'\s+се\s+(?:добавя|поставя))', 'пред', s)

    def take(m, op):
        used.append((m.start(), m.end()))
        op['ctx'] = op.get('ctx', ctx)
        op['_pos'] = m.start()
        ops.append(op)

    def free(m):
        return not any(a < m.end() and m.start() < b for a, b in used)

    def found(rx):
        """Matches that do not touch what is already read; after a clash the search goes on from the next character."""
        at = 0
        while True:
            m = rx.search(s, at)
            if not m:
                return
            if free(m):
                yield m
                at = max(m.end(), at + 1)
            else:
                at = m.start() + 1

    sub0 = subject_part(s)
    own0 = refs(sub0, qs)
    every = bool(R_EVERY.search(s)) or bool(re.search(r'[Нн]авсякъде\s', s) and not any(own0.get(x) for x in ('art', 'par', 'al', 't', 'b'))
                                          and not any(ctx.get(x) for x in ('unit', 'al', 't', 'b')))  # not "а) навсякъде …" under "в чл. 308"
    if every:
        ctx = dict(ctx)
        ctx['every'] = True
    sub = subject_part(s)
    own = refs(sub, qs)
    for m in R_TEXT_AL1.finditer(s):
        take(m, {'k': 'text_al1', 'n': m.group(1)})
    for m in R_RENUM.finditer(s):
        a = expand(m.group(2)) if not m.group(2).startswith(QO) else letters(m.group(2), qs)
        b = expand(m.group(4)) if not m.group(4).startswith(QO) else letters(m.group(4), qs)
        lvl = m.group(1)
        if len(a) == len(b):
            take(m, {'k': 'renum', 'lvl': lvl, 'pairs': list(zip(a, b))})
    for m in R_CAP_REW.finditer(s):
        if free(m):
            c = dict(ctx)
            c['cap'] = True
            take(m, {'k': 'cap_rew', 'z': qv(qs, m.group(1)), 'ctx': c})
    for m in R_CAP_NEW.finditer(s):
        if free(m):
            take(m, {'k': 'cap_new', 'z': qv(qs, m.group(1))})
    for m in found(R_TRUNC):
        if free(m):
            take(m, {'k': 'trunc', 'a': qv(qs, m.group(1)), 'p': m.group(2) or 'точка'})
    for m in R_SENT_REW.finditer(s):
        if free(m):
            c = dict(ctx)
            c['sent'] = ORD.get(m.group(1), 0)
            take(m, {'k': 'sent_rew', 'z': qv(qs, m.group(3)), 'ctx': c})
    for m in R_SENT_ADD.finditer(s):
        if free(m):
            zs = [qs[int(n)] for n in re.findall(QRX, m.group(3))]
            take(m, {'k': 'sent_add', 'n': ORD.get(m.group(1), 0), 'z': ' '.join(zs)})
    for m in R_SENT_ADD2.finditer(s):
        if free(m):
            take(m, {'k': 'sent_add', 'n': -1, 'z': qv(qs, m.group(1))})
    for m in R_SENT_DEL.finditer(s):
        if free(m) and not re.search(QRX, s[m.start():m.end()]):
            ns = [ORD.get(x, 0) for x in re.findall(r'първо|второ|трето|четвърто|пето|шесто|седмо|последно', m.group(0))]
            take(m, {'k': 'sent_del', 'ns': ns})
    for m in R_COMMA_OF.finditer(s):
        if free(m):
            x = qv(qs, m.group(1) or m.group(2))
            take(m, {'k': 'repl', 'pairs': [(f'{x},', x if not m.group(3) else f'{x} {qv(qs, m.group(3))}')]})
    for m in R_CONJ_OF.finditer(s):
        if free(m):
            c, x = qv(qs, m.group(1)), qv(qs, m.group(2))
            take(m, {'k': 'repl', 'pairs': [(f'{x} {c}', x if m.group(3) else f'{x} {qv(qs, m.group(4))}' if m.group(4) else f'{x},')]})
    for m in R_INS_COMMAS.finditer(s):
        if free(m) and (m.group(4) or m.group(2) != 'запетая'):
            z = qv(qs, m.group(3)).strip(' ,')
            take(m, {'k': 'ins', 'where': 'след', 'a': qv(qs, m.group(1)), 'p': None, 'raw': True,
                     'z': (', ' if m.group(2) == 'запетая' else '/') + z + (',' if m.group(4) else '')})
    for m in R_CONJ.finditer(s):  # след думите „А“ съюзът „и“ се заменя със запетая
        if free(m):
            x, y = qv(qs, m.group(1)), qv(qs, m.group(2))
            take(m, {'k': 'repl', 'pairs': [(f'{x} {y}', f'{x},')]})
    for m in found(R_DEL_COMMA):  # след „А“ запетаята и думите „Б“ се заличават
        if free(m):
            x, y = qv(qs, m.group(1)), qv(qs, m.group(3))
            take(m, {'k': 'repl', 'pairs': [(f'{x}, {y}' if m.group('zap') else f'{x} {y}', x)]})
    for m in found(R_REPL_COMMA):  # съюзът „и“ се заменя със запетая
        take(m, {'k': 'repl', 'pairs': [(qv(qs, m.group(1)), ',')]})
    for m in found(R_REPL_PAIRS):
        if free(m):
            xs = [qs[int(n)] for n in re.findall(QRX, m.group(1))]
            ys = [qs[int(n)] for n in re.findall(QRX, m.group(3))]
            t = R_COMMA_TOO.match(s, m.end())
            if t:
                used.append((t.start(), t.end()))
                ys[-1] = ', ' + ys[-1].lstrip(' ,') if t.group(1) == 'пред' else ys[-1].rstrip(' ,') + ','
            comma = m.group(2) or ''
            if len(ys) == 1:
                ys = ys * len(xs)
            if len(xs) == len(ys):
                take(m, {'k': 'repl', 'pairs': list(zip(xs, ys)), **({'comma': 'both' if 'пред и' in re.sub(r'\s+', ' ', comma) else 'pre' if 'пред' in comma else 'post'} if comma else {})})
    for m in found(R_INS):
        if free(m):
            z = qv(qs, m.group(4))
            t = R_TAIL_PUNCT.match(s, m.end())
            if t:
                used.append((t.start(), t.end()))
                z = z.rstrip(' ,;.') + {'запетая': ',', 'точка': '.'}.get(t.group(1), ';')
            take(m, {'k': 'ins', 'where': m.group(1), 'a': qv(qs, m.group(2)), 'p': m.group(3), 'z': z})
    for m in R_INS_PUNCT.finditer(s):
        if free(m):
            p = {'запетая': ',', 'точка': '.', 'точка и запетая': ';', 'тире': ' -'}[re.sub(r'\s+', ' ', m.group(2))]
            take(m, {'k': 'ins', 'where': 'след', 'a': qv(qs, m.group(1)), 'p': None, 'z': p, 'raw': True})
    for m in found(R_APPEND):
        if free(m):
            take(m, {'k': 'append', 'p': re.sub(r'\s+', ' ', m.group(1) or ''), 'z': qv(qs, m.group(2))})
    for m in R_PREPEND.finditer(s):
        if free(m):
            take(m, {'k': 'prepend', 'z': qv(qs, m.group(1))})
    for m in found(R_DEL):
        if free(m):
            xs = [qs[int(n)] for n in re.findall(QRX, m.group(0))]
            op = {'k': 'del', 'xs': xs}
            before, inside = s[:m.start()], m.group(0)
            if re.search(r'пред\s+и\s+след', inside):
                op['comma'] = 'both'
            elif re.search(r'запетаята\s+(?:и\s+)?$', before) or re.search(r'запета(?:ята|я)\s+пред', inside):
                op['comma'] = 'pre'
            elif re.search(r'запета(?:ята|я)\s+след', inside):
                op['comma'] = 'post'
            take(m, op)
    for m in R_REW.finditer(s):
        if free(m):
            texts = [qs[int(n)] for n in re.findall(QRX, m.group(1))]
            c = merge_ctx(ctx, own) if own else ctx
            if own.get('cap') or re.search(r'[Зз]аглавието', s[:m.start()]):
                take(m, {'k': 'cap_rew', 'z': texts[0], 'ctx': dict(c, cap=True)})
                continue
            if own.get('intro'):
                take(m, {'k': 'intro_rew', 'z': texts[0], 'ctx': c})
                continue
            if re.search(r'[Нн]аименованието|[Гг]лава|[Рр]аздел|[Дд]ял|[Чч]аст\b', s[:m.start()]) and not own.get('art'):
                take(m, {'k': 'skip'})
                continue
            us = quoted_units(texts, c)
            if not us:
                take(m, {'k': 'unparsed', 'ctx': c})
                continue
            take(m, {'k': 'rew', 'units': us, 'ctx': c})
    for m in R_NEW.finditer(s):
        if free(m):
            obj = m.group(1)
            texts = [qs[int(n)] for n in re.findall(QRX, m.group(2))]
            if re.search(r'изречени', obj):
                continue
            if re.search(r'[Гг]лава|[Рр]аздел|[Дд]ял|[Чч]аст\b|[Пп]одраздел', obj) and not any(M_ART.match(l) for t in texts for l in t.split('\n')):
                # „създава се раздел VII „Име“ с чл. 143ю - 143я4: „…““: the articles are in the next quotes
                m2 = re.compile(r'\s*,?\s*(?:с|със|и|включващ[аи]?)\s+чл\.[^⟦:]{0,120}:\s*((?:' + Q + r'\s*)+)').match(s, m.end())
                us = quoted_units([qs[int(n)] for n in re.findall(QRX, m2.group(1))], {}) if m2 else []
                if us and all(x[0] == 'art' for x in us):
                    used.append((m.end(), m2.end()))
                    take(m, {'k': 'new', 'units': us, 'ctx': ctx})
                    continue
                take(m, {'k': 'skip'})
                continue
            if re.search(r'букв[аи]\s*$', obj):  # създава се буква „н“: „н) …“ – the first quotes hold only the letters
                m2 = re.compile(r'(?:\s*(?:,|и|-)\s*' + Q + r')*\s*:\s*((?:' + Q + r'\s*)+)').match(s, m.end())
                texts = [qs[int(n)] for n in re.findall(QRX, m2.group(1))] if m2 else []
                if not texts or not M_B.match(texts[0]):
                    take(m, {'k': 'unparsed'})
                    continue
                used.append((m.end(), m2.end()))
            elif not re.search(r'ал\.|алине|т\.|точк|букв|чл\.|член|§|параграф|текст|заглав|наимен|приложен|раздел|глава|дял|част', obj, re.I) \
                    and not any(x.match(t) for t in texts for x in (M_ART, M_PAR, M_AL, M_T, M_B)):
                # „преди думите … се добавя …“, „точката … се заменя … и се добавя …“: words, not a new provision
                take(m, {'k': 'unparsed'})
                continue
            c = merge_ctx(ctx, refs(obj, qs)) if not re.search(r'чл\.|§', obj) else ctx
            if re.search(r'^\s*(ал\.|алинеи|алинея)', obj):
                c = dict(c)
                c.pop('al', None)
                c.pop('t', None)
            us = quoted_units(texts, c)
            if not us:
                take(m, {'k': 'unparsed', 'ctx': c})
                continue
            take(m, {'k': 'new', 'units': us, 'ctx': c})
    for m in R_REP.finditer(s):
        if free(m):
            subj = s[:m.start()] if not s[m.start():].startswith(('Отменя', 'отменя')) else s[m.end():]
            subj = re.sub(r'^\s*§\s*\d+[а-я]?\.\s*', '', subj)  # the number in the amending act: not a § that is repealed
            subj = re.sub(r'\((?:обн|ДВ)[^()]*(?:\([^()]*\)[^()]*)*\)', ' ', subj)
            r = refs(subj, qs)
            if r.get('art') and re.search(r'[Гг]лава|[Рр]аздел', subj):  # "с чл. 100 - 106 и чл. 108 - 111"
                r['art'] = [n for x in re.findall(r'чл\.\s*(' + NUMLIST + ')', subj) for n in expand(x)]
            c = merge_ctx(ctx, r)
            if not r and re.search(r'[Гг]лава|[Рр]аздел', subj):
                take(m, {'k': 'skip'})
                continue
            take(m, {'k': 'rep', 'ctx': c, 'own': r, **({'old': True} if re.search(r'осегашн', subj) else {})})
    # "досегашната ал. 4 става ал. 5 и в нея ...": the rest of the item is about the new number
    for m in R_RENUM.finditer(s):
        lvl = LVL_KEY.get(m.group(3))
        if lvl and re.match(r'\s*,?\s*(?:и\s+)?в\s+(?:нея|него|тях)\b', s[m.end():]):
            b = expand(m.group(4)) if not m.group(4).startswith(QO) else letters(m.group(4), qs)
            for op in ops:
                if op.get('_pos', -1) > m.start() and op['k'] != 'renum':
                    op['ctx'] = dict(op['ctx'], **{lvl: b})
    place_words(ops, s, qs, ctx)
    if 'навсякъде' in s:
        for o in ops:
            if o['k'] == 'ins':
                o['all'] = True
    # anything that looks like an instruction but was not understood
    rest = s
    for a, b in sorted(used, reverse=True):
        rest = rest[:a] + ' ' * (b - a) + rest[b:]
    if R_VERB.search(rest) and not re.search(r'се\s+правят\s+следните', rest):
        c = merge_ctx(ctx, own) if own else ctx
        ops.append({'k': 'unparsed', 'ctx': c, 't': s[:200], 'qs': [qs[int(n)] for n in re.findall(QRX, rest)]})
    elif any(len(qs[int(n)]) > 3 for n in re.findall(QRX, rest)) and not any(o['k'] == 'skip' for o in ops):
        # a quotation that no instruction has used: going forwards nothing else would show that the text is not certain
        ops.append({'k': 'unparsed', 'soft': 1, 'ctx': merge_ctx(ctx, own) if own else ctx, 't': s[:200], 'qs': []})
    return ops


# ---------------------------------------------------------------- applying ops
SENT_SPLIT = re.compile(r'(?<=[.!?])\s+(?=["(]?[А-ЯA-Z])')


def split_marker(text):
    for rx in (M_AL, M_T, M_B):
        m = rx.match(text)
        if m:
            return text[:m.end()], text[m.end():]
    return '', text


def sentences(body):
    return SENT_SPLIT.split(body) if body else []


def tidy(t):
    t = re.sub(r'[ \t]+', ' ', t)
    t = re.sub(r' ([,.;:])', r'\1', t)
    t = re.sub(r',,', ',', t)
    t = re.sub(r';;', ';', t)
    t = re.sub(r'\b(евро|лева)\.,', r'\1,', t)
    t = re.sub(r'\b(чл\. \d+[а-я]?) (?=\d+[а-я]?, \d)', r'\1, ', t)
    t = re.sub(r'"\.,', '",', t)
    t = re.sub(r'\b(лв|г|ч|мин|т|ал|чл)\.\.(?!\.)', r'\1.', t)
    t = re.sub(r',\s*([;.])(?!\.)', r'\1', t)
    return t.strip()


class Fail(Exception):
    pass


AL = '0-9A-Za-zА-Яа-яЁёЍѝ'


def wb(x):
    """x as a whole word or number: "7" must not match inside "327"."""
    return re.compile((r'(?<![' + AL + '])' if x[:1].isalnum() else '') + re.escape(x) +
                      (r'(?![' + AL + '])' if x[-1:].isalnum() else ''))


def scope_blocks(u, addr, ctx):
    if not addr:
        return list(range(len(u['blocks'])))
    idx = subtree(u, addr)
    if not idx and len(addr) == 1 and addr[0] == '1' and all(a[0] == '' for a, _ in u['blocks']):
        idx = list(range(len(u['blocks'])))
    if ctx.get('intro') or ctx.get('sent'):
        idx = [i for i in idx if u['blocks'][i][0] == (addr if addr else u['blocks'][i][0])][:1] or idx[:1]
    return idx


def text_op(u, op, fwd):
    """Word-level ops on the blocks in scope. Raises Fail when the text cannot be found."""
    ctx = op['ctx']
    if ctx.get('cap'):
        more = ctx.get('intro') or ctx.get('al') or ctx.get('t')
        if u['cap'] is not None:
            try:
                u['cap'] = word_op(u['cap'], op, fwd, None)
            except Fail:
                if not more:
                    raise
        if not more:
            return
        ctx = {kk: vv for kk, vv in ctx.items() if kk != 'cap'}
        op = dict(op, ctx=ctx)
    addr = addr_of(ctx, u)
    idx = scope_blocks(u, addr, ctx)
    if not idx:
        raise Fail('no block')
    if op['k'] in ('append', 'prepend', 'trunc') or ctx.get('sent'):
        # the last block of the scope that has no sub-blocks... "накрая" means the end of the addressed text
        tgt = [idx[0]] if (ctx.get('sent') or ctx.get('intro') or len(idx) == 1) else [idx[0]]
        if op['k'] == 'append' and not ctx.get('intro') and len(idx) > 1 and not ctx.get('sent'):
            tgt = [idx[-1]] if len(u['blocks'][idx[0]][0]) >= len(u['blocks'][idx[-1]][0]) else [idx[0]]
        idx = tgt
    unknown = any(u['blocks'][i][1] is None for i in idx)
    hit = False
    for i in idx:
        t = u['blocks'][i][1]
        if t is None:
            continue
        try:
            nt = word_op(t, op, fwd, ctx.get('sent'))
        except Fail:
            continue
        if nt is None:  # cannot be undone: the block becomes unknown
            u['blocks'][i][1] = None
            hit = True
            continue
        if nt != t or op['k'] == 'append' or op['k'] == 'repl' and already(t, op, fwd):
            u['blocks'][i][1] = nt
            hit = True
    if not hit and not unknown:
        raise Fail(op['k'])


LOOK = {'а': 'a', 'е': 'e', 'о': 'o', 'с': 'c', 'р': 'p', 'х': 'x', 'у': 'y', 'А': 'A', 'В': 'B', 'Е': 'E', 'К': 'K', 'М': 'M', 'Н': 'H',
        'О': 'O', 'Р': 'P', 'С': 'C', 'Т': 'T', 'Х': 'X', 'І': 'I'}
LOOK.update({b: a for a, b in list(LOOK.items())})


def near(x, body):
    """The words x as they stand in the text when only commas, points, dashes, quotes, the spaces inside numbers or Latin
    look-alike letters differ -> that piece of the text, or None when it is not there exactly once."""
    x1 = re.sub(r'(?<=\d) (?=\d{3}(?!\d))', '', x.strip())
    toks = [(m.group(), m.start(), m.end()) for m in re.finditer(r'\d+|[^\W\d_]+|[№§%]', x1)]
    if len(x1) < 4 or not toks:
        return None
    rx, end = '', None
    for i, (t, a, b) in enumerate(toks):
        if t in ('лв', 'лева') and i + 1 < len(toks) and toks[i + 1][0] == 'до':
            end = b
            continue
        if end is not None:
            rx += r'(?:\s*(?:лв\.?|лева))?' if t == 'до' and rx[-1:] == ')' else ''
            rx += '' if a == end else r'[\s,.;:\-–—"„“”()/]{1,6}'
        if t.isdigit():
            h = len(t) % 3 or 3
            rx += '(?:' + r'\s?'.join([t[:h]] + [t[j:j + 3] for j in range(h, len(t), 3)]) + ')'
        else:
            rx += ''.join('[' + c + LOOK[c] + ']' if c in LOOK else re.escape(c) for c in t)
        end = b
    ms = list(re.finditer('(?<![' + AL + '])' + rx + '(?![' + AL + '])', body))
    return ms[0].group() if len({m.group() for m in ms}) == 1 else None


def flip(x):
    """The same words with the first letter small or capital."""
    c = x[:1]
    return (c.upper() if c.islower() else c.lower()) + x[1:] if c.isalpha() and x[1:2].islower() else None


def swap_words(body, x, y, alone, every=False):
    """x -> y in the text; also where x begins a sentence with a capital letter. None when x is not there."""
    if every and x in y and y in body:  # the new name is already here: not twice
        out = swap_words(body.replace(y, '\0'), x, y, alone)
        return (out or body.replace(y, '\0')).replace('\0', y)
    hits = len(wb(x).findall(body))
    if alone and x in ('и', 'или', 'както и', 'а', 'на', 'в', 'с', 'от', 'за') and hits > 1:
        return None  # which of them is not certain

    def put(yy):
        def f(m):
            z, rest = yy, body[m.end():]
            if x.endswith('.') and not z.endswith('.') and (not rest.strip() or re.match(r'\s+[(„"]?[А-Я]', rest)):
                z += '.'  # "100 лв." at the end of a sentence
            elif z.endswith('.') and rest[:1] == '.':
                z = z[:-1]
            return z
        return f
    fx = flip(x)
    if not hits and fx and x[:1].islower() and not re.search(r'(^|[.!?]\s+)' + wb(fx).pattern, body):  # "комисията" is already "Комисията"
        return body if len(y) > 3 and wb(y).search(body) else (near(x, body) and body.replace(near(x, body), y)) or None
    if not hits and not (fx and wb(fx).search(body)):
        v = near(x, body) or (fx and near(fx, body))
        if not v:
            return body if len(y) > 3 and wb(y).search(body) else None  # already so: changed by another law before
        if x[-1:] in ',.;' and v[-1:] != x[-1:] and y[-1:] == x[-1:]:
            y = y[:-1]
        if v[:1] != x[:1] and v[:1].isupper() and x[:1].islower():
            y = flip(y) or y
        return re.sub(r'\.\.(?!\.)', '.', body.replace(v, y))
    out = wb(x).sub(put(y), body) if hits else body
    if fx and x[:1].islower():
        rx = re.compile(r'(^|[.!?]\s+)' + wb(fx).pattern)
        body2 = out
        fy = flip(y) if y[:1].islower() else y
        if fy is not None and rx.search(body2):
            out = rx.sub(lambda m: m.group(1) + fy, body2)
            hits += 1
    elif fx and not hits and wb(fx).search(body):
        out, hits = wb(fx).sub(lambda _m: flip(y) or y, body), 1
    return out if hits else None


def already(t, op, fwd):
    """The new words are there and the old ones are not: a change for the whole act in the same law has done it."""
    return fwd and op.get('dup') and all(len(y.split()) > 1 and y in t and not wb(x).search(t) and not near(x, t) for x, y in op['pairs'])


def word_op(t, op, fwd, sent):
    mk, body = split_marker(t)
    if sent:
        ss = sentences(body)
        n = sent if sent > 0 else len(ss)
        if not 1 <= n <= len(ss):  # not "somewhere in the paragraph"
            raise Fail('sent')
        if op['k'] in ('repl', 'del', 'ins', 'append', 'prepend', 'trunc'):
            ss[n - 1] = word_op(ss[n - 1], op, fwd, None)
            if ss[n - 1] is None:
                return None
            return mk + ' '.join(x for x in ss if x)
    k = op['k']
    if fwd and body.strip() == '(отм.)':
        return t
    if k == 'repl':
        if fwd and op.get('comma'):
            for x, _ in op['pairs']:
                v = x if x in body else near(x, body)
                if v and op['comma'] in ('pre', 'both'):
                    body = re.sub(r',\s*(?=' + re.escape(v) + ')', ' ', body)
                if v and op['comma'] in ('post', 'both'):
                    body = re.sub('(' + re.escape(v) + r')\s*,', r'\1', body)
        pairs = op['pairs'] if fwd else [(b, a) for a, b in op['pairs']]
        if already(body, op, fwd):
            return t
        if len(pairs) == 1 or len({x for x, _ in pairs}) < len(pairs):
            out = body
            for x, y in (pairs if fwd else list(reversed(pairs))):
                out = swap_words(out, x, y, len(pairs) == 1, fwd and bool(op.get('ctx', {}).get('every') or op.get('every')))
                if out is None:
                    raise Fail('repl')
                if not fwd and re.match(r'^(и|или)\s', x):
                    out = re.sub(r',\s+(' + re.escape(x) + ')', r' \1', out)
            return mk + out
        # several texts in one item ("„А“ се заменя с „Б“, а „Б“ се заменя с „В“"): at once, not one after another
        if fwd:
            pairs = [(x if wb(x).search(body) else near(x, body) or x, y) for x, y in pairs]
        for x, _ in pairs:
            if not wb(x).search(body):
                if fwd:  # one after another: the first letter may be a capital, or the second text comes from the first
                    out = body
                    for x2, y2 in op['pairs']:
                        out = swap_words(out, x2, y2, False)
                        if out is None:
                            raise Fail('repl')
                    return mk + out
                raise Fail('repl')
        order = sorted(range(len(pairs)), key=lambda j: -len(pairs[j][0]))
        rx = re.compile('|'.join('(' + wb(pairs[j][0]).pattern + ')' for j in order))
        out = rx.sub(lambda m: pairs[order[m.lastindex - 1]][1], body)
        if not fwd:
            for x, _ in pairs:
                if re.match(r'^(и|или)\s', x):
                    out = re.sub(r',\s+(' + re.escape(x) + ')', r' \1', out)
        return mk + out
    if k == 'del':
        if not fwd:
            return None
        out = body
        for x in op['xs']:
            rx = wb(x)
            n = len(rx.findall(out))
            if not n and flip(x) and wb(flip(x)).search(out):
                rx, n = wb(flip(x)), 1
            if not n and near(x, out):
                rx, n = re.compile(re.escape(near(x, out))), 1
            if not n or n > 1 and x in ('и', 'или', 'както и', 'а'):
                raise Fail('del')
            if op.get('comma') in ('pre', 'both'):
                out = re.sub(r',\s*(?=' + rx.pattern.replace('(?<!', '(?<!') + ')', ' ', out)
            if op.get('comma') in ('post', 'both'):
                out = re.sub('(' + rx.pattern + r')\s*,', r'\1', out)
            out = rx.sub(' ', out)
        out = tidy(out)
        if body[:1].isupper() and out[:1].islower():
            out = out[:1].upper() + out[1:]
        return mk + out
    if k == 'ins':
        a, z = op['a'], op['z']
        if a not in body and flip(a) and wb(flip(a)).search(body):
            a = flip(a)
        if fwd and a not in body and near(a, body):
            a = near(a, body)
        sep = {'запетая': ',', 'точка': '.', 'тире': ' -'}.get(op.get('p') or '', '')
        glue = (sep + ' ' + z) if not op.get('raw') else z
        glue = re.sub(r'^ ([,.;:])', r'\1', glue) if not z[:1] in ',.;:' else (sep + z)
        if op['where'] == 'след':
            new = a + (glue if glue[:1] in ',.;:' or op.get('raw') else ' ' + glue.lstrip())
        else:
            new = z + ' ' + a
        if fwd:
            if not wb(a).search(body):
                raise Fail('ins')
            hit = wb(a).search(body)
            if op['where'] == 'след' and body[hit.end():hit.end() + 1] == '"' and '"' not in a and body[:hit.end()].count('"') % 2 \
                    and z.count('"') % 2 == 0 and not op.get('raw'):  # the last word of a name in quotes
                a, new = a + '"', new.replace(a, a + '"', 1)
            out = wb(a).sub(lambda _m: new, body, count=0 if op.get('all') else 1)
            if new[-1:] in ',;' and op['where'] == 'след':  # the comma may already be there
                j = out.index(new) + len(new)
                out = out[:j] + re.sub(r'^\s*[,;]', '', out[j:])
            return mk + tidy(out)
        if new in body or tidy(new) in body:
            return mk + tidy(body.replace(new if new in body else tidy(new), a, 1))
        if op['where'] == 'след' and not op.get('raw'):
            m = re.search(re.escape(a) + r'[,;]?\s*' + re.escape(z.strip()), body)
            if m:
                return mk + tidy(body[:m.start()] + a + body[m.end():])
        raise Fail('ins')
    if k == 'prepend':
        z = op['z'].strip()
        if fwd:
            b = body.lstrip()
            low = b[:1].lower() + b[1:] if b[:1].isupper() and b[1:2].islower() else b
            return mk + tidy(z + ' ' + low)
        if not body.startswith(z):
            raise Fail('prepend')
        b = body[len(z):].lstrip(' ,')
        return mk + b[:1].upper() + b[1:]
    if k == 'append':
        z = op['z']
        sep = {'запетая': ',', 'точка': '.', 'точка и запетая': ';', 'тире': ' -', '': ''}.get(op['p'], '')
        b = body.rstrip()
        if fwd:
            p = b[-1] if b and b[-1] in '.;:,' else ''
            core = b[:-1] if p else b
            if len(z.split()) > 1 and core.endswith(' ' + z.rstrip('.;:')):  # the change for the whole act has already added it
                return t
            if z[-1:] in '.;:' and sep:
                return mk + core + sep + ' ' + z
            if z[:1] in ',.;:':
                return mk + core + z + ('' if z[-1:] in '.;:' else p)
            return mk + core + sep + ' ' + z + ('' if z[-1:] in '.;:' else p)
        # backwards
        zz = z.rstrip('.;:') if z[-1:] in '.;:' else z
        p = b[-1] if b and b[-1] in '.;:,' else ''
        core = b[:-1] if p else b
        if z[-1:] in '.;:' and sep:
            if not b.endswith(z):
                raise Fail('append')
            return None  # the old final punctuation is not known
        if not core.endswith(zz):
            raise Fail('append')
        core = core[:-len(zz)].rstrip()
        if z[:1] not in ',.;:' and sep and core.endswith(sep):
            core = core[:-len(sep)]
        elif core.endswith(',') and z[:1] not in ',':
            core = core[:-1]
        return mk + core + p
    if k == 'trunc':
        if not fwd:
            return None
        a = op['a'] if op['a'] in body else near(op['a'], body)
        if not a:
            raise Fail('trunc')
        p = {'точка': '.', 'запетая': ',', 'точка и запетая': ';'}.get(op['p'], '.')
        w = wb(a).search(body)
        if not w:
            raise Fail('trunc')
        return mk + body[:w.end()] + p
    raise Fail(k)


def sent_op(u, op, fwd):
    ctx = op['ctx']
    addr = addr_of(ctx, u)
    idx = scope_blocks(u, addr, dict(ctx, sent=1))
    if not idx:
        raise Fail('no block')
    i = idx[0]
    t = u['blocks'][i][1]
    if t is None:
        return
    mk, body = split_marker(t)
    ss = sentences(body)
    k = op['k']
    if k == 'sent_add':
        z = op['z']
        if fwd:
            n = op['n'] if op['n'] > 0 else len(ss) + 1
            ss.insert(min(n - 1, len(ss)), z)
            u['blocks'][i][1] = mk + ' '.join(ss)
        else:
            if z not in body:
                raise Fail('sent_add')
            u['blocks'][i][1] = mk + tidy(body.replace(z, ' ', 1))
        return
    if not fwd:
        u['blocks'][i][1] = None
        return
    if k == 'sent_rew':
        n = ctx.get('sent') or 0
        n = n if n > 0 else len(ss)
        if not 1 <= n <= len(ss):
            raise Fail('sent_rew')
        ss[n - 1] = op['z']
    elif k == 'sent_del':
        for n in sorted((n if n > 0 else len(ss) for n in op['ns']), reverse=True):
            if not 1 <= n <= len(ss):
                raise Fail('sent_del')
            ss.pop(n - 1)
    u['blocks'][i][1] = mk + ' '.join(ss)


def list_punct(u, addr, fwd):
    """A point added at the end of a list: the point before it now ends with ";" instead of "."."""
    if len(addr) < 2:
        return
    par = addr[:-1]
    sib = [i for i, (a, _) in enumerate(u['blocks']) if len(a) == len(addr) and a[:-1] == par]
    me = next((i for i in sib if u['blocks'][i][0] == addr), None)
    if me is None or sib[-1] != me or len(sib) < 2:
        return
    prev = sib[-2]
    pt, mt = u['blocks'][prev][1], u['blocks'][me][1]
    if pt is None or mt is None or not mt.rstrip().endswith('.'):
        return
    if fwd and pt.rstrip().endswith('.'):
        u['blocks'][prev][1] = pt.rstrip()[:-1] + ';'
    elif not fwd and pt.rstrip().endswith(';'):
        u['blocks'][prev][1] = pt.rstrip()[:-1] + '.'


def block_op(u, op, fwd):
    """Ops that create, rewrite, repeal or renumber whole blocks of one unit."""
    k = op['k']
    ctx = op['ctx']
    if k in ('rew', 'new'):
        blks = [x for x in op['units'] if x[0] == 'blk']
        done = []
        for _, addr, text in blks:
            if any(addr[:len(d)] == d for d in done):
                continue  # a sub-block of a block already handled
            if fwd:
                if k == 'rew' and len(addr) == 1 and not subtree(u, addr) and addr == ('1',) and u['blocks'] and \
                        all(a[0] == '' for a, _ in u['blocks']):
                    u['blocks'] = []
                if text and marker(addr) and not split_marker(text)[0]:
                    text = marker(addr) + ' ' + text
                if k == 'rew' and re.search(r'[а-яa-z:]\s*$', text or '') and len(subtree(u, addr)) > 1 and \
                        not any(a != addr and a[:len(addr)] == addr for _, a, _t in blks) and '\n' not in text.strip():
                    i0 = [i for i, (a, _) in enumerate(u['blocks']) if a == addr]
                    if i0:  # "2. … които са": the letters under it stay
                        u['blocks'][i0[0]][1] = text
                        continue
                if k == 'rew':
                    set_subtree(u, addr, [[addr, text]])
                else:
                    insert_block(u, addr, text)
                    list_punct(u, addr, True)
            else:
                if k == 'new':
                    idx = subtree(u, addr)
                    if not idx:
                        raise Fail('new')
                    list_punct(u, addr, False)
                    u['blocks'] = [b for i, b in enumerate(u['blocks']) if i not in set(idx)]
                    done.append(addr)
                else:
                    set_subtree(u, addr, [[addr, None]])
                    done.append(addr)
        # sub-blocks given together with their parent: "(2) ...:\n1. ...\n2. ..." -> keep the order
        if fwd and len(blks) > 1:
            u['blocks'].sort(key=lambda b: akey(b[0]))
        return
    if k == 'rep':
        own = op.get('own') or {}
        addrs = []
        base = addr_of({kk: v for kk, v in ctx.items() if kk not in ('al', 't', 'b')}, u)
        al, t, b = ctx.get('al'), ctx.get('t'), ctx.get('b')
        if own.get('b'):
            addrs = [((al or [''])[0], (t or [''])[0], x) for x in own['b']]
        elif own.get('t'):
            a0 = (al or [''])[0]
            if not al and u['blocks'] and not any(a[0] == '' for a, _ in u['blocks']):
                hits = {a[0] for a, _ in u['blocks'] if len(a) == 2 and a[1] == own['t'][0]}
                a0 = hits.pop() if len(hits) == 1 else ''
            addrs = [(a0, x) for x in own['t']]
        elif own.get('al'):
            addrs = [(x,) for x in own['al']]
        else:
            addrs = [addr_of(ctx, u)] if addr_of(ctx, u) else []
        if not addrs:
            raise Fail('rep')
        for addr in addrs:
            if fwd:
                set_subtree(u, addr, [[addr, (marker(addr) + ' (отм.)').strip()]])
            else:
                if not subtree(u, addr):
                    raise Fail('rep')
                set_subtree(u, addr, [[addr, None]])
        return
    if k == 'renum':
        lvl = op['lvl']
        pairs = op['pairs'] if fwd else [(b, a) for a, b in op['pairs']]
        al = (ctx.get('al') or [''])[0]
        t = (ctx.get('t') or [''])[0]

        def mk_addr(x):
            if lvl.startswith(('ал', 'алин')):
                return (x,)
            if lvl.startswith(('т', 'точ')):
                return (al, x)
            return (al, t, x)
        mapping = {mk_addr(a): mk_addr(b) for a, b in pairs}
        if not any(subtree(u, a) for a in mapping):
            raise Fail('renum')
        nb = []
        gone = {a for a in mapping.values() if a not in mapping} if fwd else set()  # a repealed one gives its number away
        for addr, text in u['blocks']:
            if any(addr[:len(g)] == g for g in gone) and re.search(r'\(отм\.\)\s*$', text or ''):
                continue
            for old, new in mapping.items():
                if addr[:len(old)] == old:
                    text = renumber_text(text, old, new) if addr == old else text
                    addr = new + addr[len(old):]
                    break
            nb.append([addr, text])
        u['blocks'] = sorted(nb, key=lambda b: akey(b[0]))
        return
    if k == 'text_al1':
        if fwd:
            if any(a[0] not in ('',) for a, _ in u['blocks']):
                raise Fail('text_al1')
            nb = []
            for i, (a, t) in enumerate(u['blocks']):
                na = (op['n'],) + a[1:]
                nb.append([na, (f"({op['n']}) " + t) if (i == 0 and t is not None) else t])
            u['blocks'] = nb
        else:
            if any(a[0] != op['n'] for a, _ in u['blocks']):
                raise Fail('text_al1')
            nb = []
            for i, (a, t) in enumerate(u['blocks']):
                nb.append([('',) + a[1:], re.sub(r'^\(\d+[а-я]?\)\s*', '', t) if (i == 0 and t is not None) else t])
            u['blocks'] = nb
        return
    if k == 'intro_rew':
        addr = addr_of(ctx, u)
        idx = [i for i, (a, _) in enumerate(u['blocks']) if a == addr]
        if not idx:
            raise Fail('intro')
        if fwd:
            mk, _ = split_marker(u['blocks'][idx[0]][1] or marker(addr) + ' ')
            z = op['z']
            u['blocks'][idx[0]][1] = z if split_marker(z)[0] else (mk + z)
        else:
            u['blocks'][idx[0]][1] = None
        return
    if k == 'cap_rew':
        u['cap'] = op['z'] if fwd else None
        return
    if k == 'cap_new':
        u['cap'] = op['z'] if fwd else ''
        return
    raise Fail(k)


# part of the instruction has stayed in the quoted text: better no text than a wrong one
LEAK = re.compile(r',\s+а\s+думите\s+"|след\s+тях\s+се\s+(?:заличава|заменя)|досегашн\w+\s+(?:т|ал)\.\s*\S+\s+става\w*\s+(?:т|ал)\.', re.I)


def apply_op(u, op, fwd):
    """Apply one op to unit model u (already a copy). Returns the new model (may be None)."""
    k = op['k']
    if fwd and k != 'unparsed' and LEAK.search(repr([v for x, v in op.items() if x in ('units', 'xs', 'z', 'p', 'text', 'pairs')])):
        return mark_unknown(u, op)
    if k in ('repl', 'del', 'ins', 'append', 'prepend', 'trunc'):
        if u is None or u is ABSENT:
            return u if u is None else None
        if 'raw' in u:
            return u
        try:
            text_op(u, op, fwd)
        except Fail:
            return mark_unknown(u, op)
        return u
    if k in ('sent_add', 'sent_rew', 'sent_del'):
        if u is None or u is ABSENT or 'raw' in u:
            return None if u is ABSENT else u
        try:
            sent_op(u, op, fwd)
        except Fail:
            return mark_unknown(u, op)
        return u
    if k in ('rew', 'new', 'rep', 'renum', 'text_al1', 'intro_rew', 'cap_rew', 'cap_new'):
        if u is None or u is ABSENT or 'raw' in u:
            return None if u is ABSENT else u
        try:
            block_op(u, op, fwd)
        except Fail:
            return mark_unknown(u, op)
        return u
    if k == 'unparsed':
        if u is None or u is ABSENT or 'raw' in u:
            return u
        return mark_unknown(u, op)
    return u


def mark_unknown(u, op):
    ctx = op.get('ctx') or {}
    if u is None or u is ABSENT or 'raw' in u:
        return None
    if ctx.get('cap'):
        u['cap'] = None
        return u
    addr = addr_of(ctx, u)
    if not addr:
        return None
    idx = subtree(u, addr)
    if not idx:
        return None
    set_subtree(u, addr, [[addr, None]])
    return u


# ---------------------------------------------------------------- one act
def unit_level_ops(ops):
    """Split ops into per-unit lists. Ops that create/rewrite whole units become unit ops."""
    per, glob = {}, []
    for op in ops:
        if op['k'] == 'skip':
            continue
        ctx = op.get('ctx') or {}
        if ctx.get('every') and op['k'] == 'repl':
            glob.append(op)
            continue
        if op['k'] in ('rew', 'new'):
            whole = [x for x in op['units'] if x[0] in ('art', 'par')]
            for x in whole:
                tags = {t: op[t] for t in ('_par', '_by') if t in op}
                if x[0] == 'art':
                    per.setdefault(x[1], []).append({'k': 'u_' + op['k'], 'text': x[2], **tags})
                else:
                    per.setdefault(('par', x[1], ctx.get('sec')), []).append(
                        {'k': 'u_' + op['k'], 'text': '# § ' + x[1] + '\n' + x[2] + '\n', **tags})
            blks = [x for x in op['units'] if x[0] == 'blk']
            if blks:
                for key in ctx_units(ctx):
                    per.setdefault(key, []).append(dict(op, units=blks))
            continue
        if op['k'] == 'rep':
            own = op.get('own') or {}
            if (own.get('art') or own.get('par')) and not (own.get('al') or own.get('t') or own.get('b')):
                for key in ctx_units(ctx):
                    per.setdefault(key, []).append({'k': 'u_rep', **{t: op[t] for t in ('_par', '_by') if t in op}})
                continue
        keys = ctx_units(ctx)
        if not keys:
            glob.append(dict(op, k='unparsed_global') if op['k'] != 'unparsed' else dict(op, k='unparsed_global'))
            continue
        for key in keys:
            per.setdefault(key, []).append(op)
    return per, glob


def ctx_units(ctx):
    u = ctx.get('unit')
    if not u:
        return []
    if u[0] == 'art':
        out = []
        for n in u[1]:
            out.append(B.art_key(n))
        return out
    return [('par', n, u[2] if len(u) > 2 else ctx.get('sec')) for n in u[1]]


def resolve_par(key, units):
    _, n, sec = key
    m = re.match(r'^(\d+)([а-я]?)$', n)
    suffix = '-%03d%s' % (int(m.group(1)), m.group(2))
    cands = [k for k, info in units.items() if k.startswith('par-') and k.endswith(suffix) and not info.get('amender')]
    if sec:
        want = 'допълнителн' if 'допълнителн' in sec else 'преходн' if 'преходн' in sec else 'заключителн'
        c2 = [k for k in cands if want in units[k].get('sec', '')]
        cands = c2 or cands
    return cands[0] if len(cands) == 1 else (cands[0] if cands else None)


def new_par(key, units):
    """The key of a new "§ 6а" of the act itself: in the section of § 6."""
    m = re.match(r'^(\d+)([а-я]+)$', key[1])
    base = m and resolve_par(('par', m.group(1), key[2]), units)
    return base + m.group(2) if base and not base[-1].isalpha() else None


def order_ops(ops):
    """'нова ал. 5' + 'досегашната ал. 5 става ал. 6' in one event: renumber first, then create."""
    ren = next((i for i, o in enumerate(ops) if o['k'] == 'renum'), None)
    if ren is not None:  # "досегашната ал. 5 се отменя": the old number, so before "досегашната ал. 4 става ал. 5"
        old = [o for i, o in enumerate(ops) if i > ren and o['k'] == 'rep' and o.get('old')]
        ops = ops[:ren] + old + [o for o in ops[ren:] if not any(o is x for x in old)]
    out = list(ops)
    for op in ops:
        if op['k'] not in ('renum', 'text_al1'):
            continue
        j = out.index(op)
        first_new = next((x for x in range(j) if out[x]['k'] == 'new'), None)
        if first_new is not None:
            out.pop(j)
            out.insert(first_new, op)
    return out


LVL_NORM = {'ал.': 'ал', 'алинеи': 'ал', 'алинея': 'ал', 'т.': 'т', 'точки': 'т', 'точка': 'т', 'буква': 'б', 'букви': 'б'}


def merge_repls(ops):
    out = []
    for op in ops:
        prev = out[-1] if out else None
        if op['k'] == 'repl' and prev is not None and prev['k'] == 'repl' and prev.get('_item') == op.get('_item') \
                and prev.get('_item') is not None and prev['ctx'] == op['ctx']:
            out[-1] = dict(prev, pairs=prev['pairs'] + op['pairs'])
            continue
        out.append(op)
    return out


def merge_renums(ops):
    """"Досегашните ал. 2, 3 и 4 стават ал. 3, 4 и 5" and "досегашната ал. 5 става ал. 6" happen at once."""
    out, first = [], {}
    for op in ops:
        if op['k'] != 'renum':
            out.append(op)
            continue
        c = op['ctx']
        lv = LVL_NORM.get(op['lvl'], op['lvl'])
        g = (lv, tuple((c.get('al') or [''])[:1]) if lv != 'ал' else (), tuple((c.get('t') or [''])[:1]) if lv == 'б' else ())
        if g in first:
            m = first[g]
            m['pairs'] = m['pairs'] + [p for p in op['pairs'] if p not in m['pairs']]
            continue
        m = dict(op, pairs=list(op['pairs']))
        first[g] = m
        out.append(m)
    return out


def apply_unit_ops(u, ops, fwd, key):
    """All ops of one event on one unit, forwards or backwards."""
    ops = order_ops(merge_renums(merge_repls(ops)))
    seq = ops if fwd else list(reversed(ops))
    for op in seq:
        k = op['k']
        if k == 'u_new':
            u = parse_unit(op['text']) if fwd else ABSENT
        elif k == 'u_rew':
            u = parse_unit(op['text']) if fwd else None
        elif k == 'u_rep':
            if fwd:
                head = (u['head'] if isinstance(u, dict) and 'head' in u else head_of(key))
                u = {'head': head, 'cap': (u.get('cap', '') if isinstance(u, dict) else None), 'blocks': [], 'rep': True}
            else:
                u = None
        elif fwd and isinstance(u, dict) and u.get('rep') and not u.get('blocks'):
            continue  # changes after the repeal have nothing to change
        else:
            u = apply_op(copy(u), op, fwd)
    return u


def head_of(key):
    if B.art_num(key):
        return '# Чл. ' + B.art_num(key)
    m = re.match(r'^par-\w+-(\d+)([а-я]?)$', key)
    if m:
        return '# § %d%s' % (int(m.group(1)), m.group(2))
    return '#'


def notes_ops(notes, dv):
    """Fallback ops from the notes in the anchor text for event dv on one unit."""
    out = []
    for addr, lst in notes.items():
        for d, kinds, prev in lst:
            if d != dv:
                continue
            out.append((addr, kinds, prev))
    return out


def apply_notes(u, nops, fwd, key):
    """Effect of an event known only from the notes (no parsed instruction for this unit)."""
    for addr, kinds, prev in nops:
        if addr == ():
            if 'new' in kinds and not fwd:
                return ABSENT
            if 'rep' in kinds and fwd:
                return {'head': head_of(key) if not (isinstance(u, dict) and 'head' in u) else u['head'],
                        'cap': u.get('cap', '') if isinstance(u, dict) else None, 'blocks': [], 'rep': True}
            return None
        if u is None or u is ABSENT:
            continue
        if 'raw' in u:
            if 'new' in kinds and not fwd:
                return ABSENT
            continue
        u = copy(u)
        if addr == ('cap',):
            u['cap'] = None
            continue
        if 'new' in kinds and not fwd:
            idx = subtree(u, addr)
            u['blocks'] = [b for i, b in enumerate(u['blocks']) if i not in set(idx)]
            continue
        if 'rep' in kinds and fwd:
            set_subtree(u, addr, [[addr, (marker(addr) + ' (отм.)').strip()]])
            continue
        if subtree(u, addr) or fwd:
            set_subtree(u, addr, [[addr, None]])
    return u


def blocks_touched(ops, u):
    """Addresses that the parsed ops of one unit touch (for checking against the notes)."""
    out = set()
    whole = False
    for op in ops:
        k = op['k']
        if k.startswith('u_'):
            whole = True
            continue
        ctx = op.get('ctx') or {}
        if k in ('rew', 'new'):
            for x in op['units']:
                out.add(x[1])
            continue
        if k == 'rep':
            whole = whole or not (op.get('own') or ctx.get('al') or ctx.get('t'))
            own = op.get('own') or {}
            for kk in ('al', 't', 'b'):
                for x in own.get(kk) or []:
                    out.add(('*', x))
            continue
        if k in ('renum', 'text_al1'):
            whole = True
            continue
        a = addr_of(ctx, u if isinstance(u, dict) else None)
        if not a:
            whole = True
        out.add(a)
    return out, whole


def covered(addr, touched, whole):
    if whole:
        return True
    for t in touched:
        if t and t[0] == '*':
            if t[1] in addr:
                return True
            continue
        if addr[:len(t)] == t or t[:len(addr)] == addr:
            return True
    return False


LOOK = str.maketrans({'є': 'й', 'ù': 'й', 'ѝ': 'й', 'e': 'е', 'o': 'о', 'a': 'а', 'c': 'с', 'p': 'р', 'x': 'х',
                      'y': 'у', 'K': 'К', 'M': 'М', 'H': 'Н', 'T': 'Т', 'B': 'В', 'E': 'Е', 'O': 'О', 'A': 'А',
                      'C': 'С', 'P': 'Р', 'X': 'Х', '–': '-', '—': '-'})


def typo_eq(a, b):
    """The same text but for a misprint in one of them: a letter missing, extra or changed inside a word, a Latin
    letter that looks Cyrillic, "є" for "й", spaces. Numbers, punctuation and whole words always count."""
    if not isinstance(a, str) or not isinstance(b, str):
        return False
    x = re.sub(r'\s+', '', a.translate(LOOK))
    y = re.sub(r'\s+', '', b.translate(LOOK))
    if x == y:
        return True
    if abs(len(x) - len(y)) > 2:
        return False
    import difflib
    sm = difflib.SequenceMatcher(None, x, y, autojunk=False)
    bad = 0
    for o, a1, a2, b1, b2 in sm.get_opcodes():
        if o == 'equal':
            continue
        seg = x[a1:a2] + y[b1:b2]
        if re.search(r'[\d.,;:()"\-]', seg) or max(a2 - a1, b2 - b1) > 2:
            return False
        bad += 1
    if bad > 2:
        return False
    # only inside words: both texts have the same number of words
    return len(re.findall(r'\w+', a.translate(LOOK))) == len(re.findall(r'\w+', b.translate(LOOK)))


def minor(a, b):
    """A difference of a few letters (a typo fixed by the publisher): keep the text derived from the newer one."""
    if abs(len(a) - len(b)) > 3:
        return False
    import difflib
    sm = difflib.SequenceMatcher(None, a, b, autojunk=False)
    return sum(max(a2 - a1, b2 - b1) for o, a1, a2, b1, b2 in sm.get_opcodes() if o != 'equal') <= 3


def loose(t):
    return re.sub(r'[\s,.;:"]+', '', t)


def merge(b, f):
    """Merge the backward and forward reconstructions -> (model, conflict)."""
    if b is None:
        return f, False
    if f is None:
        return b, False
    if b is ABSENT and isinstance(f, dict) and 'raw' in f:
        return f, False  # headings: their keys differ between versions
    if f is ABSENT and isinstance(b, dict) and 'raw' in b:
        return b, False
    if b is ABSENT or f is ABSENT:
        return (b, False) if b is f else (b, True)
    if 'raw' in b or 'raw' in f:
        return b, False
    out = copy(b)
    conflict = False
    if out['cap'] is None:
        out['cap'] = f['cap']
    elif f['cap'] is not None and f['cap'] != out['cap']:
        out['cap'] = None
        conflict = True
    if b.get('rep') != f.get('rep'):
        return (b if known(b) else f), True
    ab = [a for a, _ in b['blocks']]
    af = [a for a, _ in f['blocks']]
    if ab != af:
        if known(b):
            return out, True
        if known(f):
            return copy(f), True
        return out, True
    for i, ((a, tb), (_, tf)) in enumerate(zip(b['blocks'], f['blocks'])):
        if tb is None:
            out['blocks'][i][1] = tf
        elif tf is not None and tf != tb and loose(tf) != loose(tb) and not minor(tb, tf):
            out['blocks'][i][1] = None
            conflict = True
    return out, conflict


def repl_present(t, op, fwd):
    """A replacement "everywhere": of several texts only those found here are replaced, also at the start of a sentence."""
    up = lambda x: x[:1].upper() + x[1:]
    pairs = op['pairs'] + [(up(x), up(y)) for x, y in op['pairs'] if up(x) != x]
    body = split_marker(t)[1]
    pairs = [p for p in pairs if wb(p[0] if fwd else p[1]).search(body)]
    if not pairs:
        return t
    try:
        return word_op(t, dict(op, pairs=pairs), fwd, None)
    except Fail:
        return t


def apply_glob(u, glob, fwd):
    """Changes "everywhere in the act". Going back, a text that two old texts became cannot be told apart.
    An instruction for the whole act that was not understood makes every part with its quoted words unknown."""
    if not glob or not isinstance(u, dict) or 'blocks' not in u:
        return u
    u2 = copy(u)
    for op in glob:
        if op['k'] == 'repl':
            ys = [y for _, y in op['pairs']]
            amb = {y for y in ys if ys.count(y) > 1}
            for bi, (ad, t) in enumerate(u2['blocks']):
                if t is None:
                    continue
                if not fwd and any(wb(y).search(t) for y in amb):
                    u2['blocks'][bi][1] = None
                    continue
                u2['blocks'][bi][1] = repl_present(t, op, fwd)
            if fwd and u2['cap']:
                u2['cap'] = repl_present(u2['cap'], op, fwd)
        elif op['k'] == 'unparsed_global' and op.get('qs'):
            for bi, (ad, t) in enumerate(u2['blocks']):
                if t is not None and any(len(q) > 2 and q in t for q in op['qs']):
                    u2['blocks'][bi][1] = None
    return u2


def comparable(t):
    if t is None or t is ABSENT:
        return t
    return re.sub(r'\s+', ' ', t.replace('"', '"')).strip()


def emptied(nu, u, fwd):
    """Going back, an article whose every part was created later did not exist yet."""
    if not fwd and isinstance(nu, dict) and 'blocks' in nu and not nu['blocks'] and not nu.get('rep')             and isinstance(u, dict) and u.get('blocks'):
        return ABSENT
    return nu


NONINV = {'u_rew', 'rew', 'rep', 'u_rep', 'del', 'sent_rew', 'sent_del', 'trunc', 'intro_rew', 'cap_rew'}


# Texts the program cannot rebuild, filled in by AI from the instruction itself (popalni.py):
# {act: {unit: {issue: {"crc": of the text before, "d": [[from line, to line, [new lines]]]}}}}
FILLED_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'filled.json')
FILLED = json.load(open(FILLED_FILE, encoding='utf-8')) if os.path.exists(FILLED_FILE) else {}


def crc(t):
    return zlib.crc32(t.encode('utf-8'))


def fill(x, before):
    """The text after the change, or None when the text before is not the one the entry was written for."""
    if crc(before) != x['crc']:
        return None
    L = before.split('\n')
    for i, j, new in reversed(x['d']):
        L[i:j] = new
    return '\n'.join(L)


def build_hist(a, lex, anchors_only_latest=False, only=None):
    events = a['amend']
    n = len(events)
    if n == 0:
        return None
    dv_idx = {}
    for i, e in enumerate(events):
        dv_idx[e['dv']] = i
    gen = a['gen']
    # --- anchors: git versions of the act at event indexes
    last_ci = len(a['commits']) - 1

    def noted_max(ci):
        """The latest amendment that the notes of the text at commit ci mention."""
        best = -1
        for vs in a['files'].values():
            t = None
            for v in vs:
                if v['ci'] <= ci:
                    t = v['text']
            for m in NOTE_DV.finditer(t or ''):
                for nn in re.findall(r'\d+', m.group(1)):
                    j = dv_idx.get(f'{int(nn)}/{m.group(2)}')
                    if j is not None and j > best:
                        best = j
        return best

    # Anchors: official texts (the original, the consolidated ones) and always the latest text. Lexifina's own
    # "amendment" texts follow the date of entry into force, while this timeline follows the date of publication.
    anchors, last_i = {}, -1
    for ci, c in enumerate(a['commits']):
        if c['kind'] not in ('as-enacted', 'consolidated', 'law', 'publisher') and ci != last_ci:
            continue
        law = c.get('law')
        i = dv_idx.get(law) if law else None
        if c['kind'] == 'as-enacted':
            i = 0 if i is None else i
        else:
            i = max(-1 if i is None else i, noted_max(ci))
            if i < 0:
                i = n - 1 if ci == last_ci else None
        if i is None or i < last_i:
            continue
        anchors[i] = ci
        last_i = i
    # units at every anchor (text with notes) and their notes
    keys = list(a['order'])

    def text_at(k, ci):
        t = None
        for v in a['files'].get(k, []):
            if v['ci'] <= ci:
                t = v['text']
        return t

    sec_names = {}
    for k in keys:
        if k.startswith('h-'):
            t = text_at(k, last_ci) or ''
            sec_names[k[2:]] = t.lower()
    info = {}
    for k in keys:
        inf = {}
        if k.startswith('par-'):
            sec = k.split('-')[1]
            nm = sec_names.get(sec, '')
            inf['sec'] = nm
            m = re.search(r'бр\.\s*(\d+)\s*от\s*(\d{4})', nm)
            if m and ('към' in nm or 'закон' in nm):
                inf['amender'] = f'{int(m.group(1))}/{m.group(2)}'
        if k.startswith('h-'):
            nm = sec_names.get(k[2:], '')
            m = re.search(r'бр\.\s*(\d+)\s*от\s*(\d{4})', nm)
            if m and ('към' in nm or 'закон' in nm):
                inf['amender'] = f'{int(m.group(1))}/{m.group(2)}'
        info[k] = inf

    def anchor_models(ci):
        out, notes = {}, {}
        for k in keys:
            t = text_at(k, ci)
            if t is None:
                out[k] = ABSENT
                continue
            nn = {}
            out[k] = parse_unit(t, nn)
            notes[k] = nn
        return out, notes
    # --- instructions per event
    is_zid = lambda t: B.own_zid(t, gen)
    ev_ops, ev_glob, ev_parsed = [], [], []
    ev_rules = {}
    stats = {'ops': 0, 'unparsed': 0}
    for e in events:
        if not e.get('by'):
            ev_ops.append({})
            ev_glob.append([])
            ev_parsed.append(False)
            continue
        ops = []
        pub = datetime.date.fromisoformat(e['date']) if e.get('date') else None
        rules = []
        for bi, by in enumerate([e['by']] + e.get('also', [])):
            tx = B.amender_text(by['path'])
            got = parse_instructions(B.excerpt_for(tx, gen, bool(is_zid(by['title']))))
            got = [o for o in got if not o.get('soft') or a.get('enacted') or e.get('later')]  # going back the notes show what is not read
            for o in got:
                o['_by'] = bi
            ops += got
            rules.append(IF.act_rules(tx, pub, by['path']))
            if e['dv'] == '34/2006' and rules[-1]['gen'] and IF.iso(rules[-1]['gen'][0]) == '2006-10-01':
                rules[-1]['gen'] = (datetime.date(2008, 1, 1), 'отложено от 01.10.2006 с по-късни закони')  # the act on the commercial register
        ev_rules[len(ev_ops)] = rules
        stats['ops'] += len(ops)
        stats['unparsed'] += sum(1 for o in ops if o['k'] == 'unparsed')
        per, glob = unit_level_ops(ops)
        res = {}
        for key, lst in per.items():
            if isinstance(key, tuple):
                rk = resolve_par(key, info)
                if not rk and (a.get('enacted') or e.get('later')) and any(o['k'] == 'u_new' for o in lst):
                    rk = new_par(key, info)
                if not rk:
                    glob.append({'k': 'unparsed_global'})
                    continue
                key = rk
            res.setdefault(key, []).extend(lst)
        ev_ops.append(res)
        ev_glob.append(glob)
        ev_parsed.append(True)
    latest_i = max(anchors)
    use = {latest_i: anchors[latest_i]} if anchors_only_latest else anchors
    anchor_list = sorted(use)
    models, notes_by_anchor = {}, {}
    for i in anchor_list:
        models[i], notes_by_anchor[i] = anchor_models(use[i])
    latest_notes = notes_by_anchor[latest_i]
    noted = {d for nn in latest_notes.values() for lst in nn.values() for d, _, _ in lst}
    few_notes = not a.get('enacted') and sum(1 for e in events[1:] if e['dv'] in noted) < 0.5 * max(1, n - 1)  # a text without the legislator's notes
    dbg = [int(os.environ.get('DBG', '0'))]
    # every unit ever named
    all_keys = list(keys)
    for d in ev_ops:
        for k in d:
            if k not in all_keys:
                all_keys.append(k)

    # events that renumber the parts of a unit: the notes of the latest text name today's numbers, so notes of
    # earlier events cannot be placed once the numbers have changed
    renum_ev = {}
    for k in all_keys:
        r = set()
        for i in range(n):
            if any(o['k'] in ('renum', 'text_al1') for o in ev_ops[i].get(k, [])):
                r.add(i)
        for lst in latest_notes.get(k, {}).values():
            for d, kinds, prev in lst:
                if 'prev' in kinds and d in dv_idx:
                    r.add(dv_idx[d])
        renum_ev[k] = r

    def place_notes(u, k, i, nts, fwd):
        if any(j > i for j in renum_ev.get(k, ())) and isinstance(u, dict) and 'blocks' in u and                 any(x[0] not in ((), ('cap',)) for x in nts):
            u = apply_notes(u, [x for x in nts if x[0] in ((), ('cap',))], fwd, k)
            if isinstance(u, dict) and 'blocks' in u:
                u = copy(u)
                for b in u['blocks']:
                    b[1] = None
            return u
        return apply_notes(u, nts, fwd, k)

    why, confl = {}, {}

    def n_unk(u):
        if u is None:
            return 10 ** 6
        if u is ABSENT or not isinstance(u, dict) or 'raw' in u:
            return 0
        return sum(1 for _, t in u['blocks'] if t is None) + (1 if u.get('cap') is None else 0)

    filled, mine = {}, FILLED.get(a['slug'], {})

    def step(u, k, i, fwd):
        nu = step0(u, k, i, fwd)
        x = mine.get(k, {}).get(events[i]['dv']) if fwd else None
        x = x if x and (x.get('force') or n_unk(nu)) else None  # "force": the program has a text, but a wrong one
        if x:
            before = '' if u is ABSENT else render(u) if u is not None and known(u) else None
            t = fill(x, before) if before is not None else None
            if t:
                nu = parse_unit(t)
                filled.setdefault(k, []).append(i)
        if not fwd and n_unk(nu) > n_unk(u):
            # why the text before event i is not known: the reason is shown with the text
            kinds = {o['k'] for o in ev_ops[i].get(k, [])}
            nts = notes_ops(latest_notes.get(k, {}), events[i]['dv'])
            if not events[i].get('by'):
                code = 'noact'
            elif kinds & NONINV:
                code = 'rew'
            elif 'unparsed' in kinds or any(o['k'] == 'unparsed_global' and o.get('qs') for o in ev_glob[i]):
                code = 'unparsed'
            elif nts and any(j > i for j in renum_ev.get(k, ())):
                code = 'renum'
            elif nts:
                code = 'notes'
            elif few_notes and not ev_ops[i]:
                code = 'noexpl'
            else:
                code = 'other'
            why.setdefault(k, {})[i] = code
        return nu

    def step0(u, k, i, fwd):
        """State of unit k across event i: fwd = after from before; else before from after."""
        e = events[i]
        if info.get(k, {}).get('amender') == e['dv']:
            return ABSENT if not fwd else u
        ops = ev_ops[i].get(k)
        glob = ev_glob[i]
        nts = notes_ops(latest_notes.get(k, {}), e['dv'])
        if few_notes and i > 0 and not ev_ops[i] and e['dv'] not in noted and not any(o['k'] == 'repl' for o in glob):
            # an amendment that neither the notes nor the parsed instructions explain: nothing is certain
            return None if (k.startswith('art-') or k.startswith('par-')) else u
        if not fwd:
            u = apply_glob(u, glob, fwd)
        if ops:
            # forwards first "everywhere", so that the new texts of the same act stay as they are written
            nu = apply_unit_ops(apply_glob(u, glob, fwd) if fwd else u, ops, fwd, k)
            nu = emptied(nu, u, fwd)
            # parts the notes call changed but no instruction touched
            touched, whole = blocks_touched(ops, u if fwd else nu)
            rest = [x for x in nts if x[0] not in ((), ('cap',)) and not covered(x[0], touched, whole)]
            if rest:
                nu = place_notes(nu, k, i, rest, fwd)
            return nu
        if fwd:
            u = apply_glob(u, glob, fwd)
        if nts:
            return emptied(place_notes(u, k, i, nts, fwd), u, fwd)
        if not ev_parsed[i] or any(o['k'] == 'unparsed_global' for o in glob):
            # no instruction and no note: assume unchanged (the notes list every changed part)
            return u
        return u
    if only:
        all_keys = [k for k in all_keys if k in only] or list(only)
    # --- reconstruct
    states = {k: [None] * n for k in all_keys}
    conflicts = 0
    bounds = [-1] + anchor_list
    for si in range(len(anchor_list)):
        hi = anchor_list[si]
        lo = bounds[si]
        for k in all_keys:
            # backward from the anchor at hi
            bw = {hi: models[hi].get(k, ABSENT)}
            cur = bw[hi]
            for i in range(hi, max(lo, 0), -1):
                cur = step(cur, k, i, False)
                bw[i - 1] = cur
            # forward from the anchor at lo (or from nothing)
            fw = {}
            cur = models[lo].get(k, ABSENT) if lo >= 0 else None
            if lo >= 0:
                fw[lo] = cur
            for i in range(max(lo, 0) + (1 if lo >= 0 else 0), hi + 1):
                cur = step(cur, k, i, True)
                fw[i] = cur
            for i in range(max(lo, 0), hi + 1):
                if i == hi:
                    states[k][i] = bw[hi]
                    continue
                if lo >= 0 and i == lo:
                    states[k][i] = models[lo].get(k, ABSENT)
                    continue
                m, c = merge(bw.get(i), fw.get(i))
                conflicts += c
                if c:
                    confl.setdefault(k, set()).add(i)
                if c and dbg[0] > 0:
                    dbg[0] -= 1
                    import difflib
                    rb, rf = str(render(bw.get(i))), str(render(fw.get(i)))
                    for o, a1, a2, b1, b2 in difflib.SequenceMatcher(None, rb, rf, autojunk=False).get_opcodes():
                        if o != 'equal':
                            print('CONFLICT', k, i, events[i]['dv'], o, '\n  B:', rb[max(0, a1 - 60):a2 + 60].replace('\n', ' / '),
                                  '\n  F:', rf[max(0, b1 - 60):b2 + 60].replace('\n', ' / '))
                            break
                states[k][i] = m
    for k in all_keys:  # the record keeps a second wording of some articles ("-d"): only for today's text
        if k.endswith('-d'):
            for i in range(latest_i):
                states[k][i] = None
    for k in all_keys:  # events after the latest anchor are not in its text: apply them forwards
        cur = states[k][latest_i]
        for i in range(latest_i + 1, n):
            cur = step(cur, k, i, True)
            states[k][i] = cur
    return {'states': states, 'keys': all_keys, 'anchors': anchors, 'models': models, 'stats': stats,
            'why': why, 'confl': confl, 'ev_ops': ev_ops, 'ev_glob': ev_glob, 'ev_rules': ev_rules, 'latest_notes': latest_notes,
            'conflicts': conflicts, 'latest': latest_i, 'filled': filled}


def check(a, lex):
    """Rebuild from the latest text only and compare with the older versions in git."""
    r = build_hist(a, lex, anchors_only_latest=True)
    if not r:
        return None
    res = []
    for i, ci in sorted(r['anchors'].items()):
        if i == r['latest']:
            continue
        ref = {}
        for k in r['keys']:
            t = None
            for v in a['files'].get(k, []):
                if v['ci'] <= ci:
                    t = v['text']
            ref[k] = ABSENT if t is None else parse_unit(t)
        c = {'ok': 0, 'bad': 0, 'part': 0, 'unk': 0, 'bok': 0, 'bbad': 0, 'bad_keys': []}
        for k in r['keys']:
            if not k.startswith('art-'):
                continue
            got = r['states'][k][i]
            want = ref.get(k, ABSENT)
            if got is None:
                c['unk'] += 1
                continue
            if known(got):
                if render(got) == render(want):
                    c['ok'] += 1
                elif isinstance(want, dict) and isinstance(got, dict) and loose(render(got)) == loose(render(want)):
                    c['ok'] += 1
                    c['punct'] = c.get('punct', 0) + 1
                elif typo_eq(str(render(got)), str(render(want))):
                    c['ok'] += 1
                    c['typo'] = c.get('typo', 0) + 1
                else:
                    c['bad'] += 1
                    c['bad_keys'].append(k)
                continue
            c['part'] += 1
            if isinstance(want, dict) and 'blocks' in want:
                wb = dict((tuple(x[0]), x[1]) for x in want['blocks'])
                for ad, t in got['blocks']:
                    if t is None:
                        continue
                    if wb.get(ad) == t or typo_eq(wb.get(ad), t):
                        c['bok'] += 1
                    else:
                        c['bbad'] += 1
        res.append({'i': i, 'dv': a['amend'][i]['dv'], 'kind': a['commits'][ci]['kind'], **c})
    return res


def inforce_data(a, r, u):
    """{unit: [[event, date, source, candidates, reason]]} and [[general date, label, exceptions]] per event."""
    events = a['amend']
    n = len(events)
    ef = []
    for i, e in enumerate(events):
        pub = datetime.date.fromisoformat(e['date']) if e.get('date') else None
        rs = r['ev_rules'].get(i) or []
        g = rs[0]['gen'] if rs and rs[0]['gen'] else None
        if g:
            ef.append([IF.iso(g[0]), g[1] or '', len(rs[0]['exc'])])
        elif e.get('by'):
            ef.append([IF.iso(IF.default_date(pub)), 'k', len(rs[0]['exc']) if rs else 0])
        else:
            ef.append([None, '', 0])  # the amending act is not in the record
    force = {}
    for k in u:
        latest = (a['files'].get(k) or [{}])[-1].get('text')
        nd, mixed = IF.note_dates(latest), IF.mixed_notes(latest)
        rows = []
        for i in range(1, n):
            e = events[i]
            ops = r['ev_ops'][i].get(k, [])
            noted = any(d == e['dv'] for lst in r['latest_notes'].get(k, {}).values() for d, _, _ in lst)
            a0, a1 = r['states'][k][i - 1], r['states'][k][i]
            changed = isinstance(a0, dict) and isinstance(a1, dict) and known(a0) and known(a1) and render(a0) != render(a1)
            if not (ops or noted or changed or e['dv'] in nd):
                continue
            pub = datetime.date.fromisoformat(e['date']) if e.get('date') else None
            rs = r['ev_rules'].get(i) or []
            if not rs and e['dv'] not in nd:
                rows.append([i, None, 'x'])  # the amending act is not in the record
                continue
            by_pars = {}
            if not ops and changed:
                ops = [o for o in r['ev_glob'][i] if o['k'] == 'repl']  # a change "everywhere in the act"
            for o in ops:
                by_pars.setdefault(o.get('_by', 0), set()).update([o['_par']] if o.get('_par') else [])
            if not by_pars:
                by_pars = {0: set()}
            res = []
            for bi, pars in by_pars.items():
                rule = rs[bi] if bi < len(rs) else None
                res.append(IF.decide(pars, rule, pub, nd.get(e['dv'])))
            if len(res) == 1:
                x = res[0]
            else:
                ds = {y['d'] for y in res}
                x = res[0] if len(ds) == 1 and None not in ds else {
                    'd': None, 's': 'u', 'r': 'acts', 'c': IF._uniq([c for y in res for c in (y.get('c') or [[y['d'], '']])])}
            if x['s'] == 'u' and x.get('c') and len({c[0] for c in x['c']}) == 1 and x['c'][0][0]:
                x = {'d': x['c'][0][0], 's': 'a'}
            row = [i, x['d'], x['s']]
            if x['s'] == 'n' and e['dv'] in mixed:
                marks = sorted({z for z in nd[e['dv']].get(x['d'], []) if z})
                if marks:
                    row += [[], ', '.join(marks[:6])]  # the date is only for these parts
            if x['s'] == 'u':
                row += [x.get('c') or [], x.get('r') or '']
            rows.append(row)
        if rows:
            force[k] = rows
    return force, ef


def to_json(a, r):
    events = a['amend']
    u = {}
    cov = []
    n = len(events)
    for k in r['keys']:
        seq, prev = [], object()
        for i in range(n):
            v = render(r['states'][k][i])
            if v != prev:
                seq.append([i, v])
                prev = v
        if seq and not (len(seq) == 1 and seq[0][1] == ABSENT):
            u[k] = seq
    for i in range(n):
        tot = full = part = 0
        for k in r['keys']:
            if not k.startswith('art-'):
                continue
            s = r['states'][k][i]
            if s is ABSENT:
                continue
            tot += 1
            if s is not None and known(s):
                full += 1
            elif s is not None:
                part += 1
        cov.append([full, part, tot])
    why = {k: sorted([j, c] for j, c in d.items()) for k, d in r['why'].items() if k in u}
    force, ef = inforce_data(a, r, u)
    confl = {k: sorted(v) for k, v in r['confl'].items() if k in u}
    more = {'filled': {k: v for k, v in r['filled'].items() if k in u}} if r['filled'] else {}
    return {**more, 'ev': [[e['dv'], e.get('date')] for e in events], 'u': u, 'cov': cov, 'why': why, 'confl': confl,
            'f': force, 'ef': ef,
            'anchors': sorted(r['anchors']), 'latest': r['latest']}


def one_act(job):
    """One act in a process of its own: (slug, checks against the older official texts, size in KB, line for the log)."""
    slug, lex, data, only_check = job
    B.LEX = lex
    a = json.load(open(os.path.join(data, slug + '.json'), encoding='utf-8'))
    measure = lambda: [{**x, 'title': a['title'], 'date': a['amend'][x['i']].get('date')} for x in check(a, lex) or []]
    if only_check:
        return slug, measure() if len(a['commits']) > 1 and not a.get('enacted') else [], None, ''
    r = build_hist(a, lex)
    if not r:
        return slug, [], None, ''
    if any(e.get('later') for e in a['amend']):  # newer than the text in the source: applied forwards
        for i, e in enumerate(a['amend']):
            if e.get('later'):
                e['touched'] = [k for k in r['keys'] if k in r['ev_ops'][i] or (
                    r['ev_glob'][i] and render(r['states'][k][i]) != render(r['states'][k][i - 1]))]
                e['sum'] = B.summary(e, e.get('ops', []), e['touched'])
        json.dump(a, open(os.path.join(data, slug + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    # rebuild from the latest text only and compare with the older official texts
    checks = measure() if len(r['anchors']) > 1 and not a.get('enacted') else []
    out = to_json(a, r)
    fn = os.path.join(data, slug + '.hist.json')
    json.dump(out, open(fn, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    kb = os.path.getsize(fn) // 1024
    c = out['cov'][0] if out['cov'] else [0, 0, 0]
    return slug, checks, kb, (f"{a['title'][:40]:40} | указания {r['stats']['ops']:5} (неразчетени {r['stats']['unparsed']:4}) | "
                              f"противоречия {r['conflicts']:3} | при обн.: изцяло {c[0]}, отчасти {c[1]} от {c[2]} | {kb} KB")


def main():
    args = [x for x in sys.argv[1:] if not x.startswith('--')]
    lex = args[0]
    data = args[1] if len(args) > 1 else os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'zakon', 'data')
    only = [x[7:] for x in sys.argv if x.startswith('--only=')]
    B.LEX = lex
    idx = json.load(open(os.path.join(data, 'index.json'), encoding='utf-8'))
    report, todo = [], []
    if not only and '--check' not in sys.argv:
        idx.pop('check', None)
    for it in idx['acts']:
        if it['slug'] == 'konstitutsiya' or (only and it['slug'] not in only):
            continue
        todo.append(it)
    # the big codes first, so that three processes finish together
    jobs = sorted(((it['slug'], lex, data, '--check' in sys.argv) for it in todo),
                  key=lambda x: -os.path.getsize(os.path.join(data, x[0] + '.json')))
    with multiprocessing.Pool(min(3, len(jobs) or 1)) as pool:
        got = {slug: rest for slug, *rest in pool.imap_unordered(one_act, jobs)}
    for it in todo:
        checks, kb, line = got[it['slug']]
        if '--check' in sys.argv:
            for x in checks:
                print(f"{x['title'][:40]:40} | {x['dv']:>9} {x['kind']:12} | изцяло вярно {x['ok']:4} (пункт. {x.get('punct', 0):3}) грешно {x['bad']:3} | "
                      f"отчасти {x['part']:4} (части вярно {x['bok']} грешно {x['bbad']}) | неизв. {x['unk']:4} / {x['ok'] + x['bad'] + x['part'] + x['unk']}")
                report.append({'slug': it['slug'], **{k: v for k, v in x.items() if k not in ('bad_keys', 'title')}, 'bad_keys': x['bad_keys'][:40]})
            continue
        for x in checks:
            tot = idx.setdefault('check', {'ok': 0, 'bad': 0, 'part': 0, 'unk': 0, 'list': []})
            for kk in ('ok', 'bad', 'part', 'unk', 'punct', 'typo', 'bok', 'bbad'):
                tot[kk] = tot.get(kk, 0) + x.get(kk, 0)
            tot['list'].append({'title': x['title'], 'slug': it['slug'], 'dv': x['dv'], 'date': x['date'],
                                **{kk: x[kk] for kk in ('ok', 'bad', 'part', 'unk')}})
        if kb is not None:
            it['hist'] = kb
            print(line)
    if '--check' in sys.argv:
        json.dump(report, open(os.path.join(os.environ.get('CHECK_OUT', '.'), 'check.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, indent=1)
    else:
        json.dump(idx, open(os.path.join(data, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False,
                  separators=(',', ':'))


if __name__ == '__main__':
    main()
