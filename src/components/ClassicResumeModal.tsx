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
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Classic Resume Quick View"
    >
      <div className="print-only-container relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/[0.12] bg-[#0C1322] shadow-2xl">
        {/* Modal Header */}
        <div className="no-print flex items-center justify-between border-b border-white/[0.08] bg-[#070B14] px-5 py-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-white">
              {t({ zh: '经典简历速览 (Recruiter Quick-View)', en: 'Classic Resume · Recruiter Quick-View' })}
            </h2>
            <p className="text-xs text-slate-400">
              {t({ zh: '一页紧凑排版，支持直接打印或另存为 PDF', en: 'Compact scannable layout · Ready to print or save as PDF' })}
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

        {/* Printable Resume Body */}
        <div className="overflow-y-auto p-6 text-slate-200 space-y-6">
          {/* Header */}
          <div className="border-b border-white/[0.1] pb-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h1 className="font-display text-2xl font-bold text-white print:text-slate-900">
                {t(CANDIDATE.fullName)}
              </h1>
              <span className="font-mono text-xs text-sky-300 print:text-slate-600">
                play.link-cv.com
              </span>
            </div>
            <p className="mt-1 text-sm font-medium text-slate-300 print:text-slate-700">
              {t(CANDIDATE.titles)}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-xs text-slate-400 print:text-slate-600">
              <span>Email: {CANDIDATE.contact.email}</span>
              <span>Phone: {CANDIDATE.contact.phone}</span>
              <span>WeChat: {CANDIDATE.contact.wechat}</span>
              <a
                href={CANDIDATE.contact.github}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-sky-300 hover:underline print:text-slate-800"
              >
                github.com/wujun4code
                <ExternalLink className="no-print h-3 w-3" />
              </a>
              <a
                href={CANDIDATE.contact.product}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-fuchsia-300 hover:underline print:text-slate-800"
              >
                mykstyler.com
                <ExternalLink className="no-print h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Core Experience */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400 print:text-slate-900">
              {t({ zh: '核心工作与项目经历', en: 'Work Experience & Flagship Projects' })}
            </h3>
            <div className="mt-3 space-y-4">
              {LABS.map((lab) => (
                <div key={lab.id} className="border-l-2 border-white/[0.12] pl-3.5 print:border-slate-300">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-bold text-white print:text-slate-900">
                      {t(lab.company)} — {t(lab.projectName)}
                    </div>
                    <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                      {t(lab.period)}
                    </span>
                  </div>
                  <div className="text-xs font-medium text-sky-300 print:text-slate-700">
                    {t(lab.role)}
                  </div>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                    {t(lab.highlights).map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                  <div className="mt-1.5 font-mono text-[11px] text-slate-400 print:text-slate-600">
                    Stack: {lab.stack.join(' · ')}
                  </div>
                </div>
              ))}

              {EARLY_CAREER.map((early) => (
                <div key={early.id} className="border-l-2 border-white/[0.08] pl-3.5 print:border-slate-300">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="text-sm font-bold text-white print:text-slate-900">
                      {t(early.company)} — {t(early.project)}
                    </div>
                    <span className="font-mono text-xs text-slate-400 print:text-slate-600">
                      {early.period}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                    {t(early.summary)}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Skills */}
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400 print:text-slate-900">
              {t({ zh: '技术栈', en: 'Technical Skills' })}
            </h3>
            <div className="mt-2.5 space-y-2 text-xs">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en} className="leading-relaxed">
                  <span className="font-semibold text-white print:text-slate-900">
                    {t(group.title)}:{' '}
                  </span>
                  <span className="text-slate-300 print:text-slate-700">
                    {group.items.join(' · ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Education & Languages */}
          <div className="grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400 print:text-slate-900">
                {t({ zh: '教育背景', en: 'Education' })}
              </h3>
              <div className="mt-1.5 text-xs text-slate-200 print:text-slate-800">
                <strong>{t(CANDIDATE.education.school)}</strong> · {t(CANDIDATE.education.degree)} (
                {CANDIDATE.education.period})
              </div>
            </div>
            <div>
              <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-sky-400 print:text-slate-900">
                {t({ zh: '语言能力', en: 'Languages' })}
              </h3>
              <div className="mt-1.5 text-xs leading-relaxed text-slate-300 print:text-slate-700">
                {t(CANDIDATE.languages)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
