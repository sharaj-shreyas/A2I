/**
 * Chapter 2 — Stencils, Cutouts & Overlays (Draggable, MaskReveal)
 */
import { useState } from 'react';
import { Draggable } from '../../primitives/Draggable';
import { HoleSheet } from '../../primitives/MaskReveal';
import { Rotatable } from '../../primitives/Rotatable';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { GRAY, INK, Ink, Ltr, OrderDots, PAPER, SLetter, Scene, Stairs, Tally, polar, rng, scatter, seq, starPath } from '../kit';

/* ── 11 · Three Leaves ───────────────────────────────────────────
   Nine leaf outlines on a 3×3. Each leaf fits exactly one outline; its
   dots give the order. Leaf 1 → H, 2 → C, 3 → D. */
interface LeafP {
  L: number;
  W: number;
  p: number;
  serr?: number;
  lobes?: number;
}
const LEAVES: LeafP[] = [
  { L: 150, W: 70, p: 0.8 },
  { L: 150, W: 92, p: 1.4 },
  { L: 140, W: 82, p: 0.8, serr: 10 },
  { L: 150, W: 100, p: 0.6, lobes: 3 },
  { L: 130, W: 72, p: 1.0, serr: 8 },
  { L: 150, W: 100, p: 0.6, lobes: 2 },
  { L: 150, W: 58, p: 0.5 },
  { L: 150, W: 82, p: 1.0 },
  { L: 140, W: 82, p: 0.8, serr: 16 },
];
function leafPath(lp: LeafP) {
  const n = 48;
  const right: string[] = [];
  const left: string[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    let hw = (lp.W / 2) * Math.pow(Math.sin(Math.PI * t), lp.p);
    if (lp.lobes) hw *= 0.75 + 0.35 * Math.abs(Math.sin(lp.lobes * Math.PI * t));
    if (lp.serr && i % 2 && i < n) hw += 5;
    const y = lp.L / 2 - t * lp.L;
    right.push(`${hw.toFixed(1)} ${y.toFixed(1)}`);
    left.unshift(`${(-hw).toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M${right.join(' L')} L${left.join(' L')} Z`;
}
const L11_GRID = Array.from({ length: 9 }, (_, i) => ({ x: 540 + (i % 3) * 160, y: 220 + Math.floor(i / 3) * 280 }));
const L11_PIECES = [
  { shape: 7, n: 1, start: { x: 170, y: 500 } },
  { shape: 2, n: 2, start: { x: 170, y: 780 } },
  { shape: 3, n: 3, start: { x: 170, y: 220 } },
];
function L11({ isSolved }: LevelProps) {
  return (
    <Scene>
      {L11_GRID.map((g, i) => (
        <path key={i} d={leafPath(LEAVES[i])} transform={`translate(${g.x} ${g.y})`} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="7 7" opacity={0.6} />
      ))}
      {L11_PIECES.map((pc, k) => (
        <Draggable key={k} initial={pc.start} snapTargets={L11_GRID.map((g) => ({ ...g, radius: 55 }))} disabled={isSolved}>
          <Ink lift>
            <path d={leafPath(LEAVES[pc.shape])} fill={INK} />
            <path d={`M0 ${LEAVES[pc.shape].L / 2 + 22} V${-LEAVES[pc.shape].L / 2 + 14}`} stroke={PAPER} strokeWidth={4} />
            <OrderDots x={0} y={34} n={pc.n} r={6} gap={16} fill={PAPER} />
          </Ink>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 12 · The Perforated Card ────────────────────────────────────
   A card with three numbered holes. Only one spot frames a whole letter in
   every hole: B, G, E. */
const L12_HOLES = [
  { x: -80, y: -60 },
  { x: 72, y: -40 },
  { x: -10, y: 72 },
];
const L12_S = { x: 520, y: 430 };
const L12_TARGETS = ['B', 'G', 'E'].map((ch, i) => ({ ch, x: L12_S.x + L12_HOLES[i].x, y: L12_S.y + L12_HOLES[i].y, rot: 0 }));
const L12_FIELD = (() => {
  const r = rng(1212);
  const out: { ch: string; x: number; y: number; rot: number }[] = [];
  for (let gy = 0; gy < 10; gy++)
    for (let gx = 0; gx < 10; gx++) {
      const p = { x: 70 + gx * 96 + (r() - 0.5) * 50, y: 70 + gy * 96 + (r() - 0.5) * 50 };
      if (L12_TARGETS.some((t) => Math.hypot(t.x - p.x, t.y - p.y) < 85)) continue;
      out.push({ ch: 'ABCDEFGHI'[Math.floor(r() * 9)], ...p, rot: (r() - 0.5) * 40 });
    }
  return out;
})();
function L12({ isSolved }: LevelProps) {
  return (
    <Scene
      defs={
        <mask id="l12m" maskUnits="userSpaceOnUse" x={-300} y={-300} width={600} height={600}>
          <rect x={-300} y={-300} width={600} height={600} fill="white" />
          {L12_HOLES.map((h, i) => (
            <circle key={i} cx={h.x} cy={h.y} r={42} fill="black" />
          ))}
        </mask>
      }
    >
      {[...L12_FIELD, ...L12_TARGETS].map((l, i) => (
        <Ltr key={i} ch={l.ch} x={l.x} y={l.y} s={58} rot={l.rot} />
      ))}
      <Draggable initial={{ x: 230, y: 790 }} bounds={{ minX: 150, maxX: 850, minY: 150, maxY: 850 }} snapTargets={[{ ...L12_S, radius: 24 }]} disabled={isSolved}>
        <Ink lift>
          <rect x={-150} y={-130} width={300} height={260} rx={14} fill={INK} mask="url(#l12m)" />
          {L12_HOLES.map((h, i) => (
            <OrderDots key={i} x={h.x} y={h.y - 56} n={i + 1} r={4} gap={11} fill={PAPER} />
          ))}
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 13 · Keyhole ────────────────────────────────────────────────
   Look through the keyhole. Four letters carry 1–4 tally marks: D I C A. */
const L13_T = [
  { ch: 'D', n: 1, x: 760, y: 250 },
  { ch: 'I', n: 2, x: 230, y: 700 },
  { ch: 'C', n: 3, x: 700, y: 760 },
  { ch: 'A', n: 4, x: 260, y: 240 },
];
const L13_D = scatter(1313, 14, [90, 90, 910, 910], 150, L13_T.map((t) => ({ ...t, r: 170 }))).map((p, i) => ({ ...p, ch: 'BEFGHABCDI'[i % 10] }));
function L13({ isSolved }: LevelProps) {
  return (
    <Scene>
      {L13_D.map((d, i) => (
        <Ltr key={i} ch={d.ch} x={d.x} y={d.y} s={70} rot={(i * 37) % 30 - 15} />
      ))}
      {L13_T.map((t) => (
        <g key={t.ch}>
          <Ltr ch={t.ch} x={t.x} y={t.y} s={70} />
          <Tally x={t.x + 48} y={t.y} n={t.n} h={46} gap={12} sw={5} />
        </g>
      ))}
      <HoleSheet
        initial={{ x: 500, y: 520 }}
        bounds={{ minX: 60, maxX: 940, minY: 60, maxY: 940 }}
        disabled={isSolved}
        hole={
          <>
            <circle cx={0} cy={-40} r={72} />
            <path d="M-38 0 L38 0 L66 120 L-66 120 Z" />
          </>
        }
      >
        <circle cx={0} cy={-40} r={78} fill="none" stroke="#333" strokeWidth={8} />
      </HoleSheet>
    </Scene>
  );
}

/* ── 14 · The Window Frame ───────────────────────────────────────
   Pin the 3×3 window to the four nail marks. Three panes hold a dot;
   small → large: F, A, H. */
const L14_S = { x: 470, y: 520 };
const L14_STEP = 128;
const L14_T = [
  { i: 5, r: 10 },
  { i: 0, r: 18 },
  { i: 7, r: 28 },
];
const L14_DOTS = scatter(1414, 26, [60, 60, 940, 940], 70, [{ ...L14_S, r: 250 }]).map((p, i) => ({ ...p, r: 9 + ((i * 7) % 20) }));
function L14({ isSolved }: LevelProps) {
  const frame =
    'M-201 -201 H201 V201 H-201 Z ' +
    Array.from({ length: 9 }, (_, i) => {
      const cx = ((i % 3) - 1) * L14_STEP;
      const cy = (Math.floor(i / 3) - 1) * L14_STEP;
      return `M${cx - 55} ${cy - 55} V${cy + 55} H${cx + 55} V${cy - 55} Z`;
    }).join(' ');
  return (
    <Scene>
      {L14_DOTS.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={INK} />
      ))}
      {L14_T.map((t) => (
        <circle key={t.i} cx={L14_S.x + ((t.i % 3) - 1) * L14_STEP} cy={L14_S.y + (Math.floor(t.i / 3) - 1) * L14_STEP} r={t.r} fill={INK} />
      ))}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sy) => {
          const x = L14_S.x + sx * 185;
          const y = L14_S.y + sy * 185;
          return <path key={`${sx}${sy}`} d={`M${x - 10} ${y - 10} L${x + 10} ${y + 10} M${x + 10} ${y - 10} L${x - 10} ${y + 10}`} stroke={INK} strokeWidth={4} />;
        }),
      )}
      <Draggable initial={{ x: 700, y: 260 }} bounds={{ minX: 200, maxX: 800, minY: 200, maxY: 800 }} snapTargets={[{ ...L14_S, radius: 22 }]} disabled={isSolved}>
        <Ink lift>
          <path d={frame} fillRule="evenodd" fill="#3b2a1d" stroke={INK} strokeWidth={4} />
          {[-1, 1].flatMap((sx) => [-1, 1].map((sy) => <circle key={`${sx}${sy}`} cx={sx * 185} cy={sy * 185} r={9} fill={PAPER} />))}
        </Ink>
      </Draggable>
      <Stairs x={60} y={960} s={0.8} />
    </Scene>
  );
}

/* ── 15 · Tracing Film ───────────────────────────────────────────
   Trace the left picture and lay the film on the right one. The three
   cells that differ, in reading order: B, F, G. */
function Picture({ variant, stroke = INK, sw = 6 }: { variant: 'left' | 'right'; stroke?: string; sw?: number }) {
  const R = variant === 'right';
  const rays = R ? 6 : 8;
  return (
    <g fill="none" stroke={stroke} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 70 Q30 40 60 50 Q80 25 100 50 Q115 55 105 75 Z" />
      <circle cx={180} cy={60} r={24} />
      {Array.from({ length: rays }, (_, i) => {
        const a = (i / rays) * Math.PI * 2;
        return <path key={i} d={`M${180 + Math.cos(a) * 32} ${60 + Math.sin(a) * 32} L${180 + Math.cos(a) * 48} ${60 + Math.sin(a) * 48}`} />;
      })}
      <path d="M270 60 q15 -15 30 0 q15 -15 30 0" />
      <path d="M60 230 V160 M60 175 Q20 150 30 120 Q60 95 90 120 Q100 150 60 175" />
      <path d="M135 230 V165 L180 130 L225 165 V230 Z M168 230 V195 H192 V230" />
      <path d={R ? 'M300 230 V160 M300 160 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0' : 'M300 230 V160 M300 200 q-25 -10 -30 -30 M300 160 m-14 0 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0'} />
      {(R ? [20, 50, 80] : [20, 50, 80, 110]).map((x) => (
        <path key={x} d={`M${x} 345 V285 L${x + 8} 275 L${x + 16} 285 V345`} />
      ))}
      <path d="M130 340 Q180 300 230 340" />
      <path d="M260 340 Q270 300 310 305 Q345 315 340 340 Z" />
    </g>
  );
}
function Frame3({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="none" stroke={INK} strokeWidth={3}>
      <rect x={0} y={0} width={360} height={360} />
      <path d="M120 0 V360 M240 0 V360 M0 120 H360 M0 240 H360" strokeDasharray="4 10" opacity={0.4} />
    </g>
  );
}
function L15({ isSolved }: LevelProps) {
  return (
    <Scene>
      <Frame3 x={60} y={320} />
      <Frame3 x={580} y={320} />
      <g transform="translate(60 320)">
        <Picture variant="left" />
      </g>
      <g transform="translate(580 320)">
        <Picture variant="right" />
      </g>
      <Draggable initial={{ x: 0, y: 0 }} axis="both" snapTargets={[{ x: 0, y: 0, radius: 25 }, { x: 520, y: 0, radius: 30 }]} disabled={isSolved}>
        <g transform="translate(60 320)" filter="url(#ink-lift)">
          <rect x={-14} y={-14} width={388} height={388} fill={PAPER} opacity={0.35} stroke={GRAY} strokeWidth={3} />
          <Picture variant="left" stroke="#6b6863" sw={4} />
          <path d="M-14 -14 l30 0 M-14 -14 l0 30" stroke={GRAY} strokeWidth={6} />
        </g>
      </Draggable>
    </Scene>
  );
}

/* ── 16 · The Spiderweb ──────────────────────────────────────────
   Centre the web on the fly. Thick strands cross three letters; read
   clockwise from the spider: E, B, I. */
const L16_F = { x: 470, y: 520 };
const L16_THICK = [315, 45, 135];
const L16_T = ['E', 'B', 'I'].map((ch, i) => ({ ch, ...polar(L16_F.x, L16_F.y, 250, L16_THICK[i]) }));
const L16_D = [
  { ch: 'H', ...polar(L16_F.x, L16_F.y, 250, 0) },
  { ch: 'A', ...polar(L16_F.x, L16_F.y, 250, 90) },
  { ch: 'G', ...polar(L16_F.x, L16_F.y, 250, 180) },
  { ch: 'C', ...polar(L16_F.x, L16_F.y, 250, 225) },
  { ch: 'F', ...polar(L16_F.x, L16_F.y, 250, 270) },
  { ch: 'D', x: 870, y: 120 },
  { ch: 'E', x: 120, y: 120 },
  { ch: 'A', x: 880, y: 880 },
  { ch: 'B', x: 130, y: 900 },
];
function L16({ isSolved }: LevelProps) {
  return (
    <Scene>
      {[...L16_D, ...L16_T].map((l, i) => (
        <Ltr key={i} ch={l.ch} x={l.x} y={l.y} s={64} />
      ))}
      <g transform={`translate(${L16_F.x} ${L16_F.y})`}>
        <ellipse rx={12} ry={8} fill={INK} />
        <path d="M-4 -6 q-14 -16 -22 -4 M4 -6 q14 -16 22 -4" stroke={INK} strokeWidth={3} fill="none" />
      </g>
      <Draggable initial={{ x: -230, y: -210 }} snapTargets={[{ x: 0, y: 0, radius: 26 }]} disabled={isSolved}>
        <g transform={`translate(${L16_F.x} ${L16_F.y})`} filter="url(#ink-wobble)">
          <circle r={370} fill="transparent" />
          {Array.from({ length: 8 }, (_, k) => {
            const a = k * 45;
            const p = polar(0, 0, 370, a);
            const thick = L16_THICK.includes(a);
            return <path key={k} d={`M0 0 L${p.x} ${p.y}`} stroke={INK} strokeWidth={thick ? 9 : 2} opacity={thick ? 0.85 : 0.6} />;
          })}
          {[70, 140, 210, 290, 360].map((r) => (
            <path
              key={r}
              d={'M' + Array.from({ length: 9 }, (_, k) => { const p = polar(0, 0, r, k * 45); return `${p.x} ${p.y}`; }).join(' L')}
              stroke={INK}
              strokeWidth={1.5}
              fill="none"
              opacity={0.5}
            />
          ))}
          <g transform={`translate(${polar(0, 0, 150, 315).x} ${polar(0, 0, 150, 315).y})`}>
            <circle r={16} fill={INK} />
            <circle cx={14} cy={-14} r={9} fill={INK} />
            {[-1, 1].flatMap((s) => [0, 1, 2, 3].map((j) => <path key={`${s}${j}`} d={`M0 0 l${s * 30} ${-24 + j * 16} l${s * 10} 12`} stroke={INK} strokeWidth={3} fill="none" />))}
          </g>
        </g>
      </Draggable>
    </Scene>
  );
}

/* ── 17 · Transparencies ─────────────────────────────────────────
   Three clear films, each with random-looking strokes. Stack all three on
   the frame: E I C. */
const L17_PARTS = [
  { E: [0], I: [1], C: [1] },
  { E: [1], I: [2], C: [0] },
  { E: [2], I: [0], C: [2] },
];
const L17_START = [
  { x: -270, y: -300 },
  { x: 250, y: -290 },
  { x: 10, y: 320 },
];
function L17({ isSolved }: LevelProps) {
  return (
    <Scene>
      <g stroke={INK} strokeWidth={5} fill="none" opacity={0.5}>
        <path d="M270 410 V370 H310 M730 410 V370 H690 M270 590 V630 H310 M730 590 V630 H690" />
      </g>
      {L17_PARTS.map((parts, k) => (
        <Draggable key={k} initial={L17_START[k]} snapTargets={[{ x: 0, y: 0, radius: 30 }]} disabled={isSolved}>
          <g transform="translate(500 500)">
            <rect x={-230} y={-130} width={460} height={260} fill={PAPER} opacity={0.18} stroke={GRAY} strokeWidth={3} />
            <path d="M-230 -90 V-130 H-190 M230 -90 V-130 H190 M-230 90 V130 H-190 M230 90 V130 H190" stroke={GRAY} strokeWidth={5} fill="none" />
            <SLetter ch="E" x={-140} y={0} s={1.1} sw={18} parts={parts.E} />
            <SLetter ch="I" x={0} y={0} s={1.1} sw={18} parts={parts.I} />
            <SLetter ch="C" x={140} y={0} s={1.1} sw={18} parts={parts.C} />
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 18 · The Ruler ──────────────────────────────────────────────
   Pivot the clear ruler on its pin until its edge touches the other pin.
   The letters on the edge, from the pivot outward: D H B F. */
const L18_P = { x: 160, y: 820 };
const L18_A = -35;
const L18_T = ['D', 'H', 'B', 'F'].map((ch, i) => ({ ch, ...polar(L18_P.x, L18_P.y, 150 + i * 140, L18_A) }));
const L18_PIN2 = polar(L18_P.x, L18_P.y, 720, L18_A);
const L18_D = [
  ...['A', 'G', 'C'].map((ch, i) => ({ ch, ...polar(L18_P.x, L18_P.y, 200 + i * 170, -62) })),
  ...['E', 'I', 'A'].map((ch, i) => ({ ch, ...polar(L18_P.x, L18_P.y, 230 + i * 180, -12) })),
  { ch: 'B', x: 860, y: 160 },
  { ch: 'G', x: 520, y: 150 },
];
function L18({ isSolved }: LevelProps) {
  return (
    <Scene>
      {[...L18_D, ...L18_T].map((l, i) => (
        <Ltr key={i} ch={l.ch} x={l.x} y={l.y} s={60} />
      ))}
      <circle cx={polar(L18_P.x, L18_P.y, 760, -62).x} cy={polar(L18_P.x, L18_P.y, 760, -62).y} r={14} fill={INK} opacity={0.7} />
      <g>
        <circle cx={L18_PIN2.x} cy={L18_PIN2.y} r={14} fill={INK} />
        <circle cx={L18_PIN2.x - 4} cy={L18_PIN2.y - 4} r={4} fill={PAPER} />
      </g>
      <Rotatable cx={L18_P.x} cy={L18_P.y} initial={-4} targets={[{ angle: 360 + L18_A, tol: 4 }]} disabled={isSolved}>
        <g filter="url(#ink-lift)">
          <rect x={L18_P.x - 20} y={L18_P.y} width={860} height={70} fill={PAPER} opacity={0.35} stroke={GRAY} strokeWidth={3} />
          <path d={`M${L18_P.x - 20} ${L18_P.y} H${L18_P.x + 840}`} stroke={INK} strokeWidth={4} />
          {Array.from({ length: 43 }, (_, i) => (
            <path key={i} d={`M${L18_P.x + i * 20} ${L18_P.y} v${i % 5 ? 12 : 24}`} stroke={INK} strokeWidth={2} />
          ))}
        </g>
      </Rotatable>
      <circle cx={L18_P.x} cy={L18_P.y} r={14} fill={INK} />
      <circle cx={L18_P.x - 4} cy={L18_P.y - 4} r={4} fill={PAPER} />
    </Scene>
  );
}

/* ── 19 · Star Chart ─────────────────────────────────────────────
   Lay the chart over the sky so its stars match. Its numbered rings land
   on H, B, E. */
const L19_STARS = [
  { x: 300, y: 250 },
  { x: 730, y: 330 },
  { x: 530, y: 720 },
];
const L19_RINGS = [
  { x: 390, y: 510, n: 1 },
  { x: 660, y: 560, n: 2 },
  { x: 240, y: 770, n: 3 },
];
const L19_LETTERS = [
  { ch: 'H', x: 390, y: 510 },
  { ch: 'B', x: 660, y: 560 },
  { ch: 'E', x: 240, y: 770 },
  { ch: 'A', x: 520, y: 420 },
  { ch: 'C', x: 160, y: 470 },
  { ch: 'D', x: 820, y: 760 },
  { ch: 'F', x: 600, y: 160 },
  { ch: 'G', x: 860, y: 520 },
  { ch: 'I', x: 380, y: 880 },
];
function L19({ isSolved }: LevelProps) {
  return (
    <Scene>
      {L19_LETTERS.map((l) => (
        <Ltr key={l.ch} ch={l.ch} x={l.x} y={l.y} s={60} />
      ))}
      {L19_STARS.map((s, i) => (
        <path key={i} d={starPath(s.x, s.y, 26)} fill={INK} />
      ))}
      <Draggable initial={{ x: -170, y: 150 }} snapTargets={[{ x: 0, y: 0, radius: 26 }]} disabled={isSolved}>
        <g filter="url(#ink-wobble)">
          <rect x={120} y={140} width={720} height={720} fill="transparent" />
          <path d={`M${L19_STARS[0].x} ${L19_STARS[0].y} L${L19_STARS[1].x} ${L19_STARS[1].y} L${L19_STARS[2].x} ${L19_STARS[2].y} Z`} stroke={GRAY} strokeWidth={3} strokeDasharray="10 8" fill="none" />
          {L19_STARS.map((s, i) => (
            <path key={i} d={starPath(s.x, s.y, 36)} fill="none" stroke={GRAY} strokeWidth={4} />
          ))}
          {L19_RINGS.map((r) => (
            <g key={r.n}>
              <circle cx={r.x} cy={r.y} r={48} fill="none" stroke={INK} strokeWidth={5} />
              <OrderDots x={r.x} y={r.y - 64} n={r.n} r={6} gap={16} />
            </g>
          ))}
        </g>
      </Draggable>
    </Scene>
  );
}

/* ── 20 · The Clear Frame ────────────────────────────────────────
   A scribbled doodle hides letters. Inside the frame the scribble
   vanishes. Tagged 1–4: I, C, E, G. */
const L20_T = [
  { ch: 'I', n: 1, x: 760, y: 700 },
  { ch: 'C', n: 2, x: 230, y: 300 },
  { ch: 'E', n: 3, x: 690, y: 230 },
  { ch: 'G', n: 4, x: 300, y: 760 },
];
const L20_D = [
  { ch: 'B', x: 500, y: 480 },
  { ch: 'H', x: 150, y: 560 },
  { ch: 'F', x: 860, y: 450 },
  { ch: 'D', x: 520, y: 860 },
];
const L20_FRAGS = (() => {
  const r = rng(2121);
  return Array.from({ length: 70 }, () => ({ ch: 'ABCDEFGHI'[Math.floor(r() * 9)], part: Math.floor(r() * 3), x: 60 + r() * 880, y: 60 + r() * 880 }));
})();
const L20_NOISE = (() => {
  const r = rng(2020);
  return Array.from({ length: 230 }, () => {
    const x = 40 + r() * 920;
    const y = 40 + r() * 920;
    const k = r();
    if (k < 0.45) return `M${x} ${y} q${(r() - 0.5) * 120} ${(r() - 0.5) * 120} ${(r() - 0.5) * 140} ${(r() - 0.5) * 140}`;
    if (k < 0.75) return `M${x} ${y} l${(r() - 0.5) * 120} ${(r() - 0.5) * 120}`;
    const rr = 10 + r() * 30;
    return `M${x - rr} ${y} a${rr} ${rr} 0 1 0 ${rr * 2} 0`;
  }).join(' ');
})();
function L20({ isSolved }: LevelProps) {
  const [p, setP] = useState({ x: 500, y: 500 });
  return (
    <Scene
      defs={
        <mask id="l20m" maskUnits="userSpaceOnUse" x={-100} y={-100} width={1200} height={1200}>
          <rect x={-100} y={-100} width={1200} height={1200} fill="white" />
          <rect x={p.x - 110} y={p.y - 110} width={220} height={220} fill="black" />
        </mask>
      }
    >
      {[...L20_T, ...L20_D].map((l, i) => (
        <SLetter key={i} ch={l.ch} x={l.x} y={l.y} s={0.6} sw={9} />
      ))}
      {L20_T.map((t) => (
        <OrderDots key={t.ch} x={t.x + 52} y={t.y - 40} n={t.n} r={4} gap={10} />
      ))}
      <g mask="url(#l20m)">
        <path d={L20_NOISE} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        {L20_FRAGS.map((f, i) => (
          <SLetter key={i} ch={f.ch} x={f.x} y={f.y} s={0.6} sw={9} parts={[f.part, (f.part + 1) % 3]} />
        ))}
      </g>
      <Draggable initial={p} disabled={isSolved} onMove={setP} bounds={{ minX: 110, maxX: 890, minY: 110, maxY: 890 }}>
        <Ink lift>
          <path d="M-130 -130 H130 V130 H-130 Z M-110 -110 V110 H110 V-110 Z" fillRule="evenodd" fill={INK} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

export const chapter2: LevelConfig[] = [
  { id: 11, chapter: 2, title: 'Three Leaves', solution: seq('HCD'), component: L11 },
  { id: 12, chapter: 2, title: 'Perforated Card', solution: seq('BGE'), component: L12 },
  { id: 13, chapter: 2, title: 'Keyhole', solution: seq('DICA'), component: L13 },
  { id: 14, chapter: 2, title: 'Window Frame', solution: seq('FAH'), component: L14 },
  { id: 15, chapter: 2, title: 'Tracing Film', solution: seq('BFG'), component: L15 },
  { id: 16, chapter: 2, title: 'Spiderweb', solution: seq('EBI'), component: L16 },
  { id: 17, chapter: 2, title: 'Transparencies', solution: seq('EIC'), component: L17 },
  { id: 18, chapter: 2, title: 'The Ruler', solution: seq('DHBF'), component: L18 },
  { id: 19, chapter: 2, title: 'Star Chart', solution: seq('HBE'), component: L19 },
  { id: 20, chapter: 2, title: 'Clear Frame', solution: seq('ICEG'), component: L20 },
];
