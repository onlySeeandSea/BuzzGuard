import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { easeInOutCubic } from '../three/math';

const CameraContext = createContext({ flyTo: () => {}, resetNonce: 0 });
export const useCameraRig = () => useContext(CameraContext);

/**
 * Smooth camera transitions on top of OrbitControls. Any user drag cancels
 * the current flight so the user is always in control.
 */
export function CameraRig({ children, resetNonce = 0, apiRef }) {
  const get = useThree((s) => s.get);
  const anim = useRef(null);
  const lastView = useRef(null);

  const flyTo = useCallback(
    (position, target, duration = 1.6) => {
      const { camera, controls, size } = get();
      lastView.current = { position, target };
      // On portrait / narrow viewports pull the camera back so the scene still fits.
      const aspect = size.width / Math.max(1, size.height);
      const k = aspect < 1.25 ? Math.min(1.9, Math.pow(1.25 / aspect, 0.75)) : 1;
      const t = new THREE.Vector3(...target);
      const toP = new THREE.Vector3(...position).sub(t).multiplyScalar(k).add(t);
      anim.current = {
        fromP: camera.position.clone(),
        toP,
        fromT: controls ? controls.target.clone() : new THREE.Vector3(),
        toT: new THREE.Vector3(...target),
        t: 0,
        d: duration,
      };
    },
    [get],
  );

  const controls = useThree((s) => s.controls);
  useEffect(() => {
    if (!controls) return;
    const stop = () => (anim.current = null);
    controls.addEventListener('start', stop);
    return () => controls.removeEventListener('start', stop);
  }, [controls]);

  // Imperative API for DOM controls (zoom buttons, reset).
  useEffect(() => {
    if (!apiRef) return;
    apiRef.current = {
      zoom: (factor) => {
        const { camera, controls: c } = get();
        if (!c) return;
        const dir = camera.position.clone().sub(c.target);
        const len = THREE.MathUtils.clamp(dir.length() * factor, c.minDistance || 0.5, c.maxDistance || 100);
        flyTo(c.target.clone().add(dir.setLength(len)).toArray(), c.target.toArray(), 0.5);
      },
      reset: () => lastView.current && flyTo(lastView.current.position, lastView.current.target, 1.2),
      flyTo,
    };
  }, [apiRef, get, flyTo]);

  useFrame((_, dt) => {
    const a = anim.current;
    if (!a) return;
    const { camera, controls: c } = get();
    a.t += Math.min(dt, 0.05);
    const k = easeInOutCubic(Math.min(1, a.t / a.d));
    camera.position.lerpVectors(a.fromP, a.toP, k);
    if (c) {
      c.target.lerpVectors(a.fromT, a.toT, k);
      c.update();
    } else camera.lookAt(a.toT);
    if (k >= 1) anim.current = null;
  });

  const value = useMemo(() => ({ flyTo, resetNonce }), [flyTo, resetNonce]);
  return <CameraContext.Provider value={value}>{children}</CameraContext.Provider>;
}

/**
 * Fly to `view` ({ position, target }) whenever the view object changes or
 * the user presses "reset view". Scenes share view objects between steps that
 * should not move the camera.
 */
export function useSceneView(view) {
  const { flyTo, resetNonce } = useCameraRig();
  useEffect(() => {
    if (view) flyTo(view.position, view.target, view.duration ?? 1.6);
  }, [view, resetNonce, flyTo]);
}
