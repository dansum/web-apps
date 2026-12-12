#!/usr/bin/env python3
"""Прави docs/otgore/sgradi.html и zelenina.html от showcase.json и текстовете по-долу.
    python3 tools/otgore/pages.py
"""
import json, os, html

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'docs', 'otgore')
S = json.load(open(os.path.join(D, 'showcase.json')))
CITY = {'sofia': 'София', 'varna': 'Варна', 'byala': 'Бяла'}
KIND = {'school': 'Училище', 'kindergarten': 'Детска градина', 'hospital': 'Болница', 'public': 'Обществена сграда'}
NAV = [('./', 'Начална'), ('sgradi.html', '10 сгради'), ('primer.html', 'Подробен пример'),
       ('zelenina.html', 'Зеленина'), ('postignato.html', 'Напредък')]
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
    <div class="meta">{KIND[b['kind']]} · {CITY[b['city']]} · <a href="{osm(b['lat'], b['lon'])}" target="_blank" rel="noopener">на картата</a></div>
    <div class="mini"><span>Корона над ръба: <b>{b['over_m2']:.0f} м²</b></span><span>Дял от покрива: <b>{b['over_pct']:.1f}%</b></span><span>Зелено в пояс 3 м: <b>{b['ring3_pct']}%</b></span><span>Височина: <b>{h}</b></span></div>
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
    <li>Дали името на сградата е вярно. Имената са от картата.</li>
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


if __name__ == '__main__':
    open(os.path.join(D, 'sgradi.html'), 'w').write(sgradi())
    open(os.path.join(D, 'zelenina.html'), 'w').write(zelenina())
