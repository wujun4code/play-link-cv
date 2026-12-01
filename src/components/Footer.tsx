import React from 'react';
import {
  Copy,
  ExternalLink,
  FileText,
  Github,
  GraduationCap,
  Languages,
  Mail,
  MessageSquare,
  Phone,
} from 'lucide-react';
import { CANDIDATE } from '../data/resume';
import { useI18n } from '../i18n/context';

interface FooterProps {
  onCopy: (label: string, value: string) => void;
  onOpenClassicResume: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onCopy, onOpenClassicResume }) => {
  const { t } = useI18n();

  return (
    <footer className="no-print py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Skills Matrix + Education & Languages */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="studio-card rounded-2xl p-6 lg:col-span-7">
            <h2 className="font-display text-lg font-bold text-white">
              {t({ zh: '全栈与后端核心技术栈', en: 'Core Engineering Tech Stack' })}
            </h2>
            <div className="mt-4 space-y-4">
              {CANDIDATE.skillGroups.map((group) => (
                <div key={group.title.en}>
                  <div className="text-xs font-semibold text-sky-300">{t(group.title)}</div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-slate-200"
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
            <div className="studio-card rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t({ zh: '教育背景', en: 'Education' })}
                  </div>
                  <div className="mt-1 text-sm font-bold text-white">
                    {t(CANDIDATE.education.school)}
                  </div>
                  <div className="text-xs text-slate-300">
                    {t(CANDIDATE.education.degree)} ·{' '}
                    <span className="font-mono text-slate-400">{CANDIDATE.education.period}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 border-t border-white/[0.08] pt-4">
                <Languages className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                <div>
                  <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    {t({ zh: '语言与远程协作', en: 'Languages & Collaboration' })}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">
                    {t(CANDIDATE.languages)}
                  </p>
                </div>
              </div>
            </div>

            {/* Direct CTA Card */}
            <div className="rounded-2xl border border-sky-400/25 bg-gradient-to-br from-sky-500/15 via-[#0F1624] to-fuchsia-500/15 p-6">
              <h3 className="font-display text-base font-bold text-white">
                {t({
                  zh: '欢迎联系面试、远程合作或技术顾问交流',
                  en: "Let's Build Something Production-Ready",
                })}
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '邮箱', en: 'Email' }), CANDIDATE.contact.email)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-black/30 px-3 py-1.5 font-mono text-xs text-slate-100 transition hover:border-sky-400/60 cursor-pointer"
                >
                  <Mail className="h-3.5 w-3.5 text-sky-400" />
                  {CANDIDATE.contact.email}
                  <Copy className="h-3 w-3 text-slate-400" />
                </button>
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '微信号', en: 'WeChat' }), CANDIDATE.contact.wechat)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-black/30 px-3 py-1.5 font-mono text-xs text-slate-100 transition hover:border-emerald-400/60 cursor-pointer"
                >
                  <MessageSquare className="h-3.5 w-3.5 text-emerald-400" />
                  {CANDIDATE.contact.wechat}
                </button>
                <button
                  type="button"
                  onClick={() => onCopy(t({ zh: '手机号', en: 'Phone' }), CANDIDATE.contact.phone)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-black/30 px-3 py-1.5 font-mono text-xs text-slate-100 transition hover:border-amber-400/60 cursor-pointer"
                >
                  <Phone className="h-3.5 w-3.5 text-amber-400" />
                  {CANDIDATE.contact.phone}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onOpenClassicResume}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-slate-200 cursor-pointer"
                >
                  <FileText className="h-3.5 w-3.5" />
                  {t({ zh: '打开经典简历 / 打印 PDF', en: 'Classic Resume / PDF' })}
                </button>
                <a
                  href={CANDIDATE.contact.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.12] bg-white/[0.05] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1]"
                >
                  <Github className="h-3.5 w-3.5" />
                  GitHub
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.06] pt-6 text-xs text-slate-500">
          <div className="font-mono">
            play.link-cv.com · Crafted by {t(CANDIDATE.fullName)}
          </div>
          <div>
            {t({
              zh: '纯前端静态构建 · 零外部失效图片 · 所有交互沙盒均可本地安全运行',
              en: 'Pure static build · Zero broken external assets · All sandboxes run safely client-side',
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};
