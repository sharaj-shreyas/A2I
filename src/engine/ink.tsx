/** Shared ink/paper helpers: seeded randomness, rough shapes, SVG filters. */

export const INK = '#151515';
export const PAPER = '#e8e5de';

/** Deterministic LCG so hand-drawn jitter is identical on every render. */
export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

type Side = 'top' | 'right' | 'bottom' | 'left';

/**
 * A rectangle with torn / hand-cut edges. Sides listed in `straight`
 * stay perfectly straight so two pieces can meet flush along a seam.
 */
export function roughRect(
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  amp = 6,
  step = 38,
  straight: Side[] = [],
): string {
  const r = rng(seed);
  const pts: [number, number][] = [];
  const side = (x1: number, y1: number, x2: number, y2: number, name: Side) => {
    const len = Math.hypot(x2 - x1, y2 - y1);
    const n = Math.max(1, Math.round(len / step));
    const nx = -(y2 - y1) / len;
    const ny = (x2 - x1) / len;
    for (let i = 0; i < n; i++) {
      const t = i / n;
      let px = x1 + (x2 - x1) * t;
      let py = y1 + (y2 - y1) * t;
      if (i > 0 && !straight.includes(name)) {
        const d = (r() - 0.5) * 2 * amp;
        px += nx * d;
        py += ny * d;
      }
      pts.push([px, py]);
    }
  };
  side(x, y, x + w, y, 'top');
  side(x + w, y, x + w, y + h, 'right');
  side(x + w, y + h, x, y + h, 'bottom');
  side(x, y + h, x, y, 'left');
  return 'M' + pts.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L') + ' Z';
}

/**
 * Global SVG filters, mounted once. Any inline SVG in the document can use
 * filter="url(#ink-wobble)" or filter="url(#ink-lift)".
 */
export function InkDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
      <defs>
        {/* Slight hand-inked edge wobble */}
        <filter id="ink-wobble" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" />
        </filter>
        {/* Wobble + soft shadow: marks a paper piece that can be picked up */}
        <filter id="ink-lift" x="-10%" y="-10%" width="120%" height="125%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="4" xChannelSelector="R" yChannelSelector="G" result="w" />
          <feDropShadow in="w" dx="0" dy="7" stdDeviation="6" floodColor="#000" floodOpacity="0.28" />
        </filter>
        {/* Pencil: grainy, light strokes for rails and guides */}
        <filter id="pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="9" result="g" />
          <feComposite in="SourceGraphic" in2="g" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}
