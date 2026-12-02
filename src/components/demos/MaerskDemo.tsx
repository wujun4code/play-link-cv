import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  ArrowsClockwise,
  Bell,
  CheckCircle,
  Cube,
  FlowArrow,
  FolderSimple,
  HardDrives,
  Lightning,
  Play,
  ShieldWarning,
  Warning,
  WebhooksLogo,
} from '@phosphor-icons/react';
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
  icon: React.ComponentType<{ size?: number; weight?: 'regular'; className?: string }>;
}

const PIPELINE_NODES: PipelineNode[] = [
  { id: 'waybill', label: { zh: 'Label API', en: 'Label API' }, sub: '.NET 8 DDD', icon: HardDrives },
  { id: 'temporal', label: { zh: 'Polling Job', en: 'Polling Job' }, sub: 'Temporal Retry', icon: FlowArrow },
  { id: 'gateway', label: { zh: '承运商网关', en: 'Carrier API' }, sub: 'CosmosDB State', icon: Cube },
  { id: 'kafka', label: { zh: 'Status Producer', en: 'Status Producer' }, sub: 'Kafka Events', icon: Lightning },
  { id: 'webhook', label: { zh: 'Label Status Webhook', en: 'Label Status Webhook' }, sub: 'Realtime Callback', icon: WebhooksLogo },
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
        zh: 'MEC 集群就绪 (AKS · FluxCD GitOps · CosmosDB · OpenTelemetry / Prometheus / Grafana)',
        en: 'MEC cluster ready (AKS · FluxCD GitOps · CosmosDB · OpenTelemetry / Prometheus / Grafana)',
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

    pushHistory('LabelApiAccepted', 'info', {
      zh: `Label API 接收运单 ${waybillId} (${carrier.name})，幂等键与 CosmosDB 状态初始化完成`,
      en: `Label API accepted ${waybillId} (${carrier.name}); idempotency check & CosmosDB state initialized`,
    });

    schedule(() => {
      setNodeStates((s) => ({ ...s, waybill: 'success', temporal: 'running' }));
      pushHistory('TemporalWorkflowStarted', 'info', {
        zh: 'Temporal 启动长流程 CarrierDispatchWorkflow (backoff: 1s → 2s → 4s)',
        en: 'Temporal started CarrierDispatchWorkflow (exponential backoff: 1s → 2s → 4s)',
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
      schedule(() => {
        setRetryAttempt(1);
        setNodeStates((s) => ({ ...s, temporal: 'retry', gateway: 'failed' }));
        setTeamsAlert({
          level: 'P2',
          text: {
            zh: `Teams Adaptive Card [P2 Warning · Commit Author @jun.wu] ${carrier.name} 返回 HTTP 503，Polling Job 正由 Temporal 退避重试 (Attempt 1/3)…`,
            en: `Teams Adaptive Card [P2 Warning · Commit Author @jun.wu] ${carrier.name} returned HTTP 503. Temporal Polling Job retrying (Attempt 1/3)…`,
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
          zh: '第 2 次重试仍遇 503 → 退避 2s 准备第 3 次重试',
          en: 'Attempt 2/3 still 503 → Exponential backoff 2s before final attempt',
        });
      }, 2400);

      schedule(() => {
        setRetryAttempt(3);
        pushHistory('ActivityRetry #3', 'error', {
          zh: '第 3 次重试耗尽 (MaxAttempts=3) → 触发 Temporal Saga 补偿活动',
          en: 'Attempt 3/3 exhausted (MaxAttempts=3) → Triggering Temporal Saga compensation',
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
            zh: `Teams Adaptive Card [P1 Critical · Commit Author @jun.wu] ${carrier.name} 连续 503，Temporal 已执行补偿回滚 ${waybillId}，写入 DLQ 并上报 OTel / Grafana。`,
            en: `Teams Adaptive Card [P1 Critical · Commit Author @jun.wu] ${carrier.name} exhausted retries. Compensated ${waybillId}, published to DLQ & traced in OTel / Grafana.`,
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
          en: `Saga compensation complete: ${waybillId} rolled back to PENDING_REQUEUE and P1 Teams alert sent`,
        });
        setIsRunning(false);
      }, 4000);
    }
  };

  const nodeStyle = (st: NodeStatus) => {
    switch (st) {
      case 'running':
        return 'border-[#5B9BD5] bg-[#272727] text-[#EDEDED]';
      case 'success':
        return 'border-[#4CC38A]/60 bg-[#1F1F1F] text-[#EDEDED]';
      case 'retry':
        return 'border-[#D9A043] bg-[#1F1F1F] text-[#D9A043]';
      case 'failed':
        return 'border-[#E5484D] bg-[#1F1F1F] text-[#E5484D]';
      case 'compensated':
        return 'border-[#D9A043]/60 bg-[#1F1F1F] text-[#D9A043]';
      default:
        return 'border-white/[0.08] bg-[#181818] text-[#A1A1A6]';
    }
  };

  return (
    <div className="space-y-6">
      {/* Controls Bar */}
      <div className="surface-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          {CARRIERS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCarrierId(c.id)}
              className={`focus-ring button-xsm cursor-pointer rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                carrierId === c.id
                  ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                  : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
              }`}
            >
              {c.name}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setShowScaffold((v) => !v)}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              showScaffold
                ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                : 'border-white/[0.10] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
            }`}
          >
            <FolderSimple size={16} weight="regular" className="text-[#85858B]" />
            <span>{t({ zh: '脚手架接入新承运商 (DDD)', en: 'Scaffold new carrier' })}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInject503((v) => !v)}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              inject503
                ? 'border-[#E5484D]/60 bg-[#272727] text-[#E5484D]'
                : 'border-[#D9A043]/40 bg-[#181818] text-[#D9A043] hover:bg-[#272727]'
            }`}
          >
            <ShieldWarning size={16} weight="regular" />
            <span>
              {inject503
                ? t({ zh: '已注入 503 超时故障', en: 'Carrier 503 timeout: On' })
                : t({ zh: '注入承运商 503 超时', en: 'Inject carrier 503 timeout' })}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDispatch}
            disabled={isRunning}
            className="focus-ring button-sm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
          >
            {isRunning ? (
              <>
                <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                <span>{t({ zh: '执行编排中…', en: 'Dispatching…' })}</span>
              </>
            ) : (
              <>
                <Play size={16} weight="fill" />
                <span>{t({ zh: '派发运单', en: 'Dispatch waybill' })}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional DDD Carrier Scaffolding Panel */}
      {showScaffold && (
        <div className="surface-raised rounded-2xl p-4">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                  <FolderSimple size={16} weight="regular" className="text-[#5B9BD5]" />
                  <span>
                    {t({
                      zh: 'MEC 标准化承运商接入框架 · 4 类微服务模板',
                      en: 'MEC standardized carrier framework · 4 templates',
                    })}
                  </span>
                </div>
                <input
                  type="text"
                  value={scaffoldName}
                  onChange={(e) => setScaffoldName(e.target.value.replace(/[^a-zA-Z0-9_-]/g, ''))}
                  aria-label="New carrier code"
                  className="focus-ring caption-4 w-32 rounded-lg border border-white/[0.12] bg-[#141415] px-2.5 py-1 font-mono text-[#EDEDED]"
                />
              </div>

              <div className="surface-well caption-5 space-y-1 rounded-xl p-3 font-mono text-[#A1A1A6]">
                <div className="text-[#5B9BD5]">
                  $ gh repo create mec-{scaffoldName || 'NewCarrier'} --template maersk/mec-carrier-template
                </div>
                <div className="pt-1 text-[#4CC38A]">
                  + src/{scaffoldName || 'NewCarrier'}.LabelApi (DDD Command + Validation)
                </div>
                <div className="text-[#4CC38A]">
                  + src/{scaffoldName || 'NewCarrier'}.LabelStatusWebhook (HMAC + Realtime Callback)
                </div>
                <div className="text-[#4CC38A]">
                  + src/{scaffoldName || 'NewCarrier'}.PollingJob (Temporal Long-Polling + CosmosDB)
                </div>
                <div className="text-[#4CC38A]">
                  + src/{scaffoldName || 'NewCarrier'}.StatusProducer (Kafka Event Publisher)
                </div>
                <div className="text-[#EDEDED]">
                  + .github/workflows/ci.yml (Composite Actions · FluxCD GitOps · Teams Commit-Author Cards)
                </div>
              </div>
            </div>

            <div className="surface-well flex flex-col justify-between rounded-xl p-4 lg:col-span-6">
              <div className="title-4 text-[#EDEDED]">
                {t({ zh: '工程交付提效对比', en: 'Onboarding efficiency impact' })}
              </div>
              <div className="mt-3 space-y-4">
                <div>
                  <div className="caption-4 flex justify-between">
                    <span className="text-[#85858B]">
                      {t({ zh: '旧模式（手写样板代码与独立流水线）', en: 'Legacy (manual boilerplate & pipelines)' })}
                    </span>
                    <span className="font-mono tabular-nums text-[#E5484D]">~2w / 2 devs</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-[#272727]">
                    <div className="h-2 w-full rounded-full bg-[#E5484D]/75" />
                  </div>
                </div>
                <div>
                  <div className="caption-4 flex justify-between">
                    <span className="text-[#EDEDED]">
                      {t({ zh: '标准化 DDD 模板框架与统一 Actions', en: 'DDD template repo & unified Actions' })}
                    </span>
                    <span className="font-mono tabular-nums text-[#4CC38A]">~1w / 1 dev</span>
                  </div>
                  <div className="mt-2 h-2 w-full rounded-full bg-[#272727]">
                    <div className="h-2 w-1/4 rounded-full bg-[#4CC38A]" />
                  </div>
                </div>
              </div>
              <p className="caption-5 mt-4 text-[#85858B]">
                {t({
                  zh: '人力投入直接下降 75%（4 人周 → 1 人周），同时统一了告警分级、监控埋点与 Temporal 容错规范。',
                  en: 'Reduced onboarding effort by 75% (4 dev weeks to 1 dev week) with uniform Temporal retry policies and observability.',
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tiered Teams Alert Banner */}
      {teamsAlert && (
        <div
          className={`caption-4 flex items-start gap-3 rounded-xl border bg-[#1F1F1F] px-4 py-3 ${
            teamsAlert.level === 'P1'
              ? 'border-[#E5484D]/50 text-[#E5484D]'
              : 'border-[#D9A043]/50 text-[#D9A043]'
          }`}
        >
          <Bell size={16} weight="regular" className="mt-0.5 shrink-0" />
          <span>{t(teamsAlert.text)}</span>
        </div>
      )}

      {/* Interactive Node Graph */}
      <div className="surface-well rounded-2xl p-4">
        <div className="caption-5 mb-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[#85858B]">
          <span>
            {t({ zh: '分布式编排链路', en: 'Distributed pipeline' })} · {carrier.name} ({carrier.endpoint})
          </span>
          {retryAttempt > 0 && (
            <span className="inline-flex items-center gap-1.5 rounded bg-[#1F1F1F] px-2 py-0.5 tabular-nums text-[#D9A043]">
              <ArrowCounterClockwise size={14} weight="regular" className="animate-spin" />
              <span>Temporal retry {retryAttempt}/3</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-5">
          {PIPELINE_NODES.map((node, idx) => {
            const Icon = node.icon;
            const st = nodeStates[node.id];
            return (
              <div key={node.id} className="relative flex items-center gap-2">
                <div
                  className={`flex w-full flex-col items-center rounded-xl border p-3 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${nodeStyle(st)}`}
                >
                  <Icon size={18} weight="regular" />
                  <div className="caption-3 mt-2">{t(node.label)}</div>
                  <div className="caption-5 mt-0.5 font-mono text-[#85858B]">{node.sub}</div>
                  <div className="caption-5 mt-2 font-mono tabular-nums">
                    {st === 'idle' && 'Ready'}
                    {st === 'running' && 'Running…'}
                    {st === 'success' && 'Ok'}
                    {st === 'retry' && `Retry ${retryAttempt}/3`}
                    {st === 'failed' && '503 error'}
                    {st === 'compensated' && 'Compensated'}
                  </div>
                </div>
                {idx < PIPELINE_NODES.length - 1 && (
                  <ArrowRight size={16} weight="regular" className="hidden shrink-0 text-[#85858B] sm:block" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom: Temporal Event History + Kafka Payload */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="surface-raised rounded-2xl p-4 lg:col-span-7">
          <div className="mb-3 flex items-center justify-between">
            <span className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <FlowArrow size={16} weight="regular" className="text-[#85858B]" />
              <span>{t({ zh: 'Temporal Workflow 事件历史', en: 'Temporal workflow event history' })}</span>
            </span>
            <span className="caption-5 font-mono text-[#85858B]">Durable execution log</span>
          </div>
          <div className="max-h-52 space-y-2 overflow-y-auto">
            {history.map((ev) => (
              <div
                key={ev.id}
                className="flex items-start gap-2 rounded-lg border border-white/[0.08] bg-[#181818] p-3"
              >
                {ev.status === 'ok' && <CheckCircle size={16} weight="regular" className="mt-0.5 shrink-0 text-[#4CC38A]" />}
                {ev.status === 'warn' && <Warning size={16} weight="regular" className="mt-0.5 shrink-0 text-[#D9A043]" />}
                {ev.status === 'error' && <ShieldWarning size={16} weight="regular" className="mt-0.5 shrink-0 text-[#E5484D]" />}
                {ev.status === 'info' && <Lightning size={16} weight="regular" className="mt-0.5 shrink-0 text-[#5B9BD5]" />}
                <div className="min-w-0 flex-1">
                  <div className="caption-5 flex items-center justify-between gap-2 font-mono tabular-nums text-[#85858B]">
                    <span className="text-[#EDEDED]">{ev.step}</span>
                    <span>{ev.time}</span>
                  </div>
                  <p className="caption-5 mt-1 text-[#A1A1A6]">{t(ev.message)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="surface-raised rounded-2xl p-4 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between">
            <span className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <Lightning size={16} weight="regular" className="text-[#85858B]" />
              <span>{t({ zh: 'Kafka 最新事件载荷', en: 'Latest Kafka event payload' })}</span>
            </span>
            <span className="caption-5 font-mono text-[#85858B]">JSON</span>
          </div>
          <pre className="surface-well caption-5 max-h-52 overflow-auto rounded-xl p-3 font-mono text-[#A1A1A6]">
            {kafkaPayload}
          </pre>
        </div>
      </div>
    </div>
  );
};
