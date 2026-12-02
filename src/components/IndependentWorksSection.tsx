import React from 'react';
import { ArrowUpRight, Compass } from '@phosphor-icons/react';
import { INDEPENDENT_PRODUCTS } from '../data/resume';
import { useI18n } from '../i18n/context';

export const IndependentWorksSection: React.FC = () => {
  const { t } = useI18n();

  return (
    <section id="independent-works" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-[680px]">
            <div className="caption-4 inline-flex items-center gap-2 font-mono tabular-nums text-[#85858B]">
              <Compass size={16} weight="regular" className="text-[#5B9BD5]" />
              <span>{t({ zh: '自由职业 / 独立开发者 · 2025.07 – 至今', en: 'Independent products · 2025.07 – Present' })}</span>
            </div>
            <h2 className="heading-4 mt-3 text-[#EDEDED]">
              {t({ zh: '更多独立产品与数据工具', en: 'Additional independent products' })}
            </h2>
            <p className="body-3 mt-3 text-[#A1A1A6]">
              {t({
                zh: '除 LinkCV 与 ClashForge 外，以 AI-Agent 辅助研发独立交付的社交产品、垂直结构化知识库与游戏工具站（未单独记录起止月份，严格按原始履历保留）。',
                en: 'Alongside LinkCV and ClashForge, solo-delivered web, data, and vertical utility products built with AI-Agent workflows (individual project dates omitted where unrecorded).',
              })}
            </p>
          </div>
          <span className="caption-5 shrink-0 font-mono text-[#85858B]">
            {t({ zh: '独立项目 · 远程', en: 'Independent · Remote' })}
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
          {INDEPENDENT_PRODUCTS.map((item, idx) => (
            <article
              key={item.id}
              className="surface-card flex flex-col justify-between rounded-2xl p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="caption-5 font-mono tabular-nums text-[#5B9BD5]">
                      0{idx + 1}
                    </span>
                    <h3 className="heading-6 mt-1 text-[#EDEDED]">{t(item.name)}</h3>
                    <div className="caption-4 mt-0.5 text-[#A1A1A6]">{t(item.subtitle)}</div>
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                      className="focus-ring caption-5 inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/[0.08] bg-[#1F1F1F] px-2.5 py-1.5 font-mono text-[#A1A1A6] transition-colors duration-300 hover:border-white/[0.16] hover:bg-[#272727] hover:text-[#EDEDED]"
                    >
                      <span>{item.urlLabel}</span>
                      <ArrowUpRight size={13} weight="regular" />
                    </a>
                  )}
                </div>

                <p className="body-6 mt-3 text-[#A1A1A6]">{t(item.summary)}</p>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5 pt-3">
                {item.stack.map((tag) => (
                  <span
                    key={tag}
                    className="caption-5 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono text-[#85858B]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>

        <div className="mt-16 h-px bg-white/[0.08] sm:mt-20" />
      </div>
    </section>
  );
};
