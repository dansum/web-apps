"""RSS feeds, topics and the change list per article, from the data of build_data.py and consolidate.py.

    python tools/zakon/feeds.py docs/zakon

Writes:
- rss/vsichki.xml, rss/<act>.xml, rss/tema-<topic>.xml: the latest amendments;
- data/teme.json: the latest amendments by topic ("Какво се промени за мен");
- data/ch/<act>.json: {article: [[date, ДВ]]}, for the articles a visitor follows.

Reads data/titles.json: {act: {ДВ: title}}, the short titles written by AI. New amendments have no title until one is added there.
"""
import datetime
import email.utils
import json
import os
import re
import sys
from xml.sax.saxutils import escape


def dv_order(dv):
    n, y = map(int, dv.split('/'))
    return y, n

def write_rss(path, text):
    """Leaves the file as it is when only the date of the build is new."""
    core = lambda t: re.sub(r'<lastBuildDate>.*?</lastBuildDate>', '', t)
    if not os.path.exists(path) or core(open(path, encoding='utf-8').read()) != core(text):
        open(path, 'w', encoding='utf-8').write(text)


SITE = 'https://dansum.github.io/web-apps/zakon/'
LET = 'абвгдежзиклмнопрстуфхцчшщюя'
N_FEED = 50

TOPICS = [
    ('danatsi', 'Данъци', 'Данък върху доходите, ДДС, корпоративен данък, местни данъци и такси, данъчни проверки и ревизии, митници.',
     ['zakon-2006-dv063-zdvds', 'zakon-2006-dv095-2858', 'zakon-2006-dv105-3005', 'zakon-1997-dv117-zmdt', 'kodeks-2005-dv105-1225', 'zakon-1998-dv015-zm']),
    ('trud', 'Труд и осигуряване', 'Трудови договори, отпуски, заплати, безопасност на работа, стачки и колективни спорове, безработица, пенсии и обезщетения.',
     ['kodeks-1986-dv026-kt', 'kodeks-1999-dv110-65242', 'zakon-2001-dv112-znz', 'zakon-1997-dv124-zzbut', 'zakon-1990-dv021-zukts']),
    ('obrazovanie', 'Училище и университет', 'Детски градини, училища, учители, учебници, матури, професионално обучение, висше образование, студенти, такси и стипендии.',
     ['zakon-2015-dv079-15077', 'zakon-1999-dv068-zpoo', 'zakon-1995-dv112-zvo']),
    ('shofirane', 'Шофиране и транспорт', 'Правила за движение, книжки, глоби и наказателни точки, пътища, винетки и тол такси, автобуси, таксита и превоз на товари, влакове, кораби и пристанища.',
     ['zakon-1999-dv020-zdp', 'zakon-2000-dv026-zp', 'zakon-1999-dv082-zap', 'zakon-2000-dv097-zzht', 'zakon-2000-dv012-zmpvvpp']),
    ('zdrave', 'Здраве', 'Права на пациентите, болници, болнични и ТЕЛК, здравни вноски, какво плаща здравната каса, пушене, епидемии, мерки по време на извънредното положение, безопасни храни, наркотици (наркотични вещества), лекарски и зъболекарски съюз.',
     ['zakon-2004-dv070-19423', 'zakon-1998-dv070-zzo', 'zakon-1999-dv062-zlz', 'zakon-1999-dv030-zkvnvp', 'zakon-1998-dv083-zsolldmzidbg', 'zakon-2020-dv052-77797', 'zakon-2020-dv028-zmdvipornsmg']),
    ('imoti', 'Строителство и имоти', 'Строителни разрешения, устройство на територията, етажна собственост, кадастър, вписване на имоти, данък върху имотите.',
     ['zakon-2001-dv001-zut', 'zakon-2009-dv006-14584', 'zakon-2000-dv034-zkir', 'zakon-1997-dv117-zmdt']),
    ('semeystvo', 'Семейство и наследство', 'Брак, развод, деца, детски помощи, закрила на детето, издръжка и наследяване.',
     ['kodeks-2009-dv047-22498', 'zakon-2002-dv032-zspd', 'zakon-2000-dv048-zzd', 'zakon-1949-dv022-zn']),
    ('podkrepa', 'Социални услуги и увреждания', 'Социални помощи, подкрепа за хора с увреждания, помощни средства, достъпна среда, лична помощ, асистенти, социални услуги и обезщетения за репресирани.',
     ['zakon-1998-dv056-zsp', 'zakon-2018-dv105-78250', 'zakon-2019-dv024-156809', 'zakon-1991-dv050-zpgrrl', 'zakon-2018-dv105-78259']),
    ('potrebiteli', 'Потребители', 'Покупки, гаранции, връщане на стоки, реклама и нелоялни търговски практики, пощи и колетни пратки, тютюневи изделия, потребителски кредити, ток, парно и газ, туризъм.',
     ['zakon-2005-dv099-1115', 'zakon-2000-dv064-zpu', 'zakon-1993-dv101-zttsti', 'zakon-2010-dv018-9663', 'zakon-2003-dv107-ze', 'zakon-2013-dv030-14039']),
    ('biznes', 'Договори, фирми и НПО', 'Договори, търговци, фирми, търговски регистър, нотариуси, малки и социални предприятия, обществени поръчки, застраховки, сдружения и фондации, инвестиции, разрешения и лицензи.',
     ['zakon-1950-dv275-zzd', 'zakon-1991-dv048-tz', 'zakon-2016-dv013-15520', 'kodeks-2015-dv102-15535', 'zakon-2000-dv081-zyulnts', 'zakon-2006-dv034-ztrryulntszi', 'zakon-1996-dv104-znndzidbg', 'zakon-1999-dv084-zmsp', 'zakon-2018-dv091-zpssi', 'zakon-1996-dv100-zoz', 'zakon-1997-dv097-znizidbg', 'zakon-2003-dv055-zoarakvsd']),
    ('dokumenti', 'Документи и гражданство', 'Лични карти, паспорти, шофьорски книжки, адресна регистрация, имена, българско гражданство, визи и пребиваване на чужденци, убежище и бежанци.',
     ['zakon-1998-dv093-zbldzidbg', 'zakon-1999-dv067-zgr', 'zakon-1998-dv136-zbg', 'zakon-1998-dv153-zch', 'zakon-2002-dv054-zub']),
    ('zashtita', 'Дискриминация, насилие и трафик на хора', 'Равно третиране, жалби пред комисията, домашно насилие, трафик на хора, заповеди за защита и помощ за пострадалите.',
     ['zakon-2003-dv086-zzdzidbg', 'zakon-2005-dv027-zzdnzidbgsg', 'zakon-2003-dv046-zbth']),
    ('obshtina', 'Община и администрация', 'Кмет, общински съвет, области и населени места, общински и държавни имоти, министерства, държавни служители, конкурси, електронен подпис и електронни услуги, омбудсман, референдуми и подписки, как се пишат законите.',
     ['zakon-1991-dv077-zmsma', 'zakon-1999-dv067-zds', 'zakon-2007-dv046-zeu', 'zakon-2003-dv048-106191', 'zakon-1996-dv044-zos', 'zakon-1996-dv044-zds', 'zakon-1998-dv130-za', 'zakon-1995-dv063-zatu', 'zakon-2001-dv034-zedeuuzidbg', 'zakon-1973-dv027-zna', 'zakon-2009-dv044-21933']),
    ('kultura', 'Култура, медии и спорт', 'Радио и телевизия, реклама, авторски права, книги и филми, читалища, библиотеки, паметници, музеи и археология, спорт и антидопинг.',
     ['zakon-1998-dv138-zrt', 'zakon-1993-dv056-zapsmp', 'zakon-1996-dv089-znch', 'zakon-2009-dv042-zob', 'zakon-2018-dv086-zfvs', 'zakon-2009-dv019-zkn', 'zakon-1999-dv050-zzrk', 'zakon-2000-dv108-zzdpdpordmuz']),
    ('priroda', 'Природа, води и земя', 'Околна среда, екологична оценка, реки, язовири, минерални води, чист въздух, защитени територии, растения и животни, лов и риболов, земеделски земи и пасища, гори, отпадъци, субсидии за земеделие, животни, кучета и котки, ветеринари и пчели.',
     ['zakon-2002-dv091-zoos', 'zakon-1999-dv067-zv', 'zakon-1991-dv017-zspzz', 'zakon-1996-dv035-zozz', 'zakon-1998-dv133-zzt', 'zakon-2002-dv077-zbr', 'zakon-1996-dv045-zchav', 'zakon-2000-dv078-zlod', 'zakon-2001-dv041-zra', 'zakon-2012-dv053-13631', 'zakon-2011-dv019-10047', 'zakon-1998-dv058-zpzp', 'zakon-2005-dv087-zvd', 'zakon-2000-dv065-zzh', 'zakon-2003-dv057-zp', 'zakon-2008-dv013-4750']),
    ('danni', 'Лични данни и информация', 'Защита на личните данни, достъп до обществена информация, класифицирана информация и подслушване от службите.',
     ['zakon-2002-dv001-zzld', 'zakon-2000-dv055-zdoi', 'zakon-2002-dv045-zzki', 'zakon-1997-dv095-zsrs']),
    ('sad', 'Съд и наказания', 'Престъпления и наказания, глоби и актове, дела пред съда, жалби срещу администрацията, обезщетения от държавата, прояви на непълнолетни, съдии и прокурори, адвокати и безплатна правна помощ.',
     ['zakon-1969-dv092-zann', 'kodeks-1968-dv026-nk', 'kodeks-2005-dv086-973', 'kodeks-2007-dv059-3951', 'kodeks-2006-dv030-1655', 'zakon-1988-dv060-zodovzidbgsg', 'zakon-1958-dv013-zbsppmnziibg', 'zakon-2007-dv064-4034', 'zakon-2004-dv055-19994', 'zakon-2005-dv079-891']),
    ('izbori', 'Избори', 'Как се гласува и как се провеждат изборите, политически партии и субсидии.',
     ['kodeks-2014-dv019-82965', 'konstitutsiya', 'zakon-2005-dv028-15118']),
    ('sigurnost', 'Полиция и отбрана', 'Полиция, пожарна, Министерството на вътрешните работи, армия, военнослужещи и резерв.',
     ['zakon-2014-dv053-14662', 'zakon-2009-dv035-zovs']),
    ('banki', 'Банки и пари', 'Банки, влогове, Българската народна банка, еврото, валута, акции, облигации и фондове.',
     ['zakon-2006-dv059-zki', 'zakon-2024-dv013-zbnb', 'zakon-1999-dv083-vz', 'zakon-1999-dv114-zpptsk']),
]


def label(k):
    p = k.split('-')
    if p[0] == 'art' and len(p) in (2, 3, 4) and all(x.isdigit() for x in p[1:]):
        return 'чл. ' + str(int(p[1])) + (LET[int(p[2]) - 1] if len(p) > 2 else '') + (str(int(p[3])) if len(p) > 3 else '')
    if p[0] == 'par' and len(p) == 2 and p[1].isdigit():
        return '§ ' + str(int(p[1]))
    return None


def fmt(d):
    return f'{d[8:10]}.{d[5:7]}.{d[:4]}'


def force_text(ef):
    if not ef:
        return ''
    d, lab, exc = ef
    more = ' За някои части датата е друга.' if exc else ''
    if d and lab == 'k':
        return f'В сила от {fmt(d)} (3 дни след обнародването).{more}'
    if d:
        return f'В сила от {fmt(d)}.{more}'
    if lab == 'k':
        return f'В сила 3 дни след обнародването.{more}'
    if lab:
        return f'В сила {lab}.{more}'
    return ''


def items_of(data, slug, title):
    a = json.load(open(os.path.join(data, slug + '.json'), encoding='utf-8'))
    hp = os.path.join(data, slug + '.hist.json')
    ef = json.load(open(hp, encoding='utf-8')).get('ef', []) if os.path.exists(hp) else []
    out, ch = [], {}
    for i, e in enumerate(a['amend']):
        labs = [x for x in (label(k) for k in e.get('touched', [])) if x]
        for k in e.get('touched', []):
            if e.get('date'):
                ch.setdefault(k, []).append([e['date'], e['dv']])
        if i == 0:
            continue
        out.append({'slug': slug, 'title': title, 'date': e.get('date'), 'dv': e['dv'], 'what': e.get('what', ''),
                    'sum': e.get('sum', ''), 'by': (e.get('by') or {}).get('title'),
                    'arts': labs[:12], 'more': max(0, len(labs) - 12),
                    'force': force_text(ef[i] if i < len(ef) else None)})
    return out, ch


def link(it):
    return f"{SITE}#{it['slug']}/!izm@{it['dv'].replace('/', '-')}"


TITLES = {}


def ttl(it):
    return TITLES.get(it['slug'], {}).get(it['dv'], '')


def rss(path, title, desc, page, items):
    now = email.utils.format_datetime(datetime.datetime.now(datetime.timezone.utc))
    xs = []
    for it in [x for x in items if x['date']][:N_FEED]:  # an item of a feed needs a date
        d = datetime.datetime.fromisoformat(it['date']).replace(hour=12, tzinfo=datetime.timezone.utc)
        body = ' '.join(x for x in [
            it['sum'],
            ('Засегнати: ' + ', '.join(it['arts']) + (f' и още {it["more"]}' if it['more'] else '') + '.') if it['arts'] else '',
            it['force'],
            ('Изменящ акт: ' + it['by'] + '.') if it['by'] else '',
            'Заглавието е анализирано от ИИ и затова може да е грешно.' if ttl(it) else '',
        ] if x)
        xs.append(f"""  <item>
    <title>{escape(it['title'])}: {escape(ttl(it) or 'изменение')} (ДВ, бр. {escape(it['dv'])})</title>
    <link>{escape(link(it))}</link>
    <guid isPermaLink="true">{escape(link(it))}</guid>
    <pubDate>{email.utils.format_datetime(d)}</pubDate>
    <description>{escape(body)}</description>
  </item>""")
    xml = f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>{escape(title)}</title>
  <link>{escape(page)}</link>
  <atom:link href="{escape(SITE + path)}" rel="self" type="application/rss+xml"/>
  <description>{escape(desc)}</description>
  <language>bg</language>
  <lastBuildDate>{now}</lastBuildDate>
{chr(10).join(xs)}
</channel>
</rss>
"""
    return xml


def captions(data, slug):
    """[[key, "Чл. 155", caption]] of the latest text: the search on the home page."""
    a = json.load(open(os.path.join(data, slug + '.json'), encoding='utf-8'))
    tx = {k: next((v['text'] for v in reversed(vs) if v['text']), None) for k, vs in a['files'].items()}
    if a.get('enacted'):
        for k, vs in json.load(open(os.path.join(data, slug + '.hist.json'), encoding='utf-8'))['u'].items():
            tx[k] = next((t for _, t in reversed(vs) if isinstance(t, str)), None)
    out = []
    for k, t in tx.items():
        m = re.match(r'# (Чл\. ?\S+)\s*\n## (.+)', t or '')
        if m and k.startswith('art-') and '⟨?⟩' not in m[2]:
            out.append([k, m[1], m[2].strip()])
    return sorted(out)


def main():
    root = sys.argv[1]
    data = os.path.join(root, 'data')
    idx = json.load(open(os.path.join(data, 'index.json'), encoding='utf-8'))
    tp = os.path.join(data, 'titles.json')
    if os.path.exists(tp):
        TITLES.update(json.load(open(tp, encoding='utf-8')))
    os.makedirs(os.path.join(root, 'rss'), exist_ok=True)
    os.makedirs(os.path.join(data, 'ch'), exist_ok=True)
    by_slug, allit = {}, []
    for a in idx['acts']:
        its, ch = items_of(data, a['slug'], a['title'])
        its.sort(key=lambda x: dv_order(x['dv']), reverse=True)
        by_slug[a['slug']] = its
        allit += its
        json.dump(ch, open(os.path.join(data, 'ch', a['slug'] + '.json'), 'w', encoding='utf-8'),
                  ensure_ascii=False, separators=(',', ':'))
        write_rss(os.path.join(root, 'rss', a['slug'] + '.xml'), rss(
            f"rss/{a['slug']}.xml", f"{a['title']} · Законите във времето",
            f"Изменения на {a['title']} според „Държавен вестник“.", f"{SITE}#{a['slug']}/!izm", its))
    caps = {a['slug']: captions(data, a['slug']) for a in idx['acts'] if not a.get('till')}
    json.dump({s: c for s, c in caps.items() if c}, open(os.path.join(data, 'caps.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    allit.sort(key=lambda x: dv_order(x['dv']), reverse=True)
    write_rss(os.path.join(root, 'rss', 'vsichki.xml'), rss(
        'rss/vsichki.xml', 'Законите във времето: всички изменения',
        'Изменения на Конституцията, кодексите и законите на сайта според „Държавен вестник“.', SITE, allit))
    teme = []
    for tid, name, desc, slugs in TOPICS:
        slugs = [s for s in slugs if s in by_slug]
        its = sorted((x for s in slugs for x in by_slug[s]), key=lambda x: dv_order(x['dv']), reverse=True)
        teme.append({'id': tid, 'name': name, 'desc': desc, 'acts': slugs, 'items': its[:20]})
        write_rss(os.path.join(root, 'rss', f'tema-{tid}.xml'), rss(
            f'rss/tema-{tid}.xml', f'{name} · Законите във времето', desc, f'{SITE}#teme/{tid}', its))
    json.dump(teme, open(os.path.join(data, 'teme.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('rss:', len(idx['acts']) + 1 + len(TOPICS), 'емисии; теми:', len(teme))


if __name__ == '__main__':
    main()
