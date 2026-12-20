import { useId, useMemo, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Sound } from '../engine/SoundManager';
import type { Point } from './Draggable';

export interface ScratchProps {
  /** Area that accepts rubbing (SVG units). */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Brush radius. */
  brush?: number;
  /** Rectangular brush (paint roller): brush is the half-width, strokes span the full area height. */
  roller?: boolean;
  /** erase: `layer` disappears where rubbed. paint: `layer` appears where rubbed. */
  mode?: 'erase' | 'paint';
  layer: ReactNode;
  /** Tool art drawn at the pointer, around (0,0). */
  tool?: (active: boolean) => ReactNode;
  /** Fraction (0–1) of the area rubbed, sampled on a coarse grid. */
  onProgress?: (f: number) => void;
  onRub?: (p: Point) => void;
  disabled?: boolean;
}

const GRID = 24;

/**
 * ScratchCanvas: eraser / brush / polish / fog layer. Implemented as an SVG
 * mask built from the pointer's path, so it shares coordinates with the level.
 */
export function Scratch({ x, y, w, h, brush = 40, roller, mode = 'erase', layer, tool, onProgress, onRub, disabled }: ScratchProps) {
  const id = useId().replace(/:/g, '');
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [hover, setHover] = useState<Point | null>(null);
  const [down, setDown] = useState(false);
  const covered = useRef(new Uint8Array(GRID * GRID));
  const count = useRef(0);
  const rect = useRef<SVGRectElement>(null);

  const toLocal = (e: PointerEvent): Point => {
    const ctm = rect.current?.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return { x: p.x, y: p.y };
  };

  const mark = (p: Point) => {
    const r = brush;
    for (let gy = 0; gy < GRID; gy++)
      for (let gx = 0; gx < GRID; gx++) {
        const cx = x + ((gx + 0.5) / GRID) * w;
        const cy = y + ((gy + 0.5) / GRID) * h;
        const hit = roller ? Math.abs(cx - p.x) < r : Math.hypot(cx - p.x, cy - p.y) < r;
        const i = gy * GRID + gx;
        if (hit && !covered.current[i]) {
          covered.current[i] = 1;
          count.current++;
        }
      }
    onProgress?.(count.current / (GRID * GRID));
  };

  const add = (p: Point, fresh: boolean) => {
    setStrokes((s) => {
      if (fresh || s.length === 0) return [...s, [p]];
      const last = s[s.length - 1];
      const q = last[last.length - 1];
      if (Math.hypot(q.x - p.x, q.y - p.y) < brush * 0.25) return s;
      return [...s.slice(0, -1), [...last, p]];
    });
    mark(p);
    onRub?.(p);
  };

  const paths = useMemo(
    () => (roller ? [] : strokes.map((s) => 'M' + s.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' L') + (s.length === 1 ? ' l0.1 0' : ''))),
    [strokes, roller],
  );
  // Roller: each pair of consecutive samples paints a full-height band between them.
  const bands = useMemo(() => {
    if (!roller) return [];
    const out: { x0: number; x1: number }[] = [];
    for (const s of strokes)
      for (let i = 0; i < s.length; i++) {
        const a = s[Math.max(0, i - 1)].x;
        const b = s[i].x;
        out.push({ x0: Math.min(a, b) - brush, x1: Math.max(a, b) + brush });
      }
    return out;
  }, [strokes, roller, brush]);

  const bg = mode === 'erase' ? 'white' : 'black';
  const fg = mode === 'erase' ? 'black' : 'white';

  return (
    <>
      <mask id={`scr-${id}`} maskUnits="userSpaceOnUse" x={x - 500} y={y - 500} width={w + 1000} height={h + 1000}>
        <rect x={x - 500} y={y - 500} width={w + 1000} height={h + 1000} fill={bg} />
        <g stroke={fg} fill="none" strokeLinecap="round" strokeLinejoin="round">
          {paths.map((d, i) => (
            <path key={i} d={d} strokeWidth={brush * 2} />
          ))}
          {bands.map((b, i) => (
            <rect key={i} x={b.x0} y={y} width={b.x1 - b.x0} height={h} fill={fg} stroke="none" />
          ))}
        </g>
      </mask>
      <g mask={`url(#scr-${id})`} style={{ pointerEvents: 'none' }}>
        {layer}
      </g>
      <rect
        ref={rect}
        x={x}
        y={y}
        width={w}
        height={h}
        fill="transparent"
        style={{ touchAction: 'none', cursor: tool ? 'none' : 'crosshair' }}
        onPointerDown={(e) => {
          if (disabled) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setDown(true);
          Sound.slideStart();
          add(toLocal(e), true);
        }}
        onPointerMove={(e) => {
          const p = toLocal(e);
          setHover(p);
          if (!down || disabled) return;
          Sound.slideSpeed(0.6);
          add(p, false);
        }}
        onPointerUp={() => {
          setDown(false);
          Sound.slideEnd();
        }}
        onPointerCancel={() => {
          setDown(false);
          Sound.slideEnd();
        }}
        onPointerLeave={() => setHover(null)}
      />
      {tool && hover ? (
        <g transform={`translate(${hover.x} ${hover.y})`} style={{ pointerEvents: 'none' }}>
          {tool(down)}
        </g>
      ) : null}
    </>
  );
}
