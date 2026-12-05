/* Корен — регистър на съдържанието. Зарежда се първи. Собственик: координатор. */
window.KOREN = window.KOREN || {};
(function (K) {
  K.content = K.content || { subjects: [], units: [], skills: [], generators: {} };
  K.registerSubject = function (s) { K.content.subjects.push(s); };
  K.registerUnits = function (arr) { arr.forEach(function (u) { K.content.units.push(u); }); };
  K.registerSkills = function (arr) { arr.forEach(function (s) { K.content.skills.push(s); }); };
  K.registerGenerator = function (name, fn) { K.content.generators[name] = fn; };
  // v0.5: клончета (data/branches.js). Списъкът и уменията им идват от ядрото: KOREN.branches(), KOREN.branch(id).
  K.registerBranch = function (b) { (K.content.branches = K.content.branches || []).push(b); };
  K.branches = function (f) { return K.engine && K.engine.branches ? K.engine.branches(f) : []; };
  K.branch = function (id) { return K.engine && K.engine.branch ? K.engine.branch(id) : null; };
})(window.KOREN);
