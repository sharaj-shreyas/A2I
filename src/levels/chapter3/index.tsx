/**
 * Chapter 3 — Rotation, Reflection & Symmetry (Rotatable, SVG transforms)
 */
import { useState } from 'react';
import { Draggable } from '../../primitives/Draggable';
import { Rotatable, norm } from '../../primitives/Rotatable';
import { useClock } from '../../primitives/useFrame';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { GRAY, INK, Ink, Ltr, OrderDots, PAPER, Pips, Rail, SLetter, Scene, Stairs, Tap, TurnIcon, polar, rng, seq, starPath } from '../kit';

/* ── 21 · The Compass ────────────────────────────────────────────
   Turn the dial until its star sits under the needle (north star above).
   Tail •, left ••, right ••• point to D, H, A. */
const L21_C = { x: 500, y: 560 };
const L21_SLOTS = ['★', 'E', 'B', 'A', 'G', '', 'D', 'I', 'C', 'H', 'F', ''];
function L21({ isSolved }: LevelProps) {
  return (
    <Scene>
      <path d={starPath(500, 110, 30)} fill={INK} />
      <Rotatable cx={L21_C.x} cy={L21_C.y} initial={120} step={30} disabled={isSolved}>
        <Ink>
          <circle cx={L21_C.x} cy={L21_C.y} r={285} fill="none" stroke={INK} strokeWidth={100} />
          {L21_SLOTS.map((s, k) => {
            const a = -90 + k * 30;
            const p = polar(L21_C.x, L21_C.y, 285, a);
            return s === '★' ? (
              <path key={k} d={starPath(p.x, p.y, 26)} fill={PAPER} />
            ) : s ? (
              <Ltr key={k} ch={s} x={p.x} y={p.y} s={58} fill={PAPER} rot={a + 90} />
            ) : null;
          })}
        </Ink>
      </Rotatable>
      <Ink>
        <path d={`M${L21_C.x} ${L21_C.y - 215} L${L21_C.x + 22} ${L21_C.y} L${L21_C.x} ${L21_C.y + 215} L${L21_C.x - 22} ${L21_C.y} Z`} fill={INK} />
        <path d={`M${L21_C.x} ${L21_C.y - 215} L${L21_C.x + 22} ${L21_C.y} L${L21_C.x - 22} ${L21_C.y} Z`} fill={GRAY} />
        <path d={`M${L21_C.x - 215} ${L21_C.y} H${L21_C.x + 215} M${L21_C.x - 195} ${L21_C.y - 16} L${L21_C.x - 218} ${L21_C.y} L${L21_C.x - 195} ${L21_C.y + 16} M${L21_C.x + 195} ${L21_C.y - 16} L${L21_C.x + 218} ${L21_C.y} L${L21_C.x + 195} ${L21_C.y + 16}`} stroke={INK} strokeWidth={8} fill="none" strokeLinecap="round" />
        <circle cx={L21_C.x} cy={L21_C.y} r={16} fill={PAPER} stroke={INK} strokeWidth={5} />
      </Ink>
      <OrderDots x={L21_C.x + 34} y={L21_C.y + 150} n={1} r={6} />
      <OrderDots x={L21_C.x - 150} y={L21_C.y - 30} n={2} r={6} gap={15} />
      <OrderDots x={L21_C.x + 150} y={L21_C.y - 30} n={3} r={6} gap={15} />
    </Scene>
  );
}

/* ── 22 · The Mirror ─────────────────────────────────────────────
   Top halves of three letters. Slide the mirror until each reflection
   completes its letter: D H B. */
function L22({ isSolved }: LevelProps) {
  const [m, setM] = useState(640);
  const halves = (
    <g>
      {['D', 'H', 'B'].map((ch, i) => (
        <SLetter key={ch} ch={ch} x={300 + i * 200} y={420} s={1.6} sw={26} />
      ))}
    </g>
  );
  const cut = Math.min(m, 420);
  return (
    <Scene
      defs={
        <>
          <clipPath id="l22a">
            <rect x={0} y={0} width={1000} height={cut} />
          </clipPath>
          <clipPath id="l22b">
            <rect x={0} y={m} width={1000} height={1000} />
          </clipPath>
        </>
      }
    >
      <g clipPath="url(#l22a)">{halves}</g>
      <g clipPath="url(#l22b)" opacity={0.85}>
        <g clipPath="url(#l22a)" transform={`translate(0 ${2 * m}) scale(1 -1)`}>
          {halves}
        </g>
      </g>
      <Rail d="M80 330 V780" />
      <Draggable initial={{ x: 0, y: 640 }} axis="y" bounds={{ minY: 330, maxY: 780 }} snapTargets={[{ x: 0, y: 420, radius: 14 }]} disabled={isSolved} onMove={(p) => setM(p.y)}>
        <g filter="url(#ink-lift)">
          <rect x={60} y={-7} width={880} height={14} rx={7} fill="#9ea6a8" stroke={INK} strokeWidth={3} />
          <path d="M120 -3 H300 M500 -3 H560" stroke="#e8f0f2" strokeWidth={3} strokeLinecap="round" />
          <rect x={40} y={-24} width={30} height={48} rx={8} fill={INK} />
        </g>
      </Draggable>
    </Scene>
  );
}

/* ── 23 · The Record ─────────────────────────────────────────────
   Only a slot of the record shows through the sleeve. Spin it: three rim
   notches, small → large, sit by G, C, E. */
const L23_C = { x: 500, y: 590 };
const L23_LET = ['G', 'A', 'C', 'H', 'D', 'E', 'B', 'I', 'F'];
const L23_NOTCH: Record<number, number> = { 0: 10, 2: 18, 5: 28 };
function L23({ isSolved }: LevelProps) {
  const rim = Array.from({ length: 9 }, (_, k) => -90 + k * 40);
  const body =
    'M' +
    Array.from({ length: 360 }, (_, d) => {
      let r = 330;
      for (const [kk, size] of Object.entries(L23_NOTCH)) {
        let diff = Math.abs(norm(d - (rim[Number(kk)] + 16)));
        if (diff > 180) diff = 360 - diff;
        const half = size / 4;
        if (diff < half) r = Math.min(r, 330 - size * 1.7 * (1 - diff / half));
      }
      const p = polar(L23_C.x, L23_C.y, r, d);
      return `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }).join(' L') +
    ' Z';
  return (
    <Scene
      defs={
        <mask id="l23s" maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={1000}>
          <rect width={1000} height={1000} fill="white" />
          <circle cx={500} cy={265} r={92} fill="black" />
        </mask>
      }
    >
      <Rotatable cx={L23_C.x} cy={L23_C.y} initial={20} step={40} disabled={isSolved}>
        <path d={body} fill={INK} />
        {[300, 270, 240, 210, 180].map((r) => (
          <circle key={r} cx={L23_C.x} cy={L23_C.y} r={r} fill="none" stroke="#2c2c2c" strokeWidth={3} />
        ))}
        {rim.map((a, k) => {
          const p = polar(L23_C.x, L23_C.y, 300, a);
          return <Ltr key={k} ch={L23_LET[k]} x={p.x} y={p.y} s={46} fill={PAPER} rot={a + 90} />;
        })}
        <circle cx={L23_C.x} cy={L23_C.y} r={110} fill={PAPER} />
        <circle cx={L23_C.x} cy={L23_C.y} r={12} fill={INK} />
      </Rotatable>
      <g style={{ pointerEvents: 'none' }}>
        <Ink>
          <rect x={120} y={170} width={760} height={790} fill="#cbc6bb" stroke={INK} strokeWidth={5} mask="url(#l23s)" />
        </Ink>
        <circle cx={500} cy={265} r={92} fill="none" stroke={INK} strokeWidth={5} />
        <path d="M210 880 Q500 820 790 880" stroke={GRAY} strokeWidth={4} fill="none" />
      </g>
      <Stairs x={430} y={130} s={0.9} />
    </Scene>
  );
}

/* ── 24 · Gear Train ─────────────────────────────────────────────
   Turn the big gear until its sun tooth is at the top. The small gear (•)
   and the right gear (••) then show I and B at their top markers. */
const G1 = { x: 260, y: 600, r: 120, n: 12 };
const G2 = { x: 440, y: 600, r: 60, n: 6 };
const G3 = { x: 620, y: 600, r: 120, n: 12 };
const G1L = ['D', 'H', '', 'A', 'E', 'G', '', 'C', 'I', '☀', 'B', 'F'];
const G2L = ['C', 'F', 'A', 'H', 'I', 'D'];
const G3L = ['E', '', 'G', 'C', '', 'H', 'A', '', 'F', 'B', 'D', ''];
function Gear({ g, labels, phase, fill }: { g: typeof G1; labels: string[]; phase: number; fill: string }) {
  const step = 360 / g.n;
  return (
    <g>
      <circle cx={g.x} cy={g.y} r={g.r} fill={fill} />
      {labels.map((l, j) => {
        const a = phase + j * step;
        const t = polar(g.x, g.y, g.r + 6, a);
        const lp = polar(g.x, g.y, g.r - 28, a);
        return (
          <g key={j}>
            <rect x={t.x - 13} y={t.y - 16} width={26} height={32} rx={6} fill={fill} transform={`rotate(${a} ${t.x} ${t.y})`} />
            {l === '☀' ? (
              <g>
                <circle cx={lp.x} cy={lp.y} r={10} fill={PAPER} />
                {Array.from({ length: 8 }, (_, i) => {
                  const q1 = polar(lp.x, lp.y, 13, i * 45);
                  const q2 = polar(lp.x, lp.y, 19, i * 45);
                  return <path key={i} d={`M${q1.x} ${q1.y} L${q2.x} ${q2.y}`} stroke={PAPER} strokeWidth={3} />;
                })}
              </g>
            ) : l ? (
              <Ltr ch={l} x={lp.x} y={lp.y} s={g.r > 80 ? 32 : 26} fill={PAPER} rot={a + 90} />
            ) : null}
          </g>
        );
      })}
      <circle cx={g.x} cy={g.y} r={14} fill={PAPER} />
    </g>
  );
}
function L24({ isSolved }: LevelProps) {
  const [a, setA] = useState(150);
  return (
    <Scene>
      {[G2, G3].map((g, i) => (
        <g key={i}>
          <path d={`M${g.x - 18} ${g.y - g.r - 70} L${g.x + 18} ${g.y - g.r - 70} L${g.x} ${g.y - g.r - 40} Z`} fill={INK} />
          <OrderDots x={g.x} y={g.y - g.r - 92} n={i + 1} r={6} gap={16} />
        </g>
      ))}
      <path d={`M${G1.x - 18} ${G1.y - G1.r - 70} L${G1.x + 18} ${G1.y - G1.r - 70} L${G1.x} ${G1.y - G1.r - 40} Z`} fill="none" stroke={INK} strokeWidth={4} />
      <g transform={`rotate(${-2 * a} ${G2.x} ${G2.y})`}>
        <Gear g={G2} labels={G2L} phase={30} fill="#2a2a2a" />
      </g>
      <g transform={`rotate(${a} ${G3.x} ${G3.y})`}>
        <Gear g={G3} labels={G3L} phase={0} fill={INK} />
      </g>
      <Rotatable cx={G1.x} cy={G1.y} initial={150} step={30} disabled={isSolved} onChange={setA}>
        <Gear g={G1} labels={G1L} phase={0} fill={INK} />
        <path d={`M${G1.x} ${G1.y} L${G1.x + 60} ${G1.y + 60}`} stroke={PAPER} strokeWidth={8} strokeLinecap="round" />
        <circle cx={G1.x + 60} cy={G1.y + 60} r={12} fill={PAPER} />
      </Rotatable>
    </Scene>
  );
}

/* ── 25 · The Clock ──────────────────────────────────────────────
   The pond reflects the right time (upside down). Set the hands to it;
   each hand's tip lets a hidden letter through: hour • E, minute •• B. */
const L25_C = { x: 500, y: 360 };
const L25_IN = ['E', 'F', 'A', 'I', 'C', 'G', 'D', 'B', 'H', 'A', 'G', 'C'];
const L25_OUT = ['H', 'C', 'F', 'B', 'D', 'G', 'I', 'E', 'A', 'D', 'F', 'I'];
function ClockFace({ c, r, hour, minute, small }: { c: { x: number; y: number }; r: number; hour: number; minute: number; small?: boolean }) {
  return (
    <g>
      <circle cx={c.x} cy={c.y} r={r} fill={PAPER} stroke={INK} strokeWidth={small ? 4 : 8} />
      {Array.from({ length: 12 }, (_, h) => {
        const p1 = polar(c.x, c.y, r * 0.9, h * 30 - 90);
        const p2 = polar(c.x, c.y, r * (h % 3 ? 0.96 : 0.82), h * 30 - 90);
        return <path key={h} d={`M${p1.x} ${p1.y} L${p2.x} ${p2.y}`} stroke={INK} strokeWidth={small ? 3 : h % 3 ? 4 : 9} />;
      })}
      {!small ? null : (
        <>
          <path d={`M${c.x} ${c.y} L${polar(c.x, c.y, r * 0.5, hour - 90).x} ${polar(c.x, c.y, r * 0.5, hour - 90).y}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          <path d={`M${c.x} ${c.y} L${polar(c.x, c.y, r * 0.85, minute - 90).x} ${polar(c.x, c.y, r * 0.85, minute - 90).y}`} stroke={INK} strokeWidth={3} strokeLinecap="round" />
          <circle cx={polar(c.x, c.y, r * 0.25, hour - 90).x} cy={polar(c.x, c.y, r * 0.25, hour - 90).y} r={3} fill={PAPER} />
        </>
      )}
    </g>
  );
}
function L25({ isSolved }: LevelProps) {
  const [h, setH] = useState(270);
  const [mi, setMi] = useState(210);
  const ht = polar(L25_C.x, L25_C.y, 140, h - 90);
  const mt = polar(L25_C.x, L25_C.y, 222, mi - 90);
  const hand = (len: number, w: number, dots: number) => (
    <g>
      <path d={`M${L25_C.x} ${L25_C.y + 20} V${L25_C.y - len + 34}`} stroke={INK} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${L25_C.x} ${L25_C.y + 20} V${L25_C.y - len}`} stroke="transparent" strokeWidth={46} />
      <circle cx={L25_C.x} cy={L25_C.y - len} r={34} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({ length: dots }, (_, i) => (
        <circle key={i} cx={L25_C.x} cy={L25_C.y - 40 - i * 16} r={4} fill={PAPER} />
      ))}
    </g>
  );
  return (
    <Scene
      defs={
        <>
          <clipPath id="l25tips">
            <circle cx={ht.x} cy={ht.y} r={30} />
            <circle cx={mt.x} cy={mt.y} r={30} />
          </clipPath>
          <filter id="l25w">
            <feTurbulence type="turbulence" baseFrequency="0.01 0.06" numOctaves="2" seed="2">
              <animate attributeName="baseFrequency" values="0.01 0.06;0.012 0.05;0.01 0.06" dur="4s" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale="7" />
          </filter>
        </>
      }
    >
      <ClockFace c={L25_C} r={260} hour={0} minute={0} />
      <g clipPath="url(#l25tips)">
        {L25_IN.map((l, i) => {
          const p = polar(L25_C.x, L25_C.y, 140, (i + 1) * 30 - 90);
          return <Ltr key={`i${i}`} ch={l} x={p.x} y={p.y} s={40} />;
        })}
        {L25_OUT.map((l, i) => {
          const p = polar(L25_C.x, L25_C.y, 222, (i + 1) * 30 - 90);
          return <Ltr key={`o${i}`} ch={l} x={p.x} y={p.y} s={40} />;
        })}
      </g>
      <Rotatable cx={L25_C.x} cy={L25_C.y} initial={210} step={30} disabled={isSolved} onChange={setMi}>
        {hand(222, 8, 2)}
      </Rotatable>
      <Rotatable cx={L25_C.x} cy={L25_C.y} initial={270} step={30} disabled={isSolved} onChange={setH}>
        {hand(140, 14, 1)}
      </Rotatable>
      <circle cx={L25_C.x} cy={L25_C.y} r={14} fill={INK} />
      {/* the pond */}
      <ellipse cx={500} cy={815} rx={300} ry={130} fill="#cfd4d3" stroke={INK} strokeWidth={4} />
      <g filter="url(#l25w)" transform="translate(500 815) scale(1 -1) translate(-500 -815)">
        <ClockFace c={{ x: 500, y: 815 }} r={95} hour={30} minute={120} small />
      </g>
      <path d="M240 870 q30 -8 60 0 M640 760 q30 -8 60 0" stroke={GRAY} strokeWidth={3} fill="none" />
    </Scene>
  );
}

/* ── 26 · Origami ────────────────────────────────────────────────
   Tap a corner to fold it in. The back of each flap completes a letter.
   Flaps numbered • •• ••• → A, C, G (the unnumbered one is a dud). */
const SH = { x0: 150, x1: 850, y0: 150, y1: 850, leg: 260 };
const CORNERS = [
  { key: 'TL', c: { x: SH.x0, y: SH.y0 }, s: { x: 1, y: 1 }, ch: 'C', n: 2 },
  { key: 'TR', c: { x: SH.x1, y: SH.y0 }, s: { x: -1, y: 1 }, ch: '', n: 0 },
  { key: 'BL', c: { x: SH.x0, y: SH.y1 }, s: { x: 1, y: -1 }, ch: 'A', n: 1 },
  { key: 'BR', c: { x: SH.x1, y: SH.y1 }, s: { x: -1, y: -1 }, ch: 'G', n: 3 },
].map((k) => {
  const a = { x: k.c.x + SH.leg * k.s.x, y: k.c.y };
  const b = { x: k.c.x, y: k.c.y + SH.leg * k.s.y };
  const far = { x: k.c.x + SH.leg * k.s.x, y: k.c.y + SH.leg * k.s.y };
  const mid = { x: k.c.x + 190 * k.s.x, y: k.c.y + 190 * k.s.y };
  return { ...k, a, b, far, mid, orig: `M${k.c.x} ${k.c.y} L${a.x} ${a.y} L${b.x} ${b.y} Z`, fold: `M${a.x} ${a.y} L${b.x} ${b.y} L${far.x} ${far.y} Z` };
});
function L26({ isSolved }: LevelProps) {
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const sheet =
    `M${SH.x0} ${SH.y0} H${SH.x1} V${SH.y1} H${SH.x0} Z ` + CORNERS.filter((k) => folded[k.key]).map((k) => k.orig).join(' ');
  return (
    <Scene
      defs={
        <>
          <mask id="l26front" maskUnits="userSpaceOnUse" x={0} y={0} width={1000} height={1000}>
            <rect width={1000} height={1000} fill="white" />
            {CORNERS.map((k) => (
              <path key={k.key} d={k.fold} fill="black" />
            ))}
          </mask>
          {CORNERS.map((k) => (
            <clipPath key={k.key} id={`l26c${k.key}`}>
              <path d={k.fold} />
            </clipPath>
          ))}
        </>
      }
    >
      <path d={sheet} fill="#f2efe8" fillRule="evenodd" stroke={INK} strokeWidth={4} />
      <g mask="url(#l26front)">
        {CORNERS.map((k) =>
          k.ch ? (
            <SLetter key={k.key} ch={k.ch} x={k.mid.x} y={k.mid.y} s={0.75} sw={14} />
          ) : (
            <path key={k.key} d={`M${k.mid.x - 30} ${k.mid.y + 20} q20 -50 40 -10 t30 20`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
          ),
        )}
      </g>
      {CORNERS.map((k) => (
        <Tap key={k.key} onTap={() => setFolded((f) => ({ ...f, [k.key]: !f[k.key] }))} disabled={isSolved}>
          {folded[k.key] ? (
            <g filter="url(#ink-lift)">
              <path d={k.fold} fill="#d8d2c5" stroke={INK} strokeWidth={4} />
              <g clipPath={`url(#l26c${k.key})`}>
                {k.ch ? (
                  <SLetter ch={k.ch} x={k.mid.x} y={k.mid.y} s={0.75} sw={14} />
                ) : (
                  <path d={`M${k.far.x + 20 * k.s.x} ${k.far.y - 50 * k.s.y} l${-60 * k.s.x} 20 l20 ${-30 * k.s.y}`} stroke={INK} strokeWidth={16} fill="none" strokeLinecap="round" />
                )}
              </g>
            </g>
          ) : (
            <g>
              <path d={k.orig} fill="transparent" />
              <path d={`M${k.a.x} ${k.a.y} L${k.b.x} ${k.b.y}`} stroke={INK} strokeWidth={2} strokeDasharray="6 8" opacity={0.45} />
              {k.n ? (
                <OrderDots x={k.c.x + 62 * k.s.x} y={k.c.y + 40 * k.s.y} n={k.n} r={5} gap={13} />
              ) : (
                <path d={`M${k.c.x + 50 * k.s.x} ${k.c.y + 30 * k.s.y} l14 14 m0 -14 l-14 14`} stroke={INK} strokeWidth={3} opacity={0.6} />
              )}
            </g>
          )}
        </Tap>
      ))}
    </Scene>
  );
}

/* ── 27 · Combination Dial ───────────────────────────────────────
   The needle starts on A. Follow the turns: ↻4 → E, ↺2 → C, ↻5 → H. */
const L27_C = { x: 360, y: 520 };
function L27({ isSolved }: LevelProps) {
  return (
    <Scene>
      <Ink>
        <circle cx={L27_C.x} cy={L27_C.y} r={290} fill="none" stroke={INK} strokeWidth={8} />
        {'ABCDEFGHI'.split('').map((l, k) => {
          const p = polar(L27_C.x, L27_C.y, 240, -90 + k * 40);
          const t1 = polar(L27_C.x, L27_C.y, 290, -90 + k * 40);
          const t2 = polar(L27_C.x, L27_C.y, 270, -90 + k * 40);
          return (
            <g key={l}>
              <Ltr ch={l} x={p.x} y={p.y} s={56} />
              <path d={`M${t1.x} ${t1.y} L${t2.x} ${t2.y}`} stroke={INK} strokeWidth={6} />
            </g>
          );
        })}
      </Ink>
      <Rotatable cx={L27_C.x} cy={L27_C.y} initial={0} step={40} disabled={isSolved}>
        <path d={`M${L27_C.x} ${L27_C.y + 40} L${L27_C.x - 18} ${L27_C.y} L${L27_C.x} ${L27_C.y - 190} L${L27_C.x + 18} ${L27_C.y} Z`} fill={INK} />
        <circle cx={L27_C.x} cy={L27_C.y} r={200} fill="transparent" />
        <circle cx={L27_C.x} cy={L27_C.y} r={22} fill={INK} />
        <circle cx={L27_C.x} cy={L27_C.y} r={8} fill={PAPER} />
      </Rotatable>
      {[
        { cw: true, n: 4 },
        { cw: false, n: 2 },
        { cw: true, n: 5 },
      ].map((s, i) => (
        <g key={i}>
          <TurnIcon x={770} y={300 + i * 200} r={34} cw={s.cw} />
          <Pips x={880} y={300 + i * 200} n={s.n} size={60} />
        </g>
      ))}
      <path d="M720 230 V830" stroke={INK} strokeWidth={3} opacity={0.3} />
    </Scene>
  );
}

/* ── 28 · Light Rings ────────────────────────────────────────────
   A lamp in the middle, three slotted rings (outer one fixed). Line the
   slots up: three beams light D, G, C (clockwise from the star). */
const L28_C = { x: 500, y: 520 };
const L28_S = [0, 1, 3];
const L28_LET = ['D', 'G', 'A', 'C', 'E', 'F', 'B', 'H', 'I'];
const L28_RINGS = [
  { r: 125, w: 44 },
  { r: 205, w: 44 },
  { r: 285, w: 44 },
];
function ringPath(r: number, w: number, gaps: number[]) {
  const segs: string[] = [];
  for (let k = 0; k < 9; k++) {
    if (gaps.includes(k)) continue;
    const a0 = -90 + k * 40 - 20 + (gaps.includes((k + 8) % 9) ? 9 : 0);
    const a1 = -90 + k * 40 + 20 - (gaps.includes((k + 1) % 9) ? 9 : 0);
    const p0 = polar(L28_C.x, L28_C.y, r, a0);
    const p1 = polar(L28_C.x, L28_C.y, r, a1);
    segs.push(`M${p0.x} ${p0.y} A${r} ${r} 0 0 1 ${p1.x} ${p1.y}`);
  }
  void w;
  return segs.join(' ');
}
function L28({ isSolved }: LevelProps) {
  const [rot, setRot] = useState([5, 2]); // inner, middle (in 40° steps)
  const steps = (deg: number) => Math.round(norm(deg) / 40) % 9;
  const gaps = (k: number) => L28_S.map((s) => (s + k) % 9);
  const lit = L28_S.filter((s) => gaps(rot[0]).includes(s) && gaps(rot[1]).includes(s));
  return (
    <Scene dark>
      <path d={starPath(L28_C.x, L28_C.y - 450, 22)} fill={PAPER} />
      {lit.map((k) => {
        const a = -90 + k * 40;
        const p0 = polar(L28_C.x, L28_C.y, 470, a - 9);
        const p1 = polar(L28_C.x, L28_C.y, 470, a + 9);
        const lp = polar(L28_C.x, L28_C.y, 400, a);
        return (
          <g key={k}>
            <path d={`M${L28_C.x} ${L28_C.y} L${p0.x} ${p0.y} A470 470 0 0 1 ${p1.x} ${p1.y} Z`} fill={PAPER} opacity={0.9} />
            <Ltr ch={L28_LET[k]} x={lp.x} y={lp.y} s={56} rot={a + 90} />
          </g>
        );
      })}
      <circle cx={L28_C.x} cy={L28_C.y} r={40} fill={PAPER} />
      <path d={ringPath(L28_RINGS[2].r, 44, L28_S)} stroke="#6e6e6e" strokeWidth={44} fill="none" />
      {[1, 0].map((ring) => (
        <Rotatable
          key={ring}
          cx={L28_C.x}
          cy={L28_C.y}
          initial={rot[ring] * 40}
          step={40}
          disabled={isSolved}
          onChange={(d) => setRot((r) => (ring === 0 ? [steps(d), r[1]] : [r[0], steps(d)]))}
        >
          <circle cx={L28_C.x} cy={L28_C.y} r={L28_RINGS[ring].r} fill="none" stroke="transparent" strokeWidth={70} />
          <path d={ringPath(L28_RINGS[ring].r, 44, L28_S)} stroke={ring ? '#949494' : '#bdbdbd'} strokeWidth={44} fill="none" />
        </Rotatable>
      ))}
    </Scene>
  );
}

/* ── 29 · Still Water ────────────────────────────────────────────
   Three bats hang above a pond. Calm the water (drag the stone) and their
   reflections are letters: F B G. */
function L29({ isSolved }: LevelProps) {
  const [k, setK] = useState(0);
  const scale = 140 * Math.pow(1 - k, 1.4);
  return (
    <Scene
      defs={
        <>
          <filter id="l29w" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="turbulence" baseFrequency="0.02 0.11" numOctaves="2" seed="5">
              <animate attributeName="baseFrequency" values="0.02 0.11;0.026 0.09;0.02 0.11" dur="3s" repeatCount="indefinite" />
            </feTurbulence>
            <feDisplacementMap in="SourceGraphic" scale={scale} />
          </filter>
          <clipPath id="l29c">
            <rect x={60} y={470} width={880} height={360} />
          </clipPath>
        </>
      }
    >
      <path d="M80 120 Q500 70 920 130" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" />
      <Ink>
        {[280, 500, 720].map((x, i) => (
          <g key={x} transform={`translate(${x} ${150 + (i % 2) * 20})`}>
            <path d="M0 0 V24" stroke={INK} strokeWidth={5} />
            <path d="M0 22 Q-60 40 -70 110 Q-40 90 -20 130 Q-8 110 0 150 Q8 110 20 130 Q40 90 70 110 Q60 40 0 22 Z" fill={INK} />
            <circle cx={-8} cy={130} r={3} fill={PAPER} />
            <circle cx={8} cy={130} r={3} fill={PAPER} />
          </g>
        ))}
      </Ink>
      <path d="M60 470 H940" stroke={INK} strokeWidth={5} />
      <rect x={60} y={470} width={880} height={360} fill="#d9dcda" />
      <g clipPath="url(#l29c)">
        <g filter="url(#l29w)">
          <rect x={40} y={470} width={920} height={360} fill="#d9dcda" />
          {['F', 'B', 'G'].map((ch, i) => (
            <SLetter key={ch} ch={ch} x={280 + i * 220} y={640} s={1.25} sw={26} stroke="#2b2b2b" />
          ))}
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${120 + i * 170} ${520 + (i % 3) * 90} q40 -10 80 0`} stroke={GRAY} strokeWidth={4} fill="none" />
          ))}
        </g>
      </g>
      <path d="M150 920 H850" stroke={INK} strokeWidth={4} opacity={0.4} />
      <path d="M95 920 q12 -14 24 0 t24 0" stroke={INK} strokeWidth={4} fill="none" />
      <path d="M880 920 h40" stroke={INK} strokeWidth={4} />
      <Draggable initial={{ x: 150, y: 920 }} axis="x" bounds={{ minX: 150, maxX: 850 }} disabled={isSolved} onMove={(p) => setK((p.x - 150) / 700)}>
        <Ink lift>
          <ellipse rx={36} ry={26} fill={INK} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 30 · The Windsock ───────────────────────────────────────────
   Wind blows left to right. Turn the sock to fly with it; its three holes
   show I, D, B (hoop to tail). Any other direction shows nonsense. */
const L30_P = { x: 330, y: 470 };
const L30_R = [140, 270, 400];
const L30_LET = (() => {
  const r = rng(3030);
  return Array.from({ length: 12 }, (_, k) => L30_R.map((_, j) => (k === 0 ? 'IDB'[j] : 'ABCDEFGHI'[Math.floor(r() * 9)])));
})();
function L30({ isSolved }: LevelProps) {
  const [ang, setAng] = useState(150);
  const t = useClock(true);
  const holes = L30_R.map((d) => polar(L30_P.x, L30_P.y, d, ang));
  return (
    <Scene
      defs={
        <clipPath id="l30h">
          {holes.map((h, i) => (
            <circle key={i} cx={h.x} cy={h.y} r={30 - i * 3} />
          ))}
        </clipPath>
      }
    >
      {/* wind: drifting leaves and a bent tree */}
      <Ink>
        <path d="M120 900 Q110 760 150 640" stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d="M150 640 Q200 560 290 590 Q230 650 150 640 Z M150 660 Q230 640 280 700 Q200 710 150 660 Z" fill={INK} />
      </Ink>
      {Array.from({ length: 7 }, (_, i) => {
        const x = ((t * 140 + i * 160) % 1100) - 50;
        const y = 180 + ((i * 97) % 600) + Math.sin(t * 2 + i) * 30;
        return <path key={i} d={`M${x} ${y} q12 -14 26 0 q-12 14 -26 0 Z`} fill={INK} transform={`rotate(${t * 120 + i * 50} ${x + 13} ${y})`} />;
      })}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} d={`M${420 + i * 70} 905 q8 -30 30 -40`} stroke={INK} strokeWidth={4} fill="none" />
      ))}
      <path d="M0 905 H1000" stroke={INK} strokeWidth={4} opacity={0.5} />
      <path d={`M${L30_P.x} ${L30_P.y} V905`} stroke={INK} strokeWidth={14} />
      <Rotatable cx={L30_P.x} cy={L30_P.y} initial={150} step={30} disabled={isSolved} onChange={setAng}>
        <g filter="url(#ink-wobble)">
          <path
            d={`M${L30_P.x + 70} ${L30_P.y - 70} L${L30_P.x + 470} ${L30_P.y - 26} L${L30_P.x + 470} ${L30_P.y + 26} L${L30_P.x + 70} ${L30_P.y + 70} Z`}
            fill={INK}
          />
          {[200, 330].map((x) => (
            <path key={x} d={`M${L30_P.x + x} ${L30_P.y - 70 + x * 0.1} V${L30_P.y + 70 - x * 0.1}`} stroke={PAPER} strokeWidth={14} opacity={0.5} />
          ))}
          <ellipse cx={L30_P.x + 70} cy={L30_P.y} rx={14} ry={70} fill="none" stroke={GRAY} strokeWidth={8} />
          <path d={`M${L30_P.x} ${L30_P.y} L${L30_P.x + 70} ${L30_P.y - 70} M${L30_P.x} ${L30_P.y} L${L30_P.x + 70} ${L30_P.y + 70}`} stroke={INK} strokeWidth={4} />
        </g>
      </Rotatable>
      <g style={{ pointerEvents: 'none' }}>
        {holes.map((h, i) => (
          <circle key={i} cx={h.x} cy={h.y} r={30 - i * 3} fill={PAPER} stroke={GRAY} strokeWidth={4} />
        ))}
        <g clipPath="url(#l30h)">
          {L30_LET.map((row, k) =>
            row.map((ch, j) => {
              const p = polar(L30_P.x, L30_P.y, L30_R[j], k * 30);
              return <Ltr key={`${k}${j}`} ch={ch} x={p.x} y={p.y} s={42} />;
            }),
          )}
        </g>
        </g>
    </Scene>
  );
}

export const chapter3: LevelConfig[] = [
  { id: 21, chapter: 3, title: 'The Compass', solution: seq('DHA'), component: L21 },
  { id: 22, chapter: 3, title: 'The Mirror', solution: seq('DHB'), component: L22 },
  { id: 23, chapter: 3, title: 'The Record', solution: seq('GCE'), component: L23 },
  { id: 24, chapter: 3, title: 'Gear Train', solution: seq('IB'), component: L24 },
  { id: 25, chapter: 3, title: 'The Clock', solution: seq('EB'), component: L25 },
  { id: 26, chapter: 3, title: 'Origami', solution: seq('ACG'), component: L26 },
  { id: 27, chapter: 3, title: 'Combination Dial', solution: seq('ECH'), component: L27 },
  { id: 28, chapter: 3, title: 'Light Rings', solution: seq('DGC'), component: L28 },
  { id: 29, chapter: 3, title: 'Still Water', solution: seq('FBG'), component: L29 },
  { id: 30, chapter: 3, title: 'The Windsock', solution: seq('IDB'), component: L30 },
];
