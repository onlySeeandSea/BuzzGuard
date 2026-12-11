import { Layers, Database, AudioWaveform, Brain, Gauge, FileText, ChartColumn, Circle } from 'lucide-react';

const ICONS = { layers: Layers, database: Database, waves: AudioWaveform, brain: Brain, gauge: Gauge, file: FileText, chart: ChartColumn };

export default function StageIcon({ name, className = 'h-5 w-5' }) {
  const I = ICONS[name] || Circle;
  return <I className={className} />;
}

/** BuzzGuard mark: a mosquito inside sound-wave arcs. */
export function Logo({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#141a25" />
      <rect x="0.75" y="0.75" width="62.5" height="62.5" rx="15.25" fill="none" stroke="#f5c84b" strokeOpacity=".35" strokeWidth="1.5" />
      <g fill="none" stroke="#5fd3e6" strokeLinecap="round" strokeWidth="2.6">
        <path d="M12 22a24 24 0 0 0 0 20" opacity=".55" />
        <path d="M18 26a15 15 0 0 0 0 12" />
        <path d="M52 22a24 24 0 0 1 0 20" opacity=".55" />
        <path d="M46 26a15 15 0 0 1 0 12" />
      </g>
      {/* wings */}
      <ellipse cx="27.5" cy="25" rx="3.4" ry="8.5" transform="rotate(-28 27.5 25)" fill="#ece8de" fillOpacity=".55" />
      <ellipse cx="36.5" cy="25" rx="3.4" ry="8.5" transform="rotate(28 36.5 25)" fill="#ece8de" fillOpacity=".55" />
      {/* banded abdomen */}
      <rect x="29.6" y="31" width="4.8" height="15" rx="2.4" fill="#0b0d12" stroke="#f7f5ef" strokeWidth="1" />
      <path d="M29.8 35.5h4.4M29.8 39.5h4.4M29.8 43.3h4.4" stroke="#f7f5ef" strokeWidth="1.2" />
      <circle cx="32" cy="29" r="3.3" fill="#0b0d12" stroke="#f5c84b" strokeWidth="1.2" />
      <path d="M32 26v-8" stroke="#f5c84b" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}
