/* Корен — картинки и схеми в уроците: природни науки (Човекът и природата, физика, химия, биология).
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js */
KOREN.registerFigures([
  {
    id: "circuit-simple",
    skills: [{ id: "physics.electricity.circuit", after: 1 }, "nature.g6.circuits"],
    title: "Проста електрична верига",
    alt: "Схема на проста електрична верига: батерия, ключ и лампа, свързани в затворен кръг с проводници.",
    caption: "Проста верига: батерия, ключ и лампа. Токът тече само при затворен ключ.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230">' +
      // проводници (затворен правоъгълник с прекъсвания за елементите)
      '<path class="ln" d="M60 60 H147 M213 60 H300 V95 M300 155 V190 M60 190 V60"/>' +
      // батерия отляво на долната страна: дълга (+) и къса (−) плочка
      '<path class="ln" d="M60 190 H172 M188 190 H300"/>' +
      '<path class="ln w3" d="M172 172 V208"/>' +
      '<path class="ln w5" d="M188 180 V200"/>' +
      '<text class="t t-s t-m" x="172" y="166">+</text><text class="t t-s t-m" x="188" y="166">−</text>' +
      '<text class="t t-s t-m" x="180" y="226">батерия</text>' +
      // ключ горе: отворен
      '<circle class="ln f-white" cx="150" cy="60" r="3"/><circle class="ln f-white" cx="210" cy="60" r="3"/>' +
      '<path class="ln" d="M150 60 L202 38"/>' +
      '<text class="t t-s t-m" x="180" y="30">ключ</text>' +
      // лампа вдясно: кръг с кръст
      '<circle class="ln f-white" cx="300" cy="125" r="30"/>' +
      '<path class="ln" d="M279 104 L321 146 M321 104 L279 146"/>' +
      '<text class="t t-s t-e" x="262" y="129">лампа</text>' +
      '</svg>'
  }
]);
