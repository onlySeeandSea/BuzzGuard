import { useSyncExternalStore } from 'react';

/** Global, persisted show/hide state for the "BUZZGUARD" watermark on 3D views. */
const KEY = 'buzzguard-watermark';
let visible = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();
const subs = new Set();

export function setWatermarkVisible(v) {
  visible = v;
  try {
    localStorage.setItem(KEY, v ? 'on' : 'off');
  } catch {
    /* storage unavailable — keep the in-memory value */
  }
  subs.forEach((f) => f());
}

export function useWatermark() {
  const v = useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => visible,
    () => true,
  );
  return [v, setWatermarkVisible];
}
