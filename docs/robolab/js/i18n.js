// Текстове на интерфейса: български, английски, немски.
import { store } from './util.js';

export const DICT = {
  bg: {
    title: 'Робо-лаборатория', sub: 'Роботи в стая с истинска физика. Управлявай ги сам или с изкуствен интелект.',
    donate: 'Дари', donateLong: 'Подкрепи „Образование без раници“', loading: 'Зареждам физиката…', loadFail: 'Физиката не се зареди. Опитай с нов Chrome, Edge, Firefox или Safari.',
    camOrbit: 'Свободна камера', camFollow: 'Следи робота', camRobot: 'Очите на робота', pause: 'Пауза', play: 'Пусни', reset: 'Нов опит',
    robot: 'Робот', tabManual: 'Ръчно', tabClaude: 'Claude', tabApi: 'API', tabPhysics: 'Физика',
    manualHelp: 'Дръж джойстика или ползвай клавиатура или джойпад.', gamepadOn: 'Джойпад: ', gamepadOff: 'Няма джойпад. Свържи го и натисни бутон.',
    up: 'Нагоре', down: 'Надолу', yawL: 'Завърти наляво', yawR: 'Завърти надясно', tiltM: 'По-отвесно', tiltP: 'По-хоризонтално', grip: 'Хвани / пусни', homePose: 'Начало',
    keysCar: 'W/S или ↑/↓ – напред/назад · A/D или ←/→ – завой · Shift – бавно · C – камера · 1/2 – робот',
    keysArm: 'W/S – напред/назад · A/D – наляво/надясно · R/F – горе/долу · Q/E – завърти · Z/X – наклон · Интервал – хвани · H – начало',
    padCar: 'Джойпад: лява ручка – кара · RT/LT – газ/назад · Y – смени робота · X – камера',
    padArm: 'Джойпад: лява ручка – хоризонтално · дясна – горе/долу и завъртане · LB/RB – наклон · A – хвани · B – начало',
    sensors: 'Сензорите на робота', sensorsNote: 'Само това знае роботът за себе си. За стаята не знае нищо.',
    claudeNote: 'Claude управлява робота с вашия акаунт в claude.ai. Вижда само снимките от камерите и сензорите. Всеки ход харчи от лимита ви.',
    claudeOff: 'Тази част работи, когато страницата е отворена като артефакт в claude.ai.', claudeOpen: 'Отвори версията за Claude',
    claudeNoImg: 'Този изглед не може да праща снимки към Claude.', tier: 'Модел', tierQuick: 'Бърз', tierDefault: 'Стандартен', tierComplex: 'Най-умен',
    apiNote: 'Всеки модел, който вижда снимки. Ключът остава в този браузър и отива само към адреса, който напишете.',
    apiOff: 'В артефакт мрежата е затворена. Ползвай версията от сайта.', apiOpen: 'Отвори сайта',
    format: 'Формат', url: 'Адрес', model: 'Модел', key: 'API ключ', remember: 'Запомни ключа в този браузър',
    goal: 'Задача за робота', turnBtn: 'Направи ход', turns: 'Ходове подред', stop: 'Спри', pauseThink: 'Светът спира, докато моделът мисли',
    stLook: 'Снима…', stThink: 'Мисли…', stAct: 'Действа…', stDone: 'Готово.', stGoal: 'Задачата е изпълнена или невъзможна.',
    turn: 'Ход', sees: 'Вижда', thinks: 'Мисли', noLog: 'Още няма ходове.', clearLog: 'Изчисти',
    errNotGranted: 'Claude не е разрешен за тази страница.', errRate: 'Твърде много питания. Опитай след малко.', errBad: 'Отговорът не е в нужния вид.', errGeneric: 'Грешка: ',
    goalCar: 'Намери оранжево-бялата кула от кубчета и спри на около 30 cm пред нея.',
    goalArm: 'Сложи червеното кубче в тъмносинята тава.',
    physEngine: 'Двигател', physStep: 'Стъпка', physContact: 'Контакт', physGravity: 'Гравитация', physAir: 'Въздух', physSpeed: 'Скорост на времето',
    physContactV: 'меки ограничения, елиптичен конус на триене, impratio 10', physStepV: '2 ms (500 Hz), интегратор implicitfast; роботите мислят със 100 Hz',
    materials: 'Материали', matName: 'Материал', matDensity: 'Плътност', matMu: 'Триене μ', matE: 'Отскок e', sources: 'Източници',
    limits: 'Какво е приближено', checks: 'Проверки на физиката', checksNote: 'Пуска тестове в браузъра: падане, отскок, наклон, кула, количка, ръка.',
    limitList: [
      'Предметите са твърди тела. Не се огъват, не се чупят и не се деформират.',
      'Триенето е едно число (Кулон). Покой и плъзгане имат един и същ коефициент. Взимаме стойност от средата на измерения диапазон.',
      'Отскокът е пружина с демпфер. Тенис топката е калибрирана по правилата на ITF. Твърдите предмети (дърво, пластмаса, метал) отскачат по-малко от истинските: иначе меките контакти на MuJoCo пълзят по наклон. Избрахме вярно триене.',
      'Ултразвуковият далекомер е един лъч. Истинският има конус около 15°.',
      'Камерите са идеални: без размазване, шум и изкривяване на обектива.',
      'Двигателите следват модела на постояннотоков двигател. Няма нагряване и спад на батерията.'
    ],
    worldModel: 'Симулация или модел на света?',
    worldModelText: 'Това е симулация: законите на физиката са написани като уравнения и MuJoCo ги решава. Модел на света е нещо друго: невронна мрежа, която сама се е научила да предсказва какво ще види след дадено действие. Симулацията може да служи за обучение и проверка на такъв модел.',
    footer: 'Проект на „Образование без раници“. Физика: MuJoCo (Google DeepMind, Apache 2.0). Графика: three.js.',
    home: 'Всички приложения'
  },
  en: {
    title: 'Robot Lab', sub: 'Robots in a room with real physics. Drive them yourself or let an AI do it.',
    donate: 'Donate', donateLong: 'Support Education Without Backpacks', loading: 'Loading physics…', loadFail: 'Physics failed to load. Try a recent Chrome, Edge, Firefox or Safari.',
    camOrbit: 'Free camera', camFollow: 'Follow robot', camRobot: 'Robot’s eyes', pause: 'Pause', play: 'Play', reset: 'New run',
    robot: 'Robot', tabManual: 'Manual', tabClaude: 'Claude', tabApi: 'API', tabPhysics: 'Physics',
    manualHelp: 'Drag the joystick, or use the keyboard or a gamepad.', gamepadOn: 'Gamepad: ', gamepadOff: 'No gamepad. Connect one and press a button.',
    up: 'Up', down: 'Down', yawL: 'Rotate left', yawR: 'Rotate right', tiltM: 'More vertical', tiltP: 'More horizontal', grip: 'Grip / release', homePose: 'Home',
    keysCar: 'W/S or ↑/↓ – forward/back · A/D or ←/→ – turn · Shift – slow · C – camera · 1/2 – robot',
    keysArm: 'W/S – forward/back · A/D – left/right · R/F – up/down · Q/E – rotate · Z/X – tilt · Space – grip · H – home',
    padCar: 'Gamepad: left stick – drive · RT/LT – throttle/reverse · Y – switch robot · X – camera',
    padArm: 'Gamepad: left stick – horizontal · right stick – up/down and rotate · LB/RB – tilt · A – grip · B – home',
    sensors: 'Robot sensors', sensorsNote: 'This is all the robot knows about itself. It knows nothing about the room.',
    claudeNote: 'Claude drives the robot with your claude.ai account. It sees only the camera images and sensors. Each turn uses your plan’s limit.',
    claudeOff: 'This works when the page is opened as an artifact in claude.ai.', claudeOpen: 'Open the Claude version',
    claudeNoImg: 'This view cannot send images to Claude.', tier: 'Model', tierQuick: 'Fast', tierDefault: 'Standard', tierComplex: 'Smartest',
    apiNote: 'Any model that can see images. The key stays in this browser and goes only to the address you enter.',
    apiOff: 'An artifact has no network access. Use the website version.', apiOpen: 'Open the website',
    format: 'Format', url: 'Address', model: 'Model', key: 'API key', remember: 'Remember the key in this browser',
    goal: 'Task for the robot', turnBtn: 'Take a turn', turns: 'Turns in a row', stop: 'Stop', pauseThink: 'The world pauses while the model thinks',
    stLook: 'Taking pictures…', stThink: 'Thinking…', stAct: 'Acting…', stDone: 'Done.', stGoal: 'Goal reached or impossible.',
    turn: 'Turn', sees: 'Sees', thinks: 'Thinks', noLog: 'No turns yet.', clearLog: 'Clear',
    errNotGranted: 'Claude is not allowed for this page.', errRate: 'Too many requests. Try again shortly.', errBad: 'The reply was not in the expected form.', errGeneric: 'Error: ',
    goalCar: 'Find the orange-and-white tower of blocks and stop about 30 cm in front of it.',
    goalArm: 'Put the red cube into the dark blue tray.',
    physEngine: 'Engine', physStep: 'Time step', physContact: 'Contact', physGravity: 'Gravity', physAir: 'Air', physSpeed: 'Time speed',
    physContactV: 'soft constraints, elliptic friction cone, impratio 10', physStepV: '2 ms (500 Hz), implicitfast integrator; robot controllers run at 100 Hz',
    materials: 'Materials', matName: 'Material', matDensity: 'Density', matMu: 'Friction μ', matE: 'Bounce e', sources: 'Sources',
    limits: 'What is approximated', checks: 'Physics checks', checksNote: 'Runs tests in the browser: free fall, bounce, incline, tower, car, arm.',
    limitList: [
      'Objects are rigid bodies. They do not bend, break or deform.',
      'Friction is one number (Coulomb). Static and sliding friction share one coefficient, taken from the middle of the measured range.',
      'Bounce is a spring-damper model. The tennis ball is calibrated to the ITF rule. Hard objects (wood, plastic, metal) bounce less than real ones: otherwise MuJoCo’s soft contacts creep on slopes. We chose correct friction.',
      'The ultrasonic sensor is a single ray. A real one has a cone of about 15°.',
      'Cameras are ideal: no blur, noise or lens distortion.',
      'Motors follow the DC motor model. No heating, no battery sag.'
    ],
    worldModel: 'Simulation or world model?',
    worldModelText: 'This is a simulation: the laws of physics are written as equations and MuJoCo solves them. A world model is different: a neural network that has learned by itself to predict what it will see after an action. A simulation can be used to train and test such a model.',
    footer: 'A project of Education Without Backpacks. Physics: MuJoCo (Google DeepMind, Apache 2.0). Graphics: three.js.',
    home: 'All apps'
  },
  de: {
    title: 'Roboterlabor', sub: 'Roboter in einem Raum mit echter Physik. Steuere sie selbst oder lass eine KI ran.',
    donate: 'Spenden', donateLong: '„Bildung ohne Rucksack“ unterstützen', loading: 'Physik wird geladen…', loadFail: 'Die Physik wurde nicht geladen. Versuche einen aktuellen Chrome, Edge, Firefox oder Safari.',
    camOrbit: 'Freie Kamera', camFollow: 'Roboter folgen', camRobot: 'Augen des Roboters', pause: 'Pause', play: 'Start', reset: 'Neuer Versuch',
    robot: 'Roboter', tabManual: 'Manuell', tabClaude: 'Claude', tabApi: 'API', tabPhysics: 'Physik',
    manualHelp: 'Zieh den Joystick oder nutze Tastatur oder Gamepad.', gamepadOn: 'Gamepad: ', gamepadOff: 'Kein Gamepad. Verbinde eins und drück eine Taste.',
    up: 'Hoch', down: 'Runter', yawL: 'Links drehen', yawR: 'Rechts drehen', tiltM: 'Steiler', tiltP: 'Flacher', grip: 'Greifen / loslassen', homePose: 'Grundstellung',
    keysCar: 'W/S oder ↑/↓ – vor/zurück · A/D oder ←/→ – lenken · Umschalt – langsam · C – Kamera · 1/2 – Roboter',
    keysArm: 'W/S – vor/zurück · A/D – links/rechts · R/F – hoch/runter · Q/E – drehen · Z/X – Neigung · Leertaste – greifen · H – Grundstellung',
    padCar: 'Gamepad: linker Stick – fahren · RT/LT – Gas/rückwärts · Y – Roboter wechseln · X – Kamera',
    padArm: 'Gamepad: linker Stick – waagrecht · rechter Stick – hoch/runter und drehen · LB/RB – Neigung · A – greifen · B – Grundstellung',
    sensors: 'Sensoren des Roboters', sensorsNote: 'Nur das weiß der Roboter über sich. Über den Raum weiß er nichts.',
    claudeNote: 'Claude steuert den Roboter mit deinem claude.ai-Konto. Es sieht nur die Kamerabilder und Sensoren. Jeder Zug verbraucht dein Kontingent.',
    claudeOff: 'Das funktioniert, wenn die Seite als Artefakt in claude.ai geöffnet ist.', claudeOpen: 'Claude-Version öffnen',
    claudeNoImg: 'Diese Ansicht kann keine Bilder an Claude senden.', tier: 'Modell', tierQuick: 'Schnell', tierDefault: 'Standard', tierComplex: 'Am klügsten',
    apiNote: 'Jedes Modell, das Bilder sieht. Der Schlüssel bleibt in diesem Browser und geht nur an die Adresse, die du eingibst.',
    apiOff: 'Ein Artefakt hat kein Netzwerk. Nutze die Version auf der Website.', apiOpen: 'Website öffnen',
    format: 'Format', url: 'Adresse', model: 'Modell', key: 'API-Schlüssel', remember: 'Schlüssel in diesem Browser merken',
    goal: 'Aufgabe für den Roboter', turnBtn: 'Einen Zug machen', turns: 'Züge hintereinander', stop: 'Stopp', pauseThink: 'Die Welt hält an, während das Modell denkt',
    stLook: 'Macht Bilder…', stThink: 'Denkt…', stAct: 'Handelt…', stDone: 'Fertig.', stGoal: 'Ziel erreicht oder unmöglich.',
    turn: 'Zug', sees: 'Sieht', thinks: 'Denkt', noLog: 'Noch keine Züge.', clearLog: 'Leeren',
    errNotGranted: 'Claude ist für diese Seite nicht erlaubt.', errRate: 'Zu viele Anfragen. Versuch es gleich noch einmal.', errBad: 'Die Antwort hat nicht die erwartete Form.', errGeneric: 'Fehler: ',
    goalCar: 'Finde den orange-weißen Turm aus Klötzen und halte etwa 30 cm davor an.',
    goalArm: 'Leg den roten Würfel in die dunkelblaue Schale.',
    physEngine: 'Engine', physStep: 'Zeitschritt', physContact: 'Kontakt', physGravity: 'Schwerkraft', physAir: 'Luft', physSpeed: 'Zeitgeschwindigkeit',
    physContactV: 'weiche Nebenbedingungen, elliptischer Reibungskegel, impratio 10', physStepV: '2 ms (500 Hz), Integrator implicitfast; Robotersteuerungen mit 100 Hz',
    materials: 'Materialien', matName: 'Material', matDensity: 'Dichte', matMu: 'Reibung μ', matE: 'Rückprall e', sources: 'Quellen',
    limits: 'Was angenähert ist', checks: 'Physik-Tests', checksNote: 'Führt Tests im Browser aus: Fall, Rückprall, schiefe Ebene, Turm, Wagen, Arm.',
    limitList: [
      'Gegenstände sind starre Körper. Sie biegen sich nicht, brechen nicht und verformen sich nicht.',
      'Reibung ist eine Zahl (Coulomb). Haft- und Gleitreibung teilen einen Wert aus der Mitte des gemessenen Bereichs.',
      'Der Rückprall ist ein Feder-Dämpfer-Modell. Der Tennisball ist nach der ITF-Regel kalibriert. Harte Gegenstände (Holz, Kunststoff, Metall) prallen weniger ab als echte: sonst kriechen die weichen Kontakte von MuJoCo auf Schrägen. Wir haben richtige Reibung gewählt.',
      'Der Ultraschallsensor ist ein einzelner Strahl. Ein echter hat einen Kegel von etwa 15°.',
      'Die Kameras sind ideal: keine Unschärfe, kein Rauschen, keine Linsenverzerrung.',
      'Die Motoren folgen dem Gleichstrommotor-Modell. Keine Erwärmung, kein Spannungsabfall der Batterie.'
    ],
    worldModel: 'Simulation oder Weltmodell?',
    worldModelText: 'Das ist eine Simulation: Die Gesetze der Physik sind als Gleichungen geschrieben und MuJoCo löst sie. Ein Weltmodell ist etwas anderes: ein neuronales Netz, das selbst gelernt hat vorherzusagen, was es nach einer Handlung sieht. Eine Simulation kann solch ein Modell trainieren und prüfen.',
    footer: 'Ein Projekt von „Bildung ohne Rucksack“. Physik: MuJoCo (Google DeepMind, Apache 2.0). Grafik: three.js.',
    home: 'Alle Apps'
  }
};

export const DONATE = { bg: 'https://obr.education/stani-daritel/', en: 'https://obr.education/en/donate/', de: 'https://obr.education/en/donate/' };

export function pickLang() {
  const q = new URLSearchParams(location.search).get('lang');
  if (q && DICT[q]) return q;
  const s = store.get('lang');
  if (s && DICT[s]) return s;
  return 'bg';
}

export function applyLang(lang) {
  const t = DICT[lang];
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(el => { const v = t[el.dataset.t]; if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-t-aria]').forEach(el => { const v = t[el.dataset.tAria]; if (v) { el.setAttribute('aria-label', v); el.title = v; } });
  document.querySelectorAll('[data-t-ph]').forEach(el => { const v = t[el.dataset.tPh]; if (v) el.placeholder = v; });
  document.querySelectorAll('a[data-donate]').forEach(a => a.href = DONATE[lang]);
  document.title = t.title;
  return t;
}
