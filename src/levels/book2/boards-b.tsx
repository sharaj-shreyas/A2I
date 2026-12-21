/** Boards for chapters 21–30. */
import { useRef, useState, type ComponentType } from 'react';
import { useClock, useFrame } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import { Arrow, GRAY, INK, Ltr, OrderDots, PAPER, Pips, Tap, cell, polar } from '../kit';
import { MirrorIcon, NotePad, RewindIcon, RotIcon, Shape, SubBoard, Thumb, TileBoard, Wheel, WheelCard, WhiteTile } from './common';
import { AntBoard, CardsBoard, RouteBoard, SeesawBoard, type BoardProps } from './boards-a';
import { TWIST_KEYS, X, Y, edgeCell, tileConn, tiltMove, traceBeam, traceRail, twistApply } from './sim';
import type { BalanceD, CodeD, Edge, MasterD, MirrorsD, NumPathD, RailwayD, SumsD, SwitchesD, TiltD, TiltDir, TwistD } from './sim';

/* ── 21 · Balances ───────────────────────────────────── */
function PanItems({ counts, c, x, y }: { counts: number[]; c: number; x: number; y: number }) {
  const items: ({ k: number } | { die: number })[] = [];
  counts.forEach((n, k) => {
    for (let i = 0; i < n; i++) items.push({ k });
  });
  if (c) items.push({ die: c });
  const perRow = 3;
  return (
    <g>
      {items.map((it, i) => {
        const row = Math.floor(i / perRow);
        const inRow = Math.min(perRow, items.length - row * perRow);
        const px = x + ((i % perRow) - (inRow - 1) / 2) * 50;
        const py = y - 28 - row * 50;
        return 'die' in it ? (
          <g key={i}>
            <rect x={px - 23} y={py - 23} width={46} height={46} rx={8} fill={PAPER} stroke={INK} strokeWidth={3} />
            <Pips x={px} y={py} n={it.die} size={36} r={4} />
          </g>
        ) : (
          <Shape key={i} k={it.k} x={px} y={py} r={19} />
        );
      })}
    </g>
  );
}
export function BalanceBoard({ d }: BoardProps<BalanceD>) {
  const n = d.eqs.length;
  const cols = n <= 5 ? 1 : 2;
  const rows = Math.ceil(n / cols);
  const arm = cols === 1 ? 180 : 120;
  return (
    <g>
      {Array.from({ length: d.k }, (_, k) => (
        <g key={k}>
          <Shape k={k} x={500 + (k - (d.k - 1) / 2) * 150} y={90} r={30} />
          <OrderDots x={500 + (k - (d.k - 1) / 2) * 150} y={150} n={k + 1} r={6} gap={16} />
        </g>
      ))}
      {d.eqs.map((e, i) => {
        const cx = cols === 1 ? 500 : 255 + (i % cols) * 490;
        const cy = 250 + (Math.floor(i / cols) + 0.62) * (720 / rows);
        return (
          <g key={i}>
            <path d={`M${cx} ${cy} V${cy + 70} M${cx - 40} ${cy + 74} H${cx + 40}`} stroke={INK} strokeWidth={8} />
            <path d={`M${cx - arm} ${cy} H${cx + arm}`} stroke={INK} strokeWidth={8} strokeLinecap="round" />
            {[-1, 1].map((s) => (
              <path key={s} d={`M${cx + s * arm - 80} ${cy + 8} Q${cx + s * arm} ${cy + 40} ${cx + s * arm + 80} ${cy + 8} Z`} fill={INK} />
            ))}
            <PanItems counts={e.l} c={0} x={cx - arm} y={cy + 6} />
            <PanItems counts={e.r} c={e.c} x={cx + arm} y={cy + 6} />
          </g>
        );
      })}
    </g>
  );
}

/* ── 22 · Tilt box II ────────────────────────────────── */
export function TiltBoard({ d, isSolved }: BoardProps<TiltD>) {
  const G = { x: 500, y: 500, s: 180 };
  const [st, setSt] = useState({ b: d.start, g: d.gray });
  const [anim, setAnim] = useState<{ from: { b: number; g: number | null }; t: number } | null>(null);
  const [sunk, setSunk] = useState(false);
  const [stops, setStops] = useState<number[]>([]);
  const timer = useRef(0);
  useFrame((dt) => {
    if (!anim) return;
    const t = anim.t + dt / 0.25;
    if (t >= 1) setAnim(null);
    else setAnim({ ...anim, t });
  });
  const tilt = (dir: TiltDir) => {
    if (anim || sunk || isSolved) return;
    const r = tiltMove(st, dir, d.h, d.v, d.hole);
    if (r.b === st.b && r.g === st.g) return;
    const fresh = stops.length && stops[stops.length - 1] === d.hole;
    setAnim({ from: st, t: 0 });
    setSt({ b: r.b, g: r.g });
    setStops((s) => [...(fresh ? [] : s), r.b]);
    if (r.sunk) {
      Sound.pop();
      window.setTimeout(() => setSunk(true), 250);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        setSunk(false);
        setSt({ b: d.start, g: d.gray });
      }, 1500);
    } else Sound.key();
  };
  const lerp = (a: number, b: number, t: number) => {
    const p = cell(a, G.x, G.y, G.s);
    const q = cell(b, G.x, G.y, G.s);
    return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t };
  };
  const tt = anim ? anim.t : 1;
  const bp = anim ? lerp(anim.from.b, st.b, tt) : cell(st.b, G.x, G.y, G.s);
  const gp = st.g === null ? null : anim && anim.from.g !== null ? lerp(anim.from.g, st.g, tt) : cell(st.g, G.x, G.y, G.s);
  const walls: string[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const p = cell(r * 3 + c, G.x, G.y, G.s);
      if (r < 2 && d.h[r][c]) walls.push(`M${p.x - 90} ${p.y + 90} H${p.x + 90}`);
      if (c < 2 && d.v[r][c]) walls.push(`M${p.x + 90} ${p.y - 90} V${p.y + 90}`);
    }
  const hole = cell(d.hole, G.x, G.y, G.s);
  const pads: { d: TiltDir; x: number; y: number; v: [number, number] }[] = [
    { d: 'U', x: G.x, y: G.y - 380, v: [0, -1] },
    { d: 'D', x: G.x, y: G.y + 380, v: [0, 1] },
    { d: 'L', x: G.x - 380, y: G.y, v: [-1, 0] },
    { d: 'R', x: G.x + 380, y: G.y, v: [1, 0] },
  ];
  return (
    <g>
      <rect x={G.x - 280} y={G.y - 280} width={560} height={560} rx={16} fill="#d6d0c4" stroke={INK} strokeWidth={14} />
      <path d={walls.join(' ')} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={hole.x} cy={hole.y} r={40} fill={INK} />
      <circle {...{ cx: cell(d.start, G.x, G.y, G.s).x, cy: cell(d.start, G.x, G.y, G.s).y }} r={40} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" />
      {stops.map((s, i) => {
        const p = cell(s, G.x, G.y, G.s);
        return <circle key={i} cx={p.x + 54} cy={p.y + 54} r={8} fill={INK} opacity={0.5} />;
      })}
      {gp ? <circle cx={gp.x} cy={gp.y} r={36} fill="#a9a59c" stroke={INK} strokeWidth={5} /> : null}
      {!sunk ? (
        <g>
          <circle cx={bp.x} cy={bp.y} r={32} fill={PAPER} stroke={INK} strokeWidth={7} />
          <circle cx={bp.x - 10} cy={bp.y - 10} r={7} fill="#fff" />
        </g>
      ) : null}
      {pads.map((p) => (
        <Tap key={p.d} onTap={() => tilt(p.d)} disabled={isSolved}>
          <circle cx={p.x} cy={p.y} r={52} fill={PAPER} stroke={INK} strokeWidth={5} />
          <Arrow x1={p.x - p.v[0] * 24} y1={p.y - p.v[1] * 24} x2={p.x + p.v[0] * 24} y2={p.y + p.v[1] * 24} sw={8} head={18} />
        </Tap>
      ))}
    </g>
  );
}

/* ── 23 · Code breaker ───────────────────────────────── */
export function CodeBoard({ d }: BoardProps<CodeD>) {
  const n = d.guesses.length;
  const rowH = Math.min(100, 560 / n);
  const x0 = 500 - ((d.L - 1) * 92) / 2 - 80;
  return (
    <g>
      <NotePad y={90} />
      {d.guesses.map((g, i) => {
        const y = 220 + i * rowH;
        const pegs = [...Array(g.b).fill('b'), ...Array(g.w).fill('w')];
        while (pegs.length < d.L) pegs.push('');
        return (
          <g key={i}>
            {[...g.g].map((ch, j) => (
              <WhiteTile key={j} x={x0 + j * 92} y={y} ch={ch} s={Math.min(76, rowH - 12)} />
            ))}
            <rect x={x0 + d.L * 92 - 10} y={y - 36} width={96} height={72} rx={12} fill="#e3ded3" />
            {pegs.map((p, j) => {
              const px = x0 + d.L * 92 + 16 + (j % 2) * 38;
              const py = y - 16 + Math.floor(j / 2) * 32;
              return p === 'b' ? (
                <circle key={j} cx={px} cy={py} r={12} fill={INK} />
              ) : p === 'w' ? (
                <circle key={j} cx={px} cy={py} r={10} fill="none" stroke={INK} strokeWidth={4} />
              ) : (
                <circle key={j} cx={px} cy={py} r={4} fill={GRAY} />
              );
            })}
          </g>
        );
      })}
      {Array.from({ length: d.L }, (_, j) => (
        <rect key={j} x={x0 + j * 92 - 36} y={850} width={72} height={72} rx={12} fill={INK} />
      ))}
      <rect x={x0 + d.L * 92 - 10} y={850} width={96} height={72} rx={12} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" />
      <g fill={INK}>
        <circle cx={x0 + d.L * 92 + 16} cy={870} r={10} />
        <circle cx={x0 + d.L * 92 + 54} cy={870} r={10} />
        <circle cx={x0 + d.L * 92 + 16} cy={902} r={10} />
        <circle cx={x0 + d.L * 92 + 54} cy={902} r={10} />
      </g>
    </g>
  );
}

/* ── 24 · Mirror maze II ─────────────────────────────── */
const M = { x: 500, y: 510, s: 190 };
const g2w = (gx: number, gy: number) => ({ x: M.x + (gx - 1) * M.s, y: M.y + (gy - 1) * M.s });
const outside = (e: Edge) => (e.side === 'W' ? g2w(-1, e.i) : e.side === 'E' ? g2w(3, e.i) : e.side === 'N' ? g2w(e.i, -1) : g2w(e.i, 3));
export function MirrorsBoard({ d, isSolved }: BoardProps<MirrorsD>) {
  const [m, setM] = useState(d.init);
  const t = traceBeam(m, d.blocks, d.entry);
  const win = !!t.exit && t.exit.side === d.exit.side && t.exit.i === d.exit.i;
  const pts = t.pts.map(([x, y], i) => {
    if (i === 0) return outside(d.entry);
    return g2w(x, y);
  });
  const em = outside(d.entry);
  const ey = outside(d.exit);
  const rotOf = (s: string) => ({ W: 0, N: 90, E: 180, S: 270 })[s] ?? 0;
  return (
    <g>
      <rect x={M.x - 285} y={M.y - 285} width={570} height={570} fill="none" stroke={INK} strokeWidth={4} />
      <g stroke={INK} strokeWidth={2} strokeDasharray="4 10" opacity={0.35}>
        <path d={`M${M.x - 95} ${M.y - 285} V${M.y + 285} M${M.x + 95} ${M.y - 285} V${M.y + 285} M${M.x - 285} ${M.y - 95} H${M.x + 285} M${M.x - 285} ${M.y + 95} H${M.x + 285}`} />
      </g>
      {d.blocks.map((b) => {
        const p = cell(b, M.x, M.y, M.s);
        return <rect key={b} x={p.x - 70} y={p.y - 70} width={140} height={140} rx={10} fill={INK} />;
      })}
      <g transform={`translate(${em.x} ${em.y}) rotate(${rotOf(d.entry.side)})`}>
        <rect x={-40} y={-30} width={70} height={60} rx={8} fill={INK} />
      </g>
      <g transform={`translate(${ey.x} ${ey.y})`}>
        <path d="M-44 0 Q0 -36 44 0 Q0 36 -44 0 Z" fill={win ? INK : PAPER} stroke={INK} strokeWidth={5} />
        <circle r={14} fill={win ? PAPER : INK} />
      </g>
      <path d={'M' + pts.map((p) => `${p.x} ${p.y}`).join(' L')} stroke={INK} strokeWidth={5} fill="none" strokeDasharray={win ? undefined : '14 8'} style={{ pointerEvents: 'none' }} />
      {Object.entries(m).map(([k, o]) => {
        const p = cell(Number(k), M.x, M.y, M.s);
        const dd = o === '/' ? `M${p.x - 55} ${p.y + 55} L${p.x + 55} ${p.y - 55}` : `M${p.x - 55} ${p.y - 55} L${p.x + 55} ${p.y + 55}`;
        return (
          <Tap
            key={k}
            disabled={isSolved}
            onTap={() => {
              Sound.key();
              setM((mm) => ({ ...mm, [k]: mm[k] === '/' ? '\\' : '/' }));
            }}
          >
            <rect x={p.x - 90} y={p.y - 90} width={180} height={180} fill="transparent" />
            <path d={dd} stroke={GRAY} strokeWidth={16} strokeLinecap="round" />
            <path d={dd} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          </Tap>
        );
      })}
    </g>
  );
}

/* ── 25 · Twist blocks ───────────────────────────────── */
export function TwistBoard({ d, keypadState = [] }: BoardProps<TwistD>) {
  let tiles = [...d.start];
  for (const k of keypadState) if (k in TWIST_KEYS) tiles = twistApply(tiles, TWIST_KEYS[k]);
  return (
    <g>
      <TileBoard tiles={tiles} picture={d.picture} />
      {[0, 1, 3, 4].map((tl) => {
        const x = 200 + (X(tl) + 1) * 200;
        const y = 230 + (Y(tl) + 1) * 200;
        return (
          <g key={tl} transform={`translate(${x} ${y})`} style={{ pointerEvents: 'none' }}>
            <circle r={30} fill={PAPER} stroke={INK} strokeWidth={4} />
            <path d="M-16 -8 A18 18 0 1 1 -8 16" stroke={INK} strokeWidth={5} fill="none" />
            <path d="M-20 4 L-8 16 L4 6" stroke={INK} strokeWidth={5} fill="none" strokeLinejoin="round" />
          </g>
        );
      })}
      <Thumb picture={d.picture} gap={null} x={840} y={60} />
    </g>
  );
}

/* ── 26 · Railway II ─────────────────────────────────── */
export function RailBoard({ d, isSolved }: BoardProps<RailwayD>) {
  const G = { x: 500, y: 500, s: 200 };
  const [rots, setRots] = useState(d.init);
  const route = traceRail(d.tiles, rots, d.entry, d.exit);
  const ok = !!route;
  const t = useClock(ok);
  const sideXY = (s: string) => ({ N: [0, -100], S: [0, 100], E: [100, 0], W: [-100, 0] })[s] as [number, number];
  const arrowAt = (e: Edge, into: boolean) => {
    const p = cell(edgeCell(e), G.x, G.y, G.s);
    const [dx, dy] = sideXY(e.side);
    const a = { x: p.x + dx * 2.15, y: p.y + dy * 2.15 };
    const b = { x: p.x + dx * 1.15, y: p.y + dy * 1.15 };
    return into ? <Arrow x1={a.x} y1={a.y} x2={b.x} y2={b.y} sw={10} /> : <Arrow x1={b.x} y1={b.y} x2={a.x} y2={a.y} sw={10} />;
  };
  let train = null;
  if (route) {
    const k = Math.min(route.length - 1, (t * 2.2) % (route.length + 1));
    const i = Math.floor(k);
    const a = cell(route[i], G.x, G.y, G.s);
    const b = cell(route[Math.min(route.length - 1, i + 1)], G.x, G.y, G.s);
    train = { x: a.x + (b.x - a.x) * (k - i), y: a.y + (b.y - a.y) * (k - i) };
  }
  return (
    <g>
      {arrowAt(d.entry, true)}
      {arrowAt(d.exit, false)}
      {d.tiles.map((tile, i) => {
        const p = cell(i, G.x, G.y, G.s);
        if (!tile)
          return (
            <g key={i}>
              <rect x={p.x - 96} y={p.y - 96} width={192} height={192} fill="#cfcac0" />
              <path d={`M${p.x - 50} ${p.y + 30} Q${p.x - 40} ${p.y - 40} ${p.x + 10} ${p.y - 30} Q${p.x + 60} ${p.y - 20} ${p.x + 50} ${p.y + 30} Z`} fill="#6a6a6a" />
            </g>
          );
        const [s1, s2] = tileConn(tile.type, rots[i]);
        const [x1, y1] = sideXY(s1);
        const [x2, y2] = sideXY(s2);
        const on = ok && route!.includes(i);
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
            <path d={`M${p.x + x1} ${p.y + y1} Q${p.x} ${p.y} ${p.x + x2} ${p.y + y2}`} stroke={on ? INK : '#555'} strokeWidth={on ? 26 : 20} fill="none" />
            <path d={`M${p.x + x1} ${p.y + y1} Q${p.x} ${p.y} ${p.x + x2} ${p.y + y2}`} stroke={PAPER} strokeWidth={6} strokeDasharray="10 14" fill="none" />
          </Tap>
        );
      })}
      {d.stations.map((s) => {
        const p = cell(s, G.x, G.y, G.s);
        return (
          <g key={s} transform={`translate(${p.x + 58} ${p.y - 58})`} style={{ pointerEvents: 'none' }}>
            <path d="M-22 12 V-6 L0 -24 L22 -6 V12 Z" fill={INK} />
            <rect x={-6} y={0} width={12} height={12} fill={PAPER} />
          </g>
        );
      })}
      {train ? <rect x={train.x - 24} y={train.y - 16} width={48} height={32} rx={8} fill={INK} stroke={PAPER} strokeWidth={4} /> : null}
    </g>
  );
}

/* ── 27 · Flip switches ──────────────────────────────── */
export function SwitchBoard({ d }: BoardProps<SwitchesD>) {
  const levels = d.depth;
  const top = 250;
  const gapY = levels === 2 ? 210 : 165;
  const nodeXY = (node: number) => {
    const lv = Math.floor(Math.log2(node + 1));
    const j = node - (2 ** lv - 1);
    return { x: 500 + (j - (2 ** lv - 1) / 2) * (840 / 2 ** lv), y: top + lv * gapY };
  };
  const n = 2 ** levels - 1;
  const cupY = top + levels * gapY + 40;
  return (
    <g>
      {/* legend: a switch flips after a ball passes */}
      <g transform="translate(40 40)">
        <rect x={0} y={0} width={240} height={110} rx={12} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 8" />
        <circle cx={60} cy={55} r={18} fill={PAPER} stroke={INK} strokeWidth={4} />
        <path d="M60 55 l-26 26" stroke={INK} strokeWidth={8} strokeLinecap="round" />
        <circle cx={60} cy={18} r={9} fill={INK} />
        <Arrow x1={100} y1={55} x2={140} y2={55} sw={5} head={12} />
        <circle cx={180} cy={55} r={18} fill={PAPER} stroke={INK} strokeWidth={4} />
        <path d="M180 55 l26 26" stroke={INK} strokeWidth={8} strokeLinecap="round" />
      </g>
      <g>
        {Array.from({ length: d.balls }, (_, i) => (
          <circle key={i} cx={500 + (i - (d.balls - 1) / 2) * 50} cy={130} r={18} fill={INK} />
        ))}
        <Arrow x1={500} y1={160} x2={500} y2={top - 40} sw={5} head={14} />
      </g>
      {Array.from({ length: n }, (_, node) => {
        const p = nodeXY(node);
        const kids = [2 * node + 1, 2 * node + 2].map((c) => (c < n ? nodeXY(c) : { x: 500 + (c - n - (2 ** levels - 1) / 2) * (840 / 2 ** levels), y: cupY - 30 }));
        return (
          <g key={node}>
            {kids.map((k, i) => (
              <path key={i} d={`M${p.x} ${p.y} L${k.x} ${k.y}`} stroke={GRAY} strokeWidth={12} strokeLinecap="round" />
            ))}
          </g>
        );
      })}
      {Array.from({ length: n }, (_, node) => {
        const p = nodeXY(node);
        const s = d.states[node];
        return (
          <g key={node}>
            <circle cx={p.x} cy={p.y} r={26} fill={PAPER} stroke={INK} strokeWidth={5} />
            <path d={`M${p.x} ${p.y} l${s ? 34 : -34} 34`} stroke={INK} strokeWidth={12} strokeLinecap="round" />
            {d.fixed[node] ? (
              <g transform={`translate(${p.x + 34} ${p.y - 30})`}>
                <rect x={-12} y={-4} width={24} height={20} rx={3} fill={INK} />
                <path d="M-7 -4 V-12 A7 7 0 0 1 7 -12 V-4" stroke={INK} strokeWidth={4} fill="none" />
              </g>
            ) : null}
          </g>
        );
      })}
      {[...d.cups].map((ch, i) => {
        const x = 500 + (i - (2 ** levels - 1) / 2) * (840 / 2 ** levels);
        return (
          <g key={i}>
            <path d={`M${x - 40} ${cupY - 30} V${cupY + 40} H${x + 40} V${cupY - 30}`} stroke={INK} strokeWidth={6} fill="none" />
            <Ltr ch={ch} x={x} y={cupY + 90} s={48} />
          </g>
        );
      })}
    </g>
  );
}

/* ── 28 · Number path ────────────────────────────────── */
export function NumPathBoard({ d }: BoardProps<NumPathD>) {
  const G = { x: 520, y: 430, s: 220 };
  const missing = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => !Object.values(d.givens).includes(n));
  return (
    <g>
      <g transform="translate(110 110)">
        {(d.mode === 'king' ? [0, 45, 90, 135, 180, 225, 270, 315] : [0, 90, 180, 270]).map((a) => {
          const p = polar(0, 0, 52, a);
          return <Arrow key={a} x1={0} y1={0} x2={p.x} y2={p.y} sw={6} head={14} />;
        })}
        <circle r={12} fill={INK} />
      </g>
      {Array.from({ length: 9 }, (_, c) => {
        const p = cell(c, G.x, G.y, G.s);
        const v = d.givens[c];
        return (
          <g key={c}>
            <rect x={p.x - 104} y={p.y - 104} width={208} height={208} rx={14} fill={v ? '#f4f1ea' : 'none'} stroke={INK} strokeWidth={4} />
            {v ? <Pips x={p.x} y={p.y} n={v} size={120} r={13} /> : null}
          </g>
        );
      })}
      {missing.map((n, i) => {
        const x = 500 + (i - (missing.length - 1) / 2) * 140;
        return (
          <g key={n}>
            <rect x={x - 46} y={800} width={92} height={92} rx={12} fill="#f4f1ea" stroke={INK} strokeWidth={3} />
            <Pips x={x} y={846} n={n} size={60} r={7} />
            <rect x={x - 30} y={910} width={60} height={60} rx={10} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 6" />
          </g>
        );
      })}
    </g>
  );
}

/* ── 29 · Sum grid ───────────────────────────────────── */
export function SumsBoard({ d }: BoardProps<SumsD>) {
  const G = { x: 420, y: 420, s: 200 };
  const num = (v: number, x: number, y: number) => <Ltr ch={String(v)} x={x} y={y} s={64} />;
  return (
    <g>
      {Array.from({ length: 9 }, (_, c) => {
        const p = cell(c, G.x, G.y, G.s);
        const v = d.givens[c];
        const mk = d.marks.indexOf(c);
        return (
          <g key={c}>
            <rect x={p.x - 96} y={p.y - 96} width={192} height={192} rx={12} fill={v ? '#f4f1ea' : 'none'} stroke={INK} strokeWidth={4} />
            {v ? <Pips x={p.x} y={p.y} n={v} size={110} r={12} /> : null}
            {mk >= 0 ? (
              <g>
                <rect x={p.x - 60} y={p.y - 60} width={120} height={120} rx={10} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="8 6" />
                <OrderDots x={p.x} y={p.y + 78} n={mk + 1} r={5} gap={13} />
              </g>
            ) : null}
          </g>
        );
      })}
      {d.rows.map((v, r) => (
        <g key={`r${r}`}>
          <path d={`M${G.x + 310} ${G.y + (r - 1) * G.s} h30`} stroke={INK} strokeWidth={4} />
          {num(v, G.x + 400, G.y + (r - 1) * G.s)}
        </g>
      ))}
      {d.cols.map((v, c) => (
        <g key={`c${c}`}>
          <path d={`M${G.x + (c - 1) * G.s} ${G.y + 310} v30`} stroke={INK} strokeWidth={4} />
          {num(v, G.x + (c - 1) * G.s, G.y + 400)}
        </g>
      ))}
      {d.diag ? (
        <g>
          <Arrow x1={G.x + 300} y1={G.y + 300} x2={G.x + 350} y2={G.y + 350} sw={5} head={14} />
          {num(d.diag[0], G.x + 410, G.y + 410)}
          <Arrow x1={G.x - 300} y1={G.y + 300} x2={G.x - 350} y2={G.y + 350} sw={5} head={14} />
          {num(d.diag[1], G.x - 380, G.y + 420)}
        </g>
      ) : null}
    </g>
  );
}

/* ── 30 · Master locks ───────────────────────────────── */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const STAGES: Record<string, ComponentType<BoardProps<any>>> = {
  seesaw: SeesawBoard,
  cards: CardsBoard,
  ant: AntBoard,
  route: RouteBoard,
  balance: BalanceBoard,
  code: CodeBoard,
  switches: SwitchBoard,
  sums: SumsBoard,
  numpath: NumPathBoard,
};
export function MasterBoard({ d, id, isSolved }: BoardProps<MasterD>) {
  const Stage = STAGES[d.fam];
  const boxH = (k: string) => (k === 'wheel' ? 470 : 170);
  let y = 500 - d.ts.reduce((s, t) => s + boxH(t.kind) + 40, -40) / 2;
  return (
    <g>
      <rect x={14} y={180} width={580} height={640} rx={18} fill="none" stroke={INK} strokeWidth={4} />
      <SubBoard x={20} y={200} size={570}>
        <Stage d={d.data} id={id} isSolved={isSolved} />
      </SubBoard>
      {d.ts.map((t, i) => {
        const h = boxH(t.kind);
        const cy = y + h / 2;
        y += h + 40;
        const ax = i === 0 ? 600 : 800;
        return (
          <g key={i}>
            {i === 0 ? <Arrow x1={600} y1={500} x2={640} y2={cy} sw={6} head={16} /> : <Arrow x1={ax} y1={cy - h / 2 - 38} x2={ax} y2={cy - h / 2 - 4} sw={6} head={16} />}
            {t.kind === 'rev' ? <RewindIcon x={800} y={cy} s={1.2} /> : null}
            {t.kind === 'mir' ? <MirrorIcon x={800} y={cy} s={0.9} /> : null}
            {t.kind === 'rot' ? <RotIcon x={800} y={cy} s={0.9} /> : null}
            {t.kind === 'wheel' ? (
              <g>
                <Wheel cx={800} cy={cy - 60} s={0.5} rev={t.rev} disabled={isSolved} />
                <WheelCard x={800} y={cy + 170} outer={t.example.outer} inner={t.example.inner} s={0.55} />
              </g>
            ) : null}
          </g>
        );
      })}
    </g>
  );
}

