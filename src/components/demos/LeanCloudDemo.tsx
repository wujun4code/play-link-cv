import React, { useEffect, useState } from 'react';
import {
  Broadcast,
  CheckCircle,
  Code,
  Cpu,
  PaperPlaneTilt,
  Play,
  ShieldCheck,
  Terminal,
  WarningOctagon,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

interface SdkSnippet {
  id: 'storage' | 'im' | 'file';
  title: string;
  badge: string;
  description: Localized<string>;
  code: string;
  bgThreadAction: Localized<string>;
  unityMainThreadAction: Localized<string>;
}

const SNIPPETS: SdkSnippet[] = [
  {
    id: 'storage',
    title: 'AVObject.SaveAsync',
    badge: 'SynchronizationContext',
    description: {
      zh: '在后台线程池完成 REST 持久化后，通过 SynchronizationContext 将 TAP 异步回调安全调度回 Unity UI 主线程。',
      en: 'Persists object on background thread pool, then marshals the TAP async callback onto Unity UI Main Thread via SynchronizationContext.',
    },
    code: `var uiContext = SynchronizationContext.Current;
var score = new AVObject("GameScore") {
  ["player"] = "JunWu", ["points"] = 9850
};
await score.SaveAsync();
uiContext.Post(_ => {
  // Marshaled safely onto Unity UI Main Thread
  scoreLabel.text = $"Saved #{score.ObjectId}";
  playerBadge.SetActive(true);
}, null);`,
    bgThreadAction: {
      zh: 'Worker Thread #14: POST /1.1/classes/GameScore → 201 Created (objectId: 66e1a9f2)',
      en: 'Worker Thread #14: POST /1.1/classes/GameScore → 201 Created (objectId: 66e1a9f2)',
    },
    unityMainThreadAction: {
      zh: 'SynchronizationContext → Unity UI Main Thread: scoreLabel.text 与 playerBadge 更新完成',
      en: 'SynchronizationContext → Unity UI Main Thread: scoreLabel.text & playerBadge updated cleanly',
    },
  },
  {
    id: 'im',
    title: 'AVIMClient WebSocket Chat',
    badge: 'WebSocket',
    description: {
      zh: '长连接 WebSocket 实时消息推送在独立 IO 线程解包，经 SynchronizationContext.Post() 调度回 Unity UI 主线程。',
      en: 'Decodes incoming WebSocket frames on IO thread and dispatches callbacks to Unity UI thread via SynchronizationContext.Post().',
    },
    code: `client.OnMessageReceived += (sender, e) => {
  // Marshal from WebSocket IO thread via SynchronizationContext
  unitySyncContext.Post(_ => {
    chatFeed.Append($"[{e.From}]: {e.Text}");
    notificationAudio.Play();
  }, null);
};`,
    bgThreadAction: {
      zh: 'WebSocket IO Thread: 收到二进制帧 cmd=direct, convId=5b3f88a1',
      en: 'WebSocket IO Thread: Received frame cmd=direct, convId=5b3f88a1',
    },
    unityMainThreadAction: {
      zh: 'SynchronizationContext → Unity UI Main Thread: chatFeed.Append() 执行完成',
      en: 'SynchronizationContext → Unity UI Main Thread: chatFeed.Append() executed cleanly',
    },
  },
  {
    id: 'file',
    title: 'AVFile.UploadAsync',
    badge: 'IL2CPP AOT',
    description: {
      zh: '解决 IL2CPP AOT 环境下序列化与动态反射兼容问题，同时经 SynchronizationContext 安全更新进度条 UI。',
      en: 'Resolves IL2CPP AOT serialization & dynamic reflection compatibility while marshaling upload progress safely to UI.',
    },
    code: `// AOT-safe serializer avoids dynamic reflection stripping on IL2CPP
[Preserve]
var avatar = new AVFile("hero.png", bytes);
var progress = new Progress<AVUploadProgressEventArgs>(p => {
  uploadSlider.value = p.Progress; // Captured SynchronizationContext
});
await avatar.SaveAsync(progress, CancellationToken.None);`,
    bgThreadAction: {
      zh: 'Worker Thread #08: 文件上传 100% (248 KB) · AOT 序列化校验通过',
      en: 'Worker Thread #08: File upload 100% (248 KB) · AOT serialization verified',
    },
    unityMainThreadAction: {
      zh: 'SynchronizationContext → Unity UI Main Thread: uploadSlider.value = 1.0f（IL2CPP AOT 兼容）',
      en: 'SynchronizationContext → Unity UI Main Thread: uploadSlider.value = 1.0f (IL2CPP AOT safe)',
    },
  },
];

interface ConsoleEntry {
  id: string;
  time: string;
  level: 'bg' | 'main' | 'error' | 'chat';
  text: string;
}

export const LeanCloudDemo: React.FC = () => {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState<SdkSnippet['id']>('storage');
  const [dispatcherOn, setDispatcherOn] = useState<boolean>(true);
  const [fps, setFps] = useState<number>(60);
  const [frameTick, setFrameTick] = useState<number>(1024);
  const [queuedJobs, setQueuedJobs] = useState<string[]>([]);
  const [chatInput, setChatInput] = useState<string>('');
  const [logs, setLogs] = useState<ConsoleEntry[]>([
    {
      id: 'lc-0',
      time: '12:00:01',
      level: 'main',
      text: '[UnityEngine] LeanCloud C# SDK initialized (.NET Standard 2.0 · IL2CPP AOT Safe)',
    },
  ]);

  const activeSnippet = SNIPPETS.find((s) => s.id === activeId) ?? SNIPPETS[0];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setFrameTick((n) => n + 1);
      setFps((prev) => {
        if (prev < 58) return Math.min(60, prev + 7);
        return Math.random() > 0.82 ? 59 : 60;
      });
    }, 350);
    return () => window.clearInterval(interval);
  }, []);

  const appendLog = (level: ConsoleEntry['level'], text: string) => {
    setLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toTimeString().slice(0, 8),
        level,
        text,
      },
      ...prev.slice(0, 9),
    ]);
  };

  const executeOnUnity = (bgText: string, mainText: string, jobLabel: string) => {
    appendLog('bg', bgText);

    if (dispatcherOn) {
      setQueuedJobs((prev) => [...prev, jobLabel]);
      window.setTimeout(() => {
        setQueuedJobs((prev) => prev.slice(1));
        appendLog('main', mainText);
      }, 420);
    } else {
      window.setTimeout(() => {
        setFps(24);
        appendLog(
          'error',
          'UnityException: SetActive / UI Text can only be called from the main thread (invoked from Worker Thread while MainThread Dispatcher is Off).',
        );
      }, 260);
    }
  };

  const handleRunSnippet = () => {
    executeOnUnity(
      t(activeSnippet.bgThreadAction),
      t(activeSnippet.unityMainThreadAction),
      `${activeSnippet.title} → Update()`,
    );
  };

  const handleSendWsMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const msg = chatInput.trim();
    if (!msg) return;
    setChatInput('');
    executeOnUnity(
      `WebSocket IO Thread: recv frame "${msg}"`,
      `[AVIMClient → MainThread] ChatUI.Append("Player: ${msg}")`,
      'WS OnMessageReceived',
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Control Bar */}
      <div className="surface-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setDispatcherOn((v) => !v)}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 font-mono transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              dispatcherOn
                ? 'border-[#4CC38A]/50 bg-[#272727] text-[#4CC38A]'
                : 'border-[#E5484D]/50 bg-[#272727] text-[#E5484D]'
            }`}
          >
            <Cpu size={16} weight="regular" />
            <span>SynchronizationContext: {dispatcherOn ? 'On' : 'Off'}</span>
          </button>

          <span className="caption-5 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#181818] px-2.5 py-1.5 font-mono text-[#A1A1A6]">
            <ShieldCheck size={14} weight="regular" className="text-[#5B9BD5]" />
            <span>IL2CPP AOT serialization & reflection safe</span>
          </span>
        </div>

        <div className="caption-5 text-[#85858B]">
          {dispatcherOn
            ? t({
                zh: '已启用 SynchronizationContext：异步回调安全调度回 Unity UI 主线程',
                en: 'SynchronizationContext active: async callbacks marshal onto Unity UI main thread',
              })
            : t({
                zh: '已关闭 SynchronizationContext：运行片段即可复现 UnityException 跨线程报错',
                en: 'SynchronizationContext off: run a snippet to reproduce a UnityException thread error',
              })}
        </div>
      </div>

      {/* Split Playground */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: C# SDK Snippets */}
        <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <Code size={16} weight="regular" className="text-[#85858B]" />
              <span>{t({ zh: 'LeanCloud C# SDK 代码演练场', en: 'LeanCloud C# SDK playground' })}</span>
            </div>
            <span className="caption-5 font-mono text-[#85858B]">.NET Standard · Unity / Mono</span>
          </div>

          <div className="h-px bg-white/[0.08]" />

          <div className="flex flex-wrap gap-2">
            {SNIPPETS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveId(s.id)}
                className={`focus-ring caption-5 cursor-pointer rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ${
                  activeId === s.id
                    ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                    : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <p className="body-6 text-[#A1A1A6]">{t(activeSnippet.description)}</p>

          <div className="surface-well overflow-hidden rounded-xl">
            <div className="caption-5 flex items-center justify-between px-3 py-2 font-mono text-[#85858B]">
              <span>{activeSnippet.title}.cs</span>
              <span className="rounded bg-[#1F1F1F] px-2 py-0.5 text-[#A1A1A6]">
                {activeSnippet.badge}
              </span>
            </div>
            <div className="h-px bg-white/[0.08]" />
            <pre className="caption-5 overflow-x-auto p-4 font-mono text-[#EDEDED]">
              <code>{activeSnippet.code}</code>
            </pre>
          </div>

          <button
            type="button"
            onClick={handleRunSnippet}
            className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
          >
            <Play size={16} weight="fill" />
            <span>{t({ zh: `运行 ${activeSnippet.title}`, en: `Run ${activeSnippet.title}` })}</span>
          </button>

          {/* Interactive WebSocket message sender */}
          <form onSubmit={handleSendWsMessage} className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t({
                zh: '发送模拟 WebSocket 实时聊天消息测试回调调度',
                en: 'Send simulated WebSocket frame to test callback marshaling',
              })}
              className="focus-ring caption-4 flex-1 rounded-lg border border-white/[0.10] bg-[#141415] px-3 py-2 text-[#EDEDED] placeholder:text-[#85858B]"
            />
            <button
              type="submit"
              className="focus-ring btn-inset-highlight button-xsm inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-2 text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727]"
            >
              <PaperPlaneTilt size={16} weight="regular" />
              <span>WS</span>
            </button>
          </form>
        </div>

        {/* Right: Simulated Unity 60 FPS Game Loop & Console */}
        <div className="surface-raised flex flex-col space-y-4 rounded-2xl p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <Broadcast size={16} weight="regular" className="text-[#4CC38A]" />
              <span>{t({ zh: 'Unity 主线程与控制台模拟器', en: 'Simulated Unity game loop & console' })}</span>
            </div>
            <div className="caption-4 flex items-center gap-2 font-mono tabular-nums">
              <span
                className={`rounded border border-white/[0.08] bg-[#141415] px-2 py-0.5 ${
                  fps >= 55 ? 'text-[#4CC38A]' : 'text-[#E5484D]'
                }`}
              >
                {fps} FPS
              </span>
              <span className="caption-5 text-[#85858B]">Frame #{frameTick}</span>
            </div>
          </div>

          <div className="h-px bg-white/[0.08]" />

          {/* Main Thread Queue Visualizer */}
          <div className="surface-well rounded-xl p-3">
            <div className="caption-5 flex items-center justify-between font-mono text-[#85858B]">
              <span>UnitySynchronizationContext.Post() Queue</span>
              <span className={dispatcherOn ? 'text-[#4CC38A]' : 'text-[#E5484D]'}>
                {dispatcherOn ? 'Marshaling on' : 'Bypassed'}
              </span>
            </div>
            <div className="mt-2 flex min-h-[36px] flex-wrap items-center gap-2">
              {queuedJobs.length > 0 ? (
                queuedJobs.map((job, i) => (
                  <span
                    key={i}
                    className="caption-5 inline-flex items-center gap-2 rounded-lg border border-[#5B9BD5]/40 bg-[#1F1F1F] px-2.5 py-1 font-mono text-[#EDEDED]"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#5B9BD5]" />
                    <span>{job}</span>
                  </span>
                ))
              ) : (
                <span className="caption-5 font-mono text-[#85858B]">
                  {dispatcherOn
                    ? t({ zh: '主线程队列空闲 · 等待异步任务入队', en: 'Main thread queue idle · awaiting async callbacks' })
                    : t({ zh: '警告：后台线程将直接调用 UnityEngine API', en: 'Warning: worker threads will invoke UnityEngine API directly' })}
                </span>
              )}
            </div>
          </div>

          {/* Unity Console Output */}
          <div className="surface-well flex-1 rounded-xl p-3">
            <div className="caption-5 mb-2 flex items-center gap-2 font-mono text-[#85858B]">
              <Terminal size={14} weight="regular" />
              <span>Unity console / WebSocket output</span>
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto font-mono">
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`caption-5 flex items-start gap-2 rounded-lg border px-3 py-2 ${
                    entry.level === 'error'
                      ? 'border-[#E5484D]/45 bg-[#181818] text-[#E5484D]'
                      : entry.level === 'main'
                        ? 'border-[#4CC38A]/30 bg-[#181818] text-[#EDEDED]'
                        : 'border-white/[0.06] bg-[#141415] text-[#A1A1A6]'
                  }`}
                >
                  {entry.level === 'error' ? (
                    <WarningOctagon size={14} weight="regular" className="mt-0.5 shrink-0 text-[#E5484D]" />
                  ) : entry.level === 'main' ? (
                    <CheckCircle size={14} weight="regular" className="mt-0.5 shrink-0 text-[#4CC38A]" />
                  ) : (
                    <Cpu size={14} weight="regular" className="mt-0.5 shrink-0 text-[#5B9BD5]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="mr-2 tabular-nums text-[#85858B]">{entry.time}</span>
                    <span className="break-words">{entry.text}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
