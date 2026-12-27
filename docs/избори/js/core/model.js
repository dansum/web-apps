/* Модел на вота. Единицата е „точка“: при дял p една точка променя дела с около p(1-p)·10 процентни пункта.
   S.att[r][g][p] е натрупаното от кампанията и бавно се топи. */
(function () {
'use strict';
var R = G.RULES, M = G.Model = {};

/* Най-важната тема за всяка група. Ако програмата е размита точно по нея, групата не се впечатлява от останалото (игри с S.soft от 3 нагоре) */
var KEY = {}; for (var kg in G.IDEALS) { var kb = 0; G.IDEALS[kg].forEach(function (x, i) { var a = G.IDEALS[kg][kb]; if (Math.abs(x[0]) * x[1] > Math.abs(a[0]) * a[1]) kb = i; }); KEY[kg] = { i: G.ISSUE_IDS[kb], v: G.IDEALS[kg][kb][0] }; }
M.KEY = KEY; M.KEY_K = .2;
/* 0 = казваш точно каквото групата чака, 1 = нищо по темата или обратното */
M.keyMiss = function (g, st) { var k = KEY[g]; return Math.max(0, Math.min(1, 1 - st * (k.v > 0 ? 1 : -1) / Math.abs(k.v))); };
M.issueMatch = function (S, p, g) {
  var ideals = G.IDEALS[g], t = 0, w = 0;
  for (var i = 0; i < ideals.length; i++) {
    var k = ideals[i][1] * S.salience[G.ISSUE_IDS[i]];
    var st = p.issues[G.ISSUE_IDS[i]], vague = Math.abs(ideals[i][0]) >= .5 ? .35 * Math.max(0, 1 - Math.abs(st)) : 0; /* размита позиция не носи вот */
    t += k * (1 - Math.abs(ideals[i][0] - st) / 2 - vague); w += k;
  }
  return t / w - (S.soft > 2 ? M.KEY_K * M.keyMiss(g, p.issues[KEY[g].i]) : 0); /* около -1..1 */
};
/* Обща полезност без района: за всяка партия и група */
/* Точки от структурите на партията в района */
M.orgPts = function (p, rid) { return (p.org[rid] || 0) * (p.id === 'me' ? R.ORG : R.ORG_RIVAL); };
/* Районно предимство на съперник. Над 2 точки всяка следваща тежи наполовина: крепостта е крепост, но и там се гласува за други.
   Важи за игри с S.soft; по-старите записи пазят старата сметка. */
/* При S.soft от 2 нагоре и играчът има насищане: над 3 точки в един район всяка следваща тежи наполовина */
function local(S, p, rid, a, mean) { var x = (p.reg[rid] || 0) + M.orgPts(p, rid); if (p.id === 'me' && S.soft > 1) { x += a - mean; return mean + (x > 3 ? 3 + (x - 3) * .5 : x); } if (!S.soft || p.id === 'me' || p.id === 'oth') return x + a; x += a - mean; return mean + (x > 2 ? 2 + (x - 2) * .5 : x); }
function means(S) { var o = {}, W = 0; G.GROUPS.forEach(function (g) { o[g.id] = {}; S.order.forEach(function (p) { o[g.id][p] = 0; }); }); G.REGIONS.forEach(function (r) { W += r.voters; G.GROUPS.forEach(function (g) { var c = S.att[r.id][g.id]; for (var p in c) o[g.id][p] += c[p] * r.voters; }); }); for (var g in o) for (var p in o[g]) o[g][p] /= W; return o; }
function core(S) {
  var o = {};
  S.order.forEach(function (pid) {
    var p = S.parties[pid], row = o[pid] = {};
    G.GROUPS.forEach(function (g) {
      row[g.id] = p.base + (p.aff[g.id] || 0) + R.ISSUE_K * p.issueWeight * M.issueMatch(S, p, g.id) +
        (p.trust - 50) * .09 + (p.unity - 60) * .03 + p.momentum;
    });
  });
  return o;
}
/* Пълен резултат. Връща { votes:{pid}, share:{pid:%}, reg:{rid:{votes,share,total,turnout}}, grp:{gid:{pid:%}}, turnout:% , total } */
M.compute = function (S) {
  var c = core(S), mean = S.soft ? means(S) : null, out = { votes: {}, share: {}, reg: {}, grp: {}, total: 0 }, elig = 0, gTot = {};
  S.order.forEach(function (p) { out.votes[p] = 0; });
  G.GROUPS.forEach(function (g) { out.grp[g.id] = {}; gTot[g.id] = 0; S.order.forEach(function (p) { out.grp[g.id][p] = 0; }); });
  G.REGIONS.forEach(function (r) {
    var rv = {}, tot = 0, att = S.att[r.id];
    S.order.forEach(function (p) { rv[p] = 0; });
    G.GROUPS.forEach(function (g) {
      var n = r.voters * r.mix[g.id]; if (n < 1) return;
      var u = [], s = 0;
      S.order.forEach(function (pid, i) {
        var p = S.parties[pid];
        var hot = .6 * (1 - Math.abs((G.IDEALS[g.id][G.ISSUE_IDS.indexOf(r.hot)][0]) - p.issues[r.hot]) / 2);
        u[i] = Math.exp((c[pid][g.id] + local(S, p, r.id, att[g.id][pid] || 0, mean ? mean[g.id][pid] || 0 : 0) + hot) / R.T); s += u[i];
      });
      var turn = G.clamp(g.turn * r.tk * S.turnoutMood + (S.mob[g.id] || 0) / 100, .04, .9);
      S.order.forEach(function (pid, i) {
        var p = S.parties[pid];
        var v = n * turn * (u[i] / s) * (.82 + .36 * p.ent / 100) * (1 + ((S.gotv[r.id] || {})[pid] || 0) / 100);
        rv[pid] += v; out.grp[g.id][pid] += v; gTot[g.id] += v;
      });
    });
    S.order.forEach(function (p) { tot += rv[p]; });
    var sh = {}; S.order.forEach(function (p) { sh[p] = 100 * rv[p] / tot; out.votes[p] += rv[p]; });
    out.reg[r.id] = { votes: rv, share: sh, total: tot, turnout: 100 * tot / r.voters };
    out.total += tot; if (r.id !== 32) { elig += r.voters; }
  });
  S.order.forEach(function (p) { out.share[p] = 100 * out.votes[p] / out.total; });
  G.GROUPS.forEach(function (g) { S.order.forEach(function (p) { out.grp[g.id][p] = 100 * out.grp[g.id][p] / (gTot[g.id] || 1); }); });
  out.turnout = 100 * (out.total - out.reg[32].total) / elig;
  return out;
};
/* Истинският дял на партия. Играчът НЕ го вижда: UI показва проучвания (S.polls). */
M.national = function (S, pid) { return M.compute(S).share[pid || 'me']; };

/* Най-големи остатъци (Хеър-Ниймайер). votes:{k:v} → {k:места} */
M.hare = function (votes, seats) {
  var ks = Object.keys(votes), t = 0, out = {}, left = seats;
  ks.forEach(function (k) { t += votes[k]; });
  if (!t) { ks.forEach(function (k) { out[k] = 0; }); return out; }
  var rem = ks.map(function (k) { var q = votes[k] * seats / t; out[k] = Math.floor(q); left -= out[k]; return [k, q - out[k]]; });
  rem.sort(function (a, b) { return b[1] - a[1] || votes[b[0]] - votes[a[0]]; });
  for (var i = 0; i < left; i++) out[rem[i][0]]++;
  return out;
};
/* Мандати: праг 4%, национално разпределение, после по райони с изравняване към националното.
   res = резултат от compute (или реален резултат от изборната нощ със същата форма). */
M.seats = function (res) {
  var ids = Object.keys(res.votes).filter(function (p) { return p !== 'oth' && res.share[p] >= R.THRESHOLD; });
  var nv = {}; ids.forEach(function (p) { nv[p] = res.votes[p]; });
  var nat = M.hare(nv, R.SEATS), reg = {}, sum = {}, frac = {};
  ids.forEach(function (p) { sum[p] = 0; });
  G.REGIONS.forEach(function (r) {
    if (!r.seats) return;
    var v = {}, t = 0; ids.forEach(function (p) { v[p] = res.reg[r.id].votes[p]; t += v[p]; });
    reg[r.id] = M.hare(v, r.seats); frac[r.id] = {};
    ids.forEach(function (p) { frac[r.id][p] = v[p] * r.seats / t - reg[r.id][p]; sum[p] += reg[r.id][p]; });
  });
  for (var guard = 0; guard < 240; guard++) {
    var over = ids.filter(function (p) { return sum[p] > nat[p]; }), under = ids.filter(function (p) { return sum[p] < nat[p]; });
    if (!over.length || !under.length) break;
    var best = null;
    G.REGIONS.forEach(function (r) {
      if (!r.seats) return;
      over.forEach(function (o) { if (reg[r.id][o] < 1) return; under.forEach(function (n) {
        var cost = frac[r.id][o] - frac[r.id][n]; if (!best || cost < best.c) best = { c: cost, r: r.id, o: o, n: n };
      }); });
    });
    if (!best) break;
    reg[best.r][best.o]--; frac[best.r][best.o]++; sum[best.o]--; reg[best.r][best.n]++; frac[best.r][best.n]--; sum[best.n]++;
  }
  return { nat: nat, reg: reg, passed: ids };
};
/* Натрупване на симпатия. eff: {група: точки}. opt: {regions:[id]|null, party, cap}. Плюсът се топи при високо натрупване. */
M.shift = function (S, pid, eff, opt) {
  opt = opt || {};
  var regs = opt.regions && opt.regions.length ? opt.regions : G.REGIONS.map(function (r) { return r.id; });
  regs.forEach(function (rid) {
    for (var g in eff) {
      var cell = S.att[rid] && S.att[rid][g]; if (!cell) continue;
      var cur = cell[pid] || 0, d = eff[g];
      if (d > 0) d *= G.clamp(1.15 - Math.max(cur, 0) / 22, .12, 1);
      cell[pid] = Math.round(G.clamp(cur + d, -20, 24) * 100) / 100;
    }
  });
};
/* Задържа националния дял на партия на дадена стойност (само p.base) */
M.hold = function (S, pid, share) { for (var i = 0; i < 25; i++) { var x = M.national(S, pid); if (Math.abs(x - share) < .005) break; S.parties[pid].base += 8 * Math.log(share / Math.max(x, .01)); } };
/* Нагласява p.base така, че националните дялове да са targets ({pid:%}). Ползва се само при начало. */
M.calibrate = function (S, targets) {
  for (var it = 0; it < 60; it++) {
    var sh = M.compute(S).share;
    S.order.forEach(function (p) { S.parties[p].base += 8 * Math.log(targets[p] / Math.max(sh[p], .01)); });
  }
  var b = S.parties[S.order[1]].base; S.order.forEach(function (p) { S.parties[p].base -= b; });
};
})();
