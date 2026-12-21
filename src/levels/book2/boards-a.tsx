/** Boards for chapters 11–20. Each draws into 1000×1000 canvas space. */
import { useId, useState, type ReactNode } from 'react';
import { useClock } from '../../primitives/useFrame';
import { Arrow, GRAY, INK, Ltr, OrderDots, PAPER, Pips, Stairs, cell, polar, starPath } from '../kit';
import { BlackTile, FilterIcon, MirrorIcon, RewindIcon, RotIcon, Thumb, TileBoard, TokenTray, Wheel, WheelCard, WhiteTile, layoutOrder } from './common';
import { LET, slideApply } from './sim';
import type { AntD, CardsD, CipherD, MemoryD, NextFrameD, RouteD, SeesawD, SlidingD, SquaresD, SymmetryD } from './sim';

export interface BoardProps<T> {
  d: T;
  id: number;
  keypadState?: string[];
  isSolved?: boolean;
}

/* ── 11 · Seesaws ────────────────────────────────────── */
function Seesaw({ x, y, l, r, rel, s = 1 }: { x: number; y: number; l: string[]; r: string[]; rel: number; s?: number }) {
  const th = (-12 * rel * Math.PI) / 180;
  const at = (dx: number, lift: number) => ({ x: x + dx * Math.cos(th) + lift * Math.sin(th), y: y + dx * Math.sin(th) - lift * Math.cos(th) });
  const a = at(-135, 0);
  const b = at(135, 0);
  const blocks = (items: string[], side: number) =>
    items.map((ch, j) => {
      const p = at(side * (78 + j * 52), 30);
      return <WhiteTile key={ch} x={p.x} y={p.y} ch={ch} s={48} />;
    });
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <path d={`M${x} ${y + 4} L${x - 26} ${y + 52} H${x + 26} Z`} fill={INK} />
      <path d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={INK} strokeWidth={10} strokeLinecap="round" />
      {blocks(l, -1)}
      {blocks(r, 1)}
    </g>
  );
}
export function SeesawBoard({ d }: BoardProps<SeesawD>) {
  const n = d.cons.length;
  const cols = n <= 4 ? 2 : 3;
  const cw = 900 / cols;
  const rows = Math.ceil(n / cols);
  const rh = 700 / rows;
  const s = Math.min(1.45, cw / 320, rh / 150);
  return (
    <g>
      <Stairs x={40} y={60} s={0.8} down />
      {d.cons.map((c, i) => (
        <Seesaw key={i} x={50 + cw * (i % cols) + cw / 2} y={90 + rh * (Math.floor(i / cols) + 0.62)} l={c.l} r={c.r} rel={c.rel} s={s} />
      ))}
      <TokenTray letters={d.letters} y={900} />
    </g>
  );
}

/* ── 12 · Cipher wheel ───────────────────────────────── */
export function CipherBoard({ d, isSolved }: BoardProps<CipherD>) {
  const two = d.examples.length > 1;
  const n = d.msg.length;
  return (
    <g>
      <Wheel cx={360} cy={420} s={0.98} rev={d.rev} disabled={isSolved} />
      {d.examples.map((e, k) => (
        <WheelCard key={k} x={850} y={two ? 230 + k * 300 : 380} outer={e.outer} inner={e.inner} k={two ? k + 1 : undefined} />
      ))}
      {d.msg.map((m, i) => {
        const x = 500 + (i - (n - 1) / 2) * 104;
        return (
          <g key={i}>
            {two ? <OrderDots x={x} y={812} n={m.k + 1} r={5} gap={13} /> : null}
            {d.mode === 'dec' ? <BlackTile x={x} y={868} ch={m.c} s={74} /> : <WhiteTile x={x} y={868} ch={m.c} s={74} />}
            {d.mode === 'dec' ? <WhiteTile x={x} y={950} s={56} dashed /> : <rect x={x - 28} y={922} width={56} height={56} rx={10} fill={INK} opacity={0.85} />}
          </g>
        );
      })}
    </g>
  );
}

/* ── 13 · Symmetry ───────────────────────────────────── */
function SymOverlay({ types, cx, cy, s }: { types: string[]; cx: number; cy: number; s: number }) {
  const h = s / 2 + 18;
  const lines: Record<string, string> = {
    V: `M${cx} ${cy - h} V${cy + h}`,
    H: `M${cx - h} ${cy} H${cx + h}`,
    D: `M${cx - h} ${cy - h} L${cx + h} ${cy + h}`,
    A: `M${cx + h} ${cy - h} L${cx - h} ${cy + h}`,
  };
  return (
    <g>
      {types.map((t) =>
        lines[t] ? (
          <path key={t} d={lines[t]} stroke="#b0412e" strokeWidth={5} strokeDasharray="12 9" />
        ) : (
          <g key={t} transform={`translate(${cx} ${cy - s / 2 - 46})`}>
            <circle r={24} fill="none" stroke={INK} strokeWidth={5} />
            {Array.from({ length: t === 'R4' ? 4 : 2 }, (_, i) => {
              const a = (i * 360) / (t === 'R4' ? 4 : 2);
              const p = polar(0, 0, 24, a);
              return <path key={i} d={`M${p.x} ${p.y} l-10 -8 M${p.x} ${p.y} l8 -10`} stroke={INK} strokeWidth={5} transform={`rotate(${a + 90} ${p.x} ${p.y})`} />;
            })}
          </g>
        ),
      )}
    </g>
  );
}
export function SymmetryBoard({ d, id, isSolved }: BoardProps<SymmetryD>) {
  const [marks, setMarks] = useState<Record<string, boolean>>({});
  const n = d.grids.length;
  const slots =
    n === 3
      ? [[200, 520], [500, 520], [800, 520]]
      : n === 4
        ? [[300, 330], [700, 330], [300, 730], [700, 730]]
        : [[190, 330], [500, 330], [810, 330], [345, 730], [655, 730]];
  const order = layoutOrder(n, id);
  const S = n === 3 ? 240 : 210;
  return (
    <g>
      {d.grids.map((g, k) => {
        const [cx, cy] = slots[order[k]];
        const step = S / 3;
        return (
          <g key={k}>
            <rect x={cx - S / 2} y={cy - S / 2} width={S} height={S} fill="#f4f1ea" stroke={INK} strokeWidth={4} />
            {Array.from({ length: 9 }, (_, c) => {
              const p = cell(c, cx, cy, step);
              const on = g.cells.includes(c);
              const key = `${k}-${c}`;
              return (
                <g key={c} onPointerDown={() => !on && !isSolved && setMarks((m) => ({ ...m, [key]: !m[key] }))} style={{ cursor: on ? 'default' : 'pointer' }}>
                  <rect x={p.x - step / 2} y={p.y - step / 2} width={step} height={step} fill="transparent" stroke={GRAY} strokeWidth={1.5} />
                  {on ? <circle cx={p.x} cy={p.y} r={step * 0.3} fill={INK} /> : marks[key] ? <circle cx={p.x} cy={p.y} r={step * 0.28} fill="none" stroke={GRAY} strokeWidth={5} strokeDasharray="6 6" /> : null}
                </g>
              );
            })}
            <SymOverlay types={g.types} cx={cx} cy={cy} s={S} />
            <OrderDots x={cx} y={cy + S / 2 + 34} n={k + 1} r={6} gap={16} />
          </g>
        );
      })}
    </g>
  );
}

/* ── 14 · Next frame ─────────────────────────────────── */
export function NextFrameBoard({ d }: BoardProps<NextFrameD>) {
  const S = 180;
  const pos = (t: number) => ({ x: 140 + (t % 4) * 240, y: t < 4 ? 300 : 680 });
  return (
    <g>
      {Array.from({ length: d.total }, (_, t) => {
        const { x, y } = pos(t);
        const f = d.frames[t];
        const ask = d.asks.map((a, i) => ({ ...a, i })).filter((a) => a.f === t);
        const step = S / 3;
        return (
          <g key={t}>
            <rect x={x - S / 2} y={y - S / 2} width={S} height={S} rx={10} fill={ask.length ? 'none' : '#f4f1ea'} stroke={INK} strokeWidth={4} strokeDasharray={ask.length ? '12 9' : undefined} />
            {Array.from({ length: 9 }, (_, c) => {
              const p = cell(c, x, y, step);
              return <circle key={c} cx={p.x} cy={p.y} r={4} fill={GRAY} opacity={0.6} />;
            })}
            {f.b !== undefined ? <circle cx={cell(f.b, x, y, step).x} cy={cell(f.b, x, y, step).y} r={20} fill={INK} /> : null}
            {f.r !== undefined ? <circle cx={cell(f.r, x, y, step).x} cy={cell(f.r, x, y, step).y} r={17} fill="none" stroke={INK} strokeWidth={6} /> : null}
            {ask.map((a, j) => (
              <g key={j} transform={`translate(${x - 40 + j * 80} ${y + S / 2 + 38})`}>
                {a.o === 'b' ? <circle r={13} fill={INK} /> : <circle r={11} fill="none" stroke={INK} strokeWidth={5} />}
                <OrderDots x={0} y={30} n={a.i + 1} r={4} gap={10} />
              </g>
            ))}
            {t < d.total - 1 && t % 4 !== 3 ? <Arrow x1={x + S / 2 + 10} y1={y} x2={x + S / 2 + 48} y2={y} sw={5} head={12} /> : null}
          </g>
        );
      })}
    </g>
  );
}

/* ── 15 · Echo (memory) ──────────────────────────────── */
export function MemoryBoard({ d }: BoardProps<MemoryD>) {
  const t = useClock(true);
  const slot = d.speed;
  const cycle = d.flashes.length * slot + 1.8;
  const ph = t % cycle;
  const k = Math.floor(ph / slot);
  const on = k < d.flashes.length && ph - k * slot < slot * 0.6 ? d.flashes[k] : null;
  const icons = d.twists;
  return (
    <g>
      {icons.map((tw, i) => {
        const x = 500 + (i - (icons.length - 1) / 2) * 230;
        if (tw === 'rev') return <RewindIcon key={tw} x={x} y={130} s={1.1} />;
        if (tw === 'mir') return <MirrorIcon key={tw} x={x} y={130} s={0.8} />;
        if (tw === 'rot') return <RotIcon key={tw} x={x} y={130} s={0.8} />;
        return <FilterIcon key={tw} x={x} y={130} s={1.2} />;
      })}
      {Array.from({ length: 9 }, (_, c) => {
        const p = cell(c, 500, 590, 230);
        const lit = on && on.c === c;
        return (
          <g key={c}>
            <circle cx={p.x} cy={p.y} r={86} fill={lit && on.s ? INK : '#e3ded3'} stroke={INK} strokeWidth={lit && !on.s ? 18 : 5} />
            {lit && on.s ? <circle cx={p.x} cy={p.y} r={110} fill="none" stroke={INK} strokeWidth={3} opacity={0.4} /> : null}
          </g>
        );
      })}
    </g>
  );
}

/* ── 16 · Ant rules ──────────────────────────────────── */
const AG = { x: 600, y: 545, s: 195 };
function AntTile({ k, x, y, s = 1 }: { k: string; x: number; y: number; s?: number }) {
  const g = (node: ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{node}</g>;
  if (k === 'R') return g(<path d="M-34 8 Q-36 -26 0 -28 Q38 -24 32 10 Q22 30 -6 28 Q-30 28 -34 8 Z" fill={INK} />);
  if (k === 'L') return g(<g><ellipse rx={46} ry={26} fill="#8fa3a8" /><path d="M-30 0 q15 -10 30 0 t30 0" stroke={PAPER} strokeWidth={4} fill="none" /></g>);
  if (k === 'U')
    return g(
      <g>
        {Array.from({ length: 6 }, (_, i) => {
          const p = polar(0, 0, 22, i * 60);
          return <circle key={i} cx={p.x} cy={p.y} r={16} fill="#c9a94a" stroke={INK} strokeWidth={3} />;
        })}
        <circle r={12} fill={INK} />
      </g>,
    );
  if ('NESW'.includes(k)) {
    const rot = { N: 0, E: 90, S: 180, W: 270 }[k as 'N'];
    return g(
      <g transform={`rotate(${rot})`}>
        <path d="M0 40 V-30 M-24 -8 L0 -36 L24 -8" stroke="#7a2f2a" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </g>,
    );
  }
  return null;
}
function TurnGlyph({ x, y, kind }: { x: number; y: number; kind: 'R' | 'L' | 'U' | 'F' }) {
  const d = { R: 'M0 30 V0 H34', L: 'M0 30 V0 H-34', U: 'M-12 30 V0 A12 12 0 0 1 12 0 V30', F: 'M-30 0 H0 V-32' }[kind];
  const head = { R: 'M24 -9 L34 0 L24 9', L: 'M-24 -9 L-34 0 L-24 9', U: 'M3 20 L12 30 L21 20', F: 'M-9 -22 L0 -32 L9 -22' }[kind];
  return (
    <g transform={`translate(${x} ${y})`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
      <path d={head} />
    </g>
  );
}
function AntIcon({ x, y, rot, s = 1 }: { x: number; y: number; rot: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={-24} rx={11} ry={12} fill="#7a2f2a" />
      <ellipse cx={0} cy={0} rx={9} ry={12} fill="#7a2f2a" />
      <ellipse cx={0} cy={26} rx={14} ry={19} fill="#7a2f2a" />
      {[-8, 0, 8].map((yy) => (
        <path key={yy} d={`M-28 ${yy - 7} L0 ${yy} L28 ${yy - 7}`} stroke="#7a2f2a" strokeWidth={4} fill="none" />
      ))}
      <path d="M-5 -34 l-12 -16 M5 -34 l12 -16" stroke="#7a2f2a" strokeWidth={4} />
    </g>
  );
}
export function AntBoard({ d }: BoardProps<AntD>) {
  const kinds = d.langton ? [] : [...new Set(d.tiles.filter((k) => k !== '.').map((k) => ('NESW'.includes(k) ? 'A' : k)))];
  const rot = { N: 0, E: 90, S: 180, W: 270 }[d.dir];
  const rows = d.langton ? 2 : kinds.length;
  return (
    <g>
      {/* legend */}
      <rect x={24} y={24} width={250} height={40 + rows * 100} rx={14} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="9 8" />
      {d.langton
        ? [
            { from: '#3a3a3a', to: PAPER, turn: 'R' as const },
            { from: PAPER, to: '#3a3a3a', turn: 'L' as const },
          ].map((row, i) => (
            <g key={i} transform={`translate(0 ${80 + i * 100})`}>
              <rect x={48} y={-30} width={60} height={60} fill={row.from} stroke={INK} strokeWidth={3} />
              <TurnGlyph x={150} y={6} kind={row.turn} />
              <Arrow x1={190} y1={0} x2={214} y2={0} sw={4} head={10} />
              <rect x={222} y={-22} width={44} height={44} fill={row.to} stroke={INK} strokeWidth={3} />
            </g>
          ))
        : kinds.map((k, i) => (
            <g key={k} transform={`translate(0 ${84 + i * 100})`}>
              <rect x={48} y={-36} width={72} height={72} fill="#ebe6db" stroke={INK} strokeWidth={2} />
              {k === 'A' ? <AntTile k="N" x={84} y={0} s={0.7} /> : <AntTile k={k} x={84} y={0} s={0.8} />}
              <TurnGlyph x={190} y={4} kind={k === 'A' ? 'F' : (k as 'R')} />
            </g>
          ))}
      {Array.from({ length: 9 }, (_, c) => {
        const p = cell(c, AG.x, AG.y, AG.s);
        const k = d.tiles[c];
        return (
          <g key={c}>
            <rect x={p.x - AG.s / 2 + 4} y={p.y - AG.s / 2 + 4} width={AG.s - 8} height={AG.s - 8} rx={12} fill={d.langton ? (k === 'd' ? '#3a3a3a' : '#ebe6db') : '#ebe6db'} stroke={GRAY} strokeWidth={3} />
            {!d.langton ? <AntTile k={k} x={p.x} y={p.y} /> : null}
          </g>
        );
      })}
      <AntIcon {...cell(d.start, AG.x, AG.y, AG.s)} rot={rot} />
      {d.exit ? (
        <g transform={`translate(${cell(d.exit.cell, AG.x, AG.y, AG.s).x + { N: 0, E: 1, S: 0, W: -1 }[d.exit.dir] * 160} ${cell(d.exit.cell, AG.x, AG.y, AG.s).y + { N: -1, E: 0, S: 1, W: 0 }[d.exit.dir] * 160})`}>
          <path d="M-56 30 Q0 -40 56 30 Z" fill={INK} />
          <ellipse cx={0} cy={14} rx={11} ry={8} fill={PAPER} />
        </g>
      ) : null}
    </g>
  );
}

/* ── 17 · Sliding picture II ─────────────────────────── */
export function SlidingBoard({ d, keypadState = [] }: BoardProps<SlidingD>) {
  const tiles = slideApply(d.start, keypadState.map((l) => LET.indexOf(l)));
  return (
    <g>
      <TileBoard tiles={tiles} picture={d.picture} />
      <Thumb picture={d.picture} gap={d.gap} x={840} y={60} />
    </g>
  );
}

/* ── 18 · Card stack ─────────────────────────────────── */
function Patterns({ id }: { id: string }) {
  const p = (name: string, body: ReactNode, size = 18) => (
    <pattern key={name} id={`${id}-${name}`} patternUnits="userSpaceOnUse" width={size} height={size}>
      <rect width={size} height={size} fill="#efebe2" />
      {body}
    </pattern>
  );
  return (
    <defs>
      {p('solid', <rect width={18} height={18} fill="#6f6b64" />)}
      {p('pale', <rect width={18} height={18} fill="#d3cdc0" />)}
      {p('h', <path d="M0 9 H18" stroke={INK} strokeWidth={3} />)}
      {p('v', <path d="M9 0 V18" stroke={INK} strokeWidth={3} />)}
      {p('d1', <path d="M0 18 L18 0" stroke={INK} strokeWidth={3} />)}
      {p('d2', <path d="M0 0 L18 18" stroke={INK} strokeWidth={3} />)}
      {p('dots', <circle cx={9} cy={9} r={3.5} fill={INK} />)}
      {p('grid', <path d="M0 9 H18 M9 0 V18" stroke={INK} strokeWidth={2} />)}
    </defs>
  );
}
export function CardsBoard({ d }: BoardProps<CardsD>) {
  const id = useId().replace(/:/g, '');
  return (
    <g>
      <Patterns id={id} />
      {d.cards.map((c) => (
        <g key={c.ch} filter="url(#ink-lift)">
          <rect x={c.x} y={c.y} width={c.w} height={c.h} rx={10} fill={`url(#${id}-${c.pat})`} stroke={INK} strokeWidth={5} />
          <circle cx={c.lx} cy={c.ly} r={34} fill={PAPER} stroke={INK} strokeWidth={3} />
          <Ltr ch={c.ch} x={c.lx} y={c.ly} s={46} />
        </g>
      ))}
      <g transform="translate(40 950)">
        <rect x={0} y={-16} width={60} height={20} fill={PAPER} stroke={INK} strokeWidth={3} />
        <rect x={10} y={-34} width={60} height={20} fill={PAPER} stroke={INK} strokeWidth={3} />
        <rect x={20} y={-52} width={60} height={20} fill={PAPER} stroke={INK} strokeWidth={3} />
        <Arrow x1={100} y1={0} x2={100} y2={-60} sw={5} head={14} />
      </g>
    </g>
  );
}

/* ── 19 · Cheapest road ──────────────────────────────── */
export function RouteBoard({ d }: BoardProps<RouteD>) {
  const P = (i: number) => {
    const c = cell(i, 500, 520, 300);
    return { x: c.x + d.jitter[i][0], y: c.y + d.jitter[i][1] };
  };
  return (
    <g>
      {d.edges.map((e, i) => {
        const a = P(e.a);
        const b = P(e.b);
        const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const h = { x: a.x + (b.x - a.x) * 0.72, y: a.y + (b.y - a.y) * 0.72 };
        return (
          <g key={i}>
            <path d={`M${a.x} ${a.y} L${b.x} ${b.y}`} stroke={INK} strokeWidth={7} />
            {e.dir ? <path d="M-20 -16 L12 0 L-20 16 Z" fill={INK} transform={`translate(${h.x} ${h.y}) rotate(${ang})`} /> : null}
            <circle cx={m.x} cy={m.y} r={27} fill={PAPER} stroke={INK} strokeWidth={3} />
            <Pips x={m.x} y={m.y} n={e.w} size={32} r={4} />
          </g>
        );
      })}
      {Array.from({ length: 9 }, (_, i) => {
        const p = P(i);
        const used = d.edges.some((e) => e.a === i || e.b === i);
        if (!used) return null;
        return (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r={38} fill={i === d.start || i === d.goal ? INK : '#f4f1ea'} stroke={INK} strokeWidth={5} />
            <Ltr ch={LET[i]} x={p.x} y={p.y} s={40} fill={i === d.start || i === d.goal ? PAPER : INK} />
            {d.tolls && d.tolls[i] ? <OrderDots x={p.x} y={p.y + 56} n={d.tolls[i]} r={6} gap={15} fill="#b0412e" /> : null}
          </g>
        );
      })}
      <g transform={`translate(${P(d.start).x - 46} ${P(d.start).y - 46})`}>
        <path d="M0 0 V-70 L46 -56 L0 -42" stroke={INK} strokeWidth={6} fill={INK} />
      </g>
      <path d={starPath(P(d.goal).x + 50, P(d.goal).y - 50, 26)} fill={INK} />
    </g>
  );
}

/* ── 20 · Count the squares ──────────────────────────── */
export function SquaresBoard({ d }: BoardProps<SquaresD>) {
  return (
    <g>
      {d.figs.map((f, i) => {
        const cx = 180 + i * 320;
        const cy = 520;
        const size = 270;
        const u = size / f.m;
        const x0 = cx - size / 2;
        const y0 = cy - size / 2;
        const segs: string[] = [];
        f.h.forEach((row, y) => row.forEach((on, x) => on && segs.push(`M${x0 + x * u} ${y0 + y * u} h${u}`)));
        f.v.forEach((row, y) => row.forEach((on, x) => on && segs.push(`M${x0 + x * u} ${y0 + y * u} v${u}`)));
        return (
          <g key={i}>
            {f.kind === 'sq' ? <rect x={cx - 28} y={cy - 220} width={56} height={56} fill="none" stroke={INK} strokeWidth={6} /> : <rect x={cx - 44} y={cy - 212} width={88} height={40} fill="none" stroke={INK} strokeWidth={6} />}
            <path d={segs.join(' ')} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            <OrderDots x={cx} y={cy + 200} n={f.ord} r={7} gap={18} />
          </g>
        );
      })}
    </g>
  );
}

