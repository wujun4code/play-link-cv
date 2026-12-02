import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  ArrowsClockwise,
  Camera,
  CheckCircle,
  CreditCard,
  GitBranch,
  Globe,
  House,
  Lightning,
  Lock,
  MagicWand,
  Palette,
  Play,
  Pulse,
  Robot,
  Scan,
  ShieldCheck,
  Sliders,
  Stack,
  TShirt,
  User,
  Warning,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

type SwnType = 'Straight' | 'Wave' | 'Natural';
type GarmentCut = 'structured' | 'fitted' | 'relaxed' | 'draped' | 'oversized' | 'cropped';

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

const CUT_BY_SWN: Record<SwnType, Record<GarmentCut, number>> = {
  Straight: {
    structured: 92,
    relaxed: 80,
    fitted: 70,
    cropped: 70,
    draped: 55,
    oversized: 35,
  },
  Wave: {
    fitted: 88,
    draped: 85,
    relaxed: 72,
    cropped: 68,
    structured: 48,
    oversized: 25,
  },
  Natural: {
    relaxed: 95,
    oversized: 80,
    draped: 75,
    cropped: 70,
    fitted: 58,
    structured: 38,
  },
};

const SWN_META: Record<
  SwnType,
  {
    label: Localized<string>;
    desc: Localized<string>;
    season: Localized<string>;
    axes: { undertone: string; value: string; chroma: string; contrast: string };
    swatches: string[];
    bestCuts: Localized<string>;
  }
> = {
  Straight: {
    label: { zh: 'Straight 直线型骨骼', en: 'Straight (Column)' },
    desc: {
      zh: '肩背立体、纵向线条利落，最适合挺括剪裁（Structured）与干净 I 型轮廓。',
      en: 'Column proportions with clean structure; pairs best with structured tailoring and crisp vertical lines.',
    },
    season: { zh: 'Deep Winter · 深冬型', en: 'Deep Winter' },
    axes: { undertone: 'Cool', value: 'Deep', chroma: 'Clear', contrast: 'High' },
    swatches: ['#1E293B', '#F8FAFC', '#059669', '#881337'],
    bestCuts: { zh: '挺括西装 92% · 微宽松直筒 80%', en: 'Structured 92% · Relaxed 80%' },
  },
  Wave: {
    label: { zh: 'Wave 曲线型骨骼', en: 'Wave (Soft & Petite)' },
    desc: {
      zh: '轻盈柔美、重心偏下，最适合修身（Fitted）与柔顺垂坠（Draped）以抬高视觉腰线。',
      en: 'Soft and delicate frame; pairs best with fitted waists and light draped fabrics near the body.',
    },
    season: { zh: 'Light Summer · 浅夏型', en: 'Light Summer' },
    axes: { undertone: 'Cool Soft', value: 'Light', chroma: 'Muted', contrast: 'Low Med' },
    swatches: ['#94A3B8', '#FBCFE8', '#7DD3FC', '#E2E8F0'],
    bestCuts: { zh: '修身收腰 88% · 柔顺垂坠 85%', en: 'Fitted 88% · Draped 85%' },
  },
  Natural: {
    label: { zh: 'Natural 自然型骨骼', en: 'Natural (Athletic)' },
    desc: {
      zh: '骨架修长大气，天生驾驭松弛廓形（Relaxed）与大廓形叠穿（Oversized）。',
      en: 'Elongated athletic frame; relaxed silhouettes and oversized layering score highest.',
    },
    season: { zh: 'Warm Autumn · 暖秋型', en: 'Warm Autumn' },
    axes: { undertone: 'Warm', value: 'Medium', chroma: 'Muted', contrast: 'Medium' },
    swatches: ['#92400E', '#D97706', '#4D7C0F', '#E7E5E4'],
    bestCuts: { zh: '松弛廓形 95% · 廓形叠穿 80%', en: 'Relaxed 95% · Oversized 80%' },
  },
};

const CUT_LABELS: Record<GarmentCut, Localized<string>> = {
  structured: { zh: 'Structured 挺括', en: 'Structured' },
  fitted: { zh: 'Fitted 修身', en: 'Fitted' },
  relaxed: { zh: 'Relaxed 松弛', en: 'Relaxed' },
  draped: { zh: 'Draped 垂坠', en: 'Draped' },
  cropped: { zh: 'Cropped 短款', en: 'Cropped' },
  oversized: { zh: 'Oversized 大廓形', en: 'Oversized' },
};

const SHOT_KEYS = [
  { id: 'front', label: 'Front' },
  { id: 'eyes_closed', label: 'Eyes Closed' },
  { id: 'r34', label: 'Right 3/4' },
  { id: 'l34', label: 'Left 3/4' },
  { id: 'rprofile', label: 'R Profile' },
  { id: 'lprofile', label: 'L Profile' },
  { id: 'smile', label: 'Smile' },
  { id: 'cheek_neck', label: 'Cheek/Neck' },
] as const;

type RolloutMode = 'off' | 'testers' | 'everyone';
type BeautyStrategy = 'makeup_only' | 'natural' | 'soft_glow' | 'bright' | 'evening';

const BEAUTY_STRATEGIES: { id: BeautyStrategy; label: Localized<string>; finish: Localized<string> }[] = [
  { id: 'makeup_only', label: { zh: '纯妆容还原', en: 'makeup_only' }, finish: { zh: '零美颜滤镜，仅精准渲染色号', en: 'Pure shade placement, zero retouch' } },
  { id: 'natural', label: { zh: '自然通透', en: 'natural' }, finish: { zh: '韩系清透底妆与柔和提亮', en: 'Clean K beauty skin with subtle lift' } },
  { id: 'soft_glow', label: { zh: '柔光水润', en: 'soft_glow' }, finish: { zh: '颧骨水光高光与柔雾唇颊', en: 'Dewy cheekbone finish and soft lip tint' } },
  { id: 'bright', label: { zh: '明艳提气色', en: 'bright' }, finish: { zh: '高明度眼颊对比，适合镜头', en: 'Bright editorial clarity for camera' } },
  { id: 'evening', label: { zh: '晚宴氛围妆', en: 'evening' }, finish: { zh: '立体修容与浓郁唇色层次', en: 'Sculpted contour with evening lip depth' } },
];

type AiSlotId =
  | 'chat'
  | 'image'
  | 'segmentation'
  | 'outfit-detect'
  | 'outfit-score'
  | 'color-analysis'
  | 'capsule';

interface SlotConfig {
  slot: AiSlotId;
  purpose: Localized<string>;
  provider: string;
  model: string;
  source: 'system' | 'user' | 'env';
  latencyMs: number;
  status: 'healthy' | 'outage';
}

const INITIAL_SLOTS: SlotConfig[] = [
  {
    slot: 'color-analysis',
    purpose: { zh: '12 季色彩诊断与回归验证', en: '12 season color analysis' },
    provider: 'Gemini',
    model: 'gemini-2.5-pro',
    source: 'system',
    latencyMs: 640,
    status: 'healthy',
  },
  {
    slot: 'outfit-detect',
    purpose: { zh: '穿搭单品视觉拆解识别', en: 'Garment vision detection' },
    provider: 'OpenAI',
    model: 'gpt-4.1-vision',
    source: 'system',
    latencyMs: 580,
    status: 'healthy',
  },
  {
    slot: 'outfit-score',
    purpose: { zh: 'SWN 与色彩四维评分解释', en: '4D outfit scoring' },
    provider: 'Claude',
    model: 'claude-3.7-sonnet',
    source: 'system',
    latencyMs: 490,
    status: 'healthy',
  },
  {
    slot: 'image',
    purpose: { zh: '虚拟试穿与妆容前后渲染', en: 'Look render / try on' },
    provider: 'Gemini Image',
    model: 'gemini-2.5-flash-image',
    source: 'system',
    latencyMs: 1420,
    status: 'healthy',
  },
  {
    slot: 'segmentation',
    purpose: { zh: '人像与服饰语义分割掩码', en: 'Portrait & garment masking' },
    provider: 'Azure Vision',
    model: 'sam2-r2-worker',
    source: 'system',
    latencyMs: 310,
    status: 'healthy',
  },
  {
    slot: 'capsule',
    purpose: { zh: '智能衣橱胶囊组合生成', en: 'Wardrobe capsule generator' },
    provider: 'OpenAI',
    model: 'gpt-4.1-mini',
    source: 'system',
    latencyMs: 410,
    status: 'healthy',
  },
  {
    slot: 'chat',
    purpose: { zh: '造型顾问对话与报告润色', en: 'Stylist chat & report copy' },
    provider: 'Claude',
    model: 'claude-3.7-sonnet',
    source: 'system',
    latencyMs: 530,
    status: 'healthy',
  },
];

const PROVIDER_CATALOG = [
  { provider: 'OpenAI', model: 'gpt-4.1-vision', latencyMs: 580 },
  { provider: 'Gemini', model: 'gemini-2.5-pro', latencyMs: 510 },
  { provider: 'Claude', model: 'claude-3.7-sonnet', latencyMs: 540 },
  { provider: 'Azure OpenAI', model: 'gpt-4.1-eastus2', latencyMs: 460 },
];

type GeoRegion = 'US' | 'UK' | 'EU' | 'AU';
const GEO_PRICING: Record<GeoRegion, { currency: string; main: string; oto2: string; psp: string }> = {
  US: { currency: 'USD', main: '$39.00', oto2: '$29.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault v3 + Airwallex' },
  UK: { currency: 'GBP', main: '£31.00', oto2: '£23.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault v3 + Airwallex' },
  EU: { currency: 'EUR', main: '€36.00', oto2: '€27.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault v3 + Airwallex' },
  AU: { currency: 'AUD', main: 'A$59.00', oto2: 'A$44.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault v3 + Airwallex' },
};

interface AuditEntry {
  id: string;
  time: string;
  role: string;
  text: Localized<string>;
  level: 'info' | 'warn' | 'success';
}

type MobileTab = 'home' | 'outfit-check' | 'center' | 'wardrobe' | 'profile';

export const KStylerDemo: React.FC = () => {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const [surface, setSurface] = useState<'webapp' | 'crm'>('webapp');

  const [rollout, setRollout] = useState<RolloutMode>('everyone');
  const [beautyStrategy, setBeautyStrategy] = useState<BeautyStrategy>('soft_glow');
  const [slots, setSlots] = useState<SlotConfig[]>(INITIAL_SLOTS);
  const [selectedSlotId, setSelectedSlotId] = useState<AiSlotId>('outfit-detect');

  const [mobileTab, setMobileTab] = useState<MobileTab>('outfit-check');
  const [swnType, setSwnType] = useState<SwnType>('Straight');
  const [garmentCut, setGarmentCut] = useState<GarmentCut>('structured');
  const [isCheckingOutfit, setIsCheckingOutfit] = useState(false);
  const [blueprintRunning, setBlueprintRunning] = useState(false);
  const [blueprintDone, setBlueprintDone] = useState(true);

  const [geoRegion, setGeoRegion] = useState<GeoRegion>('US');
  const [paymentRail, setPaymentRail] = useState<'stripe' | 'paypal-vault-v3' | 'airwallex'>('stripe');
  const [mcpLog, setMcpLog] = useState<string>(
    'mcp_tool: get_funnel_localized_pricing({ region: "US" }) → 200 OK (quote signature verified)',
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: 'init-1',
      time: '09:40:12',
      role: '4-Role RBAC · TOTP 2FA',
      text: {
        zh: '动态 AI Provider 槽位已就绪（支持 CRM 后台热切换模型，无需重新发布应用）',
        en: 'Dynamic AI provider slots loaded (hot-swap models from CRM without redeployment)',
      },
      level: 'info',
    },
    {
      id: 'init-2',
      time: '09:42:05',
      role: 'AI Agent + Telegram',
      text: {
        zh: 'BullMQ 邮件自动化与 App Feature 灰度策略同步至 Azure Container Apps',
        en: 'BullMQ email automation & App Feature rollout synced to Azure Container Apps',
      },
      level: 'success',
    },
  ]);

  const pushAudit = (text: Localized<string>, level: AuditEntry['level'], role = 'RBAC: Owner · 2FA') => {
    setAuditLogs((prev) => [
      {
        id: `${Date.now()}-${Math.random()}`,
        time: new Date().toTimeString().slice(0, 8),
        role,
        text,
        level,
      },
      ...prev.slice(0, 5),
    ]);
  };

  const cutScore = CUT_BY_SWN[swnType][garmentCut];
  const colorScore = swnType === 'Straight' ? 94 : swnType === 'Wave' ? 91 : 93;
  const silhouetteScore = Math.min(98, Math.round(cutScore * 0.72 + 24));
  const occasionScore = garmentCut === 'oversized' && swnType !== 'Natural' ? 68 : 90;
  const totalOutfitPercent = Math.round((cutScore + colorScore + silhouetteScore + occasionScore) / 4);

  const selectedSlot = slots.find((s) => s.slot === selectedSlotId) ?? slots[0];
  const centerIsBlueprint = rollout !== 'off';

  const handleRunOutfitCheck = () => {
    if (isCheckingOutfit) return;
    setIsCheckingOutfit(true);
    window.setTimeout(() => {
      setIsCheckingOutfit(false);
    }, 850);
  };

  const handleRunBlueprintJob = () => {
    if (blueprintRunning) return;
    setBlueprintRunning(true);
    setBlueprintDone(false);
    window.setTimeout(() => {
      setBlueprintRunning(false);
      setBlueprintDone(true);
    }, 1050);
  };

  const handleSwitchSlotProvider = (providerName: string, model: string, latencyMs: number) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.slot === selectedSlotId
          ? { ...s, provider: providerName, model, latencyMs, status: 'healthy' }
          : s,
      ),
    );
    pushAudit(
      {
        zh: `更新槽位 [${selectedSlotId}] → ${providerName} (${model})，并广播清空 45s Redis 缓存`,
        en: `Updated slot [${selectedSlotId}] → ${providerName} (${model}) and invalidated 45s Redis cache`,
      },
      'success',
    );
  };

  const handleToggleUserOverride = () => {
    const nextSource = selectedSlot.source === 'user' ? 'system' : 'user';
    setSlots((prev) =>
      prev.map((s) => (s.slot === selectedSlotId ? { ...s, source: nextSource } : s)),
    );
    pushAudit(
      {
        zh: `槽位 [${selectedSlotId}] 路由优先级切换为 ${nextSource === 'user' ? 'User Override（测试用户级覆写）' : 'System Active（全局生效）'}`,
        en: `Slot [${selectedSlotId}] resolution switched to ${nextSource === 'user' ? 'User Override' : 'System Active'}`,
      },
      'info',
    );
  };

  const handleSimulateSlotOutage = () => {
    setSlots((prev) =>
      prev.map((s) =>
        s.slot === selectedSlotId
          ? {
              ...s,
              status: 'outage',
              source: 'env',
              provider: 'Env Fallback (Azure)',
              model: 'gpt-4.1-fallback',
              latencyMs: s.latencyMs + 65,
            }
          : s,
      ),
    );
    pushAudit(
      {
        zh: `槽位 [${selectedSlotId}] 主 Provider 超时 → 自动降级至 envFallback 并写入 AI Audit Queue`,
        en: `Slot [${selectedSlotId}] primary timeout → Degraded to envFallback and logged to AI Audit Queue`,
      },
      'warn',
    );
  };

  const handleChangeRollout = (next: RolloutMode) => {
    setRollout(next);
    pushAudit(
      {
        zh: `POST /api/admin/features/makeup-blueprint → rollout=${next}（Web App 第 3 Tab 已实时联动切换）`,
        en: `POST /api/admin/features/makeup-blueprint → rollout=${next} (Web App 3rd tab updated live)`,
      },
      'success',
    );
  };

  const handleChangeBeautyStrategy = (next: BeautyStrategy) => {
    setBeautyStrategy(next);
    pushAudit(
      {
        zh: `更新 MakeUp Blueprint 渲染策略 beautyStrategy=${next}`,
        en: `Updated MakeUp Blueprint render strategy: beautyStrategy=${next}`,
      },
      'info',
    );
  };

  const handleRunMcpTool = (tool: 'funnel' | 'pricing' | 'analytics') => {
    if (tool === 'funnel') {
      setMcpLog(
        `mcp_tool: funnel_authoring.publish_release({ funnel: "kstyle-quiz-oto2", nodes: 14, abVariant: "B" }) → 200 OK`,
      );
    } else if (tool === 'pricing') {
      setMcpLog(
        `mcp_tool: localized_pricing.quote({ region: "${geoRegion}", main: "${GEO_PRICING[geoRegion].main}", oto2: "${GEO_PRICING[geoRegion].oto2}" }) → signed`,
      );
    } else {
      setMcpLog(
        `mcp_tool: ops_tools.health_snapshot({ slotsActive: 7, emailAutomation: "bullmq-ready", telegramWorkflow: "connected" }) → 200 OK`,
      );
    }
    pushAudit(
      {
        zh: `AI Agent 通过 MCP Server 调用工具 [${tool}]（受 MCP API Key 鉴权保护）`,
        en: `AI Agent invoked MCP Server tool [${tool}] (authenticated via scoped MCP key)`,
      },
      'info',
      'MCP Agent Key',
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Surface Switcher (12px outer - 4px padding = 8px inner radius) */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#141415] p-1">
          <button
            type="button"
            onClick={() => setSurface('webapp')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              surface === 'webapp'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <Scan size={16} weight="regular" className={surface === 'webapp' ? 'text-[#5B9BD5]' : 'text-[#85858B]'} />
            <span>{t({ zh: 'KStyler Web App · 5 Tab 移动应用', en: 'KStyler Web App · 5 tab client' })}</span>
          </button>
          <button
            type="button"
            onClick={() => setSurface('crm')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              surface === 'crm'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <Stack size={16} weight="regular" className={surface === 'crm' ? 'text-[#5B9BD5]' : 'text-[#85858B]'} />
            <span>{t({ zh: 'KStyler CRM / CMS · AI 路由与灰度', en: 'KStyler CRM / CMS control plane' })}</span>
          </button>
        </div>

        <div className="caption-5 flex flex-wrap items-center gap-3 font-mono text-[#85858B]">
          <span className="inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-1 text-[#A1A1A6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
            <span>CRM → App sync: MakeUp={rollout}</span>
          </span>
          <a
            href="https://mykstyler.com"
            target="_blank"
            rel="noreferrer"
            className="focus-ring inline-flex items-center gap-1 rounded px-1 py-0.5 text-[#A1A1A6] transition-colors duration-300 hover:text-[#EDEDED]"
          >
            <span>mykstyler.com</span>
            <ArrowUpRight size={14} weight="regular" />
          </a>
        </div>
      </div>

      <div className="h-px bg-white/[0.08]" />

      <AnimatePresence mode="wait">
        {surface === 'webapp' ? (
          <motion.div
            key="webapp"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* LEFT: KStyler Mobile Phone-Frame Simulator */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-[360px] overflow-hidden rounded-3xl border border-white/[0.12] bg-[#141415]">
                {/* Phone Status Header */}
                <div className="flex items-center justify-between bg-[#1F1F1F] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#D86884]" />
                    <span className="title-4 text-[#EDEDED]">KStyler</span>
                    <span className="caption-5 rounded bg-[#141415] px-2 py-0.5 font-mono text-[#85858B]">
                      mobile
                    </span>
                  </div>
                  <span className="caption-5 font-mono text-[#A1A1A6]">
                    /{mobileTab === 'center' ? (centerIsBlueprint ? 'makeup-blueprint' : 'my-style') : mobileTab}
                  </span>
                </div>
                <div className="h-px bg-white/[0.08]" />

                {/* Phone Viewport Body */}
                <div className="min-h-[360px] space-y-4 p-4">
                  {mobileTab === 'outfit-check' && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="title-4 text-[#EDEDED]">
                            {t({ zh: 'Outfit Check · 穿搭四维评估', en: 'Outfit Check · 4D scoring' })}
                          </div>
                          <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                            SWN ({swnType}) × Cut ({garmentCut})
                          </div>
                        </div>
                        <div className="flex h-12 w-14 flex-col items-center justify-center rounded-xl border border-[#D86884]/40 bg-[#1F1F1F]">
                          <span className="title-2 font-mono tabular-nums text-[#EDEDED]">
                            {isCheckingOutfit ? '...' : `${totalOutfitPercent}%`}
                          </span>
                        </div>
                      </div>

                      {/* Real 4-Dimension Bars */}
                      <div className="surface-well space-y-3 rounded-xl p-3">
                        {[
                          { label: { zh: 'SWN 剪裁匹配', en: 'SWN cut fit' }, val: cutScore, bar: 'bg-[#D86884]' },
                          { label: { zh: '12 季色彩匹配', en: '12 season color' }, val: colorScore, bar: 'bg-[#5B9BD5]' },
                          { label: { zh: '廓形比例', en: 'Silhouette balance' }, val: silhouetteScore, bar: 'bg-[#4CC38A]' },
                          { label: { zh: '场合适配', en: 'Occasion fit' }, val: occasionScore, bar: 'bg-[#A1A1A6]' },
                        ].map((dim) => (
                          <div key={dim.label.en}>
                            <div className="caption-5 flex justify-between">
                              <span className="text-[#A1A1A6]">{t(dim.label)}</span>
                              <span className="font-mono tabular-nums text-[#EDEDED]">{dim.val}%</span>
                            </div>
                            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#272727]">
                              <div
                                className={`h-1.5 rounded-full transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-left ${dim.bar}`}
                                style={{ transform: `scaleX(${dim.val / 100})` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Active AI slots used for this check */}
                      <div className="caption-5 space-y-1 rounded-xl border border-white/[0.08] bg-[#1F1F1F] p-3 font-mono text-[#A1A1A6]">
                        <div className="text-[#85858B]">Live CRM slot resolution</div>
                        <div className="flex justify-between gap-2">
                          <span>outfit-detect:</span>
                          <span className="text-[#EDEDED]">
                            {slots.find((s) => s.slot === 'outfit-detect')?.model}
                          </span>
                        </div>
                        <div className="flex justify-between gap-2">
                          <span>outfit-score:</span>
                          <span className="text-[#EDEDED]">
                            {slots.find((s) => s.slot === 'outfit-score')?.model}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRunOutfitCheck}
                        disabled={isCheckingOutfit}
                        className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
                      >
                        {isCheckingOutfit ? (
                          <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                        ) : (
                          <Play size={16} weight="fill" />
                        )}
                        <span>{t({ zh: '运行 Outfit Check 扫描', en: 'Run Outfit Check scan' })}</span>
                      </button>
                    </>
                  )}

                  {mobileTab === 'center' && centerIsBlueprint && (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                            <MagicWand size={16} weight="regular" className="text-[#D86884]" />
                            <span>MakeUp Blueprint (OTO-2)</span>
                          </div>
                          <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                            rollout={rollout} · {beautyStrategy}
                          </div>
                        </div>
                        <span className="caption-5 rounded-md border border-white/[0.08] bg-[#1F1F1F] px-2 py-0.5 font-mono text-[#A1A1A6]">
                          8 shots
                        </span>
                      </div>

                      <div className="grid grid-cols-4 gap-2">
                        {SHOT_KEYS.map((shot) => (
                          <div
                            key={shot.id}
                            className="flex flex-col items-center rounded-lg border border-white/[0.08] bg-[#1F1F1F] p-2 text-center"
                          >
                            <Camera size={16} weight="regular" className="text-[#4CC38A]" />
                            <span className="caption-5 mt-1 truncate font-mono text-[#A1A1A6]">
                              {shot.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      <div className="surface-well caption-5 space-y-2 rounded-xl p-3">
                        <div className="flex items-center justify-between font-mono text-[#85858B]">
                          <span>runBlueprint() → scanPicks()</span>
                          <span className="text-[#4CC38A]">
                            {blueprintRunning ? 'Running…' : blueprintDone ? 'Complete' : 'Idle'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[#EDEDED]">
                          <span>Lip · Rom&nd Bare Grape #25</span>
                          <span className="font-mono tabular-nums text-[#D86884]">96%</span>
                        </div>
                        <div className="flex items-center justify-between text-[#EDEDED]">
                          <span>Base · NARS Light Reflecting L2</span>
                          <span className="font-mono tabular-nums text-[#5B9BD5]">94%</span>
                        </div>
                        <div className="text-[#85858B]">
                          {t(
                            BEAUTY_STRATEGIES.find((b) => b.id === beautyStrategy)?.finish ??
                              BEAUTY_STRATEGIES[0].finish,
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRunBlueprintJob}
                        disabled={blueprintRunning}
                        className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
                      >
                        <MagicWand size={16} weight="regular" />
                        <span>
                          {blueprintRunning
                            ? t({ zh: 'BullMQ 正在执行 8 图与色号扫描…', en: 'Running 8 shot & shade scan…' })
                            : t({ zh: '重跑 MakeUp Blueprint 引擎', en: 'Run MakeUp Blueprint job' })}
                        </span>
                      </button>
                    </>
                  )}

                  {mobileTab === 'center' && !centerIsBlueprint && (
                    <div className="space-y-3">
                      <div className="title-4 text-[#EDEDED]">
                        {t({ zh: 'My Style · 个人体型与色彩档案', en: 'My Style · SWN & color profile' })}
                      </div>
                      <div className="caption-5 rounded-xl border border-[#D9A043]/35 bg-[#1F1F1F] p-3 text-[#D9A043]">
                        {t({
                          zh: 'CRM 已将 MakeUp Blueprint 设为 rollout=off，第 3 Tab 自动回退为 My Style。',
                          en: 'CRM set MakeUp Blueprint rollout=off. The 3rd tab automatically fell back to My Style.',
                        })}
                      </div>
                      <div className="surface-well space-y-2 rounded-xl p-3">
                        <div className="title-4 text-[#EDEDED]">{t(SWN_META[swnType].label)}</div>
                        <div className="caption-5 text-[#A1A1A6]">{t(SWN_META[swnType].season)}</div>
                        <div className="flex gap-2 pt-1">
                          {SWN_META[swnType].swatches.map((hex) => (
                            <span
                              key={hex}
                              className="h-6 w-6 rounded-full border border-white/20"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {mobileTab === 'wardrobe' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="title-4 text-[#EDEDED]">
                          {t({ zh: 'Smart Wardrobe · 胶囊衣橱', en: 'Smart Wardrobe · Capsules' })}
                        </span>
                        <span className="caption-5 font-mono text-[#85858B]">
                          {slots.find((s) => s.slot === 'capsule')?.model}
                        </span>
                      </div>
                      <div className="space-y-2">
                        {[
                          { name: 'Seoul Executive Capsule (4 pcs)', score: '95%' },
                          { name: 'Weekend Smart Casual (3 pcs)', score: '91%' },
                          { name: 'Evening Monochromatic (3 pcs)', score: '93%' },
                        ].map((cap) => (
                          <div
                            key={cap.name}
                            className="surface-well caption-4 flex items-center justify-between rounded-xl px-3 py-2"
                          >
                            <span className="text-[#EDEDED]">{cap.name}</span>
                            <span className="font-mono tabular-nums text-[#4CC38A]">{cap.score}</span>
                          </div>
                        ))}
                      </div>
                      <p className="caption-5 text-[#85858B]">
                        {t({
                          zh: '基于用户已上传服饰与 SWN/色彩档案，由 capsule 槽位异步任务自动生成可复用胶囊组合。',
                          en: 'Generated asynchronously via the capsule AI slot from uploaded garments and SWN color profile.',
                        })}
                      </p>
                    </div>
                  )}

                  {(mobileTab === 'home' || mobileTab === 'profile') && (
                    <div className="space-y-3">
                      <div className="title-4 text-[#EDEDED]">
                        {mobileTab === 'home'
                          ? t({ zh: 'Home · 个人形象总览', en: 'Home · Personal style hub' })
                          : t({ zh: 'Profile · 订阅权益与账号', en: 'Profile · Entitlements & sync' })}
                      </div>
                      <div className="surface-well caption-4 space-y-2 rounded-xl p-3">
                        <div className="flex justify-between">
                          <span className="text-[#85858B]">SWN body type</span>
                          <span className="text-[#EDEDED]">{swnType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#85858B]">12 season color</span>
                          <span className="text-[#EDEDED]">{t(SWN_META[swnType].season)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#85858B]">OTO-2 MakeUp</span>
                          <span className="font-mono text-[#4CC38A]">
                            {centerIsBlueprint ? 'Active' : 'Hidden by CRM'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#85858B]">Runtime</span>
                          <span className="font-mono text-[#A1A1A6]">Azure Container Apps · Postgres</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="h-px bg-white/[0.08]" />

                {/* 5-Tab Bottom Bar */}
                <div className="grid grid-cols-5 bg-[#1F1F1F] p-2">
                  {(
                    [
                      { id: 'home', label: 'Home', icon: House },
                      { id: 'outfit-check', label: 'Outfit', icon: Scan },
                      {
                        id: 'center',
                        label: centerIsBlueprint ? 'MakeUp' : 'Style',
                        icon: centerIsBlueprint ? MagicWand : Palette,
                      },
                      { id: 'wardrobe', label: 'Closet', icon: TShirt },
                      { id: 'profile', label: 'Profile', icon: User },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    const active = mobileTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setMobileTab(item.id)}
                        className={`focus-ring caption-5 flex cursor-pointer flex-col items-center gap-1 rounded-lg py-1.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          active ? 'bg-[#272727] text-[#EDEDED]' : 'text-[#85858B] hover:text-[#EDEDED]'
                        }`}
                      >
                        <Icon size={16} weight="regular" className={active ? 'text-[#D86884]' : ''} />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Real Domain Engine Inspector */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              {/* SWN Selector */}
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 text-[#EDEDED]">
                    {t({ zh: '1. SWN 骨骼体型分类引擎 (classify-swn.ts)', en: '1. SWN bone structure engine (classify-swn.ts)' })}
                  </div>
                  <span className="caption-5 font-mono text-[#85858B]">Straight / Wave / Natural</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['Straight', 'Wave', 'Natural'] as SwnType[]).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => {
                        setSwnType(type);
                        setMobileTab('outfit-check');
                      }}
                      className={`focus-ring cursor-pointer rounded-lg border p-3 text-left transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                        swnType === type
                          ? 'border-[#D86884]/60 bg-[#272727] text-[#EDEDED]'
                          : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14] hover:text-[#EDEDED]'
                      }`}
                    >
                      <div className="title-4 text-[#EDEDED]">{type}</div>
                      <div className="caption-5 mt-1 text-[#85858B]">
                        {t(SWN_META[type].season)}
                      </div>
                    </button>
                  ))}
                </div>
                <p className="body-6 text-[#A1A1A6]">{t(SWN_META[swnType].desc)}</p>
              </div>

              {/* Garment Cut × SWN Score Selector */}
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 text-[#EDEDED]">
                    {t({ zh: '2. 真实剪裁匹配矩阵 (body-matcher.ts)', en: '2. Live SWN × garment cut matrix (body-matcher.ts)' })}
                  </div>
                  <span className="caption-5 font-mono tabular-nums text-[#4CC38A]">
                    {t(SWN_META[swnType].bestCuts)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {(Object.keys(CUT_LABELS) as GarmentCut[]).map((cut) => {
                    const score = CUT_BY_SWN[swnType][cut];
                    const active = garmentCut === cut;
                    return (
                      <button
                        key={cut}
                        type="button"
                        onClick={() => {
                          setGarmentCut(cut);
                          setMobileTab('outfit-check');
                        }}
                        className={`focus-ring caption-4 flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
                          active
                            ? 'border-[#D86884]/60 bg-[#272727] text-[#EDEDED]'
                            : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14] hover:text-[#EDEDED]'
                        }`}
                      >
                        <span>{t(CUT_LABELS[cut])}</span>
                        <span
                          className={`font-mono tabular-nums ${
                            score >= 80
                              ? 'text-[#4CC38A]'
                              : score >= 65
                                ? 'text-[#5B9BD5]'
                                : 'text-[#E5484D]'
                          }`}
                        >
                          {score}%
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 12-Season Color Analysis Axes */}
              <div className="surface-raised rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Palette size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '3. 12 季色彩四轴模型', en: '3. 12 season four axis color model' })}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {SWN_META[swnType].swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full border border-white/20"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-center font-mono sm:grid-cols-4">
                  {[
                    { k: 'Undertone', v: SWN_META[swnType].axes.undertone },
                    { k: 'Value', v: SWN_META[swnType].axes.value },
                    { k: 'Chroma', v: SWN_META[swnType].axes.chroma },
                    { k: 'Contrast', v: SWN_META[swnType].axes.contrast },
                  ].map((ax) => (
                    <div key={ax.k} className="rounded-lg border border-white/[0.08] bg-[#181818] p-2">
                      <div className="caption-5 text-[#85858B]">{ax.k}</div>
                      <div className="caption-3 mt-1 text-[#EDEDED]">{ax.v}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="crm"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* LEFT: 7-Slot Dynamic AI Provider Config + Rollout Bridge + Funnel Pricing */}
            <div className="space-y-4 lg:col-span-7">
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                      <Lightning size={16} weight="regular" className="text-[#85858B]" />
                      <span>{t({ zh: '7 槽位动态 AI Provider 路由', en: '7 slot dynamic AI provider router' })}</span>
                    </div>
                    <div className="caption-5 mt-1 font-mono text-[#85858B]">
                      User Override → System Active (AES-256-GCM + 45s Redis) → Env Fallback
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateSlotOutage}
                    className="focus-ring button-xsm inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#E5484D]/40 bg-[#181818] px-3 py-2 text-[#E5484D] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98]"
                  >
                    <Warning size={16} weight="regular" />
                    <span>{t({ zh: '模拟该槽位超时降级', en: 'Simulate failover' })}</span>
                  </button>
                </div>

                {/* 7 Slot Chips */}
                <div className="flex flex-wrap gap-2">
                  {slots.map((s) => (
                    <button
                      key={s.slot}
                      type="button"
                      onClick={() => setSelectedSlotId(s.slot)}
                      className={`focus-ring caption-4 cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono transition-[background-color,border-color,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        selectedSlotId === s.slot
                          ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                          : s.status === 'outage'
                            ? 'border-[#E5484D]/50 bg-[#181818] text-[#E5484D]'
                            : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                      }`}
                    >
                      {s.slot}
                    </button>
                  ))}
                </div>

                {/* Selected Slot Detail */}
                <div className="surface-well space-y-3 rounded-xl p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="caption-4">
                      <span className="font-mono text-[#5B9BD5]">[{selectedSlot.slot}]</span>{' '}
                      <span className="text-[#EDEDED]">{t(selectedSlot.purpose)}</span>
                    </div>
                    <div className="caption-5 flex items-center gap-2 font-mono tabular-nums">
                      <span className="rounded bg-[#1F1F1F] px-2 py-0.5 text-[#A1A1A6]">
                        source: {selectedSlot.source}
                      </span>
                      <span className="text-[#4CC38A]">{selectedSlot.latencyMs} ms</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {PROVIDER_CATALOG.map((cand) => {
                      const isActive = selectedSlot.model === cand.model;
                      return (
                        <button
                          key={cand.model}
                          type="button"
                          onClick={() => handleSwitchSlotProvider(cand.provider, cand.model, cand.latencyMs)}
                          className={`focus-ring caption-5 cursor-pointer rounded-lg border px-2.5 py-1.5 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            isActive
                              ? 'border-[#4CC38A]/50 bg-[#1F1F1F] text-[#EDEDED]'
                              : 'border-white/[0.08] bg-[#181818] text-[#85858B] hover:text-[#EDEDED]'
                          }`}
                        >
                          {cand.provider} · {cand.model}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleToggleUserOverride}
                      className={`focus-ring caption-5 ml-auto cursor-pointer rounded-lg border px-2.5 py-1.5 font-mono transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        selectedSlot.source === 'user'
                          ? 'border-[#D9A043]/50 bg-[#272727] text-[#D9A043]'
                          : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6]'
                      }`}
                    >
                      User override: {selectedSlot.source === 'user' ? 'On' : 'Off'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Remote App Feature Rollout Bridge */}
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Sliders size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: 'App Features 远程灰度控制（实时联动 Web App）', en: 'Remote app feature rollout (live linked to Web App)' })}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSurface('webapp');
                      setMobileTab('center');
                    }}
                    className="focus-ring button-xsm cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-1.5 text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727]"
                  >
                    {t({ zh: '切回 Web App 查看效果 →', en: 'Inspect in Web App →' })}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="caption-5 mb-2 text-[#A1A1A6]">
                      MakeUp Blueprint rollout (3rd tab)
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {(['off', 'testers', 'everyone'] as RolloutMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleChangeRollout(mode)}
                          className={`focus-ring caption-4 cursor-pointer rounded-lg border py-2 font-mono transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                            rollout === mode
                              ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                              : 'border-white/[0.08] bg-[#181818] text-[#85858B] hover:text-[#EDEDED]'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="caption-5 mb-2 text-[#A1A1A6]">
                      beautyStrategy ({t({ zh: '渲染风格', en: 'Render finish' })})
                    </div>
                    <select
                      value={beautyStrategy}
                      onChange={(e) => handleChangeBeautyStrategy(e.target.value as BeautyStrategy)}
                      aria-label="Beauty render strategy"
                      className="focus-ring caption-4 w-full rounded-lg border border-white/[0.10] bg-[#141415] px-3 py-2 font-mono text-[#EDEDED]"
                    >
                      {BEAUTY_STRATEGIES.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.id} — {t(st.label)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Funnel Geo-Pricing + Payment Rail */}
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <GitBranch size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '漏斗多币种定价与 Stripe / PayPal Vault v3 / Airwallex 收单', en: 'Funnel pricing & Stripe / PayPal Vault v3 / Airwallex' })}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['US', 'UK', 'EU', 'AU'] as GeoRegion[]).map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setGeoRegion(reg)}
                        className={`focus-ring caption-5 inline-flex cursor-pointer items-center gap-1 rounded-md border px-2 py-1 font-mono transition-colors duration-300 ${
                          geoRegion === reg
                            ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                            : 'border-white/[0.08] bg-[#181818] text-[#85858B] hover:text-[#EDEDED]'
                        }`}
                      >
                        <Globe size={12} weight="regular" />
                        <span>{reg}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="surface-well rounded-lg p-3">
                    <div className="caption-5 text-[#85858B]">Main report ({GEO_PRICING[geoRegion].currency})</div>
                    <div className="body-4 mt-1 font-mono tabular-nums text-[#EDEDED]">{GEO_PRICING[geoRegion].main}</div>
                  </div>
                  <div className="surface-well rounded-lg p-3">
                    <div className="caption-5 text-[#85858B]">Upsell funnel</div>
                    <div className="body-4 mt-1 font-mono tabular-nums text-[#EDEDED]">{GEO_PRICING[geoRegion].oto2}</div>
                  </div>
                  <div className="surface-well rounded-lg p-3">
                    <div className="caption-5 flex items-center justify-between text-[#85858B]">
                      <span>Billing rail</span>
                      <CreditCard size={14} weight="regular" className="text-[#85858B]" />
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => setPaymentRail('stripe')}
                        className={`focus-ring caption-5 cursor-pointer rounded px-2 py-0.5 font-mono ${
                          paymentRail === 'stripe' ? 'bg-[#272727] text-[#EDEDED]' : 'text-[#85858B]'
                        }`}
                      >
                        Stripe
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentRail('paypal-vault-v3')}
                        className={`focus-ring caption-5 cursor-pointer rounded px-2 py-0.5 font-mono ${
                          paymentRail === 'paypal-vault-v3' ? 'bg-[#272727] text-[#EDEDED]' : 'text-[#85858B]'
                        }`}
                      >
                        Vault v3
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentRail('airwallex')}
                        className={`focus-ring caption-5 cursor-pointer rounded px-2 py-0.5 font-mono ${
                          paymentRail === 'airwallex' ? 'bg-[#272727] text-[#EDEDED]' : 'text-[#85858B]'
                        }`}
                      >
                        Airwallex
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: MCP Server Agent Tools + Live RBAC/2FA Audit Log */}
            <div className="flex flex-col space-y-4 lg:col-span-5">
              <div className="surface-raised space-y-3 rounded-2xl p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Robot size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '内置 MCP Server (AI Agent 运维)', en: 'Built in MCP server (AI agent ops)' })}</span>
                  </div>
                  <span className="caption-5 rounded bg-[#181818] px-2 py-0.5 font-mono text-[#85858B]">
                    @modelcontextprotocol/sdk
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('funnel')}
                    className="focus-ring caption-5 cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-1.5 font-mono text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727]"
                  >
                    funnel_authoring
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('pricing')}
                    className="focus-ring caption-5 cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-1.5 font-mono text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727]"
                  >
                    localized_pricing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('analytics')}
                    className="focus-ring caption-5 cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-1.5 font-mono text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727]"
                  >
                    analytics_tools
                  </button>
                </div>
                <div className="surface-well caption-5 rounded-xl p-3 font-mono text-[#A1A1A6]">
                  {mcpLog}
                </div>
              </div>

              <div className="surface-raised flex flex-1 flex-col rounded-2xl p-4">
                <div className="flex items-center justify-between pb-3">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Pulse size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: 'CRM 审计与 BullMQ 事件流', en: 'CRM audit & BullMQ stream' })}</span>
                  </div>
                  <div className="caption-5 flex flex-wrap items-center gap-1.5 font-mono text-[#A1A1A6]">
                    <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5">
                      <ShieldCheck size={12} weight="regular" className="text-[#4CC38A]" />
                      <span>4-Role RBAC</span>
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5">
                      <Lock size={12} weight="regular" className="text-[#5B9BD5]" />
                      <span>Invite + TOTP 2FA</span>
                    </span>
                  </div>
                </div>
                <div className="h-px bg-white/[0.08]" />

                <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className="rounded-lg border border-white/[0.08] bg-[#181818] p-3"
                    >
                      <div className="caption-5 flex items-center justify-between font-mono tabular-nums text-[#85858B]">
                        <span>{log.time}</span>
                        <span>{log.role}</span>
                      </div>
                      <p className="caption-5 mt-1 flex items-start gap-2 text-[#A1A1A6]">
                        <CheckCircle
                          size={14}
                          weight="regular"
                          className={`mt-0.5 shrink-0 ${
                            log.level === 'warn'
                              ? 'text-[#D9A043]'
                              : log.level === 'success'
                                ? 'text-[#4CC38A]'
                                : 'text-[#5B9BD5]'
                          }`}
                        />
                        <span>{t(log.text)}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
