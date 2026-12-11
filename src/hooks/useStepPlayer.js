import { useCallback, useEffect, useState } from 'react';

/**
 * Auto-advancing step player. Resets to step 0 whenever `resetKey` changes.
 * Manual navigation pauses auto-play.
 */
export function useStepPlayer(count, { resetKey, interval = 5200 } = {}) {
  const [s, setS] = useState({ key: resetKey, step: 0, playing: true });
  if (s.key !== resetKey) setS({ key: resetKey, step: 0, playing: true });
  const step = s.key === resetKey ? Math.min(s.step, count - 1) : 0;
  const playing = s.key === resetKey ? s.playing : true;

  useEffect(() => {
    if (!playing || count < 2) return;
    const last = step === count - 1;
    const id = setTimeout(() => setS((p) => ({ ...p, step: (p.step + 1) % count })), last ? interval * 1.6 : interval);
    return () => clearTimeout(id);
  }, [playing, step, count, interval]);

  const go = useCallback((i) => setS((p) => ({ ...p, step: ((i % count) + count) % count, playing: false })), [count]);
  const setPlaying = useCallback((v) => setS((p) => ({ ...p, playing: typeof v === 'function' ? v(p.playing) : v })), []);
  return { step, playing, setStep: go, setPlaying, next: () => go(step + 1), prev: () => go(step - 1) };
}
