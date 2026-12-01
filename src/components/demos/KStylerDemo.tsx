import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  Layers,
  Lock,
  Play,
  RefreshCw,
  Scan,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

interface OutfitPersona {
  id: string;
  name: Localized<string>;
  archetype: Localized<string>;
  season: Localized<string>;
  silhouetteType: Localized<string>;
  proportionRatio: string;
  score: number;
  subScores: {
    color: number;
    silhouette: number;
    occasion: number;
  };
  garmentColors: {
    outer: string;
    inner: string;
    bottom: string;
    accent: string;
  };
  bestSwatches: { name: Localized<string>; hex: string }[];
  avoidSwatches: { name: Localized<string>; hex: string }[];
  tips: Localized<string[]>;
}

const PERSONAS: OutfitPersona[] = [
  {
    id: 'quiet-luxury',
    name: { zh: '静奢都会极简', en: 'Quiet Luxury Minimal' },
    archetype: { zh: '高对比冷色调 · 商务通勤', en: 'Cool High-Contrast · Executive' },
    season: { zh: '深冬型 (Deep Winter)', en: 'Deep Winter' },
    silhouetteType: { zh: 'H 型修长纵向延展', en: 'Elongated H-Column' },
    proportionRatio: '3 : 5 (High-Waist)',
    score: 94,
    subScores: { color: 96, silhouette: 93, occasion: 92 },
    garmentColors: {
      outer: '#1E293B',
      inner: '#F8FAFC',
      bottom: '#0F172A',
      accent: '#38BDF8',
    },
    bestSwatches: [
      { name: { zh: '午夜蓝', en: 'Midnight' }, hex: '#1E293B' },
      { name: { zh: '冰川白', en: 'Glacier' }, hex: '#F1F5F9' },
      { name: { zh: '祖母绿', en: 'Emerald' }, hex: '#059669' },
      { name: { zh: '冷酒红', en: 'Burgundy' }, hex: '#881337' },
    ],
    avoidSwatches: [
      { name: { zh: '暖芥末黄', en: 'Mustard' }, hex: '#CA8A04' },
      { name: { zh: '陶土橘', en: 'Terracotta' }, hex: '#C2410C' },
    ],
    tips: {
      zh: [
        '挺括垫肩西装与高腰垂坠西裤形成黄金 3:5 比例，显著拉长下身视觉。',
        '内搭纯白丝质针织提亮面中，完美匹配深冬型高对比度肤色特征。',
        '建议加入银色细链或冰蓝丝巾作为肩颈焦点，提升虚拟试穿层次感。',
      ],
      en: [
        'Structured blazer paired with high-waist tailored trousers locks in a 3:5 vertical ratio.',
        'Crisp glacier-white knit anchors facial brightness for Deep Winter high-contrast tones.',
        'Add cool silver jewelry or an ice-blue accent near the collarbone for extra depth.',
      ],
    },
  },
  {
    id: 'warm-atelier',
    name: { zh: '暖秋质感叠穿', en: 'Warm Autumn Atelier' },
    archetype: { zh: '低饱和大地色 · 创意总监', en: 'Muted Earthy · Creative Director' },
    season: { zh: '柔秋型 (Soft Autumn)', en: 'Soft Autumn' },
    silhouetteType: { zh: 'A 型松弛垂坠', en: 'Relaxed A-Line Drape' },
    proportionRatio: '4 : 6 (Layered)',
    score: 89,
    subScores: { color: 92, silhouette: 87, occasion: 88 },
    garmentColors: {
      outer: '#92400E',
      inner: '#FDE68A',
      bottom: '#44403C',
      accent: '#D97706',
    },
    bestSwatches: [
      { name: { zh: '焦糖棕', en: 'Caramel' }, hex: '#92400E' },
      { name: { zh: '燕麦米', en: 'Oatmeal' }, hex: '#E7E5E4' },
      { name: { zh: '橄榄绿', en: 'Olive' }, hex: '#4D7C0F' },
      { name: { zh: '暖琥珀', en: 'Amber' }, hex: '#D97706' },
    ],
    avoidSwatches: [
      { name: { zh: '荧光粉', en: 'Neon Pink' }, hex: '#EC4899' },
      { name: { zh: '电光蓝', en: 'Electric Blue' }, hex: '#2563EB' },
    ],
    tips: {
      zh: [
        '同色系深浅过渡柔和不突兀，保留了柔秋型最看重的温和肌理感。',
        '外套长度略过胯部，建议内搭扎进腰线并配焦糖皮带明确重心。',
        '鞋履可选哑光麂皮短靴，与暖棕色风衣形成材质呼应。',
      ],
      en: [
        'Tonal earth layering preserves the muted harmony ideal for Soft Autumn undertones.',
        'Tuck the inner knit with a warm cognac belt to lift the visual waistline.',
        'Pair with matte suede boots to echo the soft texture of the outer trench.',
      ],
    },
  },
  {
    id: 'seoul-smart',
    name: { zh: '首尔轻机能街头', en: 'Seoul Smart Street' },
    archetype: { zh: '清爽中性冷调 · 科技创作者', en: 'Crisp Cool Neutral · Tech Creator' },
    season: { zh: '冷夏型 (Cool Summer)', en: 'Cool Summer' },
    silhouetteType: { zh: 'X 型短上衣利落廓形', en: 'Cropped Boxy X-Frame' },
    proportionRatio: '3.5 : 6.5 (Cropped)',
    score: 91,
    subScores: { color: 90, silhouette: 94, occasion: 89 },
    garmentColors: {
      outer: '#475569',
      inner: '#E2E8F0',
      bottom: '#1E293B',
      accent: '#818CF8',
    },
    bestSwatches: [
      { name: { zh: '雾霾蓝灰', en: 'Slate Mist' }, hex: '#64748B' },
      { name: { zh: '薰衣草紫', en: 'Periwinkle' }, hex: '#818CF8' },
      { name: { zh: '冷雾白', en: 'Cool Chalk' }, hex: '#E2E8F0' },
      { name: { zh: '海盐蓝', en: 'Sea Salt' }, hex: '#0284C7' },
    ],
    avoidSwatches: [
      { name: { zh: '浓橘红', en: 'Tangerine' }, hex: '#EA580C' },
      { name: { zh: '亮柠檬黄', en: 'Acid Lemon' }, hex: '#EAB308' },
    ],
    tips: {
      zh: [
        '短款夹克配合宽松阔腿裤，天然构建 3.5:6.5 黄金街头比例。',
        '雾霾灰与冷紫点缀平衡了机能材质的硬朗感，显得清爽克制。',
        '若切换正式演示场合，将内搭替换为浅蓝牛津衬衫即可秒变 Smart Casual。',
      ],
      en: [
        'Cropped outer shell over wide-leg trousers naturally creates a 3.5:6.5 silhouette.',
        'Slate mist + periwinkle accents soften technical fabrics for a clean modern look.',
        'Swap the inner tee for a crisp blue oxford shirt to shift into Smart Casual.',
      ],
    },
  },
  {
    id: 'spring-resort',
    name: { zh: '暖春度假光感', en: 'Bright Spring Resort' },
    archetype: { zh: '高明度暖色 · 周末社交', en: 'High-Clarity Warm · Weekend' },
    season: { zh: '净春型 (Clear Spring)', en: 'Clear Spring' },
    silhouetteType: { zh: '柔直轻盈轮廓', en: 'Breezy Straight Line' },
    proportionRatio: '4 : 6 (Fluid)',
    score: 86,
    subScores: { color: 91, silhouette: 83, occasion: 85 },
    garmentColors: {
      outer: '#0D9488',
      inner: '#FFFBEB',
      bottom: '#D6D3D1',
      accent: '#FB7185',
    },
    bestSwatches: [
      { name: { zh: '松石青', en: 'Turquoise' }, hex: '#0D9488' },
      { name: { zh: '珊瑚粉', en: 'Coral' }, hex: '#FB7185' },
      { name: { zh: '象牙白', en: 'Ivory' }, hex: '#FEF3C7' },
      { name: { zh: '暖金杏', en: 'Apricot' }, hex: '#F59E0B' },
    ],
    avoidSwatches: [
      { name: { zh: '炭墨黑', en: 'Jet Black' }, hex: '#09090B' },
      { name: { zh: '深泥灰', en: 'Mud Gray' }, hex: '#57534E' },
    ],
    tips: {
      zh: [
        '松石青与象牙白的高明度组合极具活力，显著衬托净春型通透感。',
        '下装浅灰卡其略微偏冷，若改为暖米白亚麻裤整体和谐度可跃升至 94+。',
        '小面积珊瑚色配饰可作为视觉锚点，避免上半身色彩过于单一。',
      ],
      en: [
        'Turquoise and warm ivory deliver the crisp brightness Clear Spring palettes thrive on.',
        'Switching the light gray trouser to warm cream linen boosts harmony above 94.',
        'A subtle coral accessory creates an energizing focal point without overpowering.',
      ],
    },
  },
];

interface ProviderConfig {
  id: 'openai' | 'gemini' | 'claude';
  name: string;
  model: string;
  latencyMs: number;
  costPer1k: string;
  enabled: boolean;
  status: 'healthy' | 'outage';
}

interface AuditEntry {
  id: string;
  time: string;
  actor: string;
  role: string;
  twoFa: boolean;
  action: Localized<string>;
  level: 'info' | 'warn' | 'success';
}

type PspId = 'stripe' | 'paypal' | 'airwallex';

const PSP_DETAILS: Record<
  PspId,
  {
    name: string;
    regions: Localized<string>;
    currencies: string;
    fee: string;
    webhookLatency: string;
    settlement: Localized<string>;
  }
> = {
  stripe: {
    name: 'Stripe',
    regions: { zh: '北美 / 欧洲 / 全球信用卡 & Apple Pay', en: 'US / EU / Global Cards & Apple Pay' },
    currencies: 'USD · EUR · GBP · AUD',
    fee: '2.9% + $0.30',
    webhookLatency: '142 ms',
    settlement: { zh: 'T+2 自动对账', en: 'T+2 Auto-Reconcile' },
  },
  paypal: {
    name: 'PayPal',
    regions: { zh: '欧美订阅用户高转化钱包通道', en: 'High-conversion US/EU Wallet Checkout' },
    currencies: 'USD · EUR · CAD · JPY',
    fee: '3.49% + $0.49',
    webhookLatency: '218 ms',
    settlement: { zh: '实时余额入账', en: 'Instant Wallet Credit' },
  },
  airwallex: {
    name: 'Airwallex',
    regions: { zh: '亚太 / 跨境多币种收单 & 本地支付', en: 'APAC / Cross-Border Multi-Currency' },
    currencies: 'USD · HKD · SGD · CNY · AUD',
    fee: '2.4% + FX 0.5%',
    webhookLatency: '168 ms',
    settlement: { zh: '多币种同币结算零汇损', en: 'Like-for-like FX Settlement' },
  },
};

function nowStamp() {
  return new Date().toTimeString().slice(0, 8);
}

export const KStylerDemo: React.FC = () => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'style-lab' | 'ops-router'>('style-lab');

  // Tab 1: AI Style Lab state
  const [selectedId, setSelectedId] = useState<string>(PERSONAS[0].id);
  const [scanning, setScanning] = useState(false);
  const [scannedId, setScannedId] = useState<string>(PERSONAS[0].id);

  const selectedPersona = PERSONAS.find((p) => p.id === selectedId) ?? PERSONAS[0];
  const displayResult = scannedId === selectedId && !scanning;

  const handleStartScan = () => {
    setScanning(true);
    window.setTimeout(() => {
      setScanning(false);
      setScannedId(selectedId);
    }, 1150);
  };

  // Tab 2: Dynamic AI Provider Router & Ops Console state
  const [providers, setProviders] = useState<ProviderConfig[]>([
    {
      id: 'openai',
      name: 'OpenAI',
      model: 'gpt-4.1-vision',
      latencyMs: 680,
      costPer1k: '$0.014',
      enabled: true,
      status: 'healthy',
    },
    {
      id: 'gemini',
      name: 'Google Gemini',
      model: 'gemini-2.5-pro',
      latencyMs: 520,
      costPer1k: '$0.009',
      enabled: true,
      status: 'healthy',
    },
    {
      id: 'claude',
      name: 'Anthropic Claude',
      model: 'claude-3.7-sonnet',
      latencyMs: 740,
      costPer1k: '$0.015',
      enabled: true,
      status: 'healthy',
    },
  ]);
  const [activePsp, setActivePsp] = useState<PspId>('stripe');
  const [lastRouted, setLastRouted] = useState<{
    provider: string;
    model: string;
    latency: number;
    cost: string;
    fallbackUsed: boolean;
  }>({
    provider: 'OpenAI',
    model: 'gpt-4.1-vision',
    latency: 680,
    cost: '$0.014',
    fallbackUsed: false,
  });

  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: 'a1',
      time: '14:02:11',
      actor: 'jun.wu@kstyler',
      role: 'RBAC: SuperAdmin',
      twoFa: true,
      action: {
        zh: '初始化动态 AI Provider 路由策略（优先级: OpenAI → Gemini → Claude）',
        en: 'Initialized dynamic AI Provider routing policy (OpenAI → Gemini → Claude)',
      },
      level: 'info',
    },
    {
      id: 'a2',
      time: '14:05:44',
      actor: 'billing-worker',
      role: 'RBAC: Service',
      twoFa: true,
      action: {
        zh: 'Stripe Webhook 验签通过 · 触发欢迎与造型诊断邮件自动化',
        en: 'Stripe webhook verified · Triggered onboarding & style-report email automation',
      },
      level: 'success',
    },
  ]);

  const appendAudit = (action: Localized<string>, level: AuditEntry['level']) => {
    setAuditLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: nowStamp(),
        actor: 'jun.wu@kstyler',
        role: 'RBAC: Admin',
        twoFa: true,
        action,
        level,
      },
      ...prev.slice(0, 5),
    ]);
  };

  const moveProvider = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= providers.length) return;
    const next = [...providers];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setProviders(next);
    const active = next.find((p) => p.enabled && p.status === 'healthy');
    if (active) {
      setLastRouted({
        provider: active.name,
        model: active.model,
        latency: active.latencyMs,
        cost: active.costPer1k,
        fallbackUsed: false,
      });
    }
    appendAudit(
      {
        zh: `调整 AI 路由优先级：${next.map((p) => p.name).join(' → ')}`,
        en: `Reordered AI provider priority: ${next.map((p) => p.name).join(' → ')}`,
      },
      'info',
    );
  };

  const toggleProviderEnabled = (id: ProviderConfig['id']) => {
    setProviders((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, enabled: !p.enabled } : p));
      const active = next.find((p) => p.enabled && p.status === 'healthy');
      if (active) {
        setLastRouted({
          provider: active.name,
          model: active.model,
          latency: active.latencyMs,
          cost: active.costPer1k,
          fallbackUsed: false,
        });
      }
      const changed = next.find((p) => p.id === id)!;
      appendAudit(
        {
          zh: `${changed.enabled ? '启用' : '停用'} Provider: ${changed.name} (${changed.model})`,
          en: `${changed.enabled ? 'Enabled' : 'Disabled'} provider: ${changed.name} (${changed.model})`,
        },
        'info',
      );
      return next;
    });
  };

  const simulatePrimaryOutage = () => {
    const primaryIndex = providers.findIndex((p) => p.enabled && p.status === 'healthy');
    if (primaryIndex === -1) return;
    const failed = providers[primaryIndex];
    const next = providers.map((p, idx) =>
      idx === primaryIndex ? { ...p, status: 'outage' as const } : p,
    );
    const fallback = next.find((p) => p.enabled && p.status === 'healthy');
    setProviders(next);
    if (fallback) {
      setLastRouted({
        provider: fallback.name,
        model: fallback.model,
        latency: fallback.latencyMs + 42,
        cost: fallback.costPer1k,
        fallbackUsed: true,
      });
      appendAudit(
        {
          zh: `主节点 ${failed.name} 502 超时 → 42ms 内自动熔断并无缝切换至 ${fallback.name} (${fallback.model})`,
          en: `Primary ${failed.name} 502 outage → Circuit tripped in 42ms, failed over to ${fallback.name} (${fallback.model})`,
        },
        'warn',
      );
    } else {
      appendAudit(
        {
          zh: `所有启用的 AI Provider 均不可用，已触发降级静态建议缓存！`,
          en: `All enabled AI providers unavailable — serving degraded cached recommendations!`,
        },
        'warn',
      );
    }
  };

  const restoreAllProviders = () => {
    const next = providers.map((p) => ({ ...p, status: 'healthy' as const, enabled: true }));
    setProviders(next);
    const first = next[0];
    setLastRouted({
      provider: first.name,
      model: first.model,
      latency: first.latencyMs,
      cost: first.costPer1k,
      fallbackUsed: false,
    });
    appendAudit(
      {
        zh: `所有 AI Provider 健康检查恢复 200 OK，主流量切回 ${first.name}`,
        en: `All AI providers recovered 200 OK, primary traffic restored to ${first.name}`,
      },
      'success',
    );
  };

  const handleSelectPsp = (psp: PspId) => {
    setActivePsp(psp);
    appendAudit(
      {
        zh: `切换结算支付路由至 ${PSP_DETAILS[psp].name} (${PSP_DETAILS[psp].currencies})`,
        en: `Switched checkout PSP route to ${PSP_DETAILS[psp].name} (${PSP_DETAILS[psp].currencies})`,
      },
      'info',
    );
  };

  // Radial gauge geometry
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (selectedPersona.score / 100) * circumference;

  return (
    <div className="space-y-5">
      {/* Workbench Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#070B14] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('style-lab')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'style-lab'
                ? 'bg-fuchsia-500/20 text-fuchsia-200 shadow-inner ring-1 ring-fuchsia-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scan className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 1 · AI 造型诊断实验室', en: 'Tab 1 · AI Style Lab' })}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('ops-router')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'ops-router'
                ? 'bg-fuchsia-500/20 text-fuchsia-200 shadow-inner ring-1 ring-fuchsia-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 2 · 动态 AI 路由 & 运维台', en: 'Tab 2 · Dynamic AI Router & Ops' })}
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            4 Apps · Azure Container Apps
          </span>
          <span className="hidden sm:inline">Main · CRM · Marketing · Quiz</span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'style-lab' ? (
          <motion.div
            key="style-lab"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Persona selector & SVG outfit scanner */}
            <div className="space-y-4 lg:col-span-5">
              <div>
                <div className="mb-2 text-xs font-semibold text-slate-300">
                  {t({ zh: '1. 选择穿搭人设样本', en: '1. Choose a Curated Style Persona' })}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PERSONAS.map((persona) => {
                    const active = persona.id === selectedId;
                    return (
                      <button
                        key={persona.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(persona.id);
                        }}
                        className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                          active
                            ? 'border-fuchsia-400/60 bg-fuchsia-500/10 text-white'
                            : 'border-white/[0.08] bg-[#090F1D] text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold">{t(persona.name)}</span>
                          <div className="flex -space-x-1">
                            <span
                              className="h-3 w-3 rounded-full border border-black/40"
                              style={{ backgroundColor: persona.garmentColors.outer }}
                            />
                            <span
                              className="h-3 w-3 rounded-full border border-black/40"
                              style={{ backgroundColor: persona.garmentColors.accent }}
                            />
                          </div>
                        </div>
                        <div className="mt-1 truncate text-[11px] text-slate-400">
                          {t(persona.archetype)}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Stylized SVG Outfit Preview with Scanner Pass */}
              <div className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#0C1326] to-[#070B14] p-5">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                  <span>VISION-MESH · v2.4</span>
                  <span className="text-fuchsia-300">
                    {scanning
                      ? t({ zh: 'AI 骨骼与色域扫描中...', en: 'SCANNING SILHOUETTE & TONE...' })
                      : t({ zh: '就绪', en: 'READY' })}
                  </span>
                </div>

                <div className="relative mx-auto my-3 flex h-56 w-44 items-center justify-center">
                  {/* Measurement grid lines */}
                  <div className="pointer-events-none absolute inset-0 rounded-xl border border-dashed border-fuchsia-400/20" />
                  <div className="pointer-events-none absolute inset-x-0 top-[34%] border-t border-dotted border-sky-400/30" />
                  <div className="pointer-events-none absolute inset-x-0 top-[55%] border-t border-dotted border-fuchsia-400/35" />

                  {/* Custom Fashion Silhouette SVG */}
                  <svg viewBox="0 0 180 240" className="h-52 w-40 drop-shadow-2xl">
                    {/* Soft glow backdrop */}
                    <ellipse cx="90" cy="120" rx="64" ry="96" fill={selectedPersona.garmentColors.accent} fillOpacity="0.09" />
                    {/* Head */}
                    <circle cx="90" cy="30" r="14" fill="#E2E8F0" fillOpacity="0.9" />
                    {/* Neck */}
                    <rect x="85" y="42" width="10" height="10" rx="4" fill="#CBD5E1" />
                    {/* Inner Top */}
                    <path
                      d="M66 56 L114 56 L110 124 L70 124 Z"
                      fill={selectedPersona.garmentColors.inner}
                    />
                    {/* Outer Blazer / Jacket lapels */}
                    <path
                      d="M54 58 C56 50 74 49 82 52 L88 94 L72 132 L48 128 L52 72 Z"
                      fill={selectedPersona.garmentColors.outer}
                    />
                    <path
                      d="M126 58 C124 50 106 49 98 52 L92 94 L108 132 L132 128 L128 72 Z"
                      fill={selectedPersona.garmentColors.outer}
                    />
                    {/* Accent scarf/belt */}
                    <rect
                      x="69"
                      y="118"
                      width="42"
                      height="6"
                      rx="3"
                      fill={selectedPersona.garmentColors.accent}
                    />
                    {/* Trousers / Bottom */}
                    <path
                      d="M68 124 L112 124 L116 218 L94 218 L90 156 L86 218 L64 218 Z"
                      fill={selectedPersona.garmentColors.bottom}
                    />
                    {/* AI landmark nodes */}
                    <circle cx="56" cy="60" r="3" fill="#38BDF8" />
                    <circle cx="124" cy="60" r="3" fill="#38BDF8" />
                    <circle cx="90" cy="121" r="3.5" fill="#E879F9" />
                    <circle cx="75" cy="216" r="2.5" fill="#34D399" />
                    <circle cx="105" cy="216" r="2.5" fill="#34D399" />
                  </svg>

                  {/* Animated Scanner Bar */}
                  {scanning && (
                    <div className="animate-scan-sweep pointer-events-none absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-fuchsia-400 to-transparent shadow-[0_0_24px_6px_rgba(232,121,249,0.65)]" />
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleStartScan}
                  disabled={scanning}
                  className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-fuchsia-500 to-indigo-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-fuchsia-500/20 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                >
                  {scanning ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      {t({ zh: '正在运行 AI 形象扫描...', en: 'Running AI Style Scan...' })}
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {t({ zh: '开始 AI 扫描诊断', en: 'Start AI Scan' })}
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right: Diagnostic Output */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-7">
              {!displayResult ? (
                <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-fuchsia-400/30 bg-[#090F1D]/80 p-8 text-center">
                  <Sparkles className="h-8 w-8 text-fuchsia-400" />
                  <p className="mt-3 text-sm font-medium text-slate-200">
                    {scanning
                      ? t({
                          zh: '正在分析四季色彩色域、肩腰比与场合匹配度...',
                          en: 'Analyzing seasonal color undertones, proportion ratio & occasion fit...',
                        })
                      : t({
                          zh: '已切换造型样本，点击左侧「开始 AI 扫描诊断」生成最新报告',
                          en: 'Persona switched — click "Start AI Scan" to generate fresh diagnostics',
                        })}
                  </p>
                </div>
              ) : (
                <>
                  {/* Top metrics & radial gauge */}
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                    {/* Radial Harmony Score */}
                    <div className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 sm:col-span-5">
                      <div className="relative h-24 w-24 shrink-0">
                        <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                          <circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="none"
                            stroke="rgba(255,255,255,0.08)"
                            strokeWidth="8"
                          />
                          <motion.circle
                            cx="50"
                            cy="50"
                            r={radius}
                            fill="none"
                            stroke="url(#ks-score)"
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={circumference}
                            initial={{ strokeDashoffset: circumference }}
                            animate={{ strokeDashoffset: dashOffset }}
                            transition={{ duration: 0.7, ease: 'easeOut' }}
                          />
                          <defs>
                            <linearGradient id="ks-score" x1="0" y1="0" x2="1" y2="1">
                              <stop offset="0%" stopColor="#E879F9" />
                              <stop offset="100%" stopColor="#38BDF8" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-display text-2xl font-bold text-white">
                            {selectedPersona.score}
                          </span>
                          <span className="font-mono text-[10px] text-slate-400">/ 100</span>
                        </div>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        <div className="font-semibold text-white">
                          {t({ zh: '穿搭和谐度评分', en: 'Outfit Harmony Score' })}
                        </div>
                        <div className="space-y-1 text-[11px] text-slate-400">
                          <div className="flex justify-between gap-3">
                            <span>{t({ zh: '色彩协调', en: 'Color' })}</span>
                            <span className="font-mono text-fuchsia-300">
                              {selectedPersona.subScores.color}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span>{t({ zh: '廓形比例', en: 'Silhouette' })}</span>
                            <span className="font-mono text-sky-300">
                              {selectedPersona.subScores.silhouette}
                            </span>
                          </div>
                          <div className="flex justify-between gap-3">
                            <span>{t({ zh: '场合匹配', en: 'Occasion' })}</span>
                            <span className="font-mono text-emerald-300">
                              {selectedPersona.subScores.occasion}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Silhouette & Proportion */}
                    <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 sm:col-span-7">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-300">
                          {t({ zh: '季型与体型比例解析', en: 'Seasonal & Proportion Metrics' })}
                        </span>
                        <span className="rounded-md bg-fuchsia-500/15 px-2 py-0.5 font-mono text-[11px] text-fuchsia-300">
                          {t(selectedPersona.season)}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {t({ zh: '识别廓形', en: 'Silhouette' })}
                          </div>
                          <div className="mt-1 text-xs font-semibold text-white">
                            {t(selectedPersona.silhouetteType)}
                          </div>
                        </div>
                        <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                          <div className="text-[11px] text-slate-400">
                            {t({ zh: '视觉腰线比', en: 'Proportion Ratio' })}
                          </div>
                          <div className="mt-1 font-mono text-xs font-semibold text-sky-300">
                            {selectedPersona.proportionRatio}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Color Palette Swatches */}
                  <div className="grid grid-cols-1 gap-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 sm:grid-cols-2">
                    <div>
                      <div className="text-xs font-semibold text-emerald-300">
                        {t({ zh: '推荐本命色盘 (Best Swatches)', en: 'Best Color Swatches' })}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {selectedPersona.bestSwatches.map((sw) => (
                          <div
                            key={sw.hex}
                            className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2 py-1"
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full ring-1 ring-white/20"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <span className="text-[11px] text-slate-200">{t(sw.name)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-rose-300">
                        {t({ zh: '建议规避色 (Avoid Swatches)', en: 'Avoid Swatches' })}
                      </div>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {selectedPersona.avoidSwatches.map((sw) => (
                          <div
                            key={sw.hex}
                            className="flex items-center gap-1.5 rounded-lg border border-rose-500/20 bg-rose-500/5 px-2 py-1"
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full opacity-75 ring-1 ring-white/20"
                              style={{ backgroundColor: sw.hex }}
                            />
                            <span className="text-[11px] text-slate-300 line-through">
                              {t(sw.name)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* AI Styling Suggestions */}
                  <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
                        <Sparkles className="h-3.5 w-3.5 text-fuchsia-400" />
                        {t({ zh: 'AI 造型师优化建议', en: 'AI Styling Suggestions' })}
                      </div>
                      <a
                        href="https://mykstyler.com"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-fuchsia-300 hover:underline"
                      >
                        mykstyler.com
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                    <ul className="mt-2.5 space-y-2">
                      {t(selectedPersona.tips).map((tip, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-300">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-fuchsia-400" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="ops-router"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Dynamic LLM Provider Priority & Failover */}
            <div className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    {t({ zh: '动态 AI Provider 路由编排', en: 'Dynamic AI Provider Router' })}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {t({
                      zh: '调整优先级或注入主节点故障，观察零停机自动熔断切换',
                      en: 'Reorder priority or trigger a primary outage to test zero-downtime failover',
                    })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={simulatePrimaryOutage}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-3 py-1.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/25 cursor-pointer"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t({ zh: '模拟主 Provider 故障', en: 'Simulate Primary Outage' })}
                  </button>
                  <button
                    type="button"
                    onClick={restoreAllProviders}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:bg-white/[0.08] cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t({ zh: '全部恢复', en: 'Restore All' })}
                  </button>
                </div>
              </div>

              {/* Provider Priority List */}
              <div className="space-y-2.5">
                {providers.map((p, idx) => {
                  const isServing =
                    p.enabled &&
                    p.status === 'healthy' &&
                    providers.findIndex((item) => item.enabled && item.status === 'healthy') === idx;
                  return (
                    <div
                      key={p.id}
                      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3.5 transition ${
                        p.status === 'outage'
                          ? 'border-rose-500/40 bg-rose-500/10'
                          : isServing
                            ? 'border-emerald-400/45 bg-emerald-500/10'
                            : 'border-white/[0.08] bg-[#090F1D]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-6 w-6 items-center justify-center rounded-md bg-white/[0.06] font-mono text-xs font-bold text-slate-300">
                          P{idx + 1}
                        </span>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-white">{p.name}</span>
                            <span className="font-mono text-[11px] text-slate-400">{p.model}</span>
                            {isServing && (
                              <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                                ACTIVE ROUTE
                              </span>
                            )}
                            {p.status === 'outage' && (
                              <span className="rounded-full bg-rose-500/25 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-200">
                                502 OUTAGE
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-3 font-mono text-[11px] text-slate-400">
                            <span>P95: {p.latencyMs}ms</span>
                            <span>Cost: {p.costPer1k}/1k tok</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => moveProvider(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move priority up"
                          className="rounded-lg border border-white/[0.08] bg-white/[0.04] p-1.5 text-slate-300 transition hover:bg-white/[0.1] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveProvider(idx, 1)}
                          disabled={idx === providers.length - 1}
                          aria-label="Move priority down"
                          className="rounded-lg border border-white/[0.08] bg-white/[0.04] p-1.5 text-slate-300 transition hover:bg-white/[0.1] disabled:opacity-30 cursor-pointer"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleProviderEnabled(p.id)}
                          className={`ml-1 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
                            p.enabled
                              ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200'
                              : 'border-white/[0.08] bg-white/[0.03] text-slate-500'
                          }`}
                        >
                          {p.enabled ? 'ON' : 'OFF'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Active Telemetry Bar */}
              <div className="grid grid-cols-3 gap-3 rounded-xl border border-white/[0.08] bg-[#090F1D] p-3.5">
                <div>
                  <div className="text-[11px] text-slate-400">
                    {t({ zh: '当前命中节点', en: 'Serving Provider' })}
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Zap className="h-3.5 w-3.5 text-fuchsia-400" />
                    {lastRouted.provider}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">
                    {t({ zh: '端到端延迟', en: 'E2E Latency' })}
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-sky-300">
                    {lastRouted.latency} ms{' '}
                    {lastRouted.fallbackUsed && (
                      <span className="text-[10px] text-amber-300">(failover)</span>
                    )}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] text-slate-400">
                    {t({ zh: '估算单次成本', en: 'Est. Token Cost' })}
                  </div>
                  <div className="mt-1 font-mono text-xs font-semibold text-emerald-300">
                    {lastRouted.cost}
                  </div>
                </div>
              </div>

              {/* Multi-PSP Checkout Switcher */}
              <div className="rounded-xl border border-white/[0.08] bg-[#090F1D] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-semibold text-white">
                    <CreditCard className="h-3.5 w-3.5 text-fuchsia-400" />
                    {t({ zh: '多支付网关动态切换 (Multi-PSP)', en: 'Multi-PSP Checkout Switcher' })}
                  </div>
                  <div className="flex gap-1.5">
                    {(['stripe', 'paypal', 'airwallex'] as PspId[]).map((psp) => (
                      <button
                        key={psp}
                        type="button"
                        onClick={() => handleSelectPsp(psp)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                          activePsp === psp
                            ? 'border-fuchsia-400/50 bg-fuchsia-500/20 text-fuchsia-100'
                            : 'border-white/[0.08] bg-white/[0.03] text-slate-400 hover:text-white'
                        }`}
                      >
                        {PSP_DETAILS[psp].name}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">{t({ zh: '覆盖区域', en: 'Coverage' })}</div>
                    <div className="mt-0.5 text-[11px] text-slate-200">{t(PSP_DETAILS[activePsp].regions)}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">{t({ zh: '币种', en: 'Currencies' })}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-sky-300">{PSP_DETAILS[activePsp].currencies}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">{t({ zh: '费率 / Webhook', en: 'Fee / Webhook' })}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-emerald-300">
                      {PSP_DETAILS[activePsp].fee} · {PSP_DETAILS[activePsp].webhookLatency}
                    </div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">{t({ zh: '结算策略', en: 'Settlement' })}</div>
                    <div className="mt-0.5 text-[11px] text-slate-200">{t(PSP_DETAILS[activePsp].settlement)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: RBAC / 2FA Live Audit Logs */}
            <div className="flex flex-col rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-5">
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-fuchsia-400" />
                  <span className="text-xs font-semibold text-white">
                    {t({ zh: '实时安全审计日志 (Audit Trail)', en: 'Live Security Audit Log' })}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    RBAC
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-md border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                    <Lock className="h-3 w-3" />
                    2FA
                  </span>
                </div>
              </div>

              <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
                {auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className={`rounded-xl border p-3 text-xs ${
                      log.level === 'warn'
                        ? 'border-amber-400/30 bg-amber-500/10'
                        : log.level === 'success'
                          ? 'border-emerald-400/25 bg-emerald-500/5'
                          : 'border-white/[0.06] bg-white/[0.02]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-slate-400">
                      <span>{log.time}</span>
                      <span className="text-slate-300">{log.actor}</span>
                      <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-slate-300">
                        {log.role}
                      </span>
                    </div>
                    <p className="mt-1.5 leading-relaxed text-slate-200">{t(log.action)}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
