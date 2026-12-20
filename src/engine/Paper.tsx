import type { ReactNode } from 'react';
import { rng } from './ink';

/** Torn-edge clip path, generated once (percent + px jitter so it scales). */
const TORN = (() => {
  const r = rng(42);
  const pts: string[] = [];
  const n = 36;
  const j = () => (2 + r() * 7).toFixed(1);
  for (let i = 0; i < n; i++) pts.push(`${((i / n) * 100).toFixed(2)}% ${j()}px`);
  for (let i = 0; i < n; i++) pts.push(`calc(100% - ${j()}px) ${((i / n) * 100).toFixed(2)}%`);
  for (let i = n; i > 0; i--) pts.push(`${((i / n) * 100).toFixed(2)}% calc(100% - ${j()}px)`);
  for (let i = n; i > 0; i--) pts.push(`${j()}px ${((i / n) * 100).toFixed(2)}%`);
  return `polygon(${pts.join(', ')})`;
})();

export function Paper({ children }: { children: ReactNode }) {
  return (
    <div className="relative h-full w-full" style={{ filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.28))' }}>
      <div className="paper-grain absolute inset-0 overflow-hidden" style={{ clipPath: TORN }}>
        {children}
      </div>
    </div>
  );
}
