/**
 * Chapter 10 — Meta & UI-Breaking Puzzles
 * The keypad, the panel and the level number become part of the puzzle.
 */
import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Draggable } from '../../primitives/Draggable';
import { useClock } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import { RewardTree } from '../../engine/RewardTree';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { Arrow, INK, Ltr, OrderDots, PAPER, Pips, Rail, Scene, TurnIcon, cell, li, rng, roughRect, seq } from '../kit';

/** Little drawing of the black control panel with its keypad. */
function PanelIcon({ x, y, s = 1, highlightNumber }: { x: number; y: number; s?: number; highlightNumber?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-90} y={-120} width={180} height={240} rx={10} fill={INK} />
      {highlightNumber ? <circle cx={-56} cy={-92} r={20} fill="none" stroke={PAPER} strokeWidth={5} /> : null}
      <path d="M-66 -92 h20" stroke={PAPER} strokeWidth={6} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 0, 20, 44);
        return <circle key={i} cx={p.x} cy={p.y} r={9} fill={PAPER} opacity={0.8} />;
      })}
    </g>
  );
}

/* ── 91 · The Missing Key ────────────────────────────────────────
   One key has lost its letter. The code starts with that key: E I B. */
function L91(_: LevelProps) {
  return (
    <Scene>
      <rect x={130} y={380} width={200} height={240} rx={18} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="16 14" />
      <rect x={400} y={380} width={200} height={240} rx={18} fill="none" stroke={INK} strokeWidth={6} />
      <Ltr ch="I" x={500} y={500} s={150} />
      <rect x={670} y={380} width={200} height={240} rx={18} fill="none" stroke={INK} strokeWidth={6} />
      <Ltr ch="B" x={770} y={500} s={150} />
      <OrderDots x={230} y={680} n={1} />
      <OrderDots x={500} y={680} n={2} />
      <OrderDots x={770} y={680} n={3} />
    </Scene>
  );
}

/* ── 92 · Behind the Keypad ──────────────────────────────────────
   Push the keypad aside: chalk counts on the panel, 8 9 4 5 → H I D E. */
function L92Panel() {
  return (
    <svg viewBox="0 0 700 300" className="h-full w-full" preserveAspectRatio="xMidYMid meet">
      {[8, 9, 4, 5].map((n, i) => (
        <Pips key={i} x={215 + i * 90} y={150} n={n} size={60} r={6} fill="#e9e6df" />
      ))}
    </svg>
  );
}
function L92(_: LevelProps) {
  return (
    <Scene>
      <PanelIcon x={420} y={500} s={1.6} />
      <rect x={290} y={460} width={260} height={250} rx={16} fill="#2a2a2a" transform="translate(150 60) rotate(8 420 585)" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 570, 645, 70);
        return <circle key={i} cx={p.x} cy={p.y} r={14} fill={PAPER} opacity={0.8} transform="rotate(8 570 645)" />;
      })}
      <path d="M690 380 q80 40 110 140" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M776 500 l26 22 l12 -32" stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </Scene>
  );
}

/* ── 93 · Level Number ───────────────────────────────────────────
   Look at the level's own number. 9 → I, 3 → C. */
function L93(_: LevelProps) {
  return (
    <Scene>
      <PanelIcon x={500} y={420} s={1.9} highlightNumber />
      <Arrow x1={150} y1={110} x2={362} y2={232} sw={8} head={28} />
      {[0, 1].map((i) => (
        <rect key={i} x={380 + i * 140} y={780} width={100} height={120} rx={12} fill="none" stroke={INK} strokeWidth={6} strokeDasharray="12 10" />
      ))}
    </Scene>
  );
}

/* ── 94 · Upside Down ────────────────────────────────────────────
   The keypad has turned over. Press the keys in these places:
   top-left, right, bottom → I D B. */
function L94(_: LevelProps) {
  const marks: Record<number, number> = { 0: 1, 5: 2, 7: 3 };
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 520, 540, 190);
        return (
          <g key={i}>
            <rect x={p.x - 80} y={p.y - 80} width={160} height={160} rx={30} fill={marks[i] ? INK : 'none'} stroke={INK} strokeWidth={5} />
            {marks[i] ? <OrderDots x={p.x} y={p.y} n={marks[i]} r={10} gap={26} fill={PAPER} /> : null}
          </g>
        );
      })}
      <TurnIcon x={140} y={140} r={50} cw />
    </Scene>
  );
}

/* ── 95 · Echo ───────────────────────────────────────────────────
   Level 2, played backwards: F E D G. */
function L95(_: LevelProps) {
  return (
    <Scene>
      <g transform="translate(330 470) scale(0.42) translate(-500 -500)">
        <path d={roughRect(218, 272, 564, 456, 31, 7, 36)} fill={INK} />
        <circle cx={500} cy={186} r={60} fill={INK} />
        <circle cx={500} cy={814} r={60} fill={INK} />
        <g stroke={INK} strokeWidth={22} strokeLinecap="round" fill="none">
          <path d="M262 296 L170 214 L150 130 M738 296 L830 214 L850 130 M262 704 L170 786 L150 870 M738 704 L830 786 L850 870" />
        </g>
      </g>
      <Pips x={330} y={760} n={2} size={70} />
      <g transform="translate(690 470)" fill={INK}>
        <path d="M60 -70 L-20 0 L60 70 Z" />
        <path d="M-20 -70 L-100 0 L-20 70 Z" />
      </g>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={260 + i * 130} y={840} width={90} height={100} rx={10} fill="none" stroke={INK} strokeWidth={5} strokeDasharray="10 10" />
      ))}
    </Scene>
  );
}

/* ── 96 · The Sliding Picture ────────────────────────────────────
   Each key nudges the tile at its own place into the gap. The keys that
   mend the picture are the answer: D E H I. */
const SCRAMBLE = ['H', 'E', 'D', 'A'].map(li);
function boardFrom(presses: number[]) {
  const pos = Array.from({ length: 9 }, (_, i) => i); // pos[cell] = tile, 8 = gap
  let gap = 8;
  const press = (c: number) => {
    const adj = Math.abs((c % 3) - (gap % 3)) + Math.abs(Math.floor(c / 3) - Math.floor(gap / 3)) === 1;
    if (!adj) return;
    pos[gap] = pos[c];
    pos[c] = 8;
    gap = c;
  };
  SCRAMBLE.forEach(press);
  presses.forEach(press);
  return pos;
}
function Picture() {
  return (
    <g>
      <rect width={600} height={600} fill="#ece8df" />
      <circle cx={430} cy={150} r={80} fill={INK} />
      <path d="M0 430 Q150 320 300 400 T600 380 V600 H0 Z" fill="#4b4b4b" />
      <path d="M150 470 V270 M150 300 q-60 -40 0 -120 q60 80 0 120" stroke={INK} strokeWidth={16} fill={INK} />
      <path d="M0 520 H600" stroke={INK} strokeWidth={6} />
      <path d="M380 560 q40 -40 80 0 t80 0" stroke={PAPER} strokeWidth={8} fill="none" />
    </g>
  );
}
function L96({ keypadState }: LevelProps) {
  const pos = boardFrom(keypadState.map(li));
  const O = { x: 200, y: 230 };
  return (
    <Scene>
      <rect x={O.x - 14} y={O.y - 14} width={628} height={628} rx={12} fill={INK} />
      {pos.map((tile, c) =>
        tile === 8 ? null : (
          <svg key={tile} x={O.x + (c % 3) * 200 + 3} y={O.y + Math.floor(c / 3) * 200 + 3} width={194} height={194} viewBox={`${(tile % 3) * 200} ${Math.floor(tile / 3) * 200} 200 200`}>
            <Picture />
          </svg>
        ),
      )}
      <g transform="translate(830 90) scale(0.22)">
        <Picture />
        <rect width={600} height={600} fill="none" stroke={INK} strokeWidth={14} />
      </g>
    </Scene>
  );
}

/* ── 97 · Folded Edges ───────────────────────────────────────────
   The page is folded in at every edge. Unfold the flaps: 1 D, 2 B,
   3 F, 4 H (left, top, right, bottom). */
function L97({ isSolved }: LevelProps) {
  const flaps = [
    { key: 'L', axis: 'x' as const, rect: { x: 60, y: 260, w: 220, h: 480 }, b: { minX: -300, maxX: 0 }, content: { ch: 'D', n: 1, x: 170, y: 500 } },
    { key: 'T', axis: 'y' as const, rect: { x: 260, y: 60, w: 480, h: 220 }, b: { minY: -300, maxY: 0 }, content: { ch: 'B', n: 2, x: 500, y: 170 } },
    { key: 'R', axis: 'x' as const, rect: { x: 720, y: 260, w: 220, h: 480 }, b: { minX: 0, maxX: 300 }, content: { ch: 'F', n: 3, x: 830, y: 500 } },
    { key: 'B', axis: 'y' as const, rect: { x: 260, y: 720, w: 480, h: 220 }, b: { minY: 0, maxY: 300 }, content: { ch: 'H', n: 4, x: 500, y: 830 } },
  ];
  return (
    <Scene>
      {flaps.map((f) => (
        <g key={f.key}>
          <Ltr ch={f.content.ch} x={f.content.x} y={f.content.y} s={90} />
          <OrderDots x={f.content.x} y={f.content.y + 70} n={f.content.n} r={6} gap={16} />
        </g>
      ))}
      <rect x={280} y={280} width={440} height={440} fill="#f2efe8" stroke={INK} strokeWidth={3} />
      <path d="M380 420 q60 -40 120 0 t120 0 M380 520 q60 -40 120 0 t120 0" stroke={INK} strokeWidth={4} fill="none" opacity={0.25} />
      {flaps.map((f) => (
        <Draggable key={f.key} initial={{ x: 0, y: 0 }} axis={f.axis} bounds={f.b} disabled={isSolved}>
          <g filter="url(#ink-lift)">
            <rect x={f.rect.x} y={f.rect.y} width={f.rect.w} height={f.rect.h} fill="#d6d0c3" stroke={INK} strokeWidth={4} />
            <path
              d={
                f.axis === 'x'
                  ? `M${f.rect.x + f.rect.w / 2 - 10} ${f.rect.y + f.rect.h / 2 - 30} v60 M${f.rect.x + f.rect.w / 2 + 10} ${f.rect.y + f.rect.h / 2 - 30} v60`
                  : `M${f.rect.x + f.rect.w / 2 - 30} ${f.rect.y + f.rect.h / 2 - 10} h60 M${f.rect.x + f.rect.w / 2 - 30} ${f.rect.y + f.rect.h / 2 + 10} h60`
              }
              stroke={INK}
              strokeWidth={5}
              opacity={0.5}
            />
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 98 · Two Halves ─────────────────────────────────────────────
   Left: lift the cups (one at a time). Right: the order of their marks.
   ▲ 1, ● 2, ■ 3 → A C G. */
const L98_CUPS = [
  { sym: 'circle', ch: 'C', x: 140 },
  { sym: 'square', ch: 'G', x: 290 },
  { sym: 'tri', ch: 'A', x: 440 },
];
function Sym({ kind, x, y, s = 28, fill = PAPER }: { kind: string; x: number; y: number; s?: number; fill?: string }) {
  if (kind === 'circle') return <circle cx={x} cy={y} r={s} fill={fill} />;
  if (kind === 'square') return <rect x={x - s} y={y - s} width={s * 2} height={s * 2} fill={fill} />;
  return <path d={`M${x} ${y - s} L${x + s} ${y + s * 0.8} L${x - s} ${y + s * 0.8} Z`} fill={fill} />;
}
function L98({ isSolved }: LevelProps) {
  const [up, setUp] = useState(-1);
  return (
    <Scene>
      <path d="M520 80 V920" stroke={INK} strokeWidth={4} strokeDasharray="14 12" opacity={0.5} />
      <path d="M60 700 H500" stroke={INK} strokeWidth={5} />
      {L98_CUPS.map((c, i) => (
        <g key={i}>
          <Ltr ch={c.ch} x={c.x} y={650} s={60} />
          <motion.g animate={{ y: up === i ? -180 : 0 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
            <g
              onPointerDown={() => {
                if (isSolved) return;
                Sound.key();
                setUp((u) => (u === i ? -1 : i));
              }}
              style={{ cursor: 'pointer' }}
            >
              <path d={`M${c.x - 60} 700 L${c.x - 44} 560 H${c.x + 44} L${c.x + 60} 700 Z`} fill={INK} />
              <Sym kind={c.sym} x={c.x} y={630} s={20} />
            </g>
          </motion.g>
        </g>
      ))}
      {[
        { sym: 'tri', n: 1 },
        { sym: 'circle', n: 2 },
        { sym: 'square', n: 3 },
      ].map((r, i) => (
        <g key={i}>
          <Sym kind={r.sym} x={680} y={300 + i * 200} s={40} fill={INK} />
          <Pips x={840} y={300 + i * 200} n={r.n} size={70} />
        </g>
      ))}
    </Scene>
  );
}

/* ── 99 · The Mirror ─────────────────────────────────────────────
   In the mirror a finger presses keys. Positions are flipped, so read the
   letters themselves: B F G A. */
const L99_TAPS = ['B', 'F', 'G', 'A'].map(li);
function L99(_: LevelProps) {
  const t = useClock(true);
  const per = 0.95;
  const ph = t % (L99_TAPS.length * per + 1.6);
  const k = Math.floor(ph / per);
  const active = k < L99_TAPS.length ? L99_TAPS[k] : -1;
  const press = active >= 0 ? Math.sin(((ph % per) / per) * Math.PI) : 0;
  const mirrorCell = (i: number) => cell(Math.floor(i / 3) * 3 + (2 - (i % 3)), 500, 500, 190);
  const tip = active >= 0 ? mirrorCell(active) : { x: 820, y: 860 };
  return (
    <Scene>
      <rect x={160} y={160} width={680} height={680} rx={30} fill="#c9d0d1" stroke="#5b4636" strokeWidth={26} />
      <path d="M220 240 L300 200 M230 300 L360 220" stroke="#eef2f3" strokeWidth={10} strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = mirrorCell(i);
        return (
          <g key={i}>
            <rect x={p.x - 78} y={p.y - 78} width={156} height={156} rx={40} fill={i === active && press > 0.5 ? '#3a3a3a' : INK} />
            <Ltr ch={'ABCDEFGHI'[i]} x={p.x} y={p.y} s={70} fill={PAPER} flipX />
          </g>
        );
      })}
      <g transform={`translate(${tip.x + 20} ${tip.y + 30 - press * 20})`} opacity={active >= 0 ? 1 : 0.4}>
        <path d="M-14 0 Q-16 -30 0 -32 Q16 -30 14 0 L20 90 Q40 120 36 180 H-40 Q-60 120 -26 90 Z" fill="#e9d9c4" stroke={INK} strokeWidth={5} />
      </g>
    </Scene>
  );
}

/* ── 100 · The Tree ──────────────────────────────────────────────
   Shake the tree (drag the trunk side to side). Four loose fruits fall,
   one after another: F A D E. Then the forest blooms. */
const FRUIT_ORDER = ['F', 'A', 'D', 'E'];
const FRUITS = (() => {
  const r = rng(100);
  return 'ABCDEFGHI'.split('').map((ch, i) => ({ ch, x: 300 + ((i * 131) % 400) + (r() - 0.5) * 40, y: 250 + ((i * 97) % 220) }));
})();
function L100({ isSolved }: LevelProps) {
  const [sway, setSway] = useState(0);
  const energy = useRef(0);
  const last = useRef(0);
  const [fallen, setFallen] = useState<string[]>([]);
  const t = useClock(true);
  const onShake = (dx: number) => {
    energy.current += Math.abs(dx - last.current) / 500;
    last.current = dx;
    setSway(dx);
    const n = Math.min(4, Math.floor(energy.current));
    if (n > fallen.length) {
      Sound.pop();
      setFallen(FRUIT_ORDER.slice(0, n));
    }
  };
  return (
    <div className="relative h-full w-full">
      <Scene dark>
        <path d="M60 880 Q500 850 940 880" stroke="#5a5a5a" strokeWidth={6} fill="none" />
        <g transform={`rotate(${sway / 20} 500 880)`}>
          <path d="M500 880 Q490 700 500 560 M500 640 Q420 560 360 470 M500 600 Q590 520 650 430 M500 560 Q480 420 520 300 M380 500 Q330 420 300 350 M640 460 Q700 380 700 300 M520 300 Q470 240 420 230 M520 300 Q600 250 640 240" stroke={PAPER} strokeWidth={14} fill="none" strokeLinecap="round" />
          {FRUITS.filter((f) => !fallen.includes(f.ch)).map((f) => {
            const loose = FRUIT_ORDER.includes(f.ch);
            const jig = loose ? Math.sin(t * 9 + f.x) * Math.min(10, Math.abs(sway) / 6) : 0;
            return (
              <g key={f.ch} transform={`rotate(${jig} ${f.x} ${f.y - 30})`}>
                <path d={`M${f.x} ${f.y - 30} V${f.y - 18}`} stroke={PAPER} strokeWidth={4} />
                <circle cx={f.x} cy={f.y} r={26} fill={PAPER} />
                <Ltr ch={f.ch} x={f.x} y={f.y} s={30} />
              </g>
            );
          })}
        </g>
        {fallen.map((ch, i) => {
          const f = FRUITS.find((q) => q.ch === ch)!;
          return (
            <motion.g key={ch} initial={{ x: f.x - (260 + i * 160), y: f.y - 860 }} animate={{ x: 0, y: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
              <circle cx={260 + i * 160} cy={860} r={26} fill={PAPER} />
              <Ltr ch={ch} x={260 + i * 160} y={860} s={30} />
            </motion.g>
          );
        })}
        <Rail d="M330 950 H670" opacity={0.3} />
        <Draggable
          initial={{ x: 0, y: 0 }}
          axis="x"
          bounds={{ minX: -110, maxX: 110 }}
          returnIfMissed
          disabled={isSolved}
          onMove={(p) => onShake(p.x)}
        >
          <rect x={460} y={600} width={80} height={280} fill="transparent" />
          <circle cx={500} cy={950} r={22} fill="none" stroke="#777" strokeWidth={4} />
        </Draggable>
      </Scene>
      {isSolved ? (
        <div className="pointer-events-none absolute inset-0">
          {Array.from({ length: 14 }, (_, i) => (
            <motion.div
              key={i}
              className="absolute"
              style={{ left: `${(i * 7.3) % 92}%`, bottom: `${(i % 3) * 6}%`, width: `${16 + (i % 4) * 6}%` }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 + i * 0.12, type: 'spring', stiffness: 80, damping: 14 }}
            >
              <RewardTree solvedCount={100} fromSolvedCount={0} className="h-auto w-full" />
            </motion.div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export const chapter10: LevelConfig[] = [
  { id: 91, chapter: 10, title: 'The Missing Key', solution: seq('EIB'), component: L91, keypad: { blank: 'E' } },
  { id: 92, chapter: 10, title: 'Behind the Keypad', solution: seq('HIDE'), component: L92, keypad: { draggable: true }, panel: L92Panel, metaKeypadRule: 'draggable' },
  { id: 93, chapter: 10, title: 'Level Number', solution: seq('IC'), component: L93 },
  { id: 94, chapter: 10, title: 'Upside Down', solution: seq('IDB'), component: L94, keypad: { rotated: true }, metaKeypadRule: 'inverted' },
  { id: 95, chapter: 10, title: 'Echo', solution: seq('FEDG'), component: L95 },
  { id: 96, chapter: 10, title: 'The Sliding Picture', solution: seq('DEHI'), component: L96 },
  { id: 97, chapter: 10, title: 'Folded Edges', solution: seq('DBFH'), component: L97 },
  { id: 98, chapter: 10, title: 'Two Halves', solution: seq('ACG'), component: L98 },
  { id: 99, chapter: 10, title: 'The Mirror', solution: seq('BFGA'), component: L99, metaKeypadRule: 'mirrored' },
  { id: 100, chapter: 10, title: 'The Tree', solution: seq('FADE'), component: L100 },
];
