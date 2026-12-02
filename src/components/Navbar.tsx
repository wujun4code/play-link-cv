import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, FileText, Globe, Moon, Play, Sun } from '@phosphor-icons/react';
import { useI18n } from '../i18n/context';
import { useTheme } from '../theme/context';
import { CANDIDATE, LABS } from '../data/resume';

interface NavbarProps {
  onOpenClassicResume: () => void;
  onSelectLab?: (labId: string) => void;
}

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

export const Navbar: React.FC<NavbarProps> = ({ onOpenClassicResume, onSelectLab }) => {
  const { locale, toggleLocale, t } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const shouldReduceMotion = useReducedMotion();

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

  return (
    <>
      <a
        href="#main-content"
        className="focus-ring no-print sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-full focus:px-4 focus:py-2 apple-btn-solid button-sm"
      >
        {t({ zh: '跳至正文内容', en: 'Skip to main content' })}
      </a>

      {/* Floating Frosted-Glass Apple Capsule Navigation */}
      <header className="no-print pointer-events-none fixed inset-x-0 top-4 z-40 px-3 sm:px-6">
        <div className="apple-nav-pill pointer-events-auto mx-auto flex max-w-5xl items-center justify-between gap-2 rounded-full py-2 pr-2 pl-3 sm:gap-3 sm:pl-4">
          {/* Brand Mark */}
          <a
            href="#top"
            className="focus-ring group flex min-w-0 shrink items-center gap-2.5 rounded-full py-0.5 pr-2 text-[var(--text-primary)]"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-xs">
              <Play size={12} weight="fill" />
            </span>
            <span className="title-4 truncate whitespace-nowrap text-[var(--text-primary)]">
              {t(CANDIDATE.fullName)}
            </span>
          </a>

          {/* Center Minimal Navigation */}
          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            <a
              href="#workbenches"
              className="focus-ring caption-1 rounded-full px-3.5 py-1.5 whitespace-nowrap text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              {t({ zh: '交互沙盒', en: 'Workbenches' })}
            </a>
            <a
              href="#independent-works"
              className="focus-ring caption-1 rounded-full px-3.5 py-1.5 whitespace-nowrap text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              {t({ zh: '独立作品', en: 'Independent' })}
            </a>
            <a
              href="#early-timeline"
              className="focus-ring caption-1 rounded-full px-3.5 py-1.5 whitespace-nowrap text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              {t({ zh: '2011–2014', en: '2011–2014' })}
            </a>
            <a
              href={CANDIDATE.contact.docs}
              target="_blank"
              rel="noreferrer"
              className="focus-ring caption-1 inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 whitespace-nowrap text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              <span>{t({ zh: '技术文档', en: 'Docs' })}</span>
              <ArrowUpRight size={13} weight="regular" className="opacity-70" />
            </a>
          </nav>

          {/* Right Controls: Theme + Locale + Classic Resume PDF */}
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              data-testid="theme-toggle"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
              title={theme === 'light' ? 'Dark mode' : 'Light mode'}
              className="focus-ring inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--text-secondary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)] active:scale-[0.96]"
            >
              {theme === 'light' ? (
                <Moon size={15} weight="regular" />
              ) : (
                <Sun size={15} weight="regular" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              aria-label="Toggle language"
              data-testid="locale-toggle"
              className="focus-ring caption-4 inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] px-2.5 font-mono whitespace-nowrap text-[var(--text-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] active:scale-[0.97]"
            >
              <Globe size={14} weight="regular" className="hidden text-[var(--text-muted)] sm:inline" />
              <span>{locale === 'zh' ? 'EN' : '中文'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenClassicResume}
              data-testid="open-classic-resume-nav"
              className="focus-ring apple-btn-accent button-xsm inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 whitespace-nowrap transition-[background-color,transform] duration-200 active:scale-[0.97]"
            >
              <FileText size={14} weight="regular" className="shrink-0" />
              <span className="hidden sm:inline">
                {t({ zh: '经典简历 / PDF', en: 'Resume / PDF' })}
              </span>
              <span className="sm:hidden">{t({ zh: 'PDF', en: 'PDF' })}</span>
            </button>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-panel"
              aria-label="Toggle navigation menu"
              className="focus-ring relative inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--surface-card)] text-[var(--text-primary)] transition-colors duration-200 hover:bg-[var(--surface-hover)] md:hidden"
            >
              <span className="relative h-2.5 w-3.5">
                <span
                  className={`absolute top-0 left-0 block h-0.5 w-3.5 rounded-full bg-current transition-transform duration-300 ${
                    mobileOpen ? 'translate-y-[4px] rotate-45' : 'translate-y-0 rotate-0'
                  }`}
                />
                <span
                  className={`absolute bottom-0 left-0 block h-0.5 w-3.5 rounded-full bg-current transition-transform duration-300 ${
                    mobileOpen ? '-translate-y-[4px] -rotate-45' : 'translate-y-0 rotate-0'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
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
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.25, ease: EASE_WEIGHTED }}
            className="no-print fixed inset-0 z-30 flex flex-col justify-between bg-[var(--surface-page)]/95 px-5 pt-24 pb-8 backdrop-blur-2xl md:hidden"
          >
            <nav className="flex flex-col gap-2 overflow-y-auto" aria-label="Mobile primary">
              <div className="caption-4 px-2 pb-1 font-mono text-[var(--text-muted)]">
                {t({ zh: '可交互工程沙盒 (01–07)', en: 'Interactive workbenches (01–07)' })}
              </div>
              {LABS.map((lab) => (
                <a
                  key={lab.id}
                  href={`#${lab.id}`}
                  onClick={() => {
                    onSelectLab?.(lab.id);
                    setMobileOpen(false);
                  }}
                  className="focus-ring surface-card flex items-center justify-between rounded-2xl px-4 py-3 text-[var(--text-primary)]"
                >
                  <span className="flex items-center gap-3">
                    <span className="caption-4 font-mono tabular-nums text-[var(--accent)]">
                      {lab.index}
                    </span>
                    <span className="title-4">{t(lab.company)}</span>
                  </span>
                  <span className="caption-5 font-mono text-[var(--text-muted)]">
                    {t(lab.shortTag)}
                  </span>
                </a>
              ))}

              <div className="mt-2 grid grid-cols-2 gap-2">
                <a
                  href="#independent-works"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring surface-card title-5 rounded-2xl px-4 py-3 text-center text-[var(--text-primary)]"
                >
                  {t({ zh: '独立作品', en: 'Independent' })}
                </a>
                <a
                  href="#early-timeline"
                  onClick={() => setMobileOpen(false)}
                  className="focus-ring surface-card title-5 rounded-2xl px-4 py-3 text-center text-[var(--text-primary)]"
                >
                  {t({ zh: '早期里程碑', en: '2011–2014' })}
                </a>
              </div>
            </nav>

            <div className="mt-4 flex flex-col gap-2 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenClassicResume();
                }}
                className="focus-ring apple-btn-accent button-md flex w-full cursor-pointer items-center justify-center gap-2 rounded-full px-4 py-2.5"
              >
                <FileText size={16} weight="regular" />
                <span>{t({ zh: '打开经典简历 / 导出 PDF', en: 'Open classic resume / PDF' })}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
