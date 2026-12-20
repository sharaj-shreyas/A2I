/**
 * Level-building kit: everything levels share. Canvas space is 1000×1000.
 * Conventions the player learns over the game (all wordless):
 *   • a 3×3 arrangement maps to the keypad (top-left = A … bottom-right = I)
 *   • a count of n things means the n-th letter (1 = A … 9 = I)
 *   • pips / ticks beside things give their order
 *   • the Stairs icon means "order by size, small → large"
 */
import type { PointerEvent, ReactNode } from 'react';
import { INK, PAPER, rng } from '../engine/ink';

export { INK, PAPER, rng, roughRect } from '../engine/ink';
export { seq } from '../engine/types';

export const FONT = "'Permanent Marker', cursive";
export const GRAY = '#8d8a84';
export const LIGHT = '#d4d0c8';
export const LETTERS9 = 'ABCDEFGHI';

export function Scene({ children, defs, dark }: { children: ReactNode; defs?: ReactNode; dark?: boolean }) {
  return (
    <svg viewBox="0 0 1000 1000" className="level-svg">
      {defs ? <defs>{defs}</defs> : null}
      {dark ? <rect x={-1000} y={-1000} width={3000} height={3000} fill="#0e0e0e" /> : null}
      {children}
    </svg>
  );
}

/** Font letter (Permanent Marker). */
export function Ltr({
  ch,
  x,
  y,
  s = 90,
  fill = INK,
  rot = 0,
  flipX,
  flipY,
  opacity,
}: {
  ch: string;
  x: number;
  y: number;
  s?: number;
  fill?: string;
  rot?: number;
  flipX?: boolean;
  flipY?: boolean;
  opacity?: number;
}) {
  return (
    <text
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${flipX ? -1 : 1} ${flipY ? -1 : 1})`}
      y={s * 0.36}
      fontFamily={FONT}
      fontSize={s}
      textAnchor="middle"
      fill={fill}
      opacity={opacity}
      style={{ userSelect: 'none', pointerEvents: 'none' }}
    >
      {ch}
    </text>
  );
}

/** Hand stroke font for A–I in a 100×140 box. Each letter is a list of strokes. */
export const STROKES: Record<string, string[]> = {
  A: ['M5 140 L50 0', 'M50 0 L95 140', 'M22 88 H78'],
  B: ['M12 0 V140', 'M12 0 H52 Q88 0 88 35 Q88 70 52 70 H12', 'M12 70 H58 Q94 70 94 105 Q94 140 58 140 H12'],
  C: ['M92 22 Q78 0 52 0', 'M52 0 Q6 0 6 70 Q6 140 52 140', 'M52 140 Q78 140 92 118'],
  D: ['M12 0 V140', 'M12 0 H40 Q94 0 94 70', 'M94 70 Q94 140 40 140 H12'],
  E: ['M90 0 H12', 'M12 0 V140 H90', 'M12 70 H72'],
  F: ['M90 0 H12', 'M12 0 V140', 'M12 68 H70'],
  G: ['M92 22 Q78 0 52 0 Q6 0 6 70', 'M6 70 Q6 140 52 140 Q92 140 94 88', 'M94 88 V78 H56'],
  H: ['M12 0 V140', 'M88 0 V140', 'M12 70 H88'],
  I: ['M50 0 V140', 'M20 0 H80', 'M20 140 H80'],
};

/** Stroke-font letter centred at (x,y); height = 140*s. `parts` picks strokes. */
export function SLetter({
  ch,
  x,
  y,
  s = 1,
  sw = 14,
  stroke = INK,
  parts,
  opacity,
  flipX,
  flipY,
}: {
  ch: string;
  x: number;
  y: number;
  s?: number;
  sw?: number;
  stroke?: string;
  parts?: number[];
  opacity?: number;
  flipX?: boolean;
  flipY?: boolean;
}) {
  const strokes = STROKES[ch] ?? [];
  const use = parts ? parts.map((i) => strokes[i]).filter(Boolean) : strokes;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${flipX ? -s : s} ${flipY ? -s : s}) translate(-50 -70)`}
      fill="none"
      stroke={stroke}
      strokeWidth={sw / s}
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      style={{ pointerEvents: 'none' }}
    >
      {use.map((d, i) => (
        <path key={i} d={d} />
      ))}
    </g>
  );
}

/** Dice-style pip layouts for 1–9 on a 3×3 lattice. */
const PIP_LAYOUT: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
  7: [0, 2, 3, 4, 5, 6, 8],
  8: [0, 1, 2, 3, 5, 6, 7, 8],
  9: [0, 1, 2, 3, 4, 5, 6, 7, 8],
};

export function Pips({ x, y, n, size = 48, r, fill = INK }: { x: number; y: number; n: number; size?: number; r?: number; fill?: string }) {
  const rr = r ?? size / 9;
  return (
    <g fill={fill} style={{ pointerEvents: 'none' }}>
      {(PIP_LAYOUT[n] ?? []).map((i) => (
        <circle key={i} cx={x + ((i % 3) - 1) * (size / 3)} cy={y + (Math.floor(i / 3) - 1) * (size / 3)} r={rr} />
      ))}
    </g>
  );
}

/** A small row of order dots (1–4) — "this is number n". */
export function OrderDots({ x, y, n, r = 7, gap = 20, fill = INK }: { x: number; y: number; n: number; r?: number; gap?: number; fill?: string }) {
  return (
    <g fill={fill} style={{ pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => (
        <circle key={i} cx={x + (i - (n - 1) / 2) * gap} cy={y} r={r} />
      ))}
    </g>
  );
}

/** Tally marks in bundles of five. */
export function Tally({ x, y, n, h = 54, gap = 13, sw = 6, stroke = INK }: { x: number; y: number; n: number; h?: number; gap?: number; sw?: number; stroke?: string }) {
  const out: ReactNode[] = [];
  let cx = x;
  for (let b = 0; b < Math.ceil(n / 5); b++) {
    const k = Math.min(5, n - b * 5);
    const x0 = cx;
    for (let i = 0; i < Math.min(4, k); i++) {
      out.push(<path key={`${b}-${i}`} d={`M${cx} ${y - h / 2 + (i % 2) * 3} L${cx + (i % 2 ? 2 : -1)} ${y + h / 2}`} />);
      cx += gap;
    }
    if (k === 5) out.push(<path key={`${b}-x`} d={`M${x0 - 8} ${y + h / 2 - 6} L${cx - gap + 8} ${y - h / 2 + 6}`} />);
    cx += gap * 0.9;
  }
  return (
    <g stroke={stroke} strokeWidth={sw} strokeLinecap="round" fill="none" style={{ pointerEvents: 'none' }}>
      {out}
    </g>
  );
}

/** Centre of keypad cell i (0–8) in a 3×3 grid centred at (cx,cy). */
export const cell = (i: number, cx: number, cy: number, step: number) => ({
  x: cx + ((i % 3) - 1) * step,
  y: cy + (Math.floor(i / 3) - 1) * step,
});
export const li = (l: string) => LETTERS9.indexOf(l);

export function DotGrid({
  cx,
  cy,
  step,
  r = 8,
  fill = INK,
  opacity,
  hollow,
}: {
  cx: number;
  cy: number;
  step: number;
  r?: number;
  fill?: string;
  opacity?: number;
  hollow?: boolean;
}) {
  return (
    <g opacity={opacity} style={{ pointerEvents: 'none' }}>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, cx, cy, step);
        return hollow ? (
          <circle key={i} cx={p.x} cy={p.y} r={r} fill="none" stroke={fill} strokeWidth={r / 2.5} />
        ) : (
          <circle key={i} cx={p.x} cy={p.y} r={r} fill={fill} />
        );
      })}
    </g>
  );
}

export function Arrow({
  x1,
  y1,
  x2,
  y2,
  sw = 12,
  head = 26,
  stroke = INK,
  opacity,
}: {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  sw?: number;
  head?: number;
  stroke?: string;
  opacity?: number;
}) {
  const a = Math.atan2(y2 - y1, x2 - x1);
  const h1 = { x: x2 - head * Math.cos(a - 0.55), y: y2 - head * Math.sin(a - 0.55) };
  const h2 = { x: x2 - head * Math.cos(a + 0.55), y: y2 - head * Math.sin(a + 0.55) };
  return (
    <path
      d={`M${x1} ${y1} L${x2} ${y2} M${h1.x} ${h1.y} L${x2} ${y2} L${h2.x} ${h2.y}`}
      stroke={stroke}
      strokeWidth={sw}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      opacity={opacity}
      style={{ pointerEvents: 'none' }}
    />
  );
}

/** "Order small → large" icon: three growing dots on a rising line. `down` flips to large → small. */
export function Stairs({ x, y, s = 1, down, fill = INK }: { x: number; y: number; s?: number; down?: boolean; fill?: string }) {
  const rs = down ? [16, 11, 6] : [6, 11, 16];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill} opacity={0.75} style={{ pointerEvents: 'none' }}>
      {rs.map((r, i) => (
        <circle key={i} cx={i * 40} cy={-r} r={r} />
      ))}
      <path d="M-14 6 H96" stroke={fill} strokeWidth={4} strokeLinecap="round" />
      <path d="M80 -2 L96 6 L80 14" stroke={fill} strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

/** Dashed pencil guide line. */
export const Rail = ({ d, opacity = 0.25 }: { d: string; opacity?: number }) => (
  <path d={d} stroke={INK} strokeWidth={3} strokeDasharray="2 14" strokeLinecap="round" opacity={opacity} fill="none" style={{ pointerEvents: 'none' }} />
);

/** Wobbly hand-inked group. */
export const Ink = ({ children, lift }: { children: ReactNode; lift?: boolean }) => (
  <g filter={lift ? 'url(#ink-lift)' : 'url(#ink-wobble)'}>{children}</g>
);

/** Tappable group. */
export function Tap({ onTap, children, disabled }: { onTap: () => void; children: ReactNode; disabled?: boolean }) {
  return (
    <g
      onPointerDown={(e: PointerEvent) => {
        if (disabled) return;
        e.stopPropagation();
        onTap();
      }}
      style={{ cursor: disabled ? 'default' : 'pointer' }}
    >
      {children}
    </g>
  );
}

/** Rough circle / blob path. */
export function roughCircle(cx: number, cy: number, r: number, seed = 1, amp = 0.06, n = 28) {
  const rand = rng(seed);
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (rand() - 0.5) * 2 * amp);
    return `${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`;
  });
  return `M${pts.join(' L')} Z`;
}

/** Seeded scatter of points inside a box, keeping a minimum distance. */
export function scatter(seed: number, n: number, box: [number, number, number, number], minDist: number, avoid: { x: number; y: number; r: number }[] = []) {
  const rand = rng(seed);
  const out: { x: number; y: number }[] = [];
  let guard = 0;
  while (out.length < n && guard++ < n * 400) {
    const p = { x: box[0] + rand() * (box[2] - box[0]), y: box[1] + rand() * (box[3] - box[1]) };
    if (out.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < minDist)) continue;
    if (avoid.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < q.r)) continue;
    out.push(p);
  }
  return out;
}

/** Five-point star path centred at (x,y). */
export function starPath(x: number, y: number, r: number, inner = 0.45) {
  return (
    'M' +
    Array.from({ length: 10 }, (_, i) => {
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const rr = i % 2 ? r * inner : r;
      return `${(x + Math.cos(a) * rr).toFixed(1)} ${(y + Math.sin(a) * rr).toFixed(1)}`;
    }).join(' L') +
    ' Z'
  );
}

/** Polar helper (degrees, SVG clockwise). */
export const polar = (cx: number, cy: number, r: number, deg: number) => ({
  x: cx + r * Math.cos((deg * Math.PI) / 180),
  y: cy + r * Math.sin((deg * Math.PI) / 180),
});

/** Circular arrow icon (↻ when cw, ↺ otherwise). */
export function TurnIcon({ x, y, r = 34, cw = true, stroke = INK }: { x: number; y: number; r?: number; cw?: boolean; stroke?: string }) {
  const s = cw ? 1 : -1;
  const a0 = -150;
  const a1 = 120;
  const p0 = polar(0, 0, r, a0);
  const p1 = polar(0, 0, r, a1);
  const tip = { x: p1.x * s, y: p1.y };
  const tang = ((a1 + 90) * Math.PI) / 180;
  const hx = Math.cos(tang) * s;
  const hy = Math.sin(tang);
  return (
    <g transform={`translate(${x} ${y})`} stroke={stroke} strokeWidth={7} fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ pointerEvents: 'none' }}>
      <path d={`M${p0.x * s} ${p0.y} A${r} ${r} 0 1 ${cw ? 1 : 0} ${tip.x} ${tip.y}`} />
      <path d={`M${tip.x - hx * 16 - hy * 12 * s} ${tip.y - hy * 16 + hx * 12 * s} L${tip.x} ${tip.y} L${tip.x - hx * 16 + hy * 12 * s} ${tip.y - hy * 16 - hx * 12 * s}`} />
    </g>
  );
}

export const paperFill = PAPER;
