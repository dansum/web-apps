// Хиляда кубчета: интерфейс, сцена, звук и запис. Физиката е в sim.js, фигурите са във figures.js.
(function () {
  const load = src => new Promise((ok, no) => { const el = document.createElement('script'); el.src = src; el.onload = ok; el.onerror = no; document.head.appendChild(el); });
  const engine = () => window.Ammo && window.Ammo.btRigidBody;
  let chain = Promise.resolve();
  // if the device refused the big block of memory, load the engine again and ask for less
  for (const mb of [128, 0]) {
    chain = chain.then(() => {
      if (engine()) return;
      try { window.Ammo = undefined; } catch (e) {}
      if (mb) window.__heap.set(mb);
      return load('lib/ammo.js').catch(() => {}).then(window.__heap.clear);
    });
  }
  chain.then(boot, boot);
})();
function boot() {
  'use strict';
  const $ = id => document.getElementById(id);
  const stage = $('stage'), canvas = $('view'), loading = $('loading'), app = $('app');
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const MAXN = 20000, MINN = 20;

  // ---------- words ----------
  const LOCALE = { bg: 'bg-BG', en: 'en-US', de: 'de-DE' };
  const T = {
    bg: {
      title: '{n} кубчета', sub: 'всяко е с ръб 10 cm, тоест точно един литър',
      canvas: 'Тримерна сцена: фигура от {n} кубчета върху разграфен под. Enter хвърля топката в средата, стрелките въртят изгледа, плюс и минус приближават.',
      showAll: 'Покажи всички кубчета', rebuild: 'Построй отново', figures: 'Фигура',
      count: 'Кубчета', countAria: 'Брой кубчета, от 20 до 20 000', total: 'общо {m}',
      cubeMass: 'Маса на кубче', cubeMassAria: 'Маса на едно кубче в килограми', matAria: 'Материал на кубчетата', otherMat: 'друг материал',
      ball: 'Топка', ballAria: 'Маса на топката в килограми', ballKind: 'Вид топка', otherBall: 'друга топка',
      speed: 'Скорост', speedAria: 'Скорост на топката в метри в секунда', impact: 'удар {e}',
      note: 'Топката предава на кубчетата своя импулс. Леките излитат надалеч, тежките едва помръдват, а въздухът спира стиропора много по-бързо от стоманата.',
      momentum: 'Импулс', energy: 'Енергия',
      hintTouch: 'Докосни фигурата, за да хвърлиш топката. Плъзни, за да завъртиш; щипни, за да приближиш.',
      hintMouse: 'Кликни върху фигурата, за да хвърлиш топката. Влачи, за да завъртиш; колелцето приближава.',
      moved: 'разместени <b>{k}</b> от {n}', held: 'фигурата устоя', farthest: 'най‑далеч <b>{d} m</b>',
      sayMoved: 'Разместени са {k} от {n} кубчета, най-далечното е на {d} метра.', sayNone: 'Нито едно кубче не се размести.',
      slow: 'забавен кадър ×{k}',
      no3d: '3D библиотеката не се зареди. Провери връзката с интернет и презареди страницата.',
      noPhysics: 'Физичният двигател не се зареди. Провери връзката с интернет и презареди страницата.',
      noWebgl: 'Този браузър не успя да пусне 3D графиката (WebGL).',
      died: 'Паметта на физичния двигател свърши и симулацията спря. Презареди страницата и опитай с по-малко кубчета.',
      hName: 'Ще върви ли гладко', hWait: 'Измервам устройството…', h0: 'Ще върви гладко', h1: 'Очаквай забавяне', h2: 'Ще бъде много бавно', hDead: 'Симулацията спря',
      hHit: 'Обикновен удар', hAll: 'Пълно срутване', hGfx: 'Графика', hMem: 'Памет',
      realtime: 'реална скорост', slower: '×{k} от реалната', gfxMs: '{ms} ms на кадър', noGpu: 'без видеокарта', mem: 'до {k} движещи се',
      adviceN: 'На това устройство върви гладко до около {n} кубчета.',
      adviceGfx: 'Тук бави рисуването: браузърът работи без видеокарта.',
      adviceMem: 'Наведнъж могат да се движат най-много {k} кубчета, останалите изчакват реда си.',
      basis: 'Оценка по измерване на това устройство.',
      home: '← ДЧ', homeAria: 'Всички приложения в „ДЧ“', donate: 'Стани дарител',
      sound: 'Звук', split: 'Два изгледа едновременно',
      fps: '{n} кадъра/s',
      recIdle: 'Запиши клип: 10 секунди след следващото хвърляне', recCancel: 'Откажи записа', recStop: 'Спри записа и запази заснетото',
      recWait: 'хвърли топката: записвам 10 s', recOn: 'запис {t} / 10 s', recEnd: 'довършвам клипа…', recFail: 'записът не успя',
      clipReady: 'Клипът е готов.', saveClip: 'Запази клипа · {s}', saved: 'клипът е запазен', saveBusy: 'опитай пак след малко', saveFail: 'запазването не успя',
      saveNowhere: 'тук не може да се запази файл: отвори страницата в браузър на компютър',
      caption: '{n} · кубче {m} · топка {b} с {v} m/s',
      fig_tower: 'Кула', fig_pyramid: 'Пирамида', fig_statue: 'Статуя', fig_cube: 'Куб', fig_wall: 'Стена', fig_castle: 'Замък', fig_city: 'Град', fig_pins: 'Кегли',
      fig_stairs: 'Стълбище', fig_dome: 'Купол', fig_chimney: 'Комин', fig_maze: 'Лабиринт', fig_heart: 'Сърце', fig_rocket: 'Ракета', fig_spiral: 'Спирала',
      mat_foam: 'стиропор', mat_wood: 'дърво', mat_ice: 'лед', mat_concrete: 'бетон', mat_steel: 'стомана', mat_gold: 'злато',
      ball_0: 'плажна топка', ball_1: 'волейболна топка', ball_2: 'футболна топка', ball_3: 'топка за боулинг', ball_4: 'желязно гюле'
    },
    en: {
      title: '{n} cubes', sub: 'each one is 10 cm on a side, exactly one litre',
      canvas: '3D scene: a figure made of {n} cubes on a ruled floor. Enter throws the ball at the middle, the arrow keys turn the view, plus and minus zoom.',
      showAll: 'Show all cubes', rebuild: 'Rebuild', figures: 'Figure',
      count: 'Cubes', countAria: 'Number of cubes, from 20 to 20,000', total: 'total {m}',
      cubeMass: 'Cube mass', cubeMassAria: 'Mass of one cube in kilograms', matAria: 'Material of the cubes', otherMat: 'other material',
      ball: 'Ball', ballAria: 'Mass of the ball in kilograms', ballKind: 'Kind of ball', otherBall: 'other ball',
      speed: 'Speed', speedAria: 'Speed of the ball in metres per second', impact: 'impact {e}',
      note: 'The ball hands its momentum over to the cubes. Light ones fly far, heavy ones barely move, and air stops foam much sooner than steel.',
      momentum: 'Momentum', energy: 'Energy',
      hintTouch: 'Tap the figure to throw the ball. Drag to turn the view, pinch to zoom.',
      hintMouse: 'Click the figure to throw the ball. Drag to turn the view, scroll to zoom.',
      moved: 'moved <b>{k}</b> of {n}', held: 'the figure held', farthest: 'farthest <b>{d} m</b>',
      sayMoved: '{k} of {n} cubes were moved, the farthest lies {d} metres away.', sayNone: 'Not a single cube moved.',
      slow: 'slow motion ×{k}',
      no3d: 'The 3D library did not load. Check your connection and reload the page.',
      noPhysics: 'The physics engine did not load. Check your connection and reload the page.',
      noWebgl: 'This browser could not start 3D graphics (WebGL).',
      died: 'The physics engine ran out of memory and the simulation stopped. Reload the page and try fewer cubes.',
      hName: 'Will it run smoothly', hWait: 'Measuring this device…', h0: 'It will run smoothly', h1: 'Expect slowdowns', h2: 'This will be very slow', hDead: 'The simulation stopped',
      hHit: 'Ordinary hit', hAll: 'Total collapse', hGfx: 'Graphics', hMem: 'Memory',
      realtime: 'real speed', slower: '×{k} of real speed', gfxMs: '{ms} ms per frame', noGpu: 'no GPU', mem: 'up to {k} in motion',
      adviceN: 'On this device it runs smoothly up to about {n} cubes.',
      adviceGfx: 'Drawing is the bottleneck here: the browser is working without a graphics card.',
      adviceMem: 'At most {k} cubes can move at once; the rest wait their turn.',
      basis: 'Estimated from a measurement on this device.',
      home: '← D4', homeAria: 'All D4 apps', donate: 'Donate',
      sound: 'Sound', split: 'Two views at once',
      fps: '{n} fps',
      recIdle: 'Record a clip: 10 seconds after the next throw', recCancel: 'Cancel the recording', recStop: 'Stop recording and keep what was filmed',
      recWait: 'throw the ball: recording 10 s', recOn: 'recording {t} / 10 s', recEnd: 'finishing the clip…', recFail: 'the recording failed',
      clipReady: 'The clip is ready.', saveClip: 'Save the clip · {s}', saved: 'clip saved', saveBusy: 'try again in a moment', saveFail: 'saving failed',
      saveNowhere: 'a file cannot be saved here: open the page in a browser on a computer',
      caption: '{n} · cube {m} · ball {b} at {v} m/s',
      fig_tower: 'Tower', fig_pyramid: 'Pyramid', fig_statue: 'Statue', fig_cube: 'Cube', fig_wall: 'Wall', fig_castle: 'Castle', fig_city: 'City', fig_pins: 'Pins',
      fig_stairs: 'Stairs', fig_dome: 'Dome', fig_chimney: 'Chimney', fig_maze: 'Maze', fig_heart: 'Heart', fig_rocket: 'Rocket', fig_spiral: 'Spiral',
      mat_foam: 'foam', mat_wood: 'wood', mat_ice: 'ice', mat_concrete: 'concrete', mat_steel: 'steel', mat_gold: 'gold',
      ball_0: 'beach ball', ball_1: 'volleyball', ball_2: 'football', ball_3: 'bowling ball', ball_4: 'iron cannonball'
    },
    de: {
      title: '{n} Würfel', sub: 'jeder mit 10 cm Kantenlänge, also genau ein Liter',
      canvas: '3D-Szene: eine Figur aus {n} Würfeln auf kariertem Boden. Enter wirft den Ball in die Mitte, die Pfeiltasten drehen die Ansicht, Plus und Minus zoomen.',
      showAll: 'Alle Würfel zeigen', rebuild: 'Neu aufbauen', figures: 'Figur',
      count: 'Würfel', countAria: 'Anzahl der Würfel, von 20 bis 20.000', total: 'gesamt {m}',
      cubeMass: 'Würfelmasse', cubeMassAria: 'Masse eines Würfels in Kilogramm', matAria: 'Material der Würfel', otherMat: 'anderes Material',
      ball: 'Ball', ballAria: 'Masse des Balls in Kilogramm', ballKind: 'Art des Balls', otherBall: 'anderer Ball',
      speed: 'Tempo', speedAria: 'Geschwindigkeit des Balls in Metern pro Sekunde', impact: 'Aufprall {e}',
      note: 'Der Ball gibt seinen Impuls an die Würfel weiter. Leichte fliegen weit, schwere rühren sich kaum, und die Luft bremst Styropor viel früher als Stahl.',
      momentum: 'Impuls', energy: 'Energie',
      hintTouch: 'Tippe auf die Figur, um den Ball zu werfen. Wischen dreht die Ansicht, zwei Finger zoomen.',
      hintMouse: 'Klicke auf die Figur, um den Ball zu werfen. Ziehen dreht die Ansicht, das Mausrad zoomt.',
      moved: 'verschoben <b>{k}</b> von {n}', held: 'die Figur hat gehalten', farthest: 'am weitesten <b>{d} m</b>',
      sayMoved: '{k} von {n} Würfeln wurden verschoben, der weiteste liegt {d} Meter entfernt.', sayNone: 'Kein einziger Würfel hat sich bewegt.',
      slow: 'Zeitlupe ×{k}',
      no3d: 'Die 3D-Bibliothek wurde nicht geladen. Prüfe die Verbindung und lade die Seite neu.',
      noPhysics: 'Die Physik-Engine wurde nicht geladen. Prüfe die Verbindung und lade die Seite neu.',
      noWebgl: 'Dieser Browser konnte die 3D-Grafik (WebGL) nicht starten.',
      died: 'Der Physik-Engine ist der Speicher ausgegangen, die Simulation wurde angehalten. Lade die Seite neu und nimm weniger Würfel.',
      hName: 'Läuft es flüssig', hWait: 'Gerät wird vermessen …', h0: 'Es läuft flüssig', h1: 'Mit Verzögerungen rechnen', h2: 'Das wird sehr langsam', hDead: 'Die Simulation wurde angehalten',
      hHit: 'Normaler Treffer', hAll: 'Kompletter Einsturz', hGfx: 'Grafik', hMem: 'Speicher',
      realtime: 'Echtzeit', slower: '×{k} der Echtzeit', gfxMs: '{ms} ms pro Bild', noGpu: 'ohne Grafikkarte', mem: 'bis zu {k} in Bewegung',
      adviceN: 'Auf diesem Gerät läuft es bis etwa {n} Würfel flüssig.',
      adviceGfx: 'Hier bremst das Zeichnen: Der Browser arbeitet ohne Grafikkarte.',
      adviceMem: 'Höchstens {k} Würfel können sich gleichzeitig bewegen, die übrigen warten.',
      basis: 'Schätzung nach einer Messung auf diesem Gerät.',
      home: '← D4', homeAria: 'Alle D4-Apps', donate: 'Spenden',
      sound: 'Ton', split: 'Zwei Ansichten gleichzeitig',
      fps: '{n} Bilder/s',
      recIdle: 'Clip aufnehmen: 10 Sekunden nach dem nächsten Wurf', recCancel: 'Aufnahme abbrechen', recStop: 'Aufnahme beenden und das Gefilmte behalten',
      recWait: 'Ball werfen: 10 s Aufnahme', recOn: 'Aufnahme {t} / 10 s', recEnd: 'Clip wird fertiggestellt …', recFail: 'Aufnahme fehlgeschlagen',
      clipReady: 'Der Clip ist fertig.', saveClip: 'Clip speichern · {s}', saved: 'Clip gespeichert', saveBusy: 'gleich noch einmal versuchen', saveFail: 'Speichern fehlgeschlagen',
      saveNowhere: 'hier lässt sich keine Datei speichern: öffne die Seite im Browser am Computer',
      caption: '{n} · Würfel {m} · Ball {b} mit {v} m/s',
      fig_tower: 'Turm', fig_pyramid: 'Pyramide', fig_statue: 'Statue', fig_cube: 'Kubus', fig_wall: 'Mauer', fig_castle: 'Burg', fig_city: 'Stadt', fig_pins: 'Kegel',
      fig_stairs: 'Treppe', fig_dome: 'Kuppel', fig_chimney: 'Schlot', fig_maze: 'Labyrinth', fig_heart: 'Herz', fig_rocket: 'Rakete', fig_spiral: 'Spirale',
      mat_foam: 'Styropor', mat_wood: 'Holz', mat_ice: 'Eis', mat_concrete: 'Beton', mat_steel: 'Stahl', mat_gold: 'Gold',
      ball_0: 'Wasserball', ball_1: 'Volleyball', ball_2: 'Fußball', ball_3: 'Bowlingkugel', ball_4: 'Kanonenkugel'
    }
  };
  // Each figure: its icon, and the direction (around, down from the vertical) from which it is first shown.
  const ICON = (body, stroke) => '<svg viewBox="0 0 16 16" aria-hidden="true" ' + (stroke ? 'fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"' : 'fill="currentColor"') + '>' + body + '</svg>';
  const FIGS = [
    { id: 'tower', view: [0.55, 1.2], icon: ICON('<rect x="4.5" y="10" width="7" height="5"/><rect x="5.5" y="5" width="5" height="5"/><rect x="6.8" y="1" width="2.4" height="4"/>') },
    { id: 'pyramid', view: [0.55, 1.2], icon: ICON('<rect x="1" y="12" width="14" height="3"/><rect x="3" y="9" width="10" height="3"/><rect x="5" y="6" width="6" height="3"/><rect x="7" y="3" width="2" height="3"/>') },
    { id: 'statue', view: [0.45, 1.24], icon: ICON('<rect x="6.5" y="1" width="3" height="3"/><rect x="5.6" y="4.8" width="4.8" height="5.2"/><rect x="3.6" y="4.8" width="1.2" height="5"/><rect x="11.2" y="4.8" width="1.2" height="5"/><rect x="5.6" y="10.6" width="2" height="4.4"/><rect x="8.4" y="10.6" width="2" height="4.4"/>') },
    { id: 'cube', view: [0.55, 1.15], icon: ICON('<rect x="2.5" y="2.5" width="11" height="11" stroke-width="1.6"/><path d="M8 2.5v11M2.5 8h11" stroke-width="1.1"/>', true) },
    { id: 'wall', view: [0.5, 1.22], icon: ICON('<rect x="1" y="3" width="6" height="2.6"/><rect x="8" y="3" width="7" height="2.6"/><rect x="1" y="6.7" width="3" height="2.6"/><rect x="5" y="6.7" width="6" height="2.6"/><rect x="12" y="6.7" width="3" height="2.6"/><rect x="1" y="10.4" width="6" height="2.6"/><rect x="8" y="10.4" width="7" height="2.6"/>') },
    { id: 'castle', view: [0.5, 1.0], icon: ICON('<path d="M1 15V3h1.3v1.5h1.2V3h1.3v4.5h1.4V6h1.2v1.5h1.2V6h1.2v1.5h1.4V3h1.3v1.5h1.2V3H15v12H9.6v-2.6a1.6 1.6 0 0 0-3.2 0V15z"/>') },
    { id: 'city', view: [0.62, 1.0], icon: ICON('<rect x="1" y="8" width="4" height="7"/><rect x="6" y="2" width="4" height="13"/><rect x="11" y="10" width="4" height="5"/>') },
    { id: 'pins', view: [0.32, 1.02], icon: ICON('<path d="M8 1.2c-1 0-1.5.8-1.5 1.8 0 .9.5 1.400.5 2.200 0 1.200-1.600 2.600-1.600 5.400 0 1.700.6 3.200 1 4.200h3.200c.4-1 1-2.500 1-4.200 0-2.800-1.600-4.200-1.600-5.400 0-.8.5-1.300.5-2.200 0-1-.5-1.800-1.500-1.800z"/>') },
    { id: 'stairs', view: [0.8, 1.1], icon: ICON('<path d="M1 15v-3.500h3.500V8H8V4.500h3.500V1H15v14z"/>') },
    { id: 'dome', view: [0.55, 1.15], icon: ICON('<path d="M1.500 14a6.500 6.500 0 0 1 13 0v1h-13z"/><rect x="7.1" y="4.600" width="1.800" height="3.200"/>') },
    { id: 'chimney', view: [0.55, 1.2], icon: ICON('<path d="M5.200 15l1.100-10.500h3.400l1.100 10.500z"/><rect x="5.600" y="1.800" width="4.800" height="1.700"/>') },
    { id: 'maze', view: [0.5, 0.74], icon: ICON('<path d="M5 2H2v12h12V2H8M5 11h3V8M11 14V5H8"/>', true) },
    { id: 'heart', view: [0, 0.7], icon: ICON('<path d="M8 14.300 2.300 8.400a3.500 3.500 0 0 1 5-5l.7.800.7-.800a3.500 3.500 0 0 1 5 5z"/>') },
    { id: 'rocket', view: [0.6, 1.2], icon: ICON('<path d="M8 1c1.900 1.500 2.700 3.700 2.700 6v5H5.300V7c0-2.300.8-4.500 2.700-6zM4.300 9.500l-1.800 3V15l1.800-1.300zM11.700 9.500l1.800 3V15l-1.800-1.300zM7 13h2v2H7z"/>') },
    { id: 'spiral', view: [0.55, 0.98], icon: ICON('<path d="M8.200 7.600L8.800 7.900L9.100 8.700L8.500 9.700L7.100 9.800L5.900 8.700L5.900 6.900L7.500 5.500L9.800 5.700L11.400 7.800L10.900 10.500L8.300 12.200L5.100 11.400L3.400 8.200L4.600 4.600L8.300 3L12.300 4.600L13.800 8.900L11.700 13.200L6.800 14.600L2.300 11.900"/>', true) }
  ];
  const FIG = {}; for (const f of FIGS) FIG[f.id] = f;

  // One cube is 10 cm on a side, i.e. one litre, so its mass in kg is the material's density in g/cm³.
  const MATS = [
    { id: 'foam', m: 0.03, color: '#F2F1E8', rough: 0.95, metal: 0 },
    { id: 'wood', m: 0.6, color: '#D8A465', rough: 0.8, metal: 0 },
    { id: 'ice', m: 0.92, color: '#BCE0EE', rough: 0.3, metal: 0 },
    { id: 'concrete', m: 2.4, color: '#A9AAA3', rough: 0.92, metal: 0 },
    { id: 'steel', m: 7.8, color: '#8596A6', rough: 0.45, metal: 0.25 },
    { id: 'gold', m: 19.3, color: '#E3B23A', rough: 0.4, metal: 0.25 }
  ];
  // All five are about 22 cm across, the size of the ball drawn in the scene.
  const BALLS = [0.1, 0.27, 0.45, 7, 43];
  const CUBE_RANGE = [0.01, 50], BALL_RANGE = [0.05, 50], COUNT_RANGE = [MINN, MAXN];
  const COUNT_STOPS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];

  const st = { figure: 'tower', count: 1000, cubeMass: 0.6, ballMass: 7, ballSpeed: 15, lang: 'bg', sound: true, split: false };
  try {
    const saved = JSON.parse(localStorage.getItem('kubcheta') || 'null');
    if (saved && FIG[saved.figure]) st.figure = saved.figure;
    if (saved && saved.count >= MINN) st.count = clamp(Math.round(+saved.count), MINN, MAXN);
    if (saved && saved.cubeMass > 0) st.cubeMass = clamp(+saved.cubeMass, 0.01, 100);
    if (saved && saved.ballMass > 0) st.ballMass = clamp(+saved.ballMass, 0.02, 100);
    if (saved && saved.ballSpeed > 0) st.ballSpeed = clamp(+saved.ballSpeed, 2, 40);
    if (saved && T[saved.lang]) st.lang = saved.lang;
    if (saved && saved.sound === false) st.sound = false;
    if (saved && saved.split === true) st.split = true;
  } catch (e) {}
  const save = () => { try { localStorage.setItem('kubcheta', JSON.stringify(st)); } catch (e) {} };
  const t = (key, vars) => { let s = T[st.lang][key]; if (s === undefined) s = T.bg[key]; return vars ? s.replace(/\{(\w+)\}/g, (m, k) => vars[k]) : s; };
  const fmt = n => n.toLocaleString(LOCALE[st.lang], { maximumFractionDigits: n >= 100 ? 0 : n >= 10 ? 1 : n >= 1 ? 2 : 3 });

  let dead = false;
  function fail(msg) { loading.textContent = msg; loading.classList.add('error'); loading.hidden = false; }
  document.documentElement.lang = app.lang = st.lang;
  loading.textContent = '';
  if (!window.THREE) return fail(t('no3d'));
  if (!window.Ammo || !window.Ammo.btRigidBody || !window.CubeSim) return fail(t('noPhysics'));
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { return fail(t('noWebgl')); }
  let sim;
  try { sim = new CubeSim(window.Ammo, { capacity: st.count }); }
  catch (e) { return fail(t('noPhysics')); }
  const S = CubeSim.S, R = CubeSim.BALL_R, G = CubeSim.G;

  // ---------- scene ----------
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0xffffff, 200, 1500);
  const camera = new THREE.PerspectiveCamera(36, 1, 1, 7000);
  const lin = c => new THREE.Color(c).convertSRGBToLinear();
  const css = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

  const hemi = new THREE.HemisphereLight(0xffffff, 0xcfd6d2, 0.78);
  const sun = new THREE.DirectionalLight(0xffffff, 0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.07;
  scene.add(hemi, sun, sun.target);

  // floor: graph paper, one small square per cube (10 cm), heavier lines every 1 m and 5 m
  const gridCanvas = document.createElement('canvas'); gridCanvas.width = gridCanvas.height = 1024;
  const gridTex = new THREE.CanvasTexture(gridCanvas);
  gridTex.wrapS = gridTex.wrapT = THREE.RepeatWrapping; gridTex.repeat.set(140, 140);
  gridTex.anisotropy = renderer.capabilities.getMaxAnisotropy(); gridTex.encoding = THREE.sRGBEncoding;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000), new THREE.MeshBasicMaterial({ map: gridTex }));
  floor.rotation.x = -Math.PI / 2;
  // distance rings around the figure, labelled in metres
  const ringCanvas = document.createElement('canvas'); ringCanvas.width = ringCanvas.height = 2048;
  const ringTex = new THREE.CanvasTexture(ringCanvas);
  ringTex.anisotropy = gridTex.anisotropy; ringTex.encoding = THREE.sRGBEncoding;
  const RING_SPAN = 240;                                    // 24 m
  const rings = new THREE.Mesh(new THREE.PlaneGeometry(RING_SPAN, RING_SPAN), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }));
  rings.rotation.x = -Math.PI / 2; rings.renderOrder = 1;
  const shadowMat = new THREE.ShadowMaterial({ opacity: 0.24, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
  const shadowFloor = new THREE.Mesh(new THREE.PlaneGeometry(7000, 7000), shadowMat);
  shadowFloor.rotation.x = -Math.PI / 2; shadowFloor.receiveShadow = true; shadowFloor.renderOrder = 2;
  scene.add(floor, rings, shadowFloor);

  // cubes: one instanced mesh with room for the largest figure; a faint darker rim on every face keeps neighbours readable as separate blocks
  const faceCanvas = document.createElement('canvas'); faceCanvas.width = faceCanvas.height = 64;
  (function () {
    const g = faceCanvas.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(0,0,0,.16)'; g.lineWidth = 6; g.strokeRect(0, 0, 64, 64);
    g.strokeStyle = 'rgba(0,0,0,.14)'; g.lineWidth = 2; g.strokeRect(0, 0, 64, 64);
  })();
  const faceTex = new THREE.CanvasTexture(faceCanvas); faceTex.encoding = THREE.sRGBEncoding; faceTex.anisotropy = 4;
  const cubeMat = new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.8, metalness: 0 });
  const cubes = new THREE.InstancedMesh(new THREE.BoxGeometry(S, S, S), cubeMat, MAXN);
  cubes.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  cubes.setColorAt(0, new THREE.Color(1, 1, 1));            // creates the colour buffer at full size
  cubes.count = 0;
  cubes.castShadow = cubes.receiveShadow = true; cubes.frustumCulled = false;
  scene.add(cubes);
  const ballMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.05 });
  const ballGeo = new THREE.SphereGeometry(R, 32, 20);
  const ballMeshes = [0, 1, 2].map(() => { const m = new THREE.Mesh(ballGeo, ballMat); m.castShadow = true; m.visible = false; scene.add(m); return m; });

  let dirty = true, thrown = 0;
  const VIEW0 = { theta: 0.55, phi: 1.2 };

  function drawFloor() {
    const g = gridCanvas.getContext('2d'), n = 1024, fine = css('--grid'), bold = css('--grid-bold');
    g.globalAlpha = 1; g.fillStyle = css('--floor'); g.fillRect(0, 0, n, n);
    const lines = (step, w, color, alpha) => {
      g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = w; g.beginPath();
      for (let p = 0; p <= n + 0.5; p += step) { g.moveTo(p, 0); g.lineTo(p, n); g.moveTo(0, p); g.lineTo(n, p); }
      g.stroke();
    };
    lines(n / 50, 1, fine, 0.45);          // 10 cm
    lines(n / 5, 2, fine, 1);              // 1 m
    lines(n, 5, bold, 1);                  // 5 m (the tile edge)
    g.globalAlpha = 1; gridTex.needsUpdate = true;

    const r = ringCanvas.getContext('2d'), rn = ringCanvas.width, c = rn / 2, pxm = rn / (RING_SPAN / 10);
    r.clearRect(0, 0, rn, rn);
    r.strokeStyle = bold; r.fillStyle = bold; r.globalAlpha = 1;
    for (const m of [1, 2, 3, 4, 5, 10]) {
      r.lineWidth = m === 5 || m === 10 ? 4.5 : 2.5;
      r.beginPath(); r.arc(c, c, m * pxm, 0, Math.PI * 2); r.stroke();
    }
    // labels lie on the floor, turned to face the usual camera position
    r.font = '700 23px Lato, system-ui, sans-serif'; r.textBaseline = 'bottom'; r.textAlign = 'right';
    const ux = -Math.cos(VIEW0.theta), uy = Math.sin(VIEW0.theta);
    for (const m of [1, 2, 3, 4, 5, 10]) {
      r.save(); r.translate(c + ux * m * pxm, c + uy * m * pxm); r.rotate(-VIEW0.theta);
      r.fillText(m + ' m', -7, -5); r.restore();
    }
    ringTex.needsUpdate = true;
  }
  function applyTheme() {
    const stageColor = css('--stage');
    scene.background = new THREE.Color(stageColor);
    scene.fog.color.copy(lin(stageColor));
    ballMat.color.copy(lin(css('--accent')));
    const dark = new THREE.Color(stageColor).getHSL({}).l < 0.4;
    hemi.intensity = dark ? 0.62 : 0.78; hemi.groundColor.set(dark ? 0x3a544c : 0xcfd6d2);
    shadowMat.opacity = parseFloat(css('--shade')) || 0.24;
    drawFloor(); dirty = true; kick();
  }

  // ---------- camera ----------
  // One or two views of the same scene, each with its own direction. The second opens beside the first on a
  // wide stage and below it on a tall one.
  const mkView = cam => ({ theta: VIEW0.theta, phi: VIEW0.phi, r: 90, target: new THREE.Vector3(0, 10, 0), moved: false, camera: cam, x: 0, y: 0, w: 1, h: 1 });
  const views = [mkView(camera), mkView(new THREE.PerspectiveCamera(36, 1, 1, 7000))], view = views[0];
  let split = st.split, focus = view, fitBox = null;
  const shown = () => split ? views : [view];
  function layout() {
    const W = stage.clientWidth, H = stage.clientHeight, how = !split ? '' : W >= H ? 'side' : 'stack', w2 = Math.floor(W / 2), h2 = Math.floor(H / 2);
    Object.assign(view, how === 'side' ? { x: 0, y: 0, w: w2, h: H } : how === 'stack' ? { x: 0, y: 0, w: W, h: h2 } : { x: 0, y: 0, w: W, h: H });
    Object.assign(views[1], how === 'side' ? { x: w2, y: 0, w: W - w2, h: H } : { x: 0, y: h2, w: W, h: H - h2 });
    for (const v of shown()) { v.camera.aspect = v.w / Math.max(1, v.h); v.camera.updateProjectionMatrix(); }
    const line = $('divide'); line.hidden = !split; line.className = 'over divide ' + how; app.classList.toggle('stacked', how === 'stack');
    if (!split) focus = view;
  }
  function viewAt(clientX, clientY) {
    const r = canvas.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
    return shown().find(v => x >= v.x && x < v.x + v.w && y >= v.y && y < v.y + v.h) || view;
  }
  // the sun's shadow covers what the views are looking at
  function placeSun() {
    const vs = shown(), sc = sun.shadow.camera;
    let cx = 0, cz = 0, reach = 0;
    for (const v of vs) { cx += v.target.x / vs.length; cz += v.target.z / vs.length; }
    for (const v of vs) reach = Math.max(reach, v.r * 0.85 + Math.hypot(v.target.x - cx, v.target.z - cz));
    const half = clamp(reach, 45, 190);
    sc.left = -half; sc.right = half; sc.top = half; sc.bottom = -half; sc.near = 20; sc.far = 640; sc.updateProjectionMatrix();
    sun.target.position.set(cx, 0, cz); sun.position.set(cx - 95, 300, cz + 130);
  }
  function placeCamera(v) {
    v.phi = clamp(v.phi, 0.12, 1.53); v.r = clamp(v.r, 9, 1400);
    v.target.y = clamp(v.target.y, 0, 220);
    const sp = Math.sin(v.phi);
    v.camera.position.set(v.target.x + v.r * sp * Math.sin(v.theta), v.target.y + v.r * Math.cos(v.phi), v.target.z + v.r * sp * Math.cos(v.theta));
    v.camera.lookAt(v.target);
    placeSun(); dirty = true;
  }
  // Frame a cylinder (radius rad, height top) around the origin, keeping the title block and the buttons clear.
  // With `keep` the viewer's own direction is kept and only the distance changes. The second view starts out
  // looking from the far side and from higher up.
  const probe = new THREE.Vector3();
  function fitCamera(v, f, keep) {
    f = f || fitBox; if (!f) return;
    const W = v.w, H = v.h, cam = v.camera;
    const above = v.y < 2 ? Math.min(W >= 700 ? 44 : split ? 96 : 124, H * (split ? 0.4 : 0.3)) : 12, below = v.y + v.h > stage.clientHeight - 2 ? Math.min(62, H * 0.24) : 12;
    const topN = 1 - 2 * above / H, botN = -1 + 2 * below / H, sideN = 1 - 2 * 10 / W;
    const tv = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    if (!keep) { const a = FIG[st.figure].view, far = v === views[1]; v.theta = a[0] + (far ? 2.3 : 0); v.phi = far ? Math.max(0.55, a[1] - 0.4) : a[1]; v.moved = false; }
    v.target.set(0, f.top * 0.5, 0); v.r = 150;
    for (let pass = 0; pass < 7; pass++) {
      placeCamera(v); cam.updateMatrixWorld(true); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
      for (let k = 0; k < 16; k++) {
        const a = k * Math.PI / 4;
        probe.set(Math.cos(a) * f.rad, k < 8 ? 0 : f.top, Math.sin(a) * f.rad).project(cam);
        x0 = Math.min(x0, probe.x); x1 = Math.max(x1, probe.x); y0 = Math.min(y0, probe.y); y1 = Math.max(y1, probe.y);
      }
      const k = Math.max(Math.max(-x0, x1) / sideN, (y1 - y0) / (topN - botN));
      v.r = clamp(v.r * k, 9, 1400);
      v.target.y += ((y0 + y1) / 2 / k - (topN + botN) / 2) * v.r * tv;
    }
    placeCamera(v);
  }
  // where the cubes are now: the radius that holds most of them, and how high they still reach
  function cloud() {
    const n = sim.n, d = new Float32Array(n), p = sim.pos;
    for (let i = 0; i < n; i++) d[i] = Math.hypot(p[i * 3], p[i * 3 + 2]);
    const sorted = Float32Array.from(d).sort();
    const rad = sorted[Math.min(n - 1, Math.floor(n * 0.93))] + 1.5;
    let top = 2;
    for (let i = 0; i < n; i++) if (d[i] <= rad) top = Math.max(top, p[i * 3 + 1] + 0.6);
    return { rad, top };
  }
  function resize() {
    const w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false); layout();
    const c = thrown ? cloud() : null;
    for (const v of shown()) { if (!v.moved) fitCamera(v, c); else placeCamera(v); }
    kick();
  }
  // draw every open view; with two of them the shadows are worked out once and used for both
  function draw() {
    const H = stage.clientHeight, vs = shown(), two = vs.length > 1;
    renderer.setScissorTest(two);
    renderer.shadowMap.autoUpdate = !two; if (two) renderer.shadowMap.needsUpdate = true;
    for (const v of vs) {
      renderer.setViewport(v.x, H - v.y - v.h, v.w, v.h);
      if (two) renderer.setScissor(v.x, H - v.y - v.h, v.w, v.h);
      scene.fog.near = v.r * 1.5 + 120; scene.fog.far = v.r * 4 + 1100;
      renderer.render(scene, v.camera);
    }
  }
  function setSplit(on) {
    split = st.split = !!on; save(); layout();
    $('split').setAttribute('aria-pressed', split);
    const c = thrown ? cloud() : null;
    fitCamera(view, c, view.moved);
    if (split) fitCamera(views[1], c, false);
    kick(); clearTimeout(measureTimer); measureTimer = setTimeout(measure, 300);
  }

  // ---------- cubes ----------
  const tmpColor = new THREE.Color();
  function materialAt(m) {
    if (m <= MATS[0].m) return { a: MATS[0], b: MATS[0], t: 0 };
    for (let i = 0; i < MATS.length - 1; i++) if (m <= MATS[i + 1].m) return { a: MATS[i], b: MATS[i + 1], t: Math.log(m / MATS[i].m) / Math.log(MATS[i + 1].m / MATS[i].m) };
    return { a: MATS[MATS.length - 1], b: MATS[MATS.length - 1], t: 0 };
  }
  function paintCubes() {
    const { a, b, t: mix } = materialAt(st.cubeMass), n = sim.n;
    const base = new THREE.Color(a.color).lerp(new THREE.Color(b.color), mix);
    cubeMat.roughness = a.rough + (b.rough - a.rough) * mix; cubeMat.metalness = a.metal + (b.metal - a.metal) * mix;
    for (let i = 0; i < n; i++) {
      let h = Math.imul(i ^ 0x9E3779B9, 0x85EBCA6B); h ^= h >>> 13; h = Math.imul(h, 0xC2B2AE35); h ^= h >>> 16;
      const k = 0.9 + 0.17 * ((h >>> 0) / 4294967296);                     // each block a slightly different shade
      tmpColor.copy(base).multiplyScalar(k).convertSRGBToLinear();
      cubes.setColorAt(i, tmpColor);
    }
    const at = cubes.instanceColor; at.updateRange.offset = 0; at.updateRange.count = n * 3; at.needsUpdate = true; dirty = true;
  }
  function syncInstances() {
    const a = cubes.instanceMatrix.array, p = sim.pos, r = sim.rot, touched = sim.touched, n = sim.n;
    let any = false;
    for (let i = 0; i < n; i++) {
      if (!touched[i]) continue;
      touched[i] = 0; any = true;
      const o = i * 16, q = i * 9;
      a[o] = r[q]; a[o + 1] = r[q + 3]; a[o + 2] = r[q + 6]; a[o + 3] = 0;
      a[o + 4] = r[q + 1]; a[o + 5] = r[q + 4]; a[o + 6] = r[q + 7]; a[o + 7] = 0;
      a[o + 8] = r[q + 2]; a[o + 9] = r[q + 5]; a[o + 10] = r[q + 8]; a[o + 11] = 0;
      a[o + 12] = p[i * 3]; a[o + 13] = p[i * 3 + 1]; a[o + 14] = p[i * 3 + 2]; a[o + 15] = 1;
    }
    if (any) { const at = cubes.instanceMatrix; at.updateRange.offset = 0; at.updateRange.count = n * 16; at.needsUpdate = true; dirty = true; }
    sim.balls.forEach((b, k) => {
      const m = ballMeshes[k];
      if (m.visible !== b.live) { m.visible = b.live; dirty = true; }
      if (b.live) { m.position.set(b.pos[0], b.pos[1], b.pos[2]); m.quaternion.set(b.quat[0], b.quat[1], b.quat[2], b.quat[3]); dirty = true; }
    });
  }
  function die() {
    dead = true; running = false;
    if (clip.state === 'recording') endClip();
    fail(t('died')); showLamp();
  }
  function rebuild(refit, keepDirection) {
    if (dead) return;
    if (clip.state === 'recording') endClip();                            // the clip ends where the figure is put back
    const pts = FIGURES[st.figure](st.count);
    try { sim.build(pts, st.cubeMass); } catch (e) { return die(); }
    cubes.count = sim.n;
    let top = 0, rad = 0;
    for (const p of pts) { top = Math.max(top, p[1] + 0.5); rad = Math.max(rad, Math.hypot(p[0], p[2]) + 0.6); }
    fitBox = { top: top * S, rad };
    thrown = 0;
    paintCubes(); syncInstances();
    for (const v of shown()) if (refit || !v.moved) fitCamera(v, null, keepDirection && v.moved);
    pace.fps = pace.speed = null; showPace();
    showTitle(); showReadout(); dirty = true; kick();
    clearTimeout(measureTimer); measureTimer = setTimeout(measure, 120);
  }

  // ---------- will it run smoothly? ----------
  // Three things can go wrong with a big figure: the physics cannot keep up, drawing is slow, or the engine's
  // memory is too small for everything to move at once. Each is measured on this device and turned into a forecast.
  const health = { k: 0, bench: null, now: null, samples: [], soft: false };
  let measureTimer = 0;
  try {
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    health.soft = /swiftshader|llvmpipe|software|basic render/i.test(String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : ''));
  } catch (e) {}
  // cost of one physics step with nothing moving, and of drawing one frame, for the figure that is standing now
  function measure() {
    clearTimeout(measureTimer);
    if (dead || !health.k) return;                                      // the benchmark calls again once the physics code has warmed up
    if (sim.busy()) { measureTimer = setTimeout(measure, 1500); return; }
    let render = 1e9;
    const reps = sim.n > 4000 ? 2 : 6, a0 = performance.now();          // browsers round their clocks, so time several steps together
    for (let i = 0; i < reps; i++) sim.advance(1 / CubeSim.HZ, 1);
    const base = (performance.now() - a0) / reps;
    if (sim.failed) return die();
    try {
      const gl = renderer.getContext(), px = new Uint8Array(4);
      for (let i = 0; i < 2; i++) { const a = performance.now(); draw(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); render = Math.min(render, performance.now() - a); }
    } catch (e) { render = 5; }
    health.now = { n: sim.n, base, render };
    health.samples = health.samples.filter(s => s.n !== sim.n).slice(-10); health.samples.push(health.now);
    showLamp();
  }
  // How long a step takes per moving cube: knock a thousand-cube tower down out of sight and time it.
  // The run also lets the browser optimise the physics code before the first real collapse.
  function benchmark() {
    let bench;
    try { bench = new CubeSim(window.Ammo, { capacity: 1000 }); } catch (e) { health.k = 0.03; return measure(); }
    const pts = FIGURES.tower(1000);
    let pass = 0, steps = 0, ms = 0, moving = 0, idle = 0;
    const start = () => { bench.build(pts, 0.6); bench.throwBall([0, 5, 14], [0, 3, -220], 30); steps = 110; };
    const slice = () => {
      if (dead) return;
      if (sim.busy()) return setTimeout(slice, 250);                       // the real figure goes first
      const t0 = performance.now();
      while (steps > 0 && performance.now() - t0 < 12) {
        const a = performance.now(); bench.advance(1 / CubeSim.HZ, 1); const b = performance.now();
        if (pass === 1 && bench.nLive > 100) { ms += b - a; moving += bench.nLive; }
        steps--;
      }
      if (steps > 0) return setTimeout(slice, 20);
      if (pass === 0) { pass = 1; start(); return setTimeout(slice, 20); }
      bench.build(pts, 0.6);
      const a0 = performance.now();
      for (let i = 0; i < 8; i++) bench.advance(1 / CubeSim.HZ, 1);
      idle = (performance.now() - a0) / 8;
      bench.build(FIGURES.cube(MINN), 1);                                  // lets go of its thousand cubes
      health.k = bench.failed || !moving ? 0.03 : ms / moving;
      health.bench = { n: 1000, base: idle };
      measure(); showLamp();
    };
    try { start(); } catch (e) { health.k = 0.03; return measure(); }
    setTimeout(slice, 0);
  }
  const KNEE = 1600;   // an idle step costs about B·n²/(n + KNEE): per cube it is cheaper while everything fits the processor's cache
  function forecast(N) {
    if (!health.k || !health.samples.length) return null;
    let big = health.samples[0], small = big;
    for (const s of health.samples) { if (s.n > big.n) big = s; if (s.n < small.n) small = s; }
    const ref = health.bench && health.bench.n > big.n ? health.bench : big;
    let base = ref.base * (ref.n + KNEE) / (ref.n * ref.n) * N * N / (N + KNEE), render;
    if (big.n > small.n * 1.5) { const per = Math.max(0, (big.render - small.render) / (big.n - small.n)); render = Math.max(0, small.render - per * small.n) + per * N; }
    else { const fixed = Math.min(big.render, 2); render = fixed + (big.render - fixed) / big.n * N; }
    if (health.now && health.now.n === N) { base = health.now.base; render = health.now.render; }
    const cap = sim.roomFor(N);
    // moving cubes in a dense heap cost more each; then two steps a frame if they fit, else one
    const speed = L => { const step = base + health.k * (1 + L / 5000) * L; return 2 * step + render <= 16.7 ? 1 : 2 * step <= 22 ? 16.7 / (2 * step + render) : 8.33 / Math.max(16.7, step + render); };
    const hit = speed(0.7 * Math.min(N, 100 + 22 * Math.pow(N, 0.45))), all = speed(0.7 * Math.min(cap, 0.6 * N));
    const lHit = hit >= 0.7 ? 0 : hit >= 0.3 ? 1 : 2, lAll = all >= 0.7 ? 0 : all >= 0.1 ? 1 : 2, lGfx = render <= 14 ? 0 : render <= 45 ? 1 : 2, lMem = cap >= 0.6 * N ? 0 : 1;
    return { hit, all, render, cap, lHit, lAll, lGfx, lMem, level: Math.max(lHit, lAll, lGfx, lMem) };
  }
  function smoothLimit() {
    if (forecast(MAXN).level === 0) return MAXN;
    if (forecast(MINN).level > 0) return 0;
    let lo = MINN, hi = MAXN;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (forecast(mid).level === 0) lo = mid; else hi = mid; }
    const q = Math.pow(10, Math.max(0, Math.floor(Math.log10(lo)) - 1));
    return Math.floor(lo / q) * q;
  }
  let lampN = 0;
  function showLamp(N) {
    N = lampN = N || lampN || st.count;
    const lamp = $('lamp'), f = dead ? null : forecast(N);
    const verdict = dead ? t('hDead') : f ? t('h' + f.level) : t('hWait');
    lamp.dataset.level = dead ? 'bad' : f ? ['ok', 'warn', 'bad'][f.level] : 'wait';
    lamp.setAttribute('aria-label', t('hName') + ': ' + verdict); lamp.title = verdict;
    const title = $('lampTitle'); title.textContent = verdict; title.dataset.level = dead ? 2 : f ? f.level : '';
    const put = (id, text, level) => { const el = $(id); el.textContent = text; el.dataset.level = level; };
    const pace = v => v >= 0.95 ? t('realtime') : t('slower', { k: fmt(Math.max(0.01, v >= 0.1 ? Math.round(v * 10) / 10 : Math.round(v * 100) / 100)) });
    const lines = [];
    if (f) {
      put('hHit', pace(f.hit), f.lHit); put('hAll', pace(f.all), f.lAll);
      put('hGfx', t('gfxMs', { ms: fmt(f.render < 10 ? Math.max(0.1, Math.round(f.render * 10) / 10) : Math.round(f.render)) }) + (health.soft ? ' · ' + t('noGpu') : ''), f.lGfx);
      put('hMem', t('mem', { k: fmt(f.cap) }), f.lMem);
      if (f.level > 0) {
        const limit = smoothLimit();
        if (health.soft && f.lGfx > 0) lines.push(t('adviceGfx'));
        if (limit >= MINN && limit < N) lines.push(t('adviceN', { n: fmt(limit) }));
        if (f.lMem > 0) lines.push(t('adviceMem', { k: fmt(f.cap) }));
      }
    } else for (const id of ['hHit', 'hAll', 'hGfx', 'hMem']) put(id, '…', 0);
    lines.push(dead ? t('died') : t('basis'));
    $('hAdvice').textContent = lines.join(' ');
  }
  function toggleLamp(open) {
    const panel = $('lampPanel');
    if (open === undefined) open = panel.hidden;
    panel.hidden = !open; $('lamp').setAttribute('aria-expanded', open);
  }
  $('lamp').addEventListener('click', () => toggleLamp());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('lampPanel').hidden) { toggleLamp(false); $('lamp').focus(); } });
  let swallow = false;
  document.addEventListener('pointerdown', e => {
    if ($('lampPanel').hidden || e.target.closest('.tools')) return;
    toggleLamp(false); swallow = e.target === canvas;                       // that tap only closes the panel, it throws nothing
  }, true);

  // ---------- sound ----------
  // Everything is synthesised. The hardest impacts of each frame get a knock of their own, all the others feed a
  // bed of noise whose loudness follows them, the ball lands with a thump and leaves with a whoosh.
  // The knock takes its tone from the material of the cubes.
  const TONE = {
    foam: { modes: [170, 290], ring: 0.03, grit: 0.9, bright: 0.12, level: 0.4, bed: 500 },
    wood: { modes: [520, 1130, 1790], ring: 0.07, grit: 0.35, bright: 0.45, level: 0.9, bed: 1700 },
    ice: { modes: [1900, 3300, 5200], ring: 0.11, grit: 0.25, bright: 0.85, level: 0.7, bed: 4200 },
    concrete: { modes: [210, 430, 760], ring: 0.06, grit: 0.6, bright: 0.3, level: 1, bed: 900 },
    steel: { modes: [1250, 2870, 4630, 6200], ring: 0.42, grit: 0.12, bright: 0.8, level: 0.75, bed: 3600 },
    gold: { modes: [760, 1810, 3120], ring: 0.26, grit: 0.15, bright: 0.6, level: 0.8, bed: 2400 }
  };
  const audio = { ctx: null, out: null, noise: null, bedGain: null, bedTone: null, knocks: [], knockFor: '', tone: TONE.wood, voices: 0, played: 0 };
  const prevVel = new Float32Array(MAXN * 3), heardAt = new Uint32Array(MAXN), ballVel = [0, 1, 2].map(() => new Float32Array(4));
  let heardFrame = 1;
  // browsers allow sound only after a tap or a key press, so this is called from those
  function audioStart() {
    if (!st.sound) return;
    if (!audio.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try {
        const ctx = audio.ctx = new AC(), squeeze = ctx.createDynamicsCompressor();
        squeeze.threshold.value = -16; squeeze.ratio.value = 8; squeeze.attack.value = 0.003; squeeze.release.value = 0.2;
        audio.out = ctx.createGain(); audio.out.gain.value = 0.8; audio.out.connect(squeeze); squeeze.connect(ctx.destination);
        const len = ctx.sampleRate * 2, d = (audio.noise = ctx.createBuffer(1, len, ctx.sampleRate)).getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
        const bed = ctx.createBufferSource(); bed.buffer = audio.noise; bed.loop = true;
        audio.bedTone = ctx.createBiquadFilter(); audio.bedTone.type = 'lowpass'; audio.bedTone.Q.value = 0.4;
        audio.bedGain = ctx.createGain(); audio.bedGain.gain.value = 0;
        bed.connect(audio.bedTone); audio.bedTone.connect(audio.bedGain); audio.bedGain.connect(audio.out); bed.start();
      } catch (e) { audio.ctx = null; return; }
    }
    if (audio.ctx.state === 'suspended') audio.ctx.resume().catch(() => {});
  }
  // four slightly different knocks for the current material: a few decaying tones and a burst of noise
  function tune() {
    const id = MATS.reduce((a, b) => Math.abs(Math.log(st.cubeMass / b.m)) < Math.abs(Math.log(st.cubeMass / a.m)) ? b : a).id;
    if (audio.knockFor === id) return;
    const ctx = audio.ctx, tone = audio.tone = TONE[id], sr = ctx.sampleRate, len = Math.ceil(sr * Math.min(1.4, tone.ring * 7 + 0.04));
    audio.knockFor = id; audio.knocks = [];
    for (let variant = 0; variant < 4; variant++) {
      const buf = ctx.createBuffer(1, len, sr), d = buf.getChannelData(0);
      const modes = tone.modes.map((f, k) => ({ w: 2 * Math.PI * f * (0.94 + Math.random() * 0.12) / sr, a: (0.5 + Math.random() * 0.5) / (k + 1), tau: tone.ring * sr * (0.7 + Math.random() * 0.6) / (1 + k * 0.5), ph: Math.random() * 6.28 }));
      let low = 0, peak = 0;
      for (let i = 0; i < len; i++) {
        let s = 0;
        for (const m of modes) s += m.a * Math.sin(m.w * i + m.ph) * Math.exp(-i / m.tau);
        low += (Math.random() * 2 - 1 - low) * tone.bright;
        s = s * (1 - tone.grit) + low * tone.grit * 2 * Math.exp(-i / (tone.ring * sr * 0.4));
        d[i] = s * Math.min(1, i / (sr * 0.001)); peak = Math.max(peak, Math.abs(d[i]));
      }
      for (let i = 0; i < len; i++) d[i] /= peak || 1;
      audio.knocks.push(buf);
    }
    audio.bedTone.frequency.value = tone.bed;
  }
  function knock(strength, pan) {
    if (audio.voices >= 40 || strength < 0.02) return;
    const ctx = audio.ctx, src = ctx.createBufferSource(), gain = ctx.createGain();
    src.buffer = audio.knocks[(Math.random() * audio.knocks.length) | 0]; src.playbackRate.value = 0.82 + Math.random() * 0.4;
    gain.gain.value = strength * audio.tone.level * 0.9;
    src.connect(gain);
    if (ctx.createStereoPanner) { const side = ctx.createStereoPanner(); side.pan.value = pan; gain.connect(side); side.connect(audio.out); } else gain.connect(audio.out);
    audio.voices++; audio.played++; src.onended = () => { audio.voices--; };
    src.start();
  }
  function thump(impulse) {                                               // kg·m/s that the ball gave away
    const ctx = audio.ctx, now = ctx.currentTime, osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.setValueAtTime(110, now); osc.frequency.exponentialRampToValueAtTime(42, now + 0.16);
    gain.gain.setValueAtTime(clamp(0.2 + 0.25 * Math.log10(1 + impulse), 0, 0.9), now); gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.connect(gain); gain.connect(audio.out); osc.start(now); osc.stop(now + 0.26); audio.played++;
  }
  function whoosh(speed) {                                                // m/s
    const ctx = audio.ctx, now = ctx.currentTime, src = ctx.createBufferSource(), band = ctx.createBiquadFilter(), gain = ctx.createGain();
    src.buffer = audio.noise; band.type = 'bandpass'; band.Q.value = 1.2;
    band.frequency.setValueAtTime(350, now); band.frequency.exponentialRampToValueAtTime(900 + speed * 45, now + 0.2);
    gain.gain.setValueAtTime(0.0001, now); gain.gain.exponentialRampToValueAtTime(0.1 + speed * 0.01, now + 0.08); gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);
    src.connect(band); band.connect(gain); gain.connect(audio.out); src.start(now, Math.random()); src.stop(now + 0.32); audio.played++;
  }
  // After every simulated frame: an impact shows as a sudden change of velocity that gravity does not explain.
  function listen(done) {
    heardFrame++;
    if (!st.sound || !audio.ctx || audio.ctx.state !== 'running') return;
    tune();
    const live = sim.live, n = sim.nLive, v = sim.vel, fall = G * done;
    let sum = 0, a = -1, b = -1, c = -1, da = 0, db = 0, dc = 0;
    for (let k = 0; k < n; k++) {
      const i = live[k], o = i * 3, vx = v[o], vy = v[o + 1], vz = v[o + 2];
      if (heardAt[i] === heardFrame - 1) {
        const dx = vx - prevVel[o], dy = vy - prevVel[o + 1] + fall, dz = vz - prevVel[o + 2], d2 = dx * dx + dy * dy + dz * dz;
        if (d2 > 30) {
          sum += d2;
          if (d2 > da) { c = b; dc = db; b = a; db = da; a = i; da = d2; } else if (d2 > db) { c = b; dc = db; b = i; db = d2; } else if (d2 > dc) { c = i; dc = d2; }
        }
      }
      prevVel[o] = vx; prevVel[o + 1] = vy; prevVel[o + 2] = vz; heardAt[i] = heardFrame;
    }
    for (const [i, d2] of [[a, da], [b, db], [c, dc]]) {
      if (i < 0) continue;
      probe.set(sim.pos[i * 3], sim.pos[i * 3 + 1], sim.pos[i * 3 + 2]).project(camera);       // left or right, as seen in the first view
      knock(Math.pow(clamp((Math.sqrt(d2) - 5) / 45, 0, 1), 0.7), clamp(probe.x, -1, 1) * 0.8);
    }
    audio.bedGain.gain.setTargetAtTime(Math.min(0.6, 0.0018 * Math.sqrt(sum) * audio.tone.level), audio.ctx.currentTime, 0.05);
    sim.balls.forEach((ball, k) => {
      const p = ballVel[k];
      if (ball.live && p[3] === heardFrame - 1) {
        const dv = Math.hypot(ball.vel[0] - p[0], ball.vel[1] - p[1] + fall, ball.vel[2] - p[2]);
        if (dv > 12) thump(ball.mass * dv / 10);
      }
      p[0] = ball.vel[0]; p[1] = ball.vel[1]; p[2] = ball.vel[2]; p[3] = ball.live ? heardFrame : 0;
    });
  }
  function hush() { if (audio.ctx && audio.bedGain) audio.bedGain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.08); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
  $('sound').addEventListener('click', () => {
    st.sound = !st.sound; save(); $('sound').setAttribute('aria-pressed', st.sound);
    if (!st.sound) return hush();
    audioStart();
    if (audio.ctx) { tune(); knock(0.5, 0); }                              // one knock, to hear that it is on
  });

  // ---------- throwing ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), hitPoint = new THREE.Vector3(), ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function throwAt(clientX, clientY) {
    if (dead) return;
    audioStart();
    const rect = canvas.getBoundingClientRect(), from = viewAt(clientX, clientY), cam = from.camera;
    ndc.set(((clientX - rect.left - from.x) / from.w) * 2 - 1, -((clientY - rect.top - from.y) / from.h) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    const hit = ray.intersectObject(cubes, false)[0];
    if (hit) hitPoint.copy(hit.point);
    else if (!ray.ray.intersectPlane(ground, hitPoint) || hitPoint.distanceTo(cam.position) > 1400) ray.ray.at(from.r, hitPoint);
    hitPoint.y = Math.max(hitPoint.y, R);
    // The ball is released about a fifth of a second short of the target and lobbed so that it lands exactly there;
    // a slow ball therefore starts close by, otherwise gravity would turn the throw into a high arc.
    const v = st.ballSpeed * 10;
    const dir = ray.ray.direction, back = clamp(v * 0.2, R + 0.9, Math.min(36, hitPoint.distanceTo(cam.position) * 0.45));
    const sx = hitPoint.x - dir.x * back, sy = Math.max(R + 0.2, hitPoint.y - dir.y * back), sz = hitPoint.z - dir.z * back;
    const dx = hitPoint.x - sx, dy = hitPoint.y - sy, dz = hitPoint.z - sz;
    const dt = Math.hypot(dx, dy, dz) / v;
    sim.throwBall([sx, sy, sz], [dx / dt, dy / dt + 0.5 * G * dt, dz / dt], st.ballMass);
    thrown++;
    if (st.sound && audio.ctx) whoosh(st.ballSpeed);
    if (clip.state === 'armed') beginClip();
    showReadout(); kick();
  }

  // ---------- clip ----------
  // Ten seconds from the moment the ball is thrown, as a video file. Time in the clip is the simulation's own time,
  // so a collapse that this device can only compute in slow motion still plays at its true speed in the file.
  const CLIP_SECONDS = 10, CLIP_FPS = 30;
  const CODECS = [['avc', 'avc1.640028'], ['avc', 'avc1.4d0028'], ['avc', 'avc1.42E01F'], ['avc', 'avc1.42001f'], ['vp9', 'vp09.00.31.08'], ['av1', 'av01.0.05M.08']];
  const canEncode = typeof window.VideoEncoder === 'function' && typeof window.VideoFrame === 'function' && !!(window.Mp4Muxer && window.Mp4Muxer.Muxer);
  const canStream = typeof window.MediaRecorder === 'function' && typeof canvas.captureStream === 'function';   // older browsers: film the screen as it is
  const clip = { state: 'idle', mode: null, t: 0, next: 0, frames: 0, canvas: null, ctx: null, pick: null, encoder: null, muxer: null, recorder: null, chunks: [], blob: null, ext: 'mp4', name: '', caption: '', error: null, saver: undefined, saving: false, plain: false, note: '', noteUntil: 0 };
  // Where a finished file goes: inside Claude the viewer is asked to save it; a saved copy of this page uses a plain link.
  if (window.claude && typeof window.claude.use === 'function') window.claude.use('downloads').then(d => { clip.saver = d || null; showRec(); }, () => { clip.saver = null; showRec(); });
  else clip.saver = 'link';
  const tenths = v => (Math.floor(v * 10) / 10).toLocaleString(LOCALE[st.lang], { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  function clipNote(key) { clip.note = key; clip.noteUntil = performance.now() + 4500; $('recStatus').textContent = t(key); showRec(); setTimeout(showRec, 4600); }
  function showRec() {
    const rec = $('rec'), info = $('recInfo'), save = $('saveClip'), s = clip.state, able = !!clip.saver && (canEncode || canStream);
    rec.hidden = !able;
    rec.dataset.state = s === 'recording' || s === 'ending' ? 'recording' : s === 'armed' ? 'armed' : 'idle';
    rec.setAttribute('aria-pressed', s === 'armed' || s === 'recording');
    rec.disabled = s === 'arming' || s === 'ending';
    const label = t(s === 'recording' ? 'recStop' : s === 'armed' ? 'recCancel' : 'recIdle');
    rec.setAttribute('aria-label', label); rec.title = label;
    const text = s === 'armed' ? t('recWait') : s === 'recording' ? t('recOn', { t: tenths(clip.t) }) : s === 'ending' ? t('recEnd') : clip.note && performance.now() < clip.noteUntil ? t(clip.note) : '';
    if (info.textContent !== text) info.textContent = text;
    info.hidden = !text; info.dataset.live = s === 'recording';
    save.hidden = !(able && s === 'ready' && clip.blob);
    if (!save.hidden) $('saveClipText').textContent = t('saveClip', { s: fmt(Math.max(0.1, Math.round(clip.blob.size / 104857.6) / 10)) + ' MB' });
  }
  // the picture is scaled to at most 1280 pixels on its longer side and about 0.9 megapixels, which every H.264 encoder accepts
  function clipSize() {
    const w = canvas.width, h = canvas.height, k = Math.min(1, 1280 / Math.max(w, h), Math.sqrt(900000 / (w * h)));
    return [Math.max(2, Math.floor(w * k / 2) * 2), Math.max(2, Math.floor(h * k / 2) * 2)];
  }
  async function armClip() {
    clip.state = 'arming'; clip.blob = null; clip.note = ''; showRec();
    const [w, h] = clipSize();
    clip.canvas = clip.canvas || document.createElement('canvas'); clip.canvas.width = w; clip.canvas.height = h;
    clip.ctx = clip.canvas.getContext('2d', { alpha: false });
    clip.pick = null;
    if (canEncode && !clip.plain) for (const [name, codec] of CODECS) {
      const cfg = { codec, width: w, height: h, bitrate: 8e6, framerate: CLIP_FPS };
      if (name === 'avc') cfg.avc = { format: 'avc' };
      try { const r = await VideoEncoder.isConfigSupported(cfg); if (r && r.supported) { clip.pick = { name, cfg }; break; } } catch (e) {}
    }
    clip.mode = clip.pick ? 'frames' : canStream ? 'stream' : null;
    if (clip.state !== 'arming') return;
    if (!clip.mode) { clip.state = 'idle'; return clipNote('recFail'); }
    clip.state = 'armed'; $('recStatus').textContent = t('recWait'); showRec();
  }
  function beginClip() {
    clip.t = 0; clip.next = 0; clip.frames = 0; clip.error = null; clip.chunks = [];
    clip.name = 'kubcheta-' + st.figure + '-' + sim.n;
    clip.caption = t('caption', { n: t('title', { n: fmt(sim.n) }), m: mass(st.cubeMass), b: mass(st.ballMass), v: fmt(st.ballSpeed) });
    clip.ink = css('--ink'); clip.veil = css('--veil'); clip.ground = css('--stage');
    try {
      if (clip.mode === 'frames') {
        const muxer = clip.muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: clip.pick.name, width: clip.canvas.width, height: clip.canvas.height }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
        clip.encoder = new VideoEncoder({ output: (chunk, meta) => { try { muxer.addVideoChunk(chunk, meta); } catch (e) { clip.error = e; } }, error: e => { clip.error = e; } });
        clip.encoder.configure(clip.pick.cfg);
      } else {
        const type = ['video/mp4;codecs=avc1.42E01F', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m));
        clip.recorder = new MediaRecorder(clip.canvas.captureStream(CLIP_FPS), type ? { mimeType: type, videoBitsPerSecond: 8e6 } : { videoBitsPerSecond: 8e6 });
        clip.recorder.ondataavailable = e => { if (e.data && e.data.size) clip.chunks.push(e.data); };
        clip.recorder.start(1000);
      }
    } catch (e) { clip.state = 'idle'; clip.encoder = clip.muxer = clip.recorder = null; return clipNote('recFail'); }
    clip.state = 'recording'; $('recStatus').textContent = ''; showRec();
  }
  // copy the frame that was just drawn, with one line saying what is being shown
  function paintClip() {
    const c = clip.canvas, g = clip.ctx, k = Math.min(c.width / canvas.width, c.height / canvas.height), w = canvas.width * k, hh = canvas.height * k;
    if (w < c.width - 1 || hh < c.height - 1) { g.fillStyle = clip.ground; g.fillRect(0, 0, c.width, c.height); }
    g.drawImage(canvas, (c.width - w) / 2, (c.height - hh) / 2, w, hh);
    if (split) { g.globalAlpha = 0.55; g.fillStyle = clip.ink; if (views[1].x > 0) g.fillRect(c.width / 2 - 1, 0, 2, c.height); else g.fillRect(0, c.height / 2 - 1, c.width, 2); g.globalAlpha = 1; }
    const fs = Math.max(13, Math.round(Math.min(c.width, c.height * 1.4) / 44)), pad = Math.round(fs * 0.8), band = Math.round(fs * 2.1), time = tenths(Math.min(clip.t, CLIP_SECONDS)) + ' s';
    g.fillStyle = clip.veil; g.fillRect(0, c.height - band, c.width, band);
    g.fillStyle = clip.ink; g.textBaseline = 'middle';
    g.font = '700 ' + fs + 'px Lato, system-ui, sans-serif'; g.textAlign = 'right';
    const tw = g.measureText('00,0 s').width;
    g.fillText(time, c.width - pad, c.height - band / 2);
    g.font = '700 ' + fs + 'px Lato, system-ui, sans-serif'; g.textAlign = 'left';
    g.fillText(clip.caption, pad, c.height - band / 2, c.width - 3 * pad - tw);
  }
  function takeShot() {
    try {
      paintClip();
      if (clip.mode === 'frames') {
        const shot = new VideoFrame(clip.canvas, { timestamp: Math.round(clip.t * 1e6), duration: Math.round(1e6 / CLIP_FPS) });
        clip.encoder.encode(shot, { keyFrame: clip.frames % 60 === 0 }); shot.close();
        clip.next = Math.max(clip.next + 1 / CLIP_FPS, clip.t);
      }
      clip.frames++;
    } catch (e) { clip.error = e; }
  }
  async function endClip() {
    if (clip.state !== 'recording') return;
    clip.state = 'ending'; showRec();
    const { mode, encoder, muxer, recorder } = clip;
    clip.encoder = clip.muxer = clip.recorder = null;
    try {
      if (clip.error || clip.frames < 3) throw clip.error || new Error('too short');
      if (mode === 'frames') {
        await encoder.flush();
        if (clip.error) throw clip.error;
        encoder.close(); muxer.finalize();
        clip.blob = new Blob([muxer.target.buffer], { type: 'video/mp4' }); clip.ext = 'mp4';
      } else {
        await new Promise((ok, no) => { recorder.onstop = ok; recorder.onerror = no; recorder.stop(); });
        clip.ext = /mp4/.test(recorder.mimeType) ? 'mp4' : 'webm';
        clip.blob = new Blob(clip.chunks, { type: 'video/' + clip.ext });
        for (const track of recorder.stream.getTracks()) track.stop();
      }
      if (!clip.blob.size) throw new Error('empty');
      clip.chunks = []; clip.state = 'ready'; $('recStatus').textContent = t('clipReady'); showRec();
    } catch (e) {
      try { if (encoder && encoder.state !== 'closed') encoder.close(); } catch (err) {}
      try { if (recorder && recorder.state !== 'inactive') recorder.stop(); } catch (err) {}
      clip.blob = null; clip.chunks = []; clip.state = 'idle'; clipNote('recFail');
      if (mode === 'frames') clip.plain = true;                            // next time, film the screen the simple way
    }
  }
  $('rec').addEventListener('click', () => {
    if (clip.state === 'recording') endClip();
    else if (clip.state === 'armed') { clip.state = 'idle'; $('recStatus').textContent = ''; showRec(); }
    else if (clip.state === 'idle' || clip.state === 'ready') armClip();
  });
  $('saveClip').addEventListener('click', async () => {
    if (clip.state !== 'ready' || !clip.blob || clip.saving) return;
    const filename = clip.name + '.' + clip.ext, done = () => { clip.blob = null; clip.state = 'idle'; clipNote('saved'); };
    if (clip.saver === 'link') {
      const a = document.createElement('a'), url = URL.createObjectURL(clip.blob);
      a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      return done();
    }
    clip.saving = true; $('saveClip').disabled = true;
    try { await clip.saver.save({ filename, data: clip.blob }); done(); }
    catch (e) {
      const code = e && e.code;
      if (code === 'host_unavailable' || code === 'unavailable' || code === 'not_granted' || code === 'capability_disabled' || code === 'capability_removed') { clipNote('saveNowhere'); clip.noteUntil += 6000; setTimeout(() => { clip.saver = null; clip.blob = null; clip.state = 'idle'; showRec(); }, 10000); }
      else if (code === 'rate_limited') clipNote('saveBusy');
      else if (code !== 'declined') clipNote('saveFail');                  // after a plain "no" the clip simply stays on offer
    }
    clip.saving = false; $('saveClip').disabled = false; showRec();
  });

  // ---------- main loop ----------
  const pace = { fps: null, speed: null, frames: 0, sim: 0, since: 0, last: 0, moving: false };
  function showPace() {
    const el = $('pace'), speed = pace.speed;
    let text = t('fps', { n: pace.fps == null ? '—' : fmt(Math.round(pace.fps)) });
    if (speed != null) text += ' · ' + (speed >= 0.95 ? t('realtime') : t('slow', { k: fmt(Math.max(0.01, speed >= 0.1 ? Math.round(speed * 10) / 10 : Math.round(speed * 100) / 100)) }));
    el.textContent = text; el.dataset.slow = speed != null && speed < 0.8;
  }
  // frames drawn per second, and simulated seconds per real second, over the last half second of continuous drawing
  function meter(now, simulated, moving) {
    if (now - pace.last > 300) { pace.frames = 0; pace.sim = 0; pace.since = now; pace.moving = false; }
    else { pace.frames++; pace.sim += simulated; if (moving) pace.moving = true; }
    pace.last = now;
    if (now - pace.since < 500 || !pace.frames) return;
    const span = (now - pace.since) / 1000;
    pace.fps = pace.frames / span; pace.speed = pace.moving ? Math.min(1, pace.sim / span) : null;
    pace.frames = 0; pace.sim = 0; pace.since = now; pace.moving = false;
    showPace();
  }
  let running = false, last = 0, tail = 0, stepCost = 3, readoutAt = 0, recShownAt = 0;
  function kick() { if (!running && !dead) { running = true; last = performance.now(); requestAnimationFrame(frame); } }
  function frame(now) {
    if (dead) return;
    const clock = (now - last) / 1000, dt = Math.min(clock, 0.05); last = now;
    if (sim.busy()) tail = 0.35;
    const recording = clip.state === 'recording';
    const hold = recording && clip.mode === 'frames' && clip.encoder.encodeQueueSize > 4;   // the simulation waits for the video encoder instead of losing frames
    let active = false, done = 0, moving = false, shot = false;
    if (tail > 0 && !hold) {
      active = true; tail -= dt;
      const t0 = performance.now();
      done = sim.advance(dt, stepCost * 2 > 22 ? 1 : 2);                  // one step a frame when two would take too long
      if (sim.failed) return die();
      if (done > 0) stepCost += ((performance.now() - t0) / Math.round(done * CubeSim.HZ) - stepCost) * 0.15;
      moving = sim.nLive > 0;
      syncInstances(); listen(done);
      if (now - readoutAt > 120) { readoutAt = now; showReadout(); }
    }
    if (recording) {
      if (!hold) {
        clip.t += clip.mode === 'stream' ? clock : active ? done : dt;    // once everything lies still, the clip runs on by the clock
        shot = clip.mode === 'stream' || clip.t + 1e-6 >= clip.next;
        if (shot) dirty = true;
      }
      active = true;
      if (now - recShownAt > 200) { recShownAt = now; showRec(); }
    }
    const drew = dirty;
    if (dirty) { draw(); dirty = false; }
    if (shot) takeShot();
    if (drew) meter(now, done, moving);
    if (recording && (clip.t >= CLIP_SECONDS || clip.error)) endClip();
    if (active) requestAnimationFrame(frame);
    else { running = false; showReadout(); say(); hush(); }
  }

  // ---------- read-outs ----------
  const metres = () => fmt(Math.round(sim.stats.far) / 10);
  function say() {
    const text = !thrown ? '' : sim.stats.left ? t('sayMoved', { k: fmt(sim.stats.left), n: fmt(sim.n), d: metres() }) : t('sayNone');
    if ($('status').textContent !== text) $('status').textContent = text;
  }
  function showReadout() {
    const el = $('readout'), left = sim.stats.left;
    let html = t('moved', { k: fmt(left), n: fmt(sim.n) });
    el.classList.toggle('hint', !thrown);
    if (!thrown) html = t(coarse ? 'hintTouch' : 'hintMouse');
    else if (!left) { if (!sim.busy()) html += '<br>' + t('held'); }
    else if (sim.stats.far >= 1) html += '<br>' + t('farthest', { d: metres() });
    if (el.dataset.v !== html) { el.dataset.v = html; el.innerHTML = html; }
  }
  function showTitle() {
    $('title').textContent = t('title', { n: fmt(sim.n) });
    canvas.setAttribute('aria-label', t('canvas', { n: fmt(sim.n) }));
  }
  const mass = m => m >= 1000 ? fmt(m / 1000) + ' t' : fmt(m) + ' kg';
  let pendingCount = 0;                       // the value under the thumb while the count slider is being dragged
  function showNumbers() {
    const n = pendingCount || st.count;
    $('countNum').value = fmt(n);
    $('cubeMassNum').value = fmt(st.cubeMass); $('ballMassNum').value = fmt(st.ballMass);
    $('totalMass').textContent = t('total', { m: mass(st.cubeMass * n) });
    $('ballSpeedOut').textContent = fmt(st.ballSpeed);
    $('kmh').textContent = fmt(Math.round(st.ballSpeed * 3.6)) + ' km/h';
    const e = 0.5 * st.ballMass * st.ballSpeed * st.ballSpeed;
    const eText = e >= 1000 ? fmt(e / 1000) + ' kJ' : fmt(Math.round(e * 10) / 10) + ' J';
    $('energy').textContent = t('impact', { e: eText });
    $('noteE').textContent = eText; $('noteP').textContent = fmt(st.ballMass * st.ballSpeed) + ' kg·m/s';
    const mat = MATS.find(m => Math.abs(Math.log(st.cubeMass / m.m)) < 0.02); $('cubeMat').value = mat ? mat.id : 'other';
    const ball = BALLS.findIndex(b => Math.abs(Math.log(st.ballMass / b)) < 0.02); $('ballKind').value = ball >= 0 ? String(ball) : 'other';
  }

  // ---------- controls ----------
  const toSlider = (m, r) => Math.round(1000 * Math.log(clamp(m, r[0], r[1]) / r[0]) / Math.log(r[1] / r[0]));
  const fromSlider = (v, r, presets) => {
    for (const p of presets) if (Math.abs(v - toSlider(p, r)) <= 7) return p;       // settle on a named value when close
    return +(r[0] * Math.pow(r[1] / r[0], v / 1000)).toPrecision(2);
  };
  const parse = s => parseFloat(String(s).replace(/\s/g, '').replace(',', '.'));

  function setCount(n, refit) {
    pendingCount = 0;
    if (!(n >= 1)) return showNumbers();
    n = clamp(Math.round(n), MINN, MAXN);
    $('count').value = toSlider(n, COUNT_RANGE);
    if (n === st.count && sim.n === n) { showNumbers(); return showLamp(n); }
    st.count = n; save(); showNumbers(); showLamp(n);
    rebuild(true, true);
  }
  $('count').addEventListener('input', e => { pendingCount = Math.round(fromSlider(+e.target.value, COUNT_RANGE, COUNT_STOPS)); showNumbers(); showLamp(pendingCount); });
  $('count').addEventListener('change', e => setCount(pendingCount || Math.round(fromSlider(+e.target.value, COUNT_RANGE, COUNT_STOPS))));
  $('countNum').addEventListener('change', e => setCount(parseInt(String(e.target.value).replace(/\D/g, ''), 10)));

  function setCubeMass(m, fromRange) {
    if (!(m > 0)) return showNumbers();
    st.cubeMass = clamp(m, 0.01, 100);
    if (!fromRange) $('cubeMass').value = toSlider(st.cubeMass, CUBE_RANGE);
    showNumbers(); paintCubes(); kick();
  }
  function commitCubeMass() { save(); rebuild(false); }
  $('cubeMass').addEventListener('input', e => setCubeMass(fromSlider(+e.target.value, CUBE_RANGE, MATS.map(m => m.m)), true));
  $('cubeMass').addEventListener('change', commitCubeMass);
  $('cubeMassNum').addEventListener('change', e => { setCubeMass(parse(e.target.value)); commitCubeMass(); });
  $('cubeMat').addEventListener('change', e => { const m = MATS.find(x => x.id === e.target.value); if (m) { setCubeMass(m.m); commitCubeMass(); } else showNumbers(); });

  function setBallMass(m, fromRange) {
    if (!(m > 0)) return showNumbers();
    st.ballMass = clamp(m, 0.02, 100);
    if (!fromRange) $('ballMass').value = toSlider(st.ballMass, BALL_RANGE);
    showNumbers(); save();
  }
  $('ballMass').addEventListener('input', e => setBallMass(fromSlider(+e.target.value, BALL_RANGE, BALLS), true));
  $('ballMassNum').addEventListener('change', e => setBallMass(parse(e.target.value)));
  $('ballKind').addEventListener('change', e => { const b = BALLS[+e.target.value]; if (b) setBallMass(b); else showNumbers(); });
  $('ballSpeed').addEventListener('input', e => { st.ballSpeed = +e.target.value; showNumbers(); save(); });
  for (const id of ['countNum', 'cubeMassNum', 'ballMassNum']) $(id).addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });

  $('figures').innerHTML = FIGS.map(f => '<button type="button" role="radio" data-fig="' + f.id + '">' + f.icon + '<span></span></button>').join('');
  const figButtons = [...$('figures').querySelectorAll('button')];
  function markFigure(reveal) {
    for (const b of figButtons) {
      const on = b.dataset.fig === st.figure; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
      if (on && reveal) { const box = $('figures'); if (box.scrollWidth > box.clientWidth) box.scrollLeft = b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2; }
    }
  }
  function pickFigure(name, focus) { st.figure = name; markFigure(true); save(); rebuild(true); if (focus) figButtons.find(b => b.dataset.fig === name).focus(); }
  for (const b of figButtons) b.addEventListener('click', () => pickFigure(b.dataset.fig));
  $('figures').addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = figButtons.findIndex(b => b.dataset.fig === st.figure);
    pickFigure(figButtons[(i + d + figButtons.length) % figButtons.length].dataset.fig, true);
  });
  $('rebuild').addEventListener('click', () => rebuild(false));
  $('recenter').addEventListener('click', () => { const c = cloud(); for (const v of shown()) fitCamera(v, c); kick(); });
  $('split').addEventListener('click', () => setSplit(!split));

  // every word on the page, in the chosen language
  const langButtons = [...$('lang').querySelectorAll('button')];
  function applyLanguage() {
    document.documentElement.lang = app.lang = st.lang;
    $('donate').href = st.lang === 'bg' ? 'https://obr.education/stani-daritel/' : 'https://obr.education/en/donate/';
    for (const b of langButtons) { const on = b.dataset.lang === st.lang; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = t(el.dataset.t);
    for (const el of document.querySelectorAll('[data-t-label]')) { const s = t(el.dataset.tLabel); el.setAttribute('aria-label', s); if (el.tagName === 'BUTTON') el.title = s; }
    for (const b of figButtons) b.lastChild.textContent = t('fig_' + b.dataset.fig);
    const options = (sel, list) => { sel.textContent = ''; for (const [text, value] of list) sel.add(new Option(text, value)); };
    options($('cubeMat'), MATS.map(m => [t('mat_' + m.id) + ' · ' + fmt(m.m) + ' kg', m.id]).concat([[t('otherMat'), 'other']]));
    options($('ballKind'), BALLS.map((b, i) => [t('ball_' + i) + ' · ' + fmt(b) + ' kg', String(i)]).concat([[t('otherBall'), 'other']]));
    showNumbers(); showTitle(); $('readout').dataset.v = ''; showReadout(); say(); showLamp(); showPace(); showRec();
    if (dead) loading.textContent = t('died');
  }
  function pickLanguage(code, focus) { st.lang = code; save(); applyLanguage(); if (focus) langButtons.find(b => b.dataset.lang === code).focus(); }
  for (const b of langButtons) b.addEventListener('click', () => pickLanguage(b.dataset.lang));
  $('lang').addEventListener('keydown', e => {
    const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const i = langButtons.findIndex(b => b.dataset.lang === st.lang);
    pickLanguage(langButtons[(i + d + langButtons.length) % langButtons.length].dataset.lang, true);
  });

  // ---------- pointer: drag turns, pinch or wheel zooms, a tap throws; each view answers for itself ----------
  const pointers = new Map();
  let gesture = null, pinch = null;
  function orbitBy(v, dx, dy) { v.theta -= dx * 0.0065; v.phi -= dy * 0.0065; v.moved = true; placeCamera(v); kick(); }
  function zoomBy(v, k) { v.r *= k; v.moved = true; placeCamera(v); kick(); }
  const vRight = new THREE.Vector3(), vUp = new THREE.Vector3();
  function panBy(v, dx, dy) {
    const k = 2 * v.r * Math.tan(THREE.MathUtils.degToRad(v.camera.fov / 2)) / v.h;
    vRight.setFromMatrixColumn(v.camera.matrix, 0); vUp.setFromMatrixColumn(v.camera.matrix, 1);
    v.target.addScaledVector(vRight, -dx * k).addScaledVector(vUp, dy * k);
    v.moved = true; placeCamera(v); kick();
  }
  canvas.addEventListener('pointerdown', e => {
    try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    audioStart();
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) { gesture = { x0: e.clientX, y0: e.clientY, t0: performance.now(), moved: swallow, pan: e.button === 2 || e.button === 1 || e.shiftKey, button: e.button, view: viewAt(e.clientX, e.clientY) }; focus = gesture.view; swallow = false; }
    else if (gesture) { gesture.moved = true; pinch = null; }
  });
  canvas.addEventListener('pointermove', e => {
    const p = pointers.get(e.pointerId); if (!p || !gesture) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (pointers.size === 1) {
      if (!gesture.moved && Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 7) gesture.moved = true;
      if (gesture.moved && Math.hypot(e.clientX - gesture.x0, e.clientY - gesture.y0) > 7) { if (gesture.pan) panBy(gesture.view, dx, dy); else orbitBy(gesture.view, dx, dy); }
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()], d = Math.hypot(a.x - b.x, a.y - b.y), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
      if (pinch && d > 0) { gesture.view.r *= pinch.d / d; panBy(gesture.view, cx - pinch.cx, cy - pinch.cy); }
      pinch = { d, cx, cy };
    }
  });
  function pointerEnd(e) {
    if (!pointers.delete(e.pointerId)) return;
    pinch = null;
    if (pointers.size) return;
    const g = gesture; gesture = null;
    if (g && e.type === 'pointerup' && !g.moved && g.button === 0 && performance.now() - g.t0 < 700) throwAt(e.clientX, e.clientY);
  }
  canvas.addEventListener('pointerup', pointerEnd);
  canvas.addEventListener('pointercancel', pointerEnd);
  canvas.addEventListener('contextmenu', e => e.preventDefault());
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(viewAt(e.clientX, e.clientY), Math.exp(clamp(e.deltaY, -120, 120) * 0.0014)); }, { passive: false });
  canvas.addEventListener('keydown', e => {
    const k = e.key, v = split ? focus : view;
    if (k === 'Enter' || k === ' ') { const r = canvas.getBoundingClientRect(); throwAt(r.left + v.x + v.w / 2, r.top + v.y + v.h / 2); }
    else if (k === 'ArrowLeft') orbitBy(v, 30, 0); else if (k === 'ArrowRight') orbitBy(v, -30, 0);
    else if (k === 'ArrowUp') orbitBy(v, 0, 20); else if (k === 'ArrowDown') orbitBy(v, 0, -20);
    else if (k === '+' || k === '=') zoomBy(v, 0.88);
    else if (k === '-' || k === '_') zoomBy(v, 1.14);
    else return;
    e.preventDefault();
  });

  // ---------- start ----------
  $('count').value = toSlider(st.count, COUNT_RANGE);
  $('cubeMass').value = toSlider(st.cubeMass, CUBE_RANGE); $('ballMass').value = toSlider(st.ballMass, BALL_RANGE); $('ballSpeed').value = st.ballSpeed;
  if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
  const w0 = stage.clientWidth || 1, h0 = stage.clientHeight || 1;
  renderer.setSize(w0, h0, false); layout();
  $('sound').setAttribute('aria-pressed', st.sound); $('split').setAttribute('aria-pressed', split);
  applyTheme();
  rebuild(true);
  applyLanguage(); markFigure(true);
  loading.hidden = true;
  setTimeout(benchmark, 400);
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { drawFloor(); dirty = true; kick(); });
  window.__kub = { sim, st, view, views, health, forecast, throwAt, rebuild, kick, setCount, pickFigure, pickLanguage, setSplit, clip, pace, audio, canEncode, canStream, frameCost: () => stepCost, dead: () => dead };
}
