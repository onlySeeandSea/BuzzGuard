import { motion } from 'framer-motion';

export default function MethodInformation({ stage, step, onStepSelect }) {
  return (
    <div className="scrollbar-thin h-full overflow-y-auto p-4 sm:p-5">
      <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-buzz-300">Chapter 3 · Part {stage.code}</div>
      <h2 className="mt-1 font-display text-xl font-semibold leading-snug text-bone-50">{stage.title}</h2>
      <p className="mt-2 text-[13.5px] leading-relaxed text-bone-300">{stage.overview}</p>

      <ol className="mt-4 space-y-1.5">
        {stage.steps.map((s, i) => (
          <li key={s.title}>
            <button
              onClick={() => onStepSelect(i)}
              className={`relative w-full rounded-xl border px-3 py-2.5 text-left transition ${i === step ? 'border-buzz-400/50 bg-buzz-400/10' : 'border-white/6 bg-white/[0.02] hover:bg-white/[0.05]'}`}
            >
              {i === step && <motion.span layoutId="method-step" className="absolute inset-y-2 left-0 w-1 rounded-full bg-buzz-400" />}
              <div className="flex gap-2.5">
                <span className={`mt-0.5 font-mono text-[11px] ${i === step ? 'text-buzz-300' : 'text-bone-400'}`}>{String(i + 1).padStart(2, '0')}</span>
                <span>
                  <span className={`block text-[13px] font-semibold ${i === step ? 'text-bone-50' : 'text-bone-200'}`}>{s.title}</span>
                  <span className="mt-0.5 block text-[12.5px] leading-snug text-bone-300">{s.text}</span>
                </span>
              </div>
            </button>
          </li>
        ))}
      </ol>

      {stage.facts && (
        <dl className="mt-5 grid grid-cols-2 gap-1.5">
          {stage.facts.map(([k, v]) => (
            <div key={k} className="rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
              <dt className="text-[10.5px] uppercase tracking-wider text-bone-400">{k}</dt>
              <dd className="mt-0.5 font-mono text-[12px] text-aqua-200">{v}</dd>
            </div>
          ))}
        </dl>
      )}

      {stage.table && (
        <table className="mt-5 w-full text-left text-[12px]">
          <thead>
            <tr className="text-bone-400">
              {stage.table.head.map((h) => (
                <th key={h} className="pb-1.5 font-medium">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {stage.table.rows.map((r) => (
              <tr key={r[0]} className="border-t border-white/6">
                <td className="py-1.5 pr-3 font-semibold text-bone-100">{r[0]}</td>
                <td className="py-1.5 font-mono text-[11.5px] text-bone-300">{r[1]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {stage.equations && (
        <div className="mt-5 space-y-1.5">
          {stage.equations.map(([k, v], i) => (
            <div key={k} className="flex items-baseline justify-between gap-3 rounded-xl border border-white/6 bg-white/[0.02] px-3 py-2">
              <span className="text-[12.5px] font-semibold text-bone-100">{k}</span>
              <span className="font-mono text-[11.5px] text-buzz-200">
                {v} <span className="text-bone-400">({i + 1})</span>
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
