import React, { useEffect } from 'react';
import { ArrowUpRight, Printer, X } from '@phosphor-icons/react';
import { CANDIDATE, EARLY_CAREER, LABS } from '../data/resume';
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
                zh: '单页 A4 出版级排版，已自动去除浏览器默认页眉页脚，支持一键另存 PDF',
                en: 'Single page A4 print layout with browser headers suppressed, ready to save as PDF',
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
        <div className="print-scroll-body space-y-6 overflow-y-auto p-6 text-[#EDEDED] print:space-y-2.5 print:text-slate-900">
          {/* Executive Resume Header */}
          <header className="print-avoid-break pb-4 print:border-b-2 print:border-slate-900 print:pb-2">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="heading-5 text-[#EDEDED] print:text-[21px] print:leading-tight print:text-slate-950">
                  {t(CANDIDATE.fullName)}
                </h1>
                <p className="body-5 mt-1 text-[#A1A1A6] print:text-[11px] print:text-slate-700">
                  {t(CANDIDATE.titles)}
                </p>
              </div>
              <div className="caption-5 text-left font-mono text-[#A1A1A6] sm:text-right print:text-[9.5px] print:text-slate-600">
                <div>
                  {CANDIDATE.contact.email} · WeChat: {CANDIDATE.contact.wechat}
                </div>
                <div className="mt-1 flex flex-wrap gap-x-3 sm:justify-end">
                  <a
                    href="https://play.link-cv.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#EDEDED] hover:underline print:text-slate-800 print:no-underline"
                  >
                    play.link-cv.com
                  </a>
                  <a
                    href={CANDIDATE.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#EDEDED] print:text-slate-800 print:no-underline"
                  >
                    <span>github.com/wujun4code</span>
                    <ArrowUpRight size={12} weight="regular" className="no-print" />
                  </a>
                  <a
                    href={CANDIDATE.contact.product}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[#A1A1A6] hover:text-[#EDEDED] print:text-slate-800 print:no-underline"
                  >
                    <span>mykstyler.com</span>
                    <ArrowUpRight size={12} weight="regular" className="no-print" />
                  </a>
                </div>
              </div>
            </div>

            {/* Key Metrics Strip */}
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 print:mt-1.5 print:grid-cols-4 print:gap-1.5">
              {CANDIDATE.metrics.map((m) => (
                <div
                  key={m.value}
                  className="rounded-lg border border-white/[0.08] bg-[#1F1F1F] p-3 print:rounded print:border-slate-200 print:bg-slate-50 print:px-2 print:py-1"
                >
                  <div className="body-4 font-mono tabular-nums text-[#EDEDED] print:text-[11px] print:leading-tight print:text-slate-950">
                    {m.value}
                  </div>
                  <div className="caption-5 mt-0.5 text-[#85858B] print:text-[8.5px] print:text-slate-600">
                    {t(m.label)}
                  </div>
                </div>
              ))}
            </div>

            {/* AI Workflow Summary */}
            <div className="caption-5 mt-3 rounded-lg border border-white/[0.08] bg-[#141415] p-3 text-[#A1A1A6] print:mt-1.5 print:rounded print:border-slate-200 print:bg-slate-50 print:px-2.5 print:py-1 print:text-[8.8px] print:leading-[1.35] print:text-slate-800">
              {t(CANDIDATE.aiNativeSummary)}
            </div>
          </header>

          <div className="no-print h-px bg-white/[0.08]" />

          {/* Core Experience */}
          <section className="space-y-3 print:space-y-1.5">
            <h3 className="print-keep-with-next title-4 text-[#EDEDED] print:border-b print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              {t({ zh: '核心工作与项目经历', en: 'Work experience & flagship projects' })}
            </h3>

            <div className="space-y-3 print:space-y-2">
              {LABS.map((lab) => (
                <article
                  key={lab.id}
                  className="print-avoid-break rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-4 print:rounded-none print:border-0 print:border-l-2 print:border-slate-300 print:bg-transparent print:py-0 print:pr-0 print:pl-2.5"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="body-4 text-[#EDEDED] print:text-[11px] print:leading-snug print:text-slate-950">
                      {t(lab.company)}{' '}
                      <span className="font-normal text-[#85858B]">|</span>{' '}
                      <span>{t(lab.projectName)}</span>
                      <span className="caption-4 ml-2 text-[#A1A1A6] print:text-[9.5px] print:text-slate-700">
                        · {t(lab.role)}
                      </span>
                    </div>
                    <span className="caption-5 shrink-0 font-mono tabular-nums text-[#85858B] print:text-[9px] print:text-slate-600">
                      {t(lab.period)}
                    </span>
                  </div>

                  <ul className="body-6 mt-2 list-disc space-y-1 pl-4 text-[#A1A1A6] print:mt-0.5 print:space-y-0.5 print:pl-3.5 print:text-[9.3px] print:leading-[1.35] print:text-slate-700">
                    {t(lab.highlights).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>

                  <div className="mt-3 flex flex-wrap items-center gap-2 print:mt-1 print:gap-1">
                    {lab.stack.map((tech) => (
                      <span
                        key={tech}
                        className="caption-5 rounded border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono text-[#A1A1A6] print:rounded-sm print:border-slate-200 print:bg-slate-100 print:px-1 print:py-0 print:text-[8px] print:text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                    {lab.liveUrl && (
                      <span className="caption-5 ml-auto font-mono text-[#85858B] print:text-[8px] print:text-slate-700">
                        {lab.liveUrl.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Early Engineering Milestones */}
          <section className="print-avoid-break space-y-3 print:space-y-1">
            <h3 className="print-keep-with-next title-4 text-[#EDEDED] print:border-b print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              {t({ zh: '早期工程经历 (2011–2014)', en: 'Early career (2011–2014)' })}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
              {EARLY_CAREER.map((early) => (
                <div
                  key={early.id}
                  className="rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-3 print:rounded print:border-slate-200 print:bg-slate-50/70 print:px-2.5 print:py-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="caption-3 text-[#EDEDED] print:text-[9.5px] print:text-slate-950">
                      {t(early.company)} ·{' '}
                      <span className="font-normal text-[#A1A1A6] print:text-slate-700">
                        {t(early.project)}
                      </span>
                    </div>
                    <span className="caption-5 shrink-0 font-mono tabular-nums text-[#85858B] print:text-[8.5px] print:text-slate-600">
                      {early.period}
                    </span>
                  </div>
                  <p className="caption-5 mt-1 text-[#A1A1A6] print:mt-0.5 print:text-[8.8px] print:leading-[1.32] print:text-slate-700">
                    {t(early.summary)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Skills + Education & Languages */}
          <section className="print-avoid-break space-y-3 print:space-y-1">
            <h3 className="print-keep-with-next title-4 text-[#EDEDED] print:border-b print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              {t({ zh: '技术栈、教育背景与语言', en: 'Technical skills, education & languages' })}
            </h3>

            <div className="caption-2 space-y-1 print:space-y-0.5 print:text-[9px] print:leading-[1.35]">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en}>
                  <span className="font-medium text-[#EDEDED] print:text-slate-950">
                    {t(group.title)}:{' '}
                  </span>
                  <span className="text-[#A1A1A6] print:text-slate-700">
                    {group.items.join(' · ')}
                  </span>
                </div>
              ))}
            </div>

            <div className="h-px bg-white/[0.08] print:bg-slate-200" />

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 print:grid-cols-2 print:pt-1">
              <div className="caption-2 text-[#A1A1A6] print:text-[9px] print:text-slate-800">
                <span className="font-medium text-[#EDEDED] print:text-slate-950">
                  {t({ zh: '教育背景：', en: 'Education: ' })}
                </span>
                {t(CANDIDATE.education.school)} · {t(CANDIDATE.education.degree)} ({CANDIDATE.education.period})
              </div>
              <div className="caption-2 text-[#A1A1A6] print:text-[9px] print:text-slate-700">
                <span className="font-medium text-[#EDEDED] print:text-slate-950">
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
