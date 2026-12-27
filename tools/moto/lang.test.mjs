// Има ли превод за всеки български текст в играта: node --test tools/moto/lang.test.mjs
import { test } from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync, readdirSync } from 'node:fs'; import { DICT } from '../../docs/moto/src/lang.js';
const R = new URL('../../docs/moto/', import.meta.url), CYR = /[А-Яа-я]/;
const strip = s => s.replace(/\/\*[^]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/;?\s+\/\/ .*$/gm, '');
for (const [l, D] of Object.entries(DICT)) test(`превод: ${l}`, () => {
  const miss = new Set();
  for (const f of readdirSync(new URL('src/', R)).filter(f => f !== 'lang.js')) for (const m of strip(readFileSync(new URL('src/' + f, R), 'utf8')).matchAll(/'([^'\n]*)'|`([^`\n]*)`/g)) { const parts = m[1] != null ? [m[1]] : [...[...m[2].matchAll(/'([^']*)'/g)].map(q => q[1]), m[2].replace(/'[^']*'/g, '')]; for (const s of parts) if (CYR.test(s) && !D[s.trim()] && s !== 'Играч ') miss.add(f + ': ' + s); }
  const html = readFileSync(new URL('index.html', R), 'utf8').replace(/<script[^]*?<\/script>/g, '').split('<body>')[1];
  for (const m of html.matchAll(/>([^<]+)</g)) { const s = m[1].trim(); if (CYR.test(s) && s !== 'БГ' && !D[s]) miss.add('index.html: ' + s); }
  assert.deepEqual([...miss], []); for (const [k, v] of Object.entries(D)) { assert.ok(!CYR.test(v), v); assert.deepEqual(k.match(/\{\d\}/g)?.sort(), v.match(/\{\d\}/g)?.sort(), k); }
});
