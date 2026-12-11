import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Block, Tag, Arrow, C } from './kit';

const PHASES = [
  { x: -4.2, title: 'Phase 1', text: 'Collect & prepare audio', color: C.aqua },
  { x: -1.4, title: 'Phase 2', text: 'Train & convert the CNN', color: C.violet },
  { x: 1.4, title: 'Phase 3', text: 'Integrate, run offline', color: C.green },
  { x: 4.2, title: 'Phase 4', text: 'Evaluate at three levels', color: C.buzz },
];
const LEVELS = ['Offline test · held-out recordings', 'On-device · speed & resources', 'Semi-field · released Aedes aegypti'];

export const views = [
  { position: [-2.4, 4.4, 9.5], target: [-2.2, 1.2, 0] },
  { position: [-0.6, 4.4, 9.5], target: [-0.6, 1.2, 0] },
  { position: [1.2, 4.4, 9.5], target: [1.0, 1.2, 0] },
  { position: [6.2, 5.2, 10.5], target: [3.4, 2.0, 0] },
];

function Pillar({ p, i, step }) {
  const g = useRef();
  const active = step === i;
  const done = step > i;
  useFrame((_, dt) => {
    if (!g.current) return;
    const target = active ? 1.9 : done ? 1.3 : 0.7;
    g.current.scale.y = THREE.MathUtils.damp(g.current.scale.y, target, 4, dt);
  });
  return (
    <group position={[p.x, 0, 0]}>
      <group ref={g} scale={[1, 0.7, 1]}>
        <Block size={[1.8, 1, 1.8]} position-y={0.5} color={done || active ? p.color : C.dim} glow={p.color} active={active} />
      </group>
      <Tag position={[0, i === 3 && step === 3 ? 4.3 : 2.6, 0]} title={p.title} text={p.text} active={active} />
    </group>
  );
}

/** Iterative cycle ring: build → test → refine. */
function Cycle() {
  const g = useRef();
  useFrame((_, dt) => g.current && (g.current.rotation.y += dt * 0.6));
  return (
    <group position={[0, 0.02, 3]}>
      <mesh rotation-x={-Math.PI / 2}>
        <ringGeometry args={[0.9, 1.0, 64]} />
        <meshBasicMaterial color={C.buzz} transparent opacity={0.35} toneMapped={false} />
      </mesh>
      <group ref={g}>
        <mesh position={[0.95, 0.08, 0]}>
          <sphereGeometry args={[0.1, 12, 10]} />
          <meshBasicMaterial color={C.buzz} toneMapped={false} />
        </mesh>
      </group>
      <Tag position={[0, 0.5, 0]} title="Iterate: build → test → refine" />
    </group>
  );
}

export default function StageDesign({ step }) {
  return (
    <group>
      {PHASES.map((p, i) => (
        <Pillar key={p.title} p={p} i={i} step={step} />
      ))}
      {PHASES.slice(0, -1).map((p, i) => (
        <Arrow key={i} from={[p.x + 0.95, 0.4, 0]} to={[PHASES[i + 1].x - 0.95, 0.4, 0]} color={C.bone} opacity={0.35} />
      ))}
      <Cycle />
      {step === 3 &&
        LEVELS.map((l, i) => (
          <group key={l} position={[4.2, 2.1 + i * 0.55, 0]}>
            <mesh rotation-x={-Math.PI / 2}>
              <ringGeometry args={[1.05 + i * 0.12, 1.12 + i * 0.12, 64]} />
              <meshBasicMaterial color={[C.aqua, C.violet, C.vector][i]} transparent opacity={0.7} toneMapped={false} />
            </mesh>
            <Tag position={[2.0 + i * 0.1, 0, 0]} title={`Level ${i + 1}`} text={l} />
          </group>
        ))}
    </group>
  );
}
