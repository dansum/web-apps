#!/usr/bin/env python3
"""Прави docs/otgore/sgradi.html, zelenina.html, stroezh.html и deca.html от showcase.json, stroezh.json, deca.json и текстовете по-долу.
    python3 tools/otgore/pages.py
"""
import json, os, html, re

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'otgore')
S = json.load(open(os.path.join(D, 'showcase.json')))
W = json.load(open(os.path.join(D, 'wind.json')))
CITY = {'sofia': 'София', 'varna': 'Варна', 'byala': 'Бяла'}
KIND = {'school': 'Училище', 'kindergarten': 'Детска градина', 'hospital': 'Болница', 'public': 'Обществена сграда'}
NAV = [('./', 'Начална'), ('./#demo', 'Демо'), ('sgradi.html', '10 сгради'), ('primer.html', 'Подробен пример'),
       ('deca.html', 'Деца'), ('stroezh.html', 'Строеж'), ('zelenina.html', 'Зеленина'), ('postignato.html', 'Напредък')]
DFG = ('<a class="dfg" href="https://data-for-good.bg/" target="_blank" rel="noopener" aria-label="Данни за добро">'
       '<span class="r"><b>данни</b><span>Образование</span></span><span class="r"><b>за</b><span>Демокрация и</span></span>'
       '<span class="r g"><b>добро</b><span>Околна среда</span></span></a>')


def nav(cur):
    return ('<nav class="snav" aria-label="Страници"><div class="snav-in">' +
            ''.join(f'<a href="{h}"' + (' aria-current="page"' if h == cur else '') + f'>{t}</a>' for h, t in NAV) +
            '</div></nav>')


def page(cur, title, desc, badge, h1, lead, body):
    return f'''<!DOCTYPE html>
<html lang="bg">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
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
  <span>Проект на „Данни за добро“ · <a href="postignato.html">Напредък</a> · <a href="../">Всички проекти</a></span>
  <a class="btn" href="https://data-for-good.bg/about/" target="_blank" rel="noopener">Подкрепи „Данни за добро“</a>
</div></footer>

<script src="../ai-note.js" defer></script>
<script src="../consent.js" defer></script>
</body>
</html>
'''


def osm(lat, lon):
    return f'https://www.openstreetmap.org/?mlat={lat}&amp;mlon={lon}#map=19/{lat}/{lon}'


# ---------- 10 сгради ----------
B = {
    'sofia-126': dict(
        see='Голяма корона на широколистно дърво е върху покрива с керемиди. Сянката ѝ пада по средата на покрива.',
        note='Методът брои само зеленото до 5 м от ръба. Тъмната сянка не се брои, затова короната е по-голяма от измереното.',
        level='Висок', reco='Оглед на клоните над покрива, на керемидите и улуците. Кастрене от специалист преди зимата.'),
    'varna-20': dict(
        see='Плътни корони по цялата северна страна на сградата. Дърветата са по-високи от нея.',
        note='Очертанието от картата е изместено малко на север. Част от синьото е корона до стената, не над покрива.',
        level='Висок', reco='Оглед на северната стена и покрива. Да се провери дали клоните опират в улуците.'),
    'sofia-49': dict(
        see='Малка сграда с тъмен покрив. Корони от север и изток стигат над ръба.',
        note='Сградата е малка, затова и малка корона е голям дял от покрива (12%).',
        level='Среден', reco='Оглед от двора. Подрязване на клоните над покрива.'),
    'sofia-92': dict(
        see='Дълга редица дървета покрай западното крило. Короните стигат ръба на покрива по цялата дължина.',
        note='Очертанието е малко изместено на запад. Покривът е с керемиди. Голяма сграда с много хора всеки ден.',
        level='Среден', reco='Обход по западната страна. Почистване на улуците от листа есента.'),
    'sofia-17': dict(
        see='Голяма болнична сграда сред парк. Дървета по западната страна стигат ъглите на покрива.',
        note='Дялът е малък (5,6%), но е болница: при буря тя трябва да работи.',
        level='Среден', reco='Оглед на западните ъгли. Включване в годишния план за грижа за дърветата.'),
    'varna-1': dict(
        see='Детска градина с покрив с керемиди. Корони от изток стигат ръба.',
        note='Снимката е от по-стар летен запис. Последната снимка на Варна е зимна, без листа.',
        level='Среден', reco='Оглед на източния край на покрива и на керемидите след силен вятър.'),
    'varna-2': dict(
        see='Стара сграда с керемиди до оживен булевард. Дървета от север и изток.',
        note='Дом за деца. Покривът е стар, а керемидите са уязвими при вятър.',
        level='Среден', reco='Оглед на керемидите и на клоните над ъглите.'),
    'sofia-14': dict(
        see='Дълга сграда с плосък покрив. Редица дървета по северната страна, клони над западния край.',
        note='При плосък покрив клоните трият по-рядко, но листата запушват отводняването.',
        level='Среден', reco='Почистване на покрива и водосточните тръби. Подрязване на западния край.'),
    'varna-23': dict(
        see='Детска градина с покрив с керемиди, обградена от дървета от всички страни.',
        note='Петната са малки, но са на няколко страни на сградата.',
        level='Нисък до среден', reco='Обход около сградата. Подрязване, където клоните опират.'),
    'varna-15': dict(
        see='Голяма обществена сграда с меден покрив до площад „Независимост“. Корони от север и запад стигат ръба.',
        note='В картата сградата е с име „Апелативен съд Варна“. Не сме проверили името. Медният покрив е зеленикав и може да обърка метода.',
        level='Нисък до среден', reco='Оглед на северната страна. Проверка дали синьото е клон или покрив.'),
}


def sgradi():
    cards = []
    for n, b in enumerate(S['buildings'], 1):
        t = B[b['id']]
        h = f'{b["h"]:.0f} м' if b.get('h') else 'няма данни'
        cards.append(f'''<article class="card">
  <div class="pair">
    <figure><img src="img/sgradi/{b['id']}.jpg" width="{b['wh'][0]}" height="{b['wh'][1]}" loading="lazy" alt="Снимка отгоре: {html.escape(b['name'])}"><figcaption>Снимка</figcaption></figure>
    <figure><img src="img/sgradi/{b['id']}-a.jpg" width="{b['wh'][0]}" height="{b['wh'][1]}" loading="lazy" alt="Анализ: корони над ръба на покрива"><figcaption>Анализ</figcaption></figure>
  </div>
  <div class="bd">
    <h3><span class="num">{n}</span>{html.escape(b['name'])}</h3>
    <div class="meta">{KIND[b['kind']]} · {CITY[b['city']]}{', ' + b['addr'] if b.get('addr') else ''} · <a href="{osm(b['lat'], b['lon'])}" target="_blank" rel="noopener">на картата</a></div>
    <div class="mini"><span>Корона над ръба: <b>{b['over_m2']:.0f} м²</b></span><span>Дял от покрива: <b>{b['over_pct']:.1f}%</b></span><span>Зелено в пояс 3 м: <b>{b['ring3_pct']}%</b></span><span>Височина на сградата: <b>{h}</b></span><span>Порив в обичайна година: <b>{W[b['city']]['typical_kmh']} км/ч</b></span></div>
    <p><b>Какво виждаме.</b> {t['see']}</p>
    <p><b>Внимание.</b> {t['note']}</p>
    <div class="reco"><b>Сигнал: {t['level']}.</b> {t['reco']}</div>
    <p class="src">Снимка: Esri, Maxar, Earthstar Geographics · издание на World Imagery от {b['wb']}</p>
  </div>
</article>''')
    body = f'''  <div class="note">
    <p class="lead"><b>10 сгради, при които короните стигат над покрива.</b></p>
    <p>Избрахме ги от 182 обществени сгради в центъра на Бяла, Варна и София. Всяка снимка е проверена на око.</p>
    <div class="legend" style="padding:6px 0 0;border:0"><span><i class="l-line"></i>Очертание от картата</span><span><i class="l-over"></i>Корона над покрива, до 5 м от ръба</span></div>
  </div>

  <h2>Как измерихме</h2>
  <ol class="steps">
    <li><b>Снимка.</b> Подробна снимка от лятото, около 22 см на точка.</li>
    <li><b>Очертание.</b> Очертанието на сградата е от OpenStreetMap.</li>
    <li><b>Зелено.</b> Намираме зеленото по цвят. Мек зелен цвят на покрива (мъх, мед) се отсява.</li>
    <li><b>Над покрива.</b> Броим зеленото вътре в очертанието, до 5 м от ръба, което продължава навън. Това са клони, а не градина на покрива.</li>
  </ol>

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
                'Детски градини, училища, болница и обществени сгради в София и Варна. За всяка: снимка, анализ, какво виждаме и какво да се направи.', body)


# ---------- Зеленина ----------
P = {
    '01-sofia': ('Двор с дървета до кръстовище', 'Строителна яма', 'Ясно'),
    '02-sofia': ('Обрасъл парцел с дървета', 'Разчистен терен и паркинг', 'Ясно'),
    '03-sofia': ('Обрасъл двор с дървета', 'Паркинг', 'Ясно'),
    '04-sofia': ('Дървета в двор', 'Нова сграда с игрище на покрива', 'Ясно'),
    '05-sofia': ('Трева и дървета около вход на метрото', 'Павиран площад', 'Ясно'),
    '06-sofia': ('Дървета между къщи', 'Нова сграда в строеж', 'Ясно'),
    '07-varna': ('Горичка в квартала', 'Строеж с кран', 'Ясно'),
    '08-varna': ('Дървета край склон', 'Сграда и паркинг', 'Ясно'),
    '09-varna': ('Дървета в парк', 'Изкоп', 'Вероятно'),
    '10-varna': ('Дървета до сгради', 'Празен терен', 'Вероятно'),
}


def zelenina():
    cards = []
    tot = sum(p['m2'] for p in S['places'])
    for n, p in enumerate(S['places'], 1):
        was, now, sure = P[p['id']]
        cards.append(f'''<article class="card">
  <div class="pair">
    <figure><img src="img/zelenina/{p['id']}-old.jpg" width="{p['wh'][0]}" height="{p['wh'][1]}" loading="lazy" alt="Преди: {was}"><figcaption>Преди · {p['old']}</figcaption></figure>
    <figure><img src="img/zelenina/{p['id']}-new.jpg" width="{p['wh'][0]}" height="{p['wh'][1]}" loading="lazy" alt="Сега: {now}"><figcaption>Сега · {p['new']}</figcaption></figure>
  </div>
  <div class="bd">
    <h3><span class="num">{n}</span>{now}</h3>
    <div class="meta">{CITY[p['city']]} · <a href="{osm(p['lat'], p['lon'])}" target="_blank" rel="noopener">на картата</a></div>
    <div class="mini"><span>Преди: <b>{was.lower()}</b></span><span>Изчезнало зелено: <b>около {round(p['m2'], -1):.0f} м²</b></span><span>Доказателство: <b>{sure}</b></span></div>
  </div>
</article>''')
    body = f'''  <div class="note">
    <p class="lead"><b>10 места, където дървета и трева изчезнаха.</b> Общо около {round(tot, -2):.0f} м².</p>
    <p>Сравнихме подробни снимки от две години. Червеното е зеленото, което го има на старата снимка, а го няма на новата.</p>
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
    <li><b>Проверка на око.</b> От стотици петна махнахме сенки, морето, сухата трева и медните покриви. Останаха тези 10.</li>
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
    ('59', dict(title='Нова учебна сграда на мястото на обрасъл парцел', built='между 10.2018 и 06.2022, вероятно 2020–2021',
        before='Обрасъл парцел с дървета.', verdict='Трева вместо дървета', vcls='s-part',
        checks=[('+2 години', '2023', 'Трева. Нови дървета не се виждат.'),
                ('+3 години', '2024', 'Трева. Нови дървета не се виждат.'),
                ('+5 години', '2025–2026', 'Трева и няколко малки дървета по края. Короните са малки.')],
        note='В картата съседната сграда е на университет. Типът на новата сграда не сме проверили.')),
    ('40', dict(title='Две нови сгради в двор с големи дървета', built='между 06.2022 и 08.2023',
        before='Вътрешен двор с големи дървета.', verdict='Част от дърветата са запазени', vcls='s-ok',
        checks=[('+2 години', '2025', 'Големите дървета по краищата са запазени. В средата на двора нови дървета не се виждат.'),
                ('+3 години', '2026', 'Същото като преди година.'),
                ('+5 години', '2028', 'Още е рано.')],
        note='Добър пример: строежът е запазил част от старите дървета.')),
    ('20', dict(title='Нов блок на мястото на дървета', built='между 08.2023 и 05.2024',
        before='Редица дървета и паркинг, после разчистен терен.', verdict='Трева, дървета почти няма', vcls='s-part',
        checks=[('+1 година', '2025', 'Тревни площи и пътеки. Снимката е без листа.'),
                ('+2 години', '2026', 'Трева. Нови дървета в двора не се виждат.'),
                ('+3 и +5 години', '2027, 2029', 'Още е рано.')],
        note='Дали под двора има гараж, се вижда само в проекта. Над гараж голямо дърво трудно расте.')),
]


def stroezh():
    M = json.load(open(os.path.join(D, 'stroezh.json')))
    cards = []
    for n, (k, t) in enumerate(ST, 1):
        m = M[k]
        frames = ''.join(f'<figure><img src="img/stroezh/{f}" width="300" height="300" loading="lazy" alt="Снимка от {d}"><figcaption>{d}</figcaption></figure>' for d, f in m['frames'])
        rows = ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in t['checks'])
        cards.append(f'''<article class="card" style="grid-column:1/-1">
  <div class="bd">
    <h3><span class="num">{n}</span>{t['title']}</h3>
    <div class="meta">София · <a href="{osm(m['lat'], m['lon'])}" target="_blank" rel="noopener">на картата</a> · строеж: {t['built']}</div>
    <p style="margin:8px 0"><span class="st {t['vcls']}">{t['verdict']}</span></p>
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
  </div>

  <h2>Как проверяваме</h2>
  <ol class="steps">
    <li><b>Година на строежа.</b> Тук я вадим от снимките: кога се появява сградата. По-точно е от регистъра на разрешенията за ползване (ДНСК, общината).</li>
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
                'Спазват ли строителите задължението си за озеленяване? Гледаме снимки на един имот година след година.', body)


# ---------- Деца: рискови дървета до училища и детски градини ----------
LV = {'crown': ('Короната стига сградата', 's-no'), 'fall': ('По-високо от разстоянието', 's-part'),
      'far': ('Далече е', 's-ok'), 'nodata': ('Няма височина', 's-gray')}


def deca():
    T = json.load(open(os.path.join(D, 'deca.json')))
    n = {k: sum(t['lvl'] == k for t in T) for k in LV}
    f = lambda x: f'{x:.1f}'.replace('.', ',').replace(',0', '')
    w = W['sofia']
    rows = []
    for t in T:
        if t['lvl'] == 'nodata': continue
        a, c = LV[t['lvl']]
        rows.append(f"<tr><td>{html.escape(t['name'])}<br><small>{t['addr'] or ''}</small></td><td>{t['sp'] or 'видът не е посочен'}<br><a href=\"https://ednodarvo.io/location/{t['id']}\" target=\"_blank\" rel=\"noopener\">№ {t['id']}</a></td>"
                    f"<td>{f(t['h'])} м</td><td>{f(t['crown'])} м</td><td>{f(t['dist'])} м</td><td>{'има запис' if t['health'] else 'няма запис'}</td><td><span class=\"st {c}\">{a}</span></td></tr>")
    kids = [b for b in S['buildings'] if b['kind'] in ('school', 'kindergarten') and 'факултет' not in b['name'].lower()]
    pics = ''.join(f"<li><b>{html.escape(b['name'])}</b>, {CITY[b['city']]}{', ' + b['addr'] if b.get('addr') else ''} – около {b['over_m2']:.0f} м² зелено над покрива</li>" for b in kids)
    body = f'''  <div class="note">
    <p class="lead"><b>{n['crown']} дървета имат корона, която стига до училище. Още {n['fall']} са по-високи от разстоянието до сградата.</b></p>
    <p>Взехме дърветата от „ЕдноДърво“ до 25 м от училище или детска градина в центъра на София. Това е списък за оглед. Не значи, че дървото е опасно.</p>
  </div>

  <h2>На картата</h2>
  <div class="panel"><div id="map" role="region" aria-label="Карта на дърветата до сгради с деца" style="height:55vh;min-height:320px"></div>
  <div class="legend"><span><i style="background:var(--look);border-radius:50%"></i>Короната стига сградата</span><span><i style="background:var(--orange-text);border-radius:50%"></i>По-високо от разстоянието</span><span><i style="background:var(--btn);border-radius:50%"></i>Далече е</span><span><i style="background:var(--text-2);border-radius:50%"></i>Няма височина</span></div></div>

  <h2>Дърветата с измерена височина</h2>
  <div class="tbl"><table><tr><th>Сграда</th><th>Дърво</th><th>Височина</th><th>Корона</th><th>До сградата</th><th>Състояние</th><th>Сигнал</th></tr>{''.join(rows)}</table></div>
  <p class="src">Още {n['nodata']} дървета до 25 м нямат измерена височина. Дървета: © ЕдноДърво, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.bg" target="_blank" rel="noopener">CC BY-SA 4.0</a>. Производните данни в <a href="deca.json">deca.json</a> са със същия лиценз. Доброволци са ги въвели и може да са остарели.</p>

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
<link rel="stylesheet" href="leaflet/leaflet.css"><script src="leaflet/leaflet.js"></script>
<script>
(function () {{
  var css = getComputedStyle(document.documentElement), v = function (n) {{ return css.getPropertyValue(n).trim(); }};
  var C = {{ crown: v('--look'), fall: v('--orange-text'), far: v('--btn'), nodata: v('--text-2') }};
  var N = {{ crown: 'Короната стига сградата', fall: 'По-високо от разстоянието', far: 'Далече е', nodata: 'Няма височина' }};
  var esc = function (s) {{ var d = document.createElement('div'); d.textContent = s; return d.innerHTML; }};
  var map = L.map('map', {{ scrollWheelZoom: false }}).setView([42.6955, 23.322], 15);
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{{z}}/{{y}}/{{x}}', {{ maxZoom: 20, maxNativeZoom: 19, attribution: 'Снимка: Esri, Maxar, Earthstar Geographics · © OpenStreetMap · Дървета: © ЕдноДърво, CC BY-SA 4.0' }}).addTo(map);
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


if __name__ == '__main__':
    open(os.path.join(D, 'sgradi.html'), 'w').write(sgradi())
    open(os.path.join(D, 'zelenina.html'), 'w').write(zelenina())
    open(os.path.join(D, 'stroezh.html'), 'w').write(stroezh())
    open(os.path.join(D, 'deca.html'), 'w').write(deca())
    for f, c in (('index.html', './'), ('primer.html', 'primer.html'), ('postignato.html', 'postignato.html')):
        q = os.path.join(D, f)
        t = re.sub(r'<nav class="snav".*?</nav>', lambda m: nav(c), open(q).read(), flags=re.S)
        open(q, 'w').write(t)
