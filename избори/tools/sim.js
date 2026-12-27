/* node tools/sim.js [игри=20] [трудност=normal] [стратегия=smart|random|idle] [седмици=10] — ботове за баланс и за грешки */
const G = require('./load')();
const [N = 20, diff = 'normal', strat = 'smart', weeks = 10] = process.argv.slice(2);
const skill = { smart: 1, mid: .5, random: 0, idle: 0 }[strat];
function targets(S, a) { return a.target === 'region' ? G.REGIONS.map(r => r.id) : a.target === 'group' ? G.GROUPS.map(g => g.id) : a.target === 'issue' ? G.ISSUE_IDS : a.target === 'rival' ? G.RIVALS.map(r => r.id) : a.target === 'area' ? [G.Learn.weakest(S)] : [undefined]; }
function options(S) { const o = []; for (const a of G.Actions.list) { if (a.show && !a.show(S)) continue; for (const t of targets(S, a)) if (G.Actions.can(S, a, t) === true && !(a.cat === 'buy' && (process.env.NOBUY || skill && S.money - G.Actions.cost(S, a, t).money < 55000))) o.push([a, t]); } return o; }   /* умелият бот купува материали само с излишни пари; NOBUY=1 ги изключва */
function play(seed) {
  const S = G.Engine.newGame({ seed: seed * 7919, difficulty: diff, weeks: +weeks, sim: process.env.SIM || 'game', heat: process.env.HEAT || 'mild', issues: skill ? { edu: 1, justice: 1, digital: 1, health: 1 } : {} });
  const rnd = () => G.rnd(S); let guard = 0;
  const flush = () => { while (S.queue.length && guard++ < 5000) { const it = S.queue[0], sc = G.scenes[it.type]; if (!sc || !sc.auto) throw Error('няма auto за сцена ' + it.type); sc.auto(S, it, skill); if (S.queue[0] === it) G.Engine.done(S); } };
  while (S.phase === 'campaign' && guard++ < 5000) {
    flush();
    for (let k = +process.env.STUDY || 0; k > 0 && S.week <= 4; k--) { const w = G.Actions.get('study'), t = G.Learn.weakest(S); if (G.Actions.can(S, w, t) === true) G.Actions.run(S, 'study', t); }   /* STUDY=n: толкова учения на седмица до седмица 8 */
    if (strat !== 'idle') for (let i = 0; i < 12 && S.phase === 'campaign'; i++) {
      let o = options(S); if (!o.length) break; let ch;
      if (skill && rnd() < skill) {
        if (S.energy < 30 && o.some(x => x[0].id === 'rest')) ch = o.find(x => x[0].id === 'rest');
        else if (S.money < 15000 && o.some(x => x[0].id === 'fund')) ch = o.find(x => x[0].id === 'fund');
        else { const smp = G.shuffle(S, o).slice(0, 12); let best = -1e9; const b0 = G.Model.national(S);
          for (const x of smp) { const C = G.clone(S); G.Actions.run(C, x[0].id, x[1]); const c = G.Actions.cost(S, x[0], x[1]); const s = (G.Model.national(C) - b0 + (C.money - S.money) / 4e5 + (C.xp - S.xp) / 400) / Math.max(1, c.ap) + (x[0].id === 'org' ? .06 : 0); if (s > best) { best = s; ch = x; } } }
      } else ch = G.pick(S, o);
      const r = G.Actions.run(S, ch[0].id, ch[1]); if (r.error) throw Error(r.error); flush();
      if (S.ap <= (S.week <= 3 ? 1 : 0)) break;   /* до седмица 3 пази време за знаково обещание */
    }
    if (G.bot && strat !== 'idle') G.bot.forEach(f => f(S, skill));   /* модулите могат да добавят свое поведение за бота */
    flush(); const r = G.Engine.endWeek(S); if (r !== true) throw Error(r);
  }
  const share = G.Model.compute(S).share, order = Object.entries(share).filter(e => e[0] !== 'oth').sort((a, b) => b[1] - a[1]);
  const camp = { share: share.me, rank: order.findIndex(e => e[0] === 'me') + 1, first: order[0][1], share_all: share };
  const path = [S.phase];
  while (G.phases[S.phase] && G.phases[S.phase].auto && S.phase !== 'over' && guard++ < 5000) { const p = S.phase; G.phases[p].auto(S, skill); if (S.phase === p) throw Error('фаза ' + p + ' не продължава'); path.push(S.phase); if (S.cycle > 1) break; }
  return { ...camp, path, money: S.money, spent: S.spent, trust: S.parties.me.trust, S };
}
if (require.main === module) (async () => {
  /* игрите вървят паралелно в отделни процеси */
  const cp = require('child_process'), os = require('os'), from = +process.env.SIM_FROM || 0;
  if (from) { for (let i = from; i <= +N; i += +process.env.SIM_STEP) { let o; try { o = play(i); delete o.S; } catch (e) { o = { err: 'seed ' + i + ' ' + e.stack.split('\n').slice(0, 5).join('\n') }; } console.log('@' + JSON.stringify(o)); } return; }
  const t0 = Date.now(), J = Math.min(+N, Math.max(1, +process.env.JOBS || os.cpus().length)), rs = []; let err = 0;
  const outs = await Promise.all(Array.from({ length: J }, (_, k) => new Promise(ok => cp.execFile(process.execPath, [__filename, N, diff, strat, weeks], { env: { ...process.env, SIM_FROM: k + 1, SIM_STEP: J }, maxBuffer: 1e8 }, (e, so, se) => { if (se) console.error(se); ok(so); }))));
  outs.join('').split('\n').filter(l => l[0] === '@').forEach(l => { const o = JSON.parse(l.slice(1)); if (o.err) { if (err++ < 3) console.error('ГРЕШКА', o.err); } else rs.push(o); });
  const avg = f => rs.reduce((a, r) => a + f(r), 0) / rs.length, f1 = x => x.toFixed(1);
  console.log(`${strat}/${diff}/${weeks} седм.: игри ${rs.length}, грешки ${err}, ${Date.now() - t0} ms`);
  if (rs.length) { console.log(`дял ср. ${f1(avg(r => r.share))}% (мин ${f1(Math.min(...rs.map(r => r.share)))}, макс ${f1(Math.max(...rs.map(r => r.share)))}), първи ${f1(100 * avg(r => +(r.rank === 1)))}%, под прага ${f1(100 * avg(r => +(r.share < 4)))}%, пари ${Math.round(avg(r => r.money))}, изхарчени ${Math.round(avg(r => r.spent))}, доверие ${f1(avg(r => r.trust))}`);
    console.log('всички:', Object.keys(rs[0].share_all).map(k => k + ' ' + f1(avg(r => r.share_all[k]))).join(' | ')); const c = {}; rs.forEach(r => { const k = r.path.join('→'); c[k] = (c[k] || 0) + 1; }); console.log('край:', c); }
})();
module.exports = play;
