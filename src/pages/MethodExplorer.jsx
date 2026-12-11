import { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Workflow } from 'lucide-react';
import SceneCanvas from '../scenes/SceneCanvas';
import MethodScene from '../scenes/method/MethodScene';
import StageTimeline from '../components/StageTimeline';
import MethodInformation from '../components/MethodInformation';
import StepPlayer from '../components/StepPlayer';
import SceneControls from '../components/SceneControls';
import StageIcon from '../components/StageIcon';
import { methodStages, getMethodStage, TOTAL_METHOD } from '../data/method';
import { useStepPlayer } from '../hooks/useStepPlayer';
import { navigate } from '../hooks/useHashRoute';

export default function MethodExplorer({ stageId }) {
  const stage = getMethodStage(stageId);
  const player = useStepPlayer(stage.steps.length, { resetKey: `m-${stage.id}`, interval: 6000 });
  const [nonce, setNonce] = useState(0);
  const apiRef = useRef(null);
  const viewport = useRef(null);
  const goStage = (id) => navigate(`/method/${Math.min(TOTAL_METHOD, Math.max(1, id))}`);

  return (
    <div className="flex min-h-[100svh] flex-col pt-16 lg:h-[100svh]">
      <div className="relative h-1 w-full bg-white/5">
        <motion.div className="absolute inset-y-0 left-0 bg-gradient-to-r from-aqua-400 to-buzz-300" animate={{ width: `${(stage.id / TOTAL_METHOD) * 100}%` }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} />
      </div>

      <div className="lg:hidden">
        <StageTimeline current={stage.id} onSelect={goStage} orientation="horizontal" stages={methodStages} />
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <aside className="scrollbar-thin hidden w-[250px] shrink-0 overflow-y-auto border-r border-white/6 p-3 lg:block">
          <div className="mb-3 px-2">
            <div className="flex items-center gap-1.5 font-display text-[15px] font-semibold text-bone-50">
              <Workflow className="h-4 w-4 text-aqua-300" /> Methodology
            </div>
            <div className="text-[11px] leading-snug text-bone-400">Chapter 3 of the BuzzGuard proposal, step by step</div>
          </div>
          <StageTimeline current={stage.id} onSelect={goStage} stages={methodStages} />
          <a href="#/detect" className="mt-4 block rounded-2xl border border-white/8 bg-white/[0.03] px-3 py-3 text-[12px] leading-snug text-bone-300 hover:border-buzz-400/40 hover:text-bone-50">
            See preprocessing, scoring and logging running together → <span className="font-semibold text-buzz-300">Live Detection</span>
          </a>
        </aside>

        <main ref={viewport} className="relative h-[60svh] min-h-[380px] shrink-0 overflow-hidden bg-ink-900 lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink">
          <SceneCanvas camera={{ position: [0, 4, 9], fov: 42 }} target={[0, 1, 0]} minDistance={1} maxDistance={24} shadowSize={10} floorRadius={16} fog={[18, 40]} resetNonce={nonce} apiRef={apiRef}>
            <MethodScene key={stage.id} stageId={stage.id} step={player.step} />
          </SceneCanvas>

          <AnimatePresence>
            <motion.div
              key={stage.id}
              className="pointer-events-none absolute inset-0 grid place-items-center bg-ink-950"
              initial={{ opacity: 1 }}
              animate={{ opacity: 0 }}
              transition={{ duration: 0.9, delay: 0.15 }}
            >
              <div className="text-center">
                <div className="font-mono text-xs uppercase tracking-[0.3em] text-aqua-300">Part {stage.code}</div>
                <div className="mt-1 font-display text-2xl text-bone-50 sm:text-3xl">{stage.shortTitle}</div>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute left-3 top-3 sm:left-4 sm:top-4">
            <div className="glass flex items-center gap-3 rounded-2xl py-2 pl-2 pr-4">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-buzz-400 text-night-950">
                <StageIcon name={stage.icon} className="h-5 w-5" />
              </span>
              <div>
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-buzz-200">
                  Part {stage.code} · {stage.id} of {TOTAL_METHOD}
                </div>
                <div className="max-w-[46vw] truncate text-sm font-semibold text-bone-50 sm:max-w-none">{stage.shortTitle}</div>
              </div>
            </div>
          </div>

          <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
            <SceneControls apiRef={apiRef} onReset={() => setNonce((n) => n + 1)} fullscreenTarget={viewport} />
          </div>

          <div className="absolute inset-x-3 bottom-3 flex justify-center sm:inset-x-4 sm:bottom-4">
            <StepPlayer steps={stage.steps} {...player} />
          </div>
        </main>

        <section className="flex w-full shrink-0 flex-col border-l border-white/6 bg-ink-900/40 lg:w-[420px]">
          <div className="min-h-0 flex-1">
            <MethodInformation key={stage.id} stage={stage} step={player.step} onStepSelect={player.setStep} />
          </div>
          <div className="flex gap-2 border-t border-white/6 p-3">
            <button
              onClick={() => goStage(stage.id - 1)}
              disabled={stage.id === 1}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 px-3 py-2.5 text-sm font-semibold text-bone-100 transition hover:bg-white/5 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" /> Previous
            </button>
            <button
              onClick={() => goStage(stage.id + 1)}
              disabled={stage.id === TOTAL_METHOD}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-buzz-400 px-3 py-2.5 text-sm font-semibold text-night-950 transition hover:bg-buzz-300 disabled:opacity-35"
            >
              Next part <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
