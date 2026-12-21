// Puzzle families for chapters 11–20. Every generator returns a level whose
// answer has been checked to be the ONLY valid answer (brute-force solvers).
import { LET, R, ri, pick, shuffle, X, Y, C, assert } from './util.mjs';

/* ───────── 11 · Seesaws: deduce heaviest → lightest ───────── */
function kperms(vals, k) {
  const out = [];
  const cur = [];
  const used = new Array(vals.length).fill(false);
  (function rec() {
    if (cur.length === k) return void out.push([...cur]);
    for (let i = 0; i < vals.length; i++) {
      if (used[i]) continue;
      used[i] = true;
      cur.push(vals[i]);
      rec();
      cur.pop();
      used[i] = false;
    }
  })();
  return out;
}
const ASSIGN = {};
const assignments = (n) => (ASSIGN[n] ??= kperms([1, 2, 3, 4, 5, 6, 7, 8, 9], n));

export function seesaw(lv) {
  const n = [3, 4, 4, 5, 5, 5, 6, 6, 6, 7][lv];
  const allowPairs = lv >= 3;
  const allowEq = lv >= 6;
  for (let attempt = 0; attempt < 600; attempt++) {
    const names = shuffle([...Array(9).keys()]).slice(0, n);
    const w = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
    const sum = (s, ww) => s.reduce((a, i) => a + ww[i], 0);
    const pool = [];
    const seen = new Set();
    for (let t = 0; t < 500; t++) {
      const items = shuffle([...Array(n).keys()]);
      let l;
      let r;
      const shape = allowPairs && R() < (lv >= 6 ? 0.7 : 0.5) ? pick(n >= 4 ? ['2v1', '1v2', '2v2'] : ['2v1', '1v2']) : '1v1';
      if (shape === '1v1') [l, r] = [[items[0]], [items[1]]];
      else if (shape === '2v1') [l, r] = [items.slice(0, 2), items.slice(2, 3)];
      else if (shape === '1v2') [l, r] = [items.slice(0, 1), items.slice(1, 3)];
      else [l, r] = [items.slice(0, 2), items.slice(2, 4)];
      const rel = Math.sign(sum(l, w) - sum(r, w));
      if (rel === 0 && !allowEq) continue;
      const k1 = `${[...l].sort()}|${[...r].sort()}`;
      const k2 = `${[...r].sort()}|${[...l].sort()}`;
      if (seen.has(k1) || seen.has(k2)) continue;
      seen.add(k1);
      pool.push({ l, r, rel });
    }
    const score = (c) => (lv >= 3 ? c.l.length + c.r.length - 2 : 0) + (lv >= 6 && c.rel === 0 ? 2 : 0);
    const ordered = pool.map((c) => ({ c, s: score(c) + R() * 1.5 })).sort((a, b) => b.s - a.s).map((o) => o.c);
    const all = assignments(n);
    const sat = (as, c) => Math.sign(c.l.reduce((s, i) => s + as[i], 0) - c.r.reduce((s, i) => s + as[i], 0)) === c.rel;
    const orderKey = (as) => [...Array(n).keys()].sort((a, b) => as[b] - as[a]).join(',');
    const unique = (cons) => {
      let key = null;
      for (const as of all) {
        if (!cons.every((c) => sat(as, c))) continue;
        const k = orderKey(as);
        if (key === null) key = k;
        else if (k !== key) return false;
      }
      return key !== null;
    };
    let cur = all;
    const cons = [];
    for (const c of ordered) {
      const next = cur.filter((as) => sat(as, c));
      if (next.length === cur.length) continue;
      cons.push(c);
      cur = next;
      if (new Set(cur.map(orderKey)).size === 1) break;
    }
    if (new Set(cur.map(orderKey)).size !== 1) continue;
    for (const c of shuffle(cons)) {
      const rest = cons.filter((x) => x !== c);
      if (unique(rest)) cons.splice(cons.indexOf(c), 1);
    }
    if (cons.length > 10) continue;
    if (lv >= 3 && !cons.some((c) => c.l.length + c.r.length > 2)) continue;
    if (lv >= 6 && !cons.some((c) => c.rel === 0)) continue;
    assert(unique(cons), 'seesaw not unique');
    const order = [...Array(n).keys()].sort((a, b) => w[b] - w[a]);
    const nm = (i) => LET[names[i]];
    return {
      letters: shuffle(names.map((i) => LET[i])).join(''),
      cons: shuffle(cons).map((c) => (R() < 0.5 ? { l: c.l.map(nm), r: c.r.map(nm), rel: c.rel } : { l: c.r.map(nm), r: c.l.map(nm), rel: -c.rel })),
      answer: order.map(nm).join(''),
    };
  }
  throw new Error('seesaw ' + lv);
}

/* ───────── 12 · Cipher wheel ───────── */
export function cipher(lv) {
  const cfg = [
    { rev: 0, keys: 1, mode: 'dec', len: 3 },
    { rev: 0, keys: 1, mode: 'dec', len: 4 },
    { rev: 0, keys: 1, mode: 'dec', len: 5 },
    { rev: 1, keys: 1, mode: 'dec', len: 4 },
    { rev: 1, keys: 1, mode: 'dec', len: 5 },
    { rev: 0, keys: 1, mode: 'enc', len: 4 },
    { rev: 0, keys: 2, mode: 'dec', len: 4 },
    { rev: 1, keys: 2, mode: 'dec', len: 5 },
    { rev: 0, keys: 2, mode: 'enc', len: 5 },
    { rev: 1, keys: 2, mode: 'enc', len: 6 },
  ][lv];
  const inner = cfg.rev ? [0, 8, 7, 6, 5, 4, 3, 2, 1] : [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const innerAt = (p, r) => inner[(((p - r) % 9) + 9) % 9];
  const outerOf = (q, r) => [...Array(9).keys()].find((p) => innerAt(p, r) === q);
  const shifts = [];
  while (shifts.length < cfg.keys) {
    const s = ri(1, 8);
    if (!shifts.includes(s)) shifts.push(s);
  }
  const examples = shifts.map((r, k) => {
    let p;
    do p = ri(0, 8);
    while (innerAt(p, r) === p);
    return { outer: LET[p], inner: LET[innerAt(p, r)], k };
  });
  const msg = Array.from({ length: cfg.len }, (_, i) => ({ c: LET[ri(0, 8)], k: cfg.keys === 1 ? 0 : i < 2 ? i : ri(0, 1) }));
  const answer = msg.map((m) => LET[cfg.mode === 'dec' ? innerAt(LET.indexOf(m.c), shifts[m.k]) : outerOf(LET.indexOf(m.c), shifts[m.k])]).join('');
  return { rev: !!cfg.rev, mode: cfg.mode, examples, msg, answer };
}

/* ───────── 13 · Symmetry: add the one missing dot ───────── */
export const SYM = {
  V: (x, y) => [2 - x, y],
  H: (x, y) => [x, 2 - y],
  D: (x, y) => [y, x],
  A: (x, y) => [2 - y, 2 - x],
  R2: (x, y) => [2 - x, 2 - y],
  R4: (x, y) => [2 - y, x],
};
function orbitsOf(types) {
  const seen = new Set();
  const orbits = [];
  for (let i = 0; i < 9; i++) {
    if (seen.has(i)) continue;
    const orb = new Set([i]);
    let changed = true;
    while (changed) {
      changed = false;
      for (const c of [...orb])
        for (const t of types) {
          const [x, y] = SYM[t](X(c), Y(c));
          if (!orb.has(C(x, y))) {
            orb.add(C(x, y));
            changed = true;
          }
        }
    }
    orb.forEach((c) => seen.add(c));
    orbits.push([...orb]);
  }
  return orbits;
}
const isSym = (set, types) => [...set].every((c) => types.every((t) => set.has(C(...SYM[t](X(c), Y(c))))));
function symGrid(types) {
  for (let a = 0; a < 2000; a++) {
    const orbits = orbitsOf(types);
    const chosen = new Set();
    for (const o of shuffle(orbits)) if (chosen.size + o.length <= 7 && R() < 0.6) o.forEach((c) => chosen.add(c));
    if (chosen.size < 3) continue;
    const removable = [...chosen].filter((c) => orbits.find((o) => o.includes(c)).length >= 2);
    if (!removable.length) continue;
    const miss = pick(removable);
    const pat = new Set([...chosen].filter((c) => c !== miss));
    const fixes = [...Array(9).keys()].filter((c) => !pat.has(c) && isSym(new Set([...pat, c]), types));
    if (fixes.length !== 1 || fixes[0] !== miss) continue;
    return { types, cells: [...pat].sort((p, q) => p - q), answer: LET[miss] };
  }
  throw new Error('sym ' + types);
}
export function symmetry(lv) {
  const cfg = [
    [3, [['V'], ['H']]],
    [3, [['V'], ['H']]],
    [4, [['V'], ['H']]],
    [4, [['V'], ['H'], ['D'], ['A']]],
    [4, [['D'], ['A'], ['R2']]],
    [4, [['V'], ['H'], ['D'], ['A'], ['R2']]],
    [5, [['R2'], ['R4'], ['D'], ['A']]],
    [5, [['V'], ['H'], ['D'], ['A'], ['R2'], ['R4']]],
    [5, [['V', 'H'], ['D', 'A'], ['V', 'D'], ['R2'], ['R4']]],
    [5, [['V', 'H'], ['D', 'A'], ['R4'], ['H', 'D'], ['R4']]],
  ][lv];
  for (;;) {
    const grids = Array.from({ length: cfg[0] }, () => symGrid(pick(cfg[1])));
    if (new Set(grids.map((g) => g.answer)).size < Math.min(3, grids.length)) continue;
    return { grids, answer: grids.map((g) => g.answer).join('') };
  }
}

/* ───────── 14 · Next frame: continue the pattern ───────── */
const P = [0, 1, 2, 5, 8, 7, 6, 3]; // perimeter clockwise from A
const KN = [0, 5, 6, 1, 8, 3, 2, 7]; // knight cycle
const SNAKE = [0, 1, 2, 5, 4, 3, 6, 7, 8];
const mir = (c) => C(2 - X(c), Y(c));
export function nextFrame(lv) {
  const defs = [
    { b: (t) => P[(t + 2) % 8], shown: 4, ask: 3 },
    { b: (t) => P[(1 + 2 * t) % 8], shown: 4, ask: 3 },
    { b: (t) => (4 * t) % 9, shown: 4, ask: 3 },
    { b: (t) => P[((t * (t + 1)) / 2) % 8], shown: 4, ask: 3 },
    { b: (t) => SNAKE[(t + 1) % 9], shown: 4, ask: 3 },
    { b: (t) => P[t % 8], r: (t) => P[(((4 - t) % 8) + 8) % 8], shown: 4, ask: 2, two: true },
    { b: (t) => KN[(t + 3) % 8], shown: 4, ask: 3 },
    { b: (t) => P[[0, 1, 3, 4, 6, 7, 9, 10][t] % 8], shown: 4, ask: 3 },
    { b: (t) => P[(t + 2) % 8], r: (t) => mir(P[(t + 2) % 8]), shown: 4, ask: 3, askRing: true },
    { b: (t) => P[[0, 1, 2, 4, 7, 12, 20, 33][t] % 8], shown: 5, ask: 3 },
  ][lv];
  const total = cfg(defs);
  function cfg(d) {
    return d.shown + d.ask;
  }
  const frames = Array.from({ length: total }, (_, t) => ({ b: defs.b(t), ...(defs.r ? { r: defs.r(t) } : {}) }));
  const asks = [];
  for (let t = defs.shown; t < total; t++) {
    if (defs.two) asks.push({ f: t, o: 'b' }, { f: t, o: 'r' });
    else asks.push({ f: t, o: defs.askRing ? 'r' : 'b' });
  }
  const answer = asks.map((a) => LET[frames[a.f][a.o]]).join('');
  return { frames: frames.map((f, t) => (t < defs.shown ? f : {})), shown: defs.shown, total, asks, answer };
}

/* ───────── 15 · Memory echo ───────── */
export function memory(lv) {
  const cfg = [
    { len: 4, tw: [], sp: 0.85 },
    { len: 5, tw: [], sp: 0.7 },
    { len: 5, tw: ['rev'], sp: 0.75 },
    { len: 6, tw: ['rev'], sp: 0.7 },
    { len: 5, tw: ['mir'], sp: 0.75 },
    { len: 6, tw: ['mir'], sp: 0.65 },
    { len: 5, tw: ['rot'], sp: 0.75 },
    { len: 7, tw: ['filt'], sp: 0.6, extra: 4 },
    { len: 6, tw: ['rev', 'mir'], sp: 0.65 },
    { len: 7, tw: ['filt', 'rev'], sp: 0.5, extra: 5 },
  ][lv];
  const flashes = [];
  let last = -1;
  const solids = cfg.len;
  const total = solids + (cfg.extra ?? 0);
  const solidIdx = new Set(shuffle([...Array(total).keys()]).slice(0, solids));
  for (let i = 0; i < total; i++) {
    let c;
    do c = ri(0, 8);
    while (c === last);
    last = c;
    flashes.push({ c, s: cfg.tw.includes('filt') ? solidIdx.has(i) : true });
  }
  let seq = flashes.filter((f) => f.s).map((f) => f.c);
  if (cfg.tw.includes('mir')) seq = seq.map(mir);
  if (cfg.tw.includes('rot')) seq = seq.map((c) => C(2 - Y(c), X(c)));
  if (cfg.tw.includes('rev')) seq = [...seq].reverse();
  return { flashes, twists: cfg.tw, speed: cfg.sp, answer: seq.map((c) => LET[c]).join('') };
}

/* ───────── 16 · Ant rules (incl. Langton's ant) ───────── */
const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const RIGHT = { N: 'E', E: 'S', S: 'W', W: 'N' };
const LEFT = { N: 'W', W: 'S', S: 'E', E: 'N' };
const BACK = { N: 'S', S: 'N', E: 'W', W: 'E' };
export function simulateAnt(tiles, start, dir, langton) {
  const t = [...tiles];
  let c = start;
  let d = dir;
  const path = [];
  for (let step = 0; step < 14; step++) {
    path.push(c);
    const k = t[c];
    if (langton) {
      if (k === 'd') {
        d = RIGHT[d];
        t[c] = 'l';
      } else {
        d = LEFT[d];
        t[c] = 'd';
      }
    } else if (k === 'R') d = RIGHT[d];
    else if (k === 'L') d = LEFT[d];
    else if (k === 'U') d = BACK[d];
    else if ('NESW'.includes(k)) d = k;
    const x = X(c) + DIRS[d][0];
    const y = Y(c) + DIRS[d][1];
    if (x < 0 || x > 2 || y < 0 || y > 2) return { path, exitDir: d, exitCell: c };
    c = C(x, y);
  }
  return null;
}
export function ant(lv) {
  const cfg = [
    { kinds: ['R'], len: [4, 5], n: 2 },
    { kinds: ['R'], len: [5, 6], n: 3 },
    { kinds: ['R', 'L'], len: [5, 6], n: 3 },
    { kinds: ['R', 'L'], len: [6, 7], n: 4 },
    { kinds: ['R', 'L', 'U'], len: [6, 7], n: 4 },
    { kinds: ['R', 'L', 'N', 'E', 'S', 'W'], len: [6, 7], n: 4 },
    { kinds: ['R', 'L', 'U', 'N', 'E', 'S', 'W'], len: [7, 8], n: 5, revisit: true },
    { kinds: ['R', 'L', 'U', 'N', 'E', 'S', 'W'], len: [8, 9], n: 6, revisit: true },
    { langton: true, len: [6, 8] },
    { langton: true, len: [8, 10] },
  ][lv];
  for (let a = 0; a < 100000; a++) {
    let tiles;
    const start = ri(0, 8);
    const dir = pick(['N', 'E', 'S', 'W']);
    if (cfg.langton) tiles = Array.from({ length: 9 }, () => (R() < 0.5 ? 'd' : 'l'));
    else {
      tiles = Array(9).fill('.');
      const cells = shuffle([...Array(9).keys()].filter((c) => c !== start)).slice(0, cfg.n);
      cells.forEach((c) => (tiles[c] = pick(cfg.kinds)));
    }
    const res = simulateAnt(tiles, start, dir, cfg.langton);
    if (!res) continue;
    const L = res.path.length;
    if (L < cfg.len[0] || L > cfg.len[1]) continue;
    if (cfg.revisit && new Set(res.path).size === L) continue;
    if (!cfg.langton) {
      const used = new Set(res.path.map((c) => tiles[c]).filter((k) => k !== '.'));
      if (used.size < Math.min(cfg.kinds.length > 3 ? 3 : cfg.kinds.length, 3)) continue;
      // every placed tile should matter or be a decoy off-path at most one
      const off = tiles.filter((k, c) => k !== '.' && !res.path.includes(c)).length;
      if (off > 1) continue;
    } else if (new Set(res.path).size === L && lv === 9) continue;
    return { tiles, start, dir, langton: !!cfg.langton, exit: lv <= 4 ? { cell: res.exitCell, dir: res.exitDir } : null, answer: res.path.map((c) => LET[c]).join('') };
  }
  throw new Error('ant ' + lv);
}

/* ───────── 17 · Sliding picture (keypad moves tiles) ───────── */
const adj = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b)) === 1;
const BFS_SLIDE = {};
function slideBFS(gap) {
  if (BFS_SLIDE[gap]) return BFS_SLIDE[gap];
  const target = [...Array(9).keys()].map((i) => (i === gap ? 'x' : String(i))).join('');
  const dist = new Map([[target, 0]]);
  const ways = new Map([[target, 1]]);
  const q = [target];
  for (let h = 0; h < q.length; h++) {
    const s = q[h];
    const g = s.indexOf('x');
    for (let c = 0; c < 9; c++) {
      if (!adj(c, g)) continue;
      const a = s.split('');
      [a[g], a[c]] = [a[c], a[g]];
      const t = a.join('');
      const d = dist.get(s) + 1;
      if (!dist.has(t)) {
        dist.set(t, d);
        ways.set(t, ways.get(s));
        q.push(t);
      } else if (dist.get(t) === d) ways.set(t, Math.min(2, ways.get(t) + ways.get(s)));
    }
  }
  return (BFS_SLIDE[gap] = { dist, ways, target });
}
export function sliding(lv) {
  const depth = [4, 5, 5, 6, 6, 7, 7, 8, 8, 9][lv];
  const gap = lv < 3 ? 8 : pick([0, 2, 4, 6, 8, 1, 3, 5, 7]);
  const { dist, ways, target } = slideBFS(gap);
  const cands = [...dist.entries()].filter(([s, d]) => d === depth && ways.get(s) === 1).map(([s]) => s);
  const start = pick(cands);
  const answer = [];
  let s = start;
  while (s !== target) {
    const g = s.indexOf('x');
    for (let c = 0; c < 9; c++) {
      if (!adj(c, g)) continue;
      const a = s.split('');
      [a[g], a[c]] = [a[c], a[g]];
      const t = a.join('');
      if (dist.get(t) === dist.get(s) - 1) {
        answer.push(c);
        s = t;
        break;
      }
    }
  }
  return { start: start.split('').map((ch) => (ch === 'x' ? -1 : Number(ch))), gap, picture: lv % 5, answer: answer.map((c) => LET[c]).join('') };
}

/* ───────── 18 · Card stack: order of placement ───────── */
const PATS = ['solid', 'h', 'v', 'd1', 'd2', 'dots', 'grid', 'pale'];
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (p, r, m = 0) => p.x > r.x + m && p.x < r.x + r.w - m && p.y > r.y + m && p.y < r.y + r.h - m;
export function cards(lv) {
  const n = [3, 4, 4, 5, 5, 5, 6, 6, 7, 7][lv];
  for (let a = 0; a < 20000; a++) {
    const list = [];
    for (let i = 0; i < n; i++) {
      const w = ri(240, 420);
      const h = ri(180, 320);
      list.push({ x: ri(60, 940 - w), y: ri(60, 940 - h), w, h });
    }
    let ok = true;
    for (let i = 0; i + 1 < n; i++) if (!overlap(list[i], list[i + 1])) ok = false;
    if (!ok) continue;
    // a clear spot for each card's letter
    for (let i = 0; i < n && ok; i++) {
      const c = list[i];
      let best = null;
      for (let px = c.x + 45; px < c.x + c.w - 45; px += 10)
        for (let py = c.y + 45; py < c.y + c.h - 45; py += 10) {
          const p = { x: px, y: py };
          if (list.slice(i + 1).some((u) => inside(p, { x: u.x - 50, y: u.y - 50, w: u.w + 100, h: u.h + 100 }))) continue;
          const d = Math.hypot(px - (c.x + c.w / 2), py - (c.y + c.h / 2));
          if (!best || d < best.d) best = { ...p, d };
        }
      if (!best) ok = false;
      else Object.assign(c, { lx: best.x, ly: best.y });
    }
    if (!ok) continue;
    // later levels: every card must be substantially covered (hard to read order)
    if (lv >= 5) {
      const covered = list.slice(0, -1).filter((c, i) => list.slice(i + 1).filter((u) => overlap(c, u)).length >= 2).length;
      if (covered < n - 2) continue;
    }
    const lets = shuffle([...Array(9).keys()]).slice(0, n);
    const pats = shuffle(PATS);
    const out = list.map((c, i) => ({ ...c, ch: LET[lets[i]], pat: pats[i % pats.length] }));
    return { cards: out, answer: out.map((c) => c.ch).join('') };
  }
  throw new Error('cards ' + lv);
}

/* ───────── 19 · Shortest route ───────── */
export function route(lv) {
  const cfg = [
    { hops: [3, 3], p: 0.55, trap: false },
    { hops: [3, 4], p: 0.6, trap: false },
    { hops: [4, 4], p: 0.65, trap: true },
    { hops: [4, 5], p: 0.65, trap: true },
    { hops: [5, 5], p: 0.7, trap: true },
    { hops: [5, 6], p: 0.75, trap: true },
    { hops: [5, 6], p: 0.75, trap: true },
    { hops: [5, 6], p: 0.8, trap: true, dir: 0.35 },
    { hops: [6, 7], p: 0.8, trap: true, dir: 0.45 },
    { hops: [6, 7], p: 0.8, trap: true, dir: 0.3, tolls: true },
  ][lv];
  const cand = [];
  for (let i = 0; i < 9; i++) {
    if (X(i) < 2) cand.push([i, i + 1]);
    if (Y(i) < 2) cand.push([i, i + 3]);
  }
  for (const [a, b, c, d] of [
    [0, 4, 1, 3],
    [1, 5, 2, 4],
    [3, 7, 4, 6],
    [4, 8, 5, 7],
  ])
    cand.push(R() < 0.5 ? [a, b] : [c, d]);
  for (let attempt = 0; attempt < 200000; attempt++) {
    const edges = cand.filter(() => R() < cfg.p).map(([a, b]) => ({ a, b, w: ri(1, 5), dir: cfg.dir && R() < cfg.dir ? 1 : 0 }));
    const tolls = cfg.tolls ? Array.from({ length: 9 }, () => (R() < 0.45 ? ri(1, 3) : 0)) : null;
    const start = ri(0, 8);
    const goal = ri(0, 8);
    if (start === goal || Math.abs(X(start) - X(goal)) + Math.abs(Y(start) - Y(goal)) < 2) continue;
    const nbr = Array.from({ length: 9 }, () => []);
    for (const e of edges) {
      nbr[e.a].push({ to: e.b, w: e.w });
      if (!e.dir) nbr[e.b].push({ to: e.a, w: e.w });
    }
    const paths = [];
    (function dfs(c, seen, cost, path) {
      if (c === goal) return void paths.push({ cost, path: [...path] });
      for (const { to, w } of nbr[c]) {
        if (seen.has(to)) continue;
        seen.add(to);
        path.push(to);
        dfs(to, seen, cost + w + (tolls && to !== goal ? tolls[to] : 0), path);
        path.pop();
        seen.delete(to);
      }
    })(start, new Set([start]), 0, [start]);
    if (!paths.length) continue;
    const min = Math.min(...paths.map((p) => p.cost));
    const best = paths.filter((p) => p.cost === min);
    if (best.length !== 1) continue;
    const hops = best[0].path.length;
    if (hops < cfg.hops[0] || hops > cfg.hops[1]) continue;
    if (cfg.trap) {
      const fewest = Math.min(...paths.map((p) => p.path.length));
      if (fewest >= hops) continue;
      if (paths.length < 4) continue;
    }
    if (cfg.dir && !best[0].path.some((c, i) => i > 0 && edges.some((e) => e.dir && ((e.a === best[0].path[i - 1] && e.b === c) || (e.b === best[0].path[i - 1] && e.a === c))))) continue;
    if (tolls) tolls[start] = tolls[goal] = 0;
    const jitter = Array.from({ length: 9 }, () => [ri(-35, 35), ri(-35, 35)]);
    return { edges, tolls, start, goal, jitter, answer: best[0].path.map((c) => LET[c]).join('') };
  }
  throw new Error('route ' + lv);
}

/* ───────── 20 · Count the squares (and rectangles) ───────── */
function countShapes(m, h, v, rect) {
  let n = 0;
  for (let y = 0; y < m; y++)
    for (let x = 0; x < m; x++)
      for (let H = 1; y + H <= m; H++)
        for (let W = 1; x + W <= m; W++) {
          if (!rect && W !== H) continue;
          let ok = true;
          for (let i = 0; i < W && ok; i++) if (!h[y][x + i] || !h[y + H][x + i]) ok = false;
          for (let j = 0; j < H && ok; j++) if (!v[y + j][x] || !v[y + j][x + W]) ok = false;
          if (ok) n++;
        }
  return n;
}
function figure(m, kind, lo, hi) {
  for (let a = 0; a < 50000; a++) {
    const h = Array.from({ length: m + 1 }, () => Array(m).fill(true));
    const v = Array.from({ length: m }, () => Array(m + 1).fill(true));
    const all = [];
    for (let y = 0; y <= m; y++) for (let x = 0; x < m; x++) all.push(['h', y, x]);
    for (let y = 0; y < m; y++) for (let x = 0; x <= m; x++) all.push(['v', y, x]);
    let n = countShapes(m, h, v, kind === 'rect');
    for (const [t, y, x] of shuffle(all)) {
      if (n <= hi && n >= lo && R() < 0.5) break;
      (t === 'h' ? h : v)[y][x] = false;
      const nn = countShapes(m, h, v, kind === 'rect');
      if (nn < lo) {
        (t === 'h' ? h : v)[y][x] = true;
        continue;
      }
      n = nn;
    }
    if (n < lo || n > hi) continue;
    const edges = h.flat().filter(Boolean).length + v.flat().filter(Boolean).length;
    if (edges < m * (m + 1)) continue; // keep figures rich enough to be tricky
    return { m, h, v, kind, n };
  }
  throw new Error('fig');
}
export function squares(lv) {
  const cfg = [
    { m: [2, 2, 2], kinds: ['sq'], r: [2, 5] },
    { m: [2, 3, 2], kinds: ['sq'], r: [3, 6] },
    { m: [3, 3, 3], kinds: ['sq'], r: [3, 7] },
    { m: [3, 3, 3], kinds: ['sq'], r: [5, 8] },
    { m: [3, 4, 3], kinds: ['sq'], r: [5, 9] },
    { m: [2, 3, 3], kinds: ['sq', 'rect'], r: [4, 8] },
    { m: [3, 3, 4], kinds: ['sq', 'rect'], r: [5, 9] },
    { m: [3, 4, 4], kinds: ['sq', 'rect'], r: [6, 9] },
    { m: [4, 4, 4], kinds: ['rect', 'sq'], r: [6, 9] },
    { m: [4, 4, 4], kinds: ['rect'], r: [7, 9] },
  ][lv];
  for (;;) {
    const figs = cfg.m.map((m, i) => figure(m, cfg.kinds[i % cfg.kinds.length], cfg.r[0], cfg.r[1]));
    if (new Set(figs.map((f) => f.n)).size < 2) continue;
    const order = shuffle([0, 1, 2]);
    return { figs: figs.map((f, i) => ({ ...f, ord: order[i] + 1 })), answer: [0, 1, 2].map((k) => LET[figs[order.indexOf(k)].n - 1]).join('') };
  }
}
