// Текстовете на български и английски. Гласовете са само на английски.
window.LANG = (() => {
  const T = {
    bg: {
      title: 'Вечеря на Мейдън Лейн',
      intro: 'Ню Йорк, юни 1790 г. Хамилтън търси гласове. Джеферсън кани на вечеря. Мадисън има цена. Имаш една минута в стаята с тях.',
      load: 'Палим свещите…', open: 'Отваряме вратата…', go: 'Влез в стаята', fail: 'Стаята не се зареди. Презареди страницата.',
      note: 'Най-добре е със слушалки. Сделката е истинска, а разговорът е измислен. Гласовете са на английски, с български надписи.',
      give: 'Стани дарител', giveUrl: 'https://obr.education/stani-daritel/',
      cap: 'Надписи', inv: 'Обърни посоките при гледане', re: 'Отначало',
      touch: 'С левия палец ходиш. С десния гледаш наоколо.', keys: 'Ходиш с W A S D. Гледаш с влачене на мишката.',
      endH: 'Така се договарят',
      end1: 'След няколко седмици Конгресът приема и двете части на сделката. Столицата ще е на река Потомак, след десет години във Филаделфия. Държавата поема военните дългове на щатите.',
      end2: 'За вечерята знаем главно от по-късния разказ на Джеферсън. Никой не е записал разговора, затова думите тук са измислени. Вечерята е приготвил Джеймс Хемингс. Той е учил готварство във Франция, а Джеферсън го е държал в робство.',
      again: 'Чуй пак', stay: 'Остани в стаята', view: 'Стая на свещи, 1790 г., гледана през твоите очи',
      hamilton: 'Хамилтън', jefferson: 'Джеферсън', madison: 'Мадисън',
      lines: ['Господа, вратата е затворена, а прислугата е долу. Можем да говорим открито.',
        'Тогава открито. Камарата два пъти отказа да поеме военните дългове на щатите. Откаже ли трети път, край на доверието към нас.',
        'Вирджиния вече плати повечето си дългове, полковник. Искате да плати и за Масачузетс.',
        'Искам една държава, с един дълг и едно добро име.',
        'За Юга това е горчиво лекарство. Нещо трябва да го подслади.',
        'Столицата. На река Потомак.',
        'Ню Йорк няма да ми прости.',
        'Десет години Филаделфия. А после реката. Завинаги.',
        'Не мога да гласувам за вашия закон. Но няма и да му преча.',
        'А аз ще намеря гласовете за вашата река.',
        'Тогава да пием за това, преди някой от нас да размисли.']
    },
    en: {
      title: 'Dinner on Maiden Lane',
      intro: 'New York, June 1790. Hamilton needs votes. Jefferson has set a table. Madison has a price. You have one minute in the room with them.',
      load: 'Lighting the candles…', open: 'Opening the door…', go: 'Enter the room', fail: 'The room did not load. Reload the page.',
      note: 'Best with headphones. The bargain is history; the dialogue is imagined.',
      give: 'Donate', giveUrl: 'https://obr.education/en/donate/',
      cap: 'Captions', inv: 'Reverse look directions', re: 'Start over',
      touch: 'Left thumb to walk. Right thumb to look around.', keys: 'W A S D to walk. Drag to look around.',
      endH: 'So the bargain was struck',
      end1: 'Within weeks Congress passed both halves of it: a capital on the Potomac, after ten years in Philadelphia, and federal payment of the states’ war debts.',
      end2: 'We know of the dinner mainly from Jefferson’s own later account. Nobody wrote down the conversation, so these words are imagined. The meal was cooked by James Hemings, the French-trained chef whom Jefferson held in slavery.',
      again: 'Hear it again', stay: 'Stay in the room', view: 'A candlelit dining room in 1790, seen through your own eyes',
      hamilton: 'Hamilton', jefferson: 'Jefferson', madison: 'Madison', lines: null
    }
  };
  const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch { } } };
  const q = new URLSearchParams(location.search).get('lang');
  let cur = T[q] ? q : T[store.get('maiden-lang')] ? store.get('maiden-lang') : 'bg';
  const hear = [];
  function paint() {
    const t = T[cur]; document.documentElement.lang = cur; document.title = t.title;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t[e.dataset.t]; if (e.classList.contains('give')) e.href = t.giveUrl; });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === cur));
    document.getElementById('view').setAttribute('aria-label', t.view);
    hear.forEach(f => f());
  }
  document.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', () => { cur = b.dataset.lang; store.set('maiden-lang', cur); paint(); window.d4Consent?.relang(); }));
  paint();
  return { t: k => T[cur][k], line: (i, en) => T[cur].lines ? T[cur].lines[i] : en, on: f => hear.push(f), store };
})();
