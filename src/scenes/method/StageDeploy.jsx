import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Block, Tag, C } from './kit';
import { RaspberryPi, Inmp441, MicroSd } from '../../models/Hardware';

const NODES = [
  { title: 'Capture audio', a: 0 },
  { title: 'Build 2-s window', a: 1 },
  { title: 'TFLite score', a: 2 },
  { title: 'Threshold + 2-of-3', a: 3 },
  { title: 'Merge → CSV line', a: 4 },
];
const R = 2.3;
const pos = (a) => [Math.cos((a / NODES.length) * Math.PI * 2 - Math.PI / 2) * R, 0.35, Math.sin((a / NODES.length) * Math.PI * 2 - Math.PI / 2) * R];
const STEP_NODE = [2, 3, 4, 4, 0];

export const views = [
  { position: [3.2, 3.6, 4.6], target: [0.4, 0.4, 0.4] },
  { position: [3.2, 3.6, 4.6], target: [0.4, 0.4, 0.4] },
  { position: [-1.2, 3.4, 5.6], target: [-1.4, 0.6, 0.8] },
  { position: [5.6, 2.4, 3.6], target: [3.6, 0.6, 0.6] },
  { position: [0, 6.4, 5.4], target: [0, 0.3, 0] },
];

function Token({ step }) {
  const g = useRef();
  useFrame(({ clock }) => {
    if (!g.current) return;
    const u = (clock.elapsedTime * 0.35) % 1;
    const a = u * Math.PI * 2 - Math.PI / 2;
    g.current.position.set(Math.cos(a) * R, 0.55, Math.sin(a) * R);
    g.current.scale.setScalar(step === 4 ? 1.3 : 1);
  });
  return (
    <mesh ref={g}>
      <sphereGeometry args={[0.1, 16, 12]} />
      <meshBasicMaterial color={C.aqua} toneMapped={false} />
    </mesh>
  );
}

/** CSV lines appearing above the microSD. */
function CsvLines({ show }) {
  const lines = ['event_id,timestamp,duration_s,peak_conf,mean_conf,model_version', '1,2026-…T09:14:07+08:00,…', '2,2026-…T09:31:52+08:00,…', '# status,…,running'];
  return show ? lines.map((l, i) => <Tag key={l} position={[-1.4, 1.2 + i * 0.32, 1.2]} title={l} variant={i === 0 ? 'info' : 'tag'} />) : null;
}

export default function StageDeploy({ step }) {
  const ring = useMemo(() => new THREE.RingGeometry(R - 0.03, R + 0.03, 96), []);
  const hi = STEP_NODE[step];
  return (
    <group>
      <mesh geometry={ring} rotation-x={-Math.PI / 2} position-y={0.3}>
        <meshBasicMaterial color={C.bone} transparent opacity={0.25} toneMapped={false} />
      </mesh>
      {NODES.map((n, i) => {
        const p = pos(n.a);
        return (
          <group key={n.title} position={p}>
            <Block size={[0.7, 0.35, 0.7]} color={i === 4 ? C.vector : C.ink} active={hi === i || (step === 2 && i === 4)} glow={i === 4 ? C.vector : C.buzz} />
            <Tag position={[0, 0.55, 0]} title={n.title} active={hi === i} />
          </group>
        );
      })}
      <Token step={step} />
      {/* the device at the centre */}
      <group position={[0, 0.25, 0]} scale={0.18}>
        <RaspberryPi />
      </group>
      <group position={[0.9, 0.55, 0.3]} scale={0.18}>
        <Inmp441 />
      </group>
      <group position={[-1.4, 0.36, 1.2]} scale={0.4}>
        <MicroSd />
      </group>
      <CsvLines show={step >= 2} />
      {step === 1 && <Tag position={[0, 2.2, 0]} title="≥ 2 of the last 3 windows positive → event · short noises cannot trigger it alone" variant="warn" />}
      {step === 4 && <Tag position={[0, 1.6, -1.6]} title="Starts at power-on · restarts after a fault · status line at fixed intervals" variant="info" />}
    </group>
  );
}
