import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { Sound } from '../engine/SoundManager';

export type Axis = 'x' | 'y' | 'both';

export interface Point {
  x: number;
  y: number;
}

export interface Bounds {
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
}

export interface SnapTarget extends Point {
  /** Release within this distance (SVG units) and the piece clicks into place. */
  radius: number;
}

export interface DraggableProps {
  /** Starting offset (uncontrolled), in the parent's SVG units. Rendered as translate(x y). */
  initial?: Point;
  /** Controlled position. When given, the parent must update it from onMove. */
  pos?: Point;
  /** 'x' / 'y' lock movement to one axis; 'both' is free drag. */
  axis?: Axis;
  bounds?: Bounds;
  snapTargets?: SnapTarget[];
  /** Slide back to where the drag began if no snap target caught it. */
  returnIfMissed?: boolean;
  disabled?: boolean;
  /** Fires on every movement frame. */
  onMove?: (p: Point) => void;
  onDragStart?: () => void;
  /** Fires on release. snapIndex is null when nothing caught it. */
  onDrop?: (p: Point, snapIndex: number | null) => void;
  /** A press-and-release without movement. */
  onTap?: () => void;
  /** Quiet pieces (no paper-slide sound). */
  silent?: boolean;
  cursor?: string;
  children: ReactNode;
}

interface DragState {
  pointerId: number;
  start: Point; // pointer in parent space at grab
  origin: Point; // piece offset at grab
  lastClient: Point;
  firstClient: Point;
  lastT: number;
  moved: boolean;
}

const clamp = (v: number, lo = -Infinity, hi = Infinity) => Math.min(hi, Math.max(lo, v));

/** Client (screen) coords → an element's parent SVG user space. */
export function clientToParent(el: Element | null, clientX: number, clientY: number): Point {
  const parent = el?.parentNode as SVGGraphicsElement | null;
  const ctm = parent?.getScreenCTM?.();
  if (!ctm) return { x: clientX, y: clientY };
  const p = new DOMPoint(clientX, clientY).matrixTransform(ctm.inverse());
  return { x: p.x, y: p.y };
}

/**
 * SVG drag primitive. Wrap any SVG content; it becomes a piece that can be
 * pushed around with mouse, pen or touch. Coordinates are in the parent
 * element's user space, so it works at any canvas scale.
 */
export function Draggable({
  initial = { x: 0, y: 0 },
  pos: controlled,
  axis = 'both',
  bounds = {},
  snapTargets = [],
  returnIfMissed = false,
  disabled = false,
  onMove,
  onDragStart,
  onDrop,
  onTap,
  silent = false,
  cursor,
  children,
}: DraggableProps) {
  const [own, setOwn] = useState<Point>(initial);
  const [dragging, setDragging] = useState(false);
  const shown = controlled ?? own;
  const posRef = useRef(shown);
  const drag = useRef<DragState | null>(null);
  const gRef = useRef<SVGGElement>(null);
  const tween = useRef(0);

  if (!drag.current && controlled) posRef.current = controlled;

  useEffect(() => () => cancelAnimationFrame(tween.current), []);

  const apply = (p: Point) => {
    posRef.current = p;
    if (!controlled) setOwn(p);
    onMove?.(p);
  };

  const constrain = (p: Point, origin: Point): Point => ({
    x: axis === 'y' ? origin.x : clamp(p.x, bounds.minX, bounds.maxX),
    y: axis === 'x' ? origin.y : clamp(p.y, bounds.minY, bounds.maxY),
  });

  const animateTo = (target: Point, ms = 170) => {
    cancelAnimationFrame(tween.current);
    const from = posRef.current;
    const t0 = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - t, 3);
      apply({ x: from.x + (target.x - from.x) * e, y: from.y + (target.y - from.y) * e });
      if (t < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  };

  const onPointerDown = (e: PointerEvent<SVGGElement>) => {
    if (disabled || drag.current) return;
    e.stopPropagation();
    cancelAnimationFrame(tween.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      pointerId: e.pointerId,
      start: clientToParent(gRef.current, e.clientX, e.clientY),
      origin: posRef.current,
      lastClient: { x: e.clientX, y: e.clientY },
      firstClient: { x: e.clientX, y: e.clientY },
      lastT: performance.now(),
      moved: false,
    };
    setDragging(true);
    onDragStart?.();
    if (!silent) Sound.slideStart();
  };

  const onPointerMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    if (!d.moved && Math.hypot(e.clientX - d.firstClient.x, e.clientY - d.firstClient.y) < 4) return;
    d.moved = true;
    const p = clientToParent(gRef.current, e.clientX, e.clientY);
    apply(constrain({ x: d.origin.x + p.x - d.start.x, y: d.origin.y + p.y - d.start.y }, d.origin));

    const now = performance.now();
    const dist = Math.hypot(e.clientX - d.lastClient.x, e.clientY - d.lastClient.y);
    if (!silent) Sound.slideSpeed(dist / Math.max(1, now - d.lastT));
    d.lastClient = { x: e.clientX, y: e.clientY };
    d.lastT = now;
  };

  const end = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (!silent) Sound.slideEnd();

    if (!d.moved) {
      onTap?.();
      return;
    }
    const p = posRef.current;
    let best: number | null = null;
    let bestDist = Infinity;
    for (let i = 0; i < snapTargets.length; i++) {
      const t = snapTargets[i];
      const dist = Math.hypot(t.x - p.x, t.y - p.y);
      if (dist <= t.radius && dist < bestDist) {
        best = i;
        bestDist = dist;
      }
    }
    if (best !== null) {
      const t = snapTargets[best];
      animateTo({ x: t.x, y: t.y });
      Sound.snap();
      onDrop?.({ x: t.x, y: t.y }, best);
    } else if (returnIfMissed) {
      animateTo(d.origin, 220);
      onDrop?.(d.origin, null);
    } else {
      onDrop?.(p, null);
    }
  };

  return (
    <g
      ref={gRef}
      transform={`translate(${shown.x} ${shown.y})`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={end}
      onPointerCancel={end}
      style={{
        cursor: disabled
          ? 'default'
          : dragging
            ? 'grabbing'
            : (cursor ?? (axis === 'x' ? 'ew-resize' : axis === 'y' ? 'ns-resize' : 'grab')),
        touchAction: 'none',
      }}
    >
      {children}
    </g>
  );
}
