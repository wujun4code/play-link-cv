import React from 'react';
import {
  ArrowUp,
  ArrowUpRight,
  BookOpen,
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
    <footer className="no-print pt-10 pb-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* Skills Matrix Bento */}
          <div className="surface-card rounded-[28px] p-6 sm:p-7 lg:col-span-7">
            <h2 className="heading-5 text-[var(--text-primary)]">
              {t({ zh: '全栈与后端核心技术栈', en: 'Core engineering tech stack' })}
            </h2>
            <p className="surface-well body-6 mt-4 rounded-2xl p-4 text-[var(--text-secondary)]">
              {t(CANDIDATE.aiNativeSummary)}
            </p>
            <div className="mt-5 space-y-4">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en}>
                  <div className="title-5 text-[var(--text-primary)]">{t(group.title)}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="caption-5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-2.5 py-1 font-mono text-[var(--text-secondary)]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Education + Direct Contact Bento */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div className="surface-card space-y-4 rounded-[28px] p-6">
              <div className="flex items-start gap-3">
                <GraduationCap size={18} weight="regular" className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="caption-4 text-[var(--text-muted)]">
                    {t({ zh: '教育背景', en: 'Education' })}
                  </div>
                  <div className="title-4 mt-1 text-[var(--text-primary)]">
                    {t(CANDIDATE.education.school)}
                  </div>
                  <div className="caption-5 mt-1 text-[var(--text-secondary)]">
                    {t(CANDIDATE.education.degree)} ·{' '}
                    <span className="font-mono tabular-nums text-[var(--text-muted)]">
                      {CANDIDATE.education.period}
                    </span>
                  </div>
                </div>
              </div>

              <div className="h-px bg-[var(--border-subtle)]" />

              <div className="flex items-start gap-3">
                <Translate size={18} weight="regular" className="mt-0.5 shrink-0 text-[var(--accent)]" />
                <div>
                  <div className="caption-4 text-[var(--text-muted)]">
                    {t({ zh: '语言与远程协作', en: 'Languages & collaboration' })}
                  </div>
                  <p className="body-6 mt-1 text-[var(--text-secondary)]">{t(CANDIDATE.languages)}</p>
                </div>
              </div>
            </div>

            <div className="surface-card rounded-[28px] p-6">
              <h3 className="title-2 text-[var(--text-primary)]">
                {t({
                  zh: '欢迎联系面试、远程合作或技术顾问交流',
                  en: 'Available for staff roles, remote delivery & advisory',
                })}
              </h3>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
                  className="focus-ring surface-well caption-4 inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] active:scale-[0.98]"
                >
                  <EnvelopeSimple size={15} weight="regular" className="text-[var(--text-muted)]" />
                  <span>{CANDIDATE.contact.email}</span>
                  <Copy size={14} weight="regular" className="text-[var(--text-muted)]" />
                </button>

                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
                  className="focus-ring surface-well caption-4 inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 font-mono text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-hover)] active:scale-[0.98]"
                >
                  <ChatCircle size={15} weight="regular" className="text-[var(--text-muted)]" />
                  <span>{CANDIDATE.contact.wechat}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenClassicResume}
                  className="focus-ring apple-btn-accent button-sm inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 transition-colors active:scale-[0.98]"
                >
                  <FileText size={15} weight="regular" />
                  <span>{t({ zh: '打开经典简历 / PDF', en: 'Classic resume / PDF' })}</span>
                </button>

                <a
                  href={CANDIDATE.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring apple-btn-secondary button-sm inline-flex items-center gap-1.5 rounded-full px-3.5 py-2"
                >
                  <GithubLogo size={15} weight="regular" className="text-[var(--text-muted)]" />
                  <span>GitHub</span>
                  <ArrowUpRight size={14} weight="regular" className="text-[var(--text-muted)]" />
                </a>

                <a
                  href={CANDIDATE.contact.docs}
                  target="_blank"
                  rel="noreferrer"
                  className="focus-ring apple-btn-secondary button-sm inline-flex items-center gap-1.5 rounded-full px-3.5 py-2"
                >
                  <BookOpen size={15} weight="regular" className="text-[var(--accent)]" />
                  <span>Docs</span>
                  <ArrowUpRight size={14} weight="regular" className="text-[var(--text-muted)]" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-10 h-px bg-[var(--border-subtle)]" />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="caption-5 font-mono text-[var(--text-muted)]">
            play.link-cv.com · {t(CANDIDATE.fullName)}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <span className="caption-5 text-[var(--text-muted)]">
              {t({
                zh: '纯前端静态构建 · 所有交互沙盒均在浏览器本地安全运行',
                en: 'Static client build · All sandboxes run locally in the browser',
              })}
            </span>
            <a
              href="#top"
              className="focus-ring caption-4 inline-flex items-center gap-1 rounded-full px-3 py-1 text-[var(--text-secondary)] transition-colors hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]"
            >
              <ArrowUp size={15} weight="regular" />
              <span>{t({ zh: '返回顶部', en: 'Back to top' })}</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
