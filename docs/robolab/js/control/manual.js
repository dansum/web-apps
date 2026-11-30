// Ръчно управление: клавиатура, джойпад (Gamepad API, стандартна подредба) и екранен джойстик.
// Manual control: keyboard, gamepad (standard mapping) and an on-screen joystick.
const DEAD = 0.12;
const dz = v => Math.abs(v) < DEAD ? 0 : (v - Math.sign(v) * DEAD) / (1 - DEAD);

export class Manual {
  constructor() {
    this.keys = new Set();
    this.edges = new Set();          // еднократни натискания: grip, home, switch
    this.touch = { x: 0, y: 0 };
    this.holds = new Map();          // задържани екранни бутони: ime → стойност
    this.prevPad = [];
    this.padName = '';
    addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable]')) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(k)) e.preventDefault();
      if (!this.keys.has(k)) {
        if (k === 'Space') this.edges.add('grip');
        if (k === 'KeyH') this.edges.add('home');
        if (k === 'Digit1') this.edges.add('robot0');
        if (k === 'Digit2') this.edges.add('robot1');
        if (k === 'KeyC') this.edges.add('camera');
      }
      this.keys.add(k);
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => this.keys.clear());
  }
  // Екранен джойстик в елемент .joy с вътрешна топка .knob
  bindJoystick(el) {
    const knob = el.querySelector('.knob');
    let id = null, r = 1, cx = 0, cy = 0;
    const set = (x, y) => { this.touch.x = x; this.touch.y = y; knob.style.transform = `translate(${x * r * 0.5}px, ${-y * r * 0.5}px)`; };
    el.addEventListener('pointerdown', e => {
      id = e.pointerId; el.setPointerCapture(id);
      const b = el.getBoundingClientRect(); r = b.width / 2; cx = b.left + r; cy = b.top + r;
      move(e);
    });
    const move = e => {
      if (e.pointerId !== id) return;
      let x = (e.clientX - cx) / (r * 0.8), y = -(e.clientY - cy) / (r * 0.8);
      const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
      set(x, y);
    };
    el.addEventListener('pointermove', move);
    const end = e => { if (e.pointerId === id) { id = null; set(0, 0); } };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }
  // Бутони: data-hold="ry:1" (докато е натиснат) или data-tap="grip" (еднократно)
  bindButtons(root) {
    root.querySelectorAll('[data-hold]').forEach(b => {
      const [k, v] = b.dataset.hold.split(':');
      const on = e => { e.preventDefault(); b.setPointerCapture?.(e.pointerId); this.holds.set(b, [k, +v]); };
      const off = () => this.holds.delete(b);
      b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off);
    });
    root.querySelectorAll('[data-tap]').forEach(b => b.addEventListener('click', () => this.edges.add(b.dataset.tap)));
  }
  read() {
    const k = c => this.keys.has(c) ? 1 : 0;
    const inp = {
      x: k('KeyD') + k('ArrowRight') - k('KeyA') - k('ArrowLeft'),
      y: k('KeyW') + k('ArrowUp') - k('KeyS') - k('ArrowDown'),
      ry: k('KeyR') - k('KeyF'),
      rx: k('KeyE') - k('KeyQ'),
      tilt: k('KeyX') - k('KeyZ'),
      slow: this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')
    };
    inp.x += this.touch.x; inp.y += this.touch.y;
    for (const [key, v] of this.holds.values()) inp[key] = (inp[key] || 0) + v;
    // джойпад
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = [...pads].find(p => p && p.connected);
    this.padName = pad ? pad.id : '';
    if (pad) {
      const a = pad.axes, b = i => pad.buttons[i] ? pad.buttons[i].value : 0;
      inp.x += dz(a[0] || 0); inp.y += -dz(a[1] || 0); inp.rx += dz(a[2] || 0); inp.ry += -dz(a[3] || 0);
      inp.y += b(7) - b(6);                                 // RT/LT: газ/назад за количката
      inp.tilt += b(5) - b(4);                              // RB/LB: наклон на захвата
      if (b(12)) inp.ry += 1; if (b(13)) inp.ry -= 1;       // кръстачка нагоре/надолу
      const was = this.prevPad, now = pad.buttons.map(x => x.pressed);
      const edge = i => now[i] && !was[i];
      if (edge(0)) this.edges.add('grip');
      if (edge(1)) this.edges.add('home');
      if (edge(3)) this.edges.add('switch');
      if (edge(2)) this.edges.add('camera');
      if (edge(10)) inp.slow = true;
      if (b(10) || b(11)) inp.slow = true;
      this.prevPad = now;
    }
    for (const key of ['x', 'y', 'rx', 'ry', 'tilt']) inp[key] = Math.max(-1, Math.min(1, inp[key]));
    inp.pressed = {};
    for (const e of this.edges) inp.pressed[e] = true;
    this.edges.clear();
    inp.active = Math.abs(inp.x) + Math.abs(inp.y) + Math.abs(inp.rx) + Math.abs(inp.ry) + Math.abs(inp.tilt) > 0.02 || !!(inp.pressed.grip || inp.pressed.home);
    return inp;
  }
}
