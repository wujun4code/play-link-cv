import React from 'react';
import { ExternalLink, Sparkles } from 'lucide-react';
import type { LabMeta } from '../data/resume';
import { useI18n } from '../i18n/context';

interface LabSectionProps {
  lab: LabMeta;
  children: React.ReactNode;
}

const ACCENT_MAP = {
  fuchsia: {
    pill: 'border-fuchsia-400/30 bg-fuchsia-500/10 text-fuchsia-300',
    bar: 'from-fuchsia-500 via-pink-500 to-indigo-500',
    bullet: 'bg-fuchsia-400',
    link: 'border-fuchsia-400/35 bg-fuchsia-500/10 text-fuchsia-200 hover:border-fuchsia-400/70 hover:bg-fuchsia-500/20',
  },
  emerald: {
    pill: 'border-emerald-400/30 bg-emerald-500/10 text-emerald-300',
    bar: 'from-emerald-500 via-teal-400 to-cyan-500',
    bullet: 'bg-emerald-400',
    link: 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:border-emerald-400/70 hover:bg-emerald-500/20',
  },
  cyan: {
    pill: 'border-cyan-400/30 bg-cyan-500/10 text-cyan-300',
    bar: 'from-cyan-400 via-sky-500 to-indigo-500',
    bullet: 'bg-cyan-400',
    link: 'border-cyan-400/35 bg-cyan-500/10 text-cyan-200 hover:border-cyan-400/70 hover:bg-cyan-500/20',
  },
  sky: {
    pill: 'border-sky-400/30 bg-sky-500/10 text-sky-300',
    bar: 'from-sky-500 via-blue-500 to-indigo-500',
    bullet: 'bg-sky-400',
    link: 'border-sky-400/35 bg-sky-500/10 text-sky-200 hover:border-sky-400/70 hover:bg-sky-500/20',
  },
  amber: {
    pill: 'border-amber-400/30 bg-amber-500/10 text-amber-300',
    bar: 'from-amber-400 via-orange-500 to-rose-500',
    bullet: 'bg-amber-400',
    link: 'border-amber-400/35 bg-amber-500/10 text-amber-200 hover:border-amber-400/70 hover:bg-amber-500/20',
  },
  violet: {
    pill: 'border-violet-400/30 bg-violet-500/10 text-violet-300',
    bar: 'from-violet-500 via-purple-500 to-sky-500',
    bullet: 'bg-violet-400',
    link: 'border-violet-400/35 bg-violet-500/10 text-violet-200 hover:border-violet-400/70 hover:bg-violet-500/20',
  },
};

export const LabSection: React.FC<LabSectionProps> = ({ lab, children }) => {
  const { t } = useI18n();
  const styles = ACCENT_MAP[lab.accent];

  return (
    <section
      id={lab.id}
      className="scroll-mt-20 border-b border-white/[0.06] py-14 sm:py-20"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${styles.pill}`}
              >
                <Sparkles className="h-3 w-3" />
                LAB {lab.index}
              </span>
              <span className="font-mono text-xs text-slate-400">{t(lab.period)}</span>
              <span className="text-slate-600">·</span>
              <span className="text-xs font-medium text-slate-300">{t(lab.role)}</span>
            </div>

            <h2 className="mt-3 flex flex-wrap items-center gap-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
              <span>{t(lab.company)}</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-200">{t(lab.projectName)}</span>
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {t(lab.summary)}
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            {lab.liveUrl && (
              <a
                href={lab.liveUrl}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${styles.link}`}
              >
                <span>
                  {lab.liveUrlLabel
                    ? t(lab.liveUrlLabel)
                    : t({ zh: '访问线上产品 mykstyler.com', en: 'Visit Live App mykstyler.com' })}
                </span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            <div className="flex flex-wrap gap-1.5 lg:justify-end">
              {lab.stack.map((tech) => (
                <span
                  key={tech}
                  className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Compact architecture highlights */}
        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {t(lab.highlights).map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3.5 py-2.5 text-xs leading-relaxed text-slate-300"
            >
              <span className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${styles.bullet}`} />
              <span>{item}</span>
            </div>
          ))}
        </div>

        {/* Workbench Container */}
        <div className="studio-card relative mt-7 overflow-hidden rounded-2xl">
          <div className={`h-1 w-full bg-gradient-to-r ${styles.bar}`} />
          <div className="p-4 sm:p-6">{children}</div>
        </div>
      </div>
    </section>
  );
};
