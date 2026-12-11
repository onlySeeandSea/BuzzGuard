import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { HISTORY_COLS, N_MELS, MEL_CENTERS, COLS_PER_S, WINDOW_S } from '../../scenes/detect/sim';

/** Re-render a React panel a few times per second from the running simulation. */
export function useSimTick(hz = 6) {
  const [, set] = useState(0);
  useEffect(() => {
    const id = setInterval(() => set((n) => n + 1), 1000 / hz);
    return () => clearInterval(id);
  }, [hz]);
}

/* colour map: ink → teal → amber → white */
const LUT = (() => {
  const stops = [
    [0, [10, 13, 20]],
    [0.35, [20, 70, 95]],
    [0.6, [47, 181, 204]],
    [0.8, [245, 200, 75]],
    [1, [255, 250, 235]],
  ];
  const out = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const v = i / 255;
    let j = 0;
    while (j < stops.length - 2 && v > stops[j + 1][0]) j++;
    const [a, ca] = stops[j];
    const [b, cb] = stops[j + 1];
    const k = (v - a) / (b - a);
    for (let c = 0; c < 3; c++) out[i * 3 + c] = ca[c] + (cb[c] - ca[c]) * k;
  }
  return out;
})();

const TICKS = [250, 500, 1000, 2000, 3500];
const binOf = (f) => {
  let best = 0;
  MEL_CENTERS.forEach((c, i) => {
    if (Math.abs(c - f) < Math.abs(MEL_CENTERS[best] - f)) best = i;
  });
  return best;
};

/** Scrolling 64-band log-mel spectrogram with the current 2-s analysis window. */
export function Spectrogram({ simRef, height = 132 }) {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current;
    const g = c.getContext('2d');
    const img = g.createImageData(HISTORY_COLS, N_MELS);
    const off = document.createElement('canvas');
    off.width = HISTORY_COLS;
    off.height = N_MELS;
    const og = off.getContext('2d');
    let raf;
    const draw = () => {
      const S = simRef.current;
      const W = c.width;
      const H = c.height;
      for (let x = 0; x < HISTORY_COLS; x++) {
        const col = S.cols[(S.head + x) % HISTORY_COLS];
        for (let b = 0; b < N_MELS; b++) {
          const v = Math.round(col[b] * 255);
          const p = ((N_MELS - 1 - b) * HISTORY_COLS + x) * 4;
          img.data[p] = LUT[v * 3];
          img.data[p + 1] = LUT[v * 3 + 1];
          img.data[p + 2] = LUT[v * 3 + 2];
          img.data[p + 3] = 255;
        }
      }
      og.putImageData(img, 0, 0);
      g.imageSmoothingEnabled = true;
      g.drawImage(off, 0, 0, W, H - 8);
      // ground-truth strip: when an Aedes mosquito is within hearing range
      for (let x = 0; x < HISTORY_COLS; x++) {
        const tr = S.colTruth[(S.head + x) % HISTORY_COLS];
        g.fillStyle = tr ? '#ff6b7a' : '#1d2533';
        g.fillRect((x * W) / HISTORY_COLS, H - 5, W / HISTORY_COLS + 0.5, 5);
      }
      // current 2-s window bracket at the right edge
      const ww = ((WINDOW_S * COLS_PER_S) / HISTORY_COLS) * W;
      g.strokeStyle = S.eventOpen ? '#ff6b7a' : '#f5c84b';
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.strokeRect(W - ww + 1, 1, ww - 2, H - 11);
      g.setLineDash([]);
      // frequency ticks
      g.font = '10px JetBrains Mono, monospace';
      g.fillStyle = 'rgba(236,232,222,0.7)';
      for (const f of TICKS) {
        const y = (H - 8) * (1 - (binOf(f) + 0.5) / N_MELS);
        const txt = f >= 1000 ? `${f / 1000} kHz` : `${f} Hz`;
        g.fillStyle = 'rgba(7,9,15,0.6)';
        g.fillRect(0, y - 6, g.measureText(txt).width + 10, 12);
        g.fillStyle = 'rgba(236,232,222,0.8)';
        g.fillRect(0, y, 3, 1);
        g.fillText(txt, 5, y + 3);
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [simRef]);
  return <canvas ref={cv} width={640} height={height} className="h-auto w-full rounded-lg bg-ink-950" />;
}

/** CNN score per window (bars) against the decision threshold. */
export function ScoreChart({ simRef, height = 92 }) {
  const cv = useRef(null);
  useEffect(() => {
    const c = cv.current;
    const g = c.getContext('2d');
    let raf;
    const N = 30;
    const draw = () => {
      const S = simRef.current;
      const W = c.width;
      const H = c.height;
      g.clearRect(0, 0, W, H);
      const ws = S.windows.slice(-N);
      const bw = W / N;
      ws.forEach((w, i) => {
        const x = (N - ws.length + i) * bw;
        const h = w.score * (H - 6);
        g.fillStyle = w.positive ? (w.inEvent ? '#ff6b7a' : '#f5c84b') : '#3a4558';
        g.fillRect(x + 1.5, H - h, bw - 3, h);
        if (w.truth) {
          g.fillStyle = '#ff9aa5';
          g.fillRect(x + 1.5, H - 2, bw - 3, 2);
        }
      });
      const ty = H - S.threshold * (H - 6);
      g.strokeStyle = 'rgba(236,232,222,0.8)';
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(0, ty);
      g.lineTo(W, ty);
      g.stroke();
      g.setLineDash([]);
      g.font = '10px JetBrains Mono, monospace';
      g.fillStyle = 'rgba(236,232,222,0.8)';
      g.fillText(`threshold ${S.threshold.toFixed(2)}`, 4, Math.max(10, ty - 4));
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [simRef]);
  return <canvas ref={cv} width={640} height={height} className="h-auto w-full rounded-lg bg-ink-950" />;
}

/** The 2-of-3 rule on the three most recent windows. */
export function VoteStrip({ simRef }) {
  useSimTick(8);
  const S = simRef.current;
  const last = S.windows.slice(-3);
  while (last.length < 3) last.unshift(null);
  const votes = last.filter((w) => w?.positive).length;
  return (
    <div className="flex items-center gap-2">
      {last.map((w, i) => (
        <div
          key={i}
          className={`flex h-9 flex-1 flex-col items-center justify-center rounded-lg border font-mono text-[11px] ${
            !w ? 'border-white/8 text-bone-400' : w.positive ? 'border-buzz-300 bg-buzz-400/20 text-buzz-200' : 'border-white/10 bg-white/[0.03] text-bone-300'
          }`}
        >
          <span>{w ? w.score.toFixed(2) : '—'}</span>
          <span className="text-[9px] uppercase tracking-wider opacity-70">{w ? (w.positive ? 'positive' : 'negative') : ''}</span>
        </div>
      ))}
      <div className={`grid h-9 w-24 place-items-center rounded-lg text-center font-mono text-[11px] font-semibold ${votes >= 2 ? 'bg-vector-400 text-night-950' : 'bg-white/5 text-bone-300'}`}>
        {votes}/3 → {votes >= 2 ? 'EVENT' : 'no event'}
      </div>
    </div>
  );
}

/** Tail of the CSV detection log on the microSD. */
export function LogView({ simRef }) {
  useSimTick(4);
  const box = useRef(null);
  const S = simRef.current;
  const lines = S.log.slice(-14);
  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  });
  const download = () => {
    const blob = new Blob([S.log.join('\n') + '\n'], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'buzzguard_detections_simulated.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };
  return (
    <div>
      <div ref={box} className="scrollbar-thin max-h-44 overflow-auto rounded-lg bg-ink-950 p-2.5 font-mono text-[10.5px] leading-[1.6]">
        {lines.map((l, i) => (
          <div key={`${S.log.length}-${i}`} className={`whitespace-pre ${l.startsWith('event_id') ? 'text-aqua-300' : l.startsWith('#') ? 'text-bone-400' : 'text-bone-100'}`}>
            {l}
          </div>
        ))}
        {S.eventOpen && <div className="whitespace-pre text-vector-300">… event #{S.eventOpen.id} in progress</div>}
      </div>
      <button onClick={download} className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[11.5px] font-semibold text-bone-200 hover:bg-white/5">
        <Download className="h-3.5 w-3.5" /> Download CSV (simulated)
      </button>
    </div>
  );
}

/** Event-level evaluation, as in the semi-field protocol. */
export function StatsGrid({ simRef }) {
  useSimTick(3);
  const st = simRef.current.stats();
  const items = [
    ['Reference marks', st.refs, 'Aedes audible near inlet'],
    ['Detected', st.detected, 'event within ± 2 s'],
    ['Detection rate', st.rate == null ? '—' : `${Math.round(st.rate * 100)}%`, 'event level'],
    ['Logged events', st.events, 'CSV lines'],
    ['False alarms', st.falseAlarms, 'no reference mark'],
    ['False alarms / h', st.faPerHour.toFixed(1), 'at this sim time'],
  ];
  return (
    <div className="grid grid-cols-3 gap-1.5">
      {items.map(([k, v, s]) => (
        <div key={k} className="rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-2">
          <div className="font-display text-lg font-semibold leading-none text-bone-50">{v}</div>
          <div className="mt-1 text-[10.5px] font-semibold text-bone-200">{k}</div>
          <div className="text-[9.5px] text-bone-400">{s}</div>
        </div>
      ))}
    </div>
  );
}
