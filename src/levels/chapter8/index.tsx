/**
 * Chapter 8 — Rhythm, Timing & Motion
 * Answers exist only in time: watch, wait, catch the moment.
 */
import { useRef, useState } from 'react';
import { Draggable } from '../../primitives/Draggable';
import { useFrame } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { INK, Ink, Ltr, PAPER, Scene, Tap, cell, li, polar, seq, starPath } from '../kit';

/** Seconds since mount; pauses while `frozen`, runs at `rate`. */
function useSimTime(rate = 1, frozen = false) {
  const [t, setT] = useState(0);
  const r = useRef({ rate, frozen });
  r.current = { rate, frozen };
  useFrame((dt) => {
    if (!r.current.frozen) setT((x) => x + dt * r.current.rate);
  });
  return t;
}

/* ── 71 · Blinking Eyes ──────────────────────────────────────────
   Nine eyes. Some only glance around; four blinks repeat after a pause:
   D I D B. */
const L71_SEQ = ['D', 'I', 'D', 'B'].map(li);
const STEP = 0.75;
const CYCLE = L71_SEQ.length * STEP + 1.8;
function L71(_: LevelProps) {
  const t = useSimTime();
  const ph = t % CYCLE;
  const k = Math.floor(ph / STEP);
  const within = ph - k * STEP;
  const blinking = k < L71_SEQ.length && within < 0.28 ? L71_SEQ[k] : -1;
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 500, 500, 250);
        const close = i === blinking ? Math.sin((within / 0.28) * Math.PI) : 0;
        const open = 1 - close * 0.95;
        const look = { x: Math.sin(t * 0.7 + i * 1.7) * 18, y: Math.cos(t * 0.5 + i) * 8 };
        return (
          <g key={i} transform={`translate(${p.x} ${p.y})`}>
            <path d={`M-80 0 Q0 ${-70 * open} 80 0 Q0 ${70 * open} -80 0 Z`} fill="#f4f1ea" stroke={INK} strokeWidth={6} />
            {open > 0.3 ? <circle cx={look.x} cy={look.y * open} r={22 * open} fill={INK} /> : null}
            <path d={`M-80 0 Q0 ${-70 * open} 80 0`} stroke={INK} strokeWidth={8} fill="none" />
            {[-50, -18, 18, 50].map((x) => (
              <path key={x} d={`M${x} ${-52 * open + 8} l${x / 6} -18`} stroke={INK} strokeWidth={4} />
            ))}
          </g>
        );
      })}
    </Scene>
  );
}

/* ── 72 · Metronome ──────────────────────────────────────────────
   At each tick on the left, a letter flashes too fast to read. Raise the
   weight to slow it. The loop (after the silent beat): G I E C. */
const L72_SEQ = ['G', 'I', 'E', 'C', ''];
function L72({ isSolved }: LevelProps) {
  const [k, setK] = useState(0);
  const P = 0.28 + 1.9 * k * k;
  const phase = useRef(0);
  const lastBeat = useRef(-1);
  const [, setTick] = useState(0);
  useFrame((dt) => {
    phase.current += dt / P;
    const beat = Math.floor(phase.current + 0.25);
    if (beat !== lastBeat.current) {
      lastBeat.current = beat;
      if (L72_SEQ[((beat % 5) + 5) % 5]) Sound.tick();
    }
    setTick((x) => x + 1);
  });
  const theta = 28 * Math.sin(phase.current * Math.PI * 2);
  const beat = Math.floor(phase.current + 0.25);
  const sinceBeat = (phase.current + 0.25 - beat) * P;
  const letter = L72_SEQ[((beat % 5) + 5) % 5];
  const show = sinceBeat < 0.22 * P && letter;
  const weightY = 820 - 200 - k * 300;
  return (
    <Scene>
      <path d="M330 870 L420 210 H580 L670 870 Z" fill="#5b4636" stroke={INK} strokeWidth={6} />
      <rect x={180} y={210} width={150} height={120} rx={10} fill={PAPER} stroke={INK} strokeWidth={6} />
      {show ? <Ltr ch={letter} x={255} y={270} s={80} /> : null}
      <g transform={`rotate(${theta} 500 820)`}>
        <path d="M500 820 V250" stroke={INK} strokeWidth={10} />
        <path d={`M470 ${weightY - 24} H530 L520 ${weightY + 24} H480 Z`} fill={INK} />
      </g>
      <circle cx={500} cy={820} r={16} fill={INK} />
      <path d="M840 260 V820" stroke={INK} strokeWidth={4} opacity={0.4} />
      <path d="M820 250 l20 -20 l20 20 M820 830 l20 20 l20 -20" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} />
      <Draggable initial={{ x: 840, y: 820 }} axis="y" bounds={{ minY: 260, maxY: 820 }} disabled={isSolved} onMove={(p) => setK((820 - p.y) / 560)}>
        <Ink lift>
          <path d="M-30 -24 H30 L20 24 H-20 Z" fill={INK} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 73 · Firefly ────────────────────────────────────────────────
   The firefly visits every flower but only blinks over three:
   once at E, twice at A, three times at F. */
const L73_ROUTE = ['A', 'E', 'I', 'F', 'C', 'B', 'D', 'G', 'H'].map(li);
const L73_P: Record<number, number> = { [li('E')]: 1, [li('A')]: 2, [li('F')]: 3 };
const STAY = 1.25;
const MOVE = 0.5;
function L73(_: LevelProps) {
  const t = useSimTime();
  const seg = STAY + MOVE;
  const ph = t % (seg * L73_ROUTE.length);
  const k = Math.floor(ph / seg);
  const w = ph - k * seg;
  const a = cell(L73_ROUTE[k], 500, 500, 260);
  const b = cell(L73_ROUTE[(k + 1) % L73_ROUTE.length], 500, 500, 260);
  const m = w < STAY ? 0 : (w - STAY) / MOVE;
  const pos = { x: a.x + (b.x - a.x) * m + Math.sin(t * 7) * 8, y: a.y - 70 + (b.y - a.y) * m + Math.cos(t * 5) * 8 };
  const n = L73_P[L73_ROUTE[k]] ?? 0;
  const pulse = w < STAY && n ? Math.floor(w / 0.32) < n && w % 0.32 < 0.18 : false;
  return (
    <Scene dark>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 500, 500, 260);
        return (
          <g key={i}>
            <path d={`M${p.x} ${p.y + 20} V${p.y + 90}`} stroke="#3c3c3c" strokeWidth={6} />
            {Array.from({ length: 6 }, (_, j) => {
              const q = polar(p.x, p.y, 26, j * 60);
              return <circle key={j} cx={q.x} cy={q.y} r={18} fill="#2f2f2f" />;
            })}
            <circle cx={p.x} cy={p.y} r={14} fill="#444" />
          </g>
        );
      })}
      {pulse ? <circle cx={pos.x} cy={pos.y} r={70} fill={PAPER} opacity={0.25} /> : null}
      <circle cx={pos.x} cy={pos.y} r={pulse ? 18 : 6} fill={pulse ? PAPER : '#777'} />
    </Scene>
  );
}

/* ── 74 · Conveyor Press ─────────────────────────────────────────
   Sealed boxes ride left. Tap the press to crush one and read what was
   inside. Starred boxes after the flag: D A C. */
const L74_BOX = [
  { flag: true, ch: '' },
  { ch: 'H' },
  { star: true, ch: 'D' },
  { ch: 'B' },
  { star: true, ch: 'A' },
  { ch: 'I' },
  { star: true, ch: 'C' },
  { ch: 'F' },
];
const GAP = 140;
function L74({ isSolved }: LevelProps) {
  const t = useSimTime();
  const [pressAt, setPressAt] = useState(-9);
  const [crushed, setCrushed] = useState<boolean[]>(L74_BOX.map(() => false));
  const loop = GAP * L74_BOX.length;
  const xs = L74_BOX.map((_, i) => ((((i * GAP - t * 110) % loop) + loop) % loop) + 60);
  const press = Math.max(0, 1 - Math.abs(t - pressAt - 0.15) / 0.15);
  return (
    <Scene>
      <rect x={40} y={640} width={920} height={40} rx={20} fill={INK} />
      {Array.from({ length: 12 }, (_, i) => (
        <circle key={i} cx={60 + i * 80} cy={660} r={12} fill="#444" />
      ))}
      {L74_BOX.map((b, i) => {
        const x = xs[i];
        if (x > 960 || x < 40) return null;
        return crushed[i] ? (
          <g key={i}>
            <rect x={x - 55} y={615} width={110} height={25} fill="#b49a72" stroke={INK} strokeWidth={3} />
            {b.ch ? <Ltr ch={b.ch} x={x} y={580} s={46} /> : null}
            {b.star ? <path d={starPath(x + 40, 560, 12)} fill={INK} /> : null}
          </g>
        ) : (
          <g key={i}>
            <rect x={x - 45} y={550} width={90} height={90} fill="#c8ad82" stroke={INK} strokeWidth={4} />
            <path d={`M${x - 45} 575 H${x + 45}`} stroke={INK} strokeWidth={2} />
            {b.star ? <path d={starPath(x, 605, 16)} fill={INK} /> : null}
            {b.flag ? <path d={`M${x} 550 V470 L${x + 40} 486 L${x} 502`} stroke={INK} strokeWidth={4} fill={INK} /> : null}
          </g>
        );
      })}
      <rect x={470} y={80} width={60} height={200 + press * 250} fill="#555" />
      <rect x={420} y={260 + press * 250} width={160} height={40} fill={INK} />
      <Tap
        disabled={isSolved}
        onTap={() => {
          if (t - pressAt < 0.4) return;
          setPressAt(t);
          Sound.error();
          const hit = xs.findIndex((x) => Math.abs(x - 500) < 50);
          if (hit >= 0) setCrushed((c) => c.map((v, j) => (j === hit ? true : v)));
        }}
      >
        <circle cx={800} cy={840} r={70} fill="#7a2f2a" stroke={INK} strokeWidth={6} />
        <circle cx={800} cy={830} r={50} fill="#9a3d35" />
      </Tap>
    </Scene>
  );
}

/* ── 75 · Rain on the Pond ───────────────────────────────────────
   Drops hit four pads in turn, then the pond rests: H B F D. */
const L75_SEQ = ['H', 'B', 'F', 'D'].map(li);
function L75(_: LevelProps) {
  const t = useSimTime();
  const ph = t % 5.5;
  return (
    <Scene>
      <rect x={60} y={60} width={880} height={880} rx={60} fill="#cdd3d1" />
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, 500, 500, 270);
        return <path key={i} d={`M${p.x} ${p.y} m-70 0 a70 60 0 1 0 140 0 a70 60 0 1 0 -140 0 M${p.x} ${p.y} L${p.x + 60} ${p.y - 30}`} fill="#4b5a4a" stroke={INK} strokeWidth={3} />;
      })}
      {L75_SEQ.map((ci, k) => {
        const hit = 0.4 + k * 0.6;
        const p = cell(ci, 500, 500, 270);
        const since = ph - hit;
        if (since < -0.35 || since > 3) return null;
        if (since < 0) return <path key={k} d={`M${p.x} ${p.y - 60 + since * 400} v-26`} stroke={INK} strokeWidth={5} />;
        return (
          <g key={k} fill="none" stroke={INK}>
            {[0, 0.35, 0.7].map((d) =>
              since - d > 0 ? <ellipse key={d} cx={p.x} cy={p.y} rx={(since - d) * 120} ry={(since - d) * 100} strokeWidth={4} opacity={Math.max(0, 1 - (since - d) / 2.3)} /> : null,
            )}
          </g>
        );
      })}
    </Scene>
  );
}

/* ── 76 · Hold Your Breath ───────────────────────────────────────
   At full breath the ribs part and letters show between them. Press and
   hold to stop the breath at the right moment: I C G. */
function L76({ isSolved }: LevelProps) {
  const [hold, setHold] = useState(false);
  const t = useSimTime(1, hold);
  const s = Math.pow(Math.max(0, Math.sin((t / 3.2) * Math.PI * 2)), 5);
  const ribY = (k: number) => 520 + (k - 2.5) * (58 + 44 * s);
  return (
    <Scene>
      {['I', 'C', 'G'].map((ch, i) => (
        <Ltr key={ch} ch={ch} x={390} y={520 + (i * 2 + 0.5 - 2.5) * 102} s={52} />
      ))}
      <path d="M500 180 V860" stroke={INK} strokeWidth={30} />
      {Array.from({ length: 6 }, (_, k) => {
        const y = ribY(k);
        return <path key={k} d={`M500 ${y - 20} Q330 ${y - 40} 230 ${y + 30} L240 ${y + 52} Q330 ${y + 6} 500 ${y + 26} Q670 ${y + 6} 760 ${y + 52} L770 ${y + 30} Q670 ${y - 40} 500 ${y - 20} Z`} fill={INK} />;
      })}
      <g
        onPointerDown={(e) => {
          if (isSolved) return;
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
          setHold(true);
        }}
        onPointerUp={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <rect x={180} y={160} width={640} height={720} fill="transparent" />
      </g>
      <circle cx={880} cy={140} r={36} fill={hold ? INK : 'none'} stroke={INK} strokeWidth={5} />
    </Scene>
  );
}

/* ── 77 · The Fan ────────────────────────────────────────────────
   Hold the switch to slow the blades. From the ribboned blade,
   clockwise: H C E. */
function L77({ isSolved }: LevelProps) {
  const [hold, setHold] = useState(false);
  const w = useRef(13);
  const ang = useRef(0);
  const [, setTick] = useState(0);
  useFrame((dt) => {
    const target = hold ? 0.5 : 13;
    w.current += (target - w.current) * Math.min(1, dt * (hold ? 0.9 : 1.6));
    ang.current += w.current * dt;
    setTick((x) => x + 1);
  });
  const ghosts = Math.max(1, Math.min(9, Math.round(w.current / 1.4)));
  const blades = ['H', 'C', 'E'];
  const C = { x: 500, y: 450 };
  return (
    <Scene>
      <circle cx={C.x} cy={C.y} r={330} fill="none" stroke={INK} strokeWidth={8} />
      {Array.from({ length: 12 }, (_, i) => {
        const p = polar(C.x, C.y, 330, i * 30);
        return <path key={i} d={`M${C.x} ${C.y} L${p.x} ${p.y}`} stroke={INK} strokeWidth={2} opacity={0.4} />;
      })}
      {Array.from({ length: ghosts }, (_, g) => {
        const a = (ang.current - g * w.current * 0.012) * (180 / Math.PI);
        return (
          <g key={g} transform={`rotate(${a} ${C.x} ${C.y})`} opacity={1 / ghosts + 0.04}>
            {blades.map((ch, j) => (
              <g key={ch} transform={`rotate(${j * 120} ${C.x} ${C.y})`}>
                <path d={`M${C.x} ${C.y} Q${C.x + 120} ${C.y - 120} ${C.x + 290} ${C.y - 60} Q${C.x + 250} ${C.y + 50} ${C.x} ${C.y} Z`} fill={INK} />
                <Ltr ch={ch} x={C.x + 210} y={C.y - 40} s={60} fill={PAPER} rot={90} />
                {j === 0 ? <path d={`M${C.x + 280} ${C.y - 60} q30 30 10 70 q-20 30 10 60`} stroke={INK} strokeWidth={8} fill="none" /> : null}
              </g>
            ))}
          </g>
        );
      })}
      <circle cx={C.x} cy={C.y} r={34} fill={INK} />
      <path d={`M${C.x} ${C.y + 330} V880 M380 880 H620`} stroke={INK} strokeWidth={18} />
      <g
        onPointerDown={(e) => {
          if (isSolved) return;
          (e.currentTarget as Element).setPointerCapture(e.pointerId);
          setHold(true);
        }}
        onPointerUp={() => setHold(false)}
        onPointerCancel={() => setHold(false)}
        style={{ cursor: 'pointer', touchAction: 'none' }}
      >
        <rect x={700} y={820} width={140} height={90} rx={16} fill={hold ? INK : PAPER} stroke={INK} strokeWidth={6} />
        <circle cx={hold ? 800 : 740} cy={865} r={26} fill={hold ? PAPER : INK} />
      </g>
    </Scene>
  );
}

/* ── 78 · Heartbeat ──────────────────────────────────────────────
   The monitor is a 3×3. In each column the beat peaks in one row:
   middle, top, bottom → D B I. */
const L78_PEAK = [475, 325, 625];
function L78(_: LevelProps) {
  const t = useSimTime();
  const X0 = 200;
  const W = 600;
  const cur = ((t % 3.2) / 3.2) * W;
  const base = 735;
  const yAt = (x: number) => {
    const col = Math.floor(x / 200);
    const local = x - col * 200 - 100;
    const peak = L78_PEAK[col] ?? base;
    if (Math.abs(local) < 14) return base + (peak - base) * (1 - Math.abs(local) / 14);
    if (local > 14 && local < 26) return base + 30 * Math.sin(((local - 14) / 12) * Math.PI);
    if (local > -60 && local < -36) return base - 8 * Math.sin(((local + 60) / 24) * Math.PI);
    return base;
  };
  const segs: { d: string; o: number }[] = [];
  for (let x = Math.max(0, cur - 360); x < cur; x += 6) {
    segs.push({ d: `M${X0 + x} ${yAt(x)} L${X0 + x + 6} ${yAt(Math.min(cur, x + 6))}`, o: 1 - (cur - x) / 360 });
  }
  return (
    <Scene>
      <rect x={140} y={200} width={720} height={620} rx={24} fill="#101410" stroke={INK} strokeWidth={10} />
      <g stroke="#2f3a2f" strokeWidth={3}>
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${X0 + i * 200} 250 V700 M${X0} ${250 + i * 150} H${X0 + W}`} />
        ))}
      </g>
      <g stroke="#cfe7cf" strokeWidth={5} strokeLinecap="round">
        {segs.map((s, i) => (
          <path key={i} d={s.d} opacity={s.o} />
        ))}
      </g>
      <circle cx={X0 + cur} cy={yAt(cur)} r={7} fill="#eaffea" />
    </Scene>
  );
}

/* ── 79 · Marching Ants ──────────────────────────────────────────
   The ants march in a loop carrying letters. One walks backwards: start
   with it, then follow the march: C A G E D. */
const L79 = ['C', 'A', 'G', 'E', 'D'];
function L79C(_: LevelProps) {
  const t = useSimTime();
  const C = { x: 500, y: 500, rx: 330, ry: 240 };
  return (
    <Scene>
      <ellipse cx={C.x} cy={C.y} rx={C.rx} ry={C.ry} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 12" opacity={0.4} />
      {L79.map((ch, i) => {
        const a = t * 0.32 + (i * Math.PI * 2) / L79.length;
        const x = C.x + Math.cos(a) * C.rx;
        const y = C.y + Math.sin(a) * C.ry;
        const dir = (Math.atan2(Math.cos(a) * C.ry, -Math.sin(a) * C.rx) * 180) / Math.PI;
        const back = i === 0;
        const step = Math.sin(t * 14 * (back ? -1 : 1)) * 8;
        return (
          <g key={ch}>
            <g transform={`translate(${x} ${y}) rotate(${dir + (back ? 180 : 0) + 90})`}>
              <ellipse cx={0} cy={-20} rx={9} ry={10} fill={INK} />
              <ellipse cx={0} cy={0} rx={8} ry={10} fill={INK} />
              <ellipse cx={0} cy={22} rx={12} ry={16} fill={INK} />
              {[-8, 0, 8].map((yy, j) => (
                <path key={yy} d={`M-24 ${yy - 6 + (j % 2 ? step : -step)} L0 ${yy} L24 ${yy - 6 + (j % 2 ? -step : step)}`} stroke={INK} strokeWidth={3} fill="none" />
              ))}
              <path d="M-4 -28 l-10 -14 M4 -28 l10 -14" stroke={INK} strokeWidth={3} />
            </g>
            <g transform={`translate(${x} ${y - 60})`}>
              <path d="M0 -34 Q30 -10 0 30 Q-30 -10 0 -34 Z" fill="#4b5a4a" />
              <Ltr ch={ch} x={0} y={-4} s={34} fill={PAPER} />
            </g>
          </g>
        );
      })}
    </Scene>
  );
}

/* ── 80 · Signal Lamp ────────────────────────────────────────────
   Count each burst of flashes; the long dark marks the start.
   2, 9, 1, 7 → B I A G. Tap the lamp to restart. */
const L80_GROUPS = [2, 9, 1, 7];
const ON = 0.22;
const OFF = 0.2;
const GROUP_GAP = 1.0;
const LONG = 2.6;
const L80_TIMES = (() => {
  const fl: number[] = [];
  let t = 0.8;
  for (const g of L80_GROUPS) {
    for (let i = 0; i < g; i++) {
      fl.push(t);
      t += ON + OFF;
    }
    t += GROUP_GAP;
  }
  return { fl, total: t + LONG };
})();
function L80({ isSolved }: LevelProps) {
  const t = useSimTime();
  const [start, setStart] = useState(0);
  const ph = (t - start) % L80_TIMES.total;
  const on = L80_TIMES.fl.some((f) => ph >= f && ph < f + ON);
  return (
    <Scene dark>
      {on ? <circle cx={500} cy={360} r={260} fill={PAPER} opacity={0.18} /> : null}
      <path d="M440 900 L460 460 H540 L560 900 Z" fill="#2b2b2b" stroke="#555" strokeWidth={4} />
      <Tap disabled={isSolved} onTap={() => setStart(t)}>
        <rect x={430} y={300} width={140} height={160} rx={16} fill={on ? PAPER : '#2b2b2b'} stroke="#555" strokeWidth={6} />
        <path d="M420 300 L500 230 L580 300 Z" fill="#2b2b2b" stroke="#555" strokeWidth={4} />
      </Tap>
      <path d="M0 900 Q250 880 500 900 T1000 900" stroke="#3a3a3a" strokeWidth={6} fill="none" />
    </Scene>
  );
}

export const chapter8: LevelConfig[] = [
  { id: 71, chapter: 8, title: 'Blinking Eyes', solution: seq('DIDB'), component: L71 },
  { id: 72, chapter: 8, title: 'Metronome', solution: seq('GIEC'), component: L72 },
  { id: 73, chapter: 8, title: 'Firefly', solution: seq('EAF'), component: L73 },
  { id: 74, chapter: 8, title: 'Conveyor Press', solution: seq('DAC'), component: L74 },
  { id: 75, chapter: 8, title: 'Rain on the Pond', solution: seq('HBFD'), component: L75 },
  { id: 76, chapter: 8, title: 'Hold Your Breath', solution: seq('ICG'), component: L76 },
  { id: 77, chapter: 8, title: 'The Fan', solution: seq('HCE'), component: L77 },
  { id: 78, chapter: 8, title: 'Heartbeat', solution: seq('DBI'), component: L78 },
  { id: 79, chapter: 8, title: 'Marching Ants', solution: seq('CAGED'), component: L79C },
  { id: 80, chapter: 8, title: 'Signal Lamp', solution: seq('BIAG'), component: L80 },
];
