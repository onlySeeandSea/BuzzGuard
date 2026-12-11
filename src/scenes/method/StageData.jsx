import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Block, Tag, C } from './kit';
import Mosquito from '../../models/Mosquito';
import { Enclosure } from '../../models/Hardware';
import { meshTexture } from '../../three/textures';
import { useDamp } from '../../three/math';

export const views = [
  { position: [-4.2, 3.2, 6.5], target: [-3.6, 1.2, 0] },
  { position: [2.6, 2.6, 5.2], target: [1.4, 0.9, 0] },
  { position: [2.8, 3.2, 6.2], target: [1.2, 0.9, 0] },
  { position: [0, 4.6, 8.6], target: [0, 2.2, 0] },
  { position: [0, 5.6, 10.5], target: [0, 0.6, 1.6] },
];

/** A dataset as a stack of records. */
function Dataset({ position, color, title, text, n = 9, shape = 'disc', active }) {
  return (
    <group position={position}>
      {Array.from({ length: n }, (_, i) =>
        shape === 'disc' ? (
          <mesh key={i} position-y={0.1 + i * 0.12} castShadow>
            <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
            <meshStandardMaterial color={i % 2 ? color : '#1d2533'} emissive={color} emissiveIntensity={active ? 0.2 : 0} roughness={0.5} />
          </mesh>
        ) : (
          <mesh key={i} position={[((i % 3) - 1) * 0.38, 0.17 + Math.floor(i / 3) * 0.36, 0]} castShadow>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
            <meshStandardMaterial color={i % 2 ? color : '#1d2533'} emissive={color} emissiveIntensity={active ? 0.2 : 0} roughness={0.5} />
          </mesh>
        ),
      )}
      <Tag position={[0, 1.6, 0]} title={title} text={text} active={active} />
    </group>
  );
}

/** Mesh cage with mosquitoes; the prototype faces it. */
function Cage({ count, step }) {
  const net = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d6dde6', alphaMap: meshTexture([18, 18]), transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);
  const mos = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mos.current.forEach((m, i) => {
      if (!m) return;
      m.position.set(Math.sin(t * (0.7 + i * 0.13) + i) * 0.38, 0.75 + Math.sin(t * (1.1 + i * 0.2) + i * 2) * 0.28, Math.cos(t * (0.6 + i * 0.1) + i) * 0.38);
      m.rotation.y = t * (0.7 + i * 0.13) + i + Math.PI / 2;
    });
  });
  return (
    <group position={[2.2, 0, 0]}>
      <mesh position-y={0.75} material={net}>
        <boxGeometry args={[1.1, 1.1, 1.1]} />
      </mesh>
      {Array.from({ length: count }, (_, i) => (
        <group key={i} ref={(el) => (mos.current[i] = el)}>
          <Mosquito scale={0.11} detail={false} phase={i} />
        </group>
      ))}
      <Tag position={[0, 1.65, 0]} title={count > 1 ? `Small group · ${count} mosquitoes` : 'Single mosquito'} active={step >= 1 && step <= 2} />
    </group>
  );
}

function Prototype({ step }) {
  const g = useRef();
  const d = useDamp({ x: step === 2 ? -0.4 : 0.6 }, 3);
  useFrame(() => g.current && (g.current.position.x = d.current.x));
  return (
    <group ref={g} position={[0.6, 0.5, 0]}>
      <mesh position-y={-0.25}>
        <cylinderGeometry args={[0.02, 0.02, 0.5, 8]} />
        <meshStandardMaterial color="#5b6371" />
      </mesh>
      <group rotation-y={Math.PI / 2} scale={0.03} position={[0, 0, 0]}>
        <Enclosure opacity={0.35} lining />
      </group>
      <Tag position={[0, 0.65, 0]} title={step === 2 ? 'Different distances' : 'Fixed distance, inlet facing the cage'} />
    </group>
  );
}

function Speaker({ on }) {
  const rings = useRef([]);
  useFrame(({ clock }) =>
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = (clock.elapsedTime * 0.8 + i / 3) % 1;
      r.scale.setScalar(0.1 + k * 0.5);
      r.material.opacity = on ? (1 - k) * 0.4 : 0;
    }),
  );
  return (
    <group position={[3.8, 0, 0.8]} rotation-y={-1.2} visible={on}>
      {/* rings fade out when off */}
      <mesh position-y={0.25}>
        <boxGeometry args={[0.28, 0.5, 0.24]} />
        <meshStandardMaterial color="#1c1f26" />
      </mesh>
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (rings.current[i] = el)} position={[0, 0.28, 0.14]}>
          <ringGeometry args={[0.9, 1, 32]} />
          <meshBasicMaterial color={C.buzz} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
      <Tag position={[0, 0.85, 0]} title="Fan · speech · rain" visible={on} />
    </group>
  );
}

/* ---- labelling: 2-s segments of a session ---- */
const SEG_N = 20;
const TARGET = (i) => (i >= 4 && i <= 9) || (i >= 13 && i <= 16);
const SESSION = (i) => Math.floor(i / 4); // 5 sessions of 4 segments
const SPLIT = (s) => (s <= 2 ? 0 : s === 3 ? 1 : 2); // sessions → train / val / test (illustrative)
const BINS = [
  { x: -2.6, w: 3.2, title: 'Train · 70%', color: C.aqua },
  { x: 0.6, w: 1.4, title: 'Validation · 15%', color: C.violet },
  { x: 2.6, w: 1.4, title: 'Test · 15%', color: C.buzz },
];
const SESSION_COLORS = ['#5fd3e6', '#7fe08f', '#b48cff', '#f5c84b', '#ff9b4a'];

function Segments({ step }) {
  const refs = useRef([]);
  const counts = useMemo(() => {
    const c = [0, 0, 0];
    return Array.from({ length: SEG_N }, (_, i) => c[SPLIT(SESSION(i))]++);
  }, []);
  useFrame((_, dt) => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const split = step >= 4;
      const bin = BINS[SPLIT(SESSION(i))];
      const k = counts[i];
      const cols = bin.w > 2 ? 6 : 2;
      const tx = split ? bin.x - ((cols - 1) * 0.45) / 2 + (k % cols) * 0.45 : (i - SEG_N / 2 + 0.5) * 0.36;
      const ty = split ? 0.25 + Math.floor(k / cols) * 0.3 : 2.4;
      const tz = split ? 2 : 0;
      m.position.x = THREE.MathUtils.damp(m.position.x, tx, 3, dt);
      m.position.y = THREE.MathUtils.damp(m.position.y, ty, 3, dt);
      m.position.z = THREE.MathUtils.damp(m.position.z, tz, 3, dt);
    });
  });
  if (step < 3) return null;
  return (
    <group>
      {Array.from({ length: SEG_N }, (_, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={[(i - SEG_N / 2 + 0.5) * 0.36, 2.4, 0]}>
          <Block size={[0.32, 0.24, 0.12]} color={TARGET(i) ? C.vector : '#3a4558'} radius={0.03} />
          {step >= 4 && (
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[0.32, 0.03, 0.12]} />
              <meshBasicMaterial color={SESSION_COLORS[SESSION(i)]} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      {step === 3 && <Tag position={[0, 3.1, 0]} title="2-s segments · red = target (wingbeat energy above silence, verified by both researchers)" />}
      {step >= 4 &&
        BINS.map((b) => (
          <group key={b.title} position={[b.x, 0, 2]}>
            <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
              <planeGeometry args={[b.w, 1.2]} />
              <meshBasicMaterial color={b.color} transparent opacity={0.12} toneMapped={false} />
            </mesh>
            <Tag position={[0, 1.4, 0]} title={b.title} />
          </group>
        ))}
      {step >= 4 && <Tag position={[0, 2.4, 2]} title="Colour bar = recording session · a session never spans two sets" variant="info" />}
    </group>
  );
}

export default function StageData({ step }) {
  return (
    <group>
      {step < 3 && (
        <group>
        <Dataset position={[-4.6, 0, 0]} color={C.aqua} title="HumBugDB [7]" text="Aedes aegypti & other mosquito species" active={step === 0} />
        <Dataset position={[-2.6, 0, 0]} color={C.violet} shape="cube" title="ESC-50 [14]" text="Flying insects, rain, wind, engines" active={step === 0} />
        <Cage count={step === 2 ? 5 : 1} step={step} />
        <Prototype step={step} />
        <Speaker on={step === 2} />
        </group>
      )}
      <Segments step={step} />
    </group>
  );
}
