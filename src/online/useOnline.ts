import { useEffect, useRef, useState } from 'react';
import { ONLINE } from './config';
import type { CloudUser } from './cloud';

type Cloud = typeof import('./cloud');

/** Loads Firebase (only when configured) and tracks the signed-in user. */
export function useOnline() {
  const [user, setUser] = useState<CloudUser | null>(null);
  const [ready, setReady] = useState(false);
  const cloud = useRef<Cloud | null>(null);

  useEffect(() => {
    if (!ONLINE) return;
    let unsub: (() => void) | undefined;
    let alive = true;
    import('./cloud')
      .then((m) => {
        if (!alive) return;
        cloud.current = m;
        setReady(true);
        unsub = m.watchUser(setUser);
      })
      .catch((e) => console.error('online features unavailable', e));
    return () => {
      alive = false;
      unsub?.();
    };
  }, []);

  return { enabled: ONLINE, ready, user, cloud };
}
