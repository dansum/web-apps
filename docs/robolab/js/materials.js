// Физични константи и материали. Всяко число е измерена величина с източник
// или обявена проектна стойност (размер, маса на робот). Няма „на око“.
// Physical constants and materials: every number is either a measured property
// with its source, or a declared design value. Units: SI (m, kg, s, N).

export const G = 9.80665;            // стандартно земно ускорение, CGPM 1901

export const AIR = {                 // въздух при 20 °C и 101,325 kPa
  density: 1.204,                    // kg/m³
  viscosity: 1.81e-5,                // Pa·s
  src: 'CRC Handbook of Chemistry and Physics, 97th ed. (2016), 6-15'
};

export const TIMESTEP = 0.002;       // s – стъпка на интегратора (500 Hz)
// „Noslip“ решател на MuJoCo: премахва изкуственото пълзене при меките контакти,
// така че тяло, чието триене е достатъчно (μN > сила), наистина стои (Кулон).
export const NOSLIP = 10;
// Твърдост на контакта в MuJoCo: k = 1/(dmax²·τ²·ζ²). За стабилност държим τ·ζ = 2,5 стъпки
// (еднаква твърдост за всички материали, ≈ 0,2 mm вдлъбване при покой), а ζ задава отскока.
export const TAU_ZETA = 2.5 * TIMESTEP;

// Коефициент на възстановяване e → коефициент на затихване ζ на контакта
// (линеен пружинно-демпферен контакт): e = exp(-πζ/√(1-ζ²)).
// CAL_K коригира разликата между идеалната формула и меките ограничения на MuJoCo.
// Измерена е с теста „Тенис топка“ в tools/check-physics.html.
export const CAL_K = 0.77;
export function zetaFromCor(e) {
  if (e >= 0.999) return 0.001;
  const l = Math.log(e);
  return CAL_K * (-l / Math.sqrt(Math.PI * Math.PI + l * l));
}

// mu – Кулоново триене (MuJoCo има един коефициент; взимаме кинетичния).
// range – диапазон от литературата; cor – коефициент на възстановяване.
// priority: при контакт на два материала MuJoCo ползва параметрите на този с по-висок приоритет.
//   0 = неподвижна среда (под, стени), 1 = предмети, 2 = гума на робота, 3 = тенис топка.
// Така триенето „предмет–под“ е стойността на предмета „върху дърво“.
export const MAT = {
  oak: {
    name: { bg: 'дъбов паркет', en: 'oak parquet', de: 'Eichenparkett' },
    density: 700, mu: 0.40, range: [0.25, 0.50], cor: 0.50, priority: 0,
    src: 'Плътност: The Wood Database, „White Oak“. Триене дърво–дърво 0,25–0,5: Engineering ToolBox, Friction Coefficients.'
  },
  wall: {
    name: { bg: 'боядисана стена', en: 'painted wall', de: 'gestrichene Wand' },
    density: 1000, mu: 0.40, range: [0.3, 0.6], cor: 0.40, priority: 0,
    src: 'Неподвижна. Триенето зависи от предмета, който я удря.'
  },
  beech: {
    name: { bg: 'бук', en: 'beech', de: 'Buche' },
    density: 710, mu: 0.40, range: [0.25, 0.50], cor: 0.50, priority: 1,
    src: 'Плътност 710 kg/m³ при 12 % влага: The Wood Database, „European Beech“. Триене дърво–дърво: Engineering ToolBox. e ≈ 0,4–0,6 за твърдо дърво.'
  },
  balsa: {
    name: { bg: 'балса', en: 'balsa', de: 'Balsa' },
    density: 160, mu: 0.40, range: [0.25, 0.50], cor: 0.50, priority: 1,
    src: 'Плътност 160 kg/m³ (средно; 100–250): The Wood Database, „Balsa“. Триене като дърво–дърво: Engineering ToolBox.'
  },
  eps: {
    name: { bg: 'стиропор (EPS)', en: 'polystyrene foam (EPS)', de: 'Styropor (EPS)' },
    density: 12, mu: 0.60, range: [0.50, 0.70], cor: 0.30, priority: 1,
    src: 'Плътност 12 kg/m³ – лек опаковъчен стиропор (EPS 30–50; строителният е 15–35 kg/m³): EN 13163. Триене EPS–EPS и EPS–дърво 0,5–0,7: NCHRP Report 529, Guideline and Recommended Standard for Geofoam Applications (2004).'
  },
  mdf: {
    name: { bg: 'МДФ', en: 'MDF', de: 'MDF' },
    density: 750, mu: 0.40, range: [0.3, 0.5], cor: 0.45, priority: 1,
    src: 'Плътност 700–800 kg/m³: EN 622-5 (MDF). Триене като дърво–дърво.'
  },
  abs: {
    name: { bg: 'пластмаса ABS', en: 'ABS plastic', de: 'ABS-Kunststoff' },
    density: 1050, mu: 0.35, range: [0.3, 0.5], cor: 0.60, priority: 1,
    src: 'Плътност 1040–1060 kg/m³: MatWeb, ABS (общ клас). Триене пластмаса–дърво 0,3–0,5.'
  },
  cardboard: {
    name: { bg: 'картон', en: 'cardboard', de: 'Karton' },
    density: 0, mu: 0.40, range: [0.3, 0.5], cor: 0.30, priority: 1,
    src: 'Празна кутия: масата е обявена, инерцията е на тънка обвивка. Триене хартия–дърво 0,3–0,5.'
  },
  aluminium: {
    name: { bg: 'алуминиева кутийка', en: 'aluminium can', de: 'Aluminiumdose' },
    density: 0, mu: 0.35, range: [0.3, 0.45], cor: 0.30, priority: 1,
    src: 'Кутийка 330 ml: Ø 66 mm, височина 115 mm, маса пълна ≈ 0,35 kg. Течността гаси отскока.'
  },
  rubber: {
    name: { bg: 'гума', en: 'rubber', de: 'Gummi' },
    density: 1100, mu: 0.80, range: [0.6, 0.9], cor: 0.50, priority: 2,
    src: 'Гума върху сухо дърво/бетон 0,6–0,85: Engineering ToolBox, Friction Coefficients.'
  },
  steel: {
    name: { bg: 'стомана', en: 'steel', de: 'Stahl' },
    density: 7850, mu: 0.30, range: [0.2, 0.6], cor: 0.60, priority: 1,
    src: 'Плътност 7850 kg/m³: EN 10025. Използва се за сачмата на опорното колело.'
  },
  tennis: {
    name: { bg: 'тенис топка', en: 'tennis ball', de: 'Tennisball' },
    density: 0, mu: 0.60, range: [0.5, 0.7], cor: 0.745, priority: 3, bounce: true,
    src: 'ITF Rules of Tennis, Appendix I: маса 56,0–59,4 g, Ø 6,54–6,86 cm, отскок 135–147 cm при пускане от 254 cm → e = 0,73–0,76.'
  }
};

// Компромис на меките контакти в MuJoCo: при ζ < 0,7 тяло на наклон пълзи, макар μN да стига
// (виж tools/check-physics.html). Затова твърдите материали са с ζ ≥ 0,7: триенето е вярно,
// но отскокът им е по-малък от истинския. Само тенис топката пази истинския си отскок (bounce: true).
export const ZETA_MIN = 0.7;
export function solref(cor, bounce = false) {
  const z = Math.min(1, bounce ? zetaFromCor(cor) : Math.max(ZETA_MIN, zetaFromCor(cor)));
  return `${(TAU_ZETA / z).toFixed(5)} ${z.toFixed(4)}`;
}

// Атрибути на geom за даден материал (MJCF).
export function geomAttrs(key, opt = {}) {
  const m = MAT[key];
  const torsion = opt.torsion ?? 0.001;     // m – радиус на торсионно триене (≈ радиус на петното на контакта)
  const roll = opt.roll ?? 0.0001;          // m – съпротивление при търкаляне
  let s = `friction="${m.mu} ${torsion} ${roll}" solref="${solref(m.cor, m.bounce)}" priority="${m.priority}"`;
  if (opt.condim) s += ` condim="${opt.condim}"`;
  if (opt.mass != null) s += ` mass="${opt.mass}"`;
  else if (m.density) s += ` density="${m.density}"`;
  return s;
}
