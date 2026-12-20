/**
 * Chapter 7 — Physics, Gravity & String
 * Small deterministic simulations (no physics engine needed, and every
 * puzzle has exactly one outcome).
 */
import { useMemo, useRef, useState } from 'react';
import { Draggable, type Point } from '../../primitives/Draggable';
import { useFrame } from '../../primitives/useFrame';
import { Sound } from '../../engine/SoundManager';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { Arrow, GRAY, INK, Ink, Ltr, OrderDots, PAPER, Scene, Tap, cell, li, rng, roughCircle, seq, starPath } from '../kit';

/* ── 61 · Bell Ropes ─────────────────────────────────────────────
   Tangled ropes. Pull each numbered end; see which bell rings.
   1 E, 2 G, 3 H, 4 C. */
const L61_BELLS = ['G', 'C', 'H', 'E'];
const L61_MAP = [3, 0, 2, 1]; // end k -> bell index
const L61_ROPES = (() => {
  const r = rng(6161);
  return L61_MAP.map((b, k) => {
    const xe = 200 + k * 200;
    const xb = 200 + b * 200;
    return { c1: { x: xb + (r() - 0.5) * 700, y: 470 + r() * 80 }, c2: { x: xe + (r() - 0.5) * 700, y: 600 + r() * 80 }, xe, xb };
  });
})();
function L61({ isSolved }: LevelProps) {
  const [pull, setPull] = useState<number[]>([0, 0, 0, 0]);
  const [rang, setRang] = useState<number[]>([-9, -9, -9, -9]);
  const [now, setNow] = useState(0);
  useFrame((_, t) => setNow(t));
  return (
    <Scene>
      <path d="M100 150 H900" stroke={INK} strokeWidth={14} strokeLinecap="round" />
      {L61_BELLS.map((ch, b) => {
        const since = now - rang[b];
        const swing = since < 2 ? Math.sin(since * 14) * 24 * (1 - since / 2) : 0;
        const x = 200 + b * 200;
        return (
          <g key={ch} transform={`rotate(${swing} ${x} 150)`}>
            <path d={`M${x} 150 V180`} stroke={INK} strokeWidth={6} />
            <path d={`M${x - 55} 290 Q${x - 50} 180 ${x} 180 Q${x + 50} 180 ${x + 55} 290 Z`} fill={INK} />
            <circle cx={x} cy={300} r={12} fill={INK} />
            <Ltr ch={ch} x={x} y={240} s={46} fill={PAPER} />
          </g>
        );
      })}
      {L61_ROPES.map((rp, k) => {
        const yEnd = 840 + pull[k];
        const taut = pull[k] > 30;
        return (
          <path
            key={k}
            d={`M${rp.xb} 300 C${rp.c1.x} ${rp.c1.y + (taut ? -60 : 0)} ${rp.c2.x} ${rp.c2.y} ${rp.xe} ${yEnd}`}
            stroke={taut ? INK : '#5a5148'}
            strokeWidth={taut ? 9 : 6}
            fill="none"
          />
        );
      })}
      {L61_ROPES.map((rp, k) => (
        <Draggable
          key={k}
          initial={{ x: rp.xe, y: 840 }}
          axis="y"
          bounds={{ minY: 840, maxY: 920 }}
          returnIfMissed
          disabled={isSolved}
          onMove={(p) => {
            setPull((ps) => ps.map((v, j) => (j === k ? p.y - 840 : v)));
            const b = L61_MAP[k];
            if (p.y > 880 && now - rang[b] > 1) {
              Sound.ping(520 + b * 110, 0.18);
              setRang((rs) => rs.map((v, j) => (j === b ? now : v)));
            }
          }}
        >
          <g>
            <rect x={-26} y={0} width={52} height={60} rx={10} fill={PAPER} stroke={INK} strokeWidth={4} />
            <OrderDots x={0} y={30} n={k + 1} r={5} gap={11} />
          </g>
        </Draggable>
      ))}
    </Scene>
  );
}

/* ── 62 · Domino Run ─────────────────────────────────────────────
   Tap the pendulum to knock the dominoes. Some are too far apart; slide
   them closer. Letters show on fallen dominoes, in order: G A B E. */
const L62_LET = ['G', 'A', 'B', 'E'];
const FLOOR = 760;
const DH = 150;
function L62({ isSolved }: LevelProps) {
  const [xs, setXs] = useState([300, 410, 640, 770]);
  const [fall, setFall] = useState<(number | null)[]>([null, null, null, null]);
  const [now, setNow] = useState(0);
  const [swingAt, setSwingAt] = useState<number | null>(null);
  const base = useRef(0);
  useFrame((_, t) => {
    setNow(t);
    setFall((f) => {
      const next = [...f];
      let changed = false;
      for (let i = 0; i < 4; i++) {
        const started = next[i];
        if (started === null) continue;
        if (i < 3 && next[i + 1] === null && t - started > 0.22 && xs[i + 1] - xs[i] < DH - 12) {
          next[i + 1] = t;
          changed = true;
        }
      }
      if (swingAt !== null && next[0] === null && t - swingAt > 0.35) {
        next[0] = t;
        changed = true;
      }
      return changed ? next : f;
    });
  });
  const angle = (i: number) => {
    const s = fall[i];
    if (s === null) return 0;
    const stopAt = i < 3 && xs[i + 1] - xs[i] < DH - 12 ? (Math.asin(Math.min(1, (xs[i + 1] - xs[i]) / DH)) * 180) / Math.PI : 88;
    return Math.min(stopAt, ((now - s) / 0.35) * 90);
  };
  const pend = swingAt !== null ? Math.max(0, 28 - ((now - swingAt) / 0.35) * 28) : 28;
  return (
    <Scene>
      <path d={`M40 ${FLOOR} H960`} stroke={INK} strokeWidth={6} />
      <path d="M150 300 H330" stroke={INK} strokeWidth={10} />
      <Tap
        disabled={isSolved}
        onTap={() => {
          if (swingAt !== null) {
            setFall([null, null, null, null]);
            setSwingAt(null);
            return;
          }
          Sound.snap();
          setSwingAt(now);
        }}
      >
        <g transform={`rotate(${pend} 240 300)`}>
          <path d="M240 300 V676" stroke={INK} strokeWidth={4} />
          <circle cx={240} cy={696} r={30} fill={INK} />
          <circle cx={240} cy={696} r={60} fill="transparent" />
        </g>
      </Tap>
      {xs.map((x, i) => {
        const a = angle(i);
        const down = fall[i] !== null && now - (fall[i] as number) > 0.32;
        const body = (
          <g transform={`rotate(${a} ${x + 14} ${FLOOR})`}>
            <rect x={x - 14} y={FLOOR - DH} width={28} height={DH} rx={4} fill={down ? PAPER : INK} stroke={INK} strokeWidth={4} />
            {down ? (
              <g transform={`rotate(${-a} ${x} ${FLOOR - DH / 2})`}>
                <Ltr ch={L62_LET[i]} x={x} y={FLOOR - DH / 2} s={30} />
              </g>
            ) : null}
          </g>
        );
        if (i === 0 || fall[i] !== null) return <g key={i}>{body}</g>;
        return (
          <Draggable
            key={i}
            pos={{ x: 0, y: 0 }}
            axis="x"
            disabled={isSolved || swingAt !== null}
            onDragStart={() => (base.current = xs[i])}
            onMove={(p) => setXs((v) => v.map((xx, j) => (j === i ? Math.max(340, Math.min(920, base.current + p.x)) : xx)))}
          >
            {body}
          </Draggable>
        );
      })}
    </Scene>
  );
}

/* ── 63 · Tilt Box ───────────────────────────────────────────────
   Tilt the box (arrows); the ball rolls until it hits a wall. Reach the
   hole in the fewest tilts. Where it stops: B H G D. */
const L63_H = [
  [true, false, true],
  [false, false, false],
]; // wall below (r,c)
const L63_V = [
  [false, true],
  [true, false],
  [false, false],
]; // wall right of (r,c)
const HOLE = 3;
function slide(i: number, d: 'L' | 'R' | 'U' | 'D') {
  let c = i % 3;
  let r = Math.floor(i / 3);
  const path: number[] = [];
  for (;;) {
    if (d === 'L' && (c === 0 || L63_V[r][c - 1])) break;
    if (d === 'R' && (c === 2 || L63_V[r][c])) break;
    if (d === 'U' && (r === 0 || L63_H[r - 1][c])) break;
    if (d === 'D' && (r === 2 || L63_H[r][c])) break;
    c += d === 'L' ? -1 : d === 'R' ? 1 : 0;
    r += d === 'U' ? -1 : d === 'D' ? 1 : 0;
    path.push(r * 3 + c);
    if (r * 3 + c === HOLE) break;
  }
  return path;
}
function L63({ isSolved }: LevelProps) {
  const C = { x: 500, y: 500, s: 180 };
  const [ball, setBall] = useState(0);
  const [queue, setQueue] = useState<number[]>([]);
  const [stops, setStops] = useState<number[]>([]);
  const [sunk, setSunk] = useState(false);
  const acc = useRef(0);
  useFrame((dt) => {
    if (!queue.length) return;
    acc.current += dt;
    if (acc.current < 0.09) return;
    acc.current = 0;
    const [nx, ...rest] = queue;
    setBall(nx);
    setQueue(rest);
    if (!rest.length) {
      setStops((s) => [...s, nx]);
      if (nx === HOLE) {
        setSunk(true);
        Sound.pop();
        window.setTimeout(() => {
          setBall(0);
          setSunk(false);
        }, 1300);
      } else Sound.key();
    }
  }, true);
  const tilt = (d: 'L' | 'R' | 'U' | 'D') => {
    if (queue.length || sunk || isSolved) return;
    const p = slide(ball, d);
    if (!p.length) return;
    if (ball === 0 && stops.length && stops[stops.length - 1] === HOLE) setStops([]);
    setQueue(p);
  };
  const walls: string[] = [];
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++) {
      const p = cell(r * 3 + c, C.x, C.y, C.s);
      if (r < 2 && L63_H[r][c]) walls.push(`M${p.x - 90} ${p.y + 90} H${p.x + 90}`);
      if (c < 2 && L63_V[r][c]) walls.push(`M${p.x + 90} ${p.y - 90} V${p.y + 90}`);
    }
  const b = cell(ball, C.x, C.y, C.s);
  const hole = cell(HOLE, C.x, C.y, C.s);
  const pads: { d: 'L' | 'R' | 'U' | 'D'; x: number; y: number }[] = [
    { d: 'U', x: C.x, y: C.y - 380 },
    { d: 'D', x: C.x, y: C.y + 380 },
    { d: 'L', x: C.x - 380, y: C.y },
    { d: 'R', x: C.x + 380, y: C.y },
  ];
  return (
    <Scene>
      <rect x={C.x - 280} y={C.y - 280} width={560} height={560} rx={16} fill="#d6d0c4" stroke={INK} strokeWidth={14} />
      <path d={walls.join(' ')} stroke={INK} strokeWidth={14} strokeLinecap="round" />
      <circle cx={hole.x} cy={hole.y} r={40} fill={INK} />
      <circle cx={cell(0, C.x, C.y, C.s).x} cy={cell(0, C.x, C.y, C.s).y} r={40} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="6 6" />
      {stops.map((s, i) => {
        const p = cell(s, C.x, C.y, C.s);
        return <circle key={i} cx={p.x + 52} cy={p.y + 52} r={8} fill={INK} opacity={0.5} />;
      })}
      {!sunk ? <circle cx={b.x} cy={b.y} r={34} fill="#8d8a84" stroke={INK} strokeWidth={5} /> : null}
      {pads.map((p) => (
        <Tap key={p.d} onTap={() => tilt(p.d)} disabled={isSolved}>
          <circle cx={p.x} cy={p.y} r={52} fill={PAPER} stroke={INK} strokeWidth={5} />
          <Arrow
            x1={p.x - (p.d === 'R' ? 24 : p.d === 'L' ? -24 : 0)}
            y1={p.y - (p.d === 'D' ? 24 : p.d === 'U' ? -24 : 0)}
            x2={p.x + (p.d === 'R' ? 24 : p.d === 'L' ? -24 : 0)}
            y2={p.y + (p.d === 'D' ? 24 : p.d === 'U' ? -24 : 0)}
            sw={8}
            head={18}
          />
        </Tap>
      ))}
    </Scene>
  );
}

/* ── 64 · Slingshot ──────────────────────────────────────────────
   Frosted panes hide letters. Pull back and fire to break the panes with
   bird stickers • •• ••• : I, G, C. */
const L64_PANES = ['A', 'I', 'E', 'B', 'G', 'H', 'D', 'C', 'F'];
const L64_STICK: Record<number, number> = { 1: 1, 4: 2, 7: 3 };
const SLING = { x: 200, y: 700 };
const WALL_X = 770;
function L64({ isSolved }: LevelProps) {
  const [aim, setAim] = useState<Point | null>(null);
  const [shot, setShot] = useState<{ p: Point; v: Point } | null>(null);
  const [broken, setBroken] = useState<boolean[]>(Array(9).fill(false));
  const [key, setKey] = useState(0);
  useFrame((dt) => {
    setShot((s) => {
      if (!s) return s;
      const v = { x: s.v.x, y: s.v.y + 900 * dt };
      const p = { x: s.p.x + v.x * dt, y: s.p.y + v.y * dt };
      if (p.x >= WALL_X - 10) {
        const k = Math.floor((p.y - 150) / 70);
        if (k >= 0 && k < 9) {
          Sound.pop();
          setBroken((b) => b.map((x, j) => (j === k ? true : x)));
        }
        return null;
      }
      if (p.y > 1050 || p.x < -50) return null;
      return { p, v };
    });
  }, true);
  const preview = aim
    ? Array.from({ length: 12 }, (_, i) => {
        const t = i * 0.035;
        const v = { x: (SLING.x - aim.x) * 7.5, y: (SLING.y - aim.y) * 7.5 };
        return { x: aim.x + v.x * t, y: aim.y + v.y * t + 450 * t * t };
      })
    : [];
  return (
    <Scene>
      {L64_PANES.map((ch, k) => (
        <g key={k}>
          <rect x={WALL_X} y={150 + k * 70} width={120} height={70} fill={broken[k] ? PAPER : '#b8c2c4'} stroke={INK} strokeWidth={4} />
          {broken[k] ? (
            <>
              <Ltr ch={ch} x={WALL_X + 60} y={185 + k * 70} s={42} />
              <path d={`M${WALL_X} ${150 + k * 70} l30 20 l-12 18 M${WALL_X + 120} ${220 + k * 70} l-24 -16 l10 -20`} stroke={INK} strokeWidth={3} fill="none" />
            </>
          ) : (
            <path d={`M${WALL_X + 14} ${160 + k * 70} l30 0`} stroke="#e8eeef" strokeWidth={5} />
          )}
          {L64_STICK[k] && !broken[k] ? (
            <g>
              <path d={`M${WALL_X + 40} ${190 + k * 70} q10 -12 20 0 q10 -12 20 0`} stroke={INK} strokeWidth={4} fill="none" />
              <OrderDots x={WALL_X + 60} y={202 + k * 70} n={L64_STICK[k]} r={3.5} gap={9} />
            </g>
          ) : null}
        </g>
      ))}
      <path d={`M${SLING.x} 900 V${SLING.y + 60} M${SLING.x} ${SLING.y + 60} L${SLING.x - 40} ${SLING.y - 10} M${SLING.x} ${SLING.y + 60} L${SLING.x + 40} ${SLING.y - 10}`} stroke="#5b4636" strokeWidth={18} strokeLinecap="round" fill="none" />
      <path d={`M${SLING.x - 40} ${SLING.y - 10} L${(aim ?? SLING).x} ${(aim ?? SLING).y} L${SLING.x + 40} ${SLING.y - 10}`} stroke={INK} strokeWidth={4} fill="none" />
      {preview.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill={INK} opacity={0.4} />
      ))}
      {shot ? <circle cx={shot.p.x} cy={shot.p.y} r={14} fill={INK} /> : null}
      <path d="M0 900 H1000" stroke={INK} strokeWidth={5} />
      {!shot ? (
        <Draggable
          key={key}
          initial={SLING}
          bounds={{ minX: SLING.x - 170, maxX: SLING.x + 20, minY: SLING.y - 60, maxY: SLING.y + 170 }}
          disabled={isSolved}
          onMove={setAim}
          onDrop={(p) => {
            const v = { x: (SLING.x - p.x) * 7.5, y: (SLING.y - p.y) * 7.5 };
            setAim(null);
            if (Math.hypot(v.x, v.y) > 80) setShot({ p, v });
            setKey((k) => k + 1);
          }}
        >
          <circle r={18} fill={INK} />
          <circle r={50} fill="transparent" />
        </Draggable>
      ) : null}
    </Scene>
  );
}

/* ── 65 · Balloon Basket ─────────────────────────────────────────
   Bigger balloons lift more. Cut strings until the basket floats exactly
   at the line. The balloons left, left to right: C F H. */
const L65_B = [
  { ch: 'C', lift: 2 },
  { ch: 'B', lift: 3 },
  { ch: 'F', lift: 5 },
  { ch: 'I', lift: 6 },
  { ch: 'H', lift: 5 },
  { ch: 'D', lift: 8 },
];
const L65_W = 12;
function L65({ isSolved }: LevelProps) {
  const [cut, setCut] = useState<(number | null)[]>(L65_B.map(() => null));
  const [now, setNow] = useState(0);
  const [y, setY] = useState(430);
  const lift = L65_B.reduce((s, b, i) => s + (cut[i] === null ? b.lift : 0), 0);
  const target = Math.max(430, Math.min(860, 620 - (lift - L65_W) * 40));
  useFrame((dt, t) => {
    setNow(t);
    setY((v) => v + (target - v) * Math.min(1, dt * 2.5));
  });
  const bx = 500;
  return (
    <Scene>
      <path d="M40 620 H960" stroke={INK} strokeWidth={3} strokeDasharray="14 10" opacity={0.5} />
      <path d="M40 905 H960" stroke={INK} strokeWidth={5} />
      {L65_B.map((b, i) => {
        const r = 22 * Math.sqrt(b.lift);
        const home = { x: bx - 250 + i * 100, y: y - 230 - (i % 2) * 40 };
        const gone = cut[i] !== null ? now - (cut[i] as number) : 0;
        const p = cut[i] !== null ? { x: home.x + gone * 20, y: home.y - gone * 260 } : home;
        return (
          <g key={b.ch} opacity={cut[i] !== null ? Math.max(0, 1 - gone / 2) : 1}>
            {cut[i] === null ? <path d={`M${p.x} ${p.y + r} Q${p.x} ${(p.y + y) / 2} ${bx} ${y - 40}`} stroke={INK} strokeWidth={2} fill="none" /> : null}
            <Tap
              disabled={isSolved || cut[i] !== null}
              onTap={() => {
                Sound.pop();
                setCut((c) => c.map((v, j) => (j === i ? now : v)));
              }}
            >
              <ellipse cx={p.x} cy={p.y} rx={r} ry={r * 1.15} fill={INK} />
              <ellipse cx={p.x - r * 0.35} cy={p.y - r * 0.4} rx={r * 0.18} ry={r * 0.28} fill={PAPER} opacity={0.4} />
              <Ltr ch={b.ch} x={p.x} y={p.y} s={Math.max(24, r * 0.8)} fill={PAPER} />
            </Tap>
          </g>
        );
      })}
      <path d={`M${bx - 60} ${y - 40} L${bx - 50} ${y + 40} H${bx + 50} L${bx + 60} ${y - 40} Z`} fill="#8a6a46" stroke={INK} strokeWidth={5} />
      <path d={`M${bx - 56} ${y - 10} H${bx + 56} M${bx - 52} ${y + 16} H${bx + 52}`} stroke={INK} strokeWidth={3} />
    </Scene>
  );
}

/* ── 66 · Hourglass ──────────────────────────────────────────────
   Tap to flip. As the sand drains, buried letters surface from the top
   down: D I G A (the upside-down bait gets buried). */
const HG = { x: 500, top: 150, neck: 500, bot: 850 };
const CHAMBER_TOP = `M${HG.x - 190} ${HG.top} H${HG.x + 190} Q${HG.x + 190} ${HG.neck - 90} ${HG.x + 18} ${HG.neck} H${HG.x - 18} Q${HG.x - 190} ${HG.neck - 90} ${HG.x - 190} ${HG.top} Z`;
const CHAMBER_BOT = `M${HG.x - 190} ${HG.bot} H${HG.x + 190} Q${HG.x + 190} ${HG.neck + 90} ${HG.x + 18} ${HG.neck} H${HG.x - 18} Q${HG.x - 190} ${HG.neck + 90} ${HG.x - 190} ${HG.bot} Z`;
function L66({ isSolved }: LevelProps) {
  const [flipAt, setFlipAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  useFrame((_, t) => setNow(t));
  const since = flipAt === null ? -1 : now - flipAt;
  const angle = flipAt === null ? 0 : Math.min(180, (since / 0.8) * 180);
  const drain = flipAt === null ? 0 : Math.max(0, Math.min(1, (since - 0.9) / 7));
  // local coords: local-bottom chamber holds the answer (drawn upside-down) and starts full
  const sandBottom = HG.bot - drain * (HG.bot - HG.neck); // local-bottom chamber: sand spans neck..sandBottom
  const sandTopEdge = HG.top + drain * (HG.neck - HG.top - 20);
  return (
    <Scene
      defs={
        <>
          <clipPath id="l66t">
            <path d={CHAMBER_TOP} />
          </clipPath>
          <clipPath id="l66b">
            <path d={CHAMBER_BOT} />
          </clipPath>
        </>
      }
    >
      <Tap
        disabled={isSolved || flipAt !== null}
        onTap={() => {
          Sound.snap();
          setFlipAt(now);
        }}
      >
        <g transform={`rotate(${angle} ${HG.x} ${HG.neck})`}>
          <rect x={HG.x - 230} y={HG.top - 40} width={460} height={HG.bot - HG.top + 80} fill="transparent" />
          <path d={CHAMBER_TOP} fill="#f3f1ec" />
          <path d={CHAMBER_BOT} fill="#f3f1ec" />
          {/* bait in the local-top chamber */}
          <g clipPath="url(#l66t)">
            {['B', 'C', 'E'].map((ch, i) => (
              <Ltr key={ch} ch={ch} x={HG.x - 90 + i * 90} y={250 + i * 60} s={56} />
            ))}
            <rect x={HG.x - 200} y={HG.top} width={400} height={sandTopEdge - HG.top} fill="#c9a96a" />
          </g>
          {/* answer in the local-bottom chamber, drawn upside down */}
          <g clipPath="url(#l66b)">
            {['D', 'I', 'G', 'A'].map((ch, i) => (
              <g key={ch} transform={`rotate(180 ${HG.x + [-60, 50, -40, 30][i]} ${780 - i * 70})`}>
                <Ltr ch={ch} x={HG.x + [-60, 50, -40, 30][i]} y={780 - i * 70} s={54} />
              </g>
            ))}
            <rect x={HG.x - 200} y={HG.neck} width={400} height={sandBottom - HG.neck} fill="#c9a96a" />
          </g>
          {drain > 0 && drain < 1 ? <path d={`M${HG.x} ${HG.neck - 4} V${sandTopEdge - 2}`} stroke="#c9a96a" strokeWidth={5} /> : null}
          <path d={CHAMBER_TOP} fill="none" stroke={INK} strokeWidth={8} />
          <path d={CHAMBER_BOT} fill="none" stroke={INK} strokeWidth={8} />
          <rect x={HG.x - 230} y={HG.top - 40} width={460} height={34} rx={8} fill="#5b4636" />
          <rect x={HG.x - 230} y={HG.bot + 6} width={460} height={34} rx={8} fill="#5b4636" />
        </g>
      </Tap>
    </Scene>
  );
}

/* ── 67 · Iron Filings ───────────────────────────────────────────
   Sweep the magnet over the filings; they snap into a hidden pattern:
   a 3×3 with 1, 2, 3 dots in I, B, D. */
const L67_C = { x: 500, y: 520, s: 160 };
const L67_PIPS: Record<string, number> = { I: 1, B: 2, D: 3 };
const L67_F = (() => {
  const r = rng(6767);
  const homes: { x: number; y: number; a: number }[] = [];
  const x0 = L67_C.x - 1.5 * L67_C.s;
  const y0 = L67_C.y - 1.5 * L67_C.s;
  for (let k = 0; k <= 3; k++) {
    for (let t = 0; t <= 480; t += 18) {
      homes.push({ x: x0 + k * L67_C.s, y: y0 + t, a: 90 });
      homes.push({ x: x0 + t, y: y0 + k * L67_C.s, a: 0 });
    }
  }
  for (const [l, n] of Object.entries(L67_PIPS)) {
    const c = cell(li(l), L67_C.x, L67_C.y, L67_C.s);
    for (let j = 0; j < n; j++) {
      const px = c.x + (j - (n - 1) / 2) * 40;
      for (let q = 0; q < 8; q++) homes.push({ x: px + Math.cos((q / 8) * Math.PI * 2) * 13, y: c.y + Math.sin((q / 8) * Math.PI * 2) * 13, a: (q / 8) * 360 + 90 });
    }
  }
  const all = homes.map((h) => ({ home: h, start: { x: 80 + r() * 840, y: 100 + r() * 820, a: r() * 180 } }));
  for (let i = 0; i < 140; i++) all.push({ home: null as unknown as { x: number; y: number; a: number }, start: { x: 80 + r() * 840, y: 100 + r() * 820, a: r() * 180 } });
  return all;
})();
function L67({ isSolved }: LevelProps) {
  const prog = useRef(new Float32Array(L67_F.length));
  const trig = useRef(new Uint8Array(L67_F.length));
  const [, setTick] = useState(0);
  const mag = useRef<Point>({ x: 840, y: 860 });
  useFrame((dt) => {
    let any = false;
    for (let i = 0; i < L67_F.length; i++) {
      const f = L67_F[i];
      if (!f.home) continue;
      if (!trig.current[i] && Math.hypot(f.start.x - mag.current.x, f.start.y - mag.current.y) < 130) trig.current[i] = 1;
      if (trig.current[i] && prog.current[i] < 1) {
        prog.current[i] = Math.min(1, prog.current[i] + dt * 2.5);
        any = true;
      }
    }
    if (any) setTick((t) => t + 1);
  });
  return (
    <Scene>
      <g stroke="#3d3d3d" strokeWidth={4} strokeLinecap="round">
        {L67_F.map((f, i) => {
          const k = prog.current[i];
          const h = f.home ?? f.start;
          const x = f.start.x + (h.x - f.start.x) * k;
          const y = f.start.y + (h.y - f.start.y) * k;
          const a = ((f.start.a + (h.a - f.start.a) * k) * Math.PI) / 180;
          return <path key={i} d={`M${x - Math.cos(a) * 7} ${y - Math.sin(a) * 7} L${x + Math.cos(a) * 7} ${y + Math.sin(a) * 7}`} />;
        })}
      </g>
      <Draggable initial={mag.current} disabled={isSolved} onMove={(p) => (mag.current = p)}>
        <Ink lift>
          <path d="M-50 40 V-10 A50 50 0 0 1 50 -10 V40 H24 V-10 A24 24 0 0 0 -24 -10 V40 Z" fill="#7a2f2a" stroke={INK} strokeWidth={4} />
          <rect x={-50} y={40} width={26} height={22} fill={PAPER} stroke={INK} strokeWidth={4} />
          <rect x={24} y={40} width={26} height={22} fill={PAPER} stroke={INK} strokeWidth={4} />
        </Ink>
      </Draggable>
    </Scene>
  );
}

/* ── 68 · Seesaw ─────────────────────────────────────────────────
   Drop a rock on the raised end; the bird is flung into the tree and
   shakes the leaves off one branch. By the rocks' dots: H F B. */
const L68_ROCKS = [
  { n: 1, w: 3, r: 60, home: { x: 640, y: 860 } },
  { n: 2, w: 1, r: 34, home: { x: 780, y: 878 } },
  { n: 3, w: 2, r: 46, home: { x: 900, y: 870 } },
];
const L68_BRANCH = [
  { y: 600, ch: 'F' },
  { y: 450, ch: 'B' },
  { y: 300, ch: 'H' },
];
const PIV = { x: 420, y: 840 };
function L68({ isSolved }: LevelProps) {
  const [launch, setLaunch] = useState<{ t: number; w: number; rock: number } | null>(null);
  const [shown, setShown] = useState<boolean[]>([false, false, false]);
  const [now, setNow] = useState(0);
  const [rk, setRk] = useState(0);
  useFrame((_, t) => {
    setNow(t);
    if (launch && t - launch.t > 1.0 && !shown[launch.w - 1]) setShown((s) => s.map((v, i) => (i === launch.w - 1 ? true : v)));
    if (launch && t - launch.t > 2.4) {
      setLaunch(null);
      setRk((k) => k + 1);
    }
  });
  const since = launch ? now - launch.t : 0;
  const tiltDeg = launch ? (since < 0.15 ? -12 + (since / 0.15) * 24 : 12) : -12;
  const rad = (tiltDeg * Math.PI) / 180;
  const endL = { x: PIV.x - 200 * Math.cos(rad), y: PIV.y - 200 * Math.sin(rad) };
  const endR = { x: PIV.x + 200 * Math.cos(rad), y: PIV.y + 200 * Math.sin(rad) };
  let bird = { x: endL.x + 10, y: endL.y - 30 };
  if (launch && since > 0.15) {
    const target = { x: 230, y: L68_BRANCH[launch.w - 1].y - 30 };
    const k = Math.min(1, (since - 0.15) / 0.8);
    const back = since > 1.6 ? Math.min(1, (since - 1.6) / 0.7) : 0;
    const fly = { x: endL.x + (target.x - endL.x) * k, y: endL.y - 30 + (target.y - endL.y + 30) * k - Math.sin(k * Math.PI) * 120 };
    bird = back ? { x: fly.x + (endL.x - fly.x) * back, y: fly.y + (endL.y - 30 - fly.y) * back - Math.sin(back * Math.PI) * 80 } : fly;
  }
  return (
    <Scene>
      <path d="M0 905 H1000" stroke={INK} strokeWidth={5} />
      <path d="M150 905 V160" stroke={INK} strokeWidth={34} strokeLinecap="round" />
      {L68_BRANCH.map((b, i) => (
        <g key={i}>
          <path d={`M150 ${b.y} Q220 ${b.y - 20} 300 ${b.y - 10}`} stroke={INK} strokeWidth={12} fill="none" strokeLinecap="round" />
          {shown[i] ? (
            <Ltr ch={b.ch} x={250} y={b.y - 60} s={60} />
          ) : (
            <path d={roughCircle(250, b.y - 50, 62, i + 3, 0.12)} fill="#3e4a36" />
          )}
        </g>
      ))}
      <path d={`M${PIV.x - 30} 905 L${PIV.x} ${PIV.y} L${PIV.x + 30} 905 Z`} fill={INK} />
      <path d={`M${endL.x} ${endL.y} L${endR.x} ${endR.y}`} stroke="#6b5136" strokeWidth={18} strokeLinecap="round" />
      <g transform={`translate(${bird.x} ${bird.y})`}>
        <ellipse rx={26} ry={20} fill={INK} />
        <circle cx={18} cy={-14} r={12} fill={INK} />
        <path d="M28 -14 l14 4 l-14 4" fill="#c9a94a" />
        <circle cx={21} cy={-16} r={3} fill={PAPER} />
      </g>
      {L68_ROCKS.map((r, i) =>
        launch?.rock === i ? (
          <circle key={i} cx={endR.x} cy={endR.y - r.r} r={r.r} fill="#6a6a6a" stroke={INK} strokeWidth={4} />
        ) : (
          <Draggable
            key={`${i}-${rk}`}
            initial={r.home}
            returnIfMissed
            snapTargets={[{ x: PIV.x + 200 * Math.cos((-12 * Math.PI) / 180), y: PIV.y + 200 * Math.sin((-12 * Math.PI) / 180) - r.r, radius: 80 }]}
            disabled={isSolved || launch !== null}
            onDrop={(_, k) => {
              if (k === null) return;
              Sound.snap();
              setLaunch({ t: now, w: r.w, rock: i });
            }}
          >
            <g filter="url(#ink-lift)">
              <path d={roughCircle(0, 0, r.r, i + 9, 0.1)} fill="#6a6a6a" stroke={INK} strokeWidth={4} />
              <OrderDots x={0} y={0} n={r.n} r={5} gap={13} fill={PAPER} />
            </g>
          </Draggable>
        ),
      )}
    </Scene>
  );
}

/* ── 69 · Ball of Yarn ───────────────────────────────────────────
   Pull the loose end to unwind the ball; the thread underneath runs from
   its knot around the pegs: A F G C. */
const L69_C = { x: 500, y: 470, s: 170 };
const L69_PATH = ['A', 'F', 'G', 'C'].map((l) => cell(li(l), L69_C.x, L69_C.y, L69_C.s));
function L69({ isSolved }: LevelProps) {
  const [h, setH] = useState<Point>({ x: 860, y: 560 });
  const pulled = Math.hypot(h.x - 860, h.y - 560);
  const R = Math.max(0, 340 * (1 - pulled / 520));
  const yarnArcs = useMemo(() => {
    const r = rng(69);
    return Array.from({ length: 26 }, () => ({ a: r() * 360, rr: 0.2 + r() * 0.8, rot: r() * 180 }));
  }, []);
  return (
    <Scene>
      {Array.from({ length: 9 }, (_, i) => {
        const p = cell(i, L69_C.x, L69_C.y, L69_C.s);
        return <circle key={i} cx={p.x} cy={p.y} r={14} fill="#6b5a48" stroke={INK} strokeWidth={4} />;
      })}
      <path d={'M' + L69_PATH.map((p) => `${p.x} ${p.y}`).join(' L') + ` L${h.x} ${h.y}`} stroke="#7a2f2a" strokeWidth={7} fill="none" strokeLinejoin="round" />
      <circle cx={L69_PATH[0].x} cy={L69_PATH[0].y} r={18} fill="#7a2f2a" />
      {R > 4 ? (
        <g>
          <circle cx={L69_C.x} cy={L69_C.y} r={R} fill="#9a3d35" stroke={INK} strokeWidth={4} />
          {yarnArcs.map((a, i) => (
            <ellipse key={i} cx={L69_C.x} cy={L69_C.y} rx={R * a.rr} ry={R * 0.95} transform={`rotate(${a.rot} ${L69_C.x} ${L69_C.y})`} fill="none" stroke="#6e2a24" strokeWidth={3} />
          ))}
        </g>
      ) : null}
      <Draggable initial={h} disabled={isSolved} onMove={setH}>
        <circle r={22} fill="#7a2f2a" stroke={INK} strokeWidth={4} />
        <circle r={40} fill="transparent" />
      </Draggable>
    </Scene>
  );
}

/* ── 70 · Pachinko ───────────────────────────────────────────────
   Each flipper knocks the marble one way. Drop a marble down each chute;
   only one reaches the starred cup. Its flippers, top to bottom: B F H. */
const PX = (c: number) => 200 + c * 100;
const ROWS_Y = [320, 470, 620];
const FLIPPERS: { r: number; c: number; dir: 1 | -1; ch: string }[] = [
  { r: 0, c: 1, dir: 1, ch: 'D' },
  { r: 0, c: 3, dir: 1, ch: 'B' },
  { r: 0, c: 5, dir: 1, ch: 'A' },
  { r: 1, c: 0, dir: 1, ch: 'G' },
  { r: 1, c: 2, dir: -1, ch: 'C' },
  { r: 1, c: 4, dir: -1, ch: 'F' },
  { r: 1, c: 6, dir: -1, ch: 'I' },
  { r: 2, c: 1, dir: -1, ch: 'E' },
  { r: 2, c: 3, dir: 1, ch: 'H' },
  { r: 2, c: 5, dir: 1, ch: 'A' },
];
function L70({ isSolved }: LevelProps) {
  const [run, setRun] = useState<{ t: number; path: Point[]; hits: number[] } | null>(null);
  const [now, setNow] = useState(0);
  useFrame((_, t) => setNow(t));
  const drop = (c0: number) => {
    let c = c0;
    const path: Point[] = [{ x: PX(c), y: 170 }];
    const hits: number[] = [];
    for (let r = 0; r < 3; r++) {
      const fi = FLIPPERS.findIndex((f) => f.r === r && f.c === c);
      path.push({ x: PX(c), y: ROWS_Y[r] });
      if (fi >= 0) {
        hits.push(fi);
        c += FLIPPERS[fi].dir;
      }
    }
    path.push({ x: PX(c), y: 790 });
    setRun({ t: now, path, hits });
  };
  let marble: Point | null = null;
  let lit = -1;
  if (run) {
    const k = Math.min(run.path.length - 1, (now - run.t) * 2.2);
    const i = Math.floor(k);
    const a = run.path[i];
    const b = run.path[Math.min(run.path.length - 1, i + 1)];
    marble = { x: a.x + (b.x - a.x) * (k - i), y: a.y + (b.y - a.y) * (k - i) };
    if (i >= 1 && i <= 3 && k - i < 0.5) lit = run.hits[i - 1] ?? -1;
  }
  return (
    <Scene>
      {[1, 3, 5].map((c) => (
        <Tap key={c} onTap={() => drop(c)} disabled={isSolved}>
          <path d={`M${PX(c) - 40} 100 L${PX(c) - 16} 190 M${PX(c) + 40} 100 L${PX(c) + 16} 190`} stroke={INK} strokeWidth={8} />
          <rect x={PX(c) - 50} y={80} width={100} height={110} fill="transparent" />
          <circle cx={PX(c)} cy={120} r={16} fill={GRAY} />
        </Tap>
      ))}
      {FLIPPERS.map((f, i) => (
        <g key={i}>
          <path d={`M${PX(f.c) - 34 * f.dir} ${ROWS_Y[f.r] - 22} L${PX(f.c) + 34 * f.dir} ${ROWS_Y[f.r] + 22}`} stroke={lit === i ? INK : '#555'} strokeWidth={lit === i ? 14 : 10} strokeLinecap="round" />
          <circle cx={PX(f.c) - 46 * f.dir} cy={ROWS_Y[f.r] + 26} r={20} fill={PAPER} stroke={INK} strokeWidth={3} />
          <Ltr ch={f.ch} x={PX(f.c) - 46 * f.dir} y={ROWS_Y[f.r] + 26} s={24} />
        </g>
      ))}
      {[0, 2, 4, 6].map((c) => (
        <g key={c}>
          <path d={`M${PX(c) - 46} 760 V830 H${PX(c) + 46} V760`} stroke={INK} strokeWidth={6} fill="none" />
          {c === 4 ? <path d={starPath(PX(c), 880, 22)} fill={INK} /> : null}
        </g>
      ))}
      {marble ? <circle cx={marble.x} cy={marble.y} r={16} fill={INK} /> : null}
    </Scene>
  );
}

export const chapter7: LevelConfig[] = [
  { id: 61, chapter: 7, title: 'Bell Ropes', solution: seq('EGHC'), component: L61 },
  { id: 62, chapter: 7, title: 'Domino Run', solution: seq('GABE'), component: L62 },
  { id: 63, chapter: 7, title: 'Tilt Box', solution: seq('BHGD'), component: L63 },
  { id: 64, chapter: 7, title: 'Slingshot', solution: seq('IGC'), component: L64 },
  { id: 65, chapter: 7, title: 'Balloon Basket', solution: seq('CFH'), component: L65 },
  { id: 66, chapter: 7, title: 'Hourglass', solution: seq('DIGA'), component: L66 },
  { id: 67, chapter: 7, title: 'Iron Filings', solution: seq('IBD'), component: L67 },
  { id: 68, chapter: 7, title: 'Seesaw', solution: seq('HFB'), component: L68 },
  { id: 69, chapter: 7, title: 'Ball of Yarn', solution: seq('AFGC'), component: L69 },
  { id: 70, chapter: 7, title: 'Pachinko', solution: seq('BFH'), component: L70 },
];
