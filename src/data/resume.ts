import type { Localized } from '../i18n/types';

export interface LabMeta {
  id: string;
  index: string;
  company: Localized<string>;
  navLabel: Localized<string>;
  projectName: Localized<string>;
  role: Localized<string>;
  engagementType: Localized<string>;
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

export interface IndependentProduct {
  id: string;
  name: Localized<string>;
  subtitle: Localized<string>;
  summary: Localized<string>;
  url?: string;
  urlLabel?: string;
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
    zh: '资深全栈工程师 · AI Coding 工程师 · AI 应用开发 · 技术合伙人 · 远程优先',
    en: 'Senior Full-Stack Engineer · AI Coding & AI Apps · Tech Co-founder · Remote-first',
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
    zh: '十五年全栈与后端研发经验，长期服务跨境电商、国际物流、开发者平台与 AI SaaS 场景，具备 5 年+ 纯英文跨中美欧时区远程协作背景。深度实践 Claude Code / Codex 覆盖研发、发布、运维与监控，以人工架构取舍与工程验证对生产结果负责。下方七个真实工程沙盒均可在浏览器内直接交互。',
    en: 'Fifteen years of backend and full-stack engineering across global e-commerce, international logistics, developer platforms, and AI SaaS, with 5+ years of full-English remote delivery across US, EU, and CN time zones. Using Claude Code and Codex across development, release, ops, and monitoring with human architectural judgment and production accountability. Inspect all seven live workbenches below.',
  },
  contact: {
    email: 'wujun4code@gmail.com',
    wechat: 'wing_wj',
    github: 'https://github.com/wujun4code',
    docs: 'https://docs.kuberguide.org',
    product: 'https://mykstyler.com',
  },
  remoteBadge: {
    zh: '远程优先 · 5 年+ 全英文跨中美欧时区协作',
    en: 'Remote-first · 5+ yrs English US, EU & CN collaboration',
  },
  aiNativeBadge: {
    zh: 'Claude Code / Codex 覆盖研发、发布、运维与监控 · 人工把控架构与生产交付',
    en: 'Claude Code & Codex across dev, release, ops & monitoring · Human architecture accountability',
  },
  aiNativeSummary: {
    zh: 'AI Coding 工程实践：全程深度使用 Claude Code / Codex 覆盖需求拆解、代码开发、生产发布、运维与监控，由本人负责需求判断、架构取舍、代码质量与最终生产交付（不将编码 Agent 使用等同于自建模型推理引擎）。各段经历按兼职技术合伙、Contractor 合同项目、独立项目及企业全职清晰区隔。',
    en: 'AI Coding practice: Deeply integrates Claude Code and Codex across requirements breakdown, implementation, production release, ops, and monitoring—with human judgment on architecture, quality, and production accountability (never conflated with building custom LLM inference engines). Part-time co-founder, contractor, independent projects, and full-time enterprise roles are explicitly separated.',
  },
  metrics: [
    {
      value: '15 yrs',
      label: { zh: '软件研发经验', en: 'Software R&D' },
      detail: { zh: 'C#/.NET 底座与全栈 AI 落地', en: 'C#/.NET core, full stack & AI' },
    },
    {
      value: '5+ yrs',
      label: { zh: '全英文远程协作', en: 'English remote work' },
      detail: { zh: '跨美 / 欧 / 中时区独立交付', en: 'US, EU & CN time zones' },
    },
    {
      value: '40 days',
      label: { zh: 'KStyler 从零上线', en: 'KStyler 0→production' },
      detail: { zh: '主应用、CRM、官网与漏斗', en: 'App, CRM, site & Quiz funnel' },
    },
    {
      value: '2w/2p → 1w/1p',
      label: { zh: '承运商接入提效', en: 'Carrier onboarding' },
      detail: { zh: 'Maersk DDD 模板与标准化框架', en: 'Maersk DDD template framework' },
    },
  ],
  education: {
    school: {
      zh: '辽宁科技大学',
      en: 'Liaoning University of Science and Technology',
    },
    degree: {
      zh: '软件工程 · 本科',
      en: 'B.Eng. in Software Engineering',
    },
    period: '2008 – 2012',
  },
  languages: {
    zh: '中文（母语） · 英语（流利：5 年+ 纯英文远程环境，跨时区技术沟通、文档协作与海外 Stakeholder 对接）',
    en: 'Chinese (Native) · English (Fluent: 5+ yrs English-only remote teams, cross-timezone technical communication, docs & overseas stakeholders)',
  },
  skillGroups: [
    {
      title: { zh: 'AI / Agent 开发', en: 'AI & Agent engineering' },
      items: [
        'Claude Code',
        'Codex',
        'LLM API Integration',
        'Prompt Engineering',
        'AI Agent Workflows',
        'MCP Server',
        'Dynamic AI Provider Routing',
      ],
    },
    {
      title: { zh: '后端与架构', en: 'Backend & architecture' },
      items: [
        'C# / .NET Core / ASP.NET Core',
        'Go',
        'Node.js',
        'Python',
        'REST API',
        'GraphQL',
        'DDD',
        'Microservices',
        'BFF',
        'Event-Driven',
      ],
    },
    {
      title: { zh: '前端与跨平台', en: 'Frontend & cross-platform' },
      items: [
        'TypeScript',
        'Next.js',
        'React',
        'Vite',
        'Tailwind CSS',
        'PWA',
        'Chrome Extension',
        'Electron',
        'Flutter / Android / iOS',
      ],
    },
    {
      title: { zh: '云原生与 DevOps', en: 'Cloud-native & DevOps' },
      items: [
        'Docker',
        'Kubernetes',
        'OpenWrt',
        'Azure / AKS',
        'GitHub Actions',
        'Azure DevOps',
        'FluxCD',
        'Helm',
        'Temporal',
      ],
    },
    {
      title: { zh: '数据与消息', en: 'Data & messaging' },
      items: [
        'PostgreSQL / pgvector',
        'SQL Server',
        'Redis',
        'Kafka',
        'RabbitMQ',
        'Elasticsearch',
        'MongoDB',
        'DGraph',
        'CosmosDB',
      ],
    },
  ],
};

export const LABS: LabMeta[] = [
  {
    id: 'lab-kstyler',
    index: '01',
    company: { zh: 'KStyler', en: 'KStyler' },
    navLabel: { zh: 'KStyler', en: 'KStyler' },
    projectName: { zh: 'AI 个人形象管理 SaaS', en: 'AI Personal Styling SaaS' },
    role: { zh: '兼职技术合伙人（唯一技术负责人）', en: 'Tech Co-founder (Part-time · Sole Tech Lead)' },
    engagementType: { zh: '兼职技术合伙人', en: 'Part-time Co-founder' },
    period: { zh: '2026.06 – 至今', en: '2026.06 – Present' },
    shortTag: { zh: 'Next.js 16 · CRM · MCP', en: 'Next.js 16 · CRM · MCP' },
    dockSubtitle: {
      zh: 'AI 形象诊断应用、4 角色 RBAC/2FA CRM、动态 AI Provider 路由与 MCP 接口',
      en: 'AI styling app, 4-role RBAC/2FA CRM, dynamic AI provider routing & MCP server',
    },
    summary: {
      zh: '作为兼职技术合伙人与唯一技术负责人，与产品及市场运营合伙人共建面向全球女性用户的 AI 个人形象管理 SaaS。40 天从零上线主应用、独立 CRM 后台、营销官网与 Quiz 漏斗页，全程使用 Claude Code 与 Codex 覆盖研发、发布、运维与监控，由本人把控需求拆解、架构取舍与生产交付。',
      en: 'Part-time Tech Co-founder and sole technical lead building an AI personal styling SaaS for global women users alongside product and marketing partners. Delivered the main app, standalone CRM, marketing site, and Quiz funnel from zero to production in 40 days, operating Claude Code and Codex across dev, release, ops, and monitoring with human architectural accountability.',
    },
    highlights: {
      zh: [
        '主应用覆盖 AI 体态扫描、个人色彩分析、穿搭评分、虚拟试衣、胶囊衣橱及美妆蓝图，整合 Stripe、PayPal（含 PayPal Vault v3）与 Airwallex 支付',
        '独立 CRM 后台具备四角色 RBAC、邀请制、TOTP 双因素认证与全操作审计，并构建可视化 Funnel Builder、邮件自动化与 MCP Server 自动化接口',
        '动态 AI Provider 配置架构支持后台热切换模型服务无需重发应用，配合 AI Agent + Telegram 协作工作流推进需求与部署',
      ],
      en: [
        'Main app ships AI body scan, personal color analysis, outfit scoring, virtual try-on, capsule wardrobe & beauty blueprint with Stripe, PayPal (Vault v3) & Airwallex',
        'Standalone CRM with 4-role RBAC, invite-only access, TOTP 2FA & full audit logging, plus visual Funnel Builder, email automation & MCP Server interface',
        'Dynamic AI Provider config enables hot-swapping model providers from CRM without redeployment, paired with an AI Agent + Telegram delivery workflow',
      ],
    },
    stack: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'PostgreSQL',
      'Drizzle ORM',
      'BullMQ',
      'Redis',
      'Azure Container Apps',
    ],
    liveUrl: 'https://mykstyler.com',
    liveUrlLabel: { zh: '访问线上产品 mykstyler.com', en: 'Visit live app mykstyler.com' },
  },
  {
    id: 'lab-panda',
    index: '02',
    company: { zh: 'Panda Express', en: 'Panda Express' },
    navLabel: { zh: 'Panda Express', en: 'Panda Express' },
    projectName: { zh: 'Digital Temp Log 食品安全测温平台', en: 'Digital Temp Log Food Safety Platform' },
    role: { zh: '全栈工程师（合同项目）', en: 'Full-Stack Engineer (Contractor)' },
    engagementType: { zh: '合同项目 · Contractor', en: 'Contractor' },
    period: { zh: '2026.07 – 至今', en: '2026.07 – Present' },
    shortTag: { zh: 'BLE 探针 · PWA · .NET 10', en: 'BLE Probes · PWA · .NET 10' },
    dockSubtitle: {
      zh: 'Thermapen ONE Blue / ThermoPro P426 探针、总部模板+门店覆盖、三语数据驱动与离线同步',
      en: 'Thermapen ONE Blue & ThermoPro P426 BLE, HQ+store overrides, EN/ES/繁中 & offline sync',
    },
    summary: {
      zh: '以合同项目形式接手美国 Panda Express 食品安全测温应用，推进 iOS / Chrome OS 原型演进为企业级生产平台（v1.3.0 于 2026 年 11 月生产发布），覆盖门店 PWA、运营 Dashboard 与 .NET 10 后端 API 三组件体系，并通过 Azure DevOps 部署槽位与 manual swap 交付。',
      en: 'Contract engagement evolving Panda Express’s US food-safety temperature app from an iOS / Chrome OS prototype into an enterprise production platform (v1.3.0 shipped Nov 2026) spanning Store PWA, Ops Dashboard, and ASP.NET Core .NET 10 API, deployed via Azure DevOps deployment slots and manual swap.',
    },
    highlights: {
      zh: [
        '通过 Web Bluetooth / GATT 适配 Thermapen ONE Blue 与 ThermoPro P426 两类 BLE 探针，处理设备切换、断连重连与旧采样隔离',
        '设计“总部模板 + 门店覆盖”配置模型与英文/西班牙文/繁体中文三语数据驱动界面，支持温度阈值与检查项按业务范围灵活配置',
        '接入 Okta OIDC 组织层级及门店范围授权与审计日志，结合 IndexedDB + Workbox 弱网草稿恢复与运营看板分层下钻及报表导出',
      ],
      en: [
        'Web Bluetooth / GATT integration for Thermapen ONE Blue & ThermoPro P426 BLE probes with device switching, reconnect & stale-sample isolation',
        'HQ Template + Store Override configuration model with data-driven EN / ES / Traditional Chinese UI for thresholds and inspection prompts',
        'Okta OIDC org/store-scoped authorization & audit trails, IndexedDB + Workbox offline draft recovery, and drill-down ops reporting with CSV export',
      ],
    },
    stack: [
      'React 19',
      'TypeScript',
      'Vite / PWA',
      'C# / .NET 10',
      'EF Core',
      'SQL Server',
      'Okta OIDC',
      'Azure Container Apps',
      'Azure DevOps',
    ],
  },
  {
    id: 'lab-linkcv',
    index: '03',
    company: { zh: 'LinkCV', en: 'LinkCV' },
    navLabel: { zh: 'LinkCV', en: 'LinkCV' },
    projectName: { zh: 'AI 驱动的智能简历与求职管理平台', en: 'AI Resume & Job Search Platform' },
    role: { zh: '独立开发者（独立项目）', en: 'Indie Builder (Independent Project)' },
    engagementType: { zh: '独立项目', en: 'Independent Project' },
    period: { zh: '2025.07 – 至今', en: '2025.07 – Present' },
    shortTag: { zh: 'Next.js 15 · pgvector · BullMQ', en: 'Next.js 15 · pgvector · BullMQ' },
    dockSubtitle: {
      zh: '简历库 / 定向快照双层模型、短链访问分析闭环与 B 端 PII 脱敏语义检索',
      en: 'Master library vs JD snapshots, short-link visit insights & B2B PII-redacted pgvector search',
    },
    summary: {
      zh: '在自由职业/独立开发阶段从 0 到 1 独立设计与实现的 AI 求职 SaaS 平台，覆盖 Markdown 简历编辑、AI 优化/翻译、PDF 导出、短链分享与投递追踪；借助 Claude Code / GitHub Copilot 深度辅助，在约 2–3 个月内完成从零代码到 MVP 上线与多轮产品迭代。',
      en: 'Independently architected and built an AI career management SaaS from scratch covering Markdown resume editing, AI tailoring/translation, PDF export, short-link sharing, and application tracking—going from zero code to MVP launch and multiple iterations in roughly 2–3 months.',
    },
    highlights: {
      zh: [
        '设计“简历库 / 定向快照”双层数据模型：针对不同 JD 生成独立定向快照，彻底隔离并保护主简历不被反复修改污染',
        '实现基于短链、IP 指纹与 User-Agent 的访问分析闭环，打通“获取职位 → 优化简历 → 投递 → 查看访问数据”完整求职链路',
        '扩展 B 端能力：基于 PostgreSQL / pgvector 实现候选人语义搜索、JD 关键词分析、PII 脱敏处理与行业隐性知识库',
      ],
      en: [
        'Two-layer Master Library / Targeted Snapshot data model: generates isolated per-JD snapshots without mutating or polluting the master resume',
        'Short-link visit analytics using IP fingerprint hashing & User-Agent parsing, closing the JD Fetch → Tailor → Submit → Visit Insights loop',
        'B2B hiring extensions powered by PostgreSQL / pgvector: semantic candidate search, JD keyword gap analysis, PII redaction & domain knowledge base',
      ],
    },
    stack: [
      'Next.js 15',
      'TypeScript',
      'PostgreSQL / pgvector',
      'Prisma',
      'BullMQ',
      'Docker',
      'Chrome Extension',
      'Electron',
      'Gemini / Claude',
    ],
  },
  {
    id: 'lab-clashforge',
    index: '04',
    company: { zh: 'ClashForge', en: 'ClashForge' },
    navLabel: { zh: 'ClashForge', en: 'ClashForge' },
    projectName: {
      zh: 'OpenWrt 路由器代理控制面与 Android / iOS VPN 客户端',
      en: 'OpenWrt Proxy Control Plane & Android / iOS VPN Client',
    },
    role: { zh: '独立开发者（独立项目）', en: 'Indie Builder (Independent Project)' },
    engagementType: { zh: '独立项目', en: 'Independent Project' },
    period: { zh: '2025.07 – 至今', en: '2025.07 – Present' },
    shortTag: { zh: 'Go 1.23 · OpenWrt · iOS/Android', en: 'Go 1.23 · OpenWrt · iOS/Android' },
    dockSubtitle: {
      zh: 'OpenWrt mihomo 控制面、QuickStart 向导与 Android VpnService / iOS PacketTunnel 桥接',
      en: 'OpenWrt mihomo control plane, QuickStart & Android VpnService / iOS PacketTunnel bridge',
    },
    summary: {
      zh: '独立从 0 到 1 构建的 OpenWrt mihomo 管理层与跨平台移动端 VPN 客户端（独立项目，非 Flutter 全职雇佣经历）。统一路由器订阅、分设备路由、DNS/透明代理与诊断运维，并通过 gomobile 将 mihomo 封装为原生桥接层同时支撑 Android VpnService 与 iOS PacketTunnel Network Extension。',
      en: 'Independently engineered OpenWrt mihomo control plane and cross-platform mobile VPN client (independent project, not full-time Flutter employment). Unifies subscriptions, per-device routing, DNS/TPROXY diagnostics, and bridges mihomo via gomobile to both Android VpnService and iOS PacketTunnel Network Extension.',
    },
    highlights: {
      zh: [
        'OpenWrt Router Edition 控制面与 IPK/APK 安装升级工具链，提供 QuickStart 向导（CF Workers / VPS+CF / 机场订阅）、连通性测试与 DNS 泄漏检测',
        '跨平台移动端 VPN（独立项目）：Android 基于 VpnService 集成 mihomo，iOS 实现 PacketTunnel Network Extension 并以 gomobile 封装原生桥接',
        '通过 OpenWrt 虚拟机、单元测试、Android 端到端测试及 iOS CI（MihomoBridge Go、无签名构建、PacketTunnel.appex 校验）沉淀中英文文档站',
      ],
      en: [
        'OpenWrt Router Edition control plane & IPK/APK install/upgrade toolchain with QuickStart wizard (CF Workers / VPS+CF / subscriptions) & DNS leak checks',
        'Cross-platform mobile VPN (independent project): Android VpnService + iOS PacketTunnel Network Extension bridged to mihomo via gomobile',
        'Verified via OpenWrt VM, unit tests, Android E2E & iOS CI (MihomoBridge Go tests, unsigned build, PacketTunnel.appex check) with bilingual docs site',
      ],
    },
    stack: [
      'Go 1.23',
      'OpenWrt',
      'mihomo',
      'React / Vite / TS',
      'Tailwind CSS',
      'Flutter / Android / iOS',
      'gomobile',
      'Cloudflare Workers',
      'GitHub Actions',
    ],
    liveUrl: 'https://github.com/wujun4code/clashforge',
    liveUrlLabel: { zh: '查看仓库 clashforge', en: 'GitHub clashforge' },
    secondaryUrl: 'https://wujun4code.github.io/clashforge',
    secondaryUrlLabel: { zh: '中英文文档站', en: 'Docs site' },
  },
  {
    id: 'lab-maersk',
    index: '05',
    company: { zh: 'Maersk 马士基', en: 'Maersk' },
    navLabel: { zh: 'Maersk', en: 'Maersk' },
    projectName: { zh: 'MEC 全球物流承运商跟踪系统', en: 'MEC Global Carrier Integration System' },
    role: { zh: '软件工程师（全职 · 远程）', en: 'Software Engineer (Full-time · Remote)' },
    engagementType: { zh: '企业全职 · 远程', en: 'Full-time · Remote' },
    period: { zh: '2024.05 – 2025.07', en: '2024.05 – 2025.07' },
    shortTag: { zh: '.NET 8 · Temporal · GitOps', en: '.NET 8 · Temporal · GitOps' },
    dockSubtitle: {
      zh: 'Label API / Webhook / Polling / Producer 四服务形态、Temporal 编排与 FluxCD GitOps',
      en: 'Label API, Webhook, Polling & Producer quartet, Temporal workflows & FluxCD GitOps',
    },
    summary: {
      zh: '全英文远程协作参与 Maersk MEC 全球物流承运商集成与跟踪系统建设，服务形态涵盖 Label API、Label Status Webhook、Polling Job 与 Status Producer，涉及 CosmosDB、FluxCD GitOps 及 OpenTelemetry / Prometheus / Grafana 可观测性体系。',
      en: 'Full-English remote engineering on Maersk’s MEC global carrier integration & tracking system spanning Label API, Label Status Webhook, Polling Job, and Status Producer services on AKS with CosmosDB, FluxCD GitOps, and OpenTelemetry / Prometheus / Grafana observability.',
    },
    highlights: {
      zh: [
        '基于 C# / .NET Core 8 + DDD 与 GitHub template repos 设计标准化承运商 API 接入框架，将新承运商接入周期从约 2 周/2 人缩短至约 1 周/1 人',
        '引入 Temporal 工作流处理长周期状态轮询、重试补偿与 Webhooks 实时回调，通过 Kafka 异步回传状态事件并持久化至 CosmosDB',
        '统一 GitHub Actions Composite Actions 复用流水线，结合 FluxCD GitOps、OpenTelemetry/Grafana 与 Teams Adaptive Cards Commit Author 定向通知',
      ],
      en: [
        'Built standardized .NET 8 + DDD carrier onboarding framework & GitHub template repos cutting new carrier integration from ~2w/2 devs to ~1w/1 dev',
        'Orchestrated long-running polling, backoff retries, compensation & real-time webhooks via Temporal with Kafka event publishing & CosmosDB state',
        'Unified GitHub Composite Actions, FluxCD GitOps, OpenTelemetry/Prometheus/Grafana observability & Commit-Author targeted Teams Adaptive Cards',
      ],
    },
    stack: [
      'C# / .NET 8',
      'DDD',
      'AKS',
      'Temporal',
      'Kafka',
      'CosmosDB',
      'FluxCD GitOps',
      'OpenTelemetry / Grafana',
      'GitHub Actions',
    ],
  },
  {
    id: 'lab-iherb',
    index: '06',
    company: { zh: 'iHerb.com', en: 'iHerb.com' },
    navLabel: { zh: 'iHerb', en: 'iHerb' },
    projectName: { zh: '全球电商商品目录、多语言 CMS 与评价引擎', en: 'Global Catalog, Multi-Language CMS & Reviews Engine' },
    role: { zh: '高级后端工程师（全职 · 远程）', en: 'Senior Backend Engineer (Full-time · Remote)' },
    engagementType: { zh: '企业全职 · 远程', en: 'Full-time · Remote' },
    period: { zh: '2019.01 – 2024.01', en: '2019.01 – 2024.01' },
    shortTag: { zh: 'GraphQL · DGraph · Oplog · ES', en: 'GraphQL · DGraph · Oplog · ES' },
    dockSubtitle: {
      zh: 'Catalog/PDP（GraphQL+DGraph+Redis/Kafka）、多语言翻译 CMS 与责任链+Oplog 评价系统',
      en: 'Catalog/PDP (GraphQL+DGraph+Redis/Kafka), Multi-language CMS & Chain/Oplog Reviews',
    },
    summary: {
      zh: '跨中美欧时区全英文远程负责 iHerb 全球电商核心后端三大主线：商品目录与 PDP API（2022.11–2024.01，Razor SSR / Apollo GraphQL / DGraph / Redis + Kafka 支撑黑五峰值流量）、全球多语言 CMS 本地化流水线（RabbitMQ + Google Translation API）以及用户评论与奖励规则系统（2020.02–2022.05，责任链模式 + MongoDB Oplog CDC + Elasticsearch）。',
      en: 'Cross-US/EU/CN remote Senior Backend Engineer across three core global e-commerce systems: Catalog & PDP API (2022.11–2024.01, Razor SSR / Apollo GraphQL / DGraph / Redis + Kafka for Black Friday peaks), Global Multi-Language CMS localization pipeline (RabbitMQ + Google Translation API), and Reviews & Rewards Rules Engine (2020.02–2022.05, Chain of Responsibility + MongoDB Oplog CDC + Elasticsearch).',
    },
    highlights: {
      zh: [
        '全球商品目录与 PDP API（2022.11–2024.01）：ASP.NET MVC/Core Razor SSR + Apollo GraphQL 聚合与多级缓存，Redis + Kafka 事件驱动失效支撑黑五峰值，DGraph 处理商品关系',
        '全球多语言 CMS / 商品本地化系统：ASP.NET Core + RabbitMQ 解耦 Google Translation API 翻译、审核与发布流水线，提升全球内容更新稳定性',
        '用户评论与奖励规则系统（2020.02–2022.05）：责任链模式拆分购买验证、频次限制与合规检查，基于 MongoDB Oplog 变更捕获与 RabbitMQ 异步同步 Elasticsearch 多语言检索与动态排序',
      ],
      en: [
        'Catalog & PDP API (2022.11–2024.01): ASP.NET MVC/Core Razor SSR, Apollo GraphQL & multi-level cache; Redis + Kafka event-driven invalidation for Black Friday peaks & DGraph product relations',
        'Global Multi-Language CMS / Localization: ASP.NET Core + RabbitMQ decoupled translation, review & publishing pipeline integrated with Google Translation API & Redis',
        'Reviews & Rewards Engine (2020.02–2022.05): Chain of Responsibility for purchase verification, rate limits & compliance; MongoDB Oplog CDC + RabbitMQ syncing Elasticsearch multilingual search & ranking',
      ],
    },
    stack: [
      'ASP.NET MVC / Core',
      'Apollo GraphQL',
      'DGraph',
      'Redis',
      'Kafka',
      'SQL Server',
      'RabbitMQ',
      'MongoDB Oplog',
      'Elasticsearch',
    ],
  },
  {
    id: 'lab-leancloud',
    index: '07',
    company: { zh: 'LeanCloud', en: 'LeanCloud' },
    navLabel: { zh: 'LeanCloud', en: 'LeanCloud' },
    projectName: { zh: 'C# / Unity SDK 核心架构与开发者支持', en: 'C# / Unity SDK Core & Developer Support' },
    role: { zh: '开发工程师 / C# SDK 核心开发者（全职）', en: 'C# SDK Core Engineer (Full-time)' },
    engagementType: { zh: '企业全职', en: 'Full-time' },
    period: { zh: '2014.05 – 2018.12', en: '2014.05 – 2018.12' },
    shortTag: { zh: 'SynchronizationContext · IL2CPP', en: 'SynchronizationContext · IL2CPP' },
    dockSubtitle: {
      zh: 'SynchronizationContext 主线程回调调度、IL2CPP AOT 序列化兼容与开发者生态文档',
      en: 'SynchronizationContext UI marshaling, IL2CPP AOT compatibility & developer docs',
    },
    summary: {
      zh: '从零设计并长期维护面向 Unity、Windows 与 .NET 开发者的 LeanCloud C# SDK（覆盖数据存储、用户鉴权、文件上传、推送与 WebSocket 实时通信）。针对 Unity UI 主线程限制引入 SynchronizationContext 调度异步回调，攻克 IL2CPP AOT 序列化与动态反射兼容难题，并承担文档、Demo 与开发者布道支持。',
      en: 'Architected and maintained the LeanCloud C# / Unity SDK from scratch across Storage, Auth, File Upload, Push, and WebSocket real-time messaging. Used SynchronizationContext to marshal async TAP callbacks back onto Unity’s UI main thread, solved IL2CPP AOT serialization & dynamic reflection compatibility, and authored API docs, demos, and developer support.',
    },
    highlights: {
      zh: [
        '基于 .NET Standard 与 TAP（async/await）从零构建统一 C# / Unity SDK，提供存储、鉴权、文件上传、推送与 WebSocket 实时通信能力',
        '针对 Unity UI 主线程限制，采用 SynchronizationContext 将后台线程池与 WebSocket 异步回调安全调度回主线程',
        '解决 IL2CPP AOT 环境下泛型序列化与动态反射裁剪兼容问题，沉淀 API 文档、Demo 与外部游戏/Windows 团队接入排障支持',
      ],
      en: [
        'Built unified .NET Standard & TAP (async/await) C# / Unity SDK covering Storage, Auth, File Upload, Push & WebSocket real-time messaging',
        'Used SynchronizationContext to safely marshal background thread-pool & WebSocket callbacks back onto Unity’s UI main thread',
        'Resolved IL2CPP AOT serialization & dynamic reflection compatibility alongside API docs, sample projects & external team troubleshooting',
      ],
    },
    stack: ['C#', '.NET Standard', 'async/await (TAP)', 'SynchronizationContext', 'Unity', 'Mono', 'IL2CPP'],
  },
];

export const INDEPENDENT_PRODUCTS: IndependentProduct[] = [
  {
    id: 'openx',
    name: { zh: 'OpenX', en: 'OpenX' },
    subtitle: { zh: 'Twitter 复刻社交平台', en: 'Twitter-clone social platform' },
    summary: {
      zh: '独立构建完整社交产品前后端，实现 Feed 流、发帖互动与通知等核心社交能力；通过 AI-Agent 辅助完成需求拆解、代码生成、调试与重构，验证复杂 Web 产品的单人快速交付路径。',
      en: 'Solo-built full-stack social web platform covering feeds, posting interactions, and notifications—validating rapid single-engineer delivery of complex Web products with AI-Agent workflows.',
    },
    url: 'https://aiechohub.com',
    urlLabel: 'aiechohub.com',
    stack: ['Full-Stack Web', 'Feed & Notifications', 'AI-Agent Delivery'],
  },
  {
    id: 'table-tennis-kb',
    name: { zh: 'Data-Driven Table Tennis 知识库', en: 'Data-Driven Table Tennis KB' },
    subtitle: { zh: '垂直领域结构化数据知识库', en: 'Structured equipment knowledge base' },
    summary: {
      zh: '使用 Python 3.10 + Scrapy 构建结构化数据采集流水线，结合正则规则与逻辑判断深度清洗，沉淀 150+ 乒乓球拍型号的高质量结构化知识库，支撑垂直内容与选拍工具。',
      en: 'Built a Python 3.10 + Scrapy ingestion and regex/rule-based cleaning pipeline producing a structured knowledge base of 150+ table-tennis blade models for vertical content and tooling.',
    },
    stack: ['Python 3.10', 'Scrapy', 'Data Cleaning', '150+ Blade Models'],
  },
  {
    id: 'youzhuzhu',
    name: { zh: '游助助', en: 'Youzhuzhu (游助助)' },
    subtitle: { zh: '《梦幻西游》垂直辅助工具站', en: 'Fantasy Westward Journey utility site' },
    summary: {
      zh: '面向《梦幻西游》玩家群体，独立负责产品设计、开发、上线与运营，围绕垂直玩家高频痛点提供工具化解决方案，完成从研发到商业变现的完整闭环验证。',
      en: 'Independently designed, built, launched, and operated a gaming utility site for Fantasy Westward Journey players—solving recurring gameplay workflows and closing the full dev-to-monetization loop.',
    },
    url: 'https://youzhuzhu.com',
    urlLabel: 'youzhuzhu.com',
    stack: ['Product Design', 'Full-Stack Dev', 'Ops & Monetization'],
  },
];

export const EARLY_CAREER = [
  {
    id: 'wicresoft',
    company: { zh: 'Wicresoft（微创，北京）', en: 'Wicresoft (Beijing)' },
    project: { zh: 'Cloudbox 企业级混合云资源编排 / VDI 调度系统', en: 'Cloudbox Hybrid Cloud Resource Orchestration / VDI' },
    period: '2013.10 – 2014.04',
    role: { zh: '中级软件工程师（全职）', en: 'Mid-level Software Engineer (Full-time)' },
    summary: {
      zh: '参与企业级混合云虚拟桌面调度系统研发：对接 Azure Service Management API 与 System Center SCVMM 处理虚拟机创建、分配、回收与电源管理；通过 C# 宿主调用 PowerShell 自动化 Guest OS 配置、加域及软件预装；设计基于状态机的异步任务补偿机制提升最终一致性与可恢复性。',
      en: 'Built enterprise hybrid-cloud VDI scheduling integrating Azure Service Management API and System Center SCVMM for VM lifecycle and power management; hosted PowerShell from C# to automate Guest OS setup, domain join, and software pre-install; designed state-machine async task compensation for eventual consistency and recovery.',
    },
    stack: ['C# / .NET Framework', 'Azure Service Management API', 'System Center SCVMM', 'PowerShell', 'State Machine'],
  },
  {
    id: 'symbio',
    company: { zh: 'Symbio（信必优）', en: 'Symbio' },
    project: {
      zh: 'Evernote Windows Phone 官方客户端与 4 款 iOS 迁移',
      en: 'Evernote Windows Phone Official Client & 4 iOS Migrations',
    },
    period: '2011.07 – 2013.07',
    role: { zh: '初级开发工程师（全职）', en: 'Junior Software Engineer (Full-time)' },
    summary: {
      zh: '参与 Evernote Windows Phone 官方客户端核心模块迭代（富文本渲染、本地数据缓存与云端 API 同步）；独立完成 4 款 iOS 应用向 Windows Phone 平台的反向分析、功能迁移与 C# / XAML / MVVM 重构，处理 Windows Phone Tombstoning 生命周期及状态恢复，并负责应用商店审核适配与上线发布。',
      en: 'Iterated core modules of the official Evernote Windows Phone client (rich text rendering, local caching, cloud API sync); solo-led reverse analysis, migration, and C# / XAML / MVVM rewrites for 4 iOS-to-Windows Phone apps handling Windows Phone Tombstoning lifecycle recovery and store submission.',
    },
    stack: ['C# / XAML / MVVM', 'Silverlight', 'Windows Phone', 'Tombstoning', 'REST API'],
  },
];
