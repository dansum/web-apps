// Списък на игрите. view: 3d | 2d | text; train: 0 – без, 1 – мини-модел, 2 – по-сериозен модел (до 1 мин).
import { L } from './core/i18n.js';
export const THEMES = {
  mine: { t: L('⛏️ Рудодобив', '⛏️ Mining'), d: L('Как машините копаят, пробиват и карат руда там, където за хората е опасно.', 'How machines dig, drill and haul ore where it is dangerous for people.') },
  make: { t: L('🏭 Производство', '🏭 Manufacturing'), d: L('Как ИИ проверява, смесва, подрежда и пази хората във фабриката.', 'How AI inspects, mixes, arranges and keeps people safe in the factory.') },
  ship: { t: L('📦 Доставки', '📦 Deliveries'), d: L('Как стоките минават през пристанище, склад и камион до вратата ти.', 'How goods travel through ports, warehouses and trucks to your door.') },
};
const g = (id, theme, view, train, t, d, idea) => ({ id, theme, view, train, t, d, idea });
export const GAMES = [
  g('ore', 'mine', '2d', 1, L('Руда или камък?', 'Ore or Waste?'), L('Покажи на машината кои камъни са руда. После тя сортира сама.', 'Show the machine which rocks are ore. Then it sorts by itself.'), L('Класификация', 'Classification')),
  g('truck', 'mine', '3d', 2, L('Самосвал без шофьор', 'Truck Without a Driver'), L('Отгледай шофьор от невронна мрежа за пътя в кариерата.', 'Evolve a neural-network driver for the quarry road.'), L('Еволюция', 'Neuroevolution')),
  g('mcl', 'mine', '2d', 0, L('От А до Б с догадки', 'From A to B by Guessing'), L('Чертай стени и слагай маяци. Роботът не знае точно къде е.', 'Draw walls and place beacons. The robot does not know exactly where it is.'), L('Монте Карло локализация', 'Monte Carlo localisation')),
  g('drill', 'mine', 'text', 0, L('Сондажен дневник', 'Drill Log'), L('Пробий 60 метра. Познай скалата само по звука и усилието.', 'Drill 60 metres. Guess the rock from feel and noise alone.'), L('Бейсово предположение', 'Bayesian inference')),
  g('prospect', 'mine', '2d', 0, L('Къде е златото?', 'Where Is the Gold?'), L('Пробий малко сонди, познай какво има долу и изкопай рудник.', 'Drill a few holes, work out what lies below and dig a mine.'), L('Монте Карло и риск', 'Monte Carlo and risk')),
  g('dig', 'mine', '3d', 1, L('Научи багера', 'Teach the Excavator'), L('Покажи как се копае. Багерът ще те имитира.', 'Show how to dig. The excavator will imitate you.'), L('Учене чрез имитация', 'Imitation learning')),
  g('vision', 'make', '2d', 2, L('Окото на завода', 'The Eye of the Factory'), L('Тренирай мрежа, която вижда драскотини и дупчици по метала.', 'Train a network that spots scratches and pores in metal.'), L('Компютърно зрение', 'Computer vision')),
  g('chem', 'make', '2d', 1, L('Реактор с три помпи', 'Reactor with Three Pumps'), L('Същите вещества, друга скорост: лекарство, утайка или взрив.', 'The same substances, another speed: medicine, sludge or a blast.'), L('Заместващ модел', 'Surrogate model')),
  g('pipes', 'make', '2d', 0, L('Газ, ток и вода', 'Gas, Power and Water'), L('Прокарай тръби и кабели през фабриката, без да се пречат.', 'Run pipes and cables through the factory without conflicts.'), L('Търсене на път', 'Path search')),
  g('power', 'make', '3d', 0, L('Въглища срещу ток', 'Coal versus Electricity'), L('Една фабрика, два века. Как се мени подредбата ѝ?', 'One factory, two centuries. How does its layout change?'), L('Оптимизация на подредба', 'Layout optimisation')),
  g('bearing', 'make', '2d', 1, L('Лагерът шепне', 'The Whispering Bearing'), L('Чуй повредата седмици преди машината да спре.', 'Hear the fault weeks before the machine stops.'), L('Откриване на аномалии', 'Anomaly detection')),
  g('cobot', 'make', '3d', 0, L('Човек до робота', 'Human Near Robot'), L('Нагласи зоните така, че роботът да е бърз, а човекът – в безопасност.', 'Set the zones so the robot is fast and the person is safe.'), L('Безопасност', 'Safety')),
  g('furnace', 'make', '2d', 2, L('Дигитален двойник на пещ', 'Furnace Digital Twin'), L('Научи модел на пещ и го остави да планира огъня.', 'Teach a model of a furnace and let it plan the fire.'), L('Модел на света', 'World model')),
  g('plan', 'make', 'text', 0, L('Кажи на робота', 'Tell the Robot'), L('Провери плана на робота, преди да го е изпълнил.', 'Check the robot’s plan before it acts.'), L('Планиране', 'Planning')),
  g('shelf', 'ship', '2d', 1, L('Награда за робота', 'A Reward for the Robot'), L('Измисли награди, от които складовият робот да научи пътя.', 'Design rewards that teach a warehouse robot its way.'), L('Учене с награди', 'Reinforcement learning')),
  g('pallet', 'ship', '3d', 0, L('Подреди палета', 'Stack the Pallet'), L('Подреди кашоните плътно и стабилно. После виж как го прави ИИ.', 'Stack the boxes tight and stable. Then see how the AI does it.'), L('3D подреждане', '3D packing')),
  g('drone', 'ship', '3d', 0, L('Дрон в мъглата', 'Drone in the Fog'), L('GPS греши, вятърът духа. На кой датчик да вярва дронът?', 'GPS is off and the wind blows. Which sensor should the drone trust?'), L('Филтър на Калман', 'Kalman filter')),
  g('route', 'ship', '2d', 0, L('Лекарството за 8:00', 'Medicine by 8:00'), L('Пусни стотици камиони наужким и избери кога да тръгне истинският.', 'Send hundreds of pretend trucks and decide when the real one leaves.'), L('Симулации Монте Карло', 'Monte Carlo simulation')),
  g('crane', 'ship', '3d', 2, L('Пристанищен кран', 'Port Crane'), L('Контейнерът се люлее. Научи мрежа да го укроти.', 'The container swings. Train a network to tame it.'), L('Учене с награди', 'Reinforcement learning')),
  g('drift', 'ship', 'text', 0, L('Моделът се обърка', 'The Model Got Confused'), L('Вчера ИИ четеше пратките отлично. Днес – не. Открий защо.', 'Yesterday the AI read parcels perfectly. Today it does not. Find out why.'), L('Поддръжка на модели', 'Model monitoring')),
];
