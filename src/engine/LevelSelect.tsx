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

/** Ten rows (chapters) of ten. Only numbers and ink marks: no words. */
export function LevelSelect({ built, solved, current, unlockAll, onPick, onClose }: Props) {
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
        {Array.from({ length: TOTAL_LEVELS }, (_, i) => {
          const id = i + 1;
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
    </motion.div>
  );
}
