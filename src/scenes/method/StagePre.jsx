import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Tag, Waveform, waveformPoints, spectroValues, lut, C } from './kit';

/* Stations along x: capture → resample → band-pass → windows → log-mel. */
const X = [-7, -3.6, 0, 3.6, 7.6];
export const views = X.map((x, i) => ({ position: [x + (i === 4 ? 0.6 : 0), 2.4, i === 4 ? 5.2 : 5], target: [x, 1.2, 0] }));

function Station({ x, title, text, active, children }) {
  return (
    <group position={[x, 0, 0]}>
      <mesh position-y={0.02} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[1.6, 48]} />
        <meshBasicMaterial color={active ? C.buzz : '#3a4558'} transparent opacity={active ? 0.14 : 0.08} toneMapped={false} />
      </mesh>
      {children}
      <Tag position={[0, 2.55, 0]} title={title} text={text} active={active} />
    </group>
  );
}

/** Sample dots on a short waveform segment; `every` thins them (resampling). */
function Samples({ every = 1, color }) {
  const pts = useMemo(() => {
    const out = [];
    for (let i = 0; i < 48; i += every) {
      const u = i / 47;
      out.push([(u - 0.5) * 2.4, Math.sin(u * 22) * 0.35 + Math.sin(u * 61) * 0.08, 0]);
    }
    return out;
  }, [every]);
  return (
    <group position-y={1.2}>
      <Waveform points={pts} color={color} />
      {pts.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.035, 8, 6]} />
          <meshBasicMaterial color={color} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Spectrum bars 0–4 kHz with the 100–3,500 Hz pass band. */
const barGeo = new THREE.BoxGeometry(0.05, 1.2, 0.05).translate(0, 0.6, 0);

function BandPass({ active }) {
  const bars = 40;
  const refs = useRef([]);
  useFrame(({ clock }) => {
    refs.current.forEach((m, i) => {
      if (!m) return;
      const f = (i / bars) * 4000;
      const pass = f >= 100 && f <= 3500;
      const wing = Math.exp(-0.5 * ((f - 490) / 90) ** 2) + 0.6 * Math.exp(-0.5 * ((f - 980) / 110) ** 2) + 0.35 * Math.exp(-0.5 * ((f - 1470) / 120) ** 2);
      const rumble = f < 150 ? 0.9 : 0;
      const raw = 0.12 + wing + rumble + Math.sin(clock.elapsedTime * 3 + i) * 0.03;
      const v = active && !pass ? raw * 0.15 : raw;
      m.scale.y = THREE.MathUtils.lerp(m.scale.y, Math.max(0.02, v), 0.1);
      m.material.color.set(pass ? C.aqua : '#5a6475');
    });
  });
  return (
    <group position={[-1.3, 0.25, 0]}>
      {Array.from({ length: bars }, (_, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} geometry={barGeo} position={[(i / bars) * 2.6, 0, 0]} scale={[1, 0.1, 1]}>
          <meshBasicMaterial color={C.aqua} toneMapped={false} />
        </mesh>
      ))}
      <mesh position={[((3500 + 100) / 2 / 4000) * 2.6, 1.75, -0.05]}>
        <planeGeometry args={[((3500 - 100) / 4000) * 2.6, 0.06]} />
        <meshBasicMaterial color={C.buzz} toneMapped={false} />
      </mesh>
    </group>
  );
}

/** Two-second windows sliding with a one-second hop. */
function Windows() {
  const pts = useMemo(() => waveformPoints({ length: 3, n: 400, amp: 0.3, bursts: [[0.15, 0.85]] }), []);
  const boxes = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime * 0.5;
    boxes.current.forEach((b, i) => {
      if (!b) return;
      const k = (t + i * 0.5) % 2.5;
      b.position.x = -1.5 + 0.5 + k;
      b.material.opacity = Math.sin((k / 2.5) * Math.PI) * 0.22;
    });
  });
  return (
    <group position-y={1.2}>
      <Waveform points={pts} color={C.aqua} />
      {[0, 1, 2].map((i) => (
        <mesh key={i} ref={(el) => (boxes.current[i] = el)}>
          <boxGeometry args={[1.0, 0.9, 0.3]} />
          <meshBasicMaterial color={[C.buzz, C.violet, C.green][i]} transparent opacity={0.2} depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/** Log-mel spectrogram as a 64 × 126 height field. */
function LogMel() {
  const geo = useMemo(() => {
    const v = spectroValues({ f0Bin: 13 });
    const g = new THREE.PlaneGeometry(3.4, 1.8, 125, 63);
    const pos = g.attributes.position;
    const col = new Float32Array(pos.count * 3);
    for (let b = 0; b < 64; b++)
      for (let t = 0; t < 126; t++) {
        const idx = (63 - b) * 126 + t;
        const val = v[b * 126 + t];
        pos.setZ(idx, val * 0.55);
        const [R, G, B] = lut(val);
        col.set([R / 255, G / 255, B / 255], idx * 3);
      }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    g.computeVertexNormals();
    return g;
  }, []);
  return (
    <group position={[0, 0.15, 0]} rotation-x={-Math.PI / 2.6}>
      <mesh geometry={geo} position-y={0.9}>
        <meshStandardMaterial vertexColors roughness={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export default function StagePre({ step }) {
  const raw = useMemo(() => waveformPoints({ length: 2.6, n: 500, amp: 0.4, bursts: [[0.2, 0.8]] }), []);
  return (
    <group>
      <Station x={X[0]} title="Capture · 16 kHz" text="INMP441, 24-bit I2S, ALSA capture device" active={step === 0}>
        <Waveform points={raw} position-y={1.2} color={C.aqua} />
      </Station>
      <Station x={X[1]} title="Resample → 8 kHz" text="half the samples, wingbeat range kept" active={step === 1}>
        <group position-z={-0.25}>
          <Samples every={1} color="#5a6475" />
        </group>
        <Samples every={2} color={C.aqua} />
      </Station>
      <Station x={X[2]} title="Band-pass 100 – 3,500 Hz" text="rumble and unused high frequencies removed" active={step === 2}>
        <BandPass active={step >= 2} />
      </Station>
      <Station x={X[3]} title="2-s windows · 1-s hop" text="each second of sound is scored twice" active={step === 3}>
        <Windows />
      </Station>
      <Station x={X[4]} title="Log-mel · 64 × 126" text="64 mel bands · FFT 512 · hop 128 samples" active={step === 4}>
        <LogMel />
      </Station>
      {X.slice(0, -1).map((x, i) => (
        <mesh key={i} position={[(x + X[i + 1]) / 2, 1.2, 0]} rotation-z={-Math.PI / 2}>
          <coneGeometry args={[0.12, 0.3, 12]} />
          <meshBasicMaterial color={C.bone} transparent opacity={0.4} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
