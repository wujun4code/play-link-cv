import React, { useEffect } from 'react';
import { ArrowUpRight, Printer, X } from '@phosphor-icons/react';
import { CANDIDATE, EARLY_CAREER, INDEPENDENT_PRODUCTS, LABS } from '../data/resume';
import { useI18n } from '../i18n/context';

interface ClassicResumeModalProps {
  open: boolean;
  onClose: () => void;
}

export const ClassicResumeModal: React.FC<ClassicResumeModalProps> = ({ open, onClose }) => {
  const { t } = useI18n();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Classic resume quick view"
    >
      <div className="print-only-container relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#181818]">
        {/* Modal Header (Hidden in Print/PDF) */}
        <div className="no-print flex items-center justify-between gap-4 bg-[#141415] px-6 py-4">
          <div>
            <h2 className="title-2 text-[#EDEDED]">
              {t({ zh: '经典简历速览', en: 'Classic resume quick view' })}
            </h2>
            <p className="caption-5 mt-1 text-[#85858B]">
              {t({
                zh: 'A4 双页出版级排版，已自动去除浏览器默认页眉页脚，支持一键另存 PDF',
                en: 'Publication-grade 2-page A4 print layout with browser headers suppressed, ready to save as PDF',
              })}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="focus-ring button-sm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
            >
              <Printer size={16} weight="regular" />
              <span>{t({ zh: '打印 / 导出 PDF', en: 'Print / Save PDF' })}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="focus-ring inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/[0.10] bg-[#1F1F1F] text-[#A1A1A6] transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] hover:text-[#EDEDED] active:scale-[0.98]"
            >
              <X size={16} weight="regular" />
            </button>
          </div>
        </div>
        <div className="no-print h-px bg-white/[0.08]" />

        {/* Printable A4 Resume Document */}
        <div className="print-scroll-body resume-doc space-y-6 overflow-y-auto p-6 text-[#EDEDED]">
          {/* Executive Resume Header */}
          <header className="print-avoid-break resume-header pb-4">
            <div className="resume-header-top flex flex-wrap items-start justify-between gap-3">
              <h1 className="heading-5 resume-name text-[#EDEDED]">
                {t(CANDIDATE.fullName)}
              </h1>
              <div className="caption-5 resume-contact shrink-0 text-left font-mono text-[#A1A1A6] sm:text-right">
                <div>
                  {CANDIDATE.contact.email} · WeChat: {CANDIDATE.contact.wechat}
                </div>
                <div className="resume-contact-links mt-1 flex flex-wrap gap-x-3 sm:justify-end">
                  <a
                    href="https://play.link-cv.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#EDEDED] hover:underline"
                  >
                    play.link-cv.com
                  </a>
                  <a
                    href={CANDIDATE.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#EDEDED]"
                  >
                    <span>github.com/wujun4code</span>
                    <ArrowUpRight size={12} weight="regular" className="no-print" />
                  </a>
                  <a
                    href={CANDIDATE.contact.docs}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#EDEDED]"
                  >
                    <span>docs.kuberguide.org</span>
                    <ArrowUpRight size={12} weight="regular" className="no-print" />
                  </a>
                  <a
                    href={CANDIDATE.contact.product}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#EDEDED]"
                  >
                    <span>mykstyler.com</span>
                    <ArrowUpRight size={12} weight="regular" className="no-print" />
                  </a>
                </div>
              </div>
            </div>
            <p className="body-5 resume-subtitle mt-2 text-[#A1A1A6]">
              {t(CANDIDATE.titles)}
            </p>

            {/* Key Metrics Strip */}
            <div className="resume-metrics mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {CANDIDATE.metrics.map((m) => (
                <div
                  key={m.value}
                  className="resume-metric-card rounded-lg border border-white/[0.08] bg-[#1F1F1F] p-3"
                >
                  <div className="body-4 resume-metric-value font-mono tabular-nums text-[#EDEDED]">
                    {m.value}
                  </div>
                  <div className="caption-5 resume-metric-label mt-0.5 text-[#85858B]">
                    {t(m.label)}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Coding & Boundary Summary */}
            <div className="caption-5 resume-summary mt-3 rounded-lg border border-white/[0.08] bg-[#141415] p-3 text-[#A1A1A6]">
              {t(CANDIDATE.aiNativeSummary)}
            </div>
          </header>

          <div className="no-print h-px bg-white/[0.08]" />

          {/* Core Experience */}
          <section className="resume-section space-y-3">
            <h3 className="print-keep-with-next resume-section-title title-4 text-[#EDEDED]">
              {t({
                zh: '核心工作与项目经历（兼职合伙 / 合同项目 / 独立项目 / 企业全职）',
                en: 'Work experience & flagship projects (Part-time / Contractor / Independent / Full-time)',
              })}
            </h3>

            <div className="resume-project-list space-y-3">
              {LABS.map((lab) => (
                <article
                  key={lab.id}
                  className="print-avoid-break resume-project rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-4"
                >
                  <div className="resume-project-header flex items-baseline justify-between gap-4">
                    <div className="body-4 resume-project-title min-w-0 flex-1 text-[#EDEDED]">
                      <span>{t(lab.company)}</span>
                      <span className="resume-sep mx-1.5 font-normal text-[#85858B]">|</span>
                      <span>{t(lab.projectName)}</span>
                    </div>
                    <span className="caption-5 resume-project-period shrink-0 whitespace-nowrap font-mono tabular-nums text-[#85858B]">
                      {t(lab.period)}
                    </span>
                  </div>

                  <div className="resume-project-meta mt-0.5 flex items-baseline justify-between gap-3">
                    <span className="caption-4 resume-project-role min-w-0 text-[#A1A1A6]">
                      {t(lab.role)}
                    </span>
                    {(lab.liveUrl || lab.secondaryUrl) && (
                      <div className="flex shrink-0 items-center gap-2 whitespace-nowrap">
                        {lab.liveUrl && (
                          <a
                            href={lab.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="caption-5 resume-project-link inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[#85858B] hover:text-[#EDEDED]"
                          >
                            <span>{lab.liveUrl.replace(/^https?:\/\//, '')}</span>
                            <ArrowUpRight size={11} weight="regular" className="no-print" />
                          </a>
                        )}
                        {lab.secondaryUrl && (
                          <a
                            href={lab.secondaryUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="caption-5 resume-project-link inline-flex shrink-0 items-center gap-1 whitespace-nowrap font-mono text-[#85858B] hover:text-[#EDEDED]"
                          >
                            <span>{lab.secondaryUrl.replace(/^https?:\/\//, '')}</span>
                            <ArrowUpRight size={11} weight="regular" className="no-print" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  <ul className="body-6 resume-bullets mt-2 list-disc space-y-1 pl-4 text-[#A1A1A6]">
                    {t(lab.highlights).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>

                  <div className="resume-tech-row mt-3 flex flex-wrap items-center gap-1.5">
                    {lab.stack.map((tech) => (
                      <span
                        key={tech}
                        className="caption-5 resume-tech-tag rounded border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono text-[#A1A1A6]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Additional Independent Products (2025.07 – Present) */}
          <section className="print-avoid-break resume-section space-y-3">
            <h3 className="print-keep-with-next resume-section-title title-4 text-[#EDEDED]">
              {t({
                zh: '其他独立产品（自由职业 / 独立开发者 · 2025.07 – 至今）',
                en: 'Additional independent products (2025.07 – Present)',
              })}
            </h3>
            <div className="resume-indie-grid grid grid-cols-1 gap-3 sm:grid-cols-3">
              {INDEPENDENT_PRODUCTS.map((item) => (
                <div
                  key={item.id}
                  className="print-avoid-break resume-indie-card rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-3"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="caption-3 resume-early-company min-w-0 text-[#EDEDED]">
                      {t(item.name)}
                    </div>
                    {item.urlLabel && (
                      <span className="caption-5 resume-early-period shrink-0 whitespace-nowrap font-mono text-[#85858B]">
                        {item.urlLabel}
                      </span>
                    )}
                  </div>
                  <div className="caption-5 resume-early-project mt-0.5 text-[#A1A1A6]">
                    {t(item.subtitle)}
                  </div>
                  <p className="caption-5 resume-early-summary mt-1 text-[#A1A1A6]">
                    {t(item.summary)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Early Engineering Milestones */}
          <section className="print-avoid-break resume-section space-y-3">
            <h3 className="print-keep-with-next resume-section-title title-4 text-[#EDEDED]">
              {t({ zh: '早期全职工程经历 (2011–2014)', en: 'Early full-time career (2011–2014)' })}
            </h3>
            <div className="resume-early-grid grid grid-cols-1 gap-3 sm:grid-cols-2">
              {EARLY_CAREER.map((early) => (
                <div
                  key={early.id}
                  className="print-avoid-break resume-early-card rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-3.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="caption-3 resume-early-company min-w-0 text-[#EDEDED]">
                      {t(early.company)}
                    </div>
                    <span className="caption-5 resume-early-period shrink-0 whitespace-nowrap font-mono tabular-nums text-[#85858B]">
                      {early.period}
                    </span>
                  </div>
                  <div className="caption-4 resume-early-project mt-0.5 text-[#A1A1A6]">
                    {t(early.project)} · {t(early.role)}
                  </div>
                  <p className="caption-5 resume-early-summary mt-1.5 text-[#A1A1A6]">
                    {t(early.summary)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Skills + Education & Languages */}
          <section className="print-avoid-break resume-section space-y-3">
            <h3 className="print-keep-with-next resume-section-title title-4 text-[#EDEDED]">
              {t({ zh: '技术栈、教育背景与语言', en: 'Technical skills, education & languages' })}
            </h3>

            <div className="caption-2 resume-skills space-y-1.5">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en} className="resume-skill-row">
                  <span className="resume-skill-label font-medium text-[#EDEDED]">
                    {t(group.title)}:{' '}
                  </span>
                  <span className="text-[#A1A1A6]">
                    {group.items.join(' · ')}
                  </span>
                </div>
              ))}
            </div>

            <div className="resume-divider h-px bg-white/[0.08]" />

            <div className="print-avoid-break resume-edu-grid grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div className="caption-2 resume-edu-item text-[#A1A1A6]">
                <span className="resume-edu-label font-medium text-[#EDEDED]">
                  {t({ zh: '教育背景：', en: 'Education: ' })}
                </span>
                {t(CANDIDATE.education.school)} · {t(CANDIDATE.education.degree)} ({CANDIDATE.education.period})
              </div>
              <div className="caption-2 resume-edu-item text-[#A1A1A6]">
                <span className="resume-edu-label font-medium text-[#EDEDED]">
                  {t({ zh: '语言能力：', en: 'Languages: ' })}
                </span>
                {t(CANDIDATE.languages)}
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
