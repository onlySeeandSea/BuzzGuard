import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { methodStages } from '../data/method';
import StageIcon from './StageIcon';

/**
 * Interactive cultivation timeline.
 * orientation 'vertical' (sidebar) or 'horizontal' (mobile chip strip).
 */
export default function StageTimeline({ current, onSelect, orientation = 'vertical', stages = methodStages, kicker = (s) => `Part ${s.code}` }) {
  const activeRef = useRef(null);
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
  }, [current]);

  if (orientation === 'horizontal') {
    return (
      <div className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3">
        {stages.map((s) => {
          const active = s.id === current;
          const done = s.id < current;
          return (
            <button
              key={s.id}
              ref={active ? activeRef : null}
              onClick={() => onSelect(s.id)}
              className={`flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                active
                  ? 'border-buzz-300 bg-buzz-400 text-night-950'
                  : done
                    ? 'border-buzz-400/30 bg-night-800/60 text-buzz-200'
                    : 'border-white/10 bg-white/5 text-bone-200'
              }`}
            >
              <span className="font-mono">{s.code}</span>
              <span>{s.shortTitle}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <ol className="relative space-y-1">
      <div className="absolute bottom-6 left-[27px] top-6 w-px bg-gradient-to-b from-buzz-400/50 via-white/10 to-white/5" />
      {stages.map((s) => {
        const active = s.id === current;
        const done = s.id < current;
        return (
          <li key={s.id}>
            <button
              ref={active ? activeRef : null}
              onClick={() => onSelect(s.id)}
              className={`group relative flex w-full items-center gap-3 rounded-2xl px-2.5 py-2.5 text-left transition-colors ${
                active ? 'bg-buzz-400/12' : 'hover:bg-white/[0.04]'
              }`}
            >
              {active && <motion.span layoutId="timeline-active" className="absolute inset-0 rounded-2xl border border-buzz-400/40 bg-buzz-400/10" />}
              <span
                className={`relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-xl border transition-all ${
                  active
                    ? 'border-buzz-300 bg-buzz-400 text-night-950 shadow-[0_0_20px_rgba(245,200,75,0.45)]'
                    : done
                      ? 'border-buzz-400/40 bg-night-700 text-buzz-200'
                      : 'border-white/10 bg-ink-800 text-bone-300 group-hover:text-bone-100'
                }`}
              >
                {done ? <Check className="h-4 w-4" /> : <StageIcon name={s.icon} className="h-4 w-4" />}
              </span>
              <span className="relative z-10 min-w-0">
                <span className={`block font-mono text-[10px] uppercase tracking-[0.18em] ${active ? 'text-buzz-300' : 'text-bone-400'}`}>
                  {kicker(s)}
                </span>
                <span className={`block truncate text-[13.5px] font-semibold ${active ? 'text-bone-50' : 'text-bone-200'}`}>{s.shortTitle}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
