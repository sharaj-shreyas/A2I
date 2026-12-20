import { motion } from 'framer-motion';
import { rng } from './ink';
import { TOTAL_LEVELS } from './types';

interface Seg {
  d: string;
  x2: number;
  y2: number;
  w: number;
  depth: number;
  kids: number[];
}

const MAX_DEPTH = 7;

/** One deterministic tree, built breadth-first so any prefix is a connected tree. */
const SEGS: Seg[] = (() => {
  const r = rng(7);
  const segs: Seg[] = [];
  const queue = [{ x: 100, y: 196, a: -Math.PI / 2, len: 44, w: 9, depth: 0, parent: -1 }];
  while (queue.length) {
    const n = queue.shift()!;
    const x2 = n.x + Math.cos(n.a) * n.len;
    const y2 = n.y + Math.sin(n.a) * n.len;
    const bend = (r() - 0.5) * 0.35 * n.len;
    const cx = (n.x + x2) / 2 + Math.cos(n.a + Math.PI / 2) * bend;
    const cy = (n.y + y2) / 2 + Math.sin(n.a + Math.PI / 2) * bend;
    const idx = segs.length;
    segs.push({
      d: `M${n.x.toFixed(1)} ${n.y.toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      x2,
      y2,
      w: n.w,
      depth: n.depth,
      kids: [],
    });
    if (n.parent >= 0) segs[n.parent].kids.push(idx);
    if (n.depth < MAX_DEPTH) {
      const k = n.depth > 1 && r() < 0.22 ? 3 : 2;
      for (let i = 0; i < k; i++) {
        const spread = k === 2 ? (i === 0 ? -1 : 1) : i - 1;
        queue.push({
          x: x2,
          y: y2,
          a: n.a + spread * (0.32 + r() * 0.28) + (r() - 0.5) * 0.15,
          len: n.len * (0.7 + r() * 0.12),
          w: Math.max(0.8, n.w * 0.68),
          depth: n.depth + 1,
          parent: idx,
        });
      }
    }
  }
  return segs;
})();

/** Number of visible segments for a given count of solved levels. */
export function treeSegments(solvedCount: number) {
  const growth = Math.sqrt(Math.min(solvedCount, TOTAL_LEVELS) / TOTAL_LEVELS);
  return Math.max(1, Math.round(1 + growth * (SEGS.length - 1)));
}

interface Props {
  solvedCount: number;
  /** Segments that already existed before this bloom; newer ones animate in. */
  fromSolvedCount?: number;
  className?: string;
}

export function RewardTree({ solvedCount, fromSolvedCount, className }: Props) {
  const count = treeSegments(solvedCount);
  const from = fromSolvedCount === undefined ? count : treeSegments(fromSolvedCount);
  const visible = SEGS.slice(0, count);
  const baseDepth = SEGS[Math.min(from, SEGS.length - 1)].depth;
  const tips = visible
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => s.depth >= 2 && !s.kids.some((k) => k < count));

  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden>
      {/* ground */}
      <path d="M40 196 Q100 191 160 196" stroke="#f1efe9" strokeWidth="1.6" fill="none" opacity="0.5" strokeLinecap="round" />
      <g filter="url(#ink-wobble)" stroke="#f1efe9" fill="none" strokeLinecap="round">
        {visible.map((s, i) => {
          const isNew = i >= from;
          return (
            <motion.path
              key={i}
              d={s.d}
              strokeWidth={s.w}
              initial={isNew ? { pathLength: 0 } : false}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.5, delay: isNew ? 0.15 + Math.max(0, s.depth - baseDepth) * 0.18 : 0, ease: 'easeOut' }}
            />
          );
        })}
      </g>
      <g fill="#f1efe9">
        {tips.map(({ s, i }) => {
          const isNew = i >= from;
          return (
            <motion.circle
              key={i}
              cx={s.x2}
              cy={s.y2}
              r={s.depth > 5 ? 2.2 : 3}
              initial={isNew ? { scale: 0, opacity: 0 } : false}
              animate={{ scale: 1, opacity: 0.95 }}
              transition={{ delay: isNew ? 0.9 + (i % 7) * 0.05 : 0, type: 'spring', stiffness: 260, damping: 14 }}
              style={{ transformOrigin: `${s.x2}px ${s.y2}px`, transformBox: 'view-box' }}
            />
          );
        })}
      </g>
    </svg>
  );
}
