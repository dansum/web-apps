/* Настройки на „Корен“.
   classServer – адресът на сървъра за „Клас онлайн“ (напр. "https://klas.obr.education").
   Празен низ = „Клас онлайн“ е изключен и нищо не се изпраща.
   Не го попълвай преди юристът да одобри текста в „Лични данни“ (koren/Клас-онлайн/). */
(function () {
  var K = window.KOREN = window.KOREN || {};
  K.config = K.config || {};
  if (typeof K.config.classServer !== "string") K.config.classServer = "";
})();
