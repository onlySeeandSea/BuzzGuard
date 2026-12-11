import { Logo } from './StageIcon';
import { PROJECT } from '../data/project';

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-8 border-t border-white/6 bg-ink-950/70">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex flex-col gap-6 py-10 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-3.5">
            <Logo className="h-10 w-10 shrink-0" />
            <div>
              <div className="font-display text-base font-semibold text-bone-50">BuzzGuard</div>
              <div className="mt-0.5 text-[13px] text-bone-400">Real-time Aedes aegypti identification · interactive 3D prototype</div>
            </div>
          </div>
          <div className="space-y-0.5 text-[13px] leading-relaxed text-bone-400 md:text-right">
            <p>{PROJECT.authors.join(' · ')}</p>
            <p>
              {PROJECT.degree} · <span className="text-bone-200">{PROJECT.school}</span>
            </p>
            <p>
              Content from <span className="text-bone-200">Chapter1-3_Draft_updated.docx</span>
            </p>
          </div>
        </div>
        <div className="border-t border-white/6 py-5 text-center text-[12px] text-bone-400 md:text-left">
          © {year} <span className="font-semibold tracking-[0.12em] text-bone-200">BUZZGUARD</span>. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
