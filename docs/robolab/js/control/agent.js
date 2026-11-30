// Агент: снимка от камерите → езиков модел → действия → резултати. Един ход на натискане.
// Agent loop: camera images → language model → actions → results. One turn per call.
import { parseReply } from './providers.js';

const LANG = { bg: 'Bulgarian', en: 'English', de: 'German' };

export class Agent {
  constructor(app) { this.app = app; this.reset(); }
  reset() { this.history = []; this.memory = ''; this.turnNo = 0; }

  prompt(robot, goal, lang) {
    const c = robot.ctrl, cams = robot.def.cameras;
    const hist = this.history.slice(-6).map(h =>
      `- turn ${h.turn}: you saw: ${h.see || '-'} | ` + (h.results.length ? h.results.map(r => `${JSON.stringify(r.action)} → ${r.result}`).join('; ') : 'no actions')).join('\n');
    return [
      'You are the controller ("brain") of a robot inside a physics simulation that behaves like the real world (MuJoCo rigid-body physics: gravity, mass, friction, inertia, collisions). You have never seen this place. You know only your own body and sensors (below) and what your camera images show right now. Nobody will tell you what objects exist or where they are: find them in the images.',
      '', 'YOUR BODY', c.selfDescription(),
      '', 'ACTIONS you can send (JSON objects, executed in order):', ...c.actionsSpec(),
      '', `GOAL from your operator: "${goal || 'Explore and describe what is around you.'}"`,
      '', `TURN ${this.turnNo + 1}.`,
      this.memory ? `Your notes from your previous turn: "${this.memory}"` : 'This is your first turn.',
      hist ? 'Recent turns (oldest first):\n' + hist : '',
      'SENSORS NOW: ' + JSON.stringify(c.proprio()),
      'IMAGES: ' + cams.map((k, i) => `image ${i + 1} = ${k.label.en.toLowerCase()} (640×480)`).join(', ') + '.',
      '', 'Work in small, safe steps; after this turn you will get new images. Real physics: pushing fast topples things, light objects slide, a grasp off-centre can slip. When unsure where something is, turn or move to look first.',
      'Reply with ONLY one JSON object, no other text:',
      '{"see":"what matters in the images (1–2 sentences)","think":"your plan (1–2 sentences)","actions":[1 to 4 actions],"memory":"notes for your next turn (max 400 characters)","done":false}',
      `Set "done": true and "actions": [] only when the goal is reached or impossible. Write "see", "think" and "memory" in ${LANG[lang] || 'English'}.`
    ].filter(x => x !== '').join('\n');
  }

  async turn(provider, goal, { signal, onStatus, lang, tier }) {
    const app = this.app, robot = app.active;
    onStatus('look');
    const images = await app.capture(robot);
    const prompt = this.prompt(robot, goal, lang);
    onStatus('think');
    app.thinking = true;
    let text;
    try { text = await provider.ask(prompt, images, signal, { tier }); }
    finally { app.thinking = false; }
    const r = parseReply(text);
    if (!r) { const e = new Error('no JSON in reply'); e.code = 'bad_reply'; e.partial = text; throw e; }
    onStatus('act', r);
    const results = [];
    const actions = Array.isArray(r.actions) ? r.actions.slice(0, 4) : [];
    for (const a of actions) {
      if (signal && signal.aborted) break;
      if (!a || typeof a !== 'object') continue;
      const abort = () => robot.ctrl.cancel('operator pressed stop');
      signal && signal.addEventListener('abort', abort, { once: true });
      const result = await robot.ctrl.run(a);
      signal && signal.removeEventListener('abort', abort);
      results.push({ action: a, result });
      onStatus('act', r, results);
      if (/^(bumper hit|blocked|cannot reach|timeout)/.test(result)) break;   // спри плана при изненада
    }
    this.turnNo++;
    this.history.push({ turn: this.turnNo, see: String(r.see || '').slice(0, 300), results });
    if (this.history.length > 12) this.history.shift();
    this.memory = String(r.memory || '').slice(0, 600);
    return { reply: r, results, images, done: !!r.done };
  }
}
