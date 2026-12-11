import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Block, Tag, Polyline, C } from './kit';
import Mosquito from '../../models/Mosquito';
import { meshTexture } from '../../three/textures';

export const views = [
  { position: [-4.4, 3.2, 5.0], target: [-4.4, 0.8, 0] },
  { position: [-0.6, 3.0, 5.2], target: [-0.6, 0.9, 0] },
  { position: [2.8, 2.4, 4.6], target: [2.8, 1.0, 0] },
  { position: [7.4, 3.4, 5.8], target: [6.6, 0.8, 0] },
  { position: [7.4, 3.0, 5.4], target: [6.6, 1.4, 0] },
];

/* Level 1: confusion matrix (structure only — no results yet) */
function Confusion({ active }) {
  const cells = [
    ['TP', 'Aedes → Aedes', C.green, -0.6, -0.6],
    ['FN', 'Aedes → non-target', C.vector, 0.6, -0.6],
    ['FP', 'non-target → Aedes', C.vector, -0.6, 0.6],
    ['TN', 'non-target → non-target', C.green, 0.6, 0.6],
  ];
  return (
    <group position={[-4.4, 0, 0]}>
      {cells.map(([k, t, c, x, z]) => (
        <group key={k} position={[x, 0, z]}>
          <Block size={[1.1, 0.25, 1.1]} position-y={0.125} color={c} active={active} glow={c} opacity={0.9} />
          <Tag position={[0, 0.6, 0]} title={k} text={t} active={active} visible={active} />
        </group>
      ))}
      <Tag position={[0, 1.55, -1.3]} title="Accuracy · precision · recall · specificity · F1 · ROC/AUC · Wilson 95% CI" variant="info" visible={active} />
    </group>
  );
}

/* Cross-validation folds + McNemar comparison */
function Folds({ active }) {
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const k = Math.floor(clock.elapsedTime / 1.2) % 5;
    refs.current.forEach((m, i) => m && m.material.color.set(i === k ? C.buzz : '#3a4558'));
  });
  return (
    <group position={[-0.6, 0, 0]}>
      {Array.from({ length: 5 }, (_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[(i - 2) * 0.46, 0.5, -0.6]}>
          <boxGeometry args={[0.4, 0.8, 0.4]} />
          <meshStandardMaterial color="#3a4558" />
        </mesh>
      ))}
      <Tag position={[0, 1.35, -0.6]} title="5-fold CV, grouped by session" active={active} visible={active} />
      <group position={[0, 0, 0.9]}>
        <Block size={[0.6, 1.1, 0.6]} position={[-0.5, 0.55, 0]} color={C.aqua} active={active} />
        <Block size={[0.6, 0.7, 0.6]} position={[0.5, 0.35, 0]} color={C.dim} />
        <Tag position={[-0.5, 1.45, 0]} title="CNN" visible={active} />
        <Tag position={[0.5, 1.05, 0]} title="band-energy baseline" visible={active} />
        <Tag position={[0, -0.15, 0.4]} title="McNemar’s test, α = 0.05 (also original vs TFLite)" visible={active} />
      </group>
    </group>
  );
}

/* On-device: per-window processing time must stay under the 1-s hop */
function Timing({ active }) {
  return (
    <group position={[2.8, 0, 0]}>
      <mesh position={[0, 1.6, 0]}>
        <boxGeometry args={[2.4, 0.02, 0.02]} />
        <meshBasicMaterial color={C.vector} toneMapped={false} />
      </mesh>
      <Tag position={[0, 1.85, 0]} title="1-s hop = real-time limit" variant="warn" visible={active} />
      {['mean', 'SD', '95th pct'].map((k, i) => (
        <group key={k} position={[(i - 1) * 0.7, 0, 0]}>
          <Block size={[0.4, 0.4 + i * 0.25, 0.4]} position-y={(0.4 + i * 0.25) / 2} color={C.aqua} active={active} opacity={0.8} />
          <Tag position={[0, -0.2, 0.3]} title={k} visible={active} />
        </group>
      ))}
      <Tag position={[0, 2.35, 0]} title="≥ 1,000 windows timed · CPU · memory · model size · power · battery runtime" active={active} visible={active} />
    </group>
  );
}

/* Semi-field trial: screened enclosure, container, device, released mosquitoes, video camera */
function SemiField({ step }) {
  const net = useMemo(() => new THREE.MeshStandardMaterial({ color: '#d6dde6', alphaMap: meshTexture([24, 12]), transparent: true, side: THREE.DoubleSide, depthWrite: false }), []);
  const mos = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    mos.current.forEach((m, i) => {
      if (!m) return;
      m.position.set(0.4 + Math.sin(t * (0.5 + i * 0.1) + i) * 0.9, 0.7 + Math.sin(t * (1 + i * 0.2)) * 0.25, Math.cos(t * (0.4 + i * 0.12) + i) * 0.7);
      m.rotation.y = t * (0.5 + i * 0.1) + i;
    });
  });
  return (
    <group position={[6.6, 0, 0]}>
      <mesh position-y={0.9} material={net}>
        <boxGeometry args={[3.2, 1.8, 2.4]} />
      </mesh>
      <mesh position={[0.6, 0.22, -0.3]}>
        <cylinderGeometry args={[0.24, 0.2, 0.44, 24]} />
        <meshStandardMaterial color="#2c5d8a" />
      </mesh>
      <Block size={[0.32, 0.22, 0.24]} position={[-0.9, 0.6, 0.3]} color="#bcd3db" opacity={0.6} />
      <mesh position={[-0.9, 0.25, 0.3]}>
        <cylinderGeometry args={[0.015, 0.015, 0.5, 6]} />
        <meshStandardMaterial color="#5b6371" />
      </mesh>
      <group position={[1.4, 1.6, 1.1]} rotation-y={-2.4}>
        <Block size={[0.2, 0.14, 0.3]} color="#1c1f26" />
        <mesh position-z={0.17} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[0.05, 0.05, 0.06, 16]} />
          <meshStandardMaterial color="#0d0f13" />
        </mesh>
      </group>
      {Array.from({ length: 5 }, (_, i) => (
        <group key={i} ref={(el) => (mos.current[i] = el)}>
          <Mosquito scale={0.08} detail={false} phase={i} />
        </group>
      ))}
      <Tag position={[-0.9, 1.05, 0.3]} title="BuzzGuard (saves raw audio during validation)" />
      <Tag position={[1.4, 2.0, 1.1]} title="Video camera" />
      <Tag position={[0.6, 0.75, -0.3]} title="Water-holding container" />
      <Tag position={[0, 2.25, 0]} title="≈ 1-h trials · known numbers released · control trials with none · correct if within 2 s of a reference mark" active />
    </group>
  );
}

/* Activity index: does detections/h rise with the number released? (hypothesis, not data) */
function ActivityIndex({ step }) {
  const W = 2.8;
  const H = 1.8;
  return (
    <group position={[6.6, 0.4, 0]}>
      <mesh position={[0, H / 2, -0.03]}>
        <planeGeometry args={[W + 0.4, H + 0.4]} />
        <meshBasicMaterial color="#0d111a" transparent opacity={0.85} />
      </mesh>
      <Polyline points={[[-W / 2, 0, 0], [W / 2, 0, 0]]} color={C.bone} opacity={0.4} width={0.008} />
      <Polyline points={[[-W / 2, 0, 0], [-W / 2, H, 0]]} color={C.bone} opacity={0.4} width={0.008} />
      <Polyline points={[[-W / 2 + 0.2, 0.25, 0], [W / 2 - 0.2, H - 0.2, 0]]} color={C.buzz} opacity={0.5} width={0.012} />
      <Tag position={[0, -0.3, 0]} title="released mosquitoes →" />
      <Tag position={[-W / 2 - 0.2, H + 0.25, 0]} title="detections / hour ↑" />
      <Tag position={[0.3, H + 0.55, 0]} title="Spearman rank correlation tests the trend → logs as an activity index" active />
    </group>
  );
}

export default function StageEval({ step }) {
  return (
    <group>
      <Confusion active={step === 0} />
      <Folds active={step === 1} />
      <Timing active={step === 2} />
      {step === 3 && <SemiField step={step} />}
      {step === 4 && <ActivityIndex step={step} />}
    </group>
  );
}
