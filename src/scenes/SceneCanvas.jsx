import { Suspense, useMemo, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import { CameraRig } from './CameraRig';
import { gridFloorTexture, radialFadeTexture } from '../three/textures';
import { useWatermark } from '../hooks/useWatermark';

function Lights({ shadowSize = 10, keyIntensity = 1.8 }) {
  return (
    <>
      <hemisphereLight args={['#e8f1ff', '#2a2418', 0.4]} />
      <directionalLight
        position={[6, 11, 6]}
        intensity={keyIntensity}
        color="#fff3e0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
        shadow-camera-left={-shadowSize}
        shadow-camera-right={shadowSize}
        shadow-camera-top={shadowSize}
        shadow-camera-bottom={-shadowSize}
        shadow-camera-near={0.5}
        shadow-camera-far={60}
      />
      <directionalLight position={[-7, 5, -4]} intensity={0.55} color="#9fe6f2" />
      <pointLight position={[0, 6, -8]} intensity={14} distance={30} color="#f5c84b" decay={1.5} />
    </>
  );
}

/** Studio environment built from light-formers — no HDR download needed. */
function StudioEnvironment() {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.5}>
      <color attach="background" args={['#161b24']} />
      <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} color="#fff8ec" />
      <Lightformer form="rect" intensity={1.5} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} color="#d7f4fa" />
      <Lightformer form="rect" intensity={1.2} position={[6, 2, -3]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} color="#ffe9c4" />
      <Lightformer form="ring" intensity={2} position={[0, 2, 8]} scale={3} color="#ffffff" />
    </Environment>
  );
}

export function Floor({ radius = 14, ring = true }) {
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: gridFloorTexture([radius / 1.5, radius / 1.5]),
        alphaMap: radialFadeTexture(),
        transparent: true,
        roughness: 0.9,
        metalness: 0.05,
      }),
    [radius],
  );
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mat} renderOrder={-1}>
        <circleGeometry args={[radius, 96]} />
      </mesh>
      {ring && (
        <mesh rotation-x={-Math.PI / 2} position-y={0.004}>
          <ringGeometry args={[radius * 0.52, radius * 0.525, 128]} />
          <meshBasicMaterial color="#f5c84b" transparent opacity={0.2} toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** Shared R3F canvas: lights, environment, fog, OrbitControls, camera rig, watermark. */
export default function SceneCanvas({
  children,
  camera = { position: [6, 5, 9], fov: 40 },
  target = [0, 1, 0],
  minDistance = 2,
  maxDistance = 30,
  maxPolarAngle = Math.PI * 0.48,
  autoRotate = false,
  enablePan = true,
  enableZoom = true,
  shadowSize = 10,
  floorRadius = 14,
  floor = true,
  bg = '#10141c',
  fog = [16, 42],
  resetNonce = 0,
  apiRef,
  onPointerMissed,
  className = '',
  transparent = false,
  watermark = true,
}) {
  const maxDpr = typeof window !== 'undefined' ? Math.min(1.75, window.devicePixelRatio || 1) : 1;
  const [dpr, setDpr] = useState(maxDpr);
  return (
    <div className="relative h-full w-full">
      <Canvas
        className={className}
        shadows
        dpr={dpr}
        camera={{ ...camera, near: 0.05, far: 200 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: transparent }}
        onPointerMissed={onPointerMissed}
        onCreated={(s) => {
          if (import.meta.env.DEV) window.__r3f = s;
        }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} flipflops={3} onFallback={() => setDpr(1)} />
        {!transparent && <color attach="background" args={[bg]} />}
        <fog attach="fog" args={[bg, ...fog]} />
        <Lights shadowSize={shadowSize} />
        <StudioEnvironment />
        <OrbitControls
          makeDefault
          target={target}
          enableDamping
          dampingFactor={0.08}
          minDistance={minDistance}
          maxDistance={maxDistance}
          maxPolarAngle={maxPolarAngle}
          autoRotate={autoRotate}
          autoRotateSpeed={0.6}
          enablePan={enablePan}
          enableZoom={enableZoom}
        />
        <CameraRig resetNonce={resetNonce} apiRef={apiRef}>
          <Suspense fallback={null}>{children}</Suspense>
        </CameraRig>
        {floor && <Floor radius={floorRadius} />}
      </Canvas>
      {watermark && <Watermark />}
    </div>
  );
}

/** "BUZZGUARD" watermark over every 3D simulation. */
export function Watermark({ text = 'BUZZGUARD' }) {
  const [show] = useWatermark();
  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden transition-opacity duration-300 [container-type:size] ${show ? 'opacity-100' : 'opacity-0'}`}
    >
      <div className="absolute inset-0 grid place-items-center">
        <span
          className="-rotate-[18deg] whitespace-nowrap pl-[0.22em] font-display font-bold tracking-[0.22em] text-white/[0.22] mix-blend-difference"
          style={{ fontSize: 'clamp(2rem, 11cqw, 8.5rem)' }}
        >
          {text}
        </span>
      </div>
      <span className="absolute bottom-[86px] left-3 font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-white/30 sm:left-4">
        {text} · simulation
      </span>
    </div>
  );
}
