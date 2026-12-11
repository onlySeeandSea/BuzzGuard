import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Enclosure, RaspberryPi, Inmp441, PowerBank, ENC } from '../../models/Hardware';
import Mosquito from '../../models/Mosquito';
import { DomLabel, labelHTML } from '../DomLabel';
import { useSceneView } from '../CameraRig';
import { meshTexture } from '../../three/textures';
import { WORLD, DEVICE_SCALE, DEVICE_ROT, AUDIBLE_RANGE } from './sim';

export const DETECT_VIEWS = {
  overview: { position: [2.3, 2.05, 3.7], target: [0.1, 0.45, 0.05] },
  device: { position: [0.15, 1.0, 1.25], target: [-0.6, 0.66, 0.4] },
  top: { position: [0.2, 7.5, 0.6], target: [0, 0, 0] },
};

/* ------------------------------------------------------------------ screened enclosure */
function ScreenTent() {
  const [w, h, d] = WORLD.enclosure;
  const net = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#cfd8e3', alphaMap: meshTexture([60, 30]), transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, roughness: 0.9 }),
    [],
  );
  const frame = useMemo(() => new THREE.MeshStandardMaterial({ color: '#8d96a5', metalness: 0.7, roughness: 0.4 }), []);
  const posts = [
    [-w / 2, -d / 2],
    [w / 2, -d / 2],
    [-w / 2, d / 2],
    [w / 2, d / 2],
  ];
  return (
    <group>
      {posts.map(([x, z], i) => (
        <mesh key={i} position={[x, h / 2, z]} material={frame} castShadow>
          <cylinderGeometry args={[0.025, 0.025, h, 8]} />
        </mesh>
      ))}
      {[
        [[0, h, -d / 2], [w, 0.04, 0.04]],
        [[0, h, d / 2], [w, 0.04, 0.04]],
        [[-w / 2, h, 0], [0.04, 0.04, d]],
        [[w / 2, h, 0], [0.04, 0.04, d]],
      ].map(([p, s], i) => (
        <mesh key={i} position={p} material={frame}>
          <boxGeometry args={s} />
        </mesh>
      ))}
      {/* mesh walls: back, left, right, roof (front left open toward the camera) */}
      <mesh position={[0, h / 2, -d / 2]} material={net}>
        <planeGeometry args={[w, h]} />
      </mesh>
      <mesh position={[-w / 2, h / 2, 0]} rotation-y={Math.PI / 2} material={net}>
        <planeGeometry args={[d, h]} />
      </mesh>
      <mesh position={[w / 2, h / 2, 0]} rotation-y={-Math.PI / 2} material={net}>
        <planeGeometry args={[d, h]} />
      </mesh>
      <mesh position={[0, h, 0]} rotation-x={Math.PI / 2} material={net}>
        <planeGeometry args={[w, d]} />
      </mesh>
      {/* soil patch */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.003} receiveShadow>
        <planeGeometry args={[w, d]} />
        <meshStandardMaterial color="#2f2a22" roughness={1} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ water-holding container */
function Container() {
  const [x, , z] = WORLD.container;
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.25} castShadow receiveShadow>
        <cylinderGeometry args={[0.3, 0.26, 0.5, 32, 1, true]} />
        <meshStandardMaterial color="#2c5d8a" roughness={0.55} side={THREE.DoubleSide} />
      </mesh>
      <mesh position-y={0.5}>
        <torusGeometry args={[0.3, 0.018, 8, 40]} />
        <meshStandardMaterial color="#244d73" roughness={0.5} />
      </mesh>
      <mesh position-y={0.42} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.29, 32]} />
        <meshPhysicalMaterial color="#3d6b70" roughness={0.05} metalness={0.1} transparent opacity={0.85} />
      </mesh>
      {/* an old tyre beside it — another typical breeding site */}
      <mesh position={[0.55, 0.09, 0.35]} rotation-x={Math.PI / 2} castShadow>
        <torusGeometry args={[0.22, 0.09, 12, 32]} />
        <meshStandardMaterial color="#1a1b1e" roughness={0.9} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ BuzzGuard on its stand */
function Device({ simRef, showRange }) {
  const led = useRef();
  const range = useRef();
  useFrame(({ clock }) => {
    const S = simRef.current;
    const on = !!S.eventOpen;
    if (led.current) led.current.material.color.set(on ? (Math.sin(clock.elapsedTime * 10) > 0 ? '#ff6b7a' : '#7a2630') : '#2a3b2e');
    if (range.current) {
      const m = range.current.material;
      const target = (showRange ? 0.014 : 0) + (S.level > 0.15 && showRange ? 0.04 : 0);
      m.opacity += (target - m.opacity) * 0.1;
      range.current.visible = m.opacity > 0.005;
    }
  });
  const [dx, dy, dz] = WORLD.device;
  return (
    <group>
      <group position={[dx, 0, dz]}>
        <mesh position-y={dy / 2} castShadow>
          <cylinderGeometry args={[0.015, 0.015, dy, 8]} />
          <meshStandardMaterial color="#5b6371" metalness={0.6} roughness={0.4} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[Math.sin((i * Math.PI * 2) / 3) * 0.12, 0.06, Math.cos((i * Math.PI * 2) / 3) * 0.12]} rotation={[Math.cos((i * Math.PI * 2) / 3) * 0.7, 0, -Math.sin((i * Math.PI * 2) / 3) * 0.7]}>
            <cylinderGeometry args={[0.01, 0.01, 0.18, 6]} />
            <meshStandardMaterial color="#5b6371" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
      </group>
      <group position={WORLD.device} rotation-y={DEVICE_ROT} scale={DEVICE_SCALE}>
        <Enclosure opacity={0.3} />
        <group position={[-0.5, 1.25, -1.6]}>
          <PowerBank />
        </group>
        <group position={[-3.2, 3.0, -1.5]}>
          <RaspberryPi />
        </group>
        <group position={[3, 4.2, 5.35]}>
          <Inmp441 />
        </group>
        <mesh ref={led} position={[-7, 6.8, ENC.d / 2 + 0.15]}>
          <sphereGeometry args={[0.45, 16, 12]} />
          <meshBasicMaterial color="#2a3b2e" toneMapped={false} />
        </mesh>
      </group>
      <mesh ref={range} position={WORLD.inlet}>
        <sphereGeometry args={[AUDIBLE_RANGE, 40, 24]} />
        <meshBasicMaterial color="#5fd3e6" transparent opacity={0} depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ insects */
function Insect({ simRef, list, index, kind }) {
  const g = useRef();
  const prev = useRef(new THREE.Vector3());
  const look = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const m = simRef.current[list][index];
    if (!g.current || !m) return;
    g.current.position.set(m.pos[0], m.pos[1], m.pos[2]);
    look.set(m.pos[0], m.pos[1], m.pos[2]).sub(prev.current);
    if (look.lengthSq() > 1e-8) {
      const yaw = Math.atan2(look.x, look.z);
      g.current.rotation.y += (((yaw - g.current.rotation.y + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.15;
    }
    prev.current.set(m.pos[0], m.pos[1], m.pos[2]);
  });
  if (kind === 'other')
    return (
      <group ref={g}>
        {/* a generic fly: stout grey body, clear wings (drawn enlarged) */}
        <mesh scale={[0.022, 0.02, 0.034]}>
          <sphereGeometry args={[1, 16, 12]} />
          <meshStandardMaterial color="#4a4e57" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.005, 0.03]} scale={0.016}>
          <sphereGeometry args={[1, 12, 10]} />
          <meshStandardMaterial color="#7a2e2a" roughness={0.4} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.025, 0.02, -0.005]} rotation={[-Math.PI / 2, 0, s * 0.4]}>
            <circleGeometry args={[0.025, 12]} />
            <meshBasicMaterial color="#e5eef7" transparent opacity={0.35} side={THREE.DoubleSide} depthWrite={false} />
          </mesh>
        ))}
      </group>
    );
  return (
    <group ref={g}>
      <Mosquito scale={0.07} detail={false} phase={index * 1.7} />
    </group>
  );
}

/** Sound rings from audible mosquitoes to the inlet. */
function Waves({ simRef }) {
  const N = 8;
  const refs = useRef([]);
  const mats = useMemo(() => Array.from({ length: N }, () => new THREE.MeshBasicMaterial({ color: '#5fd3e6', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, toneMapped: false })), []);
  const inlet = useMemo(() => new THREE.Vector3(...WORLD.inlet), []);
  const src = useMemo(() => new THREE.Vector3(), []);
  useFrame(({ clock }) => {
    const S = simRef.current;
    let best = null;
    for (const m of S.aedes) if (!best || m.amp > best.amp) best = m;
    const a = best ? best.amp : 0;
    if (best) src.set(...best.pos);
    refs.current.forEach((r, i) => {
      if (!r) return;
      const k = (clock.elapsedTime * 0.9 + i / N) % 1;
      r.position.lerpVectors(src, inlet, k);
      r.lookAt(inlet);
      r.scale.setScalar(0.02 + k * 0.12);
      mats[i].opacity = a > 0.15 ? Math.sin(k * Math.PI) * 0.5 * Math.min(1, a * 2) : 0;
    });
  });
  return mats.map((m, i) => (
    <mesh key={i} ref={(el) => (refs.current[i] = el)} material={m}>
      <ringGeometry args={[0.85, 1, 40]} />
    </mesh>
  ));
}

/* ------------------------------------------------------------------ noise sources */
function Fan({ on }) {
  const blades = useRef();
  useFrame((_, dt) => {
    if (blades.current) blades.current.rotation.z += dt * (on ? 28 : 0);
  });
  return (
    <group position={[-2.55, 0, -2.0]} rotation-y={0.7}>
      <mesh position-y={0.45}>
        <cylinderGeometry args={[0.02, 0.02, 0.9, 8]} />
        <meshStandardMaterial color="#c9ced6" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position-y={0.02}>
        <cylinderGeometry args={[0.18, 0.2, 0.04, 24]} />
        <meshStandardMaterial color="#e3e6ea" roughness={0.5} />
      </mesh>
      <group position={[0, 0.98, 0]}>
        <mesh>
          <torusGeometry args={[0.24, 0.012, 8, 40]} />
          <meshStandardMaterial color="#e3e6ea" metalness={0.4} roughness={0.4} />
        </mesh>
        <group ref={blades}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} rotation-z={(i * Math.PI * 2) / 3} position-z={0.01}>
              <boxGeometry args={[0.07, 0.42, 0.005]} />
              <meshStandardMaterial color="#5fd3e6" transparent opacity={on ? 0.45 : 0.9} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
}

function Speaker({ on }) {
  const rings = useRef([]);
  useFrame(({ clock }) => {
    rings.current.forEach((r, i) => {
      if (!r) return;
      const k = (clock.elapsedTime * 0.8 + i / 3) % 1;
      r.scale.setScalar(0.1 + k * 0.6);
      r.material.opacity = on ? (1 - k) * 0.35 : 0;
    });
  });
  return (
    <group position={[-2.3, 0, 1.5]} rotation-y={1.9}>
      <mesh position-y={0.25} castShadow>
        <boxGeometry args={[0.28, 0.5, 0.24]} />
        <meshStandardMaterial color="#1c1f26" roughness={0.6} />
      </mesh>
      {[0.34, 0.14].map((y, i) => (
        <mesh key={i} position={[0, y, 0.121]}>
          <circleGeometry args={[i ? 0.09 : 0.05, 24]} />
          <meshStandardMaterial color="#3a3f4a" roughness={0.4} metalness={0.3} />
        </mesh>
      ))}
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (rings.current[i] = el)} position={[0, 0.28, 0.14]}>
          <ringGeometry args={[0.9, 1, 32]} />
          <meshBasicMaterial color="#f5c84b" transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Rain or wind streaks (instanced). */
function Streaks({ mode }) {
  const N = 700;
  const mesh = useRef();
  const data = useMemo(() => Array.from({ length: N }, () => [Math.random() * 9 - 4.5, Math.random() * 4, Math.random() * 8 - 4, 0.6 + Math.random() * 0.6]), []);
  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const qWind = useMemo(() => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), Math.PI / 2), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    if (!mesh.current) return;
    mesh.current.visible = !!mode;
    if (!mode) return;
    const d = Math.min(dt, 0.05);
    data.forEach((v, i) => {
      if (mode === 'rain') {
        v[1] -= d * 7 * v[3];
        if (v[1] < 0) v[1] += 4;
        p.set(v[0], v[1], v[2]);
        s.set(1, 1, 1);
        m4.compose(p, q.identity(), s);
      } else {
        v[0] += d * 3.5 * v[3];
        if (v[0] > 4.5) v[0] -= 9;
        p.set(v[0], v[1] * 0.6 + 0.1, v[2]);
        s.set(1, 1.6, 1);
        m4.compose(p, qWind, s);
      }
      mesh.current.setMatrixAt(i, m4);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[null, null, N]} frustumCulled={false}>
      <boxGeometry args={[0.006, 0.18, 0.006]} />
      <meshBasicMaterial color={mode === 'wind' ? '#d9d4c6' : '#9fd6ee'} transparent opacity={mode === 'wind' ? 0.25 : 0.45} toneMapped={false} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ labels */
function EventLabel({ simRef }) {
  const el = useRef(null);
  const last = useRef('');
  useFrame(() => {
    const S = simRef.current;
    if (!el.current) return;
    const ev = S.eventOpen;
    el.current.style.opacity = ev ? '1' : '0';
    if (ev) {
      const peak = ev.peak.toFixed(2);
      const key = `${ev.id}-${peak}`;
      if (key !== last.current) {
        last.current = key;
        const t = el.current.querySelector('[data-title]');
        const x = el.current.querySelector('[data-text]');
        if (t) t.textContent = `Event #${ev.id} · Aedes aegypti`;
        if (x) x.textContent = `peak confidence ${peak} · logging to microSD`;
      }
    }
  });
  const [x, y, z] = WORLD.device;
  return <DomLabel position={[x, y + 0.45, z]} html={labelHTML({ title: 'Event', text: ' ', variant: 'warn' })} onFrame={(e) => (el.current = e)} />;
}

function SimDriver({ simRef }) {
  useFrame((_, dt) => simRef.current.step(dt));
  return null;
}

export default function DetectScene({ simRef, released, otherInsects, noise, showRange, view }) {
  useSceneView(view);
  return (
    <group>
      <SimDriver simRef={simRef} />
      <ScreenTent />
      <Container />
      <Device simRef={simRef} showRange={showRange} />
      {Array.from({ length: released }, (_, i) => (
        <Insect key={`a${i}-${released}`} simRef={simRef} list="aedes" index={i} kind="aedes" />
      ))}
      {otherInsects && <Insect simRef={simRef} list="others" index={0} kind="other" />}
      <Waves simRef={simRef} />
      <Fan on={noise === 'fan'} />
      <Speaker on={noise === 'speech'} />
      <Streaks mode={noise === 'rain' ? 'rain' : noise === 'wind' ? 'wind' : null} />
      <EventLabel simRef={simRef} />
    </group>
  );
}
