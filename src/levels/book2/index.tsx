/**
 * Levels 101–300: twenty generated chapters. Each chapter introduces one
 * puzzle family and pushes it harder over ten levels; the chapters themselves
 * are ordered from gentler deduction to the hardest combinations.
 */
import type { ComponentType, FC } from 'react';
import type { LevelConfig, LevelProps } from '../../engine/types';
import { Scene, seq } from '../kit';
import { AntBoard, CardsBoard, CipherBoard, MemoryBoard, NextFrameBoard, RouteBoard, SeesawBoard, SlidingBoard, SquaresBoard, SymmetryBoard, type BoardProps } from './boards-a';
import { BalanceBoard, CodeBoard, MasterBoard, MirrorsBoard, NumPathBoard, RailBoard, SumsBoard, SwitchBoard, TiltBoard, TwistBoard } from './boards-b';
import { GEN, type Gen } from './sim';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyBoard = ComponentType<BoardProps<any>>;

const CHAPTERS: { ch: number; fam: keyof Gen; title: string; Board: AnyBoard }[] = [
  { ch: 11, fam: 'seesaw', title: 'Seesaws', Board: SeesawBoard },
  { ch: 12, fam: 'cipher', title: 'Cipher Wheel', Board: CipherBoard },
  { ch: 13, fam: 'symmetry', title: 'Symmetry', Board: SymmetryBoard },
  { ch: 14, fam: 'nextFrame', title: 'Next Frame', Board: NextFrameBoard },
  { ch: 15, fam: 'memory', title: 'Echo', Board: MemoryBoard },
  { ch: 16, fam: 'ant', title: 'Ant Rules', Board: AntBoard },
  { ch: 17, fam: 'sliding', title: 'Sliding Picture', Board: SlidingBoard },
  { ch: 18, fam: 'cards', title: 'Card Stack', Board: CardsBoard },
  { ch: 19, fam: 'route', title: 'Cheapest Road', Board: RouteBoard },
  { ch: 20, fam: 'squares', title: 'Count the Squares', Board: SquaresBoard },
  { ch: 21, fam: 'balance', title: 'Balances', Board: BalanceBoard },
  { ch: 22, fam: 'tilt', title: 'Tilt Box II', Board: TiltBoard },
  { ch: 23, fam: 'code', title: 'Code Breaker', Board: CodeBoard },
  { ch: 24, fam: 'mirrors', title: 'Mirror Maze II', Board: MirrorsBoard },
  { ch: 25, fam: 'twist', title: 'Twist Blocks', Board: TwistBoard },
  { ch: 26, fam: 'railway', title: 'Railway II', Board: RailBoard },
  { ch: 27, fam: 'switches', title: 'Flip Switches', Board: SwitchBoard },
  { ch: 28, fam: 'numpath', title: 'Number Path', Board: NumPathBoard },
  { ch: 29, fam: 'sums', title: 'Sum Grid', Board: SumsBoard },
  { ch: 30, fam: 'master', title: 'Master Locks', Board: MasterBoard },
];

function levelComponent(Board: AnyBoard, d: unknown, id: number): FC<LevelProps> {
  const L: FC<LevelProps> = ({ keypadState, isSolved }) => (
    <Scene>
      <Board d={d} id={id} keypadState={keypadState} isSolved={isSolved} />
    </Scene>
  );
  L.displayName = `Level${id}`;
  return L;
}

export const bookTwo: LevelConfig[] = CHAPTERS.flatMap(({ ch, fam, title, Board }) =>
  (GEN[fam] as { answer: string }[]).map((d, lv) => {
    const id = (ch - 1) * 10 + lv + 1;
    return { id, chapter: ch, title: `${title} ${lv + 1}`, solution: seq(d.answer), component: levelComponent(Board, d, id) };
  }),
);
