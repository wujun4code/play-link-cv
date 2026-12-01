import React, { useEffect } from 'react';
import { ExternalLink, Printer, X } from 'lucide-react';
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
      className="print-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Classic Resume Quick View"
    >
      <div className="print-only-container relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0C1322] shadow-2xl">
        {/* Modal Header (Hidden in Print/PDF) */}
        <div className="no-print flex items-center justify-between border-b border-white/[0.08] bg-[#070B14] px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {t({ zh: '经典简历速览 (Recruiter Quick-View)', en: 'Classic Resume · Recruiter Quick-View' })}
            </h2>
            <p className="text-xs text-slate-400">
              {t({
                zh: '单页 A4 出版级排版，已自动去除浏览器默认页眉页脚，支持一键另存 PDF',
                en: 'Clean A4 print layout with browser headers/footers suppressed — ready to Save as PDF',
              })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/40 bg-sky-500/15 px-3 py-1.5 text-xs font-semibold text-sky-100 transition hover:bg-sky-500/25 cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" />
              {t({ zh: '打印 / 导出 PDF', en: 'Print / Save PDF' })}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="rounded-lg border border-white/[0.1] bg-white/[0.04] p-1.5 text-slate-300 transition hover:bg-white/[0.1] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Printable A4 Resume Document */}
        <div className="print-scroll-body overflow-y-auto p-6 text-slate-200 print:text-slate-900 space-y-5 print:space-y-2.5">
          {/* Executive Resume Header */}
          <header className="print-avoid-break border-b-2 border-sky-500/40 pb-4 print:border-slate-900 print:pb-2">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-white print:text-[21px] print:leading-tight print:text-slate-950">
                  {t(CANDIDATE.fullName)}
                </h1>
                <p className="mt-0.5 text-sm font-semibold text-sky-300 print:text-[11px] print:text-sky-700">
                  {t(CANDIDATE.titles)}
                </p>
              </div>
              <div className="text-left sm:text-right font-mono text-[11px] leading-snug text-slate-300 print:text-[9.5px] print:text-slate-600">
                <div>
                  {CANDIDATE.contact.email} · WeChat: {CANDIDATE.contact.wechat}
                </div>
                <div className="flex flex-wrap sm:justify-end gap-x-2.5">
                  <a
                    href="https://play.link-cv.com"
                    target="_blank"
                    rel="noreferrer"
                    className="text-sky-300 hover:underline print:text-slate-800 print:no-underline"
                  >
                    play.link-cv.com
                  </a>
                  <a
                    href={CANDIDATE.contact.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-sky-300 hover:underline print:text-slate-800 print:no-underline"
                  >
                    github.com/wujun4code
                    <ExternalLink className="no-print h-2.5 w-2.5" />
                  </a>
                  <a
                    href={CANDIDATE.contact.product}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-0.5 text-fuchsia-300 hover:underline print:text-slate-800 print:no-underline"
                  >
                    mykstyler.com
                    <ExternalLink className="no-print h-2.5 w-2.5" />
                  </a>
                </div>
              </div>
            </div>

            {/* Key Metrics Strip */}
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4 print:mt-1.5 print:grid-cols-4 print:gap-1.5">
              {CANDIDATE.metrics.map((m) => (
                <div
                  key={m.value}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1.5 print:rounded print:border-slate-200 print:bg-slate-50 print:px-2 print:py-1"
                >
                  <div className="font-display text-sm font-bold text-white print:text-[11px] print:leading-tight print:text-slate-950">
                    {m.value}
                  </div>
                  <div className="text-[10px] text-slate-400 print:text-[8.5px] print:text-slate-600">
                    {t(m.label)}
                  </div>
                </div>
              ))}
            </div>

            {/* AI-Native Workflow Callout */}
            <div className="mt-2.5 rounded-lg border border-fuchsia-400/25 bg-fuchsia-500/10 px-3 py-1.5 text-[11px] leading-snug text-fuchsia-100 print:mt-1.5 print:rounded print:border-sky-200 print:bg-sky-50/70 print:px-2.5 print:py-1 print:text-[8.8px] print:leading-[1.35] print:text-slate-800">
              {t(CANDIDATE.aiNativeSummary)}
            </div>
          </header>

          {/* Core Experience */}
          <section className="space-y-3 print:space-y-1.5">
            <h3 className="print-keep-with-next flex items-center gap-1.5 border-b border-white/[0.1] pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-400 print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              <span className="inline-block h-2.5 w-1 rounded-full bg-sky-400 print:h-2 print:bg-slate-900" />
              {t({ zh: '核心工作与项目经历', en: 'Work Experience & Flagship Projects' })}
            </h3>

            <div className="space-y-3 print:space-y-2">
              {LABS.map((lab) => (
                <article
                  key={lab.id}
                  className="print-avoid-break rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 print:rounded-none print:border-0 print:border-l-2 print:border-slate-300 print:bg-transparent print:py-0 print:pl-2.5 print:pr-0"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-bold text-white print:text-[11px] print:leading-snug print:text-slate-950">
                      {t(lab.company)}{' '}
                      <span className="font-normal text-slate-400">|</span>{' '}
                      <span>{t(lab.projectName)}</span>
                      <span className="ml-2 text-xs font-semibold text-sky-300 print:text-[9.5px] print:text-sky-700">
                        · {t(lab.role)}
                      </span>
                    </div>
                    <span className="shrink-0 font-mono text-[11px] font-medium text-slate-400 print:text-[9px] print:text-slate-600">
                      {t(lab.period)}
                    </span>
                  </div>

                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-300 print:mt-0.5 print:space-y-0.5 print:pl-3.5 print:text-[9.3px] print:leading-[1.35] print:text-slate-700">
                    {t(lab.highlights).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>

                  <div className="mt-1.5 flex flex-wrap items-center gap-1 print:mt-1">
                    {lab.stack.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] text-slate-300 print:rounded-sm print:border-slate-200 print:bg-slate-100 print:px-1 print:py-0 print:text-[8px] print:text-slate-700"
                      >
                        {tech}
                      </span>
                    ))}
                    {lab.liveUrl && (
                      <span className="ml-auto font-mono text-[10px] text-slate-400 print:text-[8px] print:text-sky-700">
                        {lab.liveUrl.replace(/^https?:\/\//, '')}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>

          {/* Early Engineering Milestones */}
          <section className="print-avoid-break space-y-2 print:space-y-1">
            <h3 className="print-keep-with-next flex items-center gap-1.5 border-b border-white/[0.1] pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-400 print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              <span className="inline-block h-2.5 w-1 rounded-full bg-sky-400 print:h-2 print:bg-slate-900" />
              {t({ zh: '早期工程经历 (2011–2014)', en: 'Early Career (2011–2014)' })}
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 print:grid-cols-2 print:gap-2">
              {EARLY_CAREER.map((early) => (
                <div
                  key={early.id}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 print:rounded print:border-slate-200 print:bg-slate-50/70 print:px-2.5 print:py-1.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="text-xs font-bold text-white print:text-[9.5px] print:text-slate-950">
                      {t(early.company)} · <span className="font-medium text-sky-300 print:text-sky-700">{t(early.project)}</span>
                    </div>
                    <span className="shrink-0 font-mono text-[10px] text-slate-400 print:text-[8.5px] print:text-slate-600">
                      {early.period}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-300 print:mt-0.5 print:text-[8.8px] print:leading-[1.32] print:text-slate-700">
                    {t(early.summary)}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Technical Skills + Education & Languages */}
          <section className="print-avoid-break space-y-2 print:space-y-1">
            <h3 className="print-keep-with-next flex items-center gap-1.5 border-b border-white/[0.1] pb-1 font-display text-xs font-bold uppercase tracking-widest text-sky-400 print:border-slate-300 print:pb-0.5 print:text-[10px] print:text-slate-900">
              <span className="inline-block h-2.5 w-1 rounded-full bg-sky-400 print:h-2 print:bg-slate-900" />
              {t({ zh: '技术栈、教育背景与语言', en: 'Technical Skills, Education & Languages' })}
            </h3>

            <div className="space-y-1 text-xs print:space-y-0.5 print:text-[9px] print:leading-[1.35]">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en}>
                  <span className="font-bold text-white print:text-slate-950">
                    {t(group.title)}:{' '}
                  </span>
                  <span className="text-slate-300 print:text-slate-700">
                    {group.items.join(' · ')}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-2 border-t border-white/[0.08] pt-2 sm:grid-cols-2 print:grid-cols-2 print:border-slate-200 print:pt-1.5">
              <div className="text-xs text-slate-200 print:text-[9px] print:text-slate-800">
                <span className="font-bold text-white print:text-slate-950">
                  {t({ zh: '教育背景：', en: 'Education: ' })}
                </span>
                {t(CANDIDATE.education.school)} · {t(CANDIDATE.education.degree)} ({CANDIDATE.education.period})
              </div>
              <div className="text-xs text-slate-300 print:text-[9px] print:text-slate-700">
                <span className="font-bold text-white print:text-slate-950">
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
