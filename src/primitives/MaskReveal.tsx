import { useId, useState, type ReactNode } from 'react';
import { Draggable, type Bounds, type Point } from './Draggable';

type RevealFn = (p: Point) => ReactNode;

export interface LensProps {
  initial: Point;
  /** Circle radius, or use w/h for a rectangle. */
  r?: number;
  w?: number;
  h?: number;
  bounds?: Bounds;
  /** Content visible only inside the lens. A function gets the lens centre (for zoom etc.). */
  reveal: ReactNode | RevealFn;
  /** Lens art, drawn around (0,0). */
  children?: ReactNode;
  onMove?: (p: Point) => void;
  disabled?: boolean;
}

/**
 * MaskReveal: a draggable lens (magnifier, X-ray, UV lamp, frame…) that shows
 * a hidden layer only inside its window.
 */
export function Lens({ initial, r, w, h, bounds, reveal, children, onMove, disabled }: LensProps) {
  const id = useId().replace(/:/g, '');
  const [p, setP] = useState(initial);
  const shape = r ? (
    <circle cx={p.x} cy={p.y} r={r} />
  ) : (
    <rect x={p.x - (w ?? 200) / 2} y={p.y - (h ?? 200) / 2} width={w} height={h} />
  );
  return (
    <>
      <clipPath id={`lens-${id}`}>{shape}</clipPath>
      <g clipPath={`url(#lens-${id})`} style={{ pointerEvents: 'none' }}>
        {typeof reveal === 'function' ? (reveal as RevealFn)(p) : reveal}
      </g>
      <Draggable
        initial={initial}
        bounds={bounds}
        disabled={disabled}
        onMove={(q) => {
          setP(q);
          onMove?.(q);
        }}
      >
        {r ? (
          <circle r={r} fill="transparent" />
        ) : (
          <rect x={-(w ?? 200) / 2} y={-(h ?? 200) / 2} width={w} height={h} fill="transparent" />
        )}
        {children}
      </Draggable>
    </>
  );
}

export interface HoleSheetProps {
  initial: Point;
  /** Hole shapes, drawn in black, around (0,0). */
  hole: ReactNode;
  color?: string;
  bounds?: Bounds;
  onMove?: (p: Point) => void;
  disabled?: boolean;
  /** Extra art drawn on the sheet, around (0,0). */
  children?: ReactNode;
}

/** A huge opaque sheet with a hole in it (keyhole, flashlight, stencil). Drag the sheet to look around. */
export function HoleSheet({ initial, hole, color = '#0d0d0d', bounds, onMove, disabled, children }: HoleSheetProps) {
  const id = useId().replace(/:/g, '');
  return (
    <Draggable initial={initial} bounds={bounds} onMove={onMove} disabled={disabled}>
      <mask id={`hole-${id}`} maskUnits="userSpaceOnUse" x={-3000} y={-3000} width={6000} height={6000}>
        <rect x={-3000} y={-3000} width={6000} height={6000} fill="white" />
        <g fill="black">{hole}</g>
      </mask>
      <rect x={-3000} y={-3000} width={6000} height={6000} fill={color} mask={`url(#hole-${id})`} />
      {children}
    </Draggable>
  );
}
