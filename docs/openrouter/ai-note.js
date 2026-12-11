/*
 * D4 (ДЧ) — бележка „Направено с изкуствен интелект“.
 *
 * Добави на всяка страница, до consent.js (нагласи пътя):
 *   <script src="../ai-note.js" defer></script>
 *
 * Къде излиза бележката:
 *   1. в елемент с атрибут data-ai-note, ако има такъв;
 *   2. иначе в последния <footer> на страницата;
 *   3. иначе най-долу на страницата.
 * Ако там не се вижда (игра или 3D на цял екран), бележката е малко каре долу вляво.
 * То се скрива с „×“ до затваряне на раздела.
 *
 * Езикът идва от <html lang="…"> (bg, en, de) и се сменя заедно с него.
 */
(function () {
  if (window.d4AiNote) return;
  var KEY = 'd4-ai-note-hidden';

  var TEXT = {
    bg: { msg: 'Съдържанието е направено с изкуствен интелект. Може да има грешки.', hide: 'Скрий бележката' },
    en: { msg: 'This content was made with artificial intelligence. It may contain mistakes.', hide: 'Hide this note' },
    de: { msg: 'Dieser Inhalt wurde mit künstlicher Intelligenz erstellt. Er kann Fehler enthalten.', hide: 'Hinweis ausblenden' }
  };
  function lang() {
    var l = (document.documentElement.getAttribute('lang') || 'bg').slice(0, 2).toLowerCase();
    return TEXT[l] ? l : 'bg';
  }

  var CSS =
    '.d4-ai{--d4ai-bg:#FFFFFF;--d4ai-ink:#333333;--d4ai-line:#E6E6E6;--d4ai-shade:rgba(10,42,102,.18);' +
    'font:inherit;font-size:13px;line-height:1.4;margin:8px 0;opacity:.95}' +
    '.d4-ai-end{display:block;max-width:960px;margin:12px auto;padding:0 16px;text-align:center}' +
    '.d4-ai-fixed{position:fixed;left:8px;bottom:8px;z-index:2147483000;max-width:calc(100% - 16px);box-sizing:border-box;margin:0;' +
    'display:flex;gap:6px;align-items:center;padding:4px 4px 4px 10px;border-radius:10px;font-family:system-ui,sans-serif;font-size:12px;' +
    'background:var(--d4ai-bg);color:var(--d4ai-ink);border:1px solid var(--d4ai-line);box-shadow:0 2px 8px var(--d4ai-shade)}' +
    '.d4-ai-x{font:inherit;font-size:16px;line-height:1;min-width:32px;min-height:32px;border:0;border-radius:8px;cursor:pointer;' +
    'background:transparent;color:inherit}' +
    '.d4-ai-x:focus-visible{outline:2px solid currentColor}' +
    '@media print{.d4-ai-fixed{display:none}}';

  var el, txt, btn;

  function hidden() { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } }

  function paint() {
    var t = TEXT[lang()];
    txt.textContent = '🤖 ' + t.msg;
    if (btn) { btn.setAttribute('aria-label', t.hide); btn.title = t.hide; }
  }

  // Вижда ли се бележката, когато е на мястото си? (Игрите на цял екран я скриват.)
  function reachable() {
    var r = el.getBoundingClientRect();
    if (!r.width || !r.height) return false;
    var cs = getComputedStyle(document.documentElement), bs = getComputedStyle(document.body);
    var locked = /hidden|clip/.test(cs.overflowY + bs.overflowY);
    if (r.bottom > window.innerHeight || r.top < 0) {
      if (locked) return false;
      var h = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      return h > window.innerHeight; // страницата се плъзга, значи бележката се стига
    }
    var hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 40), r.top + r.height / 2);
    return !!hit && (hit === el || el.contains(hit) || hit.contains(el));
  }

  function toFixed() {
    if (hidden()) { el.remove(); return; }
    el.className = 'd4-ai d4-ai-fixed';
    el.setAttribute('role', 'note');
    btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'd4-ai-x';
    btn.textContent = '×';
    btn.addEventListener('click', function () {
      try { sessionStorage.setItem(KEY, '1'); } catch (e) {}
      el.remove();
    });
    el.appendChild(btn);
    document.body.appendChild(el);
    paint();
  }

  function init() {
    var style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    el = document.createElement('p');
    el.className = 'd4-ai';
    txt = document.createElement('span');
    el.appendChild(txt);

    var slot = document.querySelector('[data-ai-note]');
    var feet = document.querySelectorAll('footer');
    var foot = feet.length ? feet[feet.length - 1] : null;
    if (slot) slot.appendChild(el);
    else if (foot && foot.getClientRects().length) foot.appendChild(el);
    else { el.className = 'd4-ai d4-ai-end'; document.body.appendChild(el); }
    paint();
    // Тяло с flex или grid би сложило бележката встрани от съдържанието.
    if (!slot && el.classList.contains('d4-ai-end') && /flex|grid/.test(getComputedStyle(document.body).display)) { toFixed(); return; }

    // Проверката е след като страницата се подреди (игрите често рисуват след load).
    var check = function () { if (el.isConnected && !el.classList.contains('d4-ai-fixed') && !slot && !reachable()) toFixed(); };
    if (document.readyState === 'complete') setTimeout(check, 300);
    else window.addEventListener('load', function () { setTimeout(check, 300); });

    if (window.MutationObserver) {
      new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }
  }

  window.d4AiNote = { show: function () { try { sessionStorage.removeItem(KEY); } catch (e) {} } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
