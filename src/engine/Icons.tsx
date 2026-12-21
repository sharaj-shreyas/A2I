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

export const TrophyIcon = ({ signedIn }: { signedIn?: boolean }) => (
  <svg {...base}>
    <path d="M10 5 H22 V12 Q22 19 16 19 Q10 19 10 12 Z" />
    <path d="M10 8 H5 Q5 14 10 14 M22 8 H27 Q27 14 22 14" />
    <path d="M16 19 V24 M10 27 H22" />
    {signedIn ? <circle cx="26" cy="25" r="3.5" fill="currentColor" stroke="none" /> : null}
  </svg>
);

export const PersonIcon = () => (
  <svg {...base}>
    <circle cx="16" cy="11" r="5" />
    <path d="M6 27 Q6 18 16 18 Q26 18 26 27" />
  </svg>
);

export const SignOutIcon = () => (
  <svg {...base}>
    <path d="M14 6 H7 V26 H14" />
    <path d="M13 16 H27 M21 10 L27 16 L21 22" />
  </svg>
);

export const ClockIcon = () => (
  <svg {...base}>
    <circle cx="16" cy="16" r="11" />
    <path d="M16 9 V16 L21 19" />
  </svg>
);

export const CheckIcon = () => (
  <svg {...base}>
    <path d="M6 17 L13 24 L26 8" />
  </svg>
);

/** Google "G" mark (used on the sign-in button, per Google's branding). */
export const GoogleG = () => (
  <svg viewBox="0 0 48 48" className="h-full w-full" aria-hidden>
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.2l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.7 6c4.5-4.2 6.9-10.3 6.9-17.7z" />
    <path fill="#FBBC05" d="M10.6 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-5 2.3-8.2 2.3-6.2 0-11.5-4.1-13.4-9.8l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
  </svg>
);
