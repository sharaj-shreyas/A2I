/** localStorage persistence for solved levels and the last level played. */

const KEY = 'cipher-paper:progress:v1';

export interface Progress {
  solved: number[]; // level ids
  current: number; // level id
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const p = JSON.parse(raw) as Progress;
      if (Array.isArray(p.solved) && typeof p.current === 'number') return p;
    }
  } catch {
    /* corrupted save: start fresh */
  }
  return { solved: [], current: 1 };
}

export function saveProgress(p: Progress) {
  localStorage.setItem(KEY, JSON.stringify(p));
}

export function isUnlocked(id: number, solved: number[]) {
  return id === 1 || solved.includes(id) || solved.includes(id - 1);
}
