import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MathUtils } from 'three';

export function mulberry32(seed) {
  let a = seed >>> 0 || 1;
  return function rand() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Read a plain value or a ref ({ current }). */
export const val = (x) => (x && typeof x === 'object' && 'current' in x ? x.current : x);

/** Cheap smooth pseudo-noise used for organic vertex displacement. */
export function noise3(x, y, z, seed = 0) {
  return (
    (Math.sin(x * 1.7 + seed) * Math.cos(y * 2.3 + seed * 1.3) +
      Math.sin(z * 2.9 + x * 0.7 + seed * 0.7) * 0.6 +
      Math.sin((x + y + z) * 3.7 + seed * 2.1) * 0.3) /
    1.9
  );
}

/**
 * Damp a set of numeric targets each frame. Returns a ref whose `.current`
 * holds the smoothed values — read it inside useFrame.
 */
export function useDamp(targets, lambda = 4) {
  const ref = useRef({ ...targets });
  const tgt = useRef(targets);
  tgt.current = targets;
  useFrame((_, dt) => {
    const d = Math.min(dt, 0.1);
    const t = tgt.current;
    for (const k in t) {
      const cur = ref.current[k];
      ref.current[k] = cur === undefined ? t[k] : MathUtils.damp(cur, t[k], lambda, d);
    }
  });
  return ref;
}

/** Seconds elapsed since `key` last changed (as a ref, read inside useFrame). */
export function useStepClock(key) {
  const t = useRef(0);
  useEffect(() => {
    t.current = 0;
  }, [key]);
  useFrame((_, dt) => {
    t.current += Math.min(dt, 0.1);
  });
  return t;
}

/**
 * Eased keyframe track. keys: [[time, value], ...] sorted by time; value may be
 * a number or an array of numbers. Holds the first/last value outside the range.
 */
export function keyframes(t, keys, ease = easeInOutCubic) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const k = ease((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((a, j) => a + (v1[j] - a) * k) : v0 + (v1 - v0) * k;
    }
  }
  return keys[keys.length - 1][1];
}

/** Smooth bell 0 → 1 → 0 over [a, b]. */
export const bell = (t, a, b) => {
  if (t <= a || t >= b) return 0;
  const s = Math.sin(((t - a) / (b - a)) * Math.PI);
  return s * s;
};

/**
 * Smooth time-based Catmull-Rom / Hermite spline through keys
 * [[time, value, hold?], ...]. The motion flows through intermediate keys
 * without stopping; keys marked `hold` (and the ends) come to rest smoothly.
 * value: number or array of numbers.
 */
export function spline(t, keys) {
  const n = keys.length;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[n - 1][0]) return keys[n - 1][1];
  let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const [t0, p0, h0] = keys[i];
  const [t1, p1, h1] = keys[i + 1];
  const dt = t1 - t0;
  const s = (t - t0) / dt;
  const s2 = s * s;
  const s3 = s2 * s;
  const a = 2 * s3 - 3 * s2 + 1;
  const b = s3 - 2 * s2 + s;
  const c = -2 * s3 + 3 * s2;
  const d = s3 - s2;
  const prev = keys[i - 1];
  const next = keys[i + 2];
  const tan = (pPrev, tPrev, pNext, tNext, j) => (pNext === undefined || pPrev === undefined ? 0 : ((pick(pNext, j) - pick(pPrev, j)) / (tNext - tPrev)) * dt);
  const pick = (v, j) => (Array.isArray(v) ? v[j] : v);
  const one = (j) => {
    const m0 = h0 || !prev ? 0 : tan(prev[1], prev[0], p1, t1, j);
    const m1 = h1 || !next ? 0 : tan(p0, t0, next[1], next[0], j);
    return a * pick(p0, j) + b * m0 + c * pick(p1, j) + d * m1;
  };
  return Array.isArray(p0) ? p0.map((_, j) => one(j)) : one(0);
}
