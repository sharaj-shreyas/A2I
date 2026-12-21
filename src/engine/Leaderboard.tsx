import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { CheckIcon, ClockIcon, CloseIcon, GoogleG, PersonIcon, SignOutIcon } from './Icons';
import type { BoardRow, CloudUser } from '../online/cloud';

type Cloud = typeof import('../online/cloud');

interface Props {
  cloud: Cloud | null;
  user: CloudUser | null;
  onClose: () => void;
}

const fmt = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}:${String(m).padStart(2, '0')}` : `${m}′`;
};

/** Sign in / out and the casual leaderboard. Icons only, apart from player names and numbers. */
export function Leaderboard({ cloud, user, onClose }: Props) {
  const [rows, setRows] = useState<BoardRow[] | null>(null);
  const [mine, setMine] = useState<BoardRow | null>(null);
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!cloud) return;
    let alive = true;
    setFailed(false);
    const timeout = new Promise<never>((_, reject) => window.setTimeout(() => reject(new Error('timeout')), 12000));
    Promise.race([Promise.all([cloud.topPlayers(), user ? cloud.myRow(user.uid) : Promise.resolve(null)]), timeout])
      .then(([r, m]) => {
        if (!alive) return;
        setRows(r);
        setMine(m);
      })
      .catch(() => alive && setFailed(true));
    return () => {
      alive = false;
    };
  }, [cloud, user]);

  const inTop = rows?.some((r) => r.uid === user?.uid);
  const rank = rows && mine ? rows.findIndex((r) => r.uid === mine.uid) + 1 : 0;

  return (
    <motion.div
      className="paper-grain absolute inset-0 z-20 flex flex-col items-center overflow-hidden p-4 text-ink md:p-10"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 12 }}
      transition={{ duration: 0.2 }}
    >
      <button type="button" aria-label="close" onClick={onClose} className="absolute right-3 top-3 h-9 w-9 p-1 opacity-70 hover:opacity-100 md:right-6 md:top-6">
        <CloseIcon />
      </button>

      {/* account */}
      <div className="mb-4 mt-2 flex items-center gap-3">
        {user ? (
          <>
            <span className="h-8 w-8 rounded-full bg-ink p-1.5 text-chalk">
              <PersonIcon />
            </span>
            <span className="font-marker text-xl">{user.name}</span>
            <button
              type="button"
              aria-label="sign out"
              onClick={() => cloud?.signOut()}
              className="h-9 w-9 rounded-full p-1.5 opacity-70 hover:bg-black/5 hover:opacity-100"
            >
              <SignOutIcon />
            </button>
          </>
        ) : (
          <button
            type="button"
            aria-label="sign in with Google"
            disabled={!cloud || busy}
            onClick={async () => {
              setBusy(true);
              try {
                await cloud?.signIn();
              } catch (e) {
                console.error(e);
              } finally {
                setBusy(false);
              }
            }}
            className="flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 shadow-sm transition hover:shadow-md disabled:opacity-50"
          >
            <span className="h-6 w-6">
              <GoogleG />
            </span>
            <span className="h-6 w-6">
              <PersonIcon />
            </span>
          </button>
        )}
      </div>

      {/* table */}
      <div className="w-full max-w-md flex-1 overflow-y-auto">
        <div className="mb-1 grid grid-cols-[2.5rem_1fr_3.5rem_4rem] items-center gap-2 px-2 opacity-60">
          <span className="font-marker">#</span>
          <span className="h-5 w-5">
            <PersonIcon />
          </span>
          <span className="h-5 w-5 justify-self-end">
            <CheckIcon />
          </span>
          <span className="h-5 w-5 justify-self-end">
            <ClockIcon />
          </span>
        </div>
        {failed ? (
          <p className="mt-8 text-center font-marker text-3xl opacity-40">×</p>
        ) : !rows ? (
          <p className="mt-8 text-center font-marker text-3xl opacity-40">…</p>
        ) : (
          <>
            {rows.map((r, i) => (
              <Row key={r.uid} rank={i + 1} row={r} me={r.uid === user?.uid} />
            ))}
            {mine && !inTop ? (
              <>
                <p className="py-1 text-center font-marker opacity-40">⋮</p>
                <Row rank={rank || 0} row={mine} me />
              </>
            ) : null}
          </>
        )}
      </div>
    </motion.div>
  );
}

function Row({ rank, row, me }: { rank: number; row: BoardRow; me: boolean }) {
  return (
    <div className={`grid grid-cols-[2.5rem_1fr_3.5rem_4rem] items-center gap-2 rounded-lg px-2 py-1.5 font-marker ${me ? 'bg-ink text-chalk' : ''}`}>
      <span className="opacity-70">{rank || ''}</span>
      <span className="truncate">{row.name}</span>
      <span className="justify-self-end">{row.count}</span>
      <span className="justify-self-end opacity-80">{fmt(row.time)}</span>
    </div>
  );
}
