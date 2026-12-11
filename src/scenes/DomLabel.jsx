import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Lightweight 3D-anchored DOM label.
 *
 * drei's <Html> mounts a separate React root per label, which races with
 * React 19 when many labels unmount together (scene / page changes). This
 * component instead owns one plain <div>, positions it every frame by
 * projecting its 3D anchor, and never creates a React root.
 */
export function DomLabel({ position = [0, 0, 0], html, visible = true, onFrame, clamp = true }) {
  const { gl, camera, size } = useThree();
  const anchor = useRef();
  const el = useMemo(() => {
    const d = document.createElement('div');
    d.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;will-change:transform;transition:opacity .45s ease;';
    return d;
  }, []);
  const v = useMemo(() => new THREE.Vector3(), []);

  useLayoutEffect(() => {
    const parent = gl.domElement.parentNode;
    if (parent) parent.style.isolation = 'isolate'; // keep label z-indexes below page overlays
    parent?.appendChild(el);
    return () => el.remove();
  }, [gl, el]);

  useLayoutEffect(() => {
    el.innerHTML = html;
  }, [el, html]);

  useLayoutEffect(() => {
    el.style.opacity = visible ? '1' : '0';
  }, [el, visible]);

  const box = useRef({ w: 0, h: 0, n: 0 });
  useFrame(() => {
    if (!anchor.current) return;
    // measure the label occasionally (cheap) so it can be kept inside the canvas
    if (box.current.n++ % 30 === 0) {
      box.current.w = el.offsetWidth;
      box.current.h = el.offsetHeight;
    }
    anchor.current.getWorldPosition(v);
    v.project(camera);
    const off = !clamp && (v.x < -1.02 || v.x > 1.02 || v.y < -1.02 || v.y > 1.02);
    const behind = v.z > 1 || v.z < -1 || off;
    const hw = box.current.w / 2 + 8;
    const hh = box.current.h / 2 + 8;
    const x = THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * size.width, Math.min(hw, size.width / 2), Math.max(size.width - hw, size.width / 2));
    const y = THREE.MathUtils.clamp((-v.y * 0.5 + 0.5) * size.height, Math.min(hh, size.height / 2), Math.max(size.height - hh, size.height / 2));
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    el.style.visibility = behind ? 'hidden' : 'visible';
    el.style.zIndex = String(10 + Math.round((1 - v.z) * 500));
    onFrame?.(el);
  });

  return <group ref={anchor} position={position} />;
}

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

export const LABEL_STYLES = {
  tag: 'bg-ink-900/75 text-bone-100 border-white/10',
  active: 'bg-buzz-400 text-night-950 border-buzz-300 shadow-[0_0_24px_rgba(245,200,75,0.45)]',
  info: 'bg-ink-900/85 text-bone-100 border-buzz-400/40',
  warn: 'bg-amber-200/95 text-amber-950 border-amber-300',
};

/** HTML for a standard label pill / card. */
export function labelHTML({ title, text, variant = 'info', wide = false, pill = false }) {
  const shape = pill ? 'rounded-full px-3 py-1 whitespace-nowrap' : `rounded-xl px-3 py-2 ${wide ? 'w-[230px]' : 'whitespace-nowrap'}`;
  return `<div class="select-none border shadow-lg backdrop-blur-md ${shape} ${LABEL_STYLES[variant] || LABEL_STYLES.info}">
    <div data-title class="${pill ? 'text-[11px] font-semibold' : 'text-[12px] font-bold'} tracking-wide">${esc(title)}</div>
    <div data-text class="mt-0.5 text-[10.5px] leading-snug opacity-80" style="${text ? '' : 'display:none'}">${esc(text || '')}</div>
  </div>`;
}
