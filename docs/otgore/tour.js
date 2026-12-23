/* Демо: как намираме сгради под риск от дървета. Минава през няколко страници (София).
   Стъпката е в адреса: ?demo=3; &p=1 значи „на пауза“. „Начална“ дава картата чрез window.OTG. */
(function () {
  'use strict';
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var file = location.pathname.split('/').pop() || './';
  if (file === 'index.html') file = './';
  function $(q) { return document.querySelector(q); }
  function cardOf(img) { var i = $('img[src*="' + img + '"]'); return i && i.closest('article'); }
  var undo = [];   // какво да върнем, като свърши стъпката

  var STEPS = [
    { page: './', t: 'Кои сгради са под риск от дървета?',
      p: function (O) { return 'Това е центърът на София. Гледаме ' + O.total() + ' училища, детски градини, болници и обществени сгради. Червените точки имат клони над покрива или дърво до стената.'; },
      go: function (O) { O.view({ only: false }); return $('.stage'); } },
    { page: './', t: 'Оставяме само сградите за оглед',
      p: function (O) { return 'От ' + O.total() + ' сгради остават ' + O.branch() + '. Най-спешните са първи. До всяка пише защо е в списъка.'; },
      go: function (O) { O.view({ only: true }); return innerWidth < 760 ? $('#side') : $('.stage'); } },
    { page: './', t: 'Отваряме една: ДГ №104 „Моят свят“',
      p: function () { return 'Приближаваме до детската градина. Вижда се адресът, причината и какво да се направи.'; },
      go: function (O) { O.view({ only: true, at: [42.7022, 23.3320] }); return innerWidth < 760 ? $('#side') : $('.stage'); } },
    { page: 'primer.html', t: 'Две дървета са над покрива',
      p: function () { return 'Същата градина на подробна снимка. Синьото вдясно са клоните над покрива. От дърво 1 са около 27 м², а от дърво 2 – около 16 м². Общо това е 7,8% от покрива.'; },
      go: function () { return $('img[src*="sofia-126-full"]').closest('.cmp, .pair') || $('img[src*="sofia-126-full"]'); } },
    { page: 'primer.html', t: 'Какво може да стане при буря',
      p: function () { return 'Пускаме най-силния порив, мерен в София: 116 км/ч. Клоните може да удрят стената и ръба на покрива. Височините в схемата са предположение, защото не се виждат отгоре.'; },
      go: function () {
        var w = $('#w'), old = w.value, to = 116, set = function (x) { w.value = x; w.dispatchEvent(new Event('input', { bubbles: true })); }, x = calm ? to : 0, id;
        set(x); if (!calm) id = setInterval(function () { x = Math.min(to, x + 1); set(x); if (x >= to) clearInterval(id); }, 50);
        undo.push(function () { clearInterval(id); set(old); });
        return innerWidth < 760 ? $('#schw') : $('#schw').closest('.panel') || $('#schw');
      } },
    { page: 'sgradi.html', t: 'Коя сграда е първа?',
      p: function () { return 'Подреждаме по едно правило. Повече клони над покрива носят повече точки. Сградите за деца и за болни получават още една. Правилото е наше и още не е проверено от специалист.'; },
      go: function () { return $('table caption').closest('.tbl'); } },
    { page: 'sgradi.html', t: 'Най-отгоре е болница',
      p: function () { return 'При Медицинския институт на МВР клоните над покрива са около 67 м². Идват от запад и югозапад. Препоръката е оглед на западния край.'; },
      go: function () { return cardOf('sofia-17'); } },
    { page: 'deca.html', t: 'Проверяваме и с дървета, мерени от хора',
      p: function () { return '„ЕдноДърво“ има данни за дървета в София. До 1. СУ „Пенчо П. Славейков“ два кестена са на по-малко от 2 м от сградата и короните им стигат до нея. За много сгради още няма данни.'; },
      go: function () { return $('table.stack').closest('.tbl'); } },
    { page: 'ogledi.html', t: 'Готов списък за екипа',
      p: function () { return 'Това са сградите в София за оглед на клони: с адрес, причина и страна. Списъкът може да се свали или разпечата. Сигналът значи „да се провери“, а не „опасно“.'; },
      go: function () {
        document.querySelectorAll('table.stack tr').forEach(function (r) {
          var c = r.cells[0], s = c && c.querySelector('small');
          if (s && !(s.textContent.indexOf('София') === 0 && r.textContent.indexOf('Оглед на клони') >= 0)) { r.hidden = true; undo.push(function () { r.hidden = false; }); }
        });
        return $('table.stack').closest('.tbl');
      } },
    { page: './', t: 'Какво можеш да направиш ти',
      p: function () { return 'Огледай от земята, снимай и пиши на района. Писмото вече е попълнено за ДГ №104. Избери своята сграда и то ще се смени.'; },
      go: function (O) { O.view({ only: true, at: [42.7022, 23.3320] }); return $('#letter').closest('.note'); } }
  ];
  var N = STEPS.length, dur = 15000;
  var box, cur = -1, play = !calm, part = 0, last = 0, raf = 0, before = null;

  function url(i, paused) { return STEPS[i].page + '?demo=' + (i + 1) + (paused ? '&p=1' : ''); }
  function build() {
    box = document.createElement('div');
    box.className = 'tour'; box.id = 'tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'tourT'); box.setAttribute('aria-describedby', 'tourP');
    box.innerHTML = '<div class="tn" id="tourN"></div><h3 id="tourT" tabindex="-1"></h3><p id="tourP"></p>' +
      '<div class="links" id="tourL" hidden><a href="./#sofia">Намери своята сграда</a><a href="ogledi.html">Списък за огледи</a></div>' +
      '<div class="tb"><button id="tPrev" type="button">← Назад</button><button class="pri" id="tNext" type="button">Напред →</button><button id="tPlay" type="button"></button><button id="tEnd" type="button">Край</button></div>' +
      '<div class="bar"><i id="tBar"></i></div>';
    document.body.appendChild(box);
    $('#tPrev').onclick = function () { if (cur > 0) go(cur - 1); };
    $('#tNext').onclick = function () { go(cur < N - 1 ? cur + 1 : 0); };
    $('#tPlay').onclick = function () { setPlay(!play); };
    $('#tEnd').onclick = end;
    $('#tourL').onclick = function (e) { if (e.target.closest('a')) clean(); };
  }
  function setPlay(v) {
    if (v && part >= 1) part = 0;
    play = v; last = performance.now(); $('#tPlay').textContent = v ? '⏸ Пауза' : '▶ Пусни';
  }
  function tick(now) {
    if (!box) return;
    if (play) part = Math.min(1, part + (now - last) / dur);
    last = now; $('#tBar').style.width = part * 100 + '%';
    if (play && part >= 1) { if (cur < N - 1) { go(cur + 1); if (!box) return; } else setPlay(false); }
    raf = requestAnimationFrame(tick);
  }
  function clean() {
    undo.splice(0).forEach(function (f) { f(); });
    document.querySelectorAll('.tour-on').forEach(function (e) { e.classList.remove('tour-on'); });
  }
  function go(i) {
    if (STEPS[i].page !== file) { cancelAnimationFrame(raf); location.href = url(i, !play); return; }
    clean();
    cur = i; part = 0; last = performance.now();
    history.replaceState(null, '', url(i, !play));
    var s = STEPS[i], run = function (O) {
      if (!box || cur !== i) return;
      var el = s.go(O);
      $('#tourN').textContent = 'Демо · стъпка ' + (i + 1) + ' от ' + N;
      $('#tourT').textContent = s.t; $('#tourP').textContent = s.p(O);
      dur = 8000 + 48 * $('#tourP').textContent.length;
      $('#tourL').hidden = i < N - 1; $('#tPrev').disabled = i === 0;
      $('#tNext').textContent = i === N - 1 ? 'Отначало' : 'Напред →';
      $('#tourT').focus({ preventScroll: true });
      part = 0; last = performance.now();
      if (el) {
        el.classList.add('tour-on');
        var y = function () { scrollTo({ top: el.getBoundingClientRect().top + scrollY - 12, behavior: calm ? 'auto' : 'smooth' }); };
        y(); setTimeout(function () { if (box && cur === i && Math.abs(el.getBoundingClientRect().top - 12) > 40 && scrollY + innerHeight < document.documentElement.scrollHeight - 5) y(); }, 900);
      }
    };
    if (file === './') window.OTG.sofia(run); else run();
  }
  function start(i, paused, keep) {
    if (!box) { build(); if (window.OTG) before = keep ? window.OTG.save() : { city: 'sofia', kinds: { school: 1, kindergarten: 1, hospital: 1, public: 1 }, layer: 's25', loss: false }; }
    cancelAnimationFrame(raf); setPlay(!paused && !calm); go(i);
    if (box && STEPS[i].page === file) raf = requestAnimationFrame(tick);
  }
  function end() {
    cancelAnimationFrame(raf); clean(); box.remove(); box = null; cur = -1;
    history.replaceState(null, '', location.pathname);
    if (before) { window.OTG.restore(before); before = null; }
    var b = $('#demoBtn') || $('.snav [aria-current]'); if (b) b.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (e) { if (box && e.key === 'Escape' && !$('dialog[open]')) end(); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('#demoBtn, a[href$="#demo"], a[href^="./?demo"]');
    if (a && file === './') { e.preventDefault(); start(0, false, true); }
  });
  function boot() {
    var q = new URLSearchParams(location.search), n = parseInt(q.get('demo'), 10);
    if (location.hash === '#demo') start(0);
    else if (n >= 1 && n <= N) start(n - 1, q.get('p') === '1');
  }
  boot();
  addEventListener('hashchange', function () { if (location.hash === '#demo') start(0); });
})();
