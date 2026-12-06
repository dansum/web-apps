/* Настройки на „Корен“.
   classServer – адресът за „Клас онлайн“. Празен низ = изключен: нищо не се показва и нищо не се изпраща.
   - Временно, с Google Drive: адресът на уеб приложението от Google Apps Script (…/exec).
     Как се пуска: koren/Клас-онлайн/google/Пускане-в-Google.md
   - После, със собствен сървър в ЕС: напр. "https://klas.obr.education".
     Как се пуска: koren/Клас-онлайн/Пускане-на-сървъра.md */
(function () {
  var K = window.KOREN = window.KOREN || {};
  K.config = K.config || {};
  K.config.classServer = "https://script.google.com/macros/s/AKfycbyn6WT9JHQA7lbOstNL_n5J-sX2qqQqLhjszWlhbHjU5CaKLBvqqrOwt8kn0Ks0x90k/exec";
})();
