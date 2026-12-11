import { useMemo } from 'react';
import * as THREE from 'three';
import { RoundedBox } from '@react-three/drei';
import { foamTexture, meshTexture, pcbTexture, textTexture } from '../three/textures';

/* Units: 1 = 1 cm. Board tops face +y. */

const mat = {
  metal: new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.85, roughness: 0.32 }),
  darkMetal: new THREE.MeshStandardMaterial({ color: '#6f7682', metalness: 0.8, roughness: 0.4 }),
  gold: new THREE.MeshStandardMaterial({ color: '#d8b25a', metalness: 0.9, roughness: 0.3 }),
  plastic: new THREE.MeshStandardMaterial({ color: '#15171c', roughness: 0.55 }),
  blue: new THREE.MeshStandardMaterial({ color: '#2b6fd6', roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: '#e9e6df', roughness: 0.6 }),
  chip: new THREE.MeshStandardMaterial({ color: '#1b1c21', roughness: 0.35, metalness: 0.2 }),
  shell: new THREE.MeshStandardMaterial({ color: '#2c3038', roughness: 0.5, metalness: 0.1 }),
};

function Box({ size, position, material = mat.plastic, ...p }) {
  return (
    <mesh position={position} material={material} castShadow receiveShadow {...p}>
      <boxGeometry args={size} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ Raspberry Pi 4 */
export const PI = { w: 8.5, d: 5.6, t: 0.16 };
const PITCH = 0.254;
const HEADER = { x0: -PI.w / 2 + 0.75, zInner: -PI.d / 2 + 0.6, zOuter: -PI.d / 2 + 0.6 - PITCH };

/** Local position (top of the pin) of physical header pin n (1–40). Odd pins: inner row. */
export function headerPin(n) {
  const col = Math.floor((n - 1) / 2);
  const odd = n % 2 === 1;
  return [HEADER.x0 + col * PITCH, PI.t / 2 + 0.85, odd ? HEADER.zInner : HEADER.zOuter];
}

const pinGeo = new THREE.BoxGeometry(0.064, 0.6, 0.064);

export function RaspberryPi({ highlightPins = [] }) {
  const board = useMemo(() => new THREE.MeshStandardMaterial({ map: pcbTexture('pi', '#1f7a3f'), roughness: 0.6, metalness: 0.1 }), []);
  const label = useMemo(() => new THREE.MeshBasicMaterial({ map: textTexture('Raspberry Pi 4 Model B', { font: '600 44px Inter, sans-serif' }), transparent: true, toneMapped: false }), []);
  const pins = useMemo(() => Array.from({ length: 40 }, (_, i) => i + 1), []);
  const hi = new Set(highlightPins);
  const top = PI.t / 2;
  return (
    <group>
      <mesh material={board} castShadow receiveShadow>
        <boxGeometry args={[PI.w, PI.t, PI.d]} />
      </mesh>
      {/* SoC with metal lid, RAM, USB controller */}
      <Box size={[1.5, 0.14, 1.5]} position={[-1.2, top + 0.07, 0.1]} material={mat.metal} />
      <Box size={[1.0, 0.1, 1.4]} position={[0.6, top + 0.05, 0.1]} material={mat.chip} />
      <Box size={[0.6, 0.08, 0.6]} position={[1.7, top + 0.04, -0.4]} material={mat.chip} />
      {/* Ethernet + 2 × 2 USB stacks on the +x edge */}
      <Box size={[2.1, 1.35, 1.6]} position={[PI.w / 2 - 0.85, top + 0.68, 1.75]} material={mat.metal} />
      {[[-0.15], [-1.95]].map(([z], i) => (
        <group key={i} position={[PI.w / 2 - 0.65, top + 0.8, z + 0.0]}>
          <Box size={[1.7, 1.6, 1.35]} material={mat.metal} />
          <Box size={[0.05, 0.45, 1.0]} position={[0.86, 0.38, 0]} material={i === 0 ? mat.blue : mat.plastic} />
          <Box size={[0.05, 0.45, 1.0]} position={[0.86, -0.38, 0]} material={i === 0 ? mat.blue : mat.plastic} />
        </group>
      ))}
      {/* USB-C, 2 × micro-HDMI, audio on the +z edge */}
      <Box size={[0.9, 0.32, 0.75]} position={[-PI.w / 2 + 1.1, top + 0.16, PI.d / 2 - 0.3]} material={mat.metal} />
      <Box size={[0.65, 0.3, 0.75]} position={[-PI.w / 2 + 2.6, top + 0.15, PI.d / 2 - 0.3]} material={mat.metal} />
      <Box size={[0.65, 0.3, 0.75]} position={[-PI.w / 2 + 3.95, top + 0.15, PI.d / 2 - 0.3]} material={mat.metal} />
      <mesh position={[-PI.w / 2 + 5.4, top + 0.3, PI.d / 2 - 0.4]} material={mat.plastic} castShadow>
        <cylinderGeometry args={[0.3, 0.3, 0.6, 16]} />
      </mesh>
      {/* microSD slot (underside, -x edge) */}
      <Box size={[1.2, 0.12, 1.2]} position={[-PI.w / 2 + 0.6, -top - 0.06, 0]} material={mat.metal} />
      {/* 40-pin header */}
      <Box size={[20 * PITCH, 0.25, 2 * PITCH + 0.05]} position={[HEADER.x0 + 9.5 * PITCH, top + 0.125, (HEADER.zInner + HEADER.zOuter) / 2]} />
      {pins.map((n) => {
        const [x, , z] = headerPin(n);
        return <mesh key={n} geometry={pinGeo} material={hi.has(n) ? mat.gold : mat.darkMetal} position={[x, top + 0.55, z]} />;
      })}
      <mesh material={label} position={[0.9, top + 0.002, -0.95]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.4, 0.85]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ INMP441 */
export const MIC_PINS = { SCK: 0, WS: 1, 'L/R': 2, SD: 3, VDD: 4, GND: 5 };
export function Inmp441() {
  const board = useMemo(() => new THREE.MeshStandardMaterial({ map: pcbTexture('mic', '#3b2a8a'), roughness: 0.55 }), []);
  const names = Object.keys(MIC_PINS);
  return (
    <group>
      <mesh material={board} castShadow rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.72, 0.72, 0.12, 32]} />
      </mesh>
      {/* bottom-port MEMS can faces +z (toward the inlet) */}
      <Box size={[0.42, 0.32, 0.12]} position={[0, 0.05, 0.12]} material={mat.metal} />
      <mesh position={[0, 0.05, 0.185]} rotation-x={Math.PI / 2} material={mat.chip}>
        <cylinderGeometry args={[0.06, 0.06, 0.02, 12]} />
      </mesh>
      {/* 6-pin header along the bottom edge */}
      {names.map((n, i) => (
        <mesh key={n} position={[-0.5 + i * 0.2, -0.85, -0.05]} material={mat.gold}>
          <boxGeometry args={[0.06, 0.5, 0.06]} />
        </mesh>
      ))}
      <Box size={[1.25, 0.22, 0.22]} position={[0, -0.62, -0.05]} />
    </group>
  );
}
/** Local end of INMP441 pin `name` (bottom of the header). */
export const micPinEnd = (name) => [-0.5 + MIC_PINS[name] * 0.2, -1.1, -0.05];

/* ------------------------------------------------------------------ DS3231 */
export const RTC_PINS = ['32K', 'SQW', 'SCL', 'SDA', 'VCC', 'GND'];
export const rtcPinEnd = (name) => [-2.25, 0.25, -0.55 + RTC_PINS.indexOf(name) * 0.22];

export function Ds3231() {
  const board = useMemo(() => new THREE.MeshStandardMaterial({ map: pcbTexture('rtc', '#1f4fa8'), roughness: 0.55 }), []);
  return (
    <group>
      <Box size={[3.8, 0.14, 2.2]} material={board} />
      <Box size={[0.8, 0.18, 0.6]} position={[0.2, 0.16, 0.4]} material={mat.chip} />
      <mesh position={[0.9, 0.22, -0.2]} material={mat.metal} castShadow>
        <cylinderGeometry args={[0.95, 0.95, 0.3, 32]} />
      </mesh>
      <Box size={[0.22, 0.25, 1.35]} position={[-1.75, 0.2, 0]} />
      {RTC_PINS.map((n, i) => (
        <mesh key={n} position={[-1.95, 0.25, -0.55 + i * 0.22]} rotation-z={Math.PI / 2} material={mat.gold}>
          <boxGeometry args={[0.06, 0.6, 0.06]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ microSD */
export function MicroSd() {
  const face = useMemo(() => new THREE.MeshBasicMaterial({ map: textTexture('32GB  10', { w: 256, h: 128, font: '700 54px Inter, sans-serif', color: '#f5c84b', bg: '#1b1e25' }), toneMapped: false }), []);
  return (
    <group>
      <Box size={[1.5, 0.08, 1.1]} material={mat.chip} />
      <mesh material={face} position={[0.1, 0.041, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[1.1, 0.75]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ USB-C power bank */
export function PowerBank() {
  const face = useMemo(() => new THREE.MeshBasicMaterial({ map: textTexture('5 V ⎓ 3 A', { w: 256, h: 96, font: '600 46px Inter, sans-serif', color: '#c9ced6' }), transparent: true, toneMapped: false }), []);
  return (
    <group>
      <RoundedBox args={[14, 1.5, 7]} radius={0.5} smoothness={4} material={mat.shell} castShadow receiveShadow />
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[4.4 + i * 0.5, 0.76, 2.6]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.12, 12]} />
          <meshBasicMaterial color={i < 3 ? '#5fd3e6' : '#33404a'} toneMapped={false} />
        </mesh>
      ))}
      <Box size={[0.2, 0.32, 0.9]} position={[7.0, 0, -1.5]} material={mat.plastic} />
      <mesh material={face} position={[-3.5, 0.76, 0]} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[3.2, 1.2]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ Acoustic enclosure */
export const ENC = { w: 18, h: 8, d: 12, wall: 0.35, inlet: [3, 4.2] };

export function Enclosure({ lining = true, opacity = 0.2 }) {
  const acrylic = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#cfe6ee', roughness: 0.08, metalness: 0, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
    [opacity],
  );
  const foam = useMemo(() => new THREE.MeshStandardMaterial({ map: foamTexture([4, 2]), roughness: 1, bumpMap: foamTexture([4, 2]), bumpScale: 3 }), []);
  const mesh = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#c9ced6', metalness: 0.7, roughness: 0.4, alphaMap: meshTexture([14, 14]), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide }),
    [],
  );
  const { w, h, d } = ENC;
  const fw = 0.9; // foam thickness
  // front wall (+z) with a round inlet: a shape with a hole
  const front = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0);
    s.lineTo(w / 2, 0);
    s.lineTo(w / 2, h);
    s.lineTo(-w / 2, h);
    s.lineTo(-w / 2, 0);
    const hole = new THREE.Path();
    hole.absarc(ENC.inlet[0], ENC.inlet[1], 1.1, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return new THREE.ShapeGeometry(s, 32);
  }, [w, h]);
  return (
    <group>
      {/* acrylic shell */}
      <mesh material={acrylic} position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
      </mesh>
      <mesh geometry={front} material={acrylic} position-z={d / 2 + 0.01} />
      {/* foam lining: back, left, right walls and floor (front & top left open to see inside) */}
      {lining && (
        <group>
          <Box size={[w - 0.2, h - 0.2, fw]} position={[0, h / 2, -d / 2 + fw / 2 + 0.1]} material={foam} />
          <Box size={[fw, h - 0.2, d - 2 * fw - 0.2]} position={[-w / 2 + fw / 2 + 0.1, h / 2, 0]} material={foam} />
          <Box size={[fw, h - 0.2, d - 2 * fw - 0.2]} position={[w / 2 - fw / 2 - 0.1, h / 2, 0]} material={foam} />
          <Box size={[w - 0.2, 0.5, d - 0.2]} position={[0, 0.25, 0]} material={foam} />
        </group>
      )}
      {/* mesh-covered inlet + collar */}
      <mesh material={mesh} position={[ENC.inlet[0], ENC.inlet[1], d / 2 + 0.05]}>
        <circleGeometry args={[1.12, 32]} />
      </mesh>
      <mesh position={[ENC.inlet[0], ENC.inlet[1], d / 2 + 0.2]} material={mat.darkMetal}>
        <torusGeometry args={[1.15, 0.12, 10, 40]} />
      </mesh>
      {/* soft mount ring behind the inlet */}
      <mesh position={[ENC.inlet[0], ENC.inlet[1], d / 2 - 0.45]}>
        <torusGeometry args={[0.85, 0.22, 10, 32]} />
        <meshStandardMaterial color="#3d3f45" roughness={0.95} />
      </mesh>
    </group>
  );
}
