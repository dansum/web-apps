// Панел „Тренирай“: параметри, очаквано време според този компютър, напредък, спиране.
import { L } from './i18n.js';
import { C } from './colors.js';
import { r } from './util.js';
const BUDGET = 60;
export function trainer(ctx, ui, { task, params, controls = [], chart, onProgress, onDone }) {
  const w = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
  ctx.onDispose(() => w.terminate());
  let id = 0, benchId = 0, trainId = 0, est = null, running = false, tm = 0;
  const g = ui.group();
  const eta = g.text(L('Измервам колко бърз е твоят компютър…', 'Measuring how fast your computer is…'), 'eta');
  const row = g.row();
  const go = row.button(L('▶ Тренирай', '▶ Train'), start, 'primary'), st = row.button(L('Спри', 'Stop'), () => w.postMessage({ type: 'stop' }), 'warn');
  go.disabled = true; st.hidden = true;
  const bar = g.bar(); bar.el.hidden = true;
  const ch = chart ? g.chart(chart) : null;
  const lock = b => { controls.forEach(c => c.disable(b)); };
  function changed() { // нов замер след всяка промяна
    clearTimeout(tm); if (running) return; go.disabled = true;
    tm = setTimeout(() => { benchId = ++id; w.postMessage({ type: 'bench', id: benchId, task, params: params() }); }, 180);
  }
  function start() {
    running = true; ctx.busy = true; go.disabled = true; st.hidden = false; bar.el.hidden = false; bar.set(0); lock(true); if (ch) ch.series.forEach(s => { s.data.length = 0; });
    trainId = ++id; w.postMessage({ type: 'train', id: trainId, task, params: params(), budget: (BUDGET - 1.5) * 1000 });
    eta.set(L('Тренирам…', 'Training…'));
  }
  const fail = e => { running = false; ctx.busy = false; lock(false); st.hidden = true; go.disabled = false; eta.set(L('Тренирането спря с грешка. Опитай пак. ' + e, 'Training stopped with an error. Try again. ' + e)); };
  w.onerror = e => fail(e.message || '');
  w.onmessage = ({ data: m }) => {
    if (m.error) return fail(m.error);
    if (m.id === benchId && m.ms !== undefined) {
      est = Math.max(0.3, m.ms / 1000); const long = est > BUDGET, s = est < 10 ? r(est, 1) : r(est);
      eta.el.classList.toggle('long', long); go.disabled = long;
      eta.set(long ? L(`Очаквано време: <b>${s} s</b>. Това е над границата от 60 s. Намали нещо.`, `Expected time: <b>${s} s</b>. That is over the 60 s limit. Reduce something.`)
        : L(`Очаквано време на този компютър: <b>около ${s} s</b>`, `Expected time on this computer: <b>about ${s} s</b>`));
    } else if (m.id === trainId && m.frac !== undefined) {
      bar.set(m.frac); const left = m.frac > 0.03 ? m.sec * (1 - m.frac) / m.frac : est;
      eta.set(L(`Тренирам… ${r(m.sec)} s минаха, остават около <b>${r(Math.min(left, BUDGET - m.sec))} s</b>`, `Training… ${r(m.sec)} s gone, about <b>${r(Math.min(left, BUDGET - m.sec))} s</b> left`));
      if (ch && m.info && m.info.y) { m.info.y.forEach((v, i) => ch.series[i].data.push(v)); ch.draw(); }
      onProgress && onProgress(m.info, m.frac);
    } else if (m.id === trainId && m.done) {
      running = false; ctx.busy = false; lock(false); st.hidden = true; bar.set(1); go.disabled = false; go.label(L('↻ Тренирай отново', '↻ Train again'));
      eta.set(m.stopped ? L(`Спря след <b>${r(m.sec, 1)} s</b>. Пазя най-доброто дотук.`, `Stopped after <b>${r(m.sec, 1)} s</b>. Keeping the best so far.`)
        : L(`Готово за <b>${r(m.sec, 1)} s</b> (очаквах ${r(est, 1)} s).`, `Done in <b>${r(m.sec, 1)} s</b> (expected ${r(est, 1)} s).`));
      onDone(m.done, m.sec);
    }
  };
  changed();
  return { changed, get running() { return running; }, eta, go, chart: ch, color: C };
}
