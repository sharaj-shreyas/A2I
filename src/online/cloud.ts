/**
 * Everything that talks to Firebase. Loaded on demand (dynamic import) only
 * when the project is configured, so offline players never download it.
 */
import { initializeApp } from 'firebase/app';
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut as fbSignOut, type User } from 'firebase/auth';
import { arrayUnion, collection, doc, getDoc, getDocs, getFirestore, increment, limit, orderBy, query, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { firebaseConfig } from './config';
import type { Progress } from '../engine/progress';
import { TOTAL_LEVELS } from '../engine/types';

const app = initializeApp(firebaseConfig as Record<string, string>);
const auth = getAuth(app);
const db = getFirestore(app);

export interface CloudUser {
  uid: string;
  name: string;
}
export interface BoardRow {
  uid: string;
  name: string;
  count: number;
  time: number; // seconds
}

/** Public display name: first name only, trimmed. */
const shortName = (u: User) => (u.displayName ?? 'Player').trim().split(/\s+/)[0].slice(0, 16) || 'Player';

export function watchUser(cb: (u: CloudUser | null) => void) {
  return onAuthStateChanged(auth, (u) => cb(u ? { uid: u.uid, name: shortName(u) } : null));
}

export async function signIn() {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (e) {
    const code = (e as { code?: string }).code ?? '';
    // Some mobile browsers block popups: fall back to a full-page redirect.
    if (code === 'auth/popup-blocked' || code === 'auth/operation-not-supported-in-this-environment') await signInWithRedirect(auth, provider);
    else if (code !== 'auth/popup-closed-by-user' && code !== 'auth/cancelled-popup-request') throw e;
  }
}

export const signOut = () => fbSignOut(auth);

const validIds = (ids: unknown[]) => ids.filter((n): n is number => Number.isInteger(n) && (n as number) >= 1 && (n as number) <= TOTAL_LEVELS);

/**
 * On sign-in: merge cloud and local progress (union of solved levels), save the
 * result, and create the player's leaderboard entry the first time.
 */
export async function pullAndMerge(user: CloudUser, local: Progress): Promise<Progress> {
  const ref = doc(db, 'progress', user.uid);
  const snap = await getDoc(ref);
  const remote = snap.exists() ? (snap.data() as { solved?: unknown[]; current?: number }) : null;
  const solved = [...new Set(validIds([...(remote?.solved ?? []), ...local.solved]))].sort((a, b) => a - b);
  const merged: Progress = { solved, current: local.current };
  await setDoc(ref, { solved, current: merged.current, updatedAt: serverTimestamp() });

  const lref = doc(db, 'leaderboard', user.uid);
  const ls = await getDoc(lref);
  if (!ls.exists()) {
    // Levels solved before signing in count, at a flat 60 s each.
    await setDoc(lref, { name: user.name, count: solved.length, time: solved.length * 60, updatedAt: serverTimestamp() });
  }
  return merged;
}

/** A newly solved level: save progress and add one to the leaderboard. */
export async function recordSolve(user: CloudUser, id: number, ms: number) {
  const secs = Math.round(Math.min(1800, Math.max(5, ms / 1000)));
  await updateDoc(doc(db, 'progress', user.uid), { solved: arrayUnion(id), current: id, updatedAt: serverTimestamp() });
  await updateDoc(doc(db, 'leaderboard', user.uid), { count: increment(1), time: increment(secs), updatedAt: serverTimestamp() });
}

/** Save which level the player is on (so another device opens the same one). */
export async function saveCurrent(user: CloudUser, current: number) {
  await updateDoc(doc(db, 'progress', user.uid), { current, updatedAt: serverTimestamp() });
}

/** Top players: most levels solved, then least total time. */
export async function topPlayers(n = 25): Promise<BoardRow[]> {
  const snap = await getDocs(query(collection(db, 'leaderboard'), orderBy('count', 'desc'), limit(100)));
  const rows = snap.docs.map((d) => ({ uid: d.id, ...(d.data() as Omit<BoardRow, 'uid'>) }));
  return rows.sort((a, b) => b.count - a.count || a.time - b.time).slice(0, n);
}

export async function myRow(uid: string): Promise<BoardRow | null> {
  const s = await getDoc(doc(db, 'leaderboard', uid));
  return s.exists() ? { uid, ...(s.data() as Omit<BoardRow, 'uid'>) } : null;
}
