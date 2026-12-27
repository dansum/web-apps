# Готови 3D модели

| Модел | Автор | Източник | Лиценз |
|---|---|---|---|
| „Course work Yamaha YZF-R1 Draft“ | F1re_L1ne (mironovstas55) | <https://sketchfab.com/3d-models/c9a0a8711ed044098816f93fe64762ab> | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| „Racer Girl“ | Peter_D (better_peter) | <https://sketchfab.com/3d-models/c64ba6f76a804c7f99563bfcef225f06> | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| „Varna Cathedral“ | minty_refresh | <https://sketchfab.com/3d-models/varna-cathedral-828e7afa124243f6b96b5ac1f4b9656d> | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

Свалени са през каталога [Objaverse](https://huggingface.co/datasets/allenai/objaverse) (ODC-BY 1.0), откъдето са и данните за автор и лиценз.

Промени: махнати са огледалата, мигачите и регистрационният номер; добавени са спирачни дискове и гърбица на екипа; цветовете и надписите са на измислените отбори в играта; пръстите са свити около дръжката; има олекотени варианти за далечни мотори. Прави го `tools/moto/build-models.mjs`. Катедралата е изрязана от дърветата и плочника, напасната е върху очертанието от картата, олекотена е от 2,1 млн. на 41 хил. триъгълника и е с нова текстура по цветовете на скана, като златото на куполите е възстановено на ръка, а местата, закрити от дървета, са запълнени с гладка стена (`cut-cathedral.py` и `build-cathedral.py` в `tools/moto/`).

# Истински трасета

| Какво | Източник | Лиценз |
|---|---|---|
| Ос на трасетата | [TUMFTM/racetrack-database](https://github.com/TUMFTM/racetrack-database), по данни от OpenStreetMap | [LGPL-3.0](LICENSE-racetrack-database.txt); © OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright) |
| Географски координати (само за напасване) | [bacinger/f1-circuits](https://github.com/bacinger/f1-circuits), © Tomislav Bacinger | MIT |
| Релеф | [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/) (Mapzen/Tilezen; данни от SRTM, USGS 3DEP, EU-DEM и други) | по [списъка на източниците](https://github.com/tilezen/joerd/blob/master/docs/attribution.md) |
| Ос на A1 Motor Park (Самоков) | [OpenStreetMap](https://www.openstreetmap.org/way/1391803863) | © OpenStreetMap contributors, ODbL |
| Улици и сгради в центъра на Варна | [Overture Maps](https://overturemaps.org), издание 2026-12-16.0, главно по OpenStreetMap | [ODbL](https://docs.overturemaps.org/attribution/) |

Промени: осите са прередени през 5 м и центрирани, височините са изгладени и изместени. Прави го `tools/moto/build-tracks.py`, а за българските писти `tools/moto/build-bg.py`. Пътеките, светофарите, лентите, парковете и дърветата във Варна са от OpenStreetMap. Там улиците са разширени до 14 м, предните части на някои сгради са отрязани, а липсващите етажи и фасадите са измислени. Ширината (14 м), бордюрите, трибуните и пейзажът са измислени. Имената на местата са само за ориентир; играта не е свързана със собствениците на пистите.
