import type { FC } from 'react';

export type Letter = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I';

export const LETTERS: Letter[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

export interface LevelProps {
  onSolveHint?: () => void; // Optional hook for meta-levels (Ch. 10)
  keypadState: Letter[]; // Current letters clicked by the user
  isSolved: boolean;
}

/** Ch. 10 keypad tricks. */
export interface KeypadRule {
  blank?: Letter; // this key shows no letter (still works)
  rotated?: boolean; // whole keypad drawn upside-down
  draggable?: boolean; // keypad can be pushed aside to see the panel behind
}

export interface LevelConfig {
  id: number;
  chapter: number;
  title: string; // Internal dev name (never shown to the player)
  solution: Letter[]; // Exact sequence required on the 3x3 keypad
  component: FC<LevelProps>;
  metaKeypadRule?: 'normal' | 'inverted' | 'mirrored' | 'draggable'; // For Ch. 10
  keypad?: KeypadRule;
  /** Art drawn on the black panel behind the keypad (Ch. 10). */
  panel?: FC;
}

export const TOTAL_LEVELS = 300;

/** 'ABC' -> ['A','B','C'] */
export const seq = (s: string) => s.split('') as Letter[];
