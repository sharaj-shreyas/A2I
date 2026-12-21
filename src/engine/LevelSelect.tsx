import { useState } from 'react';
import { motion } from 'framer-motion';
import { CloseIcon, LockDot } from './Icons';
import { isUnlocked } from './progress';
import { TOTAL_LEVELS } from './types';

interface Props {
  built: Set<number>;
  solved: number[];
  current: number;
  unlockAll?: boolean;
  onPick: (id: number) => void;
  onClose: () => void;
}

/** Pages of 100 (ten chapters of ten). Only numbers and ink marks: no words. */
export function LevelSelect({ built, solved, current, unlockAll, onPick, onClose }: Props) {
  const pages = Math.ceil(TOTAL_LEVELS / 100);
  const [page, setPage] = useState(Math.floor((current - 1) / 100));
  return (
    <motion.div
      className="paper-grain absolute inset-0 z-20 flex flex-col items-center justify-center p-4 md:p-10"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.2 }}
    >
      <button
        type="button"
        aria-label="close"
        onClick={onClose}
        className="absolute right-3 top-3 h-9 w-9 p-1 text-ink opacity-70 hover:opacity-100 md:right-6 md:top-6"
      >
        <CloseIcon />
      </button>
      <div className="flex h-full w-full items-center justify-center" style={{ containerType: 'size' }}>
      <div
        className="grid grid-cols-10 grid-rows-10 gap-[1.2%]"
        style={{ width: 'min(100cqw, 100cqh, 640px)', height: 'min(100cqw, 100cqh, 640px)' }}
      >
        {Array.from({ length: 100 }, (_, i) => {
          const id = page * 100 + i + 1;
          const playable = built.has(id) && (unlockAll || isUnlocked(id, solved));
          const done = solved.includes(id);
          return (
            <button
              key={id}
              type="button"
              disabled={!playable}
              aria-label={`${id}`}
              onClick={() => onPick(id)}
              className={[
                'relative flex items-center justify-center rounded-full font-marker leading-none transition-transform',
                !playable ? 'text-ink/20' : done ? 'bg-ink text-chalk hover:scale-110' : 'text-ink hover:scale-110',
                id === current ? 'ring-2 ring-ink ring-offset-2 ring-offset-paper' : '',
              ].join(' ')}
              style={{ fontSize: 'clamp(0.6rem, 2.1vmin, 1.1rem)' }}
            >
              {playable ? String(id).padStart(2, '0') : <LockDot />}
            </button>
          );
        })}
      </div>
      </div>
      <div className="mt-3 flex items-center gap-4 text-ink">
        <button type="button" aria-label="previous page" disabled={page === 0} onClick={() => setPage((p) => p - 1)} className="h-9 w-9 p-1 disabled:opacity-20">
          <svg viewBox="0 0 32 32" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 L10 16 L20 26" /></svg>
        </button>
        {Array.from({ length: pages }, (_, i) => (
          <button key={i} type="button" aria-label={`page ${i + 1}`} onClick={() => setPage(i)} className={`h-3 w-3 rounded-full border-2 border-ink ${i === page ? 'bg-ink' : ''}`} />
        ))}
        <button type="button" aria-label="next page" disabled={page === pages - 1} onClick={() => setPage((p) => p + 1)} className="h-9 w-9 p-1 disabled:opacity-20">
          <svg viewBox="0 0 32 32" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round"><path d="M12 6 L22 16 L12 26" /></svg>
        </button>
      </div>
    </motion.div>
  );
}
