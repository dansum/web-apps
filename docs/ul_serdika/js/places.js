// The places you can walk around. A page picks one with <html data-place="…"> (default: serdika).
// Everything that differs between the places is here: data, radius, the pages of the three styles,
// how to find the start address in OpenStreetMap, the hills on the horizon and the texts.

// the site root (docs/), worked out from where this file lives: docs/ul_serdika/js/places.js
export const ROOT = new URL('../../', import.meta.url).href;

const SERDIKA = {
  id: 'serdika', key: 'serdika20',
  lat: 42.70, lon: 23.32,                 // for the sun
  data: 'ul_serdika/data/osm.json',
  pages: { real: 'ul_serdika/', vangogh: 'ul_serdika_vangogh/', maistora: 'ul_serdika_maistora/' },
  loadRadius: 300, walkRadius: 200,
  subdivide: 2.5,                         // painted styles: walls are split every 2.5 m so they can bend
  tile: 0,                                // small area: no tiles needed
  carDensity: 1,
  // finding the start: a house number on a street, inside a box (south, west, north, east)
  geocode: { bbox: '42.680,23.295,42.715,23.350', street: 'Сердика', number: '20' },
  fallback: { lat: 42.69991, lon: 23.32464 },
  street: 'Сердика',
  // Vitosha to the south, Lyulin to the south-west, Lozen to the south-east, Stara Planina to the north
  hills: [
    { from: 150, to: 238, dist: 15000, peak: 1740, shape: 'vitosha' },
    { from: 236, to: 285, dist: 12000, peak: 700, shape: 'round' },
    { from: 110, to: 152, dist: 17000, peak: 650, shape: 'soft' },
    { from: 290, to: 420, dist: 30000, peak: 1400, shape: 'range' },
  ],
  text: {
    bg: {
      title: 'ул. „Сердика“ 20', near: 'ул. „Сердика“ №20', radius: '200 метра', city: 'София', where: 'София, център',
      here: 'пред №20', from: (d) => `на ${d} м от №20`, target: 'Това е №20', home: 'Към №20', keyH: 'обратно пред №20', toHome: 'към №20',
      edge: 'Тук свършва зоната от 200 метра.',
      source: { address: 'Адресът е намерен в OpenStreetMap.', street: 'Номер 20 липсва в OpenStreetMap, затова тръгваш от средата на ул. „Сердика“.', fallback: 'Адресът не беше намерен; тръгваш от ул. „Сердика“.' },
    },
    en: {
      title: '20 Serdika Street', near: '20 Serdika Street', radius: '200 metres', city: 'Sofia', where: 'Sofia city centre',
      here: 'in front of No. 20', from: (d) => `${d} m from No. 20`, target: 'This is No. 20', home: 'To No. 20', keyH: 'back to No. 20', toHome: 'back to No. 20',
      edge: 'This is the edge of the 200 m area.',
      source: { address: 'The address was found in OpenStreetMap.', street: 'No. 20 is not in OpenStreetMap, so you start in the middle of Serdika Street.', fallback: 'The address was not found; you start on Serdika Street.' },
    },
  },
};

const VARNA142 = {
  id: 'varna142', key: 'varna142',
  lat: 43.229, lon: 27.888,
  data: 'razhodka/data/osm.json',
  pages: { real: 'razhodka/', vangogh: 'razhodka/vangogh/', maistora: 'razhodka/maistora/' },
  loadRadius: 1100, walkRadius: 1000,
  subdivide: 4,
  tile: 300,                              // big area: geometry in 300 m tiles, far tiles are hidden
  carDensity: 0.45,
  look: 'panel',                          // a district of prefab blocks: grey panels, flat roofs, heights from the footprint
  // in OSM the two sections of the block carry the house number "бл. 142"
  geocode: { bbox: '43.215,27.855,43.245,27.905', number: 'бл. 142' },
  fallback: { lat: 43.22891, lon: 27.88844 },
  street: '',
  // the Franga plateau to the north, the Avren plateau beyond Lake Varna to the south
  hills: [
    { from: 300, to: 420, dist: 6000, peak: 300, shape: 'range' },
    { from: 120, to: 215, dist: 9000, peak: 280, shape: 'soft' },
    { from: 215, to: 260, dist: 12000, peak: 200, shape: 'round' },
  ],
  text: {
    bg: {
      title: 'бл. 142, ж.к. „Младост“', near: 'блок 142 в ж.к. „Младост“, Варна', radius: '1 километър', city: 'Варна', where: 'Варна, ж.к. „Младост“',
      here: 'пред бл. 142', from: (d) => `на ${d} м от бл. 142`, target: 'Това е бл. 142', home: 'Към бл. 142', keyH: 'обратно пред бл. 142', toHome: 'към бл. 142',
      edge: 'Тук свършва зоната от 1 километър.',
      source: { address: 'Блокът е намерен в OpenStreetMap.', street: 'Блокът не е намерен; тръгваш от ж.к. „Младост“.', fallback: 'Блокът не е намерен; тръгваш от ж.к. „Младост“.' },
    },
    en: {
      title: 'Block 142, Mladost', near: 'Block 142 in the Mladost district of Varna', radius: '1 kilometre', city: 'Varna', where: 'Varna, Mladost',
      here: 'in front of Block 142', from: (d) => `${d} m from Block 142`, target: 'This is Block 142', home: 'To Block 142', keyH: 'back to Block 142', toHome: 'back to Block 142',
      edge: 'This is the edge of the 1 km area.',
      source: { address: 'The block was found in OpenStreetMap.', street: 'The block was not found; you start in Mladost.', fallback: 'The block was not found; you start in Mladost.' },
    },
  },
};

export const PLACES = { serdika: SERDIKA, varna142: VARNA142 };
const chosen = typeof document !== 'undefined' ? document.documentElement.dataset.place : undefined;
export const PLACE = PLACES[chosen] || SERDIKA;
export const placeUrl = (path, place = PLACE) => new URL(path, ROOT).href;
