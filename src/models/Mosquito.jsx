import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/*
 * Procedural Aedes aegypti: black body with white bands on the abdomen and legs,
 * and the white lyre-shaped marking on the thorax that identifies the species.
 * Body length ≈ 1 unit along +z (head forward). Scale it in the scene.
 */

const M = {
  black: new THREE.MeshStandardMaterial({ color: '#0b0c10', roughness: 0.38, metalness: 0.05 }),
  white: new THREE.MeshStandardMaterial({ color: '#f2f0ea', roughness: 0.5, emissive: '#ffffff', emissiveIntensity: 0.06 }),
  eye: new THREE.MeshStandardMaterial({ color: '#2a2f3a', roughness: 0.2, metalness: 0.4 }),
  wing: new THREE.MeshPhysicalMaterial({
    color: '#dfe8f3',
    roughness: 0.15,
    metalness: 0,
    transmission: 0.2,
    transparent: true,
    opacity: 0.5,
    side: THREE.DoubleSide,
    depthWrite: false,
    iridescence: 0.6,
  }),
  blur: new THREE.MeshBasicMaterial({ color: '#dfe8f3', transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }),
};
export const mosquitoMaterials = M;

const wingShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.05, 0.08, 0.1, 0.42, 0.04, 0.62);
  s.bezierCurveTo(0.0, 0.68, -0.05, 0.62, -0.06, 0.5);
  s.bezierCurveTo(-0.07, 0.3, -0.04, 0.08, 0, 0);
  return new THREE.ShapeGeometry(s, 16);
})();

/** Translucent fan showing the stroke envelope of a fast-beating wing. */
const blurGeo = new THREE.CircleGeometry(0.6, 24, -0.5, 1.5);

const legSegGeo = new THREE.CylinderGeometry(0.0065, 0.0065, 1, 5);
const bandGeo = new THREE.CylinderGeometry(0.009, 0.009, 1, 5);

/** One banded leg segment from a to b (white rings near the joints, like Aedes legs). */
function Seg({ a, b, bands = 2 }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const dir = vb.clone().sub(va);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { pos: va.clone().add(vb).multiplyScalar(0.5), quat: q, len: dir.length() };
  }, [a, b]);
  return (
    <group position={pos} quaternion={quat}>
      <mesh geometry={legSegGeo} material={M.black} scale={[1, len, 1]} />
      {Array.from({ length: bands }, (_, i) => (
        <mesh key={i} geometry={bandGeo} material={M.white} position-y={len * (-0.5 + (i + 0.5) / bands) * 0.9} scale={[1, len * 0.12, 1]} />
      ))}
    </group>
  );
}

/* Flight pose: front and middle legs trail down, hind legs sweep back with tips raised (typical of Aedes). */
const LEG_PATHS = [
  (s, z) => [[s * 0.04, -0.08, z], [s * 0.12, -0.16, z + 0.1], [s * 0.18, -0.42, z + 0.16], [s * 0.2, -0.6, z + 0.1]],
  (s, z) => [[s * 0.05, -0.09, z], [s * 0.16, -0.17, z - 0.02], [s * 0.24, -0.44, z - 0.12], [s * 0.26, -0.62, z - 0.24]],
  (s, z) => [[s * 0.05, -0.08, z], [s * 0.15, -0.16, z - 0.12], [s * 0.21, -0.32, z - 0.52], [s * 0.22, -0.16, z - 0.86]],
];
const HIPS = [0.27, 0.21, 0.15];

function Legs({ detail }) {
  const legs = useMemo(() => {
    const out = [];
    for (const side of [-1, 1]) LEG_PATHS.forEach((f, i) => out.push(f(side, HIPS[i])));
    return out;
  }, []);
  return legs.map((pts, i) => (
    <group key={i}>
      <Seg a={pts[0]} b={pts[1]} bands={0} />
      <Seg a={pts[1]} b={pts[2]} bands={detail ? 1 : 0} />
      <Seg a={pts[2]} b={pts[3]} bands={detail ? 3 : 0} />
    </group>
  ));
}

const sphere = new THREE.SphereGeometry(1, 20, 14);
const ring = new THREE.TorusGeometry(1, 0.07, 6, 20);
const lyre = new THREE.TorusGeometry(0.075, 0.009, 6, 18, Math.PI * 0.9);
const thin = new THREE.CylinderGeometry(0.006, 0.004, 1, 5);

/**
 * @param flap   wingbeat speed multiplier (0 = still), visual only
 * @param detail leg bands and lyre marking
 * @param phase  random offset so a swarm does not flap in sync
 */
export default function Mosquito({ flap = 1, detail = true, phase = 0, ...props }) {
  const wl = useRef();
  const wr = useRef();
  const blurMat = useMemo(() => M.blur.clone(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime + phase;
    // the true wingbeat (~hundreds of Hz) cannot be drawn; show a fast flutter plus a stroke blur
    const a = Math.sin(t * 46 * flap) * 0.75 * Math.min(1, flap);
    if (wl.current) wl.current.rotation.z = 0.25 + a;
    if (wr.current) wr.current.rotation.z = -0.25 - a;
    blurMat.opacity = Math.min(1, flap) * 0.13;
  });
  return (
    <group {...props}>
      {/* head, eyes, proboscis, palps, antennae */}
      <mesh geometry={sphere} material={M.black} position={[0, 0.02, 0.42]} scale={[0.075, 0.075, 0.07]} />
      <mesh geometry={sphere} material={M.eye} position={[0.045, 0.03, 0.44]} scale={0.04} />
      <mesh geometry={sphere} material={M.eye} position={[-0.045, 0.03, 0.44]} scale={0.04} />
      <mesh geometry={thin} material={M.black} position={[0, -0.06, 0.6]} rotation-x={Math.PI / 2 + 0.45} scale={[1, 0.34, 1]} />
      <mesh geometry={thin} material={M.white} position={[0, -0.135, 0.742]} rotation-x={Math.PI / 2 + 0.45} scale={[1.2, 0.05, 1.2]} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh geometry={thin} material={M.black} position={[s * 0.035, -0.01, 0.54]} rotation={[Math.PI / 2 + 0.3, 0, s * 0.15]} scale={[1, 0.2, 1]} />
          <mesh geometry={thin} material={M.white} position={[s * 0.05, -0.04, 0.62]} rotation={[Math.PI / 2 + 0.3, 0, s * 0.15]} scale={[1.4, 0.03, 1.4]} />
          <mesh geometry={thin} material={M.black} position={[s * 0.06, 0.08, 0.55]} rotation={[Math.PI / 2 - 0.6, 0, s * 0.5]} scale={[0.8, 0.26, 0.8]} />
        </group>
      ))}

      {/* thorax with the lyre marking */}
      <mesh geometry={sphere} material={M.black} position={[0, 0.02, 0.22]} scale={[0.11, 0.115, 0.16]} castShadow />
      {detail && (
        <group position={[0, 0.13, 0.22]} rotation-x={-Math.PI / 2}>
          <mesh geometry={lyre} material={M.white} position={[0.025, 0, 0]} rotation-z={Math.PI * 0.55} />
          <mesh geometry={lyre} material={M.white} position={[-0.025, 0, 0]} rotation-z={Math.PI * 0.55 + Math.PI * 0.9} scale={[-1, 1, 1]} />
          <mesh geometry={thin} material={M.white} position={[0.008, 0, 0]} rotation-x={Math.PI / 2} scale={[1, 0.11, 1]} />
          <mesh geometry={thin} material={M.white} position={[-0.008, 0, 0]} rotation-x={Math.PI / 2} scale={[1, 0.11, 1]} />
        </group>
      )}

      {/* banded abdomen */}
      {Array.from({ length: 7 }, (_, i) => {
        const z = 0.04 - i * 0.075;
        const r = 0.072 - i * 0.006;
        return (
          <group key={i} position={[0, 0.01 - i * 0.008, z]}>
            <mesh geometry={sphere} material={M.black} scale={[r, r * 0.92, 0.05]} castShadow />
            <mesh geometry={ring} material={M.white} position-z={-0.03} scale={[r * 0.97, r * 0.9, 0.35]} />
          </group>
        );
      })}

      {/* wings hinge at the thorax */}
      <group position={[0.06, 0.1, 0.22]} ref={wl}>
        <mesh geometry={wingShape} material={M.wing} rotation={[-Math.PI / 2 + 0.05, 0, -Math.PI / 2 + 0.35]} />
      </group>
      <group position={[-0.06, 0.1, 0.22]} ref={wr}>
        <mesh geometry={wingShape} material={M.wing} rotation={[-Math.PI / 2 + 0.05, 0, Math.PI / 2 - 0.35]} scale={[-1, 1, 1]} />
      </group>
      <mesh geometry={blurGeo} material={blurMat} position={[0.06, 0.1, 0.2]} />
      <mesh geometry={blurGeo} material={blurMat} position={[-0.06, 0.1, 0.2]} rotation-y={Math.PI} />

      <Legs detail={detail} />
    </group>
  );
}
