import type { Localized } from '../i18n/types';

export interface LabMeta {
  id: string;
  index: string;
  company: Localized<string>;
  projectName: Localized<string>;
  role: Localized<string>;
  engagement: Localized<string>;
  period: Localized<string>;
  shortTag: Localized<string>;
  dockSubtitle: Localized<string>;
  summary: Localized<string>;
  highlights: Localized<string[]>;
  stack: string[];
  liveUrl?: string;
  liveUrlLabel?: Localized<string>;
  secondaryUrl?: string;
  secondaryUrlLabel?: Localized<string>;
}

export interface IndependentWork {
  id: string;
  name: Localized<string>;
  url?: string;
  urlDisplay?: string;
  tag: Localized<string>;
  summary: Localized<string>;
  stack: string[];
}

export const TAGLINE_REVEAL = {
  eyebrow: {
    zh: '工程理念',
    en: 'Engineering philosophy',
  },
  lines: {
    zh: [
      ['十五年', '企业级', '架构', '沉淀，', '把', '每一次', '复杂', '业务', '落成', '可验证的', '生产', '系统。'],
      ['不必', '只看', '履历', '文字，', '直接', '运行', '下面', '七个', '真实', '工程', '沙盒。'],
    ],
    en: [
      ['Fifteen', 'years', 'of', 'enterprise', 'architecture,', 'shaped', 'into', 'systems', 'that', 'hold', 'up', 'in', 'production.'],
      ['Rather', 'than', 'reading', 'bullet', 'points,', 'inspect', 'and', 'run', 'seven', 'working', 'sandboxes', 'below.'],
    ],
  },
};

export const CANDIDATE = {
  name: { zh: '吴骏', en: 'Jun Wu' },
  fullName: { zh: '吴骏 · Jun Wu', en: 'Jun Wu · 吴骏' },
  titles: {
    zh: '资深全栈工程师 · AI Coding 工程落地 · 资深 .NET 架构师',
    en: 'Senior Full-Stack Engineer · AI Coding Practitioner · Senior .NET Architect',
  },
  heroHeadlineLines: {
    zh: ['十五年架构沉淀', 'AI 与全栈端到端交付'],
    en: ['15 years of systems', 'AI and full-stack delivery'],
  },
  heroHeadline: {
    zh: '十五年架构沉淀，AI 与全栈端到端交付',
    en: 'Fifteen years of architecture, AI and full-stack delivery',
  },
  heroSubline: {
    zh: '十五年软件研发与企业级后端架构功底，五年以上全英文跨中美欧时区远程协作。日常深度使用 Claude Code 与 Codex 覆盖开发、发布、运维与监控全流程，由本人负责需求判断、架构取舍与生产交付。下方七个真实项目沙盒均可在浏览器内直接交互验证。',
    en: 'Fifteen years of enterprise backend architecture and five plus years of full-English remote delivery across US, EU, and CN time zones. Using Claude Code and Codex across development, release, ops, and monitoring with human architectural judgment and production accountability. Run all seven interactive sandboxes below.',
  },
  contact: {
    email: 'wujun4code@gmail.com',
    wechat: 'wing_wj',
    github: 'https://github.com/wujun4code',
    docs: 'https://docs.kuberguide.org',
    product: 'https://mykstyler.com',
  },
  remoteBadge: {
    zh: '远程优先 · 5+ 年全英文跨中美欧时区协作',
    en: 'Remote-first · 5+ yrs English US, EU & CN collaboration',
  },
  aiNativeBadge: {
    zh: 'Claude Code / Codex 覆盖研发、发布、运维与监控全流程',
    en: 'Claude Code & Codex across dev, release, ops & monitoring',
  },
  aiNativeSummary: {
    zh: 'AI Coding 与工程交付边界：全程深度使用 Claude Code 与 Codex 覆盖开发、发布、运维与监控，由本人做需求判断、架构取舍与生产交付负责（非自建大模型推理引擎）。合作性质清晰区隔：兼职技术合伙（KStyler）、合同项目（Panda Express）、自由职业/独立项目（LinkCV、ClashForge 等）及企业全职（Maersk、iHerb、LeanCloud、Wicresoft、Symbio）。',
    en: 'AI Coding & engagement boundaries: Deep daily use of Claude Code and Codex across development, release, ops, and monitoring with human architectural judgment and production ownership (not claiming custom LLM inference engines). Clear engagement separation across part-time co-founder (KStyler), contractor (Panda Express), independent projects (LinkCV, ClashForge), and full-time enterprise roles (Maersk, iHerb, LeanCloud, Wicresoft, Symbio).',
  },
  metrics: [
    {
      value: '15 yrs',
      label: { zh: '软件研发经验', en: 'Software R&D' },
      detail: { zh: 'C#/.NET 底座与全栈 AI 交付', en: 'C#/.NET core & full-stack AI' },
    },
    {
      value: '5+ yrs',
      label: { zh: '全英文远程协作', en: 'English remote work' },
      detail: { zh: '跨中 / 美 / 欧时区独立交付', en: 'US, EU & CN time zones' },
    },
    {
      value: '40 days',
      label: { zh: 'KStyler 0→上线', en: 'KStyler 0 to launch' },
      detail: { zh: '主应用、CRM、官网与漏斗', en: 'App, CRM, site & Quiz funnel' },
    },
    {
      value: '~2w → ~1w',
      label: { zh: '承运商接入提效', en: 'Carrier onboarding' },
      detail: { zh: 'Maersk ~2周/2人 → ~1周/1人', en: 'Maersk ~2w/2p → ~1w/1p' },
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
    zh: '中文（母语） · 英语（工作流利：5+ 年纯英文远程协作、架构评审与英文技术文档）',
    en: 'Chinese (Native) · English (Working proficiency: 5+ yrs full-English remote engineering, architecture reviews & docs)',
  },
  skillGroups: [
    {
      title: { zh: 'AI / Agent 开发', en: 'AI & Agent engineering' },
      items: [
        'Claude Code',
        'Codex',
        'LLM API Integration',
        'Prompt Engineering',
        'MCP Server',
        'Dynamic AI Provider Routing',
      ],
    },
    {
      title: { zh: '后端与架构', en: 'Backend & architecture' },
      items: ['C#', 'ASP.NET Core / .NET 8–10', 'Go', 'Node.js', 'Python', 'REST API', 'GraphQL', 'DDD', 'Microservices', 'Temporal'],
    },
    {
      title: { zh: '前端与全栈', en: 'Frontend & full-stack' },
      items: ['TypeScript', 'Next.js', 'React', 'Vite', 'Tailwind CSS', 'PWA', 'Chrome Extension', 'Electron', 'Flutter / Android / iOS'],
    },
    {
      title: { zh: '云原生与数据基础设施', en: 'Cloud-native & data infrastructure' },
      items: [
        'PostgreSQL / pgvector',
        'SQL Server',
        'Redis',
        'Kafka',
        'RabbitMQ',
        'Elasticsearch',
        'MongoDB',
        'Azure / AKS',
        'Docker / Kubernetes',
        'GitHub Actions',
        'FluxCD',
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
    role: { zh: '兼职技术合伙人（唯一技术负责人）', en: 'Tech Co-founder (Part-time, Sole Tech Lead)' },
    engagement: { zh: '兼职技术合伙', en: 'Part-time Co-founder' },
    period: { zh: '2026.06 – 至今', en: '2026.06 – Present' },
    shortTag: { zh: 'Next.js 16 · CRM · MCP', en: 'Next.js 16 · CRM · MCP' },
    dockSubtitle: { zh: 'AI 形象诊断、4 角色 RBAC/2FA CRM、动态 AI Provider 与 PayPal Vault v3', en: 'AI styling app, 4-role RBAC/2FA CRM, dynamic AI router & PayPal Vault v3' },
    summary: {
      zh: '作为兼职技术合伙人与唯一技术负责人，40 天从零上线面向全球女性用户的 AI 个人形象管理 SaaS（主应用、独立 CRM、营销官网与 Quiz 漏斗页）。基于 Next.js 16、React 19、PostgreSQL、Drizzle ORM、BullMQ、Redis 与 Azure Container Apps，构建动态 AI Provider 热切换架构、Stripe / PayPal Vault v3 / Airwallex 收单、四角色 RBAC + 邀请制 + TOTP 2FA + 全操作审计、可视化 Funnel Builder、邮件自动化、MCP Server 自动化接口及 AI Agent + Telegram 协作工作流。',
      en: 'Part-time Tech Co-founder and sole tech lead who shipped an AI personal styling SaaS for global users from scratch to production in 40 days (Main App, standalone CRM, marketing site, and Quiz funnel). Built with Next.js 16, React 19, TypeScript, PostgreSQL, Drizzle ORM, BullMQ, Redis, and Azure Container Apps—featuring hot-swappable dynamic AI Provider routing, Stripe / PayPal Vault v3 / Airwallex payments, 4-role RBAC + Invite-only + TOTP 2FA + full audit logging, visual Funnel Builder, email automation, MCP Server automation interface, and AI Agent + Telegram workflows.',
    },
    highlights: {
      zh: [
        '40 天从零上线主应用、CRM、官网与 Quiz 漏斗：覆盖 AI 体态扫描、12 季色彩分析、穿搭评分、虚拟试衣、胶囊衣橱与美妆蓝图',
        '独立 CRM 与动态 AI 路由：四角色 RBAC、邀请制、TOTP 2FA 与全操作审计；后台动态热切换 AI Provider / 模型无需重发',
        '支付与自动化底座：Stripe、PayPal Vault v3 与 Airwallex 支付，可视化 Funnel Builder、BullMQ 邮件自动化、MCP Server 与 AI Agent + Telegram 工作流',
      ],
      en: [
        '0→production in 40 days (Main App, CRM, Marketing site & Quiz funnel): AI body scan, 12-season color analysis, outfit scoring, virtual try-on, capsule wardrobe & MakeUp Blueprint',
        'Standalone CRM & dynamic AI router: 4-role RBAC, Invite-only access, TOTP 2FA & full audit log; hot-switch AI providers/models without redeploying',
        'Payments & automation: Stripe, PayPal Vault v3 & Airwallex billing, visual Funnel Builder, BullMQ email automation, MCP Server interface & AI Agent + Telegram workflows',
      ],
    },
    stack: ['Next.js 16', 'React 19', 'TypeScript', 'PostgreSQL', 'Drizzle ORM', 'BullMQ', 'Redis', 'Azure Container Apps'],
    liveUrl: 'https://mykstyler.com',
    liveUrlLabel: { zh: '访问线上产品 mykstyler.com', en: 'Visit live app mykstyler.com' },
  },
  {
    id: 'lab-panda',
    index: '02',
    company: { zh: 'Panda Express', en: 'Panda Express' },
    projectName: { zh: 'Digital Temp Log 门店食安测温平台', en: 'Digital Temp Log Food Safety Platform' },
    role: { zh: '全栈工程师（合同项目）', en: 'Full-Stack Engineer (Contractor)' },
    engagement: { zh: '合同项目', en: 'Contractor' },
    period: { zh: '2026.07 – 至今', en: '2026.07 – Present' },
    shortTag: { zh: 'BLE 探针 · 离线 PWA', en: 'BLE Probes · Offline PWA' },
    dockSubtitle: { zh: 'Thermapen ONE Blue / ThermoPro P426、总部模板+门店覆盖与三语 PWA', en: 'Thermapen ONE Blue / ThermoPro P426, HQ template+override & EN/ES/繁中 PWA' },
    summary: {
      zh: '作为合同项目全栈工程师，推进美国 Panda Express 食品安全测温应用从 iOS / Chrome OS 原型演进为企业级生产平台（v1.3.0 于 2026 年 11 月生产发布），涵盖门店 PWA、运营 Dashboard 与 .NET 10 后端 API。通过 Web Bluetooth / GATT 适配 Thermapen ONE Blue 与 ThermoPro P426 两类探针，落地“总部模板 + 门店覆盖”配置模型、EN / ES / 繁中三语数据驱动界面、Okta OIDC 组织与门店范围授权、IndexedDB + Workbox 离线恢复及 Azure DevOps 部署槽位 + manual swap 交付。',
      en: 'Full-Stack Contractor evolving Panda Express food-safety temperature logging from an early iOS / Chrome OS prototype into an enterprise production platform (v1.3.0 released Nov 2026) spanning Store PWA, HQ Ops Dashboard, and .NET 10 API. Integrated Thermapen ONE Blue and ThermoPro P426 via Web Bluetooth / GATT with disconnect isolation, HQ template + store override configuration, EN / ES / Traditional Chinese data-driven UI, Okta OIDC org/store scoping, IndexedDB + Workbox offline recovery, and Azure DevOps deployment slots with manual swap.',
    },
    highlights: {
      zh: [
        'Web Bluetooth / GATT 适配 Thermapen ONE Blue 与 ThermoPro P426 两类探针，支持设备切换、断连重连与旧采样隔离',
        '“总部模板 + 门店覆盖”配置模型 + EN / ES / 繁中三语数据驱动界面，结合 Okta OIDC 组织/门店范围授权与审计日志',
        'IndexedDB + Workbox 弱网草稿恢复、总部运营看板门店下钻与 CSV 导出，Azure DevOps 部署槽位 + manual swap 发布',
      ],
      en: [
        'Web Bluetooth / GATT integration for Thermapen ONE Blue and ThermoPro P426 probes with switching, reconnect & stale-sample isolation',
        'HQ template + store override config model with EN / ES / Traditional Chinese data-driven UI, Okta OIDC org/store RBAC & audit trails',
        'IndexedDB + Workbox offline draft recovery, HQ store drill-down & CSV export, delivered via Azure DevOps deployment slots + manual swap',
      ],
    },
    stack: ['React 19', 'PWA', '.NET 10', 'EF Core', 'SQL Server', 'Okta OIDC', 'Azure Container Apps', 'Azure DevOps', 'Web Bluetooth'],
  },
  {
    id: 'lab-linkcv',
    index: '03',
    company: { zh: 'LinkCV', en: 'LinkCV' },
    projectName: { zh: 'AI 驱动的智能简历与求职管理平台', en: 'AI Resume & Job Application Platform' },
    role: { zh: '独立开发者（自由职业）', en: 'Independent Developer (Freelance)' },
    engagement: { zh: '自由职业 / 独立产品', en: 'Freelance / Independent' },
    period: { zh: '2025.07 – 至今', en: '2025.07 – Present' },
    shortTag: { zh: 'pgvector · 定向快照 · PII 脱敏', en: 'pgvector · Snapshots · PII' },
    dockSubtitle: { zh: '简历库 / 定向快照双层模型、短链访客分析与 B 端语义检索脱敏', en: 'Master library / JD snapshot isolation, short-link analytics & B2B PII redaction' },
    summary: {
      zh: '作为独立开发者在 2–3 个月内从零完成 MVP 上线与多轮迭代的 AI 求职 SaaS（Next.js 15、TypeScript、PostgreSQL / pgvector、Prisma、BullMQ、Docker、Chrome Extension、Electron、Gemini / Claude）。核心设计“简历库 / 定向快照”双层数据模型按 JD 生成独立版本防止污染主简历，打通短链分享、IP 指纹哈希与 User-Agent 访问分析闭环，并扩展 B 端候选人语义搜索、JD 关键词分析、PII 脱敏与行业隐性知识库。',
      en: 'Independent developer building an AI resume and job-search SaaS from scratch to MVP and iterations in 2–3 months (Next.js 15, TypeScript, PostgreSQL / pgvector, Prisma, BullMQ, Docker, Chrome Extension, Electron, Gemini / Claude). Features an immutable Master Library / Targeted JD Snapshot dual-layer model preventing master-resume drift, short-link visit analytics (IP fingerprint hash & User-Agent), plus B2B pgvector candidate semantic search, JD keyword analysis, and PII redaction.',
    },
    highlights: {
      zh: [
        '2–3 个月从零到 MVP 上线与迭代：覆盖 Markdown 编辑、AI 优化/翻译、PDF 导出、短链分享及 Web / Chrome 扩展 / Electron 投递追踪',
        '“简历库 / 定向快照”双层数据模型：按目标 JD 生成独立定向快照，确保主简历库不可变、零污染',
        '短链访问分析闭环（IP 指纹哈希 + User-Agent）与 B 端能力：pgvector 候选人语义搜索、JD 关键词分析与 PII 脱敏',
      ],
      en: [
        '0→MVP and iterations in 2–3 months: Markdown editing, AI tailoring/translation, PDF export, short-link sharing & Web / Chrome Extension / Electron tracking',
        'Master Library / Targeted JD Snapshot dual-layer model isolating per-JD tailored snapshots without mutating the master resume',
        'Short-link visit funnel (IP fingerprint hash & User-Agent) plus B2B pgvector semantic candidate search, JD analysis & PII redaction',
      ],
    },
    stack: ['Next.js 15', 'TypeScript', 'PostgreSQL / pgvector', 'Prisma', 'BullMQ', 'Docker', 'Chrome Extension', 'Electron', 'Gemini / Claude'],
  },
  {
    id: 'lab-clashforge',
    index: '04',
    company: { zh: 'ClashForge', en: 'ClashForge' },
    projectName: {
      zh: 'OpenWrt 路由器控制面 & Android / iOS VPN 客户端',
      en: 'OpenWrt Control Plane & Android / iOS VPN Client',
    },
    role: { zh: '独立项目作者（自由职业，非全职 Flutter 雇佣）', en: 'Independent Project Author (Not Full-time Flutter Employment)' },
    engagement: { zh: '独立开源项目', en: 'Independent Project' },
    period: { zh: '2025.07 – 至今', en: '2025.07 – Present' },
    shortTag: { zh: 'Go · OpenWrt · Android / iOS', en: 'Go · OpenWrt · Android / iOS' },
    dockSubtitle: { zh: 'mihomo 控制面、Android VpnService 与 iOS PacketTunnel + gomobile', en: 'mihomo daemon, Android VpnService & iOS PacketTunnel + gomobile' },
    summary: {
      zh: '独立开源项目（非全职雇佣经历）：面向 OpenWrt 路由器的 Go 1.23 mihomo Web 控制面、远程管理脚本及 Flutter 跨平台移动 VPN 客户端。支持 CF Workers / VPS+CF / 订阅三路径 QuickStart 部署与 Router Edition 安装升级（IPK/APK、连通性测试、DNS 泄漏检测）；移动端通过 gomobile 原生桥接集成 Android VpnService 与 iOS PacketTunnel Network Extension，并配套 OpenWrt VM / Android E2E / iOS CI（MihomoBridge Go、unsigned build、PacketTunnel.appex）验证与中英文文档站。',
      en: 'Independent open-source project (not full-time Flutter employment): a Go 1.23 OpenWrt mihomo web control plane, remote management scripts, and cross-platform Flutter mobile VPN client. Includes 3-path QuickStart provisioning (CF Workers / VPS+CF / subscription), Router Edition IPK/APK install & DNS leak diagnostics, native Android VpnService + iOS PacketTunnel Network Extension via gomobile (MihomoBridge Go), and full OpenWrt VM / Android E2E / iOS CI (PacketTunnel.appex unsigned build) plus bilingual docs.',
    },
    highlights: {
      zh: [
        'OpenWrt mihomo Go 1.23 控制面与远程运维脚本：三路径 QuickStart 部署、Router Edition IPK/APK 升级、连通性与 DNS 泄漏检测',
        '独立跨平台移动 VPN：Flutter 客户端通过 gomobile 桥接 Android VpnService 与 iOS PacketTunnel Network Extension',
        '全链路 CI 工程验证：覆盖 OpenWrt VM、Android E2E 与 iOS CI（MihomoBridge Go、unsigned build、PacketTunnel.appex）及中英文文档站',
      ],
      en: [
        'Go 1.23 OpenWrt mihomo control plane & remote scripts: 3-path QuickStart, Router Edition IPK/APK upgrades, connectivity & DNS leak diagnostics',
        'Independent cross-platform mobile VPN: Flutter client bridging Android VpnService and iOS PacketTunnel Network Extension via gomobile',
        'End-to-end CI verification across OpenWrt VM, Android E2E & iOS CI (MihomoBridge Go, unsigned build, PacketTunnel.appex) with bilingual docs',
      ],
    },
    stack: ['Go 1.23', 'OpenWrt', 'mihomo', 'React / TypeScript', 'Flutter', 'Android VpnService', 'iOS PacketTunnel', 'gomobile'],
    liveUrl: 'https://wujun4code.github.io/clashforge',
    liveUrlLabel: { zh: '文档站 wujun4code.github.io/clashforge', en: 'Docs wujun4code.github.io/clashforge' },
    secondaryUrl: 'https://github.com/wujun4code/clashforge',
    secondaryUrlLabel: { zh: 'github.com/wujun4code/clashforge', en: 'github.com/wujun4code/clashforge' },
  },
  {
    id: 'lab-maersk',
    index: '05',
    company: { zh: 'Maersk 马士基', en: 'Maersk' },
    projectName: { zh: 'MEC 全球承运商跟踪集成平台', en: 'MEC Carrier Integration Platform' },
    role: { zh: 'Software Engineer（全职远程）', en: 'Software Engineer (Full-time Remote)' },
    engagement: { zh: '企业全职', en: 'Full-time Enterprise' },
    period: { zh: '2024.05 – 2025.07', en: '2024.05 – 2025.07' },
    shortTag: { zh: 'Temporal · DDD · FluxCD', en: 'Temporal · DDD · FluxCD' },
    dockSubtitle: { zh: 'Label API / Webhook / Polling / Status Producer 四类服务与 OTel 可观测', en: 'Label API / Webhook / Polling / Status Producer quartet & OTel observability' },
    summary: {
      zh: '全职远程负责 Maersk MEC 全球物流承运商跟踪集成系统（.NET 8、DDD、AKS、Temporal、Kafka、CosmosDB、FluxCD GitOps、OpenTelemetry / Prometheus / Grafana）。主导标准化承运商 API 接入框架与 GitHub template repos 建设，覆盖 Label API、Label Status Webhook、Polling Job 与 Status Producer 四类服务形态，将新承运商接入周期从约 2 周/2 人降至约 1 周/1 人；通过 GitHub Composite Actions 与 Teams Adaptive Cards 实现分级告警与 Commit Author 定向提醒。',
      en: 'Full-time remote engineer on Maersk MEC global carrier tracking integration (.NET 8, DDD, AKS, Temporal, Kafka, CosmosDB, FluxCD GitOps, OpenTelemetry / Prometheus / Grafana). Built a standardized carrier API onboarding framework and GitHub template repos across four service patterns (Label API, Label Status Webhook, Polling Job, Status Producer), cutting onboarding from ~2w/2 devs to ~1w/1 dev, with Temporal polling/compensation, GitHub Composite Actions, and Teams Adaptive Cards with Commit Author targeting.',
    },
    highlights: {
      zh: [
        '标准化承运商接入框架与 GitHub template repos，覆盖 Label API、Label Status Webhook、Polling Job、Status Producer 四类服务（接入从 ~2 周/2 人降至 ~1 周/1 人）',
        'Temporal 编排长周期轮询、指数退避重试与补偿事务 + Kafka 状态回传，配套 CosmosDB、FluxCD GitOps 与 OpenTelemetry / Prometheus / Grafana',
        '统一 GitHub Composite Actions CI/CD 流水线，集成 Teams Adaptive Cards 分级通知与 Commit Author 定向提醒',
      ],
      en: [
        'Standardized carrier framework & GitHub template repos across Label API, Label Status Webhook, Polling Job & Status Producer (~2w/2 devs → ~1w/1 dev)',
        'Temporal long-running polling, backoff retries & compensation + Kafka status push backed by CosmosDB, FluxCD GitOps & OpenTelemetry / Prometheus / Grafana',
        'Unified GitHub Composite Actions CI/CD paired with tiered Teams Adaptive Cards alerting and Commit Author targeting',
      ],
    },
    stack: ['.NET 8', 'DDD', 'Temporal', 'Kafka', 'CosmosDB', 'AKS', 'FluxCD', 'OpenTelemetry', 'GitHub Actions'],
  },
  {
    id: 'lab-iherb',
    index: '06',
    company: { zh: 'iHerb.com', en: 'iHerb.com' },
    projectName: { zh: '全球商品目录、多语言 CMS 与评论规则系统', en: 'Global Catalog, Localization CMS & Reviews Engine' },
    role: { zh: 'Senior Backend Engineer（全职远程，跨中美欧）', en: 'Senior Backend Engineer (Full-time Remote, US/EU/CN)' },
    engagement: { zh: '企业全职', en: 'Full-time Enterprise' },
    period: { zh: '2019.01 – 2024.01', en: '2019.01 – 2024.01' },
    shortTag: { zh: 'GraphQL · DGraph · Oplog', en: 'GraphQL · DGraph · Oplog' },
    dockSubtitle: { zh: 'Catalog/PDP（黑五峰值）、多语言 CMS 与评论规则引擎（Oplog→ES）', en: 'Catalog/PDP (Black Friday), Localization CMS & Reviews Engine (Oplog→ES)' },
    summary: {
      zh: '全职远程跨中美欧时区深耕 iHerb 全球电商核心后端三大系统：Catalog & PDP API（2022.11–2024.01，ASP.NET MVC/Core Razor SSR、Apollo GraphQL、DGraph 商品关系、Redis + Kafka 事件驱动一致性支撑黑五峰值）；全球多语言 CMS / 商品本地化系统（ASP.NET Core、RabbitMQ、Google Translation API、Redis 解耦翻译/审核/发布）；用户评论与奖励规则引擎（2020.02–2022.05，责任链模式动态规则校验 + MongoDB Oplog CDC & RabbitMQ 异步同步 Elasticsearch 多语言检索与动态排序）。',
      en: 'Full-time remote Senior Backend Engineer collaborating across US, EU, and CN time zones on three core e-commerce systems: Catalog & PDP API (2022.11–2024.01, ASP.NET MVC/Core Razor SSR, Apollo GraphQL, DGraph product relations, Redis + Kafka consistency for Black Friday peaks); Global Multi-Language CMS / Localization (ASP.NET Core, RabbitMQ, Google Translation API, Redis decoupling translation, review & publishing); and Reviews & Rewards Rules Engine (2020.02–2022.05, Chain of Responsibility dynamic validation + MongoDB Oplog CDC & RabbitMQ syncing to Elasticsearch multilingual search & dynamic ranking).',
    },
    highlights: {
      zh: [
        '全球商品目录 / Catalog & PDP API（2022.11–2024.01）：ASP.NET MVC/Core Razor SSR、Apollo GraphQL 聚合、DGraph 商品关系与 Redis + Kafka 支撑黑五峰值',
        '全球多语言 CMS / 商品本地化：ASP.NET Core + RabbitMQ + Google Translation API + Redis，事件驱动解耦翻译、审核与发布流水线',
        '用户评论与奖励规则系统（2020.02–2022.05）：责任链模式动态规则校验（购买核验/频次/合规），MongoDB Oplog + RabbitMQ 异步同步 Elasticsearch 多语言检索与动态排序',
      ],
      en: [
        'Catalog & PDP API (2022.11–2024.01): ASP.NET MVC/Core Razor SSR, Apollo GraphQL aggregation, DGraph product relations & Redis + Kafka for Black Friday peaks',
        'Global Multi-Language CMS / Localization: ASP.NET Core, RabbitMQ, Google Translation API & Redis decoupling translation, review & publishing',
        'Reviews & Rewards Rules Engine (2020.02–2022.05): Chain of Responsibility validation (purchase, rate limit, compliance) + MongoDB Oplog CDC & RabbitMQ → Elasticsearch multilingual search',
      ],
    },
    stack: ['ASP.NET Core', 'Apollo GraphQL', 'DGraph', 'Redis', 'Kafka', 'MongoDB Oplog', 'Elasticsearch', 'RabbitMQ'],
  },
  {
    id: 'lab-leancloud',
    index: '07',
    company: { zh: 'LeanCloud', en: 'LeanCloud' },
    projectName: { zh: 'C# / Unity SDK 核心架构与开发者布道', en: 'C# / Unity SDK Core & DevRel' },
    role: { zh: '开发工程师 / C# SDK 核心开发者（全职）', en: 'C# SDK Core Developer & DevRel (Full-time)' },
    engagement: { zh: '企业全职', en: 'Full-time Enterprise' },
    period: { zh: '2014.05 – 2018.12', en: '2014.05 – 2018.12' },
    shortTag: { zh: 'SynchronizationContext · IL2CPP', en: 'SynchronizationContext · IL2CPP' },
    dockSubtitle: { zh: 'SynchronizationContext 主线程调度与 IL2CPP AOT 反射/序列化兼容', en: 'SynchronizationContext UI marshaling & IL2CPP AOT compatibility' },
    summary: {
      zh: '全职从零设计并长期维护面向 Unity 与 Windows 开发者的 LeanCloud C# / .NET Standard SDK（覆盖存储、鉴权、文件上传、推送与 WebSocket 实时通信）。基于 SynchronizationContext 将 TAP 异步与 WebSocket 回调安全调度回 Unity UI 主线程，攻克 IL2CPP AOT 序列化与动态反射兼容性难题，并主导开发者文档、Demo 与社区技术支持。',
      en: 'Full-time core developer designing and maintaining the LeanCloud C# / .NET Standard SDK for Unity and Windows from scratch (Storage, Auth, File Upload, Push, WebSocket real-time messaging). Used SynchronizationContext to marshal async TAP and WebSocket callbacks onto the Unity UI main thread, solved IL2CPP AOT serialization and dynamic reflection issues, and authored API docs, demos, and DevRel support.',
    },
    highlights: {
      zh: [
        '从 0 到 1 设计维护 .NET Standard / Unity C# SDK，覆盖存储、鉴权、文件上传、推送与 WebSocket 实时通信',
        '基于 SynchronizationContext 将 TAP 异步与 WebSocket 回调安全调度回 Unity UI 主线程，避免跨线程崩溃',
        '攻克 IL2CPP AOT 序列化与动态反射兼容难题，沉淀完整 API 文档、示例工程与开发者布道支持',
      ],
      en: [
        'Architected & maintained the C# / Unity SDK from scratch across Storage, Auth, File Upload, Push & WebSocket real-time messaging',
        'Used SynchronizationContext to marshal async TAP and WebSocket callbacks safely back onto the Unity UI main thread',
        'Solved IL2CPP AOT serialization and dynamic reflection compatibility alongside full API documentation, demos & DevRel support',
      ],
    },
    stack: ['C#', '.NET Standard', 'TAP async/await', 'SynchronizationContext', 'WebSocket', 'Unity', 'Mono', 'IL2CPP'],
  },
];

export const INDEPENDENT_WORKS: IndependentWork[] = [
  {
    id: 'openx',
    name: { zh: 'OpenX', en: 'OpenX' },
    url: 'https://aiechohub.com',
    urlDisplay: 'aiechohub.com',
    tag: { zh: '社交平台 · AI-Agent 单人交付验证', en: 'Social platform · AI-Agent solo delivery' },
    summary: {
      zh: 'Twitter 复刻社交平台，覆盖 Feed 流、发帖互动与消息通知，验证 AI-Agent 辅助下的单人端到端全栈交付流程。',
      en: 'Twitter-clone social platform featuring feeds, posts, interactions, and notifications—validating AI-Agent assisted solo full-stack delivery.',
    },
    stack: ['TypeScript', 'Full-Stack', 'Feed / Notifications', 'AI-Agent Workflow'],
  },
  {
    id: 'table-tennis-kb',
    name: { zh: 'Data-Driven Table Tennis 知识库', en: 'Data-Driven Table Tennis Knowledge Base' },
    tag: { zh: '数据工程 · 150+ 球拍结构化型号', en: 'Data pipeline · 150+ blade models' },
    summary: {
      zh: '基于 Python 3.10 与 Scrapy 构建结构化数据采集与清洗管道，整理沉淀 150+ 款乒乓球拍参数型号知识库。',
      en: 'Python 3.10 and Scrapy structured scraping and cleaning pipeline indexing 150+ table-tennis blade models and specifications.',
    },
    stack: ['Python 3.10', 'Scrapy', 'Data Cleaning', '150+ Models'],
  },
  {
    id: 'youzhuzhu',
    name: { zh: '游助助', en: 'YouZhuZhu (游助助)' },
    url: 'https://youzhuzhu.com',
    urlDisplay: 'youzhuzhu.com',
    tag: { zh: '垂直工具站 · 独立商业闭环', en: 'Gaming utility · Solo launch & monetization' },
    summary: {
      zh: '面向《梦幻西游》玩家的垂直辅助工具网站，独立完成产品设计、前后端开发、生产上线与商业变现闭环。',
      en: 'Vertical utility site built for Fantasy Westward Journey players, independently executing product design, development, launch, and monetization.',
    },
    stack: ['Product Design', 'Full-Stack', 'Operations', 'Monetization'],
  },
];

export const EARLY_CAREER = [
  {
    id: 'wicresoft',
    company: { zh: 'Wicresoft 微创（北京）', en: 'Wicresoft (Beijing)' },
    project: { zh: 'Cloudbox 企业级混合云资源编排 / VDI 调度系统', en: 'Cloudbox Hybrid Cloud Orchestration & VDI' },
    period: '2013.10 – 2014.04',
    role: { zh: '中级软件工程师（全职）', en: 'Software Engineer (Full-time)' },
    summary: {
      zh: '基于 C# / .NET Framework、Azure Service Management API 与 System Center SCVMM 研发混合云 VDI 调度系统；C# 宿主调用 PowerShell 实现 Guest OS 配置、自动加域与软件预装，并设计基于状态机的异步任务补偿机制。',
      en: 'Built enterprise hybrid cloud VDI orchestration with C# / .NET Framework, Azure Service Management API, and System Center SCVMM; hosted PowerShell from C# for Guest OS configuration, domain join, and software pre-installation alongside state-machine async task compensation.',
    },
    stack: ['C#', '.NET Framework', 'Azure Service Management API', 'System Center SCVMM', 'PowerShell'],
  },
  {
    id: 'symbio',
    company: { zh: 'Symbio 信必优', en: 'Symbio' },
    project: {
      zh: 'Evernote Windows Phone 官方客户端与 4 款 iOS→WP 迁移',
      en: 'Evernote Windows Phone Client & 4 iOS→WP Migrations',
    },
    period: '2011.07 – 2013.07',
    role: { zh: '初级开发工程师（全职）', en: 'Mobile Application Engineer (Full-time)' },
    summary: {
      zh: '参与 Evernote Windows Phone 官方客户端研发（富文本编辑、本地缓存、云端同步），并独立完成 4 款 iOS 应用向 Windows Phone 的反向分析与 C# / XAML / MVVM 重构，处理 Windows Phone Tombstoning 生命周期与状态恢复。',
      en: 'Developed the official Evernote Windows Phone client (rich text, local caching, cloud sync) and independently reverse-analyzed and migrated 4 iOS apps to Windows Phone using C# / XAML / MVVM, handling Windows Phone Tombstoning lifecycle and state recovery.',
    },
    stack: ['C#', 'XAML', 'MVVM', 'Windows Phone', 'Tombstoning', 'SQLite'],
  },
];
