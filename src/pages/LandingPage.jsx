import { motion } from 'framer-motion';
import { ArrowRight, Microscope, Radar, Workflow, Network, Mic, AudioWaveform, Brain, HardDrive, WifiOff, Check, Minus } from 'lucide-react';
import SceneCanvas from '../scenes/SceneCanvas';
import HeroScene from '../scenes/HeroScene';
import Footer from '../components/Footer';
import { PROJECT, KEY_NUMBERS, CONTEXT, REFERENCES } from '../data/project';

const fade = { initial: { opacity: 0, y: 16 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: '-60px' }, transition: { duration: 0.5 } };

const PIPELINE = [
  { icon: Mic, title: 'Listen', text: 'An INMP441 MEMS microphone behind a mesh inlet captures sound at 16 kHz inside a foam-lined enclosure.', tag: 'Hardware' },
  { icon: AudioWaveform, title: 'See the sound', text: 'Resample to 8 kHz, band-pass 100–3,500 Hz, cut 2-s windows every second, turn each into a 64 × 126 log-mel spectrogram.', tag: 'Preprocessing' },
  { icon: Brain, title: 'Decide', text: 'A compact CNN running in TensorFlow Lite scores each window. Two of the last three windows must agree before an event is declared.', tag: 'On-device AI' },
  { icon: HardDrive, title: 'Log', text: 'Each event is written to a CSV on the microSD with an ISO 8601 timestamp from the DS3231 clock — no internet at any step.', tag: 'Offline logging' },
];

const PRIOR = [
  { who: 'Mukundarajan et al.', year: '2017', what: 'Ordinary phone microphones record wingbeats; species identified for about two-thirds of recordings [6].' },
  { who: 'Kiskin et al. · HumBugDB', year: '2021', what: 'About 20 hours of labelled free-flight audio, 36 species annotated across 18 hours [7].' },
  { who: 'Trivedi & Shroff', year: '2021', what: 'Edge Impulse model on an Arduino Nano 33 BLE Sense: 88.3% accuracy with spectrogram features [8].' },
  { who: 'Dinh et al.', year: '—', what: 'Most audio systems assume clean audio and one species; proposed a CO₂-baited smart trap with onboard classification [5].' },
  { who: 'University TinyML device', year: '2026', what: 'Identifies mosquito species within seconds without internet access [9].' },
];

const EXPLORE = [
  { href: '#/lab', icon: Microscope, title: '3D Device Lab', text: 'Take the node apart: Raspberry Pi 4, INMP441, DS3231, microSD, power bank and the acoustic enclosure — with every wire to its GPIO pin.', color: 'text-buzz-300' },
  { href: '#/detect', icon: Radar, title: 'Live Detection', text: 'Release mosquitoes in a semi-field enclosure, add fan, rain or speech, and watch the spectrogram, CNN scores, 2-of-3 rule and CSV log react.', color: 'text-vector-300' },
  { href: '#/method/1', icon: Workflow, title: 'Methodology', text: 'Chapter 3 step by step: research design, data gathering, preprocessing, the CNN, training, deployment and evaluation.', color: 'text-aqua-300' },
  { href: '#/architecture', icon: Network, title: 'System Architecture', text: 'How the BuzzGuard device, its training pipeline and this website fit together.', color: 'text-bone-100' },
];

function SectionHead({ kicker, title, children }) {
  return (
    <motion.div {...fade} className="max-w-3xl">
      <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-buzz-300">{kicker}</div>
      <h2 className="mt-2 font-display text-3xl font-semibold text-bone-50 sm:text-4xl">{title}</h2>
      {children && <p className="mt-3 text-[15px] leading-relaxed text-bone-300">{children}</p>}
    </motion.div>
  );
}

export default function LandingPage() {
  return (
    <div>
      {/* hero */}
      <section className="relative h-[100svh] min-h-[620px] overflow-hidden pt-16">
        <div className="aurora-blob left-[55%] top-[10%] h-[420px] w-[420px] bg-aqua-500/40" />
        <div className="aurora-blob left-[70%] top-[45%] h-[360px] w-[360px] bg-buzz-500/30" style={{ animationDelay: '-6s' }} />
        <div className="absolute inset-0 pt-16">
          <SceneCanvas camera={{ position: [3.1, 1.55, 5.3], fov: 34 }} target={[-1.0, 0.5, 0.5]} minDistance={2} maxDistance={9} floorRadius={8} fog={[7, 16]} enablePan={false} transparent watermark={false}>
            <HeroScene />
          </SceneCanvas>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-ink-950 via-ink-950/75 to-transparent" />
        <div className="pointer-events-none relative mx-auto flex h-full max-w-7xl items-center px-5 sm:px-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }} className="pointer-events-auto max-w-xl">
            <div className="font-mono text-[11px] uppercase tracking-[0.24em] text-buzz-300">Thesis proposal · {PROJECT.school}</div>
            <h1 className="mt-3 font-display text-5xl font-bold leading-[1.02] text-bone-50 sm:text-7xl">
              Buzz<span className="text-gradient">Guard</span>
            </h1>
            <p className="mt-4 text-lg leading-relaxed text-bone-200 sm:text-xl">
              Identifying dengue-carrying <em className="font-display not-italic text-buzz-200">Aedes aegypti</em> from the sound of their wings — in real time, on a Raspberry Pi, with no internet.
            </p>
            <div className="stripe-rule mt-6 w-40" />
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#/detect" className="inline-flex items-center gap-2 rounded-full bg-buzz-400 px-5 py-3 text-sm font-semibold text-night-950 shadow-[0_0_30px_rgba(245,200,75,0.35)] hover:bg-buzz-300">
                <Radar className="h-4 w-4" /> Watch it detect
              </a>
              <a href="#/lab" className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-bone-50 hover:bg-white/10">
                <Microscope className="h-4 w-4" /> Explore the device
              </a>
            </div>
            <p className="mt-6 text-[12px] text-bone-400">Drag the scene to look around · mosquito drawn enlarged</p>
          </motion.div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* key numbers */}
        <section className="-mt-10 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {KEY_NUMBERS.map((k) => (
            <motion.div {...fade} key={k.label} className="glass rounded-2xl p-5">
              <div className="font-display text-3xl font-semibold text-bone-50">{k.value}</div>
              <div className="mt-1 text-[13px] font-semibold text-bone-200">{k.label}</div>
              <div className="font-mono text-[11px] text-bone-400">{k.sub}</div>
            </motion.div>
          ))}
        </section>

        {/* why */}
        <section className="py-20">
          <SectionHead kicker="Why it matters" title="Dengue control depends on knowing where the mosquitoes are">
            Dengue is spread by the day-biting mosquitoes Aedes aegypti and Aedes albopictus. Conventional vector surveillance relies on trapping and laboratory identification — slow and labour-intensive — and many monitoring tools need cloud processing or a connection that rural barangays cannot reliably provide.
          </SectionHead>
          <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {CONTEXT.map((c) => (
              <motion.div {...fade} key={c.label} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5">
                <div className="font-display text-3xl font-semibold text-vector-300">{c.value}</div>
                <div className="mt-1 text-[13px] text-bone-200">{c.label}</div>
                <div className="mt-1 font-mono text-[11px] text-bone-400">{c.sub}</div>
              </motion.div>
            ))}
          </div>
          <motion.blockquote {...fade} className="mt-8 rounded-3xl border border-buzz-400/25 bg-buzz-400/[0.06] p-6 sm:p-8">
            <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-buzz-300">Research problem</div>
            <p className="mt-2 font-display text-lg leading-relaxed text-bone-50 sm:text-xl">{PROJECT.problem}</p>
          </motion.blockquote>
        </section>

        {/* pipeline */}
        <section className="py-10">
          <SectionHead kicker="How it works" title="From a buzz to a timestamped record in four steps" />
          <div className="mt-8 grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {PIPELINE.map((p, i) => (
              <motion.div {...fade} transition={{ duration: 0.5, delay: i * 0.08 }} key={p.title} className="glass relative rounded-3xl p-6">
                <div className="flex items-center justify-between">
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-buzz-400 text-night-950">
                    <p.icon className="h-5 w-5" />
                  </span>
                  <span className="font-mono text-[11px] text-bone-400">0{i + 1}</span>
                </div>
                <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-aqua-300">{p.tag}</div>
                <h3 className="mt-1 text-lg font-semibold text-bone-50">{p.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-bone-300">{p.text}</p>
              </motion.div>
            ))}
          </div>
          <motion.div {...fade} className="mt-4 flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-5 py-4 text-[13.5px] text-bone-300">
            <WifiOff className="h-5 w-5 shrink-0 text-aqua-300" />
            Everything above runs on the device. There is no cloud service and no network connection anywhere in the loop.
          </motion.div>
        </section>

        {/* aim & objectives */}
        <section className="py-20">
          <SectionHead kicker="Aim & objectives" title="A standalone Edge-AI vector monitor">
            {PROJECT.aim}
          </SectionHead>
          <div className="mt-8 grid gap-3 lg:grid-cols-3">
            {PROJECT.objectives.map((o, i) => (
              <motion.a
                {...fade}
                key={o}
                href={['#/lab', '#/method/4', '#/method/6'][i]}
                className="group rounded-3xl border border-white/8 bg-white/[0.03] p-6 transition hover:border-buzz-400/40 hover:bg-white/[0.05]"
              >
                <div className="font-display text-4xl font-semibold text-buzz-300/80">{i + 1}</div>
                <p className="mt-3 text-[14.5px] leading-relaxed text-bone-100">{o}</p>
                <div className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-aqua-300">
                  {['See the prototype', 'See the CNN', 'See the logger'][i]} <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </div>
              </motion.a>
            ))}
          </div>
        </section>

        {/* gap */}
        <section className="py-10">
          <SectionHead kicker="Related work" title="What exists, and the gap BuzzGuard fills" />
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
            <ol className="relative space-y-5 border-l border-white/10 pl-6">
              {PRIOR.map((p) => (
                <motion.li {...fade} key={p.who} className="relative">
                  <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-aqua-400 bg-ink-950" />
                  <div className="font-mono text-[11px] text-aqua-300">{p.year}</div>
                  <div className="text-[14.5px] font-semibold text-bone-50">{p.who}</div>
                  <p className="text-[13.5px] leading-relaxed text-bone-300">{p.what}</p>
                </motion.li>
              ))}
            </ol>
            <motion.div {...fade} className="glass self-start rounded-3xl p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-buzz-300">Few studies combine all three</div>
              <ul className="mt-4 space-y-3">
                {[
                  'A deep learning model running entirely on-device on an affordable single-board computer such as the Raspberry Pi',
                  'Specific detection of Aedes aegypti against other mosquito species and environmental noise',
                  'Offline, timestamped logging of vector activity validated under semi-field conditions',
                ].map((g) => (
                  <li key={g} className="flex gap-3 text-[14px] leading-snug text-bone-100">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-buzz-400" /> {g}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>

        {/* explore */}
        <section className="py-20">
          <SectionHead kicker="Explore" title="Four ways into the project" />
          <div className="mt-8 grid gap-3 md:grid-cols-2">
            {EXPLORE.map((e) => (
              <motion.a {...fade} key={e.href} href={e.href} className="glass group flex gap-4 rounded-3xl p-6 transition hover:border-buzz-400/40">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-white/10 bg-white/5">
                  <e.icon className={`h-6 w-6 ${e.color}`} />
                </span>
                <span>
                  <span className="flex items-center gap-2 text-lg font-semibold text-bone-50">
                    {e.title} <ArrowRight className="h-4 w-4 text-bone-400 transition group-hover:translate-x-0.5 group-hover:text-buzz-300" />
                  </span>
                  <span className="mt-1 block text-[13.5px] leading-relaxed text-bone-300">{e.text}</span>
                </span>
              </motion.a>
            ))}
          </div>
        </section>

        {/* benefits & scope */}
        <section className="grid gap-8 py-10 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <SectionHead kicker="Who benefits" title="Built for the people doing the monitoring" />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {PROJECT.beneficiaries.map((b) => (
                <motion.div {...fade} key={b.who} className="rounded-2xl border border-white/8 bg-white/[0.03] p-5">
                  <div className="text-[14px] font-semibold text-bone-50">{b.who}</div>
                  <p className="mt-1 text-[13px] leading-relaxed text-bone-300">{b.why}</p>
                </motion.div>
              ))}
            </div>
          </div>
          <div>
            <SectionHead kicker="Scope" title="What the study leaves out" />
            <ul className="mt-6 space-y-2">
              {PROJECT.scopeOut.map((s) => (
                <motion.li {...fade} key={s} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-white/[0.02] px-4 py-3 text-[14px] text-bone-200">
                  <Minus className="h-4 w-4 text-bone-400" /> {s}
                </motion.li>
              ))}
            </ul>
          </div>
        </section>

        {/* team & refs */}
        <section className="py-20">
          <div className="grid gap-8 lg:grid-cols-[1fr_1.5fr]">
            <motion.div {...fade} className="glass rounded-3xl p-6">
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-buzz-300">Researchers</div>
              {PROJECT.authors.map((a) => (
                <div key={a} className="mt-3 font-display text-xl text-bone-50">
                  {a}
                </div>
              ))}
              <p className="mt-4 text-[13px] leading-relaxed text-bone-300">
                {PROJECT.degree}
                <br />
                {PROJECT.college}
                <br />
                {PROJECT.school} · {PROJECT.date}
              </p>
            </motion.div>
            <motion.div {...fade}>
              <div className="font-mono text-[11px] uppercase tracking-[0.2em] text-buzz-300">Selected references</div>
              <ul className="mt-3 space-y-2">
                {REFERENCES.map((r) => (
                  <li key={r.n} className="text-[13px] leading-snug text-bone-300">
                    <span className="mr-2 font-mono text-bone-400">[{r.n}]</span>
                    <a href={r.url} target="_blank" rel="noreferrer" className="hover:text-aqua-300">
                      {r.text}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
