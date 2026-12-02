import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TAGLINE_REVEAL } from '../data/resume';
import { useI18n } from '../i18n/context';

export const TaglineReveal: React.FC = () => {
  const { locale, t } = useI18n();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [revealedCount, setRevealedCount] = useState(0);

  const lines = TAGLINE_REVEAL.lines[locale];
  const totalTokens = useMemo(
    () => lines.reduce((sum, line) => sum + line.length, 0),
    [lines],
  );

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) {
      setRevealedCount(totalTokens);
      return;
    }

    const el = sectionRef.current;
    if (!el) return;

    let inView = false;
    let rafId = 0;

    const computeProgress = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      // Trigger window: begins revealing as section enters lower 88% of viewport,
      // completes cleanly by the time its top reaches upper 28% of viewport.
      const startY = vh * 0.88;
      const endY = vh * 0.28;
      const raw = (startY - rect.top) / Math.max(1, startY - endY);
      const clamped = Math.max(0, Math.min(1, raw));
      const nextCount = Math.round(clamped * totalTokens);
      setRevealedCount((prev) => (prev === nextCount ? prev : nextCount));
    };

    const scheduleCompute = () => {
      if (!inView || rafId) return;
      rafId = window.requestAnimationFrame(computeProgress);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        inView = Boolean(entry?.isIntersecting);
        if (inView) {
          computeProgress();
          window.addEventListener('scroll', scheduleCompute, { passive: true });
          window.addEventListener('resize', scheduleCompute, { passive: true });
        } else {
          window.removeEventListener('scroll', scheduleCompute);
          window.removeEventListener('resize', scheduleCompute);
          // Keep final state if scrolled past, reset cleanly if scrolled far above
          const rect = el.getBoundingClientRect();
          if (rect.top < 0) {
            setRevealedCount(totalTokens);
          } else if (rect.top > (window.innerHeight || 900)) {
            setRevealedCount(0);
          }
        }
      },
      { rootMargin: '80px 0px 80px 0px', threshold: 0 },
    );

    observer.observe(el);
    // Evaluate once on mount in case section starts in viewport
    computeProgress();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', scheduleCompute);
      window.removeEventListener('resize', scheduleCompute);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [reducedMotion, totalTokens]);

  let runningIndex = 0;

  return (
    <section
      ref={sectionRef}
      data-testid="tagline-reveal"
      data-revealed-count={revealedCount}
      data-total-tokens={totalTokens}
      aria-label={t(TAGLINE_REVEAL.eyebrow)}
      className="py-20 sm:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="h-px bg-white/[0.08]" />

        <div className="py-16 sm:py-24">
          <p className="caption-4 font-mono text-[#85858B]">
            {t(TAGLINE_REVEAL.eyebrow)}
          </p>

          <div className="heading-3 mt-6 max-w-[680px] space-y-3 text-[#EDEDED]">
            {lines.map((line, lineIdx) => (
              <p key={lineIdx} className="m-0">
                {line.map((token, tokenIdx) => {
                  const idx = runningIndex++;
                  const isRevealed = reducedMotion || idx < revealedCount;
                  return (
                    <span
                      key={`${lineIdx}-${tokenIdx}`}
                      style={{ opacity: isRevealed ? 1 : 0.28 }}
                      className="transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    >
                      {token}
                      {locale === 'en' && tokenIdx < line.length - 1 ? ' ' : ''}
                    </span>
                  );
                })}
              </p>
            ))}
          </div>
        </div>

        <div className="h-px bg-white/[0.08]" />
      </div>
    </section>
  );
};
