/**
 * Chapter 6 — Light, Shadow & X-Ray (MaskReveal, filters, projection)
 */
import { useState } from 'react';
import { Draggable, type Point } from '../../primitives/Draggable';
import { HoleSheet, Lens } from '../../primitives/MaskReveal';
import { Rotatable } from '../../primitives/Rotatable';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { INK, Ink, Ltr, OrderDots, PAPER, Rail, SLetter, Scene, cell, li, polar, scatter, seq } from '../kit';

/* ── 51 · Torchlight ─────────────────────────────────────────────
   In the dark, moths gather round four letters: 1 G, 2 E, 3 A, 4 I. */
const L51_T = [
  { ch: 'G', n: 1, x: 780, y: 780 },
  { ch: 'E', n: 2, x: 220, y: 260 },
  { ch: 'A', n: 3, x: 640, y: 210 },
  { ch: 'I', n: 4, x: 260, y: 760 },
];
const L51_D = scatter(5151, 13, [80, 80, 920, 920], 150, L51_T.map((t) => ({ ...t, r: 170 }))).map((p, i) => ({ ...p, ch: 'ABCDEFGHI'[(i * 4) % 9] }));
function Moth({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d="M0 0 Q-22 -18 -26 4 Q-12 10 0 0 Q12 10 26 4 Q22 -18 0 0 Z" fill={INK} />
      <path d="M-2 -4 l-6 -12 M2 -4 l6 -12" stroke={INK} strokeWidth={2} />
    </g>
  );
}
function L51({ isSolved }: LevelProps) {
  return (
    <Scene
      defs={
        <radialGradient id="l51g">
          <stop offset="0.55" stopColor="black" />
          <stop offset="1" stopColor="white" />
        </radialGradient>
      }
    >
      {L51_D.map((d, i) => (
        <Ltr key={i} ch={d.ch} x={d.x} y={d.y} s={68} rot={(i * 29) % 30 - 15} />
      ))}
      {L51_T.map((t, k) => (
        <g key={t.ch}>
          <Ltr ch={t.ch} x={t.x} y={t.y} s={68} />
          {Array.from({ length: t.n }, (_, j) => {
            const p = polar(t.x, t.y, 70, -60 + j * 50 + k * 20);
            return <Moth key={j} x={p.x} y={p.y} rot={j * 40 - 20} />;
          })}
        </g>
      ))}
      <HoleSheet initial={{ x: 500, y: 520 }} bounds={{ minX: 40, maxX: 960, minY: 40, maxY: 960 }} disabled={isSolved} hole={<circle r={150} fill="url(#l51g)" />} />
    </Scene>
  );
}

/* ── 52 · Shadow Play ────────────────────────────────────────────
   Three hanging shapes cast shadows onto a 3×3 on the wall. Slide the
   candle until every shadow sits in a cell. By the shapes' dots: D C I. */
const L52_C = 550;
const L52_OBJ = [
  { shape: 'square', k: 1.6, target: { x: 400, y: 300 }, size: 62, n: 1 },
  { shape: 'circle', k: 2.4, target: { x: 600, y: 200 }, size: 62, n: 2 },
  { shape: 'tri', k: 1.2, target: { x: 600, y: 400 }, size: 62, n: 3 },
].map((o) => ({ ...o, x: (o.target.x - L52_C * (1 - o.k)) / o.k, y: 900 + (o.target.y - 900) / o.k, s: o.size / o.k }));
function Shape({ kind, x, y, s, fill }: { kind: string; x: number; y: number; s: number; fill: string }) {
  if (kind === 'circle') return <circle cx={x} cy={y} r={s / 2} fill={fill} />;
  if (kind === 'tri') return <path d={`M${x} ${y - s / 2} L${x + s / 2} ${y + s / 2} L${x - s / 2} ${y + s / 2} Z`} fill={fill} />;
  return <rect x={x - s / 2} y={y - s / 2} width={s} height={s} fill={fill} />;
}
function L52({ isSolved }: LevelProps) {
  const [cx, setCx] = useState(220);
  return (
    <Scene>
      <rect x={230} y={90} width={540} height={420} fill="#d7d2c8" />
      <g stroke={INK} strokeWidth={3} opacity={0.5}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${350 + i * 100} 150 V450 M350 ${150 + i * 100} H650`} />
        ))}
      </g>
      {L52_OBJ.map((o) => (
        <Shape key={o.shape} kind={o.shape} x={o.x * o.k + cx * (1 - o.k)} y={o.target.y} s={o.size} fill="rgba(30,30,30,0.72)" />
      ))}
      {L52_OBJ.map((o) => (
        <g key={o.shape}>
          <path d={`M${o.x} 0 V${o.y - o.s / 2}`} stroke={INK} strokeWidth={2} />
          <Shape kind={o.shape} x={o.x} y={o.y} s={o.s} fill={INK} />
          <OrderDots x={o.x} y={o.y + o.s / 2 + 14} n={o.n} r={3.5} gap={9} />
        </g>
      ))}
      <Rail d="M150 930 H850" opacity={0.4} />
      {Array.from({ length: 15 }, (_, i) => (
        <path key={i} d={`M${150 + i * 50} 920 v20`} stroke={INK} strokeWidth={3} opacity={0.4} />
      ))}
      <Draggable
        initial={{ x: 220, y: 900 }}
        axis="x"
        bounds={{ minX: 150, maxX: 850 }}
        snapTargets={Array.from({ length: 15 }, (_, i) => ({ x: 150 + i * 50, y: 900, radius: 25 }))}
        disabled={isSolved}
        onMove={(p) => setCx(p.x)}
      >
        <Ink lift>
          <rect x={-18} y={-10} width={36} height={50} fill="#efe9da" stroke={INK} strokeWidth={4} />
          <path d="M0 -10 V-22" stroke={INK} strokeWidth={3} />
          <path d="M0 -50 Q14 -30 0 -22 Q-14 -30 0 -50 Z" fill={INK} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 53 · Magnifying Glass ───────────────────────────────────────
   Specks of dust are tiny letters. Under the lens, four carry dots:
   1 H, 2 A, 3 F, 4 B. */
const L53_T = [
  { ch: 'H', n: 1, x: 720, y: 300 },
  { ch: 'A', n: 2, x: 260, y: 640 },
  { ch: 'F', n: 3, x: 560, y: 760 },
  { ch: 'B', n: 4, x: 330, y: 260 },
];
const L53_D = scatter(5353, 26, [80, 80, 920, 920], 90, L53_T.map((t) => ({ ...t, r: 80 }))).map((p, i) => ({ ...p, ch: 'ABCDEFGHI'[(i * 5) % 9] }));
function Micro() {
  return (
    <g>
      {L53_D.map((d, i) => (
        <Ltr key={i} ch={d.ch} x={d.x} y={d.y} s={10} />
      ))}
      {L53_T.map((t) => (
        <g key={t.ch}>
          <Ltr ch={t.ch} x={t.x} y={t.y} s={10} />
          <OrderDots x={t.x} y={t.y - 9} n={t.n} r={0.9} gap={2.6} />
        </g>
      ))}
    </g>
  );
}
function L53({ isSolved }: LevelProps) {
  return (
    <Scene>
      <Micro />
      <Lens
        initial={{ x: 500, y: 500 }}
        r={120}
        disabled={isSolved}
        reveal={(p: Point) => (
          <g>
            <circle cx={p.x} cy={p.y} r={125} fill="#f3f1ec" />
            <g transform={`translate(${p.x} ${p.y}) scale(6) translate(${-p.x} ${-p.y})`}>
              <Micro />
            </g>
          </g>
        )}
      >
        <circle r={120} fill="none" stroke={INK} strokeWidth={12} />
        <path d="M86 86 L170 170" stroke={INK} strokeWidth={26} strokeLinecap="round" />
      </Lens>
    </Scene>
  );
}

/* ── 54 · X-Ray Cat ──────────────────────────────────────────────
   Slide the X-ray over the cat. Count, head to tail: 6 ribs, 8 fish
   bones in its belly, 3 tail bones → F H C. */
const CAT =
  'M150 420 Q140 330 200 315 L215 250 L250 300 L290 250 L295 330 Q330 380 360 390 Q500 360 700 390 Q800 410 810 480 Q840 420 880 330 Q900 300 915 320 Q880 420 840 520 Q820 600 780 620 L790 760 L750 760 L735 630 Q600 650 470 640 L455 760 L415 760 L405 630 Q330 600 320 540 Q250 520 200 500 Q150 480 150 420 Z';
function Bones() {
  return (
    <g stroke={PAPER} fill="none" strokeLinecap="round">
      <circle cx={225} cy={410} r={60} strokeWidth={6} />
      <circle cx={208} cy={400} r={12} strokeWidth={4} />
      <path d="M300 440 Q500 410 760 440" strokeWidth={8} />
      {Array.from({ length: 6 }, (_, i) => (
        <path key={i} d={`M${390 + i * 34} 430 q-14 70 6 140`} strokeWidth={6} />
      ))}
      <g transform="translate(640 540)">
        <path d="M-60 0 H50 M50 0 l20 -16 M50 0 l20 16" strokeWidth={4} />
        {Array.from({ length: 8 }, (_, i) => (
          <path key={i} d={`M${-50 + i * 13} -18 V18`} strokeWidth={3} />
        ))}
        <circle cx={-66} cy={0} r={8} strokeWidth={3} />
      </g>
      {[
        [826, 470],
        [850, 410],
        [878, 345],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={11} ry={22} transform={`rotate(25 ${x} ${y})`} strokeWidth={5} />
      ))}
      <path d="M440 600 V750 M760 600 V750 M420 600 V745 M780 600 V745" strokeWidth={6} />
    </g>
  );
}
function L54({ isSolved }: LevelProps) {
  return (
    <Scene>
      <Ink>
        <path d={CAT} fill={INK} />
        <circle cx={190} cy={395} r={9} fill={PAPER} />
      </Ink>
      <Lens
        initial={{ x: 760, y: 200 }}
        w={230}
        h={290}
        disabled={isSolved}
        reveal={
          <g>
            <rect x={0} y={0} width={1000} height={1000} fill="#141a1c" />
            <path d={CAT} fill="#2b3538" stroke="#5c6b70" strokeWidth={4} />
            <Bones />
          </g>
        }
      >
        <rect x={-125} y={-155} width={250} height={310} rx={14} fill="none" stroke={INK} strokeWidth={14} />
        <rect x={-30} y={155} width={60} height={30} fill={INK} />
      </Lens>
    </Scene>
  );
}

/* ── 55 · Sundial ────────────────────────────────────────────────
   Swing the sun to each bird in turn (• •• •••). The gnomon's shadow
   points to G, then B, then E. */
const L55_C = { x: 500, y: 640 };
const L55_BIRDS = [215, 270, 320];
const L55_LET = [
  { ch: 'A', a: 10 },
  { ch: 'G', a: 35 },
  { ch: 'D', a: 62 },
  { ch: 'B', a: 90 },
  { ch: 'H', a: 115 },
  { ch: 'E', a: 140 },
  { ch: 'C', a: 167 },
];
function L55({ isSolved }: LevelProps) {
  const [sun, setSun] = useState(245);
  const sh = polar(L55_C.x, L55_C.y, 200, sun + 180);
  const sh1 = polar(L55_C.x, L55_C.y, 16, sun + 90);
  const sh2 = polar(L55_C.x, L55_C.y, 16, sun - 90);
  return (
    <Scene>
      {L55_BIRDS.map((a, i) => {
        const p = polar(L55_C.x, L55_C.y, 470, a);
        return (
          <g key={a}>
            <path d={`M${p.x - 26} ${p.y} q13 -16 26 0 q13 -16 26 0`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />
            <OrderDots x={p.x} y={p.y + 26} n={i + 1} r={5} gap={13} />
          </g>
        );
      })}
      <ellipse cx={L55_C.x} cy={L55_C.y} rx={300} ry={300} fill="#ece8df" stroke={INK} strokeWidth={6} />
      {L55_LET.map((l) => {
        const p = polar(L55_C.x, L55_C.y, 250, l.a);
        const t1 = polar(L55_C.x, L55_C.y, 210, l.a);
        const t2 = polar(L55_C.x, L55_C.y, 190, l.a);
        return (
          <g key={l.ch}>
            <Ltr ch={l.ch} x={p.x} y={p.y} s={48} />
            <path d={`M${t1.x} ${t1.y} L${t2.x} ${t2.y}`} stroke={INK} strokeWidth={4} />
          </g>
        );
      })}
      <path d={`M${sh1.x} ${sh1.y} L${sh.x} ${sh.y} L${sh2.x} ${sh2.y} Z`} fill="rgba(20,20,20,0.55)" />
      <circle cx={L55_C.x} cy={L55_C.y} r={20} fill={INK} />
      <Rotatable cx={L55_C.x} cy={L55_C.y} initial={245} min={190} max={350} targets={L55_BIRDS.map((a) => ({ angle: a, tol: 7 }))} disabled={isSolved} onChange={setSun}>
        <g>
          <circle cx={L55_C.x + 400} cy={L55_C.y} r={46} fill={PAPER} stroke={INK} strokeWidth={6} />
          {Array.from({ length: 10 }, (_, i) => {
            const a = polar(L55_C.x + 400, L55_C.y, 56, i * 36);
            const b = polar(L55_C.x + 400, L55_C.y, 76, i * 36);
            return <path key={i} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      </Rotatable>
    </Scene>
  );
}

/* ── 56 · Negative ───────────────────────────────────────────────
   A, B, C are bait. Slide the negative over the paper: invisible white
   letters appear. Left to right: I G D. */
const L56_H = [
  { ch: 'I', x: 220, y: 330 },
  { ch: 'G', x: 500, y: 700 },
  { ch: 'D', x: 790, y: 430 },
];
function L56Scene({ ink }: { ink?: boolean }) {
  return (
    <g>
      {ink && L56_H.map((h) => (
        <SLetter key={h.ch} ch={h.ch} x={h.x} y={h.y} s={1.3} sw={26} stroke="#dcd8cf" />
      ))}
      {['A', 'B', 'C'].map((c, i) => (
        <SLetter key={c} ch={c} x={250 + i * 250} y={[620, 300, 740][i]} s={0.9} sw={16} />
      ))}
    </g>
  );
}
function L56({ isSolved }: LevelProps) {
  return (
    <Scene
      defs={
        <filter id="l56inv" x="0" y="0" width="1" height="1" filterUnits="userSpaceOnUse">
          <feColorMatrix type="matrix" values="-12 0 0 0 10.92  0 -12 0 0 10.78  0 0 -12 0 10.45  0 0 0 1 0" />
        </filter>
      }
    >
      <L56Scene />
      <Lens
        initial={{ x: 500, y: 180 }}
        w={260}
        h={260}
        disabled={isSolved}
        reveal={
          <g filter="url(#l56inv)">
            <rect x={0} y={0} width={1000} height={1000} fill="#e8e5de" />
            <L56Scene ink />
          </g>
        }
      >
        <rect x={-140} y={-140} width={280} height={280} rx={6} fill="none" stroke={INK} strokeWidth={20} />
        <path d="M-140 -110 H140 M-140 110 H140" stroke={PAPER} strokeWidth={4} strokeDasharray="8 10" />
      </Lens>
    </Scene>
  );
}

/* ── 57 · Lighthouse ─────────────────────────────────────────────
   Sweep the beam over the dark sea. Three boats (• •• •••) shelter by
   letter-shaped islands: D, H, C. */
const L57_L = { x: 500, y: 790 };
const L57_ISL = [
  { ch: 'F', a: -160 },
  { ch: 'C', a: -138 },
  { ch: 'A', a: -117 },
  { ch: 'H', a: -96 },
  { ch: 'G', a: -75 },
  { ch: 'D', a: -54 },
  { ch: 'B', a: -33 },
  { ch: 'I', a: -14 },
];
const L57_BOATS: Record<string, number> = { D: 1, H: 2, C: 3 };
function L57({ isSolved }: LevelProps) {
  const [ang, setAng] = useState(-90);
  const a0 = polar(L57_L.x, L57_L.y, 1200, ang - 8);
  const a1 = polar(L57_L.x, L57_L.y, 1200, ang + 8);
  const wedge = `M${L57_L.x} ${L57_L.y} L${a0.x} ${a0.y} L${a1.x} ${a1.y} Z`;
  return (
    <Scene dark defs={<clipPath id="l57c"><path d={wedge} /></clipPath>}>
      <path d={wedge} fill={PAPER} opacity={0.85} />
      <g clipPath="url(#l57c)">
        {L57_ISL.map((s) => {
          const p = polar(L57_L.x, L57_L.y, 560, s.a);
          const b = polar(L57_L.x, L57_L.y, 470, s.a);
          return (
            <g key={s.ch}>
              <SLetter ch={s.ch} x={p.x} y={p.y} s={0.75} sw={24} />
              {L57_BOATS[s.ch] ? (
                <g transform={`translate(${b.x} ${b.y})`}>
                  <path d="M-34 0 H34 L22 18 H-22 Z" fill={INK} />
                  <path d="M0 0 V-46 L26 -34 L0 -24" stroke={INK} strokeWidth={4} fill={INK} />
                  <OrderDots x={-18} y={-30} n={L57_BOATS[s.ch]} r={4} gap={10} />
                </g>
              ) : null}
            </g>
          );
        })}
      </g>
      <path d="M440 1000 L470 800 H530 L560 1000 Z" fill="#3a3a3a" stroke={PAPER} strokeWidth={3} />
      <Rotatable cx={L57_L.x} cy={L57_L.y} initial={-90} min={-172} max={-8} disabled={isSolved} onChange={(d) => setAng(d > 180 ? d - 360 : d)}>
        <circle cx={L57_L.x} cy={L57_L.y} r={40} fill={PAPER} />
        <path d={`M${L57_L.x} ${L57_L.y} L${L57_L.x + 200} ${L57_L.y - 30} L${L57_L.x + 200} ${L57_L.y + 30} Z`} fill="rgba(255,255,255,0.01)" />
        <rect x={L57_L.x + 20} y={L57_L.y - 8} width={60} height={16} fill={INK} />
      </Rotatable>
    </Scene>
  );
}

/* ── 58 · UV Lamp ────────────────────────────────────────────────
   Hidden handprints on the house's 3×3 of windows, each with dots:
   1 B, 2 I, 3 D, 4 F. */
const L58_C = { x: 500, y: 540, s: 170 };
const L58_M: Record<string, number> = { B: 1, I: 2, D: 3, F: 4 };
function House({ uv }: { uv?: boolean }) {
  const line = uv ? '#5a4f73' : INK;
  return (
    <g>
      <path d={`M${L58_C.x - 290} 300 L${L58_C.x} 120 L${L58_C.x + 290} 300 Z`} fill={uv ? '#211b30' : INK} />
      <rect x={L58_C.x - 270} y={300} width={540} height={560} fill={uv ? '#1a1526' : '#d9d3c6'} stroke={line} strokeWidth={6} />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L58_C.x, L58_C.y, L58_C.s);
        return (
          <g key={i}>
            <rect x={p.x - 55} y={p.y - 60} width={110} height={120} fill={uv ? '#120f1b' : '#efebe2'} stroke={line} strokeWidth={6} />
            <path d={`M${p.x} ${p.y - 60} V${p.y + 60} M${p.x - 55} ${p.y} H${p.x + 55}`} stroke={line} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
}
function L58({ isSolved }: LevelProps) {
  return (
    <Scene>
      <House />
      <Lens
        initial={{ x: 820, y: 150 }}
        r={125}
        disabled={isSolved}
        reveal={
          <g>
            <rect x={0} y={0} width={1000} height={1000} fill="#1a1526" />
            <House uv />
            {Object.entries(L58_M).map(([l, n]) => {
              const p = cell(li(l), L58_C.x, L58_C.y, L58_C.s);
              return (
                <g key={l} fill="#e9e4ff">
                  <ellipse cx={p.x} cy={p.y + 8} rx={20} ry={24} />
                  {[-22, -10, 2, 14].map((dx, j) => (
                    <ellipse key={j} cx={p.x + dx + 4} cy={p.y - 26 - (j === 1 || j === 2 ? 6 : 0)} rx={6} ry={12} />
                  ))}
                  <OrderDots x={p.x} y={p.y + 46} n={n} r={4} gap={11} fill="#e9e4ff" />
                </g>
              );
            })}
            <path d="M160 880 q40 -40 80 0 t80 0 M720 900 q30 -60 60 0" stroke="#e9e4ff" strokeWidth={5} fill="none" />
          </g>
        }
      >
        <circle r={125} fill="none" stroke="#3a3052" strokeWidth={14} />
        <rect x={-40} y={-175} width={80} height={44} rx={8} fill={INK} />
      </Lens>
    </Scene>
  );
}

/* ── 59 · Spotlight ──────────────────────────────────────────────
   Two layers of hanging cut-outs. Move the lamp nearer or farther: the
   near shadows grow faster than the far ones. When they merge: G I D. */
const L59_C = { x: 500, y: 820 };
const L59_NEAR = 2.5;
const L59_FAR = 1.125;
const L59_PARTS = {
  near: { G: [0], I: [1, 2], D: [0, 2] },
  far: { G: [1, 2], I: [0], D: [1] },
};
function L59({ isSolved }: LevelProps) {
  const [x, setX] = useState(200);
  const d = 900 - ((x - 150) * 780) / 700;
  const sN = 1 + 600 / d;
  const sF = 1 + 50 / d;
  const layer = (kind: 'near' | 'far', s: number, base: number) => (
    <g transform={`translate(${L59_C.x} ${L59_C.y}) scale(${s / base}) translate(${-L59_C.x} ${-L59_C.y})`}>
      {(['G', 'I', 'D'] as const).map((ch, i) => (
        <SLetter key={ch} ch={ch} x={330 + i * 170} y={380} s={1.15} sw={24} stroke="rgba(25,25,25,0.75)" parts={L59_PARTS[kind][ch]} />
      ))}
    </g>
  );
  const snapX = 150 + ((900 - 400) * 700) / 780;
  return (
    <Scene defs={<clipPath id="l59w"><rect x={60} y={60} width={880} height={640} /></clipPath>}>
      <rect x={60} y={60} width={880} height={640} fill="#d9d4ca" />
      <g clipPath="url(#l59w)">
        {layer('far', sF, L59_FAR)}
        {layer('near', sN, L59_NEAR)}
      </g>
      <path d="M150 880 H850" stroke={INK} strokeWidth={4} opacity={0.4} />
      <path d="M140 860 l-20 20 l20 20 M860 860 l20 20 l-20 20" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      <Draggable initial={{ x: 200, y: 880 }} axis="x" bounds={{ minX: 150, maxX: 850 }} snapTargets={[{ x: snapX, y: 880, radius: 14 }]} disabled={isSolved} onMove={(p) => setX(p.x)}>
        <Ink lift>
          <path d="M-36 -20 L36 -20 L22 30 H-22 Z" fill={INK} />
          <ellipse cx={0} cy={-22} rx={36} ry={10} fill={PAPER} stroke={INK} strokeWidth={4} />
          <path d="M0 30 V60 M-24 60 H24" stroke={INK} strokeWidth={6} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 60 · Eclipse ────────────────────────────────────────────────
   Cover the sun exactly. In totality the corona shows four beaded
   flares; clockwise from the top: 5, 2, 9, 4 → E B I D. */
const L60_S = { x: 520, y: 430 };
const L60_F = [5, 2, 9, 4];
function L60({ isSolved }: LevelProps) {
  const [m, setM] = useState<Point>({ x: 200, y: 820 });
  const dist = Math.hypot(m.x - L60_S.x, m.y - L60_S.y);
  const total = dist < 10;
  const glare = Math.max(0, Math.min(1, dist / 300));
  return (
    <Scene dark={total}>
      {!total ? <rect x={-60} y={-60} width={1120} height={1120} fill="#cfcac0" opacity={0.6 - glare * 0.3} /> : null}
      {total ? (
        <g>
          <circle cx={L60_S.x} cy={L60_S.y} r={175} fill={PAPER} opacity={0.35} />
          {L60_F.map((n, k) => {
            const a = -90 + k * 90 + 18;
            const pts = Array.from({ length: n }, (_, j) => polar(L60_S.x, L60_S.y, 175 + j * 22, a + Math.sin(j) * 3));
            const end = polar(L60_S.x, L60_S.y, 175 + (n - 1) * 22 + 20, a);
            const st = polar(L60_S.x, L60_S.y, 150, a);
            return (
              <g key={k}>
                <path d={`M${st.x} ${st.y} L${end.x} ${end.y}`} stroke={PAPER} strokeWidth={6} opacity={0.6} />
                {pts.map((p, j) => (
                  <circle key={j} cx={p.x} cy={p.y} r={9} fill={PAPER} />
                ))}
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          <circle cx={L60_S.x} cy={L60_S.y} r={150} fill={PAPER} stroke={INK} strokeWidth={5} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = polar(L60_S.x, L60_S.y, 175, i * 22.5);
            const b = polar(L60_S.x, L60_S.y, 215 + (i % 2) * 30, i * 22.5);
            return <path key={i} d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />;
          })}
        </g>
      )}
      <Draggable initial={m} onMove={setM} snapTargets={[{ ...L60_S, radius: 34 }]} disabled={isSolved}>
        <circle r={150} fill={total ? '#060606' : INK} />
        <circle cx={-40} cy={-30} r={22} fill="#262626" />
        <circle cx={50} cy={40} r={14} fill="#262626" />
      </Draggable>
    </Scene>
  );
}

export const chapter6: LevelConfig[] = [
  { id: 51, chapter: 6, title: 'Torchlight', solution: seq('GEAI'), component: L51 },
  { id: 52, chapter: 6, title: 'Shadow Play', solution: seq('DCI'), component: L52 },
  { id: 53, chapter: 6, title: 'Magnifying Glass', solution: seq('HAFB'), component: L53 },
  { id: 54, chapter: 6, title: 'X-Ray Cat', solution: seq('FHC'), component: L54 },
  { id: 55, chapter: 6, title: 'Sundial', solution: seq('GBE'), component: L55 },
  { id: 56, chapter: 6, title: 'Negative', solution: seq('IGD'), component: L56 },
  { id: 57, chapter: 6, title: 'Lighthouse', solution: seq('DHC'), component: L57 },
  { id: 58, chapter: 6, title: 'UV Lamp', solution: seq('BIDF'), component: L58 },
  { id: 59, chapter: 6, title: 'Spotlight', solution: seq('GID'), component: L59 },
  { id: 60, chapter: 6, title: 'Eclipse', solution: seq('EBID'), component: L60 },
];
