import { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useCursor } from '@react-three/drei';
import ObjectTooltip from '../components/ObjectTooltip';

/** Glowing ground ring shown under hovered / selected objects. */
export function SelectionRing({ radius = 0.8, active = false, hovered = false, y = 0.02 }) {
  const ring = useRef();
  const glow = useRef();
  useFrame(({ clock }, dt) => {
    if (!ring.current) return;
    const on = active ? 1 : hovered ? 0.55 : 0;
    const m = ring.current.material;
    m.opacity += (on * 0.9 - m.opacity) * Math.min(1, dt * 8);
    const s = 1 + (active ? Math.sin(clock.elapsedTime * 3) * 0.04 : 0);
    ring.current.scale.setScalar(s);
    ring.current.visible = m.opacity > 0.01;
    if (glow.current) {
      glow.current.material.opacity = m.opacity * 0.35;
      glow.current.visible = ring.current.visible;
    }
  });
  return (
    <group position-y={y}>
      <mesh ref={ring} rotation-x={-Math.PI / 2} renderOrder={5}>
        <ringGeometry args={[radius * 0.92, radius, 64]} />
        <meshBasicMaterial color="#f5c84b" transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh ref={glow} rotation-x={-Math.PI / 2} renderOrder={4}>
        <circleGeometry args={[radius * 0.92, 48]} />
        <meshBasicMaterial color="#f5c84b" transparent opacity={0} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

/**
 * Wrap any model to make it hoverable / clickable with a ring highlight and
 * floating label.
 */
export function Selectable({ id, label, selected = false, onSelect, ringRadius = 0.8, labelY = 1.8, alwaysLabel = false, children, ...props }) {
  const [hovered, setHovered] = useState(false);
  useCursor(hovered);
  return (
    <group
      {...props}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation();
        onSelect?.(id);
      }}
    >
      {children}
      <SelectionRing radius={ringRadius} active={selected} hovered={hovered} />
      {label && <ObjectTooltip position={[0, labelY, 0]} title={label} variant={selected ? 'active' : 'tag'} visible={hovered || selected || alwaysLabel} />}
    </group>
  );
}
