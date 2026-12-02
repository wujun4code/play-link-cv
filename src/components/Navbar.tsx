import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { FileText, Globe, Play } from '@phosphor-icons/react';
import { useI18n } from '../i18n/context';
import { LABS } from '../data/resume';

interface NavbarProps {
  onOpenClassicResume: () => void;
}

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

const SECTION_IDS = ['top', ...LABS.map((l) => l.id), 'independent-works', 'early-timeline'];

export const Navbar: React.FC<NavbarProps> = ({ onOpenClassicResume }) => {
  const { locale, toggleLocale, t } = useI18n();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>('top');
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const elements = SECTION_IDS.map((id) => document.getElementById(id)).filter(
      (el): el is HTMLElement => Boolean(el),
    );
    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.05, 0.25, 0.5] },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  const mobileLinks = [
    ...LABS.map((lab) => ({
      id: lab.id,
      index: lab.index,
      label: t(lab.company),
      sub: t(lab.engagementType),
    })),
    {
      id: 'independent-works',
      index: '08',
      label: t({ zh: '更多独立产品', en: 'Independent works' }),
      sub: 'OpenX · KB · 游助助',
    },
    {
      id: 'early-timeline',
      index: '09',
      label: t({ zh: '早期里程碑', en: 'Early milestones' }),
      sub: '2011 – 2014',
    },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="focus-ring no-print sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-[#EDEDED] focus:px-3 focus:py-2 focus:text-[#141415] button-sm"
      >
        {t({ zh: '跳至正文内容', en: 'Skip to main content' })}
      </a>

      {/* Floating Translucent Centered Navigation (B7) */}
      <header className="no-print pointer-events-none fixed inset-x-0 top-4 z-40 px-3 sm:px-6">
        <div className="pointer-events-auto mx-auto flex max-w-7xl items-center justify-between gap-2 rounded-2xl border border-white/[0.08] bg-[#181818]/85 p-2 backdrop-blur-xl sm:gap-3">
          {/* Flat Wordmark & Simple Geometric Mark */}
          <a
            href="#top"
            className="focus-ring group flex min-w-0 shrink items-center gap-2 rounded-lg px-1.5 py-1 text-[#EDEDED] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1F1F1F] sm:px-2"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/[0.10] bg-[#1F1F1F]">
              <Play size={14} weight="fill" className="text-[#EDEDED]" />
            </span>
            <span className="title-5 truncate whitespace-nowrap font-mono text-[#EDEDED] sm:text-sm">
              play<span className="text-[#85858B]">.link-cv.com</span>
            </span>
          </a>

          {/* Desktop Section Navigation */}
          <nav className="hidden items-center gap-0.5 lg:flex xl:gap-1" aria-label="Primary">
            {LABS.map((lab) => {
              const isActive = activeId === lab.id;
              return (
                <a
                  key={lab.id}
                  href={`#${lab.id}`}
                  aria-current={isActive ? 'location' : undefined}
                  className={`focus-ring title-5 flex items-center gap-1.5 rounded-lg px-2 py-2 whitespace-nowrap transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] xl:px-2.5 ${
                    isActive
                      ? 'bg-[#272727] text-[#EDEDED]'
                      : 'text-[#A1A1A6] hover:bg-[#1F1F1F] hover:text-[#EDEDED]'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full transition-opacity duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive ? 'bg-[#5B9BD5] opacity-100' : 'bg-[#85858B] opacity-40'
                    }`}
                  />
                  <span>{t(lab.navLabel)}</span>
                </a>
              );
            })}
            <a
              href="#early-timeline"
              aria-current={activeId === 'early-timeline' ? 'location' : undefined}
              className={`focus-ring title-5 rounded-lg px-2 py-2 whitespace-nowrap transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] xl:px-2.5 ${
                activeId === 'early-timeline'
                  ? 'bg-[#272727] text-[#EDEDED]'
                  : 'text-[#85858B] hover:bg-[#1F1F1F] hover:text-[#EDEDED]'
              }`}
            >
              {t({ zh: '2011–2014', en: '2011–2014' })}
            </a>
          </nav>

          {/* Actions */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={onOpenClassicResume}
              className="focus-ring button-sm inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2 py-2 whitespace-nowrap text-[#A1A1A6] transition-[color,background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1F1F1F] hover:text-[#EDEDED] active:scale-[0.98] sm:gap-2 sm:px-3"
            >
              <FileText size={16} weight="regular" className="shrink-0 text-[#85858B]" />
              <span className="hidden sm:inline">
                {t({ zh: '经典简历', en: 'Resume' })}
              </span>
              <span className="sm:hidden">{t({ zh: '简历', en: 'CV' })}</span>
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Toggle language"
              data-testid="locale-toggle"
              className="focus-ring btn-inset-highlight button-sm inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-2.5 py-2 font-mono whitespace-nowrap text-[#EDEDED] transition-[color,background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98] sm:gap-2 sm:px-3"
            >
              <Globe size={16} weight="regular" className="hidden shrink-0 text-[#A1A1A6] sm:inline" />
              <span className="hidden sm:inline">{locale === 'zh' ? '中文 / EN' : 'EN / 中文'}</span>
              <span className="sm:hidden">{locale === 'zh' ? 'EN' : '中文'}</span>
            </button>

            {/* Animated Two-Line Menu Toggle (B7) */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              aria-label="Toggle navigation menu"
              className="focus-ring relative inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-[#1F1F1F] text-[#EDEDED] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98] lg:hidden"
            >
              <span className="relative h-3 w-4">
                <span
                  className={`absolute left-0 top-0 block h-0.5 w-4 rounded-full bg-[#EDEDED] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? 'translate-y-[5px] rotate-45' : 'translate-y-0 rotate-0'
                  }`}
                />
                <span
                  className={`absolute left-0 bottom-0 block h-0.5 w-4 rounded-full bg-[#EDEDED] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    mobileOpen ? '-translate-y-[5px] -rotate-45' : 'translate-y-0 rotate-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Full-Height Mobile Menu Panel with Staggered 60ms Link Reveals (B7) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t({ zh: '站点导航', en: 'Site navigation' })}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.3, ease: EASE_WEIGHTED }}
            className="no-print fixed inset-0 z-30 flex flex-col justify-between bg-[#141415]/95 px-6 pt-24 pb-8 backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col gap-2 overflow-y-auto" aria-label="Mobile primary">
              {mobileLinks.map((item, idx) => {
                const isActive = activeId === item.id;
                const delay = shouldReduceMotion ? 0 : Math.min(idx * 0.06, 0.36);
                return (
                  <motion.a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => setMobileOpen(false)}
                    initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0.01 : 0.5,
                      delay,
                      ease: EASE_WEIGHTED,
                    }}
                    className={`focus-ring flex items-center justify-between rounded-xl border px-4 py-3 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'border-white/[0.14] bg-[#272727] text-[#EDEDED]'
                        : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:bg-[#1F1F1F] hover:text-[#EDEDED]'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="caption-4 font-mono tabular-nums text-[#5B9BD5]">
                        {item.index}
                      </span>
                      <span className="title-3 text-[#EDEDED]">{item.label}</span>
                    </span>
                    <span className="caption-5 font-mono text-[#85858B]">{item.sub}</span>
                  </motion.a>
                );
              })}
            </nav>

            <div className="mt-6 flex flex-col gap-3 border-t border-white/[0.08] pt-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenClassicResume();
                }}
                className="focus-ring button-md flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
              >
                <FileText size={16} weight="regular" />
                {t({ zh: '打开经典简历 / 打印 PDF', en: 'Open classic resume / PDF' })}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
