/**
 * Types for the generated levels (101–300) and the game-side simulations.
 * These mirror scripts/gen/*.mjs; verify.ts recomputes every answer with them
 * so the board the player sees and the stored answer can never drift apart.
 */
import raw from '../gen/levels.json';

export const LET = 'ABCDEFGHI';
export const X = (i: number) => i % 3;
export const Y = (i: number) => Math.floor(i / 3);
export const C = (x: number, y: number) => y * 3 + x;
export const mirrorCell = (c: number) => C(2 - X(c), Y(c));
export const rotCell = (c: number) => C(2 - Y(c), X(c));

/* ── data shapes ─────────────────────────────────────── */
export interface SeesawD { letters: string; cons: { l: string[]; r: string[]; rel: number }[]; answer: string }
export interface CipherD { rev: boolean; mode: 'dec' | 'enc'; examples: { outer: string; inner: string; k: number }[]; msg: { c: string; k: number }[]; answer: string }
export interface SymGrid { types: string[]; cells: number[]; answer: string }
export interface SymmetryD { grids: SymGrid[]; answer: string }
export interface NextFrameD { frames: { b?: number; r?: number }[]; shown: number; total: number; asks: { f: number; o: 'b' | 'r' }[]; answer: string }
export interface MemoryD { flashes: { c: number; s: boolean }[]; twists: string[]; speed: number; answer: string }
export interface AntD { tiles: string[]; start: number; dir: Dir; langton: boolean; exit: { cell: number; dir: Dir } | null; answer: string }
export interface SlidingD { start: number[]; gap: number; picture: number; answer: string }
export interface Card { x: number; y: number; w: number; h: number; lx: number; ly: number; ch: string; pat: string }
export interface CardsD { cards: Card[]; answer: string }
export interface RouteD { edges: { a: number; b: number; w: number; dir: number }[]; tolls: number[] | null; start: number; goal: number; jitter: [number, number][]; answer: string }
export interface Fig { m: number; h: boolean[][]; v: boolean[][]; kind: 'sq' | 'rect'; n: number; ord: number }
export interface SquaresD { figs: Fig[]; answer: string }
export interface BalanceD { k: number; eqs: { l: number[]; r: number[]; c: number }[]; answer: string }
export interface TiltD { h: boolean[][]; v: boolean[][]; start: number; hole: number; gray: number | null; answer: string }
export interface CodeD { L: number; guesses: { g: string; b: number; w: number }[]; answer: string }
export interface Edge { side: Side; i: number }
export interface MirrorsD { init: Record<string, '/' | '\\'>; blocks: number[]; entry: Edge; exit: Edge; answer: string }
export interface TwistD { start: number[]; picture: number; answer: string }
export interface RailwayD { tiles: ({ type: 'straight' | 'curve'; decoy?: boolean } | null)[]; init: number[]; entry: Edge; exit: Edge; stations: number[]; answer: string }
export interface SwitchesD { depth: number; states: number[]; fixed: boolean[]; cups: string; balls: number; answer: string }
export interface NumPathD { mode: 'king' | 'orth'; givens: Record<string, number>; answer: string }
export interface SumsD { rows: number[]; cols: number[]; diag: number[] | null; givens: Record<string, number>; marks: number[]; answer: string }
export type Transform = { kind: 'rev' } | { kind: 'mir' } | { kind: 'rot' } | { kind: 'wheel'; rev: boolean; example: { outer: string; inner: string }; map: string };
export interface MasterD { fam: string; data: { answer: string }; ts: Transform[]; answer: string }

export interface Gen {
  seesaw: SeesawD[];
  cipher: CipherD[];
  symmetry: SymmetryD[];
  nextFrame: NextFrameD[];
  memory: MemoryD[];
  ant: AntD[];
  sliding: SlidingD[];
  cards: CardsD[];
  route: RouteD[];
  squares: SquaresD[];
  balance: BalanceD[];
  tilt: TiltD[];
  code: CodeD[];
  mirrors: MirrorsD[];
  twist: TwistD[];
  railway: RailwayD[];
  switches: SwitchesD[];
  numpath: NumPathD[];
  sums: SumsD[];
  master: MasterD[];
}
export const GEN = raw as unknown as Gen;

/* ── cipher wheel ────────────────────────────────────── */
export const innerSeq = (rev: boolean) => (rev ? [0, 8, 7, 6, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5, 6, 7, 8]);
export const innerAt = (rev: boolean, p: number, r: number) => innerSeq(rev)[(((p - r) % 9) + 9) % 9];
export function shiftFor(rev: boolean, outer: string, inner: string) {
  for (let r = 0; r < 9; r++) if (innerAt(rev, LET.indexOf(outer), r) === LET.indexOf(inner)) return r;
  return 0;
}

/* ── symmetry ────────────────────────────────────────── */
export const SYM: Record<string, (x: number, y: number) => [number, number]> = {
  V: (x, y) => [2 - x, y],
  H: (x, y) => [x, 2 - y],
  D: (x, y) => [y, x],
  A: (x, y) => [2 - y, 2 - x],
  R2: (x, y) => [2 - x, 2 - y],
  R4: (x, y) => [2 - y, x],
};
export const isSym = (set: Set<number>, types: string[]) => [...set].every((c) => types.every((t) => set.has(C(...SYM[t](X(c), Y(c))))));

/* ── ant ─────────────────────────────────────────────── */
export type Dir = 'N' | 'E' | 'S' | 'W';
const DV: Record<Dir, [number, number]> = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const RIGHT: Record<Dir, Dir> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const LEFT: Record<Dir, Dir> = { N: 'W', W: 'S', S: 'E', E: 'N' };
const BACK: Record<Dir, Dir> = { N: 'S', S: 'N', E: 'W', W: 'E' };
export function simulateAnt(tiles: string[], start: number, dir: Dir, langton: boolean) {
  const t = [...tiles];
  let c = start;
  let d = dir;
  const path: number[] = [];
  for (let s = 0; s < 14; s++) {
    path.push(c);
    const k = t[c];
    if (langton) {
      d = k === 'd' ? RIGHT[d] : LEFT[d];
      t[c] = k === 'd' ? 'l' : 'd';
    } else if (k === 'R') d = RIGHT[d];
    else if (k === 'L') d = LEFT[d];
    else if (k === 'U') d = BACK[d];
    else if ('NESW'.includes(k)) d = k as Dir;
    const x = X(c) + DV[d][0];
    const y = Y(c) + DV[d][1];
    if (x < 0 || x > 2 || y < 0 || y > 2) return path;
    c = C(x, y);
  }
  return null;
}

/* ── sliding / twist boards driven by key presses ───── */
const adj = (a: number, b: number) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)) === 1;
export function slideApply(start: number[], presses: number[]) {
  const s = [...start];
  for (const c of presses) {
    const g = s.indexOf(-1);
    if (adj(c, g)) [s[g], s[c]] = [s[c], s[g]];
  }
  return s;
}
export const TWIST_KEYS: Record<string, number> = { A: 0, B: 1, D: 3, E: 4 };
export function twistApply(s0: number[], tl: number) {
  const s = [...s0];
  const [a, b, c, d] = [tl, tl + 1, tl + 4, tl + 3];
  [s[b], s[c], s[d], s[a]] = [s0[a], s0[b], s0[c], s0[d]];
  return s;
}

/* ── squares ─────────────────────────────────────────── */
export function countShapes(f: Fig) {
  const { m, h, v } = f;
  let n = 0;
  for (let y = 0; y < m; y++)
    for (let x = 0; x < m; x++)
      for (let H = 1; y + H <= m; H++)
        for (let W = 1; x + W <= m; W++) {
          if (f.kind === 'sq' && W !== H) continue;
          let ok = true;
          for (let i = 0; i < W && ok; i++) if (!h[y][x + i] || !h[y + H][x + i]) ok = false;
          for (let j = 0; j < H && ok; j++) if (!v[y + j][x] || !v[y + j][x + W]) ok = false;
          if (ok) n++;
        }
  return n;
}

/* ── tilt box ────────────────────────────────────────── */
export type TiltDir = 'L' | 'R' | 'U' | 'D';
function wallBlocks(h: boolean[][], v: boolean[][], c: number, d: TiltDir) {
  const x = X(c);
  const y = Y(c);
  if (d === 'L') return x === 0 || v[y][x - 1];
  if (d === 'R') return x === 2 || v[y][x];
  if (d === 'U') return y === 0 || h[y - 1][x];
  return y === 2 || h[y][x];
}
const stepC = (c: number, d: TiltDir) => c + (d === 'L' ? -1 : d === 'R' ? 1 : d === 'U' ? -3 : 3);
export function tiltMove(st: { b: number; g: number | null }, d: TiltDir, h: boolean[][], v: boolean[][], hole: number) {
  const lead = (a: number) => (d === 'L' ? -X(a) : d === 'R' ? X(a) : d === 'U' ? -Y(a) : Y(a));
  const order: ('b' | 'g')[] = st.g === null ? ['b'] : lead(st.b) >= lead(st.g) ? ['b', 'g'] : ['g', 'b'];
  const pos = { b: st.b, g: st.g };
  for (const who of order) {
    let c = pos[who] as number;
    for (;;) {
      if (wallBlocks(h, v, c, d)) break;
      const n = stepC(c, d);
      if (n === (who === 'b' ? pos.g : pos.b)) break;
      c = n;
      if (who === 'b' && c === hole) return { b: hole, g: pos.g, sunk: true };
    }
    pos[who] = c;
  }
  return { b: pos.b, g: pos.g, sunk: false };
}

/* ── mirrors ─────────────────────────────────────────── */
export type Side = 'W' | 'N' | 'E' | 'S';
const REFL: Record<'/' | '\\', Record<Dir, Dir>> = {
  '/': { E: 'N', N: 'E', W: 'S', S: 'W' },
  '\\': { E: 'S', S: 'E', W: 'N', N: 'W' },
};
export function traceBeam(mirrors: Record<string, '/' | '\\'>, blocks: number[], entry: Edge) {
  let x = 0;
  let y = 0;
  let d: Dir = 'E';
  if (entry.side === 'W') [x, y, d] = [-1, entry.i, 'E'];
  if (entry.side === 'E') [x, y, d] = [3, entry.i, 'W'];
  if (entry.side === 'N') [x, y, d] = [entry.i, -1, 'S'];
  if (entry.side === 'S') [x, y, d] = [entry.i, 3, 'N'];
  const pts: [number, number][] = [[x, y]];
  const hits: number[] = [];
  for (let s = 0; s < 40; s++) {
    x += DV[d][0];
    y += DV[d][1];
    if (x < 0 || x > 2 || y < 0 || y > 2) {
      pts.push([x, y]);
      const side: Side = x < 0 ? 'W' : x > 2 ? 'E' : y < 0 ? 'N' : 'S';
      return { exit: { side, i: side === 'W' || side === 'E' ? y : x } as Edge, hits, pts };
    }
    const c = C(x, y);
    if (blocks.includes(c)) {
      pts.push([x, y]);
      return { exit: null, hits, pts };
    }
    const m = mirrors[c];
    if (m) {
      d = REFL[m][d];
      hits.push(c);
      pts.push([x, y]);
    }
  }
  return { exit: null, hits, pts };
}

/* ── railway ─────────────────────────────────────────── */
const SROT: Record<Side, Side> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const OPP: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };
export const tileConn = (type: 'straight' | 'curve', r: number) => {
  let s: Side[] = type === 'straight' ? ['N', 'S'] : ['N', 'E'];
  for (let i = 0; i < r; i++) s = s.map((x) => SROT[x]);
  return s;
};
export const edgeCell = (e: Edge) => (e.side === 'W' ? C(0, e.i) : e.side === 'E' ? C(2, e.i) : e.side === 'N' ? C(e.i, 0) : C(e.i, 2));
export function traceRail(tiles: RailwayD['tiles'], rots: number[], entry: Edge, exit: Edge) {
  let c = edgeCell(entry);
  let from: Side = entry.side;
  const route: number[] = [];
  for (let s = 0; s < 12; s++) {
    const t = tiles[c];
    if (!t) return null;
    const cs = tileConn(t.type, rots[c]);
    if (!cs.includes(from) || route.includes(c)) return null;
    route.push(c);
    const out = cs.find((x) => x !== from)!;
    if (c === edgeCell(exit) && out === exit.side) return route;
    const x = X(c) + (out === 'E' ? 1 : out === 'W' ? -1 : 0);
    const y = Y(c) + (out === 'S' ? 1 : out === 'N' ? -1 : 0);
    if (x < 0 || x > 2 || y < 0 || y > 2) return null;
    c = C(x, y);
    from = OPP[out];
  }
  return null;
}

/* ── switches ────────────────────────────────────────── */
export function simulateSwitches(depth: number, states: number[], fixed: boolean[], balls: number) {
  const st = [...states];
  const n = 2 ** depth - 1;
  const out: number[] = [];
  for (let b = 0; b < balls; b++) {
    let node = 0;
    while (node < n) {
      const d = st[node];
      if (!fixed[node]) st[node] ^= 1;
      node = 2 * node + 1 + d;
    }
    out.push(node - n);
  }
  return out;
}

/* ── master-lock transforms ──────────────────────────── */
export function applyT(s: string, t: Transform) {
  if (t.kind === 'rev') return [...s].reverse().join('');
  if (t.kind === 'mir') return [...s].map((ch) => LET[mirrorCell(LET.indexOf(ch))]).join('');
  if (t.kind === 'rot') return [...s].map((ch) => LET[rotCell(LET.indexOf(ch))]).join('');
  return [...s].map((ch) => t.map[LET.indexOf(ch)]).join('');
}
