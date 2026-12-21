/** Shared visuals for levels 101–300. */
import { useState, type ReactNode } from 'react';
import { Draggable } from '../../primitives/Draggable';
import { Rotatable } from '../../primitives/Rotatable';
import { GRAY, INK, Ltr, PAPER, TurnIcon, cell, polar, rng, starPath } from '../kit';
import { innerSeq, LET } from './sim';

/** Draw a 1000×1000 board into a smaller box of the canvas. */
export function SubBoard({ x, y, size, children }: { x: number; y: number; size: number; children: ReactNode }) {
  return (
    <svg x={x} y={y} width={size} height={size} viewBox="0 0 1000 1000" overflow="visible">
      {children}
    </svg>
  );
}

export function BlackTile({ x, y, ch, s = 70 }: { x: number; y: number; ch?: string; s?: number }) {
  return (
    <g>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.18} fill={INK} />
      {ch ? <Ltr ch={ch} x={x} y={y} s={s * 0.62} fill={PAPER} /> : null}
    </g>
  );
}
export function WhiteTile({ x, y, ch, s = 70, dashed }: { x: number; y: number; ch?: string; s?: number; dashed?: boolean }) {
  return (
    <g>
      <rect x={x - s / 2} y={y - s / 2} width={s} height={s} rx={s * 0.18} fill="#f4f1ea" stroke={INK} strokeWidth={4} strokeDasharray={dashed ? '9 7' : undefined} />
      {ch ? <Ltr ch={ch} x={x} y={y} s={s * 0.62} /> : null}
    </g>
  );
}

/** Letter tokens the player can push around as a scratch pad. */
export function TokenTray({ letters, y, x0 = 500, gap = 92, s = 66 }: { letters: string; y: number; x0?: number; gap?: number; s?: number }) {
  const n = letters.length;
  return (
    <g>
      <rect x={x0 - (n * gap) / 2 - 20} y={y - s / 2 - 16} width={n * gap + 40} height={s + 32} rx={20} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="10 10" opacity={0.3} />
      {[...letters].map((ch, i) => (
        <Draggable key={ch + i} initial={{ x: x0 + (i - (n - 1) / 2) * gap, y }} silent>
          <g filter="url(#ink-lift)">
            <WhiteTile x={0} y={0} ch={ch} s={s} />
          </g>
        </Draggable>
      ))}
    </g>
  );
}

/** Tap letters to strike them out (deduction notepad). */
export function NotePad({ y, x0 = 500, gap = 86 }: { y: number; x0?: number; gap?: number }) {
  const [off, setOff] = useState<Record<string, boolean>>({});
  return (
    <g>
      {[...LET].map((ch, i) => {
        const x = x0 + (i - 4) * gap;
        return (
          <g key={ch} onPointerDown={() => setOff((o) => ({ ...o, [ch]: !o[ch] }))} style={{ cursor: 'pointer' }}>
            <rect x={x - 34} y={y - 34} width={68} height={68} rx={12} fill={off[ch] ? '#d7d2c7' : '#f4f1ea'} stroke={INK} strokeWidth={3} />
            <Ltr ch={ch} x={x} y={y} s={42} opacity={off[ch] ? 0.35 : 1} />
            {off[ch] ? <path d={`M${x - 24} ${y + 24} L${x + 24} ${y - 24}`} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
          </g>
        );
      })}
    </g>
  );
}

/** Cipher wheel: fixed outer ring (black), turnable inner ring (white). */
export function Wheel({ cx, cy, s = 1, rev, disabled }: { cx: number; cy: number; s?: number; rev: boolean; disabled?: boolean }) {
  const seq = innerSeq(rev);
  return (
    <g transform={`translate(${cx} ${cy}) scale(${s})`}>
      <circle r={345} fill={INK} />
      {[...LET].map((ch, p) => {
        const q = polar(0, 0, 300, -90 + p * 40);
        const t = polar(0, 0, 262, -90 + p * 40);
        return (
          <g key={ch}>
            <Ltr ch={ch} x={q.x} y={q.y} s={54} fill={PAPER} />
            <path d={`M${t.x} ${t.y} L${polar(0, 0, 250, -90 + p * 40).x} ${polar(0, 0, 250, -90 + p * 40).y}`} stroke={PAPER} strokeWidth={5} />
          </g>
        );
      })}
      <Rotatable cx={0} cy={0} initial={0} step={40} disabled={disabled}>
        <circle r={245} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
        {seq.map((li, p) => {
          const q = polar(0, 0, 200, -90 + p * 40);
          return <Ltr key={p} ch={LET[li]} x={q.x} y={q.y} s={52} rot={p * 40} />;
        })}
        <circle r={130} fill="none" stroke={GRAY} strokeWidth={3} strokeDasharray="6 10" />
        <path d="M0 -120 L14 -96 L-14 -96 Z" fill={INK} />
      </Rotatable>
      <circle r={40} fill={INK} />
    </g>
  );
}

/** Example card: this outer letter sits over this inner letter. */
export function WheelCard({ x, y, outer, inner, k, s = 1 }: { x: number; y: number; outer: string; inner: string; k?: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-60} y={-110} width={120} height={220} rx={16} fill="none" stroke={INK} strokeWidth={4} strokeDasharray="10 8" />
      <BlackTile x={0} y={-45} ch={outer} s={84} />
      <WhiteTile x={0} y={45} ch={inner} s={84} />
      {k ? (
        <g fill={INK}>
          {Array.from({ length: k }, (_, i) => (
            <circle key={i} cx={(i - (k - 1) / 2) * 20} cy={-132} r={7} />
          ))}
        </g>
      ) : null}
    </g>
  );
}

/* ── transform icons (memory echo, master locks) ─────── */
export function RewindIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={INK}>
      <path d="M40 -40 L-10 0 L40 40 Z" />
      <path d="M-10 -40 L-60 0 L-10 40 Z" />
    </g>
  );
}
function MiniPad({ s = 1 }: { s?: number }) {
  return (
    <g transform={`scale(${s})`}>
      <rect x={-60} y={-60} width={120} height={120} rx={14} fill={INK} />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 0, 0, 36);
        return <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 11 : 7} fill={PAPER} />;
      })}
    </g>
  );
}
export function MirrorIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <MiniPad />
      <path d="M0 -84 V84" stroke={INK} strokeWidth={5} strokeDasharray="10 8" />
      <path d="M-86 0 h-30 m14 -14 l-14 14 l14 14 M86 0 h30 m-14 -14 l14 14 l-14 14" stroke={INK} strokeWidth={5} fill="none" />
    </g>
  );
}
export function RotIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <MiniPad />
      <path d="M78 -60 A96 96 0 0 1 78 60" stroke={INK} strokeWidth={6} fill="none" />
      <path d="M62 52 L80 62 L88 42" stroke={INK} strokeWidth={6} fill="none" strokeLinejoin="round" />
    </g>
  );
}
export function FilterIcon({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={-40} cy={0} r={26} fill={INK} />
      <circle cx={40} cy={0} r={26} fill="none" stroke={INK} strokeWidth={8} />
      <path d="M14 -30 L66 30" stroke={INK} strokeWidth={8} strokeLinecap="round" />
    </g>
  );
}

/* ── shapes for the balance puzzles ──────────────────── */
export function Shape({ k, x, y, r = 22, fill = INK }: { k: number; x: number; y: number; r?: number; fill?: string }) {
  if (k === 0) return <circle cx={x} cy={y} r={r} fill={fill} />;
  if (k === 1) return <path d={`M${x} ${y - r * 1.1} L${x + r * 1.1} ${y + r * 0.9} L${x - r * 1.1} ${y + r * 0.9} Z`} fill={fill} />;
  if (k === 2) return <rect x={x - r * 0.9} y={y - r * 0.9} width={r * 1.8} height={r * 1.8} fill={fill} />;
  return <path d={starPath(x, y, r * 1.25)} fill={fill} />;
}

/* ── pictures for the tile puzzles (600×600) ─────────── */
export function Picture({ n }: { n: number }) {
  const bg = '#ece8df';
  const pics: ReactNode[] = [
    <g key={0}>
      <rect width={600} height={600} fill={bg} />
      <circle cx={430} cy={140} r={78} fill={INK} />
      <path d="M0 430 Q150 320 300 400 T600 380 V600 H0 Z" fill="#4b4b4b" />
      <path d="M150 470 V260 M150 300 q-70 -40 0 -140 q70 100 0 140" stroke={INK} strokeWidth={16} fill={INK} />
      <path d="M380 560 q40 -40 80 0 t80 0 M40 70 q30 -20 60 0" stroke={PAPER} strokeWidth={8} fill="none" />
      <path d="M260 120 l20 -14 l20 14" stroke={INK} strokeWidth={6} fill="none" />
    </g>,
    <g key={1}>
      <rect width={600} height={600} fill="#3a3a3a" />
      <circle cx={110} cy={110} r={60} fill={PAPER} />
      <circle cx={140} cy={95} r={56} fill="#3a3a3a" />
      <path d="M170 560 V330 L330 200 L490 330 V560 Z" fill={PAPER} />
      <rect x={290} y={430} width={80} height={130} fill={INK} />
      <rect x={210} y={350} width={60} height={60} fill="#e8c56a" />
      <rect x={400} y={350} width={60} height={60} fill="#e8c56a" />
      <path d="M0 560 H600" stroke={PAPER} strokeWidth={8} />
      {[440, 500, 560].map((x) => (
        <circle key={x} cx={x} cy={60 + (x % 7) * 9} r={5} fill={PAPER} />
      ))}
    </g>,
    <g key={2}>
      <rect width={600} height={600} fill={bg} />
      <path d="M0 380 q50 -20 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 V600 H0 Z" fill="#5d6e73" />
      <path d="M150 380 H450 L410 450 H190 Z" fill={INK} />
      <path d="M300 380 V110 L440 350 Z" fill="#4b4b4b" />
      <path d="M290 130 L190 350 H290 Z" fill="#9a958b" />
      <path d="M80 160 q20 -18 40 0 q20 -18 40 0 M460 100 q16 -14 32 0 q16 -14 32 0" stroke={INK} strokeWidth={7} fill="none" />
      <circle cx={520} cy={520} r={30} fill={PAPER} />
    </g>,
    <g key={3}>
      <rect width={600} height={600} fill="#5d6e73" />
      <path d="M140 300 Q260 180 400 300 Q260 420 140 300 Z M400 300 L500 230 V370 Z" fill={PAPER} />
      <circle cx={210} cy={285} r={14} fill={INK} />
      <path d="M260 230 V370 M310 240 V360" stroke="#5d6e73" strokeWidth={10} />
      {[
        [470, 120, 22],
        [520, 70, 14],
        [430, 60, 10],
        [90, 110, 18],
      ].map(([x, y, r]) => (
        <circle key={x} cx={x} cy={y} r={r} fill="none" stroke={PAPER} strokeWidth={6} />
      ))}
      <path d="M60 600 q30 -120 0 -200 M110 600 q-30 -100 10 -170 M520 600 q30 -90 0 -150" stroke={INK} strokeWidth={14} fill="none" />
    </g>,
    <g key={4}>
      <rect width={600} height={600} fill={bg} />
      <path d="M0 500 L180 200 L280 340 L380 150 L600 500 Z" fill="#4b4b4b" />
      <path d="M380 150 L330 230 L380 210 L430 240 Z" fill={PAPER} />
      <path d="M380 150 V60 L450 80 L380 100" stroke={INK} strokeWidth={8} fill={INK} />
      <path d="M0 500 H600 V600 H0 Z" fill={INK} />
      <path d="M60 110 q30 -40 70 -10 q30 -30 60 10 Z" fill="#9a958b" />
      <path d="M80 560 h80 M260 540 h120 M460 570 h70" stroke={PAPER} strokeWidth={8} />
    </g>,
  ];
  return <>{pics[n % pics.length]}</>;
}

/** 3×3 tile board for sliding/twist puzzles; tiles[cell] = piece index or -1. */
export function TileBoard({ tiles, picture, x0 = 200, y0 = 230, size = 600 }: { tiles: number[]; picture: number; x0?: number; y0?: number; size?: number }) {
  const t = size / 3;
  const v = 200;
  return (
    <g>
      <rect x={x0 - 14} y={y0 - 14} width={size + 28} height={size + 28} rx={12} fill={INK} />
      {tiles.map((p, c) =>
        p < 0 ? null : (
          <svg key={p} x={x0 + (c % 3) * t + 3} y={y0 + Math.floor(c / 3) * t + 3} width={t - 6} height={t - 6} viewBox={`${(p % 3) * v} ${Math.floor(p / 3) * v} ${v} ${v}`}>
            <Picture n={picture} />
          </svg>
        ),
      )}
    </g>
  );
}
export function Thumb({ picture, gap, x, y, s = 0.24 }: { picture: number; gap: number | null; x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Picture n={picture} />
      {gap !== null ? <rect x={(gap % 3) * 200} y={Math.floor(gap / 3) * 200} width={200} height={200} fill={INK} /> : null}
      <rect width={600} height={600} fill="none" stroke={INK} strokeWidth={14} />
    </g>
  );
}

/** Deterministic shuffle of 0..n-1 (layout variety without randomness at runtime). */
export function layoutOrder(n: number, seed: number) {
  const r = rng(seed);
  const a = [...Array(n).keys()];
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export { TurnIcon };
