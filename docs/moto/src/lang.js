// Езикът на играта. Ключ е българският текст: tr('Газ') връща превода или самия текст.
// Нов език: добави речник тук и копче в менюто. Смяната презарежда страницата, защото част от текстовете са в текстурите.
const EN = {
  // меню
  'Мото дуел': 'Moto Duel', 'Един или двама на един екран': 'One or two players on one screen', 'Старт': 'Start', 'Играч 1': 'Player 1', 'Играч 2': 'Player 2', 'Джойпад': 'Gamepad',
  'Писта': 'Track', 'Играчи': 'Players', 'Един': 'One', 'Двама': 'Two', 'Съперници': 'Rivals', 'Без': 'None', 'Ниво': 'Difficulty', 'Лесно': 'Easy', 'Средно': 'Medium', 'Трудно': 'Hard', 'Обиколки': 'Laps',
  'Управление': 'Controls', 'Управление 1': 'Controls 1', 'Управление 2': 'Controls 2', 'Авто': 'Auto', 'Стрелки': 'Arrows', 'Пад 1': 'Pad 1', 'Пад 2': 'Pad 2', 'Копчета': 'Buttons', 'Жироскоп': 'Tilt',
  'Газ': 'Gas', 'С копче': 'Button', 'Автоматичен': 'Automatic', 'Чувствителност': 'Sensitivity', 'Ниска': 'Low', 'Средна': 'Medium', 'Висока': 'High', 'Помощ': 'Assist', 'Помощ, играч 1': 'Assist, player 1', 'Помощ, играч 2': 'Assist, player 2', 'Пълна': 'Full', 'Стандартна': 'Standard',
  'Екран': 'Screen', 'Ляво и дясно': 'Side by side', 'Горе и долу': 'Top and bottom', 'Идеална линия': 'Racing line', 'Показвай': 'Show', 'Скрий': 'Hide', 'Графика': 'Graphics', 'Бърза': 'Fast', 'Рекорд': 'Record', 'км': 'km',
  'Спирачка': 'Brake', 'Завой': 'Steer', 'Камера': 'Camera', 'Поглед назад': 'Look back', 'Пауза': 'Pause', 'RT или A': 'RT or A', 'LT или B': 'LT or B', 'A и D': 'A and D', '← и →': '← and →', 'Ляв стик': 'Left stick', 'Десен Shift': 'Right Shift',
  '3D модели:': '3D models:', 'мотор': 'bike', 'от F1re_L1ne и': 'by F1re_L1ne and', 'пилот': 'rider', 'от Peter_D,': 'by Peter_D,', ', с промени.': ', modified.', 'Стани дарител': 'Donate', 'Още игри': 'More games', 'Игрална сцена': 'Game scene',
  'Дръж телефона легнал и го върти като волан.': 'Hold the phone sideways and turn it like a steering wheel.', 'Карай с палците. По-удобно е с легнал телефон.': 'Ride with your thumbs. It is easier with the phone sideways.',
  'Жироскопът не е достъпен тук. Отвори играта в браузъра на телефона и разреши достъп до движението. Дотогава са включени копчетата.': 'Tilt is not available here. Open the game in your phone’s browser and allow motion access. Until then the buttons are on.',
  'Жироскопът работи само през https. Включени са копчетата.': 'Tilt works only over https. The buttons are on.', 'Тази страница няма достъп до джойпади. Пусни играта локално или карай с клавиатура.': 'This page cannot use gamepads. Run the game locally or ride with the keyboard.',
  'Няма открит джойпад. Свържи го и натисни копче.': 'No gamepad found. Connect one and press a button.', 'Открит: джойпад 1. Менюто се управлява и с него.': 'Found: gamepad 1. You can use it in the menu too.', 'Открити: джойпад 1 и джойпад 2. Менюто се управлява и с тях.': 'Found: gamepad 1 and gamepad 2. You can use them in the menu too.',
  // състезание
  'Обиколка': 'Lap', 'Последна {0}, най-добра {1}': 'Last {0}, best {1}', 'Обратна посока': 'Wrong way', 'с': 's', 'км/ч': 'km/h', 'Ти': 'You', 'Старт!': 'Go!', 'Най-добра обиколка': 'Best lap', 'Последна обиколка': 'Last lap', 'Финал': 'Finish', 'Падане': 'Crash',
  'Загубено сцепление': 'Lost grip', 'Падане извън асфалта': 'Fell off the track', 'Удар в мантинелата': 'Hit the barrier', 'Удар отзад': 'Hit from behind', 'Копчета вместо жироскоп': 'Buttons instead of tilt', 'Жироскопът не е достъпен тук': 'Tilt is not available here',
  'Наляво': 'Left', 'Надясно': 'Right', 'Смени камерата': 'Change camera',
  // пауза и резултати
  'Продължи': 'Resume', 'Започни отначало': 'Restart', 'Към менюто': 'Back to menu', 'Още веднъж': 'Race again', 'Край на тренировката': 'Practice finished', 'Победи {0}': '{0} wins', '{0} е по-напред': '{0} finished ahead', 'Победа!': 'You win!',
  '№': 'Pos.', 'Пилот': 'Rider', 'Време': 'Time', 'Нов рекорд на пистата: {0}.': 'New track record: {0}.', 'Рекорд на пистата: {0}.': 'Track record: {0}.', 'Максимална скорост: {0}.': 'Top speed: {0}.', '* Изчислено време.': '* Estimated time.',
  // зареждане
  'Зареждам…': 'Loading…', 'Подготвям „{0}“…': 'Preparing “{0}”…', 'Моделите не се заредиха. Провери връзката и презареди страницата.': 'The models did not load. Check your connection and reload the page.', 'Играта не тръгна: {0}': 'The game did not start: {0}',
  // писти
  'Черноморие': 'Black Sea', 'Крайбрежна, бърза, ясен ден': 'Coastal, fast, clear day', 'Рила': 'Rila', 'Планинска, с денивелация, залез': 'Mountain, hilly, sunset', 'Пустинна нощ': 'Desert Night', 'Нощна, под прожектори, много широка': 'Night race, floodlit, very wide',
  'Самоков': 'Samokov', 'Истинска писта в България: A1 Motor Park в полето под Рила': 'Real circuit in Bulgaria: A1 Motor Park on the plain below Rila', 'Варна': 'Varna', 'По улиците на центъра: „Приморски“, „Сливница“, „Мария Луиза“, „Бачо Киро“ и „Девня“': 'Through the city centre: Primorski, Slivnitsa, Maria Luiza, Bacho Kiro and Devnya streets',
  'бул. Приморски': 'Primorski Blvd', 'бул. Сливница': 'Slivnitsa Blvd', 'бул. Мария Луиза': 'Maria Luiza Blvd', 'бул. Христо Ботев': 'Hristo Botev Blvd', 'Бачо Киро': 'Bacho Kiro St', 'Козлодуй': 'Kozloduy St', 'Дунав': 'Dunav St', 'Девня': 'Devnya St', 'ОБЩИНА ВАРНА': 'VARNA CITY HALL', 'ХОТЕЛ ЧЕРНО МОРЕ': 'HOTEL CHERNO MORE',
  'ОБРАЗОВАНИЕ БЕЗ РАНИЦИ': 'EDUCATION WITHOUT BACKPACKS', 'ДАННИ ЗА ДОБРО': 'DATA FOR GOOD', 'данни': 'data', 'Образование': 'Education', 'за': 'for', 'Демокрация и': 'Democracy and', 'добро': 'good', 'Околна среда': 'Environment',
  'Каталуния': 'Catalunya', 'Истинско трасе в Испания: дълга права и бързи завои': 'Real layout in Spain: a long straight and fast corners', 'Шпилберг': 'Spielberg', 'Истинско трасе в Австрия: малко завои, стръмни изкачвания': 'Real layout in Austria: few corners, steep climbs',
  'Силвърстоун': 'Silverstone', 'Истинско трасе във Великобритания: равно, дълго и много бързо': 'Real layout in the UK: flat, long and very fast', 'Остин': 'Austin', 'Истинско трасе в САЩ: стръмен първи завой и дълга права': 'Real layout in the USA: a steep first corner and a long straight', 'Сепанг': 'Sepang', 'Истинско трасе в Малайзия: широки завои сред палми': 'Real layout in Malaysia: wide corners among palm trees',
  'Трасета: ©': 'Track layouts: ©', 'и': 'and', '; сгради във Варна:': '; buildings in Varna:', 'Катедралата': 'the Cathedral', 'от minty_refresh,': 'by minty_refresh,', ', с промени. Останалата околност е измислена.': ', modified. The rest of the scenery is made up.',
  // реклами
  'ОБРАЗОВАНИЕ': 'EDUCATION', 'БЕЗ': 'WITHOUT', 'РАНИЦИ': 'BACKPACKS', 'ДАННИ': 'DATA', 'ЗА': 'FOR', 'ДОБРО': 'GOOD',
  'Орлов': 'Orlov', 'Вихров': 'Vihrov', 'Рибейро': 'Ribeiro', 'Танака': 'Tanaka', 'Маркети': 'Marchetti', 'Дюран': 'Durand', 'Халберг': 'Hallberg', 'Стоев': 'Stoev', 'Феран': 'Ferran', 'Кестлер': 'Kestler', 'О’Брайън': 'O’Brien',
};
export const DICT = { en: EN }, LANGS = ['bg', 'en'], web = typeof document !== 'undefined';
export const lang = (() => { // адресът (?lang=en) е пред запазения избор, после е езикът на началната страница, накрая – на браузъра
  if (!web) return 'bg'; let l = new URLSearchParams(location.search).get('lang'); try { l ||= localStorage.getItem('moto.lang') || localStorage.getItem('d4-lang'); } catch { /* частен режим */ }
  if (l === 'de') return 'en'; return LANGS.includes(l) ? l : (navigator.languages?.[0] || 'bg').startsWith('bg') ? 'bg' : 'en';
})();
export const tr = (s, ...a) => (DICT[lang]?.[s] ?? s).replace(/\{(\d)\}/g, (_, i) => a[i]);
export const place = n => lang === 'en' ? n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th') + ' place' : `${n}-о място`;
export function setLang(l) { try { localStorage.setItem('moto.lang', l); } catch { /* частен режим */ } const u = new URL(location.href); u.searchParams.delete('lang'); if (l !== lang || u.href !== location.href) location.replace(u.href); }
// Превежда статичния HTML. Прави се веднъж, преди менюто да се нарисува.
if (web) {
  document.documentElement.lang = lang;
  if (lang !== 'bg') {
    document.title = tr(document.title); const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), D = DICT[lang];
    while (w.nextNode()) { const n = w.currentNode, k = n.data.trim(); if (D[k]) n.data = n.data.replace(k, D[k]); }
    document.querySelectorAll('[aria-label]').forEach(e => e.setAttribute('aria-label', tr(e.getAttribute('aria-label')))); document.querySelectorAll('[data-href-en]').forEach(e => { e.href = e.dataset.hrefEn; });
  }
  document.querySelectorAll('#lang button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.l === lang); b.addEventListener('click', () => setLang(b.dataset.l)); });
}
