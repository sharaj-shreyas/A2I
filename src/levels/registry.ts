import type { LevelConfig } from '../engine/types';
import { chapter1 } from './chapter1';
import { chapter2 } from './chapter2';
import { chapter3 } from './chapter3';
import { chapter4 } from './chapter4';
import { chapter5 } from './chapter5';
import { chapter6 } from './chapter6';
import { chapter7 } from './chapter7';
import { chapter8 } from './chapter8';
import { chapter9 } from './chapter9';
import { chapter10 } from './chapter10';

/** Master list of all 100 levels, in play order. */
export const LEVELS: LevelConfig[] = [
  ...chapter1,
  ...chapter2,
  ...chapter3,
  ...chapter4,
  ...chapter5,
  ...chapter6,
  ...chapter7,
  ...chapter8,
  ...chapter9,
  ...chapter10,
];

// Sanity checks in development: ids 1..100, unique, solutions non-empty.
if (import.meta.env.DEV) {
  LEVELS.forEach((l, i) => {
    if (l.id !== i + 1) console.warn('Level order/id mismatch at', i, l.id);
    if (!l.solution.length) console.warn('Empty solution', l.id);
  });
}
