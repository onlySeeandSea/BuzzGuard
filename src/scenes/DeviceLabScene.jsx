import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { Selectable } from './Selectable';
import { useSceneView } from './CameraRig';
import { RaspberryPi, Inmp441, Ds3231, MicroSd, PowerBank, Enclosure, headerPin, micPinEnd, rtcPinEnd, PI } from '../models/Hardware';
import Mosquito from '../models/Mosquito';
import { WIRING } from '../data/hardware';
import { useDamp } from '../three/math';

/* Assembled vs exploded poses (cm). */
const POSES = {
  enclosure: { a: [0, 0, 0, 0], e: [0, 0, -15, 0] },
  power: { a: [-0.5, 1.25, -1.6, 0], e: [-13, 0.75, 3, 0] },
  pi: { a: [-3.2, 3.0, -1.5, 0], e: [-1, 2.2, 4, 0] },
  mic: { a: [3, 4.2, 5.35, 0], e: [9.5, 1.35, 6, 0] },
  rtc: { a: [4.6, 0.62, 3.0, 0], e: [10.5, 0.2, -2, 0] },
  sd: { a: [-3.2 - PI.w / 2 - 0.35, 3.0 - 0.2, -1.5, 0], e: [-7, 0.05, 10, 0] },
};
const pose = (id, e) => {
  const { a, e: x } = POSES[id];
  return a.map((v, i) => v + (x[i] - v) * e);
};

export const LAB_VIEWS = {
  overview: { position: [26, 20, 30], target: [0, 2, 0] },
  exploded: { position: [6, 30, 34], target: [0, 1, -1] },
  pi: { position: [-1, 13, 12], target: [-1, 2.5, 3] },
  mic: { position: [16, 6, 16], target: [9.5, 1.2, 6] },
  rtc: { position: [17, 9, 5], target: [10.5, 0.4, -2] },
  sd: { position: [-4, 6, 17], target: [-7, 0.2, 10] },
  power: { position: [-20, 10, 13], target: [-13, 0.8, 3] },
  enclosure: { position: [14, 14, 8], target: [0, 4, -15] },
  // assembled close-ups
  'pi-a': { position: [-4, 16, 12], target: [-3.2, 3, -1.5] },
  'mic-a': { position: [9, 8, 18], target: [3, 4.2, 6] },
  'rtc-a': { position: [12, 10, 12], target: [4.6, 0.6, 3] },
  'sd-a': { position: [-16, 8, 8], target: [-7.6, 2.8, -1.5] },
  'power-a': { position: [-14, 12, 14], target: [-0.5, 1.2, -1.6] },
  'enclosure-a': { position: [22, 12, 22], target: [0, 4, 0] },
};

/* Where each wire starts. */
const SOURCES = {
  'INMP441 SCK': ['mic', micPinEnd('SCK')],
  'INMP441 WS': ['mic', micPinEnd('WS')],
  'INMP441 SD': ['mic', micPinEnd('SD')],
  'INMP441 VDD': ['mic', micPinEnd('VDD')],
  'INMP441 GND': ['mic', micPinEnd('GND')],
  'INMP441 L/R': ['mic', micPinEnd('L/R')],
  'DS3231 SDA': ['rtc', rtcPinEnd('SDA')],
  'DS3231 SCL': ['rtc', rtcPinEnd('SCL')],
  'DS3231 VCC': ['rtc', rtcPinEnd('VCC')],
  'DS3231 GND': ['rtc', rtcPinEnd('GND')],
};

const add = (p, o) => [p[0] + o[0], p[1] + o[1], p[2] + o[2]];

/** Jumper wires, rebuilt only while the assembly is moving. */
function Wires({ damp, visible, highlight }) {
  const meshes = useRef([]);
  const last = useRef(-1);
  const mats = useMemo(() => WIRING.map((w) => new THREE.MeshStandardMaterial({ color: w.color, roughness: 0.5, emissive: w.color, emissiveIntensity: 0.15 })), []);
  useFrame(() => {
    const e = damp.current.e;
    if (Math.abs(e - last.current) < 0.002) return;
    last.current = e;
    WIRING.forEach((w, i) => {
      const m = meshes.current[i];
      if (!m) return;
      const [part, local] = SOURCES[w.from];
      const start = add(pose(part, e), local);
      const end = add(pose('pi', e), headerPin(w.pin));
      const lift = 0.7 + i * 0.12 + e * 1.4;
      const s1 = add(start, part === 'mic' ? [0, -0.8, -0.2 - i * 0.05] : [-0.8, 0.1, 0]);
      const e1 = add(end, [0, lift, 0]);
      const mid = [(s1[0] + e1[0]) / 2, Math.max(s1[1], e1[1]) + 0.4 + e * 2.6, (s1[2] + e1[2]) / 2];
      const curve = new THREE.CatmullRomCurve3([start, s1, mid, e1, end].map((p) => new THREE.Vector3(...p)), false, 'centripetal');
      m.geometry.dispose();
      m.geometry = new THREE.TubeGeometry(curve, 64, 0.07, 6, false);
    });
  });
  return WIRING.map((w, i) => (
    <mesh
      key={w.from}
      ref={(el) => (meshes.current[i] = el)}
      material={mats[i]}
      visible={visible}
      castShadow
      onUpdate={(m) => (m.material.emissiveIntensity = highlight && highlight !== w.bus ? 0.02 : 0.25)}
    >
      <bufferGeometry />
    </mesh>
  ));
}

function Part({ id, damp, children }) {
  const g = useRef();
  useFrame(() => {
    if (!g.current) return;
    const [x, y, z, r] = pose(id, damp.current.e);
    g.current.position.set(x, y, z);
    g.current.rotation.y = r;
  });
  return <group ref={g}>{children}</group>;
}

/** Mosquito hovering outside the inlet, so the scale of the device is clear. */
function Visitor({ damp }) {
  const g = useRef();
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const e = damp.current.e;
    if (!g.current) return;
    g.current.position.set(3 + Math.sin(t * 0.7) * 3, 5 + Math.sin(t * 1.3) * 1.2, 13 + Math.cos(t * 0.5) * 2);
    g.current.rotation.y = Math.PI + Math.sin(t * 0.7) * 0.6;
    g.current.visible = e < 0.5;
  });
  // a real Aedes aegypti is ≈ 4–7 mm; drawn at about 3× so it can be seen
  return (
    <group ref={g}>
      <Mosquito scale={1.8} />
    </group>
  );
}

export default function DeviceLabScene({ exploded, view, selectedId, onSelect, showWires = true, wireBus }) {
  useSceneView(view);
  const damp = useDamp({ e: exploded ? 1 : 0 }, 3);
  const hiPins = useMemo(() => WIRING.filter((w) => !wireBus || w.bus === wireBus).map((w) => w.pin), [wireBus]);
  const sel = (id) => onSelect?.(id);
  const common = (id) => ({ id, selected: selectedId === id, onSelect: sel });
  return (
    <group>
      <Part id="enclosure" damp={damp}>
        <Selectable {...common('enclosure')} label="Acoustic enclosure" ringRadius={11} labelY={10.5}>
          <Enclosure />
        </Selectable>
      </Part>
      <Part id="power" damp={damp}>
        <Selectable {...common('power')} label="USB-C power bank" ringRadius={8} labelY={2.2}>
          <PowerBank />
        </Selectable>
      </Part>
      <Part id="pi" damp={damp}>
        <Selectable {...common('pi')} label="Raspberry Pi 4 Model B" ringRadius={5.6} labelY={3.2}>
          <RaspberryPi highlightPins={hiPins} />
        </Selectable>
      </Part>
      <Part id="mic" damp={damp}>
        <Selectable {...common('mic')} label="INMP441 microphone" ringRadius={1.4} labelY={1.6}>
          <Inmp441 />
        </Selectable>
      </Part>
      <Part id="rtc" damp={damp}>
        <Selectable {...common('rtc')} label="DS3231 RTC" ringRadius={2.6} labelY={1.8}>
          <Ds3231 />
        </Selectable>
      </Part>
      <Part id="sd" damp={damp}>
        <Selectable {...common('sd')} label="microSD 32 GB" ringRadius={1.2} labelY={1.0}>
          <MicroSd />
        </Selectable>
      </Part>
      <Wires damp={damp} visible={showWires} highlight={wireBus} />
      <Visitor damp={damp} />
    </group>
  );
}
