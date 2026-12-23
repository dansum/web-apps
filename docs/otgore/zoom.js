/* Снимките се отварят на цял екран: докосване или Enter, стрелки за следващата, Esc за затваряне. */
(function () {
  var cur = document.querySelector('.snav [aria-current]'), bar = cur && cur.parentNode;
  if (bar && bar.scrollWidth > bar.clientWidth) bar.scrollLeft = cur.offsetLeft - bar.offsetLeft - 40;
  var imgs = [].slice.call(document.querySelectorAll('.pair img, .cmp img, .strip img'));
  if (!imgs.length || !window.HTMLDialogElement) return;
  var d = document.createElement('dialog'), i = 0, group = [];
  d.className = 'zoom'; d.setAttribute('aria-label', 'Уголемена снимка');
  d.innerHTML = '<img alt=""><p aria-live="polite"></p><div><button type="button" data-d="-1">← Предишна</button><button type="button" data-d="1">Следваща →</button><button type="button" data-x>Затвори</button></div>';
  document.body.appendChild(d);
  function show(n) {
    i = (n + group.length) % group.length;
    var im = group[i], c = im.closest('figure').querySelector('figcaption');
    d.querySelector('img').src = im.src; d.querySelector('img').alt = im.alt;
    d.querySelector('p').textContent = (c ? c.textContent.trim() + ' · ' : '') + (i + 1) + ' от ' + group.length;
  }
  imgs.forEach(function (im) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'zoomb';
    im.parentNode.insertBefore(b, im); b.appendChild(im);
    b.addEventListener('click', function () {
      group = [].slice.call(b.closest('.pair, .cmp, .strip').querySelectorAll('img')); show(group.indexOf(im)); d.showModal();
    });
  });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (e.target === d || (b && b.hasAttribute('data-x'))) d.close(); else if (b) show(i + +b.dataset.d);
  });
  d.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') show(i + 1); if (e.key === 'ArrowLeft') show(i - 1); });
})();
