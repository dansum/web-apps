/* Корен — регистър на съдържанието. Зарежда се първи. Собственик: координатор. */
window.KOREN = window.KOREN || {};
(function (K) {
  K.content = K.content || { subjects: [], units: [], skills: [], generators: {} };
  K.registerSubject = function (s) { K.content.subjects.push(s); };
  K.registerUnits = function (arr) { arr.forEach(function (u) { K.content.units.push(u); }); };
  K.registerSkills = function (arr) { arr.forEach(function (s) { K.content.skills.push(s); }); };
  K.registerGenerator = function (name, fn) { K.content.generators[name] = fn; };
})(window.KOREN);
