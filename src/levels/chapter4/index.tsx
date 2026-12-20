/**
 * Chapter 4 — Paths, Arrows & Grid Navigation
 * Every answer is a walk across the 3×3 (= the keypad).
 */
import { useMemo, useState } from 'react';
import { Draggable, type Point } from '../../primitives/Draggable';
import { Lens } from '../../primitives/MaskReveal';
import { useClock } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { Arrow, GRAY, INK, Ink, LETTERS9, PAPER, Pips, Scene, Tap, cell, li, rng, roughRect, seq } from '../kit';

/* ── 31 · Snail Trail ────────────────────────────────────────────
   The slime only glints under the lamp. Old slime is faint, fresh slime
   is bright, and the snail sits at the end: C B E H G. */
const L31_PATH = ['C', 'B', 'E', 'H', 'G'].map((l) => cell(li(l), 500, 470, 200));
function L31({ isSolved }: LevelProps) {
  const segs = L31_PATH.slice(1).map((p, i) => {
    const a = L31_PATH[i];
    const mx = (a.x + p.x) / 2 + (i % 2 ? 40 : -40);
    const my = (a.y + p.y) / 2 + (i % 2 ? -30 : 30);
    return { d: `M${a.x} ${a.y} Q${mx} ${my} ${p.x} ${p.y}`, k: (i + 1) / 4 };
  });
  const g = L31_PATH[4];
  return (
    <Scene dark>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 500, 470, 200);
        return <ellipse key={i} cx={p.x} cy={p.y} rx={34} ry={24} fill="#2c2c2c" />;
      })}
      <Lens
        initial={{ x: 760, y: 820 }}
        r={130}
        disabled={isSolved}
        reveal={
          <g>
            <rect x={0} y={0} width={1000} height={1000} fill="#3a3a3a" />
            {Array.from({ length: 9 }, (_, i) => {
              const p = cell(i, 500, 470, 200);
              return <ellipse key={i} cx={p.x} cy={p.y} rx={34} ry={24} fill="#6a6a6a" />;
            })}
            {segs.map((s, i) => (
              <g key={i}>
                <path d={s.d} stroke={PAPER} strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.15 + s.k * 0.6} />
                <path d={s.d} stroke="#fff" strokeWidth={4} fill="none" strokeDasharray="3 16" opacity={0.2 + s.k * 0.8} />
              </g>
            ))}
          </g>
        }
      >
        <circle r={130} fill="none" stroke="#777" strokeWidth={8} />
        <path d="M92 92 L150 150" stroke="#777" strokeWidth={22} strokeLinecap="round" />
      </Lens>
      {/* the snail, always visible */}
      <g transform={`translate(${g.x} ${g.y})`} style={{ pointerEvents: 'none' }}>
        <path d="M-70 20 Q-20 32 34 22 Q52 18 56 0 L46 -4 Q40 10 20 10 L-60 10 Z" fill="#cfcac0" />
        <circle cx={0} cy={-18} r={36} fill="#cfcac0" />
        <path d="M0 -18 m-22 0 a22 22 0 1 1 22 22 a14 14 0 1 1 -14 -14" fill="none" stroke="#0e0e0e" strokeWidth={5} />
        <path d="M50 0 l14 -26 M54 2 l22 -16" stroke="#cfcac0" strokeWidth={4} strokeLinecap="round" />
      </g>
    </Scene>
  );
}

/* ── 32 · Knight's Hoofprints ────────────────────────────────────
   The knight only moves in L-jumps. It starts on A and left prints on B,
   F, G. Find its walk: A F G B. */
const L32_C = { x: 500, y: 520, s: 190 };
const KNIGHT = [
  [1, 2],
  [2, 1],
  [-1, 2],
  [-2, 1],
  [1, -2],
  [2, -1],
  [-1, -2],
  [-2, -1],
];
const legal = (i: number) =>
  KNIGHT.map(([dx, dy]) => [(i % 3) + dx, Math.floor(i / 3) + dy])
    .filter(([x, y]) => x >= 0 && x < 3 && y >= 0 && y < 3)
    .map(([x, y]) => y * 3 + x);
function Horseshoe({ x, y }: Point) {
  return <path d={`M${x - 22} ${y + 26} V${y - 4} A22 22 0 0 1 ${x + 22} ${y - 4} V${y + 26}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" opacity={0.45} />;
}
function L32({ isSolved }: LevelProps) {
  const [at, setAt] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const targets = legal(at).map((i) => ({ ...cell(i, L32_C.x, L32_C.y, L32_C.s), radius: 85, i }));
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L32_C.x, L32_C.y, L32_C.s);
        return <rect key={i} x={p.x - 95} y={p.y - 95} width={190} height={190} fill={(i % 2 ? '#cfcac0' : PAPER)} stroke={INK} strokeWidth={3} />;
      })}
      {['B', 'F', 'G'].map((l) => (
        <Horseshoe key={l} {...cell(li(l), L32_C.x, L32_C.y, L32_C.s)} />
      ))}
      {visited.slice(0, -1).map((v, i) => {
        const p = cell(v, L32_C.x, L32_C.y, L32_C.s);
        return <path key={i} d={`M${p.x - 60} ${p.y + 60} l20 -20 m-20 0 l20 20`} stroke={INK} strokeWidth={5} opacity={0.5} />;
      })}
      <Draggable
        initial={cell(0, L32_C.x, L32_C.y, L32_C.s)}
        snapTargets={targets}
        returnIfMissed
        disabled={isSolved}
        onDrop={(_, k) => {
          if (k === null) return;
          const next = targets[k].i;
          setAt(next);
          setVisited((v) => [...v, next]);
        }}
      >
        <Ink lift>
          <path d="M-46 70 H46 L40 44 H-40 Z" fill={INK} />
          <path d="M-30 44 Q-36 0 -6 -26 Q-34 -30 -40 -6 L-52 -18 Q-40 -64 8 -70 L14 -84 L26 -66 Q52 -40 36 44 Z" fill={INK} />
          <circle cx={-8} cy={-44} r={5} fill={PAPER} />
          <rect x={-60} y={-90} width={120} height={170} fill="transparent" />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 33 · The Ant's Rule ─────────────────────────────────────────
   The key (top-left): an ant walks straight and turns right at a pebble.
   Start at G facing up, reach the anthill: G D E F I. */
function Pebble({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path d={`M${x - 30 * s} ${y + 6 * s} Q${x - 30 * s} ${y - 22 * s} ${x} ${y - 22 * s} Q${x + 32 * s} ${y - 20 * s} ${x + 28 * s} ${y + 8 * s} Q${x + 20 * s} ${y + 22 * s} ${x - 4 * s} ${y + 20 * s} Q${x - 28 * s} ${y + 20 * s} ${x - 30 * s} ${y + 6 * s} Z`} fill={INK} />;
}
function Ant({ x, y, rot = 0, s = 1 }: { x: number; y: number; rot?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={-22} rx={9} ry={10} fill={INK} />
      <ellipse cx={0} cy={-2} rx={8} ry={10} fill={INK} />
      <ellipse cx={0} cy={22} rx={11} ry={16} fill={INK} />
      {[-8, 0, 8].map((yy) => (
        <path key={yy} d={`M-24 ${yy - 6} L0 ${yy} L24 ${yy - 6}`} stroke={INK} strokeWidth={3} fill="none" />
      ))}
      <path d="M-4 -30 l-10 -14 M4 -30 l10 -14" stroke={INK} strokeWidth={3} />
    </g>
  );
}
function L33(_: LevelProps) {
  const C = { x: 540, y: 480, s: 180 };
  return (
    <Scene>
      {/* legend */}
      <g opacity={0.85}>
        <rect x={40} y={40} width={230} height={190} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" />
        <Ant x={90} y={190} s={0.6} />
        <path d="M90 160 V100 H220" stroke={INK} strokeWidth={5} fill="none" strokeDasharray="10 8" />
        <Arrow x1={180} y1={100} x2={230} y2={100} sw={5} head={14} />
        <Pebble x={90} y={92} s={0.55} />
      </g>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, C.x, C.y, C.s);
        return <rect key={i} x={p.x - 88} y={p.y - 88} width={176} height={176} rx={10} fill="#ddd8ce" />;
      })}
      {['D', 'F', 'B'].map((l) => (
        <Pebble key={l} {...cell(li(l), C.x, C.y, C.s)} />
      ))}
      <Ant {...cell(li('G'), C.x, C.y, C.s)} />
      <g transform={`translate(${C.x + C.s} ${C.y + C.s * 2})`}>
        <path d="M-70 40 Q0 -40 70 40 Z" fill={INK} />
        <ellipse cx={0} cy={22} rx={12} ry={8} fill={PAPER} />
      </g>
    </Scene>
  );
}

/* ── 34 · Pull It Taut ───────────────────────────────────────────
   A tangle of string from a knot. Pull the end out until it is taut; it
   wraps the pegs in order: E B G F. */
const L34_C = { x: 500, y: 470, s: 170 };
const L34_ROUTE = ['E', 'B', 'G', 'F'].map((l) => cell(li(l), L34_C.x, L34_C.y, L34_C.s));
const L34_T = { x: 880, y: 380 };
const N34 = 64;
const L34_TANGLE = (() => {
  const r = rng(3434);
  return Array.from({ length: N34 }, () => ({ x: 280 + r() * 440, y: 260 + r() * 430 }));
})();
function routeSample(end: Point, n: number) {
  const pts = [...L34_ROUTE, end];
  const lens = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  const total = lens.reduce((a, b) => a + b, 0);
  return Array.from({ length: n }, (_, k) => {
    let d = (k / (n - 1)) * total;
    for (let i = 0; i < lens.length; i++) {
      if (d <= lens[i] || i === lens.length - 1) {
        const t = Math.min(1, d / lens[i]);
        return { x: pts[i].x + (pts[i + 1].x - pts[i].x) * t, y: pts[i].y + (pts[i + 1].y - pts[i].y) * t };
      }
      d -= lens[i];
    }
    return end;
  });
}
function L34({ isSolved }: LevelProps) {
  const [h, setH] = useState<Point>({ x: 170, y: 870 });
  const k = Math.pow(Math.max(0, Math.min(1, 1 - Math.hypot(h.x - L34_T.x, h.y - L34_T.y) / 520)), 1.6);
  const taut = routeSample(h, N34);
  const pts = taut.map((p, i) => (i === 0 ? p : i === N34 - 1 ? h : { x: L34_TANGLE[i].x + (p.x - L34_TANGLE[i].x) * k, y: L34_TANGLE[i].y + (p.y - L34_TANGLE[i].y) * k }));
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) d += ` Q${pts[i].x} ${pts[i].y} ${(pts[i].x + pts[i + 1].x) / 2} ${(pts[i].y + pts[i + 1].y) / 2}`;
  d += ` L${h.x} ${h.y}`;
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L34_C.x, L34_C.y, L34_C.s);
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={16} fill="#6b5a48" stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <path d={d} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
      <circle cx={L34_ROUTE[0].x} cy={L34_ROUTE[0].y} r={20} fill={INK} />
      <circle cx={L34_T.x} cy={L34_T.y} r={8} fill={INK} opacity={0.3} />
      <Draggable initial={h} snapTargets={[{ ...L34_T, radius: 40 }]} disabled={isSolved} onMove={setH}>
        <Ink lift>
          <path d="M-14 -24 L14 -24 L22 26 L-22 26 Z" fill={INK} />
          <circle cy={-30} r={10} fill="none" stroke={INK} strokeWidth={5} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 35 · Hedge Maze ─────────────────────────────────────────────
   Enter at D, leave by C. The lever swaps two gates; only one setting
   lets you through: D E B C. */
const L35_OPEN = ['A-D', 'D-E', 'B-C', 'H-I', 'F-I', 'G-H'];
function L35({ isSolved }: LevelProps) {
  const [lever, setLever] = useState(false);
  const C = { x: 480, y: 500, s: 200 };
  const open = new Set([...L35_OPEN, lever ? 'B-E' : 'E-H']);
  const walls: string[] = [];
  for (let i = 0; i < 9; i++) {
    const x = i % 3;
    const y = Math.floor(i / 3);
    const p = cell(i, C.x, C.y, C.s);
    if (x < 2) {
      const key = [LETTERS9[i], LETTERS9[i + 1]].sort().join('-');
      if (!open.has(key)) walls.push(`M${p.x + 100} ${p.y - 100} V${p.y + 100}`);
    }
    if (y < 2) {
      const key = [LETTERS9[i], LETTERS9[i + 3]].sort().join('-');
      if (!open.has(key) && key !== 'B-E' && key !== 'E-H') walls.push(`M${p.x - 100} ${p.y + 100} H${p.x + 100}`);
    }
  }
  const gate = (key: string, x: number, y: number) => {
    const isOpen = open.has(key);
    return (
      <g key={key}>
        <circle cx={x - 100} cy={y} r={9} fill={INK} />
        <circle cx={x + 100} cy={y} r={9} fill={INK} />
        {isOpen ? (
          <path d={`M${x - 100} ${y} l20 -70 M${x - 92} ${y - 30} l0 0`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        ) : (
          <path d={`M${x - 100} ${y} H${x + 100} M${x - 60} ${y - 10} v20 M${x - 20} ${y - 10} v20 M${x + 20} ${y - 10} v20 M${x + 60} ${y - 10} v20`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
        )}
      </g>
    );
  };
  return (
    <Scene>
      <g stroke="#2f3a2a" strokeWidth={30} strokeLinecap="round" fill="none" filter="url(#ink-wobble)">
        <path d={`M${C.x - 300} ${C.y - 300} H${C.x + 100} M${C.x + 300} ${C.y - 300} V${C.y + 300} H${C.x - 300} V${C.y + 100} M${C.x - 300} ${C.y - 100} V${C.y - 300}`} />
        <path d={walls.join(' ')} />
      </g>
      {gate('B-E', C.x, C.y - 100)}
      {gate('E-H', C.x, C.y + 100)}
      <Arrow x1={C.x - 420} y1={C.y} x2={C.x - 320} y2={C.y} sw={10} />
      <path d={`M${C.x + 200} ${C.y - 300} V${C.y - 400} M${C.x + 200} ${C.y - 400} l50 18 l-50 18`} stroke={INK} strokeWidth={6} fill={INK} />
      <Tap
        disabled={isSolved}
        onTap={() => {
          Sound.snap();
          setLever((l) => !l);
        }}
      >
        <g transform="translate(860 880)">
          <rect x={-50} y={-10} width={100} height={40} rx={8} fill={INK} />
          <path d={lever ? 'M0 0 L40 -70' : 'M0 0 L-40 -70'} stroke={INK} strokeWidth={10} strokeLinecap="round" />
          <circle cx={lever ? 40 : -40} cy={-70} r={16} fill={INK} />
          <rect x={-70} y={-100} width={140} height={140} fill="transparent" />
        </g>
      </Tap>
    </Scene>
  );
}

/* ── 36 · Bank Shot ──────────────────────────────────────────────
   The ball leaves D heading up-right and bounces like light off the
   cushions (see key) until it drops in the pocket: D B F H. */
function L36(_: LevelProps) {
  const C = { x: 520, y: 500, s: 190 };
  const d = cell(3, C.x, C.y, C.s);
  return (
    <Scene>
      <g opacity={0.8}>
        <rect x={40} y={40} width={200} height={160} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" />
        <path d="M60 180 L140 70 L220 180" stroke={INK} strokeWidth={5} fill="none" strokeDasharray="10 8" />
        <path d="M60 64 H220" stroke={INK} strokeWidth={10} />
      </g>
      <rect x={C.x - 300} y={C.y - 300} width={600} height={600} rx={30} fill="#3a3a3a" />
      <rect x={C.x - 285} y={C.y - 285} width={570} height={570} fill="#d4cfc4" />
      <g stroke={INK} strokeWidth={2} strokeDasharray="4 10" opacity={0.4}>
        <path d={`M${C.x - 95} ${C.y - 285} V${C.y + 285} M${C.x + 95} ${C.y - 285} V${C.y + 285} M${C.x - 285} ${C.y - 95} H${C.x + 285} M${C.x - 285} ${C.y + 95} H${C.x + 285}`} />
      </g>
      <ellipse cx={C.x} cy={C.y + 292} rx={46} ry={22} fill={INK} />
      <g>
        <path d={`M${d.x - 40} ${d.y + 40} L${d.x - 90} ${d.y + 90} M${d.x - 24} ${d.y + 54} L${d.x - 64} ${d.y + 94} M${d.x - 54} ${d.y + 24} L${d.x - 94} ${d.y + 64}`} stroke={INK} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
        <circle cx={d.x} cy={d.y} r={30} fill={INK} />
        <circle cx={d.x - 9} cy={d.y - 9} r={7} fill={PAPER} opacity={0.6} />
      </g>
    </Scene>
  );
}

/* ── 37 · The Torn Map ───────────────────────────────────────────
   Five torn strips; the tears only fit one way. Start on the footprint
   (H) and stop after each move: ↑2 B, →1 C, ↓1 F, ←2 D. */
const L37_PROF = (() => {
  const r = rng(3737);
  return Array.from({ length: 4 }, () => Array.from({ length: 9 }, (_, j) => (j === 0 || j === 8 ? 0 : (r() - 0.5) * 26)));
})();
function stripPath(left: number[] | null, right: number[] | null) {
  const ys = Array.from({ length: 9 }, (_, j) => -110 + j * (220 / 8));
  const R = ys.map((y, j) => `${75 + (right ? right[j] : 0)} ${y}`);
  const L = ys.map((y, j) => `${-75 + (left ? left[j] : 0)} ${y}`).reverse();
  return `M${R.join(' L')} L${L.join(' L')} Z`;
}
const L37_PIECES = [
  { kind: 'start' as const },
  { kind: 'move' as const, dir: 'U', n: 2 },
  { kind: 'move' as const, dir: 'R', n: 1 },
  { kind: 'move' as const, dir: 'D', n: 1 },
  { kind: 'move' as const, dir: 'L', n: 2 },
].map((p, i) => ({ ...p, path: stripPath(i === 0 ? null : L37_PROF[i - 1], i === 4 ? null : L37_PROF[i]) }));
const L37_START = [
  { x: 640, y: 220 },
  { x: 180, y: 380 },
  { x: 820, y: 330 },
  { x: 400, y: 200 },
  { x: 560, y: 430 },
];
const L37_SLOTS = [200, 350, 500, 650, 800].map((x) => ({ x, y: 760, radius: 70 }));
function L37({ isSolved }: LevelProps) {
  const dirVec: Record<string, [number, number]> = { U: [0, -1], R: [1, 0], D: [0, 1], L: [-1, 0] };
  return (
    <Scene>
      <rect x={120} y={645} width={760} height={230} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 10" opacity={0.35} />
      {L37_PIECES.map((p, i) => (
        <Draggable key={i} initial={L37_START[i]} snapTargets={L37_SLOTS} disabled={isSolved}>
          <g filter="url(#ink-lift)">
            <path d={p.path} fill="#e3d9c3" stroke="#8a7a5c" strokeWidth={3} />
            {p.kind === 'start' ? (
              <g>
                {Array.from({ length: 9 }, (_, k) => {
                  const q = cell(k, 0, -10, 40);
                  return <rect key={k} x={q.x - 18} y={q.y - 18} width={36} height={36} fill="none" stroke={INK} strokeWidth={2} />;
                })}
                <path d="M-6 28 q-8 -14 0 -26 q10 -6 12 8 q0 14 -12 18 Z M-2 44 a5 5 0 1 0 0.1 0" fill={INK} transform="translate(0 -4) scale(0.8)" />
              </g>
            ) : (
              <g>
                <Arrow x1={-dirVec[p.dir][0] * 40} y1={-30 - dirVec[p.dir][1] * 40} x2={dirVec[p.dir][0] * 40} y2={-30 + dirVec[p.dir][1] * 40} sw={10} head={20} />
                <Pips x={0} y={55} n={p.n} size={44} />
              </g>
            )}
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 38 · Footprints in Snow ─────────────────────────────────────
   Snow keeps falling, filling old prints. Oldest to newest: C E D G. */
const L38_PRINTS = [
  { l: 'C', age: 3, rot: 230 },
  { l: 'E', age: 2, rot: 270 },
  { l: 'D', age: 1, rot: 180 },
  { l: 'G', age: 0, rot: 180 },
];
function L38(_: LevelProps) {
  const t = useClock(true);
  const C = { x: 500, y: 500, s: 210 };
  const flakes = useMemo(() => {
    const r = rng(3838);
    return Array.from({ length: 60 }, () => ({ x: r() * 1000, y: r() * 1000, v: 30 + r() * 40, s: 2 + r() * 3 }));
  }, []);
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, C.x, C.y, C.s);
        return <path key={i} d={roughRect(p.x - 98, p.y - 98, 196, 196, i + 5, 4, 30)} fill="#f4f2ee" stroke="#b9b5ad" strokeWidth={3} />;
      })}
      {L38_PRINTS.map((pr, k) => {
        const p = cell(li(pr.l), C.x, C.y, C.s);
        const r = rng(k + 11);
        return (
          <g key={pr.l} transform={`translate(${p.x} ${p.y}) rotate(${pr.rot})`}>
            <path d="M-26 -60 Q-34 -10 -22 20 L22 20 Q34 -10 26 -60 Q0 -78 -26 -60 Z M-20 32 H20 L18 62 Q0 72 -18 62 Z" fill="#4a4a4a" opacity={1 - pr.age * 0.2} />
            {Array.from({ length: pr.age * 22 }, (_, j) => (
              <circle key={j} cx={(r() - 0.5) * 52} cy={-60 + r() * 120} r={3 + r() * 4} fill="#f4f2ee" />
            ))}
          </g>
        );
      })}
      {flakes.map((f, i) => (
        <circle key={i} cx={(f.x + Math.sin(t + i) * 20) % 1000} cy={(f.y + t * f.v) % 1000} r={f.s} fill="#ffffff" stroke="#b9b5ad" strokeWidth={0.6} />
      ))}
    </Scene>
  );
}

/* ── 39 · Railway ────────────────────────────────────────────────
   Tap tiles to turn them until the line runs from the left edge to the
   right. The train then calls at B, D, H. */
type Side = 'N' | 'E' | 'S' | 'W';
const ROT: Record<Side, Side> = { N: 'E', E: 'S', S: 'W', W: 'N' };
const OPP: Record<Side, Side> = { N: 'S', S: 'N', E: 'W', W: 'E' };
const L39_TILES: ({ type: 'straight' | 'curve'; start: number } | null)[] = [
  { type: 'straight', start: 0 },
  { type: 'curve', start: 1 },
  null,
  { type: 'curve', start: 3 },
  { type: 'curve', start: 0 },
  null,
  { type: 'curve', start: 2 },
  { type: 'straight', start: 0 },
  { type: 'straight', start: 1 },
];
const conn = (type: 'straight' | 'curve', r: number) => {
  let s: Side[] = type === 'straight' ? ['N', 'S'] : ['N', 'E'];
  for (let i = 0; i < r; i++) s = s.map((x) => ROT[x]);
  return s;
};
function L39({ isSolved }: LevelProps) {
  const [rots, setRots] = useState(L39_TILES.map((t) => t?.start ?? 0));
  const C = { x: 500, y: 480, s: 200 };
  // follow the line from the left of A
  const route: number[] = [];
  let ok = false;
  {
    let i = 0;
    let from: Side = 'W';
    for (let guard = 0; guard < 12; guard++) {
      const t = L39_TILES[i];
      if (!t) break;
      const cs = conn(t.type, rots[i]);
      if (!cs.includes(from)) break;
      route.push(i);
      const out = cs.find((x) => x !== from)!;
      if (i === 8 && out === 'E') {
        ok = true;
        break;
      }
      const x = (i % 3) + (out === 'E' ? 1 : out === 'W' ? -1 : 0);
      const y = Math.floor(i / 3) + (out === 'S' ? 1 : out === 'N' ? -1 : 0);
      if (x < 0 || x > 2 || y < 0 || y > 2) break;
      i = y * 3 + x;
      from = OPP[out];
    }
  }
  const t = useClock(ok);
  const k = Math.min(route.length - 1, (t * 2.2) % (route.length + 1));
  const ki = Math.floor(k);
  const a = cell(route[ki] ?? 0, C.x, C.y, C.s);
  const b = cell(route[Math.min(route.length - 1, ki + 1)] ?? 0, C.x, C.y, C.s);
  const train = { x: a.x + (b.x - a.x) * (k - ki), y: a.y + (b.y - a.y) * (k - ki) };
  const half = 100;
  const sideXY = (s: Side) => ({ N: [0, -half], S: [0, half], E: [half, 0], W: [-half, 0] })[s];
  return (
    <Scene>
      <Arrow x1={C.x - 420} y1={C.y - 200} x2={C.x - 310} y2={C.y - 200} sw={10} />
      <Arrow x1={C.x + 310} y1={C.y + 200} x2={C.x + 420} y2={C.y + 200} sw={10} />
      {L39_TILES.map((tile, i) => {
        const p = cell(i, C.x, C.y, C.s);
        if (!tile)
          return (
            <g key={i}>
              <rect x={p.x - 96} y={p.y - 96} width={192} height={192} fill="#cfcac0" />
              <path d={`M${p.x - 50} ${p.y + 30} Q${p.x - 40} ${p.y - 40} ${p.x + 10} ${p.y - 30} Q${p.x + 60} ${p.y - 20} ${p.x + 50} ${p.y + 30} Z`} fill="#6a6a6a" />
            </g>
          );
        const [s1, s2] = conn(tile.type, rots[i]);
        const [x1, y1] = sideXY(s1);
        const [x2, y2] = sideXY(s2);
        const on = ok || route.includes(i);
        return (
          <Tap
            key={i}
            disabled={isSolved || ok}
            onTap={() => {
              Sound.key();
              setRots((r) => r.map((v, j) => (j === i ? (v + 1) % 4 : v)));
            }}
          >
            <rect x={p.x - 96} y={p.y - 96} width={192} height={192} fill="#ebe7df" stroke={INK} strokeWidth={3} />
            <path d={`M${p.x + x1} ${p.y + y1} Q${p.x} ${p.y} ${p.x + x2} ${p.y + y2}`} stroke={on && ok ? INK : '#555'} strokeWidth={on && ok ? 26 : 20} fill="none" />
            <path d={`M${p.x + x1} ${p.y + y1} Q${p.x} ${p.y} ${p.x + x2} ${p.y + y2}`} stroke={PAPER} strokeWidth={6} strokeDasharray="10 14" fill="none" />
          </Tap>
        );
      })}
      {['B', 'D', 'H'].map((l) => {
        const p = cell(li(l), C.x, C.y, C.s);
        return (
          <g key={l} transform={`translate(${p.x + 58} ${p.y - 58})`} style={{ pointerEvents: 'none' }}>
            <path d="M-22 12 V-6 L0 -24 L22 -6 V12 Z" fill={INK} />
            <rect x={-6} y={0} width={12} height={12} fill={PAPER} />
          </g>
        );
      })}
      {ok ? <rect x={train.x - 24} y={train.y - 16} width={48} height={32} rx={8} fill={INK} stroke={PAPER} strokeWidth={4} /> : null}
    </Scene>
  );
}

/* ── 40 · Laser & Mirrors ────────────────────────────────────────
   Tap mirrors to flip them until the beam reaches the eye. The mirrors it
   touches, in order: E B A G I. */
const L40_MIRRORS: Record<string, '/' | '\\'> = { B: '/', A: '\\', G: '\\', E: '\\', I: '\\' };
const DIRS = { E: [1, 0], W: [-1, 0], N: [0, -1], S: [0, 1] } as const;
const REFL: Record<'/' | '\\', Record<string, keyof typeof DIRS>> = {
  '/': { E: 'N', N: 'E', W: 'S', S: 'W' },
  '\\': { E: 'S', S: 'E', W: 'N', N: 'W' },
};
function L40({ isSolved }: LevelProps) {
  const [m, setM] = useState(L40_MIRRORS);
  const C = { x: 500, y: 500, s: 190 };
  const pts: Point[] = [{ x: C.x - 330, y: C.y }];
  let x = 0;
  let y = 1;
  let d: keyof typeof DIRS = 'E';
  for (let st = 0; st < 30 && x >= 0 && x < 3 && y >= 0 && y < 3; st++) {
    const l = LETTERS9[y * 3 + x];
    if (m[l]) {
      pts.push(cell(y * 3 + x, C.x, C.y, C.s));
      d = REFL[m[l]][d];
    }
    x += DIRS[d][0];
    y += DIRS[d][1];
  }
  const last = { x: C.x + (x - 1) * C.s, y: C.y + (y - 1) * C.s };
  const exitPt = { x: last.x - DIRS[d][0] * 60, y: last.y - DIRS[d][1] * 60 };
  pts.push(exitPt);
  const win = x === 2 && y === -1;
  return (
    <Scene>
      <rect x={C.x - 285} y={C.y - 285} width={570} height={570} fill="none" stroke={INK} strokeWidth={4} />
      <g stroke={INK} strokeWidth={2} strokeDasharray="4 10" opacity={0.35}>
        <path d={`M${C.x - 95} ${C.y - 285} V${C.y + 285} M${C.x + 95} ${C.y - 285} V${C.y + 285} M${C.x - 285} ${C.y - 95} H${C.x + 285} M${C.x - 285} ${C.y + 95} H${C.x + 285}`} />
      </g>
      <rect x={C.x - 390} y={C.y - 30} width={70} height={60} rx={8} fill={INK} />
      <g transform={`translate(${C.x + 190} ${C.y - 340})`}>
        <path d="M-44 0 Q0 -36 44 0 Q0 36 -44 0 Z" fill={win ? INK : PAPER} stroke={INK} strokeWidth={5} />
        <circle r={14} fill={win ? PAPER : INK} />
      </g>
      <path d={'M' + pts.map((p) => `${p.x} ${p.y}`).join(' L')} stroke={INK} strokeWidth={5} fill="none" strokeDasharray={win ? undefined : '14 8'} style={{ pointerEvents: 'none' }} />
      {Object.entries(m).map(([l, o]) => {
        const p = cell(li(l), C.x, C.y, C.s);
        return (
          <Tap
            key={l}
            disabled={isSolved}
            onTap={() => {
              Sound.key();
              setM((mm) => ({ ...mm, [l]: mm[l] === '/' ? '\\' : '/' }));
            }}
          >
            <rect x={p.x - 90} y={p.y - 90} width={180} height={180} fill="transparent" />
            <path d={o === '/' ? `M${p.x - 55} ${p.y + 55} L${p.x + 55} ${p.y - 55}` : `M${p.x - 55} ${p.y - 55} L${p.x + 55} ${p.y + 55}`} stroke={GRAY} strokeWidth={16} strokeLinecap="round" />
            <path d={o === '/' ? `M${p.x - 55} ${p.y + 55} L${p.x + 55} ${p.y - 55}` : `M${p.x - 55} ${p.y - 55} L${p.x + 55} ${p.y + 55}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </Tap>
        );
      })}
    </Scene>
  );
}

export const chapter4: LevelConfig[] = [
  { id: 31, chapter: 4, title: 'Snail Trail', solution: seq('CBEHG'), component: L31 },
  { id: 32, chapter: 4, title: "Knight's Hoofprints", solution: seq('AFGB'), component: L32 },
  { id: 33, chapter: 4, title: "The Ant's Rule", solution: seq('GDEFI'), component: L33 },
  { id: 34, chapter: 4, title: 'Pull It Taut', solution: seq('EBGF'), component: L34 },
  { id: 35, chapter: 4, title: 'Hedge Maze', solution: seq('DEBC'), component: L35 },
  { id: 36, chapter: 4, title: 'Bank Shot', solution: seq('DBFH'), component: L36 },
  { id: 37, chapter: 4, title: 'The Torn Map', solution: seq('BCFD'), component: L37 },
  { id: 38, chapter: 4, title: 'Footprints in Snow', solution: seq('CEDG'), component: L38 },
  { id: 39, chapter: 4, title: 'Railway', solution: seq('BDH'), component: L39 },
  { id: 40, chapter: 4, title: 'Laser & Mirrors', solution: seq('EBAGI'), component: L40 },
];
