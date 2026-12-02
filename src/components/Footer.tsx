import React from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpenText,
  ChatCircle,
  Copy,
  EnvelopeSimple,
  FileText,
  GithubLogo,
  GraduationCap,
  Translate,
} from '@phosphor-icons/react';
import { CANDIDATE } from '../data/resume';
import { useI18n } from '../i18n/context';

interface FooterProps {
  onCopy: (label: string, value: string) => void;
  onOpenClassicResume: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onCopy, onOpenClassicResume }) => {
  const { t } = useI18n();

  return (
    <footer className="no-print pt-16 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Skills Matrix + Education & Direct Contact */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="surface-card rounded-3xl p-6 lg:col-span-7">
            <h2 className="heading-6 text-[#EDEDED]">
              {t({ zh: '全栈与后端核心技术栈', en: 'Core engineering tech stack' })}
            </h2>
            <p className="surface-raised body-6 mt-4 rounded-xl p-3 text-[#A1A1A6]">
              {t(CANDIDATE.aiNativeSummary)}
            </p>
            <div className="mt-6 space-y-4">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en}>
                  <div className="title-5 text-[#EDEDED]">{t(group.title)}</div>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-1 font-mono text-[#A1A1A6]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="surface-card space-y-4 rounded-3xl p-6">
              <div className="flex items-start gap-3">
                <GraduationCap size={18} weight="regular" className="mt-0.5 shrink-0 text-[#85858B]" />
                <div>
                  <div className="caption-4 text-[#85858B]">
                    {t({ zh: '教育背景', en: 'Education' })}
                  </div>
                  <div className="title-4 mt-1 text-[#EDEDED]">
                    {t(CANDIDATE.education.school)}
                  </div>
                  <div className="caption-5 mt-1 text-[#A1A1A6]">
                    {t(CANDIDATE.education.degree)} ·{' '}
                    <span className="font-mono tabular-nums text-[#85858B]">
                      {CANDIDATE.education.period}
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-px bg-white/[0.08]" />

              <div className="flex items-start gap-3">
                <Translate size={18} weight="regular" className="mt-0.5 shrink-0 text-[#85858B]" />
                <div>
                  <div className="caption-4 text-[#85858B]">
                    {t({ zh: '语言与远程协作', en: 'Languages & collaboration' })}
                  </div>
                  <p className="body-6 mt-1 text-[#A1A1A6]">{t(CANDIDATE.languages)}</p>
                </div>
              </div>
            </div>

            {/* Direct CTA Card (Flat Graphite, Zero Gradient Wash) */}
            <div className="surface-card rounded-3xl p-6">
              <h3 className="title-2 text-[#EDEDED]">
                {t({
                  zh: '欢迎联系面试、远程合作或技术顾问交流',
                  en: 'Available for staff roles, remote delivery, and technical advisory',
                })}
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
                  className="focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 font-mono text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                >
                  <EnvelopeSimple size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                  <span>{CANDIDATE.contact.email}</span>
                  <Copy size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
                  className="focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 font-mono text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                >
                  <ChatCircle size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                  <span>{CANDIDATE.contact.wechat}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenClassicResume}
                  className="focus-ring button-sm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
                >
                  <FileText size={16} weight="regular" className="shrink-0" />
                  <span>{t({ zh: '打开经典简历 / 打印 PDF', en: 'Classic resume / PDF' })}</span>
                </button>

                <a
                  href={CANDIDATE.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring btn-inset-highlight button-sm inline-flex items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                >
                  <GithubLogo size={16} weight="regular" className="shrink-0 text-[#A1A1A6]" />
                  <span>GitHub</span>
                  <ArrowUpRight size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                </a>

                <a
                  href={CANDIDATE.contact.docs}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring btn-inset-highlight button-sm inline-flex items-center gap-2 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED] transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-white/[0.16] hover:bg-[#272727] active:scale-[0.98]"
                >
                  <BookOpenText size={16} weight="regular" className="shrink-0 text-[#A1A1A6]" />
                  <span className="font-mono">docs.kuberguide.org</span>
                  <ArrowUpRight size={16} weight="regular" className="shrink-0 text-[#85858B]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 h-px bg-white/[0.08]" />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
          <div className="caption-5 font-mono text-[#85858B]">
            play.link-cv.com · {t(CANDIDATE.fullName)}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="caption-5 text-[#85858B]">
              {t({
                zh: '纯前端静态构建 · 所有交互沙盒均在浏览器本地安全运行',
                en: 'Static client build · All sandboxes run locally in the browser',
              })}
            </span>
            <a
              href="#top"
              className="focus-ring caption-4 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#A1A1A6] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#1F1F1F] hover:text-[#EDEDED]"
            >
              <ArrowUp size={16} weight="regular" />
              <span>{t({ zh: '返回顶部', en: 'Back to top' })}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
