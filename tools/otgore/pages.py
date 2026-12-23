#!/usr/bin/env python3
"""Прави docs/otgore/sgradi.html, zelenina.html, stroezh.html, deca.html, ogledi.html и versii.html (и signali.csv, signali.geojson) от showcase.json, stroezh.json, deca.json и текстовете по-долу.
    python3 tools/otgore/pages.py
"""
import json, os, html, re, csv

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'otgore')
S = json.load(open(os.path.join(D, 'showcase.json')))
W = json.load(open(os.path.join(D, 'wind.json')))
CITY = {'sofia': 'София', 'varna': 'Варна', 'byala': 'Бяла'}
KIND = {'school': 'Училище', 'kindergarten': 'Детска градина', 'hospital': 'Болница', 'public': 'Обществена сграда'}
NAV = [('./', 'Начална'), ('./?demo=1', 'Демо'), ('sgradi.html', '10 сгради'), ('primer.html', 'Подробен пример'),
       ('deca.html', 'Деца'), ('stroezh.html', 'Строеж'), ('zelenina.html', 'Зеленина'), ('ogledi.html', 'Огледи'), ('postignato.html', 'Напредък'), ('versii.html', 'Версии')]
SITE = 'https://dansum.github.io/web-apps/otgore/'
OG = {'sgradi.html': 'og-sgradi.jpg', 'zelenina.html': 'og-zelenina.jpg'}
DFG = ('<a class="dfg" href="https://data-for-good.bg/" target="_blank" rel="noopener" aria-label="Данни за добро">'
       '<span class="r"><b>данни</b><span>Образование</span></span><span class="r"><b>за</b><span>Демокрация и</span></span>'
       '<span class="r g"><b>добро</b><span>Околна среда</span></span></a>')


def nav(cur):
    return ('<nav class="snav" aria-label="Страници"><div class="snav-in">' +
            ''.join(f'<a href="{h}"' + (' aria-current="page"' if h == cur else '') + f'>{t}</a>' for h, t in NAV) +
            '</div></nav>')


def ru(x, d=1):
    """Число с десетична запетая."""
    return f'{x:.{d}f}'.replace('.', ',')


def dmy(d):
    y, m, dd = d.split('-'); return f'{dd}.{m}.{y}'


def og(cur, title, desc):
    u = SITE + ('' if cur == './' else cur)
    return (f'<!-- og --><meta property="og:type" content="website"><meta property="og:locale" content="bg_BG"><meta property="og:title" content="{title}">'
            f'<meta property="og:description" content="{desc}"><meta property="og:url" content="{u}"><meta property="og:image" content="{SITE}img/{OG.get(cur, "og.jpg")}">'
            '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><!-- /og -->')


def version():
    m = re.search(r'^### (\S+) – (\S+)', open(os.path.join(D, 'Версии.md')).read(), re.M)
    return m.group(1), m.group(2)


def page(cur, title, desc, badge, h1, lead, body):
    return f'''<!DOCTYPE html>
<html lang="bg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
{og(cur, title, desc)}
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="site.css">
<link rel="stylesheet" href="dfg.css">
</head>
<body>
<header class="top"><div class="top-in">
  {DFG}
  <a class="support" href="https://data-for-good.bg/about/" target="_blank" rel="noopener">Подкрепи</a>
</div></header>
{nav(cur)}
<section class="hero"><div class="hero-in">
  <span class="badge">{badge}</span>
  <h1>{h1}</h1>
  <p>{lead}</p>
</div></section>

<main>
{body}
</main>

<footer><div class="foot-in">
  {DFG}
  <span>Проект на „Данни за добро“ · <a href="versii.html">Версия {version()[0]}</a> · <a href="../">Всички проекти</a></span>
  <a class="btn" href="https://data-for-good.bg/about/" target="_blank" rel="noopener">Подкрепи „Данни за добро“</a>
</div></footer>

<script src="zoom.js" defer></script>
<script src="tour.js" defer></script>
<script src="../ai-note.js" defer></script>
<script src="../consent.js" defer></script>
</body>
</html>
'''


def osm(lat, lon):
    return f'https://www.openstreetmap.org/?mlat={lat}&amp;mlon={lon}#map=19/{lat}/{lon}'


DATA = {c: json.load(open(os.path.join(D, f'data-{c}.json'))) for c in ('sofia', 'varna', 'byala')}
NB = sum(len(d['buildings']) for d in DATA.values())


# ---------- 10 сгради ----------
B = {
    'sofia-17': dict(see='Голяма болнична сграда сред парк. Дървета от запад стигат над покрива на две места.',
        note='Дялът е малък, но е болница: при буря тя трябва да работи.', reco='Оглед на западния край. Включване в годишния план за грижа за дърветата.'),
    'sofia-126': dict(see='Короните на две дървета са над покрива с керемиди: едно от запад и едно откъм двора. Сянка пада по средата на покрива.',
        note='Тъмната сянка не се брои, затова короните може да са по-големи от измереното.', reco='Оглед на клоните над покрива, на керемидите и улуците. Кастрене от специалист преди зимата.'),
    'sofia-49': dict(see='Малка сграда с тъмен покрив. Корони от изток и югозапад стигат над ръба.',
        note='Сградата е малка, затова и малка корона е голям дял от покрива.', reco='Оглед от двора. Подрязване на клоните над покрива.'),
    'varna-16': dict(see='Ниска сграда в зеленина. Корона от запад покрива цял ъгъл на покрива.',
        note='Източната половина е в сянка. Там може да има още клони, които не виждаме.', reco='Оглед на западния ъгъл и на частта в сянка.'),
    'sofia-58': dict(see='Сграда с плосък покрив до куполите на музея. Корона от запад е над ъгъла.',
        note='В картата сградата е с името на образователното министерство. Не сме го проверили, затова показваме само адреса.', reco='Оглед на западния ъгъл и на водосточните тръби.'),
    'sofia-108': dict(see='Плосък покрив в парк. Корона от запад стига до 5 м навътре.',
        note='Само едно дърво дава целия сигнал.', reco='Оглед на дървото от запад. Почистване на покрива от листа.'),
    'varna-23': dict(see='Детска градина с покрив с керемиди. Корона от североизток е над ъгъла.',
        note='Дървета има от всички страни, но само тук короната е ясно над покрива.', reco='Оглед на североизточния ъгъл и на керемидите.'),
    'varna-1': dict(see='Детска градина с покрив с керемиди. Корона от североизток е над ръба.',
        note='Снимката е от по-стар летен запис. Последната снимка на Варна е зимна, без листа.', reco='Оглед на източния край на покрива и на керемидите след силен вятър.'),
    'varna-2': dict(see='Стара сграда с керемиди до оживен булевард. Дърво от североизток стига малко над ръба.',
        note='Преместихме очертанието с 2,4 м, за да легне върху покрива. Преди това мярката беше три пъти по-голяма.', reco='Оглед на клоните от североизток.'),
    'sofia-14': dict(see='Дълга сграда с плосък покрив. Редица дървета от север. Клоните стигат до ръба, но почти не са над покрива.',
        note='Преместихме очертанието с 2,6 м, за да легне върху покрива. Мярката е близо до грешката на метода.', reco='Почистване на покрива и водосточните тръби от листа.'),
}
LVL = {3: ('Висок', 's-no'), 2: ('Среден', 's-part'), 1: ('Нисък', 's-gray'), 0: ('Нисък', 's-gray')}


def sgradi():
    cards = []
    for n, b in enumerate(S['buildings'], 1):
        t = B[b['id']]
        h = f'{b["h"]:.0f} м' if b.get('h') else 'няма данни'
        cards.append(f'''<article class="card">
  <div class="pair">
    <figure><img src="img/sgradi/{b['id']}.jpg" width="{b['wh'][0]}" height="{b['wh'][1]}" loading="lazy" alt="Снимка отгоре: {html.escape(b['name'])}"><figcaption>Снимка</figcaption></figure>
    <figure><img src="img/sgradi/{b['id']}-a.jpg" width="{b['wh'][0]}" height="{b['wh'][1]}" loading="lazy" alt="Анализ: корони над покрива на {html.escape(b['name'])}"><figcaption>Анализ</figcaption></figure>
  </div>
  <div class="bd">
    <h3><span class="num">{n}</span>{html.escape(b['name'])}</h3>
    <div class="meta">{KIND[b['kind']]} · {CITY[b['city']]}{', ' + b['addr'] if b.get('addr') else ''} · <a href="{osm(b['lat'], b['lon'])}" target="_blank" rel="noopener">на картата</a></div>
    <div class="mini"><span>Корона над ръба: <b>{b['over_m2']:.0f} м²</b></span><span>Дял от покрива: <b>{ru(b['over_pct'])}%</b></span><span>Откъде: <b>{', '.join(x['side'] for x in b['spots'])}</b></span><span>Навътре от ръба: <b>до {ru(max(x['deep'] for x in b['spots']))} м</b></span><span>Сигурност: <b>{b['sure']}</b></span><span>Височина на сградата: <b>{h}</b></span><span>Порив в обичайна година: <b>{W[b['city']]['typical_kmh']} км/ч</b></span></div>
    <p><b>Какво виждаме.</b> {t['see']}</p>
    <p><b>Внимание.</b> {t['note']}</p>
    <p><span class="st {LVL[b['lvl']][1]}">Сигнал: {LVL[b['lvl']][0]}</span></p>
    <div class="reco">{t['reco']}</div>
    <p class="src">Снимка: Esri, Maxar, Earthstar Geographics · издание на World Imagery от {dmy(b['wb'])}</p>
  </div>
</article>''')
    body = f'''  <div class="note">
    <p class="lead"><b>10 сгради, при които короните стигат над покрива.</b></p>
    <p>Избрахме ги от {NB} сгради в центъра на Бяла, Варна и София. Всяка снимка е проверена на око. Докосни снимка, за да я уголемиш.</p>
    <div class="legend" style="padding:6px 0 0;border:0"><span><i class="l-line"></i>Очертание от картата</span><span><i class="l-over"></i>Корона над покрива, до 5 м от ръба</span></div>
  </div>

  <h2>Как измерихме</h2>
  <ol class="steps">
    <li><b>Снимка.</b> Подробна снимка от лятото, около 22 см на точка.</li>
    <li><b>Очертание.</b> То е от OpenStreetMap. Ако е изместено спрямо снимката, го местим върху видимия покрив.</li>
    <li><b>Зелено.</b> Намираме зеленото по цвят. Мек зелен цвят на покрива (мъх, мед) се отсява.</li>
    <li><b>Над покрива.</b> Броим зеленото вътре в очертанието, до 5 м от ръба, което продължава навън. Това са клони, а не градина на покрива.</li>
  </ol>

  <h2>Как подреждаме</h2>
  <div class="tbl"><table><caption>Правило за сигнала</caption><tr><th>Какво гледаме</th><th>Точки</th></tr>
    <tr><td>Корона над покрива 40 м² или повече</td><td>2</td></tr>
    <tr><td>Корона над покрива от 20 до 39 м²</td><td>1</td></tr>
    <tr><td>Сградата е за деца или за болни</td><td>+1</td></tr></table></div>
  <p class="src">3 точки = <b>Висок</b>, 2 = <b>Среден</b>, 0 или 1 = <b>Нисък</b>. При равен сигнал първа е сградата с по-голяма корона над покрива. „Сигурност“ показва колко ясно се вижда на снимката. Правилото е наше, не е проверено от специалист по дърветата.</p>

  <h2>Сградите</h2>
  <div class="cards">
{chr(10).join(cards)}
  </div>

  <h2>Какво намерихме в интернет</h2>
  <div class="note"><ul class="plain">
    <li><b>За тези 10 сгради не намерихме новини</b> за паднали клони или счупени покриви. Това не значи, че не е имало. Малките щети рядко стигат до новините.</li>
    <li><b>Варна, 19.11.2023.</b> Силна буря събори дървета и клони. Жена загина от паднал клон. Училищата минаха на обучение от разстояние. <a href="https://new.bnr.bg/en/post/101909996/complicated-situation-in-varna-and-dobrich-due-to-bad-weather" target="_blank" rel="noopener">БНР</a></li>
    <li><b>София, юли 2026.</b> След буря има близо 100 сигнала за паднали дървета и клони. Дърво падна върху пейка с хора в градината срещу Военния клуб. <a href="https://www.novinite.com/view_news.php?id=239383" target="_blank" rel="noopener">Novinite</a></li>
    <li><b>София.</b> Голямо дърво падна на оживен булевард. <a href="https://new.bnr.bg/en/post/101461659/large-tree-falls-on-a-busy-boulevard-in-sofia" target="_blank" rel="noopener">БНР</a></li>
    <li><b>Извод.</b> Бурите с паднали клони идват всяка година. Повечето щети са по улиците. Покривите на детски градини и училища са удобни за превенция: малко на брой са и имат стопанин.</li>
  </ul></div>

  <h2>Какво не знаем</h2>
  <div class="note"><ul class="plain">
    <li>Колко високо е дървото спрямо покрива. Без това не можем да кажем дали клон ще удари покрива при вятър.</li>
    <li>Дали сянката не крие още клони. Тъмната сянка не се брои като зелено.</li>
    <li>Дали името и адресът са верни. Те са от OpenStreetMap. Някои сгради нямат име и там.</li>
    <li>Вятърът до самата сграда. Данните са от летищата в София и Варна.</li>
    <li>Датата на снимката е датата на изданието, а не на заснемането.</li>
  </ul>
  <p>Затова „Сигнал“ значи „да се огледа“, а не „опасно“.</p></div>
'''
    return page('sgradi.html', 'Отгоре – 10 сгради с клони над покрива',
                '10 училища, детски градини, болници и обществени сгради в София и Варна, при които короните на дърветата стигат над покрива.',
                'Отгоре · 10 сгради', '10 сгради с клони над покрива',
                'Детски градини, училище, болница и обществени сгради в София и Варна. За всяка: снимка, анализ, какво виждаме и какво да се направи.', body)


# ---------- Зеленина ----------
P = {
    '01-sofia': ('Двор с дървета до кръстовище', 'Строителна яма', 'Ясно'),
    '02-sofia': ('Обрасъл парцел с дървета', 'Разчистен терен и паркинг', 'Ясно'),
    '03-sofia': ('Обрасъл двор с дървета', 'Паркинг', 'Ясно'),
    '04-sofia': ('Дървета в двор', 'Нова сграда с игрище на покрива', 'Ясно'),
    '05-sofia': ('Трева около паметник', 'Настилка и отъпкана земя', 'Ясно'),
    '06-sofia': ('Дървета между къщи', 'Нова сграда в строеж', 'Ясно'),
    '07-varna': ('Горичка в квартала', 'Строеж с кран', 'Ясно'),
    '08-varna': ('Дървета край склон', 'Сграда и паркинг', 'Ясно'),
    '09-varna': ('Дървета в парк', 'Изкоп', 'Вероятно'),
    '10-varna': ('Дървета до сгради', 'Празен терен', 'Вероятно'),
}


GONE = {5: 'трева', 1: 'дървета и храсти', 2: 'дървета и храсти', 3: 'дървета и храсти'}


def zelenina():
    cards = []
    tot = sum(p['m2'] for p in S['places'])
    for n, p in enumerate(S['places'], 1):
        was, now, sure = P[p['id']]
        cards.append(f'''<article class="card">
  <div class="pair">
    <figure><img src="img/zelenina/{p['id']}-old.jpg" width="{p['wh'][0]}" height="{p['wh'][1]}" loading="lazy" alt="Преди: {was}"><figcaption>Преди · издание от {dmy(p['old'])}, {'есен' if p['city'] == 'sofia' else 'с листа'}</figcaption></figure>
    <figure><img src="img/zelenina/{p['id']}-new.jpg" width="{p['wh'][0]}" height="{p['wh'][1]}" loading="lazy" alt="Сега: {now}"><figcaption>Сега · издание от {dmy(p['new'])}, лято</figcaption></figure>
  </div>
  <div class="bd">
    <h3><span class="num">{n}</span>{now}</h3>
    <div class="meta">{CITY[p['city']]} · <a href="{osm(p['lat'], p['lon'])}" target="_blank" rel="noopener">на картата</a></div>
    <div class="mini"><span>Преди: <b>{was.lower()}</b></span><span>Какво: <b>{GONE.get(n, 'дървета')}</b></span><span>Изчезнало зелено: <b>около {round(p['m2'], -1):.0f} м²</b></span><span>Доказателство: <b>{sure}</b></span></div>
  </div>
</article>''')
    body = f'''  <div class="note">
    <p class="lead"><b>10 места, където дървета, храсти или трева изчезнаха.</b> Общо около {round(tot, -2):.0f} м².</p>
    <p>Сравнихме подробни снимки от две години. Червеното е зеленото, което го има на старата снимка, а го няма на новата. Числата са приблизителни: старите снимки от София са есенни, а новите са летни. Грешката не сме я измерили.</p>
    <div class="legend" style="padding:6px 0 0;border:0"><span><i class="l-lossr"></i>Изчезнало зелено</span></div>
  </div>

  <h2>Местата</h2>
  <div class="cards">
{chr(10).join(cards)}
  </div>

  <h2>Как ги намерихме</h2>
  <ol class="steps">
    <li><b>Две снимки.</b> Стара и нова подробна снимка на същото място: София 2017 и 2026, Варна 2019 и 2023 (дати на изданията).</li>
    <li><b>Зелено.</b> На всяка снимка намираме зеленото. Прагът се нагласява по снимката, защото цветовете се различават.</li>
    <li><b>Разлика.</b> Остават петна над 60 м², където е имало дървета, а сега е сиво или кафяво.</li>
    <li><b>Проверка на око.</b> От стотици петна махнахме сенки, морето, сухата трева и медните покриви. Останаха тези 10. В тях махнахме и петната върху пътища и стари покриви.</li>
  </ol>

  <h2>Какво още не казваме</h2>
  <div class="note"><ul class="plain">
    <li><b>Дали е законно.</b> За това ни трябва регистърът на разрешенията за отсичане в районите.</li>
    <li><b>Колко дървета.</b> Мерим площ на зеленото, не брой дървета.</li>
    <li><b>Кога точно.</b> Датата е на изданието на снимката. Заснемането е по-рано.</li>
    <li><b>Засадено ли е ново.</b> Нови малки дървета не се виждат на снимката години наред.</li>
  </ul></div>
'''
    return page('zelenina.html', 'Отгоре – изчезнала зеленина',
                '10 места в София и Варна, където дървета и трева изчезнаха: снимки преди и сега.',
                'Отгоре · зеленина', 'Къде изчезна зеленината',
                'Десет места в центъра на София и Варна. Снимка преди, снимка сега и какво има на мястото на дърветата.', body)


# ---------- Строеж: озеленяване след нов строеж ----------
ST = [
    ('59', dict(title='Нова сграда до учебна сграда', built='първа снимка със сградата: юни 2022; на снимката от октомври 2018 я няма',
        before='Обрасъл парцел с няколко дървета.', verdict='Вижда се предимно трева',
        checks=[('+2 години', 'май 2024', 'Трева. Нови дървета не се виждат. Снимката е почти без листа.'),
                ('+3 години', 'юли 2025', 'Трева. По края има няколко малки дървета.'),
                ('+5 години', '2027', 'Още е рано.')],
        note='Сградата може да е с до 3 години по-стара, защото между 2018 и 2022 г. нямаме снимка.')),
    ('40', dict(title='Нова сграда в двор с големи дървета', built='първа снимка със сградата: август 2023',
        before='През юни 2022 г. средата на двора е под гъсти корони.', verdict='Краищата са запазени, средата е застроена',
        checks=[('+2 години', 'юли 2025', 'Големи дървета има по краищата. До сградата нови дървета не се виждат.'),
                ('+3 години', 'септември 2026', 'Същото като преди година.'),
                ('+5 години', '2028', 'Още е рано.')],
        note='Не знаем колко от дърветата са били в имота на строежа.')),
    ('20', dict(title='Нов блок на мястото на дървета и паркинг', built='първа снимка с покрив: август 2023; дворът още е строителна площадка',
        before='Дървета и паркинг, после разчистен терен.', verdict='Виждат се трева и пътеки',
        checks=[('+2 години', 'юли 2025', 'Тревни площи и пътеки. Снимката е почти без листа.'),
                ('+3 години', 'септември 2026', 'Трева. Нови дървета в двора не се виждат.'),
                ('+5 години', '2028', 'Още е рано.')],
        note='Дворът е завършен по-късно от покрива, до май 2024 г. Дали под него има гараж, се вижда само в проекта.')),
]


def stroezh():
    M = json.load(open(os.path.join(D, 'stroezh.json')))
    cards = []
    for n, (k, t) in enumerate(ST, 1):
        m = M[k]
        frames = ''.join(f'<figure><img src="img/stroezh/{f}" width="300" height="300" loading="lazy" alt="{t['title']}: снимка от {d[5:]}.{d[:4]}"><figcaption>{d[5:]}.{d[:4]}</figcaption></figure>' for d, f in m['frames'])
        rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in t['checks'])
        cards.append(f'''<article class="card" style="grid-column:1/-1">
  <div class="bd">
    <h3><span class="num">{n}</span>{t['title']}</h3>
    <div class="meta">Център на София · {t['built']}</div>
    <p style="margin:8px 0"><span class="st s-gray">{t['verdict']}</span></p>
  </div>
  <div class="strip">{frames}</div>
  <div class="bd">
    <p><b>Преди строежа.</b> {t['before']}</p>
    <div class="tbl"><table><tr><th>Проверка</th><th>Кога</th><th>Какво се вижда</th></tr>{rows}</table></div>
    <p class="src" style="margin-top:8px">{t['note']} Снимки: Esri, Maxar, Earthstar Geographics, издания на World Imagery. Датата е на изданието.</p>
  </div>
</article>''')
    body = f'''  <div class="note">
    <p class="lead"><b>Има ли дървета 2, 3 и 5 години след нов строеж?</b></p>
    <p>При строеж част от имота трябва да остане озеленена. Наредба № 7 за устройството на териториите дава най-малкия дял за всяка зона. Важно е и какво расте след години. Дърво в малко пръст върху гараж често не расте или изсъхва.</p>
    <p><b>Тук не оценяваме строителите.</b> Описваме само какво се вижда. Не показваме точните места, защото нямаме проекта, границата на имота и датата от регистъра.</p>
  </div>

  <h2>Как проверяваме</h2>
  <ol class="steps">
    <li><b>Година на строежа.</b> Броим от първата снимка, на която сградата стои с покрив. Правилото е едно за трите примера. По-точно е от регистъра на разрешенията за ползване (ДНСК, общината).</li>
    <li><b>Снимки след 2, 3 и 5 години.</b> Подробни снимки от архива на Esri. Някои са без листа и по тях дърветата се виждат по-трудно.</li>
    <li><b>Какво расте.</b> Трева, храсти или дървета. Дали короните растат от година на година.</li>
    <li><b>Сигнал.</b> Ако след 5 години няма дървета или короните не растат, мястото е за проверка.</li>
  </ol>

  <h2>Три примера от центъра на София</h2>
  <div class="cards">
{chr(10).join(cards)}
  </div>

  <h2>Какво още трябва</h2>
  <div class="tbl"><table>
    <tr><th>Данни</th><th>Откъде</th><th>Защо</th></tr>
    <tr><td>Година на въвеждане в експлоатация</td><td>Регистърът на разрешенията за ползване (ДНСК, общината)</td><td>Точната дата, от която броим 2, 3 и 5 години.</td></tr>
    <tr><td>Граница на имота</td><td>Кадастър (АГКК)</td><td>Да мерим зеленото само в имота.</td></tr>
    <tr><td>Озеленяване по проект</td><td>Одобреният проект (общината)</td><td>Колко дървета и къде са обещани. Дали са върху гараж.</td></tr>
    <tr><td>Снимки всяка година</td><td>Ортофото на общината или Esri</td><td>Да видим дали короните растат.</td></tr>
  </table></div>

  <h2>Какво още не казваме</h2>
  <div class="note"><ul class="plain">
    <li><b>Дали е нарушение.</b> За това трябва проектът и границата на имота. Тук показваме само какво се вижда.</li>
    <li><b>Точната година.</b> Снимките не са всяка година, затова годината е приблизителна.</li>
    <li><b>Малки дървета.</b> Ново дърво с корона под 2 м трудно се вижда отгоре.</li>
  </ul></div>
'''
    return page('stroezh.html', 'Отгоре – има ли зеленина след нов строеж',
                'Нови сгради в центъра на София: какво расте в имота 2, 3 и 5 години след строежа.',
                'Отгоре · строеж', 'Има ли зеленина след нов строеж',
                'Как може да се провери озеленяването след строеж? Гледаме снимки на едно място година след година.', body)


# ---------- Деца: рискови дървета до училища и детски градини ----------
LV = {'crown': ('Короната стига сградата', 's-no'), 'fall': ('По-високо от разстоянието', 's-part'),
      'far': ('Далече е', 's-ok'), 'nodata': ('Да се измери', 's-gray')}


def deca():
    T = json.load(open(os.path.join(D, 'deca.json')))
    n = {k: sum(t['lvl'] == k for t in T) for k in LV}
    f = lambda x: f'{x:.1f}'.replace('.', ',').replace(',0', '')
    w = W['sofia']
    rows = []
    kids_n = sum(b['kind'] in ('school', 'kindergarten') for b in DATA['sofia']['buildings']); have = len({t['b'] for t in T})
    order = {'crown': 0, 'fall': 1, 'nodata': 2, 'far': 3}
    for t in sorted(T, key=lambda t: (order[t['lvl']], t['dist'])):
        a, c = LV[t['lvl']]; q = lambda x: f'{f(x)} м' if x else 'няма данни'
        rows.append(f"<tr><td>{html.escape(t['name'])}<br><small>{t['addr'] or ''}</small></td><td data-l=\"Сигнал\"><span class=\"st {c}\">{a}</span></td><td data-l=\"До сградата\">{'до стената' if t['dist'] < .5 else f(t['dist']) + ' м'}</td>"
                    f"<td data-l=\"Височина\">{q(t['h'])}</td><td data-l=\"Корона\">{q(t['crown'])}</td><td data-l=\"Дърво\"><span>{t['sp'] or 'видът не е посочен'}<br><a href=\"https://ednodarvo.io/location/{t['id']}\" target=\"_blank\" rel=\"noopener\">№ {t['id']}</a></span></td>"
                    f"<td data-l=\"Състояние\">{'има запис' if t['health'] else 'няма запис'}</td></tr>")
    kids = [b for b in S['buildings'] if b['kind'] in ('school', 'kindergarten')]
    pics = ''.join(f"<li><b>{html.escape(b['name'])}</b>, {CITY[b['city']]}{', ' + b['addr'] if b.get('addr') else ''} – около {b['over_m2']:.0f} м² зелено над покрива</li>" for b in kids)
    body = f'''  <div class="note">
    <p class="lead"><b>{n['crown']} дървета имат корона, която стига до училище. Още {n['fall']} са по-високи от разстоянието до сградата.</b></p>
    <p>Взехме дърветата от „ЕдноДърво“ до 25 м от училище или детска градина в центъра на София. Това е списък за оглед. Не значи, че дървото е опасно.</p>
    <p><b>За {kids_n - have} от {kids_n} сгради с деца няма дърво в списъка.</b> Това не значи, че са безопасни. Просто нямаме данни.</p>
  </div>

  <h2>На картата</h2>
  <div class="panel"><div id="map" role="region" aria-label="Карта на дърветата до сгради с деца" style="height:55vh;min-height:320px"></div>
  <div class="legend"><span><i style="background:var(--look);border-radius:50%"></i>Короната стига сградата</span><span><i style="background:var(--orange-text);border-radius:50%"></i>По-високо от разстоянието</span><span><i style="background:var(--btn);border-radius:50%"></i>Далече е</span><span><i style="background:var(--text-2);border-radius:50%"></i>Да се измери</span></div><p class="maperr" id="maperr" hidden role="status">Подробната снимка не се зареди. Точките и таблицата работят и без нея.</p></div>

  <h2>Дърветата до 25 м</h2>
  <div class="tbl"><table class="stack"><caption>Дървета от „ЕдноДърво“ до училища и детски градини в центъра на София</caption><tr><th>Сграда</th><th>Сигнал</th><th>До сградата</th><th>Височина</th><th>Корона</th><th>Дърво</th><th>Състояние</th></tr>{''.join(rows)}</table></div>
  <p class="src">{n['nodata']} дървета нямат измерена височина. Първо трябва да се измерят. Дървета: © ЕдноДърво, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.bg" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Производните данни в <a href="deca.json">deca.json</a> са със същия лиценз. Доброволци са ги въвели и може да са остарели.</p>

  <h2>Как подреждаме риска</h2>
  <div class="tbl"><table><tr><th>Въпрос</th><th>Данни</th><th>Имаме ли ги</th></tr>
    <tr><td>Стига ли короната до сградата?</td><td>Половината корона е поне колкото разстоянието</td><td><span class="st s-ok">Да</span></td></tr>
    <tr><td>Може ли да падне върху нея?</td><td>Дървото е по-високо от разстоянието</td><td><span class="st s-part">За част от дърветата</span></td></tr>
    <tr><td>Колко силен е вятърът?</td><td>{w['typical_kmh']} км/ч в обичайна година, най-много {w['max_kmh']} км/ч (летище София, {w['years']})</td><td><span class="st s-part">За града, не за квартала</span></td></tr>
    <tr><td>Здраво ли е дървото?</td><td>„ЕдноДърво“ показва само дали има запис. Самият запис не е публичен.</td><td><span class="st s-no">Не</span></td></tr></table></div>

  <h2>Още сгради с деца: видени на снимка</h2>
  <div class="note"><p>Тези са от страницата <a href="sgradi.html">10 сгради</a>. Там мерим по снимка, а не по „ЕдноДърво“.</p><ul class="plain">{pics}</ul></div>

  <h2>Какво още не знаем</h2>
  <div class="note"><ul class="plain">
    <li><b>Здравето на дърветата.</b> Трябва да поискаме записите от екипа на „ЕдноДърво“.</li>
    <li><b>Варна и Бяла.</b> В центъра им няма нито едно дърво в „ЕдноДърво“.</li>
    <li><b>Пропуснати дървета.</b> В центъра на София има 3026 записа, но картата е непълна.</li>
    <li><b>Точното място.</b> Очертанията и точките може да са изместени с няколко метра.</li></ul></div>
  <p><a class="btn" href="./#pomosht">Какво мога да направя</a></p>
<link rel="stylesheet" href="leaflet/leaflet.css"><script src="leaflet/leaflet.js"></script>
<script>
(function () {{
  var css = getComputedStyle(document.documentElement), v = function (n) {{ return css.getPropertyValue(n).trim(); }};
  var C = {{ crown: v('--look'), fall: v('--orange-text'), far: v('--btn'), nodata: v('--text-2') }};
  var N = {{ crown: 'Короната стига сградата', fall: 'По-високо от разстоянието', far: 'Далече е', nodata: 'Да се измери' }};
  var esc = function (s) {{ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }};
  var map = L.map('map', {{ scrollWheelZoom: false, preferCanvas: true }}).setView([42.6955, 23.322], 15);
  var tl = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{{z}}/{{y}}/{{x}}', {{ maxZoom: 20, maxNativeZoom: 19, attribution: 'Снимка: Esri, Maxar, Earthstar Geographics · © OpenStreetMap · Дървета: © ЕдноДърво, CC BY-SA 4.0' }}).addTo(map), got = 0, bad = 0;
  tl.on('tileload', function () {{ got++; document.getElementById('maperr').hidden = true; }}).on('tileerror', function () {{ if (++bad > 2 && !got) document.getElementById('maperr').hidden = false; }});
  Promise.all(['data-sofia.json', 'deca.json'].map(function (u) {{ return fetch(u).then(function (r) {{ return r.json(); }}); }})).then(function (a) {{
    a[0].buildings.forEach(function (b) {{ if (b.kind === 'school' || b.kind === 'kindergarten') L.polygon(b.poly, {{ color: v('--accent'), weight: 2, fillOpacity: .15 }}).bindTooltip(esc(b.name)).addTo(map); }});
    var g = L.featureGroup(a[1].slice().reverse().map(function (t) {{ return L.circleMarker([t.lat, t.lon], {{ radius: 8, color: '#fff', weight: 2, fillColor: C[t.lvl], fillOpacity: 1 }}).bindPopup('<b>' + N[t.lvl] + '</b><br>' + esc(t.name) + '<br>' + (t.h ? 'Височина ' + t.h + ' м, корона ' + t.crown + ' м, на ' + t.dist + ' м от сградата' : 'На ' + t.dist + ' м от сградата')); }})).addTo(map);
    map.fitBounds(g.getBounds().pad(.1));
  }}).catch(function () {{ document.getElementById('map').textContent = 'Картата не се зареди. Виж таблицата по-долу.'; }});
}})();
</script>
'''
    return page('deca.html', 'Отгоре – дървета близо до сгради с деца', 'Дървета до училища и детски градини в центъра на София: височина, корона, разстояние и вятър.',
                'Отгоре · деца', 'Дървета близо до сгради с деца',
                'Кои дървета са толкова близо до училище или детска градина, че е добре някой да ги огледа?', body)


# ---------- Огледи: списък за екипа ----------
SIG = {'branch': 'Оглед на клони', 'lost': 'Проверка на зеленина'}


def signals():
    top = {(x['city'], x['name']): x for x in S['buildings']}
    res = []
    for c, d in DATA.items():
        for b in d['buildings']:
            if b['signal'] not in SIG: continue
            x = top.get((c, b['name'])) if b.get('hi') else None
            lat, lon = (x['lat'], x['lon']) if x else [round(sum(p[i] for p in b['poly']) / len(b['poly']), 5) for i in (0, 1)]
            part = f" (сграда {b['part'][0]} от {b['part'][1]})" if b.get('part') else ''
            src = f"Esri, издание от {dmy(x['wb'])}" if x else 'Sentinel-2, 2018 и 2025' if b['signal'] == 'lost' else 'ЕдноДърво' if b.get('ed') else 'OpenStreetMap'
            res.append(dict(grad=CITY[c], signal=SIG[b['signal']], ime=b['name'] + part, vid=KIND[b['kind']], adres=b['addr'] or '', lat=lat, lon=lon,
                            prichina='; '.join(b['why']), strana=', '.join(q['side'] for q in x['spots']) if x else '', iztochnik=src,
                            sigurnost=x['sure'] if x else 'ниска', _k=(b['signal'] != 'branch', -b['score'])))
    res.sort(key=lambda r: r.pop('_k'))
    return res


HEAD = dict(grad='Град', signal='Сигнал', ime='Сграда', vid='Вид', adres='Адрес', lat='Ширина', lon='Дължина', prichina='Причина', strana='Страна', iztochnik='Източник', sigurnost='Сигурност')


def ogledi():
    R = signals()
    with open(os.path.join(D, 'signali.csv'), 'w', encoding='utf-8-sig', newline='') as f:
        w = csv.writer(f); w.writerow(list(HEAD.values()) + ['Огледан на', 'Вярно ли е', 'Бележка'])
        for q in R: w.writerow(list(q.values()) + ['', '', ''])
    json.dump(dict(type='FeatureCollection', features=[dict(type='Feature', geometry=dict(type='Point', coordinates=[q['lon'], q['lat']]),
              properties={HEAD[k]: v for k, v in q.items() if k not in ('lat', 'lon')}) for q in R]), open(os.path.join(D, 'signali.geojson'), 'w'), ensure_ascii=False, indent=1)
    nb = sum(q['signal'] == SIG['branch'] for q in R)
    rows = ''.join(f"<tr><td>{html.escape(q['ime'])}<br><small>{q['grad']}{', ' + q['adres'] if q['adres'] else ''}</small></td><td data-l=\"Сигнал\"><span class=\"st {'s-no' if q['signal'] == SIG['branch'] else 's-part'}\">{q['signal']}</span></td>"
                   f"<td data-l=\"Причина\">{q['prichina']}{'. Страна: ' + q['strana'] if q['strana'] else ''}</td><td data-l=\"Сигурност\">{q['sigurnost']}</td><td data-l=\"Вярно ли е\">☐ да ☐ не</td><td data-l=\"Бележка\" class=\"blank\"></td></tr>" for q in R)
    body = f'''  <div class="note noprint">
    <p class="lead"><b>{len(R)} сгради за проверка: {nb} за оглед на клони и {len(R) - nb} за изчезнала зеленина.</b></p>
    <p>Вземи списъка, иди на място и отбележи кое е вярно. Още никой не е правил оглед, затова не знаем колко често методът греши. Не пращай екип само по този списък.</p>
    <div class="cta"><a class="btn" href="signali.csv" download>Таблица (CSV)</a><a class="btn" href="signali.geojson" download>За ГИС (GeoJSON)</a><button class="btn" type="button" onclick="print()">Лист за печат</button></div>
  </div>

  <h2>Списък за оглед</h2>
  <div class="tbl"><table class="stack"><caption>Най-спешните са първи. Адресът е най-близкият в OpenStreetMap.</caption><tr><th>Сграда</th><th>Сигнал</th><th>Причина</th><th>Сигурност</th><th>Вярно ли е</th><th>Бележка</th></tr>{rows}</table></div>

  <div class="noprint">
  <h2>Как да проверим метода</h2>
  <ol class="steps">
    <li><b>Избери 10–20 сгради.</b> Половината със сигнал и половината без. Така ще хванем и пропуснатите дървета.</li>
    <li><b>Огледай.</b> Има ли клон над покрива или до него? От коя страна? Пипа ли керемидите или улука?</li>
    <li><b>Отбележи.</b> „Да“ или „не“ в таблицата, с дата и бележка. Снимай от земята.</li>
    <li><b>Сметни.</b> Колко сигнала са били верни и колко дървета сме пропуснали. Това число ще публикуваме тук.</li>
  </ol>
  <p class="src">Данни: © сътрудници на OpenStreetMap (ODbL), © ЕдноДърво (CC BY-SA 4.0), Copernicus Sentinel, Esri.</p>
  </div>
'''
    return page('ogledi.html', 'Отгоре – списък за огледи', 'Списък на сградите за проверка в центъра на София и Варна: причина, страна и сигурност. Таблица, файл за ГИС и лист за печат.',
                'Отгоре · огледи', 'Списък за огледи', 'За екипа на място: кои сгради да се огледат, защо и от коя страна.', body)


# ---------- Версии ----------
def md(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t); t = re.sub(r'`(.+?)`', r'<code>\1</code>', t)
    return re.sub(r'&lt;(https?://[^&]+)&gt;', r'<a href="\1" target="_blank" rel="noopener">\1</a>', t)


def versii():
    t = open(os.path.join(D, 'Версии.md')).read()
    hist = t.split('## История на версиите')[1]; ideas = t.split('## Идеи за следващи версии')[1].split('\n## ')[0]
    V = re.findall(r'### (\S+) – (\S+)\n(.*?)(?=\n### |\Z)', hist, re.S)
    items = ''
    for n, (v, d, b) in enumerate(V):
        li = ''.join(f'<li>{md(x[2:])}</li>' for x in b.strip().split('\n') if x.startswith('- '))
        items += f'<li id="v{v.replace(".", "-")}"><h2>Версия {v}{" <span class=" + chr(34) + "st s-ok" + chr(34) + ">сега</span>" if not n else ""}</h2><p class="src">{d} г.</p><ul class="plain">{li}</ul></li>'
    body = f'''  <div class="note"><p class="lead"><b>Сега е версия {V[0][0]} от {V[0][1]} г.</b></p><p>Тук записваме какво се е променило по сайта. Най-новото е най-горе.</p></div>
  <ol class="vers">{items}</ol>
  <h2>Какво мислим да направим</h2>
  <div class="note"><ul class="plain">{''.join(f'<li>{md(x[2:])}</li>' for x in ideas.strip().split(chr(10)) if x.startswith('- '))}</ul></div>
'''
    return page('versii.html', 'Отгоре – версии', 'Какво се е променило по сайта „Отгоре“ във всяка версия.', 'Отгоре · версии', 'Какво се промени', 'Всички версии на сайта, с дата и промени.', body)


if __name__ == '__main__':
    open(os.path.join(D, 'sgradi.html'), 'w').write(sgradi())
    open(os.path.join(D, 'zelenina.html'), 'w').write(zelenina())
    open(os.path.join(D, 'stroezh.html'), 'w').write(stroezh())
    open(os.path.join(D, 'deca.html'), 'w').write(deca())
    open(os.path.join(D, 'ogledi.html'), 'w').write(ogledi())
    open(os.path.join(D, 'versii.html'), 'w').write(versii())
    for f, c in (('index.html', './'), ('primer.html', 'primer.html'), ('postignato.html', 'postignato.html')):
        q = os.path.join(D, f)
        t = re.sub(r'<nav class="snav".*?</nav>', lambda m: nav(c), open(q).read(), flags=re.S)
        ti, de = re.search(r'<title>(.*?)</title>', t).group(1), re.search(r'<meta name="description" content="(.*?)">', t).group(1)
        t = re.sub(r'\n?<!-- og -->.*?<!-- /og -->', '', t, flags=re.S)
        t = re.sub(r'(<meta name="description".*?>)', lambda m: m.group(1) + '\n' + og(c, ti, de), t, count=1)
        t = re.sub(r'<a href="(?:postignato|versii)\.html">(?:Напредък|Версия [\d.]+)</a> · <a href="\.\./">|<a href="\./">Начална</a> · <a href="\.\./">', f'<a href="versii.html">Версия {version()[0]}</a> · <a href="../">', t)
        open(q, 'w').write(t)
