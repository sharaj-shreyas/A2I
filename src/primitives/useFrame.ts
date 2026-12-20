import { useEffect, useRef, useState } from 'react';

/** Calls cb(dt, t) every animation frame while active. dt is clamped to 50 ms. */
export function useFrame(cb: (dt: number, t: number) => void, active = true) {
  const ref = useRef(cb);
  ref.current = cb;
  useEffect(() => {
    if (!active) return;
    let raf = 0;
    let last = performance.now();
    const t0 = last;
    const loop = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      ref.current(dt, Math.max(0, (now - t0) / 1000));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [active]);
}

/** Seconds since mount (scaled by rate), re-rendering every frame. */
export function useClock(active = true, rate = 1) {
  const [t, setT] = useState(0);
  const rateRef = useRef(rate);
  rateRef.current = rate;
  useFrame((dt) => setT((x) => x + dt * rateRef.current), active);
  return t;
}
