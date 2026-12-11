import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Layers, Cable, Expand, Shrink, ArrowRight } from 'lucide-react';
import SceneCanvas from '../scenes/SceneCanvas';
import DeviceLabScene, { LAB_VIEWS } from '../scenes/DeviceLabScene';
import SceneControls from '../components/SceneControls';
import { PARTS, getPart, WIRING, HW_STEPS } from '../data/hardware';

const BUSES = [null, 'I2S', 'I2C', 'Power'];

export default function DeviceLabPage() {
  const [selected, setSelected] = useState(null);
  const [exploded, setExploded] = useState(false);
  const [wires, setWires] = useState(true);
  const [bus, setBus] = useState(null);
  const [wiringOpen, setWiringOpen] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const apiRef = useRef(null);
  const viewport = useRef(null);
  const part = selected ? getPart(selected) : null;
  const view = useMemo(() => {
    if (selected) return LAB_VIEWS[exploded ? selected : `${selected}-a`];
    return exploded ? LAB_VIEWS.exploded : LAB_VIEWS.overview;
  }, [selected, exploded]);

  const select = (id) => {
    setSelected(id);
    setListOpen(false);
  };
  const chip = (active) =>
    `shrink-0 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition ${active ? 'border-buzz-300 bg-buzz-400 text-night-950' : 'border-white/10 bg-white/5 text-bone-200 hover:bg-white/10'}`;

  return (
    <div className="relative h-[100svh] pt-16">
      <div ref={viewport} className="relative h-full w-full">
        <SceneCanvas
          camera={{ position: [26, 20, 30], fov: 40 }}
          target={[0, 2, 0]}
          minDistance={4}
          maxDistance={70}
          shadowSize={24}
          floorRadius={34}
          fog={[50, 110]}
          resetNonce={nonce}
          apiRef={apiRef}
          autoRotate={autoRotate}
          onPointerMissed={() => setSelected(null)}
        >
          <DeviceLabScene exploded={exploded} view={view} selectedId={selected} onSelect={select} showWires={wires} wireBus={bus} />
        </SceneCanvas>

        {/* header */}
        <div className="pointer-events-none absolute inset-x-0 top-0 p-3 sm:p-4">
          <div className="glass pointer-events-auto inline-flex max-w-full flex-col gap-2.5 rounded-2xl p-3 sm:max-w-[560px]">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-buzz-300">Interactive 3D device lab</div>
              <h1 className="font-display text-lg font-semibold text-bone-50 sm:text-xl">The BuzzGuard acoustic sensing node</h1>
              <p className="text-[12px] text-bone-300">A standalone, battery-powered node. Click any part, or take it apart.</p>
            </div>
            <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-0.5">
              <button onClick={() => setExploded(false)} className={chip(!exploded)}>
                <Shrink className="mr-1 inline h-3.5 w-3.5" />
                Assembled
              </button>
              <button onClick={() => setExploded(true)} className={chip(exploded)}>
                <Expand className="mr-1 inline h-3.5 w-3.5" />
                Exploded
              </button>
              <span className="mx-1 w-px shrink-0 bg-white/10" />
              <button onClick={() => setWires((w) => !w)} className={chip(wires)}>
                <Cable className="mr-1 inline h-3.5 w-3.5" />
                Wires
              </button>
              {wires &&
                BUSES.map((b) => (
                  <button key={b || 'all'} onClick={() => setBus(b)} className={chip(bus === b)}>
                    {b || 'All buses'}
                  </button>
                ))}
            </div>
          </div>
        </div>

        <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
          <SceneControls apiRef={apiRef} onReset={() => setNonce((n) => n + 1)} autoRotate={autoRotate} setAutoRotate={setAutoRotate} fullscreenTarget={viewport} />
        </div>

        {/* bottom-left buttons */}
        <div className="absolute bottom-4 left-3 flex gap-2 sm:left-4">
          <button onClick={() => { setListOpen((o) => !o); setWiringOpen(false); }} className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-bone-50">
            <Layers className="h-4 w-4 text-buzz-300" /> Parts ({PARTS.length})
          </button>
          <button onClick={() => { setWiringOpen((o) => !o); setListOpen(false); }} className="glass flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-bone-50">
            <Cable className="h-4 w-4 text-aqua-300" /> Wiring
          </button>
        </div>

        <AnimatePresence>
          {listOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="glass scrollbar-thin absolute bottom-[68px] left-3 max-h-[62vh] w-[min(360px,calc(100vw-24px))] overflow-y-auto rounded-2xl p-2 sm:left-4"
            >
              <div className="px-2 pb-1 pt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-buzz-300">Table 3.1 · components</div>
              {PARTS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => select(p.id)}
                  className={`flex w-full flex-col rounded-xl px-3 py-2 text-left ${selected === p.id ? 'bg-buzz-400 text-night-950' : 'text-bone-100 hover:bg-white/5'}`}
                >
                  <span className="text-[13px] font-semibold">{p.name}</span>
                  <span className={`text-[11.5px] ${selected === p.id ? 'text-night-800' : 'text-bone-400'}`}>{p.role}</span>
                </button>
              ))}
              <div className="px-2 pb-1 pt-3 font-mono text-[10px] uppercase tracking-[0.18em] text-buzz-300">Hardware development</div>
              <ol className="space-y-2 px-2 pb-2">
                {HW_STEPS.map((s, i) => (
                  <li key={s.title} className="text-[12px] leading-snug text-bone-300">
                    <span className="font-semibold text-bone-100">
                      {i + 1}. {s.title}.
                    </span>{' '}
                    {s.text}
                  </li>
                ))}
              </ol>
            </motion.div>
          )}
          {wiringOpen && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              className="glass scrollbar-thin absolute bottom-[68px] left-3 max-h-[62vh] w-[min(440px,calc(100vw-24px))] overflow-y-auto rounded-2xl p-3 sm:left-4"
            >
              <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-aqua-300">Wiring · Figure 3.2</div>
              <table className="mt-2 w-full text-left text-[12px]">
                <thead className="text-bone-400">
                  <tr>
                    <th className="py-1 font-medium">From</th>
                    <th className="py-1 font-medium">To</th>
                    <th className="py-1 font-medium">Pin</th>
                    <th className="py-1 font-medium">Bus</th>
                  </tr>
                </thead>
                <tbody>
                  {WIRING.map((w) => (
                    <tr key={w.from} className={`border-t border-white/6 ${bus && bus !== w.bus ? 'opacity-35' : ''}`}>
                      <td className="py-1.5 pr-2 text-bone-100">
                        <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: w.color }} />
                        {w.from}
                      </td>
                      <td className="py-1.5 pr-2 font-mono text-bone-200">{w.to}</td>
                      <td className="py-1.5 pr-2 font-mono text-buzz-200">{w.pin}</td>
                      <td className="py-1.5 text-bone-300">{w.bus}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[11.5px] leading-snug text-bone-400">
                I2S is enabled in the Raspberry Pi OS configuration so the INMP441 appears as a standard ALSA capture device. Pin numbers are physical header positions; ground pins shown are one valid choice.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* selected part */}
        <AnimatePresence>
          {part && (
            <motion.aside
              key={part.id}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 24 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="glass absolute bottom-4 right-3 w-[min(370px,calc(100vw-24px))] rounded-3xl p-5 sm:right-4"
            >
              <button onClick={() => setSelected(null)} className="absolute right-3 top-3 rounded-full p-1.5 text-bone-300 hover:bg-white/10" aria-label="Close">
                <X className="h-4 w-4" />
              </button>
              <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-buzz-300">{part.role}</div>
              <h2 className="mt-1 pr-6 font-display text-xl font-semibold text-bone-50">{part.name}</h2>
              <div className="mt-2 rounded-xl border border-white/8 bg-white/[0.03] px-3 py-2 font-mono text-[11.5px] leading-snug text-aqua-200">{part.spec}</div>
              <ul className="mt-3 space-y-1.5">
                {part.details.map((d) => (
                  <li key={d} className="flex gap-2 text-[12.5px] leading-snug text-bone-300">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-buzz-400" />
                    {d}
                  </li>
                ))}
              </ul>
              <a href="#/detect" className="mt-4 inline-flex items-center gap-2 rounded-full bg-buzz-400 px-4 py-2 text-[13px] font-semibold text-night-950 hover:bg-buzz-300">
                See it detect <ArrowRight className="h-4 w-4" />
              </a>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
