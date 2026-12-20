/** Hand-drawn style UI icons (chalk on black). Zero text anywhere. */

const base = {
  viewBox: '0 0 32 32',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.4,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  className: 'h-full w-full',
  'aria-hidden': true,
};

export const UndoIcon = () => (
  <svg {...base}>
    <path d="M11 9 L5 15 L11 21" />
    <path d="M5.5 15 H19 Q27 15 27 22 Q27 27 21 27" />
  </svg>
);

export const ResetIcon = () => (
  <svg {...base}>
    <path d="M25 16 A9 9 0 1 1 22 9.2" />
    <path d="M23 3.5 L22.6 9.6 L16.6 9" />
  </svg>
);

export const GridIcon = () => (
  <svg {...base} strokeWidth={0} fill="currentColor">
    {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => <circle key={`${r}${c}`} cx={8 + c * 8} cy={8 + r * 8} r={2.3} />))}
  </svg>
);

export const SoundIcon = ({ muted }: { muted: boolean }) => (
  <svg {...base}>
    <path d="M5 12.5 H10 L16 7 V25 L10 19.5 H5 Z" />
    {muted ? (
      <path d="M21 12 L28 20 M28 12 L21 20" />
    ) : (
      <>
        <path d="M20.5 12 Q23 16 20.5 20" />
        <path d="M24 8.5 Q29 16 24 23.5" />
      </>
    )}
  </svg>
);

export const ArrowIcon = () => (
  <svg {...base} strokeWidth={2.8}>
    <path d="M5 16.5 Q15 15.5 26 16" />
    <path d="M19 9 L26.5 16 L19 23" />
  </svg>
);

export const CloseIcon = () => (
  <svg {...base}>
    <path d="M8 8 L24 24 M24 8 L8 24" />
  </svg>
);

export const LockDot = () => (
  <svg viewBox="0 0 10 10" className="h-2 w-2" aria-hidden>
    <circle cx="5" cy="5" r="3" fill="currentColor" />
  </svg>
);
