/* Корен — картинки и схеми в уроците: математика, четвърта част (6. и 7. клас).
   Формат и класове: виж koren/tools/check-figures.js и css/style.css (.lesson-fig). Проверка: node koren/tools/check-figures.js
   Координатите са пресметнати от мерките в урока. */
(function () {
  "use strict";
  var R = function (n) { return Math.round(n * 100) / 100; };
  var SVG = function (w, h) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">'; };
  function T(x, y, s, c) { return '<text class="t' + (c ? " " + c : "") + '" x="' + R(x) + '" y="' + R(y) + '">' + s + "</text>"; }
  function L(P, Q, c) { return '<path class="' + c + '" d="M' + R(P[0]) + " " + R(P[1]) + " L" + R(Q[0]) + " " + R(Q[1]) + '"/>'; }
  function dot(P) { return '<circle class="f-navy" cx="' + R(P[0]) + '" cy="' + R(P[1]) + '" r="3.5"/>'; }
  function at(P, r, a) { a = a * Math.PI / 180; return [P[0] + r * Math.cos(a), P[1] - r * Math.sin(a)]; }
  // дъга с център C и радиус r от ъгъл a до ъгъл b, обратно на часовниковата стрелка
  function arc(C, r, a, b, c) { var P = at(C, r, a), Q = at(C, r, b); return '<path class="' + c + '" d="M' + R(P[0]) + " " + R(P[1]) + " A" + R(r) + " " + R(r) + " 0 0 0 " + R(Q[0]) + " " + R(Q[1]) + '"/>'; }

  // оценки 6, 5, 4, 3 на 30 ученици: 9, 12, 6, 3
  var bars = (function () {
    var v = [[6, 9], [5, 12], [4, 6], [3, 3]], u = 13, y0 = 206, s = SVG(360, 262), n;
    for (n = 0; n <= 12; n += 3) s += (n ? '<path class="ln-thin" opacity="0.45" d="M46 ' + (y0 - n * u) + ' L344 ' + (y0 - n * u) + '"/>' : "") + T(39, y0 - n * u + 5, n, "t-e");
    v.forEach(function (q, i) {
      var x = 66 + i * 72;
      s += '<rect class="ln ' + (q[1] === 12 ? 'f-acc" fill-opacity="0.45"' : 'f-sky" fill-opacity="0.3"') + ' x="' + x + '" y="' + (y0 - q[1] * u) + '" width="44" height="' + q[1] * u + '"/>' + T(x + 22, y0 - q[1] * u - 6, q[1], "t-b t-m") + T(x + 22, y0 + 20, q[0], "t-b t-m");
    });
    return s + L([46, y0], [344, y0], "ln") + L([46, y0], [46, 34], "ln") + T(14, 20, "Брой ученици", "t-b") + T(195, 250, "Оценка", "t-b t-m") + "</svg>";
  })();

  // отсечки 3, 4, 8 (не стигат една до друга) и 5, 6, 10 (събират се в точка)
  var triangle = (function () {
    var u = 17, A = [18, 150], B = [18 + 8 * u, 150], D = [204, 150], F = [204 + 10 * u, 150], x = (25 + 100 - 36) / 20, C = [D[0] + x * u, D[1] - Math.sqrt(25 - x * x) * u], P = at(A, 3 * u, 32), Q = at(B, 4 * u, 180 - 24);
    return SVG(392, 218) + arc(A, 3 * u, 0, 75, "ln-thin ln-dash") + arc(B, 4 * u, 110, 180, "ln-thin ln-dash") +
      L(A, B, "ln w3") + L(A, P, "ln-acc") + L(B, Q, "ln-sky") + [A, B, P, Q].map(dot).join("") +
      T(34, 124, "3", "t-b t-m") + T(130, 124, "4", "t-b t-m") + T(86, 170, "8", "t-b t-m") +
      L(D, F, "ln w3") + L(D, C, "ln-acc") + L(F, C, "ln-sky") + [D, F, C].map(dot).join("") +
      T((D[0] + C[0]) / 2 - 11, (D[1] + C[1]) / 2, "5", "t-b t-m") + T((F[0] + C[0]) / 2 + 9, (F[1] + C[1]) / 2 - 4, "6", "t-b t-m") + T(289, 170, "10", "t-b t-m") +
      T(86, 28, "Няма триъгълник", "t-b t-m") + T(289, 28, "Има триъгълник", "t-b t-m") + T(86, 202, "3 + 4 = 7 &lt; 8", "t-m") + T(289, 202, "5 + 6 = 11 > 10", "t-m") + "</svg>";
  })();

  window.KOREN.registerFigures([
    { id: "math4-grades-bars", skills: [{ id: "math.g6.bar-charts", after: 1 }], title: "Оценките на 30 ученици",
      alt: "Стълбовидна диаграма. По хоризонталната ос са оценките, по вертикалната – броят на учениците. Оценка 6 имат 9 ученици, оценка 5 – 12, оценка 4 – 6, оценка 3 – 3 ученици.",
      caption: "Всеки стълб е една оценка. Височината му е броят на учениците с нея. Най-много ученици имат 5.", svg: bars },
    { id: "math4-triangle-inequality", skills: [{ id: "math.g7.triangle-inequality", after: 1 }], title: "Кога три отсечки образуват триъгълник",
      alt: "Вляво: отсечка 8 cm с отсечки 3 cm и 4 cm в двата края. Те са къси и краищата им не се срещат. Вдясно: отсечка 10 cm с отсечки 5 cm и 6 cm в двата края. Те се събират в една точка и образуват триъгълник.",
      caption: "Мерките са в сантиметри. Двете по-къси отсечки се срещат само ако заедно са по-дълги от третата.", svg: triangle }
  ]);
})();
