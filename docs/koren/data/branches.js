/* Корен — клончета: пакети знание, подготовка за изпити, междупредметни теми, стандарти на МОН.
 * Собственик: агент „Клончета – съдържание“. Формат: koren/Спецификация.md, раздел 14.2.
 * Клончетата all, subj.*, grade.* и tb.* прави ядрото само – тук ги няма.
 *
 * select: subjects (предмет) и grades [от, до] включително се комбинират с „И“; units (раздел)
 * стеснява до изброените раздели. skills и select се обединяват. Пакетите са с пълни раздели в select.units,
 * а отделните умения от смесени раздели – в skills.
 *
 * Изпитите са по учебните програми. Изпитните програми на МОН не са сверени.
 * Стандартите сочат Наредба № 5 (изм. ДВ бр. 12 от 2026 г.); страниците са от koren/sources/mon/index.json.
 * Файлът е генериран от koren/tmp/branches-data/build.js – правете промените там.
 */
(function () {
  if (!window.KOREN || !KOREN.registerBranch) return;
  var R = function (b) { KOREN.registerBranch(b); };

  // ===== 1. Пакети знание (през класовете) =====
  R({
    id: "pkg.math.numbers",
    kind: "package",
    title: "Числа и действия",
    summary: "Естествени, дробни, цели и реални числа, действия, мерни единици – 1.–11. клас.",
    icon: "🔢",
    skills: [
      "math.numbers.count-to-20", "math.numbers.to-1000", "math.numbers.rounding", "math.arith.add-sub-100",
      "math.arith.multiplication-table", "math.arith.division", "math.arith.division-remainder",
      "math.multidigit.place-value", "math.multidigit.add-sub", "math.multidigit.multiply",
      "math.multidigit.divide", "math.fractions.intro", "math.fractions.of-number", "math.fractions.equivalent",
      "math.fractions.compare", "math.fractions.add-sub", "math.fractions.multiply-divide", "math.decimals.intro",
      "math.decimals.add-sub", "math.decimals.multiply-divide", "math.percent.intro", "math.integers.intro",
      "math.integers.add-sub", "math.integers.multiply-divide", "math.powers.rules", "math.g1.numbers-to-5",
      "math.g1.compare-to-5", "math.g1.add-sub-5", "math.g1.numbers-to-10", "math.g1.add-sub-10",
      "math.g1.kilogram", "math.g1.money", "math.g1.round-tens", "math.g1.add-sub-20-simple",
      "math.g2.add-sub-no-carry", "math.g2.brackets", "math.g2.add-properties", "math.g2.mult-properties",
      "math.g2.even-odd", "math.g2.times-more", "math.g2.time-units", "math.g3.add-sub-1000", "math.g3.mm-km",
      "math.g3.century", "math.g3.divide-1digit", "math.g3.gram-ton", "math.g3.unit-fractions",
      "math.g4.compare-big", "math.g4.roman", "math.g4.area-units", "math.g5.mixed-numbers",
      "math.g5.fraction-expressions", "math.g5.decimal-round", "math.g5.decimal-expressions",
      "math.g5.fraction-decimal", "math.g5.units-convert", "math.g6.rational-expressions",
      "math.g6.power-rational", "math.g6.power-expressions", "math.g6.negative-exponent",
      "math.g10.irrational-expressions", "math.g10.irrational-transform", "math.g11.powers-logs-nth-root",
      "math.g11.powers-logs-irrational-transform", "math.g11.powers-logs-rational-exponent"
    ],
    select: { units: [
      "math.g1.add20-carry", "math.g2.to100", "math.g3.multiply", "math.g5.divisibility", "math.g6.proportions",
      "math.g8.sqrt"
    ] },
    order: 100
  });
  R({
    id: "pkg.math.algebra",
    kind: "package",
    title: "Алгебра",
    summary: "Изрази, уравнения, неравенства и системи, логически знания – 2.–12. клас.",
    icon: "🧮",
    skills: [
      "math.equations.expressions", "math.equations.linear-one-step", "math.g2.unknown-addend",
      "math.g2.unknown-factor", "math.g3.unknown-minuend", "math.g3.unknown-dividend",
      "math.g4.unknown-subtrahend", "math.g4.unknown-divisor", "math.g5.logic", "math.g6.logic", "math.g6.sets",
      "math.g7.equivalent-equations", "math.g7.product-equations", "math.g7.abs-equations",
      "math.g7.applied-equations", "math.g7.numeric-inequalities", "math.g7.linear-inequalities",
      "math.g11.powers-logs-logarithm", "math.g11.powers-logs-log-rules", "math.g11.trig-identities",
      "math.g11.trig-sum-formulas", "math.g11.trig-tan-sum", "math.g11.trig-double-angle",
      "math.g11.trig-sum-to-product", "math.g12.extremal-mean-inequalities", "math.g12.extremal-algebra"
    ],
    select: { units: [
      "math.g6.equations", "math.g7.expressions", "math.g8.quadratic", "math.g8.rational-expr", "math.g8.logic",
      "math.g9.linear-systems", "math.g9.quadratic-systems", "math.g9.inequalities", "math.g9.logic",
      "math.g10.irrational", "math.g12.equations", "math.g12.inequalities"
    ] },
    order: 101
  });
  R({
    id: "pkg.math.geometry",
    kind: "package",
    title: "Геометрия",
    summary: "Фигури и тела, обиколка, лице и обем, триъгълници, окръжност, стереометрия – 1.–12. клас.",
    icon: "📐",
    skills: [
      "math.geometry.shapes", "math.geometry.perimeter", "math.geometry.area-rectangle", "math.geometry.volume",
      "math.g1.segment-cm", "math.g1.rectangle", "math.g2.dm-m", "math.g2.triangle-types", "math.g2.missing-side",
      "math.g3.lines", "math.g3.angle", "math.g3.angle-types", "math.g3.mm-km", "math.g3.triangle-angles",
      "math.g4.circle", "math.g4.degrees", "math.g4.solids", "math.g4.area-units", "math.g4.side-from-area",
      "math.g5.box", "math.g5.surface-area", "math.g6.symmetric-points", "math.g6.pythagorean-triples",
      "math.g7.triangle-inequality", "math.g11.probability-geometric-line", "math.g11.probability-geometric-plane",
      "math.g12.equations-trig-geometry", "math.g12.extremal-planimetry"
    ],
    select: { units: [
      "math.g5.geometry", "math.g6.geometry", "math.g7.geometry", "math.g7.congruent", "math.g7.parallelogram",
      "math.g8.vectors", "math.g8.triangles", "math.g8.circle", "math.g8.inscribed", "math.g9.similarity",
      "math.g9.metric", "math.g9.trig", "math.g10.triangle-solving", "math.g10.stereometry",
      "math.g11.plane-figures"
    ] },
    order: 102
  });
  R({
    id: "pkg.math.functions",
    kind: "package",
    title: "Функции",
    summary: "Координатна система, пропорционалност, функции и графики, прогресии – 6.–12. клас.",
    icon: "📈",
    skills: [
      "math.graphs.coordinate-plane", "math.g6.symmetric-points", "math.g6.direct-inverse",
      "math.g9.linear-systems-solutions-count", "math.g11.powers-logs-power-graphs",
      "math.g11.powers-logs-exponential-function", "math.g11.powers-logs-logarithm", "math.g11.trig-radian",
      "math.g11.trig-parity-period", "math.g11.trig-graphs", "math.g12.extremal-linear-quadratic",
      "math.g12.extremal-graphical"
    ],
    select: { units: ["math.g9.functions", "math.g10.progressions"] },
    order: 103
  });
  R({
    id: "pkg.math.stats",
    kind: "package",
    title: "Статистика и вероятности",
    summary: "Таблици и диаграми, средни стойности, комбинаторика и вероятности – 3.–12. клас.",
    icon: "🎲",
    skills: [
      "math.graphs.charts", "math.stats.mean", "math.stats.probability", "math.g5.data-diagrams",
      "math.g6.bar-charts"
    ],
    select: { units: [
      "math.g7.stats", "math.g8.combinatorics", "math.g9.probability", "math.g10.statistics",
      "math.g11.probability", "math.g12.statistics"
    ] },
    order: 104
  });
  R({
    id: "pkg.math.word-problems",
    kind: "package",
    title: "Текстови задачи",
    summary: "Задачи от живота: с едно и повече действия, за движение, работа, проценти и лихви – 1.–12. клас.",
    icon: "📝",
    skills: [
      "math.percent.problems", "math.equations.word-problems", "math.g1.word-problems", "math.g1.more-less",
      "math.g2.two-step-problems", "math.g2.times-more", "math.g3.three-step-problems",
      "math.g3.indirect-problems", "math.g4.word-problems", "math.g5.fraction-problems", "math.g5.motion-problems",
      "math.g7.applied-equations", "math.g7.interest", "math.g8.combinatorics-modeling",
      "math.g8.quadratic-word-problems", "math.g8.rational-expr-eq-problems",
      "math.g9.linear-systems-word-problems", "math.g9.quadratic-systems-word-problems",
      "math.g10.progressions-interest", "math.g12.extremal-practical"
    ],
    order: 105
  });
  R({
    id: "pkg.bulgarian.language",
    kind: "package",
    title: "Език",
    summary: "Звукове и думи, части на речта, изречение, лексика – 1.–11. клас.",
    icon: "🔤",
    skills: [
      "bulgarian.g1.word-sentence", "bulgarian.g2.voiced-voiceless", "bulgarian.g2.soft-hard",
      "bulgarian.g3.direct-figurative", "bulgarian.g3.simple-complex", "bulgarian.g10.lexis",
      "bulgarian.g11.sociocultural", "bulgarian.g11.language-means"
    ],
    select: { units: [
      "bulgarian.g1.sounds", "bulgarian.g2.words", "bulgarian.g2.sentence", "bulgarian.g3.word-structure",
      "bulgarian.g3.morphology", "bulgarian.g4.morphology", "bulgarian.g4.sentence", "bulgarian.g5.phonetics",
      "bulgarian.g5.morphology", "bulgarian.g5.syntax", "bulgarian.g6.language", "bulgarian.g6.morphology",
      "bulgarian.g6.syntax", "bulgarian.g7.morphology", "bulgarian.g7.syntax", "bulgarian.g8.grammar"
    ] },
    order: 106
  });
  R({
    id: "pkg.bulgarian.spelling",
    kind: "package",
    title: "Правопис и пунктуация",
    summary: "Правописни, правоговорни и пунктуационни норми – 1.–12. клас.",
    icon: "✏️",
    skills: [
      "bulgarian.g1.capital-letter", "bulgarian.g1.end-marks", "bulgarian.g3.vowel-spelling",
      "bulgarian.g3.consonant-spelling", "bulgarian.g4.article-intro", "bulgarian.g4.comma-simple",
      "bulgarian.spelling.vowels", "bulgarian.spelling.consonants", "bulgarian.spelling.article",
      "bulgarian.g6.yat", "bulgarian.spelling.compound-words", "bulgarian.grammar.complex-comma",
      "bulgarian.g6.direct-speech", "bulgarian.g7.subordinate-comma", "bulgarian.g7.relative-pronouns",
      "bulgarian.g7.errors", "bulgarian.g12.orthoepy", "bulgarian.g12.norms-review"
    ],
    select: { units: [
      "bulgarian.g2.phonetics", "bulgarian.g8.spelling", "bulgarian.g8.grammar", "bulgarian.g8.punctuation",
      "bulgarian.g9.norms", "bulgarian.g10.norms"
    ] },
    order: 107
  });
  R({
    id: "pkg.bulgarian.literature",
    kind: "package",
    title: "Четене и литература",
    summary: "Четене с разбиране, фолклор, автори и творби, литературни понятия – 1.–12. клас.",
    icon: "📚",
    skills: [
      "bulgarian.reading.main-idea", "bulgarian.reading.fact-opinion", "bulgarian.reading.text-types",
      "bulgarian.reading.inference", "bulgarian.g6.answer-question", "bulgarian.g12.viewpoints"
    ],
    select: { units: [
      "bulgarian.g1.literature", "bulgarian.g2.literature", "bulgarian.g3.literature", "bulgarian.g4.literature",
      "bulgarian.g5.literature", "bulgarian.g6.literature", "bulgarian.g7.literature", "bulgarian.g8.literature",
      "bulgarian.g8.theory", "bulgarian.g8.antiquity", "bulgarian.g8.medieval", "bulgarian.g9.literature",
      "bulgarian.g9.revival", "bulgarian.g10.literature", "bulgarian.g10.liberation", "bulgarian.g10.interwar",
      "bulgarian.g11.literature", "bulgarian.g12.literature"
    ] },
    order: 108
  });
  R({
    id: "pkg.bulgarian.writing",
    kind: "package",
    title: "Писане и общуване",
    summary: "Текстове от различни видове, преразказ, есе, стилове, публично изказване – 1.–12. клас.",
    icon: "🗣️",
    skills: [
      "bulgarian.g1.politeness", "bulgarian.g2.greeting-card", "bulgarian.g2.dialogue-monologue",
      "bulgarian.g3.retelling", "bulgarian.g3.letter", "bulgarian.g3.narration-description",
      "bulgarian.g6.hero-portrait", "bulgarian.g6.landscape", "bulgarian.g6.literary-answer",
      "bulgarian.g6.travelogue", "bulgarian.g8.retelling", "bulgarian.g11.compare", "bulgarian.g11.interpretive",
      "bulgarian.g12.interpretive-multi", "bulgarian.g12.critical"
    ],
    select: { units: [
      "bulgarian.g4.texts", "bulgarian.g5.reading", "bulgarian.g6.reading", "bulgarian.g7.texts",
      "bulgarian.g8.texts", "bulgarian.g9.styles", "bulgarian.g9.texts", "bulgarian.g10.texts",
      "bulgarian.g11.language", "bulgarian.g12.language"
    ] },
    order: 109
  });
  R({
    id: "pkg.physics.mechanics",
    kind: "package",
    title: "Механика",
    summary: "Движение, сили, равновесие, работа и енергия, течности и газове – 8. клас.",
    icon: "🚀",
    select: { units: ["physics.g8.motion", "physics.g8.dynamics", "physics.g8.equilibrium", "physics.g8.energy", "physics.g8.fluids"] },
    order: 110
  });
  R({
    id: "pkg.physics.heat",
    kind: "package",
    title: "Топлина",
    summary: "Температура, топлообмен, газови закони и топлинни машини – 8. клас.",
    icon: "🌡️",
    select: { units: ["physics.g8.heat", "physics.g8.gases", "physics.g8.engines"] },
    order: 111
  });
  R({
    id: "pkg.physics.electricity",
    kind: "package",
    title: "Електричество и магнетизъм",
    summary: "Заряди, ток и вериги, електрично и магнитно поле, индукция – 7.–10. клас.",
    icon: "🔌",
    select: { units: [
      "physics.g7.charges", "physics.g7.current", "physics.g7.magnetism", "physics.g9.circuits",
      "physics.g9.electric-energy", "physics.g9.semiconductors", "physics.g10.efield", "physics.g10.mfield",
      "physics.g10.induction"
    ] },
    order: 112
  });
  R({
    id: "pkg.physics.waves",
    kind: "package",
    title: "Светлина и вълни",
    summary: "Трептения, звук, механични и електромагнитни вълни, светлина – 7.–10. клас.",
    icon: "🌈",
    skills: ["physics.emwaves.basics", "physics.emwaves.spectrum"],
    select: { units: ["physics.g7.light", "physics.g9.oscillations", "physics.g9.waves", "physics.g9.sound", "physics.g10.light"] },
    order: 113
  });
  R({
    id: "pkg.physics.atom-space",
    kind: "package",
    title: "Атом и космос",
    summary: "Атоми и ядра, радиоактивност, звезди и Вселена – 10. клас.",
    icon: "⚛️",
    select: { units: ["physics.g10.atom", "physics.g10.cosmos"] },
    order: 114
  });
  R({
    id: "pkg.chemistry.substances",
    kind: "package",
    title: "Вещества и смеси",
    summary: "Безопасна работа, вещества и смеси, разтвори – 7.–9. клас.",
    icon: "🧪",
    select: { units: ["chemistry.substances", "chemistry.g9.solutions"] },
    order: 115
  });
  R({
    id: "pkg.chemistry.structure",
    kind: "package",
    title: "Строеж на веществата",
    summary: "Атом и Периодична система, формули, химична връзка – 7.–8. клас.",
    icon: "⚛️",
    select: { units: ["chemistry.atoms", "chemistry.formulas", "chemistry.g8.atom", "chemistry.g8.bonds"] },
    order: 116
  });
  R({
    id: "pkg.chemistry.reactions",
    kind: "package",
    title: "Химични реакции и изчисления",
    summary: "Уравнения на реакции, количество вещество, скорост и равновесие – 7.–9. клас.",
    icon: "⚗️",
    select: { units: ["chemistry.reactions", "chemistry.g8.quantities", "chemistry.g9.processes"] },
    order: 117
  });
  R({
    id: "pkg.chemistry.inorganic",
    kind: "package",
    title: "Неорганична химия",
    summary: "Метали и неметали, оксиди, киселини, основи и соли – 7.–9. клас.",
    icon: "🧂",
    select: { units: [
      "chemistry.g7.compounds", "chemistry.g7.groups", "chemistry.g8.inorganic", "chemistry.g8.nonmetals",
      "chemistry.g9.metals"
    ] },
    order: 118
  });
  R({
    id: "pkg.chemistry.organic",
    kind: "package",
    title: "Органична химия",
    summary: "Въглеводороди, кислородсъдържащи съединения, белтъци и полимери – 9.–10. клас.",
    icon: "🛢️",
    select: { units: ["chemistry.g9.organic", "chemistry.g10.oxygen", "chemistry.g10.biomolecules", "chemistry.g10.reactions"] },
    order: 119
  });
  R({
    id: "pkg.chemistry.environment",
    kind: "package",
    title: "Химия и околна среда",
    summary: "Вещества около нас, замърсяване, здраве и ресурси – 7.–10. клас.",
    icon: "🌍",
    select: { units: ["chemistry.g7.environment", "chemistry.g10.society"] },
    order: 120
  });
  R({
    id: "pkg.biology.cell",
    kind: "package",
    title: "Клетката",
    summary: "Строеж, химичен състав, обмяна на веществата и делене на клетката – 7.–9. клас.",
    icon: "🔬",
    select: { units: [
      "biology.cells", "biology.g9.chemistry", "biology.g9.structure", "biology.g9.metabolism",
      "biology.g9.division"
    ] },
    order: 121
  });
  R({
    id: "pkg.biology.organisms",
    kind: "package",
    title: "Многообразие на организмите",
    summary: "Бактерии, протисти, гъби, растения и животни, жизнени процеси – 7.–10. клас.",
    icon: "🌿",
    select: { units: [
      "biology.g7.organisms", "biology.g7.microbes", "biology.g7.plants", "biology.g7.invertebrates",
      "biology.g7.chordates", "biology.g10.multicellular"
    ] },
    order: 122
  });
  R({
    id: "pkg.biology.human",
    kind: "package",
    title: "Човекът и здравето",
    summary: "Системи на човешкото тяло, хранене и здраве – 7.–8. клас.",
    icon: "🫀",
    skills: ["biology.g7.first-aid"],
    select: { units: [
      "biology.g8.organism", "biology.g8.movement", "biology.g8.internal", "biology.g8.regulation",
      "biology.g8.health"
    ] },
    order: 123
  });
  R({
    id: "pkg.biology.heredity",
    kind: "package",
    title: "Наследственост и еволюция",
    summary: "ДНК и гени, закони на Мендел, изменчивост и еволюция – 9.–10. клас.",
    icon: "🧬",
    skills: ["biology.genetics.dna", "biology.genetics.cell-division"],
    select: { units: ["biology.g10.heredity", "biology.g10.evolution"] },
    order: 124
  });
  R({
    id: "pkg.biology.ecology",
    kind: "package",
    title: "Екология",
    summary: "Хранителни вериги, екосистеми, биосфера и опазване на природата – 7.–10. клас.",
    icon: "🌎",
    select: { units: ["biology.ecology", "biology.g7.environment", "biology.g10.biosphere"] },
    order: 125
  });
  R({
    id: "pkg.nature.matter",
    kind: "package",
    title: "Вещества и техните свойства",
    summary: "Тела и вещества, смеси, въздух и вода, химични реакции – 3.–6. клас.",
    icon: "🧪",
    skills: ["nature.g6.atom"],
    select: { units: [
      "nature.g3.matter", "nature.g4.matter", "nature.g5.bodies", "nature.g5.mixtures", "nature.g5.air",
      "nature.g5.water", "nature.g6.particles", "nature.g6.reactions", "nature.g6.applications"
    ] },
    order: 126
  });
  R({
    id: "pkg.nature.physics",
    kind: "package",
    title: "Движение, сили и енергия",
    summary: "Движение и сили, топлина, светлина, звук, електричество и магнетизъм – 4.–6. клас.",
    icon: "⚡",
    skills: [
      "nature.g4.motion-types", "nature.g4.sound", "nature.g4.light", "nature.g4.forces", "nature.g4.energy",
      "nature.g5.light-rays", "nature.g6.motion-in-nature"
    ],
    select: { units: ["nature.g5.heat", "nature.g6.motion", "nature.g6.electricity"] },
    order: 127
  });
  R({
    id: "pkg.nature.living",
    kind: "package",
    title: "Живата природа",
    summary: "Растения, гъби и животни, клетка, жизнени процеси и среда – 3.–6. клас.",
    icon: "🌱",
    skills: ["nature.g4.plant-life", "nature.g4.animal-life", "nature.g4.energy-living"],
    select: { units: [
      "nature.g3.living", "nature.g4.living", "nature.g5.cells", "nature.g5.processes", "nature.g5.unity",
      "nature.g6.organisms", "nature.g6.unity"
    ] },
    order: 128
  });
  R({
    id: "pkg.nature.human",
    kind: "package",
    title: "Човекът и здравето",
    summary: "Тялото на човека, хранене, хигиена и безопасност – 3.–6. клас.",
    icon: "🫀",
    skills: ["nature.g6.road-safety"],
    select: { units: ["nature.g3.body", "nature.g4.body", "nature.g5.human", "nature.g6.human"] },
    order: 129
  });
  R({
    id: "pkg.nature.space",
    kind: "package",
    title: "Земята и Космосът",
    summary: "Земята и Луната, сезони, Слънчевата система и звездите – 4.–5. клас.",
    icon: "🪐",
    skills: ["nature.g4.earth-moon", "nature.g4.solar-system"],
    select: { units: ["nature.g5.space"] },
    order: 130
  });
  R({
    id: "pkg.history.sources",
    kind: "package",
    title: "Време и исторически извори",
    summary: "Историческо време, карта, извори и работа с информация – 5.–10. клас.",
    icon: "📜",
    skills: [
      "history.g6.synchrony", "history.g6.two-sources", "history.g6.portrait", "history.g7.info-search",
      "history.g10.essay"
    ],
    select: { units: ["history.g5.time", "history.g8.sources", "history.g9.data"] },
    order: 131
  });
  R({
    id: "pkg.history.ancient",
    kind: "package",
    title: "Древността",
    summary: "Праистория, Древният Изток, Гърция, Рим и траките – 5.–8. клас.",
    icon: "🏺",
    select: { units: ["history.g5.east", "history.g5.greece", "history.g5.thrace", "history.g5.rome", "history.g8.ancient"] },
    order: 132
  });
  R({
    id: "pkg.history.medieval",
    kind: "package",
    title: "Средновековието",
    summary: "Средновековна Европа, Византия и българските царства – 6.–8. клас.",
    icon: "🏰",
    select: { units: ["history.g6.europe", "history.g6.first-kingdom", "history.g6.second-kingdom", "history.g8.medieval"] },
    order: 133
  });
  R({
    id: "pkg.history.modern",
    kind: "package",
    title: "Новото време",
    summary: "Открития и революции, Възраждане, Освобождение и XIX век – 7.–9. клас.",
    icon: "⚓",
    select: { units: [
      "history.g7.early-modern", "history.g7.revolutions", "history.g7.ottoman", "history.g7.revival",
      "history.g8.early-modern", "history.g9.modern", "history.g9.bulgaria"
    ] },
    order: 134
  });
  R({
    id: "pkg.history.contemporary",
    kind: "package",
    title: "Най-новото време",
    summary: "Световните войни, Студената война и съвременният свят – 10. клас.",
    icon: "🕊️",
    select: { units: ["history.g10.interwar", "history.g10.ww2", "history.g10.cold-war"] },
    order: 135
  });
  R({
    id: "pkg.history.bulgaria",
    kind: "package",
    title: "История на България",
    summary: "От траките и българските царства до днешна България – 5.–10. клас.",
    icon: "🇧🇬",
    skills: [
      "history.g5.roman-empire", "history.g8.bulgaria-europe", "history.g10.bulgaria-interwar",
      "history.g10.bulgaria-ww2", "history.g10.socialist-bulgaria", "history.g10.transition", "history.g10.eu-nato"
    ],
    select: { units: [
      "history.g5.thrace", "history.g6.first-kingdom", "history.g6.second-kingdom", "history.g7.ottoman",
      "history.g7.revival", "history.g9.bulgaria"
    ] },
    order: 136
  });
  R({
    id: "pkg.geography.earth-map",
    kind: "package",
    title: "Земята и картата",
    summary: "Земята като планета, географска карта, мащаб и информация – 5.–10. клас.",
    icon: "🗺️",
    skills: ["geography.maps.scale", "geography.g6.where-is"],
    select: { units: ["geography.g5.intro", "geography.g5.planet", "geography.g5.map", "geography.g8.planet", "geography.g10.info"] },
    order: 137
  });
  R({
    id: "pkg.geography.physical",
    kind: "package",
    title: "Природна география",
    summary: "Релеф, климат, води, почви и природни зони – 5.–8. клас.",
    icon: "⛰️",
    skills: [
      "geography.earth.climate-zones", "geography.earth.temperature", "geography.g6.climate-chart",
      "geography.g6.africa-position-relief", "geography.g6.africa-climate-waters", "geography.g6.africa-zones",
      "geography.g6.australia-nature", "geography.g6.samerica-nature", "geography.g6.samerica-zones",
      "geography.g6.namerica-nature", "geography.g6.namerica-zones", "geography.g6.asia-nature",
      "geography.g6.asia-climate-waters", "geography.g6.oceans", "geography.g7.europe-position-relief",
      "geography.g7.europe-climate-waters"
    ],
    select: { units: [
      "geography.g5.lithosphere", "geography.g5.atmosphere", "geography.g5.hydrosphere", "geography.g5.biosphere",
      "geography.g6.antarctica", "geography.g8.nature"
    ] },
    order: 138
  });
  R({
    id: "pkg.geography.world",
    kind: "package",
    title: "Континенти и страни",
    summary: "Континентите, Европа, регионите и страните по света – 6.–9. клас.",
    icon: "🌍",
    skills: ["geography.g6.parts-of-world"],
    select: { units: [
      "geography.g6.africa", "geography.g6.australia", "geography.g6.antarctica", "geography.g6.south-america",
      "geography.g6.north-america", "geography.g6.asia", "geography.g6.oceans", "geography.g7.europe",
      "geography.g9.regions", "geography.g9.europe", "geography.g9.asia", "geography.g9.americas",
      "geography.g9.africa-oceania"
    ] },
    order: 139
  });
  R({
    id: "pkg.geography.bulgaria",
    kind: "package",
    title: "География на България",
    summary: "Природа, население, селища и стопанство на България – 7.–10. клас.",
    icon: "🇧🇬",
    select: { units: [
      "geography.g7.bg-nature", "geography.g7.bg-society", "geography.g10.bg-nature", "geography.g10.bg-people",
      "geography.g10.bg-economy"
    ] },
    order: 140
  });
  R({
    id: "pkg.geography.society",
    kind: "package",
    title: "Население и стопанство",
    summary: "Население, селища, политическа карта и икономика – 5.–10. клас.",
    icon: "🏙️",
    skills: [
      "geography.g6.africa-countries", "geography.g6.samerica-countries", "geography.g6.namerica-countries",
      "geography.g6.asia-countries", "geography.g7.europe-countries"
    ],
    select: { units: [
      "geography.g5.society", "geography.g7.bg-society", "geography.g8.society", "geography.g8.economy",
      "geography.g10.bg-people", "geography.g10.bg-economy"
    ] },
    order: 141
  });
  R({
    id: "pkg.world.people",
    kind: "package",
    title: "Аз, хората и времето",
    summary: "Семейство, приятели, училище, професии, ден, седмица и сезони – 1.–2. клас.",
    icon: "👪",
    select: { units: ["world.g1.me", "world.g1.time", "world.g2.people", "world.g2.time"] },
    order: 142
  });
  R({
    id: "pkg.world.nature",
    kind: "package",
    title: "Природата около нас",
    summary: "Растения и животни, жива и нежива природа, вода и време – 1.–2. клас.",
    icon: "🌳",
    skills: ["world.g1.weather-clothes", "world.g2.weather"],
    select: { units: ["world.g1.nature", "world.g2.nature"] },
    order: 143
  });
  R({
    id: "pkg.world.safety",
    kind: "package",
    title: "Здраве и безопасност",
    summary: "Чистота, режим на деня, безопасност вкъщи и на пътя – 1.–2. клас.",
    icon: "🦺",
    select: { units: ["world.g1.safety", "world.g2.safety"] },
    order: 144
  });
  R({
    id: "pkg.world.homeland",
    kind: "package",
    title: "Моята родина",
    summary: "България, празници и обичаи – 1.–2. клас.",
    icon: "🇧🇬",
    skills: ["world.g1.family-holidays"],
    select: { units: ["world.g2.homeland"] },
    order: 145
  });
  R({
    id: "pkg.homeland.native",
    kind: "package",
    title: "Моето селище и хората",
    summary: "Училище, селище, род и Родина, правила – 1. клас.",
    icon: "🏡",
    select: { units: ["homeland.g1.native", "homeland.g1.environment"] },
    order: 146
  });
  R({
    id: "pkg.homeland.heritage",
    kind: "package",
    title: "Национално наследство",
    summary: "Символи, празници и известни българи – 1. клас.",
    icon: "🇧🇬",
    select: { units: ["homeland.g1.heritage"] },
    order: 147
  });
  R({
    id: "pkg.homeland.nature",
    kind: "package",
    title: "Природата и опитите",
    summary: "Жива и нежива природа, растения и животни, наблюдения – 1. клас.",
    icon: "🌿",
    skills: ["homeland.g1.seasons", "homeland.g1.protect"],
    select: { units: ["homeland.g1.nature", "homeland.g1.explore"] },
    order: 148
  });
  R({
    id: "pkg.homeland.health",
    kind: "package",
    title: "Здраве и безопасност",
    summary: "Тялото, здравословно хранене и безопасност – 1. клас.",
    icon: "🦺",
    skills: ["homeland.g1.road-safety", "homeland.g1.danger"],
    select: { units: ["homeland.g1.health"] },
    order: 149
  });
  R({
    id: "pkg.society.geography",
    kind: "package",
    title: "Картата и природата на България",
    summary: "Карта, посоки, релеф, реки и природни области – 3. клас.",
    icon: "🗺️",
    select: { units: ["society.g3.map", "society.g3.nature"] },
    order: 150
  });
  R({
    id: "pkg.society.people",
    kind: "package",
    title: "България и хората",
    summary: "Родината, селищата, общността, правата и държавата – 3.–4. клас.",
    icon: "🤝",
    select: { units: ["society.g3.homeland", "society.g3.people", "society.g4.citizens"] },
    order: 151
  });
  R({
    id: "pkg.society.history",
    kind: "package",
    title: "Миналото на България",
    summary: "От траките до Освобождението, културно наследство – 4. клас.",
    icon: "📜",
    select: { units: [
      "society.g4.past", "society.g4.ancient", "society.g4.first-state", "society.g4.second-state",
      "society.g4.revival", "society.g4.heritage"
    ] },
    order: 152
  });
  R({
    id: "pkg.it.devices",
    kind: "package",
    title: "Компютри, файлове и данни",
    summary: "Устройства, операционна система, файлове, бройни системи – 3.–9. клас.",
    icon: "💻",
    skills: ["it.g3.files", "it.g7.components", "it.g8.info-data", "it.g8.software", "it.g8.archive"],
    select: { units: ["it.g3.devices", "it.g4.devices", "it.g5.system", "it.g6.os", "it.g8.numbers", "it.g9.mobile"] },
    order: 153
  });
  R({
    id: "pkg.it.safety",
    kind: "package",
    title: "Безопасност в дигиталния свят",
    summary: "Лични данни, пароли, кибертормоз, защита и авторско право – 3.–10. клас.",
    icon: "🔐",
    skills: [
      "it.g6.chat-safety", "it.g6.copyright", "it.g7.malware", "it.g8.cybersecurity", "it.g9.security",
      "it.g10.misinformation", "it.g10.clickbait-deepfake", "it.g10.wellbeing"
    ],
    select: { units: ["it.g3.safety", "it.g4.digital", "it.g7.internet", "it.g9.services"] },
    order: 154
  });
  R({
    id: "pkg.it.programming",
    kind: "package",
    title: "Алгоритми и програмиране",
    summary: "Алгоритми, блоков и текстов код, условия, цикли, изкуствен интелект – 3.–10. клас.",
    icon: "🧩",
    skills: ["it.g8.ai"],
    select: { units: [
      "it.g3.algorithms", "it.g3.visual", "it.g4.programming", "it.g5.modeling", "it.g6.modeling",
      "it.g7.modeling", "it.g8.algorithms", "it.g8.programming", "it.g10.programming"
    ] },
    order: 155
  });
  R({
    id: "pkg.it.office",
    kind: "package",
    title: "Текст, таблици и презентации",
    summary: "Текстообработка, електронни таблици, графика, видео и презентации – 5.–10. клас.",
    icon: "📊",
    skills: ["it.g10.data"],
    select: { units: [
      "it.g5.media", "it.g5.office", "it.g6.text", "it.g6.sheets", "it.g6.graphics", "it.g7.tables",
      "it.g7.project", "it.g9.office"
    ] },
    order: 156
  });
  R({
    id: "pkg.it.internet",
    kind: "package",
    title: "Интернет и комуникация",
    summary: "Браузър, търсене, поща, мрежи и услуги в интернет – 5.–10. клас.",
    icon: "🌐",
    skills: ["it.g8.web"],
    select: { units: ["it.g5.internet", "it.g6.internet", "it.g7.internet", "it.g9.networks", "it.g9.services", "it.g10.info"] },
    order: 157
  });
  R({
    id: "pkg.tech.design",
    kind: "package",
    title: "Проектиране и конструиране",
    summary: "Скици и чертежи, план на изделието, конструкции и модели – 2.–8. клас.",
    icon: "📏",
    skills: ["tech.g2.plan", "tech.g4.process", "tech.g6.tech-card"],
    select: { units: ["tech.g3.design", "tech.g4.models", "tech.g5.design", "tech.g6.design", "tech.g7.design", "tech.g8.technology"] },
    order: 158
  });
  R({
    id: "pkg.tech.materials",
    kind: "package",
    title: "Материали и обработка",
    summary: "Материали, инструменти, операции и изделия – 1.–7. клас.",
    icon: "🪚",
    skills: [
      "tech.g2.properties", "tech.g2.joining", "tech.g5.measuring", "tech.g5.hand-tools", "tech.g5.joints",
      "tech.g5.wood", "tech.g5.textile", "tech.g6.drill", "tech.g6.metals", "tech.g6.combined", "tech.g7.finishing"
    ],
    select: { units: ["tech.g1.making", "tech.g4.tools"] },
    order: 159
  });
  R({
    id: "pkg.tech.technics",
    kind: "package",
    title: "Техника, енергия и управление",
    summary: "Уреди и машини, електричество в дома, комуникации и автоматизация – 1.–10. клас.",
    icon: "⚙️",
    skills: [
      "tech.g1.appliances", "tech.g3.machines", "tech.g3.info-tech", "tech.g3.tech-impact", "tech.g5.appliances",
      "tech.g5.communication", "tech.g6.home-electric", "tech.g6.energy-cost", "tech.g10.tech-choice"
    ],
    select: { units: ["tech.g4.devices", "tech.g6.control", "tech.g7.technics", "tech.g7.control", "tech.g9.technology"] },
    order: 160
  });
  R({
    id: "pkg.tech.economy",
    kind: "package",
    title: "Икономика и предприемачество",
    summary: "Пари и бюджет, пазар, банки, данъци, фирма и бизнес идея – 1.–10. клас.",
    icon: "💼",
    skills: [
      "tech.g1.goods-money", "tech.g2.goods-services", "tech.g2.earn-spend", "tech.g3.family-budget",
      "tech.g3.teamwork", "tech.g4.money-taxes", "tech.g4.bank", "tech.g5.economy", "tech.g5.budget",
      "tech.g7.firm", "tech.g7.firm-budget", "tech.g8.choices", "tech.g8.systems", "tech.g8.circular-flow",
      "tech.g8.supply-demand", "tech.g8.savings", "tech.g8.instruments", "tech.g9.state", "tech.g9.taxes",
      "tech.g9.competition", "tech.g9.insurance", "tech.g9.banks", "tech.g10.free-enterprise", "tech.g10.invest",
      "tech.g10.risk-return", "tech.g10.own-business", "tech.g10.project"
    ],
    select: { units: ["tech.g6.economy", "tech.g8.process", "tech.g8.initiative", "tech.g9.process", "tech.g9.initiative"] },
    order: 161
  });
  R({
    id: "pkg.tech.career",
    kind: "package",
    title: "Професии и кариера",
    summary: "Професии, интереси, пазар на труда и учене през целия живот – 1.–10. клас.",
    icon: "🧑‍🔧",
    skills: [
      "tech.g1.jobs", "tech.g4.local-jobs", "tech.g7.career", "tech.g8.labor-market", "tech.g9.labor-law",
      "tech.g10.labor-market"
    ],
    select: { units: ["tech.g8.career", "tech.g9.career", "tech.g10.career"] },
    order: 162
  });
  R({
    id: "pkg.tech.home",
    kind: "package",
    title: "Храна, растения и дом",
    summary: "Здравословно хранене, обработка на храна, растения и животни – 2.–7. клас.",
    icon: "🥕",
    skills: [
      "tech.g2.plants-pets", "tech.g4.food", "tech.g4.planting", "tech.g5.healthy-food", "tech.g5.boil-bake",
      "tech.g6.fry-stew", "tech.g7.cooking", "tech.g7.food-storage"
    ],
    select: { units: ["tech.g6.nature", "tech.g7.nature"] },
    order: 163
  });
  R({
    id: "pkg.philosophy.psychology",
    kind: "package",
    title: "Психология и общуване",
    summary: "Личност, емоции, учене, общуване и конфликти – 8. клас.",
    icon: "🧠",
    select: { units: ["philosophy.g8.psych", "philosophy.g8.communication"] },
    order: 164
  });
  R({
    id: "pkg.philosophy.logic",
    kind: "package",
    title: "Логика и аргументация",
    summary: "Понятия, съждения, изводи, аргументи и логически грешки – 8.–9. клас.",
    icon: "🔗",
    select: { units: ["philosophy.g8.logic", "philosophy.g9.reasoning"] },
    order: 165
  });
  R({
    id: "pkg.philosophy.ethics",
    kind: "package",
    title: "Етика и общество",
    summary: "Морал и право, свобода и отговорност, справедливост и власт – 9. клас.",
    icon: "⚖️",
    select: { units: ["philosophy.g9.ethics", "philosophy.g9.society"] },
    order: 166
  });
  R({
    id: "pkg.philosophy.philosophy",
    kind: "package",
    title: "Философия и познание",
    summary: "Философите през епохите, познание и истина, естетика – 10. клас.",
    icon: "🦉",
    select: { units: ["philosophy.g10.intro", "philosophy.g10.history", "philosophy.g10.knowledge", "philosophy.g10.aesthetics"] },
    order: 167
  });
  R({
    id: "pkg.civics.state",
    kind: "package",
    title: "Държава и Конституция",
    summary: "Конституция, разделение на властите, местна власт – 11. клас.",
    icon: "🏛️",
    select: { units: ["civics.g11.state", "civics.g11.local"] },
    order: 168
  });
  R({
    id: "pkg.civics.rights",
    kind: "package",
    title: "Права и избори",
    summary: "Права и задължения, правова държава, избори – 11. клас.",
    icon: "🗳️",
    select: { units: ["civics.g11.rights", "civics.g11.elections"] },
    order: 169
  });
  R({
    id: "pkg.civics.participation",
    kind: "package",
    title: "Гражданско участие и ЕС",
    summary: "Европейският съюз, гражданско общество и участие, бюджет – 12. клас.",
    icon: "🇪🇺",
    select: { units: ["civics.g12.eu", "civics.g12.participation"] },
    order: 170
  });
  R({
    id: "pkg.civics.media",
    kind: "package",
    title: "Медийна грамотност",
    summary: "Медии, факт и мнение, проверка на информация, манипулация – 12. клас.",
    icon: "📰",
    select: { units: ["civics.g12.media"] },
    order: 171
  });
  R({
    id: "pkg.music.literacy",
    kind: "package",
    title: "Музикална грамотност",
    summary: "Звук, темпо и динамика, ноти, размер, мелодия и форма – 1.–6. клас.",
    icon: "🎼",
    skills: [
      "music.g1.sounds", "music.g1.character", "music.g2.tempo", "music.g2.dynamics", "music.g3.major-minor",
      "music.g5.melody", "music.g6.meters-11"
    ],
    select: { units: ["music.g3.notation", "music.g4.notation", "music.g4.folk", "music.g5.rhythm", "music.g6.forms"] },
    order: 172
  });
  R({
    id: "pkg.music.instruments",
    kind: "package",
    title: "Инструменти и изпълнители",
    summary: "Музикални инструменти, оркестри, състави и изпълнители – 1.–10. клас.",
    icon: "🎻",
    skills: ["music.g1.kids-instruments", "music.g2.performers", "music.g7.musicians", "music.g10.bg-performers"],
    select: { units: ["music.g3.instruments", "music.g4.instruments", "music.g6.ensembles"] },
    order: 173
  });
  R({
    id: "pkg.music.folk",
    kind: "package",
    title: "Фолклор и българска музика",
    summary: "Химни, празници и обичаи, хора, неравноделни размери, фолклорни области, български композитори – 1.–10. клас.",
    icon: "🪗",
    skills: [
      "music.g3.ruchenitsa", "music.g4.folk-instruments", "music.g5.anthems", "music.g9.world-music",
      "music.g10.bg-performers", "music.g10.folk-today"
    ],
    select: { units: ["music.g1.folk", "music.g2.folk", "music.g4.folk", "music.g5.folk", "music.g6.world", "music.g7.bulgarian"] },
    order: 174
  });
  R({
    id: "pkg.music.genres",
    kind: "package",
    title: "Жанрове и епохи",
    summary: "Жанрове, стилови епохи, композитори, популярна музика и медии – 1.–10. клас.",
    icon: "🎭",
    skills: [
      "music.g1.genres", "music.g7.stage-genres", "music.g7.instrumental-genres", "music.g9.jazz",
      "music.g9.rock-pop", "music.g10.genre-classify"
    ],
    select: { units: ["music.g7.bulgarian", "music.g7.media", "music.g8.epochs", "music.g9.tech", "music.g10.synthesis"] },
    order: 175
  });
  R({
    id: "pkg.art.means",
    kind: "package",
    title: "Цвят, форма и композиция",
    summary: "Цветове, линия и петно, композиция, перспектива и пропорции – 1.–10. клас.",
    icon: "🎨",
    skills: [
      "art.g1.primary-colors", "art.g1.lines-shapes", "art.g3.ornament", "art.g3.near-far", "art.g4.complementary",
      "art.g5.means", "art.g8.color-light", "art.g10.art-science"
    ],
    select: { units: ["art.g2.colors", "art.g6.composition"] },
    order: 176
  });
  R({
    id: "pkg.art.kinds",
    kind: "package",
    title: "Видове изкуство и техники",
    summary: "Живопис, графика, скулптура, жанрове, техники и дизайн – 1.–10. клас.",
    icon: "🖌️",
    skills: [
      "art.g1.materials", "art.g1.drawing-painting", "art.g4.techniques", "art.g4.sculpture", "art.g4.poster",
      "art.g5.genres", "art.g8.design", "art.g10.photo-film"
    ],
    select: { units: ["art.g3.kinds"] },
    order: 177
  });
  R({
    id: "pkg.art.history",
    kind: "package",
    title: "История на изкуството",
    summary: "От праисторията до съвременното изкуство, творби и автори – 5.–10. клас.",
    icon: "🏛️",
    skills: ["art.g9.architecture", "art.g10.styles"],
    select: { units: ["art.g5.ancient", "art.g6.medieval", "art.g7.renaissance", "art.g7.modern", "art.g8.modern"] },
    order: 178
  });
  R({
    id: "pkg.art.society",
    kind: "package",
    title: "Изкуството около нас",
    summary: "Празници и занаяти, знаци и символи, музеи и професии – 1.–10. клас.",
    icon: "🖼️",
    skills: ["art.g3.signs", "art.g4.museum", "art.g9.museums", "art.g9.professions", "art.g10.society", "art.g10.unesco"],
    select: { units: ["art.g1.traditions", "art.g2.world", "art.g9.analysis"] },
    order: 179
  });

  // ===== 2. Подготовка за изпити =====
  R({
    id: "exam.nvo4",
    kind: "exam",
    title: "НВО 4. клас",
    summary: "Български език и литература и математика от 1. до 4. клас.",
    icon: "🎒",
    select: { subjects: ["bulgarian","math"], grades: [1,4] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 10
  });
  R({
    id: "exam.nvo7",
    kind: "exam",
    title: "НВО 7. клас",
    summary: "Български език и литература и математика от 5. до 7. клас. Основите от 1.–4. клас са в „НВО 4. клас“.",
    icon: "📘",
    select: { subjects: ["bulgarian","math"], grades: [5,7] },
    missing: "Уроци за тези творби още няма тук: „Една българка“, „По жицата“, „По жътва“, „Братчетата на Гаврош“, „Неразделни“, „Заточеници“, „Хайдути“, „Вятър ечи, Балкан стене“ и „Художник“. За тях питат изпитите от 2025 и 2026 г. „Серафим“ само се споменава. Подготви ги от учебника.",
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 20
  });
  R({
    id: "exam.nvo10",
    kind: "exam",
    title: "НВО 10. клас",
    summary: "Български език и литература и математика от 8. до 10. клас. По-ранните класове са в „НВО 7. клас“. От 2026 г. изпитът по математика има и задачи с данни от биология, химия, физика и география – тях търси в съответните предмети.",
    icon: "📗",
    select: { subjects: ["bulgarian","math"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 30
  });
  R({
    id: "exam.dzi",
    kind: "exam",
    title: "ДЗИ (матура)",
    summary: "Задължителният изпит е по български език и литература (8.–12. клас). Вторият предмет избери от клончетата по-долу.",
    icon: "🎓",
    select: { subjects: ["bulgarian"], grades: [8,12] },
    missing: "Уроци за тези творби още няма тук: „До моето първо либе“, „Новото гробище над Сливница“, „Ноев ковчег“, „При Рилския манастир“, „Градушка“, „Спи езерото“, „Аз искам да те помня все така“, „Колко си хубава!“, „Спасова могила“, „Балада за Георг Хених“, „Честен кръст“, „Потомка“ и „Две души“. За тях питат изпитите от 2025 и 2026 г. Други творби само се споменават. Подготви ги от учебника.",
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 40
  });
  R({
    id: "exam.dzi.bulgarian",
    kind: "exam",
    title: "ДЗИ: Български език и литература",
    summary: "Задължителен изпит. Умения от 8. до 12. клас.",
    icon: "📖",
    parent: "exam.dzi",
    select: { subjects: ["bulgarian"], grades: [8,12] },
    missing: "Уроци за тези творби още няма тук: „До моето първо либе“, „Новото гробище над Сливница“, „Ноев ковчег“, „При Рилския манастир“, „Градушка“, „Спи езерото“, „Аз искам да те помня все така“, „Колко си хубава!“, „Спасова могила“, „Балада за Георг Хених“, „Честен кръст“, „Потомка“ и „Две души“. За тях питат изпитите от 2025 и 2026 г. Други творби само се споменават. Подготви ги от учебника.",
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 41
  });
  R({
    id: "exam.dzi.math",
    kind: "exam",
    title: "ДЗИ: Математика",
    summary: "Предмет по избор. Умения от 8. до 12. клас. ДЗИ по математика 2025 и 2026 г. тук са за профилирана подготовка. Уменията от нея (вектори, производни, граници и др.) още липсват – в платформата за 11.–12. клас е само общообразователната математика.",
    icon: "➗",
    parent: "exam.dzi",
    select: { subjects: ["math"], grades: [8,12] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 42
  });
  R({
    id: "exam.dzi.physics",
    kind: "exam",
    title: "ДЗИ: Физика и астрономия",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "⚡",
    parent: "exam.dzi",
    select: { subjects: ["physics"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 43
  });
  R({
    id: "exam.dzi.chemistry",
    kind: "exam",
    title: "ДЗИ: Химия и опазване на околната среда",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "⚗️",
    parent: "exam.dzi",
    select: { subjects: ["chemistry"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 44
  });
  R({
    id: "exam.dzi.biology",
    kind: "exam",
    title: "ДЗИ: Биология и здравно образование",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🧬",
    parent: "exam.dzi",
    select: { subjects: ["biology"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 45
  });
  R({
    id: "exam.dzi.history",
    kind: "exam",
    title: "ДЗИ: История и цивилизации",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🏛️",
    parent: "exam.dzi",
    select: { subjects: ["history"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 46
  });
  R({
    id: "exam.dzi.geography",
    kind: "exam",
    title: "ДЗИ: География и икономика",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🌍",
    parent: "exam.dzi",
    select: { subjects: ["geography"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 47
  });
  R({
    id: "exam.dzi.philosophy",
    kind: "exam",
    title: "ДЗИ: Философия",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🦉",
    parent: "exam.dzi",
    select: { subjects: ["philosophy"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 48
  });
  R({
    id: "exam.dzi.it",
    kind: "exam",
    title: "ДЗИ: Информационни технологии",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "💻",
    parent: "exam.dzi",
    select: { subjects: ["it"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 49
  });
  R({
    id: "exam.dzi.tech",
    kind: "exam",
    title: "ДЗИ: Предприемачество",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🛠️",
    parent: "exam.dzi",
    select: { subjects: ["tech"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 50
  });
  R({
    id: "exam.dzi.music",
    kind: "exam",
    title: "ДЗИ: Музика",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🎵",
    parent: "exam.dzi",
    select: { subjects: ["music"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 51
  });
  R({
    id: "exam.dzi.art",
    kind: "exam",
    title: "ДЗИ: Изобразително изкуство",
    summary: "Предмет по избор. Умения от 8. до 10. клас. Уменията за 11.–12. клас (профилна подготовка) още липсват.",
    icon: "🎨",
    parent: "exam.dzi",
    select: { subjects: ["art"], grades: [8,10] },
    note: "по учебните програми; още не са сверени с изпитните програми на МОН",
    order: 52
  });

  // ===== 3. Междупредметни теми =====
  R({
    id: "theme.environment",
    kind: "theme",
    title: "Опазване на околната среда",
    summary: "Чист въздух и вода, отпадъци, биоразнообразие, ресурси и устойчиво развитие.",
    icon: "🌱",
    skills: [
      "world.g2.waste", "homeland.g1.protect", "society.g3.environment", "nature.g3.clean-water-air",
      "nature.g3.protect-nature", "nature.g4.pollution", "nature.g4.nature-balance", "nature.g5.air-pollution",
      "nature.g5.clean-water", "nature.g6.environment", "nature.g6.human-nature", "biology.g7.biodiversity",
      "biology.g7.human-impact", "biology.g7.environment-health", "biology.g10.cycles", "biology.g10.pollution",
      "biology.g10.sustainability", "chemistry.env.pollution", "chemistry.env.protection",
      "chemistry.society.health", "chemistry.society.resources", "physics.engines.ecology",
      "geography.g5.nature-protection", "geography.g7.bg-protected", "geography.g8.natural-resources",
      "geography.g8.sustainable-development", "geography.g10.bg-resources", "tech.g4.durability", "tech.g7.agro",
      "tech.g8.planning", "it.g10.wellbeing", "art.g10.society"
    ],
    order: 10
  });
  R({
    id: "theme.finance",
    kind: "theme",
    title: "Финансова грамотност",
    summary: "Пари и бюджет, проценти и лихви, спестяване, кредит, данъци и застраховки.",
    icon: "💶",
    skills: [
      "math.g1.money", "math.percent.intro", "math.percent.problems", "math.g6.ratio-percent", "math.g7.interest",
      "math.g10.progressions-interest", "tech.g1.goods-money", "tech.g2.goods-services", "tech.g2.earn-spend",
      "tech.g3.family-budget", "tech.g4.money-taxes", "tech.g4.bank", "tech.g5.budget", "tech.g6.cost-price",
      "tech.g6.family-budget", "tech.g6.energy-cost", "tech.g7.firm-budget", "tech.g8.choices",
      "tech.g8.circular-flow", "tech.g8.savings", "tech.g8.instruments", "tech.g9.taxes", "tech.g9.insurance",
      "tech.g9.banks", "tech.g10.invest", "tech.g10.risk-return", "it.g9.payments", "geography.g8.market-economy",
      "civics.g12.budget"
    ],
    order: 20
  });
  R({
    id: "theme.health",
    kind: "theme",
    title: "Здраве и безопасност",
    summary: "Хигиена и хранене, болести и превенция, вредни навици, безопасност у дома, на пътя и в лабораторията.",
    icon: "❤️",
    skills: [
      "world.g1.hygiene", "world.g1.home-safety", "world.g2.street", "world.g2.fire-safety",
      "world.g2.healthy-day", "world.g2.illness", "homeland.g1.road-safety", "homeland.g1.danger",
      "homeland.g1.body", "homeland.g1.healthy", "society.g4.safety", "nature.g3.hygiene",
      "nature.g3.healthy-food", "nature.g4.nutrients", "nature.g4.diseases", "nature.g4.harmful-habits",
      "nature.g6.road-safety", "nature.g6.current-effects", "biology.g7.first-aid",
      "biology.g7.environment-health", "biology.g8.blood", "biology.body.nutrition", "biology.g8.infections",
      "biology.g8.risk", "physics.electricity.effects", "physics.sound.noise", "physics.nucleus.radiation-dose",
      "chemistry.lab.safety", "chemistry.lab.hazard-signs", "chemistry.society.health", "it.g3.health",
      "it.g10.wellbeing", "tech.g1.tools-safety", "tech.g4.appliance-safety", "tech.g5.hand-tools",
      "tech.g5.healthy-food", "tech.g7.cooking", "tech.g7.food-storage", "philosophy.g8.mental-health"
    ],
    order: 30
  });
  R({
    id: "theme.digital",
    kind: "theme",
    title: "Дигитална грамотност и безопасност",
    summary: "Пароли и лични данни, кибертормоз, вируси, търсене и проверка на информация, авторско право.",
    icon: "🔐",
    skills: [
      "it.g3.identity", "it.g3.personal-data", "it.g4.copyright", "it.g4.help", "it.g5.web", "it.g5.email",
      "it.g5.search", "it.g6.chat-safety", "it.g6.copyright", "it.g7.malware", "it.g7.social",
      "it.g8.cybersecurity", "it.g8.ai", "it.g9.security", "it.g9.eid", "it.g9.payments", "it.g10.misinformation",
      "it.g10.clickbait-deepfake", "it.g10.cloud", "bulgarian.g4.online", "bulgarian.g8.email",
      "bulgarian.g9.information", "history.g9.digital-sources", "civics.g12.verification", "tech.g3.info-tech",
      "tech.g9.ip"
    ],
    order: 40
  });
  R({
    id: "theme.civics",
    kind: "theme",
    title: "Гражданско участие и права",
    summary: "Права и задължения, правила и закони, държава и избори, Европейският съюз, участие в общността.",
    icon: "🗳️",
    skills: [
      "homeland.g1.rights-duties", "homeland.g1.rules", "world.g2.school-community", "society.g3.bulgaria-state",
      "society.g3.ethnic-groups", "society.g4.groups-belonging", "society.g4.rights", "society.g4.institutions",
      "society.g4.eu", "history.g7.citizens", "history.g9.rights-ideas", "history.g9.tarnovo-constitution",
      "history.g10.totalitarian", "history.g10.un-rights", "history.g10.transition", "history.g10.eu-nato",
      "geography.g7.bg-state", "geography.g9.eu", "geography.g10.bg-state", "philosophy.g8.empathy",
      "philosophy.g9.ethics-morality", "philosophy.g9.justice", "philosophy.g9.state-power",
      "philosophy.g9.social-contract", "civics.g11.constitution", "civics.g11.separation",
      "civics.g11.human-rights", "civics.g11.rights-duties", "civics.g11.rule-of-law", "civics.g11.voting",
      "civics.g11.municipality", "civics.g12.eu-citizen", "civics.g12.civil-society", "civics.g12.participation",
      "civics.g12.project", "bulgarian.g10.essay-civic", "tech.g9.state", "tech.g9.labor-law"
    ],
    order: 50
  });
  R({
    id: "theme.heritage",
    kind: "theme",
    title: "Културно наследство",
    summary: "Символи, празници и обичаи, писменост, фолклор, паметници и творби на българската и световната култура.",
    icon: "🏛️",
    skills: [
      "homeland.g1.symbols", "homeland.g1.holidays", "homeland.g1.famous", "world.g1.family-holidays",
      "world.g2.traditions", "society.g3.symbols", "society.g3.holidays", "society.g3.everyday-past",
      "society.g4.alphabet", "society.g4.language-faith", "society.g4.culture", "history.g5.thracian-heritage",
      "history.medieval.alphabet", "history.g6.tarnovo-culture", "history.g7.monasteries",
      "history.revival.education", "history.g7.revival-culture", "history.g8.unesco",
      "history.g8.european-heritage", "bulgarian.g2.folk-song", "bulgarian.g5.folk-songs", "bulgarian.g5.proverbs",
      "bulgarian.g8.proglas", "bulgarian.g8.hrabar", "bulgarian.g9.revival-period", "bulgarian.g9.paisius",
      "music.g1.holidays", "music.g2.spring-holidays", "music.g2.pravo-horo", "music.g3.ruchenitsa",
      "music.g4.folk-instruments", "music.g5.folk-regions", "music.g10.folk-today", "art.g1.holiday-art",
      "art.g2.folk-crafts", "art.g5.thracians", "art.g6.first-kingdom", "art.g6.second-kingdom", "art.g7.revival",
      "art.g9.museums", "art.g10.unesco"
    ],
    order: 60
  });
  R({
    id: "theme.media",
    kind: "theme",
    title: "Медийна грамотност",
    summary: "Факт и мнение, извори и проверка на информация, реклама, манипулация и дезинформация.",
    icon: "📰",
    skills: [
      "bulgarian.g4.encyclopedia", "bulgarian.reading.fact-opinion", "bulgarian.g9.information",
      "bulgarian.g10.style-journalistic", "bulgarian.g10.media-summary", "history.g6.two-sources",
      "history.g8.facts-interpretations", "history.g8.source-analysis", "history.g9.digital-sources",
      "it.g5.search", "it.g7.social", "it.g10.misinformation", "it.g10.clickbait-deepfake",
      "philosophy.g9.argument", "philosophy.g9.fallacies", "civics.g12.media", "civics.g12.fact-opinion",
      "civics.g12.verification", "civics.g12.manipulation", "tech.g7.firm", "art.g4.poster", "art.g10.photo-film",
      "music.g7.media", "music.g9.industry"
    ],
    order: 70
  });
  R({
    id: "theme.energy",
    kind: "theme",
    title: "Енергия",
    summary: "Видове енергия и превръщането ѝ, горива и двигатели, електричество, ядрена енергия, енергията в живите организми и пестенето ѝ.",
    icon: "⚡",
    skills: [
      "nature.g4.energy", "nature.g4.energy-living", "nature.g6.combustion", "physics.energy.kinetic-potential",
      "physics.energy.conservation", "physics.energy.law", "physics.energy.power", "physics.electricity.power",
      "physics.engines.efficiency", "physics.engines.ecology", "physics.circuits.work-power",
      "physics.emi.transformer", "physics.nucleus.fission", "physics.nucleus.fusion",
      "chemistry.processes.thermal", "chemistry.organic.fuels", "biology.ecology.photosynthesis",
      "biology.g8.metabolism", "biology.g9.photosynthesis", "biology.g9.respiration",
      "biology.ecology.energy-pyramid", "geography.g8.natural-resources", "geography.g10.bg-resources",
      "tech.g4.energy", "tech.g6.energy-cost", "tech.g6.home-electric", "tech.g6.meters"
    ],
    order: 80
  });
  R({
    id: "theme.water",
    kind: "theme",
    title: "Водата",
    summary: "Свойства и състояния на водата, разтвори, налягане и плаване, кръговрат, реки, морета и океани, чиста вода.",
    icon: "💧",
    skills: [
      "world.g2.water", "society.g3.black-sea", "nature.g3.air-water", "nature.g4.water-states",
      "nature.g4.water-cycle", "nature.g5.water-properties", "nature.g5.solutions", "nature.g5.solubility",
      "nature.g5.clean-water", "nature.g6.fluid-pressure", "nature.g6.floating", "physics.fluids.pascal",
      "physics.fluids.hydrostatic", "physics.fluids.vessels", "physics.fluids.archimedes",
      "physics.fluids.floating", "chemistry.substances.solutions", "chemistry.nonmetals.water",
      "chemistry.solutions.solubility", "chemistry.solutions.ph", "chemistry.metals.alkaline-earth",
      "biology.g9.elements", "biology.g10.cycles", "geography.g5.world-ocean", "geography.g5.ocean-water",
      "geography.g5.rivers", "geography.g5.lakes-groundwater", "geography.g8.water-cycle",
      "geography.bulgaria.rivers", "geography.bulgaria.black-sea"
    ],
    order: 90
  });
  R({
    id: "theme.space",
    kind: "theme",
    title: "Земята и Космосът",
    summary: "Земята и Луната, сезони и часови пояси, Слънчевата система, звездите и Вселената, сателитите.",
    icon: "🔭",
    skills: [
      "nature.g4.earth-moon", "nature.g4.solar-system", "nature.g5.seasons", "nature.g5.moon-phases",
      "nature.g5.gravity-orbits", "nature.g5.planets", "nature.g5.space-exploration", "nature.g5.stars",
      "geography.g5.solar-system", "geography.g5.shape-size", "geography.g5.rotation", "geography.g5.revolution",
      "geography.earth.time-zones", "geography.g8.earth-shape-proofs", "geography.g8.earth-motions-effects",
      "physics.cosmos.stars", "physics.cosmos.universe", "history.g8.scientific-revolution", "it.g9.gps"
    ],
    order: 100
  });

  // ===== 4. Стандарти на МОН – Наредба № 5 =====
  R({
    id: "std.bulgarian",
    kind: "standard",
    title: "ДОС: Български език и литература",
    summary: "Наредба № 5, приложение № 1 (с. 11–29). Уменията ни по предмета за 1.–12. клас.",
    icon: "📄",
    select: { subjects: ["bulgarian"], grades: [1,12] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=11", label: "Наредба № 5, прил. 1" },
    order: 10
  });
  R({
    id: "std.math",
    kind: "standard",
    title: "ДОС: Математика",
    summary: "Наредба № 5, приложение № 3 (с. 43–57). Уменията ни по предмета за 1.–12. клас.",
    icon: "📄",
    select: { subjects: ["math"], grades: [1,12] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=43", label: "Наредба № 5, прил. 3" },
    order: 20
  });
  R({
    id: "std.km",
    kind: "standard",
    title: "ДОС: Компютърно моделиране (3.–4. клас)",
    summary: "Наредба № 5, приложение № 4 (с. 58–60). Уменията ни по предмета за 3.–4. клас.",
    icon: "📄",
    select: { subjects: ["it"], grades: [3,4] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=58", label: "Наредба № 5, прил. 4" },
    order: 30
  });
  R({
    id: "std.kmit",
    kind: "standard",
    title: "ДОС: Компютърно моделиране и информационни технологии (5.–7. клас)",
    summary: "Наредба № 5, приложение № 5 (с. 61–63). Уменията ни по предмета за 5.–7. клас.",
    icon: "📄",
    select: { subjects: ["it"], grades: [5,7] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=61", label: "Наредба № 5, прил. 5" },
    order: 40
  });
  R({
    id: "std.it",
    kind: "standard",
    title: "ДОС: Информационни технологии (8.–10. клас)",
    summary: "Наредба № 5, приложение № 7 (с. 67–69). Уменията ни по предмета за 8.–10. клас.",
    icon: "📄",
    select: { subjects: ["it"], grades: [8,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=67", label: "Наредба № 5, прил. 7" },
    order: 50
  });
  R({
    id: "std.society",
    kind: "standard",
    title: "ДОС: Човекът и обществото",
    summary: "Наредба № 5, приложение № 8 (с. 70–72). Уменията ни по предмета за 3.–4. клас.",
    icon: "📄",
    select: { subjects: ["society"], grades: [3,4] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=70", label: "Наредба № 5, прил. 8" },
    order: 60
  });
  R({
    id: "std.history",
    kind: "standard",
    title: "ДОС: История и цивилизации",
    summary: "Наредба № 5, приложение № 9 (с. 73–77). Уменията ни по предмета за 5.–10. клас.",
    icon: "📄",
    select: { subjects: ["history"], grades: [5,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=73", label: "Наредба № 5, прил. 9" },
    order: 70
  });
  R({
    id: "std.geography",
    kind: "standard",
    title: "ДОС: География и икономика",
    summary: "Наредба № 5, приложение № 10 (с. 78–82). Уменията ни по предмета за 5.–10. клас.",
    icon: "📄",
    select: { subjects: ["geography"], grades: [5,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=78", label: "Наредба № 5, прил. 10" },
    order: 80
  });
  R({
    id: "std.philosophy",
    kind: "standard",
    title: "ДОС: Философия",
    summary: "Наредба № 5, приложение № 11 (с. 83–87). Уменията ни по предмета за 8.–10. клас.",
    icon: "📄",
    select: { subjects: ["philosophy"], grades: [8,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=83", label: "Наредба № 5, прил. 11" },
    order: 90
  });
  R({
    id: "std.world",
    kind: "standard",
    title: "Родинознание: умения по памет",
    summary: "Умения по „Родинознание“ за 1.–2. клас, които допълват приложение № 13 на Наредба № 5. Тези умения са по памет и са за проверка от учител.",
    icon: "📄",
    select: { units: ["world.g1.me", "world.g1.time", "world.g1.nature", "world.g1.safety", "world.g2.people", "world.g2.time", "world.g2.nature", "world.g2.safety", "world.g2.homeland"] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=91", label: "Наредба № 5, прил. 13 (Родинознание)" },
    note: "по памет – за проверка от учител",
    order: 100
  });
  R({
    id: "std.civics",
    kind: "standard",
    title: "ДОС: Гражданско образование",
    summary: "Наредба № 5, приложение № 12 (с. 88–90). Уменията ни по предмета за 11.–12. клас.",
    icon: "📄",
    select: { subjects: ["civics"], grades: [11,12] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=88", label: "Наредба № 5, прил. 12" },
    note: "номерът и страниците на приложението са изведени от съседните приложения – за проверка",
    order: 110
  });
  R({
    id: "std.homeland",
    kind: "standard",
    title: "ДОС: Родинознание",
    summary: "Наредба № 5, приложение № 13 (с. 91–92). Стандартът е за начален етап. Уменията ни по „Родинознание“ за 1.–2. клас.",
    icon: "📄",
    select: { subjects: ["homeland"], grades: [1,2] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=91", label: "Наредба № 5, прил. 13" },
    order: 120
  });
  R({
    id: "std.nature",
    kind: "standard",
    title: "ДОС: Човекът и природата",
    summary: "Наредба № 5, приложение № 14 (с. 93–99). Уменията ни по предмета за 3.–6. клас.",
    icon: "📄",
    select: { subjects: ["nature"], grades: [3,6] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=93", label: "Наредба № 5, прил. 14" },
    order: 130
  });
  R({
    id: "std.biology",
    kind: "standard",
    title: "ДОС: Биология и здравно образование",
    summary: "Наредба № 5, приложение № 15 (с. 100–104). Уменията ни по предмета за 7.–10. клас.",
    icon: "📄",
    select: { subjects: ["biology"], grades: [7,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=100", label: "Наредба № 5, прил. 15" },
    order: 140
  });
  R({
    id: "std.physics",
    kind: "standard",
    title: "ДОС: Физика и астрономия",
    summary: "Наредба № 5, приложение № 16 (с. 105–111). Уменията ни по предмета за 7.–10. клас.",
    icon: "📄",
    select: { subjects: ["physics"], grades: [7,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=105", label: "Наредба № 5, прил. 16" },
    note: "номерът и страниците на приложението са изведени от съседните приложения – за проверка",
    order: 150
  });
  R({
    id: "std.chemistry",
    kind: "standard",
    title: "ДОС: Химия и опазване на околната среда",
    summary: "Наредба № 5, приложение № 17 (с. 112–117). Уменията ни по предмета за 7.–10. клас.",
    icon: "📄",
    select: { subjects: ["chemistry"], grades: [7,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=112", label: "Наредба № 5, прил. 17" },
    order: 160
  });
  R({
    id: "std.music",
    kind: "standard",
    title: "ДОС: Музика",
    summary: "Наредба № 5, приложение № 18 (с. 118–125). Уменията ни по предмета за 1.–10. клас.",
    icon: "📄",
    select: { subjects: ["music"], grades: [1,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=118", label: "Наредба № 5, прил. 18" },
    order: 170
  });
  R({
    id: "std.art",
    kind: "standard",
    title: "ДОС: Изобразително изкуство",
    summary: "Наредба № 5, приложение № 19 (с. 126–132). Уменията ни по предмета за 1.–10. клас.",
    icon: "📄",
    select: { subjects: ["art"], grades: [1,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=126", label: "Наредба № 5, прил. 19" },
    order: 180
  });
  R({
    id: "std.tech",
    kind: "standard",
    title: "ДОС: Технологии и предприемачество",
    summary: "Наредба № 5, приложение № 20 (с. 133–141). Уменията ни по предмета за 1.–10. клас.",
    icon: "📄",
    select: { subjects: ["tech"], grades: [1,10] },
    link: { url: "https://mon.bg/nfs/2026/01/nrdb5-2015_oop_izm012026_30012026.pdf#page=133", label: "Наредба № 5, прил. 20" },
    order: 190
  });
})();
