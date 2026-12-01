import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Bell,
  Boxes,
  CheckCircle2,
  FolderGit2,
  Play,
  RefreshCw,
  RotateCcw,
  Server,
  ShieldAlert,
  Webhook,
  Workflow,
  Zap,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

type CarrierId = 'maersk' | 'dhl' | 'fedex';

interface CarrierMeta {
  id: CarrierId;
  name: string;
  code: string;
  endpoint: string;
  slaMs: number;
}

const CARRIERS: CarrierMeta[] = [
  { id: 'maersk', name: 'Maersk Ocean', code: 'MAEU', endpoint: 'api.maersk.com/v2/waybills', slaMs: 210 },
  { id: 'dhl', name: 'DHL Express', code: 'DHLE', endpoint: 'express.api.dhl.com/shipments', slaMs: 290 },
  { id: 'fedex', name: 'FedEx Freight', code: 'FDXF', endpoint: 'apis.fedex.com/ship/v1', slaMs: 320 },
];

type NodeStatus = 'idle' | 'running' | 'success' | 'retry' | 'failed' | 'compensated';

interface PipelineNode {
  id: 'waybill' | 'temporal' | 'gateway' | 'kafka' | 'webhook';
  label: Localized<string>;
  sub: string;
  icon: React.ComponentType<{ className?: string }>;
}

const PIPELINE_NODES: PipelineNode[] = [
  { id: 'waybill', label: { zh: 'Waybill API', en: 'Waybill API' }, sub: '.NET 8 REST', icon: Server },
  { id: 'temporal', label: { zh: 'Temporal 编排', en: 'Temporal Workflow' }, sub: 'Retry / Poll', icon: Workflow },
  { id: 'gateway', label: { zh: '承运商网关', en: 'Carrier Gateway' }, sub: 'DDD Adapter', icon: Boxes },
  { id: 'kafka', label: { zh: 'Kafka 事件总线', en: 'Kafka Event Bus' }, sub: 'mec.waybill.v1', icon: Zap },
  { id: 'webhook', label: { zh: 'Webhook 推送', en: 'Webhook Push' }, sub: 'Client Notify', icon: Webhook },
];

interface HistoryEvent {
  id: string;
  time: string;
  step: string;
  status: 'info' | 'ok' | 'warn' | 'error';
  message: Localized<string>;
}

export const MaerskDemo: React.FC = () => {
  const { t } = useI18n();
  const [carrierId, setCarrierId] = useState<CarrierId>('maersk');
  const [inject503, setInject503] = useState(false);
  const [showScaffold, setShowScaffold] = useState(false);
  const [scaffoldName, setScaffoldName] = useState('UPS_Global');
  const [isRunning, setIsRunning] = useState(false);
  const [retryAttempt, setRetryAttempt] = useState(0);
  const [teamsAlert, setTeamsAlert] = useState<null | { level: 'P2' | 'P1'; text: Localized<string> }>(
    null,
  );
  const [nodeStates, setNodeStates] = useState<Record<PipelineNode['id'], NodeStatus>>({
    waybill: 'idle',
    temporal: 'idle',
    gateway: 'idle',
    kafka: 'idle',
    webhook: 'idle',
  });
  const [history, setHistory] = useState<HistoryEvent[]>([
    {
      id: 'init-1',
      time: '09:14:02',
      step: 'WorkflowStarted',
      status: 'ok',
      message: {
        zh: 'MEC 集群就绪 (AKS · .NET 8 · Temporal Worker Pool x6)',
        en: 'MEC cluster ready (AKS · .NET 8 · Temporal Worker Pool x6)',
      },
    },
  ]);
  const [kafkaPayload, setKafkaPayload] = useState<string>(
    JSON.stringify(
      {
        topic: 'mec.carrier.events.v1',
        carrier: 'MAEU',
        waybillId: 'WB-2025-88401',
        event: 'WAYBILL_CONFIRMED',
        temporalRunId: 'run_7f9a2c1e',
      },
      null,
      2,
    ),
  );

  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => () => clearTimers(), []);

  const schedule = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const carrier = CARRIERS.find((c) => c.id === carrierId) ?? CARRIERS[0];

  const pushHistory = (step: string, status: HistoryEvent['status'], message: Localized<string>) => {
    setHistory((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toTimeString().slice(0, 8),
        step,
        status,
        message,
      },
      ...prev.slice(0, 8),
    ]);
  };

  const handleDispatch = () => {
    clearTimers();
    setIsRunning(true);
    setRetryAttempt(0);
    setTeamsAlert(null);
    const waybillId = `WB-${carrier.code}-${Math.floor(10000 + Math.random() * 89999)}`;

    setNodeStates({
      waybill: 'running',
      temporal: 'idle',
      gateway: 'idle',
      kafka: 'idle',
      webhook: 'idle',
    });

    pushHistory('WaybillAccepted', 'info', {
      zh: `Waybill API 接收运单 ${waybillId} (${carrier.name})，幂等键校验通过`,
      en: `Waybill API accepted ${waybillId} (${carrier.name}), idempotency check passed`,
    });

    schedule(() => {
      setNodeStates((s) => ({ ...s, waybill: 'success', temporal: 'running' }));
      pushHistory('TemporalWorkflowStarted', 'info', {
        zh: `Temporal 启动长流程 CarrierDispatchWorkflow (backoff: 1s → 2s → 4s)`,
        en: `Temporal started CarrierDispatchWorkflow (exponential backoff: 1s → 2s → 4s)`,
      });
    }, 500);

    schedule(() => {
      setNodeStates((s) => ({ ...s, temporal: 'success', gateway: 'running' }));
    }, 1050);

    if (!inject503) {
      schedule(() => {
        setNodeStates((s) => ({ ...s, gateway: 'success', kafka: 'running' }));
        pushHistory('CarrierGateway200', 'ok', {
          zh: `${carrier.name} 网关响应 200 OK (${carrier.slaMs}ms)，发布领域事件至 Kafka`,
          en: `${carrier.name} gateway returned 200 OK (${carrier.slaMs}ms), publishing event to Kafka`,
        });
        setKafkaPayload(
          JSON.stringify(
            {
              topic: 'mec.carrier.events.v1',
              carrier: carrier.code,
              waybillId,
              event: 'WAYBILL_DISPATCHED',
              latencyMs: carrier.slaMs,
              status: 'CONFIRMED',
            },
            null,
            2,
          ),
        );
      }, 1700);

      schedule(() => {
        setNodeStates((s) => ({ ...s, kafka: 'success', webhook: 'running' }));
      }, 2250);

      schedule(() => {
        setNodeStates((s) => ({ ...s, webhook: 'success' }));
        pushHistory('WebhookDelivered', 'ok', {
          zh: `Webhook Push 签名推送成功，客户端已收到 ${waybillId} 最新轨迹`,
          en: `Signed Webhook Push delivered; downstream client updated for ${waybillId}`,
        });
        setIsRunning(false);
      }, 2750);
    } else {
      // Chaos path: Carrier 503 Timeout -> 3 Temporal Exponential Backoff Retries -> Compensation + Tiered Teams Alert
      schedule(() => {
        setRetryAttempt(1);
        setNodeStates((s) => ({ ...s, temporal: 'retry', gateway: 'failed' }));
        setTeamsAlert({
          level: 'P2',
          text: {
            zh: `Teams [P2 Warning] ${carrier.name} 返回 HTTP 503 Service Unavailable，Temporal 正在自动退避重试 (Attempt 1/3)...`,
            en: `Teams [P2 Warning] ${carrier.name} returned HTTP 503 — Temporal executing backoff retry (Attempt 1/3)...`,
          },
        });
        pushHistory('ActivityRetry #1', 'warn', {
          zh: `${carrier.endpoint} 返回 503 Timeout → Temporal 退避 1s 后发起第 1 次重试`,
          en: `${carrier.endpoint} returned 503 Timeout → Temporal backoff 1s (Attempt 1/3)`,
        });
      }, 1600);

      schedule(() => {
        setRetryAttempt(2);
        pushHistory('ActivityRetry #2', 'warn', {
          zh: `第 2 次重试仍遇 503 → 退避 2s 准备第 3 次重试`,
          en: `Attempt 2/3 still 503 → Exponential backoff 2s before final attempt`,
        });
      }, 2400);

      schedule(() => {
        setRetryAttempt(3);
        pushHistory('ActivityRetry #3', 'error', {
          zh: `第 3 次重试耗尽 (MaxAttempts=3) → 触发 Temporal Saga 补偿活动！`,
          en: `Attempt 3/3 exhausted (MaxAttempts=3) → Triggering Temporal Saga Compensation!`,
        });
      }, 3200);

      schedule(() => {
        setNodeStates((s) => ({
          ...s,
          temporal: 'compensated',
          gateway: 'failed',
          kafka: 'compensated',
          webhook: 'compensated',
        }));
        setTeamsAlert({
          level: 'P1',
          text: {
            zh: `Teams [P1 Critical · On-Call Escalation] ${carrier.name} 连续 503，已自动执行补偿回滚运单 ${waybillId} 并写入死信队列 (DLQ)。`,
            en: `Teams [P1 Critical · On-Call] ${carrier.name} exhausted retries — compensated ${waybillId} & published to DLQ.`,
          },
        });
        setKafkaPayload(
          JSON.stringify(
            {
              topic: 'mec.carrier.dlq.v1',
              carrier: carrier.code,
              waybillId,
              event: 'WAYBILL_COMPENSATED',
              reason: 'HTTP_503_RETRY_EXHAUSTED',
              attempts: 3,
              alertTier: 'P1_TEAMS_ONCALL',
            },
            null,
            2,
          ),
        );
        pushHistory('SagaCompensated', 'error', {
          zh: `补偿事务完成：运单 ${waybillId} 状态安全回滚至 PENDING_REQUEUE，已推送 P1 Teams 告警`,
          en: `Saga compensation complete: ${waybillId} safely rolled back to PENDING_REQUEUE & P1 Teams alert sent`,
        });
        setIsRunning(false);
      }, 4000);
    }
  };

  const nodeStyle = (st: NodeStatus) => {
    switch (st) {
      case 'running':
        return 'border-sky-400 bg-sky-500/20 text-white shadow-[0_0_24px_-4px_rgba(56,189,248,0.65)]';
      case 'success':
        return 'border-emerald-400/60 bg-emerald-500/15 text-emerald-100';
      case 'retry':
        return 'border-amber-400 bg-amber-500/20 text-amber-100';
      case 'failed':
        return 'border-rose-500 bg-rose-500/20 text-rose-100';
      case 'compensated':
        return 'border-orange-400/70 bg-orange-500/15 text-orange-100';
      default:
        return 'border-white/[0.08] bg-[#090F1D] text-slate-300';
    }
  };

  return (
    <div className="space-y-5">
      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#070B14] p-3">
        <div className="flex flex-wrap items-center gap-2">
          {CARRIERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCarrierId(c.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                carrierId === c.id
                  ? 'border-sky-400/60 bg-sky-500/20 text-sky-100'
                  : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
              }`}
            >
              {c.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowScaffold((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              showScaffold
                ? 'border-indigo-400/60 bg-indigo-500/20 text-indigo-100'
                : 'border-white/[0.1] bg-white/[0.04] text-slate-300 hover:border-indigo-400/40'
            }`}
          >
            <FolderGit2 className="h-3.5 w-3.5 text-indigo-300" />
            {t({ zh: '脚手架接入新承运商 (DDD)', en: 'Scaffold New Carrier' })}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInject503((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              inject503
                ? 'border-rose-400/60 bg-rose-500/20 text-rose-100'
                : 'border-amber-400/35 bg-amber-500/10 text-amber-200 hover:bg-amber-500/20'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            {inject503
              ? t({ zh: '已注入 503 超时故障 (ON)', en: 'Carrier 503 Timeout: ON' })
              : t({ zh: '注入承运商 503 超时', en: 'Inject Carrier 503 Timeout' })}
          </button>

          <button
            type="button"
            onClick={handleDispatch}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-sky-500 to-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-lg shadow-sky-500/20 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
          >
            {isRunning ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                {t({ zh: '执行编排中...', en: 'Dispatching...' })}
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 fill-current" />
                {t({ zh: '派发运单 (Dispatch Waybill)', en: 'Dispatch Waybill' })}
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional DDD Carrier Scaffolding Panel */}
      {showScaffold && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: 'auto' }}
          className="overflow-hidden rounded-2xl border border-indigo-400/35 bg-indigo-500/[0.07] p-4"
        >
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-bold text-indigo-200">
                  <FolderGit2 className="h-4 w-4 text-indigo-300" />
                  {t({
                    zh: 'MEC 标准化承运商接入框架 · 一键生成 4 类微服务模块',
                    en: 'MEC Standardized Carrier Framework · 4 Microservice Templates',
                  })}
                </div>
                <input
                  type="text"
                  value={scaffoldName}
                  onChange={(e) => setScaffoldName(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                  aria-label="New carrier code"
                  className="w-28 rounded-md border border-indigo-400/40 bg-[#070B14] px-2 py-1 font-mono text-xs text-indigo-100 outline-none"
                />
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
                <div className="text-indigo-300">
                  $ dotnet new mec-carrier --name {scaffoldName || 'NewCarrier'}
                </div>
                <div className="mt-1.5 text-emerald-300">
                  ✓ src/{scaffoldName || 'NewCarrier'}.WaybillApi (DDD Command + Validation)
                </div>
                <div className="text-emerald-300">
                  ✓ src/{scaffoldName || 'NewCarrier'}.WebhookReceiver (HMAC + Idempotency)
                </div>
                <div className="text-emerald-300">
                  ✓ src/{scaffoldName || 'NewCarrier'}.StatusPoller (Temporal Long-Polling)
                </div>
                <div className="text-emerald-300">
                  ✓ src/{scaffoldName || 'NewCarrier'}.EventPusher (Kafka Outbox Publisher)
                </div>
                <div className="text-sky-300">
                  ✓ .github/workflows/ci-cd-aks.yml (Unified Actions + Teams Alerts)
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#070B14] p-4 lg:col-span-6">
              <div className="text-xs font-semibold text-white">
                {t({ zh: '工程交付提效对比 (Before vs After)', en: 'Onboarding Efficiency Impact' })}
              </div>
              <div className="mt-3 space-y-3">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">
                      {t({ zh: '旧模式（手写样板代码 + 独立流水线）', en: 'Legacy (Manual boilerplate & pipelines)' })}
                    </span>
                    <span className="font-mono font-semibold text-rose-300">~2 weeks / 2 devs</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full rounded-full bg-white/[0.06]">
                    <div className="h-2.5 w-full rounded-full bg-rose-500/70" />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-200">
                      {t({ zh: '标准化 DDD 模板框架 + 统一 GitHub Actions', en: 'DDD Template Repo + Unified Actions' })}
                    </span>
                    <span className="font-mono font-semibold text-emerald-300">~1 week / 1 dev</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full rounded-full bg-white/[0.06]">
                    <div className="h-2.5 w-1/4 rounded-full bg-gradient-to-r from-emerald-400 to-sky-400" />
                  </div>
                </div>
              </div>
              <p className="mt-3 text-[11px] text-slate-400">
                {t({
                  zh: '人力投入直接下降 75%（4 人周 → 1 人周），同时统一了告警分级、监控埋点与 Temporal 容错规范。',
                  en: '75% engineering effort reduction (4 dev-weeks → 1 dev-week) with uniform Temporal retry policies and observability.',
                })}
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* Tiered Teams Alert Banner */}
      {teamsAlert && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
            teamsAlert.level === 'P1'
              ? 'border-rose-500/50 bg-rose-500/15 text-rose-100'
              : 'border-amber-400/45 bg-amber-500/15 text-amber-100'
          }`}
        >
          <Bell className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t(teamsAlert.text)}</span>
        </motion.div>
      )}

      {/* Interactive Animated Node Graph */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#070B14] p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-400">
          <span>
            {t({ zh: '分布式编排链路', en: 'DISTRIBUTED PIPELINE' })} · {carrier.name} ({carrier.endpoint})
          </span>
          {retryAttempt > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2.5 py-0.5 text-amber-200">
              <RotateCcw className="h-3 w-3 animate-spin" />
              Temporal Retry Attempt {retryAttempt}/3
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 items-center gap-2 sm:grid-cols-5">
          {PIPELINE_NODES.map((node, idx) => {
            const Icon = node.icon;
            const st = nodeStates[node.id];
            return (
              <div key={node.id} className="relative flex items-center gap-2">
                <div
                  className={`flex w-full flex-col items-center rounded-xl border p-3 text-center transition duration-300 ${nodeStyle(st)}`}
                >
                  <Icon className="h-5 w-5" />
                  <div className="mt-2 text-xs font-bold">{t(node.label)}</div>
                  <div className="mt-0.5 font-mono text-[10px] opacity-75">{node.sub}</div>
                  <div className="mt-2 font-mono text-[10px] uppercase tracking-wider">
                    {st === 'idle' && 'READY'}
                    {st === 'running' && 'EXEC...'}
                    {st === 'success' && 'OK'}
                    {st === 'retry' && `RETRY ${retryAttempt}/3`}
                    {st === 'failed' && '503 ERR'}
                    {st === 'compensated' && 'COMPENSATED'}
                  </div>
                </div>
                {idx < PIPELINE_NODES.length - 1 && (
                  <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 sm:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom: Temporal Event History + Kafka Payload */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-white">
            <span className="flex items-center gap-1.5">
              <Workflow className="h-4 w-4 text-sky-400" />
              {t({ zh: 'Temporal Workflow 事件历史', en: 'Temporal Workflow Event History' })}
            </span>
            <span className="font-mono text-[10px] text-slate-400">Durable Execution Log</span>
          </div>
          <div className="max-h-52 space-y-2 overflow-y-auto pr-1">
            {history.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs"
              >
                {ev.status === 'ok' && <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />}
                {ev.status === 'warn' && <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />}
                {ev.status === 'error' && <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />}
                {ev.status === 'info' && <Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-400" />}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                    <span className="font-semibold text-slate-200">{ev.step}</span>
                    <span>{ev.time}</span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-relaxed text-slate-300">{t(ev.message)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between text-xs font-semibold text-white">
            <span className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-amber-400" />
              {t({ zh: 'Kafka 最新事件载荷', en: 'Latest Kafka Event Payload' })}
            </span>
            <span className="font-mono text-[10px] text-slate-400">JSON</span>
          </div>
          <pre className="max-h-52 overflow-auto rounded-xl border border-white/[0.06] bg-[#070B14] p-3 font-mono text-[11px] leading-relaxed text-sky-200">
            {kafkaPayload}
          </pre>
        </div>
      </div>
    </div>
  );
};
