import { useMemo } from 'react';
import { Block, Tag, SpectroSlab, C } from './kit';

/* Blocks sized by (time, freq, channels): 126×64×1 → 63×32×16 → 31×16×32 → 15×8×64 → 64 → 32 → 1 */
const K = 0.024; // spatial scale
const CH = 0.03; // channel depth scale
const LAYERS = [
  { title: 'Input', text: 'log-mel ≈ 64 × 126 × 1', x: -6.2, kind: 'input' },
  { title: 'Conv block 1', text: '16 filters 3×3 · BN · ReLU · max-pool → ≈ 32 × 63 × 16', x: -3.4, w: 63, h: 32, c: 16, color: C.aqua },
  { title: 'Conv block 2', text: '32 filters 3×3 · BN · ReLU · max-pool → ≈ 16 × 31 × 32', x: -1.0, w: 31, h: 16, c: 32, color: C.violet },
  { title: 'Conv block 3', text: '64 filters 3×3 · BN · ReLU · max-pool → ≈ 8 × 15 × 64', x: 1.3, w: 15, h: 8, c: 64, color: C.green },
  { title: 'Pool + dense', text: 'global average pool → 64 · dropout 0.3 · dense 32 ReLU', x: 3.6, kind: 'dense' },
  { title: 'Sigmoid output', text: 'P(Aedes aegypti)', x: 5.7, kind: 'out' },
];
export const views = LAYERS.map((l, i) => ({ position: [l.x + 1.8, 2.9, 6.2 + (i === 0 ? 0.6 : 0)], target: [l.x + 0.4, 1.2, 0] }));

function Vector({ n, x, active, color }) {
  return (
    <group position={[x, 1.1, 0]}>
      {Array.from({ length: n }, (_, i) => (
        <Block key={i} size={[0.12, 0.05, 0.12]} position={[0, (i - n / 2) * 0.06, 0]} color={color} active={active} radius={0.01} />
      ))}
    </group>
  );
}

export default function StageCnn({ step }) {
  const opts = useMemo(() => ({ f0Bin: 13 }), []);
  return (
    <group>
      {LAYERS.map((l, i) => {
        const active = step === i;
        if (l.kind === 'input')
          return (
            <group key={l.title}>
              <SpectroSlab width={126 * K} opts={opts} position={[l.x, 1.1, 0]} rotation-y={Math.PI / 2} />
              <Tag position={[l.x, 2.3, 0]} title={l.title} text={active ? l.text : undefined} active={active} />
            </group>
          );
        if (l.kind === 'dense')
          return (
            <group key={l.title}>
              <Vector n={32} x={l.x - 0.3} color={C.bone} active={active} />
              <Vector n={16} x={l.x + 0.3} color={C.buzz} active={active} />
              <Tag position={[l.x, 2.6, 0]} title={l.title} text={active ? l.text : undefined} active={active} />
            </group>
          );
        if (l.kind === 'out')
          return (
            <group key={l.title} position={[l.x, 1.1, 0]}>
              <mesh>
                <sphereGeometry args={[0.32, 32, 20]} />
                <meshStandardMaterial color={C.vector} emissive={C.vector} emissiveIntensity={active ? 0.9 : 0.25} />
              </mesh>
              <Tag position={[0, 0.9, 0]} title={l.title} text={active ? l.text : undefined} active={active} />
            </group>
          );
        // conv block: a stack of feature maps
        const slices = Math.min(l.c, 16);
        const depth = l.c * CH;
        return (
          <group key={l.title} position={[l.x, 1.1, 0]}>
            {Array.from({ length: slices }, (_, s) => (
              <Block
                key={s}
                size={[depth / slices - 0.012, l.h * K * 1.6, l.w * K * 1.6]}
                position={[-depth / 2 + (s + 0.5) * (depth / slices), 0, 0]}
                color={l.color}
                active={active}
                opacity={0.85}
                radius={0.01}
              />
            ))}
            <Tag position={[0, 1.2, 0]} title={l.title} text={active ? l.text : undefined} active={active} />
          </group>
        );
      })}
      {/* data flow line */}
      <mesh position={[-0.2, 1.1, 0]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.01, 0.01, 12, 6]} />
        <meshBasicMaterial color={C.bone} transparent opacity={0.25} toneMapped={false} />
      </mesh>
    </group>
  );
}
