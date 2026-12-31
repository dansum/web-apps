// Еволюция на теглата (cross-entropy method): опитай много варианти, запази най-добрите, повтори около тях.
import { rng } from '../core/util.js';
export async function evolve({ dim, pop, gens, sigma, seed, evalFn, h, every = 1, extra }) {
  const R = rng(seed), mu = new Float32Array(dim), sg = new Float32Array(dim).fill(sigma), nE = Math.max(3, Math.round(pop * .2));
  for (let i = 0; i < dim; i++) mu[i] = R.gauss(0, .15);
  let best = null, bestF = -Infinity, gen = 0; const hist = [];
  for (; gen < gens; gen++) {
    const P = [];
    for (let n = 0; n < pop; n++) { const w = new Float32Array(dim); for (let i = 0; i < dim; i++) w[i] = n === 0 ? mu[i] : n === 1 && best ? best[i] : mu[i] + sg[i] * R.gauss(); P.push({ w, f: evalFn(w, gen) }); }
    P.sort((a, b) => b.f - a.f); const E = P.slice(0, nE), nz = sigma * .5 * Math.max(0, 1 - gen / (gens * .7));
    for (let i = 0; i < dim; i++) { let m = 0, v = 0; for (const e of E) m += e.w[i]; m /= nE; for (const e of E) v += (e.w[i] - m) ** 2; mu[i] = m; sg[i] = Math.sqrt(v / nE) + nz * .35 + .01; }
    if (P[0].f > bestF) { bestF = P[0].f; best = P[0].w.slice(); }
    const avg = P.reduce((s, p) => s + p.f, 0) / pop; hist.push([P[0].f, avg]);
    if (gen % every === 0 || gen === gens - 1) if (await h.progress((gen + 1) / gens, { y: [P[0].f, avg], w: best, gen: gen + 1, ...(extra ? extra(best) : {}) })) { gen++; break; }
  }
  return { w: best, f: bestF, gens: gen, hist };
}
