// Доставчици на езиков модел. Всеки има ask(prompt, images, signal) → текст.
// LLM providers. Each exposes ask(prompt, images, signal) → reply text.

const blobToB64 = b => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(b); });

// 1) Claude през акаунта на зрителя (Team място) – само в артефакт на claude.ai.
//    Използва възможността „sample“ на артефакта: всяко питане харчи от лимита на зрителя.
export class ClaudeSeat {
  constructor() { this.sample = null; this.ready = this.init(); }
  async init() {
    try {
      if (!window.claude || !window.claude.use) return false;
      this.sample = await window.claude.use('sample');
      if (!this.sample) return false;
      const lim = await this.sample.limits().catch(() => null);
      this.images = !!(lim && lim.images);
      this.maxImages = lim && lim.images ? lim.images.maxCount : 0;
      return true;
    } catch (e) { return false; }
  }
  async ask(prompt, images, signal, opt = {}) {
    const imgs = this.images ? images.slice(0, this.maxImages || images.length) : [];
    try {
      const r = await this.sample(prompt, { images: imgs.length ? imgs : undefined, signal, cache: false, modelTier: opt.tier || 'default' });
      return r.text;
    } catch (e) {
      const err = new Error(e && e.message || 'Claude error'); err.code = e && e.code; err.partial = e && e.text; throw err;
    }
  }
}

// 2) API към произволен модел: формат Anthropic Messages или OpenAI-съвместим (/chat/completions).
//    Ключът остава в браузъра. Повечето доставчици разрешават заявки от браузър (CORS).
const FALLBACK_MODELS = /^claude-(fable-5-2|fable-5-1|opus-5-5|opus-5|sonnet-5-5)$/;
export class ApiModel {
  constructor(cfg) { this.cfg = cfg; }
  async ask(prompt, images, signal) {
    const { format, url, model, key } = this.cfg;
    const b64 = await Promise.all(images.map(blobToB64));
    let res, body;
    if (format === 'anthropic') {
      const base = (url || 'https://api.anthropic.com').replace(/\/+$/, '');
      body = {
        model: model || 'claude-opus-5-5', max_tokens: 16000,
        messages: [{ role: 'user', content: [...b64.map(d => ({ type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: d } })), { type: 'text', text: prompt }] }]
      };
      const headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
      // резервен модел от сървъра при отказ (само за моделите, които го поддържат)
      if (FALLBACK_MODELS.test(body.model)) { headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; body.fallbacks = 'default'; }
      res = await fetch(base + (base.endsWith('/v1') ? '' : '/v1') + '/messages', { method: 'POST', headers, body: JSON.stringify(body), signal });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${(j.error && j.error.message) || res.statusText}`);
      if (j.stop_reason === 'refusal') throw new Error('The model declined this request (refusal).');
      return (j.content || []).filter(c => c.type === 'text').map(c => c.text).join('\n');
    }
    const base = (url || 'https://api.openai.com/v1').replace(/\/+$/, '');
    body = {
      model,
      messages: [{ role: 'user', content: [{ type: 'text', text: prompt }, ...b64.map(d => ({ type: 'image_url', image_url: { url: 'data:image/jpeg;base64,' + d } }))] }]
    };
    const headers = { 'content-type': 'application/json' };
    if (key) headers.authorization = 'Bearer ' + key;
    res = await fetch(base + '/chat/completions', { method: 'POST', headers, body: JSON.stringify(body), signal });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${(j.error && (j.error.message || j.error)) || res.statusText}`);
    const msg = j.choices && j.choices[0] && j.choices[0].message;
    const c = msg && msg.content;
    return Array.isArray(c) ? c.map(x => x.text || '').join('\n') : (c || '');
  }
}

// Търпеливо извличане на JSON от отговора
export function parseReply(text) {
  let s = String(text || '').trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1];
  try { return JSON.parse(s); } catch (e) { /* опитай отрязък */ }
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a >= 0 && b > a) { try { return JSON.parse(s.slice(a, b + 1)); } catch (e) { /* */ } }
  return null;
}
