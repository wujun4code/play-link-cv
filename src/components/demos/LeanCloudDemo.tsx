import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  Code2,
  Cpu,
  Play,
  Radio,
  Send,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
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
    badge: 'TAP Async',
    description: {
      zh: '在后台线程池完成 REST 持久化后，将回调安全切回 Unity 主线程更新游戏 UI。',
      en: 'Persists object on background thread pool, then marshals callback onto Unity Main Thread to update UI.',
    },
    code: `var score = new AVObject("GameScore") {
  ["player"] = "JunWu",
  ["points"] = 9850
};
await score.SaveAsync().OnMainThread(t => {
  // Unity API must run on Main Thread!
  scoreLabel.text = $"Saved #{score.ObjectId}";
  playerBadge.SetActive(true);
});`,
    bgThreadAction: {
      zh: 'Worker Thread #14: POST /1.1/classes/GameScore → 201 Created (objectId: 66e1a9f2)',
      en: 'Worker Thread #14: POST /1.1/classes/GameScore → 201 Created (objectId: 66e1a9f2)',
    },
    unityMainThreadAction: {
      zh: 'Unity Main Thread: scoreLabel.text & playerBadge.SetActive(true) 更新成功！',
      en: 'Unity Main Thread: scoreLabel.text & playerBadge.SetActive(true) updated cleanly!',
    },
  },
  {
    id: 'im',
    title: 'AVIMClient WebSocket Chat',
    badge: 'WebSocket',
    description: {
      zh: '长连接 WebSocket 实时消息推送在独立 IO 线程解包，经 Dispatcher 队列进入 Unity Update() 帧循环。',
      en: 'Decodes incoming WebSocket frames on IO thread and dispatches callbacks into Unity Update() loop.',
    },
    code: `client.OnMessageReceived += (sender, e) => {
  // Marshaled from WebSocket IO thread -> Unity Update()
  Dispatcher.Enqueue(() => {
    chatFeed.Append($"[{e.From}]: {e.Text}");
    notificationAudio.Play();
  });
};`,
    bgThreadAction: {
      zh: 'WebSocket IO Thread: 收到二进制帧 cmd=direct, convId=5b3f88a1',
      en: 'WebSocket IO Thread: Received frame cmd=direct, convId=5b3f88a1',
    },
    unityMainThreadAction: {
      zh: 'Unity Main Thread: chatFeed.Append() 与 notificationAudio.Play() 零卡顿执行！',
      en: 'Unity Main Thread: chatFeed.Append() & notificationAudio.Play() executed with zero stutter!',
    },
  },
  {
    id: 'file',
    title: 'AVFile.UploadAsync',
    badge: 'IL2CPP AOT',
    description: {
      zh: '分片上传进度回调与泛型反射规避 IL2CPP AOT 裁剪，同时在主线程平滑更新进度条。',
      en: 'Chunked upload progress marshaled safely to UI slider while avoiding IL2CPP AOT stripping pitfalls.',
    },
    code: `var avatar = new AVFile("hero.png", bytes);
var progress = new Progress<AVUploadProgressEventArgs>(p => {
  uploadSlider.value = p.Progress; // MainThread safe
});
await avatar.SaveAsync(progress, CancellationToken.None);`,
    bgThreadAction: {
      zh: 'Worker Thread #08: 分片上传 100% (248 KB) · Qiniu/S3 CDN URL 已签发',
      en: 'Worker Thread #08: Chunked upload 100% (248 KB) · CDN URL signed',
    },
    unityMainThreadAction: {
      zh: 'Unity Main Thread: uploadSlider.value = 1.0f，IL2CPP AOT 泛型保留校验通过！',
      en: 'Unity Main Thread: uploadSlider.value = 1.0f, IL2CPP AOT preservation verified!',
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

  // Simulated smooth Unity Update() loop ticker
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
          `UnityException: SetActive / UI Text can only be called from the main thread. (Invoked from Worker Thread while MainThread Dispatcher = OFF!)`,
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
    <div className="space-y-5">
      {/* Top Control Bar: MainThread Dispatcher Switch + IL2CPP Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#070B14] p-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDispatcherOn((v) => !v)}
            className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-1.5 font-mono text-xs font-bold transition cursor-pointer ${
              dispatcherOn
                ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200'
                : 'border-rose-500/60 bg-rose-500/20 text-rose-100'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            MainThread Dispatcher: {dispatcherOn ? 'ON' : 'OFF'}
          </button>

          <span className="inline-flex items-center gap-1 rounded-lg border border-violet-400/35 bg-violet-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-violet-200">
            <ShieldCheck className="h-3.5 w-3.5 text-violet-300" />
            IL2CPP AOT Safe
          </span>
        </div>

        <div className="text-xs text-slate-400">
          {dispatcherOn
            ? t({
                zh: '已启用主线程调度队列：异步回调零崩溃切回 Unity Update()',
                en: 'Marshaling active: async callbacks safely resume inside Unity Update()',
              })
            : t({
                zh: '已关闭调度器：点击运行代码片段即可复现经典 UnityException 跨线程崩溃！',
                en: 'Dispatcher disabled: run a snippet to trigger a real UnityException thread error!',
              })}
        </div>
      </div>

      {/* Split Playground */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: C# SDK Snippets */}
        <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Code2 className="h-4 w-4 text-violet-400" />
              {t({ zh: 'LeanCloud C# SDK 代码演练场', en: 'LeanCloud C# SDK Playground' })}
            </div>
            <span className="font-mono text-[10px] text-slate-400">.NET Standard · Unity / Mono</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {SNIPPETS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveId(s.id)}
                className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                  activeId === s.id
                    ? 'border-violet-400/60 bg-violet-500/20 text-violet-100'
                    : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>

          <p className="text-xs leading-relaxed text-slate-300">{t(activeSnippet.description)}</p>

          <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#070B14]">
            <div className="flex items-center justify-between border-b border-white/[0.06] px-3 py-1.5 font-mono text-[10px] text-slate-400">
              <span>{activeSnippet.title}.cs</span>
              <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-violet-300">
                {activeSnippet.badge}
              </span>
            </div>
            <pre className="overflow-x-auto p-3.5 font-mono text-xs leading-relaxed text-sky-100">
              <code>{activeSnippet.code}</code>
            </pre>
          </div>

          <button
            type="button"
            onClick={handleRunSnippet}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:brightness-110 cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {t({ zh: `运行 ${activeSnippet.title}`, en: `Run ${activeSnippet.title}` })}
          </button>

          {/* Interactive WebSocket message sender */}
          <form onSubmit={handleSendWsMessage} className="flex gap-2 pt-1">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={t({
                zh: '发送模拟 WebSocket 实时聊天消息测试回调调度...',
                en: 'Send simulated WebSocket chat frame to test callback marshaling...',
              })}
              className="flex-1 rounded-xl border border-white/[0.1] bg-[#070B14] px-3 py-2 text-xs text-white placeholder-slate-500 outline-none focus:border-violet-400/50"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3.5 py-2 text-xs font-semibold text-violet-100 transition hover:bg-violet-500/25 cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              WS
            </button>
          </form>
        </div>

        {/* Right: Simulated Unity 60 FPS Game Loop & Console */}
        <div className="flex flex-col space-y-3 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Radio className="h-4 w-4 text-emerald-400" />
              {t({ zh: 'Unity 引擎主线程与控制台模拟器', en: 'Simulated Unity Game Loop & Console' })}
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span
                className={`rounded-md px-2 py-0.5 font-bold ${
                  fps >= 55
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-rose-500/20 text-rose-200'
                }`}
              >
                {fps} FPS
              </span>
              <span className="text-[11px] text-slate-400">Frame #{frameTick}</span>
            </div>
          </div>

          {/* Main Thread Queue Visualizer */}
          <div className="rounded-xl border border-white/[0.07] bg-[#070B14] p-3">
            <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
              <span>UnityMainThreadDispatcher.ExecutionQueue</span>
              <span className={dispatcherOn ? 'text-emerald-300' : 'text-rose-300'}>
                {dispatcherOn ? 'MARSHALING ENABLED' : 'BYPASSED (UNSAFE)'}
              </span>
            </div>
            <div className="mt-2 flex min-h-[34px] flex-wrap items-center gap-2">
              {queuedJobs.length > 0 ? (
                queuedJobs.map((job, i) => (
                  <span
                    key={i}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-violet-400/40 bg-violet-500/20 px-2.5 py-1 font-mono text-[11px] text-violet-100"
                  >
                    <span className="h-1.5 w-1.5 animate-ping rounded-full bg-violet-300" />
                    {job}
                  </span>
                ))
              ) : (
                <span className="font-mono text-[11px] text-slate-500">
                  {dispatcherOn
                    ? t({ zh: '主线程队列空闲 · 等待异步任务入队...', en: 'Main-thread queue idle · Awaiting async callbacks...' })
                    : t({ zh: '警告：后台线程将直接调用 UnityEngine API！', en: 'WARNING: Worker threads calling UnityEngine API directly!' })}
                </span>
              )}
            </div>
          </div>

          {/* Unity Console Output */}
          <div className="flex-1 rounded-xl border border-white/[0.07] bg-[#070B14] p-3">
            <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] uppercase text-slate-400">
              <Terminal className="h-3.5 w-3.5 text-violet-400" />
              Unity Console / WebSocket Output
            </div>
            <div className="max-h-56 space-y-2 overflow-y-auto pr-1 font-mono text-[11px]">
              {logs.map((entry) => (
                <div
                  key={entry.id}
                  className={`flex items-start gap-2 rounded-lg border px-2.5 py-2 leading-relaxed ${
                    entry.level === 'error'
                      ? 'border-rose-500/45 bg-rose-500/15 text-rose-200'
                      : entry.level === 'main'
                        ? 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                        : 'border-white/[0.06] bg-white/[0.02] text-slate-300'
                  }`}
                >
                  {entry.level === 'error' ? (
                    <AlertOctagon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                  ) : entry.level === 'main' ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                  ) : (
                    <Cpu className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />
                  )}
                  <div className="min-w-0 flex-1">
                    <span className="mr-2 text-[10px] opacity-60">{entry.time}</span>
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
