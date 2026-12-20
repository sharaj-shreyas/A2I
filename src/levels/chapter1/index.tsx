/**
 * Chapter 1 — Alignment & Negative Space (Draggable)
 * Ideas taught: things line up; cut-outs are meaningful; 3×3 = keypad;
 * counts map to letters (via the key in 05).
 */
import { useState, type ReactNode } from 'react';
import { Draggable } from '../../primitives/Draggable';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { INK, PAPER, Ink, Ltr, Pips, Rail, Scene, Stairs, cell, rng, roughRect, seq } from '../kit';

const cutMask = (id: string, glyph: ReactNode) => (
  <mask id={id} maskUnits="userSpaceOnUse" x={-2000} y={-2000} width={5000} height={5000}>
    <rect x={-2000} y={-2000} width={5000} height={5000} fill="white" />
    {glyph}
  </mask>
);

/* ── 01 · Clean Join ─────────────────────────────────────────────
   Left bar holds half an F. The long right bar carries three candidate
   right-halves (E, F, D). All three click into place, only F joins cleanly. */
const L01_LEFT = roughRect(260, 250, 242, 500, 11, 7, 40, ['right']);
const L01_RIGHT = roughRect(500, -350, 230, 1700, 23, 6, 40, ['left']);
function L01({ isSolved }: LevelProps) {
  const left = (
    <g stroke="black" strokeWidth={50} fill="none">
      <path d="M430 320 V680" />
      <path d="M405 345 H502 M405 490 H502" />
    </g>
  );
  const right = (
    <g stroke="black" strokeWidth={50} fill="none">
      <path d="M496 345 H612 M496 490 H577" /> {/* F (offset 0) */}
      <path d="M496 -38 H612 M496 70 H588 M496 250 H612" /> {/* E (offset +400) */}
      <path d="M496 700 Q664 700 664 900 Q664 1100 496 1100" /> {/* D (offset -400) */}
    </g>
  );
  return (
    <Scene defs={<>{cutMask('l01l', left)}{cutMask('l01r', right)}</>}>
      <Rail d="M615 20 V980" />
      <Ink>
        <path d={L01_LEFT} fill={INK} mask="url(#l01l)" />
      </Ink>
      <Draggable
        initial={{ x: 0, y: 200 }}
        axis="y"
        bounds={{ minY: -450, maxY: 450 }}
        snapTargets={[0, 400, -400].map((y) => ({ x: 0, y, radius: 30 }))}
        disabled={isSolved}
      >
        <Ink lift>
          <path d={L01_RIGHT} fill={INK} mask="url(#l01r)" />
          <g stroke={PAPER} strokeWidth={5} strokeLinecap="round" opacity={0.8}>
            {Array.from({ length: 34 }, (_, i) => (
              <path key={i} d={`M${i % 2 ? 700 : 690} ${-340 + i * 50} H716`} />
            ))}
          </g>
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 02 · Twin Figures ───────────────────────────────────────────
   A figure and its upside-down twin. Aligned, the seam shows a 3×3 map
   with a start dot, then moves: ↑ → →.  G → D → E → F. */
const SEAM = 500;
const L02_UP = roughRect(218, 272, 564, SEAM - 272 + 2, 31, 7, 36, ['bottom']);
const L02_DN = roughRect(218, SEAM - 2, 564, 728 - SEAM + 2, 57, 7, 36, ['top']);
const L02_GLYPH = (
  <g fill="black" stroke="black" strokeLinecap="round" strokeLinejoin="round">
    {Array.from({ length: 9 }, (_, i) => {
      const p = cell(i, 330, 500, 62);
      return <circle key={i} cx={p.x} cy={p.y} r={i === 6 ? 21 : 8} stroke="none" />;
    })}
    <g strokeWidth={26} fill="none">
      <path d="M485 568 V432 M450 466 L485 431 L520 466" />
      <path d="M560 500 H660 M626 466 L661 501 L626 536" />
      <path d="M690 500 H760 M726 466 L761 501 L726 536" />
    </g>
  </g>
);
function Twin({ flip, slab, mask }: { flip: boolean; slab: string; mask: string }) {
  const y = (v: number) => (flip ? 2 * SEAM - v : v);
  return (
    <>
      <path d={slab} fill={INK} mask={`url(#${mask})`} />
      <circle cx={500} cy={y(186)} r={60} fill={INK} />
      <rect x={482} y={Math.min(y(236), y(280))} width={36} height={44} fill={INK} />
      <g stroke={INK} strokeWidth={22} strokeLinecap="round" fill="none">
        <path d={`M262 ${y(296)} L170 ${y(214)} L150 ${y(130)}`} />
        <path d={`M738 ${y(296)} L830 ${y(214)} L850 ${y(130)}`} />
      </g>
      <circle cx={150} cy={y(122)} r={17} fill={INK} />
      <circle cx={850} cy={y(122)} r={17} fill={INK} />
      <circle cx={480} cy={y(180)} r={7} fill={PAPER} />
      <circle cx={520} cy={y(180)} r={7} fill={PAPER} />
    </>
  );
}
function L02({ isSolved }: LevelProps) {
  return (
    <Scene defs={<>{cutMask('l02u', L02_GLYPH)}{cutMask('l02d', L02_GLYPH)}</>}>
      <Rail d="M30 950 H970" />
      <Ink>
        <Twin flip={false} slab={L02_UP} mask="l02u" />
      </Ink>
      <Draggable initial={{ x: 205, y: 0 }} axis="x" bounds={{ minX: -250, maxX: 250 }} snapTargets={[{ x: 0, y: 0, radius: 24 }]} disabled={isSolved}>
        <Ink lift>
          <Twin flip slab={L02_DN} mask="l02d" />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 03 · Stretching Hounds ──────────────────────────────────────
   Two overlapping hounds; their legs are half-letters. Stretch the front
   hound until the halves pair up: B H A D. */
const T3 = 150;
const XS = [270, 400, 530, 660];
const KINDS = ['B', 'H', 'A', 'D'] as const;
const TOP = 455, MID = 527, BOT = 600, HIP = 420;
const leftHalf = (X: number, k: (typeof KINDS)[number]) =>
  ({
    H: `M${X + 10} ${TOP} V${BOT} M${X + 10} ${MID} H${X + 40}`,
    B: `M${X + 10} ${TOP} V${BOT} M${X + 10} ${TOP} H${X + 42} M${X + 10} ${MID} H${X + 42} M${X + 10} ${BOT} H${X + 42}`,
    D: `M${X + 10} ${TOP} V${BOT} M${X + 10} ${TOP} H${X + 40} M${X + 10} ${BOT} H${X + 40}`,
    A: `M${X + 4} ${BOT} L${X + 40} ${TOP} M${X + 17} 552 H${X + 40}`,
  })[k];
const rightHalf = (X: number, k: (typeof KINDS)[number]) => {
  const x = X - T3;
  return {
    H: `M${x + 70} ${TOP} V${BOT} M${x + 40} ${MID} H${x + 70}`,
    B: `M${x + 40} ${TOP} H${x + 46} A24 36 0 0 1 ${x + 46} ${MID} H${x + 40} M${x + 46} ${MID} A29 36.5 0 0 1 ${x + 46} ${BOT} H${x + 40}`,
    D: `M${x + 40} ${TOP} A34 72.5 0 0 1 ${x + 40} ${BOT}`,
    A: `M${x + 40} ${TOP} L${x + 76} ${BOT} M${x + 40} 552 H${x + 64}`,
  }[k];
};
const legStroke = { fill: 'none', stroke: INK, strokeWidth: 20, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
const stubStroke = { fill: 'none', stroke: INK, strokeWidth: 9, strokeLinecap: 'round' as const };
function L03({ isSolved }: LevelProps) {
  const leftStubs = XS.map((X, i) => `M${KINDS[i] === 'A' ? X + 40 : X + 10} ${HIP} V${TOP}`).join(' ');
  const rightStubs = XS.map((X, i) => (KINDS[i] === 'H' ? `M${X - T3 + 70} ${HIP} V${TOP}` : '')).join(' ');
  return (
    <Scene>
      <Rail d="M40 640 Q500 652 960 640" />
      <Ink>
        <path d="M240 362 Q248 318 330 322 L640 318 Q732 320 735 370 Q736 426 660 426 L300 428 Q238 426 240 362 Z" fill={INK} />
        <path d="M262 345 L215 268 L150 260 L102 284 L150 302 L190 306 L238 384 Z" fill={INK} />
        <path d="M204 270 L226 222 L236 278 Z" fill={INK} />
        <circle cx={168} cy={278} r={6} fill={PAPER} />
        <path d="M728 352 Q792 322 804 246" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
        <path d={XS.map((X, i) => leftHalf(X, KINDS[i])).join(' ')} {...legStroke} />
        <path d={leftStubs} {...stubStroke} />
      </Ink>
      <Draggable initial={{ x: 0, y: 0 }} axis="x" bounds={{ minX: 0, maxX: 230 }} snapTargets={[{ x: T3, y: 0, radius: 16 }]} disabled={isSolved}>
        <Ink lift>
          <path d="M130 362 Q134 320 212 322 L540 318 Q622 320 626 370 Q627 426 560 426 L190 428 Q128 426 130 362 Z" fill={INK} />
          <path d="M614 345 L661 268 L726 260 L774 284 L726 302 L686 306 L638 384 Z" fill={INK} />
          <path d="M672 270 L650 222 L640 278 Z" fill={INK} />
          <circle cx={708} cy={278} r={6} fill={PAPER} />
          <path d="M138 352 Q76 322 64 246" stroke={INK} strokeWidth={14} strokeLinecap="round" fill="none" />
          <path d={XS.map((X, i) => rightHalf(X, KINDS[i])).join(' ')} {...legStroke} />
          <path d={rightStubs} {...stubStroke} />
          <rect x={120} y={230} width={680} height={390} fill="transparent" />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 04 · The Zipper ─────────────────────────────────────────────
   Unzip the pocket. Inside: nine buttons and a thread sewn from a knot
   to a needle. Follow it: C → E → G → H. */
function L04({ isSolved }: LevelProps) {
  const [p, setP] = useState(175);
  const half = (y: number) => (y >= p ? 0 : 222 * Math.sqrt(Math.max(0, 1 - ((y - 150) / (p - 150)) ** 2)));
  const ys = Array.from({ length: 71 }, (_, i) => 150 + i * 10);
  const leftPoly = `M230 150 ${ys.map((y) => `L${(500 - half(y)).toFixed(1)} ${y}`).join(' ')} L500 850 L230 850 Z`;
  const rightPoly = `M770 150 ${ys.map((y) => `L${(500 + half(y)).toFixed(1)} ${y}`).join(' ')} L500 850 L770 850 Z`;
  const B = (l: number) => cell(l, 500, 430, 95);
  const [c, e, g, h] = [2, 4, 6, 7].map(B);
  return (
    <Scene>
      {/* lining with buttons and thread */}
      <g>
        {Array.from({ length: 9 }, (_, i) => {
          const q = B(i);
          return (
            <g key={i}>
              <circle cx={q.x} cy={q.y} r={24} fill="none" stroke={INK} strokeWidth={6} />
              {[-1, 1].flatMap((dx) => [-1, 1].map((dy) => <circle key={`${dx}${dy}`} cx={q.x + dx * 7} cy={q.y + dy * 7} r={3.5} fill={INK} />))}
            </g>
          );
        })}
        <path
          d={`M${c.x} ${c.y} Q${(c.x + e.x) / 2 + 18} ${(c.y + e.y) / 2 + 10} ${e.x} ${e.y} Q${(e.x + g.x) / 2 - 14} ${(e.y + g.y) / 2 - 16} ${g.x} ${g.y} Q${(g.x + h.x) / 2} ${g.y + 26} ${h.x} ${h.y} Q${h.x + 40} ${h.y + 60} 590 640`}
          fill="none"
          stroke={INK}
          strokeWidth={5}
          strokeDasharray="14 6"
        />
        <circle cx={c.x + 4} cy={c.y - 3} r={13} fill={INK} />
        <path d="M576 622 L628 688" stroke={INK} strokeWidth={6} strokeLinecap="round" />
        <ellipse cx={583} cy={630} rx={4} ry={8} transform="rotate(-38 583 630)" fill={PAPER} stroke={INK} strokeWidth={3} />
      </g>
      <Ink>
        <path d={leftPoly} fill={INK} />
        <path d={rightPoly} fill={INK} />
        {/* teeth */}
        <g stroke="#9a968f" strokeWidth={6}>
          {ys.filter((y) => y > 160 && y < 848).map((y, i) =>
            y < p ? (
              <g key={y}>
                <path d={`M${500 - half(y)} ${y} h-14`} />
                <path d={`M${500 + half(y)} ${y} h14`} />
              </g>
            ) : (
              <path key={y} d={`M${500 + (i % 2 ? -10 : 0)} ${y} h10`} />
            ),
          )}
        </g>
      </Ink>
      <Draggable initial={{ x: 0, y: 175 }} axis="y" bounds={{ minY: 175, maxY: 832 }} disabled={isSolved} onMove={(q) => setP(q.y)}>
        <Ink lift>
          <rect x={482} y={-14} width={36} height={78} rx={12} fill="#2a2a2a" stroke={PAPER} strokeWidth={3} />
          <rect x={492} y={24} width={16} height={26} rx={6} fill={PAPER} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 05 · The Key ────────────────────────────────────────────────
   A strip under a sliding cover pairs each letter with a count (the key
   for the whole game). Three ladybugs show 5, 1, 8 spots → E A H. */
const BUGS = [
  { x: 250, n: 5, seed: 3 },
  { x: 500, n: 1, seed: 8 },
  { x: 750, n: 8, seed: 21 },
];
function bugSpots(seed: number, n: number) {
  const r = rng(seed);
  const pts: { x: number; y: number }[] = [];
  while (pts.length < n) {
    const a = r() * Math.PI * 2;
    const d = 20 + r() * 52;
    const p = { x: Math.cos(a) * d, y: Math.sin(a) * d * 0.85 + 10 };
    if (Math.abs(p.x) < 10) continue;
    if (pts.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 30)) continue;
    pts.push(p);
  }
  return pts;
}
function L05({ isSolved }: LevelProps) {
  return (
    <Scene>
      {/* the key strip */}
      <rect x={90} y={175} width={820} height={165} fill="none" stroke={INK} strokeWidth={3} opacity={0.3} />
      {'ABCDEFGHI'.split('').map((l, i) => (
        <g key={l}>
          <Ltr ch={l} x={140 + i * 90} y={218} s={54} />
          <Pips x={140 + i * 90} y={292} n={i + 1} size={48} />
        </g>
      ))}
      <Draggable
        initial={{ x: 360, y: 0 }}
        axis="x"
        bounds={{ minX: -360, maxX: 360 }}
        snapTargets={Array.from({ length: 9 }, (_, i) => ({ x: -360 + i * 90, y: 0, radius: 45 }))}
        disabled={isSolved}
      >
        <Ink lift>
          <path d="M-1400 160 H2400 V356 H-1400 Z M455 178 V338 H545 V178 Z" fillRule="evenodd" fill={INK} />
          <g stroke={PAPER} strokeWidth={4} opacity={0.6}>
            <path d="M440 168 V172 M560 168 V172 M440 346 V350 M560 346 V350" />
          </g>
        </Ink>
      </Draggable>
      {/* ladybugs */}
      <Ink>
        {BUGS.map((b) => (
          <g key={b.x} transform={`translate(${b.x} 650)`}>
            <path d="M-34 -86 Q0 -122 34 -86 Z" fill={INK} />
            <path d="M-20 -110 Q-30 -140 -44 -146 M20 -110 Q30 -140 44 -146" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
            <ellipse cx={0} cy={10} rx={95} ry={92} fill={INK} />
            <path d="M0 -80 V100" stroke={PAPER} strokeWidth={5} />
            {bugSpots(b.seed, b.n).map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={12} fill={PAPER} />
            ))}
            {[-1, 1].flatMap((sx) => [-40, 10, 60].map((yy) => <path key={`${sx}${yy}`} d={`M${sx * 90} ${yy} l${sx * 32} ${yy / 5 + 8}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />))}
          </g>
        ))}
      </Ink>
    </Scene>
  );
}

/* ── 06 · Stacked Stones ─────────────────────────────────────────
   Each stone has one hole. Slide it along to find the dot hidden in its
   row. Top to bottom: C, D, H. */
const L06_ROWS = [
  { y: 330, target: 2, start: -120, marks: [0, 1] },
  { y: 500, target: 0, start: 120, marks: [1, 2] },
  { y: 670, target: 1, start: 120, marks: [0, 2] },
];
const L06_SLABS = L06_ROWS.map((r, i) => roughRect(140, r.y - 75, 720, 150, 70 + i * 13, 9, 34));
function L06({ isSolved }: LevelProps) {
  return (
    <Scene
      defs={L06_ROWS.map((r, i) => (
        <mask key={i} id={`l06m${i}`} maskUnits="userSpaceOnUse" x={-500} y={0} width={2000} height={1000}>
          <rect x={-500} y={0} width={2000} height={1000} fill="white" />
          <circle cx={500} cy={r.y} r={50} fill="black" />
        </mask>
      ))}
    >
      <g stroke={INK} strokeWidth={3} opacity={0.35}>
        <path d="M320 240 V760 M440 240 V760 M560 240 V760 M680 240 V760" />
      </g>
      {L06_ROWS.map((r, i) => (
        <g key={i}>
          {[0, 1, 2].map((c) => {
            const x = 380 + c * 120;
            return c === r.target ? (
              <circle key={c} cx={x} cy={r.y} r={22} fill={INK} />
            ) : (
              <path key={c} d={`M${x - 14} ${r.y - 14} L${x + 14} ${r.y + 14} M${x + 14} ${r.y - 14} L${x - 14} ${r.y + 14}`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
            );
          })}
        </g>
      ))}
      {L06_ROWS.map((r, i) => (
        <Draggable
          key={i}
          initial={{ x: r.start, y: 0 }}
          axis="x"
          bounds={{ minX: -150, maxX: 150 }}
          snapTargets={[-120, 0, 120].map((x) => ({ x, y: 0, radius: 60 }))}
          disabled={isSolved}
        >
          <Ink lift>
            <path d={L06_SLABS[i]} fill={i === 1 ? '#1f1f1f' : INK} mask={`url(#l06m${i})`} />
            <circle cx={500} cy={r.y} r={50} fill="none" stroke="#555" strokeWidth={4} />
          </Ink>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 07 · Two Combs ──────────────────────────────────────────────
   Mesh the combs. Three gaps survive under B, D and G; ordered small to
   large (stairs icon): G, B, D. */
const T7 = [140, 90, 210, 40, 170, 260, 120, 60, 200];
const GAP7: Record<number, number> = { 1: 120, 3: 200, 6: 50 };
const B7 = T7.map((t, i) => 300 - t - (GAP7[i] ?? 0));
function L07({ isSolved }: LevelProps) {
  const xs = T7.map((_, i) => 180 + i * 80);
  return (
    <Scene>
      {xs.map((x, i) => (
        <Ltr key={i} ch={'ABCDEFGHI'[i]} x={x} y={232} s={34} opacity={0.7} />
      ))}
      <Ink>
        <path d={roughRect(140, 258, 720, 44, 5, 3, 30)} fill={INK} />
        {xs.map((x, i) => (
          <rect key={i} x={x - 23} y={298} width={46} height={T7[i] + 2} rx={6} fill={INK} />
        ))}
      </Ink>
      <Draggable initial={{ x: 0, y: 210 }} axis="y" bounds={{ minY: 0, maxY: 280 }} snapTargets={[{ x: 0, y: 0, radius: 24 }]} disabled={isSolved}>
        <Ink lift>
          <path d={roughRect(140, 598, 720, 44, 9, 3, 30)} fill="#262626" />
          {xs.map((x, i) => (
            <rect key={i} x={x - 23} y={600 - B7[i]} width={46} height={B7[i] + 2} rx={6} fill="#262626" />
          ))}
        </Ink>
      </Draggable>
      <Stairs x={440} y={900} />
    </Scene>
  );
}

/* ── 08 · The Accordion ──────────────────────────────────────────
   Squeezed, its inner folds hide their marks. Stretch it: the folds carry
   4, 9 and 2 dots → D I B. */
const L08_MARKS: Record<number, { x: number; y: number }[]> = {
  1: [0.3, 0.7, 0.4, 0.62].map((x, i) => ({ x, y: [0.22, 0.38, 0.6, 0.82][i] })),
  4: Array.from({ length: 9 }, (_, i) => ({ x: [0.3, 0.68, 0.5][i % 3] + ((i * 37) % 7) / 60, y: 0.12 + i * 0.095 })),
  7: [
    { x: 0.35, y: 0.35 },
    { x: 0.62, y: 0.68 },
  ],
};
function L08({ isSolved }: LevelProps) {
  const [R, setR] = useState(330);
  const L = 190;
  const n = 9;
  const w = (R - L) / n;
  const maxW = (860 - L) / n;
  const open = Math.max(0, Math.min(1, (w / maxW - 0.55) / 0.4));
  return (
    <Scene>
      <Ink>
        <rect x={150} y={300} width={44} height={400} rx={10} fill={INK} />
        {Array.from({ length: n }, (_, k) => {
          const x0 = L + k * w;
          const x1 = x0 + w;
          const dip = k % 2 ? 26 : 0;
          const face = `M${x0} ${330 + (k % 2 ? 0 : 26)} L${x1} ${330 + dip} L${x1} ${670 - dip} L${x0} ${670 - (k % 2 ? 0 : 26)} Z`;
          return (
            <g key={k}>
              <path d={face} fill={k % 2 ? '#2d2d2d' : INK} stroke={PAPER} strokeWidth={2} />
              {(L08_MARKS[k] ?? []).map((m, i) => (
                <ellipse key={i} cx={x0 + m.x * w} cy={340 + m.y * 320} rx={Math.max(0.5, 8 * (w / maxW))} ry={8} fill={PAPER} opacity={open} />
              ))}
            </g>
          );
        })}
      </Ink>
      <Draggable initial={{ x: 330, y: 0 }} axis="x" bounds={{ minX: 330, maxX: 860 }} disabled={isSolved} onMove={(p) => setR(p.x)}>
        <Ink lift>
          <rect x={-4} y={300} width={44} height={400} rx={10} fill={INK} />
          <path d="M18 330 V670" stroke={PAPER} strokeWidth={4} opacity={0.6} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 09 · Sliding Screens ────────────────────────────────────────
   Three perforated screens. Only one arrangement lets light reach three
   marks at once; the marks number themselves 1–3: I, A, F. */
const L09_HOLES = [
  ['0,0', '2,1', '2,2', '1,2', '3,1'],
  ['0,0', '2,1', '2,2', '0,1', '2,0'],
  ['0,0', '2,1', '2,2', '0,2', '1,2'],
].map((h) => h.map((s) => s.split(',').map(Number) as [number, number]));
const L09_MARK: Record<string, number> = { '2,2': 1, '0,0': 2, '2,1': 3 };
const L09_COL = ['#c9c4b9', '#b2ada3', '#dcd7cd'];
function L09({ isSolved }: LevelProps) {
  const tabs = [
    { x: 270, y: 240 },
    { x: 660, y: 600 },
    { x: 660, y: 240 },
  ];
  return (
    <Scene
      defs={L09_HOLES.map((holes, k) => (
        <mask key={k} id={`l09m${k}`} maskUnits="userSpaceOnUse" x={-500} y={0} width={2000} height={1000}>
          <rect x={-500} y={0} width={2000} height={1000} fill="white" />
          {holes.map(([c, r]) => (
            <rect key={`${c}${r}`} x={400 + c * 100 - 32} y={350 + r * 100 - 32} width={64} height={64} rx={10} fill="black" />
          ))}
        </mask>
      ))}
    >
      <rect x={340} y={290} width={320} height={320} fill={INK} />
      {Object.entries(L09_MARK).map(([k, n]) => {
        const [c, r] = k.split(',').map(Number);
        return <Pips key={k} x={400 + c * 100} y={350 + r * 100} n={n} size={42} fill={PAPER} />;
      })}
      {L09_HOLES.map((_, k) => (
        <Draggable
          key={k}
          initial={{ x: [100, -100, 100][k], y: 0 }}
          axis="x"
          bounds={{ minX: -110, maxX: 110 }}
          snapTargets={[-100, 0, 100].map((x) => ({ x, y: 0, radius: 60 }))}
          disabled={isSolved}
        >
          <g filter="url(#ink-lift)">
            <rect x={250} y={300} width={500} height={300} fill={L09_COL[k]} stroke={INK} strokeWidth={4} mask={`url(#l09m${k})`} />
            <rect x={tabs[k].x} y={tabs[k].y} width={70} height={60} rx={8} fill={L09_COL[k]} stroke={INK} strokeWidth={4} />
            <path d={`M${tabs[k].x + 20} ${tabs[k].y + 20} v20 M${tabs[k].x + 35} ${tabs[k].y + 20} v20 M${tabs[k].x + 50} ${tabs[k].y + 20} v20`} stroke={INK} strokeWidth={4} />
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 10 · The Totem ──────────────────────────────────────────────
   Four carved heads. Lined up, a single cut line runs over a 3×3 of dots
   from the big dot: A B C E G (a "7"). */
const L10_HEADS = [
  { y0: 180, w: 300, seed: 3, start: 120 },
  { y0: 340, w: 380, seed: 7, start: -120 },
  { y0: 500, w: 290, seed: 11, start: 120 },
  { y0: 660, w: 350, seed: 15, start: -120 },
].map((h) => ({ ...h, path: roughRect(500 - h.w / 2, h.y0, h.w, 160, h.seed, 6, 30, ['top', 'bottom']) }));
const L10_GLYPH = (
  <g fill="black" stroke="black" strokeLinecap="round" strokeLinejoin="round">
    {Array.from({ length: 9 }, (_, i) => {
      const p = { x: 420 + (i % 3) * 80, y: [260, 500, 740][Math.floor(i / 3)] };
      return <circle key={i} cx={p.x} cy={p.y} r={i === 0 ? 24 : 10} stroke="none" />;
    })}
    <path d="M420 260 H580 L500 500 L420 740" fill="none" strokeWidth={20} />
    <path d="M412 690 L420 742 L466 718" fill="none" strokeWidth={20} />
    {/* decoy stub: another line that leads nowhere */}
    <path d="M580 420 L660 500" fill="none" strokeWidth={20} />
  </g>
);
function L10({ isSolved }: LevelProps) {
  return (
    <Scene defs={L10_HEADS.map((_, i) => <g key={i}>{cutMask(`l10m${i}`, L10_GLYPH)}</g>)}>
      <Rail d="M500 120 V880" opacity={0.15} />
      {L10_HEADS.map((h, i) => (
        <Draggable
          key={i}
          initial={{ x: h.start, y: 0 }}
          axis="x"
          bounds={{ minX: -130, maxX: 130 }}
          snapTargets={[-120, 0, 120].map((x) => ({ x, y: 0, radius: 60 }))}
          disabled={isSolved}
        >
          <Ink lift>
            <path d={h.path} fill={i % 2 ? '#1c1c1c' : INK} mask={`url(#l10m${i})`} />
            <g fill="none" stroke="#5a5a5a" strokeWidth={6} strokeLinecap="round">
              <path d={`M${500 - h.w / 2 + 20} ${h.y0 + 40} q20 -16 40 0`} />
              <path d={`M${500 + h.w / 2 - 60} ${h.y0 + 40} q20 -16 40 0`} />
              <path d={`M${500 - h.w / 2 + 14} ${h.y0 + 120} h30 M${500 + h.w / 2 - 44} ${h.y0 + 120} h30`} />
            </g>
          </Ink>
        </Draggable>
      ))}
    </Scene>
  );
}

export const chapter1: LevelConfig[] = [
  { id: 1, chapter: 1, title: 'Clean Join', solution: seq('F'), component: L01 },
  { id: 2, chapter: 1, title: 'Twin Figures', solution: seq('GDEF'), component: L02 },
  { id: 3, chapter: 1, title: 'Stretching Hounds', solution: seq('BHAD'), component: L03 },
  { id: 4, chapter: 1, title: 'The Zipper', solution: seq('CEGH'), component: L04 },
  { id: 5, chapter: 1, title: 'The Key', solution: seq('EAH'), component: L05 },
  { id: 6, chapter: 1, title: 'Stacked Stones', solution: seq('CDH'), component: L06 },
  { id: 7, chapter: 1, title: 'Two Combs', solution: seq('GBD'), component: L07 },
  { id: 8, chapter: 1, title: 'The Accordion', solution: seq('DIB'), component: L08 },
  { id: 9, chapter: 1, title: 'Sliding Screens', solution: seq('IAF'), component: L09 },
  { id: 10, chapter: 1, title: 'The Totem', solution: seq('ABCEG'), component: L10 },
];
