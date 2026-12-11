import { useRef, useState } from 'react';
import { Play, Pause, RotateCcw, Volume2, VolumeX, Bug, Info } from 'lucide-react';
import SceneCanvas from '../scenes/SceneCanvas';
import DetectScene, { DETECT_VIEWS } from '../scenes/detect/DetectScene';
import SceneControls from '../components/SceneControls';
import { createDetectSim, NOISES, AUDIBLE_RANGE } from '../scenes/detect/sim';
import { Spectrogram, ScoreChart, VoteStrip, LogView, StatsGrid, useSimTick } from '../components/detect/Panels';
import { useListen } from '../components/detect/useListen';

function Card({ title, kicker, children, right }) {
  return (
    <div className="rounded-2xl border border-white/8 bg-white/[0.025] p-3">
      <div className="mb-2 flex items-end justify-between gap-2">
        <div>
          {kicker && <div className="font-mono text-[9.5px] uppercase tracking-[0.2em] text-aqua-300">{kicker}</div>}
          <div className="text-[13px] font-semibold text-bone-50">{title}</div>
        </div>
        {right}
      </div>
      {children}
    </div>
  );
}

function Clock({ simRef }) {
  useSimTick(4);
  const S = simRef.current;
  return (
    <div className="text-right">
      <div className="font-mono text-[12px] text-bone-50">{S.clock().slice(11, 19)}</div>
      <div className="font-mono text-[9.5px] uppercase tracking-wider text-bone-400">DS3231 · t = {Math.floor(S.t)} s</div>
    </div>
  );
}

function LevelMeter({ simRef }) {
  useSimTick(10);
  const S = simRef.current;
  const a = Math.min(1, S.level / 0.6);
  return (
    <div className="glass pointer-events-none flex items-center gap-3 rounded-2xl px-3 py-2">
      <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-aqua-200">Aedes sound at inlet</div>
      <div className="h-2 w-28 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-gradient-to-r from-aqua-400 to-vector-400 transition-[width] duration-100" style={{ width: `${a * 100}%` }} />
      </div>
      <div className={`font-mono text-[10px] font-semibold ${S.eventOpen ? 'text-vector-300' : 'text-bone-400'}`}>{S.eventOpen ? `EVENT #${S.eventOpen.id}` : 'listening'}</div>
    </div>
  );
}

export default function DetectPage() {
  const simRef = useRef(null);
  if (!simRef.current) simRef.current = createDetectSim({ released: 6 });
  const [released, setReleased] = useState(6);
  const [noise, setNoise] = useState('quiet');
  const [other, setOther] = useState(false);
  const [threshold, setThreshold] = useState(0.5);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [listen, setListen] = useState(false);
  const [showRange, setShowRange] = useState(true);
  const [viewKey, setViewKey] = useState('overview');
  const [runId, setRunId] = useState(0);
  const [nonce, setNonce] = useState(0);
  const apiRef = useRef(null);
  const viewport = useRef(null);
  useListen(simRef, listen);

  const apply = (fn) => fn(simRef.current);
  const reset = () => {
    simRef.current = createDetectSim({ released, noise, otherInsects: other, threshold });
    simRef.current.speed = speed;
    setPaused(false);
    setRunId((n) => n + 1);
  };
  const chip = (active) =>
    `rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition ${active ? 'border-buzz-300 bg-buzz-400 text-night-950' : 'border-white/10 bg-white/5 text-bone-200 hover:bg-white/10'}`;

  return (
    <div className="flex min-h-[100svh] flex-col pt-16 lg:h-[100svh]">
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <main ref={viewport} className="relative h-[60svh] min-h-[380px] shrink-0 overflow-hidden bg-ink-900 lg:h-auto lg:min-h-0 lg:flex-1 lg:shrink">
          <SceneCanvas
            key={runId}
            camera={{ position: DETECT_VIEWS.overview.position, fov: 42 }}
            target={DETECT_VIEWS.overview.target}
            minDistance={0.4}
            maxDistance={14}
            shadowSize={6}
            floorRadius={12}
            fog={[12, 30]}
            resetNonce={nonce}
            apiRef={apiRef}
          >
            <DetectScene simRef={simRef} released={released} otherInsects={other} noise={noise} showRange={showRange} view={DETECT_VIEWS[viewKey]} />
          </SceneCanvas>

          <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-2 sm:left-4 sm:top-4">
            <div className="glass pointer-events-auto max-w-[min(520px,calc(100vw-90px))] rounded-2xl p-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-vector-300">Live detection · simulated semi-field trial</div>
              <h1 className="font-display text-lg font-semibold text-bone-50 sm:text-xl">Release mosquitoes, add noise, watch BuzzGuard decide</h1>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {Object.keys(DETECT_VIEWS).map((k) => (
                  <button key={k} onClick={() => setViewKey(k)} className={chip(viewKey === k)}>
                    {k === 'overview' ? 'Enclosure' : k === 'device' ? 'Device close-up' : 'Top view'}
                  </button>
                ))}
                <button onClick={() => setShowRange((v) => !v)} className={chip(showRange)}>
                  Hearing range
                </button>
              </div>
            </div>
            <LevelMeter simRef={simRef} />
          </div>

          <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
            <SceneControls apiRef={apiRef} onReset={() => setNonce((n) => n + 1)} fullscreenTarget={viewport} />
          </div>

          <div className="glass absolute bottom-4 left-4 hidden max-w-[620px] rounded-2xl px-3 py-2 text-[11.5px] leading-snug text-bone-300 sm:block">
            <Info className="mr-1.5 inline h-3.5 w-3.5 text-buzz-300" />
            Sound, wingbeat frequencies and CNN scores here are simulated for illustration — they are not results. The processing chain (8 kHz, band-pass, 2-s windows every second, 64-band log-mel, threshold, 2-of-3 rule, CSV) follows Chapter 3. Hearing range is set to {AUDIBLE_RANGE} m; the study will measure the real one. Insects drawn enlarged.
          </div>
        </main>

        <section className="scrollbar-thin flex w-full shrink-0 flex-col gap-2.5 overflow-y-auto border-l border-white/6 bg-ink-900/40 p-3 lg:w-[460px]">
          {/* run controls */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setPaused((p) => !p);
                apply((s) => (s.paused = !paused));
              }}
              className="grid h-10 w-10 place-items-center rounded-xl bg-buzz-400 text-night-950 hover:bg-buzz-300"
              aria-label={paused ? 'Resume' : 'Pause'}
            >
              {paused ? <Play className="ml-0.5 h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
            </button>
            <button onClick={reset} className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 text-bone-100 hover:bg-white/5" aria-label="Restart trial" title="Restart trial">
              <RotateCcw className="h-4 w-4" />
            </button>
            <div className="flex rounded-xl border border-white/10 p-0.5">
              {[1, 4].map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    setSpeed(v);
                    apply((s) => (s.speed = v));
                  }}
                  className={`rounded-lg px-2.5 py-1.5 font-mono text-[11.5px] font-semibold ${speed === v ? 'bg-white/10 text-bone-50' : 'text-bone-400'}`}
                >
                  {v}×
                </button>
              ))}
            </div>
            <button onClick={() => setListen((l) => !l)} className={`flex h-10 items-center gap-1.5 rounded-xl border px-3 text-[12px] font-semibold ${listen ? 'border-aqua-300 bg-aqua-400/15 text-aqua-200' : 'border-white/10 text-bone-200 hover:bg-white/5'}`} title="Synthetic audio, not a recording">
              {listen ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />} Listen
            </button>
            <div className="ml-auto">
              <Clock simRef={simRef} />
            </div>
          </div>

          <p className="rounded-xl border border-white/8 bg-white/[0.02] px-3 py-2 text-[11px] leading-snug text-bone-400 sm:hidden">
            <Info className="mr-1 inline h-3.5 w-3.5 text-buzz-300" />
            Sound and CNN scores are simulated for illustration, not results. The processing chain follows Chapter 3.
          </p>
          <Card kicker="Trial setup" title="What is in the enclosure">
            <label className="block">
              <div className="flex justify-between text-[12px] text-bone-200">
                <span>Released Aedes aegypti</span>
                <span className="font-mono text-buzz-200">{released === 0 ? '0 · control trial' : released}</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={released}
                onChange={(e) => {
                  const n = +e.target.value;
                  setReleased(n);
                  apply((s) => s.setReleased(n));
                }}
                className="mt-1 w-full accent-[#f5c84b]"
              />
            </label>
            <div className="mt-2 text-[12px] text-bone-200">Background noise</div>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {Object.entries(NOISES).map(([k, v]) => (
                <button
                  key={k}
                  onClick={() => {
                    setNoise(k);
                    apply((s) => (s.noise = k));
                  }}
                  className={chip(noise === k)}
                >
                  {v.label}
                </button>
              ))}
              <button
                onClick={() => {
                  setOther((o) => !o);
                  apply((s) => (s.otherInsects = !other));
                }}
                className={chip(other)}
              >
                <Bug className="mr-1 inline h-3.5 w-3.5" />
                Other flying insect
              </button>
            </div>
            <label className="mt-3 block">
              <div className="flex justify-between text-[12px] text-bone-200">
                <span>Decision threshold</span>
                <span className="font-mono text-buzz-200">{threshold.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.1}
                max={0.9}
                step={0.05}
                value={threshold}
                onChange={(e) => {
                  const v = +e.target.value;
                  setThreshold(v);
                  apply((s) => (s.threshold = v));
                }}
                className="mt-1 w-full accent-[#f5c84b]"
              />
              <div className="text-[10.5px] text-bone-400">In the study the threshold is chosen on the validation set, then fixed.</div>
            </label>
          </Card>

          <Card kicker="Preprocessing" title="Log-mel spectrogram · 64 bands, 0–4 kHz" right={<span className="font-mono text-[10px] text-bone-400">≈ 5 s</span>}>
            <Spectrogram simRef={simRef} />
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-bone-400">
              <span>
                <span className="mr-1 inline-block h-2 w-3 rounded-sm border border-buzz-400 align-middle" />
                current 2-s window
              </span>
              <span>
                <span className="mr-1 inline-block h-2 w-3 rounded-sm bg-vector-400 align-middle" />
                reference: Aedes within range
              </span>
            </div>
          </Card>

          <Card kicker="CNN · TensorFlow Lite" title="Score per window (1-s hop)">
            <ScoreChart simRef={simRef} />
            <div className="mt-2">
              <VoteStrip simRef={simRef} />
            </div>
          </Card>

          <Card kicker="Offline logging" title="detections.csv on the microSD">
            <LogView simRef={simRef} />
          </Card>

          <Card kicker="Evaluation" title="Event-level results of this run">
            <StatsGrid simRef={simRef} />
            <p className="mt-2 text-[10.5px] leading-snug text-bone-400">
              As in the semi-field protocol: a logged detection counts as correct within 2 s of a reference mark; detections without one are false alarms. Try 0 released (control trial), then add speech or another insect.
            </p>
          </Card>
        </section>
      </div>
    </div>
  );
}
