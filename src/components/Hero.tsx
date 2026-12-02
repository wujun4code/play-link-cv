import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpenText,
  ChatCircle,
  Copy,
  EnvelopeSimple,
  FileText,
  GithubLogo,
  GlobeSimple,
} from '@phosphor-icons/react';
import { useI18n } from '../i18n/context';
import { CANDIDATE, LABS } from '../data/resume';

interface HeroProps {
  onCopy: (label: string, value: string) => void;
  onOpenClassicResume: () => void;
}

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

export const Hero: React.FC<HeroProps> = ({ onCopy, onOpenClassicResume }) => {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();

  const headlineLines = t(CANDIDATE.heroHeadlineLines);
  const flagshipLabs = LABS.slice(0, 3);
  const indexLabs = LABS.slice(3);

  return (
    <section id="top" className="relative pt-28 pb-16 sm:pt-32 sm:pb-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Asymmetric Hero Split: Calm Headline Column + Instrument Spec Column */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center lg:gap-12">
          {/* Left: Identity, Headline (max 680px, B5 gradient), Subhead (max 680px), 1 Primary + 1 Secondary CTA */}
          <div className="lg:col-span-7">
            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: EASE_WEIGHTED }}
              className="caption-1 text-[#A1A1A6]"
            >
              <span className="text-[#EDEDED]">{t(CANDIDATE.fullName)}</span>
              <span className="mx-2 text-[#85858B]">·</span>
              <span>{t(CANDIDATE.titles)}</span>
            </motion.p>

            <motion.h1
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.05, ease: EASE_WEIGHTED }}
              className="heading-1 hero-headline-gradient mt-4 max-w-[680px]"
            >
              {headlineLines.map((line, i) => (
                <React.Fragment key={line}>
                  {i > 0 && <br />}
                  {line}
                </React.Fragment>
              ))}
            </motion.h1>

            <motion.p
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: EASE_WEIGHTED }}
              className="body-3 mt-6 max-w-[680px] text-[#A1A1A6]"
            >
              {t(CANDIDATE.heroSubline)}
            </motion.p>

            {/* Primary + Single Secondary CTA (B2: py-2 px-3, off-white primary on dark) */}
            <motion.div
              initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.15, ease: EASE_WEIGHTED }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <a
                href="#lab-kstyler"
                className="focus-ring button-md inline-flex items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
              >
                <span>{t({ zh: '运行七个交互沙盒', en: 'Inspect seven workbenches' })}</span>
                <ArrowDownRight size={16} weight="regular" className="shrink-0" />
              </a>

              <button
                type="button"
                onClick={onOpenClassicResume}
                className="focus-ring btn-inset-highlight button-md inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
              >
                <FileText size={16} weight="regular" className="shrink-0 text-[#A1A1A6]" />
                <span>{t({ zh: '经典简历 / PDF', en: 'Classic resume / PDF' })}</span>
              </button>
            </motion.div>
          </div>

          {/* Right: Architectural Spec Card (24px outer radius - 16px padding = 8px inner radius) */}
          <motion.aside
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15, ease: EASE_WEIGHTED }}
            aria-label={t({ zh: '个人档案与联系方式', en: 'Profile metrics and contact' })}
            className="surface-card rounded-3xl p-4 lg:col-span-5"
          >
            {/* Availability & AI Workflow Notes */}
            <div className="space-y-1 px-2 pb-3">
              <div className="caption-4 flex items-center gap-2 text-[#EDEDED]">
                <span className="h-2 w-2 shrink-0 rounded-full bg-[#4CC38A]" />
                <span>{t(CANDIDATE.remoteBadge)}</span>
              </div>
              <div className="caption-5 pl-4 text-[#85858B]">
                {t(CANDIDATE.aiNativeBadge)}
              </div>
            </div>

            <div className="h-px bg-white/[0.08]" />

            {/* 4 Verified Engineering Figures (tabular-nums) */}
            <div className="mt-4 grid grid-cols-2 gap-3">
              {CANDIDATE.metrics.map((m) => (
                <div
                  key={m.value}
                  className="surface-raised rounded-lg p-3"
                >
                  <div className="heading-6 font-mono tabular-nums text-[#EDEDED]">
                    {m.value}
                  </div>
                  <div className="title-5 mt-1 text-[#A1A1A6]">{t(m.label)}</div>
                  <div className="caption-5 mt-1 text-[#85858B]">{t(m.detail)}</div>
                </div>
              ))}
            </div>

            <div className="my-4 h-px bg-white/[0.08]" />

            {/* Quiet Organized Contact Controls */}
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
                  className="focus-ring caption-4 group flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-left text-[#A1A1A6] transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <EnvelopeSimple size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                    <span className="truncate font-mono">{CANDIDATE.contact.email}</span>
                  </span>
                  <Copy size={16} weight="regular" className="shrink-0 text-[#85858B] group-hover:text-[#EDEDED]" />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
                  className="focus-ring caption-4 group flex cursor-pointer items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-left text-[#A1A1A6] transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ChatCircle size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                    <span className="truncate font-mono">WeChat: {CANDIDATE.contact.wechat}</span>
                  </span>
                  <Copy size={16} weight="regular" className="shrink-0 text-[#85858B] group-hover:text-[#EDEDED]" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <a
                  href={CANDIDATE.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring caption-4 group flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-[#A1A1A6] transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <GithubLogo size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                    <span className="truncate">GitHub · wujun4code</span>
                  </span>
                  <ArrowUpRight size={15} weight="regular" className="shrink-0 text-[#85858B] group-hover:text-[#EDEDED]" />
                </a>

                <a
                  href={CANDIDATE.contact.product}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring caption-4 group flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-[#A1A1A6] transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <GlobeSimple size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                    <span className="truncate font-mono">mykstyler.com</span>
                  </span>
                  <ArrowUpRight size={15} weight="regular" className="shrink-0 text-[#85858B] group-hover:text-[#EDEDED]" />
                </a>
              </div>

              <a
                href={CANDIDATE.contact.docs}
                target="_blank"
                rel="noreferrer"
                className="focus-ring caption-4 group flex items-center justify-between gap-2 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-3 py-2 text-[#A1A1A6] transition-[background-color,color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <BookOpenText size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                  <span className="truncate font-mono">docs.kuberguide.org</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5 text-[#85858B] group-hover:text-[#EDEDED]">
                  <span className="caption-5">{t({ zh: '技术内容', en: 'Technical Docs' })}</span>
                  <ArrowUpRight size={15} weight="regular" />
                </span>
              </a>
            </div>
          </motion.aside>
        </div>

        {/* Interactive Lab Dock: Balanced Architectural Grid (3 Recent Products + 4 Systems) */}
        <div className="mt-16">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="title-4 text-[#EDEDED]">
              {t({
                zh: '可交互架构沙盒 · 点击直达对应运行台',
                en: 'Interactive engineering workbenches',
              })}
            </h2>
            <span className="caption-5 font-mono tabular-nums text-[#85858B]">
              {t({
                zh: '07 个可运行沙盒 · 03 个独立产品 · 02 个早期里程碑',
                en: '07 runnable sandboxes · 03 indie products · 02 early milestones',
              })}
            </span>
          </div>

          {/* Row 1: Three Recent Full-Stack & AI Systems */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {flagshipLabs.map((lab) => (
              <a
                key={lab.id}
                href={`#${lab.id}`}
                className="focus-ring surface-card group flex flex-col justify-between rounded-2xl p-5 transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#1F1F1F] active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="caption-3 font-mono tabular-nums text-[#5B9BD5]">
                        {lab.index}
                      </span>
                      <span className="caption-5 font-mono tabular-nums text-[#85858B]">
                        {t(lab.period)}
                      </span>
                    </div>
                    <ArrowDownRight
                      size={16}
                      weight="regular"
                      className="shrink-0 text-[#85858B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#EDEDED]"
                    />
                  </div>

                  <div className="mt-3 flex flex-wrap items-baseline gap-2">
                    <h3 className="heading-6 text-[#EDEDED]">{t(lab.company)}</h3>
                    <span className="caption-4 text-[#A1A1A6]">{t(lab.projectName)}</span>
                  </div>

                  <p className="body-6 mt-2 text-[#85858B]">{t(lab.dockSubtitle)}</p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 pt-3">
                  <span className="caption-5 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-1 font-mono text-[#A1A1A6]">
                    {t(lab.shortTag)}
                  </span>
                  <span className="caption-5 text-[#A1A1A6]">{t(lab.engagementType)}</span>
                </div>
              </a>
            ))}
          </div>

          {/* Row 2: Four Production & Open-Source Systems */}
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {indexLabs.map((lab) => (
              <a
                key={lab.id}
                href={`#${lab.id}`}
                className="focus-ring surface-card group flex flex-col justify-between rounded-2xl p-4 transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#1F1F1F] active:scale-[0.99]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="caption-3 font-mono tabular-nums text-[#5B9BD5]">
                        {lab.index}
                      </span>
                      <span className="caption-5 text-[#85858B]">{t(lab.engagementType)}</span>
                    </div>
                    <ArrowDownRight
                      size={16}
                      weight="regular"
                      className="shrink-0 text-[#85858B] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:text-[#EDEDED]"
                    />
                  </div>

                  <h3 className="title-3 mt-3 text-[#EDEDED]">{t(lab.company)}</h3>
                  <p className="body-6 mt-1 text-[#85858B]">{t(lab.dockSubtitle)}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2">
                  <span className="caption-5 truncate font-mono text-[#A1A1A6]">
                    {t(lab.shortTag)}
                  </span>
                  <span className="caption-5 shrink-0 font-mono tabular-nums text-[#85858B]">
                    {t(lab.period).split('–')[0].trim()}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
