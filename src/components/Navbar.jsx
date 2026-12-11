import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X, House, Microscope, Radar, Workflow, Network } from 'lucide-react';
import { Logo } from './StageIcon';

const LINKS = [
  { page: 'home', href: '#/', label: 'Home', icon: House },
  { page: 'lab', href: '#/lab', label: '3D Device Lab', icon: Microscope },
  { page: 'detect', href: '#/detect', label: 'Live Detection', icon: Radar },
  { page: 'method', href: '#/method/1', label: 'Methodology', icon: Workflow },
  { page: 'architecture', href: '#/architecture', label: 'Architecture', icon: Network },
];

export default function Navbar({ page }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50">
      <nav className="glass mx-auto flex h-16 items-center justify-between border-x-0 border-t-0 px-4 sm:px-6">
        <a href="#/" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <Logo className="h-9 w-9 shrink-0" />
          <div className="leading-tight">
            <div className="font-display text-[16px] font-semibold tracking-wide text-bone-50">BuzzGuard</div>
            <div className="text-[10.5px] font-medium uppercase tracking-[0.22em] text-buzz-300">Aedes aegypti · Edge AI</div>
          </div>
        </a>

        <ul className="hidden items-center gap-0.5 lg:flex">
          {LINKS.map((l) => {
            const active = page === l.page;
            return (
              <li key={l.page}>
                <a
                  href={l.href}
                  className={`relative flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
                    active ? 'text-night-950' : 'text-bone-200 hover:bg-white/5 hover:text-bone-50'
                  }`}
                >
                  {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-full bg-buzz-400" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                  <l.icon className="relative h-4 w-4" />
                  <span className="relative">{l.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <button className="rounded-lg p-2 text-bone-100 hover:bg-white/5 lg:hidden" onClick={() => setOpen((o) => !o)} aria-label="Toggle menu">
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.ul initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="glass mx-3 mt-2 space-y-1 rounded-2xl p-2 lg:hidden">
            {LINKS.map((l) => (
              <li key={l.page}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${page === l.page ? 'bg-buzz-400 text-night-950' : 'text-bone-100 hover:bg-white/5'}`}
                >
                  <l.icon className="h-4 w-4" />
                  {l.label}
                </a>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
