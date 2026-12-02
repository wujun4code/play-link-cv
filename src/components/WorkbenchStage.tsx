import React, { useState } from 'react';
import { ArrowUpRight, GridFour, Stack } from '@phosphor-icons/react';
import { LABS, type LabMeta } from '../data/resume';
import { useI18n } from '../i18n/context';
import { KStylerDemo } from './demos/KStylerDemo';
import { PandaExpressDemo } from './demos/PandaExpressDemo';
import { LinkCVDemo } from './demos/LinkCVDemo';
import { ClashForgeDemo } from './demos/ClashForgeDemo';
import { MaerskDemo } from './demos/MaerskDemo';
import { IHerbDemo } from './demos/IHerbDemo';
import { LeanCloudDemo } from './demos/LeanCloudDemo';

interface WorkbenchStageProps {
  activeLabId: string;
  onSelectLab: (labId: string) => void;
}

function renderDemoById(labId: string): React.ReactNode {
  switch (labId) {
    case 'lab-kstyler':
      return <KStylerDemo />;
    case 'lab-panda':
      return <PandaExpressDemo />;
    case 'lab-linkcv':
      return <LinkCVDemo />;
    case 'lab-clashforge':
      return <ClashForgeDemo />;
    case 'lab-maersk':
      return <MaerskDemo />;
    case 'lab-iherb':
      return <IHerbDemo />;
    case 'lab-leancloud':
      return <LeanCloudDemo />;
    default:
      return <KStylerDemo />;
  }
}

const WorkbenchCard: React.FC<{ lab: LabMeta }> = ({ lab }) => {
  const { t } = useI18n();

  return (
    <article
      id={lab.id}
      data-testid={`workbench-${lab.id}`}
      className="surface-card scroll-mt-28 rounded-[28px] p-5 sm:p-8"
    >
      {/* Top Header */}
      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="max-w-3xl">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="caption-3 rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono text-[var(--accent)]">
              {lab.index} · {t(lab.engagement)}
            </span>
            <span className="caption-5 font-mono tabular-nums text-[var(--text-muted)]">
              {t(lab.period)}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="caption-4 text-[var(--text-secondary)]">{t(lab.role)}</span>
          </div>

          <h3 className="heading-4 mt-3 text-[var(--text-primary)]">
            {t(lab.company)}
            <span className="mx-2 font-normal text-[var(--text-muted)]">/</span>
            <span className="font-semibold text-[var(--text-secondary)]">
              {t(lab.projectName)}
            </span>
          </h3>

          <p className="body-3 mt-3 text-[var(--text-secondary)]">{t(lab.summary)}</p>
        </div>

        <div className="flex shrink-0 flex-col items-start gap-2.5 lg:items-end">
          <div className="flex flex-wrap items-center gap-2">
            {lab.liveUrl && (
              <a
                href={lab.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="focus-ring apple-btn-secondary button-xsm inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 transition-[background-color,transform] duration-200 active:scale-[0.98]"
              >
                <span>
                  {lab.liveUrlLabel
                    ? t(lab.liveUrlLabel)
                    : lab.liveUrl.replace(/^https?:\/\//, '')}
                </span>
                <ArrowUpRight size={14} weight="regular" className="text-[var(--text-muted)]" />
              </a>
            )}
            {lab.secondaryUrl && (
              <a
                href={lab.secondaryUrl}
                target="_blank"
                rel="noreferrer"
                className="focus-ring apple-btn-secondary caption-5 inline-flex items-center gap-1 rounded-full px-3 py-2 font-mono transition-[background-color,transform] duration-200 active:scale-[0.98]"
              >
                <span>
                  {lab.secondaryUrlLabel
                    ? t(lab.secondaryUrlLabel)
                    : lab.secondaryUrl.replace(/^https?:\/\//, '')}
                </span>
                <ArrowUpRight size={13} weight="regular" className="text-[var(--text-muted)]" />
              </a>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 lg:max-w-md lg:justify-end">
            {lab.stack.map((tech) => (
              <span
                key={tech}
                className="caption-5 rounded-full border border-[var(--border-subtle)] bg-[var(--surface-well)] px-2.5 py-0.5 font-mono text-[var(--text-secondary)]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* 3 Architecture Highlights */}
      <div className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
        {t(lab.highlights).map((item, idx) => (
          <div
            key={idx}
            className="surface-well flex items-start gap-3 rounded-2xl p-4"
          >
            <span className="caption-3 shrink-0 font-mono tabular-nums text-[var(--accent)]">
              0{idx + 1}
            </span>
            <p className="body-6 text-[var(--text-secondary)]">{item}</p>
          </div>
        ))}
      </div>

      {/* Live Interactive Sandbox Surface */}
      <div className="surface-well mt-6 overflow-hidden rounded-[22px] p-4 sm:p-5">
        {renderDemoById(lab.id)}
      </div>
    </article>
  );
};

export const WorkbenchStage: React.FC<WorkbenchStageProps> = ({ activeLabId, onSelectLab }) => {
  const { t } = useI18n();
  const [viewAll, setViewAll] = useState(false);

  const activeLab = LABS.find((l) => l.id === activeLabId) ?? LABS[0];

  return (
    <section id="workbenches" className="scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading + Mode Switch */}
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div>
            <div className="caption-4 font-mono text-[var(--accent)]">
              {t({ zh: '07 个真实生产与独立项目交互台', en: '07 runnable production & independent sandboxes' })}
            </div>
            <h2 className="heading-3 mt-1 text-[var(--text-primary)]">
              {t({ zh: '可交互架构沙盒舞台', en: 'Interactive engineering workbenches' })}
            </h2>
          </div>

          <div className="surface-card inline-flex rounded-full p-1">
            <button
              type="button"
              onClick={() => setViewAll(false)}
              data-testid="stage-mode-focus"
              className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors ${
                !viewAll
                  ? 'apple-btn-solid'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Stack size={14} weight="regular" />
              <span>{t({ zh: '聚焦切换', en: 'Focus stage' })}</span>
            </button>
            <button
              type="button"
              onClick={() => setViewAll(true)}
              data-testid="stage-mode-all"
              className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 transition-colors ${
                viewAll
                  ? 'apple-btn-solid'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <GridFour size={14} weight="regular" />
              <span>{t({ zh: '展开全部 7 个', en: 'Show all 7' })}</span>
            </button>
          </div>
        </div>

        {/* Apple Pill Switcher Bar */}
        {!viewAll && (
          <div
            role="tablist"
            aria-label={t({ zh: '选择可交互项目', en: 'Select interactive project' })}
            className="mt-6 flex flex-wrap items-center justify-center gap-2"
          >
            {LABS.map((lab) => {
              const selected = lab.id === activeLab.id;
              return (
                <button
                  key={lab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  data-testid={`pill-${lab.id}`}
                  onClick={() => onSelectLab(lab.id)}
                  className={`focus-ring caption-1 inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 transition-[background-color,color,transform,box-shadow] duration-200 active:scale-[0.98] ${
                    selected
                      ? 'apple-btn-solid shadow-sm'
                      : 'surface-card text-[var(--text-secondary)] hover:bg-[var(--surface-hover)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      selected ? 'opacity-75' : 'text-[var(--accent)]'
                    }`}
                  >
                    {lab.index}
                  </span>
                  <span>{t(lab.company)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Active Workbench or Full Stack */}
        <div className="mt-6 space-y-8">
          {viewAll ? (
            LABS.map((lab) => <WorkbenchCard key={lab.id} lab={lab} />)
          ) : (
            <WorkbenchCard key={activeLab.id} lab={activeLab} />
          )}
        </div>
      </div>
    </section>
  );
};
