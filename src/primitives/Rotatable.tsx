import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Sound } from '../engine/SoundManager';

export interface RotatableProps {
  /** Pivot, in the parent's SVG units. Children are drawn in the same space and spun around it. */
  cx: number;
  cy: number;
  /** Starting angle in degrees (clockwise, SVG convention). */
  initial?: number;
  /** Snap to multiples of this many degrees on release. */
  step?: number;
  /** Extra snap angles (degrees) with a catch tolerance; checked before `step`. */
  targets?: { angle: number; tol: number }[];
  /** Limit the angle (degrees, unwrapped). */
  min?: number;
  max?: number;
  disabled?: boolean;
  /** Fires continuously with the angle normalised to [0, 360). */
  onChange?: (deg: number) => void;
  /** Fires on release with the settled angle normalised to [0, 360). */
  onSettle?: (deg: number) => void;
  /** Click-only turning: each tap rotates by `step` (no dragging). */
  tapStep?: boolean;
  children: ReactNode;
}

export const norm = (a: number) => ((a % 360) + 360) % 360;
const angDiff = (a: number, b: number) => {
  const d = norm(a - b);
  return d > 180 ? d - 360 : d;
};

/** Drag-to-spin primitive: grab anywhere on the children and turn them around a pivot. */
export function Rotatable({
  cx,
  cy,
  initial = 0,
  step,
  targets = [],
  min = -Infinity,
  max = Infinity,
  disabled,
  onChange,
  onSettle,
  tapStep,
  children,
}: RotatableProps) {
  const [angle, setAngle] = useState(initial);
  const angleRef = useRef(initial);
  const gRef = useRef<SVGGElement>(null);
  const drag = useRef<{ id: number; startPointer: number; startAngle: number; last: number; moved: boolean } | null>(null);
  const tween = useRef(0);

  useEffect(() => () => cancelAnimationFrame(tween.current), []);

  const apply = (a: number) => {
    const c = Math.min(max, Math.max(min, a));
    angleRef.current = c;
    setAngle(c);
    onChange?.(norm(c));
  };

  const pointerAngle = (e: PointerEvent) => {
    const parent = gRef.current?.parentNode as SVGGraphicsElement | null;
    const ctm = parent?.getScreenCTM();
    if (!ctm) return 0;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(ctm.inverse());
    return (Math.atan2(p.y - cy, p.x - cx) * 180) / Math.PI;
  };

  const animateTo = (target: number) => {
    cancelAnimationFrame(tween.current);
    const from = angleRef.current;
    const t0 = performance.now();
    const run = (now: number) => {
      const t = Math.min(1, (now - t0) / 160);
      apply(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) tween.current = requestAnimationFrame(run);
      else onSettle?.(norm(target));
    };
    tween.current = requestAnimationFrame(run);
  };

  const settle = () => {
    const a = angleRef.current;
    for (const t of targets) {
      const d = angDiff(t.angle, a);
      if (Math.abs(d) <= t.tol) {
        Sound.snap();
        animateTo(a + d);
        return;
      }
    }
    if (step) {
      const s = Math.round(a / step) * step;
      if (Math.abs(s - a) > 0.5) Sound.key();
      animateTo(Math.min(max, Math.max(min, s)));
      return;
    }
    onSettle?.(norm(a));
  };

  const onPointerDown = (e: PointerEvent<SVGGElement>) => {
    if (disabled) return;
    e.stopPropagation();
    cancelAnimationFrame(tween.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    const pa = pointerAngle(e);
    drag.current = { id: e.pointerId, startPointer: pa, startAngle: angleRef.current, last: pa, moved: false };
    if (!tapStep) Sound.slideStart();
  };

  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || tapStep) return;
    const pa = pointerAngle(e);
    // unwrap so the total can pass 360
    const delta = angDiff(pa, d.last);
    d.last = pa;
    if (Math.abs(delta) > 0.2) d.moved = true;
    Sound.slideSpeed(Math.abs(delta) / 6);
    apply(angleRef.current + delta);
  };

  const end = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    Sound.slideEnd();
    if (tapStep && step) {
      Sound.key();
      animateTo(angleRef.current + step);
      return;
    }
    settle();
  };

  return (
    <g
      ref={gRef}
      transform={`rotate(${angle} ${cx} ${cy})`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      style={{ cursor: disabled ? 'default' : tapStep ? 'pointer' : 'grab', touchAction: 'none' }}
    >
      {children}
    </g>
  );
}
