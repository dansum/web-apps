// Downloads the OpenStreetMap data around a place (see js/places.js) and saves it where the place says,
// so that the pages load fast and do not depend on the Overpass servers.
// Uses the same queries as the pages (js/osm.js). Requests go through curl, so proxies work.
//   node tools/fetch-osm.mjs              (ул. „Сердика“ 20 → ul_serdika/data/osm.json)
//   node tools/fetch-osm.mjs varna142     (бл. 142, Варна → razhodka/data/osm.json)
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

globalThis.fetch = async (url, opts = {}) => {
  const out = execFileSync('curl', ['-s', '-m', '400', '-A', 'razhodka-snapshot/1.0', '-w', '\n%{http_code}', '--data-binary', opts.body || '', url], { maxBuffer: 1 << 29 }).toString();
  const i = out.lastIndexOf('\n'), status = parseInt(out.slice(i + 1), 10), body = out.slice(0, i);
  console.error('    HTTP', status, body.length, 'bytes');
  return { ok: status >= 200 && status < 300, status, json: async () => JSON.parse(body) };
};

const { PLACES, ROOT } = await import('../js/places.js');
const { geocode, fetchArea } = await import('../js/osm.js');
const place = PLACES[process.argv[2] || 'serdika'];
if (!place) { console.error('Unknown place. Known:', Object.keys(PLACES).join(', ')); process.exit(1); }
const log = (h) => console.error('  server:', h);
const retry = async (fn) => { for (let i = 0; ; i++) { try { return await fn(); } catch (e) { if (i >= 4) throw e; console.error('  failed (' + e.message + '), retrying…'); await new Promise((r) => setTimeout(r, 8000 * (i + 1))); } } };
console.error(`Looking up the start of "${place.id}"…`);
const center = await retry(() => geocode(log, place));
console.error('Found', center);
console.error(`Downloading ${place.loadRadius} m around it…`);
const data = await retry(() => fetchArea(center.lat, center.lon, log, place.loadRadius));
// the pages do not use the node lists of the ways, only their geometry
const elements = data.elements.map(({ nodes, ...e }) => e);
const out = fileURLToPath(new URL(place.data, ROOT));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ t: new Date().toISOString(), center, data: { version: data.version, generator: data.generator, osm3s: data.osm3s, elements } }));
console.error(`Saved ${elements.length} elements to ${place.data}`);
