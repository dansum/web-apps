const cs = getComputedStyle(document.documentElement);
const v = n => cs.getPropertyValue('--' + n).trim();
export const C = {};
for (const n of ['navy', 'orange', 'teal', 'green', 'sky', 'text', 'muted', 'bg', 'card', 'line', 'link', 'btn', 'red', 'mine', 'make', 'ship', 'term']) C[n] = v(n);
