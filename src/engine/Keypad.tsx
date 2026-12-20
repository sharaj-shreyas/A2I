import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { LETTERS, type KeypadRule, type Letter } from './types';

interface Props {
  entered: Letter[];
  length: number; // solution length, shown as empty ink slots
  wrongCount: number; // bump to trigger the shake
  disabled?: boolean;
  rule?: KeypadRule;
  onPress: (l: Letter) => void;
}

/** Universal 3x3 A–I input. Letters dissolve like chalk when pressed, then re-form. */
export function Keypad({ entered, length, wrongCount, disabled, rule, onPress }: Props) {
  const [presses, setPresses] = useState<Record<string, number>>({});

  const dragged = useRef(false);

  const press = (l: Letter) => {
    if (disabled || dragged.current) return;
    setPresses((p) => ({ ...p, [l]: (p[l] ?? 0) + 1 }));
    onPress(l);
  };

  const grid = (
    <motion.div
      key={wrongCount}
      className="grid aspect-square h-full max-h-full w-auto max-w-full grid-cols-3 grid-rows-3 gap-[6%]"
      style={rule?.rotated ? { rotate: 180 } : undefined}
      animate={wrongCount ? { x: [0, -12, 11, -7, 6, -2, 0] } : undefined}
      transition={{ duration: 0.45 }}
    >
      {LETTERS.map((l) => (
        <button
          key={l}
          type="button"
          aria-label={l}
          onPointerDown={(e) => {
            if (rule?.draggable) return; // let drags through; press on click instead
            e.preventDefault();
            press(l);
          }}
          onClick={rule?.draggable ? () => press(l) : undefined}
          className="relative flex items-center justify-center rounded-[38%] font-marker text-chalk outline-none transition-colors duration-150 hover:bg-white/[0.06] focus-visible:ring-2 focus-visible:ring-chalk/40 active:bg-white/10"
          style={{ fontSize: 'clamp(1.25rem, 4.2vmin, 2.6rem)' }}
        >
          {l === rule?.blank ? (
            <span className="block h-[0.9em] w-[0.6em] rounded-sm border-2 border-dashed border-chalk/25" />
          ) : (
            <>
              <motion.span
                key={presses[l] ?? 0}
                className="block leading-none"
                initial={presses[l] ? { opacity: 0, scale: 0.55, filter: 'blur(4px)' } : false}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                transition={{ duration: 0.45, delay: 0.12, ease: 'easeOut' }}
              >
                {l}
              </motion.span>
              {presses[l] ? (
                <motion.span
                  key={`ghost-${presses[l]}`}
                  className="pointer-events-none absolute leading-none"
                  initial={{ opacity: 0.9, scale: 1, y: 0, filter: 'blur(0px)' }}
                  animate={{ opacity: 0, scale: 1.7, y: -14, filter: 'blur(5px)' }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                >
                  {l}
                </motion.span>
              ) : null}
            </>
          )}
        </button>
      ))}
    </motion.div>
  );

  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-[3%]">
      {/* Progress slots: one ink dot per letter of the answer */}
      <div className="flex h-4 shrink-0 items-center gap-2.5" aria-hidden>
        {Array.from({ length }, (_, i) => (
          <motion.span
            key={`${wrongCount}-${i}`}
            className="block rounded-full border-2 border-chalk"
            initial={false}
            animate={{
              width: i < entered.length ? 12 : 9,
              height: i < entered.length ? 12 : 9,
              backgroundColor: i < entered.length ? '#f1efe9' : 'rgba(241,239,233,0)',
              opacity: i < entered.length ? 1 : 0.45,
            }}
            transition={{ duration: 0.18 }}
          />
        ))}
      </div>
      <div className="flex min-h-0 w-full flex-1 items-center justify-center">
        {rule?.draggable ? (
          <motion.div
            drag
            dragMomentum={false}
            dragElastic={0.05}
            whileDrag={{ scale: 1.03 }}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={() => setTimeout(() => (dragged.current = false), 80)}
            className="relative z-30 flex h-[92%] max-w-[88%] cursor-grab items-center justify-center rounded-3xl bg-[#111] p-2 shadow-[0_8px_30px_rgba(0,0,0,0.7)] active:cursor-grabbing"
          >
            {grid}
          </motion.div>
        ) : (
          <div className="flex h-[92%] max-w-[88%] items-center justify-center">{grid}</div>
        )}
      </div>
    </div>
  );
}
