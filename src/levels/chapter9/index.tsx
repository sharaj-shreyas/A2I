/**
 * Chapter 9 — Transformation & Growth (ScratchCanvas, state over time)
 */
import { useMemo, useRef, useState } from 'react';
import { Draggable, type Point } from '../../primitives/Draggable';
import { Scratch } from '../../primitives/ScratchCanvas';
import { useFrame } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { Arrow, INK, Ink, OrderDots, PAPER, Pips, SLetter, STROKES, Scene, Stairs, cell, li, polar, rng, roughCircle, roughRect, seq } from '../kit';

/* ── 81 · Watering Can ───────────────────────────────────────────
   Water every seed. Four grow into letter-plants; by their leaves
   (fewest first): E C A G. */
const L81_C = { x: 500, y: 560, s: 230 };
const L81_PLANT: Record<number, { ch: string; n: number }> = {
  [li('B')]: { ch: 'C', n: 2 },
  [li('D')]: { ch: 'G', n: 4 },
  [li('I')]: { ch: 'E', n: 1 },
  [li('F')]: { ch: 'A', n: 3 },
};
function L81({ isSolved }: LevelProps) {
  const water = useRef(new Float32Array(9));
  const spout = useRef<Point | null>(null);
  const [, setTick] = useState(0);
  useFrame((dt) => {
    const s = spout.current;
    if (!s) return;
    let changed = false;
    for (let i = 0; i < 9; i++) {
      const p = cell(i, L81_C.x, L81_C.y, L81_C.s);
      if (Math.hypot(p.x - s.x, p.y - 40 - s.y) < 95 && water.current[i] < 2.2) {
        water.current[i] += dt;
        changed = true;
      }
    }
    if (changed) setTick((x) => x + 1);
  });
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L81_C.x, L81_C.y, L81_C.s);
        const w = water.current[i];
        const grow = Math.max(0, Math.min(1, (w - 1.0) / 1.0));
        const plant = L81_PLANT[i];
        return (
          <g key={i}>
            <ellipse cx={p.x} cy={p.y + 70} rx={80} ry={24} fill={w > 0.3 ? '#5a4a3a' : '#8a7a62'} />
            {grow <= 0 ? (
              <ellipse cx={p.x} cy={p.y + 62} rx={12} ry={8} fill={INK} />
            ) : plant ? (
              <g transform={`translate(${p.x} ${p.y + 70}) scale(${grow}) translate(${-p.x} ${-p.y - 70})`}>
                <SLetter ch={plant.ch} x={p.x} y={p.y - 10} s={0.85} sw={14} stroke="#2f4a2a" />
                {Array.from({ length: plant.n }, (_, j) => (
                  <ellipse key={j} cx={p.x + (j % 2 ? 40 : -40)} cy={p.y - 50 + j * 26} rx={20} ry={9} fill="#2f4a2a" transform={`rotate(${j % 2 ? -30 : 30} ${p.x + (j % 2 ? 40 : -40)} ${p.y - 50 + j * 26})`} />
                ))}
              </g>
            ) : (
              <path d={`M${p.x} ${p.y + 66} q-6 -40 10 -60 q10 12 -4 24`} stroke="#7d7466" strokeWidth={5} fill="none" opacity={grow} />
            )}
          </g>
        );
      })}
      <Draggable initial={{ x: 830, y: 120 }} disabled={isSolved} onMove={(p) => (spout.current = { x: p.x - 100, y: p.y + 20 })}>
        <Ink lift>
          <path d="M-40 -40 H60 V50 H-40 Z" fill="#6b7a7a" stroke={INK} strokeWidth={5} />
          <path d="M-40 -10 L-110 20 L-104 30 L-40 20" fill="#6b7a7a" stroke={INK} strokeWidth={5} />
          <path d="M60 -20 Q100 0 60 30" stroke={INK} strokeWidth={8} fill="none" />
          {spoutDrops()}
        </Ink>
      </Draggable>
      <Stairs x={60} y={960} s={0.8} />
    </Scene>
  );
}
function spoutDrops() {
  return [0, 1, 2].map((i) => <path key={i} d={`M${-108 + i * 6} ${36 + i * 14} v10`} stroke="#6b8a9a" strokeWidth={4} strokeLinecap="round" />);
}

/* ── 82 · The Match ──────────────────────────────────────────────
   Burn off the dry leaves. Charred marks on three stones: 1 H, 2 D, 3 B. */
const L82_C = { x: 500, y: 520, s: 230 };
const L82_M: Record<string, number> = { H: 1, D: 2, B: 3 };
const L82_LEAVES = (() => {
  const r = rng(8282);
  return Array.from({ length: 260 }, () => ({ x: 120 + r() * 760, y: 140 + r() * 760, a: r() * 360, s: 0.6 + r() * 0.8, c: r() < 0.5 ? '#6b4e2e' : '#8b6a3e' }));
})();
function L82({ isSolved }: LevelProps) {
  return (
    <Scene>
      <rect x={110} y={130} width={780} height={780} fill="#3a342c" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L82_C.x, L82_C.y, L82_C.s);
        const n = L82_M['ABCDEFGHI'[i]];
        return (
          <g key={i}>
            <path d={roughCircle(p.x, p.y, 92, i + 1, 0.08)} fill="#8d877c" stroke={INK} strokeWidth={4} />
            {n ? <Pips x={p.x} y={p.y} n={n} size={70} r={11} /> : null}
          </g>
        );
      })}
      <Scratch
        x={110}
        y={130}
        w={780}
        h={780}
        brush={60}
        disabled={isSolved}
        layer={
          <g>
            <rect x={110} y={130} width={780} height={780} fill="#7a5a34" />
            {L82_LEAVES.map((l, i) => (
              <path key={i} d="M0 -30 Q22 0 0 30 Q-22 0 0 -30 Z M0 -30 V30" transform={`translate(${l.x} ${l.y}) rotate(${l.a}) scale(${l.s})`} fill={l.c} stroke="#3d2a16" strokeWidth={2} />
            ))}
          </g>
        }
        tool={(active) => (
          <g transform="rotate(-35)">
            <rect x={-5} y={0} width={10} height={110} fill="#d9b87a" stroke={INK} strokeWidth={2} />
            <ellipse cx={0} cy={-4} rx={9} ry={12} fill="#7a2f2a" />
            <path d="M0 -14 Q16 -40 0 -66 Q-16 -40 0 -14 Z" fill={active ? '#f4c24a' : '#e8a33a'} opacity={0.9} />
          </g>
        )}
      />
    </Scene>
  );
}

/* ── 83 · Melting Ice ────────────────────────────────────────────
   Hold the sun near each frosted cube until it melts. Each frees a fish;
   count its stripes, left to right: 3, 7, 1, 9 → C G A I. */
const L83_N = [3, 7, 1, 9];
function Fish({ x, y, n }: { x: number; y: number; n: number }) {
  return (
    <g>
      <path d={`M${x - 80} ${y} Q${x - 20} ${y - 55} ${x + 50} ${y} Q${x - 20} ${y + 55} ${x - 80} ${y} Z M${x + 46} ${y} L${x + 84} ${y - 30} L${x + 84} ${y + 30} Z`} fill={INK} />
      {Array.from({ length: n }, (_, i) => (
        <path key={i} d={`M${x - 58 + i * (100 / Math.max(1, n))} ${y - 26} v52`} stroke={PAPER} strokeWidth={5} />
      ))}
      <circle cx={x - 60} cy={y - 8} r={5} fill={PAPER} />
    </g>
  );
}
function L83({ isSolved }: LevelProps) {
  const melt = useRef(new Float32Array(4));
  const sun = useRef<Point>({ x: 500, y: 150 });
  const [, setTick] = useState(0);
  useFrame((dt) => {
    let ch = false;
    for (let i = 0; i < 4; i++) {
      const c = { x: 140 + i * 240, y: 620 };
      if (Math.hypot(c.x - sun.current.x, c.y - sun.current.y) < 170 && melt.current[i] < 1) {
        melt.current[i] = Math.min(1, melt.current[i] + dt * 0.35);
        ch = true;
      }
    }
    if (ch) setTick((x) => x + 1);
  });
  return (
    <Scene>
      <path d="M40 760 H960" stroke={INK} strokeWidth={5} />
      {L83_N.map((n, i) => {
        const m = melt.current[i];
        const cx = 140 + i * 240;
        const size = 200 * (1 - m * 0.75);
        return (
          <g key={i}>
            <ellipse cx={cx} cy={752} rx={40 + m * 70} ry={8 + m * 6} fill="#9eb2b6" opacity={0.6} />
            <g transform={`translate(${cx} ${700 - m * 40}) scale(${0.95}) translate(${-cx} ${-700 + m * 40})`}>
              <Fish x={cx} y={660 + m * 40} n={n} />
            </g>
            {m < 1 ? (
              <g>
                <rect x={cx - size / 2} y={750 - size} width={size} height={size} rx={14} fill="#dfe8ea" opacity={0.985 - m * 0.55} stroke="#8aa0a6" strokeWidth={5} />
                <path d={`M${cx - size / 2 + 16} ${770 - size} l40 0 M${cx - size / 2 + 16} ${790 - size} l20 0`} stroke="#fff" strokeWidth={6} />
              </g>
            ) : null}
          </g>
        );
      })}
      <Draggable initial={sun.current} disabled={isSolved} onMove={(p) => (sun.current = p)}>
        <Ink lift>
          <circle r={56} fill="#f2d27a" stroke={INK} strokeWidth={5} />
          {Array.from({ length: 12 }, (_, i) => {
            const a = polar(0, 0, 70, i * 30);
            const b = polar(0, 0, 96, i * 30);
            return <path key={i} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />;
          })}
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 84 · Pencil Rubbing ─────────────────────────────────────────
   Someone pressed hard on the sheet above. Shade over the blank page to
   lift the dents: a map from the big dot: H E F C. */
const L84_C = { x: 500, y: 500, s: 170 };
function L84({ isSolved }: LevelProps) {
  const pts = ['H', 'E', 'F', 'C'].map((l) => cell(li(l), L84_C.x, L84_C.y, L84_C.s));
  return (
    <Scene>
      <path d={roughRect(190, 190, 620, 620, 84, 3, 50)} fill="#f6f4ef" stroke="#b9b5ad" strokeWidth={3} />
      <Scratch
        x={190}
        y={190}
        w={620}
        h={620}
        brush={42}
        mode="paint"
        disabled={isSolved}
        layer={
          <g>
            <rect x={190} y={190} width={620} height={620} fill="#5e5e5e" />
            <g stroke="#4a4a4a" strokeWidth={2}>
              {Array.from({ length: 60 }, (_, i) => (
                <path key={i} d={`M${190 + i * 12} 190 l-120 620`} />
              ))}
            </g>
            <g stroke="#f6f4ef" strokeWidth={5} fill="none" strokeLinecap="round">
              {Array.from({ length: 9 }, (_, i) => {
                const p = cell(i, L84_C.x, L84_C.y, L84_C.s);
                return <circle key={i} cx={p.x} cy={p.y} r={i === li('H') ? 26 : 10} fill={i === li('H') ? '#f6f4ef' : 'none'} />;
              })}
              <path d={'M' + pts.map((p) => `${p.x} ${p.y}`).join(' L')} strokeWidth={8} />
              <Arrow x1={pts[2].x} y1={pts[2].y} x2={pts[3].x} y2={pts[3].y + 22} sw={8} head={26} stroke="#f6f4ef" />
            </g>
          </g>
        }
        tool={() => (
          <g transform="rotate(30)">
            <path d="M0 0 L-8 -24 H8 Z" fill="#d9b87a" stroke={INK} strokeWidth={2} />
            <rect x={-8} y={-140} width={16} height={116} fill="#c9a24a" stroke={INK} strokeWidth={2} />
            <path d="M0 0 L-3 -9 H3 Z" fill={INK} />
          </g>
        )}
      />
    </Scene>
  );
}

/* ── 85 · Paint Roller ───────────────────────────────────────────
   Roll paint across the wall: only the raised shapes catch it. I D E A. */
const L85_BLOBS = (() => {
  const r = rng(8585);
  return Array.from({ length: 10 }, () => ({ x: 160 + r() * 680, y: 290 + r() * 380, r: 14 + r() * 18 }));
})();
function L85({ isSolved }: LevelProps) {
  return (
    <Scene>
      <rect x={110} y={240} width={780} height={480} fill="#8a857b" />
      {Array.from({ length: 60 }, (_, i) => (
        <circle key={i} cx={120 + ((i * 137) % 760)} cy={250 + ((i * 89) % 460)} r={3} fill="#7a756c" />
      ))}
      <Scratch
        x={110}
        y={240}
        w={780}
        h={480}
        brush={50}
        roller
        mode="paint"
        disabled={isSolved}
        layer={
          <g>
            <rect x={110} y={240} width={780} height={480} fill="#ffffff" opacity={0.12} />
            {['I', 'D', 'E', 'A'].map((ch, i) => (
              <SLetter key={ch} ch={ch} x={230 + i * 180} y={480} s={1.4} sw={30} stroke="#f7f5ef" />
            ))}
            {L85_BLOBS.map((b, i) => (
              <circle key={i} cx={b.x} cy={b.y} r={b.r} fill="#f7f5ef" />
            ))}
          </g>
        }
        tool={() => (
          <g>
            <rect x={-30} y={-250} width={60} height={500} rx={20} fill="#e9e4d8" stroke={INK} strokeWidth={4} opacity={0.9} />
            <path d="M0 250 V320 L60 380 V460" stroke={INK} strokeWidth={10} fill="none" />
          </g>
        )}
      />
    </Scene>
  );
}

/* ── 86 · Hungry Caterpillar ─────────────────────────────────────
   Feed it leaves; after each it curls into a new shape. By the leaves'
   holes: I C D. */
const L86_LEAVES = [
  { n: 2, ch: 'C', home: { x: 200, y: 850 } },
  { n: 3, ch: 'D', home: { x: 500, y: 870 } },
  { n: 1, ch: 'I', home: { x: 800, y: 850 } },
];
const MOUTH = { x: 500, y: 600 };
function useLetterPoints() {
  return useMemo(() => {
    const out: Record<string, Point[]> = {};
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('style', 'position:absolute;width:0;height:0');
    document.body.appendChild(svg);
    for (const ch of ['I', 'C', 'D', 'S']) {
      const strokes = ch === 'S' ? ['M10 70 Q30 40 50 70 T90 70'] : STROKES[ch];
      const lens = strokes.map((d) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
        return { p, L: p.getTotalLength() };
      });
      const total = lens.reduce((s, x) => s + x.L, 0);
      const pts: Point[] = [];
      for (const { p, L } of lens) {
        const n = Math.max(2, Math.round((L / total) * 20));
        for (let i = 0; i < n; i++) {
          const q = p.getPointAtLength((i / (n - 1)) * L);
          pts.push({ x: q.x, y: q.y });
        }
      }
      out[ch] = pts;
    }
    svg.remove();
    return out;
  }, []);
}
function L86({ isSolved }: LevelProps) {
  const [shape, setShape] = useState('S');
  const [eaten, setEaten] = useState<boolean[]>([false, false, false]);
  const pts = useLetterPoints()[shape];
  const S = 2.6;
  const at = (p: Point) => ({ x: 500 + (p.x - 50) * S, y: 360 + (p.y - 70) * S });
  return (
    <Scene>
      <Ink>
        {pts.map((p, i) => {
          const q = at(p);
          return <circle key={`${shape}${i}`} cx={q.x} cy={q.y} r={i === 0 ? 30 : 24} fill={i % 2 ? '#3e5a34' : '#4b6b3e'} stroke={INK} strokeWidth={3} />;
        })}
        {(() => {
          const h = at(pts[0]);
          return (
            <g>
              <circle cx={h.x - 9} cy={h.y - 6} r={5} fill={PAPER} />
              <circle cx={h.x + 9} cy={h.y - 6} r={5} fill={PAPER} />
              <path d={`M${h.x - 10} ${h.y - 26} l-10 -22 M${h.x + 10} ${h.y - 26} l10 -22`} stroke={INK} strokeWidth={4} />
            </g>
          );
        })()}
      </Ink>
      <circle cx={MOUTH.x} cy={MOUTH.y + 150} r={60} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" opacity={0.4} />
      {L86_LEAVES.map((l, i) =>
        eaten[i] ? null : (
          <Draggable
            key={i}
            initial={l.home}
            returnIfMissed
            snapTargets={[{ x: MOUTH.x, y: MOUTH.y + 150, radius: 80 }]}
            disabled={isSolved}
            onDrop={(_, k) => {
              if (k === null) return;
              Sound.pop();
              setEaten((e) => e.map((v, j) => (j === i ? true : v)));
              setShape(l.ch);
            }}
          >
            <g filter="url(#ink-lift)">
              <path d="M0 -60 Q50 -10 0 60 Q-50 -10 0 -60 Z" fill="#3e5a34" stroke={INK} strokeWidth={4} />
              <path d="M0 60 V-50" stroke={PAPER} strokeWidth={3} opacity={0.6} />
              <OrderDots x={0} y={0} n={l.n} r={7} gap={16} fill={PAPER} />
            </g>
          </Draggable>
        ),
      )}
    </Scene>
  );
}

/* ── 87 · Tarnished Plate ────────────────────────────────────────
   Polish the plate. The engraving: start at the ring, follow the arrows
   (one is diagonal): E A D G. */
const L87_C = { x: 500, y: 500, s: 140 };
function L87({ isSolved }: LevelProps) {
  const [e, a, d, g] = ['E', 'A', 'D', 'G'].map((l) => cell(li(l), L87_C.x, L87_C.y, L87_C.s));
  const tarn = useMemo(() => {
    const r = rng(8787);
    return Array.from({ length: 80 }, () => ({ x: 220 + r() * 560, y: 220 + r() * 560, r: 20 + r() * 50, o: 0.2 + r() * 0.4 }));
  }, []);
  return (
    <Scene>
      <circle cx={500} cy={500} r={320} fill="#d9d6cf" stroke={INK} strokeWidth={8} />
      <circle cx={500} cy={500} r={270} fill="none" stroke="#a8a49b" strokeWidth={4} />
      <g stroke="#55524c" strokeWidth={6} fill="none" strokeLinecap="round">
        {Array.from({ length: 9 }, (_, i) => {
          const p = cell(i, L87_C.x, L87_C.y, L87_C.s);
          return <circle key={i} cx={p.x} cy={p.y} r={i === 4 ? 26 : 8} />;
        })}
      </g>
      <Arrow x1={e.x - 18} y1={e.y - 18} x2={a.x + 14} y2={a.y + 14} sw={6} head={20} stroke="#55524c" />
      <Arrow x1={a.x} y1={a.y + 18} x2={d.x} y2={d.y - 14} sw={6} head={20} stroke="#55524c" />
      <Arrow x1={d.x} y1={d.y + 18} x2={g.x} y2={g.y - 14} sw={6} head={20} stroke="#55524c" />
      <Scratch
        x={170}
        y={170}
        w={660}
        h={660}
        brush={46}
        disabled={isSolved}
        layer={
          <g>
            <circle cx={500} cy={500} r={312} fill="#4a4237" />
            {tarn.map((t, i) => (
              <circle key={i} cx={t.x} cy={t.y} r={t.r} fill="#2f2a22" opacity={t.o} />
            ))}
          </g>
        }
        tool={(active) => <path d={roughCircle(0, 0, 44, 3, 0.18)} fill={active ? '#efe6d2' : '#e3d9c3'} stroke={INK} strokeWidth={3} />}
      />
    </Scene>
  );
}

/* ── 88 · Fogged Window ──────────────────────────────────────────
   Press and hold to breathe on the glass. Old finger-writing shows up in
   the fog: from the dot, G E C F. */
const L88_C = { x: 500, y: 500, s: 220 };
function L88({ isSolved }: LevelProps) {
  const [hold, setHold] = useState(false);
  const fog = useRef(0);
  const [, setTick] = useState(0);
  useFrame((dt) => {
    const before = fog.current;
    fog.current = Math.max(0, Math.min(1, fog.current + (hold ? dt * 0.7 : -dt * 0.2)));
    if (fog.current !== before) setTick((x) => x + 1);
  });
  const pts = ['G', 'E', 'C', 'F'].map((l) => cell(li(l), L88_C.x, L88_C.y, L88_C.s));
  const trail = 'M' + pts.map((p) => `${p.x} ${p.y}`).join(' L');
  return (
    <Scene
      defs={
        <mask id="l88m" maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={1000}>
          <rect width={1000} height={1000} fill="white" />
          <g stroke="black" strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path d={trail} />
            <path d={`M${pts[3].x - 30} ${pts[3].y - 40} L${pts[3].x} ${pts[3].y} L${pts[3].x + 30} ${pts[3].y - 40}`} />
          </g>
          <circle cx={pts[0].x} cy={pts[0].y} r={40} fill="black" />
        </mask>
      }
    >
      <rect x={160} y={160} width={680} height={680} fill="#3c4a52" />
      <path d="M160 640 Q300 560 450 620 T840 600 V840 H160 Z" fill="#26313a" />
      <circle cx={680} cy={300} r={50} fill="#d9d4c8" opacity={0.7} />
      <rect x={160} y={160} width={680} height={680} fill="#eef0ef" opacity={fog.current * 0.88} mask="url(#l88m)" />
      <g stroke="#5b4636" strokeWidth={20} fill="none">
        <rect x={160} y={160} width={680} height={680} />
        <path d="M386 160 V840 M613 160 V840 M160 386 H840 M160 613 H840" strokeWidth={12} />
      </g>
      <g
        onPointerDown={(e) => {
          if (isSolved) return;
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
          setHold(true);
        }}
        onPointerUp={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <rect x={150} y={150} width={700} height={700} fill="transparent" />
      </g>
    </Scene>
  );
}

/* ── 89 · Lotus Day ──────────────────────────────────────────────
   Drag the sun from dawn to dusk. Petals open one by one; the lettered
   ones open in the order F I C H. */
const L89_P = [
  { a: -25, open: 0.55, ch: 'C' },
  { a: 25, open: 0.25, ch: '' },
  { a: -62, open: 0.18, ch: 'F' },
  { a: 62, open: 0.78, ch: 'H' },
  { a: -100, open: 0.45, ch: '' },
  { a: 100, open: 0.35, ch: 'I' },
  { a: -135, open: 0.66, ch: '' },
  { a: 135, open: 0.88, ch: '' },
];
function L89({ isSolved }: LevelProps) {
  const [t, setT] = useState(0);
  const sun = polar(500, 640, 440, 195 + t * 150);
  return (
    <Scene>
      <circle cx={sun.x} cy={sun.y} r={40} fill="#e7c56a" stroke={INK} strokeWidth={4} />
      <path d="M60 760 Q500 720 940 760" stroke="#6b8a9a" strokeWidth={6} fill="none" />
      <Ink>
        {L89_P.map((p, i) => {
          const k = Math.max(0, Math.min(1, (t - p.open) / 0.08));
          const ang = p.a * (0.12 + 0.88 * k);
          return (
            <g key={i} transform={`rotate(${ang} 500 640)`}>
              <path d="M500 640 Q440 520 500 400 Q560 520 500 640 Z" fill={k > 0.6 ? '#f1ece2' : '#c7b8a8'} stroke={INK} strokeWidth={4} />
              {p.ch && k > 0.9 ? <SLetter ch={p.ch} x={500} y={500} s={0.42} sw={8} /> : null}
            </g>
          );
        })}
        <circle cx={500} cy={640} r={34} fill="#c9a94a" stroke={INK} strokeWidth={4} />
      </Ink>
      <path d="M150 900 H850" stroke={INK} strokeWidth={4} opacity={0.4} />
      <circle cx={130} cy={900} r={12} fill="none" stroke={INK} strokeWidth={4} />
      <circle cx={870} cy={900} r={12} fill={INK} />
      <Draggable initial={{ x: 150, y: 900 }} axis="x" bounds={{ minX: 150, maxX: 850 }} disabled={isSolved} onMove={(p) => setT((p.x - 150) / 700)}>
        <Ink lift>
          <circle r={26} fill="#e7c56a" stroke={INK} strokeWidth={4} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 90 · Fossil Dig ─────────────────────────────────────────────
   Brush away the sand. Read the rock from the bottom (oldest) up:
   ammonite 7, fern 4, trilobite 5 → G D E. */
function Ammonite({ x, y }: Point) {
  return (
    <g stroke={INK} strokeWidth={5} fill="none">
      <path d={`M${x} ${y} m-70 0 a70 70 0 1 1 140 0 a56 56 0 1 1 -112 0 a42 42 0 1 1 84 0 a28 28 0 1 1 -56 0`} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = polar(x, y, 40, i * 51 - 90);
        const b = polar(x, y, 70, i * 51 - 90);
        return <path key={i} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} />;
      })}
    </g>
  );
}
function L90({ isSolved }: LevelProps) {
  return (
    <Scene>
      <rect x={120} y={140} width={760} height={240} fill="#d4ccbb" />
      <rect x={120} y={380} width={760} height={240} fill="#b8ad98" />
      <rect x={120} y={620} width={760} height={240} fill="#8f8573" />
      <g transform="translate(560 260)" stroke={INK} strokeWidth={5} fill="#a99d86">
        <ellipse rx={60} ry={80} />
        {Array.from({ length: 5 }, (_, i) => (
          <path key={i} d={`M-56 ${-50 + i * 25} Q0 ${-38 + i * 25} 56 ${-50 + i * 25}`} fill="none" />
        ))}
        <path d="M0 -80 V80" fill="none" />
      </g>
      <g transform="translate(360 500)" stroke={INK} strokeWidth={5} fill="none">
        <path d="M0 90 V-90" />
        {Array.from({ length: 4 }, (_, i) => (
          <g key={i}>
            <path d={`M0 ${60 - i * 40} q-60 -10 -80 -40 q40 0 80 30`} fill="#5a6a4a" />
          </g>
        ))}
      </g>
      <Ammonite x={640} y={740} />
      <Arrow x1={60} y1={840} x2={60} y2={180} sw={8} head={26} />
      <Scratch
        x={120}
        y={140}
        w={760}
        h={720}
        brush={50}
        disabled={isSolved}
        layer={
          <g>
            <rect x={120} y={140} width={760} height={720} fill="#d8c18e" />
            {Array.from({ length: 220 }, (_, i) => (
              <circle key={i} cx={125 + ((i * 197) % 750)} cy={145 + ((i * 131) % 710)} r={3} fill="#b89f6a" />
            ))}
          </g>
        }
        tool={() => (
          <g transform="rotate(-20)">
            <rect x={-40} y={-20} width={80} height={30} rx={6} fill="#6b5136" stroke={INK} strokeWidth={3} />
            <path d="M-36 10 V40 M-24 10 V44 M-12 10 V44 M0 10 V44 M12 10 V44 M24 10 V44 M36 10 V40" stroke="#c9b48a" strokeWidth={4} />
            <rect x={-8} y={-110} width={16} height={92} fill="#8a6a46" stroke={INK} strokeWidth={3} />
          </g>
        )}
      />
    </Scene>
  );
}

export const chapter9: LevelConfig[] = [
  { id: 81, chapter: 9, title: 'Watering Can', solution: seq('ECAG'), component: L81 },
  { id: 82, chapter: 9, title: 'The Match', solution: seq('HDB'), component: L82 },
  { id: 83, chapter: 9, title: 'Melting Ice', solution: seq('CGAI'), component: L83 },
  { id: 84, chapter: 9, title: 'Pencil Rubbing', solution: seq('HEFC'), component: L84 },
  { id: 85, chapter: 9, title: 'Paint Roller', solution: seq('IDEA'), component: L85 },
  { id: 86, chapter: 9, title: 'Hungry Caterpillar', solution: seq('ICD'), component: L86 },
  { id: 87, chapter: 9, title: 'Tarnished Plate', solution: seq('EADG'), component: L87 },
  { id: 88, chapter: 9, title: 'Fogged Window', solution: seq('GECF'), component: L88 },
  { id: 89, chapter: 9, title: 'Lotus Day', solution: seq('FICH'), component: L89 },
  { id: 90, chapter: 9, title: 'Fossil Dig', solution: seq('GDE'), component: L90 },
];
