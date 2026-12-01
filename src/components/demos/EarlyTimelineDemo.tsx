import React, { useState } from 'react';
import {
  Cloud,
  CloudOff,
  FileEdit,
  History,
  RefreshCw,
  Terminal,
  CheckCircle2,
} from 'lucide-react';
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
    'Click any cmdlet above to execute against the simulated hybrid cluster...',
  ]);
  const [lastCmd, setLastCmd] = useState<PsCommand | null>(null);

  // Evernote Windows Phone Metro Live Tiles state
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
    <section id="early-timeline" className="scroll-mt-20 border-b border-white/[0.06] py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-500/30 bg-slate-500/10 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-300">
            <History className="h-3.5 w-3.5 text-sky-400" />
            2011 – 2014
          </div>
          <h2 className="mt-3 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {t({ zh: '早期工程里程碑 · 混合云 VDI 与 Windows Phone 时代', en: 'Early Engineering Milestones (2011–2014)' })}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {t({
              zh: '从移动端离线同步到混合云运维自动化，夯实 C# / Windows / 云平台底层功底。',
              en: 'Foundational years mastering C#, offline mobile sync, and hybrid cloud automation.',
            })}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* Wicresoft Cloudbox PowerShell Terminal */}
          <div className="studio-card flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-sky-400">{wicresoft.period}</span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                    {t(wicresoft.company)} · {t(wicresoft.project)}
                  </h3>
                </div>
                <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300">
                  PowerShell · Azure
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{t(wicresoft.summary)}</p>

              {/* Interactive Cmdlet Buttons */}
              <div className="mt-4 flex flex-wrap gap-2">
                {(['New-CloudboxVM', 'Apply-AzurePolicy', 'Reclaim-IdleVMs'] as PsCommand[]).map(
                  (cmd) => (
                    <button
                      key={cmd}
                      type="button"
                      onClick={() => runPsCmd(cmd)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                        lastCmd === cmd
                          ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                          : 'border-white/[0.1] bg-[#070B14] text-slate-300 hover:border-sky-400/40 hover:text-white'
                      }`}
                    >
                      <Terminal className="h-3 w-3 text-sky-400" />
                      {cmd}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* PowerShell Output Box */}
            <div className="mt-4 rounded-xl border border-sky-500/25 bg-[#051024] p-3.5 font-mono text-[11px] leading-relaxed text-sky-100">
              <div className="mb-2 flex items-center justify-between border-b border-sky-400/15 pb-1.5 text-[10px] text-sky-300/75">
                <span>Administrator: Windows PowerShell · Cloudbox VDI</span>
                <span>PS v4.0</span>
              </div>
              <div className="space-y-1">
                {psLines.map((line, i) => (
                  <div
                    key={i}
                    className={
                      line.startsWith('[OK]')
                        ? 'text-emerald-300'
                        : line.startsWith('PS ')
                          ? 'text-amber-200'
                          : 'text-sky-100/90'
                    }
                  >
                    {line}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Symbio Evernote Windows Phone Metro Live Tiles */}
          <div className="studio-card flex flex-col justify-between rounded-2xl p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-mono text-xs text-emerald-400">{symbio.period}</span>
                  <h3 className="mt-0.5 font-display text-lg font-bold text-white">
                    {t(symbio.company)} · {t(symbio.project)}
                  </h3>
                </div>
                <span className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[11px] text-slate-300">
                  Windows Phone · Metro UI
                </span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{t(symbio.summary)}</p>
            </div>

            {/* Nostalgic Metro Live Tiles Grid */}
            <div className="mt-4 grid grid-cols-12 gap-2.5 rounded-xl border border-white/[0.08] bg-[#060911] p-3">
              {/* Wide Evernote Green Live Tile */}
              <div className="col-span-12 rounded-sm bg-[#2DBE60] p-3 text-white shadow-inner sm:col-span-7">
                <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-emerald-50/90">
                  <span className="flex items-center gap-1">
                    <FileEdit className="h-3.5 w-3.5" />
                    Evernote · Live Tile
                  </span>
                  <span>{syncedCount} notes</span>
                </div>
                <input
                  type="text"
                  value={noteTitle}
                  onChange={(e) => {
                    setNoteTitle(e.target.value);
                    if (!wpCloudSync) setDirtyPendingSync(true);
                  }}
                  aria-label="Evernote note title"
                  className="mt-2 w-full bg-black/15 px-2 py-1 text-xs font-bold text-white outline-none placeholder-white/60"
                />
                <textarea
                  rows={2}
                  value={noteBody}
                  onChange={(e) => handleEditNote(e.target.value)}
                  aria-label="Evernote offline note body"
                  className="mt-1.5 w-full resize-none bg-black/15 px-2 py-1 text-[11px] text-emerald-50 outline-none"
                />
              </div>

              {/* Right Column Metro Tiles */}
              <div className="col-span-12 flex flex-col justify-between gap-2.5 sm:col-span-5">
                <button
                  type="button"
                  onClick={handleToggleSync}
                  className={`flex flex-1 flex-col justify-between rounded-sm p-3 text-left text-white transition cursor-pointer ${
                    wpCloudSync ? 'bg-[#0078D7] hover:bg-[#1084E3]' : 'bg-[#D83B01] hover:bg-[#EA4A11]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    {wpCloudSync ? <Cloud className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
                    <RefreshCw className={`h-3.5 w-3.5 ${dirtyPendingSync ? 'animate-spin' : ''}`} />
                  </div>
                  <div className="mt-2">
                    <div className="text-xs font-bold">
                      {wpCloudSync
                        ? t({ zh: '云同步: 开启', en: 'Cloud Sync: ON' })
                        : t({ zh: '离线编辑模式', en: 'Offline Edit Mode' })}
                    </div>
                    <div className="mt-0.5 text-[10px] text-white/85">
                      {dirtyPendingSync
                        ? t({ zh: '有未同步修改 · 点击立即同步', en: 'Dirty draft · click to sync' })
                        : t({ zh: '点击切换离线/同步测试', en: 'Click to toggle offline sync' })}
                    </div>
                  </div>
                </button>

                <div className="flex items-center justify-between rounded-sm bg-[#68217A] px-3 py-2 text-[11px] text-white">
                  <span className="font-semibold">iOS → WP8 Port</span>
                  <span className="flex items-center gap-1 font-mono text-[10px] text-purple-100">
                    <CheckCircle2 className="h-3 w-3" />
                    XAML / C#
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
