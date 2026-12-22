/* Корен — картинки и схеми в уроците: природни науки (Човекът и природата, физика, химия, биология).
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js */
(function () {
  // Стрелка за <defs>: id и клас на пълнежа (f-navy, f-sky, f-acc, f-grn …).
  function arrow(id, cls) {
    return '<marker id="' + id + '" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse">' +
      (/^ln/.test(cls || "") ? '<path class="' + cls + '" d="M1 1.5 L9 5 L1 8.5"/>' : '<path class="' + (cls || "f-navy") + '" d="M0 1 L10 5 L0 9 Z"/>') + "</marker>";
  }
  // Текст: x, y, съдържание, допълнителни класове (по подразбиране – малък текст в средата).
  function tx(x, y, s, cls) { return '<text class="t ' + (cls == null ? "t-s t-m" : cls) + '" x="' + x + '" y="' + y + '">' + s + "</text>"; }
  // Синусоида като polyline: начало x0, ос y0, амплитуда A, дължина на вълната L, брой вълни n.
  function sine(x0, y0, A, L, n) {
    var p = [];
    for (var i = 0; i <= 48 * n; i++) { var x = x0 + L * i / 48; p.push(x.toFixed(1) + "," + (y0 - A * Math.sin(2 * Math.PI * i / 48)).toFixed(1)); }
    return p.join(" ");
  }
  // Атом с електронни слоеве: център, радиуси на слоевете, брой електрони по слоеве, кой електрон да е оранжев ([слой, номер]).
  function shells(cx, cy, radii, counts, mark, sym) {
    var s = "";
    radii.forEach(function (r) { s += '<circle class="ln-thin" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'; });
    s += '<circle class="ln f-acc-soft" cx="' + cx + '" cy="' + cy + '" r="10"/>' + tx(cx, cy + 4, sym, "t-s t-m t-b");
    counts.forEach(function (n, k) {
      var r = radii[k], slots = k === 0 ? 2 : 8;
      for (var i = 0; i < n; i++) {
        var a = -Math.PI / 2 + 2 * Math.PI * i / slots + (k === 0 ? 0 : Math.PI / 8);
        var hot = mark && mark[0] === k && mark[1] === i;
        s += '<circle class="' + (hot ? "f-acc" : "f-sky") + '" cx="' + (cx + r * Math.cos(a)).toFixed(1) + '" cy="' + (cy + r * Math.sin(a)).toFixed(1) + '" r="' + (hot ? 5 : 4) + '"/>';
      }
    });
    return s;
  }
  // Хромозома във формата на X (две хроматиди): център, клас на линията.
  function chrom(x, y, cls) { return '<path class="' + cls + ' w4" d="M' + (x - 6) + " " + (y - 11) + " L" + (x + 6) + " " + (y + 11) + " M" + (x + 6) + " " + (y - 11) + " L" + (x - 6) + " " + (y + 11) + '"/>'; }
  // Луна: x, y, r и коя част е осветена: "none", "full", "left", "right".
  function moon(x, y, r, lit) {
    var s = '<circle class="ln ' + (lit === "full" ? "f-acc-soft" : "f-navy") + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>';
    if (lit === "left") s += '<path class="f-acc-soft" d="M' + x + " " + (y - r + 1) + " A" + (r - 1) + " " + (r - 1) + " 0 0 0 " + x + " " + (y + r - 1) + ' Z"/>';
    if (lit === "right") s += '<path class="f-acc-soft" d="M' + x + " " + (y - r + 1) + " A" + (r - 1) + " " + (r - 1) + " 0 0 1 " + x + " " + (y + r - 1) + ' Z"/>';
    return s;
  }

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
  },

  /* ---------- Клетки ---------- */
  {
    id: "sci-cell-plant",
    skills: [{ id: "nature.g5.cell", after: 2 }, { id: "biology.cells.plant-animal", after: 1 }, { id: "biology.cells.organelles", after: 1 }],
    title: "Растителна клетка",
    alt: "Схема на растителна клетка. Отвън е дебелата клетъчна стена, а точно под нея е тънката клетъчна мембрана. Вътре е цитоплазмата. В средата има една голяма вакуола с клетъчен сок. Ядрото е изместено встрани, до стената. В цитоплазмата има зелени хлоропласти и митохондрии. Клетката има постоянна, почти правоъгълна форма.",
    caption: "Растителна клетка: има клетъчна стена, хлоропласти и голяма вакуола.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 250">' +
      '<rect class="ln-grn w5 f-white" x="20" y="20" width="185" height="210" rx="8"/>' +
      '<rect class="ln f-grn-soft" x="29" y="29" width="167" height="192" rx="5"/>' +
      '<rect class="ln-sky f-sky-soft" x="52" y="92" width="118" height="108" rx="24"/>' +
      tx(111, 151, "вакуола") +
      '<circle class="ln f-acc-soft" cx="160" cy="60" r="19"/><circle class="f-navy" cx="164" cy="57" r="5"/>' +
      '<ellipse class="f-grn" cx="58" cy="52" rx="13" ry="7"/><ellipse class="f-grn" cx="104" cy="50" rx="13" ry="7"/>' +
      '<ellipse class="f-grn" cx="40" cy="130" rx="6" ry="13"/><ellipse class="f-grn" cx="184" cy="120" rx="6" ry="13"/>' +
      '<ellipse class="f-grn" cx="90" cy="211" rx="13" ry="6"/>' +
      '<ellipse class="ln-acc w1 f-acc-soft" cx="184" cy="178" rx="5" ry="11"/><ellipse class="ln-acc w1 f-acc-soft" cx="140" cy="211" rx="11" ry="5"/>' +
      // надписи и водещи линии
      '<path class="ln-thin" d="M226 30 H205 M226 62 H179 M226 94 H196 M226 120 H190 M226 150 H185 M226 178 H190"/>' +
      tx(230, 35, "клетъчна стена", "t t-s") +
      tx(230, 67, "ядро", "t t-s") +
      tx(230, 99, "мембрана", "t t-s") +
      tx(230, 125, "хлоропласт", "t t-s t-grn") +
      tx(230, 155, "цитоплазма", "t t-s") +
      tx(230, 183, "митохондрия", "t t-s") +
      '</svg>'
  },
  {
    id: "sci-cell-animal",
    skills: [{ id: "nature.g5.cell", after: 1 }, { id: "biology.cells.cell", after: 1 }, { id: "biology.cells.plant-animal", after: 1 }],
    title: "Животинска клетка",
    alt: "Схема на животинска клетка. Тя е заоблена и няма клетъчна стена. Отвън е тънката клетъчна мембрана. Вътре е цитоплазмата. В средата е кръглото ядро. В цитоплазмата има митохондрии и много малки зрънца – рибозоми. Няма хлоропласти и голяма вакуола.",
    caption: "Животинска клетка: мембрана, цитоплазма и ядро; няма клетъчна стена.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">' +
      '<path class="ln f-acc-soft" d="M30 110 C28 55 80 22 125 25 C175 28 205 60 200 110 C196 160 165 198 112 195 C60 192 32 160 30 110 Z"/>' +
      '<circle class="ln f-sky-soft" cx="112" cy="108" r="30"/><circle class="f-navy" cx="118" cy="103" r="7"/>' +
      '<ellipse class="ln-acc w1 f-white" cx="62" cy="80" rx="13" ry="6"/><ellipse class="ln-acc w1 f-white" cx="172" cy="140" rx="13" ry="6"/>' +
      '<ellipse class="ln-acc w1 f-white" cx="72" cy="160" rx="6" ry="13"/>' +
      '<circle class="f-navy" cx="150" cy="60" r="2.5"/><circle class="f-navy" cx="160" cy="70" r="2.5"/><circle class="f-navy" cx="145" cy="75" r="2.5"/>' +
      '<circle class="f-navy" cx="60" cy="120" r="2.5"/><circle class="f-navy" cx="110" cy="165" r="2.5"/><circle class="f-navy" cx="125" cy="172" r="2.5"/>' +
      '<path class="ln-thin" d="M222 40 H175 M222 70 H162 M222 108 H142 M222 140 H185 M222 175 H150"/>' +
      tx(226, 45, "мембрана", "t t-s") +
      tx(226, 75, "рибозоми", "t t-s") +
      tx(226, 113, "ядро", "t t-s") +
      tx(226, 145, "митохондрия", "t t-s") +
      tx(226, 180, "цитоплазма", "t t-s") +
      '</svg>'
  },

  /* ---------- Агрегатни състояния ---------- */
  {
    id: "sci-states",
    skills: [{ id: "nature.g5.state-changes", after: 0 }, { id: "physics.heat.phase", after: 0 }],
    title: "Твърдо, течно и газообразно състояние",
    alt: "Три кутии с частици. В твърдото вещество частиците са плътно една до друга и подредени в редове. В течното са близо, но без ред. В газа са малко и далеч една от друга. Стрелки надясно, при нагряване: от твърдо към течно – топене, от течно към газ – изпарение. Стрелки наляво, при охлаждане: от газ към течно – кондензация, от течно към твърдо – втвърдяване.",
    caption: "При нагряване: топене и изпарение. При охлаждане: кондензация и втвърдяване.",
    svg: (function () {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270"><defs>' + arrow("a", "f-acc") + arrow("b", "f-sky") + "</defs>";
      s += tx(180, 22, "нагряване", "t t-s t-m t-acc") + '<path class="ln-acc w1" marker-end="url(#a)" d="M60 30 H300"/>';
      [15, 140, 265].forEach(function (x) { s += '<rect class="ln f-white" x="' + x + '" y="95" width="80" height="80" rx="6"/>'; });
      s += tx(55, 80, "твърдо", "t t-m t-b") + tx(180, 80, "течно", "t t-m t-b") + tx(305, 80, "газообразно", "t t-s t-m t-b");
      for (var r = 0; r < 4; r++) for (var c = 0; c < 4; c++) s += '<circle class="f-sky" cx="' + (31 + 16 * c) + '" cy="' + (111 + 16 * r) + '" r="7"/>';
      [[155, 158], [170, 160], [186, 157], [202, 160], [161, 143], [177, 144], [194, 142], [208, 145], [168, 128], [186, 129], [201, 127], [156, 128]]
        .forEach(function (p) { s += '<circle class="f-sky" cx="' + p[0] + '" cy="' + p[1] + '" r="7"/>'; });
      [[282, 112], [328, 122], [300, 145], [278, 162], [330, 160]].forEach(function (p) { s += '<circle class="f-sky" cx="' + p[0] + '" cy="' + p[1] + '" r="7"/>'; });
      s += '<path class="ln-acc w1" marker-end="url(#a)" d="M99 122 H136 M224 122 H261"/>';
      s += '<path class="ln-sky w1" marker-end="url(#b)" d="M136 150 H99 M261 150 H224"/>';
      s += tx(117, 200, "топене", "t t-s t-m t-acc") + tx(242, 200, "изпарение", "t t-s t-m t-acc");
      s += tx(117, 220, "втвърдяване", "t t-s t-m t-sky") + tx(242, 220, "кондензация", "t t-s t-m t-sky");
      s += '<path class="ln-sky w1" marker-end="url(#b)" d="M300 244 H60"/>' + tx(180, 262, "охлаждане", "t t-s t-m t-sky");
      return s + "</svg>";
    })()
  },

  /* ---------- Кръговрат на водата ---------- */
  {
    id: "sci-water-cycle",
    skills: [{ id: "nature.g4.water-cycle", after: 0 }],
    title: "Кръговрат на водата",
    alt: "Схема на кръговрата на водата. Горе вляво е Слънцето. То затопля морето долу вляво и водата се изпарява – стрелки нагоре. Водните пари се издигат, изстиват и образуват облак горе вдясно. От облака падат валежи върху планината. По склона водата се стича обратно към морето.",
    caption: "Слънцето затопля водата, тя се изпарява, образува облаци, вали и се връща в морето.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270"><defs>' + arrow("a", "f-sky") + arrow("b", "f-navy") + "</defs>" +
      '<circle class="f-acc" cx="40" cy="40" r="22"/>' + tx(40, 82, "Слънце") +
      '<path class="ln f-grn-soft" d="M170 270 L215 200 L290 110 L330 150 L360 135 V270 Z"/>' +
      '<path class="f-sky" d="M0 215 Q20 208 40 215 T80 215 T120 215 T160 215 T200 215 L185 270 H0 Z"/>' +
      tx(70, 250, "море", "t t-s t-m t-b") +
      '<path class="ln-sky ln-dash" marker-end="url(#a)" d="M70 200 V128"/><path class="ln-sky ln-dash" marker-end="url(#a)" d="M110 200 V128"/>' +
      tx(90, 114, "изпарение") +
      '<path class="ln-thin" marker-end="url(#b)" d="M135 100 Q170 70 205 62"/>' +
      '<path class="ln f-white" d="M214 74 Q198 74 200 60 Q202 46 218 47 Q222 30 242 31 Q256 18 276 25 Q300 22 304 44 Q318 48 316 61 Q314 74 300 74 Z"/>' +
      tx(258, 62, "облак") +
      '<path class="ln-sky" d="M232 82 L226 98 M252 82 L246 98 M272 82 L266 98 M292 80 L286 96 M242 104 L236 120 M262 104 L256 120 M282 104 L276 120"/>' +
      tx(345, 102, "валежи", "t t-s t-e") +
      '<path class="ln-sky w3" marker-end="url(#a)" d="M262 160 Q235 205 200 222"/>' +
      tx(292, 205, "стичане") +
      '</svg>'
  },

  /* ---------- Хранителна верига ---------- */
  {
    id: "sci-food-chain",
    skills: [{ id: "biology.ecology.food-chains", after: 1 }],
    title: "Хранителна верига",
    alt: "Хранителна верига от три звена: трева, заек, лисица. Стрелките сочат от тревата към заека и от заека към лисицата, тоест към този, който яде. Под всяко звено пише ролята му: тревата е производител, заекът е първи консуматор, лисицата е втори консуматор.",
    caption: "Стрелката сочи към този, който яде: трева → заек → лисица.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 170"><defs>' + arrow("a", "f-navy") + "</defs>" +
      '<rect class="ln-grn f-grn-soft" x="10" y="30" width="90" height="50" rx="10"/>' +
      '<rect class="ln-acc w1 f-acc-soft" x="135" y="30" width="90" height="50" rx="10"/>' +
      '<rect class="ln-acc w1 f-acc-soft" x="260" y="30" width="90" height="50" rx="10"/>' +
      tx(55, 61, "трева", "t t-m t-b") + tx(180, 61, "заек", "t t-m t-b") + tx(305, 61, "лисица", "t t-m t-b") +
      '<path class="ln" marker-end="url(#a)" d="M102 55 H131"/><path class="ln" marker-end="url(#a)" d="M227 55 H256"/>' +
      tx(55, 108, "производител", "t t-s t-m t-grn") +
      tx(180, 108, "първи") + tx(180, 125, "консуматор") +
      tx(305, 108, "втори") + tx(305, 125, "консуматор") +
      tx(180, 160, "стрелката значи „се изяжда от“", "t t-s t-m") +
      '</svg>'
  },

  /* ---------- Фотосинтеза ---------- */
  {
    id: "sci-photosynthesis",
    skills: [{ id: "biology.ecology.photosynthesis", after: 1 }],
    title: "Фотосинтеза в листа",
    alt: "Лист на стъбло. Към листа отгоре вляво идва светлина от Слънцето. Отгоре вдясно в листа влиза въглероден диоксид. Отдолу по стъблото от корена се качва вода. От листа излиза кислород. В листа се образува глюкоза – храната на растението. Долу е записано: въглероден диоксид плюс вода дава глюкоза плюс кислород.",
    caption: "Със светлина листът прави от въглероден диоксид и вода глюкоза и кислород.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 290"><defs>' + arrow("a", "f-acc") + arrow("b", "f-sky") + arrow("c", "f-navy") + arrow("d", "f-grn") + "</defs>" +
      '<circle class="f-acc" cx="36" cy="36" r="20"/>' +
      '<path class="ln-acc" marker-end="url(#a)" d="M62 56 L126 106"/>' + tx(64, 98, "светлина", "t t-s t-m t-acc") +
      '<path class="ln-grn w4" d="M110 250 V160"/>' +
      '<path class="ln-grn f-grn-soft" d="M110 160 Q165 55 300 105 Q215 200 110 160 Z"/>' +
      '<path class="ln-grn w1" d="M110 160 Q200 130 300 105"/>' +
      tx(178, 128, "глюкоза", "t t-s t-m t-b") +
      '<path class="ln" marker-end="url(#c)" d="M300 40 L250 100"/>' + tx(355, 22, "въглероден диоксид", "t t-s t-e") +
      '<path class="ln-sky" marker-end="url(#b)" d="M126 245 V180"/>' + tx(100, 222, "вода", "t t-s t-e t-sky") + tx(100, 238, "от корена", "t t-s t-e t-sky") +
      '<path class="ln-grn" marker-end="url(#d)" d="M255 160 L300 200"/>' + tx(320, 218, "кислород", "t t-s t-m t-grn") +
      tx(180, 280, "въглероден диоксид + вода → глюкоза + кислород", "t t-s t-m") +
      '</svg>'
  },

  /* ---------- Сърце и кръвообращение ---------- */
  {
    id: "sci-heart",
    skills: [{ id: "biology.body.circulation", after: 0 }],
    title: "Сърцето и двата кръга на кръвообращението",
    alt: "Схема на сърцето, погледнато отпред, затова лявата му половина е вдясно на картинката. Сърцето има четири кухини: горе са дясното и лявото предсърдие, долу – дясната и лявата камера. Малък кръг: от дясната камера кръвта отива нагоре към белия дроб, там се обогатява с кислород и се връща в лявото предсърдие. Голям кръг: от лявата камера кръвта отива надолу към тялото, отдава кислород и се връща в дясното предсърдие. Кръвта, богата на кислород, е в червено, а бедната на кислород – в синьо.",
    caption: "Сърцето е погледнато отпред: лявата му половина е вдясно. Червено – кръв с много кислород, синьо – с малко.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 390"><defs>' + arrow("r", "ln-red") + arrow("b", "f-sky") + "</defs>" +
      '<rect class="ln f-bg" x="110" y="18" width="140" height="44" rx="10"/>' + tx(180, 45, "бял дроб", "t t-m t-b") +
      '<rect class="ln f-bg" x="110" y="328" width="140" height="44" rx="10"/>' + tx(180, 355, "тяло", "t t-m t-b") +
      // кухини
      '<rect class="ln f-sky-soft" x="70" y="110" width="80" height="62" rx="8"/>' +
      '<rect class="ln f-red-soft" x="210" y="110" width="80" height="62" rx="8"/>' +
      '<path class="ln f-sky-soft" d="M70 180 H178 V262 H110 Q70 262 70 222 Z"/>' +
      '<path class="ln f-red-soft" d="M182 180 H290 V222 Q290 262 250 262 H182 Z"/>' +
      tx(110, 137, "дясно") + tx(110, 153, "предсърдие") +
      tx(250, 137, "ляво") + tx(250, 153, "предсърдие") +
      tx(118, 216, "дясна") + tx(118, 232, "камера") +
      tx(242, 216, "лява") + tx(242, 232, "камера") +
      // малък кръг
      '<path class="ln-sky w3" marker-end="url(#b)" d="M165 180 V66"/>' +
      '<path class="ln-red w3" marker-end="url(#r)" d="M250 40 H322 V141 H294"/>' +
      // голям кръг
      '<path class="ln-red w3" marker-end="url(#r)" d="M250 262 V324"/>' +
      '<path class="ln-sky w3" marker-end="url(#b)" d="M110 350 H36 V141 H66"/>' +
      tx(314, 82, "малък", "t t-s t-e") + tx(314, 98, "кръг", "t t-s t-e") +
      tx(42, 295, "голям", "t t-s") + tx(42, 311, "кръг", "t t-s") +
      '</svg>'
  },

  /* ---------- Лост ---------- */
  {
    id: "sci-lever",
    skills: [{ id: "nature.g6.levers", after: 2 }],
    title: "Люлка-везна като лост",
    alt: "Люлка-везна: дълга дъска върху опорна точка. Вляво, на 1 метър от опорната точка, баща натиска надолу със сила 800 нютона. Вдясно, на 2 метра от опорната точка, дете натиска надолу със сила 400 нютона. Стрелката на бащата е два пъти по-дълга. Лостът е в равновесие, защото 800 по 1 е равно на 400 по 2.",
    caption: "Равновесие: сила 1 · рамо 1 = сила 2 · рамо 2, тоест 800 · 1 = 400 · 2.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240"><defs>' + arrow("a", "f-acc") + arrow("m", "f-navy") + "</defs>" +
      '<rect class="ln f-acc-soft" x="24" y="96" width="312" height="9" rx="3"/>' +
      '<path class="ln f-line" d="M130 105 L112 145 H148 Z"/>' +
      '<path class="ln-thin" d="M60 145 H200"/>' +
      tx(130, 165, "опорна точка") +
      '<path class="ln-acc" marker-end="url(#a)" d="M30 20 V92"/>' + tx(40, 38, "баща: 800 N", "t t-s") +
      '<path class="ln-acc" marker-end="url(#a)" d="M330 56 V92"/>' + tx(320, 50, "дете: 400 N", "t t-s t-e") +
      '<path class="ln-thin" marker-start="url(#m)" marker-end="url(#m)" d="M31 192 H129"/><path class="ln-thin" marker-start="url(#m)" marker-end="url(#m)" d="M131 192 H329"/>' +
      '<path class="ln-thin" d="M30 182 V202 M130 182 V202 M330 182 V202"/>' +
      tx(80, 215, "рамо: 1 m") + tx(230, 215, "рамо: 2 m") +
      '</svg>'
  },

  /* ---------- Сили по една права ---------- */
  {
    id: "sci-forces",
    skills: [{ id: "physics.forces.force", after: 1 }],
    title: "Събиране на сили по една права",
    alt: "Две схеми с шейна. Горе: две сили, 30 нютона и 20 нютона, дърпат шейната надясно. Равнодействащата е 50 нютона надясно – стрелката е дълга колкото двете заедно. Долу: 30 нютона дърпат надясно, а 20 нютона – наляво. Равнодействащата е 10 нютона надясно, по посока на по-голямата сила.",
    caption: "В една посока силите се събират, в противоположни – изваждат се.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270"><defs>' + arrow("n", "f-navy") + arrow("a", "f-acc") + "</defs>" +
      tx(10, 20, "в една посока", "t t-s t-b") +
      '<rect class="ln f-sky-soft" x="20" y="40" width="50" height="40" rx="6"/>' +
      '<path class="ln" marker-end="url(#n)" d="M70 50 H160"/>' + tx(166, 55, "30 N", "t t-s") +
      '<path class="ln" marker-end="url(#n)" d="M70 70 H130"/>' + tx(136, 75, "20 N", "t t-s") +
      '<path class="ln-acc" marker-end="url(#a)" d="M70 102 H220"/>' + tx(226, 107, "50 N", "t t-s t-b") +
      tx(145, 125, "равнодействаща", "t t-s t-m t-acc") +
      tx(10, 160, "в противоположни посоки", "t t-s t-b") +
      '<rect class="ln f-sky-soft" x="140" y="180" width="50" height="40" rx="6"/>' +
      '<path class="ln" marker-end="url(#n)" d="M190 200 H280"/>' + tx(286, 205, "30 N", "t t-s") +
      '<path class="ln" marker-end="url(#n)" d="M140 200 H80"/>' + tx(74, 205, "20 N", "t t-s t-e") +
      '<path class="ln-acc" marker-end="url(#a)" d="M190 240 H220"/>' + tx(226, 245, "10 N", "t t-s t-b") +
      tx(165, 262, "равнодействаща", "t t-s t-m t-acc") +
      '</svg>'
  },

  /* ---------- Отражение ---------- */
  {
    id: "sci-reflection",
    skills: [{ id: "physics.light.reflection", after: 0 }, { id: "nature.g5.light-rays", after: 2 }],
    title: "Закон за отражението",
    alt: "Плоско огледало, нарисувано като хоризонтална линия. В точката на падане е издигнат перпендикуляр към огледалото – пунктир нагоре. Падащият лъч идва отгоре вляво, отразеният лъч отива нагоре вдясно. Ъгълът на падане α и ъгълът на отражение β се мерят от перпендикуляра и са равни.",
    caption: "Ъгълът на падане е равен на ъгъла на отражение. Мерим ги от перпендикуляра.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 230"><defs>' + arrow("a", "f-acc") + "</defs>" +
      '<path class="ln w3" d="M40 170 H320"/>' +
      '<path class="ln-thin" d="M50 172 L40 184 M80 172 L70 184 M110 172 L100 184 M140 172 L130 184 M170 172 L160 184 M200 172 L190 184 M230 172 L220 184 M260 172 L250 184 M290 172 L280 184 M320 172 L310 184"/>' +
      tx(330, 200, "огледало", "t t-s t-e") +
      '<path class="ln ln-dash w1" d="M180 168 V40"/>' + tx(180, 30, "перпендикуляр") +
      '<path class="ln-acc" marker-end="url(#a)" d="M65 74 L125 124"/><path class="ln-acc" d="M120 120 L180 170"/>' +
      '<path class="ln-acc" marker-end="url(#a)" d="M180 170 L240 120"/><path class="ln-acc" d="M238 122 L295 74"/>' +
      '<path class="ln-thin" d="M180 130 A40 40 0 0 0 149.4 144.3 M180 130 A40 40 0 0 1 210.6 144.3"/>' +
      tx(161, 123, "α", "t t-m") + tx(199, 123, "β", "t t-m") +
      tx(60, 62, "падащ лъч", "t t-s t-m") + tx(300, 62, "отразен лъч", "t t-s t-m") +
      tx(180, 222, "α = β", "t t-m t-b") +
      '</svg>'
  },

  /* ---------- Пречупване ---------- */
  {
    id: "sci-refraction",
    skills: [{ id: "physics.light.refraction", after: 1 }, { id: "physics.optics.refraction-law", after: 1 }],
    title: "Пречупване на светлината от въздух във вода",
    alt: "Граница между въздух отгоре и вода отдолу. През точката на падане минава перпендикуляр – пунктир. Лъчът идва отгоре вляво под ъгъл на падане α, около 50 градуса. Във водата той продължава надолу вдясно, но по-стръмно, под ъгъл на пречупване β, около 35 градуса. Лъчът се пречупва към перпендикуляра, защото β е по-малък от α.",
    caption: "От въздух във вода лъчът се пречупва към перпендикуляра: β < α.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260"><defs>' + arrow("a", "f-acc") + "</defs>" +
      '<rect class="f-sky-soft" x="0" y="130" width="360" height="130"/>' +
      '<path class="ln" d="M0 130 H360"/>' +
      tx(14, 118, "въздух", "t t-s") + tx(14, 152, "вода", "t t-s t-sky") +
      '<path class="ln ln-dash w1" d="M180 38 V248"/>' + tx(180, 28, "перпендикуляр") +
      '<path class="ln-acc" marker-end="url(#a)" d="M88 53 L136 93"/><path class="ln-acc" d="M132 90 L180 130"/>' +
      '<path class="ln-acc" marker-end="url(#a)" d="M180 130 L215 180"/><path class="ln-acc" d="M213 177 L249 228"/>' +
      '<path class="ln-thin" d="M180 92 A38 38 0 0 0 150.9 105.6 M180 168 A38 38 0 0 0 201.9 161.1"/>' +
      tx(163, 84, "α", "t t-m") + tx(195, 192, "β", "t t-m") +
      tx(78, 45, "падащ лъч", "t t-s t-m") + tx(330, 218, "пречупен", "t t-s t-e") + tx(330, 234, "лъч", "t t-s t-e") +
      '</svg>'
  },

  /* ---------- Последователно и успоредно свързване ---------- */
  {
    id: "sci-series-parallel",
    skills: [{ id: "physics.electricity.circuits", after: 1 }, { id: "physics.circuits.distribution", after: 0 }],
    title: "Последователно и успоредно свързване",
    alt: "Две схеми с батерия и два резистора R1 и R2. Горе – последователно свързване: резисторите са един след друг на един проводник и токът има само един път. Долу – успоредно свързване: проводникът се разклонява в две точки; R1 е на единия клон, R2 – на другия, и токът се разделя между тях.",
    caption: "Последователно – един път на тока. Успоредно – токът се разклонява.",
    svg: (function () {
      function batt(y) {
        return '<path class="ln" d="M60 ' + y + ' H172 M188 ' + y + ' H300"/><path class="ln w3" d="M172 ' + (y - 16) + " V" + (y + 16) + '"/><path class="ln w5" d="M188 ' + (y - 9) + " V" + (y + 9) + '"/>' +
          tx(160, y - 8, "+", "t t-s t-m") + tx(200, y - 8, "−", "t t-s t-m");
      }
      function res(x, y, n) { return '<rect class="ln f-white" x="' + x + '" y="' + (y - 9) + '" width="50" height="18"/>' + tx(x + 25, y - 15, "R" + n); }
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 380">';
      s += tx(10, 20, "последователно", "t t-s t-b");
      s += '<path class="ln" d="M60 160 V60 H300 V160"/>' + batt(160) + res(95, 60, 1) + res(215, 60, 2);
      s += tx(10, 210, "успоредно", "t t-s t-b");
      s += '<path class="ln" d="M60 350 V250 H300 V350 M110 250 V300 H250 V250"/>' + batt(350) + res(155, 250, 1) + res(155, 300, 2);
      s += '<circle class="f-navy" cx="110" cy="250" r="4"/><circle class="f-navy" cx="250" cy="250" r="4"/>';
      return s + "</svg>";
    })()
  },

  /* ---------- Модел на атома ---------- */
  {
    id: "sci-atom",
    skills: [{ id: "nature.g6.atom", after: 0 }, { id: "chemistry.atoms.structure", after: 0 }],
    title: "Модел на атома на въглерода",
    alt: "Опростен модел на атом на въглерода. В центъра е ядрото с 6 протона и 6 неутрона. Около ядрото по два кръга се движат 6 електрона: 2 на вътрешния и 4 на външния. Вдясно има легенда: протон със заряд плюс, неутрон без заряд, електрон със заряд минус. Ядрото е нарисувано много по-голямо, отколкото е в действителност.",
    caption: "Атом на въглерода: 6 протона, 6 неутрона, 6 електрона. Ядрото не е в мащаб.",
    svg: (function () {
      var cx = 125, cy = 120, s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 240">';
      s += '<circle class="ln-thin" cx="' + cx + '" cy="' + cy + '" r="55"/><circle class="ln-thin" cx="' + cx + '" cy="' + cy + '" r="95"/>';
      // ядро: 8 частици отвън и 4 отвътре – 6 протона и 6 неутрона
      for (var i = 0; i < 12; i++) {
        var R = i < 8 ? 19 : 8, a = i < 8 ? Math.PI / 4 * i : Math.PI / 4 + Math.PI / 2 * (i - 8);
        s += '<circle class="' + (i % 2 ? "ln-thin f-line" : "f-acc") + '" cx="' + (cx + R * Math.cos(a)).toFixed(1) + '" cy="' + (cy + R * Math.sin(a)).toFixed(1) + '" r="8"/>';
      }
      [[55, 0], [55, 180], [95, 45], [95, 135], [95, 225], [95, 315]].forEach(function (p) {
        var a = p[1] * Math.PI / 180;
        s += '<circle class="f-sky" cx="' + (cx + p[0] * Math.cos(a)).toFixed(1) + '" cy="' + (cy + p[0] * Math.sin(a)).toFixed(1) + '" r="6"/>';
      });
      s += '<circle class="f-acc" cx="248" cy="80" r="8"/>' + tx(264, 85, "протон (+)", "t t-s");
      s += '<circle class="ln-thin f-line" cx="248" cy="115" r="8"/>' + tx(264, 120, "неутрон (0)", "t t-s");
      s += '<circle class="f-sky" cx="248" cy="150" r="6"/>' + tx(264, 155, "електрон (−)", "t t-s");
      s += tx(125, 168, "ядро", "t t-s t-m");
      return s + "</svg>";
    })()
  },

  /* ---------- Йонна връзка ---------- */
  {
    id: "sci-ionic-bond",
    skills: [{ id: "chemistry.bonds.ionic", after: 0 }],
    title: "Образуване на натриев хлорид",
    alt: "Горе са атомите на натрия и хлора с електронните им слоеве. Натрият има 2, 8 и 1 електрон, хлорът – 2, 8 и 7. Стрелка показва, че единственият външен електрон на натрия преминава към хлора. Долу са получените йони: натриевият йон Na+ с 2 и 8 електрона и хлоридният йон Cl− с 2, 8 и 8 електрона. Двата йона се привличат – това е йонната връзка.",
    caption: "Натрият отдава електрон на хлора. Получените йони Na⁺ и Cl⁻ се привличат.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 340"><defs>' + arrow("a", "f-acc") + arrow("n", "f-navy") + "</defs>" +
      shells(80, 100, [16, 29, 42], [2, 8, 1], [2, 0], "Na") +
      shells(270, 100, [16, 29, 42], [2, 8, 7], null, "Cl") +
      '<path class="ln-acc" marker-end="url(#a)" d="M86 54 Q175 0 255 52"/>' + tx(175, 18, "e⁻", "t t-m t-acc") +
      tx(80, 165, "Na (2, 8, 1)") + tx(270, 165, "Cl (2, 8, 7)") +
      '<path class="ln-thin" marker-end="url(#n)" d="M80 175 V202"/><path class="ln-thin" marker-end="url(#n)" d="M270 175 V202"/>' +
      shells(80, 255, [16, 29], [2, 8], null, "Na") +
      shells(270, 255, [16, 29, 42], [2, 8, 8], [2, 7], "Cl") +
      tx(80, 315, "Na⁺ (2, 8)") + tx(270, 315, "Cl⁻ (2, 8, 8)") +
      '<path class="ln" marker-start="url(#n)" marker-end="url(#n)" d="M120 255 H215"/>' + tx(168, 245, "привличане") +
      '</svg>'
  },

  /* ---------- Магнитно поле ---------- */
  {
    id: "sci-magnet-field",
    skills: [{ id: "physics.magnetism.magnets", after: 1 }],
    title: "Магнитни линии на прав магнит",
    alt: "Прав магнит, лявата половина е северният полюс N, дясната – южният полюс S. Около магнита са нарисувани магнитни линии. Отвън те излизат от северния полюс, заобикалят магнита отгоре и отдолу и влизат в южния полюс. Стрелките по линиите сочат от N към S.",
    caption: "Извън магнита магнитните линии излизат от N и влизат в S.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 260"><defs>' + arrow("a", "f-sky") + "</defs>" +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M110 122 C70 105 90 70 180 70 C270 70 290 105 250 122"/>' +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M110 116 C30 85 70 25 180 25 C290 25 330 85 250 116"/>' +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M110 138 C70 155 90 190 180 190 C270 190 290 155 250 138"/>' +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M110 144 C30 175 70 235 180 235 C290 235 330 175 250 144"/>' +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M110 130 L60 130 L10 130"/>' +
      '<path class="ln-sky w1" marker-mid="url(#a)" d="M350 130 L300 130 L250 130"/>' +
      '<rect class="ln f-red-soft" x="110" y="112" width="70" height="36"/><rect class="ln f-sky-soft" x="180" y="112" width="70" height="36"/>' +
      tx(145, 137, "N", "t t-m t-b") + tx(215, 137, "S", "t t-m t-b") +
      '</svg>'
  },

  /* ---------- Слънчева система ---------- */
  {
    id: "sci-solar-system",
    skills: [{ id: "nature.g4.solar-system", after: 1 }],
    title: "Планетите в Слънчевата система",
    alt: "Слънцето е вляво. Надясно от него по ред са осемте планети: Меркурий, Венера, Земя, Марс, Юпитер, Сатурн с пръстени, Уран и Нептун. Земята е третата. Юпитер е най-големият. Размерите и разстоянията не са в мащаб.",
    caption: "Редът на планетите от Слънцето. Размерите и разстоянията не са в мащаб.",
    svg: (function () {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 150">';
      s += '<circle class="f-acc" cx="-62" cy="75" r="95"/>';
      s += '<text class="t t-s t-m" x="16" y="80" transform="rotate(-90 16 75)">Слънце</text>';
      var P = [["Меркурий", 70, 4, "ln-thin f-line", 1], ["Венера", 98, 6, "ln-thin f-acc-soft", 0], ["Земя", 126, 6, "f-sky", 1], ["Марс", 152, 5, "f-acc", 0],
        ["Юпитер", 192, 16, "ln-thin f-acc-soft", 1], ["Сатурн", 243, 12, "ln-thin f-acc-soft", 0], ["Уран", 290, 9, "ln-thin f-sky-soft", 1], ["Нептун", 330, 9, "f-sky", 0]];
      P.forEach(function (p) {
        if (p[0] === "Сатурн") s += '<ellipse class="ln" cx="243" cy="75" rx="21" ry="5"/>';
        s += '<circle class="' + p[3] + '" cx="' + p[1] + '" cy="75" r="' + p[2] + '"/>';
        s += tx(p[1], p[4] ? 42 : 118, p[0], p[0] === "Земя" ? "t t-s t-m t-b" : "t t-s t-m");
      });
      return s + "</svg>";
    })()
  },

  /* ---------- Фази на Луната ---------- */
  {
    id: "sci-moon-phases",
    skills: [{ id: "nature.g5.moon-phases", after: 1 }],
    title: "Фази на Луната",
    alt: "Слънцето свети отляво. В средата е Земята, около нея по кръг обикаля Луната обратно на часовниковата стрелка. Слънцето винаги осветява лявата половина на Луната. Отвън до всяко положение е показано как виждаме Луната от Земята. Когато Луната е между Слънцето и Земята, е новолуние и тя не се вижда. След това, долу, е нарастваща Луна – светла е дясната половина. Когато Луната е зад Земята, вдясно, е пълнолуние – вижда се цял кръг. Горе е намаляваща Луна – светла е лявата половина.",
    caption: "Вътре: Луната около Земята. Отвън: как я виждаме от Земята.",
    svg: (function () {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 390"><defs>' + arrow("a", "f-acc") + arrow("n", "f-navy") + "</defs>";
      s += tx(8, 20, "светлина от Слънцето", "t t-s t-acc");
      s += '<path class="ln-acc w1" marker-end="url(#a)" d="M4 110 H34"/><path class="ln-acc w1" marker-end="url(#a)" d="M4 290 H34"/>';
      s += '<circle class="ln-thin ln-dash" cx="180" cy="200" r="75"/>';
      s += '<path class="ln w3" marker-end="url(#n)" d="M112 236 A75 75 0 0 0 128 255"/>';
      s += '<circle class="f-sky" cx="180" cy="200" r="20"/>' + tx(180, 205, "Земя", "t t-s t-m t-b");
      s += moon(105, 200, 13, "left") + moon(180, 275, 13, "left") + moon(255, 200, 13, "left") + moon(180, 125, 13, "left");
      s += '<path class="ln-thin ln-dash" d="M88 200 H70 M180 292 V314 M272 200 H290 M180 108 V86"/>';
      s += moon(55, 200, 13, "none") + tx(55, 232, "новолуние");
      s += moon(180, 330, 13, "right") + tx(180, 364, "нарастваща");
      s += moon(305, 200, 13, "full") + tx(305, 232, "пълнолуние");
      s += moon(180, 70, 13, "left") + tx(180, 46, "намаляваща");
      return s + "</svg>";
    })()
  },

  /* ---------- Митоза ---------- */
  {
    id: "sci-mitosis",
    skills: [{ id: "biology.g9.cell-cycle", after: 1 }],
    title: "Фазите на митозата",
    alt: "Четири клетки една след друга. Профаза: хромозомите се виждат като хиксчета от по две хроматиди, ядрената обвивка изчезва – нарисувана е с пунктир. Метафаза: хромозомите са подредени в средата на клетката, по екваториалната равнина, към тях отиват нишки от двата полюса. Анафаза: хроматидите се разделят и отиват към двата полюса. Телофаза: образуват се две ядра и клетката се разделя на две.",
    caption: "Профаза, метафаза, анафаза и телофаза: от една клетка стават две еднакви.",
    svg: (function () {
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 310">';
      // профаза
      s += '<circle class="ln f-sky-soft" cx="90" cy="75" r="55"/><circle class="ln-thin ln-dash" cx="90" cy="75" r="32"/>';
      s += chrom(78, 66, "ln") + chrom(104, 86, "ln-acc");
      s += tx(90, 150, "профаза", "t t-s t-m t-b");
      // метафаза
      s += '<circle class="ln f-sky-soft" cx="270" cy="75" r="55"/>';
      s += '<path class="ln-thin" d="M225 75 L270 57 L315 75 M225 75 L270 93 L315 75"/><path class="ln-thin ln-dash" d="M270 26 V124"/>';
      s += '<circle class="f-navy" cx="225" cy="75" r="3"/><circle class="f-navy" cx="315" cy="75" r="3"/>';
      s += chrom(270, 57, "ln") + chrom(270, 93, "ln-acc");
      s += tx(270, 150, "метафаза", "t t-s t-m t-b");
      // анафаза
      s += '<ellipse class="ln f-sky-soft" cx="90" cy="225" rx="62" ry="50"/>';
      s += '<path class="ln-thin" d="M37 225 L68 210 M37 225 L68 240 M143 225 L112 210 M143 225 L112 240"/>';
      s += '<circle class="f-navy" cx="37" cy="225" r="3"/><circle class="f-navy" cx="143" cy="225" r="3"/>';
      s += '<path class="ln w4" d="M64 200 L72 220 M108 200 L116 220"/><path class="ln-acc w4" d="M64 230 L72 250 M108 230 L116 250"/>';
      s += tx(90, 298, "анафаза", "t t-s t-m t-b");
      // телофаза
      s += '<path class="ln f-sky-soft" d="M270 190 C240 175 205 190 205 225 C205 260 240 275 270 260 C300 275 335 260 335 225 C335 190 300 175 270 190 Z"/>';
      s += '<circle class="ln f-white" cx="238" cy="225" r="20"/><circle class="ln f-white" cx="302" cy="225" r="20"/>';
      s += '<path class="ln w3" d="M232 213 L236 225"/><path class="ln-acc w3" d="M242 225 L246 237"/>';
      s += '<path class="ln w3" d="M296 213 L300 225"/><path class="ln-acc w3" d="M306 225 L310 237"/>';
      s += tx(270, 298, "телофаза", "t t-s t-m t-b");
      return s + "</svg>";
    })()
  },

  /* ---------- Екологична пирамида ---------- */
  {
    id: "sci-energy-pyramid",
    skills: [{ id: "biology.ecology.energy-pyramid", after: 2 }],
    title: "Пирамида на енергията",
    alt: "Пирамида от четири нива. Най-отдолу е тревата с 10 000 килоджаула. Над нея са скакалците с 1000 килоджаула, после жабите със 100 и най-горе змията с 10 килоджаула. До всяко горно ниво пише 10 процента – толкова енергия преминава от предишното ниво. Ширината на нивата не е в мащаб.",
    caption: "Към всяко следващо звено преминават само около 10 % от енергията.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">' +
      '<rect class="ln-grn f-grn-soft" x="20" y="165" width="280" height="40" rx="4"/>' +
      '<rect class="ln-acc w1 f-acc-soft" x="55" y="120" width="210" height="40" rx="4"/>' +
      '<rect class="ln-acc w1 f-acc-soft" x="90" y="75" width="140" height="40" rx="4"/>' +
      '<rect class="ln-acc w1 f-acc-soft" x="110" y="30" width="100" height="40" rx="4"/>' +
      tx(160, 190, "трева: 10 000 kJ") + tx(160, 145, "скакалци: 1000 kJ") + tx(160, 100, "жаби: 100 kJ") + tx(160, 55, "змия: 10 kJ") +
      tx(275, 145, "10 %", "t t-s t-acc") + tx(240, 100, "10 %", "t t-s t-acc") + tx(220, 55, "10 %", "t t-s t-acc") +
      '</svg>'
  },

  /* ---------- Вълна ---------- */
  {
    id: "sci-wave",
    skills: [{ id: "physics.waves.speed", after: 0 }],
    title: "Дължина на вълната и амплитуда",
    alt: "Напречна вълна, нарисувана като вълнообразна линия около хоризонтална ос. Дължината на вълната λ е отбелязана между два съседни гребена. Амплитудата A е отбелязана от оста до гребена. Стрелка под вълната показва посоката, в която се разпространява вълната със скорост u.",
    caption: "λ – разстоянието между два съседни гребена; A – от оста до гребена.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220"><defs>' + arrow("n", "f-navy") + arrow("a", "f-acc") + "</defs>" +
      '<path class="ln-thin" d="M20 110 H345"/>' +
      '<polyline class="ln-sky w3" points="' + sine(30, 110, 50, 140, 2) + '"/>' +
      '<path class="ln-thin ln-dash" d="M65 60 V30 M205 60 V30"/>' +
      '<path class="ln" marker-start="url(#n)" marker-end="url(#n)" d="M67 36 H203"/>' + tx(135, 28, "λ", "t t-m t-b") +
      '<path class="ln" marker-start="url(#n)" marker-end="url(#n)" d="M235 108 V62"/><path class="ln-thin ln-dash" d="M205 60 H240"/>' + tx(244, 90, "A", "t t-b") +
      '<path class="ln-acc" marker-end="url(#a)" d="M230 195 H330"/>' + tx(220, 200, "посока на вълната, u", "t t-s t-e") +
      '</svg>'
  },

  /* ---------- Лещи ---------- */
  {
    id: "sci-lenses",
    skills: [{ id: "physics.light.lenses", after: 0 }],
    title: "Събирателна и разсейвателна леща",
    alt: "Две схеми. Горе: събирателна леща, по-дебела в средата. Три успоредни лъча минават през нея и се събират в една точка зад нея – фокуса F. Разстоянието от лещата до фокуса е фокусното разстояние f. Долу: разсейвателна леща, по-тънка в средата. Успоредните лъчи след нея се разпръскват. Ако ги продължим назад с пунктир, те се срещат във фокуса F пред лещата.",
    caption: "Събирателната леща събира успоредните лъчи във фокуса F, разсейвателната ги разпръсква.",
    svg: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 370"><defs>' + arrow("a", "f-acc") + arrow("n", "f-navy") + "</defs>" +
      tx(10, 20, "събирателна леща", "t t-s t-b") +
      '<path class="ln-thin" d="M15 100 H345"/>' +
      '<path class="ln f-sky-soft" d="M150 40 Q178 100 150 160 Q122 100 150 40 Z"/>' +
      '<path class="ln-acc w1" marker-end="url(#a)" d="M15 65 H90"/><path class="ln-acc w1" d="M88 65 H150 L310 121"/>' +
      '<path class="ln-acc w1" marker-end="url(#a)" d="M15 135 H90"/><path class="ln-acc w1" d="M88 135 H150 L310 79"/>' +
      '<path class="ln-acc w1" d="M15 100 H310"/>' +
      '<circle class="f-navy" cx="250" cy="100" r="4"/>' + tx(250, 88, "F", "t t-m t-b") +
      '<path class="ln-thin" marker-start="url(#n)" marker-end="url(#n)" d="M152 178 H248"/>' + tx(200, 196, "f", "t t-m t-b") +
      tx(10, 230, "разсейвателна леща", "t t-s t-b") +
      '<path class="ln-thin" d="M15 300 H345"/>' +
      '<path class="ln f-sky-soft" d="M138 245 H162 Q148 300 162 355 H138 Q152 300 138 245 Z"/>' +
      '<path class="ln-acc w1" marker-end="url(#a)" d="M15 278 H90"/><path class="ln-acc w1" d="M88 278 H150 L330 238"/>' +
      '<path class="ln-acc w1" marker-end="url(#a)" d="M15 322 H90"/><path class="ln-acc w1" d="M88 322 H150 L330 362"/>' +
      '<path class="ln-thin ln-dash" d="M150 278 L50 300 L150 322"/>' +
      '<circle class="f-navy" cx="50" cy="300" r="4"/>' + tx(50, 290, "F", "t t-m t-b") +
      '</svg>'
  },

  /* ---------- ДНК ---------- */
  {
    id: "sci-dna",
    skills: [{ id: "biology.genetics.dna", after: 2 }],
    title: "Двете вериги на ДНК",
    alt: "Участък от ДНК, нарисуван като разгъната стълба. Горната верига има бази А, Т, Г, Ц, Ц, А. Срещу тях в долната верига са Т, А, Ц, Г, Г, Т. Всяка двойка е свързана с пунктир: А винаги е срещу Т, а Г – срещу Ц.",
    caption: "Правило за комплементарност: А срещу Т, Г срещу Ц.",
    svg: (function () {
      var top = ["А", "Т", "Г", "Ц", "Ц", "А"], pair = { "А": "Т", "Т": "А", "Г": "Ц", "Ц": "Г" };
      var fill = { "А": "f-acc-soft", "Т": "f-grn-soft", "Г": "f-sky-soft", "Ц": "f-red-soft" };
      var s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 190">';
      s += '<path class="ln w4" d="M20 30 H340 M20 160 H340"/>';
      top.forEach(function (b, i) {
        var x = 55 + 50 * i, c = pair[b];
        s += '<path class="ln" d="M' + x + ' 30 V45 M' + x + ' 145 V160"/>';
        s += '<rect class="ln ' + fill[b] + '" x="' + (x - 17) + '" y="45" width="34" height="34" rx="6"/>' + tx(x, 68, b, "t t-m t-b");
        s += '<path class="ln-thin ln-dash" d="M' + x + ' 81 V109"/>';
        s += '<rect class="ln ' + fill[c] + '" x="' + (x - 17) + '" y="111" width="34" height="34" rx="6"/>' + tx(x, 134, c, "t t-m t-b");
      });
      s += tx(180, 20, "верига 1", "t t-s t-m") + tx(180, 182, "верига 2", "t t-s t-m");
      return s + "</svg>";
    })()
  }
  ]);

  /* М-27: същите схеми с думите от урока в 3. и 4. клас (без „производител“, „консуматор“ и „глюкоза“). */
  var F = KOREN.content.figures;
  function words(svg, pairs) { pairs.forEach(function (p) { svg = svg.replace(p[0], p[1]); }); return svg; }
  KOREN.registerFigures([
  {
    id: "sci-food-chain-g3",
    skills: [{ id: "nature.g3.food-chains", after: 0 }],
    title: "Хранителна верига",
    alt: "Хранителна верига: трева, заек, лисица. Стрелките сочат от тревата към заека и от заека към лисицата, тоест към този, който яде. Под тревата пише „растение“, под заека – „яде растения“, а под лисицата – „яде животни“.",
    caption: "Стрелката сочи към този, който яде: трева → заек → лисица.",
    svg: words(F["sci-food-chain"].svg, [[">производител<", ">растение<"], [">първи<", ">яде<"], [">консуматор<", ">растения<"], [">втори<", ">яде<"], [">консуматор<", ">животни<"]])
  },
  {
    id: "sci-plant-food-g4",
    skills: [{ id: "nature.g4.plant-life", after: 0 }],
    title: "Как листът прави храна",
    alt: "Лист на стъбло. Към листа идва светлина от Слънцето. В листа влиза въглероден диоксид. По стъблото от корена се качва вода. От листа излиза кислород. В листа пише „храна“. Долу е записано: въглероден диоксид плюс вода дава храна плюс кислород.",
    caption: "Със светлина листът прави от въглероден диоксид и вода храна за растението и отделя кислород.",
    svg: words(F["sci-photosynthesis"].svg, [[">глюкоза<", ">храна<"], ["→ глюкоза +", "→ храна +"]])
  }
  ]);
})();
