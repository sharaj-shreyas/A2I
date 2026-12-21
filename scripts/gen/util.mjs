// Shared helpers for the level generator. Seeded so the output is reproducible.
export const LET = 'ABCDEFGHI';

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
let rnd = mulberry32(1);
export const seed = (s) => (rnd = mulberry32(s));
export const R = () => rnd();
export const ri = (a, b) => a + Math.floor(R() * (b - a + 1));
export const pick = (a) => a[Math.floor(R() * a.length)];
export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(R() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const X = (i) => i % 3;
export const Y = (i) => Math.floor(i / 3);
export const C = (x, y) => y * 3 + x;
export function assert(c, m) {
  if (!c) throw new Error(m);
}
/** Keypad transforms used by several families. */
export const mirrorCell = (c) => C(2 - X(c), Y(c));
export const rotCell = (c) => C(2 - Y(c), X(c)); // 90° clockwise
