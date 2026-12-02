import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChartBar,
  CheckCircle,
  Eye,
  EyeSlash,
  FileText,
  Fingerprint,
  GitFork,
  LinkSimple,
  Lock,
  MagnifyingGlass,
  Play,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

type LinkCvTab = 'snapshot' | 'analytics';
type TargetJdId = 'dotnet-ai' | 'fullstack-saas' | 'ai-agent';

interface TargetJdPreset {
  id: TargetJdId;
  title: Localized<string>;
  company: string;
  slug: string;
  keywords: string[];
  headline: Localized<string>;
  emphasizedProjects: {
    name: string;
    focus: Localized<string>;
    matched: string[];
  }[];
}

const MASTER_HASH = 'sha256:8f4c1a9e · Immutable';

const MASTER_SECTIONS: { id: string; title: string; summary: Localized<string> }[] = [
  {
    id: 'm1',
    title: 'KStyler · Tech Co-founder (Part-time)',
    summary: {
      zh: 'Next.js 16 / React 19 / PostgreSQL / Drizzle ORM / BullMQ / Redis / Azure Container Apps / PayPal Vault v3 / MCP Server / 4-role RBAC + TOTP 2FA',
      en: 'Next.js 16 / React 19 / PostgreSQL / Drizzle ORM / BullMQ / Redis / Azure Container Apps / PayPal Vault v3 / MCP Server / 4-role RBAC + TOTP 2FA',
    },
  },
  {
    id: 'm2',
    title: 'Panda Express · Full-Stack Contractor',
    summary: {
      zh: 'React 19 PWA / .NET 10 / SQL Server / Okta OIDC / Web Bluetooth (Thermapen ONE Blue, ThermoPro P426) / IndexedDB / Azure DevOps slots',
      en: 'React 19 PWA / .NET 10 / SQL Server / Okta OIDC / Web Bluetooth (Thermapen ONE Blue, ThermoPro P426) / IndexedDB / Azure DevOps slots',
    },
  },
  {
    id: 'm3',
    title: 'Maersk · Software Engineer (Full-time Remote)',
    summary: {
      zh: '.NET 8 / DDD / Temporal / Kafka / CosmosDB / AKS / FluxCD GitOps / OpenTelemetry / GitHub Composite Actions / Teams Adaptive Cards',
      en: '.NET 8 / DDD / Temporal / Kafka / CosmosDB / AKS / FluxCD GitOps / OpenTelemetry / GitHub Composite Actions / Teams Adaptive Cards',
    },
  },
  {
    id: 'm4',
    title: 'iHerb.com · Senior Backend Engineer (Full-time Remote)',
    summary: {
      zh: 'ASP.NET Core / Apollo GraphQL / DGraph / Redis / Kafka / Multi-language CMS (RabbitMQ + Google Translation) / MongoDB Oplog → Elasticsearch',
      en: 'ASP.NET Core / Apollo GraphQL / DGraph / Redis / Kafka / Multi-language CMS (RabbitMQ + Google Translation) / MongoDB Oplog → Elasticsearch',
    },
  },
];

const JD_PRESETS: TargetJdPreset[] = [
  {
    id: 'dotnet-ai',
    title: { zh: 'Remote .NET / AI Architect', en: 'Remote .NET / AI Architect' },
    company: 'Global Logistics Cloud',
    slug: 'cv/jun-dotnet-arch-01',
    keywords: ['.NET 8', '.NET 10', 'DDD', 'Temporal', 'Kafka', 'Azure', 'Claude Code'],
    headline: {
      zh: '聚焦 C#/.NET 分布式编排（Maersk / iHerb / Panda Express）与 AI Coding 生产交付',
      en: 'Prioritizing C#/.NET distributed orchestration (Maersk / iHerb / Panda Express) and AI Coding delivery',
    },
    emphasizedProjects: [
      {
        name: 'Maersk MEC',
        focus: {
          zh: '突出 .NET 8、DDD 模板仓（~2w/2p → ~1w/1p）、Temporal 长流程补偿、Kafka 与 FluxCD GitOps',
          en: 'Highlights .NET 8, DDD template repos (~2w/2p → ~1w/1p), Temporal compensation, Kafka & FluxCD GitOps',
        },
        matched: ['.NET 8', 'DDD', 'Temporal', 'Kafka'],
      },
      {
        name: 'Panda Express',
        focus: {
          zh: '突出 .NET 10 后端 API、Okta OIDC 范围鉴权、Azure Container Apps 与 Azure DevOps 槽位发布',
          en: 'Highlights .NET 10 API, Okta OIDC scoped auth, Azure Container Apps & Azure DevOps deployment slots',
        },
        matched: ['.NET 10', 'Azure'],
      },
      {
        name: 'iHerb.com',
        focus: {
          zh: '突出 ASP.NET Core / Apollo GraphQL / DGraph / Redis + Kafka 及 MongoDB Oplog → ES 异步链路',
          en: 'Highlights ASP.NET Core, Apollo GraphQL, DGraph, Redis + Kafka & MongoDB Oplog → ES pipeline',
        },
        matched: ['Kafka'],
      },
    ],
  },
  {
    id: 'fullstack-saas',
    title: { zh: 'Full-Stack SaaS Lead', en: 'Full-Stack SaaS Lead' },
    company: 'Consumer AI Venture',
    slug: 'cv/jun-saas-lead-02',
    keywords: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL', 'pgvector', 'BullMQ', 'PayPal Vault v3'],
    headline: {
      zh: '聚焦 Next.js / React 19 / PostgreSQL 从 0 到 1 商业化 SaaS 交付（KStyler / LinkCV）',
      en: 'Prioritizing 0→1 Next.js / React 19 / PostgreSQL commercial SaaS delivery (KStyler / LinkCV)',
    },
    emphasizedProjects: [
      {
        name: 'KStyler',
        focus: {
          zh: '突出 40 天上线主站+CRM+漏斗、Next.js 16 + Drizzle ORM + PostgreSQL + BullMQ、PayPal Vault v3 与 4 角色 RBAC/2FA',
          en: 'Highlights 40-day launch (App + CRM + Funnel), Next.js 16 + Drizzle + PostgreSQL + BullMQ, PayPal Vault v3 & 4-role RBAC/2FA',
        },
        matched: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL', 'BullMQ', 'PayPal Vault v3'],
      },
      {
        name: 'LinkCV',
        focus: {
          zh: '突出 Next.js 15、PostgreSQL / pgvector、Prisma、双层快照模型与 Chrome 扩展 / Electron 跨端闭环',
          en: 'Highlights Next.js 15, PostgreSQL / pgvector, Prisma, dual-layer snapshots & Chrome Extension / Electron',
        },
        matched: ['TypeScript', 'PostgreSQL', 'pgvector', 'BullMQ'],
      },
    ],
  },
  {
    id: 'ai-agent',
    title: { zh: 'AI Application & Agent Engineer', en: 'AI Application & Agent Engineer' },
    company: 'Applied AI Studio',
    slug: 'cv/jun-ai-apps-03',
    keywords: ['MCP Server', 'Dynamic AI Provider', 'pgvector', 'Gemini / Claude', 'Claude Code', 'BullMQ'],
    headline: {
      zh: '聚焦多模型路由、MCP 自动化接口与 pgvector 语义检索的生产级 AI 应用落地',
      en: 'Prioritizing dynamic AI routing, MCP automation interfaces & pgvector semantic retrieval in production',
    },
    emphasizedProjects: [
      {
        name: 'KStyler AI Control Plane',
        focus: {
          zh: '突出后台动态热切换 AI Provider、内置 MCP Server 自动化接口与 AI Agent + Telegram 运营协作流',
          en: 'Highlights hot-swappable AI Provider config, built-in MCP Server automation & AI Agent + Telegram workflows',
        },
        matched: ['MCP Server', 'Dynamic AI Provider', 'BullMQ'],
      },
      {
        name: 'LinkCV AI Engine',
        focus: {
          zh: '突出 Gemini / Claude 简历定向重写、pgvector 语义候选人匹配与 B 端 PII 脱敏检索',
          en: 'Highlights Gemini / Claude JD tailoring, pgvector semantic candidate matching & B2B PII redaction',
        },
        matched: ['pgvector', 'Gemini / Claude'],
      },
    ],
  },
];

interface VisitEvent {
  id: string;
  slug: string;
  ipHash: string;
  ua: string;
  durationSec: number;
  time: string;
}

const INITIAL_VISITS: VisitEvent[] = [
  {
    id: 'v-1',
    slug: 'cv/jun-dotnet-arch-01',
    ipHash: 'fp_9a4c21e0',
    ua: 'Chrome 134 · macOS (US-West)',
    durationSec: 148,
    time: '10:18:42',
  },
  {
    id: 'v-2',
    slug: 'cv/jun-saas-lead-02',
    ipHash: 'fp_3b71d8f4',
    ua: 'Safari 18 · macOS (EU-Central)',
    durationSec: 215,
    time: '09:51:10',
  },
  {
    id: 'v-3',
    slug: 'cv/jun-ai-apps-03',
    ipHash: 'fp_7d02c619',
    ua: 'Edge 134 · Windows (AP-East)',
    durationSec: 112,
    time: '09:12:05',
  },
];

interface CandidateResult {
  id: string;
  name: string;
  title: Localized<string>;
  similarity: number;
  email: string;
  phone: string;
  wechat: string;
  tags: string[];
}

const B2B_CANDIDATES: CandidateResult[] = [
  {
    id: 'cand-1',
    name: 'Jun Wu · 吴骏',
    title: { zh: '资深全栈 / .NET 架构 / AI 应用落地', en: 'Senior Full-Stack / .NET Architect / AI Apps' },
    similarity: 0.94,
    email: 'wujun4code@gmail.com',
    phone: '+86 186-1243-8929',
    wechat: 'wing_wj',
    tags: ['.NET 8/10', 'Next.js 16', 'Temporal', 'pgvector', 'MCP Server'],
  },
  {
    id: 'cand-2',
    name: 'Alex Lin',
    title: { zh: '分布式后端工程师 · 云原生', en: 'Distributed Backend Engineer · Cloud Native' },
    similarity: 0.86,
    email: 'alex.lin@example.dev',
    phone: '+1 415-555-0192',
    wechat: 'alex_k8s',
    tags: ['Go', 'Kubernetes', 'Kafka', 'PostgreSQL', 'OpenTelemetry'],
  },
  {
    id: 'cand-3',
    name: 'Mei Chen',
    title: { zh: '全栈产品工程师 · React / PWA', en: 'Full-Stack Product Engineer · React / PWA' },
    similarity: 0.81,
    email: 'mei.chen@example.dev',
    phone: '+44 20-7946-0821',
    wechat: 'mei_frontend',
    tags: ['React 19', 'TypeScript', 'PWA', 'IndexedDB', 'GraphQL'],
  },
];

function maskEmail(email: string): string {
  const [user, domain] = email.split('@');
  if (!domain) return '***';
  return `${user.slice(0, 2)}***@${domain.replace(/^[^.]+/, '***')}`;
}

function maskPhone(phone: string): string {
  return phone.replace(/\d(?=\d{2})/g, '*');
}

function maskWeChat(id: string): string {
  return `${id.slice(0, 2)}****`;
}

export const LinkCVDemo: React.FC = () => {
  const { t } = useI18n();
  const [tab, setTab] = useState<LinkCvTab>('snapshot');
  const [selectedJdId, setSelectedJdId] = useState<TargetJdId>('dotnet-ai');
  const [snapshotCount, setSnapshotCount] = useState<number>(3);
  const [generatedNotice, setGeneratedNotice] = useState<Localized<string> | null>(null);

  const [visits, setVisits] = useState<VisitEvent[]>(INITIAL_VISITS);
  const [piiRedacted, setPiiRedacted] = useState<boolean>(true);
  const [semanticQuery, setSemanticQuery] = useState<string>('Senior .NET + Next.js AI SaaS remote');

  const activeJd = JD_PRESETS.find((j) => j.id === selectedJdId) ?? JD_PRESETS[0];

  const handleGenerateSnapshot = () => {
    const next = snapshotCount + 1;
    setSnapshotCount(next);
    setGeneratedNotice({
      zh: `已生成隔离快照 snapshot_${activeJd.id}_v${next}（匹配 ${activeJd.keywords.length} 个 JD 关键词），主简历库 ${MASTER_HASH} 零变更。`,
      en: `Generated isolated snapshot_${activeJd.id}_v${next} (${activeJd.keywords.length} JD keywords matched); master library ${MASTER_HASH} unchanged.`,
    });
  };

  const handleSimulateVisit = () => {
    const uas = [
      'Chrome 134 · macOS (US-East)',
      'Arc 1.88 · macOS (EU-West)',
      'Firefox 136 · Linux (AP-Northeast)',
    ];
    const hash = Math.floor(0x10000000 + Math.random() * 0xefffffff).toString(16);
    const nextVisit: VisitEvent = {
      id: `v-${Date.now()}`,
      slug: activeJd.slug,
      ipHash: `fp_${hash}`,
      ua: uas[visits.length % uas.length],
      durationSec: 95 + ((visits.length * 37) % 160),
      time: new Date().toTimeString().slice(0, 8),
    };
    setVisits((prev) => [nextVisit, ...prev.slice(0, 5)]);
  };

  const filteredCandidates = useMemo(() => {
    const q = semanticQuery.trim().toLowerCase();
    if (!q) return B2B_CANDIDATES;
    const tokens = q.split(/[\s,+/]+/).filter((tok) => tok.length >= 2);
    return [...B2B_CANDIDATES].sort((a, b) => {
      const score = (c: CandidateResult) => {
        const hay = `${c.name} ${c.title.en} ${c.title.zh} ${c.tags.join(' ')}`.toLowerCase();
        const hits = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
        return hits * 0.1 + c.similarity;
      };
      return score(b) - score(a);
    });
  }, [semanticQuery]);

  return (
    <div className="space-y-6">
      {/* Top Mode Switcher */}
      <div className="surface-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('snapshot')}
            data-testid="linkcv-tab-snapshot"
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              tab === 'snapshot'
                ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
            }`}
          >
            <GitFork size={16} weight="regular" />
            <span>
              {t({
                zh: '1. 简历库 / 定向 JD 快照隔离',
                en: '1. Master Library vs JD Snapshot',
              })}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setTab('analytics')}
            data-testid="linkcv-tab-analytics"
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              tab === 'analytics'
                ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
            }`}
          >
            <ChartBar size={16} weight="regular" />
            <span>
              {t({
                zh: '2. 短链访问分析 & B 端 PII 脱敏',
                en: '2. Short-Link Analytics & B2B PII Redaction',
              })}
            </span>
          </button>
        </div>

        <span className="caption-5 font-mono text-[#85858B]">
          Next.js 15 · PostgreSQL / pgvector · Prisma · BullMQ · Chrome Ext / Electron
        </span>
      </div>

      {tab === 'snapshot' ? (
        <div className="space-y-4">
          {/* JD Selector & Generate Action */}
          <div className="surface-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
            <div className="flex flex-wrap items-center gap-2">
              {JD_PRESETS.map((jd) => (
                <button
                  key={jd.id}
                  type="button"
                  onClick={() => {
                    setSelectedJdId(jd.id);
                    setGeneratedNotice(null);
                  }}
                  className={`focus-ring caption-4 cursor-pointer rounded-lg border px-3 py-1.5 transition-colors duration-300 ${
                    selectedJdId === jd.id
                      ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                      : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                  }`}
                >
                  {t(jd.title)}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleGenerateSnapshot}
              data-testid="linkcv-generate-snapshot"
              className="focus-ring button-sm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
            >
              <Sparkle size={16} weight="regular" />
              <span>{t({ zh: '生成隔离定向快照', en: 'Generate JD snapshot' })}</span>
            </button>
          </div>

          {generatedNotice && (
            <div className="caption-4 flex items-center gap-2 rounded-xl border border-[#4CC38A]/40 bg-[#1F1F1F] px-4 py-3 text-[#4CC38A]">
              <CheckCircle size={16} weight="regular" className="shrink-0" />
              <span>{t(generatedNotice)}</span>
            </div>
          )}

          {/* Dual-Layer Comparison */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Immutable Master Resume Library */}
            <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-5">
              <div className="flex items-center justify-between gap-2 pb-3">
                <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                  <Lock size={16} weight="regular" className="text-[#4CC38A]" />
                  <span>{t({ zh: '主简历库（不可变真相源）', en: 'Master Resume Library (Immutable)' })}</span>
                </div>
                <span className="caption-5 rounded border border-[#4CC38A]/30 bg-[#141415] px-2 py-0.5 font-mono text-[#4CC38A]">
                  Read-only
                </span>
              </div>
              <div className="h-px bg-white/[0.08]" />

              <div className="caption-5 flex items-center justify-between font-mono text-[#85858B]">
                <span>{MASTER_HASH}</span>
                <span>{snapshotCount} snapshots forked</span>
              </div>

              <div className="space-y-2.5">
                {MASTER_SECTIONS.map((sec) => (
                  <div
                    key={sec.id}
                    className="surface-well rounded-xl p-3"
                  >
                    <div className="caption-3 text-[#EDEDED]">{sec.title}</div>
                    <p className="caption-5 mt-1 text-[#85858B]">{t(sec.summary)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Isolated Targeted JD Snapshot */}
            <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                  <FileText size={16} weight="regular" className="text-[#5B9BD5]" />
                  <span>
                    {t({ zh: '定向 JD 快照输出', en: 'Targeted JD Snapshot' })} · {t(activeJd.title)}
                  </span>
                </div>
                <span className="caption-5 rounded border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono text-[#A1A1A6]">
                  link-cv.com/{activeJd.slug}
                </span>
              </div>
              <div className="h-px bg-white/[0.08]" />

              {/* Matched JD Keywords */}
              <div>
                <div className="caption-5 mb-2 font-mono text-[#85858B]">
                  {t({ zh: 'JD 关键词命中高亮（不污染主简历库）', en: 'Matched JD keywords (isolated from master)' })}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {activeJd.keywords.map((kw) => (
                    <span
                      key={kw}
                      className="caption-5 rounded-md border border-[#5B9BD5]/40 bg-[#141415] px-2 py-0.5 font-mono text-[#EDEDED]"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              <div className="surface-well rounded-xl p-3">
                <div className="caption-5 font-mono text-[#85858B]">
                  {t({ zh: 'AI 定向裁剪策略', en: 'Tailoring strategy' })} · Gemini / Claude
                </div>
                <p className="body-6 mt-1 text-[#EDEDED]">{t(activeJd.headline)}</p>
              </div>

              <div className="space-y-2.5">
                {activeJd.emphasizedProjects.map((proj) => (
                  <div
                    key={proj.name}
                    className="rounded-xl border border-white/[0.08] bg-[#181818] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="caption-3 text-[#EDEDED]">{proj.name}</span>
                      <div className="flex flex-wrap gap-1">
                        {proj.matched.map((m) => (
                          <span
                            key={m}
                            className="caption-5 rounded bg-[#272727] px-1.5 py-0.5 font-mono text-[#4CC38A]"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="caption-5 mt-1.5 text-[#A1A1A6]">{t(proj.focus)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Short-Link Visit Funnel */}
          <div className="surface-raised space-y-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                <LinkSimple size={16} weight="regular" className="text-[#5B9BD5]" />
                <span>
                  {t({
                    zh: '投递短链访问闭环（IP 指纹哈希 + User-Agent）',
                    en: 'Short-link visit funnel (IP fingerprint hash + User-Agent)',
                  })}
                </span>
              </div>
              <button
                type="button"
                onClick={handleSimulateVisit}
                data-testid="linkcv-simulate-visit"
                className="focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-1.5 text-[#141415] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98]"
              >
                <Play size={14} weight="fill" />
                <span>{t({ zh: '模拟招聘方打开短链', en: 'Simulate recruiter visit' })}</span>
              </button>
            </div>
            <div className="h-px bg-white/[0.08]" />

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                {
                  step: '01',
                  label: { zh: 'JD 采集', en: 'JD Fetch' },
                  meta: 'Chrome Ext / Web',
                  count: snapshotCount + 2,
                },
                {
                  step: '02',
                  label: { zh: '定向快照', en: 'Tailor Snapshot' },
                  meta: 'Master Isolated',
                  count: snapshotCount,
                },
                {
                  step: '03',
                  label: { zh: '短链投递', en: 'Submit & Share' },
                  meta: 'Short-Link + PDF',
                  count: snapshotCount,
                },
                {
                  step: '04',
                  label: { zh: '访问洞察', en: 'Visit Insights' },
                  meta: 'IP Hash + UA',
                  count: visits.length,
                },
              ].map((stage, idx) => (
                <div
                  key={stage.step}
                  className="surface-well relative rounded-xl p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="caption-5 font-mono text-[#5B9BD5]">{stage.step}</span>
                    {idx < 3 && (
                      <ArrowRight size={14} weight="regular" className="hidden text-[#85858B] sm:block" />
                    )}
                  </div>
                  <div className="title-5 mt-1 text-[#EDEDED]">{t(stage.label)}</div>
                  <div className="mt-2 flex items-baseline justify-between">
                    <span className="caption-5 font-mono text-[#85858B]">{stage.meta}</span>
                    <span className="body-4 font-mono tabular-nums text-[#4CC38A]">{stage.count}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {visits.map((v) => (
                <div
                  key={v.id}
                  className="caption-5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/[0.06] bg-[#141415] px-3 py-2 font-mono text-[#A1A1A6]"
                >
                  <span className="flex items-center gap-2 text-[#EDEDED]">
                    <Fingerprint size={14} weight="regular" className="text-[#5B9BD5]" />
                    <span>{v.ipHash}</span>
                    <span className="text-[#85858B]">→ {v.slug}</span>
                  </span>
                  <span className="flex items-center gap-3 tabular-nums text-[#85858B]">
                    <span>{v.ua}</span>
                    <span className="text-[#4CC38A]">{v.durationSec}s</span>
                    <span>{v.time}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* B2B pgvector Candidate Search & PII Redaction */}
          <div className="surface-raised space-y-4 rounded-2xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                <ShieldCheck size={16} weight="regular" className="text-[#4CC38A]" />
                <span>
                  {t({
                    zh: 'B 端候选人 pgvector 语义搜索与 PII 脱敏',
                    en: 'B2B pgvector semantic search & PII redaction',
                  })}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setPiiRedacted((v) => !v)}
                data-testid="linkcv-pii-toggle"
                className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ${
                  piiRedacted
                    ? 'border-[#4CC38A]/50 bg-[#272727] text-[#4CC38A]'
                    : 'border-[#D9A043]/50 bg-[#181818] text-[#D9A043]'
                }`}
              >
                {piiRedacted ? <EyeSlash size={15} weight="regular" /> : <Eye size={15} weight="regular" />}
                <span>
                  {piiRedacted
                    ? t({ zh: 'PII 脱敏：已开启（隐藏手机/邮箱/微信）', en: 'PII redaction: Masked (Phone / Email / WeChat)' })
                    : t({ zh: 'PII 脱敏：已关闭（明文预览）', en: 'PII redaction: Unmasked preview' })}
                </span>
              </button>
            </div>
            <div className="h-px bg-white/[0.08]" />

            <div className="relative">
              <MagnifyingGlass
                size={16}
                weight="regular"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#85858B]"
              />
              <input
                type="text"
                value={semanticQuery}
                onChange={(e) => setSemanticQuery(e.target.value)}
                aria-label="Semantic candidate search query"
                placeholder={t({
                  zh: '输入语义查询（如 .NET Temporal / Next.js pgvector / PWA）',
                  en: 'Semantic query (e.g., .NET Temporal / Next.js pgvector / PWA)',
                })}
                className="focus-ring caption-4 w-full rounded-lg border border-white/[0.10] bg-[#141415] py-2 pr-3 pl-9 font-mono text-[#EDEDED] placeholder:text-[#85858B]"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {filteredCandidates.map((cand) => (
                <div
                  key={cand.id}
                  className="surface-well flex flex-col justify-between rounded-xl p-3.5"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="caption-3 text-[#EDEDED]">{cand.name}</span>
                      <span className="caption-5 rounded bg-[#1F1F1F] px-1.5 py-0.5 font-mono tabular-nums text-[#4CC38A]">
                        cos {cand.similarity.toFixed(2)}
                      </span>
                    </div>
                    <p className="caption-5 mt-1 text-[#A1A1A6]">{t(cand.title)}</p>

                    <div className="mt-3 space-y-1 rounded-lg border border-white/[0.06] bg-[#141415] p-2.5 font-mono caption-5 text-[#A1A1A6]">
                      <div>Email: {piiRedacted ? maskEmail(cand.email) : cand.email}</div>
                      <div>Phone: {piiRedacted ? maskPhone(cand.phone) : cand.phone}</div>
                      <div>WeChat: {piiRedacted ? maskWeChat(cand.wechat) : cand.wechat}</div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {cand.tags.map((tag) => (
                      <span
                        key={tag}
                        className="caption-5 rounded border border-white/[0.08] bg-[#181818] px-1.5 py-0.5 font-mono text-[#85858B]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
