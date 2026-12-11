import { Logo } from './StageIcon';

export default function Loader({ label = 'Warming up the acoustic sensor…' }) {
  return (
    <div className="grid h-full min-h-[50vh] w-full place-items-center">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <Logo className="h-14 w-14" />
          <span className="absolute -inset-2 animate-ping rounded-3xl border border-buzz-400/40" />
        </div>
        <span className="text-sm text-bone-300">{label}</span>
      </div>
    </div>
  );
}
