import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';

/** Bottom overlay that plays a stage's step-by-step 3D animation. */
export default function StepPlayer({ steps, step, playing, setPlaying, setStep }) {
  const s = steps[step];
  return (
    <div className="glass flex w-full max-w-2xl items-center gap-2 rounded-2xl p-2 sm:gap-3 sm:p-2.5">
      <button onClick={() => setStep(step - 1)} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-bone-100 hover:bg-white/10" aria-label="Previous step">
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={() => setPlaying((p) => !p)}
        className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-buzz-400 text-night-950 hover:bg-buzz-300"
        aria-label={playing ? 'Pause animation' : 'Play animation'}
      >
        {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="ml-0.5 h-4 w-4 fill-current" />}
      </button>
      <div className="min-w-0 flex-1">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-buzz-300">
              Step {step + 1} of {steps.length}
            </div>
            <div className="truncate text-[13.5px] font-semibold text-bone-50 sm:text-sm">{s.title}</div>
          </motion.div>
        </AnimatePresence>
        <div className="mt-1.5 flex gap-1">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              aria-label={`Go to step ${i + 1}`}
              className={`h-1.5 flex-1 rounded-full transition-colors ${i === step ? 'bg-buzz-400' : i < step ? 'bg-buzz-400/40' : 'bg-white/12 hover:bg-white/25'}`}
            />
          ))}
        </div>
      </div>
      <button onClick={() => setStep(step + 1)} className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-bone-100 hover:bg-white/10" aria-label="Next step">
        <ChevronRight className="h-5 w-5" />
      </button>
    </div>
  );
}
