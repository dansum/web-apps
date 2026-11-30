// Агент: снимка от камерите → езиков модел → действия → резултати. Един ход на извикване.
// Agent loop: camera images → language model → actions → results. One turn per call.
//
// Паметта на робота (езиковият модел не помни нищо между питанията, затова тя се праща всеки път):
//   goal     – целта, зададена от потребителя; ново съобщение не я трие, моделът решава дали е нова цел;
//   plan     – план до maxSteps стъпки, всяка с отметка „направено“;
//   progress – резюме на всичко направено досега (пише го моделът);
//   notes    – други бележки на модела;
//   log      – дневник на всички ходове (последните подробно).
import { parseReply } from './providers.js';
import { clamp } from '../util.js';

const LANG = { bg: 'Bulgarian', en: 'English', de: 'German' };
export const MAX_STEPS = 50;

export class Agent {
  constructor(app) { this.app = app; this.reset(); }
  reset() {
    this.goal = ''; this.plan = []; this.progress = ''; this.memory = ''; this.lastMessage = '';
    this.history = []; this.turnNo = 0; this.actionsDone = 0;
  }

  prompt(robot, message, lang, maxSteps) {
    const c = robot.ctrl, cams = robot.def.cameras;
    const goal = this.goal || message || 'Explore and describe what is around you.';
    const isNew = message && message !== goal;
    const plan = this.plan.length
      ? this.plan.map((p, i) => `${i + 1}. [${p.done ? 'x' : ' '}] ${p.step}`).join('\n')
      : '(no plan yet)';
    const recent = this.history.slice(-8).map(h =>
      `- turn ${h.turn}: saw: ${h.see || '-'} | ` + (h.results.length ? h.results.map(r => `${JSON.stringify(r.action)} → ${r.result}`).join('; ') : 'no actions')).join('\n');
    return [
      'You are the controller ("brain") of a robot inside a physics simulation that behaves like the real world (MuJoCo rigid-body physics: gravity, mass, friction, inertia, collisions). You know only your own body and sensors (below), what your camera images show right now, and your own memory (below). Nobody will tell you what objects exist or where they are: find them in the images.',
      '', 'YOUR BODY', c.selfDescription(),
      '', 'ACTIONS you can send (JSON objects, executed in order):', ...c.actionsSpec(),
      '', '=== YOUR MEMORY ===',
      `GOAL (set by your operator, remembered): "${goal}"`,
      isNew ? `OPERATOR'S LATEST MESSAGE: "${message}"\n(If it gives a new goal, replace the goal. If it says to continue or adds a detail, keep the goal.)` : '',
      `YOUR PLAN (max ${maxSteps} steps, [x] = done):\n${plan}`,
      `PROGRESS SO FAR (your own summary): ${this.progress || '(nothing yet)'}`,
      `YOUR NOTES: ${this.memory || '(none)'}`,
      `TURNS SO FAR: ${this.turnNo}, actions executed: ${this.actionsDone}.`,
      recent ? 'RECENT TURNS (oldest first):\n' + recent : '',
      '=== NOW ===',
      `TURN ${this.turnNo + 1}.`,
      'SENSORS: ' + JSON.stringify(c.proprio()),
      'IMAGES: ' + cams.map((k, i) => `image ${i + 1} = ${k.label.en.toLowerCase()} (640×480)`).join(', ') + '.',
      '', `You may plan up to ${maxSteps} steps ahead and send up to ${maxSteps} actions this turn. They run one after another without new images, and stop early on a surprise (bumper hit, blocked, out of reach). Send many actions only when you are confident from the images; otherwise send a few, then look again. Real physics: pushing fast topples things, light objects slide, a grasp off-centre can slip.`,
      'Reply with ONLY one JSON object, no other text:',
      `{"see":"what matters in the images (1–2 sentences)","think":"your reasoning (1–3 sentences)","goal":"the current goal","plan":[{"step":"short step","done":false}, ... up to ${maxSteps}],"actions":[up to ${maxSteps} actions],"progress":"summary of everything done so far, including this turn's actions (max 800 characters)","memory":"other notes for yourself (max 400 characters)","done":false}`,
      `Set "done": true and "actions": [] only when the goal is reached or impossible. Write "see", "think", "plan" steps, "progress" and "memory" in ${LANG[lang] || 'English'}; keep "goal" in the operator's words.`
    ].filter(x => x !== '').join('\n');
  }

  async turn(provider, message, { signal, onStatus, lang, tier, maxSteps = 5 }) {
    const app = this.app, robot = app.active;
    maxSteps = clamp(Math.round(+maxSteps || 5), 1, MAX_STEPS);
    message = String(message || '').trim();
    if (!this.goal && message) this.goal = message;
    onStatus('look');
    const images = await app.capture(robot);
    const prompt = this.prompt(robot, message, lang, maxSteps);
    onStatus('think');
    app.thinking = true;
    let text;
    try { text = await provider.ask(prompt, images, signal, { tier }); }
    finally { app.thinking = false; }
    const r = parseReply(text);
    if (!r) { const e = new Error('no JSON in reply'); e.code = 'bad_reply'; e.partial = text; throw e; }
    // памет: целта и планът се пазят, докато моделът не ги смени
    if (typeof r.goal === 'string' && r.goal.trim()) this.goal = r.goal.trim().slice(0, 500);
    if (Array.isArray(r.plan)) this.plan = r.plan.slice(0, maxSteps).map(p => typeof p === 'string' ? { step: p, done: false } : { step: String(p && p.step || '').slice(0, 200), done: !!(p && p.done) }).filter(p => p.step);
    this.lastMessage = message;
    onStatus('act', r);
    const results = [];
    const actions = Array.isArray(r.actions) ? r.actions.slice(0, maxSteps) : [];
    for (const a of actions) {
      if (signal && signal.aborted) break;
      if (!a || typeof a !== 'object') continue;
      const abort = () => robot.ctrl.cancel('operator pressed stop');
      signal && signal.addEventListener('abort', abort, { once: true });
      const result = await robot.ctrl.run(a);
      signal && signal.removeEventListener('abort', abort);
      results.push({ action: a, result });
      this.actionsDone++;
      onStatus('act', r, results);
      if (/^(bumper hit|blocked|cannot|timeout)/.test(result)) break;   // спри плана при изненада
    }
    this.turnNo++;
    this.history.push({ turn: this.turnNo, see: String(r.see || '').slice(0, 300), results, skipped: actions.length - results.length });
    if (this.history.length > 40) this.history.shift();
    this.progress = String(r.progress || this.progress || '').slice(0, 1200);
    this.memory = String(r.memory || '').slice(0, 600);
    return { reply: r, results, images, done: !!r.done, planned: actions.length };
  }

  // Снимка на паметта за менюто и за панела на агента (full – с целия дневник, за износ)
  snapshot(full = false) {
    return { goal: this.goal, lastMessage: this.lastMessage, plan: this.plan.map(p => ({ ...p })), progress: this.progress, notes: this.memory, turns: this.turnNo, actions: this.actionsDone, history: full ? this.history.slice() : this.history.slice(-8) };
  }
  // Връща паметта от изнесен файл. Проверява всяко поле – файлът идва отвън.
  restore(m) {
    if (!m || typeof m !== 'object') throw new Error('bad memory');
    const str = (v, n) => typeof v === 'string' ? v.slice(0, n) : '';
    this.goal = str(m.goal, 500);
    this.lastMessage = str(m.lastMessage, 500);
    this.plan = (Array.isArray(m.plan) ? m.plan : []).slice(0, MAX_STEPS).map(p => ({ step: str(p && p.step, 200), done: !!(p && p.done) })).filter(p => p.step);
    this.progress = str(m.progress, 1200);
    this.memory = str(m.notes, 600);
    this.turnNo = Math.max(0, Math.floor(+m.turns || 0));
    this.actionsDone = Math.max(0, Math.floor(+m.actions || 0));
    this.history = (Array.isArray(m.history) ? m.history : []).slice(-40).map(h => ({
      turn: Math.floor(+h.turn || 0), see: str(h && h.see, 300),
      results: (Array.isArray(h && h.results) ? h.results : []).slice(0, MAX_STEPS).map(r => ({ action: r && typeof r.action === 'object' ? r.action : {}, result: str(r && r.result, 300) }))
    }));
  }
}
