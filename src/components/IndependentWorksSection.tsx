import React from 'react';
import { ArrowUpRight, Compass } from '@phosphor-icons/react';
import { INDEPENDENT_WORKS } from '../data/resume';
import { useI18n } from '../i18n/context';

export const IndependentWorksSection: React.FC = () => {
  const { t } = useI18n();

  return (
    <section
      id="independent-works"
      data-testid="independent-works"
      className="scroll-mt-24 py-10 sm:py-14"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <div className="caption-4 inline-flex items-center gap-2 font-mono tabular-nums text-[var(--accent)]">
            <Compass size={16} weight="regular" />
            <span>
              {t({
                zh: '自由职业 / 独立开发者 · 2025.07 – 至今',
                en: 'Independent products · 2025.07 – Present',
              })}
            </span>
          </div>
          <h2 className="heading-4 mt-2 text-[var(--text-primary)]">
            {t({ zh: '独立作品与工程实验', en: 'Independent products & experiments' })}
          </h2>
          <p className="body-6 mt-2 text-[var(--text-secondary)]">
            {t({
              zh: '除 LinkCV 与 ClashForge 外，同步验证 AI-Agent 单人交付、结构化数据采集与垂直工具商业化闭环。',
              en: 'Alongside LinkCV and ClashForge, validating AI-Agent solo delivery, structured data pipelines, and vertical product monetization.',
            })}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          {INDEPENDENT_WORKS.map((work) => (
            <div
              key={work.id}
              className="surface-card flex flex-col justify-between rounded-[22px] p-6 transition-[transform,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="title-2 text-[var(--text-primary)]">{t(work.name)}</h3>
                  {work.url && work.urlDisplay && (
                    <a
                      href={work.url}
                      target="_blank"
                      rel="noreferrer"
                      className="focus-ring surface-well caption-5 inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 font-mono text-[var(--accent)] transition-colors hover:bg-[var(--surface-hover)]"
                    >
                      <span>{work.urlDisplay}</span>
                      <ArrowUpRight size={12} weight="regular" />
                    </a>
                  )}
                </div>
                <div className="caption-4 mt-1 font-mono text-[var(--accent)]">{t(work.tag)}</div>
                <p className="body-6 mt-3 text-[var(--text-secondary)]">{t(work.summary)}</p>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5 pt-2">
                {work.stack.map((tech) => (
                  <span
                    key={tech}
                    className="caption-5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-2.5 py-0.5 font-mono text-[var(--text-muted)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
