import React, { useState } from 'react';
import {
  ArrowsClockwise,
  CheckCircle,
  ClockCounterClockwise,
  Cloud,
  CloudSlash,
  NotePencil,
  PauseCircle,
  Terminal,
} from '@phosphor-icons/react';
import { EARLY_CAREER } from '../../data/resume';
import { useI18n } from '../../i18n/context';

type PsCommand = 'Provision-SCVMM' | 'Configure-GuestOS' | 'Compensate-Task';

const PS_OUTPUTS: Record<PsCommand, string[]> = {
  'Provision-SCVMM': [
    'C# Host > Invoke-CloudboxVm -Provider "AzureSM + SCVMM" -Action AllocateAndPowerOn',
    '[OK] Azure Service Management API: Cloud service deployment & VNet verified',
    '[OK] System Center SCVMM: Virtual desktop created, assigned & powered on',
    'StateMachine: PENDING -> PROVISIONING -> RUNNING (checkpoint persisted)',
  ],
  'Configure-GuestOS': [
    'C# Host > Invoke-PowerShellGuestConfig -JoinDomain "CORP.LOCAL" -PreInstall "Office,VPN"',
    '[OK] Hosted PowerShell runspace initialized inside .NET Framework orchestrator',
    '[OK] Guest OS configured, joined to corporate AD domain & software pre-installed',
    'StateMachine: CONFIGURING_GUEST -> READY_FOR_ASSIGNMENT',
  ],
  'Compensate-Task': [
    'C# Host > Resume-StateMachineCompensation -TaskId "vdi-job-409" -Failure "DomainJoinTimeout"',
    '[WARN] Detected partial allocation failure at step CONFIGURING_GUEST',
    '[OK] State-machine compensator rolled back SCVMM lease & reclaimed orphaned VM',
    'Status: Eventual consistency restored · Safe for idempotent retry',
  ],
};

export const EarlyTimelineDemo: React.FC = () => {
  const { t } = useI18n();
  const [psLines, setPsLines] = useState<string[]>([
    'C# Hosted PowerShell (Cloudbox Hybrid Cloud VDI Orchestrator)',
    'Select a workflow action above to inspect Azure SM / SCVMM / compensation execution.',
  ]);
  const [lastCmd, setLastCmd] = useState<PsCommand | null>(null);

  const [wpCloudSync, setWpCloudSync] = useState<boolean>(true);
  const [tombstoned, setTombstoned] = useState<boolean>(false);
  const [noteTitle, setNoteTitle] = useState<string>('Evernote WP · MVVM & Sync');
  const [noteBody, setNoteBody] = useState<string>(
    'Rich text rendering, local cache, cloud API sync & Tombstoning state recovery.',
  );
  const [dirtyPendingSync, setDirtyPendingSync] = useState<boolean>(false);
  const [syncedCount, setSyncedCount] = useState<number>(48);

  const runPsCmd = (cmd: PsCommand) => {
    setLastCmd(cmd);
    setPsLines(PS_OUTPUTS[cmd]);
  };

  const handleEditNote = (nextBody: string) => {
    setNoteBody(nextBody);
    if (!wpCloudSync) {
      setDirtyPendingSync(true);
    }
  };

  const handleToggleSync = () => {
    const next = !wpCloudSync;
    setWpCloudSync(next);
    if (next && dirtyPendingSync) {
      setDirtyPendingSync(false);
      setSyncedCount((n) => n + 1);
    }
  };

  const wicresoft = EARLY_CAREER[0];
  const symbio = EARLY_CAREER[1];

  return (
    <section id="early-timeline" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[680px]">
          <div className="caption-4 inline-flex items-center gap-2 font-mono tabular-nums text-[#85858B]">
            <ClockCounterClockwise size={16} weight="regular" className="text-[#5B9BD5]" />
            <span>2011 – 2014 · {t({ zh: '企业全职', en: 'Full-time' })}</span>
          </div>
          <h2 className="heading-4 mt-3 text-[#EDEDED]">
            {t({ zh: '早期工程里程碑 · 混合云 VDI 与 Windows Phone 时代', en: 'Early engineering milestones (2011–2014)' })}
          </h2>
          <p className="body-3 mt-3 text-[#A1A1A6]">
            {t({
              zh: '从 Evernote Windows Phone 移动客户端与 iOS→WP 反向迁移，到混合云 VDI 资源编排与状态机补偿，夯实 C# / .NET 与系统底层功底。',
              en: 'Foundational years spanning Evernote Windows Phone, 4 iOS-to-WP migrations, and hybrid-cloud VDI orchestration with C# / .NET.',
            })}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Wicresoft Cloudbox PowerShell & State-Machine Terminal */}
          <div className="surface-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="caption-5 font-mono tabular-nums text-[#5B9BD5]">
                    {wicresoft.period} · {t(wicresoft.role)}
                  </span>
                  <h3 className="heading-6 mt-1 text-[#EDEDED]">
                    {t(wicresoft.company)} · {t(wicresoft.project)}
                  </h3>
                </div>
                <span className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-1 font-mono text-[#A1A1A6]">
                  Azure SM · SCVMM · PS
                </span>
              </div>
              <p className="body-6 mt-3 text-[#A1A1A6]">{t(wicresoft.summary)}</p>

              {/* Interactive Orchestration Actions */}
              <div className="mt-4 flex flex-wrap gap-2">
                {(['Provision-SCVMM', 'Configure-GuestOS', 'Compensate-Task'] as PsCommand[]).map(
                  (cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runPsCmd(cmd)}
                      className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-mono transition-[background-color,border-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                        lastCmd === cmd
                          ? 'border-[#5B9BD5]/50 bg-[#272727] text-[#EDEDED]'
                          : 'border-white/[0.08] bg-[#1F1F1F] text-[#A1A1A6] hover:border-white/[0.16] hover:text-[#EDEDED]'
                      }`}
                    >
                      <Terminal size={16} weight="regular" className="text-[#85858B]" />
                      <span>{cmd}</span>
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* PowerShell Output Box */}
            <div className="surface-well caption-5 mt-6 rounded-xl p-4 font-mono text-[#EDEDED]">
              <div className="flex items-center justify-between pb-2 text-[#85858B]">
                <span>C# Host · PowerShell & State-Machine Orchestrator</span>
                <span className="tabular-nums">.NET Framework</span>
              </div>
              <div className="mb-3 h-px bg-white/[0.08]" />
              <div className="space-y-1">
                {psLines.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('[OK]')
                        ? 'text-[#4CC38A]'
                        : line.startsWith('[WARN]')
                          ? 'text-[#D9A043]'
                          : line.startsWith('C# ')
                            ? 'text-[#5B9BD5]'
                            : 'text-[#A1A1A6]'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Symbio Evernote Windows Phone + Tombstoning Lifecycle */}
          <div className="surface-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="caption-5 font-mono tabular-nums text-[#5B9BD5]">
                    {symbio.period} · {t(symbio.role)}
                  </span>
                  <h3 className="heading-6 mt-1 text-[#EDEDED]">
                    {t(symbio.company)} · {t(symbio.project)}
                  </h3>
                </div>
                <span className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-1 font-mono text-[#A1A1A6]">
                  C# / XAML / MVVM
                </span>
              </div>
              <p className="body-6 mt-3 text-[#A1A1A6]">{t(symbio.summary)}</p>
            </div>

            {/* Authentic Metro Live Tiles & Tombstoning Recovery Moment */}
            <div className="surface-well mt-6 grid grid-cols-12 gap-3 rounded-xl p-3">
              {/* Wide Evernote Green Live Tile */}
              <div className="col-span-12 rounded-md bg-[#2A8A4E] p-3 text-white sm:col-span-7">
                <div className="caption-4 flex items-center justify-between text-white/90">
                  <span className="flex items-center gap-1.5">
                    <NotePencil size={16} weight="regular" />
                    <span>Evernote WP</span>
                  </span>
                  <span className="font-mono tabular-nums">
                    {tombstoned ? 'Tombstoned' : `${syncedCount} notes`}
                  </span>
                </div>
                {tombstoned ? (
                  <div className="caption-5 mt-3 rounded bg-black/25 p-2.5 font-mono text-white/90">
                    {t({
                      zh: '应用已进入 Windows Phone Tombstoning 休眠态：草稿与视图状态已序列化至 PhoneApplicationService.State，点击右侧恢复完整上下文。',
                      en: 'App suspended (Windows Phone Tombstoning): draft & ViewModel serialized to PhoneApplicationService.State. Click right tile to restore.',
                    })}
                  </div>
                ) : (
                  <>
                    <input
                      type="text"
                      value={noteTitle}
                      onChange={(e) => {
                        setNoteTitle(e.target.value);
                        if (!wpCloudSync) setDirtyPendingSync(true);
                      }}
                      aria-label="Evernote note title"
                      className="focus-ring title-5 mt-2 w-full rounded bg-black/20 px-2 py-1 text-white placeholder-white/70"
                    />
                    <textarea
                      rows={2}
                      value={noteBody}
                      onChange={(e) => handleEditNote(e.target.value)}
                      aria-label="Evernote offline note body"
                      className="focus-ring caption-5 mt-2 w-full resize-none rounded bg-black/20 px-2 py-1 text-white/95"
                    />
                  </>
                )}
              </div>

              {/* Right Column Metro Tiles */}
              <div className="col-span-12 flex flex-col justify-between gap-2 sm:col-span-5">
                <button
                  type="button"
                  onClick={handleToggleSync}
                  className={`focus-ring flex cursor-pointer flex-col justify-between rounded-md p-2.5 text-left text-white transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                    wpCloudSync ? 'bg-[#1D6DA8] hover:bg-[#2479B8]' : 'bg-[#B44A22] hover:bg-[#C6552A]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {wpCloudSync ? <Cloud size={16} weight="regular" /> : <CloudSlash size={16} weight="regular" />}
                    <ArrowsClockwise size={14} weight="regular" className={dirtyPendingSync ? 'animate-spin' : ''} />
                  </div>
                  <div className="mt-1.5">
                    <div className="caption-3">
                      {wpCloudSync
                        ? t({ zh: '云同步：开启', en: 'Cloud sync: On' })
                        : t({ zh: '离线编辑模式', en: 'Offline cache mode' })}
                    </div>
                    <div className="caption-5 text-white/85">
                      {dirtyPendingSync
                        ? t({ zh: '有未同步修改 · 点击同步', en: 'Pending · click to sync' })
                        : t({ zh: '点击切换离线与同步', en: 'Toggle offline sync' })}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTombstoned((v) => !v)}
                  className={`focus-ring caption-5 flex cursor-pointer items-center justify-between rounded-md border px-2.5 py-2 text-left transition-colors ${
                    tombstoned
                      ? 'border-[#D9A043]/60 bg-[#272727] text-[#D9A043]'
                      : 'border-white/[0.10] bg-[#1F1F1F] text-[#EDEDED] hover:bg-[#272727]'
                  }`}
                >
                  <span className="flex items-center gap-1.5 font-mono">
                    <PauseCircle size={14} weight="regular" />
                    <span>{tombstoned ? t({ zh: '恢复 Tombstoning 状态', en: 'Restore state' }) : t({ zh: '模拟 Tombstoning', en: 'Test Tombstoning' })}</span>
                  </span>
                </button>

                <div className="caption-5 flex items-center justify-between rounded-md border border-white/[0.10] bg-[#1F1F1F] px-2.5 py-1.5 text-[#EDEDED]">
                  <span className="font-medium">4 iOS → WP Ports</span>
                  <span className="flex items-center gap-1 font-mono text-[#A1A1A6]">
                    <CheckCircle size={13} weight="regular" className="text-[#4CC38A]" />
                    <span>MVVM</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 h-px bg-white/[0.08] sm:mt-20" />
      </div>
    </section>
  );
};
