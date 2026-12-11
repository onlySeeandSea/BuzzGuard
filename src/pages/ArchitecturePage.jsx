import { ChevronRight, ChevronDown, Printer } from 'lucide-react';
import Footer from '../components/Footer';

const STATUS = {
  proposed: { label: 'Proposed', cls: 'border-buzz-400/50 bg-buzz-400/10 text-buzz-200', note: 'in the thesis, to be built' },
  simulated: { label: 'Simulated', cls: 'border-aqua-400/50 bg-aqua-400/10 text-aqua-200', note: 'modelled on this website' },
  live: { label: 'Live', cls: 'border-[#7fe08f]/50 bg-[#7fe08f]/10 text-[#b9f2c2]', note: 'built and running' },
};

function Badge({ s }) {
  const v = STATUS[s];
  return <span className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] uppercase tracking-wider ${v.cls}`}>{v.label}</span>;
}

function Node({ title, sub, s, children }) {
  return (
    <div className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.03] p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="text-[13.5px] font-semibold leading-snug text-bone-50">{title}</div>
        {s && <Badge s={s} />}
      </div>
      {sub && <div className="mt-0.5 font-mono text-[11px] text-bone-400">{sub}</div>}
      {children && <div className="mt-2 text-[12.5px] leading-snug text-bone-300">{children}</div>}
    </div>
  );
}

function Flow({ children }) {
  const items = Array.isArray(children) ? children : [children];
  return (
    <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
      {items.map((c, i) => (
        <div key={i} className="contents">
          {c}
          {i < items.length - 1 && (
            <div className="flex shrink-0 justify-center text-bone-400">
              <ChevronRight className="hidden h-4 w-4 md:block" />
              <ChevronDown className="h-4 w-4 md:hidden" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

function Layer({ n, title, sub, children }) {
  return (
    <div className="grid gap-3 rounded-3xl border border-white/8 bg-ink-900/60 p-4 md:grid-cols-[180px_1fr] md:p-5">
      <div>
        <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-buzz-300">Layer {n}</div>
        <div className="font-display text-lg font-semibold text-bone-50">{title}</div>
        {sub && <div className="text-[12px] text-bone-400">{sub}</div>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{children}</div>
    </div>
  );
}

function Section({ n, title, sub, children }) {
  return (
    <section className="break-inside-avoid py-10">
      <div className="mb-5 flex items-baseline gap-3">
        <span className="font-mono text-sm text-buzz-300">{n}</span>
        <div>
          <h2 className="font-display text-2xl font-semibold text-bone-50 sm:text-3xl">{title}</h2>
          {sub && <p className="mt-1 max-w-3xl text-[14px] text-bone-300">{sub}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

function Steps({ title, items }) {
  return (
    <div className="rounded-3xl border border-white/8 bg-white/[0.02] p-5">
      <div className="text-[15px] font-semibold text-bone-50">{title}</div>
      <ol className="mt-3 space-y-2">
        {items.map((t, i) => (
          <li key={i} className="flex gap-3 text-[13px] leading-snug text-bone-300">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-buzz-400 font-mono text-[10px] font-bold text-night-950">{i + 1}</span>
            <span dangerouslySetInnerHTML={{ __html: t }} />
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function ArchitecturePage() {
  return (
    <div className="pt-16">
      <main className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="flex flex-col gap-4 border-b border-white/8 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-buzz-300">BuzzGuard · Aedes aegypti · 3D + Edge AI</div>
            <h1 className="mt-2 font-display text-4xl font-semibold text-bone-50 sm:text-5xl">System Architecture</h1>
            <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-bone-300">
              The BuzzGuard device and its training pipeline as proposed in Chapter 3, and how this interactive website models them. The website runs entirely in the browser: no backend server or database.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="flex flex-wrap gap-2">
              {Object.entries(STATUS).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1.5 text-[11.5px] text-bone-300">
                  <Badge s={k} /> {v.note}
                </span>
              ))}
            </div>
            <button onClick={() => window.print()} className="inline-flex items-center gap-1.5 rounded-full border border-white/10 px-3 py-1.5 text-[12px] font-semibold text-bone-200 hover:bg-white/5 print:hidden">
              <Printer className="h-3.5 w-3.5" /> Print / save as PDF
            </button>
          </div>
        </header>

        <nav className="flex flex-wrap gap-2 py-5 text-[12.5px] print:hidden">
          {['1 · Device', '2 · Training & deployment', '3 · Website', '4 · Runtime flows'].map((t, i) => (
            <a key={t} href={`#/architecture`} onClick={(e) => { e.preventDefault(); document.getElementById(`s${i + 1}`)?.scrollIntoView({ behavior: 'smooth' }); }} className="rounded-full border border-white/10 bg-white/5 px-3 py-1.5 font-semibold text-bone-200 hover:bg-white/10">
              {t}
            </a>
          ))}
        </nav>

        <div id="s1">
          <Section n="1" title="BuzzGuard device" sub="A standalone, battery-powered acoustic sensing node. Every stage runs on the Raspberry Pi; nothing leaves the device.">
            <div className="space-y-3">
              <Layer n={1} title="Sensing" sub="what reaches the device">
                <Node title="Acoustic enclosure" sub="3D-printed / acrylic · open-cell foam" s="proposed">Single mesh-covered inlet aligned with the mic port; soft mount; limits wind and room noise.</Node>
                <Node title="INMP441 MEMS microphone" sub="I2S · 24-bit · 61 dBA SNR · 60 Hz–15 kHz" s="proposed">SCK → GPIO18 · WS → GPIO19 · SD → GPIO20 · VDD 3.3 V · GND and L/R to ground (left channel).</Node>
                <Node title="DS3231 real-time clock" sub="I2C · battery backup" s="proposed">Keeps timestamps correct offline and after power loss.</Node>
              </Layer>
              <Layer n={2} title="Processing" sub="Raspberry Pi 4 Model B · Python 3 · Raspberry Pi OS">
                <Node title="ALSA capture" sub="16 kHz">I2S enabled in the OS configuration; the mic is a standard capture device.</Node>
                <Node title="Preprocessing" sub="8 kHz · band-pass 100–3,500 Hz">2-s windows, 1-s hop → log-mel, 64 bands, FFT 512, hop 128 → ≈ 64 × 126.</Node>
                <Node title="TensorFlow Lite CNN" sub="quantized · 3 conv blocks · sigmoid">Probability that the window holds Aedes aegypti.</Node>
                <Node title="Decision rule" sub="threshold · ≥ 2 of last 3 windows">Short noises cannot trigger an event; consecutive positives merge into one event.</Node>
                <Node title="Supervisor" sub="autostart · restart after fault">Status line at fixed intervals exposes gaps in operation.</Node>
              </Layer>
              <Layer n={3} title="Storage & power" sub="offline by design">
                <Node title="microSD 32 GB, Class 10" sub="OS · model · logs" s="proposed">
                  <span className="font-mono text-[11px] text-aqua-200">event_id, ISO 8601 time, duration, peak & mean confidence, model version</span>
                </Node>
                <Node title="Raw audio of events" sub="testing only">Lets detections be checked by listening and viewing spectrograms.</Node>
                <Node title="USB-C power bank" sub="5 V · 3 A" s="proposed">Power draw and runtime measured with inference running.</Node>
              </Layer>
            </div>
          </Section>
        </div>

        <div id="s2">
          <Section n="2" title="Training & deployment pipeline" sub="Training happens once on a computer; only the converted model goes onto the device.">
            <Flow>
              <Node title="Audio sources" s="proposed">HumBugDB [7] · ESC-50 [14] · prototype recordings (lab cage, background noise)</Node>
              <Node title="Label & split">2-s segments verified by two researchers · 70 : 15 : 15 by session · untouched prototype test set</Node>
              <Node title="Train (computer)" sub="TensorFlow / Keras">Adam 0.001 · BCE · batch 32 · class weights · augmentation · early stopping · threshold from validation</Node>
              <Node title="Convert" sub="TensorFlow Lite">post-training quantization; accuracy and size vs original</Node>
              <Node title="Deploy & evaluate">Raspberry Pi · offline test · on-device speed · semi-field trials → refine</Node>
            </Flow>
          </Section>
        </div>

        <div id="s3">
          <Section n="3" title="Website architecture" sub="A static single-page app with a WebGL 3D engine — the same stack as the KABUTETE site. Each page loads only when visited.">
            <div className="space-y-3">
              <Layer n={1} title="Users" sub="any modern browser">
                <Node title="Panel & reviewers" sub="live demo" />
                <Node title="Research team" sub="Mapúa University" />
                <Node title="Health workers & students" sub="desktop · tablet · phone" />
              </Layer>
              <Layer n={2} title="Hosting" sub="static files over HTTPS">
                <Node title="Vercel" sub="static CDN" s="live" />
                <Node title="GitHub" sub="onlySeeandSea/BuzzGuard" s="live" />
                <Node title="Google Fonts" sub="Fraunces · Inter · JetBrains Mono" />
              </Layer>
              <Layer n={3} title="App shell" sub="React 19 · Vite 8 · Tailwind 4 · Framer Motion">
                <Node title="Hash router" sub="useHashRoute · #/page/param" />
                <Node title="Lazy pages" sub="React.lazy + Suspense" />
                <Node title="Step player" sub="useStepPlayer · auto-play" />
              </Layer>
              <Layer n={4} title="Pages" sub="5 routes">
                <Node title="Landing" sub="#/ · 3D hero" />
                <Node title="3D Device Lab" sub="#/lab · 6 parts · 10 wires" />
                <Node title="Live Detection" sub="#/detect · semi-field sim" s="simulated" />
                <Node title="Methodology" sub="#/method/1–7" />
                <Node title="Architecture" sub="#/architecture" />
              </Layer>
              <Layer n={5} title="3D engine" sub="Three.js · React Three Fiber · Drei">
                <Node title="Procedural models" sub="Aedes aegypti · Raspberry Pi 4 · INMP441 · DS3231 · enclosure" />
                <Node title="Scenes" sub="Hero · DeviceLab · Detect · 7 method parts" />
                <Node title="Canvas & camera" sub="CameraRig flyTo · DomLabel · adaptive pixel ratio" />
              </Layer>
              <Layer n={6} title="Content & data" sub="static JS modules">
                <Node title="project.js · hardware.js · method.js" sub="from Chapter1-3_Draft_updated.docx" />
                <Node title="detect/sim.js" sub="synthetic log-mel, scoring, 2-of-3, CSV" s="simulated" />
                <Node title="Panels" sub="canvas spectrogram · score chart · log · stats · Web Audio" s="simulated" />
              </Layer>
            </div>
          </Section>
        </div>

        <div id="s4">
          <Section n="4" title="Key runtime flows" sub="What happens when someone uses the site.">
            <div className="grid gap-3 lg:grid-cols-2">
              <Steps
                title="Running the live detection simulation"
                items={[
                  '<code>sim.js</code> moves each simulated mosquito; loudness at the inlet falls off with distance.',
                  'Every 16 ms of sim time it synthesises one 64-band log-mel column (wingbeat harmonics + chosen noise), band-limited to 100–3,500 Hz.',
                  'Every simulated second it scores the last 2 s, applies the threshold and the 2-of-3 rule, and opens, extends or closes an event.',
                  'Closed events become CSV lines with an ISO 8601 time from the simulated DS3231; a status line is added every minute.',
                  'Events are compared with reference marks (mosquito within range) using the ± 2 s rule to give detection rate and false alarms per hour.',
                ]}
              />
              <Steps
                title="Opening a methodology part"
                items={[
                  'The hash changes to <code>#/method/4</code>; <code>useHashRoute</code> picks the Methodology page.',
                  'The page chunk and the Three.js bundle load once, then stay cached.',
                  '<code>MethodScene</code> mounts the CNN scene; <code>useStepPlayer</code> starts at step 1 and auto-advances.',
                  'Each step flies the camera to its view; active blocks glow and labels update.',
                  'The information panel shows the matching text, tables and equations from Chapter 3.',
                ]}
              />
            </div>
          </Section>
        </div>
      </main>
      <Footer />
    </div>
  );
}
