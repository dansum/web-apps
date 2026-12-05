/* Корен — 3D преживявания (спецификация, раздел 15.3). Собственик: агент „Преживявания“.
 * Връзки към готовите преживявания в docs/chp („Човекът и природата в 3D“, 3.–6. клас)
 * и docs/history („История в 3D“, 3.–10. клас). Кодът им не е копиран: url отваря урока с преживяването,
 * vrUrl – версията за Google Cardboard (само за две преживявания).
 * Файлът се генерира: node koren/tmp/experiences/extract.mjs && node koren/tmp/experiences/build.js
 * Не го пипайте на ръка. Адресите са проверени в Chromium на 05.12.2026 (koren/tmp/experiences/check.js).
 */
(function () {
  var LIST = [
    {
      "id": "xp.chp.3.1.1",
      "title": "Телата: вещество, обем и маса",
      "summary": "Разглеждаш предмети в кухнята и сравняваш от какво са, колко място заемат и колко тежат.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.1.1",
      "skills": [
        "nature.g3.bodies-substances"
      ]
    },
    {
      "id": "xp.chp.3.1.2",
      "title": "Свойства на материалите и тяхната употреба",
      "summary": "На кухненска маса изпитваш материалите и избираш най-подходящия за всеки предмет.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.1.2",
      "skills": [
        "nature.g3.materials"
      ]
    },
    {
      "id": "xp.chp.3.1.3",
      "title": "Твърди тела, течности и газове",
      "summary": "С опити на кухненската маса сравняваш твърди тела, течности и газове.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.1.3",
      "skills": [
        "nature.g3.states"
      ]
    },
    {
      "id": "xp.chp.3.1.4",
      "title": "Въздухът и водата: свойства, значение, опазване",
      "summary": "С вана, чаши и филтър откриваш свойствата на въздуха и водата и как да ги пазим чисти.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.1.4",
      "skills": [
        "nature.g3.air-water",
        "nature.g3.clean-water-air"
      ]
    },
    {
      "id": "xp.chp.3.2.1",
      "title": "Живо и неживо",
      "summary": "В двор с котенце, фасул, камък и играчка проверяваш с опит кое е живо.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.2.1",
      "skills": [
        "nature.g3.living-nonliving"
      ]
    },
    {
      "id": "xp.chp.3.2.2",
      "title": "Растения, гъби и животни",
      "summary": "Край гората разпознаваш растения, гъби и животни и как се хранят и движат.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.2.2",
      "skills": [
        "nature.g3.organism-groups",
        "nature.g3.animal-movement"
      ]
    },
    {
      "id": "xp.chp.3.2.3",
      "title": "От какво се нуждаят растенията",
      "summary": "С четири саксии с фасул проверяваш от какво се нуждае растението.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.2.3",
      "skills": [
        "nature.g3.plant-needs"
      ]
    },
    {
      "id": "xp.chp.3.2.4",
      "title": "Кой какво яде: хранителни вериги",
      "summary": "На ливада край езеро разпределяш животните по храна и строиш хранителни вериги.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.2.4",
      "skills": [
        "nature.g3.food-chains",
        "nature.g3.animal-food"
      ]
    },
    {
      "id": "xp.chp.3.2.5",
      "title": "Среда на живот, приспособления и опазване",
      "summary": "Разглеждаш езеро, ливада и защитена местност и как организмите са приспособени към тях.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.2.5",
      "skills": [
        "nature.g3.habitats",
        "nature.g3.protect-nature"
      ]
    },
    {
      "id": "xp.chp.3.3.1",
      "title": "Основни органи и техните функции",
      "summary": "Връщаш органите на място в прозрачното дете Боби и научаваш какво прави всеки.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.3.1",
      "skills": [
        "nature.g3.body-organs"
      ]
    },
    {
      "id": "xp.chp.3.3.2",
      "title": "Скелет, мускули и първа помощ",
      "summary": "Разглеждаш скелета и мускулите на ръката и научаваш първа помощ при нараняване.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.3.2",
      "skills": [
        "nature.g3.skeleton-muscles"
      ]
    },
    {
      "id": "xp.chp.3.3.3",
      "title": "Хигиена и здравословно хранене",
      "summary": "Научаваш как да пазиш зъбите и стойката си и подреждаш здравословна храна.",
      "app": "chp",
      "grade": 3,
      "url": "../chp/#/s/3.3.3",
      "skills": [
        "nature.g3.hygiene",
        "nature.g3.healthy-food"
      ]
    },
    {
      "id": "xp.chp.4-1-a",
      "title": "Пътят на една капка вода",
      "summary": "Жива 3D история: следиш пътя на една капка вода в природата.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/a/4-1-a",
      "skills": [
        "nature.g4.water-cycle",
        "nature.g4.water-states"
      ],
      "note": "Жива 3D история (статия на раздела)."
    },
    {
      "id": "xp.chp.4.1.1",
      "title": "Свойства на веществата около нас",
      "summary": "На пет станции в лабораторията изпитваш свойствата на веществата.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.1.1",
      "skills": [
        "nature.g4.substance-properties"
      ]
    },
    {
      "id": "xp.chp.4.1.2",
      "title": "Почвата",
      "summary": "Разглеждаш разрез на почвата и правиш опити в градината.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.1.2",
      "skills": [
        "nature.g4.soil"
      ]
    },
    {
      "id": "xp.chp.4.1.3",
      "title": "Температура и трите състояния на водата",
      "summary": "В кухня-лаборатория мериш температура и превръщаш водата в лед и пара.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.1.3",
      "skills": [
        "nature.g4.thermometer",
        "nature.g4.water-states"
      ]
    },
    {
      "id": "xp.chp.4.1.4",
      "title": "Кръговрат на водата",
      "summary": "Пускаш кръговрата на водата в макет с море, планина, река и подземни води.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.1.4",
      "skills": [
        "nature.g4.water-cycle"
      ]
    },
    {
      "id": "xp.chp.4.1.5",
      "title": "Замърсители на въздуха, водата и почвата",
      "summary": "Откриваш замърсителите в долина с град, фабрика, река и нива.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.1.5",
      "skills": [
        "nature.g4.pollution"
      ]
    },
    {
      "id": "xp.chp.4-2-a",
      "title": "Земята, Слънцето и Луната",
      "summary": "Жива 3D история за Земята, Слънцето и Луната.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/a/4-2-a",
      "skills": [
        "nature.g4.earth-moon",
        "nature.g4.solar-system"
      ],
      "note": "Жива 3D история (статия на раздела)."
    },
    {
      "id": "xp.chp.4.2.1",
      "title": "Видове движение",
      "summary": "В парк с влак, люлка и карусел разпознаваш видовете движение.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.1",
      "skills": [
        "nature.g4.motion-types"
      ]
    },
    {
      "id": "xp.chp.4.2.2",
      "title": "Звук и шум",
      "summary": "В музикална стая виждаш, че звукът идва от трептене, и мериш шума.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.2",
      "skills": [
        "nature.g4.sound"
      ]
    },
    {
      "id": "xp.chp.4.2.3",
      "title": "Светлината се разпространява праволинейно",
      "summary": "С опит с три картона в тъмна стая виждаш, че светлината се движи по права линия.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.3",
      "skills": [
        "nature.g4.light"
      ]
    },
    {
      "id": "xp.chp.4.2.4",
      "title": "Сили около нас",
      "summary": "На детската площадка откриваш как силите променят движението и формата на телата.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.4",
      "skills": [
        "nature.g4.forces"
      ]
    },
    {
      "id": "xp.chp.4.2.5",
      "title": "Видове енергия",
      "summary": "В малък град откриваш видовете енергия и откъде идват.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.5",
      "skills": [
        "nature.g4.energy"
      ]
    },
    {
      "id": "xp.chp.4.2.6",
      "title": "Земята, Слънцето, Луната и планетите",
      "summary": "В 3D Слънчева система виждаш защо има ден и нощ и подреждаш планетите.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.2.6",
      "skills": [
        "nature.g4.earth-moon",
        "nature.g4.solar-system"
      ]
    },
    {
      "id": "xp.chp.4-3-a",
      "title": "Как растението прави храна",
      "summary": "Жива 3D история: как растението прави храна от светлина, вода и въздух.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/a/4-3-a",
      "skills": [
        "nature.g4.plant-life",
        "nature.g4.energy-living"
      ],
      "note": "Жива 3D история (статия на раздела)."
    },
    {
      "id": "xp.chp.4.3.1",
      "title": "Как се хранят и размножават растенията",
      "summary": "На слънчев перваз виждаш как растенията правят храна и как се размножават.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.1",
      "skills": [
        "nature.g4.plant-life"
      ]
    },
    {
      "id": "xp.chp.4.3.2",
      "title": "Дишане и развитие на животните",
      "summary": "При езеро и ферма научаваш как дишат и как се развиват животните.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.2",
      "skills": [
        "nature.g4.animal-life"
      ]
    },
    {
      "id": "xp.chp.4.3.3",
      "title": "Групи животни",
      "summary": "В природонаучен музей със зоопарк разделяш животните на групи.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.3",
      "skills": [
        "nature.g4.vertebrates"
      ]
    },
    {
      "id": "xp.chp.4.3.4",
      "title": "Съобщества и равновесие в природата",
      "summary": "Сравняваш гора, ливада и езеро с нива и парк и как се пази равновесието.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.4",
      "skills": [
        "nature.g4.communities",
        "nature.g4.nature-balance"
      ]
    },
    {
      "id": "xp.chp.4.3.5",
      "title": "Органи за хранене и дишане; съзряване",
      "summary": "С прозрачното дете Боби следиш пътя на хапката и на въздуха и научаваш за съзряването.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.5",
      "skills": [
        "nature.g4.digestion-breathing",
        "nature.g4.growing-up"
      ]
    },
    {
      "id": "xp.chp.4.3.6",
      "title": "Хранителни вещества и заразни болести",
      "summary": "В училищната столова подреждаш здравословна чиния и научаваш как да се пазиш от болести.",
      "app": "chp",
      "grade": 4,
      "url": "../chp/#/s/4.3.6",
      "skills": [
        "nature.g4.nutrients",
        "nature.g4.diseases",
        "nature.g4.harmful-habits"
      ]
    },
    {
      "id": "xp.chp.5.1.1",
      "title": "Маса, обем и форма; измерване",
      "summary": "С везна и мензура мериш маса и обем на тела и течности.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.1",
      "skills": [
        "nature.g5.volume-mass"
      ]
    },
    {
      "id": "xp.chp.5.1.2",
      "title": "Градивни частици и дифузия",
      "summary": "В стъклена кутия с частици виждаш трите състояния и дифузията.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.2",
      "skills": [
        "nature.g5.particles",
        "nature.g5.diffusion"
      ]
    },
    {
      "id": "xp.chp.5.1.3",
      "title": "Температура, топлина, разширение",
      "summary": "С релси, топче и халка виждаш как телата се разширяват при нагряване.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.3",
      "skills": [
        "nature.g5.temperature",
        "nature.g5.expansion"
      ]
    },
    {
      "id": "xp.chp.5.1.4",
      "title": "Преходи между състоянията; топлопроводност и конвекция",
      "summary": "С опити виждаш как се пренася топлината и как веществата сменят състоянието си.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.4",
      "skills": [
        "nature.g5.state-changes",
        "nature.g5.heat-transfer"
      ]
    },
    {
      "id": "xp.chp.5.1.5",
      "title": "Светлина: лъчи, сянка, отражение",
      "summary": "В тъмна лаборатория с фенерче и огледало изследваш сянката и отражението.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.5",
      "skills": [
        "nature.g5.light-rays"
      ]
    },
    {
      "id": "xp.chp.5.1.6",
      "title": "Сезони, фази на Луната, затъмнения",
      "summary": "Местиш Земята и Луната около Слънцето и виждаш сезоните, фазите и затъмненията.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.6",
      "skills": [
        "nature.g5.seasons",
        "nature.g5.moon-phases"
      ]
    },
    {
      "id": "xp.chp.5.1.7",
      "title": "Слънчевата система и звездите",
      "summary": "Разглеждаш Слънчевата система, орбитите, космическите изследвания и звездите.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.1.7",
      "skills": [
        "nature.g5.gravity-orbits",
        "nature.g5.planets",
        "nature.g5.space-exploration",
        "nature.g5.stars"
      ]
    },
    {
      "id": "xp.chp.5.2.1",
      "title": "Вещества и смеси",
      "summary": "С модел с частици различаваш вещества от смеси.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.1",
      "skills": [
        "nature.g5.mixtures",
        "nature.g5.mixtures-use"
      ]
    },
    {
      "id": "xp.chp.5.2.2",
      "title": "Разделяне на смеси",
      "summary": "В химическа лаборатория разделяш смеси и избираш правилния метод.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.2",
      "skills": [
        "nature.g5.separation"
      ]
    },
    {
      "id": "xp.chp.5.2.3",
      "title": "Въздухът: състав и свойства",
      "summary": "Със свещи под стъкленици откриваш състава на въздуха и ролята на кислорода.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.3",
      "skills": [
        "nature.g5.air-composition",
        "nature.g5.oxygen-co2"
      ]
    },
    {
      "id": "xp.chp.5.2.4",
      "title": "Опазване чистотата на въздуха",
      "summary": "В макет на град откриваш откъде идва замърсяването на въздуха и как да го намалим.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.4",
      "skills": [
        "nature.g5.air-pollution"
      ]
    },
    {
      "id": "xp.chp.5.2.5",
      "title": "Водата и водните разтвори",
      "summary": "С везна, сол и чаши правиш разтвори и сравняваш разтворимостта.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.5",
      "skills": [
        "nature.g5.water-properties",
        "nature.g5.solutions",
        "nature.g5.solubility"
      ]
    },
    {
      "id": "xp.chp.5.2.6",
      "title": "Опазване чистотата на водата",
      "summary": "С филтър и макет на пречиствателна станция научаваш как се чисти водата.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.2.6",
      "skills": [
        "nature.g5.clean-water"
      ]
    },
    {
      "id": "xp.chp.5.3.1",
      "title": "Клетъчен строеж на организмите",
      "summary": "Нагласяш 3D микроскоп и разглеждаш частите на клетката.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.1",
      "skills": [
        "nature.g5.cell",
        "nature.g5.unicellular",
        "nature.g5.microscope"
      ]
    },
    {
      "id": "xp.chp.5.3.2",
      "title": "Хранене при растения и животни",
      "summary": "С растение в разрез и заек с прозрачно тяло сравняваш храненето им.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.2",
      "skills": [
        "nature.g5.nutrition",
        "nature.g5.digestion"
      ]
    },
    {
      "id": "xp.chp.5.3.3",
      "title": "Дишане",
      "summary": "С опит със семена и с животни във вода и на суша изследваш дишането.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.3",
      "skills": [
        "nature.g5.respiration"
      ]
    },
    {
      "id": "xp.chp.5.3.4",
      "title": "Отделяне",
      "summary": "С растение, есенно дърво и схема на бозайник научаваш как организмите отделят.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.4",
      "skills": [
        "nature.g5.excretion"
      ]
    },
    {
      "id": "xp.chp.5.3.5",
      "title": "Храносмилателна система на човека",
      "summary": "Следиш пътя на храната в тялото на Боби и подреждаш здравословно хранене.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.5",
      "skills": [
        "nature.g5.human-digestion"
      ]
    },
    {
      "id": "xp.chp.5.3.6",
      "title": "Дихателна система на човека",
      "summary": "Прозрачен модел с живо дишане и увеличена алвеола.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.6",
      "skills": [
        "nature.g5.human-breathing"
      ]
    },
    {
      "id": "xp.chp.5.3.7",
      "title": "Отделителна система на човека",
      "summary": "Разглеждаш бъбреците и пикочните пътища на Боби и как работят.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.7",
      "skills": [
        "nature.g5.human-excretion"
      ]
    },
    {
      "id": "xp.chp.5.3.8",
      "title": "Единство на природата; човекът – част от природата",
      "summary": "В долина с река, гора и село виждаш връзката между човека и природата.",
      "app": "chp",
      "grade": 5,
      "url": "../chp/#/s/5.3.8",
      "skills": [
        "nature.g5.living-nonliving",
        "nature.g5.human-nature"
      ]
    },
    {
      "id": "xp.chp.6.1.1",
      "title": "Движение и скорост",
      "summary": "На стадион мериш път и време, смяташ скорост и пресичаш безопасно.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.1",
      "skills": [
        "nature.g6.motion-types",
        "nature.g6.speed",
        "nature.g6.road-safety"
      ]
    },
    {
      "id": "xp.chp.6.1.2",
      "title": "Сили: тежест, триене, уравновесяване",
      "summary": "Теглиш количка с две сили и сравняваш триенето по различни пътища.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.2",
      "skills": [
        "nature.g6.force",
        "nature.g6.gravity",
        "nature.g6.friction"
      ]
    },
    {
      "id": "xp.chp.6.1.3",
      "title": "Лост и макара",
      "summary": "Уравновесяваш лост и вдигаш товари с макари.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.3",
      "skills": [
        "nature.g6.levers"
      ]
    },
    {
      "id": "xp.chp.6.1.4",
      "title": "Налягане",
      "summary": "С блок върху пясък и бутилка с отвори изследваш налягането.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.4",
      "skills": [
        "nature.g6.pressure",
        "nature.g6.fluid-pressure"
      ]
    },
    {
      "id": "xp.chp.6.1.5",
      "title": "Плътност; плаване и потъване",
      "summary": "Мериш маса и обем, смяташ плътност и предсказваш дали тялото ще плава.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.5",
      "skills": [
        "nature.g6.density",
        "nature.g6.floating"
      ]
    },
    {
      "id": "xp.chp.6.1.6",
      "title": "Електрични заряди и строеж на атома",
      "summary": "С балони и вълнен плат наелектризираш тела и разглеждаш модел на атом.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.6",
      "skills": [
        "nature.g6.charges",
        "nature.g6.atom"
      ]
    },
    {
      "id": "xp.chp.6.1.7",
      "title": "Електричен ток и електрически вериги",
      "summary": "Сглобяваш електрическа верига с батерия, ключ, лампа и моторче.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.7",
      "skills": [
        "nature.g6.circuits",
        "nature.g6.conductors",
        "nature.g6.current-effects"
      ]
    },
    {
      "id": "xp.chp.6.1.8",
      "title": "Магнити и електромагнит",
      "summary": "С магнити, стърготини, компас и електромагнит изследваш магнитното поле.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.1.8",
      "skills": [
        "nature.g6.magnets"
      ]
    },
    {
      "id": "xp.chp.6.2.1",
      "title": "Атоми, молекули, йони; химичен елемент",
      "summary": "В „конструктор“ строиш атоми и йони и разглеждаш модели на молекули.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.1",
      "skills": [
        "nature.g6.atoms-molecules-ions",
        "nature.g6.element"
      ]
    },
    {
      "id": "xp.chp.6.2.2",
      "title": "Прости и сложни вещества",
      "summary": "Нагряваш захар и подреждаш веществата на прости и сложни.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.2",
      "skills": [
        "nature.g6.simple-compound"
      ]
    },
    {
      "id": "xp.chp.6.2.3",
      "title": "Химични реакции и запазване на масата",
      "summary": "С везна и отворен и затворен съд проверяваш, че масата се запазва при реакция.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.3",
      "skills": [
        "nature.g6.reactions",
        "nature.g6.physical-chemical",
        "nature.g6.reaction-types"
      ]
    },
    {
      "id": "xp.chp.6.2.4",
      "title": "Кислород и водород",
      "summary": "Разлагаш вода и получаваш кислород и водород в лабораторията.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.4",
      "skills": [
        "nature.g6.oxygen",
        "nature.g6.hydrogen"
      ]
    },
    {
      "id": "xp.chp.6.2.5",
      "title": "Желязото и корозията",
      "summary": "С пирони в епруветки откриваш кога ръждясва желязото.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.5",
      "skills": [
        "nature.g6.iron"
      ]
    },
    {
      "id": "xp.chp.6.2.6",
      "title": "Горене и горива",
      "summary": "С горелка и лагерен огън откриваш какво е нужно за горенето и сравняваш горива.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.6",
      "skills": [
        "nature.g6.combustion",
        "nature.g6.reaction-speed-heat"
      ]
    },
    {
      "id": "xp.chp.6.2.7",
      "title": "Замърсители и екологични проблеми",
      "summary": "В долина с ТЕЦ и модел на Земята откриваш замърсителите и екологичните проблеми.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.2.7",
      "skills": [
        "nature.g6.environment"
      ]
    },
    {
      "id": "xp.chp.6.3.1",
      "title": "Движение на вещества в организмите",
      "summary": "С растение в разрез и цветна вода виждаш как веществата се движат в организма.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.1",
      "skills": [
        "nature.g6.transport"
      ]
    },
    {
      "id": "xp.chp.6.3.2",
      "title": "Дразнимост и движение",
      "summary": "Със слънчоглед, мимоза и схема на куче изследваш дразнимостта и движението.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.2",
      "skills": [
        "nature.g6.irritability-movement"
      ]
    },
    {
      "id": "xp.chp.6.3.3",
      "title": "Размножаване",
      "summary": "С цвят в разрез, пчела, грудка и ягода сравняваш половото и безполовото размножаване.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.3",
      "skills": [
        "nature.g6.reproduction"
      ]
    },
    {
      "id": "xp.chp.6.3.4",
      "title": "Растеж и развитие",
      "summary": "Следиш как растат и се развиват фасул, жаба, пеперуда и кокошка.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.4",
      "skills": [
        "nature.g6.growth-development"
      ]
    },
    {
      "id": "xp.chp.6.3.5",
      "title": "Кръвоносна система на човека; първа помощ при кръвоизлив",
      "summary": "Следиш пътя на кръвта в 3D сърце в разрез и научаваш първа помощ при кръвоизлив.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.5",
      "skills": [
        "nature.g6.circulation"
      ]
    },
    {
      "id": "xp.chp.6.3.6",
      "title": "Нервна и опорно-двигателна система на човека",
      "summary": "С прозрачния Боби разглеждаш нервите, скелета и мускулите.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.6",
      "skills": [
        "nature.g6.nervous-system",
        "nature.g6.musculoskeletal"
      ]
    },
    {
      "id": "xp.chp.6.3.7",
      "title": "Полова система и съзряване",
      "summary": "Със схеми в кабинета по биология научаваш за половата система и съзряването.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.7",
      "skills": [
        "nature.g6.human-development"
      ]
    },
    {
      "id": "xp.chp.6.3.8",
      "title": "Единство на природата; човекът – част от природата",
      "summary": "В долина с река и нива виждаш движението в природата и как човекът ѝ влияе.",
      "app": "chp",
      "grade": 6,
      "url": "../chp/#/s/6.3.8",
      "skills": [
        "nature.g6.human-nature",
        "nature.g6.motion-in-nature"
      ]
    },
    {
      "id": "xp.history.10.1.4",
      "title": "Създаване и укрепване на държавата",
      "summary": "Разходка в Плиска, първата столица на Дунавска България.",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.1.4",
      "skills": [
        "history.medieval.founding",
        "history.g6.krum-omurtag",
        "history.g6.slavs-protobulgars"
      ],
      "note": "В „История в 3D“ е в 10. клас, а в „Корен“ темата е в 6. клас."
    },
    {
      "id": "xp.history.10.1.9",
      "title": "Османското завоевание",
      "summary": "Карта с плъзгач на годината: етапите на османското завоевание.",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.1.9",
      "skills": [
        "history.g6.ottoman-conquest",
        "history.g8.ottoman-empire"
      ],
      "note": "В „История в 3D“ е в 10. клас, а в „Корен“ темата е в 6. и 8. клас."
    },
    {
      "id": "xp.history.10.2.6",
      "title": "Организираното освободително движение",
      "summary": "Стаята на историка: извори и карта на освободителното движение.",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.2.6",
      "skills": [
        "history.g7.rakovski",
        "history.revival.levski-botev"
      ],
      "note": "В „История в 3D“ е в 10. клас, а в „Корен“ темата е в 7. клас."
    },
    {
      "id": "xp.history.10.3.1",
      "title": "Сан Стефано и Берлин",
      "summary": "Сглобяваш картата на България след Сан Стефано и Берлин (1878 г.).",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.3.1",
      "skills": [
        "history.revival.liberation"
      ],
      "note": "В „История в 3D“ е в 10. клас, а в „Корен“ темата е в 7. клас."
    },
    {
      "id": "xp.history.10.3.6",
      "title": "Втората световна война",
      "summary": "Карта с плъзгач на годината: границите на България от 1878 до 1947 г.",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.3.6",
      "skills": [
        "history.g10.bulgaria-ww2",
        "history.g10.ww2"
      ]
    },
    {
      "id": "xp.history.10.3.9",
      "title": "Преход, НАТО и ЕС",
      "summary": "България след 1989 г.: преход, НАТО и Европейския съюз.",
      "app": "history",
      "grade": 10,
      "url": "../history/#/s/10.3.9",
      "skills": [
        "history.g10.transition",
        "history.g10.eu-nato"
      ]
    },
    {
      "id": "xp.history.3.1.1",
      "title": "Как узнаваме за миналото: материални и писмени източници",
      "summary": "На разкопка и в малък музей откриваш материални и писмени извори.",
      "app": "history",
      "grade": 3,
      "url": "../history/#/s/3.1.1",
      "skills": [
        "society.g4.sources",
        "history.time.sources"
      ],
      "note": "В „История в 3D“ е в 3. клас, а в „Корен“ темата е в 4. и 5. клас."
    },
    {
      "id": "xp.history.3.2.2",
      "title": "Владетелите и делата им: закони, покръстване, културен възход",
      "summary": "Жива карта и линия на времето: свързваш владетелите от VII–X век с делата им.",
      "app": "history",
      "grade": 3,
      "url": "../history/#/s/3.2.2",
      "skills": [
        "society.g4.founding",
        "society.g4.khans",
        "society.g4.christianity",
        "society.g4.simeon"
      ],
      "note": "В „История в 3D“ е в 3. клас, а в „Корен“ темата е в 4. клас."
    },
    {
      "id": "xp.history.3.3.3",
      "title": "Новобългарското училище и будителите",
      "summary": "Прекарваш ден в килийното и в новото училище и срещаш будителите.",
      "app": "history",
      "grade": 3,
      "url": "../history/#/s/3.3.3",
      "skills": [
        "society.g4.schools",
        "society.g4.paisii",
        "society.g4.revolutionaries"
      ],
      "note": "В „История в 3D“ е в 3. клас, а в „Корен“ темата е в 4. клас."
    },
    {
      "id": "xp.history.3.3.6",
      "title": "Паметниците пазят паметта",
      "summary": "С плъзгач на времето виждаш Пловдив през вековете и как пазим паметниците.",
      "app": "history",
      "grade": 3,
      "url": "../history/#/s/3.3.6",
      "skills": [
        "society.g4.culture",
        "society.g3.landmarks"
      ]
    },
    {
      "id": "xp.history.4.1.1",
      "title": "Търновската конституция: основният закон",
      "summary": "В Учредителното събрание в Търново (1879 г.) сглобяваш държавата върху основния закон.",
      "app": "history",
      "grade": 4,
      "url": "../history/#/s/4.1.1",
      "skills": [
        "society.g4.institutions",
        "history.g9.tarnovo-constitution"
      ]
    },
    {
      "id": "xp.history.4.2.5",
      "title": "Технологиите променят всекидневието",
      "summary": "Една и съща стая през 1900, 1960 и 2020 г.: как техниката променя всекидневието.",
      "app": "history",
      "grade": 4,
      "url": "../history/#/s/4.2.5",
      "skills": [
        "society.g3.inventions"
      ],
      "note": "В „История в 3D“ е в 4. клас, а в „Корен“ темата е в 3. клас."
    },
    {
      "id": "xp.history.4.3.5",
      "title": "София през епохите",
      "summary": "Разглеждаш пластовете на София и свързваш забележителностите с епохите.",
      "app": "history",
      "grade": 4,
      "url": "../history/#/s/4.3.5",
      "skills": [
        "society.g3.capital"
      ],
      "note": "В „История в 3D“ е в 4. клас, а в „Корен“ темата е в 3. клас."
    },
    {
      "id": "xp.history.5.1.4",
      "title": "Праисторията в българските земи (Бачо Киро, Караново, Варненски некропол)",
      "summary": "В музейна зала и на разкопка на селищна могила разглеждаш праисторията по нашите земи.",
      "app": "history",
      "grade": 5,
      "url": "../history/#/s/5.1.4",
      "skills": [
        "history.g5.prehistory",
        "art.g5.prehistoric"
      ]
    },
    {
      "id": "xp.history.5.2.2",
      "title": "Спарта и Атина",
      "summary": "Разхождаш се във възстановени Атина и Спарта.",
      "app": "history",
      "grade": 5,
      "url": "../history/#/s/5.2.2",
      "skills": [
        "history.g5.athens-sparta",
        "history.ancient.greece"
      ]
    },
    {
      "id": "xp.history.5.2.6",
      "title": "Одриското царство",
      "summary": "Разходка в тракийския град Севтополис.",
      "app": "history",
      "grade": 5,
      "url": "../history/#/s/5.2.6",
      "skills": [
        "history.g5.odrysian",
        "history.ancient.thracians"
      ]
    },
    {
      "id": "xp.history.5.3.3",
      "title": "Римското строителство и паметниците в българските земи",
      "summary": "Римски град с театър, амфитеатър, терми, акведукт и вила.",
      "app": "history",
      "grade": 5,
      "url": "../history/#/s/5.3.3",
      "skills": [
        "history.g5.roman-empire",
        "history.ancient.rome",
        "art.g5.greece-rome"
      ]
    },
    {
      "id": "xp.history.6.1.2",
      "title": "Великото преселение на народите",
      "summary": "Жива карта на Европа с плъзгач на годината (IV–VII в.).",
      "app": "history",
      "grade": 6,
      "url": "../history/#/s/6.1.2",
      "skills": [
        "history.g6.slavs-protobulgars",
        "history.g6.middle-ages"
      ]
    },
    {
      "id": "xp.history.6.2.4",
      "title": "Средновековният град",
      "summary": "Разходка в Търновград, столицата на Второто българско царство.",
      "app": "history",
      "grade": 6,
      "url": "../history/#/s/6.2.4",
      "skills": [
        "history.g6.towns",
        "history.medieval.second-kingdom"
      ],
      "vrUrl": "../history/vr.html?exp=tarnovgrad",
      "note": "Версията за Google Cardboard е само разходка, без задачите с точки."
    },
    {
      "id": "xp.history.6.2.8",
      "title": "Школи и университети през Средновековието",
      "summary": "Музей на открито: университет, Търновската книжовна школа и учебно средище извън Европа.",
      "app": "history",
      "grade": 6,
      "url": "../history/#/s/6.2.8",
      "skills": [
        "history.g6.towns",
        "history.g6.tarnovo-culture"
      ],
      "vrUrl": "../history/vr.html?exp=shkoli",
      "note": "Средищата извън Европа не са в програмата на МОН и в преживяването носят знак „⚠“. Версията за Google Cardboard е само разходка, без задачите с точки."
    },
    {
      "id": "xp.history.6.2.7",
      "title": "Османското завоевание",
      "summary": "Карта с плъзгач на годината: как османците завладяват Балканите.",
      "app": "history",
      "grade": 6,
      "url": "../history/#/s/6.2.7",
      "skills": [
        "history.g6.ottoman-conquest"
      ]
    },
    {
      "id": "xp.history.6.3.5",
      "title": "Манастирите и православието",
      "summary": "Разходка в Рилския манастир през XV–XVII в.",
      "app": "history",
      "grade": 6,
      "url": "../history/#/s/6.3.5",
      "skills": [
        "history.g7.monasteries"
      ],
      "note": "В „История в 3D“ е в 6. клас, а в „Корен“ темата е в 7. клас."
    },
    {
      "id": "xp.history.7.1.2",
      "title": "Новото училище и читалището",
      "summary": "Разходка във възрожденска Копривщица: новото училище и читалището.",
      "app": "history",
      "grade": 7,
      "url": "../history/#/s/7.1.2",
      "skills": [
        "history.revival.education"
      ]
    },
    {
      "id": "xp.history.7.1.4",
      "title": "Раковски, Левски, Каравелов, Ботев",
      "summary": "Жива карта на мрежата от комитети на Левски.",
      "app": "history",
      "grade": 7,
      "url": "../history/#/s/7.1.4",
      "skills": [
        "history.g7.rakovski",
        "history.revival.levski-botev"
      ]
    },
    {
      "id": "xp.history.7.2.1",
      "title": "Берлинският конгрес и националният въпрос",
      "summary": "Сглобяваш картата на България след Сан Стефано и Берлин (1878 г.).",
      "app": "history",
      "grade": 7,
      "url": "../history/#/s/7.2.1",
      "skills": [
        "history.revival.liberation"
      ]
    },
    {
      "id": "xp.history.7.2.6",
      "title": "Войните 1912–1918 и националната катастрофа",
      "summary": "Карта с плъзгач на годината: границите на България от 1878 до 1940 г.",
      "app": "history",
      "grade": 7,
      "url": "../history/#/s/7.2.6",
      "skills": [
        "history.g9.balkan-wars",
        "history.g9.ww1"
      ],
      "note": "В „История в 3D“ е в 7. клас, а в „Корен“ темата е в 9. клас."
    },
    {
      "id": "xp.history.7.3.4",
      "title": "Конституцията: права и отговорности",
      "summary": "София днес: сградите на трите власти и правата на гражданите.",
      "app": "history",
      "grade": 7,
      "url": "../history/#/s/7.3.4",
      "skills": [
        "history.g7.citizens"
      ]
    },
    {
      "id": "xp.history.8.1.2",
      "title": "Великите географски открития",
      "summary": "Пристанище от XV в., каравела и голям глобус: пътищата на откривателите.",
      "app": "history",
      "grade": 8,
      "url": "../history/#/s/8.1.2",
      "skills": [
        "history.g7.discoveries",
        "geography.g5.discoveries"
      ],
      "note": "В „История в 3D“ е в 8. клас, а в „Корен“ темата е в 5. и 7. клас."
    },
    {
      "id": "xp.history.8-3-a",
      "title": "Нациите, машините и новият свят на XIX век",
      "summary": "Статия по стъпки с проста 3D сцена: новите държави и Втората индустриална революция – електричество, телефон, автомобил, големи заводи.",
      "app": "history",
      "grade": 8,
      "url": "../history/#/a/8-3-a",
      "skills": [
        "history.g9.industrial-society"
      ],
      "note": "Статия на раздела. В „История в 3D“ е в 8. клас, а в „Корен“ темата е в 9. клас."
    },
    {
      "id": "xp.history.8.2.5",
      "title": "Първата индустриална революция",
      "summary": "Английски фабричен град около 1830 г.",
      "app": "history",
      "grade": 8,
      "url": "../history/#/s/8.2.5",
      "skills": [
        "history.g7.industrial",
        "history.g9.industrial-society"
      ],
      "note": "В „История в 3D“ е в 8. клас, а в „Корен“ темата е в 7. и 9. клас."
    },
    {
      "id": "xp.history.8.3.2",
      "title": "Консерватизъм, либерализъм, социализъм",
      "summary": "Индустриален град около 1848 г.: какво предлагат различните политически идеи.",
      "app": "history",
      "grade": 8,
      "url": "../history/#/s/8.3.2",
      "skills": [
        "history.g9.ideologies"
      ],
      "note": "В „История в 3D“ е в 8. клас, а в „Корен“ темата е в 9. клас."
    },
    {
      "id": "xp.history.9.1.1",
      "title": "Блоковете и Първата световна война",
      "summary": "Жива карта на Европа през 1914 г. и след войната.",
      "app": "history",
      "grade": 9,
      "url": "../history/#/s/9.1.1",
      "skills": [
        "history.g9.ww1"
      ]
    },
    {
      "id": "xp.history.9.1.2",
      "title": "Версайската система",
      "summary": "Карта с плъзгач на годината: границите след Първата световна война.",
      "app": "history",
      "grade": 9,
      "url": "../history/#/s/9.1.2",
      "skills": [
        "history.g10.peace-1919",
        "history.g9.ww1"
      ]
    },
    {
      "id": "xp.history.9.2.4",
      "title": "България във войната и спасяването на евреите",
      "summary": "София и Кюстендил, март 1943 г.: спасяването на българските евреи.",
      "app": "history",
      "grade": 9,
      "url": "../history/#/s/9.2.4",
      "skills": [
        "history.g10.bulgaria-ww2"
      ],
      "note": "В „История в 3D“ е в 9. клас, а в „Корен“ темата е в 10. клас."
    },
    {
      "id": "xp.history.9.3.2",
      "title": "Студената война",
      "summary": "Берлинската стена при КПП „Чарли“ и жива карта на разделена Европа.",
      "app": "history",
      "grade": 9,
      "url": "../history/#/s/9.3.2",
      "skills": [
        "history.g10.cold-war"
      ],
      "note": "В „История в 3D“ е в 9. клас, а в „Корен“ темата е в 10. клас."
    }
  ];

  (function () {
    if (!window.KOREN || !KOREN.registerExperiences) return;
    KOREN.registerExperiences(LIST);
  })();

  if (window.KOREN && KOREN.registerBranch) {
    KOREN.registerBranch({
      id: "exp",
      kind: "experience",
      title: "Преживявания",
      summary: "Умения с готово 3D преживяване: разглеждаш, правиш опит, прилагаш и предсказваш.",
      icon: "🥽",
      skills: [
    "nature.g3.bodies-substances",
    "nature.g3.materials",
    "nature.g3.states",
    "nature.g3.air-water",
    "nature.g3.clean-water-air",
    "nature.g3.living-nonliving",
    "nature.g3.organism-groups",
    "nature.g3.animal-movement",
    "nature.g3.plant-needs",
    "nature.g3.food-chains",
    "nature.g3.animal-food",
    "nature.g3.habitats",
    "nature.g3.protect-nature",
    "nature.g3.body-organs",
    "nature.g3.skeleton-muscles",
    "nature.g3.hygiene",
    "nature.g3.healthy-food",
    "nature.g4.water-cycle",
    "nature.g4.water-states",
    "nature.g4.substance-properties",
    "nature.g4.soil",
    "nature.g4.thermometer",
    "nature.g4.pollution",
    "nature.g4.earth-moon",
    "nature.g4.solar-system",
    "nature.g4.motion-types",
    "nature.g4.sound",
    "nature.g4.light",
    "nature.g4.forces",
    "nature.g4.energy",
    "nature.g4.plant-life",
    "nature.g4.energy-living",
    "nature.g4.animal-life",
    "nature.g4.vertebrates",
    "nature.g4.communities",
    "nature.g4.nature-balance",
    "nature.g4.digestion-breathing",
    "nature.g4.growing-up",
    "nature.g4.nutrients",
    "nature.g4.diseases",
    "nature.g4.harmful-habits",
    "nature.g5.volume-mass",
    "nature.g5.particles",
    "nature.g5.diffusion",
    "nature.g5.temperature",
    "nature.g5.expansion",
    "nature.g5.state-changes",
    "nature.g5.heat-transfer",
    "nature.g5.light-rays",
    "nature.g5.seasons",
    "nature.g5.moon-phases",
    "nature.g5.gravity-orbits",
    "nature.g5.planets",
    "nature.g5.space-exploration",
    "nature.g5.stars",
    "nature.g5.mixtures",
    "nature.g5.mixtures-use",
    "nature.g5.separation",
    "nature.g5.air-composition",
    "nature.g5.oxygen-co2",
    "nature.g5.air-pollution",
    "nature.g5.water-properties",
    "nature.g5.solutions",
    "nature.g5.solubility",
    "nature.g5.clean-water",
    "nature.g5.cell",
    "nature.g5.unicellular",
    "nature.g5.microscope",
    "nature.g5.nutrition",
    "nature.g5.digestion",
    "nature.g5.respiration",
    "nature.g5.excretion",
    "nature.g5.human-digestion",
    "nature.g5.human-breathing",
    "nature.g5.human-excretion",
    "nature.g5.living-nonliving",
    "nature.g5.human-nature",
    "nature.g6.motion-types",
    "nature.g6.speed",
    "nature.g6.road-safety",
    "nature.g6.force",
    "nature.g6.gravity",
    "nature.g6.friction",
    "nature.g6.levers",
    "nature.g6.pressure",
    "nature.g6.fluid-pressure",
    "nature.g6.density",
    "nature.g6.floating",
    "nature.g6.charges",
    "nature.g6.atom",
    "nature.g6.circuits",
    "nature.g6.conductors",
    "nature.g6.current-effects",
    "nature.g6.magnets",
    "nature.g6.atoms-molecules-ions",
    "nature.g6.element",
    "nature.g6.simple-compound",
    "nature.g6.reactions",
    "nature.g6.physical-chemical",
    "nature.g6.reaction-types",
    "nature.g6.oxygen",
    "nature.g6.hydrogen",
    "nature.g6.iron",
    "nature.g6.combustion",
    "nature.g6.reaction-speed-heat",
    "nature.g6.environment",
    "nature.g6.transport",
    "nature.g6.irritability-movement",
    "nature.g6.reproduction",
    "nature.g6.growth-development",
    "nature.g6.circulation",
    "nature.g6.nervous-system",
    "nature.g6.musculoskeletal",
    "nature.g6.human-development",
    "nature.g6.human-nature",
    "nature.g6.motion-in-nature",
    "history.medieval.founding",
    "history.g6.krum-omurtag",
    "history.g6.slavs-protobulgars",
    "history.g6.ottoman-conquest",
    "history.g8.ottoman-empire",
    "history.g7.rakovski",
    "history.revival.levski-botev",
    "history.revival.liberation",
    "history.g10.bulgaria-ww2",
    "history.g10.ww2",
    "history.g10.transition",
    "history.g10.eu-nato",
    "society.g4.sources",
    "history.time.sources",
    "society.g4.founding",
    "society.g4.khans",
    "society.g4.christianity",
    "society.g4.simeon",
    "society.g4.schools",
    "society.g4.paisii",
    "society.g4.revolutionaries",
    "society.g4.culture",
    "society.g3.landmarks",
    "society.g4.institutions",
    "history.g9.tarnovo-constitution",
    "society.g3.inventions",
    "society.g3.capital",
    "history.g5.prehistory",
    "art.g5.prehistoric",
    "history.g5.athens-sparta",
    "history.ancient.greece",
    "history.g5.odrysian",
    "history.ancient.thracians",
    "history.g5.roman-empire",
    "history.ancient.rome",
    "art.g5.greece-rome",
    "history.g6.middle-ages",
    "history.g6.towns",
    "history.medieval.second-kingdom",
    "history.g6.tarnovo-culture",
    "history.g7.monasteries",
    "history.revival.education",
    "history.g9.balkan-wars",
    "history.g9.ww1",
    "history.g7.citizens",
    "history.g7.discoveries",
    "geography.g5.discoveries",
    "history.g7.industrial",
    "history.g9.industrial-society",
    "history.g9.ideologies",
    "history.g10.peace-1919",
    "history.g10.cold-war"
  ],
      order: 10
    });
    KOREN.registerBranch({
      id: "exp.chp",
      kind: "experience",
      parent: "exp",
      title: "Човекът и природата в 3D",
      summary: "3D опити и разходки по „Човекът и природата“ за 3.–6. клас.",
      icon: "🔬",
      skills: [
    "nature.g3.bodies-substances",
    "nature.g3.materials",
    "nature.g3.states",
    "nature.g3.air-water",
    "nature.g3.clean-water-air",
    "nature.g3.living-nonliving",
    "nature.g3.organism-groups",
    "nature.g3.animal-movement",
    "nature.g3.plant-needs",
    "nature.g3.food-chains",
    "nature.g3.animal-food",
    "nature.g3.habitats",
    "nature.g3.protect-nature",
    "nature.g3.body-organs",
    "nature.g3.skeleton-muscles",
    "nature.g3.hygiene",
    "nature.g3.healthy-food",
    "nature.g4.water-cycle",
    "nature.g4.water-states",
    "nature.g4.substance-properties",
    "nature.g4.soil",
    "nature.g4.thermometer",
    "nature.g4.pollution",
    "nature.g4.earth-moon",
    "nature.g4.solar-system",
    "nature.g4.motion-types",
    "nature.g4.sound",
    "nature.g4.light",
    "nature.g4.forces",
    "nature.g4.energy",
    "nature.g4.plant-life",
    "nature.g4.energy-living",
    "nature.g4.animal-life",
    "nature.g4.vertebrates",
    "nature.g4.communities",
    "nature.g4.nature-balance",
    "nature.g4.digestion-breathing",
    "nature.g4.growing-up",
    "nature.g4.nutrients",
    "nature.g4.diseases",
    "nature.g4.harmful-habits",
    "nature.g5.volume-mass",
    "nature.g5.particles",
    "nature.g5.diffusion",
    "nature.g5.temperature",
    "nature.g5.expansion",
    "nature.g5.state-changes",
    "nature.g5.heat-transfer",
    "nature.g5.light-rays",
    "nature.g5.seasons",
    "nature.g5.moon-phases",
    "nature.g5.gravity-orbits",
    "nature.g5.planets",
    "nature.g5.space-exploration",
    "nature.g5.stars",
    "nature.g5.mixtures",
    "nature.g5.mixtures-use",
    "nature.g5.separation",
    "nature.g5.air-composition",
    "nature.g5.oxygen-co2",
    "nature.g5.air-pollution",
    "nature.g5.water-properties",
    "nature.g5.solutions",
    "nature.g5.solubility",
    "nature.g5.clean-water",
    "nature.g5.cell",
    "nature.g5.unicellular",
    "nature.g5.microscope",
    "nature.g5.nutrition",
    "nature.g5.digestion",
    "nature.g5.respiration",
    "nature.g5.excretion",
    "nature.g5.human-digestion",
    "nature.g5.human-breathing",
    "nature.g5.human-excretion",
    "nature.g5.living-nonliving",
    "nature.g5.human-nature",
    "nature.g6.motion-types",
    "nature.g6.speed",
    "nature.g6.road-safety",
    "nature.g6.force",
    "nature.g6.gravity",
    "nature.g6.friction",
    "nature.g6.levers",
    "nature.g6.pressure",
    "nature.g6.fluid-pressure",
    "nature.g6.density",
    "nature.g6.floating",
    "nature.g6.charges",
    "nature.g6.atom",
    "nature.g6.circuits",
    "nature.g6.conductors",
    "nature.g6.current-effects",
    "nature.g6.magnets",
    "nature.g6.atoms-molecules-ions",
    "nature.g6.element",
    "nature.g6.simple-compound",
    "nature.g6.reactions",
    "nature.g6.physical-chemical",
    "nature.g6.reaction-types",
    "nature.g6.oxygen",
    "nature.g6.hydrogen",
    "nature.g6.iron",
    "nature.g6.combustion",
    "nature.g6.reaction-speed-heat",
    "nature.g6.environment",
    "nature.g6.transport",
    "nature.g6.irritability-movement",
    "nature.g6.reproduction",
    "nature.g6.growth-development",
    "nature.g6.circulation",
    "nature.g6.nervous-system",
    "nature.g6.musculoskeletal",
    "nature.g6.human-development",
    "nature.g6.human-nature",
    "nature.g6.motion-in-nature"
  ],
      order: 11
    });
    KOREN.registerBranch({
      id: "exp.history",
      kind: "experience",
      parent: "exp",
      title: "История в 3D",
      summary: "3D разходки и живи карти по история за 3.–10. клас.",
      icon: "🏛️",
      skills: [
    "history.medieval.founding",
    "history.g6.krum-omurtag",
    "history.g6.slavs-protobulgars",
    "history.g6.ottoman-conquest",
    "history.g8.ottoman-empire",
    "history.g7.rakovski",
    "history.revival.levski-botev",
    "history.revival.liberation",
    "history.g10.bulgaria-ww2",
    "history.g10.ww2",
    "history.g10.transition",
    "history.g10.eu-nato",
    "society.g4.sources",
    "history.time.sources",
    "society.g4.founding",
    "society.g4.khans",
    "society.g4.christianity",
    "society.g4.simeon",
    "society.g4.schools",
    "society.g4.paisii",
    "society.g4.revolutionaries",
    "society.g4.culture",
    "society.g3.landmarks",
    "society.g4.institutions",
    "history.g9.tarnovo-constitution",
    "society.g3.inventions",
    "society.g3.capital",
    "history.g5.prehistory",
    "art.g5.prehistoric",
    "history.g5.athens-sparta",
    "history.ancient.greece",
    "history.g5.odrysian",
    "history.ancient.thracians",
    "history.g5.roman-empire",
    "history.ancient.rome",
    "art.g5.greece-rome",
    "history.g6.middle-ages",
    "history.g6.towns",
    "history.medieval.second-kingdom",
    "history.g6.tarnovo-culture",
    "history.g7.monasteries",
    "history.revival.education",
    "history.g9.balkan-wars",
    "history.g9.ww1",
    "history.g7.citizens",
    "history.g7.discoveries",
    "geography.g5.discoveries",
    "history.g7.industrial",
    "history.g9.industrial-society",
    "history.g9.ideologies",
    "history.g10.peace-1919",
    "history.g10.cold-war"
  ],
      order: 12
    });
  }
})();
