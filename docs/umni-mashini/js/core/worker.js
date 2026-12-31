// Тренира тежките модели извън страницата, за да не засича екранът.
const mods = { truck: () => import('../train/truck.js'), vision: () => import('../train/vision.js'), furnace: () => import('../train/furnace.js'), crane: () => import('../train/crane.js') };
let stop = false, busy = Promise.resolve();
const tick = () => new Promise(res => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); res(); }; c.port2.postMessage(0); });
onmessage = ({ data: m }) => {
  if (m.type === 'stop') { stop = true; return; }
  if (m.type === 'train') stop = false;
  busy = busy.then(async () => {
    try {
      const mod = await mods[m.task]();
      if (m.type === 'bench') postMessage({ id: m.id, ms: await mod.bench(m.params) });
      else {
        const t0 = performance.now();
        const res = await mod.train(m.params, {
          // Връща true, ако трябва да спре: потребителят е спрял или времето е свършило.
          async progress(frac, info) { postMessage({ id: m.id, frac, info, sec: (performance.now() - t0) / 1000 }); await tick(); return stop || performance.now() - t0 > m.budget; },
        });
        postMessage({ id: m.id, done: res, sec: (performance.now() - t0) / 1000, stopped: stop });
      }
    } catch (e) { postMessage({ id: m.id, error: String(e && e.message || e) }); }
  });
};
