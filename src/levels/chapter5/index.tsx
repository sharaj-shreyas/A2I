/**
 * Chapter 5 — Counting, Dots & Ordering
 * Measuring, comparing and counting; the Stairs icon sets the order.
 */
import { useState } from 'react';
import { Draggable, type Point } from '../../primitives/Draggable';
import { useClock, useFrame } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { GRAY, INK, Ink, Ltr, OrderDots, PAPER, Pips, Scene, Stairs, Tally, Tap, rng, roughRect, seq, starPath } from '../kit';

/* ── 41 · Loaded Dice ────────────────────────────────────────────
   Every die shows 3 on top, so count every visible pip.
   Totals 6, 9, 11, 14 → B G D I. */
const PIPPOS: Record<number, number[]> = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const L41_DICE = [
  { ch: 'D', l: 2, r: 6 },
  { ch: 'B', l: 1, r: 2 },
  { ch: 'I', l: 5, r: 6 },
  { ch: 'G', l: 1, r: 5 },
];
function Die({ x, y, a, top, left, right }: { x: number; y: number; a: number; top: number; left: number; right: number }) {
  const P0 = { x, y: y - a };
  const P1 = { x: x + 0.87 * a, y: y - 0.5 * a };
  const P2 = { x, y };
  const P3 = { x: x - 0.87 * a, y: y - 0.5 * a };
  const P1b = { x: P1.x, y: P1.y + a };
  const P2b = { x, y: y + a };
  const P3b = { x: P3.x, y: P3.y + a };
  const map = (o: Point, u: Point, v: Point) => (s: number, t: number) => ({ x: o.x + (u.x - o.x) * s + (v.x - o.x) * t, y: o.y + (u.y - o.y) * s + (v.y - o.y) * t });
  const faces = [
    { n: top, f: map(P3, P2, P0), d: [P0, P1, P2, P3], fill: '#f4f1ea' },
    { n: left, f: map(P3, P2, P3b), d: [P3, P2, P2b, P3b], fill: '#d3cec4' },
    { n: right, f: map(P2, P1, P2b), d: [P2, P1, P1b, P2b], fill: '#aaa59b' },
  ];
  return (
    <g>
      {faces.map((fc, k) => (
        <g key={k}>
          <path d={'M' + fc.d.map((p) => `${p.x} ${p.y}`).join(' L') + ' Z'} fill={fc.fill} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {PIPPOS[fc.n].map((i) => {
            const p = fc.f(0.2 + 0.3 * (i % 3), 0.2 + 0.3 * Math.floor(i / 3));
            return <circle key={i} cx={p.x} cy={p.y} r={a * 0.075} fill={INK} />;
          })}
        </g>
      ))}
    </g>
  );
}
function L41(_: LevelProps) {
  return (
    <Scene>
      <Ink>
        {L41_DICE.map((d, i) => (
          <g key={d.ch}>
            <Die x={180 + i * 213} y={470} a={95} top={3} left={d.l} right={d.r} />
            <rect x={180 + i * 213 - 32} y={640} width={64} height={70} rx={10} fill="none" stroke={INK} strokeWidth={3} />
            <Ltr ch={d.ch} x={180 + i * 213} y={675} s={54} />
          </g>
        ))}
      </Ink>
      <Stairs x={440} y={880} />
    </Scene>
  );
}

/* ── 42 · Tall Trees ─────────────────────────────────────────────
   Trees stand on hills and in hollows. Measure them with the stick;
   shortest to tallest: F C A H. */
const L42_TREES = [
  { ch: 'A', x: 190, base: 760, h: 320 },
  { ch: 'H', x: 410, base: 845, h: 335 },
  { ch: 'F', x: 630, base: 640, h: 290 },
  { ch: 'C', x: 845, base: 705, h: 305 },
];
function L42({ isSolved }: LevelProps) {
  const ground = `M0 800 Q100 740 190 ${L42_TREES[0].base} Q300 790 410 ${L42_TREES[1].base} Q520 640 630 ${L42_TREES[2].base} Q740 640 845 ${L42_TREES[3].base} Q930 720 1000 760 L1000 1000 L0 1000 Z`;
  return (
    <Scene>
      <path d={ground} fill="#cfcac0" stroke={INK} strokeWidth={4} />
      <Ink>
        {L42_TREES.map((t) => (
          <g key={t.ch}>
            <path d={`M${t.x - 10} ${t.base + 8} L${t.x - 6} ${t.base - t.h * 0.45} L${t.x + 6} ${t.base - t.h * 0.45} L${t.x + 10} ${t.base + 8} Z`} fill={INK} />
            <path d={`M${t.x} ${t.base - t.h} L${t.x + 62} ${t.base - t.h * 0.42} L${t.x - 62} ${t.base - t.h * 0.42} Z`} fill={INK} />
            <rect x={t.x - 24} y={t.base - t.h * 0.36} width={48} height={50} rx={8} fill={PAPER} stroke={INK} strokeWidth={3} />
            <Ltr ch={t.ch} x={t.x} y={t.base - t.h * 0.36 + 25} s={38} />
          </g>
        ))}
      </Ink>
      <Draggable initial={{ x: 520, y: 120 }} disabled={isSolved}>
        <g filter="url(#ink-lift)">
          <rect x={-14} y={0} width={28} height={380} fill="#d8b979" stroke={INK} strokeWidth={3} />
          {Array.from({ length: 39 }, (_, i) => (
            <path key={i} d={`M-14 ${380 - i * 10} h${i % 5 ? 10 : 20}`} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      </Draggable>
      <Stairs x={60} y={110} s={0.8} />
    </Scene>
  );
}

/* ── 43 · Counting Petals ────────────────────────────────────────
   Bees hide some petals; shoo them away. Fewest to most petals:
   E(4) I(5) A(6) C(8). */
const L43_FLOWERS = [
  { ch: 'C', n: 8, x: 260, y: 320 },
  { ch: 'E', n: 4, x: 730, y: 300 },
  { ch: 'A', n: 6, x: 270, y: 730 },
  { ch: 'I', n: 5, x: 740, y: 720 },
];
function Bee() {
  return (
    <g>
      <ellipse cx={-10} cy={-40} rx={34} ry={22} fill={PAPER} stroke={INK} strokeWidth={3} opacity={0.9} />
      <ellipse cx={22} cy={-44} rx={30} ry={20} fill={PAPER} stroke={INK} strokeWidth={3} opacity={0.9} />
      <ellipse cx={0} cy={0} rx={70} ry={44} fill={INK} />
      <path d="M-30 -40 V40 M0 -44 V44 M30 -40 V40" stroke="#c9a94a" strokeWidth={12} />
      <circle cx={72} cy={-6} r={24} fill={INK} />
      <path d="M-70 0 L-96 6" stroke={INK} strokeWidth={8} />
    </g>
  );
}
function L43({ isSolved }: LevelProps) {
  return (
    <Scene>
      {L43_FLOWERS.map((f) => (
        <g key={f.ch}>
          <path d={`M${f.x} ${f.y + 60} Q${f.x + 20} ${f.y + 160} ${f.x} ${f.y + 220}`} stroke={INK} strokeWidth={8} fill="none" />
          {Array.from({ length: f.n }, (_, k) => {
            const a = (k / f.n) * 360 + 10;
            return <ellipse key={k} cx={f.x} cy={f.y - 78} rx={28} ry={62} fill="#f3f0ea" stroke={INK} strokeWidth={4} transform={`rotate(${a} ${f.x} ${f.y})`} />;
          })}
          <circle cx={f.x} cy={f.y} r={38} fill={INK} />
          <Ltr ch={f.ch} x={f.x} y={f.y} s={46} fill={PAPER} />
        </g>
      ))}
      <Draggable initial={{ x: 300, y: 205 }} disabled={isSolved}>
        <Ink lift>
          <Bee />
        </Ink>
      </Draggable>
      <Draggable initial={{ x: 210, y: 650 }} disabled={isSolved}>
        <Ink lift>
          <g transform="scale(-1 1)">
            <Bee />
          </g>
        </Ink>
      </Draggable>
      <Stairs x={440} y={520} s={0.8} />
    </Scene>
  );
}

/* ── 44 · Domino Chain ───────────────────────────────────────────
   Continue the chain from the 3: ends must match. Tap a domino to turn
   it round. In chain order: H C F A (the double four never fits). */
const L44_DOMS = [
  { ch: 'F', a: 6, b: 1, start: { x: 200, y: 620 } },
  { ch: 'B', a: 4, b: 4, start: { x: 420, y: 820 } },
  { ch: 'H', a: 3, b: 5, start: { x: 640, y: 620 } },
  { ch: 'A', a: 2, b: 6, start: { x: 830, y: 820 } },
  { ch: 'C', a: 1, b: 5, start: { x: 230, y: 860 } },
];
const L44_SLOTS = [340, 510, 680, 850].map((x) => ({ x, y: 330, radius: 70 }));
function Domino({ a, b }: { a: number; b: number }) {
  return (
    <g>
      <rect x={-80} y={-40} width={160} height={80} rx={10} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
      <path d="M0 -32 V32" stroke={INK} strokeWidth={3} />
      <Pips x={-40} y={0} n={a} size={54} r={6} />
      <Pips x={40} y={0} n={b} size={54} r={6} />
    </g>
  );
}
function L44({ isSolved }: LevelProps) {
  const [flip, setFlip] = useState<boolean[]>(L44_DOMS.map(() => false));
  return (
    <Scene>
      <g transform="translate(170 330)">
        <Domino a={0} b={3} />
      </g>
      {L44_SLOTS.map((s, i) => (
        <rect key={i} x={s.x - 82} y={s.y - 42} width={164} height={84} rx={10} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" opacity={0.4} />
      ))}
      {L44_DOMS.map((d, i) => (
        <Draggable
          key={d.ch}
          initial={d.start}
          snapTargets={L44_SLOTS}
          disabled={isSolved}
          onTap={() => {
            Sound.key();
            setFlip((f) => f.map((v, j) => (j === i ? !v : v)));
          }}
        >
          <g filter="url(#ink-lift)">
            <Domino a={flip[i] ? d.b : d.a} b={flip[i] ? d.a : d.b} />
            <circle cx={0} cy={-62} r={22} fill={INK} />
            <Ltr ch={d.ch} x={0} y={-62} s={30} fill={PAPER} />
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 45 · The Abacus ─────────────────────────────────────────────
   Each wire is a keypad row. Slide each bead to the count shown beside
   its wire: 2 birds, 3 fish, 1 stone → B F G. */
function Bird({ x, y }: Point) {
  return <path d={`M${x - 22} ${y} q11 -14 22 0 q11 -14 22 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
}
function Fish({ x, y }: Point) {
  return <path d={`M${x - 20} ${y} q20 -18 36 0 q-16 18 -36 0 Z M${x + 16} ${y} l12 -10 v20 Z`} fill={INK} />;
}
function L45({ isSolved }: LevelProps) {
  const rows = [330, 500, 670];
  return (
    <Scene>
      <g stroke={INK} strokeWidth={2} opacity={0.25} strokeDasharray="4 10">
        {[420, 560, 700].map((x) => (
          <path key={x} d={`M${x} 250 V750`} />
        ))}
      </g>
      <Ink>
        <rect x={290} y={240} width={500} height={520} fill="none" stroke="#5b4636" strokeWidth={22} rx={10} />
        {rows.map((y) => (
          <path key={y} d={`M300 ${y} H780`} stroke={INK} strokeWidth={6} />
        ))}
        {rows.map((y) => [420, 560, 700].map((x) => <path key={`${x}${y}`} d={`M${x} ${y + 30} v16`} stroke={INK} strokeWidth={4} />))}
      </Ink>
      <g>
        <Bird x={110} y={320} />
        <Bird x={180} y={340} />
        <Fish x={90} y={500} />
        <Fish x={160} y={485} />
        <Fish x={200} y={520} />
        <path d="M120 680 Q120 650 150 650 Q182 652 180 682 Z" fill={INK} />
      </g>
      {rows.map((y, i) => (
        <Draggable key={y} initial={{ x: 330, y }} axis="x" bounds={{ minX: 330, maxX: 750 }} snapTargets={[330, 420, 560, 700].map((x) => ({ x, y, radius: 60 }))} disabled={isSolved}>
          <Ink lift>
            <ellipse rx={42} ry={36} fill={['#7a3b2a', '#2f4a3a', '#3a3f6a'][i]} stroke={INK} strokeWidth={4} />
            <ellipse cx={-12} cy={-12} rx={10} ry={6} fill={PAPER} opacity={0.35} />
          </Ink>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 46 · Nesting Dolls ──────────────────────────────────────────
   Open the dolls one by one. Each hides a letter with a number of dots;
   in dot order: D G B I. */
const L46_DOLLS = [
  { s: 1, ch: '', n: 0 },
  { s: 0.82, ch: 'B', n: 3 },
  { s: 0.67, ch: 'D', n: 1 },
  { s: 0.54, ch: 'I', n: 4 },
  { s: 0.42, ch: 'G', n: 2 },
];
function Doll({ s, part }: { s: number; part: 'top' | 'bottom' | 'whole' }) {
  const top = (
    <g>
      <path d="M-70 0 Q-80 -70 -50 -110 Q-90 -170 0 -200 Q90 -170 50 -110 Q80 -70 70 0 Z" fill="#7a2f2a" stroke={INK} strokeWidth={4 / s} />
      <circle cx={0} cy={-140} r={36} fill="#f1e2cf" stroke={INK} strokeWidth={3 / s} />
      <circle cx={-12} cy={-145} r={4} fill={INK} />
      <circle cx={12} cy={-145} r={4} fill={INK} />
      <path d="M-8 -126 q8 6 16 0" stroke={INK} strokeWidth={3} fill="none" />
    </g>
  );
  const bottom = <path d="M-70 0 Q-90 80 -60 110 H60 Q90 80 70 0 Z" fill="#7a2f2a" stroke={INK} strokeWidth={4 / s} />;
  return (
    <g transform={`scale(${s})`}>
      {part !== 'top' ? bottom : null}
      {part !== 'bottom' ? top : null}
    </g>
  );
}
function L46({ isSolved }: LevelProps) {
  const [opened, setOpened] = useState(0);
  const cur = L46_DOLLS[opened];
  return (
    <Scene>
      {L46_DOLLS.slice(0, opened).map((d, i) => (
        <g key={i} transform={`translate(${130 + i * 190} 840)`}>
          <Doll s={d.s * 0.7} part="bottom" />
          <ellipse cx={0} cy={4} rx={66 * d.s * 0.7} ry={14} fill="#f1e2cf" stroke={INK} strokeWidth={3} />
          {d.ch ? (
            <>
              <Ltr ch={d.ch} x={0} y={-36} s={44} />
              <OrderDots x={0} y={-80} n={d.n} r={5} gap={13} />
            </>
          ) : null}
        </g>
      ))}
      <Tap
        disabled={isSolved || opened >= L46_DOLLS.length - 1}
        onTap={() => {
          Sound.snap();
          setOpened((o) => Math.min(L46_DOLLS.length - 1, o + 1));
        }}
      >
        <g transform="translate(500 470)" filter="url(#ink-lift)">
          <Doll s={cur.s} part="whole" />
          {opened === L46_DOLLS.length - 1 ? (
            <g>
              <Ltr ch={cur.ch} x={0} y={30} s={40} fill={PAPER} />
              <OrderDots x={0} y={-10} n={cur.n} r={4} gap={11} fill={PAPER} />
            </g>
          ) : (
            <path d={`M${-70 * cur.s} 0 H${70 * cur.s}`} stroke={PAPER} strokeWidth={3} strokeDasharray="6 6" />
          )}
        </g>
      </Tap>
    </Scene>
  );
}

/* ── 47 · Bubbles ────────────────────────────────────────────────
   Pop the bubbles; only the starred ones count. Smallest to largest:
   C H A E. */
const L47_B = [
  { r: 34, star: true, ch: 'C' },
  { r: 46, star: true, ch: 'H' },
  { r: 58, star: true, ch: 'A' },
  { r: 70, star: true, ch: 'E' },
  { r: 40, star: false, ch: 'B' },
  { r: 52, star: false, ch: 'D' },
  { r: 64, star: false, ch: 'F' },
  { r: 76, star: false, ch: 'G' },
  { r: 30, star: false, ch: 'I' },
].map((b, i) => {
  const r = rng(470 + i);
  return { ...b, x: 140 + ((i * 263) % 720), y: 180 + ((i * 397) % 600), ax: 20 + r() * 40, ay: 20 + r() * 40, fx: 0.3 + r() * 0.4, fy: 0.3 + r() * 0.4, ph: r() * 6 };
});
function L47({ isSolved }: LevelProps) {
  const t = useClock(true);
  const [popped, setPopped] = useState<Record<number, Point>>({});
  return (
    <Scene>
      {L47_B.map((b, i) => {
        const pos = popped[i] ?? { x: b.x + Math.sin(t * b.fx + b.ph) * b.ax, y: b.y + Math.cos(t * b.fy + b.ph) * b.ay };
        if (popped[i])
          return (
            <g key={i}>
              <circle cx={pos.x} cy={pos.y} r={b.r} fill="none" stroke={GRAY} strokeWidth={3} strokeDasharray="5 7" />
              <Ltr ch={b.ch} x={pos.x} y={pos.y} s={b.r * 0.9} />
              {b.star ? <path d={starPath(pos.x + b.r * 0.7, pos.y - b.r * 0.7, 10)} fill={INK} /> : null}
            </g>
          );
        return (
          <Tap
            key={i}
            disabled={isSolved}
            onTap={() => {
              Sound.pop();
              setPopped((p) => ({ ...p, [i]: pos }));
            }}
          >
            <circle cx={pos.x} cy={pos.y} r={b.r} fill="rgba(255,255,255,0.35)" stroke={INK} strokeWidth={3} />
            <path d={`M${pos.x - b.r * 0.6} ${pos.y - b.r * 0.2} A${b.r * 0.65} ${b.r * 0.65} 0 0 1 ${pos.x - b.r * 0.1} ${pos.y - b.r * 0.62}`} stroke={GRAY} strokeWidth={3} fill="none" />
            {b.star ? <path d={starPath(pos.x + 4, pos.y + 6, 9)} fill={INK} /> : null}
          </Tap>
        );
      })}
      <Stairs x={440} y={950} s={0.8} />
    </Scene>
  );
}

/* ── 48 · Glass Harp ─────────────────────────────────────────────
   Tap the glasses. More water, lower note (watch the wave). From the
   lowest note to the highest: F A I D. Widths make the levels lie. */
const L48_G = [
  { ch: 'I', x: 200, w: 160, h: 130, f: 776 },
  { ch: 'F', x: 410, w: 140, h: 220, f: 476 },
  { ch: 'D', x: 600, w: 90, h: 150, f: 995 },
  { ch: 'A', x: 790, w: 100, h: 260, f: 620 },
];
function L48({ isSolved }: LevelProps) {
  const [ring, setRing] = useState<Record<number, number>>({});
  const [now, setNow] = useState(0);
  useFrame((_, t) => setNow(t));
  const base = 760;
  return (
    <Scene>
      <path d="M60 770 H940" stroke={INK} strokeWidth={6} />
      {L48_G.map((g, i) => {
        const since = ring[i] !== undefined ? now - ring[i] : 9;
        const amp = Math.max(0, 1 - since / 1.5) * 26;
        const k = g.f / 70;
        const wave = 'M' + Array.from({ length: 61 }, (_, j) => `${g.x - 80 + j * (160 / 60)} ${base - 360 + Math.sin(j * k * 0.1 + now * 20) * amp * Math.sin((j / 60) * Math.PI)}`).join(' L');
        return (
          <Tap
            key={g.ch}
            disabled={isSolved}
            onTap={() => {
              Sound.ping(g.f);
              setRing((r) => ({ ...r, [i]: now }));
            }}
          >
            <rect x={g.x - g.w / 2 + 6} y={base - g.h} width={g.w - 12} height={g.h - 6} fill="#9eb2b6" opacity={0.75} />
            <path d={`M${g.x - g.w / 2} ${base - 300} L${g.x - g.w / 2 + 6} ${base} H${g.x + g.w / 2 - 6} L${g.x + g.w / 2} ${base - 300}`} fill="rgba(255,255,255,0.25)" stroke={INK} strokeWidth={5} />
            <rect x={g.x - g.w / 2 - 10} y={base - 320} width={g.w + 20} height={330} fill="transparent" />
            <Ltr ch={g.ch} x={g.x} y={base + 60} s={50} />
            {amp > 0.5 ? <path d={wave} stroke={INK} strokeWidth={4} fill="none" /> : null}
          </Tap>
        );
      })}
      <g transform="translate(330 140)" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75}>
        <path d={'M0 0 ' + Array.from({ length: 40 }, (_, j) => `L${j * 8} ${Math.sin(j * (0.25 + j * 0.025)) * 22}`).join(' ')} />
        <path d="M330 -14 L346 0 L330 14" />
      </g>
    </Scene>
  );
}

/* ── 49 · Tally Sheet ────────────────────────────────────────────
   Notes cover the tallies; peel them away. Fewest to most:
   I(3) E(7) G(9) B(12). */
const L49_ROWS = [
  { ch: 'G', n: 9, y: 230 },
  { ch: 'B', n: 12, y: 410 },
  { ch: 'I', n: 3, y: 590 },
  { ch: 'E', n: 7, y: 770 },
];
const L49_NOTES = [
  { x: 520, y: 260, rot: -6 },
  { x: 460, y: 430, rot: 5 },
  { x: 420, y: 760, rot: -3 },
];
function L49({ isSolved }: LevelProps) {
  return (
    <Scene>
      {L49_ROWS.map((r) => (
        <g key={r.ch}>
          <Ltr ch={r.ch} x={170} y={r.y} s={70} />
          <Tally x={290} y={r.y} n={r.n} h={70} gap={22} sw={7} />
        </g>
      ))}
      {L49_NOTES.map((n, i) => (
        <Draggable key={i} initial={{ x: n.x, y: n.y }} disabled={isSolved}>
          <g transform={`rotate(${n.rot})`} filter="url(#ink-lift)">
            <path d={roughRect(-110, -85, 220, 170, 49 + i, 3, 40)} fill="#e9d98a" stroke={INK} strokeWidth={2} />
            <path d="M-80 -40 H60 M-80 0 H40 M-80 40 H70" stroke="#b9a85a" strokeWidth={4} />
          </g>
        </Draggable>
      ))}
      <Stairs x={440} y={940} s={0.8} />
    </Scene>
  );
}

/* ── 50 · The Balance ────────────────────────────────────────────
   Three blocks look alike. Weigh them; heaviest to lightest: H C D. */
const L50_W = [
  { ch: 'C', m: 3 },
  { ch: 'D', m: 2 },
  { ch: 'H', m: 5 },
];
const PIVOT = { x: 500, y: 330 };
type Where = 'T0' | 'T1' | 'T2' | 'L0' | 'L1' | 'R0' | 'R1';
const TABLE: Record<string, Point> = { T0: { x: 300, y: 860 }, T1: { x: 500, y: 860 }, T2: { x: 700, y: 860 } };
function L50({ isSolved }: LevelProps) {
  const [where, setWhere] = useState<Where[]>(['T0', 'T1', 'T2']);
  const [drag, setDrag] = useState<{ i: number; p: Point } | null>(null);
  const [tilt, setTilt] = useState(0);
  const mass = (side: 'L' | 'R') => where.reduce((s, w, i) => s + (w[0] === side && drag?.i !== i ? L50_W[i].m : 0), 0);
  const target = Math.max(-14, Math.min(14, (mass('R') - mass('L')) * 5));
  useFrame((dt) => setTilt((t) => t + (target - t) * Math.min(1, dt * 6)));
  const rad = (tilt * Math.PI) / 180;
  const arm = (dir: -1 | 1) => ({ x: PIVOT.x + dir * 260 * Math.cos(rad), y: PIVOT.y + dir * 260 * Math.sin(rad) });
  const pan = (dir: -1 | 1) => ({ x: arm(dir).x, y: arm(dir).y + 200 });
  const slotPos = (w: Where): Point => {
    if (w[0] === 'T') return TABLE[w];
    const p = pan(w[0] === 'L' ? -1 : 1);
    return { x: p.x + (w[1] === '0' ? -42 : 42), y: p.y - 38 };
  };
  const slots: Where[] = ['L0', 'L1', 'R0', 'R1', 'T0', 'T1', 'T2'];
  const L = arm(-1);
  const R = arm(1);
  return (
    <Scene>
      <path d={`M${PIVOT.x} ${PIVOT.y} L${PIVOT.x - 60} 760 H${PIVOT.x + 60} Z`} fill={INK} />
      <path d={`M${L.x} ${L.y} L${R.x} ${R.y}`} stroke={INK} strokeWidth={16} strokeLinecap="round" />
      {[-1, 1].map((dir) => {
        const a = arm(dir as -1 | 1);
        const p = pan(dir as -1 | 1);
        return (
          <g key={dir}>
            <path d={`M${a.x} ${a.y} L${p.x - 90} ${p.y} M${a.x} ${a.y} L${p.x + 90} ${p.y}`} stroke={INK} strokeWidth={3} />
            <path d={`M${p.x - 100} ${p.y} Q${p.x} ${p.y + 40} ${p.x + 100} ${p.y} Z`} fill={INK} />
          </g>
        );
      })}
      <circle cx={PIVOT.x} cy={PIVOT.y} r={14} fill={PAPER} stroke={INK} strokeWidth={5} />
      <path d="M200 900 H800" stroke={INK} strokeWidth={6} />
      {L50_W.map((w, i) => {
        const p = drag?.i === i ? drag.p : slotPos(where[i]);
        const free = slots.filter((s) => !where.some((x, j) => j !== i && x === s));
        const targets = free.map((s) => ({ ...slotPos(s), radius: 60 }));
        return (
          <Draggable
            key={w.ch}
            pos={p}
            snapTargets={targets}
            disabled={isSolved}
            onDragStart={() => setDrag({ i, p })}
            onMove={(q) => setDrag((d) => (d && d.i === i ? { i, p: q } : d))}
            onDrop={(_, k) => {
              setDrag(null);
              if (k !== null) setWhere((ws) => ws.map((x, j) => (j === i ? free[k] : x)));
            }}
          >
            <g filter="url(#ink-lift)">
              <path d="M-36 34 L-28 -26 H28 L36 34 Z" fill="#3c3c3c" stroke={INK} strokeWidth={4} />
              <rect x={-10} y={-40} width={20} height={16} rx={4} fill="none" stroke={INK} strokeWidth={5} />
              <Ltr ch={w.ch} x={0} y={8} s={36} fill={PAPER} />
            </g>
          </Draggable>
        );
      })}
      <Stairs x={60} y={120} s={0.8} down />
    </Scene>
  );
}

export const chapter5: LevelConfig[] = [
  { id: 41, chapter: 5, title: 'Loaded Dice', solution: seq('BGDI'), component: L41 },
  { id: 42, chapter: 5, title: 'Tall Trees', solution: seq('FCAH'), component: L42 },
  { id: 43, chapter: 5, title: 'Counting Petals', solution: seq('EIAC'), component: L43 },
  { id: 44, chapter: 5, title: 'Domino Chain', solution: seq('HCFA'), component: L44 },
  { id: 45, chapter: 5, title: 'The Abacus', solution: seq('BFG'), component: L45 },
  { id: 46, chapter: 5, title: 'Nesting Dolls', solution: seq('DGBI'), component: L46 },
  { id: 47, chapter: 5, title: 'Bubbles', solution: seq('CHAE'), component: L47 },
  { id: 48, chapter: 5, title: 'Glass Harp', solution: seq('FAID'), component: L48 },
  { id: 49, chapter: 5, title: 'Tally Sheet', solution: seq('IEGB'), component: L49 },
  { id: 50, chapter: 5, title: 'The Balance', solution: seq('HCD'), component: L50 },
];
