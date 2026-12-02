import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight } from '@phosphor-icons/react';
import type { LabMeta } from '../data/resume';
import { useI18n } from '../i18n/context';

interface LabSectionProps {
  lab: LabMeta;
  children: React.ReactNode;
}

export const LabSection: React.FC<LabSectionProps> = ({ lab, children }) => {
  const { t } = useI18n();
  const ref = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -64px 0px', threshold: 0.05 },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      id={lab.id}
      className={`scroll-mt-24 py-16 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:py-20 ${
        revealed ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-[680px]">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="caption-3 font-mono tabular-nums text-[#5B9BD5]">
                Bench {lab.index}
              </span>
              <span className="caption-5 rounded-md border border-white/[0.10] bg-[#1F1F1F] px-2 py-0.5 text-[#EDEDED]">
                {t(lab.engagementType)}
              </span>
              <span className="caption-5 font-mono tabular-nums text-[#85858B]">
                {t(lab.period)}
              </span>
              <span className="text-[#85858B]">·</span>
              <span className="caption-4 text-[#A1A1A6]">{t(lab.role)}</span>
            </div>

            <h2 className="heading-4 mt-3 text-[#EDEDED]">
              {t(lab.company)}
              <span className="mx-2 text-[#85858B]">/</span>
              <span className="text-[#A1A1A6]">{t(lab.projectName)}</span>
            </h2>

            <p className="body-3 mt-4 text-[#A1A1A6]">{t(lab.summary)}</p>
          </div>

          <div className="flex flex-col items-start gap-3 lg:items-end">
            {(lab.liveUrl || lab.secondaryUrl) && (
              <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                {lab.liveUrl && (
                  <a
                    href={lab.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring btn-inset-highlight button-sm inline-flex items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                  >
                    <span>
                      {lab.liveUrlLabel
                        ? t(lab.liveUrlLabel)
                        : t({ zh: '访问线上产品 mykstyler.com', en: 'Visit live app mykstyler.com' })}
                    </span>
                    <ArrowUpRight size={16} weight="regular" className="shrink-0 text-[#A1A1A6]" />
                  </a>
                )}
                {lab.secondaryUrl && (
                  <a
                    href={lab.secondaryUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring button-sm inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#181818] px-3 py-2 text-[#A1A1A6] transition-[background-color,border-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.14] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
                  >
                    <span>
                      {lab.secondaryUrlLabel
                        ? t(lab.secondaryUrlLabel)
                        : lab.secondaryUrl.replace(/^https?:\/\//, '')}
                    </span>
                    <ArrowUpRight size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                  </a>
                )}
              </div>
            )}
            <div className="flex flex-wrap gap-2 lg:justify-end">
              {lab.stack.map((tech) => (
                <span
                  key={tech}
                  className="caption-5 rounded-md border border-white/[0.08] bg-[#181818] px-2 py-1 font-mono text-[#A1A1A6]"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Architecture Highlights */}
        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {t(lab.highlights).map((item, idx) => (
            <div
              key={idx}
              className="surface-card flex items-start gap-3 rounded-xl p-4"
            >
              <span className="caption-4 shrink-0 font-mono tabular-nums text-[#85858B]">
                0{idx + 1}
              </span>
              <p className="body-6 text-[#A1A1A6]">{item}</p>
            </div>
          ))}
        </div>

        {/* Workbench Container (24px outer radius, 16px/24px padding -> nested inner radius) */}
        <div className="surface-card mt-8 overflow-hidden rounded-3xl p-4 sm:p-6">
          {children}
        </div>

        <div className="mt-16 h-px bg-white/[0.08] sm:mt-20" />
      </div>
    </section>
  );
};
