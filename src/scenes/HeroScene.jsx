import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Enclosure, RaspberryPi, Inmp441, PowerBank, ENC } from '../models/Hardware';
import Mosquito from '../models/Mosquito';
import { DomLabel, labelHTML } from './DomLabel';

const S = 0.12; // cm → scene units
const INLET = new THREE.Vector3(ENC.inlet[0] * S, ENC.inlet[1] * S, (ENC.d / 2 + 0.3) * S);

/** Expanding sound rings that travel from the mosquito to the inlet. */
function SoundRings({ source }) {
  const rings = useRef([]);
  const mats = useMemo(() => Array.from({ length: 6 }, () => new THREE.MeshBasicMaterial({ color: '#5fd3e6', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    rings.current.forEach((m, i) => {
      if (!m) return;
      const k = (t * 0.55 + i / 6) % 1;
      tmp.lerpVectors(source.current, INLET, k * 0.85);
      m.position.copy(tmp);
      m.lookAt(INLET);
      m.scale.setScalar(0.08 + k * 0.5);
      mats[i].opacity = Math.sin(k * Math.PI) * 0.38;
    });
  });
  return mats.map((mat, i) => (
    <mesh key={i} ref={(el) => (rings.current[i] = el)} material={mat}>
      <ringGeometry args={[0.92, 1, 48]} />
    </mesh>
  ));
}

export default function HeroScene() {
  const mos = useRef();
  const pos = useRef(new THREE.Vector3());
  const led = useRef();
  const label = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // figure-eight patrol in front of the inlet
    const x = INLET.x + Math.sin(t * 0.45) * 1.15;
    const y = INLET.y + 0.15 + Math.sin(t * 0.9) * 0.28;
    const z = INLET.z + 1.25 + Math.sin(t * 0.45 * 2) * 0.45;
    pos.current.set(x, y, z);
    if (mos.current) {
      mos.current.position.copy(pos.current);
      const dx = Math.cos(t * 0.45) * 1.15 * 0.45;
      const dz = Math.cos(t * 0.9) * 0.45 * 0.9;
      mos.current.rotation.y = Math.atan2(dx, dz);
      mos.current.rotation.z = Math.sin(t * 0.9) * 0.15;
    }
    const near = pos.current.distanceTo(INLET) < 1.35;
    if (led.current) led.current.material.color.set(near ? '#ff6b7a' : '#3a2025');
    if (label.current) label.current.style.opacity = near ? '1' : '0';
  });
  return (
    <group>
      <group scale={S}>
        <Enclosure opacity={0.24} />
        <group position={[-0.5, 1.25, -1.6]}>
          <PowerBank />
        </group>
        <group position={[-3.2, 3.0, -1.5]}>
          <RaspberryPi />
        </group>
        <group position={[3, 4.2, 5.35]}>
          <Inmp441 />
        </group>
        {/* status LED on the front panel */}
        <mesh ref={led} position={[-7, 6.8, ENC.d / 2 + 0.1]}>
          <sphereGeometry args={[0.35, 16, 12]} />
          <meshBasicMaterial color="#3a2025" toneMapped={false} />
        </mesh>
      </group>
      <group ref={mos}>
        <Mosquito scale={0.4} />
      </group>
      <SoundRings source={pos} />
      <DomLabel
        position={[INLET.x - 0.1, INLET.y + 0.75, INLET.z]}
        html={labelHTML({ title: 'Aedes aegypti detected', text: 'wingbeat window above threshold', variant: 'warn' })}
        onFrame={(el) => (label.current = el)}
      />
    </group>
  );
}
