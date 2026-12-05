/* Корен — връзки към видеа, статии и упражнения за уменията (раздел 15.2 на спецификацията).
 * Дата на проверката: 2026-12-05. Файлът се генерира: python3 koren/tmp/resources/build.py (не го пипайте на ръка).
 * Правила:
 *  - 1 до 3 връзки на умение, по темата на умението (не общо към предмета).
 *  - Ред на предпочитание: Кан Академия на български → Кан Академия на английски → Уикипедия на български →
 *    Уикипедия на английски → друг безплатен източник без реклами.
 *  - Кан Академия на български: само адреси от проверените данни на Кан Академия (knowledge/ka/courses.json),
 *    урокът е избран ръчно за всяко умение по математика. Сайтът отговаря на всеки адрес с проверка за бот,
 *    затова curl не може да докаже, че страницата съществува; данните на Кан Академия са източникът.
 *  - Кан Академия на английски: не е използвана — адресите не могат да се проверят без браузър.
 *  - Уикипедия: статията е намерена през API-то на Уикипедия, не е пояснителна страница; заглавието и
 *    първото изречение са прегледани ръчно. Всеки адрес е върнал HTTP 200 (curl) на датата на проверката.
 *  - Без YouTube, без платени сайтове, без реклами.
 */
(function () {
  if (!window.KOREN || !KOREN.registerResources) return;
  KOREN.registerResources({
    "math.numbers.count-to-20": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Числата от 13 до 19 като сума с 10",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:zapisvane-chislata-11-20/v/teens-and-ten"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Числата от 13 до 19",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:zapisvane-chislata-11-20/e/teen-numbers-1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естествено число",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BE_%D1%87%D0%B8%D1%81%D0%BB%D0%BE"
      }
    ],
    "math.numbers.to-100": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойността, която съответства на позицията на цифрата",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:chislata-21-100/x1bc2c8037123d550:sbor-desetitsi-edinitsi/v/place-value-introduction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изваждане на 1 или 10",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:chislata-21-100/x1bc2c8037123d550:sbor-desetitsi-edinitsi/e/subtract-with-in-100-level-1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.numbers.compare": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Знаци за по-голямо от и по-малко от",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:chislata-21-100/x1bc2c8037123d550:sravnyavane-do-100/v/greater-than-and-less-than-symbols"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на двуцифрени числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:chislata-21-100/x1bc2c8037123d550:sravnyavane-do-100/e/comparing_whole_numbers"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Inequality (mathematics)",
        "url": "https://en.wikipedia.org/wiki/Inequality_(mathematics)"
      }
    ],
    "math.numbers.to-1000": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Представяне на числа в различни записи",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:chislata-do-1000/x8c7171a75bb1b91a:chislata-do-1000-kato-sbor/e/writing-numbers-to-1000"
      }
    ],
    "math.numbers.rounding": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Закръгляване до най-близката десетица",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:za-naprednali/x8c7171a75bb1b91a:zakruglyavane-chisla-do-1000/v/rounding-to-the-nearest-10"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Закръгляване до най-близката десетица или стотица",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:za-naprednali/x8c7171a75bb1b91a:zakruglyavane-chisla-do-1000/e/rounding-to-the-nearest-ten-or-hundred"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Rounding",
        "url": "https://en.wikipedia.org/wiki/Rounding"
      }
    ],
    "math.arith.add-sub-20": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране 7 + 6",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:deystvia-do-20-s-preminavane/v/adding-within-20"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране до 20",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:deystvia-do-20-s-preminavane/e/addition_2"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Събиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B1%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.arith.add-sub-100": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Преминаване на десетицата при събиране с едноцифрено число",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-s-preminavane/x1bc2c8037123d550:sbor-do-100-s-prem/v/regrouping-when-adding-two-digit-and-one-digit-number"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Преминаване на десетицата при събиране с едноцифрено число",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-s-preminavane/x1bc2c8037123d550:sbor-do-100-s-prem/e/regroup-two-digit-plus-one-digit"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Събиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B1%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.arith.multiplication-table": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на правила и закономерности при числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:tablitsa-umnozhenie-delenie/v/practice-finding-patterns-in-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Математически модели",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:tablitsa-umnozhenie-delenie/e/patterns"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Multiplication table",
        "url": "https://en.wikipedia.org/wiki/Multiplication_table"
      }
    ],
    "math.arith.division": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на правила и закономерности при числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:tablitsa-umnozhenie-delenie/v/practice-finding-patterns-in-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Математически модели",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:tablitsa-umnozhenie-delenie/e/patterns"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Деление",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.arith.division-remainder": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Дълго деление с остатък: 2292:4",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:delenie-s-ost/v/division-3-more-long-division-and-remainder-examples"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Деление с остатък (двуцифрено на едноцифрено)",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:delenie-s-ost/e/division-with-remainders-1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Остатък",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D1%82%D0%B0%D1%82%D1%8A%D0%BA"
      }
    ],
    "math.arith.order-of-operations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Съставяне на числови изрази",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:red-deistvia-presmyatane-chislov-izraz/v/constructing-numerical-expressions-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Съставяне на изрази със скоби",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:red-deistvia-presmyatane-chislov-izraz/e/creating-expressions-with-parenthesis"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Order of operations",
        "url": "https://en.wikipedia.org/wiki/Order_of_operations"
      }
    ],
    "math.multidigit.place-value": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Представяне на единици, десетици, стотици и хиляди чрез групи кубчета",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:chislata-nad-1000/xba816fbbe89aee0b:vrazka-mezhdu-redovete-v-zapisa-na-chislata/v/place-value-blocks"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на стойността на дадена цифра според мястото ѝ в числото",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:chislata-nad-1000/xba816fbbe89aee0b:vrazka-mezhdu-redovete-v-zapisa-na-chislata/e/place_value"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.multidigit.add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на цели числа чрез събиране на цифрите им по позиции",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:deystvia-nad-1000/xba816fbbe89aee0b:deystvia-nad-1000-s-preminavane/v/adding-whole-numbers-by-their-place-values"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на многоцифрени числа",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:deystvia-nad-1000/xba816fbbe89aee0b:deystvia-nad-1000-s-preminavane/e/multi-digit-addition"
      }
    ],
    "math.multidigit.multiply": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножение на двуцифрени числа",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:umnozhenie-mnogocifreni-s-dvucifreni/v/multiplying-2-digit-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лесно умножение чрез представяне на кратните на 10 като произведения",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:umnozhenie-mnogocifreni-s-dvucifreni/e/multiplying-by-taking-out-factors-of-10"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Умножение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%BC%D0%BD%D0%BE%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.multidigit.divide": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в дългото деление (без остатък)",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:delenie-s-ednotsifreno-chislo/v/long-division-without-remainder"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Дели многоцифрени числа на 2, 3, 4 и 5 (с остатък)",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:delenie-s-ednotsifreno-chislo/e/division_1.5"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Деление",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.multidigit.divisibility": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Проверки за делимост на 2, 3, 4, 5, 6, 9, 10",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:priznaci-delimost/v/divisibility-tests-for-2-3-4-5-6-9-10"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Проверка за делимост",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:priznaci-delimost/e/divisibility_tests"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Признаци за делимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%B7%D0%BD%D0%B0%D1%86%D0%B8_%D0%B7%D0%B0_%D0%B4%D0%B5%D0%BB%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "math.multidigit.gcd-lcm": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обяснение на най-голям общ делител",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:obsch-delitel-i-nod/v/greatest-common-divisor"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на общи делители",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:delimost/x840ca9d7401a4089:obsch-delitel-i-nod/e/identify-common-factors"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Най-голям общ делител",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%B9-%D0%B3%D0%BE%D0%BB%D1%8F%D0%BC_%D0%BE%D0%B1%D1%89_%D0%B4%D0%B5%D0%BB%D0%B8%D1%82%D0%B5%D0%BB"
      }
    ],
    "math.geometry.shapes": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на фигури - 1",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:razpoznavane-geometrichni-figuri/e/naming-shapes"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Shape",
        "url": "https://en.wikipedia.org/wiki/Shape"
      }
    ],
    "math.geometry.perimeter": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е обиколка",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:obikolka-geometrichni-figuri/v/introduction-to-perimeter"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери обиколката, като преброиш единиците дължина",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:obikolka-geometrichni-figuri/e/perimeter_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Периметър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D0%B8%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "math.geometry.area-rectangle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към лице и квадратни единици",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:litse-na-pravoagalnik/v/introduction-to-area-and-unit-squares"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на лице с квадрати със страна единица",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:litse-na-pravoagalnik/e/understanding-area"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Площ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D0%BE%D1%89"
      }
    ],
    "math.geometry.angles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задача с повишена трудност за ъгли на триъгълник",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:sbor-ugli-triugulnik/v/challenging-triangle-angle-problem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери ъглите на триъгълник",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:sbor-ugli-triugulnik/e/triangle_angles_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ъгъл",
        "url": "https://bg.wikipedia.org/wiki/%D0%AA%D0%B3%D1%8A%D0%BB"
      }
    ],
    "math.geometry.area-triangle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Връзка между лице на триъгълник, правоъгълник и успоредник",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:litse-na-triagalnik/v/intuition-for-area-of-a-triangle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери основата и височината на триъгълник",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:litse-na-triagalnik/e/find-base-and-height-on-a-triangle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Триъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.geometry.volume": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е обем",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:geometrichni-tela/x840ca9d7401a4089:obem-na-paralelepiped/v/how-we-measure-volume"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне обема на правоъгълен паралелепипед с единични кубчета",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:geometrichni-tela/x840ca9d7401a4089:obem-na-paralelepiped/e/volume_with_unit_cubes"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обем",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%B5%D0%BC"
      }
    ],
    "math.geometry.circle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Радиус, диаметър, дължина и π",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:okrajnost-daljina/v/circles-radius-diameter-and-circumference"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Кръг/окръжност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:okrajnost-daljina/e/circle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Окръжност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D1%80%D1%8A%D0%B6%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.graphs.charts": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разчитане на пиктограми",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:grafichno-tekstovi-zadachi/x9df98299153b4245:chetene-interpretirane-danni-diagrami/v/reading-pictographs"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на задачи чрез картинни диаграми",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:grafichno-tekstovi-zadachi/x9df98299153b4245:chetene-interpretirane-danni-diagrami/e/solving-problems-with-picture-graphs-1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диаграма",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "math.graphs.coordinate-plane": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Точки в правоъгълната координатна система (примери)",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:dekartova-koord-sistema/x8f4872fe3845cd98:4-kvadranta/v/the-coordinate-plane"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадранти в правоъгълна координатна система",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:dekartova-koord-sistema/x8f4872fe3845cd98:4-kvadranta/e/graphing_points_2"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Декартова координатна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BA%D0%B0%D1%80%D1%82%D0%BE%D0%B2%D0%B0_%D0%BA%D0%BE%D0%BE%D1%80%D0%B4%D0%B8%D0%BD%D0%B0%D1%82%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.fractions.intro": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в обикновените дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:uvod-obiknoveni-drobi/v/fraction-basics"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разделяне на фигури на равни части",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:uvod-obiknoveni-drobi/e/that-s-not-fair-"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дроб (математика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%BE%D0%B1_(%D0%BC%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.fractions.of-number": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача за умножение на дроби: кексчета",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:chast-ot-chislo/v/multiplying-fractions-word-problem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за умножение на дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:chast-ot-chislo/e/multiplying-fractions-by-fractions-word-problems"
      }
    ],
    "math.fractions.equivalent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нагледно представяне на равни дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:sakraschavane-na-drobi/v/visualizing-equivalent-fractions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Равни ли са дробите, когато са части от различни по големина цели?",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:sakraschavane-na-drobi/e/different-wholes"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Fraction",
        "url": "https://en.wikipedia.org/wiki/Fraction"
      }
    ],
    "math.fractions.compare": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на обикновени дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:razlichni-znamenateli/v/comparing-fractions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на дроби с различни числители и знаменатели",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:obiknoveni-drobi/x840ca9d7401a4089:razlichni-znamenateli/e/comparing_fractions_2"
      }
    ],
    "math.fractions.add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нагледно представяне на разлагането на дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:deystvia-obiknoveni-drobi-ravni-znam/v/decomposing-a-fraction-visually"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разлагане на дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:deystvia-obiknoveni-drobi-ravni-znam/e/decomposing-fractions"
      }
    ],
    "math.fractions.multiply-divide": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в умножението на 2 дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:umnozhenie-obiknoveni-drobi/v/multiplying-a-fraction-by-a-fraction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нагледно представяне на умножението на обикновени дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:umnozhenie-obiknoveni-drobi/e/understanding-multiplying-fractions-by-fractions"
      }
    ],
    "math.decimals.intro": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Четене и записване на десетични дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:desetichni-drobi-unit/x840ca9d7401a4089:uvod-desetichni-drobi/v/introduction-to-decimals"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Записване с думи на десетични дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:desetichni-drobi-unit/x840ca9d7401a4089:uvod-desetichni-drobi/e/decimals-in-words"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дроб (математика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%BE%D0%B1_(%D0%BC%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.decimals.add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изчисляване на сбор на десетични дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-desetichni-drobi/x840ca9d7401a4089:uvod-sbor-desetichni-drobi/v/estimating-adding-decimals"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на десетични дроби със закръгляне",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-desetichni-drobi/x840ca9d7401a4089:uvod-sbor-desetichni-drobi/e/estimating-with-adding-decimals"
      }
    ],
    "math.decimals.multiply-divide": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Използване на приближение при умножение на десетични дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-desetichni-drobi/x840ca9d7401a4089:umnozhenie-na-desetichni-drobi/v/estimating-decimal-multiplication"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножение на десетични дроби със закръгляне",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-desetichni-drobi/x840ca9d7401a4089:umnozhenie-na-desetichni-drobi/e/estimating-with-multiplying-decimals"
      }
    ],
    "math.percent.intro": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво означава процент",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:protsent-unit/x840ca9d7401a4089:uvod-protsenti/v/describing-the-meaning-of-percent"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е процент",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:protsent-unit/x840ca9d7401a4089:uvod-protsenti/e/intro-to-percents"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Процент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%86%D0%B5%D0%BD%D1%82"
      }
    ],
    "math.percent.problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нарастване с процент",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:protsent-unit/x840ca9d7401a4089:zadachi-s-protsenti/v/growing-by-a-percentage"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи с проценти",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:protsent-unit/x840ca9d7401a4089:zadachi-s-protsenti/e/percentage_word_problems_1"
      }
    ],
    "math.ratio.ratios": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е отношение",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:kakvo-e-otnoshenie/v/ratios-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи за отношения",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:kakvo-e-otnoshenie/e/representing-ratios"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съотношение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%BE%D1%82%D0%BD%D0%BE%D1%88%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.ratio.proportion": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решен пример: Намиране на пропорции",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:svoystva-na-proportsiite/v/find-an-unknown-in-a-proportion"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на пропорции",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:svoystva-na-proportsiite/e/proportions_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пропорционалност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BF%D0%BE%D1%80%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.integers.intro": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Отрицателни десетични дроби на числовата ос",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:ratsionalni-chisla/x8f4872fe3845cd98:ratsionalni-chisla-na-chislova-os/v/positive-and-negative-decimals-on-a-number-line"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Отрицателни десетични дроби на числовата ос",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:ratsionalni-chisla/x8f4872fe3845cd98:ratsionalni-chisla-na-chislova-os/e/decimals_on_the_number_line_3"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цяло число",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D1%8F%D0%BB%D0%BE_%D1%87%D0%B8%D1%81%D0%BB%D0%BE"
      }
    ],
    "math.integers.add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изрази с отрицателни числа",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:deystvia-ratsionalni-chisla/v/equivalent-expressions-with-negative-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Еквивалентни изрази с отрицателни числа и променливи",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:deystvia-ratsionalni-chisla/e/equivalent-expressions-with-negative-numbers-and-varables"
      }
    ],
    "math.integers.multiply-divide": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Защо отрицателно по отрицателно има смисъл",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:umnozhenie-delenie-ratsionalni-chisla/x8f4872fe3845cd98:umnozhenie-na-ratsionalni-chisla/v/why-a-negative-times-a-negative-makes-intuitive-sense"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножение на отрицателни числа",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:umnozhenie-delenie-ratsionalni-chisla/x8f4872fe3845cd98:umnozhenie-na-ratsionalni-chisla/e/multiplying_and_dividing_negative_numbers"
      }
    ],
    "math.powers.squares-cubes": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Загрявка за степенуване",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepenuvane-s-estestven-stepenen-pokazatel/v/exponents-warmup"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Значение на степенуването",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepenuvane-s-estestven-stepenen-pokazatel/e/positive_and_zero_exponents"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Степенуване (математика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B5%D0%BF%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5_(%D0%BC%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.powers.rules": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Свойства на степените - 1",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:umnozhenie-delenie-stepeni-ravni-osnovi/v/exponent-properties-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножаване на степени",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:umnozhenie-delenie-stepeni-ravni-osnovi/e/multiply-powers"
      }
    ],
    "math.equations.expressions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ред на действията (пример)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:tseli-izrazi/x8cb206e4b6d66278:chislena-stoinost-na-izraz-1-promenliva/v/order-of-operations-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разбиране за стойността на израза",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:tseli-izrazi/x8cb206e4b6d66278:chislena-stoinost-na-izraz-1-promenliva/e/expression-value-intuition"
      }
    ],
    "math.equations.linear-one-step": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Едно и също нещо от двете страни на уравненията",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:uravnenia/x8f4872fe3845cd98:pravila-za-reshavane-na-uravnenie/v/why-we-do-the-same-thing-to-both-sides-simple-equations"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Уравнение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.equations.linear-two-step": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Защо правим едно и също нещо от двете страни: Неизвестно от двете страни",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:reshavane-na-lineyni-uravnenia/v/why-we-do-the-same-thing-to-both-sides-multi-step-equations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Уравнения със скоби",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:reshavane-na-lineyni-uravnenia/e/multistep_equations_with_distribution"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Линейно уравнение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D0%BD%D0%B5%D0%B9%D0%BD%D0%BE_%D1%83%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.equations.word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделиране с линейни уравнения",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:uravnenia/x8f4872fe3845cd98:modelirane-ax-b-0-s-1-stapka/v/constructing-basic-equations-examples"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделирай с линейни уравнения и ги реши",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:uravnenia/x8f4872fe3845cd98:modelirane-ax-b-0-s-1-stapka/e/translate-one-step-equations-and-solve--basic-"
      }
    ],
    "math.stats.mean": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Средноаритметична стойност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:opisanie-danni-srednoaritmetichno/v/averages"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изчисляване на средноаритметична стойност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:opisanie-danni-srednoaritmetichno/e/calculating-the-mean"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Средноаритметична стойност",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B5%D0%B4%D0%BD%D0%BE%D0%B0%D1%80%D0%B8%D1%82%D0%BC%D0%B5%D1%82%D0%B8%D1%87%D0%BD%D0%B0_%D1%81%D1%82%D0%BE%D0%B9%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.stats.probability": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в класическа (теоретична) вероятност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:veroyatnost-sluchaino-sabitie/v/basic-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в събития",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:veroyatnost-sluchaino-sabitie/e/introduction-to-events"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вероятност",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D1%80%D0%BE%D1%8F%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g1.numbers-to-5": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Измерване на дължина: златна статуя",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-0-5/x72f40319dc44926e:sravnyavane-orientirane/v/basic-measurement"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на размери",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-0-5/x72f40319dc44926e:sravnyavane-orientirane/e/which-has-more-"
      }
    ],
    "math.g1.compare-to-5": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Знак за равенство",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:poveche-po-malko/v/equal-sign"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Знак за равенство",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:poveche-po-malko/e/meaning-of-equal-sign-1"
      }
    ],
    "math.g1.add-sub-5": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към събиране",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-0-5/x72f40319dc44926e:deystvia-do-5/v/addition-introduction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Получаване на 5",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-0-5/x72f40319dc44926e:deystvia-do-5/e/making-five"
      }
    ],
    "math.g1.numbers-to-10": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на бройки",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:sravnyavane-do-10/v/comparing-groups-through-10-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на бройки - 1",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:sravnyavane-do-10/e/compare-groups-through-10"
      }
    ],
    "math.g1.add-sub-10": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане: плодове",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:deystvia-do-10/v/adding-fruit"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране до 10",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:deystvia-do-10/e/put-together"
      }
    ],
    "math.g1.kilogram": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Килограм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BB%D0%BE%D0%B3%D1%80%D0%B0%D0%BC"
      }
    ],
    "math.g1.money": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Евро",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE"
      }
    ],
    "math.g1.word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за събиране до 10",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:tekstovi-zadachi-do-10/v/addition-word-problems-within-10"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за събиране до 10",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-6-10/x72f40319dc44926e:tekstovi-zadachi-do-10/e/addition-word-problems-within-10"
      }
    ],
    "math.g1.segment-cm": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Подреждане по дължина",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:otsechka-merni-edinitsi/v/order-by-length"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Подреди по дължина",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:otsechka-merni-edinitsi/e/order-by-length"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сантиметър",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BD%D1%82%D0%B8%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g1.round-tens": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Броене по десетици",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:desetitsi-do-100/x72f40319dc44926e:broene-desetitsi/v/counting-by-tens-example-problems"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Броене по десетици",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:desetitsi-do-100/x72f40319dc44926e:broene-desetitsi/e/counting-tens"
      }
    ],
    "math.g1.add-sub-20-simple": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Събиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B1%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.g1.rectangle": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на фигури - 1",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:chislata-11-20/x72f40319dc44926e:razpoznavane-geometrichni-figuri/e/naming-shapes"
      }
    ],
    "math.g1.terms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Събиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B1%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.g1.more-less": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за сравнение: топчета",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:tekstovi-zadachi-sravnenie/v/comparison-word-problems"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за събиране и изваждане до 20",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:tekstovi-zadachi-sravnenie/e/addition-and-subtraction-word-problems-within-20--level-3"
      }
    ],
    "math.g1.clock": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на часа (часовник с циферблат)",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:opredelyane-vreme/v/telling-time-exercise-example-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определи часа с точност до цял или половин час",
        "url": "https://bg.khanacademy.org/math/1-klas/x72f40319dc44926e:20-s-preminavane/x72f40319dc44926e:opredelyane-vreme/e/tell-time-to-hour-or-half-hour"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Часовник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B0%D1%81%D0%BE%D0%B2%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g2.dm-m": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на дължини",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:cm-m/v/estimating-lengths"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на дължини",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:cm-m/e/estimating-lengths"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Метър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g2.add-sub-no-carry": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Прибавяне на 1 в сравнение с прибавяне на 10",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-bez-prem/x1bc2c8037123d550:sbor-do-100-bez-prem/v/comparing-adding-1-and-10"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на двуцифрено число с 1 или 10 (без преминаване)",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-bez-prem/x1bc2c8037123d550:sbor-do-100-bez-prem/e/adding-1s-or-10s-to-two-digit-numbers"
      }
    ],
    "math.g2.brackets": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Съставяне на числови изрази",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:za-naprednali/x1bc2c8037123d550:red-na-deistviyata/v/constructing-numerical-expressions-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изчисляване на изрази със скоби",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:za-naprednali/x1bc2c8037123d550:red-na-deistviyata/e/expressions-with-parentheses"
      }
    ],
    "math.g2.add-properties": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разместително свойство на събирането",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:svoystva-sbor/v/commutative-law-of-addition"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Свойства на събирането",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:svoystva-sbor/a/properties-of-addition"
      }
    ],
    "math.g2.unknown-addend": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Направи връзка между събиране и изваждане",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-bez-prem/x1bc2c8037123d550:namirane-neizvestno-sabiraemo/v/relating-addition-and-subtraction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Направи връзка между събиране и изваждане",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:deystvia-do-100-bez-prem/x1bc2c8037123d550:namirane-neizvestno-sabiraemo/e/relate-addition-and-subtraction"
      }
    ],
    "math.g2.two-step-problems": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Word problem (mathematics education)",
        "url": "https://en.wikipedia.org/wiki/Word_problem_(mathematics_education)"
      }
    ],
    "math.g2.triangle-types": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решен пример: Определяне вида на триъгълника",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:vidove-trig/v/recog-triangles-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определи вида на триъгълниците според дължината на страните им",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:vidove-trig/e/recognizing-triangles"
      }
    ],
    "math.g2.missing-side": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е обиколка",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:obikolka-geometrichni-figuri/v/introduction-to-perimeter"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери обиколката, като преброиш единиците дължина",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:obikolka-geometrichni-figuri/e/perimeter_1"
      }
    ],
    "math.g2.mult-properties": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Свойства на умножението",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:svoystva-umnozhenie/v/order-doesn-t-matter-when-purely-multiplying"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Съдружително свойство на умножението",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:svoystva-umnozhenie/e/associative-property-of-multiplication-"
      }
    ],
    "math.g2.even-odd": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в четните и нечетните числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:chetni-nechetni-chisla/v/introduction-to-even-and-odd"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Правила и закономерности с четни и нечетни числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:chetni-nechetni-chisla/e/patterns-with-even-and-odd"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Четност",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g2.unknown-factor": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Равенства с умножение и деление и неизвестни",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:namirane-neizvesten-mnozhitel/v/unknowns-with-multiplication-and-division"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на неизвестно в равенства с умножение с едноцифрени числа",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:umnozhenie-i-delenie/x1bc2c8037123d550:namirane-neizvesten-mnozhitel/e/finding-missing-factors--1-digit-multiplication-"
      }
    ],
    "math.g2.times-more": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Умножение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%BC%D0%BD%D0%BE%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.g2.time-units": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на часа (часовник с циферблат)",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:merni-edinitsi-vreme/v/telling-time-exercise-example-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определи часа с точност до цял или половин час",
        "url": "https://bg.khanacademy.org/math/2-klas/x1bc2c8037123d550:izmervane-i-figuri/x1bc2c8037123d550:merni-edinitsi-vreme/e/tell-time-to-hour-or-half-hour"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Денонощие",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BD%D0%BE%D0%BD%D0%BE%D1%89%D0%B8%D0%B5"
      }
    ],
    "math.g3.lines": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в криви",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:prava-kriva-linia/v/intro-to-curves-basic-geometrical-ideas-class-6-india-khan-academy"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Отворени и затворени криви",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:prava-kriva-linia/e/open-and-closed-curves"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Права (геометрия)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B0_(%D0%B3%D0%B5%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F)"
      }
    ],
    "math.g3.angle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли: Въведение",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:geom-fig-elementi/v/angle-basics"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли - основни понятия",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:geom-fig-elementi/e/angle-basics"
      }
    ],
    "math.g3.unknown-minuend": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неизвестни числа в задачи за събиране и изваждане",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:deystvia-1000-bez-prem/x8c7171a75bb1b91a:neizvestno-umalyaemo/v/missing-numbers-in-addition-and-subtraction-within-100"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери неизвестното число (събиране и изваждане до 100)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:deystvia-1000-bez-prem/x8c7171a75bb1b91a:neizvestno-umalyaemo/e/find-the-missing-number-add-sub-within-100"
      }
    ],
    "math.g3.add-sub-1000": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на трицифрени числа",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:deystvia-1000-s-prem/x8c7171a75bb1b91a:deystvia-do-1000-s-preminavane/v/example-adding-with-carrying"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране до 1000",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:deystvia-1000-s-prem/x8c7171a75bb1b91a:deystvia-do-1000-s-preminavane/e/addition_4"
      }
    ],
    "math.g3.angle-types": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли: Въведение",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:geometrichni-figuri-zadachi/x9df98299153b4245:ugul-vidove-ugli/v/angle-basics"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли - основни понятия",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:geometrichni-figuri-zadachi/x9df98299153b4245:ugul-vidove-ugli/e/angle-basics"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ъгъл",
        "url": "https://bg.wikipedia.org/wiki/%D0%AA%D0%B3%D1%8A%D0%BB"
      }
    ],
    "math.g3.mm-km": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Метрична система: единици за дължина/разстояние",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:mm-km/v/metric-distance"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Измерване на дължини (мм, см, м, км)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:mm-km/e/estimating-length--millimeters--centimeters--meters--kilometers-"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Километър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BB%D0%BE%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g3.three-step-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задача с две стъпки: топчета",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:sastavni-tekst-zadachi/v/marbles-for-friends"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи с умножение и деление (до 100)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:sastavni-tekst-zadachi/e/multiplication-and-division-word-problems--within-100-"
      }
    ],
    "math.g3.triangle-angles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне вида на триъгълника",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:vidove-trig/v/scalene-isosceles-equilateral-acute-right-obtuse"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Видове триъгълници според ъглите им",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:geometrichni-figuri/x8c7171a75bb1b91a:vidove-trig/e/identifying-triangles-by-angles"
      }
    ],
    "math.g3.indirect-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане върху числова ос",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:za-naprednali/x8c7171a75bb1b91a:grafichno-tekstovi-zadachi/v/exercise-for-numberline-addition-and-subtraction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране с използване на числовата ос",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:za-naprednali/x8c7171a75bb1b91a:grafichno-tekstovi-zadachi/e/adding-and-subtracting-within-1000-using-a-number-line"
      }
    ],
    "math.g3.century": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Превръщане на мерни единици за време",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:sekunda/v/time-unit-conversion"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Превръщане в по-малки мерни единици (секунди, минути и часове)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:sekunda/e/measurement-units"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Век",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BA"
      }
    ],
    "math.g3.multiply-1digit": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножение на цели числа по 10",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:umnozhenie-1tsifreno-chislo/v/multiplying-whole-numbers-by-10"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Умножаване на цели числа по 10",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:umnozhenie-1tsifreno-chislo/e/multiplying-by-10"
      }
    ],
    "math.g3.divide-1digit": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Частни, кратни на 10",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:delenie-1tsifreno-chislo/v/quotients-that-are-multiples-of-10"
      }
    ],
    "math.g3.unknown-dividend": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Равенства с умножение и деление и неизвестни",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:neizvesten-mnozhitel-delimo-delitel/v/unknowns-with-multiplication-and-division"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на неизвестно в равенства с умножение с едноцифрени числа",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:neizvesten-mnozhitel-delimo-delitel/e/finding-missing-factors--1-digit-multiplication-"
      }
    ],
    "math.g3.gram-ton": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Възприятие за маса (грамове и килограми)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:gram-i-ton/v/intuition-for-grams"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи с маса",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:razlichni-merni-edinitsi/x8c7171a75bb1b91a:gram-i-ton/e/measure-mass"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Грам",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%BC"
      }
    ],
    "math.g3.unit-fractions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Половинки и четвъртинки",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:polovinka-tretinka/v/halves-and-fourths"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Половини",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:polovinka-tretinka/e/halves-and-fourths"
      }
    ],
    "math.g4.compare-big": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Съставяне на най-голямо число при дадени 4 цифри",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:chislata-nad-1000/xba816fbbe89aee0b:sravnyavane-mnogotsifreni-chisla/v/largest-possible-number-from-4-digits-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Създаване на по-малки или по-големи числа",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:chislata-nad-1000/xba816fbbe89aee0b:sravnyavane-mnogotsifreni-chisla/e/creating-largest-or-smallest-number"
      }
    ],
    "math.g4.roman": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в римски цифри",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:zabavna-matematika-za-naprednali/xba816fbbe89aee0b:untitled-259/v/intro-to-roman-numerals"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Прочети Римски цифри част I",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:zabavna-matematika-za-naprednali/xba816fbbe89aee0b:untitled-259/e/read-roman-numerals"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Римски цифри",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%B8_%D1%86%D0%B8%D1%84%D1%80%D0%B8"
      }
    ],
    "math.g4.circle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Радиус, диаметър, дължина и π",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:okrajnost-daljina/v/circles-radius-diameter-and-circumference"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Кръг/окръжност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:okrajnost-daljina/e/circle"
      }
    ],
    "math.g4.unknown-subtrahend": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неизвестни числа в задачи за събиране и изваждане",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:subirane-izvazhdane-mnogocifreni-chisla/x9df98299153b4245:neizvestno-subiraemo-umalyaemo-umalitel/v/missing-numbers-in-addition-and-subtraction-within-100"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери неизвестното число (събиране и изваждане до 100)",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:subirane-izvazhdane-mnogocifreni-chisla/x9df98299153b4245:neizvestno-subiraemo-umalyaemo-umalitel/e/find-the-missing-number-add-sub-within-100"
      }
    ],
    "math.g4.degrees": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Измерване на ъгли в градуси",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:deystvia-nad-1000/xba816fbbe89aee0b:gradus-izmervane/v/measuring-angles-in-degrees"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Измерване на ъгли",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:deystvia-nad-1000/xba816fbbe89aee0b:gradus-izmervane/e/measuring_angles"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Градус (ъгъл)",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B4%D1%83%D1%81_(%D1%8A%D0%B3%D1%8A%D0%BB)"
      }
    ],
    "math.g4.word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задача с две стъпки: топчета",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:sastavni-tekst-zadachi/v/marbles-for-friends"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи с умножение и деление (до 100)",
        "url": "https://bg.khanacademy.org/math/3-klas/x8c7171a75bb1b91a:umnozhenie-delenie-1tsifreno-chislo/x8c7171a75bb1b91a:sastavni-tekst-zadachi/e/multiplication-and-division-word-problems--within-100-"
      }
    ],
    "math.g4.solids": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на често срещани тримерни тела",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:zabavna-matematika-za-naprednali/xba816fbbe89aee0b:geometrichni-tela/v/recognizing-common-3d-shapes"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на геометрични тела (тримерни фигури)",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:zabavna-matematika-za-naprednali/xba816fbbe89aee0b:geometrichni-tela/e/identify-geometric-solids--3d-figures-"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тяло (геометрия)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8F%D0%BB%D0%BE_(%D0%B3%D0%B5%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F)"
      }
    ],
    "math.g4.area-units": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Квадратен метър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B0%D0%B4%D1%80%D0%B0%D1%82%D0%B5%D0%BD_%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g4.unknown-divisor": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Равенства с умножение и деление и неизвестни",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:neizvesten-mnozhitel-delimo-delitel/v/unknowns-with-multiplication-and-division"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на неизвестно в равенства с умножение с едноцифрени числа",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:umnozhenie-delenie-mnogocifreni-chisla/x9df98299153b4245:neizvesten-mnozhitel-delimo-delitel/e/finding-missing-factors--1-digit-multiplication-"
      }
    ],
    "math.g4.side-from-area": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Деление, използващо местоположението на цифрите",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:delenie-s-litse/v/division-using-understanding-of-place-value"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Раздели като използваш местоположението на цифрите",
        "url": "https://bg.khanacademy.org/math/4-klas/xba816fbbe89aee0b:umnozhenie-delenie-nad-1000/xba816fbbe89aee0b:delenie-s-litse/e/division-using-place-value-understanding"
      }
    ],
    "math.g5.primes": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на делители и кратни",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:estestveni-chisla/x912058447d68de3d:kratni-i-deliteli/v/finding-factors-and-multiples"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на връзката между множители и кратни",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:estestveni-chisla/x912058447d68de3d:kratni-i-deliteli/e/identifying-factors-and-multiples"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Просто число",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%81%D1%82%D0%BE_%D1%87%D0%B8%D1%81%D0%BB%D0%BE"
      }
    ],
    "math.g5.mixed-numbers": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Записване на смесени числа като неправилни дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:smeseni-chisla/v/changing-a-mixed-number-to-an-improper-fraction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Записване на смесени числа и неправилни дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:smeseni-chisla/e/converting_mixed_numbers_and_improper_fractions"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Fraction",
        "url": "https://en.wikipedia.org/wiki/Fraction"
      }
    ],
    "math.g5.fraction-expressions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане на 3 обикновени дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:deystvia-obikn-drobi/v/adding-and-subtracting-multiple-fractions-with-unlike-denominators"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане на обикновени дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:deystvia-s-obiknoveni-drobi/x840ca9d7401a4089:deystvia-obikn-drobi/e/adding-and-subtracting-fractions-with-unlike-denominators"
      }
    ],
    "math.g5.fraction-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача за умножение на дроби: мляко",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:umnozhenie-obikn-drobi-tekst-zadachi/v/multiplying-fractions-word-problem-3"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за умножение на обикновени дроби и цели числа",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-obikn-drobi/x840ca9d7401a4089:umnozhenie-obikn-drobi-tekst-zadachi/e/multiplying-fractions-and-whole-numbers-word-problems"
      }
    ],
    "math.g5.decimal-round": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решен пример: Закръгляване на десетични дроби до най-близката десета",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:desetichni-drobi-unit/x840ca9d7401a4089:zakr-i-otsenka-na-rezultat/v/rounding-decimals"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Закръгляване на десетични дроби",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:desetichni-drobi-unit/x840ca9d7401a4089:zakr-i-otsenka-na-rezultat/e/rounding_numbers"
      }
    ],
    "math.g5.decimal-expressions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дроб (математика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%BE%D0%B1_(%D0%BC%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.g5.fraction-decimal": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Записване на число във вид на обикновена или десетична дроб",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-desetichni-drobi/x840ca9d7401a4089:desetichni-drobi-v-obiknoveni/v/fraction-decimal-intuition-examples"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Представяне на обикновени дроби като десетични (със знаменатели 10 и 100)",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:umnozhenie-delenie-desetichni-drobi/x840ca9d7401a4089:desetichni-drobi-v-obiknoveni/e/converting_fractions_to_decimals_0.5"
      }
    ],
    "math.g5.motion-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделиране с линейно уравнение: движение в една посока",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:zadachi-nvo-7-prez-godinite/x912058447d68de3d:zadachi-dvijenie/v/modeling-with-a-linear-equation-one-way-motion"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделиране с линейно уравнение – движение в една посока",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:zadachi-nvo-7-prez-godinite/x912058447d68de3d:zadachi-dvijenie/e/modeling-with-a-linear-equation-one-way-motion"
      }
    ],
    "math.g5.data-diagrams": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Създаване на картинни диаграми и точкови диаграми",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:predstavyane-danni/x840ca9d7401a4089:predstavyane-danni-kartinni-tochkovi-diagrami/v/making-line-plots"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Създаване на картинни диаграми",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:predstavyane-danni/x840ca9d7401a4089:predstavyane-danni-kartinni-tochkovi-diagrami/e/make-picture-graphs-1"
      }
    ],
    "math.g5.perpendicular": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Успоредни и перпендикулярни прави: Въведение",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:perpendikulyarni-i-usporedni-pravi/v/parallel-and-perpendicular-lines-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на успоредни и перпендикулярни прави",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:perpendikulyarni-i-usporedni-pravi/e/recognizing-parallel-and-perpendicular-lines"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Перпендикуляр",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D0%BF%D0%B5%D0%BD%D0%B4%D0%B8%D0%BA%D1%83%D0%BB%D1%8F%D1%80"
      }
    ],
    "math.g5.triangles-quads": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне вида на триъгълника",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:vidove-elementi-triagalnik/v/scalene-isosceles-equilateral-acute-right-obtuse"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Видове триъгълници според ъглите им",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:vidove-elementi-triagalnik/e/identifying-triangles-by-angles"
      }
    ],
    "math.g5.units-convert": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Метрична система: единици за дължина/разстояние",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:merni-edinitsi/x9df98299153b4245:merni-edinici-dulzhina/v/metric-distance"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Измерване на дължини (мм, см, м, км)",
        "url": "https://bg.khanacademy.org/math/4-klas-nvo/x9df98299153b4245:merni-edinitsi/x9df98299153b4245:merni-edinici-dulzhina/e/estimating-length--millimeters--centimeters--meters--kilometers-"
      }
    ],
    "math.g5.perimeter-quads": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Видове четириъгълници",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:chetiriugulnik-usporednik-vidove/v/quadrilateral-types-exercise"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Видове четириъгълници",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:chetiriugulnik-usporednik-vidove/e/quadrilateral_types"
      }
    ],
    "math.g5.area-trapezoid": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на трапец",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:litse-na-trapets/v/area-of-a-trapezoid-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на трапец",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:osn-geometrichni-figuri-unit/x840ca9d7401a4089:litse-na-trapets/e/areas_of_trapezoids_rhombi_and_kites"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трапец",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BF%D0%B5%D1%86"
      }
    ],
    "math.g5.find-side": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Площ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D0%BE%D1%89"
      }
    ],
    "math.g5.box": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към развивки на многостен",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:geometrichni-tela/x840ca9d7401a4089:prav-paralelepiped/v/nets-of-polyhedra"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Основни свойства и елементи на правоъгълен паралелепипед и куб",
        "url": "https://bg.khanacademy.org/math/5-klas/x840ca9d7401a4089:geometrichni-tela/x840ca9d7401a4089:prav-paralelepiped/e/basic-properties-and-elements-of-rectangular-prisms-and-cubes"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правоъгълен паралелепипед",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D1%8A%D0%B3%D1%8A%D0%BB%D0%B5%D0%BD_%D0%BF%D0%B0%D1%80%D0%B0%D0%BB%D0%B5%D0%BB%D0%B5%D0%BF%D0%B8%D0%BF%D0%B5%D0%B4"
      }
    ],
    "math.g5.surface-area": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на повърхнина с помощта на развивка: правоъгълeн паралелепипед",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/v/surface-area-from-net"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Основни свойства и елементи на правоъгълен паралелепипед и куб",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/e/basic-properties-and-elements-of-rectangular-prisms-and-cubes"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Surface area",
        "url": "https://en.wikipedia.org/wiki/Surface_area"
      }
    ],
    "math.g5.logic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логическа операция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g6.rational-expressions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изрази с отрицателни числа",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:deystvia-ratsionalni-chisla/v/equivalent-expressions-with-negative-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Еквивалентни изрази с отрицателни числа и променливи",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:deystvia-s-ratsionalni-chisla/x8f4872fe3845cd98:deystvia-ratsionalni-chisla/e/equivalent-expressions-with-negative-numbers-and-varables"
      }
    ],
    "math.g6.symmetric-points": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Построяване образ на точка при осева симетрия",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ednakvosti-v-ravninata/x5903b96cf58cdc2a:postroyavane-obraz-na-tochka-i-prava/v/reflecting-points"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Построяване образ на точка при осева симетрия",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ednakvosti-v-ravninata/x5903b96cf58cdc2a:postroyavane-obraz-na-tochka-i-prava/e/performing-reflections-on-the-coordinate-plane"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Симетрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F"
      }
    ],
    "math.g6.logic": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Inequality (mathematics)",
        "url": "https://en.wikipedia.org/wiki/Inequality_(mathematics)"
      }
    ],
    "math.g6.power-rational": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Работен пример: Свойства на степените",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepenuvane-na-ratsionalni-chisla/v/exponent-properties-4"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Предизвикателство за определяне на знаците на изрази",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepenuvane-na-ratsionalni-chisla/e/multiply-and-divide-rational-numbers"
      }
    ],
    "math.g6.power-expressions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на изрази със степенни показатели",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:chislena-stoynost-stepeni/v/comparing-exponent-expressions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Степенуване на цели числа",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:chislena-stoynost-stepeni/e/exponents"
      }
    ],
    "math.g6.negative-exponent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нулева степен",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepen-s-nulev-tsyal-pokazatel/v/the-zeroth-power"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Степени с отрицателни степенни показатели",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:stepenuvane/x8f4872fe3845cd98:stepen-s-nulev-tsyal-pokazatel/e/exponents_2"
      }
    ],
    "math.g6.pythagorean-triples": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Запознаване с питагоровата теорема",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:figuri-izmervane/x912058447d68de3d:pitagorova-teorema-pitagorovi-troiki-chisla/v/the-pythagorean-theorem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на дължините на страните на равнобедрен триъгълник с питагоровата теорема",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:figuri-izmervane/x912058447d68de3d:pitagorova-teorema-pitagorovi-troiki-chisla/e/pythagorean_theorem_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Питагоров триъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D1%82%D0%B0%D0%B3%D0%BE%D1%80%D0%BE%D0%B2_%D1%82%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g6.direct-inverse": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в права и обратна пропорционалност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:prava-obratna-proportsionalnost/v/direct-and-inverse-variation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на права и обратна пропорционалност",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:proportsii/x8f4872fe3845cd98:prava-obratna-proportsionalnost/e/direct_and_inverse_variation"
      }
    ],
    "math.g6.ratio-percent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи за изразяване с обикновени дроби, десетични дроби и проценти от илюстрация",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:protsent/x912058447d68de3d:protsenti-drobi/v/fraction-decimal-and-percent-from-visual-model"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Свържи обикновени дроби, десетични дроби и проценти",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:protsent/x912058447d68de3d:protsenti-drobi/e/relate-fractions--decimals--and-percents"
      }
    ],
    "math.g6.sets": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сечение и обединение на множества",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:mnozhestva-i-operatsii/v/intersection-and-union-of-sets"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на подмножество на дадено множество",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:mnozhestva-i-operatsii/e/describing-subsets-of-sample-spaces"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Множество",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BD%D0%BE%D0%B6%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "math.g6.bar-charts": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Представяне на данни",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:organizirane-i-predstavyane-na-danni/v/ways-to-represent-data"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Създаване на таблици на честотата",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:elementi-ot-veroyatnosti-i-statistika/x8f4872fe3845cd98:organizirane-i-predstavyane-na-danni/e/creating-frequency-tables"
      }
    ],
    "math.g6.polygons": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обиколка и лице",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:litse-mnogoagalnik/v/perimeter-and-area-basics"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на съставни фигури",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-figuri/x8f4872fe3845cd98:litse-mnogoagalnik/e/area-of-quadrilaterals-and-polygons"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правилен многоъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B8%D0%BB%D0%B5%D0%BD_%D0%BC%D0%BD%D0%BE%D0%B3%D0%BE%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g6.solids": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на често срещани тримерни тела",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:valchesti-tela/v/recognizing-common-3d-shapes"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на геометрични тела (тримерни фигури)",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:valchesti-tela/e/identify-geometric-solids--3d-figures-"
      }
    ],
    "math.g6.prism": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на повърхнина с помощта на развивка: правоъгълeн паралелепипед",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/v/surface-area-from-net"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Основни свойства и елементи на правоъгълен паралелепипед и куб",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/e/basic-properties-and-elements-of-rectangular-prisms-and-cubes"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Призма",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%B7%D0%BC%D0%B0"
      }
    ],
    "math.g6.cylinder": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обем и лице на повърхнина на цилиндър",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-obem-valchesti-tela/v/cylinder-volume-and-surface-area"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обем на цилиндър",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-obem-valchesti-tela/e/volumes-of-cones--cylinders--and-spheres"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цилиндър",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BB%D0%B8%D0%BD%D0%B4%D1%8A%D1%80"
      }
    ],
    "math.g6.pyramid-cone": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на повърхнина с помощта на развивка: правоъгълeн паралелепипед",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/v/surface-area-from-net"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Основни свойства и елементи на правоъгълен паралелепипед и куб",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-prizma-piramida/e/basic-properties-and-elements-of-rectangular-prisms-and-cubes"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конус",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%83%D1%81"
      }
    ],
    "math.g6.sphere": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обем и лице на повърхнина на цилиндър",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-obem-valchesti-tela/v/cylinder-volume-and-surface-area"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обем на цилиндър",
        "url": "https://bg.khanacademy.org/math/6-klas/x8f4872fe3845cd98:geometrichni-tela/x8f4872fe3845cd98:litse-obem-valchesti-tela/e/volumes-of-cones--cylinders--and-spheres"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сфера",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%84%D0%B5%D1%80%D0%B0"
      }
    ],
    "math.g7.monomials": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Подобни едночлени",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:ednochlen/e/similar-monomials"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Едночлен",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B4%D0%BD%D0%BE%D1%87%D0%BB%D0%B5%D0%BD"
      }
    ],
    "math.g7.polynomials": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на многочлени",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:deystvia-s-mnogochleni/v/adding-and-subtracting-polynomials-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране на многочлени (въведение)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:deystvia-s-mnogochleni/e/adding_and_subtracting_polynomials"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Многочлен",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BD%D0%BE%D0%B3%D0%BE%D1%87%D0%BB%D0%B5%D0%BD"
      }
    ],
    "math.g7.poly-multiply": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нагледно умножение на двучлени (лице на правоъгълник)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:umnozhenie-mnogochlen-s-mnogochlen/v/area-model-for-multiplying-binomials"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Нагледно умножение на двучлени (лице на правоъгълник)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:umnozhenie-mnogochlen-s-mnogochlen/e/multiply-binomials-area-model"
      }
    ],
    "math.g7.special-products": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Повдигане на квадрат на двучлени от вида (x+a)²",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:formuli-sakrateno-umnozhenie/v/pattern-for-squaring-simple-binomials"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Алгебрични тъждества",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednochleni-i-mnogochleni/x8cb206e4b6d66278:formuli-sakrateno-umnozhenie/e/algebraic-identities"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Формули за съкратено умножение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%80%D0%BC%D1%83%D0%BB%D0%B8_%D0%B7%D0%B0_%D1%81%D1%8A%D0%BA%D1%80%D0%B0%D1%82%D0%B5%D0%BD%D0%BE_%D1%83%D0%BC%D0%BD%D0%BE%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.g7.factoring": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към делители и делимост",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:razlagane-mnogochleni-mnozhiteli/x8cb206e4b6d66278:razlagane-mnogochleni-na-mnozhiteli/v/factors-and-divisibility-in-algebra"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Делители и делимост",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:razlagane-mnogochleni-mnozhiteli/x8cb206e4b6d66278:razlagane-mnogochleni-na-mnozhiteli/e/factors-and-divisibility"
      }
    ],
    "math.g7.expression-value": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ред на действията (пример)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:tseli-izrazi/x8cb206e4b6d66278:chislena-stoinost-na-izraz-1-promenliva/v/order-of-operations-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разбиране за стойността на израза",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:tseli-izrazi/x8cb206e4b6d66278:chislena-stoinost-na-izraz-1-promenliva/e/expression-value-intuition"
      }
    ],
    "math.g7.equivalent-equations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Променливи, изрази и уравнения",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:lineyni-uravnenia-ekvivalentni-uravnenia/v/variables-expressions-and-equations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Проверка на решенията на уравнения",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:lineyni-uravnenia-ekvivalentni-uravnenia/e/testing-solutions-of-equations-inequalities"
      }
    ],
    "math.g7.product-equations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на уравнения, при които произведение от линейни множители е равно на нула",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:ax-b-cx-d-0/v/zero-product-property"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на уравнения, при които произведение от линейни множители е равно на нула",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:uravnenia/x8cb206e4b6d66278:ax-b-cx-d-0/e/zero-product-property"
      }
    ],
    "math.g7.abs-equations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Запознаване с уравнения с абсолютна стойност и техните графики",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:lineini-uravneniya/x912058447d68de3d:uravneniya-s-absolutna-stoinost/v/absolute-value-equations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи с абсолютна стойност за намиране на разстояние",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:lineini-uravneniya/x912058447d68de3d:uravneniya-s-absolutna-stoinost/e/constructing-and-interpreting-absolute-value"
      }
    ],
    "math.g7.applied-equations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделиране с линейни уравнения: сплави",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:modelirane-s-lineini-uravneniya-modul-2-nvo/x912058447d68de3d:modelirane-s-lineini-uravneniya-zadachi-ot-splavi-i-smesi/v/linear-equation-modeling-alloys"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Моделиране с линейни уравнения. Сплави",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:modelirane-s-lineini-uravneniya-modul-2-nvo/x912058447d68de3d:modelirane-s-lineini-uravneniya-zadachi-ot-splavi-i-smesi/e/modelling-with-linear-equations-alloys"
      }
    ],
    "math.g7.interest": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи със сложна лихва",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:zadachi-s-prosta-slozhna-lihva/e/compound-interest-problems"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лихва",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%85%D0%B2%D0%B0"
      }
    ],
    "math.g7.triangle-lines": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задача за ъглополовяща на ъгъл",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:elementi-v-triugulnik/v/bisector-of-an-angle-problem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъглополовяща на ъгъл",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:geometriya/x912058447d68de3d:elementi-v-triugulnik/e/bisector-of-an-angle"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Median (geometry)",
        "url": "https://en.wikipedia.org/wiki/Median_(geometry)"
      }
    ],
    "math.g7.angle-pairs": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към ъгли (старо)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:sasedni-agli/v/introduction-to-angles-old"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли, които се допълват до 90 или 180 градуса (с онагледяване)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:sasedni-agli/e/complementary_and_supplementary_angles"
      }
    ],
    "math.g7.parallel-lines": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Успоредни и перпендикулярни прави: Въведение",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:svoystva-na-usporednite-pravi/v/parallel-and-perpendicular-lines-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Ъгли и успоредни прави",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:svoystva-na-usporednite-pravi/e/parallel_lines_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Успоредност",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BF%D0%BE%D1%80%D0%B5%D0%B4%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g7.triangle-angles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сборът на ъглите в триъгълник е 180° - доказателство",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:sbor-agli/v/proof-sum-of-measures-of-angles-in-a-triangle-are-180"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери ъглите на триъгълник",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:osnovni-geometrichni-figuri/x8cb206e4b6d66278:sbor-agli/e/triangle_angles_1"
      }
    ],
    "math.g7.constructions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Геометрични построения: симетрала",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:geometrichni-postroenia/v/constructing-a-perpendicular-bisector-using-a-compass-and-straightedge"
      }
    ],
    "math.g7.theorem": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теорема",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BE%D1%80%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.g7.congruent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Признаци/критерии за еднаквост на триъгълници",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:ednakvi-triagalnitsi/v/other-triangle-congruence-postulates"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на еднакви триъгълници",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:ednakvi-triagalnitsi/e/congruent_triangles_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Еднаквост",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B4%D0%BD%D0%B0%D0%BA%D0%B2%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g7.isosceles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателства, отнасящи се до равнобедрени триъгълници",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:ravnobedren-i-ravnostranen-triagalnik/v/congruent-legs-and-base-angles-of-isosceles-triangles"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери ъглите в равнобедрен триъгълник",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:ravnobedren-i-ravnostranen-triagalnik/e/find-angles-in-isosceles-triangles"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Isosceles triangle",
        "url": "https://en.wikipedia.org/wiki/Isosceles_triangle"
      }
    ],
    "math.g7.right-triangle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Специални правоъгълни триъгълници - доказване (част 1)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:ednakvi-triaganitsi-razdel/x8cb206e4b6d66278:pravoagalen-triagalnik-30-gradusa/v/30-60-90-triangle-side-ratios-proof"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правоъгълен триъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D1%8A%D0%B3%D1%8A%D0%BB%D0%B5%D0%BD_%D1%82%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g7.bisector": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ъглополовяща",
        "url": "https://bg.wikipedia.org/wiki/%D0%AA%D0%B3%D0%BB%D0%BE%D0%BF%D0%BE%D0%BB%D0%BE%D0%B2%D1%8F%D1%89%D0%B0"
      }
    ],
    "math.g7.numeric-inequalities": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Знаци за по-голямо от и по-малко от",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:chislovi-neravenstva/v/greater-than-and-less-than-symbols"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравняване на двуцифрени числа",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:chislovi-neravenstva/e/comparing_whole_numbers"
      }
    ],
    "math.g7.linear-inequalities": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неравенства в две стъпки",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:lineyni-neravenstva-s-1-neizvestno/v/solving-inequalities"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неравенства в две стъпки",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:lineyni-neravenstva-s-1-neizvestno/e/solving-2-step-inequalities"
      }
    ],
    "math.g7.triangle-inequality": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Теорема за неравенствата в триъгълник",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:neravenstvo-na-triagalnika/v/triangle-inqequality-theorem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Правила за дължините на страните в триъгълника",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:neravenstvo-na-triagalnika/e/triangle_inequality_theorem"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Неравенство на триъгълника",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D1%80%D0%B0%D0%B2%D0%B5%D0%BD%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D1%82%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA%D0%B0"
      }
    ],
    "math.g7.parallelogram": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателство: Срещуположни страни на успоредник",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:usporednik/x8cb206e4b6d66278:svoistva-na-usporednitsite/v/proof-opposite-sides-of-parallelogram-congruent"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи, свързани със свойствата на успоредника",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:usporednik/x8cb206e4b6d66278:svoistva-na-usporednitsite/e/problems-related-to-the-properties-of-a-parallelogram"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Успоредник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BF%D0%BE%D1%80%D0%B5%D0%B4%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g7.rect-rhombus": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадрат (преговор)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:usporednik/x8cb206e4b6d66278:pravoygylnik-romb-kvadrat/e/square-review"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ромб",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BC%D0%B1"
      }
    ],
    "math.g7.pie-charts": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Тълкуване на хистограма",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:elementi-veroyatnosti-statistika/x912058447d68de3d:razchitane-danni-diagrami-grafiki/v/interpreting-histograms"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разчитане на хистограми",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:elementi-veroyatnosti-statistika/x912058447d68de3d:razchitane-danni-diagrami-grafiki/e/reading-histograms"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Pie chart",
        "url": "https://en.wikipedia.org/wiki/Pie_chart"
      }
    ],
    "math.g7.chance": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в класическа (теоретична) вероятност",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:elementi-veroyatnosti-statistika/x912058447d68de3d:sluchaino-subitie-veroyatnost/v/basic-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:elementi-veroyatnosti-statistika/x912058447d68de3d:sluchaino-subitie-veroyatnost/e/probability_1"
      }
    ],
    "math.g8.combinatorics-sum-product-rule": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Комбинаторика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%B1%D0%B8%D0%BD%D0%B0%D1%82%D0%BE%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "math.g8.combinatorics-permutations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Факториел и преброяване на възможните места",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/v/factorial-and-counting-seat-arrangements"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Пермутации и вариации",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/e/permutations_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пермутация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D0%BC%D1%83%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g8.combinatorics-variations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Факториел и преброяване на възможните места",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/v/factorial-and-counting-seat-arrangements"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Пермутации и вариации",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/e/permutations_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Комбинаторика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%B1%D0%B8%D0%BD%D0%B0%D1%82%D0%BE%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "math.g8.combinatorics-combinations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Факториел и преброяване на възможните места",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/v/factorial-and-counting-seat-arrangements"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Пермутации и вариации",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/e/permutations_1"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Combination",
        "url": "https://en.wikipedia.org/wiki/Combination"
      }
    ],
    "math.g8.combinatorics-modeling": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Факториел и преброяване на възможните места",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/v/factorial-and-counting-seat-arrangements"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Пермутации и вариации",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:osn-komb-ponyatia/x5903b96cf58cdc2a:permutatsii-variatsii-kombinatsii/e/permutations_1"
      }
    ],
    "math.g8.vectors-concept": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение във вектори и скалари",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vektori/x5903b96cf58cdc2a:intro-vektori/v/introduction-to-vectors-and-scalars"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение във вектори",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vektori/x5903b96cf58cdc2a:intro-vektori/e/equivalent-vectors"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вектор",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BA%D1%82%D0%BE%D1%80"
      }
    ],
    "math.g8.vectors-add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане на вектори (начало към край)",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vektori/x5903b96cf58cdc2a:deystvia-s-vektori/v/visually-adding-and-subtracting-vectors"
      }
    ],
    "math.g8.vectors-scalar": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Смесени действия с вектори – задача за любознателните",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vektori/x5903b96cf58cdc2a:umnozhenie-vektor-chislo/v/combined-vector-operations-example"
      }
    ],
    "math.g8.vectors-linear-combination": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Смесени действия с вектори – задача за любознателните",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vektori/x5903b96cf58cdc2a:umnozhenie-vektor-chislo/v/combined-vector-operations-example"
      }
    ],
    "math.g8.triangles-segments-ratio": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Еднаквост и подобност – основен пример",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:proportsionalni-otsechki/v/sat-math-s6-easier"
      }
    ],
    "math.g8.triangles-midline": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Триъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g8.triangles-centroid": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Медиани и медицентрове на триъгълници (2D доказателство)",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:trig-trapets/x5903b96cf58cdc2a:medicent-trig/v/triangle-medians-and-centroids-2d-proof"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Медицентър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%B4%D0%B8%D1%86%D0%B5%D0%BD%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g8.triangles-isosceles-trapezoid": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трапец",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BF%D0%B5%D1%86"
      }
    ],
    "math.g8.triangles-trapezoid-midline": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трапец",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BF%D0%B5%D1%86"
      }
    ],
    "math.g8.triangles-proofs": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Necessity and sufficiency",
        "url": "https://en.wikipedia.org/wiki/Necessity_and_sufficiency"
      }
    ],
    "math.g8.sqrt-irrational": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво са рационални и ирационални числа",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/v/introduction-to-rational-and-irrational-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Класифициране на числа: рационални и ирационални",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/e/recognizing-rational-and-irrational-numbers"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ирационално число",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%80%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%BE_%D1%87%D0%B8%D1%81%D0%BB%D0%BE"
      }
    ],
    "math.g8.sqrt-concept": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво са рационални и ирационални числа",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/v/introduction-to-rational-and-irrational-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Класифициране на числа: рационални и ирационални",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/e/recognizing-rational-and-irrational-numbers"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Квадратен корен",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B0%D0%B4%D1%80%D0%B0%D1%82%D0%B5%D0%BD_%D0%BA%D0%BE%D1%80%D0%B5%D0%BD"
      }
    ],
    "math.g8.sqrt-compare": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Приблизително изчисляване на квадратни корени",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:sravnyavane-kv-koreni/v/approximating-square-roots-2"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Приблизително изчисляване на квадратни корени",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:sravnyavane-kv-koreni/e/square_roots_2"
      }
    ],
    "math.g8.sqrt-approx": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво са рационални и ирационални числа",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/v/introduction-to-rational-and-irrational-numbers"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Класифициране на числа: рационални и ирационални",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:irats-chisla-kv-koren/e/recognizing-rational-and-irrational-numbers"
      }
    ],
    "math.g8.sqrt-operations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на изрази под корен (събиране)",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:deystvia-kv-koreni/v/adding-and-simplifying-radicals"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратен корен от число, повдигнато на квадрат",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:deystvia-kv-koreni/e/square-root-of-a-square"
      }
    ],
    "math.g8.sqrt-rationalize": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към рационализиране на знаменателя",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:ratsionalizirane-kv-koreni/v/how-to-rationalize-a-denominator"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Рационализиране на знаменател, съдържащ квадратен корен",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadraten-koren/x5903b96cf58cdc2a:ratsionalizirane-kv-koreni/e/rationalize-the-denominator-with-a-square-root"
      }
    ],
    "math.g8.quadratic-incomplete": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на уравнения, при които произведение от линейни множители е равно на нула",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:nepalni-kvad-uravneniya/v/zero-product-property"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на уравнения, при които произведение от линейни множители е равно на нула",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:nepalni-kvad-uravneniya/e/zero-product-property"
      }
    ],
    "math.g8.quadratic-formula": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула за намиране на корените на квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formula-koreni-kvad-uravnenie/v/using-the-quadratic-formula"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула за намиране на корените на квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formula-koreni-kvad-uravnenie/e/quadratic_equation"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Квадратно уравнение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B0%D0%B4%D1%80%D0%B0%D1%82%D0%BD%D0%BE_%D1%83%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.g8.quadratic-short-formula": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула за намиране на корените на квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formula-koreni-kvad-uravnenie/v/using-the-quadratic-formula"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула за намиране на корените на квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formula-koreni-kvad-uravnenie/e/quadratic_equation"
      }
    ],
    "math.g8.quadratic-factor": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разлагане на квадратни тричлени като (x+a)(x+b)",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:razlagane-mnogochleni-mnozhiteli/x8cb206e4b6d66278:razlagane-kvadraten-trichlen-na-mnozhiteli/v/factoring-simple-quadratic-expression"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Загрявка: въведение в разлагане на квадратни изрази",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:razlagane-mnogochleni-mnozhiteli/x8cb206e4b6d66278:razlagane-kvadraten-trichlen-na-mnozhiteli/e/factor-quadratics-sp"
      }
    ],
    "math.g8.quadratic-vieta": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формули на Виет за квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formuli-viet/e/vietas-formula-for-quadratic-equation"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула на Виет за квадратно уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:formuli-viet/a/vietas-formula-for-quadratic-equations"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Формули на Виет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%80%D0%BC%D1%83%D0%BB%D0%B8_%D0%BD%D0%B0_%D0%92%D0%B8%D0%B5%D1%82"
      }
    ],
    "math.g8.quadratic-biquadratic": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Quartic function",
        "url": "https://en.wikipedia.org/wiki/Quartic_function"
      }
    ],
    "math.g8.quadratic-higher-degree": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Algebraic equation",
        "url": "https://en.wikipedia.org/wiki/Algebraic_equation"
      }
    ],
    "math.g8.quadratic-word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача за квадратни функции: топка",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:modelirane-s-kvad-uravnenia/v/application-problem-with-quadratic-formula"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи с квадратни функции (нормален вид)",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:kvadratni-uravnenia/x5903b96cf58cdc2a:modelirane-s-kvad-uravnenia/e/key-features-quadratics"
      }
    ],
    "math.g8.circle-positions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Речник за окръжности",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vzaimni-polozhenia/v/language-and-notation-of-the-circle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Точки вътре/извън/от дадена окръжност – за любознателните",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vzaimni-polozhenia/e/geometry-problems-on-the-coordinate-plane"
      }
    ],
    "math.g8.circle-two-circles": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Взаимно положение на две окръжности",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vzaimno-polozhenie-na-dve-okrazhnosti/e/relative-positions-of-two-circles"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Взаимно положение на две окръжности",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vzaimno-polozhenie-na-dve-okrazhnosti/a/position-of-two-circles"
      }
    ],
    "math.g8.circle-tangent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателство: Радиусът е перпендикулярен на допирателната права",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:dopiratelni/v/proving-radius-is-perpendicular-to-tangent-line"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Допирателна към окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:dopiratelni/e/tangent-lines-to-circles"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Допирателна",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%BF%D0%B8%D1%80%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0"
      }
    ],
    "math.g8.circle-chords-arcs": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателство: перпендикулярен към хорда радиус разполовява хордата",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:diameter-horda/v/perpendicular-radius-bisects-chord"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Хорда и диаметър на окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:diameter-horda/e/chords-and-diameters-of-a-circle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хорда",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%BE%D1%80%D0%B4%D0%B0"
      }
    ],
    "math.g8.circle-central-inscribed": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Централни ъгли, вписани ъгли и дъги от окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:zadachi-tsentralni-vpisani-ygli-dygi-okryzhnost/e/central-angles-inscribed-angles-and-arcs-of-a-circle"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Централен ъгъл, вписан ъгъл и дъга от окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:zadachi-tsentralni-vpisani-ygli-dygi-okryzhnost/a/central-angles-inscribed-angles-and-arc-of-a-circle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вписан ъгъл",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BF%D0%B8%D1%81%D0%B0%D0%BD_%D1%8A%D0%B3%D1%8A%D0%BB"
      }
    ],
    "math.g8.circle-other-angles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вписани ъгли",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vpisani-agli/v/inscribed-angles-exercise-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вписани ъгли",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:vpisani-agli/e/inscribed_angles_1"
      }
    ],
    "math.g8.circle-common-tangents": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателство: Радиусът е перпендикулярен на допирателната права",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:dopiratelni/v/proving-radius-is-perpendicular-to-tangent-line"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Допирателна към окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:okrazhnost/x5903b96cf58cdc2a:dopiratelni/e/tangent-lines-to-circles"
      }
    ],
    "math.g8.rational-expr-domain": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на рационални изрази: общи двучленни множители",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:ratsionalni-drobi/v/simplifying-rational-expressions-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в рационални алгебрични изрази",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:ratsionalni-drobi/e/introduction-to-rational-algebraic-expressions"
      }
    ],
    "math.g8.rational-expr-simplify": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на рационални изрази",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:osnovno-svoystvo-ratsionalni-drobi/v/simplifying-rational-expressions-introduction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на рационални изрази",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:osnovno-svoystvo-ratsionalni-drobi/e/simplifying_rational_expressions_2"
      }
    ],
    "math.g8.rational-expr-add-sub": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане на рационални изрази: еднакви знаменатели",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:deystvia-ratsionalni-drobi-1/v/adding-and-subtracting-rational-expressions-with-like-denominators"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Събиране и изваждане рационални изрази: еднакви знаменатели",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:deystvia-ratsionalni-drobi-1/e/adding_and_subtracting_rational_expressions"
      }
    ],
    "math.g8.rational-expr-mult-div": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Действия с дробни изрази",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:deystvia-ratsionalni-drobi-2/v/algebraic-expressions-with-fraction-division"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Действия с дробни изрази",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:deystvia-ratsionalni-drobi-2/e/nested-fractions"
      }
    ],
    "math.g8.rational-expr-transform": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Анализиране представянето на многочлени",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:tazhdestveni-izrazi/x912058447d68de3d:tazhdestva/v/analyzing-polynomial-manipulations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Тъждества с многочлени",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:tazhdestveni-izrazi/x912058447d68de3d:tazhdestva/e/polynomial-identities"
      }
    ],
    "math.g8.rational-expr-fractional-eq": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към рационални уравнения",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:drobni-uravnenia/v/rational-equation-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към рационални уравнения",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:drobni-uravnenia/e/linear_equations_4"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Rational function",
        "url": "https://en.wikipedia.org/wiki/Rational_function"
      }
    ],
    "math.g8.rational-expr-eq-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача за работа. Моделиране с рационално уравнение",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:ratsionalni-izrazi/x5903b96cf58cdc2a:modelirane-drobni-uravnenia/v/applying-rational-equations-1"
      }
    ],
    "math.g8.inscribed-circumcircle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Център на описаната окръжност на триъгълник",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:okr-opisana-okolo-trig/v/circumcenter-of-a-triangle"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Описана окръжност около триъгълник",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:okr-opisana-okolo-trig/a/circumscribed-circle-of-a-triangle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Описана окръжност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B8%D1%81%D0%B0%D0%BD%D0%B0_%D0%BE%D0%BA%D1%80%D1%8A%D0%B6%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g8.inscribed-incircle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разстояние между точка и права",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:vpisana-v-trig-okr/v/point-line-distance-and-angle-bisectors"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Прилагане на свойствата на вписана и описана окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:vpisana-v-trig-okr/e/problems-applying-the-properties-of-incircles-and-circumcircles"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вписана окръжност",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BF%D0%B8%D1%81%D0%B0%D0%BD%D0%B0_%D0%BE%D0%BA%D1%80%D1%8A%D0%B6%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g8.inscribed-orthocenter": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Общ ортоцентър и медицентър",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:zabelezhitelni-tochki/v/common-orthocenter-and-centroid"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ортоцентър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D1%82%D0%BE%D1%86%D0%B5%D0%BD%D1%82%D1%8A%D1%80"
      }
    ],
    "math.g8.inscribed-excircle": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Външновписана окръжност",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%BD%D1%88%D0%BD%D0%BE%D0%B2%D0%BF%D0%B8%D1%81%D0%B0%D0%BD%D0%B0_%D0%BE%D0%BA%D1%80%D1%8A%D0%B6%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g8.inscribed-cyclic-quad": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вписани четириъгълници - доказателство",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:chetiriagalnik-vpisan-v-okr/v/proving-the-opposite-angles-of-inscribed-quadrilateral-are-supplementary"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Четириъгълник, вписан в окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:chetiriagalnik-vpisan-v-okr/e/circumcircle-of-a-quadrilateral"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cyclic quadrilateral",
        "url": "https://en.wikipedia.org/wiki/Cyclic_quadrilateral"
      }
    ],
    "math.g8.inscribed-tangential-quad": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Геометрични построения: квадрат, вписан в окръжност",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:chetiriagalnik-opisan-okolo-okr/v/constructing-square-inscribed-in-circle"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи: описани фигури",
        "url": "https://bg.khanacademy.org/math/8-klas/x5903b96cf58cdc2a:vpisani-opisani-mnogoagalnitsi/x5903b96cf58cdc2a:chetiriagalnik-opisan-okolo-okr/a/challenge-problems-perimeter-of-circumscribing-shapes"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Tangential quadrilateral",
        "url": "https://en.wikipedia.org/wiki/Tangential_quadrilateral"
      }
    ],
    "math.g8.logic-connectives": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логическа операция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g8.logic-necessary-sufficient": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Necessity and sufficiency",
        "url": "https://en.wikipedia.org/wiki/Necessity_and_sufficiency"
      }
    ],
    "math.g9.probability-sets": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сечение и обединение на множества",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:uvod-v-teoriyata-na-mnozhestvata/v/intersection-and-union-of-sets"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Операции с множества",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:uvod-v-teoriyata-na-mnozhestvata/e/basic_set_notation"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Множество",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BD%D0%BE%D0%B6%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "math.g9.probability-classical": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в класическа (теоретична) вероятност",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:klasicheska-veroyatnost/v/basic-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:klasicheska-veroyatnost/e/probability_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вероятност",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D1%80%D0%BE%D1%8F%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g9.probability-combinatorial": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност и комбинации (част 1 от 2)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-i-kombinatorika/v/probability-using-combinations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност с пермутации, вариации и комбинации",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-i-kombinatorika/e/probability_with_perm_comb"
      }
    ],
    "math.g9.probability-complement": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност при хвърлянето на монета",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-na-protivopolozhno-sabitie/v/getting-at-least-one-heads"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност на събития, свързани с експерименти",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-na-protivopolozhno-sabitie/a/probability-of-events-related-to-experiments"
      }
    ],
    "math.g9.probability-union": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност при хвърлянето на монета",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-na-protivopolozhno-sabitie/v/getting-at-least-one-heads"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Вероятност на събития, свързани с експерименти",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:veroyatnosti-kombinatorika/xee41df55c1c831f0:veroyatnost-na-protivopolozhno-sabitie/a/probability-of-events-related-to-experiments"
      }
    ],
    "math.g9.functions-concept": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е множество от стойности на функция?",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:funktsii/xee41df55c1c831f0:funktsiya-definitsionno-i-funktsionalno-mnozhestvo/v/range-of-a-function"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на дефиниционното множество и множеството от стойности по графика на функция",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:funktsii/xee41df55c1c831f0:funktsiya-definitsionno-i-funktsionalno-mnozhestvo/e/domain_and_range_0.5"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g9.functions-graph-point": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Графика на функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D1%84%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g9.functions-linear": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графика от уравнение на права по дадени ъглов коефициент и пресечна точка",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-lineyna-funktsiya/v/graphing-a-line-in-slope-intercept-form"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графично изобразяване на уравнение на права по дадени ъглов коефициент и пресечна точка",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-lineyna-funktsiya/e/graph-from-slope-intercept-equation"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Линейна функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D0%BD%D0%B5%D0%B9%D0%BD%D0%B0_%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g9.functions-quadratic-basic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е вид с отделен точен квадрат (\"параболичен\" вид)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya-parabolichen-vid/v/vertex-form-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Загрявка: построяване на графиката на квадратна функция във вида с отделен точен квадрат (",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya-parabolichen-vid/e/graphing-quadratics-in-vertex-form-warmup"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Парабола",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%B0%D0%B1%D0%BE%D0%BB%D0%B0"
      }
    ],
    "math.g9.functions-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в параболи",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya/v/parabolas-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в параболи",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya/e/parabolas-intro"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Парабола",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%B0%D0%B1%D0%BE%D0%BB%D0%B0"
      }
    ],
    "math.g9.functions-extremum": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е вид с отделен точен квадрат (\"параболичен\" вид)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya-parabolichen-vid/v/vertex-form-intro"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Загрявка: построяване на графиката на квадратна функция във вида с отделен точен квадрат (",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:grafika-na-funktsiya/xee41df55c1c831f0:grafika-na-kvadratna-funktsiya-parabolichen-vid/e/graphing-quadratics-in-vertex-form-warmup"
      }
    ],
    "math.g9.functions-graphical-solve": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графично представяне на уравнения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:za-naprednali-9-klas/xee41df55c1c831f0:grafichno-predstavyane-reshenia/v/interpreting-equations-graphically-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графично представяне на уравнения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:za-naprednali-9-klas/xee41df55c1c831f0:grafichno-predstavyane-reshenia/e/systems-of-nonlinear-equations"
      }
    ],
    "math.g9.linear-systems-two-var-eq": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в линейни уравнения с две неизвестни",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:lineyni-uravneniya-s-dve-neizvestni/v/2-variable-linear-equations-graphs"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решения на уравнения с две неизвестни",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:lineyni-uravneniya-s-dve-neizvestni/e/plugging_in_values"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Система линейни уравнения",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0_%D0%BB%D0%B8%D0%BD%D0%B5%D0%B9%D0%BD%D0%B8_%D1%83%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%BD%D0%B8%D1%8F"
      }
    ],
    "math.g9.linear-systems-substitution": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от уравнения със заместване: 2y=x+7 и x=y-4",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:sistemi-lineini-uravneniya-s-dve-neizvestni-reshavane-chrez-zamestvane/v/the-substitution-method"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от уравнения със заместване",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:sistemi-lineini-uravneniya-s-dve-neizvestni-reshavane-chrez-zamestvane/e/systems_of_equations_with_substitution"
      }
    ],
    "math.g9.linear-systems-elimination": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от уравнения с елиминиране: x-4y=-18 & -x+3y=11",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:reshavane-sistemi-lineyni-uravneniya-sabirane/v/simple-elimination-practice"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от уравнения с елиминиране",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:reshavane-sistemi-lineyni-uravneniya-sabirane/e/systems_of_equations_with_elimination_0.5"
      }
    ],
    "math.g9.linear-systems-solutions-count": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изследване на броя на решенията на система линейни уравнения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:broy-resheniya-na-sistema-lineyni-uravneniya/v/inconsistent-systems-of-equations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Брой на графичните решения на система от уравнения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:broy-resheniya-na-sistema-lineyni-uravneniya/e/graphical-solutions-to-systems"
      }
    ],
    "math.g9.linear-systems-word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи със системи от уравнения: ходене и каране",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:modelirane-sistemi-lineyni-uravneniya/v/system-of-equations-distances-word-problem"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Словесни задачи за системи от уравнения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-lineyni-uravneniya-s-dve-neizvestni/xee41df55c1c831f0:modelirane-sistemi-lineyni-uravneniya/e/understanding-systems-of-equations-word-problems"
      }
    ],
    "math.g9.quadratic-systems-linear-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от втора степен: графично решение",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-uravneniya-vtora-stepen-dve-neizvestni/xee41df55c1c831f0:reshavane-na-sistemi-ot-vtora-stepen/v/non-linear-systems-of-equations-1"
      }
    ],
    "math.g9.quadratic-systems-two-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от втора степен: графично решение",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-uravneniya-vtora-stepen-dve-neizvestni/xee41df55c1c831f0:reshavane-na-sistemi-ot-vtora-stepen/v/non-linear-systems-of-equations-1"
      }
    ],
    "math.g9.quadratic-systems-word-problems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от втора степен: графично решение",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:sistemi-uravneniya-vtora-stepen-dve-neizvestni/xee41df55c1c831f0:reshavane-na-sistemi-ot-vtora-stepen/v/non-linear-systems-of-equations-1"
      }
    ],
    "math.g9.similarity-thales": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Еднаквост и подобност – основен пример",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:proportsionalni-otsechki/v/sat-math-s6-easier"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теорема на Талес",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BE%D1%80%D0%B5%D0%BC%D0%B0_%D0%BD%D0%B0_%D0%A2%D0%B0%D0%BB%D0%B5%D1%81"
      }
    ],
    "math.g9.similarity-concept": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на подобни триъгълници",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:zadachi-s-podobni-triagalnitsi/v/similarity-example-problems"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на подобни триъгълници (основи)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:zadachi-s-podobni-triagalnitsi/e/solving_similar_triangles_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Подобие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B4%D0%BE%D0%B1%D0%B8%D0%B5"
      }
    ],
    "math.g9.similarity-criteria": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в подобие на триъгълници",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:priznatsi-za-podobie-na-dva-triagalnika/v/similar-triangle-basics"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на подобни триъгълници: два ъгъла",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:priznatsi-za-podobie-na-dva-triagalnika/e/similar_triangles_1"
      }
    ],
    "math.g9.similarity-areas": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на подобни триъгълници",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:zadachi-s-podobni-triagalnitsi/v/similarity-example-problems"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на подобни триъгълници (основи)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:zadachi-s-podobni-triagalnitsi/e/solving_similar_triangles_1"
      }
    ],
    "math.g9.similarity-bisector": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към теоремата за ъглополовящата",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:svoystvo-aglopolovyashti/v/angle-bisector-theorem-proof"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на триъгълници: теорема за ъглополовящата",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:podobni-triagalnitsi/xee41df55c1c831f0:svoystvo-aglopolovyashti/e/angle_bisector_theorem"
      }
    ],
    "math.g9.inequalities-intervals": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Построяване на графики на неравенства",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:predstavyane-reshenia-lineyno-neravenstvo/v/plotting-inequalities-on-a-number-line"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Построяване на графики на неравенства",
        "url": "https://bg.khanacademy.org/math/7-klas/x8cb206e4b6d66278:neravenstva/x8cb206e4b6d66278:predstavyane-reshenia-lineyno-neravenstvo/e/inequalities_on_a_number_line"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Интервал (математика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%B2%D0%B0%D0%BB_(%D0%BC%D0%B0%D1%82%D0%B5%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.g9.inequalities-linear-systems": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи неравенства: ИЛИ",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:sistemi-lineini-neravenstva-s-edno-neizvestno/v/compund-inequalities"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Системи от неравенства",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:sistemi-lineini-neravenstva-s-edno-neizvestno/e/compound_inequalities"
      }
    ],
    "math.g9.inequalities-product": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Inequality (mathematics)",
        "url": "https://en.wikipedia.org/wiki/Inequality_(mathematics)"
      }
    ],
    "math.g9.inequalities-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства: графичен подход",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:metod-na-intervalite/v/quadratic-inequalities-visual-explanation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на нулите на многочлени (разложен вид)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:metod-na-intervalite/e/using-zeros-to-graph-polynomials"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Inequality (mathematics)",
        "url": "https://en.wikipedia.org/wiki/Inequality_(mathematics)"
      }
    ],
    "math.g9.inequalities-interval-method": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства: графичен подход",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:metod-na-intervalite/v/quadratic-inequalities-visual-explanation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на нулите на многочлени (разложен вид)",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:metod-na-intervalite/e/using-zeros-to-graph-polynomials"
      }
    ],
    "math.g9.inequalities-fractional": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:ratsionalni-neravenstva/xee41df55c1c831f0:kvadratni-i-drobni-neravenstva/v/quadratic-inequality-example"
      }
    ],
    "math.g9.metric-pythagoras": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Запознаване с питагоровата теорема",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:teorema-na-pitagor/v/the-pythagorean-theorem"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Питагорова теорема",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D1%82%D0%B0%D0%B3%D0%BE%D1%80%D0%BE%D0%B2%D0%B0_%D1%82%D0%B5%D0%BE%D1%80%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.g9.metric-right-triangle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача с питагоровата теорема: рибарска лодка",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-pravoagalen-triagalnik/v/pythagorean-theorem-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Питагоровата теорема - текстови задачи",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-pravoagalen-triagalnik/e/pythagorean-theorem-word-problems--basic"
      }
    ],
    "math.g9.metric-figures": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Питагорова теорема в равнобедрен триъгълник",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-ravnobedren-triagalnik/v/pythagorean-theorem-with-right-triangle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери страните на равнобедрен триъгълник с питагоровата теорема",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-ravnobedren-triagalnik/e/use-pythagorean-theorem-to-find-side-lengths-on-isosceles-triangles"
      }
    ],
    "math.g9.metric-circle": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Power of a point",
        "url": "https://en.wikipedia.org/wiki/Power_of_a_point"
      }
    ],
    "math.g9.metric-distance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разстояние",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D1%81%D1%82%D0%BE%D1%8F%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.g9.trig-definitions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в тригонометричните отношения",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:trigonometrichni-funktsii/xee41df55c1c831f0:trigonometrichni-funktsii-na-ost-r--l/v/basic-trigonometry"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Тригонометрични отношения в правоъгълни триъгълници",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:trigonometrichni-funktsii/xee41df55c1c831f0:trigonometrichni-funktsii-na-ost-r--l/e/trigonometry_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тригонометрична функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%87%D0%BD%D0%B0_%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g9.trig-special-angles": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Стойности на тригонометричните функции от π/4",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:stoynosti-trig-funktsii-spetsialni-agli/v/solving-triangle-unit-circle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Стойности на тригонометричните функции от някои специални ъгли",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:stoynosti-trig-funktsii-spetsialni-agli/e/trigonometric-functions-of-special-angles"
      }
    ],
    "math.g9.trig-identities": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в основно тригонометрично тъждество",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:trigonometrichni-funktsii/xee41df55c1c831f0:osnovni-zavisimosti-trigonometrichni-funktsii/v/pythagorean-trig-identity-from-soh-cah-toa"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Зависимости между страните и ъглите в правоъгълния триъгълник",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:trigonometrichni-funktsii/xee41df55c1c831f0:osnovni-zavisimosti-trigonometrichni-funktsii/e/relationships-between-sides-and-angles-in-a-right-triangle"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тригонометрични тъждества",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%87%D0%BD%D0%B8_%D1%82%D1%8A%D0%B6%D0%B4%D0%B5%D1%81%D1%82%D0%B2%D0%B0"
      }
    ],
    "math.g9.trig-solve-right": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстова задача с питагоровата теорема: рибарска лодка",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-pravoagalen-triagalnik/v/pythagorean-theorem-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Питагоровата теорема - текстови задачи",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-pravoagalen-triagalnik/e/pythagorean-theorem-word-problems--basic"
      }
    ],
    "math.g9.trig-applications": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Питагорова теорема в равнобедрен триъгълник",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-ravnobedren-triagalnik/v/pythagorean-theorem-with-right-triangle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намери страните на равнобедрен триъгълник с питагоровата теорема",
        "url": "https://bg.khanacademy.org/math/9-klas/xee41df55c1c831f0:metrichni-zavisimosti-mezhdu-otsechki/xee41df55c1c831f0:reshavane-na-ravnobedren-triagalnik/e/use-pythagorean-theorem-to-find-side-lengths-on-isosceles-triangles"
      }
    ],
    "math.g9.logic-quantifiers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Квантор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B2%D0%B0%D0%BD%D1%82%D0%BE%D1%80"
      }
    ],
    "math.g9.logic-equivalent-transforms": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неравенства с променливи от двете страни",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:neravenstva/x912058447d68de3d:ekvivalentni-preobrazuvaniya/v/multi-step-inequalities-3"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Неравенства в две стъпки",
        "url": "https://bg.khanacademy.org/math/7-klas-nvo/x912058447d68de3d:neravenstva/x912058447d68de3d:ekvivalentni-preobrazuvaniya/e/solving-2-step-inequalities"
      }
    ],
    "math.g10.irrational-expressions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Дефиниционно множество на ирационална функция",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:iratsionalni-izrazi/v/domain-of-a-radical-function"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Дефиниционно множество на сложни частично определени функции",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:iratsionalni-izrazi/e/determine-the-domain-of-advanced-piecewise-functions"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Коренуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.g10.irrational-transform": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на квадратни корени (променливи)",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:preobrazuvane-na-iratsionalni-izrazi/v/simplifying-square-roots-comment-response"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Опростяване на квадратни корени (променливи)",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:preobrazuvane-na-iratsionalni-izrazi/e/multiplying_radicals"
      }
    ],
    "math.g10.irrational-equations": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към ирационални уравнения и чужди корени",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:iratsionalni-uravneniya-s-edin-i-dva-kvadratni-radikala/v/extraneous-solutions-to-radical-equations"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в уравнения, съдържащи квадратен корен",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:iratsionalni-uravneniya-s-edin-i-dva-kvadratni-radikala/e/solve-square-root-equations-basic"
      }
    ],
    "math.g10.irrational-equations-two": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в уравнения, съдържащи квадратен корен",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:chuzhdi-koreni-na-iratsionalnite-uravneniya/v/extraneous-solutions-of-radical-equations"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Чужди корени в ирационални уравнения",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:iratsionalni-izrazi-iratsionalni-uravnenia/x3076d29e95acc119:chuzhdi-koreni-na-iratsionalnite-uravneniya/a/analyzing-extraneous-solutions-of-square-root-equations"
      }
    ],
    "math.g10.progressions-sequences": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в числовите редици",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:chislova-reditsa/v/explicit-and-recursive-definitions-of-sequences"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Числови редици",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:chislova-reditsa/e/understanding-sequences"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Редица",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B4%D0%B8%D1%86%D0%B0"
      }
    ],
    "math.g10.progressions-arithmetic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в аритметичните прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:aritmetichna-progresia-formula-obsht-chlen/v/arithmetic-sequences"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Продължаване на аритметични прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:aritmetichna-progresia-formula-obsht-chlen/e/arithmetic_sequences_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аритметична прогресия",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%80%D0%B8%D1%82%D0%BC%D0%B5%D1%82%D0%B8%D1%87%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B5%D1%81%D0%B8%D1%8F"
      }
    ],
    "math.g10.progressions-arithmetic-sum": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към сума на членовете на аритметична прогресия",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:formula-sbor-ot-parvite-n-chlena/v/sum-of-arithmetic-sequence-arithmetic-series"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Суми от членовете на аритметични прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:formula-sbor-ot-parvite-n-chlena/e/arithmetic_series"
      }
    ],
    "math.g10.progressions-geometric": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Използване на явните формули на геометрични прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:formuli-geom-progresia/v/using-explicit-formulas-of-geometric-sequences"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Явни формули за задаване на геометрични прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:formuli-geom-progresia/e/sequences-as-functions"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Геометрична прогресия",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%87%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B5%D1%81%D0%B8%D1%8F"
      }
    ],
    "math.g10.progressions-geometric-sum": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Формула за сумата на крайна геометрична прогресия",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:sbor-parvite-n-chlena-geom-progresia/v/deriving-formula-for-sum-of-finite-geometric-series"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Суми на краен брой членове на геометрични прогресии",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:sbor-parvite-n-chlena-geom-progresia/e/geometric-series--1"
      }
    ],
    "math.g10.progressions-interest": [
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи със сложна лихва",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:progresii/x3076d29e95acc119:zadachi-s-prosta-slozhna-lihva/e/compound-interest-problems"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Анатоцизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BD%D0%B0%D1%82%D0%BE%D1%86%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "math.g10.statistics-population-sample": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Срочна застраховка \"Живот\"",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:otsenyavane-neizvesten-dyal/v/term-life-insurance-and-death-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Математическо очакване с емпирични вероятности",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:otsenyavane-neizvesten-dyal/e/expected-value-with-empirical-probabilities"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Sampling (statistics)",
        "url": "https://en.wikipedia.org/wiki/Sampling_(statistics)"
      }
    ],
    "math.g10.statistics-central": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в статистиката: Средна стойност, медиана и мода",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:statistika-i-obrabotka-na-danni/x3076d29e95acc119:tsentralni-tendentsii/v/statistics-intro-mean-median-and-mode"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Средноаритметично, медиана и мода",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:statistika-i-obrabotka-na-danni/x3076d29e95acc119:tsentralni-tendentsii/e/mean_median_and_mode"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Медиана (статистика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%B4%D0%B8%D0%B0%D0%BD%D0%B0_(%D1%81%D1%82%D0%B0%D1%82%D0%B8%D1%81%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "math.g10.triangle-solving-trig-0-180": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Единична окръжност",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:trigonom-funkcii-obobshten-ugul-radian/v/unit-circle-definition-of-trig-functions-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Радиани и градуси",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:trigonom-funkcii-obobshten-ugul-radian/e/degrees_to_radians"
      }
    ],
    "math.g10.triangle-solving-sine-law": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказване на синусовата теорема",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:sinusova-teorema/v/proof-law-of-sines"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Синусова теорема",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BD%D1%83%D1%81%D0%BE%D0%B2%D0%B0_%D1%82%D0%B5%D0%BE%D1%80%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.g10.triangle-solving-cosine-law": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказателство на косинусовата теорема",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:kosinusova-teorema/v/law-of-cosines"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задачи за решаване на произволен триъгълник чрез косинусовата теорема",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:kosinusova-teorema/e/law_of_cosines"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Косинусова теорема",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%81%D0%B8%D0%BD%D1%83%D1%81%D0%BE%D0%B2%D0%B0_%D1%82%D0%B5%D0%BE%D1%80%D0%B5%D0%BC%D0%B0"
      }
    ],
    "math.g10.triangle-solving-medians-bisectors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ъглополовяща",
        "url": "https://bg.wikipedia.org/wiki/%D0%AA%D0%B3%D0%BB%D0%BE%D0%BF%D0%BE%D0%BB%D0%BE%D0%B2%D1%8F%D1%89%D0%B0"
      }
    ],
    "math.g10.triangle-solving-area": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране лицето на триъгълник чрез радиуса на описаната окръжност: доказателство",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:formuli-za-litse-triagalnik/v/area-circumradius-formula-proof"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на лице на триъгълник с Хероновата формула - част 1",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:reshavane-na-triagalnik/x3076d29e95acc119:formuli-za-litse-triagalnik/e/finding-area-of-triangle-using-heron-s-formula"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Херонова формула",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B5%D1%80%D0%BE%D0%BD%D0%BE%D0%B2%D0%B0_%D1%84%D0%BE%D1%80%D0%BC%D1%83%D0%BB%D0%B0"
      }
    ],
    "math.g10.stereometry-lines-planes": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на равнини в пространството",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-stereometriata/x3076d29e95acc119:pravi-i-ravnini-v-prostranstvoto/v/specifying-planes-in-three-dimensions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Точки, прави и равнини",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-stereometriata/x3076d29e95acc119:pravi-i-ravnini-v-prostranstvoto/e/points_lines_and_planes"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стереометрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B5%D1%80%D0%B5%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F"
      }
    ],
    "math.g10.stereometry-angles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Двустенен ъгъл",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B2%D1%83%D1%81%D1%82%D0%B5%D0%BD%D0%B5%D0%BD_%D1%8A%D0%B3%D1%8A%D0%BB"
      }
    ],
    "math.g10.stereometry-projection": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ортогонална проекция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D1%82%D0%BE%D0%B3%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g10.stereometry-prism": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Какво е обем",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:obem-prizma-piramida-pregovor/v/how-we-measure-volume"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Обем на правоъгълен паралелепипед",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:obem-prizma-piramida-pregovor/e/volume_1"
      }
    ],
    "math.g10.stereometry-pyramid": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на повърхнина с помощта на развивка: триъгълна призма",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:litse-povarhnina-prizma-piramida-pregovor/v/finding-surface-area-using-net"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на повърхнина",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:litse-povarhnina-prizma-piramida-pregovor/e/surface-areas"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Pyramid (geometry)",
        "url": "https://en.wikipedia.org/wiki/Pyramid_(geometry)"
      }
    ],
    "math.g10.stereometry-cylinder-cone": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на често срещани тримерни тела",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:tsilindar-konus-sfera-kalbo/v/recognizing-common-3d-shapes"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на геометрични тела (тримерни фигури)",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:tsilindar-konus-sfera-kalbo/e/identify-geometric-solids--3d-figures-"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конус",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%83%D1%81"
      }
    ],
    "math.g10.stereometry-sphere": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Разпознаване на често срещани тримерни тела",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:tsilindar-konus-sfera-kalbo/v/recognizing-common-3d-shapes"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Определяне на геометрични тела (тримерни фигури)",
        "url": "https://bg.khanacademy.org/math/10-klas/x3076d29e95acc119:elementi-ot-steriometriyata/x3076d29e95acc119:tsilindar-konus-sfera-kalbo/e/identify-geometric-solids--3d-figures-"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сфера",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%84%D0%B5%D1%80%D0%B0"
      }
    ],
    "math.g11.powers-logs-nth-root": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Корен пети",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:koren-n-svoistva/v/5th-roots"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Четвърти и пети корен",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:koren-n-svoistva/e/radicals"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Коренуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.g11.powers-logs-irrational-transform": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Преобразуване на изрази със степени като A⋅Bᵗ",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:preobrazuvane-iracionalni-izrazi/v/simplifying-an-exponential-expression"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Еквивалентни изрази, съдържащи степени",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:preobrazuvane-iracionalni-izrazi/e/equivalent-forms-of-expressions-with-variable-exponents"
      }
    ],
    "math.g11.powers-logs-power-graphs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кубичен корен",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%83%D0%B1%D0%B8%D1%87%D0%B5%D0%BD_%D0%BA%D0%BE%D1%80%D0%B5%D0%BD"
      }
    ],
    "math.g11.powers-logs-rational-exponent": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към степени с рационални степенни показатели",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:stepen-racion-pokazatel-svoistva/v/basic-fractional-exponents"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Степени с дробни степенни показатели",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:stepen-racion-pokazatel-svoistva/e/exponents_3"
      }
    ],
    "math.g11.powers-logs-exponential-function": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графика на показателна функция",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:pokazatelna-funkcia-grafika/v/graphing-exponential-functions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графики на показателни функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:stepen/x08468fe00892ce7f:pokazatelna-funkcia-grafika/e/graphs-of-exponential-functions"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Показателна функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D0%B0%D0%B7%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g11.powers-logs-logarithm": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Логаритми: въведение",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:logarithm/x08468fe00892ce7f:logaritm-intro/v/logarithms"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Изчисляване на логаритми",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:logarithm/x08468fe00892ce7f:logaritm-intro/e/logarithms_1"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логаритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B0%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "math.g11.powers-logs-log-rules": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към свойства на логаритмите (1 от 2)",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:logarithm/x08468fe00892ce7f:logaritmuvane-proizvedenie-chastno-stepen-koren/v/introduction-to-logarithm-properties"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Използвай свойствата на логаритмите",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:logarithm/x08468fe00892ce7f:logaritmuvane-proizvedenie-chastno-stepen-koren/e/logarithms_2"
      }
    ],
    "math.g11.plane-figures-parallelogram": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Успоредник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BF%D0%BE%D1%80%D0%B5%D0%B4%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g11.plane-figures-trapezoid": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на триъгълник с тригонометрия: задача от АМИП (2003 AIME II задача 11)",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:reshavane-geom-zadachi-s-trigonometriya/v/2003-aime-ii-problem-11-avi"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трапец",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BF%D0%B5%D1%86"
      }
    ],
    "math.g11.plane-figures-quadrilateral": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Четириъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%82%D0%B8%D1%80%D0%B8%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g11.plane-figures-regular-polygon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правилен многоъгълник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B8%D0%BB%D0%B5%D0%BD_%D0%BC%D0%BD%D0%BE%D0%B3%D0%BE%D1%8A%D0%B3%D1%8A%D0%BB%D0%BD%D0%B8%D0%BA"
      }
    ],
    "math.g11.trig-radian": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Единична окръжност",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:trigonom-funkcii-obobshten-ugul-radian/v/unit-circle-definition-of-trig-functions-1"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Радиани и градуси",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:trigonom-funkcii-obobshten-ugul-radian/e/degrees_to_radians"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Радиан",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B4%D0%B8%D0%B0%D0%BD"
      }
    ],
    "math.g11.trig-identities": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Доказване на основното тригонометрично тъждество",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:osnovni-trigonometrichni-tujdestva/v/pythagorean-trig-identity-from-unit-circle"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Използване на основното тригонометрично тъждество",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:osnovni-trigonometrichni-tujdestva/e/circles-and-pythagorean-identities"
      }
    ],
    "math.g11.trig-parity-period": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в симетрия на функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:chetnost-nechetnost-periodichnost-trigonom-funkcii/v/function-symmetry"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Четни и нечетни функции: определяне от графика и таблични данни",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:chetnost-nechetnost-periodichnost-trigonom-funkcii/e/even_and_odd_functions"
      }
    ],
    "math.g11.trig-graphs": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Графика на функцията y=sin(x)",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:grafiki-funkcii-sin-cos-tg-cotg/v/we-graph-domain-and-range-of-sine-function"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Чертане на синусоидални функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:grafiki-funkcii-sin-cos-tg-cotg/e/graphs_of_sine_and_cosine"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Синус",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BD%D1%83%D1%81"
      }
    ],
    "math.g11.trig-sum-formulas": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез използване на формулите за функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/v/sine-angle-addition-2"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез формулите за функциите от сбор на ",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/e/applying-angle-addition-formulas"
      }
    ],
    "math.g11.trig-tan-sum": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез използване на формулите за функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/v/sine-angle-addition-2"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез формулите за функциите от сбор на ",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/e/applying-angle-addition-formulas"
      }
    ],
    "math.g11.trig-double-angle": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез използване на формулите за функции",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/v/sine-angle-addition-2"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Намиране на стойностите на тригонометрични функции чрез формулите за функциите от сбор на ",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:trigonometria/x08468fe00892ce7f:formuli-sbor-razlika-ugli-udvoen-ugul/e/applying-angle-addition-formulas"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тригонометрични тъждества",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%87%D0%BD%D0%B8_%D1%82%D1%8A%D0%B6%D0%B4%D0%B5%D1%81%D1%82%D0%B2%D0%B0"
      }
    ],
    "math.g11.trig-sum-to-product": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тригонометрични тъждества",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%87%D0%BD%D0%B8_%D1%82%D1%8A%D0%B6%D0%B4%D0%B5%D1%81%D1%82%D0%B2%D0%B0"
      }
    ],
    "math.g11.probability-conditional": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Запознаване с условна вероятност",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:uslovna-veroyatnost-teorema-umnozhenie-veroyatnosti-nezavisimost/v/introduction-to-dependent-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Условна вероятност",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:uslovna-veroyatnost-teorema-umnozhenie-veroyatnosti-nezavisimost/e/dependent_probability"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Условна вероятност",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BB%D0%BE%D0%B2%D0%BD%D0%B0_%D0%B2%D0%B5%D1%80%D0%BE%D1%8F%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g11.probability-bernoulli": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Комбинирана вероятност на независими събития",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:modeli-mnogokratni-eksperimenti-dva-izhoda-pregovor/v/compound-probability-of-independent-events"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Независими вероятности",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:modeli-mnogokratni-eksperimenti-dva-izhoda-pregovor/e/independent_probability"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Bernoulli trial",
        "url": "https://en.wikipedia.org/wiki/Bernoulli_trial"
      }
    ],
    "math.g11.probability-distributions": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Множество от елементарни събития за дадено сложно събитие",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:razpredelenia-na-veroyatnosti-suma-1-pregovor/v/compound-sample-spaces"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Множество от елементарни събития за дадено сложно събитие",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:veroyatnosti/x08468fe00892ce7f:razpredelenia-na-veroyatnosti-suma-1-pregovor/e/sample-spaces-for-compound-events"
      }
    ],
    "math.g11.probability-geometric-line": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към геометрично разпределени случайни променливи",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:dopalnitelni-materiali/x08468fe00892ce7f:dopalnitelni-geometrichna-veroyatnost/v/geometric-random-variables-introduction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравнение между биномиално и геометрично разпределени променливи",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:dopalnitelni-materiali/x08468fe00892ce7f:dopalnitelni-geometrichna-veroyatnost/e/binomial-vs-geometric-variables"
      }
    ],
    "math.g11.probability-geometric-plane": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение към геометрично разпределени случайни променливи",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:dopalnitelni-materiali/x08468fe00892ce7f:dopalnitelni-geometrichna-veroyatnost/v/geometric-random-variables-introduction"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Сравнение между биномиално и геометрично разпределени променливи",
        "url": "https://bg.khanacademy.org/math/11-klas-bg-obshtoobr/x08468fe00892ce7f:dopalnitelni-materiali/x08468fe00892ce7f:dopalnitelni-geometrichna-veroyatnost/e/binomial-vs-geometric-variables"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Geometric probability",
        "url": "https://en.wikipedia.org/wiki/Geometric_probability"
      }
    ],
    "math.g12.statistics-grouping": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Таблици с честоти и точкови диаграми",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grupirane-danni-histograma/v/frequency-tables-and-dot-plots"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Създаване на точкови диаграми",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grupirane-danni-histograma/e/creating-dot-plots"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хистограма",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D1%81%D1%82%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "math.g12.statistics-cumulative": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Анализиране на диаграма на кумулативната относителна честота",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:graf-predst-kumulativni-chestoti/v/analyzing-a-cumulative-relative-frequency-graph"
      },
      {
        "type": "article",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Задача с диаграма на кумулативна относителна честота",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:graf-predst-kumulativni-chestoti/a/cumulative-relative-frequency-graph-problem"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cumulative frequency analysis",
        "url": "https://en.wikipedia.org/wiki/Cumulative_frequency_analysis"
      }
    ],
    "math.g12.statistics-dispersion": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Идентифициране на извадка и генерална съвкупност",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:harakteristiki-razseivane/v/identifying-a-sample-and-population"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Идентифициране на генерална съвкупност и извадка",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:harakteristiki-razseivane/e/identifying-population-sample"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стандартно отклонение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D0%BD%D0%B4%D0%B0%D1%80%D1%82%D0%BD%D0%BE_%D0%BE%D1%82%D0%BA%D0%BB%D0%BE%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "math.g12.statistics-frequency": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Въведение в класическа (теоретична) вероятност",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:veroyatnost-statisticheska-chestota-440/v/basic-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Експериментална вероятност",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:veroyatnost-statisticheska-chestota-440/e/finding-probability"
      }
    ],
    "math.g12.statistics-sampling": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Срочна застраховка \"Живот\"",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:otsenyavane-neizvesten-dyal/v/term-life-insurance-and-death-probability"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Математическо очакване с емпирични вероятности",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:otsenyavane-neizvesten-dyal/e/expected-value-with-empirical-probabilities"
      }
    ],
    "math.g12.equations-modulus": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решен пример: линейно уравнение с абсолютна стойност с две решения",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:modulni-uravneniya-pregovor/v/absolute-value-equation-example"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на уравнения с абсолютна стойност",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:modulni-uravneniya-pregovor/e/absolute_value_equations"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Абсолютна стойност",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B1%D1%81%D0%BE%D0%BB%D1%8E%D1%82%D0%BD%D0%B0_%D1%81%D1%82%D0%BE%D0%B9%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g12.equations-exp-basic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Експоненциално уравнение с рационален отговор",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-pokazatelni-uravneniya/v/solving-for-a-fractional-exponent"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решавай показателни уравнения, използвайки свойствата на степенните показатели",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-pokazatelni-uravneniya/e/solve-exponential-equations-using-properties-of-exponents--basic-"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Exponential function",
        "url": "https://en.wikipedia.org/wiki/Exponential_function"
      }
    ],
    "math.g12.equations-exp-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Експоненциално уравнение с рационален отговор",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-pokazatelni-uravneniya/v/solving-for-a-fractional-exponent"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решавай показателни уравнения, използвайки свойствата на степенните показатели",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-pokazatelni-uravneniya/e/solve-exponential-equations-using-properties-of-exponents--basic-"
      }
    ],
    "math.g12.equations-log-basic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Логаритмични уравнения: променлива в аргумента",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-logaritmichni-uravneniya/v/solving-logarithmic-equations"
      },
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логаритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B0%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "math.g12.equations-log-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Логаритмични уравнения: променлива в аргумента",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:osnovni-logaritmichni-uravneniya/v/solving-logarithmic-equations"
      }
    ],
    "math.g12.equations-trig-sin-cos": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения от типа sin(x)=d",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/v/sine-solutions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения (основи)",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/e/solve-basic-sinusoidal-equations"
      }
    ],
    "math.g12.equations-trig-tan": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения от типа sin(x)=d",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/v/sine-solutions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения (основи)",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/e/solve-basic-sinusoidal-equations"
      }
    ],
    "math.g12.equations-trig-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения от типа sin(x)=d",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/v/sine-solutions"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Решаване на тригонометрични уравнения (основи)",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:uravneniya-ot-vida-sin-x-a-i-cos-x-a-tg-x-a-cotg-x-a/e/solve-basic-sinusoidal-equations"
      }
    ],
    "math.g12.equations-trig-geometry": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Лице на триъгълник с тригонометрия: задача от АМИП (2003 AIME II задача 11)",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:reshavane-geom-zadachi-s-trigonometriya/v/2003-aime-ii-problem-11-avi"
      }
    ],
    "math.g12.inequalities-modulus": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Абсолютна стойност",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B1%D1%81%D0%BE%D0%BB%D1%8E%D1%82%D0%BD%D0%B0_%D1%81%D1%82%D0%BE%D0%B9%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "math.g12.inequalities-irrational": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Коренуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "math.g12.inequalities-exponential": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Показателна функция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D0%B0%D0%B7%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%84%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "math.g12.inequalities-logarithmic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логаритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B0%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "math.g12.extremal-linear-quadratic": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Връх и ос на симетрия на парабола",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:funktsiya-nai-golyama-i-nai-malka-stoinost/v/quadratic-functions-2"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за графично изобразяване на линейни зависимости",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:funktsiya-nai-golyama-i-nai-malka-stoinost/e/graphing-linear-functions-word-problems"
      },
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Maximum and minimum",
        "url": "https://en.wikipedia.org/wiki/Maximum_and_minimum"
      }
    ],
    "math.g12.extremal-mean-inequalities": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "AM–GM inequality",
        "url": "https://en.wikipedia.org/wiki/AM%E2%80%93GM_inequality"
      }
    ],
    "math.g12.extremal-algebra": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства: графичен подход",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/v/quadratic-inequalities-visual-explanation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за тълкуване на графики",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/e/interpret-features-func-2"
      }
    ],
    "math.g12.extremal-planimetry": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Оптимизация: площ на триъгълник и квадрат (Част 1)",
        "url": "https://bg.khanacademy.org/math/12-klas-profil-modul-3/xb61bd9e6d5c1f4a1:dopalnitelni-materiali/xb61bd9e6d5c1f4a1:ekstremalni-zadachi-v-ravninata-i-prostranstvoto/v/expression-for-combined-area-of-triangle-and-square"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Оптимизация",
        "url": "https://bg.khanacademy.org/math/12-klas-profil-modul-3/xb61bd9e6d5c1f4a1:dopalnitelni-materiali/xb61bd9e6d5c1f4a1:ekstremalni-zadachi-v-ravninata-i-prostranstvoto/e/optimization"
      }
    ],
    "math.g12.extremal-practical": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства: графичен подход",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/v/quadratic-inequalities-visual-explanation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за тълкуване на графики",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/e/interpret-features-func-2"
      }
    ],
    "math.g12.extremal-graphical": [
      {
        "type": "video",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Квадратни неравенства: графичен подход",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/v/quadratic-inequalities-visual-explanation"
      },
      {
        "type": "exercise",
        "src": "khan-bg",
        "lang": "bg",
        "title": "Текстови задачи за тълкуване на графики",
        "url": "https://bg.khanacademy.org/math/12-klas-oop-pregovor/xa9c6fe3516de76ef:12-klas-oop/xa9c6fe3516de76ef:grafichni-modeli-pri-reshavane-na-ekstremalni-zadachi/e/interpret-features-func-2"
      }
    ],
    "nature.g3.bodies-substances": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вещество",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "nature.g3.materials": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Material",
        "url": "https://en.wikipedia.org/wiki/Material"
      }
    ],
    "nature.g3.states": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Агрегатно състояние",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B3%D1%80%D0%B5%D0%B3%D0%B0%D1%82%D0%BD%D0%BE_%D1%81%D1%8A%D1%81%D1%82%D0%BE%D1%8F%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g3.air-water": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вода",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%B0"
      }
    ],
    "nature.g3.clean-water-air": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на въздуха",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%B7%D0%B4%D1%83%D1%85%D0%B0"
      }
    ],
    "nature.g3.living-nonliving": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Живот",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D1%82"
      }
    ],
    "nature.g3.organism-groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Царство (биология)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%BE_(%D0%B1%D0%B8%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F)"
      }
    ],
    "nature.g3.plant-needs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотосинтеза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7%D0%B0"
      }
    ],
    "nature.g3.animal-food": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Растителноядно животно",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D1%81%D1%82%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE%D1%8F%D0%B4%D0%BD%D0%BE_%D0%B6%D0%B8%D0%B2%D0%BE%D1%82%D0%BD%D0%BE"
      }
    ],
    "nature.g3.habitats": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Местообитание",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D1%82%D0%BE%D0%BE%D0%B1%D0%B8%D1%82%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g3.animal-movement": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Animal locomotion",
        "url": "https://en.wikipedia.org/wiki/Animal_locomotion"
      }
    ],
    "nature.g3.food-chains": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хранителна верига",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D0%B2%D0%B5%D1%80%D0%B8%D0%B3%D0%B0"
      }
    ],
    "nature.g3.protect-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "nature.g3.body-organs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Орган (анатомия)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%B3%D0%B0%D0%BD_(%D0%B0%D0%BD%D0%B0%D1%82%D0%BE%D0%BC%D0%B8%D1%8F)"
      }
    ],
    "nature.g3.skeleton-muscles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скелет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%B5%D0%BB%D0%B5%D1%82"
      }
    ],
    "nature.g3.hygiene": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хигиена",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%B3%D0%B8%D0%B5%D0%BD%D0%B0"
      }
    ],
    "nature.g3.healthy-food": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Здравословно хранене",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D0%BE%D1%81%D0%BB%D0%BE%D0%B2%D0%BD%D0%BE_%D1%85%D1%80%D0%B0%D0%BD%D0%B5%D0%BD%D0%B5"
      }
    ],
    "nature.g4.substance-properties": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вещество",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "nature.g4.soil": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Почва",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D1%87%D0%B2%D0%B0"
      }
    ],
    "nature.g4.thermometer": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Термометър",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D1%80%D0%BC%D0%BE%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "nature.g4.water-states": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вода",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%B0"
      }
    ],
    "nature.g4.water-cycle": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръговрат на водата",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D0%B3%D0%BE%D0%B2%D1%80%D0%B0%D1%82_%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B4%D0%B0%D1%82%D0%B0"
      }
    ],
    "nature.g4.pollution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "nature.g4.motion-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Механично движение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%BE_%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g4.sound": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звук",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D1%83%D0%BA"
      }
    ],
    "nature.g4.light": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Светлина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%B5%D1%82%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "nature.g4.forces": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сила",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B0"
      }
    ],
    "nature.g4.energy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Енергия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F"
      }
    ],
    "nature.g4.earth-moon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Луна",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D1%83%D0%BD%D0%B0"
      }
    ],
    "nature.g4.solar-system": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Слънчева система",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D1%8A%D0%BD%D1%87%D0%B5%D0%B2%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g4.plant-life": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Растения",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D1%81%D1%82%D0%B5%D0%BD%D0%B8%D1%8F"
      }
    ],
    "nature.g4.animal-life": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дишане",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%88%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g4.energy-living": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хранене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%B5%D0%BD%D0%B5"
      }
    ],
    "nature.g4.vertebrates": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гръбначни",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D1%8A%D0%B1%D0%BD%D0%B0%D1%87%D0%BD%D0%B8"
      }
    ],
    "nature.g4.communities": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биоценоза",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%86%D0%B5%D0%BD%D0%BE%D0%B7%D0%B0"
      }
    ],
    "nature.g4.nature-balance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екосистема",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%BE%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g4.digestion-breathing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Храносмилателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%BE%D1%81%D0%BC%D0%B8%D0%BB%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g4.growing-up": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пубертет",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%83%D0%B1%D0%B5%D1%80%D1%82%D0%B5%D1%82"
      }
    ],
    "nature.g4.nutrients": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хранителни вещества",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B8_%D0%B2%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B0"
      }
    ],
    "nature.g4.diseases": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Инфекциозна болест",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%84%D0%B5%D0%BA%D1%86%D0%B8%D0%BE%D0%B7%D0%BD%D0%B0_%D0%B1%D0%BE%D0%BB%D0%B5%D1%81%D1%82"
      }
    ],
    "nature.g4.harmful-habits": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тютюнопушене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8E%D1%82%D1%8E%D0%BD%D0%BE%D0%BF%D1%83%D1%88%D0%B5%D0%BD%D0%B5"
      }
    ],
    "nature.g5.volume-mass": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Маса",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%81%D0%B0"
      }
    ],
    "nature.g5.particles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Молекула",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BB%D0%B5%D0%BA%D1%83%D0%BB%D0%B0"
      }
    ],
    "nature.g5.diffusion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дифузия",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%84%D1%83%D0%B7%D0%B8%D1%8F"
      }
    ],
    "nature.g5.temperature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Температура",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BC%D0%BF%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "nature.g5.expansion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Топлинно разширение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%BE%D0%BF%D0%BB%D0%B8%D0%BD%D0%BD%D0%BE_%D1%80%D0%B0%D0%B7%D1%88%D0%B8%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g5.heat-transfer": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Топлопроводимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%BE%D0%BF%D0%BB%D0%BE%D0%BF%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g5.state-changes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фазов преход",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%B7%D0%BE%D0%B2_%D0%BF%D1%80%D0%B5%D1%85%D0%BE%D0%B4"
      }
    ],
    "nature.g5.light-rays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сянка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8F%D0%BD%D0%BA%D0%B0"
      }
    ],
    "nature.g5.seasons": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сезон",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B7%D0%BE%D0%BD"
      }
    ],
    "nature.g5.moon-phases": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Lunar phase",
        "url": "https://en.wikipedia.org/wiki/Lunar_phase"
      }
    ],
    "nature.g5.gravity-orbits": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гравитация",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B2%D0%B8%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g5.planets": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Планета",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D0%B0%D0%BD%D0%B5%D1%82%D0%B0"
      }
    ],
    "nature.g5.space-exploration": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Космонавтика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%81%D0%BC%D0%BE%D0%BD%D0%B0%D0%B2%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "nature.g5.stars": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звезда",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D0%B5%D0%B7%D0%B4%D0%B0"
      }
    ],
    "nature.g5.mixtures": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Смес",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BC%D0%B5%D1%81"
      }
    ],
    "nature.g5.separation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Филтриране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BB%D1%82%D1%80%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g5.mixtures-use": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Смес",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BC%D0%B5%D1%81"
      }
    ],
    "nature.g5.air-composition": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атмосфера на Земята",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BC%D0%BE%D1%81%D1%84%D0%B5%D1%80%D0%B0_%D0%BD%D0%B0_%D0%97%D0%B5%D0%BC%D1%8F%D1%82%D0%B0"
      }
    ],
    "nature.g5.oxygen-co2": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Въглероден диоксид",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%B3%D0%BB%D0%B5%D1%80%D0%BE%D0%B4%D0%B5%D0%BD_%D0%B4%D0%B8%D0%BE%D0%BA%D1%81%D0%B8%D0%B4"
      }
    ],
    "nature.g5.air-pollution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на въздуха",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%B7%D0%B4%D1%83%D1%85%D0%B0"
      }
    ],
    "nature.g5.water-properties": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вода",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%B0"
      }
    ],
    "nature.g5.solutions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разтвор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D1%82%D0%B2%D0%BE%D1%80"
      }
    ],
    "nature.g5.solubility": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разтворимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D1%82%D0%B2%D0%BE%D1%80%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g5.clean-water": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пречиствателна станция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D1%87%D0%B8%D1%81%D1%82%D0%B2%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D1%82%D0%B0%D0%BD%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g5.cell": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D0%BA%D0%B0"
      }
    ],
    "nature.g5.unicellular": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Едноклетъчно",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B4%D0%BD%D0%BE%D0%BA%D0%BB%D0%B5%D1%82%D1%8A%D1%87%D0%BD%D0%BE"
      }
    ],
    "nature.g5.microscope": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Микроскоп",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BA%D1%80%D0%BE%D1%81%D0%BA%D0%BE%D0%BF"
      }
    ],
    "nature.g5.nutrition": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Автотроф",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%82%D0%BE%D1%82%D1%80%D0%BE%D1%84"
      }
    ],
    "nature.g5.digestion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Храносмилане",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%BE%D1%81%D0%BC%D0%B8%D0%BB%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g5.respiration": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дишане",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%88%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g5.excretion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Отделяне",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%82%D0%B4%D0%B5%D0%BB%D1%8F%D0%BD%D0%B5"
      }
    ],
    "nature.g5.human-digestion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Храносмилателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%BE%D1%81%D0%BC%D0%B8%D0%BB%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g5.human-breathing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дихателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%85%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g5.human-excretion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Отделителна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%82%D0%B4%D0%B5%D0%BB%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g5.living-nonliving": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Природа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%80%D0%BE%D0%B4%D0%B0"
      }
    ],
    "nature.g5.human-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Околна среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "nature.g6.motion-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Траектория",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%B5%D0%BA%D1%82%D0%BE%D1%80%D0%B8%D1%8F"
      }
    ],
    "nature.g6.speed": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скорост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%BE%D1%80%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g6.road-safety": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Road safety",
        "url": "https://en.wikipedia.org/wiki/Road_safety"
      }
    ],
    "nature.g6.force": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сила",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B0"
      }
    ],
    "nature.g6.gravity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тегло",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%B3%D0%BB%D0%BE"
      }
    ],
    "nature.g6.friction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Триене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B5%D0%BD%D0%B5"
      }
    ],
    "nature.g6.levers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лост",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g6.pressure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Налягане",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BB%D1%8F%D0%B3%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g6.fluid-pressure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атмосферно налягане",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BC%D0%BE%D1%81%D1%84%D0%B5%D1%80%D0%BD%D0%BE_%D0%BD%D0%B0%D0%BB%D1%8F%D0%B3%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g6.density": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Плътност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D1%8A%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g6.floating": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Архимед",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%90%D1%80%D1%85%D0%B8%D0%BC%D0%B5%D0%B4"
      }
    ],
    "nature.g6.charges": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически заряд",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D0%B7%D0%B0%D1%80%D1%8F%D0%B4"
      }
    ],
    "nature.g6.atom": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атом",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BE%D0%BC"
      }
    ],
    "nature.g6.conductors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа проводимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BF%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g6.circuits": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа верига",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%B2%D0%B5%D1%80%D0%B8%D0%B3%D0%B0"
      }
    ],
    "nature.g6.current-effects": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически ток",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D1%82%D0%BE%D0%BA"
      }
    ],
    "nature.g6.magnets": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Магнит",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B3%D0%BD%D0%B8%D1%82"
      }
    ],
    "nature.g6.atoms-molecules-ions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Йон",
        "url": "https://bg.wikipedia.org/wiki/%D0%99%D0%BE%D0%BD"
      }
    ],
    "nature.g6.element": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химичен елемент",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%B5%D0%BD_%D0%B5%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "nature.g6.simple-compound": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химично съединение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%BE_%D1%81%D1%8A%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g6.physical-chemical": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g6.reactions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g6.reaction-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g6.oxygen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кислород",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%81%D0%BB%D0%BE%D1%80%D0%BE%D0%B4"
      }
    ],
    "nature.g6.hydrogen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Водород",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4"
      }
    ],
    "nature.g6.iron": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Желязо",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B5%D0%BB%D1%8F%D0%B7%D0%BE"
      }
    ],
    "nature.g6.combustion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Горене",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D1%80%D0%B5%D0%BD%D0%B5"
      }
    ],
    "nature.g6.reaction-speed-heat": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екзотермична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%B7%D0%BE%D1%82%D0%B5%D1%80%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "nature.g6.environment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Киселинен дъжд",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B5%D0%BD_%D0%B4%D1%8A%D0%B6%D0%B4"
      }
    ],
    "nature.g6.transport": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръвообращение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D0%B2%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D1%89%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g6.irritability-movement": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дразнимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B0%D0%B7%D0%BD%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "nature.g6.reproduction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Размножаване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%BC%D0%BD%D0%BE%D0%B6%D0%B0%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "nature.g6.growth-development": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Metamorphosis",
        "url": "https://en.wikipedia.org/wiki/Metamorphosis"
      }
    ],
    "nature.g6.circulation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръвообращение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D0%B2%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D1%89%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g6.nervous-system": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Нервна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D1%80%D0%B2%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g6.musculoskeletal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опорно-двигателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%BE%D1%80%D0%BD%D0%BE-%D0%B4%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "nature.g6.human-development": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Онтогенеза",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BD%D1%82%D0%BE%D0%B3%D0%B5%D0%BD%D0%B5%D0%B7%D0%B0"
      }
    ],
    "nature.g6.motion-in-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Механично движение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%BE_%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "nature.g6.human-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "physics.charge.electrization": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически заряд",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D0%B7%D0%B0%D1%80%D1%8F%D0%B4"
      }
    ],
    "physics.charge.conductors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа проводимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BF%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.charge.field": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мълния",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%8A%D0%BB%D0%BD%D0%B8%D1%8F"
      }
    ],
    "physics.electricity.circuit": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа верига",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%B2%D0%B5%D1%80%D0%B8%D0%B3%D0%B0"
      }
    ],
    "physics.electricity.current": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически ток",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D1%82%D0%BE%D0%BA"
      }
    ],
    "physics.electricity.ohm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Ом",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%9E%D0%BC"
      }
    ],
    "physics.electricity.resistance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическо съпротивление",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE_%D1%81%D1%8A%D0%BF%D1%80%D0%BE%D1%82%D0%B8%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.electricity.circuits": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Series and parallel circuits",
        "url": "https://en.wikipedia.org/wiki/Series_and_parallel_circuits"
      }
    ],
    "physics.electricity.power": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа мощност",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BC%D0%BE%D1%89%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.electricity.effects": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически ток",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D1%82%D0%BE%D0%BA"
      }
    ],
    "physics.magnetism.magnets": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Магнит",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B3%D0%BD%D0%B8%D1%82"
      }
    ],
    "physics.magnetism.current-field": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромагнит",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82"
      }
    ],
    "physics.magnetism.motor": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрически двигател",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D0%B4%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%B5%D0%BB"
      }
    ],
    "physics.magnetism.induction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромагнитна индукция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82%D0%BD%D0%B0_%D0%B8%D0%BD%D0%B4%D1%83%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.light.propagation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сянка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8F%D0%BD%D0%BA%D0%B0"
      }
    ],
    "physics.light.reflection": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Огледало",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B3%D0%BB%D0%B5%D0%B4%D0%B0%D0%BB%D0%BE"
      }
    ],
    "physics.light.refraction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пречупване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D1%87%D1%83%D0%BF%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "physics.light.lenses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Леща (оптика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B5%D1%89%D0%B0_(%D0%BE%D0%BF%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "physics.light.eye": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Око",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%BE"
      }
    ],
    "physics.light.colors": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Dispersion (optics)",
        "url": "https://en.wikipedia.org/wiki/Dispersion_(optics)"
      }
    ],
    "physics.motion.intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Механично движение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%BE_%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.motion.speed": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скорост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%BE%D1%80%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.motion.speed-units": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скорост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%BE%D1%80%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.motion.average-speed": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скорост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%BE%D1%80%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.motion.graphs": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Linear motion",
        "url": "https://en.wikipedia.org/wiki/Linear_motion"
      }
    ],
    "physics.kinematics.acceleration": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ускорение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BA%D0%BE%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.kinematics.accelerated": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Acceleration",
        "url": "https://en.wikipedia.org/wiki/Acceleration"
      }
    ],
    "physics.kinematics.braking": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Спирачен път",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%80%D0%B0%D1%87%D0%B5%D0%BD_%D0%BF%D1%8A%D1%82"
      }
    ],
    "physics.kinematics.free-fall": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Свободно падане",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%BD%D0%BE_%D0%BF%D0%B0%D0%B4%D0%B0%D0%BD%D0%B5"
      }
    ],
    "physics.kinematics.velocity-graph": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ускорение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D0%BA%D0%BE%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.forces.force": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сила",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B0"
      }
    ],
    "physics.dynamics.inertia": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Инертност",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D0%B5%D1%80%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.forces.mass-weight": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тегло",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%B3%D0%BB%D0%BE"
      }
    ],
    "physics.dynamics.newton2": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закони на Нютон",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%D0%B8_%D0%BD%D0%B0_%D0%9D%D1%8E%D1%82%D0%BE%D0%BD"
      }
    ],
    "physics.dynamics.newton3": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закони на Нютон",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%D0%B8_%D0%BD%D0%B0_%D0%9D%D1%8E%D1%82%D0%BE%D0%BD"
      }
    ],
    "physics.dynamics.friction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Триене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B5%D0%BD%D0%B5"
      }
    ],
    "physics.dynamics.newton2-friction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Триене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B8%D0%B5%D0%BD%D0%B5"
      }
    ],
    "physics.statics.center-of-gravity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Център на масите",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B5%D0%BD%D1%82%D1%8A%D1%80_%D0%BD%D0%B0_%D0%BC%D0%B0%D1%81%D0%B8%D1%82%D0%B5"
      }
    ],
    "physics.statics.support": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Механично равновесие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%BE_%D1%80%D0%B0%D0%B2%D0%BD%D0%BE%D0%B2%D0%B5%D1%81%D0%B8%D0%B5"
      }
    ],
    "physics.energy.work": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Механична работа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D0%B0"
      }
    ],
    "physics.energy.power": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мощност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D1%89%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.energy.kinetic-potential": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кинетична енергия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BD%D0%B5%D1%82%D0%B8%D1%87%D0%BD%D0%B0_%D0%B5%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F"
      }
    ],
    "physics.energy.conservation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон за запазване на енергията",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%B7%D0%B0_%D0%B7%D0%B0%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%B5%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F%D1%82%D0%B0"
      }
    ],
    "physics.energy.law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон за запазване на енергията",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%B7%D0%B0_%D0%B7%D0%B0%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%B5%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F%D1%82%D0%B0"
      }
    ],
    "physics.forces.density": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Плътност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D1%8A%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.forces.pressure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Налягане",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BB%D1%8F%D0%B3%D0%B0%D0%BD%D0%B5"
      }
    ],
    "physics.fluids.pascal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Паскал",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%9F%D0%B0%D1%81%D0%BA%D0%B0%D0%BB"
      }
    ],
    "physics.fluids.hydrostatic": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Hydrostatics",
        "url": "https://en.wikipedia.org/wiki/Hydrostatics"
      }
    ],
    "physics.fluids.vessels": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Барометър",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D1%80%D0%BE%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "physics.fluids.archimedes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Архимед",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%90%D1%80%D1%85%D0%B8%D0%BC%D0%B5%D0%B4"
      }
    ],
    "physics.fluids.floating": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Архимед",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%90%D1%80%D1%85%D0%B8%D0%BC%D0%B5%D0%B4"
      }
    ],
    "physics.heat.thermal-motion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вътрешна енергия",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D1%82%D1%80%D0%B5%D1%88%D0%BD%D0%B0_%D0%B5%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F"
      }
    ],
    "physics.heat.temperature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Келвин",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B5%D0%BB%D0%B2%D0%B8%D0%BD"
      }
    ],
    "physics.heat.quantity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Специфичен топлинен капацитет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B5%D1%86%D0%B8%D1%84%D0%B8%D1%87%D0%B5%D0%BD_%D1%82%D0%BE%D0%BF%D0%BB%D0%B8%D0%BD%D0%B5%D0%BD_%D0%BA%D0%B0%D0%BF%D0%B0%D1%86%D0%B8%D1%82%D0%B5%D1%82"
      }
    ],
    "physics.heat.balance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Топлообмен",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%BE%D0%BF%D0%BB%D0%BE%D0%BE%D0%B1%D0%BC%D0%B5%D0%BD"
      }
    ],
    "physics.heat.phase": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фазов преход",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%B7%D0%BE%D0%B2_%D0%BF%D1%80%D0%B5%D1%85%D0%BE%D0%B4"
      }
    ],
    "physics.heat.latent": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Латентна топлина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D1%82%D0%B5%D0%BD%D1%82%D0%BD%D0%B0_%D1%82%D0%BE%D0%BF%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "physics.thermo.gas-work": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Work (thermodynamics)",
        "url": "https://en.wikipedia.org/wiki/Work_(thermodynamics)"
      }
    ],
    "physics.thermo.first-law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Първи закон на термодинамиката",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%80%D0%B2%D0%B8_%D0%B7%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D1%82%D0%B5%D1%80%D0%BC%D0%BE%D0%B4%D0%B8%D0%BD%D0%B0%D0%BC%D0%B8%D0%BA%D0%B0%D1%82%D0%B0"
      }
    ],
    "physics.gas.ideal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Идеален газ",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B4%D0%B5%D0%B0%D0%BB%D0%B5%D0%BD_%D0%B3%D0%B0%D0%B7"
      }
    ],
    "physics.gas.isothermal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изотермен процес",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BE%D1%82%D0%B5%D1%80%D0%BC%D0%B5%D0%BD_%D0%BF%D1%80%D0%BE%D1%86%D0%B5%D1%81"
      }
    ],
    "physics.gas.isochoric": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изохорен процес",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BE%D1%85%D0%BE%D1%80%D0%B5%D0%BD_%D0%BF%D1%80%D0%BE%D1%86%D0%B5%D1%81"
      }
    ],
    "physics.gas.isobaric": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изобарен процес",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BE%D0%B1%D0%B0%D1%80%D0%B5%D0%BD_%D0%BF%D1%80%D0%BE%D1%86%D0%B5%D1%81"
      }
    ],
    "physics.gas.adiabatic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Адиабатен процес",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B4%D0%B8%D0%B0%D0%B1%D0%B0%D1%82%D0%B5%D0%BD_%D0%BF%D1%80%D0%BE%D1%86%D0%B5%D1%81"
      }
    ],
    "physics.engines.efficiency": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Коефициент на полезно действие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%B5%D1%84%D0%B8%D1%86%D0%B8%D0%B5%D0%BD%D1%82_%D0%BD%D0%B0_%D0%BF%D0%BE%D0%BB%D0%B5%D0%B7%D0%BD%D0%BE_%D0%B4%D0%B5%D0%B9%D1%81%D1%82%D0%B2%D0%B8%D0%B5"
      }
    ],
    "physics.engines.otto": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Четиритактов двигател",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%82%D0%B8%D1%80%D0%B8%D1%82%D0%B0%D0%BA%D1%82%D0%BE%D0%B2_%D0%B4%D0%B2%D0%B8%D0%B3%D0%B0%D1%82%D0%B5%D0%BB"
      }
    ],
    "physics.engines.ecology": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на въздуха",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%B7%D0%B4%D1%83%D1%85%D0%B0"
      }
    ],
    "physics.circuits.ohm-graph": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Ом",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%9E%D0%BC"
      }
    ],
    "physics.circuits.resistivity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Специфично електрическо съпротивление",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B5%D1%86%D0%B8%D1%84%D0%B8%D1%87%D0%BD%D0%BE_%D0%B5%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE_%D1%81%D1%8A%D0%BF%D1%80%D0%BE%D1%82%D0%B8%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.circuits.distribution": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Series and parallel circuits",
        "url": "https://en.wikipedia.org/wiki/Series_and_parallel_circuits"
      }
    ],
    "physics.circuits.mixed": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Series and parallel circuits",
        "url": "https://en.wikipedia.org/wiki/Series_and_parallel_circuits"
      }
    ],
    "physics.circuits.work-power": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа мощност",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BC%D0%BE%D1%89%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.circuits.emf": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическо напрежение",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE_%D0%BD%D0%B0%D0%BF%D1%80%D0%B5%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.circuits.ohm-full": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Ом",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%9E%D0%BC"
      }
    ],
    "physics.semi.metals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Полупроводник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BB%D1%83%D0%BF%D1%80%D0%BE%D0%B2%D0%BE%D0%B4%D0%BD%D0%B8%D0%BA"
      }
    ],
    "physics.semi.doping": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "P-n преход",
        "url": "https://bg.wikipedia.org/wiki/P-n_%D0%BF%D1%80%D0%B5%D1%85%D0%BE%D0%B4"
      }
    ],
    "physics.semi.devices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диод",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%BE%D0%B4"
      }
    ],
    "physics.osc.harmonic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хармоничен осцилатор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%BC%D0%BE%D0%BD%D0%B8%D1%87%D0%B5%D0%BD_%D0%BE%D1%81%D1%86%D0%B8%D0%BB%D0%B0%D1%82%D0%BE%D1%80"
      }
    ],
    "physics.osc.spring": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Хук",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%A5%D1%83%D0%BA"
      }
    ],
    "physics.osc.pendulum": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Махало",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%85%D0%B0%D0%BB%D0%BE"
      }
    ],
    "physics.osc.energy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хармоничен осцилатор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%BC%D0%BE%D0%BD%D0%B8%D1%87%D0%B5%D0%BD_%D0%BE%D1%81%D1%86%D0%B8%D0%BB%D0%B0%D1%82%D0%BE%D1%80"
      }
    ],
    "physics.osc.resonance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Резонанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B7%D0%BE%D0%BD%D0%B0%D0%BD%D1%81"
      }
    ],
    "physics.waves.basics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вълна",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%BB%D0%BD%D0%B0"
      }
    ],
    "physics.waves.speed": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дължина на вълната",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D0%BB%D0%B6%D0%B8%D0%BD%D0%B0_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%BB%D0%BD%D0%B0%D1%82%D0%B0"
      }
    ],
    "physics.waves.seismic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сеизмична вълна",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B8%D0%B7%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D0%B2%D1%8A%D0%BB%D0%BD%D0%B0"
      }
    ],
    "physics.sound.propagation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звук",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D1%83%D0%BA"
      }
    ],
    "physics.sound.characteristics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Децибел",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D1%86%D0%B8%D0%B1%D0%B5%D0%BB"
      }
    ],
    "physics.sound.ultrasound": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ултразвук",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%BB%D1%82%D1%80%D0%B0%D0%B7%D0%B2%D1%83%D0%BA"
      }
    ],
    "physics.sound.noise": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Шум",
        "url": "https://bg.wikipedia.org/wiki/%D0%A8%D1%83%D0%BC"
      }
    ],
    "physics.efield.coulomb": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Кулон",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%9A%D1%83%D0%BB%D0%BE%D0%BD"
      }
    ],
    "physics.efield.intensity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическо поле",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%BE_%D0%BF%D0%BE%D0%BB%D0%B5"
      }
    ],
    "physics.efield.potential": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електричен потенциал",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D0%BD_%D0%BF%D0%BE%D1%82%D0%B5%D0%BD%D1%86%D0%B8%D0%B0%D0%BB"
      }
    ],
    "physics.efield.conductors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диелектрик",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B5%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D0%BA"
      }
    ],
    "physics.efield.capacitor": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кондензатор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D0%B4%D0%B5%D0%BD%D0%B7%D0%B0%D1%82%D0%BE%D1%80"
      }
    ],
    "physics.mfield.induction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Магнитна индукция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B3%D0%BD%D0%B8%D1%82%D0%BD%D0%B0_%D0%B8%D0%BD%D0%B4%D1%83%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.mfield.force-wire": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Lorentz force",
        "url": "https://en.wikipedia.org/wiki/Lorentz_force"
      }
    ],
    "physics.mfield.force-charge": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сила на Лоренц",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B0_%D0%BD%D0%B0_%D0%9B%D0%BE%D1%80%D0%B5%D0%BD%D1%86"
      }
    ],
    "physics.mfield.materials": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Феромагнетизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B5%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B5%D1%82%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "physics.mfield.charged-motion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сила на Лоренц",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B0_%D0%BD%D0%B0_%D0%9B%D0%BE%D1%80%D0%B5%D0%BD%D1%86"
      }
    ],
    "physics.emi.faraday": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромагнитна индукция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82%D0%BD%D0%B0_%D0%B8%D0%BD%D0%B4%D1%83%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.emi.ac": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Променлив ток",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BC%D0%B5%D0%BD%D0%BB%D0%B8%D0%B2_%D1%82%D0%BE%D0%BA"
      }
    ],
    "physics.emi.transformer": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трансформатор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BD%D1%81%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%82%D0%BE%D1%80"
      }
    ],
    "physics.emwaves.basics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромагнитно излъчване",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82%D0%BD%D0%BE_%D0%B8%D0%B7%D0%BB%D1%8A%D1%87%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "physics.emwaves.spectrum": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромагнитен спектър",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B0%D0%B3%D0%BD%D0%B8%D1%82%D0%B5%D0%BD_%D1%81%D0%BF%D0%B5%D0%BA%D1%82%D1%8A%D1%80"
      }
    ],
    "physics.optics.refraction-law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон на Снелиус",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%BD%D0%B0_%D0%A1%D0%BD%D0%B5%D0%BB%D0%B8%D1%83%D1%81"
      }
    ],
    "physics.optics.total-reflection": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пълно вътрешно отражение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D0%BB%D0%BD%D0%BE_%D0%B2%D1%8A%D1%82%D1%80%D0%B5%D1%88%D0%BD%D0%BE_%D0%BE%D1%82%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "physics.optics.interference": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Интерференция",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%82%D0%B5%D1%80%D1%84%D0%B5%D1%80%D0%B5%D0%BD%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.optics.diffraction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дифракция",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%84%D1%80%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.optics.thermal-radiation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Абсолютно черно тяло",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B1%D1%81%D0%BE%D0%BB%D1%8E%D1%82%D0%BD%D0%BE_%D1%87%D0%B5%D1%80%D0%BD%D0%BE_%D1%82%D1%8F%D0%BB%D0%BE"
      }
    ],
    "physics.optics.photon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотоелектричен ефект",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D0%B5%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D0%BD_%D0%B5%D1%84%D0%B5%D0%BA%D1%82"
      }
    ],
    "physics.atom.de-broglie": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вълни на дьо Бройл",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%BB%D0%BD%D0%B8_%D0%BD%D0%B0_%D0%B4%D1%8C%D0%BE_%D0%91%D1%80%D0%BE%D0%B9%D0%BB"
      }
    ],
    "physics.atom.spectra": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Спектрална линия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B5%D0%BA%D1%82%D1%80%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BB%D0%B8%D0%BD%D0%B8%D1%8F"
      }
    ],
    "physics.atom.lasers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лазер",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D0%B7%D0%B5%D1%80"
      }
    ],
    "physics.nucleus.structure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атомно ядро",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BE%D0%BC%D0%BD%D0%BE_%D1%8F%D0%B4%D1%80%D0%BE"
      }
    ],
    "physics.nucleus.radioactivity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Радиоактивност",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B4%D0%B8%D0%BE%D0%B0%D0%BA%D1%82%D0%B8%D0%B2%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "physics.nucleus.radiation-dose": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Радиация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B4%D0%B8%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.nucleus.fission": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ядрен реактор",
        "url": "https://bg.wikipedia.org/wiki/%D0%AF%D0%B4%D1%80%D0%B5%D0%BD_%D1%80%D0%B5%D0%B0%D0%BA%D1%82%D0%BE%D1%80"
      }
    ],
    "physics.nucleus.fusion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Термоядрен синтез",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D1%80%D0%BC%D0%BE%D1%8F%D0%B4%D1%80%D0%B5%D0%BD_%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7"
      }
    ],
    "physics.cosmos.particles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Елементарна частица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D1%80%D0%BD%D0%B0_%D1%87%D0%B0%D1%81%D1%82%D0%B8%D1%86%D0%B0"
      }
    ],
    "physics.cosmos.stars": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звездна еволюция",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D0%B5%D0%B7%D0%B4%D0%BD%D0%B0_%D0%B5%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "physics.cosmos.universe": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теория на Големия взрив",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BE%D1%80%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%93%D0%BE%D0%BB%D0%B5%D0%BC%D0%B8%D1%8F_%D0%B2%D0%B7%D1%80%D0%B8%D0%B2"
      }
    ],
    "chemistry.substances.pure-mixtures": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Смес",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BC%D0%B5%D1%81"
      }
    ],
    "chemistry.substances.separation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Филтриране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BB%D1%82%D1%80%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "chemistry.substances.phenomena": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.substances.solutions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Концентрация на разтвор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D1%80%D0%B0%D0%B7%D1%82%D0%B2%D0%BE%D1%80"
      }
    ],
    "chemistry.atoms.elements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химичен елемент",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%B5%D0%BD_%D0%B5%D0%BB%D0%B5%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "chemistry.atoms.structure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атом",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BE%D0%BC"
      }
    ],
    "chemistry.atoms.periodic-table": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Периодична система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D0%B8%D0%BE%D0%B4%D0%B8%D1%87%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "chemistry.formulas.reading": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична формула",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%84%D0%BE%D1%80%D0%BC%D1%83%D0%BB%D0%B0"
      }
    ],
    "chemistry.formulas.valence": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Валентност",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "chemistry.formulas.molecular-mass": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Молекулна маса",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BB%D0%B5%D0%BA%D1%83%D0%BB%D0%BD%D0%B0_%D0%BC%D0%B0%D1%81%D0%B0"
      }
    ],
    "chemistry.formulas.mass-fraction": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Mass fraction (chemistry)",
        "url": "https://en.wikipedia.org/wiki/Mass_fraction_(chemistry)"
      }
    ],
    "chemistry.reactions.intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон за запазване на масата",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%B7%D0%B0_%D0%B7%D0%B0%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BC%D0%B0%D1%81%D0%B0%D1%82%D0%B0"
      }
    ],
    "chemistry.reactions.balancing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химично уравнение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%BE_%D1%83%D1%80%D0%B0%D0%B2%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "chemistry.reactions.types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.reactions.mole": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мол",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BB"
      }
    ],
    "chemistry.reactions.calculations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стехиометрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B5%D1%85%D0%B8%D0%BE%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F"
      }
    ],
    "chemistry.lab.safety": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лаборатория",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D0%B1%D0%BE%D1%80%D0%B0%D1%82%D0%BE%D1%80%D0%B8%D1%8F"
      }
    ],
    "chemistry.lab.hazard-signs": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "GHS hazard pictograms",
        "url": "https://en.wikipedia.org/wiki/GHS_hazard_pictograms"
      }
    ],
    "chemistry.atoms.pt-structure": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Periodic table",
        "url": "https://en.wikipedia.org/wiki/Periodic_table"
      }
    ],
    "chemistry.atoms.periodic-law": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Periodic trends",
        "url": "https://en.wikipedia.org/wiki/Periodic_trends"
      }
    ],
    "chemistry.formulas.simple-compound": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химично съединение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%BE_%D1%81%D1%8A%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "chemistry.formulas.naming-binary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична номенклатура",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D0%BD%D0%BE%D0%BC%D0%B5%D0%BD%D0%BA%D0%BB%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "chemistry.compounds.metals-nonmetals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Неметал",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D0%BC%D0%B5%D1%82%D0%B0%D0%BB"
      }
    ],
    "chemistry.compounds.classes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Оксид",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D1%81%D0%B8%D0%B4"
      }
    ],
    "chemistry.compounds.indicators": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "PH indicator",
        "url": "https://en.wikipedia.org/wiki/PH_indicator"
      }
    ],
    "chemistry.compounds.neutralization": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Неутрализация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D1%83%D1%82%D1%80%D0%B0%D0%BB%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.groups.alkali-metals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Група 1 на периодичната система",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D1%83%D0%BF%D0%B0_1_%D0%BD%D0%B0_%D0%BF%D0%B5%D1%80%D0%B8%D0%BE%D0%B4%D0%B8%D1%87%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "chemistry.groups.sodium": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Натрий",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%82%D1%80%D0%B8%D0%B9"
      }
    ],
    "chemistry.groups.halogens": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Халоген",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D0%BB%D0%BE%D0%B3%D0%B5%D0%BD"
      }
    ],
    "chemistry.groups.chlorine": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хлор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%BB%D0%BE%D1%80"
      }
    ],
    "chemistry.groups.predict": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Periodic trends",
        "url": "https://en.wikipedia.org/wiki/Periodic_trends"
      }
    ],
    "chemistry.env.uses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вещество",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "chemistry.env.pollution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "chemistry.env.protection": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "chemistry.env.data-tables": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Solubility table",
        "url": "https://en.wikipedia.org/wiki/Solubility_table"
      }
    ],
    "chemistry.atoms.shells": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна конфигурация",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D0%BA%D0%BE%D0%BD%D1%84%D0%B8%D0%B3%D1%83%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.atoms.trends": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атомен радиус",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BE%D0%BC%D0%B5%D0%BD_%D1%80%D0%B0%D0%B4%D0%B8%D1%83%D1%81"
      }
    ],
    "chemistry.bonds.covalent": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ковалентна връзка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%B2%D0%B0%D0%BB%D0%B5%D0%BD%D1%82%D0%BD%D0%B0_%D0%B2%D1%80%D1%8A%D0%B7%D0%BA%D0%B0"
      }
    ],
    "chemistry.bonds.ionic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Йонна връзка",
        "url": "https://bg.wikipedia.org/wiki/%D0%99%D0%BE%D0%BD%D0%BD%D0%B0_%D0%B2%D1%80%D1%8A%D0%B7%D0%BA%D0%B0"
      }
    ],
    "chemistry.bonds.metallic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Метална връзка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%82%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B2%D1%80%D1%8A%D0%B7%D0%BA%D0%B0"
      }
    ],
    "chemistry.bonds.lattices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кристална решетка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D0%B8%D1%81%D1%82%D0%B0%D0%BB%D0%BD%D0%B0_%D1%80%D0%B5%D1%88%D0%B5%D1%82%D0%BA%D0%B0"
      }
    ],
    "chemistry.inorganic.classify": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Неорганична химия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D0%BE%D1%80%D0%B3%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%B0_%D1%85%D0%B8%D0%BC%D0%B8%D1%8F"
      }
    ],
    "chemistry.inorganic.naming": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сол",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D0%BB"
      }
    ],
    "chemistry.inorganic.properties": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Киселина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "chemistry.quantities.molar-volume": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Моларен обем",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BB%D0%B0%D1%80%D0%B5%D0%BD_%D0%BE%D0%B1%D0%B5%D0%BC"
      }
    ],
    "chemistry.nonmetals.hydrogen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Водород",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4"
      }
    ],
    "chemistry.nonmetals.oxygen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кислород",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%81%D0%BB%D0%BE%D1%80%D0%BE%D0%B4"
      }
    ],
    "chemistry.nonmetals.water": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вода",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%B0"
      }
    ],
    "chemistry.nonmetals.halogens": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Халоген",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D0%BB%D0%BE%D0%B3%D0%B5%D0%BD"
      }
    ],
    "chemistry.nonmetals.sulfur": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сяра",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8F%D1%80%D0%B0"
      }
    ],
    "chemistry.nonmetals.nitrogen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Азот",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B7%D0%BE%D1%82"
      }
    ],
    "chemistry.nonmetals.phosphorus": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фосфор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%81%D1%84%D0%BE%D1%80"
      }
    ],
    "chemistry.nonmetals.carbon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Въглерод",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%B3%D0%BB%D0%B5%D1%80%D0%BE%D0%B4"
      }
    ],
    "chemistry.nonmetals.silicon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Силиций",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%B8%D1%86%D0%B8%D0%B9"
      }
    ],
    "chemistry.metals.general": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Reactivity series",
        "url": "https://en.wikipedia.org/wiki/Reactivity_series"
      }
    ],
    "chemistry.metals.alkaline-earth": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Твърдост на водата",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B2%D1%8A%D1%80%D0%B4%D0%BE%D1%81%D1%82_%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B4%D0%B0%D1%82%D0%B0"
      }
    ],
    "chemistry.metals.aluminium": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алуминий",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D1%83%D0%BC%D0%B8%D0%BD%D0%B8%D0%B9"
      }
    ],
    "chemistry.metals.iron": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Корозия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D1%80%D0%BE%D0%B7%D0%B8%D1%8F"
      }
    ],
    "chemistry.processes.classify": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.processes.thermal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екзотермична реакция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%B7%D0%BE%D1%82%D0%B5%D1%80%D0%BC%D0%B8%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B0%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.processes.rate": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Катализа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%82%D0%B0%D0%BB%D0%B8%D0%B7%D0%B0"
      }
    ],
    "chemistry.processes.equilibrium": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Химично равновесие",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BC%D0%B8%D1%87%D0%BD%D0%BE_%D1%80%D0%B0%D0%B2%D0%BD%D0%BE%D0%B2%D0%B5%D1%81%D0%B8%D0%B5"
      }
    ],
    "chemistry.processes.redox": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Окислително-редукционни процеси",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%B8%D1%81%D0%BB%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE-%D1%80%D0%B5%D0%B4%D1%83%D0%BA%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B8_%D0%BF%D1%80%D0%BE%D1%86%D0%B5%D1%81%D0%B8"
      }
    ],
    "chemistry.solutions.solubility": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разтворимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D1%82%D0%B2%D0%BE%D1%80%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "chemistry.solutions.molarity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Концентрация на разтвор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%86%D0%B5%D0%BD%D1%82%D1%80%D0%B0%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D1%80%D0%B0%D0%B7%D1%82%D0%B2%D0%BE%D1%80"
      }
    ],
    "chemistry.solutions.dissociation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електролитна дисоциация",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BB%D0%B8%D1%82%D0%BD%D0%B0_%D0%B4%D0%B8%D1%81%D0%BE%D1%86%D0%B8%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "chemistry.solutions.ph": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Водороден показател",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%BE%D1%80%D0%BE%D0%B4%D0%B5%D0%BD_%D0%BF%D0%BE%D0%BA%D0%B0%D0%B7%D0%B0%D1%82%D0%B5%D0%BB"
      }
    ],
    "chemistry.solutions.ionic-equations": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Salt metathesis reaction",
        "url": "https://en.wikipedia.org/wiki/Salt_metathesis_reaction"
      }
    ],
    "chemistry.organic.intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Органична химия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%B3%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%B0_%D1%85%D0%B8%D0%BC%D0%B8%D1%8F"
      }
    ],
    "chemistry.organic.alkanes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алкан",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%BA%D0%B0%D0%BD"
      }
    ],
    "chemistry.organic.alkenes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алкен",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%BA%D0%B5%D0%BD"
      }
    ],
    "chemistry.organic.alkynes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алкин",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%BA%D0%B8%D0%BD"
      }
    ],
    "chemistry.organic.arenes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бензен",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B5%D0%BD%D0%B7%D0%B5%D0%BD"
      }
    ],
    "chemistry.organic.fuels": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Нефт",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D1%84%D1%82"
      }
    ],
    "chemistry.oxygen-organic.alcohols": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алкохол",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%BA%D0%BE%D1%85%D0%BE%D0%BB"
      }
    ],
    "chemistry.oxygen-organic.carbonyl": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алдехид",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B4%D0%B5%D1%85%D0%B8%D0%B4"
      }
    ],
    "chemistry.oxygen-organic.acids": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карбоксилна киселина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D0%B1%D0%BE%D0%BA%D1%81%D0%B8%D0%BB%D0%BD%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "chemistry.oxygen-organic.esters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естер",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%80"
      }
    ],
    "chemistry.oxygen-organic.fats": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мазнина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B7%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "chemistry.oxygen-organic.soaps": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сапун",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BF%D1%83%D0%BD"
      }
    ],
    "chemistry.biomolecules.carbohydrates": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Въглехидрат",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D0%B3%D0%BB%D0%B5%D1%85%D0%B8%D0%B4%D1%80%D0%B0%D1%82"
      }
    ],
    "chemistry.biomolecules.amino-acids": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аминокиселина",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BC%D0%B8%D0%BD%D0%BE%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "chemistry.biomolecules.proteins": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Белтък",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B5%D0%BB%D1%82%D1%8A%D0%BA"
      }
    ],
    "chemistry.biomolecules.functions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хранителни вещества",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B8_%D0%B2%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B0"
      }
    ],
    "chemistry.organic-reactions.functional-groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Функционална група",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D1%83%D0%BD%D0%BA%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B3%D1%80%D1%83%D0%BF%D0%B0"
      }
    ],
    "chemistry.organic-reactions.types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Органична химия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%B3%D0%B0%D0%BD%D0%B8%D1%87%D0%BD%D0%B0_%D1%85%D0%B8%D0%BC%D0%B8%D1%8F"
      }
    ],
    "chemistry.organic-reactions.polymers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Полимер",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BB%D0%B8%D0%BC%D0%B5%D1%80"
      }
    ],
    "chemistry.society.applications": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Chemical industry",
        "url": "https://en.wikipedia.org/wiki/Chemical_industry"
      }
    ],
    "chemistry.society.health": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Toxicity",
        "url": "https://en.wikipedia.org/wiki/Toxicity"
      }
    ],
    "chemistry.society.drugs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Наркотично вещество",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%BA%D0%BE%D1%82%D0%B8%D1%87%D0%BD%D0%BE_%D0%B2%D0%B5%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "chemistry.society.resources": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Природен ресурс",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%80%D0%BE%D0%B4%D0%B5%D0%BD_%D1%80%D0%B5%D1%81%D1%83%D1%80%D1%81"
      }
    ],
    "chemistry.society.experiment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Експеримент",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D1%81%D0%BF%D0%B5%D1%80%D0%B8%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "chemistry.society.data": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диаграма",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "biology.cells.cell": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D0%BA%D0%B0"
      }
    ],
    "biology.cells.microscope": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Микроскоп",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BA%D1%80%D0%BE%D1%81%D0%BA%D0%BE%D0%BF"
      }
    ],
    "biology.cells.unicellular": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Едноклетъчно",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B4%D0%BD%D0%BE%D0%BA%D0%BB%D0%B5%D1%82%D1%8A%D1%87%D0%BD%D0%BE"
      }
    ],
    "biology.cells.plant-animal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D0%BA%D0%B0"
      }
    ],
    "biology.ecology.photosynthesis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотосинтеза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7%D0%B0"
      }
    ],
    "biology.ecology.food-chains": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хранителна верига",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D0%B2%D0%B5%D1%80%D0%B8%D0%B3%D0%B0"
      }
    ],
    "biology.cells.organelles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетъчни органели",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D1%8A%D1%87%D0%BD%D0%B8_%D0%BE%D1%80%D0%B3%D0%B0%D0%BD%D0%B5%D0%BB%D0%B8"
      }
    ],
    "biology.g7.tissues": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тъкан",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D0%BA%D0%B0%D0%BD"
      }
    ],
    "biology.g7.taxa": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Таксон",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B0%D0%BA%D1%81%D0%BE%D0%BD"
      }
    ],
    "biology.g7.kingdoms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Царство (биология)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%BE_(%D0%B1%D0%B8%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F)"
      }
    ],
    "biology.g7.viruses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вируси",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D1%80%D1%83%D1%81%D0%B8"
      }
    ],
    "biology.g7.bacteria": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бактерии",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%BA%D1%82%D0%B5%D1%80%D0%B8%D0%B8"
      }
    ],
    "biology.g7.protists": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Протисти",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%82%D0%B8%D1%81%D1%82%D0%B8"
      }
    ],
    "biology.g7.fungi": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гъби",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%8A%D0%B1%D0%B8"
      }
    ],
    "biology.g7.lichens": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лишеи",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%88%D0%B5%D0%B8"
      }
    ],
    "biology.g7.mosses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мъхове",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%8A%D1%85%D0%BE%D0%B2%D0%B5"
      }
    ],
    "biology.g7.ferns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Папратовидни",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BF%D1%80%D0%B0%D1%82%D0%BE%D0%B2%D0%B8%D0%B4%D0%BD%D0%B8"
      }
    ],
    "biology.g7.gymnosperms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Голосеменни",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D0%BB%D0%BE%D1%81%D0%B5%D0%BC%D0%B5%D0%BD%D0%BD%D0%B8"
      }
    ],
    "biology.g7.angiosperms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Покритосеменни",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BA%D1%80%D0%B8%D1%82%D0%BE%D1%81%D0%B5%D0%BC%D0%B5%D0%BD%D0%BD%D0%B8"
      }
    ],
    "biology.g7.monocots-dicots": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Едносемеделни",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B4%D0%BD%D0%BE%D1%81%D0%B5%D0%BC%D0%B5%D0%B4%D0%B5%D0%BB%D0%BD%D0%B8"
      }
    ],
    "biology.g7.sponges-cnidarians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мешести",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%88%D0%B5%D1%81%D1%82%D0%B8"
      }
    ],
    "biology.g7.worms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Червей",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%80%D0%B2%D0%B5%D0%B9"
      }
    ],
    "biology.g7.molluscs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мекотели",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%BA%D0%BE%D1%82%D0%B5%D0%BB%D0%B8"
      }
    ],
    "biology.g7.arthropods": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Членестоноги",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%BB%D0%B5%D0%BD%D0%B5%D1%81%D1%82%D0%BE%D0%BD%D0%BE%D0%B3%D0%B8"
      }
    ],
    "biology.g7.insects": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Насекоми",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BA%D0%BE%D0%BC%D0%B8"
      }
    ],
    "biology.g7.chordate-traits": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хордови",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%BE%D1%80%D0%B4%D0%BE%D0%B2%D0%B8"
      }
    ],
    "biology.g7.fish": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Риба",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%B1%D0%B0"
      }
    ],
    "biology.g7.amphibians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Земноводни",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B5%D0%BC%D0%BD%D0%BE%D0%B2%D0%BE%D0%B4%D0%BD%D0%B8"
      }
    ],
    "biology.g7.reptiles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Влечуги",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BB%D0%B5%D1%87%D1%83%D0%B3%D0%B8"
      }
    ],
    "biology.g7.birds": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Птици",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%82%D0%B8%D1%86%D0%B8"
      }
    ],
    "biology.g7.mammals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бозайници",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BE%D0%B7%D0%B0%D0%B9%D0%BD%D0%B8%D1%86%D0%B8"
      }
    ],
    "biology.g7.vertebrates": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гръбначни",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D1%8A%D0%B1%D0%BD%D0%B0%D1%87%D0%BD%D0%B8"
      }
    ],
    "biology.ecology.ecosystem": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екосистема",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%BE%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "biology.g7.organisms-and-people": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биотехнология",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "biology.g7.biodiversity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биоразнообразие",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%80%D0%B0%D0%B7%D0%BD%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%B8%D0%B5"
      }
    ],
    "biology.g7.human-impact": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Устойчиво развитие",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D1%82%D0%BE%D0%B9%D1%87%D0%B8%D0%B2%D0%BE_%D1%80%D0%B0%D0%B7%D0%B2%D0%B8%D1%82%D0%B8%D0%B5"
      }
    ],
    "biology.g7.environment-health": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "biology.g7.lab-skills": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Научен метод",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%83%D1%87%D0%B5%D0%BD_%D0%BC%D0%B5%D1%82%D0%BE%D0%B4"
      }
    ],
    "biology.g7.first-aid": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Първа помощ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%80%D0%B2%D0%B0_%D0%BF%D0%BE%D0%BC%D0%BE%D1%89"
      }
    ],
    "biology.g8.human-mammal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Човек",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%BE%D0%B2%D0%B5%D0%BA"
      }
    ],
    "biology.g8.tissues": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тъкан",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D0%BA%D0%B0%D0%BD"
      }
    ],
    "biology.g8.skeleton": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скелет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%B5%D0%BB%D0%B5%D1%82"
      }
    ],
    "biology.g8.muscles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мускул",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D1%81%D0%BA%D1%83%D0%BB"
      }
    ],
    "biology.g8.blood": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръв",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D0%B2"
      }
    ],
    "biology.body.circulation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сърце",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D1%80%D1%86%D0%B5"
      }
    ],
    "biology.body.respiration": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дихателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%85%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "biology.body.digestion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Храносмилане",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D0%BD%D0%BE%D1%81%D0%BC%D0%B8%D0%BB%D0%B0%D0%BD%D0%B5"
      }
    ],
    "biology.body.nutrition": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Здравословно хранене",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D0%BE%D1%81%D0%BB%D0%BE%D0%B2%D0%BD%D0%BE_%D1%85%D1%80%D0%B0%D0%BD%D0%B5%D0%BD%D0%B5"
      }
    ],
    "biology.g8.metabolism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Метаболизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%82%D0%B0%D0%B1%D0%BE%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "biology.g8.excretion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бъбрек",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%B1%D1%80%D0%B5%D0%BA"
      }
    ],
    "biology.g8.skin": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кожа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%B6%D0%B0"
      }
    ],
    "biology.g8.nervous": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рефлекс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%84%D0%BB%D0%B5%D0%BA%D1%81"
      }
    ],
    "biology.g8.brain": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Главен мозък",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D0%B2%D0%B5%D0%BD_%D0%BC%D0%BE%D0%B7%D1%8A%D0%BA"
      }
    ],
    "biology.g8.eye": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Око",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%BE"
      }
    ],
    "biology.g8.ear": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ухо",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%85%D0%BE"
      }
    ],
    "biology.g8.endocrine": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ендокринна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D0%B4%D0%BE%D0%BA%D1%80%D0%B8%D0%BD%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "biology.g8.reproduction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Полова система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BB%D0%BE%D0%B2%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "biology.g8.infections": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Инфекциозна болест",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%84%D0%B5%D0%BA%D1%86%D0%B8%D0%BE%D0%B7%D0%BD%D0%B0_%D0%B1%D0%BE%D0%BB%D0%B5%D1%81%D1%82"
      }
    ],
    "biology.g8.risk": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тютюнопушене",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8E%D1%82%D1%8E%D0%BD%D0%BE%D0%BF%D1%83%D1%88%D0%B5%D0%BD%D0%B5"
      }
    ],
    "biology.g9.elements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вода",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%BE%D0%B4%D0%B0"
      }
    ],
    "biology.g9.carbohydrates-lipids": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Липид",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D0%BF%D0%B8%D0%B4"
      }
    ],
    "biology.g9.proteins": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ензим",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D0%B7%D0%B8%D0%BC"
      }
    ],
    "biology.genetics.dna": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дезоксирибонуклеинова киселина",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B7%D0%BE%D0%BA%D1%81%D0%B8%D1%80%D0%B8%D0%B1%D0%BE%D0%BD%D1%83%D0%BA%D0%BB%D0%B5%D0%B8%D0%BD%D0%BE%D0%B2%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "biology.g9.rna-atp": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рибонуклеинова киселина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%B1%D0%BE%D0%BD%D1%83%D0%BA%D0%BB%D0%B5%D0%B8%D0%BD%D0%BE%D0%B2%D0%B0_%D0%BA%D0%B8%D1%81%D0%B5%D0%BB%D0%B8%D0%BD%D0%B0"
      }
    ],
    "biology.g9.prokaryotes-eukaryotes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прокариоти",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BA%D0%B0%D1%80%D0%B8%D0%BE%D1%82%D0%B8"
      }
    ],
    "biology.g9.membrane": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетъчна мембрана",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D1%8A%D1%87%D0%BD%D0%B0_%D0%BC%D0%B5%D0%BC%D0%B1%D1%80%D0%B0%D0%BD%D0%B0"
      }
    ],
    "biology.g9.organelles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Митохондрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D1%82%D0%BE%D1%85%D0%BE%D0%BD%D0%B4%D1%80%D0%B8%D1%8F"
      }
    ],
    "biology.g9.viruses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вируси",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D1%80%D1%83%D1%81%D0%B8"
      }
    ],
    "biology.g9.photosynthesis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотосинтеза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7%D0%B0"
      }
    ],
    "biology.g9.respiration": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Клетъчно дишане",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B5%D1%82%D1%8A%D1%87%D0%BD%D0%BE_%D0%B4%D0%B8%D1%88%D0%B0%D0%BD%D0%B5"
      }
    ],
    "biology.g9.protein-synthesis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Транслация (биология)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BD%D1%81%D0%BB%D0%B0%D1%86%D0%B8%D1%8F_(%D0%B1%D0%B8%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F)"
      }
    ],
    "biology.g9.cell-cycle": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cell cycle",
        "url": "https://en.wikipedia.org/wiki/Cell_cycle"
      }
    ],
    "biology.genetics.cell-division": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Митоза",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D1%82%D0%BE%D0%B7%D0%B0"
      }
    ],
    "biology.g9.biotech": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Генно инженерство",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BD%D0%BD%D0%BE_%D0%B8%D0%BD%D0%B6%D0%B5%D0%BD%D0%B5%D1%80%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "biology.g10.levels": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Biological organisation",
        "url": "https://en.wikipedia.org/wiki/Biological_organisation"
      }
    ],
    "biology.g10.plant-processes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Транспирация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BD%D1%81%D0%BF%D0%B8%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "biology.g10.animal-processes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Физиология",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%B7%D0%B8%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "biology.g10.reproduction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Безполово размножаване",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B5%D0%B7%D0%BF%D0%BE%D0%BB%D0%BE%D0%B2%D0%BE_%D1%80%D0%B0%D0%B7%D0%BC%D0%BD%D0%BE%D0%B6%D0%B0%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "biology.genetics.mendel": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закони на Мендел",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%D0%B8_%D0%BD%D0%B0_%D0%9C%D0%B5%D0%BD%D0%B4%D0%B5%D0%BB"
      }
    ],
    "biology.g10.dihybrid": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закони на Мендел",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%D0%B8_%D0%BD%D0%B0_%D0%9C%D0%B5%D0%BD%D0%B4%D0%B5%D0%BB"
      }
    ],
    "biology.g10.sex-linked": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Sex linkage",
        "url": "https://en.wikipedia.org/wiki/Sex_linkage"
      }
    ],
    "biology.g10.variation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мутация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "biology.g10.human-genetics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Генетика",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BD%D0%B5%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "biology.g10.population": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Популация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BF%D1%83%D0%BB%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "biology.g10.biocenosis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биоценоза",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%86%D0%B5%D0%BD%D0%BE%D0%B7%D0%B0"
      }
    ],
    "biology.ecology.energy-pyramid": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екологична пирамида",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%BD%D0%B0_%D0%BF%D0%B8%D1%80%D0%B0%D0%BC%D0%B8%D0%B4%D0%B0"
      }
    ],
    "biology.g10.cycles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръговрат на въглерода",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D0%B3%D0%BE%D0%B2%D1%80%D0%B0%D1%82_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%B3%D0%BB%D0%B5%D1%80%D0%BE%D0%B4%D0%B0"
      }
    ],
    "biology.g10.pollution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Замърсяване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BC%D1%8A%D1%80%D1%81%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "biology.g10.sustainability": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биоразнообразие",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%80%D0%B0%D0%B7%D0%BD%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%B8%D0%B5"
      }
    ],
    "biology.g10.origin-life": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Произход на живота",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%B8%D0%B7%D1%85%D0%BE%D0%B4_%D0%BD%D0%B0_%D0%B6%D0%B8%D0%B2%D0%BE%D1%82%D0%B0"
      }
    ],
    "biology.g10.darwin": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естествен отбор",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%81%D1%82%D0%B2%D0%B5%D0%BD_%D0%BE%D1%82%D0%B1%D0%BE%D1%80"
      }
    ],
    "biology.g10.speciation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Видообразуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B4%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "biology.g10.evidence": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Еволюция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "biology.g10.human-origin": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Еволюция на човека",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D1%87%D0%BE%D0%B2%D0%B5%D0%BA%D0%B0"
      }
    ],
    "history.time.sources": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Historical source",
        "url": "https://en.wikipedia.org/wiki/Historical_source"
      }
    ],
    "history.time.centuries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Век",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BA"
      }
    ],
    "history.time.years-calc": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "След Христа",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%B5%D0%B4_%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%B0"
      }
    ],
    "history.g5.historical-map": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "history.g5.prehistory": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Праистория",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B8%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.ancient.east": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Древен Египет",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B2%D0%B5%D0%BD_%D0%95%D0%B3%D0%B8%D0%BF%D0%B5%D1%82"
      }
    ],
    "history.g5.writing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Писменост",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D1%81%D0%BC%D0%B5%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "history.g5.india-china": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "История на Китай",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%9A%D0%B8%D1%82%D0%B0%D0%B9"
      }
    ],
    "history.g5.hebrews-phoenicians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Финикия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BD%D0%B8%D0%BA%D0%B8%D1%8F"
      }
    ],
    "history.ancient.greece": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Древна Гърция",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B2%D0%BD%D0%B0_%D0%93%D1%8A%D1%80%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g5.athens-sparta": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атинска демокрация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%B8%D0%BD%D1%81%D0%BA%D0%B0_%D0%B4%D0%B5%D0%BC%D0%BE%D0%BA%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g5.greek-culture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Древногръцка митология",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B2%D0%BD%D0%BE%D0%B3%D1%80%D1%8A%D1%86%D0%BA%D0%B0_%D0%BC%D0%B8%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "history.g5.hellenism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Александър III Македонски",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%8A%D1%80_III_%D0%9C%D0%B0%D0%BA%D0%B5%D0%B4%D0%BE%D0%BD%D1%81%D0%BA%D0%B8"
      }
    ],
    "history.ancient.thracians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Траки",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BA%D0%B8"
      }
    ],
    "history.g5.odrysian": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Одриско царство",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B4%D1%80%D0%B8%D1%81%D0%BA%D0%BE_%D1%86%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "history.g5.thracian-heritage": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Казанлъшка гробница",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D0%BB%D1%8A%D1%88%D0%BA%D0%B0_%D0%B3%D1%80%D0%BE%D0%B1%D0%BD%D0%B8%D1%86%D0%B0"
      }
    ],
    "history.ancient.rome": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Древен Рим",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B2%D0%B5%D0%BD_%D0%A0%D0%B8%D0%BC"
      }
    ],
    "history.g5.roman-republic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Римска република",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%B0_%D1%80%D0%B5%D0%BF%D1%83%D0%B1%D0%BB%D0%B8%D0%BA%D0%B0"
      }
    ],
    "history.g5.roman-empire": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Римска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g5.christianity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Християнство",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%B8%D1%8F%D0%BD%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "history.g5.rome-fall": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Западна Римска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B0%D0%B4%D0%BD%D0%B0_%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g6.middle-ages": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Средновековие",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B5%D0%B4%D0%BD%D0%BE%D0%B2%D0%B5%D0%BA%D0%BE%D0%B2%D0%B8%D0%B5"
      }
    ],
    "history.g6.byzantium": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Византийска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B7%D0%B0%D0%BD%D1%82%D0%B8%D0%B9%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g6.franks": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карл Велики",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D0%BB_%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%B8"
      }
    ],
    "history.g6.islam": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ислям",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D0%BB%D1%8F%D0%BC"
      }
    ],
    "history.g6.feudal": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Феодализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B5%D0%BE%D0%B4%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g6.church": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Схизма",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%85%D0%B8%D0%B7%D0%BC%D0%B0"
      }
    ],
    "history.g6.crusades": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кръстоносен поход",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%8A%D1%81%D1%82%D0%BE%D0%BD%D0%BE%D1%81%D0%B5%D0%BD_%D0%BF%D0%BE%D1%85%D0%BE%D0%B4"
      }
    ],
    "history.g6.towns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гилдия",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B8%D0%BB%D0%B4%D0%B8%D1%8F"
      }
    ],
    "history.g6.slavs-protobulgars": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прабългари",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8"
      }
    ],
    "history.medieval.founding": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аспарух",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%81%D0%BF%D0%B0%D1%80%D1%83%D1%85"
      }
    ],
    "history.g6.krum-omurtag": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Крум",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%83%D0%BC"
      }
    ],
    "history.medieval.alphabet": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кирил и Методий",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%80%D0%B8%D0%BB_%D0%B8_%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%D0%B8%D0%B9"
      }
    ],
    "history.medieval.golden-age": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Симеон I",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BC%D0%B5%D0%BE%D0%BD_I"
      }
    ],
    "history.g6.nationality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българи",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8"
      }
    ],
    "history.g6.samuil": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Самуил",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BC%D1%83%D0%B8%D0%BB"
      }
    ],
    "history.g6.byzantine-rule": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Въстание на Петър Делян",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8A%D1%81%D1%82%D0%B0%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%9F%D0%B5%D1%82%D1%8A%D1%80_%D0%94%D0%B5%D0%BB%D1%8F%D0%BD"
      }
    ],
    "history.medieval.second-kingdom": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Втора българска държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%82%D0%BE%D1%80%D0%B0_%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "history.g6.tarnovo-culture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Боянска църква",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BE%D1%8F%D0%BD%D1%81%D0%BA%D0%B0_%D1%86%D1%8A%D1%80%D0%BA%D0%B2%D0%B0"
      }
    ],
    "history.g6.synchrony": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хронология",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%BE%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "history.g6.two-sources": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Historical source",
        "url": "https://en.wikipedia.org/wiki/Historical_source"
      }
    ],
    "history.g6.portrait": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Иван Асен II",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B2%D0%B0%D0%BD_%D0%90%D1%81%D0%B5%D0%BD_II"
      }
    ],
    "history.g6.ottoman-conquest": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българо-османски войни",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%BE-%D0%BE%D1%81%D0%BC%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B8"
      }
    ],
    "history.g7.discoveries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Велики географски открития",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%B8_%D0%B3%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B8_%D0%BE%D1%82%D0%BA%D1%80%D0%B8%D1%82%D0%B8%D1%8F"
      }
    ],
    "history.g7.renaissance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ренесанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BD%D0%B5%D1%81%D0%B0%D0%BD%D1%81"
      }
    ],
    "history.g7.reformation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реформация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g7.absolutism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Абсолютна монархия",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B1%D1%81%D0%BE%D0%BB%D1%8E%D1%82%D0%BD%D0%B0_%D0%BC%D0%BE%D0%BD%D0%B0%D1%80%D1%85%D0%B8%D1%8F"
      }
    ],
    "history.g7.enlightenment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Просвещение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%81%D0%B2%D0%B5%D1%89%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "history.g7.american-revolution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Американска война за независимост",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B0_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B0_%D0%B7%D0%B0_%D0%BD%D0%B5%D0%B7%D0%B0%D0%B2%D0%B8%D1%81%D0%B8%D0%BC%D0%BE%D1%81%D1%82"
      }
    ],
    "history.g7.french-revolution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Френска революция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D1%80%D0%B5%D0%BD%D1%81%D0%BA%D0%B0_%D1%80%D0%B5%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g7.napoleon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Наполеон I",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BF%D0%BE%D0%BB%D0%B5%D0%BE%D0%BD_I"
      }
    ],
    "history.g7.industrial": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Индустриална революция",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D0%B4%D1%83%D1%81%D1%82%D1%80%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D1%80%D0%B5%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g7.nation-states": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обединение на Германия (1871)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%93%D0%B5%D1%80%D0%BC%D0%B0%D0%BD%D0%B8%D1%8F_(1871)"
      }
    ],
    "history.g7.ottoman-order": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Османска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D0%BC%D0%B0%D0%BD%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g7.resistance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хайдутин",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D0%B9%D0%B4%D1%83%D1%82%D0%B8%D0%BD"
      }
    ],
    "history.g7.monasteries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Килийно училище",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BB%D0%B8%D0%B9%D0%BD%D0%BE_%D1%83%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "history.revival.paisius": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Паисий Хилендарски",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%B8%D1%81%D0%B8%D0%B9_%D0%A5%D0%B8%D0%BB%D0%B5%D0%BD%D0%B4%D0%B0%D1%80%D1%81%D0%BA%D0%B8"
      }
    ],
    "history.revival.education": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българско възраждане",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%BE_%D0%B2%D1%8A%D0%B7%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D0%B5"
      }
    ],
    "history.g7.revival-culture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Захарий Зограф",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D1%85%D0%B0%D1%80%D0%B8%D0%B9_%D0%97%D0%BE%D0%B3%D1%80%D0%B0%D1%84"
      }
    ],
    "history.g7.info-search": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Търсачка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D1%80%D1%81%D0%B0%D1%87%D0%BA%D0%B0"
      }
    ],
    "history.g7.rakovski": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Георги Раковски",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D1%80%D0%B3%D0%B8_%D0%A0%D0%B0%D0%BA%D0%BE%D0%B2%D1%81%D0%BA%D0%B8"
      }
    ],
    "history.revival.levski-botev": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Васил Левски",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D1%81%D0%B8%D0%BB_%D0%9B%D0%B5%D0%B2%D1%81%D0%BA%D0%B8"
      }
    ],
    "history.revival.april-uprising": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Априлско въстание",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BF%D1%80%D0%B8%D0%BB%D1%81%D0%BA%D0%BE_%D0%B2%D1%8A%D1%81%D1%82%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "history.revival.liberation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Освобождение на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D0%B2%D0%BE%D0%B1%D0%BE%D0%B6%D0%B4%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g7.citizens": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разделение на властите",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%B2%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D1%82%D0%B5"
      }
    ],
    "history.g8.facts-interpretations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Историография",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "history.g8.source-analysis": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Source criticism",
        "url": "https://en.wikipedia.org/wiki/Source_criticism"
      }
    ],
    "history.g8.civilization": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цивилизация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%B2%D0%B8%D0%BB%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g8.ancient-government": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Демокрация",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BC%D0%BE%D0%BA%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g8.ancient-law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Законник на Хамурапи",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%D0%BD%D0%B8%D0%BA_%D0%BD%D0%B0_%D0%A5%D0%B0%D0%BC%D1%83%D1%80%D0%B0%D0%BF%D0%B8"
      }
    ],
    "history.g8.world-religions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Религия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BB%D0%B8%D0%B3%D0%B8%D1%8F"
      }
    ],
    "history.g8.unesco": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обекти на световното наследство в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%B5%D0%BA%D1%82%D0%B8_%D0%BD%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%BD%D0%BE%D1%82%D0%BE_%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D1%81%D1%82%D0%B2%D0%BE_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g8.medieval-state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Монархия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D0%B0%D1%80%D1%85%D0%B8%D1%8F"
      }
    ],
    "history.g8.east-west": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Византийска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B7%D0%B0%D0%BD%D1%82%D0%B8%D0%B9%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g8.bulgaria-europe": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Първа българска държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%80%D0%B2%D0%B0_%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "history.g8.ottoman-empire": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Османска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D0%BC%D0%B0%D0%BD%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g8.scientific-revolution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Научна революция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%83%D1%87%D0%BD%D0%B0_%D1%80%D0%B5%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g8.colonial": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Колониализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BB%D0%BE%D0%BD%D0%B8%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g8.european-heritage": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ренесанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BD%D0%B5%D1%81%D0%B0%D0%BD%D1%81"
      }
    ],
    "history.g9.rights-ideas": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Права на човека",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B0_%D0%BD%D0%B0_%D1%87%D0%BE%D0%B2%D0%B5%D0%BA%D0%B0"
      }
    ],
    "history.g9.ideologies": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Либерализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D0%B1%D0%B5%D1%80%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g9.industrial-society": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Индустриална революция",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D0%B4%D1%83%D1%81%D1%82%D1%80%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D1%80%D0%B5%D0%B2%D0%BE%D0%BB%D1%8E%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g9.nations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Национализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g9.imperialism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Империализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g9.tarnovo-constitution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Търновска конституция",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D1%80%D0%BD%D0%BE%D0%B2%D1%81%D0%BA%D0%B0_%D0%BA%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g9.state-building": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стефан Стамболов",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B5%D1%84%D0%B0%D0%BD_%D0%A1%D1%82%D0%B0%D0%BC%D0%B1%D0%BE%D0%BB%D0%BE%D0%B2"
      }
    ],
    "history.g9.balkan-wars": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Балкански войни",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%BB%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B8"
      }
    ],
    "history.g9.ww1": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Първа световна война",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%80%D0%B2%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B0"
      }
    ],
    "history.g9.tables-charts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диаграма",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "history.g9.digital-sources": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна библиотека",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D0%B1%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D1%82%D0%B5%D0%BA%D0%B0"
      }
    ],
    "history.g10.peace-1919": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общество на народите",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%BD%D0%B0%D1%80%D0%BE%D0%B4%D0%B8%D1%82%D0%B5"
      }
    ],
    "history.g10.totalitarian": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тоталитаризъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%BE%D1%82%D0%B0%D0%BB%D0%B8%D1%82%D0%B0%D1%80%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "history.g10.great-depression": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Голямата депресия",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D0%BB%D1%8F%D0%BC%D0%B0%D1%82%D0%B0_%D0%B4%D0%B5%D0%BF%D1%80%D0%B5%D1%81%D0%B8%D1%8F"
      }
    ],
    "history.g10.bulgaria-interwar": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Александър Стамболийски",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B5%D0%BA%D1%81%D0%B0%D0%BD%D0%B4%D1%8A%D1%80_%D0%A1%D1%82%D0%B0%D0%BC%D0%B1%D0%BE%D0%BB%D0%B8%D0%B9%D1%81%D0%BA%D0%B8"
      }
    ],
    "history.g10.ww2": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Втора световна война",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%82%D0%BE%D1%80%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B0"
      }
    ],
    "history.g10.bulgaria-ww2": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "България във Втората световна война",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F_%D0%B2%D1%8A%D0%B2_%D0%92%D1%82%D0%BE%D1%80%D0%B0%D1%82%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B0"
      }
    ],
    "history.g10.un-rights": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Всеобща декларация за правата на човека",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%81%D0%B5%D0%BE%D0%B1%D1%89%D0%B0_%D0%B4%D0%B5%D0%BA%D0%BB%D0%B0%D1%80%D0%B0%D1%86%D0%B8%D1%8F_%D0%B7%D0%B0_%D0%BF%D1%80%D0%B0%D0%B2%D0%B0%D1%82%D0%B0_%D0%BD%D0%B0_%D1%87%D0%BE%D0%B2%D0%B5%D0%BA%D0%B0"
      }
    ],
    "history.g10.cold-war": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Студена война",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D1%83%D0%B4%D0%B5%D0%BD%D0%B0_%D0%B2%D0%BE%D0%B9%D0%BD%D0%B0"
      }
    ],
    "history.g10.socialist-bulgaria": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Народна република България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D1%80%D0%B5%D0%BF%D1%83%D0%B1%D0%BB%D0%B8%D0%BA%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "history.g10.transition": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "History of Bulgaria (1990–present)",
        "url": "https://en.wikipedia.org/wiki/History_of_Bulgaria_(1990%E2%80%93present)"
      }
    ],
    "history.g10.eu-nato": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "2007 enlargement of the European Union",
        "url": "https://en.wikipedia.org/wiki/2007_enlargement_of_the_European_Union"
      }
    ],
    "history.g10.global-world": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глобализация",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%BE%D0%B1%D0%B0%D0%BB%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "history.g10.essay": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Есе",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D0%B5"
      }
    ],
    "bulgarian.g1.sound-letter": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фонема",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D0%BD%D0%B5%D0%BC%D0%B0"
      }
    ],
    "bulgarian.g1.vowels-consonants": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гласен звук",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D1%81%D0%B5%D0%BD_%D0%B7%D0%B2%D1%83%D0%BA"
      }
    ],
    "bulgarian.g1.syllables": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сричка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B8%D1%87%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g1.stress": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ударение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%B4%D0%B0%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g1.word-sentence": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g1.capital-letter": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Letter case",
        "url": "https://en.wikipedia.org/wiki/Letter_case"
      }
    ],
    "bulgarian.g1.end-marks": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Препинателни знаци",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%BF%D0%B8%D0%BD%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B8_%D0%B7%D0%BD%D0%B0%D1%86%D0%B8"
      }
    ],
    "bulgarian.g1.politeness": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Етикет",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%82%D0%B8%D0%BA%D0%B5%D1%82"
      }
    ],
    "bulgarian.g1.short-text": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Reading comprehension",
        "url": "https://en.wikipedia.org/wiki/Reading_comprehension"
      }
    ],
    "bulgarian.g1.fairy-tale": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Приказка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BA%D0%B0%D0%B7%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g1.riddles-proverbs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гатанка",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B0%D1%82%D0%B0%D0%BD%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g1.poem": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стихотворение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B8%D1%85%D0%BE%D1%82%D0%B2%D0%BE%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g1.title-author": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Заглавие",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%B3%D0%BB%D0%B0%D0%B2%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g2.voiced-voiceless": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съгласна",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B3%D0%BB%D0%B0%D1%81%D0%BD%D0%B0"
      }
    ],
    "bulgarian.g2.soft-hard": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Палатализация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BB%D0%B0%D1%82%D0%B0%D0%BB%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g2.hyphenation": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Syllabification",
        "url": "https://en.wikipedia.org/wiki/Syllabification"
      }
    ],
    "bulgarian.g2.word-meaning": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Речник",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%87%D0%BD%D0%B8%D0%BA"
      }
    ],
    "bulgarian.g2.synonyms-antonyms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Синоним",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BD%D0%BE%D0%BD%D0%B8%D0%BC"
      }
    ],
    "bulgarian.g2.related-words": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Словообразуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B2%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g2.nouns-intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съществително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g2.adjectives-intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прилагателно име",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BB%D0%B0%D0%B3%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g2.verbs-intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глагол",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D0%B3%D0%BE%D0%BB"
      }
    ],
    "bulgarian.g2.proper-nouns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съществително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g2.phrase-sentence": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Словосъчетание",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B2%D0%BE%D1%81%D1%8A%D1%87%D0%B5%D1%82%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g2.sentence-purpose": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g2.greeting-card": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Поздравителна картичка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B7%D0%B4%D1%80%D0%B0%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D0%BA%D0%B0%D1%80%D1%82%D0%B8%D1%87%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g2.fable": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Басня",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D1%81%D0%BD%D1%8F"
      }
    ],
    "bulgarian.g2.folk-song": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Народна песен",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BF%D0%B5%D1%81%D0%B5%D0%BD"
      }
    ],
    "bulgarian.g2.dialogue-monologue": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диалог",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%BB%D0%BE%D0%B3"
      }
    ],
    "bulgarian.g2.hero": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Литературен герой",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B5%D0%BD_%D0%B3%D0%B5%D1%80%D0%BE%D0%B9"
      }
    ],
    "bulgarian.g3.root-prefix": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Представка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%B4%D1%81%D1%82%D0%B0%D0%B2%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g3.compound-words": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Compound (linguistics)",
        "url": "https://en.wikipedia.org/wiki/Compound_(linguistics)"
      }
    ],
    "bulgarian.g3.vowel-spelling": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "bulgarian.g3.consonant-spelling": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "bulgarian.g3.noun-gender-number": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Род (граматика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%B4_(%D0%B3%D1%80%D0%B0%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "bulgarian.g3.adjective-agreement": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прилагателно име",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BB%D0%B0%D0%B3%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g3.verb-person-tense": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глагол",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D0%B3%D0%BE%D0%BB"
      }
    ],
    "bulgarian.g3.personal-pronouns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Местоимение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D1%82%D0%BE%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g3.direct-figurative": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Метафора",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%82%D0%B0%D1%84%D0%BE%D1%80%D0%B0"
      }
    ],
    "bulgarian.g3.simple-complex": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g3.retelling": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Преразказ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D1%80%D0%B0%D0%B7%D0%BA%D0%B0%D0%B7"
      }
    ],
    "bulgarian.g3.letter": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Писмо",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D1%81%D0%BC%D0%BE"
      }
    ],
    "bulgarian.g3.legend": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Легенда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B5%D0%B3%D0%B5%D0%BD%D0%B4%D0%B0"
      }
    ],
    "bulgarian.g3.epithet-comparison": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Епитет",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BF%D0%B8%D1%82%D0%B5%D1%82"
      }
    ],
    "bulgarian.g3.narration-description": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разказ",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%BA%D0%B0%D0%B7"
      }
    ],
    "bulgarian.g3.episodes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сюжет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8E%D0%B6%D0%B5%D1%82"
      }
    ],
    "bulgarian.g4.numerals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Числително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B8%D1%81%D0%BB%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g4.article-intro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Членуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%BB%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g4.verb-tenses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Време (граматика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%80%D0%B5%D0%BC%D0%B5_(%D0%B3%D1%80%D0%B0%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "bulgarian.g4.main-parts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Подлог",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B4%D0%BB%D0%BE%D0%B3"
      }
    ],
    "bulgarian.g4.complex-linking": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g4.comma-simple": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g4.speech-situation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g4.opinion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аргументация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%80%D0%B3%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g4.theme-title": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Заглавие",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%B3%D0%BB%D0%B0%D0%B2%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g4.editing": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Editing",
        "url": "https://en.wikipedia.org/wiki/Editing"
      }
    ],
    "bulgarian.g4.online": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Нетикет",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D1%82%D0%B8%D0%BA%D0%B5%D1%82"
      }
    ],
    "bulgarian.g4.personification-repetition": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Олицетворение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BB%D0%B8%D1%86%D0%B5%D1%82%D0%B2%D0%BE%D1%80%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g4.compare-works": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сравнително литературознание",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%BE%D0%B7%D0%BD%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g4.homeland-identity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Български народни празници и обичаи",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B8_%D0%BD%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B8_%D0%BF%D1%80%D0%B0%D0%B7%D0%BD%D0%B8%D1%86%D0%B8_%D0%B8_%D0%BE%D0%B1%D0%B8%D1%87%D0%B0%D0%B8"
      }
    ],
    "bulgarian.g4.encyclopedia": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Енциклопедия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D1%86%D0%B8%D0%BA%D0%BB%D0%BE%D0%BF%D0%B5%D0%B4%D0%B8%D1%8F"
      }
    ],
    "bulgarian.reading.main-idea": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Theme (narrative)",
        "url": "https://en.wikipedia.org/wiki/Theme_(narrative)"
      }
    ],
    "bulgarian.reading.fact-opinion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Факт",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%BA%D1%82"
      }
    ],
    "bulgarian.reading.text-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Текст",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BA%D1%81%D1%82"
      }
    ],
    "bulgarian.g5.text-plan": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Outline (list)",
        "url": "https://en.wikipedia.org/wiki/Outline_(list)"
      }
    ],
    "bulgarian.g5.retelling": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Преразказ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D1%80%D0%B0%D0%B7%D0%BA%D0%B0%D0%B7"
      }
    ],
    "bulgarian.g5.notice-invitation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обява",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%8F%D0%B2%D0%B0"
      }
    ],
    "bulgarian.spelling.vowels": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Vowel reduction",
        "url": "https://en.wikipedia.org/wiki/Vowel_reduction"
      }
    ],
    "bulgarian.spelling.consonants": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Final-obstruent devoicing",
        "url": "https://en.wikipedia.org/wiki/Final-obstruent_devoicing"
      }
    ],
    "bulgarian.g5.morphemes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Морфема",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D1%80%D1%84%D0%B5%D0%BC%D0%B0"
      }
    ],
    "bulgarian.g5.lexis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Омоним",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BC%D0%BE%D0%BD%D0%B8%D0%BC"
      }
    ],
    "bulgarian.grammar.parts-of-speech": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Част на речта",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B0%D1%81%D1%82_%D0%BD%D0%B0_%D1%80%D0%B5%D1%87%D1%82%D0%B0"
      }
    ],
    "bulgarian.g5.noun": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съществително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.spelling.article": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Членуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%BB%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g5.adjective": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прилагателно име",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BB%D0%B0%D0%B3%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g5.numerals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Числително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B8%D1%81%D0%BB%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g5.verb": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глагол",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%B0%D0%B3%D0%BE%D0%BB"
      }
    ],
    "bulgarian.grammar.subject-predicate": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сказуемо",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%B0%D0%B7%D1%83%D0%B5%D0%BC%D0%BE"
      }
    ],
    "bulgarian.g5.secondary-parts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Определение (граматика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D1%80%D0%B5%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_(%D0%B3%D1%80%D0%B0%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "bulgarian.g5.vocative-lists": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звателен падеж",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D0%B0%D1%82%D0%B5%D0%BB%D0%B5%D0%BD_%D0%BF%D0%B0%D0%B4%D0%B5%D0%B6"
      }
    ],
    "bulgarian.grammar.sentence-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g5.myth": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мит",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D1%82"
      }
    ],
    "bulgarian.g5.folk-tale": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Приказка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BA%D0%B0%D0%B7%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g5.folk-songs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Народна песен",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BF%D0%B5%D1%81%D0%B5%D0%BD"
      }
    ],
    "bulgarian.g5.proverbs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пословица",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D1%81%D0%BB%D0%BE%D0%B2%D0%B8%D1%86%D0%B0"
      }
    ],
    "bulgarian.g5.literary-tale": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Приказка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BA%D0%B0%D0%B7%D0%BA%D0%B0"
      }
    ],
    "bulgarian.reading.inference": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Умозаключение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%BC%D0%BE%D0%B7%D0%B0%D0%BA%D0%BB%D1%8E%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g6.discussion": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Conversation",
        "url": "https://en.wikipedia.org/wiki/Conversation"
      }
    ],
    "bulgarian.g6.yat": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Променливо „я“",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BC%D0%B5%D0%BD%D0%BB%D0%B8%D0%B2%D0%BE_%E2%80%9E%D1%8F%E2%80%9C"
      }
    ],
    "bulgarian.spelling.compound-words": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Compound (linguistics)",
        "url": "https://en.wikipedia.org/wiki/Compound_(linguistics)"
      }
    ],
    "bulgarian.g6.phraseology": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фразеологизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D1%80%D0%B0%D0%B7%D0%B5%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g6.pronouns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Местоимение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D1%82%D0%BE%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g6.verb-tenses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Минало неопределено време",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BD%D0%B0%D0%BB%D0%BE_%D0%BD%D0%B5%D0%BE%D0%BF%D1%80%D0%B5%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%BE_%D0%B2%D1%80%D0%B5%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g6.verb-aspect": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вид на глагола",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B4_%D0%BD%D0%B0_%D0%B3%D0%BB%D0%B0%D0%B3%D0%BE%D0%BB%D0%B0"
      }
    ],
    "bulgarian.g6.invariable": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Наречие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%B5%D1%87%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g6.compound-sentence": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно съчинено изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D1%81%D1%8A%D1%87%D0%B8%D0%BD%D0%B5%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.grammar.complex-comma": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g6.direct-speech": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Quotation",
        "url": "https://en.wikipedia.org/wiki/Quotation"
      }
    ],
    "bulgarian.literature.genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Литературен род",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B5%D0%BD_%D1%80%D0%BE%D0%B4"
      }
    ],
    "bulgarian.literature.devices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Троп",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%BE%D0%BF"
      }
    ],
    "bulgarian.g6.plot": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сюжет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8E%D0%B6%D0%B5%D1%82"
      }
    ],
    "bulgarian.g6.hero-portrait": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Литературен герой",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B5%D0%BD_%D0%B3%D0%B5%D1%80%D0%BE%D0%B9"
      }
    ],
    "bulgarian.g6.landscape": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Landscape",
        "url": "https://en.wikipedia.org/wiki/Landscape"
      }
    ],
    "bulgarian.g6.travelogue": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пътепис",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%82%D0%B5%D0%BF%D0%B8%D1%81"
      }
    ],
    "bulgarian.g7.participles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Причастие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%87%D0%B0%D1%81%D1%82%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.gerund": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Деепричастие",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B5%D0%BF%D1%80%D0%B8%D1%87%D0%B0%D1%81%D1%82%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.moods": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Наклонение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BA%D0%BB%D0%BE%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.renarrative": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Преизказно наклонение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%B8%D0%B7%D0%BA%D0%B0%D0%B7%D0%BD%D0%BE_%D0%BD%D0%B0%D0%BA%D0%BB%D0%BE%D0%BD%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.voice": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Залог",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BB%D0%BE%D0%B3"
      }
    ],
    "bulgarian.g7.subordinate": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно съставно изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D1%81%D1%8A%D1%81%D1%82%D0%B0%D0%B2%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.subordinate-comma": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g7.relative-pronouns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Местоимение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D1%82%D0%BE%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g7.errors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "bulgarian.g7.argument": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%B7%D0%B0"
      }
    ],
    "bulgarian.g7.retelling-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Преразказ",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D1%80%D0%B0%D0%B7%D0%BA%D0%B0%D0%B7"
      }
    ],
    "bulgarian.g7.tropes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хипербола (литература)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%BF%D0%B5%D1%80%D0%B1%D0%BE%D0%BB%D0%B0_(%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0)"
      }
    ],
    "bulgarian.g7.epic-genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Роман",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BC%D0%B0%D0%BD"
      }
    ],
    "bulgarian.g7.world-models": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Митология",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "bulgarian.literature.revival-poets": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Христо Ботев",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE_%D0%91%D0%BE%D1%82%D0%B5%D0%B2"
      }
    ],
    "bulgarian.g7.authors-works": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българска литература",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "bulgarian.g7.problem-position": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%B7%D0%B0"
      }
    ],
    "bulgarian.literature.homeland": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Иван Вазов",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B2%D0%B0%D0%BD_%D0%92%D0%B0%D0%B7%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g8.orthoepy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правоговор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%B3%D0%BE%D0%B2%D0%BE%D1%80"
      }
    ],
    "bulgarian.g8.yat": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Променливо „я“",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BC%D0%B5%D0%BD%D0%BB%D0%B8%D0%B2%D0%BE_%E2%80%9E%D1%8F%E2%80%9C"
      }
    ],
    "bulgarian.g8.consonants": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Final-obstruent devoicing",
        "url": "https://en.wikipedia.org/wiki/Final-obstruent_devoicing"
      }
    ],
    "bulgarian.g8.compound-spelling": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Compound (linguistics)",
        "url": "https://en.wikipedia.org/wiki/Compound_(linguistics)"
      }
    ],
    "bulgarian.g8.capitals": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Letter case",
        "url": "https://en.wikipedia.org/wiki/Letter_case"
      }
    ],
    "bulgarian.g8.yo-ia": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Й",
        "url": "https://bg.wikipedia.org/wiki/%D0%99"
      }
    ],
    "bulgarian.g8.article": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Членуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%BB%D0%B5%D0%BD%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g8.count-form": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бройна форма на съществителните в мъжки род в българския език",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%84%D0%BE%D1%80%D0%BC%D0%B0_%D0%BD%D0%B0_%D1%81%D1%8A%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%B8%D1%82%D0%B5_%D0%B2_%D0%BC%D1%8A%D0%B6%D0%BA%D0%B8_%D1%80%D0%BE%D0%B4_%D0%B2_%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B8%D1%8F_%D0%B5%D0%B7%D0%B8%D0%BA"
      }
    ],
    "bulgarian.g8.pronouns": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Местоимение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D1%82%D0%BE%D0%B8%D0%BC%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g8.agreement": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Agreement (linguistics)",
        "url": "https://en.wikipedia.org/wiki/Agreement_(linguistics)"
      }
    ],
    "bulgarian.g8.verb-forms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Време (граматика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%80%D0%B5%D0%BC%D0%B5_(%D0%B3%D1%80%D0%B0%D0%BC%D0%B0%D1%82%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "bulgarian.g8.paronyms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пароним",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BE%D0%BD%D0%B8%D0%BC"
      }
    ],
    "bulgarian.g8.comma-homogeneous": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g8.comma-address": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Vocative case",
        "url": "https://en.wikipedia.org/wiki/Vocative_case"
      }
    ],
    "bulgarian.g8.comma-detached": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g8.comma-compound": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно съчинено изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D1%81%D1%8A%D1%87%D0%B8%D0%BD%D0%B5%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g8.comma-complex": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сложно съставно изречение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%BE%D0%B6%D0%BD%D0%BE_%D1%81%D1%8A%D1%81%D1%82%D0%B0%D0%B2%D0%BD%D0%BE_%D0%B8%D0%B7%D1%80%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g8.direct-speech": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Quotation",
        "url": "https://en.wikipedia.org/wiki/Quotation"
      }
    ],
    "bulgarian.g8.text-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Текст",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BA%D1%81%D1%82"
      }
    ],
    "bulgarian.g8.argument": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Теза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%B7%D0%B0"
      }
    ],
    "bulgarian.g8.email": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна поща",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D0%BF%D0%BE%D1%89%D0%B0"
      }
    ],
    "bulgarian.g8.essay-moral": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Есе",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D0%B5"
      }
    ],
    "bulgarian.g8.speech": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реторика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%82%D0%BE%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g8.eras": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "История на литературата",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0%D1%82%D0%B0"
      }
    ],
    "bulgarian.g8.kinds-genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Жанр",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B0%D0%BD%D1%80"
      }
    ],
    "bulgarian.g8.tropes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Троп",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%BE%D0%BF"
      }
    ],
    "bulgarian.g8.retelling": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Plot (narrative)",
        "url": "https://en.wikipedia.org/wiki/Plot_(narrative)"
      }
    ],
    "bulgarian.g8.myth": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Древногръцка митология",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D0%B5%D0%B2%D0%BD%D0%BE%D0%B3%D1%80%D1%8A%D1%86%D0%BA%D0%B0_%D0%BC%D0%B8%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g8.iliad": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Илиада",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BB%D0%B8%D0%B0%D0%B4%D0%B0"
      }
    ],
    "bulgarian.g8.antigone": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Антигона (Софокъл)",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BD%D1%82%D0%B8%D0%B3%D0%BE%D0%BD%D0%B0_(%D0%A1%D0%BE%D1%84%D0%BE%D0%BA%D1%8A%D0%BB)"
      }
    ],
    "bulgarian.g8.bible": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Библия",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%B1%D0%BB%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g8.proglas": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Проглас към Евангелието",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%B3%D0%BB%D0%B0%D1%81_%D0%BA%D1%8A%D0%BC_%D0%95%D0%B2%D0%B0%D0%BD%D0%B3%D0%B5%D0%BB%D0%B8%D0%B5%D1%82%D0%BE"
      }
    ],
    "bulgarian.g8.hrabar": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "За буквите",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0_%D0%B1%D1%83%D0%BA%D0%B2%D0%B8%D1%82%D0%B5"
      }
    ],
    "bulgarian.g8.renaissance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ренесанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BD%D0%B5%D1%81%D0%B0%D0%BD%D1%81"
      }
    ],
    "bulgarian.g8.hamlet": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хамлет",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D0%BC%D0%BB%D0%B5%D1%82"
      }
    ],
    "bulgarian.g8.quixote": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дон Кихот",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%BD_%D0%9A%D0%B8%D1%85%D0%BE%D1%82"
      }
    ],
    "bulgarian.g9.comma-conjunctions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Запетая",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BF%D0%B5%D1%82%D0%B0%D1%8F"
      }
    ],
    "bulgarian.g9.dash-colon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тире",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B8%D1%80%D0%B5"
      }
    ],
    "bulgarian.g9.numerals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Числително име",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B8%D1%81%D0%BB%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g9.style-functional": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стилистика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B8%D0%BB%D0%B8%D1%81%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g9.style-conversational": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разговорен език",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%B3%D0%BE%D0%B2%D0%BE%D1%80%D0%B5%D0%BD_%D0%B5%D0%B7%D0%B8%D0%BA"
      }
    ],
    "bulgarian.g9.style-scientific": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Scientific writing",
        "url": "https://en.wikipedia.org/wiki/Scientific_writing"
      }
    ],
    "bulgarian.g9.style-official": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Register (sociolinguistics)",
        "url": "https://en.wikipedia.org/wiki/Register_(sociolinguistics)"
      }
    ],
    "bulgarian.g9.speech-situation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "bulgarian.g9.application": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Молба",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BB%D0%B1%D0%B0"
      }
    ],
    "bulgarian.g9.cv": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Автобиография",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%82%D0%BE%D0%B1%D0%B8%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g9.science-summary": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Abstract (summary)",
        "url": "https://en.wikipedia.org/wiki/Abstract_(summary)"
      }
    ],
    "bulgarian.g9.information": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Fact-checking",
        "url": "https://en.wikipedia.org/wiki/Fact-checking"
      }
    ],
    "bulgarian.g9.enlightenment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Просвещение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%81%D0%B2%D0%B5%D1%89%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g9.romanticism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Романтизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BC%D0%B0%D0%BD%D1%82%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g9.motifs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мотив (изкуство)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D1%82%D0%B8%D0%B2_(%D0%B8%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE)"
      }
    ],
    "bulgarian.g9.revival-period": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българска литература през Възраждането",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0_%D0%BF%D1%80%D0%B5%D0%B7_%D0%92%D1%8A%D0%B7%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D0%B5%D1%82%D0%BE"
      }
    ],
    "bulgarian.g9.paisius": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "История славянобългарска",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F_%D1%81%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D0%BE%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g9.sofronius": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Житие и страдания грешнаго Софрония",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D1%82%D0%B8%D0%B5_%D0%B8_%D1%81%D1%82%D1%80%D0%B0%D0%B4%D0%B0%D0%BD%D0%B8%D1%8F_%D0%B3%D1%80%D0%B5%D1%88%D0%BD%D0%B0%D0%B3%D0%BE_%D0%A1%D0%BE%D1%84%D1%80%D0%BE%D0%BD%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g9.slaveykov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Петко Славейков",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%82%D0%BA%D0%BE_%D0%A1%D0%BB%D0%B0%D0%B2%D0%B5%D0%B9%D0%BA%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g9.karavelov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българи от старо време",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8_%D0%BE%D1%82_%D1%81%D1%82%D0%B0%D1%80%D0%BE_%D0%B2%D1%80%D0%B5%D0%BC%D0%B5"
      }
    ],
    "bulgarian.g9.botev-lyric": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Христо Ботев",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE_%D0%91%D0%BE%D1%82%D0%B5%D0%B2"
      }
    ],
    "bulgarian.g9.hadzhi-dimitar": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хаджи Димитър",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D0%B4%D0%B6%D0%B8_%D0%94%D0%B8%D0%BC%D0%B8%D1%82%D1%8A%D1%80"
      }
    ],
    "bulgarian.g9.levski-hanging": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обесването на Васил Левски",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%B5%D1%81%D0%B2%D0%B0%D0%BD%D0%B5%D1%82%D0%BE_%D0%BD%D0%B0_%D0%92%D0%B0%D1%81%D0%B8%D0%BB_%D0%9B%D0%B5%D0%B2%D1%81%D0%BA%D0%B8"
      }
    ],
    "bulgarian.g10.style-errors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Плеоназъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D0%B5%D0%BE%D0%BD%D0%B0%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g10.punctuation-review": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пунктуация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%83%D0%BD%D0%BA%D1%82%D1%83%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g10.spelling-review": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "bulgarian.g10.lexis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Неологизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B5%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g10.style-journalistic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Публицистика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%83%D0%B1%D0%BB%D0%B8%D1%86%D0%B8%D1%81%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g10.style-artistic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Художествена литература",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%83%D0%B4%D0%BE%D0%B6%D0%B5%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%B0_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "bulgarian.g10.media-summary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Медийна грамотност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%B4%D0%B8%D0%B9%D0%BD%D0%B0_%D0%B3%D1%80%D0%B0%D0%BC%D0%BE%D1%82%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "bulgarian.g10.essay-civic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Есе",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D0%B5"
      }
    ],
    "bulgarian.g10.discussion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дебат",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B1%D0%B0%D1%82"
      }
    ],
    "bulgarian.g10.realism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g10.modernism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Модернизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B4%D0%B5%D1%80%D0%BD%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "bulgarian.g10.epopee": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Епопея на забравените",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BF%D0%BE%D0%BF%D0%B5%D1%8F_%D0%BD%D0%B0_%D0%B7%D0%B0%D0%B1%D1%80%D0%B0%D0%B2%D0%B5%D0%BD%D0%B8%D1%82%D0%B5"
      }
    ],
    "bulgarian.g10.under-yoke": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Под игото",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B4_%D0%B8%D0%B3%D0%BE%D1%82%D0%BE"
      }
    ],
    "bulgarian.g10.bai-ganyo": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бай Ганьо",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%B9_%D0%93%D0%B0%D0%BD%D1%8C%D0%BE"
      }
    ],
    "bulgarian.g10.pencho": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пенчо Славейков",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D0%BD%D1%87%D0%BE_%D0%A1%D0%BB%D0%B0%D0%B2%D0%B5%D0%B9%D0%BA%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g10.yavorov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пейо Яворов",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D0%B9%D0%BE_%D0%AF%D0%B2%D0%BE%D1%80%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g10.debelyanov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Димчо Дебелянов",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%BC%D1%87%D0%BE_%D0%94%D0%B5%D0%B1%D0%B5%D0%BB%D1%8F%D0%BD%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g10.elin-pelin": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Елин Пелин",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B8%D0%BD_%D0%9F%D0%B5%D0%BB%D0%B8%D0%BD"
      }
    ],
    "bulgarian.g10.yovkov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Йордан Йовков",
        "url": "https://bg.wikipedia.org/wiki/%D0%99%D0%BE%D1%80%D0%B4%D0%B0%D0%BD_%D0%99%D0%BE%D0%B2%D0%BA%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g10.smirnenski": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Христо Смирненски",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE_%D0%A1%D0%BC%D0%B8%D1%80%D0%BD%D0%B5%D0%BD%D1%81%D0%BA%D0%B8"
      }
    ],
    "bulgarian.g10.geo-milev": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Септември (поема)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BF%D1%82%D0%B5%D0%BC%D0%B2%D1%80%D0%B8_(%D0%BF%D0%BE%D0%B5%D0%BC%D0%B0)"
      }
    ],
    "bulgarian.g10.vaptsarov": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Никола Вапцаров",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B8%D0%BA%D0%BE%D0%BB%D0%B0_%D0%92%D0%B0%D0%BF%D1%86%D0%B0%D1%80%D0%BE%D0%B2"
      }
    ],
    "bulgarian.g10.dalchev-bagryana": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атанас Далчев",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%B0%D0%BD%D0%B0%D1%81_%D0%94%D0%B0%D0%BB%D1%87%D0%B5%D0%B2"
      }
    ],
    "bulgarian.g10.postwar": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българска литература",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "bulgarian.g11.sociocultural": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Социолингвистика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D1%86%D0%B8%D0%BE%D0%BB%D0%B8%D0%BD%D0%B3%D0%B2%D0%B8%D1%81%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g11.language-means": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стилистика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B8%D0%BB%D0%B8%D1%81%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g11.style-editing": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Editing",
        "url": "https://en.wikipedia.org/wiki/Editing"
      }
    ],
    "bulgarian.g11.outline": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Outline (list)",
        "url": "https://en.wikipedia.org/wiki/Outline_(list)"
      }
    ],
    "bulgarian.g11.bibliography": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Библиография",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%B1%D0%BB%D0%B8%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "bulgarian.g11.paper": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реферат",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%84%D0%B5%D1%80%D0%B0%D1%82"
      }
    ],
    "bulgarian.g11.science-talk": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реторика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%82%D0%BE%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g11.themes": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Theme (narrative)",
        "url": "https://en.wikipedia.org/wiki/Theme_(narrative)"
      }
    ],
    "bulgarian.g11.compare": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сравнително литературознание",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%BE%D0%B7%D0%BD%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g11.interpretive": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Херменевтика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B5%D1%80%D0%BC%D0%B5%D0%BD%D0%B5%D0%B2%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "bulgarian.g12.orthoepy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правоговор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%B3%D0%BE%D0%B2%D0%BE%D1%80"
      }
    ],
    "bulgarian.g12.norms-review": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Книжовен език",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BD%D0%B8%D0%B6%D0%BE%D0%B2%D0%B5%D0%BD_%D0%B5%D0%B7%D0%B8%D0%BA"
      }
    ],
    "bulgarian.g12.viewpoints": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Narration",
        "url": "https://en.wikipedia.org/wiki/Narration"
      }
    ],
    "bulgarian.g12.motivation-letter": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cover letter",
        "url": "https://en.wikipedia.org/wiki/Cover_letter"
      }
    ],
    "bulgarian.g12.interview": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Интервю",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%B2%D1%8E"
      }
    ],
    "bulgarian.g12.essay-life": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Есе",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D0%B5"
      }
    ],
    "bulgarian.g12.genres-review": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Жанр",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B0%D0%BD%D1%80"
      }
    ],
    "bulgarian.g12.tropes-meaning": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Троп",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%BE%D0%BF"
      }
    ],
    "bulgarian.g12.interpretive-multi": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сравнително литературознание",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%BB%D0%B8%D1%82%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%BE%D0%B7%D0%BD%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "bulgarian.g12.critical": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Критично мислене",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D0%B8%D1%82%D0%B8%D1%87%D0%BD%D0%BE_%D0%BC%D0%B8%D1%81%D0%BB%D0%B5%D0%BD%D0%B5"
      }
    ],
    "geography.g5.what-is-geography": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "География",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "geography.g5.discoveries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Велики географски открития",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BB%D0%B8%D0%BA%D0%B8_%D0%B3%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B8_%D0%BE%D1%82%D0%BA%D1%80%D0%B8%D1%82%D0%B8%D1%8F"
      }
    ],
    "geography.g5.solar-system": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Слънчева система",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D1%8A%D0%BD%D1%87%D0%B5%D0%B2%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "geography.g5.shape-size": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глобус",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%BE%D0%B1%D1%83%D1%81"
      }
    ],
    "geography.maps.coordinates": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Географска координатна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B0_%D0%BA%D0%BE%D0%BE%D1%80%D0%B4%D0%B8%D0%BD%D0%B0%D1%82%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "geography.g5.rotation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Денонощие",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BD%D0%BE%D0%BD%D0%BE%D1%89%D0%B8%D0%B5"
      }
    ],
    "geography.earth.time-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Часова зона",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B0%D1%81%D0%BE%D0%B2%D0%B0_%D0%B7%D0%BE%D0%BD%D0%B0"
      }
    ],
    "geography.g5.revolution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сезон",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B7%D0%BE%D0%BD"
      }
    ],
    "geography.earth.climate-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Климатична класификация на Алисов",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B8%D0%BC%D0%B0%D1%82%D0%B8%D1%87%D0%BD%D0%B0_%D0%BA%D0%BB%D0%B0%D1%81%D0%B8%D1%84%D0%B8%D0%BA%D0%B0%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%90%D0%BB%D0%B8%D1%81%D0%BE%D0%B2"
      }
    ],
    "geography.earth.continents-oceans": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Континент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%82%D0%B8%D0%BD%D0%B5%D0%BD%D1%82"
      }
    ],
    "geography.maps.directions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компас",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D0%B0%D1%81"
      }
    ],
    "geography.g5.plan-and-map": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "geography.g5.scale-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мащаб",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%89%D0%B0%D0%B1"
      }
    ],
    "geography.maps.elevation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Надморска височина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%B4%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%B0_%D0%B2%D0%B8%D1%81%D0%BE%D1%87%D0%B8%D0%BD%D0%B0"
      }
    ],
    "geography.g5.map-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "geography.g5.earth-structure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Земна кора",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B5%D0%BC%D0%BD%D0%B0_%D0%BA%D0%BE%D1%80%D0%B0"
      }
    ],
    "geography.g5.earthquakes-volcanoes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вулкан",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%83%D0%BB%D0%BA%D0%B0%D0%BD"
      }
    ],
    "geography.g5.landforms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Релеф",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BB%D0%B5%D1%84"
      }
    ],
    "geography.g5.external-forces": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ерозия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%80%D0%BE%D0%B7%D0%B8%D1%8F"
      }
    ],
    "geography.g5.atmosphere-layers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Атмосфера на Земята",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%82%D0%BC%D0%BE%D1%81%D1%84%D0%B5%D1%80%D0%B0_%D0%BD%D0%B0_%D0%97%D0%B5%D0%BC%D1%8F%D1%82%D0%B0"
      }
    ],
    "geography.g5.pressure-wind": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Вятър",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%8F%D1%82%D1%8A%D1%80"
      }
    ],
    "geography.g5.precipitation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Валеж",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D0%BB%D0%B5%D0%B6"
      }
    ],
    "geography.g5.weather-climate": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Климат",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B8%D0%BC%D0%B0%D1%82"
      }
    ],
    "geography.g5.world-ocean": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Световен океан",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%B5%D0%BD_%D0%BE%D0%BA%D0%B5%D0%B0%D0%BD"
      }
    ],
    "geography.g5.ocean-water": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Океански и морски течения",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%B5%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D0%B8_%D0%BC%D0%BE%D1%80%D1%81%D0%BA%D0%B8_%D1%82%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D1%8F"
      }
    ],
    "geography.g5.rivers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Река",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BA%D0%B0"
      }
    ],
    "geography.g5.lakes-groundwater": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Езеро",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B7%D0%B5%D1%80%D0%BE"
      }
    ],
    "geography.g5.soils": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Почва",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D1%87%D0%B2%D0%B0"
      }
    ],
    "geography.g5.natural-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биом",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D0%BC"
      }
    ],
    "geography.g5.nature-protection": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "geography.g5.world-population": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Население на света",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%B0"
      }
    ],
    "geography.population.density": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гъстота на населението",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%8A%D1%81%D1%82%D0%BE%D1%82%D0%B0_%D0%BD%D0%B0_%D0%BD%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5%D1%82%D0%BE"
      }
    ],
    "geography.g5.settlements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Селище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "geography.g5.political-map": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "geography.g5.economy-activities": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g6.parts-of-world": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Континент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%82%D0%B8%D0%BD%D0%B5%D0%BD%D1%82"
      }
    ],
    "geography.maps.scale": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мащаб",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%89%D0%B0%D0%B1"
      }
    ],
    "geography.earth.temperature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Температура на въздуха",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BC%D0%BF%D0%B5%D1%80%D0%B0%D1%82%D1%83%D1%80%D0%B0_%D0%BD%D0%B0_%D0%B2%D1%8A%D0%B7%D0%B4%D1%83%D1%85%D0%B0"
      }
    ],
    "geography.g6.climate-chart": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Климатограма",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B8%D0%BC%D0%B0%D1%82%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "geography.g6.africa-position-relief": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Африка",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%84%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g6.africa-climate-waters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Нил",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B8%D0%BB"
      }
    ],
    "geography.g6.africa-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Савана",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%B2%D0%B0%D0%BD%D0%B0"
      }
    ],
    "geography.g6.africa-countries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Африка",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%84%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g6.australia-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Австралия (континент)",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%81%D1%82%D1%80%D0%B0%D0%BB%D0%B8%D1%8F_(%D0%BA%D0%BE%D0%BD%D1%82%D0%B8%D0%BD%D0%B5%D0%BD%D1%82)"
      }
    ],
    "geography.g6.oceania": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Океания",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BA%D0%B5%D0%B0%D0%BD%D0%B8%D1%8F"
      }
    ],
    "geography.g6.antarctica": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Антарктида",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BD%D1%82%D0%B0%D1%80%D0%BA%D1%82%D0%B8%D0%B4%D0%B0"
      }
    ],
    "geography.g6.samerica-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Южна Америка",
        "url": "https://bg.wikipedia.org/wiki/%D0%AE%D0%B6%D0%BD%D0%B0_%D0%90%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g6.samerica-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Амазонска екваториална гора",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BC%D0%B0%D0%B7%D0%BE%D0%BD%D1%81%D0%BA%D0%B0_%D0%B5%D0%BA%D0%B2%D0%B0%D1%82%D0%BE%D1%80%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B3%D0%BE%D1%80%D0%B0"
      }
    ],
    "geography.g6.samerica-countries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бразилия",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%B0%D0%B7%D0%B8%D0%BB%D0%B8%D1%8F"
      }
    ],
    "geography.g6.namerica-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Северна Америка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B2%D0%B5%D1%80%D0%BD%D0%B0_%D0%90%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g6.namerica-zones": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тундра",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%83%D0%BD%D0%B4%D1%80%D0%B0"
      }
    ],
    "geography.g6.namerica-countries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съединени американски щати",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8_%D0%B0%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D1%89%D0%B0%D1%82%D0%B8"
      }
    ],
    "geography.g6.asia-nature": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Азия",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B7%D0%B8%D1%8F"
      }
    ],
    "geography.g6.asia-climate-waters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мусон",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D1%81%D0%BE%D0%BD"
      }
    ],
    "geography.g6.asia-countries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Азия",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B7%D0%B8%D1%8F"
      }
    ],
    "geography.g6.oceans": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тихи океан",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B8%D1%85%D0%B8_%D0%BE%D0%BA%D0%B5%D0%B0%D0%BD"
      }
    ],
    "geography.g6.where-is": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Континент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%82%D0%B8%D0%BD%D0%B5%D0%BD%D1%82"
      }
    ],
    "geography.g7.europe-position-relief": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европа",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B0"
      }
    ],
    "geography.g7.europe-climate-waters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дунав",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%83%D0%BD%D0%B0%D0%B2"
      }
    ],
    "geography.g7.europe-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европа",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B0"
      }
    ],
    "geography.g7.europe-countries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европа",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B0"
      }
    ],
    "geography.g7.europe-union": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европейски съюз",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8_%D1%81%D1%8A%D1%8E%D0%B7"
      }
    ],
    "geography.bulgaria.location": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "География на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.bulgaria.relief": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стара планина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D1%80%D0%B0_%D0%BF%D0%BB%D0%B0%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "geography.bulgaria.climate": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Geography of Bulgaria",
        "url": "https://en.wikipedia.org/wiki/Geography_of_Bulgaria"
      }
    ],
    "geography.bulgaria.rivers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Списък на реките в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D0%B8%D1%81%D1%8A%D0%BA_%D0%BD%D0%B0_%D1%80%D0%B5%D0%BA%D0%B8%D1%82%D0%B5_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.bulgaria.black-sea": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Черно море",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%80%D0%BD%D0%BE_%D0%BC%D0%BE%D1%80%D0%B5"
      }
    ],
    "geography.g7.bg-soils-life": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Почви в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D1%87%D0%B2%D0%B8_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g7.bg-protected": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Защитени територии в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D1%89%D0%B8%D1%82%D0%B5%D0%BD%D0%B8_%D1%82%D0%B5%D1%80%D0%B8%D1%82%D0%BE%D1%80%D0%B8%D0%B8_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g7.bg-natural-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дунавска равнина",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%83%D0%BD%D0%B0%D0%B2%D1%81%D0%BA%D0%B0_%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "geography.g7.bg-population": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Население на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g7.bg-settlements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Градове в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B4%D0%BE%D0%B2%D0%B5_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g7.bg-state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държавно устройство на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%BD%D0%BE_%D1%83%D1%81%D1%82%D1%80%D0%BE%D0%B9%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g7.bg-economy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g8.earth-shape-proofs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Земя",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B5%D0%BC%D1%8F"
      }
    ],
    "geography.g8.earth-motions-effects": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Денонощие",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BD%D0%BE%D0%BD%D0%BE%D1%89%D0%B8%D0%B5"
      }
    ],
    "geography.g8.lithosphere-plates": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тектоника на плочите",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BA%D1%82%D0%BE%D0%BD%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%BF%D0%BB%D0%BE%D1%87%D0%B8%D1%82%D0%B5"
      }
    ],
    "geography.g8.atmosphere-circulation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пасат",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%81%D0%B0%D1%82"
      }
    ],
    "geography.g8.water-cycle": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хидросфера",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%B4%D1%80%D0%BE%D1%81%D1%84%D0%B5%D1%80%D0%B0"
      }
    ],
    "geography.g8.biosphere-zonality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биосфера",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%81%D1%84%D0%B5%D1%80%D0%B0"
      }
    ],
    "geography.g8.natural-resources": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Природен ресурс",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%80%D0%BE%D0%B4%D0%B5%D0%BD_%D1%80%D0%B5%D1%81%D1%83%D1%80%D1%81"
      }
    ],
    "geography.g8.sustainable-development": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Устойчиво развитие",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%81%D1%82%D0%BE%D0%B9%D1%87%D0%B8%D0%B2%D0%BE_%D1%80%D0%B0%D0%B7%D0%B2%D0%B8%D1%82%D0%B8%D0%B5"
      }
    ],
    "geography.g8.demographic-structure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Население",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "geography.population.natural-growth": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естествен прираст",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%81%D1%82%D0%B2%D0%B5%D0%BD_%D0%BF%D1%80%D0%B8%D1%80%D0%B0%D1%81%D1%82"
      }
    ],
    "geography.g8.migrations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Миграция на населението",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%B3%D1%80%D0%B0%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%BD%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5%D1%82%D0%BE"
      }
    ],
    "geography.g8.settlement-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Селище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "geography.g8.urbanization": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Урбанизация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%80%D0%B1%D0%B0%D0%BD%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "geography.g8.political-map": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Форма на държавно управление",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%80%D0%BC%D0%B0_%D0%BD%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%BD%D0%BE_%D1%83%D0%BF%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "geography.population.economy-sectors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономически сектор",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D1%81%D0%B5%D0%BA%D1%82%D0%BE%D1%80"
      }
    ],
    "geography.g8.economy-factors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g8.market-economy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пазарна икономика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%B7%D0%B0%D1%80%D0%BD%D0%B0_%D0%B8%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g8.gdp": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Брутен вътрешен продукт",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D1%83%D1%82%D0%B5%D0%BD_%D0%B2%D1%8A%D1%82%D1%80%D0%B5%D1%88%D0%B5%D0%BD_%D0%BF%D1%80%D0%BE%D0%B4%D1%83%D0%BA%D1%82"
      }
    ],
    "geography.g8.economy-branches": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Промишленост",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BC%D0%B8%D1%88%D0%BB%D0%B5%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "geography.g9.world-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Регион",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%B3%D0%B8%D0%BE%D0%BD"
      }
    ],
    "geography.g9.international-orgs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Организация на обединените нации",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%B3%D0%B0%D0%BD%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%BE%D0%B1%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8%D1%82%D0%B5_%D0%BD%D0%B0%D1%86%D0%B8%D0%B8"
      }
    ],
    "geography.g9.europe-region": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европа",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B0"
      }
    ],
    "geography.g9.eu": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европейски съюз",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8_%D1%81%D1%8A%D1%8E%D0%B7"
      }
    ],
    "geography.g9.china": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Китай",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%82%D0%B0%D0%B9"
      }
    ],
    "geography.g9.india": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Индия",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D0%B4%D0%B8%D1%8F"
      }
    ],
    "geography.g9.japan": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Япония",
        "url": "https://bg.wikipedia.org/wiki/%D0%AF%D0%BF%D0%BE%D0%BD%D0%B8%D1%8F"
      }
    ],
    "geography.g9.southwest-asia": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Близък изток",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BB%D0%B8%D0%B7%D1%8A%D0%BA_%D0%B8%D0%B7%D1%82%D0%BE%D0%BA"
      }
    ],
    "geography.g9.usa": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съединени американски щати",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B5%D0%B4%D0%B8%D0%BD%D0%B5%D0%BD%D0%B8_%D0%B0%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D1%89%D0%B0%D1%82%D0%B8"
      }
    ],
    "geography.g9.latin-america": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Латинска Америка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D1%82%D0%B8%D0%BD%D1%81%D0%BA%D0%B0_%D0%90%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g9.africa-region": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Африка",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%84%D1%80%D0%B8%D0%BA%D0%B0"
      }
    ],
    "geography.g9.australia-oceania": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Австралия",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%81%D1%82%D1%80%D0%B0%D0%BB%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-position": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "География на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-natural-components": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "География на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-resources": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-demography": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Население на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-settlements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Градове в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B4%D0%BE%D0%B2%D0%B5_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държавно устройство на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%BD%D0%BE_%D1%83%D1%81%D1%82%D1%80%D0%BE%D0%B9%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-economy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-economy-branches": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.bg-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Райони за планиране в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B9%D0%BE%D0%BD%D0%B8_%D0%B7%D0%B0_%D0%BF%D0%BB%D0%B0%D0%BD%D0%B8%D1%80%D0%B0%D0%BD%D0%B5_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "geography.g10.geo-info": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Географска информационна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D1%81%D0%BA%D0%B0_%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "homeland.g1.school": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Училище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "homeland.g1.rights-duties": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Права на детето",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B0_%D0%BD%D0%B0_%D0%B4%D0%B5%D1%82%D0%B5%D1%82%D0%BE"
      }
    ],
    "homeland.g1.native-place": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Населено място",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%BE_%D0%BC%D1%8F%D1%81%D1%82%D0%BE"
      }
    ],
    "homeland.g1.family-homeland": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Родина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%B4%D0%B8%D0%BD%D0%B0"
      }
    ],
    "homeland.g1.seasons": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сезон",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B7%D0%BE%D0%BD"
      }
    ],
    "homeland.g1.places": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Читалище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B8%D1%82%D0%B0%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "homeland.g1.road-safety": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пешеходна пътека",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%88%D0%B5%D1%85%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BF%D1%8A%D1%82%D0%B5%D0%BA%D0%B0"
      }
    ],
    "homeland.g1.danger": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "112 (emergency telephone number)",
        "url": "https://en.wikipedia.org/wiki/112_(emergency_telephone_number)"
      }
    ],
    "homeland.g1.rules": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Социална норма",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BD%D0%BE%D1%80%D0%BC%D0%B0"
      }
    ],
    "homeland.g1.symbols": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Национално знаме на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%BE_%D0%B7%D0%BD%D0%B0%D0%BC%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "homeland.g1.holidays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Официални празници в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%84%D0%B8%D1%86%D0%B8%D0%B0%D0%BB%D0%BD%D0%B8_%D0%BF%D1%80%D0%B0%D0%B7%D0%BD%D0%B8%D1%86%D0%B8_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "homeland.g1.famous": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Васил Левски",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D1%81%D0%B8%D0%BB_%D0%9B%D0%B5%D0%B2%D1%81%D0%BA%D0%B8"
      }
    ],
    "homeland.g1.living-nonliving": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Природа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%80%D0%BE%D0%B4%D0%B0"
      }
    ],
    "homeland.g1.plants": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Храст",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B0%D1%81%D1%82"
      }
    ],
    "homeland.g1.animals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Добитък",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%B1%D0%B8%D1%82%D1%8A%D0%BA"
      }
    ],
    "homeland.g1.diversity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Биоразнообразие",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%BE%D1%80%D0%B0%D0%B7%D0%BD%D0%BE%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%B8%D0%B5"
      }
    ],
    "homeland.g1.body": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сетиво",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D1%82%D0%B8%D0%B2%D0%BE"
      }
    ],
    "homeland.g1.healthy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Здравословно хранене",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B4%D1%80%D0%B0%D0%B2%D0%BE%D1%81%D0%BB%D0%BE%D0%B2%D0%BD%D0%BE_%D1%85%D1%80%D0%B0%D0%BD%D0%B5%D0%BD%D0%B5"
      }
    ],
    "homeland.g1.protect": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "homeland.g1.plant-experiment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотосинтеза",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D1%81%D0%B8%D0%BD%D1%82%D0%B5%D0%B7%D0%B0"
      }
    ],
    "homeland.g1.observe": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Време (метеорология)",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%80%D0%B5%D0%BC%D0%B5_(%D0%BC%D0%B5%D1%82%D0%B5%D0%BE%D1%80%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F)"
      }
    ],
    "homeland.g1.map": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "world.g1.friends": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Приятелство",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%8F%D1%82%D0%B5%D0%BB%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "world.g1.family": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Семейство",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%BC%D0%B5%D0%B9%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "world.g1.home": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Жилище",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "world.g1.day-parts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Денонощие",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%BD%D0%BE%D0%BD%D0%BE%D1%89%D0%B8%D0%B5"
      }
    ],
    "world.g1.week": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Седмица",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B4%D0%BC%D0%B8%D1%86%D0%B0"
      }
    ],
    "world.g1.weather-clothes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Облекло",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%BB%D0%B5%D0%BA%D0%BB%D0%BE"
      }
    ],
    "world.g1.plants-around": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Растения",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D1%81%D1%82%D0%B5%D0%BD%D0%B8%D1%8F"
      }
    ],
    "world.g1.animals-around": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Животни",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D1%82%D0%BD%D0%B8"
      }
    ],
    "world.g1.hygiene": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хигиена",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%B3%D0%B8%D0%B5%D0%BD%D0%B0"
      }
    ],
    "world.g1.home-safety": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Home safety",
        "url": "https://en.wikipedia.org/wiki/Home_safety"
      }
    ],
    "world.g1.family-holidays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Имен ден",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BC%D0%B5%D0%BD_%D0%B4%D0%B5%D0%BD"
      }
    ],
    "world.g2.school-community": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Училище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%87%D0%B8%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "world.g2.professions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Професия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%84%D0%B5%D1%81%D0%B8%D1%8F"
      }
    ],
    "world.g2.calendar": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Месец",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D1%81%D0%B5%D1%86"
      }
    ],
    "world.g2.weather": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Термометър",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D1%80%D0%BC%D0%BE%D0%BC%D0%B5%D1%82%D1%8A%D1%80"
      }
    ],
    "world.g2.living-nonliving": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Живот",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D1%82"
      }
    ],
    "world.g2.water": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Агрегатно състояние",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B3%D1%80%D0%B5%D0%B3%D0%B0%D1%82%D0%BD%D0%BE_%D1%81%D1%8A%D1%81%D1%82%D0%BE%D1%8F%D0%BD%D0%B8%D0%B5"
      }
    ],
    "world.g2.plants-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Културно растение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%83%D0%BB%D1%82%D1%83%D1%80%D0%BD%D0%BE_%D1%80%D0%B0%D1%81%D1%82%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "world.g2.animal-groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Животни",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D1%82%D0%BD%D0%B8"
      }
    ],
    "world.g2.animals-seasons": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хибернация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B8%D0%B1%D0%B5%D1%80%D0%BD%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "world.g2.waste": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рециклиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%86%D0%B8%D0%BA%D0%BB%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "world.g2.street": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пешеходна пътека",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%88%D0%B5%D1%85%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BF%D1%8A%D1%82%D0%B5%D0%BA%D0%B0"
      }
    ],
    "world.g2.fire-safety": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пожар",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%B6%D0%B0%D1%80"
      }
    ],
    "world.g2.healthy-day": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сън",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%BD"
      }
    ],
    "world.g2.illness": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Настинка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D1%82%D0%B8%D0%BD%D0%BA%D0%B0"
      }
    ],
    "world.g2.bulgaria": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "България",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "world.g2.traditions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мартеница",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%80%D1%82%D0%B5%D0%BD%D0%B8%D1%86%D0%B0"
      }
    ],
    "society.g3.native-place": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Населено място",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%BE_%D0%BC%D1%8F%D1%81%D1%82%D0%BE"
      }
    ],
    "society.g3.settlements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Населено място",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%BE_%D0%BC%D1%8F%D1%81%D1%82%D0%BE"
      }
    ],
    "society.g3.bulgaria-state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "България",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g3.symbols": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Герб на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D1%80%D0%B1_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g3.capital": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "София",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D1%84%D0%B8%D1%8F"
      }
    ],
    "society.g3.map-reading": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "society.g3.directions": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cardinal direction",
        "url": "https://en.wikipedia.org/wiki/Cardinal_direction"
      }
    ],
    "society.g3.borders": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Граници на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%BD%D0%B8%D1%86%D0%B8_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g3.balkans-europe": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Балкански полуостров",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%BB%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B8_%D0%BF%D0%BE%D0%BB%D1%83%D0%BE%D1%81%D1%82%D1%80%D0%BE%D0%B2"
      }
    ],
    "society.g3.relief": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стара планина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D1%80%D0%B0_%D0%BF%D0%BB%D0%B0%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "society.g3.natural-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дунавска равнина",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%83%D0%BD%D0%B0%D0%B2%D1%81%D0%BA%D0%B0_%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "society.g3.black-sea": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Черно море",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%80%D0%BD%D0%BE_%D0%BC%D0%BE%D1%80%D0%B5"
      }
    ],
    "society.g3.landmarks": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Белоградчишки скали",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B5%D0%BB%D0%BE%D0%B3%D1%80%D0%B0%D0%B4%D1%87%D0%B8%D1%88%D0%BA%D0%B8_%D1%81%D0%BA%D0%B0%D0%BB%D0%B8"
      }
    ],
    "society.g3.peaks-table": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мусала",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D1%81%D0%B0%D0%BB%D0%B0"
      }
    ],
    "society.g3.nature-work": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Земеделие",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B5%D0%BC%D0%B5%D0%B4%D0%B5%D0%BB%D0%B8%D0%B5"
      }
    ],
    "society.g3.environment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опазване на околната среда",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B0%D0%B7%D0%B2%D0%B0%D0%BD%D0%B5_%D0%BD%D0%B0_%D0%BE%D0%BA%D0%BE%D0%BB%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%80%D0%B5%D0%B4%D0%B0"
      }
    ],
    "society.g3.groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "society.g3.ethnic-groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Население на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%81%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g3.holidays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Официални празници в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%84%D0%B8%D1%86%D0%B8%D0%B0%D0%BB%D0%BD%D0%B8_%D0%BF%D1%80%D0%B0%D0%B7%D0%BD%D0%B8%D1%86%D0%B8_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g3.everyday-past": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Занаят",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BD%D0%B0%D1%8F%D1%82"
      }
    ],
    "society.g3.inventions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изобретение",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BE%D0%B1%D1%80%D0%B5%D1%82%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "society.g4.time": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Век",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B5%D0%BA"
      }
    ],
    "society.g4.sources": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Historical source",
        "url": "https://en.wikipedia.org/wiki/Historical_source"
      }
    ],
    "society.g4.thracians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Траки",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BA%D0%B8"
      }
    ],
    "society.g4.romans": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Римска империя",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%BC%D1%81%D0%BA%D0%B0_%D0%B8%D0%BC%D0%BF%D0%B5%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g4.slavs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Славяни",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BB%D0%B0%D0%B2%D1%8F%D0%BD%D0%B8"
      }
    ],
    "society.g4.protobulgarians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прабългари",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8"
      }
    ],
    "society.g4.founding": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аспарух",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%81%D0%BF%D0%B0%D1%80%D1%83%D1%85"
      }
    ],
    "society.g4.khans": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Крум",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%80%D1%83%D0%BC"
      }
    ],
    "society.g4.christianity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Борис I",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BE%D1%80%D0%B8%D1%81_I"
      }
    ],
    "society.g4.alphabet": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кирил и Методий",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D1%80%D0%B8%D0%BB_%D0%B8_%D0%9C%D0%B5%D1%82%D0%BE%D0%B4%D0%B8%D0%B9"
      }
    ],
    "society.g4.simeon": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Симеон I",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BC%D0%B5%D0%BE%D0%BD_I"
      }
    ],
    "society.g4.samuil": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Самуил",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BC%D1%83%D0%B8%D0%BB"
      }
    ],
    "society.g4.second-state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Втора българска държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D1%82%D0%BE%D1%80%D0%B0_%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "society.g4.ottoman": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българските земи под османско владичество",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B8%D1%82%D0%B5_%D0%B7%D0%B5%D0%BC%D0%B8_%D0%BF%D0%BE%D0%B4_%D0%BE%D1%81%D0%BC%D0%B0%D0%BD%D1%81%D0%BA%D0%BE_%D0%B2%D0%BB%D0%B0%D0%B4%D0%B8%D1%87%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "society.g4.language-faith": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Български език",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B8_%D0%B5%D0%B7%D0%B8%D0%BA"
      }
    ],
    "society.g4.paisii": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Паисий Хилендарски",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%B8%D1%81%D0%B8%D0%B9_%D0%A5%D0%B8%D0%BB%D0%B5%D0%BD%D0%B4%D0%B0%D1%80%D1%81%D0%BA%D0%B8"
      }
    ],
    "society.g4.schools": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Читалище",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B8%D1%82%D0%B0%D0%BB%D0%B8%D1%89%D0%B5"
      }
    ],
    "society.g4.revolutionaries": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Христо Ботев",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D1%80%D0%B8%D1%81%D1%82%D0%BE_%D0%91%D0%BE%D1%82%D0%B5%D0%B2"
      }
    ],
    "society.g4.april-uprising": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Априлско въстание",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BF%D1%80%D0%B8%D0%BB%D1%81%D0%BA%D0%BE_%D0%B2%D1%8A%D1%81%D1%82%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "society.g4.liberation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Освобождение на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D0%B2%D0%BE%D0%B1%D0%BE%D0%B6%D0%B4%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g4.timeline": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "История на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "society.g4.culture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рилски манастир",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B8%D0%BB%D1%81%D0%BA%D0%B8_%D0%BC%D0%B0%D0%BD%D0%B0%D1%81%D1%82%D0%B8%D1%80"
      }
    ],
    "society.g4.groups-belonging": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "society.g4.rights": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Права на детето",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B0_%D0%BD%D0%B0_%D0%B4%D0%B5%D1%82%D0%B5%D1%82%D0%BE"
      }
    ],
    "society.g4.institutions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Община",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%B8%D0%BD%D0%B0"
      }
    ],
    "society.g4.safety": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "112 (emergency telephone number)",
        "url": "https://en.wikipedia.org/wiki/112_(emergency_telephone_number)"
      }
    ],
    "society.g4.eu": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европейски съюз",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8_%D1%81%D1%8A%D1%8E%D0%B7"
      }
    ],
    "it.g3.information": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Информация",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g3.devices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мобилно устройство",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B1%D0%B8%D0%BB%D0%BD%D0%BE_%D1%83%D1%81%D1%82%D1%80%D0%BE%D0%B9%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "it.g3.keyboard": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна клавиатура",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D0%BA%D0%BB%D0%B0%D0%B2%D0%B8%D0%B0%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "it.g3.health": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ергономия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%80%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D1%8F"
      }
    ],
    "it.g3.identity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Парола",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BE%D0%BB%D0%B0"
      }
    ],
    "it.g3.personal-data": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лични данни",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%87%D0%BD%D0%B8_%D0%B4%D0%B0%D0%BD%D0%BD%D0%B8"
      }
    ],
    "it.g3.algorithm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алгоритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B3%D0%BE%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "it.g3.moves": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скрач",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D1%80%D0%B0%D1%87"
      }
    ],
    "it.g3.repeat": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цикъл (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BA%D1%8A%D0%BB_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g3.bugs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Програмна грешка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%BD%D0%B0_%D0%B3%D1%80%D0%B5%D1%88%D0%BA%D0%B0"
      }
    ],
    "it.g3.stage": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скрач",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D1%80%D0%B0%D1%87"
      }
    ],
    "it.g3.files": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Файл",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%B9%D0%BB"
      }
    ],
    "it.g4.os": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Операционна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "it.g4.file-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Файлов формат",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2_%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%82"
      }
    ],
    "it.g4.file-size": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Байт",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%B9%D1%82"
      }
    ],
    "it.g4.copyright": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Авторско право",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%82%D0%BE%D1%80%D1%81%D0%BA%D0%BE_%D0%BF%D1%80%D0%B0%D0%B2%D0%BE"
      }
    ],
    "it.g4.help": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Cyberbullying",
        "url": "https://en.wikipedia.org/wiki/Cyberbullying"
      }
    ],
    "it.g4.conditions": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Conditional (computer programming)",
        "url": "https://en.wikipedia.org/wiki/Conditional_(computer_programming)"
      }
    ],
    "it.g4.repeat-until": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цикъл (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BA%D1%8A%D0%BB_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g4.animation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Анимация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BD%D0%B8%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g5.hardware-software": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хардуер",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D0%B4%D1%83%D0%B5%D1%80"
      }
    ],
    "it.g5.io-devices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Периферно устройство",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D0%B8%D1%84%D0%B5%D1%80%D0%BD%D0%BE_%D1%83%D1%81%D1%82%D1%80%D0%BE%D0%B9%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "it.g5.window": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Графичен потребителски интерфейс",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D1%84%D0%B8%D1%87%D0%B5%D0%BD_%D0%BF%D0%BE%D1%82%D1%80%D0%B5%D0%B1%D0%B8%D1%82%D0%B5%D0%BB%D1%81%D0%BA%D0%B8_%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D1%84%D0%B5%D0%B9%D1%81"
      }
    ],
    "it.g5.storage": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна памет",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D0%BF%D0%B0%D0%BC%D0%B5%D1%82"
      }
    ],
    "it.g5.file-structure": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Директория",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D1%80%D0%B5%D0%BA%D1%82%D0%BE%D1%80%D0%B8%D1%8F"
      }
    ],
    "it.g5.web": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Браузър",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%B0%D1%83%D0%B7%D1%8A%D1%80"
      }
    ],
    "it.g5.email": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна поща",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D0%BF%D0%BE%D1%89%D0%B0"
      }
    ],
    "it.g5.search": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Търсачка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D1%80%D1%81%D0%B0%D1%87%D0%BA%D0%B0"
      }
    ],
    "it.g5.sound-video": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Звукова карта",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B2%D1%83%D0%BA%D0%BE%D0%B2%D0%B0_%D0%BA%D0%B0%D1%80%D1%82%D0%B0"
      }
    ],
    "it.g5.raster-vector": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Растерна графика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D1%81%D1%82%D0%B5%D1%80%D0%BD%D0%B0_%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D0%BA%D0%B0"
      }
    ],
    "it.g5.transform": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Raster graphics editor",
        "url": "https://en.wikipedia.org/wiki/Raster_graphics_editor"
      }
    ],
    "it.g5.shapes-code": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Turtle graphics",
        "url": "https://en.wikipedia.org/wiki/Turtle_graphics"
      }
    ],
    "it.g5.swap-max": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алгоритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B3%D0%BE%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "it.g5.text": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Текстов редактор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BA%D1%81%D1%82%D0%BE%D0%B2_%D1%80%D0%B5%D0%B4%D0%B0%D0%BA%D1%82%D0%BE%D1%80"
      }
    ],
    "it.g5.format": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Word processor",
        "url": "https://en.wikipedia.org/wiki/Word_processor"
      }
    ],
    "it.g5.spreadsheet": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g5.charts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диаграма",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "it.g5.presentation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна презентация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D0%BF%D1%80%D0%B5%D0%B7%D0%B5%D0%BD%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g6.units": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Байт",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%B9%D1%82"
      }
    ],
    "it.g6.formats": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Файлов формат",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%B9%D0%BB%D0%BE%D0%B2_%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%82"
      }
    ],
    "it.g6.symbols-images": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Word processor",
        "url": "https://en.wikipedia.org/wiki/Word_processor"
      }
    ],
    "it.g6.find-replace": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Text editor",
        "url": "https://en.wikipedia.org/wiki/Text_editor"
      }
    ],
    "it.g6.print": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Принтер",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D0%BD%D1%82%D0%B5%D1%80"
      }
    ],
    "it.g6.data-formats": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g6.formulas": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g6.functions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g6.image-formats": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "JPEG",
        "url": "https://bg.wikipedia.org/wiki/JPEG"
      }
    ],
    "it.g6.resolution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пиксел",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D0%BA%D1%81%D0%B5%D0%BB"
      }
    ],
    "it.g6.presentation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна презентация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D0%BF%D1%80%D0%B5%D0%B7%D0%B5%D0%BD%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g6.internet": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Интернет",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%82%D0%B5%D1%80%D0%BD%D0%B5%D1%82"
      }
    ],
    "it.g6.chat-safety": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Internet safety",
        "url": "https://en.wikipedia.org/wiki/Internet_safety"
      }
    ],
    "it.g6.copyright": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Авторско право",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%82%D0%BE%D1%80%D1%81%D0%BA%D0%BE_%D0%BF%D1%80%D0%B0%D0%B2%D0%BE"
      }
    ],
    "it.g6.variables": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Променлива (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BC%D0%B5%D0%BD%D0%BB%D0%B8%D0%B2%D0%B0_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g6.branch-loop": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цикъл (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BA%D1%8A%D0%BB_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g6.animation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Анимация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BD%D0%B8%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g7.components": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дънна платка",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D0%BD%D0%BD%D0%B0_%D0%BF%D0%BB%D0%B0%D1%82%D0%BA%D0%B0"
      }
    ],
    "it.g7.malware": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Малуер",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%BB%D1%83%D0%B5%D1%80"
      }
    ],
    "it.g7.word-tables": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Table (format)",
        "url": "https://en.wikipedia.org/wiki/Table_(format)"
      }
    ],
    "it.g7.addressing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g7.sort": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алгоритъм за сортиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B3%D0%BE%D1%80%D0%B8%D1%82%D1%8A%D0%BC_%D0%B7%D0%B0_%D1%81%D0%BE%D1%80%D1%82%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "it.g7.charts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Диаграма",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B0%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "it.g7.data-types": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Тип данни",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B8%D0%BF_%D0%B4%D0%B0%D0%BD%D0%BD%D0%B8"
      }
    ],
    "it.g7.loops": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цикъл (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BA%D1%8A%D0%BB_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g7.project": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Проект",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%B5%D0%BA%D1%82"
      }
    ],
    "it.g7.video": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Видео",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B4%D0%B5%D0%BE"
      }
    ],
    "it.g7.presentation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мултимедия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%BB%D1%82%D0%B8%D0%BC%D0%B5%D0%B4%D0%B8%D1%8F"
      }
    ],
    "it.g7.social": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Социална мрежа",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BC%D1%80%D0%B5%D0%B6%D0%B0"
      }
    ],
    "it.g8.number-systems": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "it.g8.binary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Двоична бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B2%D0%BE%D0%B8%D1%87%D0%BD%D0%B0_%D0%B1%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "it.g8.binary-ops": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Двоична бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B2%D0%BE%D0%B8%D1%87%D0%BD%D0%B0_%D0%B1%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "it.g8.hex": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Шестнайсетична бройна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%A8%D0%B5%D1%81%D1%82%D0%BD%D0%B0%D0%B9%D1%81%D0%B5%D1%82%D0%B8%D1%87%D0%BD%D0%B0_%D0%B1%D1%80%D0%BE%D0%B9%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "it.g8.info-data": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Данни",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B0%D0%BD%D0%BD%D0%B8"
      }
    ],
    "it.g8.algorithm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алгоритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B3%D0%BE%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "it.g8.errors": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Програмна грешка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%BD%D0%B0_%D0%B3%D1%80%D0%B5%D1%88%D0%BA%D0%B0"
      }
    ],
    "it.g8.int-ops": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Остатък",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%81%D1%82%D0%B0%D1%82%D1%8A%D0%BA"
      }
    ],
    "it.g8.expressions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Python",
        "url": "https://bg.wikipedia.org/wiki/Python"
      }
    ],
    "it.g8.boolean": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Булева алгебра",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%83%D0%BB%D0%B5%D0%B2%D0%B0_%D0%B0%D0%BB%D0%B3%D0%B5%D0%B1%D1%80%D0%B0"
      }
    ],
    "it.g8.if": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Conditional (computer programming)",
        "url": "https://en.wikipedia.org/wiki/Conditional_(computer_programming)"
      }
    ],
    "it.g8.loops": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Цикъл (програмиране)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A6%D0%B8%D0%BA%D1%8A%D0%BB_(%D0%BF%D1%80%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B8%D1%80%D0%B0%D0%BD%D0%B5)"
      }
    ],
    "it.g8.software": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Системен софтуер",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B5%D0%BD_%D1%81%D0%BE%D1%84%D1%82%D1%83%D0%B5%D1%80"
      }
    ],
    "it.g8.archive": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Data compression",
        "url": "https://en.wikipedia.org/wiki/Data_compression"
      }
    ],
    "it.g8.cybersecurity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна сигурност",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D1%81%D0%B8%D0%B3%D1%83%D1%80%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "it.g8.ai": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изкуствен интелект",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%B5%D0%BD_%D0%B8%D0%BD%D1%82%D0%B5%D0%BB%D0%B5%D0%BA%D1%82"
      }
    ],
    "it.g8.web": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "HTML",
        "url": "https://bg.wikipedia.org/wiki/HTML"
      }
    ],
    "it.g9.mobile": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Wi-Fi",
        "url": "https://bg.wikipedia.org/wiki/Wi-Fi"
      }
    ],
    "it.g9.gps": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Глобална система за позициониране",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BB%D0%BE%D0%B1%D0%B0%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0_%D0%B7%D0%B0_%D0%BF%D0%BE%D0%B7%D0%B8%D1%86%D0%B8%D0%BE%D0%BD%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "it.g9.networks": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърна мрежа",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%B0_%D0%BC%D1%80%D0%B5%D0%B6%D0%B0"
      }
    ],
    "it.g9.addresses": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "IP адрес",
        "url": "https://bg.wikipedia.org/wiki/IP_%D0%B0%D0%B4%D1%80%D0%B5%D1%81"
      }
    ],
    "it.g9.security": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фишинг",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D1%88%D0%B8%D0%BD%D0%B3"
      }
    ],
    "it.g9.eid": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронен подпис",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%B5%D0%BD_%D0%BF%D0%BE%D0%B4%D0%BF%D0%B8%D1%81"
      }
    ],
    "it.g9.payments": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Онлайн банкиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BD%D0%BB%D0%B0%D0%B9%D0%BD_%D0%B1%D0%B0%D0%BD%D0%BA%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "it.g9.templates": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Mail merge",
        "url": "https://en.wikipedia.org/wiki/Mail_merge"
      }
    ],
    "it.g9.sheet-logic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електронна таблица",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BD%D0%BD%D0%B0_%D1%82%D0%B0%D0%B1%D0%BB%D0%B8%D1%86%D0%B0"
      }
    ],
    "it.g10.misinformation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дезинформация",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B7%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "it.g10.clickbait-deepfake": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дийпфейк",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B9%D0%BF%D1%84%D0%B5%D0%B9%D0%BA"
      }
    ],
    "it.g10.cloud": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изчисления в облак",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D1%87%D0%B8%D1%81%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F_%D0%B2_%D0%BE%D0%B1%D0%BB%D0%B0%D0%BA"
      }
    ],
    "it.g10.wellbeing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ергономия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%80%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D1%8F"
      }
    ],
    "it.g10.algorithm-props": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алгоритъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D0%B3%D0%BE%D1%80%D0%B8%D1%82%D1%8A%D0%BC"
      }
    ],
    "it.g10.pseudocode": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Псевдокод",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%81%D0%B5%D0%B2%D0%B4%D0%BE%D0%BA%D0%BE%D0%B4"
      }
    ],
    "it.g10.data": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обработка на данни",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D0%BA%D0%B0_%D0%BD%D0%B0_%D0%B4%D0%B0%D0%BD%D0%BD%D0%B8"
      }
    ],
    "it.g10.ai": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Машинно самообучение",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%88%D0%B8%D0%BD%D0%BD%D0%BE_%D1%81%D0%B0%D0%BC%D0%BE%D0%BE%D0%B1%D1%83%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "tech.g1.materials": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хартия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%B0%D1%80%D1%82%D0%B8%D1%8F"
      }
    ],
    "tech.g1.tools-safety": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ножица",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%BE%D0%B6%D0%B8%D1%86%D0%B0"
      }
    ],
    "tech.g1.paper-craft": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Оригами",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%B8%D0%B3%D0%B0%D0%BC%D0%B8"
      }
    ],
    "tech.g1.appliances": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Битова техника",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D1%82%D0%BE%D0%B2%D0%B0_%D1%82%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B0"
      }
    ],
    "tech.g1.goods-money": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пари",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%B8"
      }
    ],
    "tech.g1.jobs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Професия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%84%D0%B5%D1%81%D0%B8%D1%8F"
      }
    ],
    "tech.g2.properties": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Material",
        "url": "https://en.wikipedia.org/wiki/Material"
      }
    ],
    "tech.g2.plan": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дизайн",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B7%D0%B0%D0%B9%D0%BD"
      }
    ],
    "tech.g2.joining": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лепило",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B5%D0%BF%D0%B8%D0%BB%D0%BE"
      }
    ],
    "tech.g2.plants-pets": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Домашен любимец",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%BC%D0%B0%D1%88%D0%B5%D0%BD_%D0%BB%D1%8E%D0%B1%D0%B8%D0%BC%D0%B5%D1%86"
      }
    ],
    "tech.g2.goods-services": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стока",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%BE%D0%BA%D0%B0"
      }
    ],
    "tech.g2.earn-spend": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Доход",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D1%85%D0%BE%D0%B4"
      }
    ],
    "tech.g3.sketch": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Скица",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BA%D0%B8%D1%86%D0%B0"
      }
    ],
    "tech.g3.machines": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Прост механизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D1%81%D1%82_%D0%BC%D0%B5%D1%85%D0%B0%D0%BD%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "tech.g3.strength": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конструкция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g3.info-tech": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Информационни технологии",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%BD%D0%B8_%D1%82%D0%B5%D1%85%D0%BD%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D0%B8"
      }
    ],
    "tech.g3.tech-impact": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Техника",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D1%85%D0%BD%D0%B8%D0%BA%D0%B0"
      }
    ],
    "tech.g3.family-budget": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бюджет",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8E%D0%B4%D0%B6%D0%B5%D1%82"
      }
    ],
    "tech.g3.teamwork": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екип",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%B8%D0%BF"
      }
    ],
    "tech.g4.process": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Качество (бизнес)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%87%D0%B5%D1%81%D1%82%D0%B2%D0%BE_(%D0%B1%D0%B8%D0%B7%D0%BD%D0%B5%D1%81)"
      }
    ],
    "tech.g4.food": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Готварство",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D1%82%D0%B2%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "tech.g4.planting": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сеитба",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B8%D1%82%D0%B1%D0%B0"
      }
    ],
    "tech.g4.durability": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рециклиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%86%D0%B8%D0%BA%D0%BB%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "tech.g4.operations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рязане",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D1%8F%D0%B7%D0%B0%D0%BD%D0%B5"
      }
    ],
    "tech.g4.energy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Енергия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D1%8F"
      }
    ],
    "tech.g4.appliance-safety": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Поражение от електрически ток",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D1%80%D0%B0%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BE%D1%82_%D0%B5%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B8_%D1%82%D0%BE%D0%BA"
      }
    ],
    "tech.g4.money-taxes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Данък",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B0%D0%BD%D1%8A%D0%BA"
      }
    ],
    "tech.g4.bank": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Банка",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%BD%D0%BA%D0%B0"
      }
    ],
    "tech.g4.local-jobs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Предприятие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%B4%D0%BF%D1%80%D0%B8%D1%8F%D1%82%D0%B8%D0%B5"
      }
    ],
    "tech.g4.inclined-plane": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Наклонена равнина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D0%BA%D0%BB%D0%BE%D0%BD%D0%B5%D0%BD%D0%B0_%D1%80%D0%B0%D0%B2%D0%BD%D0%B8%D0%BD%D0%B0"
      }
    ],
    "tech.g4.read-drawing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Чертеж",
        "url": "https://bg.wikipedia.org/wiki/%D0%A7%D0%B5%D1%80%D1%82%D0%B5%D0%B6"
      }
    ],
    "tech.g5.views": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ортогонална проекция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D1%82%D0%BE%D0%B3%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g5.scale-lines": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мащаб",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%89%D0%B0%D0%B1"
      }
    ],
    "tech.g5.construction": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дизайн",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B7%D0%B0%D0%B9%D0%BD"
      }
    ],
    "tech.g5.measuring": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Шублер",
        "url": "https://bg.wikipedia.org/wiki/%D0%A8%D1%83%D0%B1%D0%BB%D0%B5%D1%80"
      }
    ],
    "tech.g5.hand-tools": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Инструмент",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "tech.g5.appliances": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Шевна машина",
        "url": "https://bg.wikipedia.org/wiki/%D0%A8%D0%B5%D0%B2%D0%BD%D0%B0_%D0%BC%D0%B0%D1%88%D0%B8%D0%BD%D0%B0"
      }
    ],
    "tech.g5.joints": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Винт",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%BD%D1%82"
      }
    ],
    "tech.g5.wood": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дървесина",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B2%D0%B5%D1%81%D0%B8%D0%BD%D0%B0"
      }
    ],
    "tech.g5.textile": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Текстил",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BA%D1%81%D1%82%D0%B8%D0%BB"
      }
    ],
    "tech.g5.healthy-food": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Енергийна стойност",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BD%D0%B5%D1%80%D0%B3%D0%B8%D0%B9%D0%BD%D0%B0_%D1%81%D1%82%D0%BE%D0%B9%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "tech.g5.boil-bake": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Варене",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D1%80%D0%B5%D0%BD%D0%B5"
      }
    ],
    "tech.g5.communication": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Телекомуникации",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BB%D0%B5%D0%BA%D0%BE%D0%BC%D1%83%D0%BD%D0%B8%D0%BA%D0%B0%D1%86%D0%B8%D0%B8"
      }
    ],
    "tech.g5.economy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономика",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0"
      }
    ],
    "tech.g5.budget": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бюджет",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8E%D0%B4%D0%B6%D0%B5%D1%82"
      }
    ],
    "tech.g6.sections": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Multiview orthographic projection",
        "url": "https://en.wikipedia.org/wiki/Multiview_orthographic_projection"
      }
    ],
    "tech.g6.quality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ергономия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%80%D0%B3%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D1%8F"
      }
    ],
    "tech.g6.home-electric": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електрическа инсталация",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%B8%D0%BD%D1%81%D1%82%D0%B0%D0%BB%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g6.energy-cost": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Киловатчас",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B8%D0%BB%D0%BE%D0%B2%D0%B0%D1%82%D1%87%D0%B0%D1%81"
      }
    ],
    "tech.g6.drill": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бормашина",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BE%D1%80%D0%BC%D0%B0%D1%88%D0%B8%D0%BD%D0%B0"
      }
    ],
    "tech.g6.metals": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ламарина",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D0%BC%D0%B0%D1%80%D0%B8%D0%BD%D0%B0"
      }
    ],
    "tech.g6.tech-card": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Process engineering",
        "url": "https://en.wikipedia.org/wiki/Process_engineering"
      }
    ],
    "tech.g6.combined": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Композитен материал",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D0%BE%D0%B7%D0%B8%D1%82%D0%B5%D0%BD_%D0%BC%D0%B0%D1%82%D0%B5%D1%80%D0%B8%D0%B0%D0%BB"
      }
    ],
    "tech.g6.fry-stew": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пържене",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%8A%D1%80%D0%B6%D0%B5%D0%BD%D0%B5"
      }
    ],
    "tech.g6.meters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Електромер",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BB%D0%B5%D0%BA%D1%82%D1%80%D0%BE%D0%BC%D0%B5%D1%80"
      }
    ],
    "tech.g6.alarm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Домофон",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%BC%D0%BE%D1%84%D0%BE%D0%BD"
      }
    ],
    "tech.g6.division-of-labor": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разделение на труда",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D1%82%D1%80%D1%83%D0%B4%D0%B0"
      }
    ],
    "tech.g6.cost-price": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Печалба",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%87%D0%B0%D0%BB%D0%B1%D0%B0"
      }
    ],
    "tech.g6.family-budget": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бюджет",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8E%D0%B4%D0%B6%D0%B5%D1%82"
      }
    ],
    "tech.g6.entrepreneur": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Предприемачество",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%B4%D0%BF%D1%80%D0%B8%D0%B5%D0%BC%D0%B0%D1%87%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "tech.g6.vegetables": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Парник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%BD%D0%B8%D0%BA"
      }
    ],
    "tech.g7.projections": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ортогонална проекция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D1%82%D0%BE%D0%B3%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g7.cad": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Компютърно проектиране",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BC%D0%BF%D1%8E%D1%82%D1%8A%D1%80%D0%BD%D0%BE_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82%D0%B8%D1%80%D0%B0%D0%BD%D0%B5"
      }
    ],
    "tech.g7.instruments": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Измерителен уред",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BC%D0%B5%D1%80%D0%B8%D1%82%D0%B5%D0%BB%D0%B5%D0%BD_%D1%83%D1%80%D0%B5%D0%B4"
      }
    ],
    "tech.g7.machine-elements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Зъбно колело",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D1%8A%D0%B1%D0%BD%D0%BE_%D0%BA%D0%BE%D0%BB%D0%B5%D0%BB%D0%BE"
      }
    ],
    "tech.g7.electronics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Транзистор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D0%B0%D0%BD%D0%B7%D0%B8%D1%81%D1%82%D0%BE%D1%80"
      }
    ],
    "tech.g7.machines": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Струг",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D1%80%D1%83%D0%B3"
      }
    ],
    "tech.g7.finishing": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Sandpaper",
        "url": "https://en.wikipedia.org/wiki/Sandpaper"
      }
    ],
    "tech.g7.cooking": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Готварство",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D1%82%D0%B2%D0%B0%D1%80%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "tech.g7.food-storage": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пастьоризация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%81%D1%82%D1%8C%D0%BE%D1%80%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g7.communication": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мобилен телефон",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B1%D0%B8%D0%BB%D0%B5%D0%BD_%D1%82%D0%B5%D0%BB%D0%B5%D1%84%D0%BE%D0%BD"
      }
    ],
    "tech.g7.automation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Автоматизация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%B2%D1%82%D0%BE%D0%BC%D0%B0%D1%82%D0%B8%D0%B7%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g7.firm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Маркетинг",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%80%D0%BA%D0%B5%D1%82%D0%B8%D0%BD%D0%B3"
      }
    ],
    "tech.g7.firm-budget": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Приход",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B8%D1%85%D0%BE%D0%B4"
      }
    ],
    "tech.g7.career": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кариера",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D1%80%D0%B8%D0%B5%D1%80%D0%B0"
      }
    ],
    "tech.g7.agro": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Земеделие",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B5%D0%BC%D0%B5%D0%B4%D0%B5%D0%BB%D0%B8%D0%B5"
      }
    ],
    "tech.g8.work": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Труд",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D1%83%D0%B4"
      }
    ],
    "tech.g8.motivation": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Career counseling",
        "url": "https://en.wikipedia.org/wiki/Career_counseling"
      }
    ],
    "tech.g8.choices": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Алтернативна цена",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BB%D1%82%D0%B5%D1%80%D0%BD%D0%B0%D1%82%D0%B8%D0%B2%D0%BD%D0%B0_%D1%86%D0%B5%D0%BD%D0%B0"
      }
    ],
    "tech.g8.systems": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Икономическа система",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "tech.g8.circular-flow": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пари",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D0%B8"
      }
    ],
    "tech.g8.supply-demand": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Търсене и предлагане",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%8A%D1%80%D1%81%D0%B5%D0%BD%D0%B5_%D0%B8_%D0%BF%D1%80%D0%B5%D0%B4%D0%BB%D0%B0%D0%B3%D0%B0%D0%BD%D0%B5"
      }
    ],
    "tech.g8.savings": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лихва",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D1%85%D0%B2%D0%B0"
      }
    ],
    "tech.g8.instruments": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Облигация",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%BB%D0%B8%D0%B3%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g8.labor-market": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Labour economics",
        "url": "https://en.wikipedia.org/wiki/Labour_economics"
      }
    ],
    "tech.g8.business-env": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Заинтересована страна",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%B8%D0%BD%D1%82%D0%B5%D1%80%D0%B5%D1%81%D0%BE%D0%B2%D0%B0%D0%BD%D0%B0_%D1%81%D1%82%D1%80%D0%B0%D0%BD%D0%B0"
      }
    ],
    "tech.g8.quality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стандарт",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D0%BD%D0%B4%D0%B0%D1%80%D1%82"
      }
    ],
    "tech.g8.planning": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екологично строителство",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%87%D0%BD%D0%BE_%D1%81%D1%82%D1%80%D0%BE%D0%B8%D1%82%D0%B5%D0%BB%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "tech.g8.legal-forms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дружество с ограничена отговорност",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%80%D1%83%D0%B6%D0%B5%D1%81%D1%82%D0%B2%D0%BE_%D1%81_%D0%BE%D0%B3%D1%80%D0%B0%D0%BD%D0%B8%D1%87%D0%B5%D0%BD%D0%B0_%D0%BE%D1%82%D0%B3%D0%BE%D0%B2%D0%BE%D1%80%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "tech.g8.business-idea": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мозъчна атака",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B7%D1%8A%D1%87%D0%BD%D0%B0_%D0%B0%D1%82%D0%B0%D0%BA%D0%B0"
      }
    ],
    "tech.g9.qualification": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Professional certification",
        "url": "https://en.wikipedia.org/wiki/Professional_certification"
      }
    ],
    "tech.g9.state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държавен бюджет",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B5%D0%BD_%D0%B1%D1%8E%D0%B4%D0%B6%D0%B5%D1%82"
      }
    ],
    "tech.g9.taxes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Данък върху добавената стойност",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B0%D0%BD%D1%8A%D0%BA_%D0%B2%D1%8A%D1%80%D1%85%D1%83_%D0%B4%D0%BE%D0%B1%D0%B0%D0%B2%D0%B5%D0%BD%D0%B0%D1%82%D0%B0_%D1%81%D1%82%D0%BE%D0%B9%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "tech.g9.competition": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Монопол",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D0%BE%D0%BF%D0%BE%D0%BB"
      }
    ],
    "tech.g9.insurance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Застраховане",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D1%81%D1%82%D1%80%D0%B0%D1%85%D0%BE%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "tech.g9.banks": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Банка",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D0%BD%D0%BA%D0%B0"
      }
    ],
    "tech.g9.labor-law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Трудов договор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D1%80%D1%83%D0%B4%D0%BE%D0%B2_%D0%B4%D0%BE%D0%B3%D0%BE%D0%B2%D0%BE%D1%80"
      }
    ],
    "tech.g9.ip": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Интелектуална собственост",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D1%82%D0%B5%D0%BB%D0%B5%D0%BA%D1%82%D1%83%D0%B0%D0%BB%D0%BD%D0%B0_%D1%81%D0%BE%D0%B1%D1%81%D1%82%D0%B2%D0%B5%D0%BD%D0%BE%D1%81%D1%82"
      }
    ],
    "tech.g9.automation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Робот",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%B1%D0%BE%D1%82"
      }
    ],
    "tech.g9.efficiency": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Efficient energy use",
        "url": "https://en.wikipedia.org/wiki/Efficient_energy_use"
      }
    ],
    "tech.g9.marketing": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Маркетинг",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D1%80%D0%BA%D0%B5%D1%82%D0%B8%D0%BD%D0%B3"
      }
    ],
    "tech.g9.business-plan": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Бизнес план",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B8%D0%B7%D0%BD%D0%B5%D1%81_%D0%BF%D0%BB%D0%B0%D0%BD"
      }
    ],
    "tech.g9.break-even": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Break-even point",
        "url": "https://en.wikipedia.org/wiki/Break-even_point"
      }
    ],
    "tech.g9.management": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мениджмънт",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%BD%D0%B8%D0%B4%D0%B6%D0%BC%D1%8A%D0%BD%D1%82"
      }
    ],
    "tech.g10.competences": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Учене през целия живот",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%87%D0%B5%D0%BD%D0%B5_%D0%BF%D1%80%D0%B5%D0%B7_%D1%86%D0%B5%D0%BB%D0%B8%D1%8F_%D0%B6%D0%B8%D0%B2%D0%BE%D1%82"
      }
    ],
    "tech.g10.free-enterprise": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пазарна икономика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%B7%D0%B0%D1%80%D0%BD%D0%B0_%D0%B8%D0%BA%D0%BE%D0%BD%D0%BE%D0%BC%D0%B8%D0%BA%D0%B0"
      }
    ],
    "tech.g10.invest": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Инвестиция",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BD%D0%B2%D0%B5%D1%81%D1%82%D0%B8%D1%86%D0%B8%D1%8F"
      }
    ],
    "tech.g10.risk-return": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Финансов инструмент",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BD%D0%B0%D0%BD%D1%81%D0%BE%D0%B2_%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "tech.g10.labor-market": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Безработица",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B5%D0%B7%D1%80%D0%B0%D0%B1%D0%BE%D1%82%D0%B8%D1%86%D0%B0"
      }
    ],
    "tech.g10.tech-choice": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "European Union energy label",
        "url": "https://en.wikipedia.org/wiki/European_Union_energy_label"
      }
    ],
    "tech.g10.own-business": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стартъп",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D0%B0%D1%80%D1%82%D1%8A%D0%BF"
      }
    ],
    "tech.g10.project": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Управление на проекти",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%BF%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%BF%D1%80%D0%BE%D0%B5%D0%BA%D1%82%D0%B8"
      }
    ],
    "philosophy.g8.what-psychology": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Психология",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%81%D0%B8%D1%85%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "philosophy.g8.personality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Темперамент",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BC%D0%BF%D0%B5%D1%80%D0%B0%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "philosophy.g8.needs": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Maslow's hierarchy of needs",
        "url": "https://en.wikipedia.org/wiki/Maslow%27s_hierarchy_of_needs"
      }
    ],
    "philosophy.g8.identity": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Самооценяване",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B0%D0%BC%D0%BE%D0%BE%D1%86%D0%B5%D0%BD%D1%8F%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "philosophy.g8.emotions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Емоция",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BC%D0%BE%D1%86%D0%B8%D1%8F"
      }
    ],
    "philosophy.g8.learning-memory": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Памет",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BC%D0%B5%D1%82"
      }
    ],
    "philosophy.g8.mental-health": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Стрес",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%82%D1%80%D0%B5%D1%81"
      }
    ],
    "philosophy.g8.communication": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Общуване",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D1%83%D0%B2%D0%B0%D0%BD%D0%B5"
      }
    ],
    "philosophy.g8.assertive": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Assertiveness",
        "url": "https://en.wikipedia.org/wiki/Assertiveness"
      }
    ],
    "philosophy.g8.conflicts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конфликт",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%84%D0%BB%D0%B8%D0%BA%D1%82"
      }
    ],
    "philosophy.g8.groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Социална група",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D1%86%D0%B8%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B3%D1%80%D1%83%D0%BF%D0%B0"
      }
    ],
    "philosophy.g8.empathy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Емпатия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BC%D0%BF%D0%B0%D1%82%D0%B8%D1%8F"
      }
    ],
    "philosophy.g8.concept": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Понятие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BD%D1%8F%D1%82%D0%B8%D0%B5"
      }
    ],
    "philosophy.g8.concept-relations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Понятие",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BD%D1%8F%D1%82%D0%B8%D0%B5"
      }
    ],
    "philosophy.g8.judgment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Съждение",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%8A%D0%B6%D0%B4%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "philosophy.g8.connectives": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логическа операция",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BE%D0%BF%D0%B5%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "philosophy.g8.laws": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Закон за изключеното трето",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD_%D0%B7%D0%B0_%D0%B8%D0%B7%D0%BA%D0%BB%D1%8E%D1%87%D0%B5%D0%BD%D0%BE%D1%82%D0%BE_%D1%82%D1%80%D0%B5%D1%82%D0%BE"
      }
    ],
    "philosophy.g9.inference": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дедукция",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B4%D1%83%D0%BA%D1%86%D0%B8%D1%8F"
      }
    ],
    "philosophy.g9.valid-forms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Модус поненс",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B4%D1%83%D1%81_%D0%BF%D0%BE%D0%BD%D0%B5%D0%BD%D1%81"
      }
    ],
    "philosophy.g9.syllogism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Силогизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BB%D0%BE%D0%B3%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "philosophy.g9.argument": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аргументация",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%80%D0%B3%D1%83%D0%BC%D0%B5%D0%BD%D1%82%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "philosophy.g9.fallacies": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Логическа грешка",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%BE%D0%B3%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%B3%D1%80%D0%B5%D1%88%D0%BA%D0%B0"
      }
    ],
    "philosophy.g9.ethics-morality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Етика",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "philosophy.g9.freedom": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Свободна воля",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%BE%D0%B1%D0%BE%D0%B4%D0%BD%D0%B0_%D0%B2%D0%BE%D0%BB%D1%8F"
      }
    ],
    "philosophy.g9.virtue": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Добродетел",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%B1%D1%80%D0%BE%D0%B4%D0%B5%D1%82%D0%B5%D0%BB"
      }
    ],
    "philosophy.g9.duty-consequences": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Утилитаризъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D1%82%D0%B8%D0%BB%D0%B8%D1%82%D0%B0%D1%80%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "philosophy.g9.moral-case": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Ethical dilemma",
        "url": "https://en.wikipedia.org/wiki/Ethical_dilemma"
      }
    ],
    "philosophy.g9.justice": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Справедливост",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BF%D1%80%D0%B0%D0%B2%D0%B5%D0%B4%D0%BB%D0%B8%D0%B2%D0%BE%D1%81%D1%82"
      }
    ],
    "philosophy.g9.state-power": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Форма на държавно управление",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%80%D0%BC%D0%B0_%D0%BD%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%BD%D0%BE_%D1%83%D0%BF%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "philosophy.g9.social-contract": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обществен договор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%B5%D0%BD_%D0%B4%D0%BE%D0%B3%D0%BE%D0%B2%D0%BE%D1%80"
      }
    ],
    "philosophy.g10.what-philosophy": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Философия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BB%D0%BE%D1%81%D0%BE%D1%84%D0%B8%D1%8F"
      }
    ],
    "philosophy.g10.branches": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Онтология",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BD%D1%82%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "philosophy.g10.presocratics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Досократици",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D1%81%D0%BE%D0%BA%D1%80%D0%B0%D1%82%D0%B8%D1%86%D0%B8"
      }
    ],
    "philosophy.g10.socrates-plato": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сократ",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%BE%D0%BA%D1%80%D0%B0%D1%82"
      }
    ],
    "philosophy.g10.aristotle": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Аристотел",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%80%D0%B8%D1%81%D1%82%D0%BE%D1%82%D0%B5%D0%BB"
      }
    ],
    "philosophy.g10.middle-ages": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Средновековна философия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B5%D0%B4%D0%BD%D0%BE%D0%B2%D0%B5%D0%BA%D0%BE%D0%B2%D0%BD%D0%B0_%D1%84%D0%B8%D0%BB%D0%BE%D1%81%D0%BE%D1%84%D0%B8%D1%8F"
      }
    ],
    "philosophy.g10.modern": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рационализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "philosophy.g10.contemporary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Екзистенциализъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BA%D0%B7%D0%B8%D1%81%D1%82%D0%B5%D0%BD%D1%86%D0%B8%D0%B0%D0%BB%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "philosophy.g10.who-said": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Философия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B8%D0%BB%D0%BE%D1%81%D0%BE%D1%84%D0%B8%D1%8F"
      }
    ],
    "philosophy.g10.knowledge-truth": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Епистемология",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%BF%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%BE%D0%BB%D0%BE%D0%B3%D0%B8%D1%8F"
      }
    ],
    "philosophy.g10.science": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Научен метод",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%83%D1%87%D0%B5%D0%BD_%D0%BC%D0%B5%D1%82%D0%BE%D0%B4"
      }
    ],
    "philosophy.g10.meaning": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Meaning of life",
        "url": "https://en.wikipedia.org/wiki/Meaning_of_life"
      }
    ],
    "philosophy.g10.essay": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Есе",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D0%B5"
      }
    ],
    "philosophy.g10.aesthetics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естетика",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "philosophy.g10.categories": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Естетика",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D1%81%D1%82%D0%B5%D1%82%D0%B8%D0%BA%D0%B0"
      }
    ],
    "civics.g11.state": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "civics.g11.constitution": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конституция на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "civics.g11.separation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Разделение на властите",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%B4%D0%B5%D0%BB%D0%B5%D0%BD%D0%B8%D0%B5_%D0%BD%D0%B0_%D0%B2%D0%BB%D0%B0%D1%81%D1%82%D0%B8%D1%82%D0%B5"
      }
    ],
    "civics.g11.parliament": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Народно събрание",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%BE_%D1%81%D1%8A%D0%B1%D1%80%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "civics.g11.president": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Президент на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B5%D0%B7%D0%B8%D0%B4%D0%B5%D0%BD%D1%82_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "civics.g11.government": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Министерски съвет на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BD%D0%B8%D1%81%D1%82%D0%B5%D1%80%D1%81%D0%BA%D0%B8_%D1%81%D1%8A%D0%B2%D0%B5%D1%82_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "civics.g11.judiciary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Конституционен съд на България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%81%D1%82%D0%B8%D1%82%D1%83%D1%86%D0%B8%D0%BE%D0%BD%D0%B5%D0%BD_%D1%81%D1%8A%D0%B4_%D0%BD%D0%B0_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "civics.g11.human-rights": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Права на човека",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%B0_%D0%BD%D0%B0_%D1%87%D0%BE%D0%B2%D0%B5%D0%BA%D0%B0"
      }
    ],
    "civics.g11.rights-duties": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гражданство",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "civics.g11.rule-of-law": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Правова държава",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%B0%D0%B2%D0%BE%D0%B2%D0%B0_%D0%B4%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B0"
      }
    ],
    "civics.g11.voting": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Избори",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%B1%D0%BE%D1%80%D0%B8"
      }
    ],
    "civics.g11.electoral-system": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пропорционална избирателна система",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D1%80%D0%BE%D0%BF%D0%BE%D1%80%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B8%D0%B7%D0%B1%D0%B8%D1%80%D0%B0%D1%82%D0%B5%D0%BB%D0%BD%D0%B0_%D1%81%D0%B8%D1%81%D1%82%D0%B5%D0%BC%D0%B0"
      }
    ],
    "civics.g11.turnout": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Voter turnout",
        "url": "https://en.wikipedia.org/wiki/Voter_turnout"
      }
    ],
    "civics.g11.municipality": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Община",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D1%89%D0%B8%D0%BD%D0%B0"
      }
    ],
    "civics.g11.regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Области в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%BB%D0%B0%D1%81%D1%82%D0%B8_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "civics.g12.eu-history": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европейски съюз",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8_%D1%81%D1%8A%D1%8E%D0%B7"
      }
    ],
    "civics.g12.eu-institutions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Европейска комисия",
        "url": "https://bg.wikipedia.org/wiki/%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B0_%D0%BA%D0%BE%D0%BC%D0%B8%D1%81%D0%B8%D1%8F"
      }
    ],
    "civics.g12.eu-citizen": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гражданство на Европейския съюз",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%95%D0%B2%D1%80%D0%BE%D0%BF%D0%B5%D0%B9%D1%81%D0%BA%D0%B8%D1%8F_%D1%81%D1%8A%D1%8E%D0%B7"
      }
    ],
    "civics.g12.media": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Средство за масова информация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%80%D0%B5%D0%B4%D1%81%D1%82%D0%B2%D0%BE_%D0%B7%D0%B0_%D0%BC%D0%B0%D1%81%D0%BE%D0%B2%D0%B0_%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "civics.g12.fact-opinion": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Факт",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%B0%D0%BA%D1%82"
      }
    ],
    "civics.g12.verification": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Fact-checking",
        "url": "https://en.wikipedia.org/wiki/Fact-checking"
      }
    ],
    "civics.g12.manipulation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дезинформация",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5%D0%B7%D0%B8%D0%BD%D1%84%D0%BE%D1%80%D0%BC%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "civics.g12.civil-society": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гражданско общество",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D1%81%D0%BA%D0%BE_%D0%BE%D0%B1%D1%89%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "civics.g12.participation": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гражданско участие",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%B6%D0%B4%D0%B0%D0%BD%D1%81%D0%BA%D0%BE_%D1%83%D1%87%D0%B0%D1%81%D1%82%D0%B8%D0%B5"
      }
    ],
    "civics.g12.project": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Доброволчество",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D0%B1%D1%80%D0%BE%D0%B2%D0%BE%D0%BB%D1%87%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "civics.g12.budget": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Държавен бюджет",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D1%8A%D1%80%D0%B6%D0%B0%D0%B2%D0%B5%D0%BD_%D0%B1%D1%8E%D0%B4%D0%B6%D0%B5%D1%82"
      }
    ],
    "music.g1.sounds": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикален тон",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D1%82%D0%BE%D0%BD"
      }
    ],
    "music.g1.character": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0"
      }
    ],
    "music.g1.genres": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "March (music)",
        "url": "https://en.wikipedia.org/wiki/March_(music)"
      }
    ],
    "music.g1.kids-instruments": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ударен музикален инструмент",
        "url": "https://bg.wikipedia.org/wiki/%D0%A3%D0%B4%D0%B0%D1%80%D0%B5%D0%BD_%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "music.g1.holidays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сурваки",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%83%D1%80%D0%B2%D0%B0%D0%BA%D0%B8"
      }
    ],
    "music.g2.tempo": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Темпо",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B5%D0%BC%D0%BF%D0%BE"
      }
    ],
    "music.g2.dynamics": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Динамика (музика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%B8%D0%BA%D0%B0_(%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "music.g2.performers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хор",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%BE%D1%80"
      }
    ],
    "music.g2.anthem-songs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Де е България?",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B5_%D0%B5_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F%3F"
      }
    ],
    "music.g2.spring-holidays": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лазаровден",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B0%D0%B7%D0%B0%D1%80%D0%BE%D0%B2%D0%B4%D0%B5%D0%BD"
      }
    ],
    "music.g2.pravo-horo": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Хоро",
        "url": "https://bg.wikipedia.org/wiki/%D0%A5%D0%BE%D1%80%D0%BE"
      }
    ],
    "music.g3.staff": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Петолиние",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%82%D0%BE%D0%BB%D0%B8%D0%BD%D0%B8%D0%B5"
      }
    ],
    "music.g3.durations": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Note value",
        "url": "https://en.wikipedia.org/wiki/Note_value"
      }
    ],
    "music.g3.meter": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Такт",
        "url": "https://bg.wikipedia.org/wiki/%D0%A2%D0%B0%D0%BA%D1%82"
      }
    ],
    "music.g3.instrument-groups": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикален инструмент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D0%B8%D0%BD%D1%81%D1%82%D1%80%D1%83%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "music.g3.major-minor": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мажор",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B6%D0%BE%D1%80"
      }
    ],
    "music.g3.ruchenitsa": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ръченица",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D1%8A%D1%87%D0%B5%D0%BD%D0%B8%D1%86%D0%B0"
      }
    ],
    "music.g4.signs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пауза (музика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%83%D0%B7%D0%B0_(%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "music.g4.terms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Динамика (музика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%BD%D0%B0%D0%BC%D0%B8%D0%BA%D0%B0_(%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "music.g4.orchestra": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Оркестър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%BA%D0%B5%D1%81%D1%82%D1%8A%D1%80"
      }
    ],
    "music.g4.folk-instruments": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гайда",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B0%D0%B9%D0%B4%D0%B0"
      }
    ],
    "music.g4.odd-meters": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Размерност (музика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%BC%D0%B5%D1%80%D0%BD%D0%BE%D1%81%D1%82_(%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "music.g5.anthems": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мила Родино",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B8%D0%BB%D0%B0_%D0%A0%D0%BE%D0%B4%D0%B8%D0%BD%D0%BE"
      }
    ],
    "music.g5.melody": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мелодия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B5%D0%BB%D0%BE%D0%B4%D0%B8%D1%8F"
      }
    ],
    "music.g5.bar-fractions": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Note value",
        "url": "https://en.wikipedia.org/wiki/Note_value"
      }
    ],
    "music.g5.syncope-triplet": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Syncopation",
        "url": "https://en.wikipedia.org/wiki/Syncopation"
      }
    ],
    "music.g5.folk-regions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Българска народна музика",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%B0_%D0%BD%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%B0_%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0"
      }
    ],
    "music.g6.forms": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикална форма",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%BD%D0%B0_%D1%84%D0%BE%D1%80%D0%BC%D0%B0"
      }
    ],
    "music.g6.rondo-variations": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рондо",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BD%D0%B4%D0%BE"
      }
    ],
    "music.g6.ensembles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Камерна музика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D0%BC%D0%B5%D1%80%D0%BD%D0%B0_%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0"
      }
    ],
    "music.g6.meters-11": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Размерност (музика)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B0%D0%B7%D0%BC%D0%B5%D1%80%D0%BD%D0%BE%D1%81%D1%82_(%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0)"
      }
    ],
    "music.g6.world-dances": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Валс",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B0%D0%BB%D1%81"
      }
    ],
    "music.g7.stage-genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Опера",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%BF%D0%B5%D1%80%D0%B0"
      }
    ],
    "music.g7.instrumental-genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Симфония",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BC%D1%84%D0%BE%D0%BD%D0%B8%D1%8F"
      }
    ],
    "music.g7.musicians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикален жанр",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D0%B6%D0%B0%D0%BD%D1%80"
      }
    ],
    "music.g7.bg-composers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Панчо Владигеров",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D0%BD%D1%87%D0%BE_%D0%92%D0%BB%D0%B0%D0%B4%D0%B8%D0%B3%D0%B5%D1%80%D0%BE%D0%B2"
      }
    ],
    "music.g7.media": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Грамофон",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D1%80%D0%B0%D0%BC%D0%BE%D1%84%D0%BE%D0%BD"
      }
    ],
    "music.g8.medieval-renaissance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Йоан Кукузел",
        "url": "https://bg.wikipedia.org/wiki/%D0%99%D0%BE%D0%B0%D0%BD_%D0%9A%D1%83%D0%BA%D1%83%D0%B7%D0%B5%D0%BB"
      }
    ],
    "music.g8.baroque": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Йохан Себастиан Бах",
        "url": "https://bg.wikipedia.org/wiki/%D0%99%D0%BE%D1%85%D0%B0%D0%BD_%D0%A1%D0%B5%D0%B1%D0%B0%D1%81%D1%82%D0%B8%D0%B0%D0%BD_%D0%91%D0%B0%D1%85"
      }
    ],
    "music.g8.classicism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Виенска класическа школа",
        "url": "https://bg.wikipedia.org/wiki/%D0%92%D0%B8%D0%B5%D0%BD%D1%81%D0%BA%D0%B0_%D0%BA%D0%BB%D0%B0%D1%81%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D1%88%D0%BA%D0%BE%D0%BB%D0%B0"
      }
    ],
    "music.g8.romanticism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музика на романтизма",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0_%D0%BD%D0%B0_%D1%80%D0%BE%D0%BC%D0%B0%D0%BD%D1%82%D0%B8%D0%B7%D0%BC%D0%B0"
      }
    ],
    "music.g8.20th-century": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Игор Стравински",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B3%D0%BE%D1%80_%D0%A1%D1%82%D1%80%D0%B0%D0%B2%D0%B8%D0%BD%D1%81%D0%BA%D0%B8"
      }
    ],
    "music.g8.composers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Класическа музика",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BB%D0%B0%D1%81%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0"
      }
    ],
    "music.g9.jazz": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Джаз",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B6%D0%B0%D0%B7"
      }
    ],
    "music.g9.rock-pop": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Рок музика",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%BE%D0%BA_%D0%BC%D1%83%D0%B7%D0%B8%D0%BA%D0%B0"
      }
    ],
    "music.g9.world-music": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фламенко",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BB%D0%B0%D0%BC%D0%B5%D0%BD%D0%BA%D0%BE"
      }
    ],
    "music.g9.industry": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикална индустрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B8%D0%BD%D0%B4%D1%83%D1%81%D1%82%D1%80%D0%B8%D1%8F"
      }
    ],
    "music.g9.digital-audio": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "MP3",
        "url": "https://bg.wikipedia.org/wiki/MP3"
      }
    ],
    "music.g10.bg-performers": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Гена Димитрова",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D0%BD%D0%B0_%D0%94%D0%B8%D0%BC%D0%B8%D1%82%D1%80%D0%BE%D0%B2%D0%B0"
      }
    ],
    "music.g10.genre-classify": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикален жанр",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D0%B6%D0%B0%D0%BD%D1%80"
      }
    ],
    "music.g10.folk-today": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Национален събор на българското народно творчество",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%86%D0%B8%D0%BE%D0%BD%D0%B0%D0%BB%D0%B5%D0%BD_%D1%81%D1%8A%D0%B1%D0%BE%D1%80_%D0%BD%D0%B0_%D0%B1%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D1%81%D0%BA%D0%BE%D1%82%D0%BE_%D0%BD%D0%B0%D1%80%D0%BE%D0%B4%D0%BD%D0%BE_%D1%82%D0%B2%D0%BE%D1%80%D1%87%D0%B5%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "music.g10.stage-modern": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музикален театър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B8%D0%BA%D0%B0%D0%BB%D0%B5%D0%BD_%D1%82%D0%B5%D0%B0%D1%82%D1%8A%D1%80"
      }
    ],
    "music.g10.arts-synthesis": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Gesamtkunstwerk",
        "url": "https://en.wikipedia.org/wiki/Gesamtkunstwerk"
      }
    ],
    "art.g1.primary-colors": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Primary color",
        "url": "https://en.wikipedia.org/wiki/Primary_color"
      }
    ],
    "art.g1.lines-shapes": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Линия",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D0%B8%D0%BD%D0%B8%D1%8F"
      }
    ],
    "art.g1.materials": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Акварел",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D0%BA%D0%B2%D0%B0%D1%80%D0%B5%D0%BB"
      }
    ],
    "art.g1.drawing-painting": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Живопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%96%D0%B8%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "art.g1.holiday-art": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Сурвачка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D1%83%D1%80%D0%B2%D0%B0%D1%87%D0%BA%D0%B0"
      }
    ],
    "art.g2.mixing": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Color mixing",
        "url": "https://en.wikipedia.org/wiki/Color_mixing"
      }
    ],
    "art.g2.warm-cold": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Color temperature",
        "url": "https://en.wikipedia.org/wiki/Color_temperature"
      }
    ],
    "art.g2.light-dark": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Светлосянка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%B5%D1%82%D0%BB%D0%BE%D1%81%D1%8F%D0%BD%D0%BA%D0%B0"
      }
    ],
    "art.g2.environment": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Архитектура",
        "url": "https://bg.wikipedia.org/wiki/%D0%90%D1%80%D1%85%D0%B8%D1%82%D0%B5%D0%BA%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "art.g2.folk-crafts": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Шевица",
        "url": "https://bg.wikipedia.org/wiki/%D0%A8%D0%B5%D0%B2%D0%B8%D1%86%D0%B0"
      }
    ],
    "art.g3.genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Натюрморт",
        "url": "https://bg.wikipedia.org/wiki/%D0%9D%D0%B0%D1%82%D1%8E%D1%80%D0%BC%D0%BE%D1%80%D1%82"
      }
    ],
    "art.g3.kinds": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изобразително изкуство",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BE%D0%B1%D1%80%D0%B0%D0%B7%D0%B8%D1%82%D0%B5%D0%BB%D0%BD%D0%BE_%D0%B8%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE"
      }
    ],
    "art.g3.ornament": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Орнамент",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D1%80%D0%BD%D0%B0%D0%BC%D0%B5%D0%BD%D1%82"
      }
    ],
    "art.g3.near-far": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Перспектива",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D1%81%D0%BF%D0%B5%D0%BA%D1%82%D0%B8%D0%B2%D0%B0"
      }
    ],
    "art.g3.signs": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Пиктограма",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B8%D0%BA%D1%82%D0%BE%D0%B3%D1%80%D0%B0%D0%BC%D0%B0"
      }
    ],
    "art.g4.complementary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Контраст",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BD%D1%82%D1%80%D0%B0%D1%81%D1%82"
      }
    ],
    "art.g4.techniques": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Колаж",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%BE%D0%BB%D0%B0%D0%B6"
      }
    ],
    "art.g4.sculpture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Релеф (скулптура)",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BB%D0%B5%D1%84_(%D1%81%D0%BA%D1%83%D0%BB%D0%BF%D1%82%D1%83%D1%80%D0%B0)"
      }
    ],
    "art.g4.poster": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Плакат",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BB%D0%B0%D0%BA%D0%B0%D1%82"
      }
    ],
    "art.g4.museum": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Музей",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D1%83%D0%B7%D0%B5%D0%B9"
      }
    ],
    "art.g5.prehistoric": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Prehistoric art",
        "url": "https://en.wikipedia.org/wiki/Prehistoric_art"
      }
    ],
    "art.g5.egypt": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изкуство на Древен Египет",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%94%D1%80%D0%B5%D0%B2%D0%B5%D0%BD_%D0%95%D0%B3%D0%B8%D0%BF%D0%B5%D1%82"
      }
    ],
    "art.g5.greece-rome": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Партенон",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B0%D1%80%D1%82%D0%B5%D0%BD%D0%BE%D0%BD"
      }
    ],
    "art.g5.thracians": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Казанлъшка гробница",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D0%B0%D0%B7%D0%B0%D0%BD%D0%BB%D1%8A%D1%88%D0%BA%D0%B0_%D0%B3%D1%80%D0%BE%D0%B1%D0%BD%D0%B8%D1%86%D0%B0"
      }
    ],
    "art.g5.means": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Светлосянка",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B2%D0%B5%D1%82%D0%BB%D0%BE%D1%81%D1%8F%D0%BD%D0%BA%D0%B0"
      }
    ],
    "art.g5.genres": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Батална живопис",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D1%82%D0%B0%D0%BB%D0%BD%D0%B0_%D0%B6%D0%B8%D0%B2%D0%BE%D0%BF%D0%B8%D1%81"
      }
    ],
    "art.g6.byzantium": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изкуство на Византия",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE_%D0%BD%D0%B0_%D0%92%D0%B8%D0%B7%D0%B0%D0%BD%D1%82%D0%B8%D1%8F"
      }
    ],
    "art.g6.romanesque-gothic": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Готическа архитектура",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%BE%D1%82%D0%B8%D1%87%D0%B5%D1%81%D0%BA%D0%B0_%D0%B0%D1%80%D1%85%D0%B8%D1%82%D0%B5%D0%BA%D1%82%D1%83%D1%80%D0%B0"
      }
    ],
    "art.g6.first-kingdom": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мадарски конник",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%B0%D0%B4%D0%B0%D1%80%D1%81%D0%BA%D0%B8_%D0%BA%D0%BE%D0%BD%D0%BD%D0%B8%D0%BA"
      }
    ],
    "art.g6.second-kingdom": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Боянска църква",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%BE%D1%8F%D0%BD%D1%81%D0%BA%D0%B0_%D1%86%D1%8A%D1%80%D0%BA%D0%B2%D0%B0"
      }
    ],
    "art.g6.symmetry-rhythm": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Симетрия",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B8%D0%BC%D0%B5%D1%82%D1%80%D0%B8%D1%8F"
      }
    ],
    "art.g6.perspective": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Перспектива",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%B5%D1%80%D1%81%D0%BF%D0%B5%D0%BA%D1%82%D0%B8%D0%B2%D0%B0"
      }
    ],
    "art.g6.proportions": [
      {
        "type": "article",
        "src": "wikipedia-en",
        "lang": "en",
        "title": "Vitruvian Man",
        "url": "https://en.wikipedia.org/wiki/Vitruvian_Man"
      }
    ],
    "art.g7.renaissance": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Ренесанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D0%BD%D0%B5%D1%81%D0%B0%D0%BD%D1%81"
      }
    ],
    "art.g7.north": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Северен ренесанс",
        "url": "https://bg.wikipedia.org/wiki/%D0%A1%D0%B5%D0%B2%D0%B5%D1%80%D0%B5%D0%BD_%D1%80%D0%B5%D0%BD%D0%B5%D1%81%D0%B0%D0%BD%D1%81"
      }
    ],
    "art.g7.baroque": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Барок",
        "url": "https://bg.wikipedia.org/wiki/%D0%91%D0%B0%D1%80%D0%BE%D0%BA"
      }
    ],
    "art.g7.revival": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Захарий Зограф",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%B0%D1%85%D0%B0%D1%80%D0%B8%D0%B9_%D0%97%D0%BE%D0%B3%D1%80%D0%B0%D1%84"
      }
    ],
    "art.g7.impressionism": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Импресионизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BC%D0%BF%D1%80%D0%B5%D1%81%D0%B8%D0%BE%D0%BD%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "art.g7.works": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Мона Лиза",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%BD%D0%B0_%D0%9B%D0%B8%D0%B7%D0%B0"
      }
    ],
    "art.g8.avant-garde": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Кубизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9A%D1%83%D0%B1%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "art.g8.contemporary": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Попарт",
        "url": "https://bg.wikipedia.org/wiki/%D0%9F%D0%BE%D0%BF%D0%B0%D1%80%D1%82"
      }
    ],
    "art.g8.bg-modern": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Иван Мърквичка",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B2%D0%B0%D0%BD_%D0%9C%D1%8A%D1%80%D0%BA%D0%B2%D0%B8%D1%87%D0%BA%D0%B0"
      }
    ],
    "art.g8.movements": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Модернизъм",
        "url": "https://bg.wikipedia.org/wiki/%D0%9C%D0%BE%D0%B4%D0%B5%D1%80%D0%BD%D0%B8%D0%B7%D1%8A%D0%BC"
      }
    ],
    "art.g8.color-light": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "RGB цветови модел",
        "url": "https://bg.wikipedia.org/wiki/RGB_%D1%86%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%B8_%D0%BC%D0%BE%D0%B4%D0%B5%D0%BB"
      }
    ],
    "art.g8.design": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дизайн",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%B8%D0%B7%D0%B0%D0%B9%D0%BD"
      }
    ],
    "art.g9.analysis": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Изкуствознание",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE%D0%B7%D0%BD%D0%B0%D0%BD%D0%B8%D0%B5"
      }
    ],
    "art.g9.symbols": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Иконография",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D0%BA%D0%BE%D0%BD%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "art.g9.museums": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Лувър",
        "url": "https://bg.wikipedia.org/wiki/%D0%9B%D1%83%D0%B2%D1%8A%D1%80"
      }
    ],
    "art.g9.professions": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Реставрация",
        "url": "https://bg.wikipedia.org/wiki/%D0%A0%D0%B5%D1%81%D1%82%D0%B0%D0%B2%D1%80%D0%B0%D1%86%D0%B8%D1%8F"
      }
    ],
    "art.g9.architecture": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Дорийски стил",
        "url": "https://bg.wikipedia.org/wiki/%D0%94%D0%BE%D1%80%D0%B8%D0%B9%D1%81%D0%BA%D0%B8_%D1%81%D1%82%D0%B8%D0%BB"
      }
    ],
    "art.g10.photo-film": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Фотография",
        "url": "https://bg.wikipedia.org/wiki/%D0%A4%D0%BE%D1%82%D0%BE%D0%B3%D1%80%D0%B0%D1%84%D0%B8%D1%8F"
      }
    ],
    "art.g10.art-science": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Златно сечение",
        "url": "https://bg.wikipedia.org/wiki/%D0%97%D0%BB%D0%B0%D1%82%D0%BD%D0%BE_%D1%81%D0%B5%D1%87%D0%B5%D0%BD%D0%B8%D0%B5"
      }
    ],
    "art.g10.society": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Герника (картина)",
        "url": "https://bg.wikipedia.org/wiki/%D0%93%D0%B5%D1%80%D0%BD%D0%B8%D0%BA%D0%B0_(%D0%BA%D0%B0%D1%80%D1%82%D0%B8%D0%BD%D0%B0)"
      }
    ],
    "art.g10.unesco": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "Обекти на световното наследство в България",
        "url": "https://bg.wikipedia.org/wiki/%D0%9E%D0%B1%D0%B5%D0%BA%D1%82%D0%B8_%D0%BD%D0%B0_%D1%81%D0%B2%D0%B5%D1%82%D0%BE%D0%B2%D0%BD%D0%BE%D1%82%D0%BE_%D0%BD%D0%B0%D1%81%D0%BB%D0%B5%D0%B4%D1%81%D1%82%D0%B2%D0%BE_%D0%B2_%D0%91%D1%8A%D0%BB%D0%B3%D0%B0%D1%80%D0%B8%D1%8F"
      }
    ],
    "art.g10.styles": [
      {
        "type": "article",
        "src": "wikipedia-bg",
        "lang": "bg",
        "title": "История на изкуството",
        "url": "https://bg.wikipedia.org/wiki/%D0%98%D1%81%D1%82%D0%BE%D1%80%D0%B8%D1%8F_%D0%BD%D0%B0_%D0%B8%D0%B7%D0%BA%D1%83%D1%81%D1%82%D0%B2%D0%BE%D1%82%D0%BE"
      }
    ]
  });
})();
