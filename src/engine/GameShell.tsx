import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LEVELS } from '../levels/registry';
import { InkDefs } from './ink';
import { Keypad } from './Keypad';
import { RewardTree } from './RewardTree';
import { Paper } from './Paper';
import { LevelSelect } from './LevelSelect';
import { ArrowIcon, GridIcon, ResetIcon, SoundIcon, TrophyIcon, UndoIcon } from './Icons';
import { Leaderboard } from './Leaderboard';
import { useOnline } from '../online/useOnline';
import { Sound } from './SoundManager';
import { isUnlocked, loadProgress, saveProgress, type Progress } from './progress';
import type { Letter } from './types';

type Status = 'playing' | 'checking' | 'solved';

const byId = new Map(LEVELS.map((l) => [l.id, l]));

/** ?dev unlocks every level; ?level=N jumps straight to one. */
const params = new URLSearchParams(window.location.search);
export const DEV = params.has('dev');
const unlocked = (id: number, solved: number[]) => DEV || isUnlocked(id, solved);

function startLevel(p: Progress) {
  const asked = Number(params.get('level'));
  if (byId.has(asked) && unlocked(asked, p.solved)) return asked;
  if (byId.has(p.current) && unlocked(p.current, p.solved)) return p.current;
  return LEVELS.find((l) => !p.solved.includes(l.id))?.id ?? LEVELS[0].id;
}

export function GameShell() {
  const [progress, setProgress] = useState<Progress>(loadProgress);
  const [levelId, setLevelId] = useState(() => startLevel(progress));
  const [entered, setEntered] = useState<Letter[]>([]);
  const [status, setStatus] = useState<Status>('playing');
  const [wrongCount, setWrongCount] = useState(0);
  const [resetKey, setResetKey] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [muted, setMuted] = useState(Sound.muted);
  const [boardOpen, setBoardOpen] = useState(false);
  const bloomFrom = useRef(progress.solved.length);
  const online = useOnline();
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const levelStart = useRef(performance.now());
  const wrongTimer = useRef<number | undefined>(undefined);

  const level = byId.get(levelId)!;
  const LevelComponent = level.component;
  const built = useMemo(() => new Set(LEVELS.map((l) => l.id)), []);

  useEffect(() => saveProgress(progress), [progress]);

  // Signing in merges cloud and local progress (union of solved levels).
  const uid = online.user?.uid;
  useEffect(() => {
    const cloud = online.cloud.current;
    if (!uid || !cloud || !online.user) return;
    let alive = true;
    cloud
      .pullAndMerge(online.user, progressRef.current)
      .then((merged) => alive && setProgress((p) => ({ ...p, solved: [...new Set([...p.solved, ...merged.solved])] })))
      .catch((e) => console.error('cloud sync failed', e));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [uid]);
  useEffect(() => () => window.clearTimeout(wrongTimer.current), []);

  const goTo = useCallback((id: number) => {
    window.clearTimeout(wrongTimer.current);
    setLevelId(id);
    setEntered([]);
    setStatus('playing');
    setWrongCount(0);
    setMenuOpen(false);
    setBoardOpen(false);
    levelStart.current = performance.now();
    setProgress((p) => ({ ...p, current: id }));
  }, []);

  const press = useCallback(
    (l: Letter) => {
      if (status !== 'playing') return;
      Sound.key();
      const next = [...entered, l];
      setEntered(next);
      if (next.length < level.solution.length) return;

      if (next.every((x, i) => x === level.solution[i])) {
        bloomFrom.current = progress.solved.length;
        if (!progress.solved.includes(level.id)) {
          setProgress((p) => ({ ...p, solved: [...p.solved, level.id] }));
          const cloud = online.cloud.current;
          if (cloud && online.user) cloud.recordSolve(online.user, level.id, performance.now() - levelStart.current).catch((e) => console.error('cloud save failed', e));
        }
        setStatus('solved');
        window.setTimeout(() => Sound.chime(), 120);
      } else {
        setStatus('checking');
        window.setTimeout(() => Sound.error(), 120);
        wrongTimer.current = window.setTimeout(() => {
          setWrongCount((c) => c + 1);
          setEntered([]);
          setStatus('playing');
        }, 260);
      }
    },
    [entered, level, progress.solved, status, online],
  );

  const undo = useCallback(() => {
    if (status === 'playing') setEntered((e) => e.slice(0, -1));
  }, [status]);

  const reset = () => {
    setResetKey((k) => k + 1);
    setEntered([]);
    setStatus('playing');
  };

  const nextId = LEVELS.find((l) => l.id > level.id)?.id;
  const advance = useCallback(() => {
    if (nextId !== undefined) goTo(nextId);
    else setMenuOpen(true);
  }, [goTo, nextId]);

  // Desktop shortcuts: A–I keys, Backspace undo, Enter/→ next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toUpperCase();
      if (/^[A-I]$/.test(k)) press(k as Letter);
      else if (e.key === 'Backspace') undo();
      else if ((e.key === 'Enter' || e.key === 'ArrowRight') && status === 'solved') advance();
      else if (e.key === 'Escape') {
        setMenuOpen(false);
        setBoardOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [press, undo, advance, status]);

  const solved = status === 'solved';

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden md:flex-row">
      <InkDefs />

      {/* ── Paper canvas ─────────────────────────────── */}
      <main className="desk-grain relative h-[65%] p-3 sm:p-5 md:h-full md:w-[70%] md:p-8">
        <Paper>
          <AnimatePresence mode="wait">
            <motion.div
              key={`${level.id}-${resetKey}`}
              className="absolute inset-0 p-[3%]"
              initial={{ opacity: 0, x: 40, rotate: 0.6 }}
              animate={{ opacity: 1, x: 0, rotate: 0 }}
              exit={{ opacity: 0, x: -40, rotate: -0.6 }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
            >
              <LevelComponent keypadState={entered} isSolved={solved} />
            </motion.div>
          </AnimatePresence>
          <AnimatePresence>
            {menuOpen && (
              <LevelSelect
                built={built}
                solved={progress.solved}
                unlockAll={DEV}
                current={level.id}
                onPick={goTo}
                onClose={() => setMenuOpen(false)}
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {boardOpen && online.enabled && <Leaderboard cloud={online.ready ? online.cloud.current : null} user={online.user} onClose={() => setBoardOpen(false)} />}
          </AnimatePresence>
        </Paper>
      </main>

      {/* ── Control panel ───────────────────────────── */}
      <aside className="flex h-[35%] flex-col bg-[#111] text-chalk md:h-full md:w-[30%]">
        <header className="flex items-center justify-between px-4 pb-1 pt-3 md:px-6 md:pt-6">
          <span className="font-marker text-2xl leading-none md:text-3xl">{String(level.id).padStart(2, '0')}</span>
          <div className="flex items-center gap-1 md:gap-2">
            <IconButton label="undo" onClick={undo} disabled={solved || entered.length === 0}>
              <UndoIcon />
            </IconButton>
            <IconButton label="reset" onClick={reset}>
              <ResetIcon />
            </IconButton>
            <IconButton
              label="sound"
              onClick={() => {
                Sound.setMuted(!muted);
                setMuted(!muted);
              }}
            >
              <SoundIcon muted={muted} />
            </IconButton>
            {online.enabled ? (
              <IconButton
                label="leaderboard"
                onClick={() => {
                  setMenuOpen(false);
                  setBoardOpen((b) => !b);
                }}
              >
                <TrophyIcon signedIn={!!online.user} />
              </IconButton>
            ) : null}
            <IconButton label="levels" onClick={() => { setBoardOpen(false); setMenuOpen((m) => !m); }}>
              <GridIcon />
            </IconButton>
          </div>
        </header>

        <div className="relative min-h-0 flex-1 px-4 pb-3 md:px-8 md:py-6">
          {level.panel && !solved ? (
            <div className="pointer-events-none absolute inset-0">
              <level.panel />
            </div>
          ) : null}
          <AnimatePresence mode="wait">
            {solved ? (
              <motion.div
                key="tree"
                className="flex h-full flex-col items-center justify-center gap-2"
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
              >
                <RewardTree
                  solvedCount={progress.solved.length}
                  fromSolvedCount={bloomFrom.current}
                  className="min-h-0 w-full flex-1"
                />
                <motion.button
                  type="button"
                  aria-label="next"
                  onClick={advance}
                  className="h-11 w-11 shrink-0 p-1.5 text-chalk md:h-14 md:w-14"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: [0, 1, 0.75, 1], x: [-8, 0, 4, 0] }}
                  transition={{ delay: 1.2, duration: 1.4, ease: 'easeInOut' }}
                >
                  <ArrowIcon />
                </motion.button>
              </motion.div>
            ) : (
              <motion.div
                key={`keypad-${level.id}`}
                className="h-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, scale: 0.8, filter: 'blur(6px)' }}
                transition={{ duration: 0.3 }}
              >
                <Keypad
                  entered={entered}
                  length={level.solution.length}
                  wrongCount={wrongCount}
                  rule={level.keypad}
                  disabled={status !== 'playing'}
                  onPress={press}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Resting tree: overall progress (desktop only; mobile shows it on solve) */}
        <div className="pointer-events-none hidden h-[22%] shrink-0 items-end justify-center pb-4 md:flex">
          <AnimatePresence>
            {!solved && (
              <motion.div
                key="rest-tree"
                className="h-full"
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.85 }}
                exit={{ opacity: 0 }}
              >
                <RewardTree solvedCount={progress.solved.length} className="h-full" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </aside>
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="h-9 w-9 rounded-full p-1.5 text-chalk opacity-80 transition hover:bg-white/10 hover:opacity-100 disabled:opacity-25 md:h-10 md:w-10"
    >
      {children}
    </button>
  );
}
