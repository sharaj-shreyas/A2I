// Puzzle families for chapters 21–30. Each answer is verified unique.
import { LET, R, ri, pick, shuffle, X, Y, C, assert, mirrorCell, rotCell } from './util.mjs';
import { seesaw, cards, ant, route } from './families-a.mjs';

/* ───────── 21 · Balance equations: weigh the shapes ───────── */
export function balance(lv) {
  const k = [2, 2, 3, 3, 3, 3, 4, 4, 4, 4][lv];
  const tuples = [];
  (function rec(cur) {
    if (cur.length === k) return void tuples.push([...cur]);
    for (let v = 1; v <= 9; v++) rec([...cur, v]);
  })([]);
  for (let attempt = 0; attempt < 5000; attempt++) {
    const w = Array.from({ length: k }, () => ri(1, 9));
    if (new Set(w).size < k - (lv >= 6 ? 1 : 0)) continue;
    const pool = [];
    for (let t = 0; t < 400; t++) {
      const l = Array(k).fill(0);
      const r = Array(k).fill(0);
      const nl = ri(1, lv >= 5 ? 4 : 3);
      const nr = ri(0, lv >= 5 ? 3 : 2);
      for (let i = 0; i < nl; i++) l[ri(0, k - 1)]++;
      for (let i = 0; i < nr; i++) {
        const s = ri(0, k - 1);
        if (!l[s]) r[s]++;
      }
      const c = l.reduce((s, n, i) => s + n * w[i], 0) - r.reduce((s, n, i) => s + n * w[i], 0);
      if (c < 0 || c > 9) continue;
      if (c === 0 && r.every((n) => !n)) continue;
      const single = l.reduce((a, b) => a + b, 0) === 1 && r.every((n) => !n);
      if (single && lv >= 3) continue;
      if (lv >= 7 && r.every((n) => !n) && l.filter(Boolean).length === 1) continue;
      if (l.reduce((a, b) => a + b, 0) + r.reduce((a, b) => a + b, 0) > 6) continue;
      pool.push({ l, r, c });
    }
    const sat = (tw, e) => e.l.reduce((s, n, i) => s + n * tw[i], 0) === e.r.reduce((s, n, i) => s + n * tw[i], 0) + e.c;
    let cur = tuples;
    const eqs = [];
    for (const e of shuffle(pool)) {
      const next = cur.filter((tw) => sat(tw, e));
      if (next.length === cur.length) continue;
      eqs.push(e);
      cur = next;
      if (cur.length === 1) break;
    }
    if (cur.length !== 1) continue;
    for (const e of shuffle(eqs)) {
      const rest = eqs.filter((x) => x !== e);
      if (tuples.filter((tw) => rest.every((x) => sat(tw, x))).length === 1) eqs.splice(eqs.indexOf(e), 1);
    }
    if (eqs.length > k + 2 || eqs.length < k - (lv < 2 ? 1 : 0)) continue;
    assert(tuples.filter((tw) => eqs.every((x) => sat(tw, x))).length === 1, 'balance');
    return { k, eqs: shuffle(eqs), answer: w.map((v) => LET[v - 1]).join('') };
  }
  throw new Error('balance ' + lv);
}

/* ───────── 22 · Tilt box II (optionally with a second, grey ball) ───────── */
function wallsBlock(h, v, c, d) {
  const x = X(c);
  const y = Y(c);
  if (d === 'L') return x === 0 || v[y][x - 1];
  if (d === 'R') return x === 2 || v[y][x];
  if (d === 'U') return y === 0 || h[y - 1][x];
  return y === 2 || h[y][x];
}
const step = (c, d) => c + (d === 'L' ? -1 : d === 'R' ? 1 : d === 'U' ? -3 : 3);
/** Returns { b, g, sunk } after tilting. */
export function tiltMove(st, d, h, v, hole) {
  const { b, g } = st;
  const lead = (a) => (d === 'L' ? -X(a) : d === 'R' ? X(a) : d === 'U' ? -Y(a) : Y(a));
  const order = g === undefined || g === null ? ['b'] : lead(b) >= lead(g) ? ['b', 'g'] : ['g', 'b'];
  const pos = { b, g };
  for (const who of order) {
    let c = pos[who];
    for (;;) {
      if (wallsBlock(h, v, c, d)) break;
      const n = step(c, d);
      const other = who === 'b' ? pos.g : pos.b;
      if (n === other) break;
      c = n;
      if (who === 'b' && c === hole) return { b: hole, g: pos.g, sunk: true };
    }
    pos[who] = c;
  }
  return { b: pos.b, g: pos.g, sunk: false };
}
export function tilt(lv) {
  const cfg = [4, 4, 5, 5, 5, 6, 6, 4, 5, 5][lv];
  const two = lv >= 7;
  for (let attempt = 0; attempt < 400000; attempt++) {
    const h = [0, 1].map(() => [0, 1, 2].map(() => R() < 0.38));
    const v = [0, 1, 2].map(() => [0, 1].map(() => R() < 0.38));
    const start = ri(0, 8);
    const hole = ri(0, 8);
    const gray = two ? ri(0, 8) : null;
    if (start === hole || gray === start || gray === hole) continue;
    const key = (s) => `${s.b},${s.g}`;
    const s0 = { b: start, g: gray };
    const dist = new Map([[key(s0), 0]]);
    const ways = new Map([[key(s0), 1]]);
    const prev = new Map();
    const q = [s0];
    let goal = null;
    for (let i = 0; i < q.length; i++) {
      const s = q[i];
      const d0 = dist.get(key(s));
      if (goal && d0 >= goal.d) break;
      for (const d of 'LRUD') {
        const t = tiltMove(s, d, h, v, hole);
        if (t.b === s.b && t.g === s.g) continue;
        if (t.sunk) {
          if (!goal) goal = { d: d0 + 1, n: ways.get(key(s)), from: [s] };
          else if (goal.d === d0 + 1) {
            goal.n += ways.get(key(s));
            goal.from.push(s);
          }
          continue;
        }
        const k = key(t);
        if (!dist.has(k)) {
          dist.set(k, d0 + 1);
          ways.set(k, ways.get(key(s)));
          prev.set(k, s);
          q.push(t);
        } else if (dist.get(k) === d0 + 1) ways.set(k, ways.get(k) + ways.get(key(s)));
      }
    }
    if (!goal || goal.n !== 1 || goal.d !== cfg) continue;
    const seq = [goal.from[0]];
    while (prev.has(key(seq[0]))) seq.unshift(prev.get(key(seq[0])));
    const stops = seq.slice(1).map((s) => s.b).concat([hole]);
    // the black ball must move on every tilt, so its stops spell the moves
    const all = [start, ...stops];
    if (all.some((c, i) => i > 0 && c === all[i - 1])) continue;
    if (two) {
      // the grey ball must matter: without it the answer would differ
      const solo = tiltSolo(start, hole, h, v);
      if (solo && solo === stops.map((c) => LET[c]).join('')) continue;
    }
    return { h, v, start, hole, gray, answer: stops.map((c) => LET[c]).join('') };
  }
  throw new Error('tilt ' + lv);
}
function tiltSolo(start, hole, h, v) {
  const dist = new Map([[start, []]]);
  const q = [start];
  for (let i = 0; i < q.length; i++) {
    for (const d of 'LRUD') {
      const t = tiltMove({ b: q[i], g: null }, d, h, v, hole);
      if (t.b === q[i]) continue;
      const p = [...dist.get(q[i]), t.b];
      if (t.sunk) return p.map((c) => LET[c]).join('');
      if (!dist.has(t.b)) {
        dist.set(t.b, p);
        q.push(t.b);
      }
    }
  }
  return null;
}

/* ───────── 23 · Code breaker (Mastermind with A–I) ───────── */
function codesOf(L) {
  const out = [];
  (function rec(cur) {
    if (cur.length === L) return void out.push(cur.join(''));
    for (let i = 0; i < 9; i++) if (!cur.includes(LET[i])) rec([...cur, LET[i]]);
  })([]);
  return out;
}
const fb = (code, g) => {
  let b = 0;
  let w = 0;
  for (let i = 0; i < g.length; i++) {
    if (g[i] === code[i]) b++;
    else if (code.includes(g[i])) w++;
  }
  return [b, w];
};
export function code(lv) {
  const L = lv < 4 ? 3 : 4;
  const target = [2, 3, 3, 4, 4, 4, 5, 5, 5, 6][lv];
  const all = codesOf(L);
  for (let attempt = 0; attempt < 20000; attempt++) {
    const secret = pick(all);
    let cand = all;
    const guesses = [];
    while (cand.length > 1 && guesses.length < 10) {
      // prefer weakly-informative guesses on harder levels
      const opts = shuffle(all).slice(0, 12).filter((g) => g !== secret && !guesses.includes(g));
      opts.sort((a, b) => {
        const fa = fb(secret, a);
        const fbb = fb(secret, b);
        return lv >= 5 ? fa[0] * 2 + fa[1] - (fbb[0] * 2 + fbb[1]) : 0;
      });
      const g = opts.find((o) => cand.filter((c) => fb(c, o).join() === fb(secret, o).join()).length < cand.length);
      if (!g) break;
      guesses.push(g);
      cand = cand.filter((c) => fb(c, g).join() === fb(secret, g).join());
    }
    if (cand.length !== 1) continue;
    for (const g of shuffle(guesses)) {
      const rest = guesses.filter((x) => x !== g);
      if (all.filter((c) => rest.every((x) => fb(c, x).join() === fb(secret, x).join())).length === 1) guesses.splice(guesses.indexOf(g), 1);
    }
    if (guesses.length !== target) continue;
    if (guesses.some((g) => fb(secret, g)[0] === L)) continue;
    return { L, guesses: guesses.map((g) => ({ g, b: fb(secret, g)[0], w: fb(secret, g)[1] })), answer: secret };
  }
  throw new Error('code ' + lv);
}

/* ───────── 24 · Mirror maze II ───────── */
const DV = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] };
const REFL = { '/': { E: 'N', N: 'E', W: 'S', S: 'W' }, '\\': { E: 'S', S: 'E', W: 'N', N: 'W' } };
export function traceBeam(mirrors, blocks, entry) {
  let x;
  let y;
  let d;
  if (entry.side === 'W') [x, y, d] = [-1, entry.i, 'E'];
  if (entry.side === 'E') [x, y, d] = [3, entry.i, 'W'];
  if (entry.side === 'N') [x, y, d] = [entry.i, -1, 'S'];
  if (entry.side === 'S') [x, y, d] = [entry.i, 3, 'N'];
  const hits = [];
  for (let s = 0; s < 40; s++) {
    x += DV[d][0];
    y += DV[d][1];
    if (x < 0 || x > 2 || y < 0 || y > 2) {
      const side = x < 0 ? 'W' : x > 2 ? 'E' : y < 0 ? 'N' : 'S';
      return { exit: { side, i: side === 'W' || side === 'E' ? y : x }, hits };
    }
    const c = C(x, y);
    if (blocks.includes(c)) return { exit: null, hits };
    if (mirrors[c]) {
      d = REFL[mirrors[c]][d];
      hits.push(c);
    }
  }
  return { exit: null, hits };
}
export function mirrors(lv) {
  const k = [4, 4, 5, 5, 5, 6, 6, 6, 7, 7][lv];
  const nb = lv >= 5 ? (lv >= 8 ? 2 : 1) : 0;
  const len = [[3, 4], [4, 4], [4, 5], [4, 5], [5, 5], [5, 6], [5, 6], [6, 6], [6, 7], [6, 7]][lv];
  const sides = ['W', 'N', 'E', 'S'];
  for (let attempt = 0; attempt < 300000; attempt++) {
    const cells = shuffle([...Array(9).keys()]);
    const mc = cells.slice(0, k);
    const blocks = cells.slice(k, k + nb);
    const entry = { side: pick(sides), i: ri(0, 2) };
    const exit = { side: pick(sides), i: ri(0, 2) };
    if (entry.side === exit.side) continue;
    const sols = [];
    for (let mask = 0; mask < 1 << k; mask++) {
      const m = {};
      mc.forEach((c, j) => (m[c] = (mask >> j) & 1 ? '/' : '\\'));
      const t = traceBeam(m, blocks, entry);
      if (t.exit && t.exit.side === exit.side && t.exit.i === exit.i) sols.push({ m, hits: t.hits });
      if (sols.length > 1) break;
    }
    if (sols.length !== 1) continue;
    const hl = sols[0].hits.length;
    if (hl < len[0] || hl > len[1]) continue;
    const sol = sols[0].m;
    const init = {};
    let wrong = 0;
    for (const c of mc) {
      const flip = R() < 0.65;
      init[c] = flip ? (sol[c] === '/' ? '\\' : '/') : sol[c];
      if (flip) wrong++;
    }
    if (wrong < Math.ceil(k / 2)) continue;
    return { init, blocks, entry, exit, answer: sols[0].hits.map((c) => LET[c]).join('') };
  }
  throw new Error('mirrors ' + lv);
}

/* ───────── 25 · Twist blocks (keypad rotates 2×2 blocks) ───────── */
export const TWIST_KEYS = { A: 0, B: 1, D: 3, E: 4 };
export function twistApply(s, tl, inverse = false) {
  const a = tl;
  const b = tl + 1;
  const c = tl + 4;
  const d = tl + 3;
  const o = [...s];
  if (!inverse) [o[b], o[c], o[d], o[a]] = [s[a], s[b], s[c], s[d]];
  else [o[a], o[b], o[c], o[d]] = [s[b], s[c], s[d], s[a]];
  return o;
}
let TWIST = null;
function twistBFS() {
  if (TWIST) return TWIST;
  const target = '012345678';
  const dist = new Map([[target, 0]]);
  const ways = new Map([[target, 1]]);
  const q = [target];
  for (let i = 0; i < q.length; i++) {
    const s = q[i];
    if (dist.get(s) >= 8) continue;
    for (const tl of Object.values(TWIST_KEYS)) {
      const t = twistApply(s.split(''), tl, true).join(''); // predecessor
      const d = dist.get(s) + 1;
      if (!dist.has(t)) {
        dist.set(t, d);
        ways.set(t, ways.get(s));
        q.push(t);
      } else if (dist.get(t) === d) ways.set(t, Math.min(2, ways.get(t) + ways.get(s)));
    }
  }
  return (TWIST = { dist, ways, target });
}
export function twist(lv) {
  const depth = [2, 3, 3, 4, 4, 5, 5, 6, 6, 7][lv];
  const { dist, ways, target } = twistBFS();
  const cands = [...dist.entries()].filter(([s, d]) => d === depth && ways.get(s) === 1).map(([s]) => s);
  const start = pick(cands);
  let s = start;
  const answer = [];
  while (s !== target) {
    for (const [key, tl] of Object.entries(TWIST_KEYS)) {
      const t = twistApply(s.split(''), tl).join('');
      if (dist.get(t) === dist.get(s) - 1) {
        answer.push(key);
        s = t;
        break;
      }
    }
  }
  return { start: start.split('').map(Number), picture: lv % 5, answer: answer.join('') };
}

/* ───────── 26 · Railway II ───────── */
const SROT = { N: 'E', E: 'S', S: 'W', W: 'N' };
const OPP = { N: 'S', S: 'N', E: 'W', W: 'E' };
export const tileConn = (type, r) => {
  let s = type === 'straight' ? ['N', 'S'] : ['N', 'E'];
  for (let i = 0; i < r; i++) s = s.map((x) => SROT[x]);
  return s;
};
function edgeCell(e) {
  if (e.side === 'W') return C(0, e.i);
  if (e.side === 'E') return C(2, e.i);
  if (e.side === 'N') return C(e.i, 0);
  return C(e.i, 2);
}
export function traceRail(tiles, rots, entry, exit) {
  let c = edgeCell(entry);
  let from = entry.side;
  const route = [];
  for (let s = 0; s < 12; s++) {
    const t = tiles[c];
    if (!t) return null;
    const cs = tileConn(t.type, rots[c]);
    if (!cs.includes(from) || route.includes(c)) return null;
    route.push(c);
    const out = cs.find((x) => x !== from);
    if (c === edgeCell(exit) && out === exit.side) return route;
    const x = X(c) + (out === 'E' ? 1 : out === 'W' ? -1 : 0);
    const y = Y(c) + (out === 'S' ? 1 : out === 'N' ? -1 : 0);
    if (x < 0 || x > 2 || y < 0 || y > 2) return null;
    c = C(x, y);
    from = OPP[out];
  }
  return null;
}
export function railway(lv) {
  const len = [[5, 5], [5, 6], [6, 7], [6, 7], [7, 7], [7, 8], [7, 8], [8, 9], [8, 9], [9, 9]][lv];
  const rocksMax = [3, 3, 2, 2, 2, 1, 1, 1, 0, 0][lv];
  const nst = [3, 3, 3, 4, 4, 4, 4, 5, 5, 5][lv];
  const sides = ['W', 'N', 'E', 'S'];
  for (let attempt = 0; attempt < 200000; attempt++) {
    const entry = lv < 4 ? { side: 'W', i: ri(0, 2) } : { side: pick(sides), i: ri(0, 2) };
    let exit = lv < 4 ? { side: 'E', i: ri(0, 2) } : { side: pick(sides), i: ri(0, 2) };
    if (exit.side === entry.side) continue;
    // random self-avoiding walk from the entry cell to the exit cell
    const path = [edgeCell(entry)];
    const target = edgeCell(exit);
    let ok = false;
    for (let s = 0; s < 12; s++) {
      const c = path[path.length - 1];
      if (c === target && path.length >= len[0]) {
        ok = true;
        break;
      }
      const nb = [c - 3, c + 3, X(c) > 0 ? c - 1 : -1, X(c) < 2 ? c + 1 : -1].filter((n) => n >= 0 && n < 9 && !path.includes(n));
      if (!nb.length) break;
      path.push(pick(nb));
    }
    if (!ok || path.length > len[1]) continue;
    const tiles = Array(9).fill(null);
    const sol = Array(9).fill(0);
    let from = entry.side;
    for (let i = 0; i < path.length; i++) {
      const c = path[i];
      let out;
      if (i === path.length - 1) out = exit.side;
      else {
        const n = path[i + 1];
        out = n === c - 3 ? 'N' : n === c + 3 ? 'S' : n === c - 1 ? 'W' : 'E';
      }
      const type = OPP[from] === out ? 'straight' : 'curve';
      const r = [0, 1, 2, 3].find((rr) => {
        const cs = tileConn(type, rr);
        return cs.includes(from) && cs.includes(out);
      });
      tiles[c] = { type };
      sol[c] = r;
      from = OPP[out];
    }
    const free = [...Array(9).keys()].filter((c) => !tiles[c]);
    const rocks = shuffle(free).slice(0, Math.min(rocksMax, free.length));
    for (const c of free) if (!rocks.includes(c)) tiles[c] = { type: pick(['straight', 'curve']), decoy: true };
    // all rotation combos: the route must be unique
    const live = [...Array(9).keys()].filter((c) => tiles[c]);
    const routes = new Set();
    const rots = Array(9).fill(0);
    let tooMany = false;
    (function rec(i) {
      if (tooMany) return;
      if (i === live.length) {
        const r = traceRail(tiles, rots, entry, exit);
        if (r) {
          routes.add(r.join(','));
          if (routes.size > 1) tooMany = true;
        }
        return;
      }
      const c = live[i];
      for (let r = 0; r < (tiles[c].type === 'straight' ? 2 : 4); r++) {
        rots[c] = r;
        rec(i + 1);
      }
    })(0);
    if (routes.size !== 1) continue;
    const init = sol.map((r, c) => (tiles[c] ? ri(0, 3) : 0));
    if (path.filter((c) => init[c] % (tiles[c].type === 'straight' ? 2 : 4) === sol[c] % (tiles[c].type === 'straight' ? 2 : 4)).length > path.length / 2) continue;
    const stations = shuffle(path).slice(0, nst);
    const answer = path.filter((c) => stations.includes(c)).map((c) => LET[c]).join('');
    return { tiles, init, entry, exit, stations, answer };
  }
  throw new Error('railway ' + lv);
}

/* ───────── 27 · Flip switches ───────── */
export function simulateSwitches(depth, states, fixed, balls) {
  const st = [...states];
  const n = 2 ** depth - 1;
  const out = [];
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
export function switches(lv) {
  const depth = lv < 3 ? 2 : 3;
  const balls = [2, 3, 3, 3, 4, 4, 5, 5, 6, 6][lv];
  for (let attempt = 0; attempt < 10000; attempt++) {
    const n = 2 ** depth - 1;
    const states = Array.from({ length: n }, () => ri(0, 1));
    const fixed = Array.from({ length: n }, (_, i) => lv >= 6 && i > 0 && R() < 0.3);
    if (lv >= 6 && !fixed.some(Boolean)) continue;
    const cups = shuffle([...Array(9).keys()]).slice(0, 2 ** depth).map((i) => LET[i]);
    const res = simulateSwitches(depth, states, fixed, balls);
    if (new Set(res).size < Math.min(balls, depth === 2 ? 3 : 4)) continue;
    return { depth, states, fixed, cups: cups.join(''), balls, answer: res.map((c) => cups[c]).join('') };
  }
  throw new Error('switches ' + lv);
}

/* ───────── 28 · Number path (1–9 through every cell) ───────── */
const PATHS = {};
function hamPaths(mode) {
  if (PATHS[mode]) return PATHS[mode];
  const nb = (c) =>
    [...Array(9).keys()].filter((o) => {
      const dx = Math.abs(X(o) - X(c));
      const dy = Math.abs(Y(o) - Y(c));
      return o !== c && (mode === 'king' ? dx <= 1 && dy <= 1 : dx + dy === 1);
    });
  const out = [];
  (function rec(p) {
    if (p.length === 9) return void out.push([...p]);
    for (const n of nb(p[p.length - 1])) if (!p.includes(n)) rec([...p, n]);
  })([]);
  for (let s = 0; s < 9; s++) (function rec(p) {
    if (p.length === 9) return void out.push([...p]);
    for (const n of nb(p[p.length - 1])) if (!p.includes(n)) rec([...p, n]);
  })([s]);
  return (PATHS[mode] = out.filter((p) => p.length === 9));
}
export function numpath(lv) {
  const mode = lv >= 7 ? 'orth' : 'king';
  const target = [6, 5, 5, 4, 4, 3, 3, 5, 4, 4][lv];
  const all = hamPaths(mode);
  for (let attempt = 0; attempt < 5000; attempt++) {
    const p = pick(all);
    let givens = [...Array(9).keys()]; // numbers (0-based) that are shown
    const count = (gv) => all.filter((q) => gv.every((n) => q[n] === p[n])).length;
    for (const n of shuffle(givens)) {
      if (givens.length <= target) break;
      const rest = givens.filter((x) => x !== n);
      if (count(rest) === 1) givens = rest;
    }
    if (givens.length !== target) continue;
    const missing = [...Array(9).keys()].filter((n) => !givens.includes(n));
    return {
      mode,
      givens: Object.fromEntries(givens.map((n) => [p[n], n + 1])),
      answer: missing.map((n) => LET[p[n]]).join(''),
    };
  }
  throw new Error('numpath ' + lv);
}

/* ───────── 29 · Sum grid (1–9 once each) ───────── */
let PERMS = null;
function perms9() {
  if (PERMS) return PERMS;
  const out = [];
  (function rec(cur, used) {
    if (cur.length === 9) return void out.push(cur.slice());
    for (let v = 1; v <= 9; v++)
      if (!(used & (1 << v))) {
        cur.push(v);
        rec(cur, used | (1 << v));
        cur.pop();
      }
  })([], 0);
  return (PERMS = out);
}
export function sums(lv) {
  const target = [4, 4, 3, 3, 3, 2, 2, 2, 1, 1][lv];
  const marks = [3, 3, 3, 3, 4, 4, 4, 4, 4, 5][lv];
  const all = perms9();
  for (let attempt = 0; attempt < 400; attempt++) {
    const g = pick(all);
    const rows = [0, 1, 2].map((r) => g[r * 3] + g[r * 3 + 1] + g[r * 3 + 2]);
    const cols = [0, 1, 2].map((c) => g[c] + g[c + 3] + g[c + 6]);
    const diag = [g[0] + g[4] + g[8], g[2] + g[4] + g[6]];
    for (const useDiag of [false, true]) {
      const base = all.filter(
        (p) =>
          [0, 1, 2].every((r) => p[r * 3] + p[r * 3 + 1] + p[r * 3 + 2] === rows[r]) &&
          [0, 1, 2].every((c) => p[c] + p[c + 3] + p[c + 6] === cols[c]) &&
          (!useDiag || (p[0] + p[4] + p[8] === diag[0] && p[2] + p[4] + p[6] === diag[1])),
      );
      let givens = [...Array(9).keys()];
      const count = (gv) => base.filter((p) => gv.every((c) => p[c] === g[c])).length;
      for (const c of shuffle(givens)) {
        if (givens.length <= target) break;
        const rest = givens.filter((x) => x !== c);
        if (count(rest) === 1) givens = rest;
      }
      if (givens.length !== target) continue;
      const free = shuffle([...Array(9).keys()].filter((c) => !givens.includes(c))).slice(0, marks);
      return { rows, cols, diag: useDiag ? diag : null, givens: Object.fromEntries(givens.map((c) => [c, g[c]])), marks: free, answer: free.map((c) => LET[g[c] - 1]).join('') };
    }
  }
  throw new Error('sums ' + lv);
}

/* ───────── 30 · Master locks: one puzzle feeds another ───────── */
function wheelT(rev) {
  const inner = rev ? [0, 8, 7, 6, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const r = ri(1, 8);
  const innerAt = (p) => inner[(((p - r) % 9) + 9) % 9];
  let p;
  do p = ri(0, 8);
  while (innerAt(p) === p);
  return { kind: 'wheel', rev, example: { outer: LET[p], inner: LET[innerAt(p)] }, map: [...Array(9).keys()].map((q) => LET[innerAt(q)]).join('') };
}
export function applyT(s, t) {
  if (t.kind === 'rev') return [...s].reverse().join('');
  if (t.kind === 'mir') return [...s].map((ch) => LET[mirrorCell(LET.indexOf(ch))]).join('');
  if (t.kind === 'rot') return [...s].map((ch) => LET[rotCell(LET.indexOf(ch))]).join('');
  return [...s].map((ch) => t.map[LET.indexOf(ch)]).join('');
}
export function master(lv) {
  const plan = [
    () => ({ fam: 'seesaw', data: seesaw(5), ts: [{ kind: 'rev' }] }),
    () => ({ fam: 'cards', data: cards(5), ts: [{ kind: 'mir' }] }),
    () => ({ fam: 'ant', data: ant(5), ts: [wheelT(false)] }),
    () => ({ fam: 'route', data: route(5), ts: [{ kind: 'rot' }] }),
    () => ({ fam: 'balance', data: balance(5), ts: [wheelT(false)] }),
    () => ({ fam: 'code', data: code(6), ts: [{ kind: 'mir' }, { kind: 'rev' }] }),
    () => ({ fam: 'switches', data: switches(6), ts: [wheelT(true)] }),
    () => ({ fam: 'sums', data: sums(6), ts: [{ kind: 'rot' }, { kind: 'rev' }] }),
    () => ({ fam: 'numpath', data: numpath(6), ts: [wheelT(true)] }),
    () => ({ fam: 'code', data: code(8), ts: [wheelT(false), { kind: 'rev' }] }),
  ][lv]();
  let ans = plan.data.answer;
  for (const t of plan.ts) ans = applyT(ans, t);
  return { ...plan, answer: ans };
}
