import React, { useState } from 'react';
import {
  ArrowsClockwise,
  CheckCircle,
  ClockCounterClockwise,
  Cloud,
  CloudSlash,
  NotePencil,
  Terminal,
} from '@phosphor-icons/react';
import { EARLY_CAREER } from '../../data/resume';
import { useI18n } from '../../i18n/context';

type PsCommand = 'New-CloudboxVM' | 'Apply-AzurePolicy' | 'Reclaim-IdleVMs';

const PS_OUTPUTS: Record<PsCommand, string[]> = {
  'New-CloudboxVM': [
    'PS C:\\Cloudbox> New-CloudboxVM -Pool "APAC-Dev-VDI" -Template "Win81-Gold" -Count 4',
    '[OK] Allocated Hyper-V nodes: VDI-NODE-11..14 (4 vCPU / 16GB RAM)',
    '[OK] Domain-joined & mounted roaming user profile VHDX in 18.4s',
    'Status: 4 VMs Running · Hybrid Cloud Bridge Active',
  ],
  'Apply-AzurePolicy': [
    'PS C:\\Cloudbox> Apply-AzurePolicy -Tenant "Wicresoft-Hybrid" -Baseline "ISO27001-Strict"',
    '[OK] Enforced BitLocker disk encryption across 128 VDI endpoints',
    '[OK] Applied NSG inbound rules & Azure AD Conditional Access',
    'Compliance Drift: 0 violations detected',
  ],
  'Reclaim-IdleVMs': [
    'PS C:\\Cloudbox> Reclaim-IdleVMs -IdleThresholdHours 4 -Action SnapshotAndDeallocate',
    '[SCAN] Found 9 idle VDI sessions (> 4h no RDP heartbeat)',
    '[OK] Snapshotted dirty state & deallocated 9 instances',
    'Estimated Monthly Compute Savings: ~31.4%',
  ],
};

export const EarlyTimelineDemo: React.FC = () => {
  const { t } = useI18n();
  const [psLines, setPsLines] = useState<string[]>([
    'Windows PowerShell (Cloudbox Hybrid VDI Automation Shell)',
    'Select any cmdlet above to execute against the simulated hybrid cluster.',
  ]);
  const [lastCmd, setLastCmd] = useState<PsCommand | null>(null);

  const [wpCloudSync, setWpCloudSync] = useState<boolean>(true);
  const [noteTitle, setNoteTitle] = useState<string>('WP8 Offline Sync Architecture');
  const [noteBody, setNoteBody] = useState<string>(
    'SQLite local cache + delta sync queue for Evernote Windows Phone.',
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
            <span>2011 – 2014</span>
          </div>
          <h2 className="heading-4 mt-3 text-[#EDEDED]">
            {t({ zh: '早期工程里程碑 · 混合云 VDI 与 Windows Phone 时代', en: 'Early engineering milestones (2011–2014)' })}
          </h2>
          <p className="body-3 mt-3 text-[#A1A1A6]">
            {t({
              zh: '从移动端离线同步到混合云运维自动化，夯实 C#、Windows 与云平台底层功底。',
              en: 'Foundational years mastering C#, offline mobile sync, and hybrid cloud automation.',
            })}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Wicresoft Cloudbox PowerShell Terminal */}
          <div className="surface-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="caption-5 font-mono tabular-nums text-[#5B9BD5]">
                    {wicresoft.period}
                  </span>
                  <h3 className="heading-6 mt-1 text-[#EDEDED]">
                    {t(wicresoft.company)} · {t(wicresoft.project)}
                  </h3>
                </div>
                <span className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-1 font-mono text-[#A1A1A6]">
                  PowerShell · Azure
                </span>
              </div>
              <p className="body-6 mt-3 text-[#A1A1A6]">{t(wicresoft.summary)}</p>

              {/* Interactive Cmdlet Buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                {(['New-CloudboxVM', 'Apply-AzurePolicy', 'Reclaim-IdleVMs'] as PsCommand[]).map(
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
                <span>Administrator: Windows PowerShell · Cloudbox VDI</span>
                <span className="tabular-nums">PS v4.0</span>
              </div>
              <div className="mb-3 h-px bg-white/[0.08]" />
              <div className="space-y-1">
                {psLines.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('[OK]')
                        ? 'text-[#4CC38A]'
                        : line.startsWith('PS ')
                          ? 'text-[#D9A043]'
                          : 'text-[#A1A1A6]'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Symbio Evernote Windows Phone Metro Live Tiles */}
          <div className="surface-card flex flex-col justify-between rounded-3xl p-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="caption-5 font-mono tabular-nums text-[#5B9BD5]">
                    {symbio.period}
                  </span>
                  <h3 className="heading-6 mt-1 text-[#EDEDED]">
                    {t(symbio.company)} · {t(symbio.project)}
                  </h3>
                </div>
                <span className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-1 font-mono text-[#A1A1A6]">
                  Windows Phone · Metro UI
                </span>
              </div>
              <p className="body-6 mt-3 text-[#A1A1A6]">{t(symbio.summary)}</p>
            </div>

            {/* Authentic Metro Live Tiles Moment (Nested inside flat dark well) */}
            <div className="surface-well mt-6 grid grid-cols-12 gap-3 rounded-xl p-3">
              {/* Wide Evernote Green Live Tile */}
              <div className="col-span-12 rounded-md bg-[#2A8A4E] p-3 text-white sm:col-span-7">
                <div className="caption-4 flex items-center justify-between text-white/90">
                  <span className="flex items-center gap-1.5">
                    <NotePencil size={16} weight="regular" />
                    <span>Evernote · Live Tile</span>
                  </span>
                  <span className="font-mono tabular-nums">{syncedCount} notes</span>
                </div>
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
              </div>

              {/* Right Column Metro Tiles */}
              <div className="col-span-12 flex flex-col justify-between gap-3 sm:col-span-5">
                <button
                  type="button"
                  onClick={handleToggleSync}
                  className={`focus-ring flex flex-1 cursor-pointer flex-col justify-between rounded-md p-3 text-left text-white transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                    wpCloudSync ? 'bg-[#1D6DA8] hover:bg-[#2479B8]' : 'bg-[#B44A22] hover:bg-[#C6552A]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {wpCloudSync ? <Cloud size={18} weight="regular" /> : <CloudSlash size={18} weight="regular" />}
                    <ArrowsClockwise size={16} weight="regular" className={dirtyPendingSync ? 'animate-spin' : ''} />
                  </div>
                  <div className="mt-2">
                    <div className="caption-3">
                      {wpCloudSync
                        ? t({ zh: '云同步：开启', en: 'Cloud sync: On' })
                        : t({ zh: '离线编辑模式', en: 'Offline edit mode' })}
                    </div>
                    <div className="caption-5 mt-1 text-white/85">
                      {dirtyPendingSync
                        ? t({ zh: '有未同步修改 · 点击同步', en: 'Pending changes · click to sync' })
                        : t({ zh: '点击切换离线与同步', en: 'Toggle offline sync' })}
                    </div>
                  </div>
                </button>

                <div className="caption-5 flex items-center justify-between rounded-md border border-white/[0.10] bg-[#1F1F1F] px-3 py-2 text-[#EDEDED]">
                  <span className="font-medium">iOS → WP8 Port</span>
                  <span className="flex items-center gap-1 font-mono text-[#A1A1A6]">
                    <CheckCircle size={14} weight="regular" className="text-[#4CC38A]" />
                    <span>XAML / C#</span>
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
