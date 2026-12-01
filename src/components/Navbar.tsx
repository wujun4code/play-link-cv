import React, { useState } from 'react';
import { FileText, Globe, Menu, Play, X } from 'lucide-react';
import { useI18n } from '../i18n/context';
import { LABS } from '../data/resume';

interface NavbarProps {
  onOpenClassicResume: () => void;
}

const ACCENT_DOT: Record<string, string> = {
  fuchsia: 'bg-fuchsia-400',
  emerald: 'bg-emerald-400',
  cyan: 'bg-cyan-400',
  sky: 'bg-sky-400',
  amber: 'bg-amber-400',
  violet: 'bg-violet-400',
};

export const Navbar: React.FC<NavbarProps> = ({ onOpenClassicResume }) => {
  const { locale, toggleLocale, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="no-print sticky top-0 z-40 border-b border-white/[0.08] bg-[#070B14]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <a
          href="#top"
          className="group flex shrink-0 items-center gap-2 text-sm font-semibold tracking-tight text-white"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-gradient-to-br from-sky-500/20 via-indigo-500/20 to-fuchsia-500/20 shadow-inner transition group-hover:border-sky-400/60">
            <Play className="h-3.5 w-3.5 fill-sky-400 text-sky-400" />
          </span>
          <span className="whitespace-nowrap font-mono text-xs font-semibold text-slate-100 sm:text-sm">
            play<span className="text-sky-400">.link-cv.com</span>
          </span>
        </a>

        {/* Desktop quick jump links */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {LABS.map((lab) => (
            <a
              key={lab.id}
              href={`#${lab.id}`}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${ACCENT_DOT[lab.accent]}`} />
              <span>{t(lab.company)}</span>
            </a>
          ))}
          <a
            href="#early-timeline"
            className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-white/[0.06] hover:text-white"
          >
            {t({ zh: '2011–2014 早期里程碑', en: '2011–2014 Timeline' })}
          </a>
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenClassicResume}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.1] bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-white sm:px-3 cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            <span className="hidden sm:inline">
              {t({ zh: '经典简历速览', en: 'Classic Resume' })}
            </span>
            <span className="sm:hidden">{t({ zh: '简历', en: 'CV' })}</span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            aria-label="Toggle language"
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-sky-400/30 bg-sky-500/10 px-2.5 py-1.5 font-mono text-xs font-semibold text-sky-200 transition hover:border-sky-400/60 hover:bg-sky-500/20 sm:px-3 cursor-pointer"
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-sky-400" />
            <span>{locale === 'zh' ? '中文 / EN' : 'EN / 中文'}</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-slate-300 lg:hidden cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-white/[0.08] bg-[#0B111F] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {LABS.map((lab) => (
              <a
                key={lab.id}
                href={`#${lab.id}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-200"
              >
                <span className={`h-2 w-2 rounded-full ${ACCENT_DOT[lab.accent]}`} />
                <span className="truncate">
                  {lab.index}. {t(lab.company)}
                </span>
              </a>
            ))}
            <a
              href="#early-timeline"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-lg border border-white/[0.06] bg-white/[0.03] px-3 py-2 text-xs font-medium text-slate-300"
            >
              <span className="h-2 w-2 rounded-full bg-slate-400" />
              <span className="truncate">
                {t({ zh: '早期里程碑 (11–14)', en: 'Early Timeline' })}
              </span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
