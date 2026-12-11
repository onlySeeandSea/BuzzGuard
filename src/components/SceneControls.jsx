import { useState } from 'react';
import { RotateCcw, ZoomIn, ZoomOut, Maximize, Minimize, Orbit, MousePointerClick, Stamp } from 'lucide-react';
import { useWatermark } from '../hooks/useWatermark';

function Btn({ onClick, label, active, children, desktopOnly }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`${desktopOnly ? 'hidden sm:grid' : 'grid'} h-9 w-9 place-items-center rounded-xl transition-colors ${active ? 'bg-buzz-400 text-night-950' : 'text-bone-100 hover:bg-white/10'}`}
    >
      {children}
    </button>
  );
}

/** Floating 3D scene controls: reset view, zoom, auto-rotate, fullscreen, help. */
export default function SceneControls({ apiRef, onReset, autoRotate, setAutoRotate, fullscreenTarget }) {
  const [fs, setFs] = useState(false);
  const [wm, setWm] = useWatermark();
  const toggleFs = async () => {
    const el = fullscreenTarget?.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
        setFs(true);
      } else {
        await document.exitFullscreen();
        setFs(false);
      }
    } catch {
      /* fullscreen not supported */
    }
  };
  return (
    <div className="glass flex flex-col gap-1 rounded-2xl p-1.5">
      <Btn onClick={onReset} label="Reset view">
        <RotateCcw className="h-4 w-4" />
      </Btn>
      <Btn onClick={() => apiRef.current?.zoom(0.75)} label="Zoom in" desktopOnly>
        <ZoomIn className="h-4 w-4" />
      </Btn>
      <Btn onClick={() => apiRef.current?.zoom(1.33)} label="Zoom out" desktopOnly>
        <ZoomOut className="h-4 w-4" />
      </Btn>
      {setAutoRotate && (
        <Btn onClick={() => setAutoRotate((a) => !a)} label="Auto-rotate" active={autoRotate}>
          <Orbit className="h-4 w-4" />
        </Btn>
      )}
      {fullscreenTarget && (
        <Btn onClick={toggleFs} label="Fullscreen">
          {fs ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
        </Btn>
      )}
      <Btn onClick={() => setWm(!wm)} label={wm ? 'Hide BUZZGUARD watermark' : 'Show BUZZGUARD watermark'} active={wm}>
        <Stamp className="h-4 w-4" />
      </Btn>
      <div className="group relative hidden sm:block">
        <Btn label="Controls help">
          <MousePointerClick className="h-4 w-4" />
        </Btn>
        <div className="glass pointer-events-none absolute right-11 top-0 w-48 rounded-xl p-3 text-[11.5px] leading-relaxed text-bone-200 opacity-0 transition-opacity group-hover:opacity-100">
          <b className="text-bone-50">Drag</b> to rotate
          <br />
          <b className="text-bone-50">Scroll / pinch</b> to zoom
          <br />
          <b className="text-bone-50">Right-drag</b> to pan
          <br />
          <b className="text-bone-50">Click</b> objects to select
        </div>
      </div>
    </div>
  );
}
