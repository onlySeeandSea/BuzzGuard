import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Block, Tag, Polyline, SpectroSlab, C } from './kit';
import { RaspberryPi } from '../../models/Hardware';
import { useDamp } from '../../three/math';

export const views = [
  { position: [-3.2, 2.4, 5.4], target: [-3.2, 1.3, 0] },
  { position: [1.2, 3.0, 6.2], target: [1.2, 1.4, 0] },
  { position: [-3.2, 2.4, 5.4], target: [-3.2, 1.3, 0] },
  { position: [5.6, 2.6, 4.6], target: [5.4, 0.9, 0] },
];

/** Loss curves (shape is schematic, not results): training keeps falling, validation flattens. */
function LossChart({ step }) {
  const W = 3.2;
  const H = 1.8;
  const train = useMemo(() => Array.from({ length: 40 }, (_, i) => [(i / 39) * W - W / 2, 0.15 + Math.exp(-i / 9) * 1.4, 0]), []);
  const val = useMemo(() => Array.from({ length: 40 }, (_, i) => [(i / 39) * W - W / 2, 0.35 + Math.exp(-i / 8) * 1.25 + Math.max(0, i - 24) * 0.012, 0.01]), []);
  const stopX = (26 / 39) * W - W / 2;
  return (
    <group position={[-3.2, 0.4, 0]}>
      <mesh position={[0, H / 2, -0.03]}>
        <planeGeometry args={[W + 0.4, H + 0.4]} />
        <meshBasicMaterial color="#0d111a" transparent opacity={0.85} />
      </mesh>
      <Polyline points={[[-W / 2, 0, 0], [W / 2, 0, 0]]} color={C.bone} opacity={0.4} width={0.008} />
      <Polyline points={[[-W / 2, 0, 0], [-W / 2, H, 0]]} color={C.bone} opacity={0.4} width={0.008} />
      <Polyline points={train} color={C.aqua} width={0.018} />
      <Polyline points={val} color={C.buzz} width={0.018} />
      {step === 2 && (
        <group position={[stopX, H / 2, 0.02]}>
          <mesh>
            <boxGeometry args={[0.02, H, 0.02]} />
            <meshBasicMaterial color={C.vector} toneMapped={false} />
          </mesh>
          <Tag position={[0, H / 2 + 0.25, 0]} title="Early stop: validation loss stops improving" variant="warn" />
        </group>
      )}
      <Tag position={[-W / 2 + 0.6, H + 0.4, 0]} title="training loss" />
      <Tag position={[W / 2 - 0.6, H + 0.4, 0]} title="validation loss" />
      <Tag position={[0, -0.35, 0]} title="Adam · lr 0.001 · binary cross-entropy · batch 32 · class weights" active={step === 0} />
    </group>
  );
}

/** Augmentations applied to copies of a training spectrogram. */
function Augment({ step }) {
  const base = useMemo(() => ({ f0Bin: 13 }), []);
  const time = useMemo(() => ({ f0Bin: 13, mask: { time: [52, 70] } }), []);
  const freq = useMemo(() => ({ f0Bin: 13, mask: { freq: [20, 27] } }), []);
  const shift = useMemo(() => ({ f0Bin: 13, seed: 4 }), []);
  const items = [
    ['Original', base, 0],
    ['+ noise at random SNR', shift, 1],
    ['Time shift / gain', shift, 2],
    ['Time mask', time, 3],
    ['Frequency mask', freq, 4],
  ];
  return (
    <group position={[1.2, 0, 0]}>
      {items.map(([t, o, i]) => (
        <group key={t} position={[((i % 3) - 1) * 1.55, 2.2 - Math.floor(i / 3) * 1.05, 0]}>
          <SpectroSlab width={1.4} opts={o} position-x={i === 2 ? 0.12 : 0} />
          {i === 1 && (
            <mesh position-z={0.03}>
              <planeGeometry args={[1.4, 0.71]} />
              <meshBasicMaterial color="#9aa3b5" transparent opacity={0.18} toneMapped={false} />
            </mesh>
          )}
          <Tag position={[0, -0.5, 0]} title={t} />
        </group>
      ))}
    </group>
  );
}

/** The Keras model shrinks into a TFLite file and moves onto the Raspberry Pi. */
function Convert({ step }) {
  const g = useRef();
  const d = useDamp({ s: step === 3 ? 0.35 : 1, x: step === 3 ? 5.4 : 3.9, y: step === 3 ? 0.62 : 1.1 }, 2.5);
  useFrame(() => {
    if (!g.current) return;
    g.current.scale.setScalar(d.current.s);
    g.current.position.set(d.current.x, d.current.y, 0);
  });
  return (
    <group>
      <group ref={g}>
        {[C.aqua, C.violet, C.green, C.buzz].map((c, i) => (
          <Block key={i} size={[0.25, 0.9 - i * 0.15, 0.9 - i * 0.15]} position={[(i - 1.5) * 0.35, 0, 0]} color={c} active />
        ))}
      </group>
      <group position={[5.4, 0.3, 0]} scale={0.12}>
        <RaspberryPi />
      </group>
      <Tag position={[4.6, 1.9, 0]} title="TensorFlow Lite · post-training quantization" text="accuracy and size compared with the original model" active />
    </group>
  );
}

export default function StageTrain({ step }) {
  return (
    <group>
      {(step === 0 || step === 2) && <LossChart step={step} />}
      {step === 1 && <Augment step={step} />}
      {step === 3 && <Convert step={step} />}
      {/* faint training computer */}
      {step !== 1 && (
      <group position={[-6.2, 0, -0.5]}>
        <Block size={[1.2, 0.8, 0.08]} position={[0, 1.1, 0]} color="#1d2533" />
        <Block size={[0.15, 0.6, 0.15]} position={[0, 0.4, 0]} color="#283244" />
        <Tag position={[0, 1.8, 0]} title="Trained on a computer · Python 3 · TensorFlow/Keras" />
      </group>
      )}
    </group>
  );
}
