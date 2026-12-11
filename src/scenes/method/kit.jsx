import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { DomLabel, labelHTML } from '../DomLabel';

export const C = { buzz: '#f5c84b', aqua: '#5fd3e6', vector: '#ff6b7a', bone: '#ece8de', ink: '#1d2533', dim: '#3a4558', green: '#7fe08f', violet: '#b48cff' };

/** Rounded block that glows when active. */
export function Block({ size = [1, 1, 1], color = C.ink, active = false, glow = C.buzz, radius = 0.06, opacity = 1, ...p }) {
  const ref = useRef();
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.15, emissive: glow, emissiveIntensity: 0, transparent: opacity < 1, opacity }), [color, glow, opacity]);
  useFrame((_, dt) => {
    mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, active ? 0.55 : 0, 6, dt);
  });
  return <RoundedBox ref={ref} args={size} radius={Math.min(radius, ...size.map((v) => v / 2.2))} smoothness={3} material={mat} castShadow receiveShadow {...p} />;
}

/** 3D-anchored pill / card label. */
export function Tag({ position, title, text, active = false, variant, visible = true }) {
  const html = useMemo(() => labelHTML({ title, text, variant: variant || (active ? 'active' : 'tag'), pill: !text, wide: !!text && text.length > 34 }), [title, text, active, variant]);
  return <DomLabel position={position} html={html} visible={visible} clamp={false} />;
}

/** Simple poly-line in 3D. */
export function Polyline({ points, color = C.aqua, opacity = 1, width = 0.025 }) {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.0);
    return new THREE.TubeGeometry(curve, Math.max(16, points.length * 2), width, 5, false);
  }, [points, width]);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} toneMapped={false} />
    </mesh>
  );
}

/** Straight arrow from a to b. */
export function Arrow({ from, to, color = C.bone, opacity = 0.5 }) {
  const { pos, quat, len } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const d = b.clone().sub(a);
    return { pos: a.clone().add(b).multiplyScalar(0.5), quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()), len: d.length() };
  }, [from, to]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh position-y={-0.08}>
        <cylinderGeometry args={[0.018, 0.018, len - 0.2, 6]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
      </mesh>
      <mesh position-y={len / 2 - 0.1}>
        <coneGeometry args={[0.07, 0.2, 10]} />
        <meshBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ---------------- synthetic spectrogram image (for illustration only) ---------------- */
const LUT = [
  [0, [10, 13, 20]],
  [0.35, [20, 70, 95]],
  [0.6, [47, 181, 204]],
  [0.8, [245, 200, 75]],
  [1, [255, 250, 235]],
];
export function lut(v) {
  let j = 0;
  while (j < LUT.length - 2 && v > LUT[j + 1][0]) j++;
  const [a, ca] = LUT[j];
  const [b, cb] = LUT[j + 1];
  const k = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return ca.map((c, i) => Math.round(c + (cb[i] - c) * k));
}

/** 64 × 126 grid: a wingbeat fundamental with harmonics (bins ~ 0..63), plus noise. */
export function spectroValues({ f0Bin = 13, present = true, seed = 1, mask = null } = {}) {
  const out = new Float32Array(64 * 126);
  let s = seed * 9301 + 49297;
  const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let t = 0; t < 126; t++) {
    const on = present && t > 18 && t < 112;
    for (let b = 0; b < 64; b++) {
      let v = 0.12 + r() * 0.12;
      if (on)
        for (let k = 1; k <= 4; k++) {
          const c = f0Bin * (1 + (k - 1) * 0.62) + Math.sin(t * 0.15) * 0.4;
          v += Math.exp(-0.5 * ((b - c) / 1.1) ** 2) * (0.85 * Math.pow(0.75, k - 1));
        }
      if (mask?.time && t >= mask.time[0] && t < mask.time[1]) v = 0.05;
      if (mask?.freq && b >= mask.freq[0] && b < mask.freq[1]) v = 0.05;
      out[b * 126 + t] = Math.min(1, v);
    }
  }
  return out;
}

export function spectroTexture(opts = {}) {
  const v = spectroValues(opts);
  const c = document.createElement('canvas');
  c.width = 126;
  c.height = 64;
  const g = c.getContext('2d');
  const img = g.createImageData(126, 64);
  for (let b = 0; b < 64; b++)
    for (let t = 0; t < 126; t++) {
      const [R, G, B] = lut(v[b * 126 + t]);
      const p = ((63 - b) * 126 + t) * 4;
      img.data[p] = R;
      img.data[p + 1] = G;
      img.data[p + 2] = B;
      img.data[p + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Flat spectrogram slab (126 × 64 aspect). */
export function SpectroSlab({ width = 2.6, opts, thickness = 0.04, ...p }) {
  const tex = useMemo(() => spectroTexture(opts), [opts]);
  const h = (width * 64) / 126;
  return (
    <group {...p}>
      <mesh>
        <boxGeometry args={[width, h, thickness]} />
        <meshStandardMaterial color="#0d111a" />
      </mesh>
      <mesh position-z={thickness / 2 + 0.002}>
        <planeGeometry args={[width, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Waveform as a thin ribbon: buzz bursts on a noisy floor. */
export function waveformPoints({ length = 6, n = 600, amp = 0.35, seed = 2, bursts = [[0.25, 0.7]] } = {}) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const pts = [];
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    let y = (r() - 0.5) * 0.06;
    for (const [a, b] of bursts) if (u > a && u < b) y += Math.sin(u * 900) * amp * Math.sin(((u - a) / (b - a)) * Math.PI) * (0.8 + r() * 0.2);
    pts.push([(u - 0.5) * length, y, 0]);
  }
  return pts;
}

export function Waveform({ points, color = C.aqua, ...p }) {
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry().setFromPoints(points.map((q) => new THREE.Vector3(...q)));
    return new THREE.Line(geo, new THREE.LineBasicMaterial({ color, toneMapped: false }));
  }, [points, color]);
  return (
    <group {...p}>
      <primitive object={line} />
    </group>
  );
}
