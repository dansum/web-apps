#!/usr/bin/env python3
"""Прави данните за „Законите във времето“ (docs/zakon/data/) от lexifina/bulgaria-law.

Пуска се ръчно:
  python tools/zakon/build_data.py <копие на lexifina/bulgaria-law> [<изход>]

Копието трябва да има папките zakon/, kodeks/ и data/acts.json (може и частично,
с git sparse-checkout). Текстовете на Конституцията се взимат от git историята му.

Какво прави за всеки акт:
- разделя текста на разпоредби (членове, параграфи, заглавия);
- пази всяка редакция, записана в git (за кодексите и Конституцията);
- чете реда „Обн. ДВ ...“ и бележките „(Изм. - ДВ, бр. ...)“ и прави списък на измененията;
- за всяко изменение от 2003 г. насам намира изменящия закон в същия брой на
  „Държавен вестник“, изважда частта, която се отнася до акта, и разчита указанията
  („думите … се заменят с …“, „се отменя“, „се създава“);
- прави кратко описание на всяко изменение по шаблон (без езиков модел).
"""
import hashlib
import difflib
import json
import os
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

LEX = sys.argv[1] if len(sys.argv) > 1 else ''
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', '..', 'docs', 'zakon', 'data')
GH = 'https://github.com/lexifina/bulgaria-law/tree/main/'
RAW = 'https://raw.githubusercontent.com/lexifina/bulgaria-law/'
REPO = 'repos/lexifina/bulgaria-law'

CODES = ['1968/dv026-nk', '1970/dv055-ktk', '1986/dv026-kt', '1999/dv110-65242', '2005/dv042-292',
         '2005/dv086-973', '2005/dv103-1172', '2005/dv105-1225', '2006/dv030-1655', '2007/dv059-3951',
         '2009/dv047-22498', '2011/dv009-10005', '2014/dv019-82965', '2015/dv102-15535']
LAWS = ['1950/dv275-zzd', '1949/dv022-zn', '1991/dv048-tz', '2006/dv063-zdvds', '2001/dv001-zut',
        '1997/dv117-zmdt', '1998/dv070-zzo', '1999/dv020-zdp', '2000/dv055-zdoi', '2002/dv001-zzld']
TEXT_KINDS = {'as-enacted', 'amendment', 'consolidated', 'law', 'publisher', 'court'}
MONTHS = {m: i + 1 for i, m in enumerate(
    'януари февруари март април май юни юли август септември октомври ноември декември'.split())}
LET = 'абвгдежзиклмнопрстуфхцчшщюя'


def gh_json(url):
    out = subprocess.run(['gh', 'api', url], capture_output=True, check=True).stdout.decode('utf-8')
    return json.loads(out)


def raw(sha, path):
    req = urllib.request.Request(RAW + sha + '/' + urllib.parse.quote(path), headers={'User-Agent': 'zakon-build/0.1'})
    for _ in range(3):
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                return r.read().decode('utf-8')
        except urllib.error.HTTPError as e:
            if e.code == 404:
                return None
        except OSError:
            pass
    raise RuntimeError(path)


def h(s, n=8):
    return hashlib.md5(s.encode('utf-8')).hexdigest()[:n]


# ---------------------------------------------------------------- reading texts
def per_article_text(files):
    """files: {name: text} of an act stored one file per provision -> one full text."""
    def key(n):
        b = n[:-3]
        m = re.match(r'^0-heading-(\d+)$', b)
        if m:
            return (0, 0, 0, int(m.group(1)))
        m = re.match(r'^(art|par)-(\d+)(?:-(\d+))?(?:-zz-heading-(\d+))?$', b)
        if m:
            return (1 if m.group(1) == 'art' else 2, int(m.group(2)), int(m.group(3) or 0),
                    1 + int(m.group(4)) if m.group(4) else 0)
        return (-1, 0, 0, 0)

    out = []
    for n in sorted((n for n in files if n.endswith('.md') and n != 'README.md'), key=key):
        ls = files[n].strip('\n').split('\n')
        if ls and ls[0].startswith('# '):
            head, rest = ls[0][2:].strip(), ls[1:]
            if re.match(r'^(Чл\.|§)', head):
                out.append(head.rstrip('.') + '.' + (' ' + rest[0] if rest else ''))
                out.extend(rest[1:])
            else:
                out.append(head)
                out.extend(rest)
        else:
            out.extend(ls)
    return '\n'.join(out)


def text_at(sha, path, files):
    """Full text of `path` at commit `sha`; `files` are the commit's changed files."""
    if any(f.endswith('/full-text.md') for f in files) or not files:
        t = raw(sha, path + '/full-text.md')
        if t is not None:
            return t
    return local_text(path)


LATIN = str.maketrans('aeopcyxAEOPCXTHMBK', 'аеорсухАЕОРСХТНМВК')


def cyr(t):
    """Latin letters inside Bulgarian words, as in "Законa": the record has them in some acts."""
    for _ in range(2):  # "eлeктронните": the second letter first
        t = re.sub(r'(?<=[а-я])[aeopcyx](?![a-zA-Z])|(?<![a-zA-Z])[aeopcyxAEOPCXTHMBK](?=[а-я]{2})',
                   lambda m: m[0].translate(LATIN), t)
    # "Чл. 197a", "ал. 3a": a Latin letter after a number
    return re.sub(r'((?:[Чч]л\.|[Чч]лен(?:ове)?|[Аа]л\.|[Тт]\.|§|\sи|,|-|^|[("„“])\s*\d+)([aeopcyx])(?![a-zA-Zа-я0-9])',
                  lambda m: m[1] + m[2].translate(LATIN), t, flags=re.M)


def bare_articles(t):
    """The law of persons (1949) writes "1. Всяко лице…" for its articles and "I. ФИЗИЧЕСКИ ЛИЦА" for its parts: add "Чл." and "Раздел".
    The articles 915-924 at its end are of the code of civil procedure; the quotation mark keeps them inside their §."""
    want, out = 1, []
    for l in re.sub(r' от\n(\d{4} г\.\))', r' от \1', t).split('\n'):
        m = re.match(r'(\d+)\. ', l)
        if m and int(m[1]) == want:
            want, l = want + 1, 'Чл. ' + l
        elif re.match(r'Чл\. \d', l):
            l = '„' + l
        elif r := re.match(r'([IVX]+)\. ([А-Я ]{6,})$', l):
            l = f'Раздел {r[1]}\n{r[2]}'
        out.append(l)
    return '\n'.join(out)


def local_text(path):
    d = os.path.join(LEX, path)
    if not os.path.isdir(d):
        return None
    fs = {}
    for n in os.listdir(d):
        if n.endswith('.md'):
            fs[n] = open(os.path.join(d, n), encoding='utf-8').read()
    if 'full-text.md' not in fs:
        t = per_article_text(fs) or ''
    else:
        t = re.sub(r'(?m)^(Раздел [IVX]+) (.+) Чл\.\n(?=\d+[а-я]?\.\n)', r'\1\n\2\nЧл.\n', fs['full-text.md'])
        t = re.sub(r'(?m)^([А-Я][^\n]{3,250}[а-я]) Чл\.\n(?=\d+[а-я]?\.\n)', r'\1\nЧл.\n', t)
        t = re.sub(r'(?m)^Чл\.\n(\d+[а-я]?)\.\n(?:(\(1\))\n)?', lambda m: f'Чл. {m[1]}. ' + (m[2] + ' ' if m[2] else ''), t)
    if path == 'zakon/1949/dv182-zls':  # only there: amending acts have long lists "1. … 2. …" too
        t = bare_articles(t)
    t = cyr(t)
    return re.sub(r'((?:[Чч]л\.|[Чч]лен|,|\sи|-)\s*\d+[а-лн-я])([¹²³⁴-⁹⁰]+)',  # "чл. 143я³" is "чл. 143я3"
                  lambda m: m[1] + m[2].translate(str.maketrans('¹²³⁴⁵⁶⁷⁸⁹⁰', '1234567890')), t)


# ---------------------------------------------------------------- splitting
def norm_head(s):
    s = re.sub(r'\([^)]*\)', '', s).replace('.', ' ').replace('І', 'I').replace('Х', 'X')
    return re.sub(r'\s+', ' ', s).strip().lower()


HEAD = re.compile(r'^(Част|ЧАСТ|Дял|ДЯЛ|Глава|ГЛАВА|Раздел|РАЗДЕЛ|Подраздел|ПОДРАЗДЕЛ)(\s+[^.\s]+){1,3}\.?$')
PART = re.compile(r'^(ОБЩА ЧАСТ|ОСОБЕНА ЧАСТ|Обща част|Особена част)\.?$')
FINAL = re.compile(r'^(ДОПЪЛНИТЕЛН|ПРЕХОДН|ЗАКЛЮЧИТЕЛН|Допълнителн|Преходн|Заключителн)\S*(\s.*)?$')
# "Чл. 5.", "Чл. 5а.", "Чл. 94а1." (the source also writes "Чл. 94а.1. (Нов" and "Чл. 94т. 1. (Нов")
ART = re.compile(r'^Чл\.\s*(\d+)\s*([абвгдежзийклмнопрстуфхцчшщюя]?)((?<=[а-я])\d{1,2}|(?<=[а-я])\.\s?\d{1,2}(?=\.\s*\((?:Нов|Предиш)))?\s*\.\s*(.*)$')
OLD_ED = re.compile(r'^Редакция към ДВ, бр\. ?\d+ от .{6,30}$')


def art_key(num):
    """'94' -> art-094, '94а' -> art-094-01, '94а1' -> art-094-01-01. „й“ is left out of the alphabet of the articles,
    but the act on excise has a чл. 73й between 73и and 73к: art-073-09-00"""
    if num.endswith('й'):
        return art_key(num[:-1] + 'и') + '-00'
    m = re.match(r'^(\d+)(?:([а-я])(\d{1,2})?)?$', num)
    return 'art-%03d' % int(m[1]) + ('-%02d' % (LET.index(m[2]) + 1) if m[2] else '') + ('-%02d' % int(m[3]) if m[3] else '')


def art_num(key):
    """The other way round; None when the key is not of an article."""
    m = re.match(r'^art-(\d+)(?:-(\d+)(?:-(\d+))?)?(?:-d)*$', key)
    return m and str(int(m[1])) + ('й' if m[3] == '00' else LET[int(m[2]) - 1] if m[2] else '') + (str(int(m[3])) if int(m[3] or 0) else '')


def drop_old(lines):
    """The source keeps the former wording of some articles right after the current one, under a line
    "Редакция към ДВ, бр. 36 от 23 Април 2024 г.". Only the current wording is the text of the act."""
    if not any(OLD_ED.match(l.strip()) for l in lines):
        return lines
    out, i, n = [], 0, len(lines)
    num = lambda s: (lambda a, p: a and ('a', a[1], a[2], a[3]) or p and ('p', p[1], p[2]))(ART.match(s), PAR.match(s))
    while i < n:
        if not OLD_ED.match(lines[i].strip()):
            out.append(lines[i])
            i += 1
            continue
        j = i + 1
        while j < n and not num(lines[j].strip()):
            j += 1
        was = next((num(l.strip()) for l in reversed(out) if num(l.strip())), None)
        if j == n or j - i > 3 or num(lines[j].strip()) != was:  # not the same article again: leave it as it is
            i += 1
            continue
        cap, k = j - i > 1, j + 1
        while k < n:
            s = lines[k].strip()
            if OLD_ED.match(s) or HEAD.match(s) or PART.match(s) or num(s) not in (None, was) or FINAL.match(s) and 'РАЗПОРЕДБ' in s.upper():
                break
            k += 1
        if cap and k < n and ART.match(lines[k].strip()):
            k -= 1  # the caption of the next article
        i = k
    return out
PAR = re.compile(r'^§\s*(\d+)\s*([абвгдежзиклмнопрстуфхцчшщюя]?)\s*\.\s*(.*)$')


def is_caps(s):
    s = re.sub(r'\([^)]*\)', '', s)
    letters = [c for c in s if c.isalpha()]
    return len(letters) > 2 and sum(c.isupper() for c in letters) / len(letters) > 0.85


def split(text):
    lines = drop_old([l.rstrip() for l in text.replace('\r', '').split('\n')])
    units, intro, cur, seen = [], [], None, set()
    started, ctx, cap, sec = False, {'part': '', 'chap': ''}, None, 'x'

    def new(key, head):
        nonlocal cur
        k = key
        while k in seen:
            k += '-d'
        seen.add(k)
        cur = [k, [head]]
        units.append(cur)

    i = 0
    while i < len(lines):
        s = lines[i].strip()
        i += 1
        if not s:
            continue
        nxt = next((lines[j].strip() for j in range(i, len(lines)) if lines[j].strip()), '')
        if started and FINAL.match(s) and len(s) < 400 and ('РАЗПОРЕДБ' in s.upper()) and not s.endswith(('.', ';', ':')) \
                or (started and FINAL.match(s) and len(s) < 60 and s.upper().rstrip('.') in (
                    'ДОПЪЛНИТЕЛНА РАЗПОРЕДБА', 'ПРЕХОДНА РАЗПОРЕДБА', 'ЗАКЛЮЧИТЕЛНА РАЗПОРЕДБА')):
            sec = h(norm_head(s), 6)
            new('h-' + sec, '# ' + s)
            if nxt and not ART.match(nxt) and not PAR.match(nxt) and len(nxt) < 120 and not nxt.endswith('.'):
                cur[1].append(nxt)
                i = next(j for j in range(i, len(lines)) if lines[j].strip()) + 1
            continue
        if (HEAD.match(s) or PART.match(s)) and len(s) < 60:
            started = True
            lvl = s.split()[0].lower()
            label = norm_head(s)
            if lvl in ('част', 'дял') or PART.match(s):
                ctx = {'part': label, 'chap': ''}
                key = 'h-' + h(label)
            elif lvl == 'глава':
                ctx['chap'] = label
                key = 'h-' + h(ctx['part'] + '|' + label)
            else:
                key = 'h-' + h(ctx['part'] + '|' + ctx['chap'] + '|' + label)
            new(key, '# ' + s.rstrip('.'))
            if nxt and is_caps(nxt) and not ART.match(nxt) and not HEAD.match(nxt):
                cur[1].append(nxt)
                i = next(j for j in range(i, len(lines)) if lines[j].strip()) + 1
            continue
        m = ART.match(s)
        if m:
            started = True
            n, l, sub, rest = m.groups()
            num = n + l + (sub or '').strip('. ')
            new(art_key(num), '# Чл. ' + num)
            if cap:
                cur[1].append('## ' + cap)
                cap = None
            if rest:
                cur[1].append(rest)
            continue
        m = PAR.match(s)
        if m and started:
            n, l, rest = m.groups()
            new('par-%s-%03d%s' % (sec, int(n), l), '# § %s%s' % (n, l))
            if rest:
                cur[1].append(rest)
            continue
        if not started:
            intro.append(s)
            continue
        if ART.match(nxt) and len(s) < 200 and not re.match(r'^(\d+\.|\(\d|[а-я]\))', s) \
                and not s.endswith((';', ':', ',')):
            cap = s
            continue
        if cur is None:
            intro.append(s)
        else:
            cur[1].append(s)
    return intro, [(k, '\n'.join(v) + '\n') for k, v in units]


HEAD2 = re.compile(r'^(?:Част|ЧАСТ|Дял|ДЯЛ|Глава|ГЛАВА|Раздел|РАЗДЕЛ)\s+[^.;:,]{1,45}$')
MARK = re.compile(r'^(?:\(\d|\d+[а-я]?\.|[а-я]\)|"|„|-)')


def no_notes(s):
    """The line without "(Изм. - ДВ, бр. …)"."""
    return re.sub(r'\s*\((?:[^()]|\([^()]*\))*(?:ДВ|бр\.)(?:[^()]|\([^()]*\))*\)\s*\.?', '', s).strip()


def fix_articles(units):
    """The same two repairs that split() makes, for units that were split before it knew them: an article such as
    "Чл. 94а1." inside the one before it, and the former wording of an article kept as a second unit ("-d")."""
    arts = [t.split('\n') for k, t in units if k.startswith('art-')]
    named = sum(len(ls) > 1 and ls[1].startswith('## ') for ls in arts) > .5 * max(1, len(arts))
    out, seen = [], {k for k, _ in units}
    for k, t in units:
        ls = t.rstrip('\n').split('\n')
        at = [i for i, l in enumerate(ls) if i and (m := ART.match(l)) and m[3] and k[:4] != 'par-']
        for a, b in zip([0] + at, at + [len(ls)]):
            part = ls[a:b]
            if a:
                m = ART.match(part[0])
                num, cap = m[1] + m[2] + m[3].strip('. '), None
                prev = out[-1][1]
                if named and len(prev) > 2 and not MARK.match(prev[-1]) and not prev[-1].endswith(('.', ';', ':', ',')) and len(prev[-1]) < 300:
                    cap = prev.pop()
                k = art_key(num)
                while k in seen:
                    k += '-d'
                seen.add(k)
                part = ['# Чл. ' + num] + (['## ' + cap] if cap else []) + ([m[4]] if m[4] else []) + part[1:]
            out.append((k, part))
    res, old, par = [], None, None
    for at, (k, ls) in enumerate(out):
        if k.startswith('par-'):  # "§ 9. В Закона за …: „Чл. 182б. …“": the articles quoted here are of the other act
            par = k if re.search(r'(?:^|\n|\) ?)В(?:ъв)? (?:[А-Я]\S+ )?(?:Закона|закон|[Кк]одекса)\b|(?:^|\n|\) ?)В [А-Я][а-я-]+(?:ия|ния) [а-я ]*кодекс', '\n'.join(ls[1:3])) else None
        elif k.startswith('h-'):
            # a heading over a quoted article: "§ 7. В Закона за …: 1. Създава се глава шеста "а" с чл. 100к-100я: Раздел I. Чл. 100к. …"
            nx = next((x for x, _ in out[at + 1:] if not x.startswith('h-')), '')
            if par and nx.startswith('art-') and not re.search(r'(?i)преходн|заключителн|допълнителн|приложение|към закона', ls[0]):
                res[-1] = (res[-1][0], res[-1][1] + '\n'.join([ls[0][2:]] + ls[1:]).rstrip('\n') + '\n')
                continue
            par = None
        elif par and k.startswith('art-'):
            cap = [ls[1][3:]] if len(ls) > 1 and ls[1].startswith('## ') else []
            body = ls[1 + len(cap):]
            res[-1] = (res[-1][0], res[-1][1] + '\n'.join(cap + [ls[0][2:] + '. ' + (body[0] if body else '')] + body[1:]) + '\n')
            continue
        base = re.sub(r'(-d)+$', '', k)
        drop = old == base and k != base
        old = base if OLD_ED.match(ls[-1].strip()) else None
        if old:
            ls = ls[:-1]
        if not drop:
            res.append((k, '\n'.join(ls) + '\n'))
    return res


def fix_units(units):
    """The source writes the caption of an article, the number and the name of a chapter as plain lines, so that the
    splitter can put them in the unit before or after. Moves them where they belong; a second run changes nothing."""
    units = [[k, t.rstrip('\n').split('\n')] for k, t in units]
    arts = [u for u in units if u[0].startswith('art-')]
    capped = sum(1 for _, ls in arts if len(ls) > 1 and ls[1].startswith('## '))
    named = capped > .5 * max(1, len(arts))  # the articles of this act have captions
    out, keys = [], {k for k, _ in units}

    def head(label, name):
        k = 'h-' + h(norm_head(label) + '|' + norm_head(name or ''))
        while k in keys:
            k += 'x'
        keys.add(k)
        out.append([k, ['# ' + label] + ([name] if name else [])])

    for i, (k, ls) in enumerate(units):
        if k.startswith('art-') and len(ls) > 1 and ls[1].startswith('## '):
            cap, prev = ls[1][3:], out[-1] if out else None
            bare = no_notes(cap)
            m = re.match(r'^((?:Глава|Раздел|Дял|Част)\s+[IVXІХ]+[а-я]?|(?:Глава|Раздел|Дял|Част)\s+\S+)\.?\s+(\S.*)$', cap)
            if m and not named:  # "Раздел II Национална здравноосигурителна каса"
                del ls[1]
                head(m[1], m[2])
            elif not bare and named and prev and prev[0].startswith('art-') and len(prev[1]) > 2 and not MARK.match(prev[1][-1]) \
                    and not prev[1][-1].endswith(('.', ';', ':', ',', ')')):
                ls[1:2] = ['## ' + prev[1].pop(), cap]  # only a note: the caption is the line before it
            elif prev and prev[0][:4] in ('art-', 'par-') and (
                    not bare and not named or bare.endswith('.') and (not named or re.search(r'\s(?:отговарят|могат|имат|следва|трябва)\s', bare))):
                del ls[1]
                prev[1].append(cap)  # the last paragraph of the article before
            elif not named and bare:  # the name of a section
                del ls[1]
                if prev and prev[0].startswith('h-') and len(prev[1]) == 1:
                    prev[1].append(cap)
                else:
                    head(cap, None)
        out.append([k, ls])
        if not k.startswith('art-'):
            continue
        # a chapter heading with a note at the end of the article: "Глава двадесет и пета (Нова - ДВ, …) / ИНВЕСТИЦИИ"
        at = next((j for j in range(max(2, len(ls) - 6), len(ls)) if HEAD2.match(no_notes(ls[j])) and '(' in ls[j]), None)
        if at is not None and all(not MARK.match(x) for x in ls[at:]):
            tail, ls[at:] = ls[at:], []
            n = [j for j, x in enumerate(tail) if HEAD2.match(no_notes(x))] + [len(tail)]
            for a, b in zip(n, n[1:]):
                head(tail[a], ' '.join(tail[a + 1:b]))
    if named:  # the caption stands before "Раздел IV" and so in the article before it
        for i, (k, ls) in enumerate(out):
            j = i + 1
            while j < len(out) and out[j][0].startswith('h-'):
                j += 1
            if not k.startswith('art-') or j == i + 1 or j == len(out) or not out[j][0].startswith('art-'):
                continue
            nx = out[j][1]
            free = lambda x: not MARK.match(x) and len(x) < 200 and not x.endswith(('.', ';', ':', ',', ')')) and not x.startswith('#')
            if len(nx) > 1 and nx[1].startswith('## ') or len(ls) < 3 or not free(ls[-1]) or not (free(ls[-2]) or ls[-2].endswith(('.', ')'))):
                continue
            nx.insert(1, '## ' + ls.pop())
            if len(ls) > 2 and free(ls[-1]) and ls[-2].endswith(('.', ')')):
                name = ls.pop()
                if len(out[j - 1][1]) == 1:
                    out[j - 1][1].append(name)
    return [(k, '\n'.join(ls) + '\n') for k, ls in out]


# ---------------------------------------------------------------- gazette events and notes
def gazette_line(intro):
    j = ' '.join(intro)
    m = re.search(r'Обн\.\s*ДВ.*', j)
    if not m:
        return []
    line, ev, prev = m.group(0), [], 0
    for m in re.finditer(r'ДВ\.?\s*бр\.\s*(\d+)\s*от\s*(\d{1,2})\s+([А-Яа-я]+)\s+(\d{4})\s*г', line):
        act = re.sub(r'^[\s.,;–-]+|[\s,;–-]+$', '', line[prev:m.start()])
        mon = MONTHS.get(m.group(3).lower())
        if mon:
            ev.append({'what': act[:120] or 'изм.', 'dv': f'{int(m.group(1))}/{m.group(4)}',
                       'date': f'{m.group(4)}-{mon:02d}-{int(m.group(2)):02d}'})
        prev = m.end()
    return ev


def gazette_line_short(intro):
    """The other way to write it: "Обн., ДВ, бр. 70 от 19.06.1998 г., изм., бр. 93 от 11.08.1998 г., бр. 153 от …"."""
    m = re.search(r'Обн\.,\s*ДВ.*', ' '.join(intro))
    if not m:
        return []
    out, prev, what = [], 0, 'изм.'
    for x in re.finditer(r'бр\.\s*(\d+)\s*от\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*г', m.group(0)):
        w = re.search(r'Решение № \d+|обн\.|попр\.|изм\. и доп\.|изм\.|доп\.', m.group(0)[prev:x.start()], re.I)
        what = w.group(0).lower().replace('решение', 'Решение') if w else what
        out.append({'what': what, 'dv': f'{int(x[1])}/{x[4]}', 'date': f'{x[4]}-{int(x[3]):02d}-{int(x[2]):02d}'})
        prev = x.end()
    have = {e['dv'] for e in out}
    for x in re.finditer(r'бр\.\s*(\d+)(?=(?:(?:,| и)\s*бр\.\s*\d+)*\s+от\s+(\d{4})\s*г)', m.group(0)):  # "изм., бр. 16, бр. 25 и бр. 27 от 2026 г."
        if f'{int(x[1])}/{x[2]}' not in have:
            out.append({'what': 'изм.', 'dv': f'{int(x[1])}/{x[2]}', 'date': None})
    return out


NOTE_DV = re.compile(r'бр\.\s*(\d+)\s*от\s*(?:\d{1,2}\.\d{1,2}\.|\d{1,2}\s+[а-я]+\s+)?(\d{4})\s*г\.')


DELAY = re.compile(r'[,;]?\s*изм\.\s+относно\s+влизането\s+в\s+сила\s*[-–,]*\s*(?:ДВ,?\s*)?бр\.\s*\d+\s+от\s+(?:\d{1,2}\.\d{1,2}\.)?\d{4}\s*г\.', re.I)


def no_delay_notes(t):
    """"изм. относно влизането в сила - ДВ, бр. 101 от 2019 г.": only the date of an earlier change moves, not the text."""
    return DELAY.sub('', re.sub(r'\s*\(\*{1,3}\)', '', t))


def notes_index(units_text):
    """{dv: [unit keys]} from the legislator's notes in the latest text."""
    idx = {}
    for k, t in units_text.items():
        if not t:
            continue
        t = no_delay_notes(t)
        # "(ратифицирана със закон – ДВ, бр. 59 от 1998 г.) (ДВ, бр. 56 от 1999 г.)": where a treaty is published, not a change of this act;
        # the same for an ordinance with a decision of the Supreme Court among its changes
        t = re.sub(r'\([^()]*ратифиц[^()]*\)(?:\s*\(ДВ[^()]*\))?|\([^()]*Решение № \d+ на Върховния[^()]*\)', '', t)
        for note in re.findall(r'\(([^()]*(?:ДВ|бр\.)[^()]*)\)', t):
            if re.match(r'\s*обн\.', note, re.I):  # the list of changes of a law that is quoted in a final provision
                continue
            for m in NOTE_DV.finditer(note):
                dv = f'{int(m.group(1))}/{m.group(2)}'
                idx.setdefault(dv, [])
                if k not in idx[dv]:
                    idx[dv].append(k)
    return idx


# ---------------------------------------------------------------- names of acts and links
def genitive(title):
    t = title.strip()
    m = re.match(r'^(Закон|Кодекс)(\s.*)$', t)
    if m:
        return m.group(1) + 'а' + m.group(2)
    words = t.split()
    if len(words) >= 2 and words[-1] in ('кодекс', 'закон'):
        w = words[0]
        if w == 'Семеен':
            w = 'Семейния'
        elif w.endswith('ен'):
            w = w[:-2] + 'ния'
        elif w.endswith('и'):
            w = w + 'я'
        return ' '.join([w] + words[1:])
    return t


def catalogue(acts):
    """Base acts (not amending, not ratifications) by genitive name, latest first."""
    names = {}
    for a in acts:
        if a['kind'] not in ('zakon', 'kodeks') or a['status'] == 'amending act':
            continue
        t = a['title']
        if re.match(r'^Закон за (ратифициране|изменение|допълнение|отмяна|денонсиране|държавния бюджет|бюджета)', t):
            continue
        g = genitive(t)
        cur = names.get(g)
        if not cur or a['path'] > cur:
            names[g] = a['path']
    for kind in ('zakon', 'kodeks'):  # consolidated texts added after acts.json was made
        base = os.path.join(LEX, kind)
        for y in sorted(os.listdir(base)) if os.path.isdir(base) else []:
            for d in os.listdir(os.path.join(base, y)):
                rd = os.path.join(base, y, d, 'README.md')
                if re.match(r'^dv\d+-\d+$', d) or not os.path.exists(rd):
                    continue
                t = re.sub(r'\s*\(ДВ.*', '', open(rd, encoding='utf-8').readline().lstrip('# ').strip())
                if t:
                    names[genitive(t)] = f'{kind}/{y}/{d}'
    return names


# ---------------------------------------------------------------- amending acts
def issue_index(acts):
    """{"N/YYYY": [acts in that issue of the gazette]} from acts.json and the local folders."""
    idx, known = {}, set()
    # a published act is not a bill any more: "Законопроект за изменение …" is a wrong name in the source
    law = lambda t: re.sub(r'^Законопроект за ', 'Закон за ', cyr(t))
    for a in acts:
        m = re.match(r'^(zakon|kodeks)/(\d{4})/dv(\d+)-', a['path'])
        if m:
            idx.setdefault(f'{int(m.group(3))}/{m.group(2)}', []).append(dict(a, title=law(a['title'])))
            known.add(a['path'])
    for kind in ('zakon', 'kodeks'):
        base = os.path.join(LEX, kind)
        for y in sorted(os.listdir(base)) if os.path.isdir(base) else []:
            for d in os.listdir(os.path.join(base, y)):
                path = f'{kind}/{y}/{d}'
                m = re.match(r'^dv(\d+)-', d)
                if path in known or not m:
                    continue
                rd = os.path.join(base, y, d, 'README.md')
                title = ''
                if os.path.exists(rd):
                    title = law(open(rd, encoding='utf-8').readline().lstrip('# ').strip())
                idx.setdefault(f'{int(m.group(1))}/{y}', []).append(
                    {'path': path, 'title': title, 'kind': kind, 'status': ''})
    return idx


TEXT_CACHE = {}


def amender_text(path):
    if path not in TEXT_CACHE:
        # "1.В чл. 283": the space after the number is missing in some acts
        TEXT_CACHE[path] = re.sub(r'(?m)^(§?\s*\d+[а-я]?\.)(?=[А-Я])', r'\1 ', re.sub(r'(?m)^(§\s*\d+[а-я]?\.\s*В)(?=Закона|Кодекса)', r'\1 ', local_text(path) or ''))
    return TEXT_CACHE[path]


def other_act(block, gen):
    """A § of an amending act that changes some other act: "§ 13. В Административнопроцесуалния кодекс (обн., ..."."""
    m = re.match(r'^\s*§\s*\d+[а-я]?\.\s*(?:В|Във)\s+(?!чл\.|§|ал\.|т\.|глава|раздел|наименованието|заглавието|'
                 r'допълнителн|преходн|заключителн|приложение|целия|текста)(.{0,400})', block, re.S)
    return bool(m and re.search(r'\((?:обн|ДВ)', m.group(1)[:400]) and not named(m.group(1)[:250], gen))


# earlier names of the acts and names that the amending acts use by mistake
ALIAS = {
    'Закона за отбраната и въоръжените сили на Република България': ['Закона за отбраната и въоръжените сили'],
    'Закона за корпоративното подоходно облагане': ['Закона корпоративното подоходно облагане'],
    'Закона за достъп и разкриване на документите и за обявяване на принадлежност на български граждани към Държавна сигурност и разузнавателните служби на Българската народна армия': ['Закона за достъп и разкриване на документите и за обявяване на принадлежност на български граждани към държавна сигурност и разузнавателните служби на българската народна армия', 'Закона за достъп и разкриване на документите и за обявяване на принадлежност на българските граждани към Държавна сигурност и разузнавателните служби на Българската народна армия', 'Закона за достъп и разкриване на документите и обявяване на принадлежност на български граждани към Държавна сигурност и разузнавателните служби на Българската народна армия'],
    'Закона за прилагане на Общата организация на пазарите на земеделски продукти на Европейския съюз': ['Закона за прилагане на Общите организации на пазарите на земеделски продукти на Европейския съюз'],
    'Закона за националната акредитация на органи за оценяване на съответствието': ['Закона за акредитацията, извършвана от Българската служба за акредитация'],
    'Закона за отговорността на държавата и общините за вреди': ['Закона за отговорността на държавата за вреди, причинени на граждани'],
    'Закона за признаване, изпълнение и изпращане на решения за конфискация или отнемане и решения за налагане на финансови санкции': ['Закона за признаване, изпълнение и изпращане на актове за конфискация или отнемане и решения за налагане на финансови санкции'],
    'Закона за икономическите и финансовите отношения с дружествата, регистрирани в юрисдикции с преференциален данъчен режим, свързаните с тях лица и техните действителни собственици': ['Закона за икономическите и финансовите отношения с дружества, регистрирани в юрисдикции с преференциален данъчен режим, свързаните с тях лица и техните действителни собственици', 'Закона за икономическите и финансовите отношения с дружествата, регистрирани в юрисдикции с преференциален данъчен режим, контролираните от тях лица и техните действителни собственици'],
    'Закона за европейската заповед за защита': ['Закона за Европейската заповед за защита'],
    'Закона за управление на средствата от Европейските структурни и инвестиционни фондове': ['Закона за управление на средствата от европейските структурни и инвестиционни фондове', 'Закона за управление на средствата от Европейските фондове при споделено управление'],
    'Закона за независимия финансов одит': ['Закона за независимия финансов одит и изразяването на сигурност по устойчивостта'],
    'Закона за защита на лица, застрашени във връзка с наказателно производство': [
        'Закона за защита на лица, застрашени във връзка с наказателното производство'],
    'Закона за защита от вредното въздействие на химичните вещества и смеси': [
        'Закона за защита от вредното въздействие на химичните вещества, препарати и продукти',
        'Закона за защита от вредното въздействие на химичните вещества и препарати'],
    'Закона за административното регулиране на производството на оптични дискове и матрици': [
        'Закона за административното регулиране на производството и търговията с оптични дискове, матрици и други носители, съдържащи обекти на авторското право и сродните му права',
        'Закона за административното регулиране на производството и търговията с оптични дискове'],
    'Закона за Националния дарителски фонд „13 века България“': [
        'Закона за Националния дарителски фонд "13 века България"', 'Закона за Националния дарителски фонд "13 века българия"'],
    'Закона за дейността на колективните инвестиционни схеми и на други предприятия за колективно инвестиране': [
        'Закона за дейността на колективните инвестиционни схеми и други предприятия за колективно инвестиране'],
    'Закона за устройството на Черноморското крайбрежие': ['Закона за устройство на Черноморското крайбрежие'],
    'Закона за съсловните организации на медицинските сестри, акушерките и асоциираните медицински специалисти, на лекарските асистенти, на зъботехниците и на помощник-фармацевтите': [
        'Закона за съсловните организации на медицинските сестри, акушерките и асоциираните медицински специалисти, на зъботехниците и на помощник-фармацевтите',
        'Закона за съсловните организации на медицинските сестри, акушерките и асоциираните медицински специалисти',
        'Закона за съсловната организация на медицинските сестри, акушерките и асоциираните медицински специалисти'],
    'Закона за насърчаване на инвестициите': ['Закона за чуждестранните инвестиции'],
    'Закона за морските пространства, вътрешните водни пътища и пристанищата на Република България': [
        'Закона за морските пространства на Република България', 'Закона за морските пространства, вътрешните водни пътища'],
    'Закона за мерките и действията по време на извънредното положение, обявено с решение на Народното събрание от 13 март 2020 г., и за преодоляване на последиците': [
        'Закона за мерките и действията по време на извънредното положение, обявено с решение на Народното събрание от 13 март 2020 г. и за преодоляване на последиците',
        'Закона за мерките и действията по време на извънредното положение, обявено с решение на Народното събрание от 13 март 2020 г.'],
    'Закона за съсловните организации на лекарите и на лекарите по дентална медицина': [
        'Закона за съсловните организации на лекарите и стоматолозите', 'Закона за съсловните организации на лекарите и лекарите по дентална медицина'],
    'Закона за електронния документ и електронните удостоверителни услуги': ['Закона за електронния документ и електронния подпис'],
    'Закона за тютюна, тютюневите и свързаните с тях изделия': ['Закона за тютюна и тютюневите изделия'],
    'Закона за търговския регистър и регистъра на юридическите лица с нестопанска цел': ['Закона за търговския регистър'],
    'Закона за нотариусите и нотариалната дейност': ['Закона за нотариусите'],
    'Закона за задължителното депозиране на печатни и други произведения и за обявяване на разпространителите и доставчиците на медийни услуги': [
        'Закона за задължителното депозиране на печатни и други произведения',
        'Закона за задължителното депозиране на екземпляри от печатни и други произведения'],
    'Закона за българските лични документи': ['Закона за българските документи за самоличност'],
    'Закона за защита от домашното насилие': ['Закона за защита срещу домашното насилие'],
    'Закона за защита от дискриминация': ['Закона за защита срещу дискриминацията', 'Закона за защита срещу дискриминация', 'Закона за защита от дискриминацията'],
    'Закона за собствеността и ползването на земеделските земи': ['Закона за собствеността и ползуването на земеделските земи'],
    'Закона за семейни помощи за деца': ['Закона за семейните помощи за деца'],
    'Закона за движението по пътищата': ['Закона за движение по пътищата'],
    'Кодекса за социално осигуряване': ['Кодекса за социалното осигуряване'],
    'Кодекса на търговското корабоплаване': ['Кодекса за търговското корабоплаване'],
    'Кодекса на търговското мореплаване': ['Кодекса за търговското мореплаване'],
}


def name_rx(gen):
    return '(?:' + '|'.join(re.escape(g) for g in [gen] + ALIAS.get(gen, [])) + ')'


def named(text, gen):
    return any(g in text for g in [gen] + ALIAS.get(gen, []))


def own_zid(title, gen):
    """An act for the amendment of the act `gen` ("Законо за", "Закона за" and "именение" are misprints in the source)."""
    return bool(named(title, gen) and (re.match(r'^Закон[оат]? (за )?(изменение|именение|допълнение)', title)
                                      or title.startswith(gen)))  # the record names ДВ, бр. 64/2023 only "Закона за …"


BORN = {}  # {name of the act: its first issue}: an instruction can also name the act by "(обн., ДВ, бр. 42 от 2005 г."

TWINS = {}  # {name of the act: names of the other acts in its first issue}: ЗДС and ЗОС are both in ДВ, бр. 44/1996


def born_in(gen, dv, issues):
    BORN[gen] = dv
    TWINS[gen] = {genitive(a['title']) for a in issues.get(dv, []) if a['title']} - {gen}


def named_by_issue(block, gen):
    if gen not in BORN:
        return False
    n, y = BORN[gen].split('/')
    m = re.match(r'^§\s*\d+[а-я]?\.\s*В(?:ъв)?\s+(?:(?:чл|ал|т|§)[^"„“\n(]{0,90}?\s(?:от|на)\s+)?([А-Я][^"„“\n(]{8,160}?)\s*\(\s*обн\.,?\s*(?:-\s*)?ДВ,?\s*бр\.\s*'
                 + n + r'\s+от\s+(?:\d{1,2}\.\d{1,2}\.)?' + y, block.strip())
    if not m:
        return False
    like = lambda g: difflib.SequenceMatcher(None, m[1].lower(), g.lower()).ratio()
    return like(gen) > max([.8] + [like(g) for g in TWINS.get(gen, ())])


def names_act(text, gen):
    return named(text, gen) or gen in BORN and any(named_by_issue(b, gen) for b in re.findall(r'(?m)^§[^\n]*', text))


def excerpt_for(text, gen, whole):
    """The part of an amending act that changes the act named `gen`."""
    if whole:
        # the decree of the president in front of the act names чл. 98 of the Constitution
        text = re.sub(r'^\s*УКАЗ\b.{0,1500}?\n(?=ЗАКОН\s*\n)', '', text, count=1, flags=re.S)
        # the act's own transitional and final provisions are not changes of the amended act
        cut = re.split(r'\n(?:ПРЕХОДН|ЗАКЛЮЧИТЕЛН|ДОПЪЛНИТЕЛН|Преходн|Заключителн|Допълнителн)[^\n]{0,60}'
                       r'(?:РАЗПОРЕДБ|[Рр]азпоредб)[^\n]{0,40}\n', text + '\n', maxsplit=1)
        blocks = re.split(r'\n(?=§\s*\d+[а-я]?\.)', '\n' + cut[0])
        return '\n'.join(b.strip('\n') for b in blocks if not other_act(b, gen)).strip()
    # the last § ends at the signature: the annexes after it belong to the amending act
    text = re.split(r'\n(?=Законът е приет от )', text, maxsplit=1)[0]
    blocks = re.split(r'\n(?=§\s*\d+[а-я]?\.)', '\n' + text)
    rx = re.compile(r'(?:^|\s)[Вв]ъ?\s+' + name_rx(gen) + r'(?:\s|\s*\(|,)')
    r2 = re.compile(r'^§\s*\d+[а-я]?\.\s*В\s+(?:чл|ал|т|§)(?:[^"„“\n]|["„“][а-я]["“”]){0,90}?\s(?:от|на)\s+' + name_rx(gen) + r'(?:\s|\s*\(|,)')
    # the name must be in the instruction itself, not in the quoted new text of another act
    unquoted = lambda t: t.count('"') % 2 == 0 and len(re.findall('[„“”]', t)) % 2 == 0
    keep = [b.strip() for b in blocks if r2.search(b.strip()) or named_by_issue(b, gen) or any(unquoted(b[:m.start()]) for m in rx.finditer(b[:1500]))]
    return '\n'.join(keep)


Q1, Q2 = '[„"“]', '[“"”]'
REPL = re.compile(r'(?:думите|думата|текстът|текста|числото|цифрата|изразът|абревиатурата|съкращението|буквата)\s+'
                  + Q1 + r'([^"“”„]{1,300})' + Q2 + r'\s+се\s+заменя(?:т)?\s+с\s+' + Q1 + r'([^"“”„]{1,300})' + Q2)
TARGET = re.compile(r'(?:чл\.|[Чч]лен)\s*(\d+)([а-я]{0,2}(?:(?<=[а-я])\d{1,2})?)(?![а-я\d])')
BEFORE = re.compile(r'["„“”].*', re.S)  # the instruction itself, without the new text


def parse_ops(excerpt):
    ops = []
    items = re.split(r'\n(?=(?:§\s*\d+[а-я]?\.|\d+\.\s|[а-я]\)\s))', '\n' + excerpt)
    last_art = None
    for it in items:
        s = it.strip()
        if s.startswith('§'):
            last_art = None
        if not s or re.search(r'се правят следните (изменения|допълнения)', s[:400]) and len(s) < 400:
            m = TARGET.search(BEFORE.sub('', s))
            if m:
                last_art = m.group(1) + m.group(2)
            continue
        m = TARGET.search(BEFORE.sub('', re.sub(r'\(обн[^()]*(?:\([^()]*\)[^()]*)*\)', '', s))[:300])  # not in the quoted new text
        art = (m.group(1) + m.group(2)) if m else last_art
        if re.match(r'^(§\s*\d+[а-я]?\.\s*)?(В |Член|Чл\.|Създава|Отменя|Наименованието|Заглавието)', s) and m:
            last_art = art
        kind = None
        bare = re.sub(r'\(обн[^()]*(?:\([^()]*\)[^()]*)*\)', '', s)  # without the long list of issues
        head = bare[:500]
        if REPL.search(head):
            kind = 'replace'
        elif re.search(r'се\s+отменя(т)?\b|Отменя(т)? се', head):
            kind = 'repeal'
        elif re.search(r'се\s+заличава(т)?|Заличава(т)? се', head):
            kind = 'delete'
        elif re.search(r'се\s+(създава|създават|добавя|добавят)|(Създава|Създават|Добавя|Добавят) се', head):
            kind = 'add'
        elif re.search(r'се\s+изменя(т)?\s+(така|както)|Изменя се', head):
            kind = 'rewrite'
        if not kind:
            continue
        op = {'k': kind, 'a': art, 't': bare[:700]}
        if kind == 'replace':
            op['p'] = [list(x) for x in REPL.findall(s)][:6]
        ops.append(op)
    return ops


def art_label(a):
    return 'чл. ' + a if a else 'общи текстове'


def unit_label(k):
    if art_num(k):
        return 'чл. ' + art_num(k)
    m = re.match(r'^art-(\d+)(?:-(\d+))?', k)
    if m:
        return 'чл. ' + str(int(m.group(1))) + (LET[int(m.group(2)) - 1] if m.group(2) else '')
    m = re.match(r'^par-\w+-(\d+)([а-я]?)', k)
    if m:
        return '§ ' + str(int(m.group(1))) + m.group(2)
    m = re.match(r'^prehodni-(\d+)', k)
    return ('§ ' + m.group(1) + ' от преходните разпоредби') if m else k


# Dates of the gazette issues that amended the Constitution (the consolidated text gives only the
# issue numbers; dates from the git trailers "Published:" and from the notes in the text).
KRB_DATES = {'85/2003': '2003-09-26', '18/2005': '2005-02-25', '27/2006': '2006-03-31', '78/2006': '2006-09-26',
             '12/2007': '2007-02-06', '100/2015': '2015-12-18', '106/2023': '2023-12-22', '66/2024': '2024-08-06'}


def summary(ev, ops, touched):
    kinds = {}
    for o in ops:
        kinds.setdefault(o['k'], set()).add(o['a'])
    parts = []
    names = {'rewrite': 'изменени', 'replace': 'сменени думи', 'add': 'добавени текстове', 'repeal': 'отменени',
             'delete': 'заличени думи'}
    for k in ('rewrite', 'replace', 'add', 'repeal', 'delete'):
        if k in kinds:
            arts = sorted({a for a in kinds[k] if a}, key=lambda x: (int(re.match(r'\d+', x).group()), x))
            if arts:
                show = ', '.join(arts[:6]) + (f' и още {len(arts) - 6}' if len(arts) > 6 else '')
                parts.append(f'{names[k]} в чл. {show}')
    s = '; '.join(parts)
    ex = next((o for o in ops if o['k'] == 'replace' and o.get('p')), None)
    if ex and len(ex['p'][0][0]) < 80 and len(ex['p'][0][1]) < 80:
        if not s:  # only a change "навсякъде в закона"
            s = 'сменени думи навсякъде в текста'
        where = f'в {art_label(ex["a"])} ' if ex.get('a') else ''
        s += f'. Например {where}„{ex["p"][0][0]}“ става „{ex["p"][0][1]}“'
    if not s and touched:
        names = [unit_label(k) for k in touched if not k.startswith('h-')] or ['заглавия в текста']  # headings have no short name
        s = ('Променен е ' if len(names) == 1 else 'Променени са ') + ', '.join(names[:6]) + \
            (f' и още {len(names) - 6}' if len(names) > 6 else '') + '. Какво точно, не е известно: ' + \
            ('указанията не са разчетени' if ev.get('by') else 'изменящият закон не е в източника')
    return (s[:1].upper() + s[1:] + '.') if s else ''


# ---------------------------------------------------------------- one act
def act_versions_from_git(path):
    """Text commits of `path`, oldest first: [(sha, author, trailers, subject, files)]."""
    out = []
    for c in reversed(gh_json(f'{REPO}/commits?path={urllib.parse.quote(path)}&per_page=100')):
        body = c['commit']['message']
        t = {}
        for line in body.splitlines():
            if ': ' in line:
                k, v = line.split(': ', 1)
                t.setdefault(k, v)
        if t.get('Kind') in TEXT_KINDS:
            files = [f['filename'] for f in gh_json(f"{REPO}/commits/{c['sha']}").get('files', [])]
            out.append((c['sha'], c['commit']['author']['name'], t, body.splitlines()[0], files))
    return out


def dv_ref(s):
    m = re.search(r'ДВ,?\s*бр\.\s*(\d+)\s*(?:от|/)\s*(\d{4})', s or '')
    return f'{int(m.group(1))}/{m.group(2)}' if m else None


def commit_label(kind, subj, law):
    if kind == 'consolidated':
        m = re.search(r'as of ДВ бр\. (\d+)/(\d{4}) \(([^)]*)\)', subj)
        src = re.sub(r'\s*\(.*', '', m.group(3)) if m else ''
        return (f'Консолидиран текст до ДВ, бр. {m.group(1)}/{m.group(2)}' if m else 'Консолидиран текст'), \
            'Консолидиран текст' + (f', {src}' if src else '')
    if kind == 'amendment':
        m = re.search(r'amended by (.*)$', subj)
        return (f'Изменение, ДВ, бр. {law}' if law else 'Изменение'), (m.group(1) if m else subj)
    if kind == 'court':
        return f'Решение на КС, ДВ, бр. {law}', 'Решение на Конституционния съд'
    if kind == 'publisher':
        return ('Неизяснена промяна в източника' if 'unexplained' in subj else 'Най-старата налична редакция'), \
            'Консолидиран текст на Народното събрание'
    if kind == 'law' and subj.startswith('КРБ'):
        return f'Изменение, ДВ, бр. {law}', 'Закон за изменение и допълнение на Конституцията'
    return (f'Текст при приемането, ДВ, бр. {law}' if law else 'Текст при приемането'), 'Обнародван текст'


def constitution_units(text, key):
    return text


def read_event(rec, gen, path, issues):
    """Fills by/also/ops/ex/sum of the amendment `rec` from the acts in its issue."""
    is_zid = lambda a: own_zid(a['title'], gen)
    # every act in this issue that changes the act: its own amending act and the transitional and final
    # provisions of other acts ("§ 11. В Кодекса за ... се правят следните изменения")
    found, seen = [], set()
    for a in sorted(issues.get(rec['dv'], []), key=lambda a: 0 if is_zid(a) else 1):
        if a['path'] in seen or a['path'] == path:
            continue
        seen.add(a['path'])
        tx = amender_text(a['path'])
        if not tx:
            continue
        if is_zid(a):
            ex = excerpt_for(tx, gen, True)
        elif names_act(tx, gen):
            ex = excerpt_for(tx, gen, False)
        else:
            ex = ''
        if ex and all(ex != x for _, x in found):  # the record keeps some acts twice
            found.append((a, ex))
    if found:
        a, ex = found[0]
        ops = [o for _, x in found for o in parse_ops(x)]
        rec['by'] = {'title': a['title'], 'path': a['path']}
        if len(found) > 1:
            rec['also'] = [{'title': b['title'], 'path': b['path']} for b, _ in found[1:]]
        rec['ops'] = ops
        rec['ex'] = '\n\n'.join(x for _, x in found)[:6000]
        rec['sum'] = summary(rec, ops, rec['touched'])


def build_act(path, kind, acts, issues, cat, commits=None):
    commits = commits or act_versions_from_git(path)
    cs, files, order, intros = [], {}, [], []
    for ci, (sha, author, t, subj, cfiles) in enumerate(commits):
        law = dv_ref(subj) or dv_ref(t.get('Law', ''))
        lab, kname = commit_label(t['Kind'], subj, law)
        cs.append({'sha': sha, 'date': t.get('In-force'), 'kind': t['Kind'], 'law': law, 'label': lab, 'kname': kname})
        if path == 'konstitutsiya':
            intro = []
            units = sorted(((k, v[-1]['text']) for k, v in const_state(ci).items()), key=lambda u: const_ord(u[0]))
        else:
            intro, units = split(text_at(sha, path, cfiles))
            units = fix_units(units)
        intros.append(intro)
        keys = [k for k, _ in units]
        if not order:
            order = keys[:]
        else:
            new_order = keys[:]
            for i, k in enumerate(order):
                if k not in new_order:
                    prev = next((order[j] for j in range(i - 1, -1, -1) if order[j] in new_order), None)
                    new_order.insert(new_order.index(prev) + 1 if prev else 0, k)
            order = new_order
        present = set(keys)
        for k, tx in units:
            vs = files.setdefault(k, [])
            if not vs or vs[-1]['text'] != tx:
                vs.append({'ci': ci, 'text': tx})
        for k, vs in files.items():
            if k not in present and vs[-1]['text'] is not None:
                vs.append({'ci': ci, 'text': None})
    latest = {k: vs[-1]['text'] for k, vs in files.items()}
    nidx = notes_index(latest)
    gaz = gazette_line(intros[-1])
    if not gaz and gazette_line_short(intros[-1]):  # the line has the dates, the notes have more issues
        line = {e['dv']: e for e in gazette_line_short(intros[-1])}
        gaz = [line.get(dv, {'what': 'изм.', 'dv': dv, 'date': None}) for dv in sorted(
            set(line) | {d for d in nidx if int(d.split('/')[1]) >= 1991}, key=lambda d: (int(d.split('/')[1]), int(d.split('/')[0])))]
    if not gaz:  # the Constitution: the events are the notes themselves
        seen = sorted((dv for dv in nidx if int(dv.split('/')[1]) >= 1991), key=lambda dv: (dv.split('/')[1], int(dv.split('/')[0])))
        gaz = [{'what': 'изм.', 'dv': dv, 'date': KRB_DATES.get(dv)} for dv in seen]
    first = re.sub(r'\s+В сила от.*', '', intros[-1][0]) if intros[-1] else ''
    named = [c[1] for c in commits if c[2].get('Kind') in ('consolidated', 'as-enacted', 'law') and c[1] != 'Lexifina']
    title = named[-1] if named else first.title()
    if path == 'konstitutsiya':
        title = 'Конституция на Република България'
    title = re.sub(r'\s*\(ДВ.*', '', title)
    gen = 'Конституцията на Република България' if path == 'konstitutsiya' else genitive(title)
    amend = []
    for ev in gaz:
        y = int(ev['dv'].split('/')[1])
        rec = {**ev, 'touched': nidx.get(ev['dv'], [])}
        if y >= 2003:
            read_event(rec, gen, path, issues)
        if 'sum' not in rec and rec['touched']:
            rec['sum'] = summary(ev, [], rec['touched'])
        amend.append(rec)
    slug = path.replace('/', '-') if path != 'konstitutsiya' else 'konstitutsiya'
    if kind and not slug.startswith(kind):
        slug = kind + '-' + slug
    return {'slug': slug, 'path': path, 'kind': kind, 'title': title, 'gen': gen, 'commits': cs,
            'order': order, 'files': files, 'amend': amend, 'intro': intros[-1][:2]}


KRB = None


def const_state(ci):
    """Constitution files as they stood after commit ci (from krb.json, built from git history)."""
    out = {}
    for k, vs in KRB['files'].items():
        got = [v for v in vs if KRB['ci'][v['sha']] <= ci]
        if got:
            out[k] = [{'text': got[-1]['text']}]
    return out


def const_ord(k):
    if k == 'preambyl':
        return -1
    m = re.match(r'^prehodni-(\d+)', k)
    if m:
        return 10 ** 6 + int(m.group(1))
    m = re.match(r'^art-(\d+)(?:-(\d+))?(?:-0-heading-(\d+))?', k)
    return int(m.group(1)) * 1000 + (-10 + int(m.group(3)) if m.group(3) else int(m.group(2) or 0))


def dv_order(dv):
    n, y = map(int, dv.split('/'))
    return y, n


def index_entry(a, kind, kb):
    last = max(a['amend'], key=lambda e: dv_order(e['dv']), default=None)
    return {'slug': a['slug'], 'title': a['title'], 'gen': a['gen'], 'kind': kind or 'konstitutsiya', 'path': a['path'],
            'versions': len(a['commits']), 'arts': sum(1 for k in a['order'] if k.startswith('art-')),
            'from': a['commits'][0]['date'], 'latest': a['commits'][-1]['date'],
            'amend': len(a['amend']) - (a['slug'] != 'konstitutsiya'),  # the first one is the act itself
            'found': sum(1 for e in a['amend'] if e.get('by')),
            'last': {k: last[k] for k in ('date', 'dv', 'sum') if k in last} if last else None, 'kb': kb}


def finish_index(index, cat):
    """Adds the links between the acts to `index`; returns the latest amendments of all acts."""
    recent = []
    for it in index:
        a = json.load(open(os.path.join(OUT, it['slug'] + '.json'), encoding='utf-8'))
        for e in a['amend']:
            if e.get('sum'):
                recent.append({'slug': it['slug'], 'title': it['title'], 'date': e.get('date'), 'dv': e['dv'],
                               'sum': e['sum'], 'by': e.get('by', {}).get('title')})
    recent.sort(key=lambda r: dv_order(r['dv']), reverse=True)
    # links between acts: how often each act names another one in its latest text
    names = sorted(cat.items(), key=lambda x: -len(x[0]))
    rx = re.compile('|'.join(re.escape(g) for g, _ in names if len(g) > 12) + '|Конституцията')
    by_gen = dict(names)
    by_gen['Конституцията'] = 'konstitutsiya'
    site = {it['path']: it['slug'] for it in index}
    for it in index:
        a = json.load(open(os.path.join(OUT, it['slug'] + '.json'), encoding='utf-8'))
        text = chr(10).join(vs[-1]['text'] or '' for vs in a['files'].values())
        cnt = {}
        for m in rx.finditer(text):
            p = by_gen.get(m.group(0))
            if p and p != it['path']:
                cnt[p] = cnt.get(p, 0) + 1
        it['out'] = sorted(([p, n] for p, n in cnt.items()), key=lambda x: -x[1])[:60]
    for it in index:
        it['in'] = sorted(([o['slug'], dict(o['out']).get(it['path'], 0)] for o in index
                           if dict(o['out']).get(it['path'])), key=lambda x: -x[1])
    return recent


def main():
    global KRB
    KRB = json.load(open(os.environ['KRB_JSON'], encoding='utf-8'))
    KRB['ci'] = {c['sha']: i for i, c in enumerate(KRB['commits'])}
    acts = json.load(open(os.environ.get('ACTS_JSON') or os.path.join(LEX, 'data', 'acts.json'), encoding='utf-8'))['acts']
    issues = issue_index(acts)
    cat = catalogue(acts)
    os.makedirs(OUT, exist_ok=True)
    index = []
    jobs = [('konstitutsiya', '')] + [('kodeks/' + d, 'kodeks') for d in CODES] + [('zakon/' + d, 'zakon') for d in LAWS]
    for path, kind in jobs:
        a = build_act(path, kind, acts, issues, cat)
        cat[a['gen']] = a['path']
        fn = a['slug'] + '.json'
        json.dump(a, open(os.path.join(OUT, fn), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
        index.append(index_entry(a, kind, os.path.getsize(os.path.join(OUT, fn)) // 1024))
        print(f"{a['title'][:45]:45} | версии {len(a['commits']):2} | членове {index[-1]['arts']:4} | изменения {len(a['amend']):3}, "
              f"намерени {index[-1]['found']:3} | {index[-1]['kb']} KB", flush=True)
    recent = finish_index(index, cat)
    links = sorted(([g, p] for g, p in cat.items() if len(g) > 12), key=lambda x: -len(x[0]))
    json.dump({'acts': index, 'recent': recent[:40], 'links': links, 'gh': GH, 'built': __import__('datetime').date.today().isoformat()},
              open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('index.json:', len(index), 'акта,', len(links), 'имена за връзки')


if __name__ == '__main__':
    main()
