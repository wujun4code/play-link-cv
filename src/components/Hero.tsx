import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  ChatCircle,
  Copy,
  EnvelopeSimple,
  FileText,
  GithubLogo,
  GlobeSimple,
} from '@phosphor-icons/react';
import { useI18n } from '../i18n/context';
import { CANDIDATE } from '../data/resume';

interface HeroProps {
  onCopy: (label: string, value: string) => void;
  onOpenClassicResume: () => void;
}

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

export const Hero: React.FC<HeroProps> = ({ onCopy, onOpenClassicResume }) => {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();

  const engagementBadges = [
    {
      role: { zh: '兼职技术合伙', en: 'Part-time Co-founder' },
      items: 'KStyler (mykstyler.com)',
    },
    {
      role: { zh: '合同项目', en: 'Contractor' },
      items: 'Panda Express (.NET 10 PWA)',
    },
    {
      role: { zh: '自由职业 / 独立产品', en: 'Independent' },
      items: 'LinkCV · ClashForge · OpenX',
    },
    {
      role: { zh: '企业全职经历', en: 'Full-time Enterprise' },
      items: 'Maersk · iHerb · LeanCloud · Wicresoft · Symbio',
    },
  ];

  return (
    <section id="top" className="relative pt-28 pb-10 sm:pt-36 sm:pb-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Centered Modern Apple Launch Hero */}
        <div className="mx-auto max-w-3xl text-center">
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE_WEIGHTED }}
            className="surface-card inline-flex flex-wrap items-center justify-center gap-2 rounded-full px-4 py-1.5"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--semantic-positive)]" />
            <span className="caption-4 text-[var(--text-secondary)]">
              {t(CANDIDATE.remoteBadge)}
            </span>
            <span className="hidden text-[var(--text-muted)] sm:inline">·</span>
            <span className="caption-5 hidden text-[var(--text-muted)] sm:inline">
              {t(CANDIDATE.aiNativeBadge)}
            </span>
          </motion.div>

          <motion.h1
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE_WEIGHTED }}
            className="heading-1 mt-6 text-[var(--text-primary)]"
          >
            {t({
              zh: (
                <>
                  十五年架构沉淀，
                  <br />
                  可直接在浏览器运行的简历。
                </>
              ),
              en: (
                <>
                  15 years of systems,
                  <br />
                  runnable in your browser.
                </>
              ),
            })}
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: EASE_WEIGHTED }}
            className="body-3 mx-auto mt-5 max-w-2xl text-[var(--text-secondary)]"
          >
            {t(CANDIDATE.heroSubline)}
          </motion.p>

          {/* Centered Apple Pill CTAs */}
          <motion.div
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.14, ease: EASE_WEIGHTED }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <a
              href="#workbenches"
              className="focus-ring apple-btn-accent button-md inline-flex items-center gap-2 rounded-full px-5 py-2.5 transition-[background-color,transform] duration-200 active:scale-[0.98]"
            >
              <span>{t({ zh: '体验 7 个交互沙盒', en: 'Explore 7 live workbenches' })}</span>
              <ArrowDownRight size={16} weight="regular" className="shrink-0" />
            </a>

            <button
              type="button"
              onClick={onOpenClassicResume}
              data-testid="open-classic-resume-hero"
              className="focus-ring apple-btn-secondary button-md inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-2.5 transition-[background-color,transform] duration-200 active:scale-[0.98]"
            >
              <FileText size={16} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
              <span>{t({ zh: '经典简历 / 2 页 PDF', en: 'Classic resume / 2-page PDF' })}</span>
            </button>

            <a
              href={CANDIDATE.contact.docs}
              target="_blank"
              rel="noreferrer"
              className="focus-ring apple-btn-secondary button-sm inline-flex items-center gap-1.5 rounded-full px-4 py-2.5 font-mono transition-[background-color,transform] duration-200 active:scale-[0.98]"
            >
              <BookOpen size={15} weight="regular" className="shrink-0 text-[var(--accent)]" />
              <span>docs.kuberguide.org</span>
              <ArrowUpRight size={14} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
            </a>
          </motion.div>
        </div>

        {/* Modern Apple Bento Overview Grid */}
        <motion.div
          initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, delay: 0.18, ease: EASE_WEIGHTED }}
          className="mt-12 space-y-4"
        >
          {/* Row 1: 4 Signature Big-Number Bento Tiles */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {CANDIDATE.metrics.map((m, idx) => (
              <div
                key={m.value}
                className="surface-card flex flex-col justify-between rounded-[22px] p-5 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
              >
                <div
                  className={`font-mono text-2xl font-extrabold tracking-tight tabular-nums sm:text-3xl ${
                    idx === 2 ? 'text-[var(--accent)]' : 'text-[var(--text-primary)]'
                  }`}
                >
                  {m.value}
                </div>
                <div className="mt-3">
                  <div className="title-4 text-[var(--text-primary)]">{t(m.label)}</div>
                  <div className="caption-5 mt-1 text-[var(--text-muted)]">{t(m.detail)}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Row 2: Engagement Boundaries Bento + Quick Contact & Links Bento */}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            {/* Engagement Transparency Card */}
            <div className="surface-card rounded-[22px] p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="title-4 text-[var(--text-primary)]">
                  {t({ zh: '履历与合作性质清晰区隔', en: 'Clear engagement boundaries' })}
                </div>
                <span className="caption-5 font-mono text-[var(--text-muted)]">
                  {t(CANDIDATE.titles)}
                </span>
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {engagementBadges.map((item) => (
                  <div
                    key={item.role.en}
                    className="surface-well rounded-2xl px-3.5 py-2.5"
                  >
                    <div className="caption-3 text-[var(--accent)]">{t(item.role)}</div>
                    <div className="caption-4 mt-0.5 text-[var(--text-primary)]">{item.items}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Direct Contact & Public Links Bento */}
            <div className="surface-card flex flex-col justify-between rounded-[22px] p-5 lg:col-span-5">
              <div className="title-4 text-[var(--text-primary)]">
                {t({ zh: '直连方式与公开主页', en: 'Direct contact & public profiles' })}
              </div>

              <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
                  className="focus-ring surface-well caption-4 group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <EnvelopeSimple size={15} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate font-mono">{CANDIDATE.contact.email}</span>
                  </span>
                  <Copy size={14} weight="regular" className="shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
                  className="focus-ring surface-well caption-4 group flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.98]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <ChatCircle size={15} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate font-mono">WeChat: {CANDIDATE.contact.wechat}</span>
                  </span>
                  <Copy size={14} weight="regular" className="shrink-0 text-[var(--text-muted)] group-hover:text-[var(--text-primary)]" />
                </button>

                <a
                  href={CANDIDATE.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring surface-well caption-4 group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <GithubLogo size={15} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate font-mono">github.com/wujun4code</span>
                  </span>
                  <ArrowUpRight size={14} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                </a>

                <a
                  href={CANDIDATE.contact.product}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring surface-well caption-4 group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <GlobeSimple size={15} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                    <span className="truncate font-mono">mykstyler.com</span>
                  </span>
                  <ArrowUpRight size={14} weight="regular" className="shrink-0 text-[var(--text-muted)]" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
