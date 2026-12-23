/* Корен — задачи с картинка, 1.–4. клас (v0.7.0). Правила: koren/Рояк-4/Задание-картинки.md. Проверка: node koren/tools/check-figures.js */
(function (K) {
  "use strict";
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };
  function R(n) { return Math.round(n * 100) / 100; }
  // Часовник: точните ъгли на стрелките се смятат от часа и минутите.
  function clock(h, m) {
    var s = SVG(220, 220) + '<circle class="ln f-white w3" cx="110" cy="110" r="100"/>', i, a;
    function at(r, deg) { var t = (deg - 90) * Math.PI / 180; return [R(110 + r * Math.cos(t)), R(110 + r * Math.sin(t))]; }
    for (i = 0; i < 60; i++) { a = at(98, i * 6); var b = at(i % 5 ? 93 : 88, i * 6); s += '<path class="' + (i % 5 ? "ln-thin" : "ln") + '" d="M' + a.join(" ") + " L" + b.join(" ") + '"/>'; }
    for (i = 1; i <= 12; i++) { a = at(74, i * 30); s += '<text class="t t-b t-m" x="' + a[0] + '" y="' + R(a[1] + 5.5) + '">' + i + "</text>"; }
    a = at(46, (h % 12) * 30 + m / 2); s += '<path class="ln w5" d="M110 110 L' + a.join(" ") + '"/>';
    a = at(66, m * 6); s += '<path class="ln-acc" d="M110 110 L' + a.join(" ") + '"/>';
    return s + '<circle class="f-navy" cx="110" cy="110" r="5"/></svg>';
  }
  function pic(ex, alt, svg) { ex.fig = { alt: alt, svg: svg }; return ex; }

  K.registerTasks({
    "math.g1.clock": [
      pic({ type: "number", prompt: "Колко часа показва часовникът?", answer: 4, unit: "ч",
        hints: ["Дългата оранжева стрелка сочи 12. Значи часът е точен.", "Виж кое число сочи късата дебела стрелка."],
        explanation: "Дългата стрелка сочи 12, а късата сочи 4. Часът е 4." },
        "Часовник със стрелки. Дългата стрелка сочи право нагоре, а късата сочи надясно и надолу.", clock(4, 0))
    ]
  });
})(window.KOREN);
