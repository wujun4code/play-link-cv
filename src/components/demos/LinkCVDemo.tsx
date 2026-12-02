import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowsClockwise,
  CheckCircle,
  CopySimple,
  Database,
  Eye,
  EyeSlash,
  FileText,
  Fingerprint,
  GitBranch,
  LinkSimple,
  Lock,
  MagnifyingGlass,
  Play,
  ShieldCheck,
  Sparkle,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

type JdPresetId = 'dotnet-ai' | 'fullstack-saas' | 'backend-platform';

interface JdPreset {
  id: JdPresetId;
  title: Localized<string>;
  companyType: Localized<string>;
  shortSlug: string;
  keywords: string[];
  tailoredHeadline: Localized<string>;
  prioritizedBlocks: Localized<string[]>;
  vectorSimilarity: string;
}

const JD_PRESETS: JdPreset[] = [
  {
    id: 'dotnet-ai',
    title: { zh: 'Remote .NET / AI 架构师', en: 'Remote .NET / AI Architect' },
    companyType: { zh: '海外跨时区远程团队', en: 'Global remote engineering team' },
    shortSlug: 's/jun-dotnet-ai',
    keywords: ['.NET 8/10', 'DDD', 'Temporal', 'Kafka', 'Azure / AKS', 'Claude Code / Codex'],
    tailoredHeadline: {
      zh: '15 年企业级 .NET 架构 + 5 年+ 英文远程协作 · AI Coding 驱动端到端交付',
      en: '15-yr Enterprise .NET Architect · 5+ yrs English Remote · AI-Assisted End-to-End Delivery',
    },
    prioritizedBlocks: {
      zh: [
        'Maersk MEC：.NET 8 + DDD + Temporal 长流程轮询/补偿 + Kafka + FluxCD GitOps，新承运商接入 ~2w/2p → ~1w/1p',
        'Panda Express（合同项目）：ASP.NET Core .NET 10 + SQL Server + Okta OIDC + Azure DevOps 部署槽位交付',
        'iHerb.com：ASP.NET Core + Apollo GraphQL + DGraph + Redis/Kafka 高并发商品目录与事件驱动一致性',
      ],
      en: [
        'Maersk MEC: .NET 8 + DDD + Temporal polling/compensation + Kafka + FluxCD GitOps (~2w/2p → ~1w/1p)',
        'Panda Express (Contractor): ASP.NET Core .NET 10 + SQL Server + Okta OIDC + Azure DevOps slots',
        'iHerb.com: ASP.NET Core + Apollo GraphQL + DGraph + Redis/Kafka global catalog & event consistency',
      ],
    },
    vectorSimilarity: '0.94',
  },
  {
    id: 'fullstack-saas',
    title: { zh: 'Full-Stack SaaS 技术负责人', en: 'Full-Stack SaaS Lead' },
    companyType: { zh: '出海 AI 产品团队', en: 'Global AI SaaS startup' },
    shortSlug: 's/jun-fullstack-saas',
    keywords: ['Next.js 15/16', 'React 19', 'TypeScript', 'PostgreSQL / pgvector', 'BullMQ', 'Stripe / PayPal'],
    tailoredHeadline: {
      zh: '0→1 全栈 SaaS 技术合伙人 · Next.js / TypeScript / PostgreSQL / AI 应用集成',
      en: '0→1 Full-Stack SaaS Tech Lead · Next.js / TypeScript / PostgreSQL / AI App Integration',
    },
    prioritizedBlocks: {
      zh: [
        'KStyler（兼职技术合伙人）：Next.js 16 + React 19 + Drizzle ORM + BullMQ + Redis，40 天上线主应用、CRM 与漏斗页',
        'LinkCV（独立项目）：Next.js 15 + pgvector + Prisma + Chrome Extension + Electron，2–3 个月从零交付 MVP',
        '动态 AI Provider 路由 + MCP Server 自动化接口 + Stripe / PayPal Vault v3 / Airwallex 多渠道支付',
      ],
      en: [
        'KStyler (Part-time Co-founder): Next.js 16 + React 19 + Drizzle ORM + BullMQ + Redis; 40-day 0→prod launch',
        'LinkCV (Independent): Next.js 15 + pgvector + Prisma + Chrome Extension + Electron; 2–3 mo 0→MVP',
        'Dynamic AI Provider routing + MCP Server automation + Stripe / PayPal Vault v3 / Airwallex billing',
      ],
    },
    vectorSimilarity: '0.92',
  },
  {
    id: 'backend-platform',
    title: { zh: 'Senior Backend / 平台工程师', en: 'Senior Backend & Platform Engineer' },
    companyType: { zh: '全球化电商与云原生团队', en: 'Global e-commerce & platform team' },
    shortSlug: 's/jun-backend-platform',
    keywords: ['ASP.NET Core', 'Go 1.23', 'RabbitMQ', 'MongoDB Oplog', 'Elasticsearch', 'Docker / K8s'],
    tailoredHeadline: {
      zh: '资深后端与事件驱动系统工程师 · 跨境电商、分布式工作流与开发者平台',
      en: 'Senior Backend & Event-Driven Systems Engineer · E-Commerce, Workflows & Dev Platforms',
    },
    prioritizedBlocks: {
      zh: [
        'iHerb.com：责任链评论规则引擎 + MongoDB Oplog 变更捕获 + RabbitMQ → Elasticsearch 多语言检索与排序',
        'iHerb.com：全球多语言 CMS 翻译/审核/发布流水线（ASP.NET Core + RabbitMQ + Google Translation API）',
        'ClashForge（独立项目）& LeanCloud：Go 1.23 OpenWrt 控制面、.NET Standard / Unity SDK 核心架构',
      ],
      en: [
        'iHerb.com: Chain of Responsibility reviews engine + MongoDB Oplog CDC + RabbitMQ → Elasticsearch',
        'iHerb.com: Global multi-language CMS pipeline (ASP.NET Core + RabbitMQ + Google Translation API)',
        'ClashForge (Independent) & LeanCloud: Go 1.23 OpenWrt control plane & .NET Standard / Unity SDK',
      ],
    },
    vectorSimilarity: '0.91',
  },
];

const MASTER_LIBRARY_BLOCKS: { id: string; tag: string; title: Localized<string>; snippet: Localized<string> }[] = [
  {
    id: 'blk-kstyler',
    tag: 'Part-time Co-founder',
    title: { zh: 'KStyler · AI 个人形象 SaaS', en: 'KStyler · AI Personal Styling SaaS' },
    snippet: {
      zh: 'Next.js 16 / React 19 / PostgreSQL / Drizzle ORM / BullMQ / Redis / Azure Container Apps / 40 天上线',
      en: 'Next.js 16 / React 19 / PostgreSQL / Drizzle ORM / BullMQ / Redis / Azure Container Apps / 40-day launch',
    },
  },
  {
    id: 'blk-panda',
    tag: 'Contractor',
    title: { zh: 'Panda Express · Digital Temp Log', en: 'Panda Express · Digital Temp Log' },
    snippet: {
      zh: 'React 19 PWA / .NET 10 / SQL Server / Thermapen ONE Blue & ThermoPro P426 / Okta OIDC / IndexedDB',
      en: 'React 19 PWA / .NET 10 / SQL Server / Thermapen ONE Blue & ThermoPro P426 / Okta OIDC / IndexedDB',
    },
  },
  {
    id: 'blk-maersk',
    tag: 'Full-time',
    title: { zh: 'Maersk · MEC 承运商集成平台', en: 'Maersk · MEC Carrier Integration' },
    snippet: {
      zh: '.NET 8 / DDD / Temporal / Kafka / CosmosDB / AKS / FluxCD GitOps / OpenTelemetry & Grafana',
      en: '.NET 8 / DDD / Temporal / Kafka / CosmosDB / AKS / FluxCD GitOps / OpenTelemetry & Grafana',
    },
  },
  {
    id: 'blk-iherb',
    tag: 'Full-time',
    title: { zh: 'iHerb.com · 目录、CMS 与评论引擎', en: 'iHerb.com · Catalog, CMS & Reviews' },
    snippet: {
      zh: 'ASP.NET Core / Apollo GraphQL / DGraph / Redis / Kafka / RabbitMQ / MongoDB Oplog / Elasticsearch',
      en: 'ASP.NET Core / Apollo GraphQL / DGraph / Redis / Kafka / RabbitMQ / MongoDB Oplog / Elasticsearch',
    },
  },
];

interface VisitEvent {
  id: string;
  time: string;
  slug: string;
  ipHash: string;
  userAgent: string;
  source: Localized<string>;
}

const INITIAL_VISITS: VisitEvent[] = [
  {
    id: 'v-1',
    time: '14:18:04',
    slug: 'link-cv.com/s/jun-dotnet-ai',
    ipHash: 'sha256:9d4a…e21b',
    userAgent: 'Chrome 131 · macOS · Desktop',
    source: { zh: '短链访问（定向快照 #1）', en: 'Short link open (Snapshot #1)' },
  },
  {
    id: 'v-2',
    time: '14:26:41',
    slug: 'link-cv.com/s/jun-fullstack-saas',
    ipHash: 'sha256:3c8f…77a0',
    userAgent: 'Safari 18 · iOS · Mobile',
    source: { zh: '短链转发（二次打开）', en: 'Forwarded short link (re-open)' },
  },
];

const SIMULATED_VISITORS = [
  { ipHash: 'sha256:5e12…c94a', userAgent: 'Edge 131 · Windows · Desktop', source: { zh: '招聘方打开短链', en: 'Recruiter opened short link' } },
  { ipHash: 'sha256:7b09…4f3d', userAgent: 'Chrome 131 · Linux · Desktop', source: { zh: '技术面试官浏览快照', en: 'Hiring manager inspected snapshot' } },
  { ipHash: 'sha256:a2e4…18bc', userAgent: 'Safari 18 · macOS · Desktop', source: { zh: 'PDF 导出前预览', en: 'Pre-PDF export view' } },
];

export const LinkCVDemo: React.FC = () => {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();

  const [activeTab, setActiveTab] = useState<'master-snapshot' | 'analytics-pii'>('master-snapshot');
  const [selectedJdId, setSelectedJdId] = useState<JdPresetId>('dotnet-ai');
  const [generating, setGenerating] = useState(false);
  const [snapshotRev, setSnapshotRev] = useState<Record<JdPresetId, number>>({
    'dotnet-ai': 1,
    'fullstack-saas': 1,
    'backend-platform': 1,
  });

  const [visits, setVisits] = useState<VisitEvent[]>(INITIAL_VISITS);
  const [visitCursor, setVisitCursor] = useState(0);
  const [piiRedacted, setPiiRedacted] = useState(true);
  const [vectorQueryId, setVectorQueryId] = useState<JdPresetId>('dotnet-ai');

  const selectedJd = JD_PRESETS.find((j) => j.id === selectedJdId) ?? JD_PRESETS[0];
  const vectorJd = JD_PRESETS.find((j) => j.id === vectorQueryId) ?? JD_PRESETS[0];

  const handleGenerateSnapshot = () => {
    if (generating) return;
    setGenerating(true);
    window.setTimeout(() => {
      setSnapshotRev((prev) => ({
        ...prev,
        [selectedJdId]: prev[selectedJdId] + 1,
      }));
      setGenerating(false);
    }, 620);
  };

  const handleSimulateVisit = () => {
    const sample = SIMULATED_VISITORS[visitCursor % SIMULATED_VISITORS.length];
    setVisitCursor((n) => n + 1);
    const next: VisitEvent = {
      id: `v-${Date.now()}`,
      time: new Date().toTimeString().slice(0, 8),
      slug: `link-cv.com/${selectedJd.shortSlug}`,
      ipHash: sample.ipHash,
      userAgent: sample.userAgent,
      source: sample.source,
    };
    setVisits((prev) => [next, ...prev.slice(0, 4)]);
  };

  return (
    <div className="space-y-6">
      {/* Top Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#141415] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('master-snapshot')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              activeTab === 'master-snapshot'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <GitBranch
              size={16}
              weight="regular"
              className={activeTab === 'master-snapshot' ? 'text-[#5B9BD5]' : 'text-[#85858B]'}
            />
            <span>{t({ zh: '简历库 / 定向快照双层模型', en: 'Master library vs JD snapshot' })}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('analytics-pii')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              activeTab === 'analytics-pii'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <LinkSimple
              size={16}
              weight="regular"
              className={activeTab === 'analytics-pii' ? 'text-[#5B9BD5]' : 'text-[#85858B]'}
            />
            <span>{t({ zh: '短链访问分析与 B 端 PII 脱敏', en: 'Short-link analytics & B2B PII redaction' })}</span>
          </button>
        </div>

        <span className="caption-5 inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#141415] px-2.5 py-1 font-mono text-[#A1A1A6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
          <span>Next.js 15 · Prisma · pgvector · BullMQ</span>
        </span>
      </div>

      <div className="h-px bg-white/[0.08]" />

      <AnimatePresence mode="wait">
        {activeTab === 'master-snapshot' ? (
          <motion.div
            key="master-snapshot"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Immutable Master Resume Library */}
            <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-5">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div>
                    <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                      <Lock size={16} weight="regular" className="text-[#4CC38A]" />
                      <span>{t({ zh: '主简历库（不可变源数据）', en: 'Master resume library (immutable)' })}</span>
                    </div>
                    <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                      master_resume_v1 · Markdown Source of Truth
                    </div>
                  </div>
                  <span className="caption-5 rounded-md border border-[#4CC38A]/35 bg-[#141415] px-2 py-0.5 font-mono text-[#4CC38A]">
                    0 mutations
                  </span>
                </div>

                <div className="h-px bg-white/[0.08]" />

                <div className="space-y-2">
                  {MASTER_LIBRARY_BLOCKS.map((blk) => (
                    <div
                      key={blk.id}
                      className="rounded-xl border border-white/[0.08] bg-[#181818] p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="caption-3 text-[#EDEDED]">{t(blk.title)}</span>
                        <span className="caption-5 rounded bg-[#141415] px-2 py-0.5 font-mono text-[#85858B]">
                          {blk.tag}
                        </span>
                      </div>
                      <p className="caption-5 mt-1.5 font-mono text-[#A1A1A6]">
                        {t(blk.snippet)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="surface-well caption-5 flex items-center justify-between gap-2 rounded-xl p-3 font-mono text-[#A1A1A6]">
                <span className="flex items-center gap-2">
                  <ShieldCheck size={16} weight="regular" className="shrink-0 text-[#4CC38A]" />
                  <span>
                    {t({
                      zh: '主库 SHA 保持锁定，定向改写仅落入独立快照表',
                      en: 'Master SHA locked; JD tailoring writes only to isolated snapshots',
                    })}
                  </span>
                </span>
                <span className="shrink-0 text-[#85858B]">sha:7c1e9b</span>
              </div>
            </div>

            {/* Right: Targeted JD Snapshot Engine */}
            <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-7">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div>
                    <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                      <CopySimple size={16} weight="regular" className="text-[#5B9BD5]" />
                      <span>{t({ zh: '定向 JD 快照生成器', en: 'Targeted JD snapshot generator' })}</span>
                    </div>
                    <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                      BullMQ Tailor Job · Gemini / Claude · Isolated Snapshot
                    </div>
                  </div>
                  <span className="caption-5 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono tabular-nums text-[#5B9BD5]">
                    snap_{selectedJd.id}_v{snapshotRev[selectedJdId]}
                  </span>
                </div>

                <div className="h-px bg-white/[0.08]" />

                {/* Target JD Selector */}
                <div>
                  <div className="caption-4 mb-2 text-[#A1A1A6]">
                    {t({ zh: '选择目标投递 JD（切换对比关键词高亮与快照内容）', en: 'Select target JD (compare keyword highlights & isolated snapshot)' })}
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                    {JD_PRESETS.map((jd) => {
                      const active = jd.id === selectedJdId;
                      return (
                        <button
                          key={jd.id}
                          type="button"
                          onClick={() => setSelectedJdId(jd.id)}
                          className={`focus-ring cursor-pointer rounded-lg border p-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            active
                              ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                              : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14]'
                          }`}
                        >
                          <div className="caption-3 text-[#EDEDED]">{t(jd.title)}</div>
                          <div className="caption-5 mt-1 text-[#85858B]">{t(jd.companyType)}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Matched JD Keywords */}
                <div className="surface-well space-y-3 rounded-xl p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="caption-4 flex items-center gap-2 text-[#EDEDED]">
                      <Sparkle size={15} weight="regular" className="text-[#5B9BD5]" />
                      <span>{t({ zh: 'JD 命中关键词与定向重排预览', en: 'Matched JD keywords & tailored snapshot preview' })}</span>
                    </span>
                    <span className="caption-5 font-mono text-[#4CC38A]">
                      link-cv.com/{selectedJd.shortSlug}
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {selectedJd.keywords.map((kw) => (
                      <span
                        key={kw}
                        className="caption-5 rounded-md border border-[#5B9BD5]/40 bg-[#1F1F1F] px-2 py-0.5 font-mono text-[#EDEDED]"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-lg border border-white/[0.08] bg-[#181818] p-3">
                    <div className="caption-5 font-mono text-[#85858B]">
                      {t({ zh: '定向快照摘要标题', en: 'Tailored snapshot headline' })}
                    </div>
                    <div className="title-5 mt-1 text-[#EDEDED]">
                      {t(selectedJd.tailoredHeadline)}
                    </div>
                    <ul className="caption-5 mt-2.5 space-y-1.5 text-[#A1A1A6]">
                      {t(selectedJd.prioritizedBlocks).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <CheckCircle size={14} weight="regular" className="mt-0.5 shrink-0 text-[#4CC38A]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="caption-5 flex items-center gap-2 font-mono text-[#85858B]">
                  <FileText size={15} weight="regular" />
                  <span>
                    {t({
                      zh: '支持 Markdown 编辑、AI 翻译与独立 PDF 导出',
                      en: 'Supports Markdown edit, AI translation & isolated PDF export',
                    })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleGenerateSnapshot}
                  disabled={generating}
                  className="focus-ring button-sm inline-flex cursor-pointer items-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
                >
                  {generating ? (
                    <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                  ) : (
                    <Play size={16} weight="fill" />
                  )}
                  <span>
                    {generating
                      ? t({ zh: '正在派生隔离快照…', en: 'Forking snapshot…' })
                      : t({ zh: '生成新隔离快照', en: 'Generate isolated snapshot' })}
                  </span>
                </button>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="analytics-pii"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="space-y-6"
          >
            {/* 4-Stage Job Search Loop Funnel */}
            <div className="surface-well rounded-2xl p-4">
              <div className="caption-5 mb-3 font-mono text-[#85858B]">
                {t({ zh: 'LinkCV 全链路求职闭环', en: 'End-to-end job search loop' })}
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                {[
                  {
                    step: '01',
                    title: { zh: '获取职位 (JD Fetch)', en: 'JD Fetch' },
                    sub: { zh: 'Chrome Extension 抓取岗位', en: 'Chrome Extension capture' },
                  },
                  {
                    step: '02',
                    title: { zh: 'AI 优化快照 (Tailor)', en: 'AI Tailor' },
                    sub: { zh: '双层模型隔离主简历', en: 'Isolated JD snapshot' },
                  },
                  {
                    step: '03',
                    title: { zh: '短链投递 (Submit)', en: 'Short-Link Submit' },
                    sub: { zh: '唯一短链 + PDF 导出', en: 'Tracked slug + PDF' },
                  },
                  {
                    step: '04',
                    title: { zh: '访问洞察 (Insights)', en: 'Visit Insights' },
                    sub: {
                      zh: `IP 指纹哈希 + UA (${visits.length} 次记录)`,
                      en: `IP hash + UA (${visits.length} visits)`,
                    },
                  },
                ].map((stage, idx) => (
                  <div key={stage.step} className="flex items-center gap-2">
                    <div className="flex-1 rounded-xl border border-white/[0.08] bg-[#181818] p-3">
                      <div className="caption-5 font-mono tabular-nums text-[#5B9BD5]">{stage.step}</div>
                      <div className="caption-3 mt-1 text-[#EDEDED]">{t(stage.title)}</div>
                      <div className="caption-5 mt-0.5 text-[#85858B]">{t(stage.sub)}</div>
                    </div>
                    {idx < 3 && (
                      <ArrowRight size={14} weight="regular" className="hidden shrink-0 text-[#85858B] sm:block" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left: Short-Link Visit Analytics */}
              <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                        <Fingerprint size={16} weight="regular" className="text-[#5B9BD5]" />
                        <span>{t({ zh: '短链访问追踪日志', en: 'Short-link visit telemetry' })}</span>
                      </div>
                      <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                        IP Fingerprint Hash · User-Agent Parser
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleSimulateVisit}
                      className="focus-ring button-xsm inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#EDEDED] px-3 py-1.5 text-[#141415] transition-[background-color,transform] duration-300 hover:bg-white active:scale-[0.98]"
                    >
                      <Play size={14} weight="fill" />
                      <span>{t({ zh: '模拟招聘方打开短链', en: 'Simulate recruiter visit' })}</span>
                    </button>
                  </div>

                  <div className="h-px bg-white/[0.08]" />

                  <div className="space-y-2">
                    {visits.map((ev) => (
                      <div
                        key={ev.id}
                        className="rounded-xl border border-white/[0.08] bg-[#181818] p-3"
                      >
                        <div className="caption-5 flex flex-wrap items-center justify-between gap-2 font-mono">
                          <span className="text-[#EDEDED]">{ev.slug}</span>
                          <span className="tabular-nums text-[#85858B]">{ev.time}</span>
                        </div>
                        <div className="caption-5 mt-1.5 flex flex-wrap items-center justify-between gap-2 font-mono text-[#A1A1A6]">
                          <span className="text-[#5B9BD5]">{ev.ipHash}</span>
                          <span>{ev.userAgent}</span>
                        </div>
                        <div className="caption-5 mt-1 text-[#85858B]">{t(ev.source)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Right: B2B pgvector Candidate Search & PII Redaction */}
              <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                    <div>
                      <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                        <Database size={16} weight="regular" className="text-[#4CC38A]" />
                        <span>{t({ zh: 'B 端候选人语义搜索与 PII 脱敏', en: 'B2B pgvector search & PII redaction' })}</span>
                      </div>
                      <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                        PostgreSQL / pgvector · Recruiter Privacy Mode
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setPiiRedacted((v) => !v)}
                      data-testid="linkcv-pii-toggle"
                      className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ${
                        piiRedacted
                          ? 'border-[#4CC38A]/50 bg-[#272727] text-[#4CC38A]'
                          : 'border-[#D9A043]/50 bg-[#272727] text-[#D9A043]'
                      }`}
                    >
                      {piiRedacted ? <EyeSlash size={15} weight="regular" /> : <Eye size={15} weight="regular" />}
                      <span>
                        {piiRedacted
                          ? t({ zh: 'PII 脱敏：开启', en: 'PII redaction: On' })
                          : t({ zh: 'PII 脱敏：已授权显示', en: 'PII redaction: Revealed' })}
                      </span>
                    </button>
                  </div>

                  <div className="h-px bg-white/[0.08]" />

                  {/* Semantic Query Selector */}
                  <div>
                    <div className="caption-5 mb-2 flex items-center gap-1.5 font-mono text-[#85858B]">
                      <MagnifyingGlass size={14} weight="regular" />
                      <span>{t({ zh: 'pgvector 语义检索查询预设', en: 'pgvector semantic query preset' })}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {JD_PRESETS.map((q) => (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setVectorQueryId(q.id)}
                          className={`focus-ring caption-5 cursor-pointer rounded-lg border px-2.5 py-1 transition-colors duration-200 ${
                            vectorQueryId === q.id
                              ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                              : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                          }`}
                        >
                          {t(q.title)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Candidate Result Card with Interactive PII Masking */}
                  <div className="surface-well space-y-3 rounded-xl p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="title-4 text-[#EDEDED]">
                          {piiRedacted ? 'Candidate #JW-01 (Redacted)' : '吴骏 · Jun Wu'}
                        </div>
                        <div className="caption-5 mt-0.5 text-[#85858B]">
                          {t(vectorJd.tailoredHeadline)}
                        </div>
                      </div>
                      <span className="caption-4 rounded-md border border-[#4CC38A]/35 bg-[#181818] px-2 py-0.5 font-mono tabular-nums text-[#4CC38A]">
                        cos {vectorJd.vectorSimilarity}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 rounded-lg border border-white/[0.08] bg-[#181818] p-3 font-mono sm:grid-cols-3">
                      <div>
                        <div className="caption-5 text-[#85858B]">Phone</div>
                        <div className={`caption-4 mt-0.5 ${piiRedacted ? 'text-[#4CC38A]' : 'text-[#EDEDED]'}`}>
                          {piiRedacted ? '186****8929' : '18612438929'}
                        </div>
                      </div>
                      <div>
                        <div className="caption-5 text-[#85858B]">Email</div>
                        <div className={`caption-4 mt-0.5 truncate ${piiRedacted ? 'text-[#4CC38A]' : 'text-[#EDEDED]'}`}>
                          {piiRedacted ? 'w***@gmail.com' : 'wujun4code@gmail.com'}
                        </div>
                      </div>
                      <div>
                        <div className="caption-5 text-[#85858B]">WeChat</div>
                        <div className={`caption-4 mt-0.5 ${piiRedacted ? 'text-[#4CC38A]' : 'text-[#EDEDED]'}`}>
                          {piiRedacted ? 'w***_wj' : 'wing_wj'}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {vectorJd.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="caption-5 rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5 font-mono text-[#A1A1A6]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="caption-5 rounded-xl border border-white/[0.08] bg-[#181818] p-3 text-[#85858B]">
                  {t({
                    zh: '面向招聘/猎头场景，先以脱敏画像完成 pgvector 语义筛选与隐性知识库匹配，候选人授权后再解锁联系方式。',
                    en: 'Built for recruiter/headhunter workflows: run pgvector semantic matching on redacted profiles first, revealing PII only upon candidate consent.',
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
