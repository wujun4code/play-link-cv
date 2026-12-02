import type { Localized } from '../i18n/types';

export interface LabMeta {
  id: string;
  index: string;
  company: Localized<string>;
  projectName: Localized<string>;
  role: Localized<string>;
  period: Localized<string>;
  shortTag: Localized<string>;
  dockSubtitle: Localized<string>;
  summary: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
  liveUrl?: string;
  liveUrlLabel?: Localized<string>;
}

export const TAGLINE_REVEAL = {
  eyebrow: {
    zh: '工程理念',
    en: 'Engineering philosophy',
  },
  lines: {
    zh: [
      ['十五年', '企业级', '架构', '沉淀，', '把', '每一次', '复杂', '业务', '落成', '可验证的', '生产', '系统。'],
      ['不必', '只看', '履历', '文字，', '直接', '运行', '下面', '六个', '真实', '工程', '沙盒。'],
    ],
    en: [
      ['Fifteen', 'years', 'of', 'enterprise', 'architecture,', 'shaped', 'into', 'systems', 'that', 'hold', 'up', 'in', 'production.'],
      ['Rather', 'than', 'reading', 'bullet', 'points,', 'inspect', 'and', 'run', 'six', 'working', 'sandboxes', 'below.'],
    ],
  },
};

export const CANDIDATE = {
  name: { zh: '吴骏', en: 'Jun Wu' },
  fullName: { zh: '吴骏 · Jun Wu', en: 'Jun Wu · 吴骏' },
  titles: {
    zh: 'AI 与全栈交付工程师 · 资深 AI Agent 实战者 · 资深 .NET 架构师',
    en: 'AI & Full Stack Delivery Engineer · Senior AI Agent Practitioner · Senior .NET Architect',
  },
  heroHeadlineLines: {
    zh: ['十五年架构沉淀', 'AI 与全栈端到端交付'],
    en: ['15 years of systems', 'AI and full stack delivery'],
  },
  heroHeadline: {
    zh: '十五年架构沉淀，AI 与全栈端到端交付',
    en: 'Fifteen years of architecture, AI and full stack delivery',
  },
  heroSubline: {
    zh: '以十五年企业级研发与架构功底为底座，全面转向 AI 与多 Agent 协作驱动的全栈交付流程。作为 ChatGPT、Claude Code 与 Gemini 三家长期订阅与重度实战者，近一年内将 KStyler、Panda Express 食安 PWA 与 ClashForge 从架构设计交付至生产上线。下方六个真实系统均可直接在浏览器内交互验证。',
    en: 'Grounded in fifteen years of enterprise backend architecture and now operating through an AI and multi agent delivery workflow. As a daily subscriber across ChatGPT, Claude Code, and Gemini, I shipped KStyler, the Panda Express Food Safety PWA, and ClashForge from design to production over the past year. Run all six live engineering sandboxes below.',
  },
  contact: {
    email: 'wujun4code@gmail.com',
    wechat: 'wing_wj',
    github: 'https://github.com/wujun4code',
    product: 'https://mykstyler.com',
  },
  remoteBadge: {
    zh: '支持全职远程 · 5+ 年全英文跨美欧中时区协作',
    en: 'Remote ready · 5+ yrs English US, EU & CN collaboration',
  },
  aiNativeBadge: {
    zh: 'ChatGPT / Claude Code / Gemini 三家长期订阅实战',
    en: 'ChatGPT, Claude Code & Gemini power practitioner',
  },
  aiNativeSummary: {
    zh: 'AI 与全栈端到端交付：资深 AI Agent 实战者，ChatGPT / Claude Code / Gemini 三家长期订阅持有者；已全面转向 AI 与多 Agent 协作工程流，近 1 年所有生产与开源项目（KStyler、Panda Express、ClashForge 等）均以高杠杆独立或主导完成从架构到上线全流程交付。',
    en: 'AI and full stack delivery: Senior AI Agent practitioner and long term subscriber across ChatGPT, Claude Code, and Gemini; fully transitioned to multi agent collaborative engineering, delivering every production and open source system over the past year from architecture to launch.',
  },
  metrics: [
    {
      value: '15+',
      label: { zh: '年软件研发经验', en: 'Years software R&D' },
      detail: { zh: 'C#/.NET 底座与全栈 AI 落地', en: 'C#/.NET core, full stack & AI' },
    },
    {
      value: '5+ yrs',
      label: { zh: '全英文远程协作', en: 'English remote delivery' },
      detail: { zh: '跨美 / 欧 / 中时区独立交付', en: 'US, EU & CN time zones' },
    },
    {
      value: '40 days',
      label: { zh: 'AI SaaS 从零上线', en: 'AI SaaS to production' },
      detail: { zh: '主站、CRM、营销页与漏斗', en: 'Web app, CRM, site & funnel' },
    },
    {
      value: '2w/2p → 1w/1p',
      label: { zh: '承运商接入提效', en: 'Carrier onboarding' },
      detail: { zh: 'DDD 模板化与标准化脚手架', en: 'Standardized DDD templates' },
    },
  ],
  education: {
    school: {
      zh: '辽宁科技大学',
      en: 'Liaoning University of Science and Technology',
    },
    degree: {
      zh: '软件工程 · 工学学士',
      en: 'B.Eng. in Software Engineering',
    },
    period: '2008 – 2012',
  },
  languages: {
    zh: '中文（母语） · 英语（工作流利：海外技术方案讨论、英文文档撰写、跨时区远程协作）',
    en: 'Chinese (Native) · English (Working proficiency: overseas architecture discussions, technical writing, cross timezone remote collaboration)',
  },
  skillGroups: [
    {
      title: { zh: '后端与架构', en: 'Backend & architecture' },
      items: ['C#', 'ASP.NET Core', 'Go', 'REST API', 'GraphQL', 'DDD', 'Microservices', 'Temporal'],
    },
    {
      title: { zh: '全栈与 AI 工程', en: 'Full stack & AI engineering' },
      items: [
        'TypeScript',
        'React',
        'Next.js',
        'PWA',
        'LLM API Integration',
        'AI Agent Workflows',
        'ChatGPT / Claude Code / Gemini',
        'MCP',
      ],
    },
    {
      title: { zh: '数据与云基础设施', en: 'Data & cloud infrastructure' },
      items: [
        'PostgreSQL',
        'SQL Server',
        'MongoDB',
        'Redis',
        'Kafka',
        'RabbitMQ',
        'Elasticsearch',
        'Azure',
        'AKS',
        'Docker',
        'Kubernetes',
        'GitHub Actions',
        'Azure DevOps',
      ],
    },
  ],
};

export const LABS: LabMeta[] = [
  {
    id: 'lab-kstyler',
    index: '01',
    company: { zh: 'KStyler', en: 'KStyler' },
    projectName: { zh: 'AI 个人形象管理 SaaS', en: 'AI Personal Styling SaaS' },
    role: { zh: '技术联合创始人（唯一技术负责人）', en: 'Tech Co-founder (Sole Tech Lead)' },
    period: { zh: '2026.06 – 至今', en: '2026.06 – Present' },
    shortTag: { zh: 'Web App + CRM/CMS', en: 'Web App + CRM/CMS' },
    dockSubtitle: { zh: 'SWN 体型、12 季色彩、妆容蓝图与 7 槽位 AI 路由中台', en: 'SWN scan, 12 season color, MakeUp Blueprint & 7 slot AI CMS' },
    summary: {
      zh: '作为唯一技术负责人，从零构建并持续演进 KStyler 全套平台：移动端优先 Web App（SWN 骨骼体型扫描、12 季色彩分析、Outfit Check 穿搭打分、智能衣橱胶囊与 OTO-2 MakeUp Blueprint 妆容蓝图）以及自研 CRM/CMS 增长中台（7 槽位动态 AI Provider 路由与用户级覆写、App Feature 灰度开关、可视化漏斗与多币种定价、Stripe/PayPal Vault、BullMQ 邮件自动化、RBAC/2FA 及 MCP Server）。',
      en: 'Sole tech lead architecting and evolving the KStyler platform from scratch to production: a mobile first Web App (SWN body scan, 12 season color analysis, 4D Outfit Check, smart wardrobe capsules, and OTO-2 MakeUp Blueprint) paired with an in house CRM/CMS (7 slot dynamic AI provider routing with per user overrides, remote feature rollouts, visual funnel builder with geo pricing, Stripe/PayPal Vault, BullMQ email automations, RBAC/2FA, and MCP Server).',
    },
    highlights: {
      zh: [
        'Web App 五大核心模块：SWN 骨骼体型分类、12 季色彩分析、Outfit Check 四维打分、智能衣橱胶囊与 8 视角 MakeUp Blueprint',
        '自研 CRM/CMS 控制面：7 类 AI 任务槽位（chat/image/outfit-detect/color-analysis 等）支持加密密钥管理、45s 缓存与用户级路由覆写',
        '全链路商业化与增长底座：可视化漏斗编排、多币种定价、远程 Feature Rollout 灰度、Stripe/PayPal Vault、BullMQ 队列与 MCP Agent 工具',
      ],
      en: [
        'Mobile first Web App: SWN bone structure scan, 12 season color model, 4D Outfit Check, capsule wardrobe & 8 shot MakeUp Blueprint',
        'Custom CRM/CMS control plane: 7 task specific AI provider slots with AES-256-GCM keys, 45s Redis cache & per user overrides',
        'Growth & billing engine: visual funnel builder, localized pricing, remote rollout flags, Stripe/PayPal Vault, BullMQ & MCP Server',
      ],
    },
    stack: ['Next.js 16', 'React 19', 'Drizzle ORM', 'PostgreSQL', 'Redis / BullMQ', 'Cloudflare R2', 'Stripe / PayPal Vault', 'MCP Server'],
    liveUrl: 'https://mykstyler.com',
  },
  {
    id: 'lab-panda',
    index: '02',
    company: { zh: 'Panda Express', en: 'Panda Express' },
    projectName: { zh: 'Digital Temp Log 门店食安测温平台', en: 'Digital Temp Log Food Safety Platform' },
    role: { zh: '全栈外包顾问', en: 'Full Stack Contractor' },
    period: { zh: '2026.07 – 至今', en: '2026.07 – Present' },
    shortTag: { zh: 'BLE 探针 · 离线 PWA', en: 'BLE Probes · Offline PWA' },
    dockSubtitle: { zh: '双蓝牙探针采样隔离与 IndexedDB 离线队列同步', en: 'Dual BLE probe isolation & IndexedDB offline sync' },
    summary: {
      zh: '将早期原型演进为企业级食品安全平台（v1.3.0，2026 年 11 月交付），涵盖门店 PWA、总部运维看板与 .NET 10 API。兼容 2 类 BLE 蓝牙测温探针（断连自动重连与采样隔离），基于 IndexedDB 与 Workbox 实现弱网或断网草稿持久化与恢复，提供组织与门店 RBAC、审计追踪、多语言、异常下钻与报表导出。',
      en: 'Evolved an early prototype into an enterprise food safety platform (v1.3.0, Nov 2026) spanning Store PWA, HQ Ops Dashboard, and .NET 10 API. Integrated 2 BLE temperature probe models with disconnect reconnect and sampling isolation, IndexedDB and Workbox offline draft recovery, org/store RBAC, audit trails, i18n, anomaly inspection, and CSV report exports.',
    },
    highlights: {
      zh: [
        '双 BLE 蓝牙探针适配，采样中途断连自动隔离脏数据并触发平滑重连',
        'IndexedDB 与 Workbox 离线优先架构，门店断网正常记录并在恢复后自动队列同步',
        '总部食安大盘支持门店筛选、异常测温审计下钻及真实 CSV 报表导出',
      ],
      en: [
        'Dual BLE probe integration with sampling isolation on mid read drop & automatic reconnect',
        'True IndexedDB & Workbox offline first queue preserving drafts during store network outages',
        'HQ compliance dashboard with store filtering, anomaly audit inspection & live CSV export',
      ],
    },
    stack: ['React', 'PWA', '.NET 10', 'SQL Server', 'Okta', 'Azure', 'BLE', 'IndexedDB', 'Workbox'],
  },
  {
    id: 'lab-clashforge',
    index: '03',
    company: { zh: 'ClashForge', en: 'ClashForge' },
    projectName: {
      zh: 'OpenWrt mihomo 路由器控制面 & Android 客户端',
      en: 'OpenWrt mihomo Control Plane & Android VPN Client',
    },
    role: { zh: '开源项目作者（独立架构与全栈开发）', en: 'Open Source Author (Solo Architect & Builder)' },
    period: { zh: '2026.04 – 至今', en: '2026.04 – Present' },
    shortTag: { zh: 'Go · OpenWrt · Flutter', en: 'Go · OpenWrt · Flutter' },
    dockSubtitle: { zh: '按设备分流控制面与 netdiag 远程诊断', en: 'Per device routing & netdiag CLI' },
    summary: {
      zh: '自研开源的 OpenWrt mihomo 控制面与独立 Android VPN 客户端（已迭代至 v0.1.0-beta.65）。基于 Go 1.23 构建守护进程与透明代理、DNS、GeoIP、节点编排引擎，配套 React 19 Web UI（:7777）、Flutter Android 客户端及 clashforgectl 远程运维 CLI，支持 Cloudflare Workers、VPS+CF、订阅三路径一键 QuickStart 部署与 netdiag 网络诊断。',
      en: 'Open source OpenWrt management layer for mihomo plus a standalone Flutter Android VPN client (iterated through v0.1.0-beta.65). Engineered a Go 1.23 control daemon (netfilter/TPROXY, DNS, GeoIP2, QuickStart, diagnostics, self update), React 19 Web UI (:7777), Flutter mobile client, and clashforgectl CLI supporting 3 path egress deployment and end to end netdiag.',
    },
    highlights: {
      zh: [
        'Go 1.23 控制面统一治理订阅、出站节点、按设备分流、nftables 透明代理与 DNS 策略',
        'QuickStart 向导支持 CF Workers、VPS+Cloudflare、订阅链接三路径端到端自动化部署',
        '配套 React 19 管理台、Flutter Android VPN 客户端与 clashforgectl 远端升级及 netdiag 诊断',
      ],
      en: [
        'Go 1.23 daemon unifying subscriptions, egress nodes, per device routing, nftables TPROXY & DNS',
        'QuickStart wizard automating deployment across CF Workers, VPS+CF & subscription URLs',
        'Ships React 19 Web UI (:7777), Flutter Android VPN client & clashforgectl remote upgrade/netdiag',
      ],
    },
    stack: ['Go 1.23', 'OpenWrt', 'mihomo', 'nftables / DNS', 'React 19', 'TypeScript', 'Flutter / Dart'],
    liveUrl: 'https://github.com/wujun4code/clashforge',
    liveUrlLabel: { zh: '查看开源仓库 clashforge', en: 'View repo clashforge' },
  },
  {
    id: 'lab-maersk',
    index: '04',
    company: { zh: 'Maersk 马士基', en: 'Maersk' },
    projectName: { zh: 'MEC 全球承运商集成平台', en: 'MEC Carrier Integration Platform' },
    role: { zh: '软件工程师', en: 'Software Engineer' },
    period: { zh: '2024.05 – 2025.07', en: '2024.05 – 2025.07' },
    shortTag: { zh: 'Temporal · DDD · Kafka', en: 'Temporal · DDD · Kafka' },
    dockSubtitle: { zh: '长流程重试补偿与 DDD 接入脚手架', en: 'Workflow retries & DDD scaffolding' },
    summary: {
      zh: '负责全球承运商集成平台（涵盖运单 API、Webhook 回调、状态轮询与事件推送四大类微服务）。主导标准化接入框架与 DDD 模板仓库建设，将新承运商接入周期从约 2 周/2 人压缩至约 1 周/1 人；引入 Temporal 管理长周期轮询、指数退避重试与补偿，并建立统一 GitHub Actions 与分级 Teams 告警体系。',
      en: 'Built core services for the global carrier integration platform across 4 microservice categories (Waybill API, Webhook, Status Polling, Event Push). Created a standardized onboarding framework and DDD template repo cutting carrier onboarding from ~2w/2 devs to ~1w/1 dev; orchestrated long running polling, backoff retries, and compensation via Temporal with unified GitHub Actions and tiered Teams alerts.',
    },
    highlights: {
      zh: [
        '标准化 DDD 接入框架与模板仓，承运商交付成本从约 2 周/2 人降至约 1 周/1 人',
        'Temporal 编排长周期状态轮询、指数退避重试及最终补偿动作',
        '统一 GitHub Actions CI/CD 流水线与分级 Teams 告警通知机制',
      ],
      en: [
        'Standardized DDD framework & template repo reduced onboarding from ~2w/2 devs to ~1w/1 dev',
        'Temporal workflows handling long running polling, exponential backoff retries & compensation',
        'Unified GitHub Actions pipelines paired with tiered P2/P1 Teams alerting',
      ],
    },
    stack: ['.NET 8', 'DDD', 'Temporal', 'Kafka', 'AKS', 'GitHub Actions'],
  },
  {
    id: 'lab-iherb',
    index: '05',
    company: { zh: 'iHerb', en: 'iHerb' },
    projectName: { zh: '全球电商商品目录与 UGC 评价引擎', en: 'Global Ecommerce Catalog & UGC Engine' },
    role: { zh: '高级后端工程师', en: 'Senior Backend Engineer' },
    period: { zh: '2019.01 – 2024.01', en: '2019.01 – 2024.01' },
    shortTag: { zh: 'GraphQL · ES · 责任链', en: 'GraphQL · ES · Pipeline' },
    dockSubtitle: { zh: '风控责任链、ES 实时检索与异步激励', en: 'Review chain, ES search & rewards' },
    summary: {
      zh: '负责全球商品目录、PDP 详情页、列表与搜索聚合服务（Apollo GraphQL + Redis + Kafka）。设计全球评价与奖励引擎，采用责任链模式编排购买核验、频控限流与合规检查；构建 MongoDB 到 Elasticsearch 实时同步与动态排序，并通过 RabbitMQ 异步解耦评价提交与奖励发放。',
      en: 'Engineered Catalog, PDP, Listing, and Search aggregation via Apollo GraphQL, Redis, and Kafka. Architected the global review and rewards engine using Chain of Responsibility (purchase verification, rate limiting, compliance checks), MongoDB to Elasticsearch sync with dynamic ranking, and RabbitMQ async reward decoupling.',
    },
    highlights: {
      zh: [
        '责任链模式解耦评价风控：购买核验 → 频控拦截 → 合规内容审计',
        'MongoDB → Elasticsearch 实时同步检索，支持关键词高亮与多维度动态排序',
        'RabbitMQ 异步解耦评论提交与 $1.00 激励发放；Apollo GraphQL 与 Redis 显著降低 P95 延迟',
      ],
      en: [
        'Chain of Responsibility pipeline: Purchase Verification → Frequency Guard → Compliance Check',
        'MongoDB → Elasticsearch sync powering instant search, keyword highlights & dynamic ranking',
        'RabbitMQ decoupled reward worker + Apollo GraphQL Redis cache lowering P95 from 142ms to 11ms',
      ],
    },
    stack: ['ASP.NET Core', 'Apollo GraphQL', 'Redis', 'Kafka', 'MongoDB', 'Elasticsearch', 'RabbitMQ'],
  },
  {
    id: 'lab-leancloud',
    index: '06',
    company: { zh: 'LeanCloud', en: 'LeanCloud' },
    projectName: { zh: 'C# SDK 核心架构与开发者布道', en: 'C# SDK Core & DevRel' },
    role: { zh: 'C# SDK 负责人', en: 'C# SDK Lead & DevRel' },
    period: { zh: '2014.05 – 2018.12', en: '2014.05 – 2018.12' },
    shortTag: { zh: 'Unity · IL2CPP · WebSocket', en: 'Unity · IL2CPP · WebSocket' },
    dockSubtitle: { zh: 'Unity 主线程调度器与实时通信 SDK', en: 'Main thread marshal & WebSocket SDK' },
    summary: {
      zh: '从零设计并长期维护面向 Unity 与 Windows 开发者的 C# SDK（覆盖数据存储、用户认证、文件上传、消息推送与 WebSocket 实时通信）。攻克 Unity 主线程回调调度与 IL2CPP AOT 编译兼容性难题，并撰写全套 API 文档、开发指南与示例工程。',
      en: 'Designed and maintained the C# SDK from scratch for Unity and Windows developers (Storage, Auth, File Upload, Push, Real Time WebSocket Messaging). Solved Unity main thread callback marshaling and IL2CPP AOT compatibility, and authored comprehensive API docs, guides, and sample projects.',
    },
    highlights: {
      zh: [
        '从 0 到 1 打造 .NET Standard / Unity C# SDK，覆盖存储、认证、上传、推送与 IM',
        '攻克 TAP 异步与 WebSocket 回调切回 Unity 主线程的崩溃难题，保障 60 FPS 稳定帧率',
        '深度兼容 Mono 与 IL2CPP AOT 裁剪，沉淀完整开发者文档与社区示例',
      ],
      en: [
        'Architected the C# SDK from scratch across Storage, Auth, File Upload, Push & WebSocket IM',
        'Solved Unity main thread callback marshaling for async TAP & WebSocket events without frame drops',
        'Ensured Mono & IL2CPP AOT compatibility alongside full API documentation & developer guides',
      ],
    },
    stack: ['C#', '.NET Standard', 'TAP', 'WebSocket', 'Unity', 'Mono', 'IL2CPP'],
  },
];

export const EARLY_CAREER = [
  {
    id: 'wicresoft',
    company: { zh: '微创软件 Wicresoft', en: 'Wicresoft' },
    project: { zh: 'Cloudbox 混合云 VDI 平台', en: 'Cloudbox Hybrid Cloud VDI' },
    period: '2013.10 – 2014.04',
    role: { zh: '软件工程师', en: 'Software Engineer' },
    summary: {
      zh: '参与混合云虚拟桌面（VDI）资源编排与运维自动化，基于 PowerShell 脚本实现虚拟机批量供给、Azure 策略下发与闲置实例回收。',
      en: 'Built hybrid cloud VDI provisioning and automation workflows using PowerShell for VM deployment, Azure policy enforcement, and idle instance reclamation.',
    },
    stack: ['C#', 'PowerShell', 'Azure', 'Hyper-V / VDI'],
  },
  {
    id: 'symbio',
    company: { zh: '信必优 Symbio', en: 'Symbio' },
    project: {
      zh: 'Evernote Windows Phone 客户端与 iOS 迁移',
      en: 'Evernote Windows Phone & iOS to WP Migrations',
    },
    period: '2011.07 – 2013.07',
    role: { zh: '移动应用工程师', en: 'Mobile Application Engineer' },
    summary: {
      zh: '参与 Evernote Windows Phone 客户端开发与多款 iOS 应用向 Windows Phone 平台迁移，实现离线笔记编辑、本地缓存同步与 Metro 动态磁贴体验。',
      en: 'Developed Evernote for Windows Phone and led iOS to WP app migrations featuring offline note editing, background cloud sync, and Metro Live Tiles.',
    },
    stack: ['C#', 'Windows Phone', 'Silverlight / XAML', 'SQLite', 'Metro UI'],
  },
];
