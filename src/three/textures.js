import * as THREE from 'three';

const cache = new Map();
function canvasTexture(key, w, h, draw, { repeat, srgb = true } = {}) {
  const k = `${key}-${repeat?.join('x') || ''}`;
  if (cache.has(k)) return cache.get(k);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repeat);
  }
  t.anisotropy = 4;
  cache.set(k, t);
  return t;
}

/** Radial alpha so the floor fades into the fog. */
export const radialFadeTexture = () =>
  canvasTexture(
    'fade',
    256,
    256,
    (g, w, h) => {
      const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
      r.addColorStop(0, '#fff');
      r.addColorStop(0.62, '#fff');
      r.addColorStop(1, '#000');
      g.fillStyle = r;
      g.fillRect(0, 0, w, h);
    },
    { srgb: false },
  );

/** Dark lab floor with a faint measurement grid. */
export const gridFloorTexture = (repeat = [8, 8]) =>
  canvasTexture(
    'gridfloor',
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#1a202b';
      g.fillRect(0, 0, w, h);
      for (let i = 0; i < 1400; i++) {
        g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
        g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
      g.strokeStyle = 'rgba(95,211,230,0.10)';
      g.lineWidth = 2;
      g.strokeRect(0, 0, w, h);
      g.strokeStyle = 'rgba(95,211,230,0.05)';
      g.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        g.beginPath();
        g.moveTo((i * w) / 4, 0);
        g.lineTo((i * w) / 4, h);
        g.moveTo(0, (i * h) / 4);
        g.lineTo(w, (i * h) / 4);
        g.stroke();
      }
    },
    { repeat },
  );

/** Green solder-mask PCB with traces. */
export const pcbTexture = (seed = 'pcb', base = '#1d6b3a') =>
  canvasTexture(`pcb-${seed}-${base}`, 512, 512, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.10)';
    g.lineWidth = 3;
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 70; i++) {
      let x = rnd() * w;
      let y = rnd() * h;
      g.beginPath();
      g.moveTo(x, y);
      for (let j = 0; j < 3; j++) {
        if (rnd() > 0.5) x += (rnd() - 0.5) * 220;
        else y += (rnd() - 0.5) * 220;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.fillStyle = 'rgba(210,180,90,0.5)';
    for (let i = 0; i < 90; i++) {
      g.beginPath();
      g.arc(rnd() * w, rnd() * h, 3 + rnd() * 3, 0, Math.PI * 2);
      g.fill();
    }
  });

/** Bumpy open-cell acoustic foam (egg-crate). */
export const foamTexture = (repeat = [3, 3]) =>
  canvasTexture(
    'foam',
    256,
    256,
    (g, w, h) => {
      g.fillStyle = '#2a2d33';
      g.fillRect(0, 0, w, h);
      const n = 4;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const cx = ((i + 0.5) * w) / n;
          const cy = ((j + 0.5) * h) / n;
          const r = g.createRadialGradient(cx - 6, cy - 6, 2, cx, cy, w / n / 1.4);
          r.addColorStop(0, '#4a4f58');
          r.addColorStop(1, '#1d2025');
          g.fillStyle = r;
          g.beginPath();
          g.arc(cx, cy, w / n / 2, 0, Math.PI * 2);
          g.fill();
        }
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = `rgba(0,0,0,${Math.random() * 0.3})`;
        g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
      }
    },
    { repeat },
  );

/** Fine insect mesh (alpha map). */
export const meshTexture = (repeat = [20, 20]) =>
  canvasTexture(
    'mesh',
    64,
    64,
    (g, w, h) => {
      g.fillStyle = '#000';
      g.fillRect(0, 0, w, h);
      g.strokeStyle = '#fff';
      g.lineWidth = 6;
      g.strokeRect(0, 0, w, h);
    },
    { repeat, srgb: false },
  );

/** Text label texture (white text on transparent). */
export const textTexture = (text, { w = 512, h = 128, font = '600 64px Inter, sans-serif', color = '#ffffff', bg = null } = {}) =>
  canvasTexture(`txt-${text}-${w}-${h}-${font}-${color}-${bg}`, w, h, (g) => {
    if (bg) {
      g.fillStyle = bg;
      g.fillRect(0, 0, w, h);
    }
    g.fillStyle = color;
    g.font = font;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2);
  });
