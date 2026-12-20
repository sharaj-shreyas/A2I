import { LEVELS } from '../levels/registry';
import { InkDefs } from './ink';

/** Dev review sheet: ?gallery&from=1&to=20&cols=5 renders levels side by side. */
export function Gallery() {
  const q = new URLSearchParams(window.location.search);
  const from = Number(q.get('from') ?? 1);
  const to = Number(q.get('to') ?? 20);
  const cols = Number(q.get('cols') ?? 5);
  const levels = LEVELS.filter((l) => l.id >= from && l.id <= to);
  return (
    <div className="desk-grain grid min-h-dvh gap-3 p-3" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      <InkDefs />
      {levels.map((l) => (
        <div key={l.id} className="paper-grain relative aspect-square overflow-hidden">
          <div className="absolute inset-0 p-[3%]">
            <l.component keypadState={[]} isSolved={false} />
          </div>
          <span className="absolute left-2 top-1 font-marker text-xl text-red-700">{l.id}</span>
        </div>
      ))}
    </div>
  );
}
