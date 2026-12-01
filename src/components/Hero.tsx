import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDownRight,
  Copy,
  ExternalLink,
  Github,
  Mail,
  MessageSquare,
  Phone,
  Sparkles,
  Terminal,
} from 'lucide-react';
import { useI18n } from '../i18n/context';
import { CANDIDATE, LABS } from '../data/resume';

interface HeroProps {
  onCopy: (label: string, value: string) => void;
}

const ACCENT_RING: Record<
  string,
  { border: string; glow: string; dot: string; badge: string; text: string }
> = {
  fuchsia: {
    border: 'hover:border-fuchsia-400/50',
    glow: 'from-fuchsia-500/15 via-transparent to-transparent',
    dot: 'bg-fuchsia-400',
    badge: 'text-fuchsia-300 bg-fuchsia-500/10 border-fuchsia-400/25',
    text: 'text-fuchsia-300',
  },
  emerald: {
    border: 'hover:border-emerald-400/50',
    glow: 'from-emerald-500/15 via-transparent to-transparent',
    dot: 'bg-emerald-400',
    badge: 'text-emerald-300 bg-emerald-500/10 border-emerald-400/25',
    text: 'text-emerald-300',
  },
  sky: {
    border: 'hover:border-sky-400/50',
    glow: 'from-sky-500/15 via-transparent to-transparent',
    dot: 'bg-sky-400',
    badge: 'text-sky-300 bg-sky-500/10 border-sky-400/25',
    text: 'text-sky-300',
  },
  amber: {
    border: 'hover:border-amber-400/50',
    glow: 'from-amber-500/15 via-transparent to-transparent',
    dot: 'bg-amber-400',
    badge: 'text-amber-300 bg-amber-500/10 border-amber-400/25',
    text: 'text-amber-300',
  },
  violet: {
    border: 'hover:border-violet-400/50',
    glow: 'from-violet-500/15 via-transparent to-transparent',
    dot: 'bg-violet-400',
    badge: 'text-violet-300 bg-violet-500/10 border-violet-400/25',
    text: 'text-violet-300',
  },
};

export const Hero: React.FC<HeroProps> = ({ onCopy }) => {
  const { t } = useI18n();

  return (
    <section id="top" className="relative overflow-hidden border-b border-white/[0.07]">
      {/* Ambient studio radial glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[860px] -translate-x-1/2 rounded-full bg-gradient-to-r from-sky-500/15 via-indigo-500/12 to-fuchsia-500/15 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-16 lg:px-8 lg:pb-20">
        {/* Top identity pills */}
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-200">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            {t(CANDIDATE.remoteBadge)}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3 py-1 font-mono text-xs text-slate-300">
            <Terminal className="h-3.5 w-3.5 text-sky-400" />
            {t(CANDIDATE.fullName)}
          </span>
        </div>

        {/* Main headline & subtitle */}
        <div className="mt-6 max-w-5xl">
          <p className="text-sm font-medium tracking-wide text-sky-300 sm:text-base">
            {t(CANDIDATE.titles)}
          </p>
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-3 text-balance bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text font-display text-3xl font-bold tracking-tight text-transparent sm:text-5xl lg:text-[54px] lg:leading-[1.15]"
          >
            {t(CANDIDATE.heroHeadline)}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08 }}
            className="mt-5 max-w-3xl text-base leading-relaxed text-slate-300/90 sm:text-lg"
          >
            {t(CANDIDATE.heroSubline)}
          </motion.p>
        </div>

        {/* Contact & Live links bar */}
        <div className="mt-7 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
            className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0F1624] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-sky-400/50 hover:bg-sky-500/10 cursor-pointer"
          >
            <Mail className="h-3.5 w-3.5 text-sky-400" />
            <span className="font-mono">{CANDIDATE.contact.email}</span>
            <Copy className="h-3 w-3 text-slate-500 transition group-hover:text-sky-300" />
          </button>

          <button
            type="button"
            onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
            className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0F1624] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-emerald-400/50 hover:bg-emerald-500/10 cursor-pointer"
          >
            <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
            <span>
              WeChat: <span className="font-mono">{CANDIDATE.contact.wechat}</span>
            </span>
            <Copy className="h-3 w-3 text-slate-500 transition group-hover:text-emerald-300" />
          </button>

          <button
            type="button"
            onClick={() => onCopy(t({ zh: '手机号', en: 'Phone' }), CANDIDATE.contact.phone)}
            className="group inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0F1624] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/50 hover:bg-amber-500/10 cursor-pointer"
          >
            <Phone className="h-3.5 w-3.5 text-amber-400" />
            <span className="font-mono">{CANDIDATE.contact.phone}</span>
            <Copy className="h-3 w-3 text-slate-500 transition group-hover:text-amber-300" />
          </button>

          <a
            href={CANDIDATE.contact.github}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-white/[0.1] bg-[#0F1624] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-white/30 hover:bg-white/[0.06]"
          >
            <Github className="h-3.5 w-3.5 text-slate-200" />
            <span>GitHub</span>
            <ExternalLink className="h-3 w-3 text-slate-400" />
          </a>

          <a
            href={CANDIDATE.contact.product}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/10 px-3.5 py-2 text-xs font-medium text-fuchsia-200 transition hover:border-fuchsia-400/70 hover:bg-fuchsia-500/20"
          >
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            <span>mykstyler.com</span>
            <ExternalLink className="h-3 w-3 text-fuchsia-300" />
          </a>
        </div>

        {/* 4 Key Metric Badges */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {CANDIDATE.metrics.map((m) => (
            <div
              key={m.value}
              className="rounded-2xl border border-white/[0.08] bg-[#0F1624]/85 p-4 backdrop-blur-sm"
            >
              <div className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
                {m.value}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-200">{t(m.label)}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{t(m.detail)}</div>
            </div>
          ))}
        </div>

        {/* Interactive Lab Dock */}
        <div className="mt-12">
          <div className="mb-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
              {t({
                zh: 'Interactive Lab Dock · 点击任一项目直达可运行架构沙盒',
                en: 'Interactive Lab Dock · Click any project to jump straight into its live workbench',
              })}
            </div>
            <span className="hidden font-mono text-[11px] text-slate-500 sm:inline">
              5 PLAYABLE WORKBENCHES + 2 EARLY MILESTONES
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {LABS.map((lab) => {
              const style = ACCENT_RING[lab.accent];
              return (
                <a
                  key={lab.id}
                  href={`#${lab.id}`}
                  className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0F1624]/90 p-4 transition duration-200 hover:-translate-y-0.5 ${style.border}`}
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${style.glow} opacity-60 transition group-hover:opacity-100`}
                  />
                  <div className="relative flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      LAB {lab.index}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/30 px-2 py-0.5 text-[10px] font-medium text-slate-300">
                      <span className="relative flex h-1.5 w-1.5">
                        <span
                          className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${style.dot}`}
                        />
                        <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${style.dot}`} />
                      </span>
                      LIVE
                    </span>
                  </div>

                  <div className="relative mt-3 flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-white">
                      {t(lab.company)}
                    </h2>
                    <ArrowDownRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:translate-x-0.5 group-hover:translate-y-0.5 group-hover:text-white" />
                  </div>

                  <p className="relative mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                    {t(lab.dockSubtitle)}
                  </p>

                  <div className="relative mt-3">
                    <span
                      className={`inline-block rounded-md border px-2 py-0.5 font-mono text-[10px] font-medium ${style.badge}`}
                    >
                      {t(lab.shortTag)}
                    </span>
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
