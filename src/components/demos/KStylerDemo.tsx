import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Bot,
  Camera,
  CheckCircle2,
  CreditCard,
  ExternalLink,
  GitBranch,
  Globe,
  Home,
  Layers,
  Lock,
  Palette,
  Play,
  RefreshCw,
  Scan,
  ShieldCheck,
  Shirt,
  Sliders,
  Sparkles,
  User,
  Wand2,
  Zap,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

// Real SWN × Cut matrix grounded in kstyler-web-app/src/domain/outfit-scan/body-matcher.ts
type SwnType = 'Straight' | 'Wave' | 'Natural';
type GarmentCut = 'structured' | 'fitted' | 'relaxed' | 'draped' | 'oversized' | 'cropped';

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
      en: 'Column proportions with clean structure; shines in structured tailoring & crisp vertical lines.',
    },
    season: { zh: 'Deep Winter · 深冬型', en: 'Deep Winter' },
    axes: { undertone: 'Cool', value: 'Deep', chroma: 'Clear', contrast: 'High' },
    swatches: ['#1E293B', '#F8FAFC', '#059669', '#881337'],
    bestCuts: { zh: '挺括西装 (92%) · 微宽松直筒 (80%)', en: 'Structured (92%) · Relaxed (80%)' },
  },
  Wave: {
    label: { zh: 'Wave 曲线型骨骼', en: 'Wave (Soft & Petite)' },
    desc: {
      zh: '轻盈柔美、重心偏下，最适合修身（Fitted）与柔顺垂坠（Draped）以抬高视觉腰线。',
      en: 'Soft & delicate frame; thrives in fitted waists and light draped fabrics near the body.',
    },
    season: { zh: 'Light Summer · 浅夏型', en: 'Light Summer' },
    axes: { undertone: 'Cool-Soft', value: 'Light', chroma: 'Muted', contrast: 'Low-Med' },
    swatches: ['#94A3B8', '#FBCFE8', '#7DD3FC', '#E2E8F0'],
    bestCuts: { zh: '修身收腰 (88%) · 柔顺垂坠 (85%)', en: 'Fitted (88%) · Draped (85%)' },
  },
  Natural: {
    label: { zh: 'Natural 自然型骨骼', en: 'Natural (Athletic)' },
    desc: {
      zh: '骨架修长大气，天生驾驭松弛廓形（Relaxed）与大廓形叠穿（Oversized）。',
      en: 'Elongated athletic frame; effortless relaxed silhouettes & oversized layering score highest.',
    },
    season: { zh: 'Warm Autumn · 暖秋型', en: 'Warm Autumn' },
    axes: { undertone: 'Warm', value: 'Medium', chroma: 'Muted', contrast: 'Medium' },
    swatches: ['#92400E', '#D97706', '#4D7C0F', '#E7E5E4'],
    bestCuts: { zh: '松弛廓形 (95%) · 廓形叠穿 (80%)', en: 'Relaxed (95%) · Oversized (80%)' },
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

// Real 8-shot MakeUp Blueprint capture keys from kstyler-crm/src/lib/app-features-shared.ts
const SHOT_KEYS = [
  { id: 'front', label: 'Front' },
  { id: 'eyes_closed', label: 'Eyes Closed' },
  { id: 'r34', label: 'Right 3/4' },
  { id: 'l34', label: 'Left 3/4' },
  { id: 'rprofile', label: 'R-Profile' },
  { id: 'lprofile', label: 'L-Profile' },
  { id: 'smile', label: 'Smile' },
  { id: 'cheek_neck', label: 'Cheek/Neck' },
] as const;

type RolloutMode = 'off' | 'testers' | 'everyone';
type BeautyStrategy = 'makeup_only' | 'natural' | 'soft_glow' | 'bright' | 'evening';

const BEAUTY_STRATEGIES: { id: BeautyStrategy; label: Localized<string>; finish: Localized<string> }[] = [
  { id: 'makeup_only', label: { zh: '纯妆容还原', en: 'makeup_only' }, finish: { zh: '零美颜滤镜，仅精准渲染色号', en: 'Pure shade placement, zero retouch' } },
  { id: 'natural', label: { zh: '自然通透', en: 'natural' }, finish: { zh: '韩系清透底妆 + 柔和提亮', en: 'Clean K-beauty skin + subtle lift' } },
  { id: 'soft_glow', label: { zh: '柔光水润', en: 'soft_glow' }, finish: { zh: '颧骨水光高光 + 柔雾唇颊', en: 'Dewy cheekbone glow + soft lip tint' } },
  { id: 'bright', label: { zh: '明艳提气色', en: 'bright' }, finish: { zh: '高明度眼颊对比，适合镜头', en: 'Bright editorial clarity for camera' } },
  { id: 'evening', label: { zh: '晚宴氛围妆', en: 'evening' }, finish: { zh: '立体修容 + 浓郁唇色层次', en: 'Sculpted contour + evening lip depth' } },
];

// Real 7 AI provider slots from kstyler-web-app/src/db/schema.ts (AiProviderSlot)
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
    purpose: { zh: '12 季色彩诊断与回归验证', en: '12-Season Color Analysis' },
    provider: 'Gemini',
    model: 'gemini-2.5-pro',
    source: 'system',
    latencyMs: 640,
    status: 'healthy',
  },
  {
    slot: 'outfit-detect',
    purpose: { zh: '穿搭单品视觉拆解识别', en: 'Garment Vision Detection' },
    provider: 'OpenAI',
    model: 'gpt-4.1-vision',
    source: 'system',
    latencyMs: 580,
    status: 'healthy',
  },
  {
    slot: 'outfit-score',
    purpose: { zh: 'SWN + 色彩四维评分解释', en: '4D Outfit Scoring' },
    provider: 'Claude',
    model: 'claude-3.7-sonnet',
    source: 'system',
    latencyMs: 490,
    status: 'healthy',
  },
  {
    slot: 'image',
    purpose: { zh: '虚拟试穿 / 妆容前后渲染', en: 'Look Render / Try-On' },
    provider: 'Gemini Image',
    model: 'gemini-2.5-flash-image',
    source: 'system',
    latencyMs: 1420,
    status: 'healthy',
  },
  {
    slot: 'segmentation',
    purpose: { zh: '人像与服饰语义分割掩码', en: 'Portrait & Garment Masking' },
    provider: 'Azure Vision',
    model: 'sam2-r2-worker',
    source: 'system',
    latencyMs: 310,
    status: 'healthy',
  },
  {
    slot: 'capsule',
    purpose: { zh: '智能衣橱胶囊组合生成', en: 'Wardrobe Capsule Generator' },
    provider: 'OpenAI',
    model: 'gpt-4.1-mini',
    source: 'system',
    latencyMs: 410,
    status: 'healthy',
  },
  {
    slot: 'chat',
    purpose: { zh: '造型顾问对话与报告润色', en: 'Stylist Chat & Report Copy' },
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
  US: { currency: 'USD', main: '$39.00', oto2: '$29.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault' },
  UK: { currency: 'GBP', main: '£31.00', oto2: '£23.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault' },
  EU: { currency: 'EUR', main: '€36.00', oto2: '€27.00 (OTO-2 MakeUp)', psp: 'Stripe SEPA / PayPal Vault' },
  AU: { currency: 'AUD', main: 'A$59.00', oto2: 'A$44.00 (OTO-2 MakeUp)', psp: 'Stripe + PayPal Vault' },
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
  const [surface, setSurface] = useState<'webapp' | 'crm'>('webapp');

  // Shared live state bridged between KStyler CRM/CMS (Tab 2) and KStyler Web App (Tab 1)!
  const [rollout, setRollout] = useState<RolloutMode>('everyone');
  const [beautyStrategy, setBeautyStrategy] = useState<BeautyStrategy>('soft_glow');
  const [slots, setSlots] = useState<SlotConfig[]>(INITIAL_SLOTS);
  const [selectedSlotId, setSelectedSlotId] = useState<AiSlotId>('outfit-detect');

  // Web App interactive state
  const [mobileTab, setMobileTab] = useState<MobileTab>('outfit-check');
  const [swnType, setSwnType] = useState<SwnType>('Straight');
  const [garmentCut, setGarmentCut] = useState<GarmentCut>('structured');
  const [isCheckingOutfit, setIsCheckingOutfit] = useState(false);
  const [blueprintRunning, setBlueprintRunning] = useState(false);
  const [blueprintDone, setBlueprintDone] = useState(true);

  // CRM Funnel / Pricing / MCP state
  const [geoRegion, setGeoRegion] = useState<GeoRegion>('US');
  const [paymentRail, setPaymentRail] = useState<'stripe' | 'paypal-vault'>('stripe');
  const [mcpLog, setMcpLog] = useState<string>(
    'mcp_tool: get_funnel_localized_pricing({ region: "US" }) → 200 OK (quote signature verified)',
  );
  const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([
    {
      id: 'init-1',
      time: '09:40:12',
      role: 'RBAC: Owner · 2FA',
      text: {
        zh: '已加载 7 个 AI Provider 槽位（AES-256-GCM 密文解密 · 45s Redis 缓存就绪）',
        en: 'Loaded 7 AI provider slots (AES-256-GCM decrypted · 45s Redis cache warm)',
      },
      level: 'info',
    },
    {
      id: 'init-2',
      time: '09:42:05',
      role: 'BullMQ Worker',
      text: {
        zh: 'App Feature 灰度策略同步至 Web App：MakeUp Blueprint = everyone',
        en: 'Synced App Feature rollout to Web App: MakeUp Blueprint = everyone',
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

  // Live SWN + Outfit Check calculations using real CUT_BY_SWN table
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
        en: `Updated slot [${selectedSlotId}] → ${providerName} (${model}) & invalidated 45s Redis cache`,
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
        en: `Slot [${selectedSlotId}] primary timeout → Degraded to envFallback & logged to AI Audit Queue`,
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
        `mcp_tool: analytics_tools.report_diff({ scansAnalyzed: 1100, auditQueuePending: 3, metaCapiMatch: "94.2%" }) → 200 OK`,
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
    <div className="space-y-5">
      {/* Top Surface Switcher: Real KStyler Web App <-> Real KStyler CRM/CMS */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#070B14] p-1">
          <button
            type="button"
            onClick={() => setSurface('webapp')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              surface === 'webapp'
                ? 'bg-[#f16284]/20 text-[#fda4b8] shadow-inner ring-1 ring-[#f16284]/45'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Scan className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 1 · KStyler Web App (5-Tab 移动端应用)', en: 'Tab 1 · KStyler Web App (5-Tab Client)' })}
          </button>
          <button
            type="button"
            onClick={() => setSurface('crm')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              surface === 'crm'
                ? 'bg-fuchsia-500/20 text-fuchsia-200 shadow-inner ring-1 ring-fuchsia-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 2 · KStyler CRM / CMS (AI 路由 · 灰度 · 漏斗 · MCP)', en: 'Tab 2 · KStyler CRM / CMS Control Plane' })}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#f16284]/35 bg-[#f16284]/10 px-2 py-0.5 text-[#fda4b8]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#f16284]" />
            CRM → App Live Sync: MakeUp={rollout}
          </span>
          <a
            href="https://mykstyler.com"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-fuchsia-300 hover:underline"
          >
            mykstyler.com
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {surface === 'webapp' ? (
          <motion.div
            key="webapp"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* LEFT: Authentic KStyler Mobile Phone-Frame Simulator with Liquid Glass 5-Tab Bar */}
            <div className="lg:col-span-5">
              <div className="mx-auto max-w-[360px] overflow-hidden rounded-[28px] border border-white/[0.14] bg-[#0B101D] shadow-2xl">
                {/* Phone Status Header */}
                <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#111726] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f16284]" />
                    <span className="font-display text-xs font-bold tracking-wide text-white">
                      KStyler
                    </span>
                    <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
                      phone-frame
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-[#fda4b8]">
                    /{mobileTab === 'center' ? (centerIsBlueprint ? 'makeup-blueprint' : 'my-style') : mobileTab}
                  </span>
                </div>

                {/* Phone Viewport Body */}
                <div className="min-h-[345px] space-y-3.5 p-4">
                  {mobileTab === 'outfit-check' && (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-white">
                            {t({ zh: 'Outfit Check · 穿搭四维评估', en: 'Outfit Check · 4D Scoring' })}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            SWN ({swnType}) × Cut ({garmentCut})
                          </div>
                        </div>
                        <div className="flex h-12 w-12 flex-col items-center justify-center rounded-2xl border border-[#f16284]/40 bg-[#f16284]/15">
                          <span className="font-display text-lg font-bold text-white">
                            {isCheckingOutfit ? '...' : `${totalOutfitPercent}%`}
                          </span>
                        </div>
                      </div>

                      {/* Real 4-Dimension Bars (0–100 whole-number scale from score.ts) */}
                      <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#070B14] p-3">
                        {[
                          { label: { zh: 'SWN 剪裁匹配 (CUT_BY_SWN)', en: 'SWN Cut Fit (CUT_BY_SWN)' }, val: cutScore, bar: 'bg-[#f16284]' },
                          { label: { zh: '12 季色彩匹配 (Color Matcher)', en: '12-Season Color Match' }, val: colorScore, bar: 'bg-sky-400' },
                          { label: { zh: '廓形比例 (Silhouette)', en: 'Silhouette Balance' }, val: silhouetteScore, bar: 'bg-emerald-400' },
                          { label: { zh: '场合适配 (Occasion)', en: 'Occasion Fit' }, val: occasionScore, bar: 'bg-violet-400' },
                        ].map((dim) => (
                          <div key={dim.label.en}>
                            <div className="flex justify-between text-[11px]">
                              <span className="text-slate-300">{t(dim.label)}</span>
                              <span className="font-mono font-semibold text-white">{dim.val}%</span>
                            </div>
                            <div className="mt-1 h-1.5 w-full rounded-full bg-white/[0.08]">
                              <motion.div
                                className={`h-1.5 rounded-full ${dim.bar}`}
                                initial={false}
                                animate={{ width: `${dim.val}%` }}
                                transition={{ duration: 0.35 }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Active AI slots used for this check */}
                      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-2.5 font-mono text-[10px] text-slate-300 space-y-1">
                        <div className="text-slate-400">Live CRM Slot Resolution:</div>
                        <div className="flex justify-between">
                          <span>outfit-detect:</span>
                          <span className="text-[#fda4b8]">
                            {slots.find((s) => s.slot === 'outfit-detect')?.model}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>outfit-score:</span>
                          <span className="text-sky-300">
                            {slots.find((s) => s.slot === 'outfit-score')?.model}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleRunOutfitCheck}
                        disabled={isCheckingOutfit}
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f16284] px-3 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                      >
                        {isCheckingOutfit ? (
                          <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Play className="h-3.5 w-3.5 fill-current" />
                        )}
                        {t({ zh: '运行 Outfit Check 扫描', en: 'Run Outfit Check Scan' })}
                      </button>
                    </>
                  )}

                  {mobileTab === 'center' && centerIsBlueprint && (
                    <>
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                            <Wand2 className="h-3.5 w-3.5 text-[#f16284]" />
                            MakeUp Blueprint (OTO-2)
                          </div>
                          <div className="text-[10px] text-slate-400">
                            rollout={rollout} · beautyStrategy={beautyStrategy}
                          </div>
                        </div>
                        <span className="rounded-full bg-[#f16284]/20 px-2 py-0.5 font-mono text-[10px] text-[#fda4b8]">
                          8-SHOT
                        </span>
                      </div>

                      {/* Real 8-Shot Capture Matrix */}
                      <div className="grid grid-cols-4 gap-1.5">
                        {SHOT_KEYS.map((shot) => (
                          <div
                            key={shot.id}
                            className="flex flex-col items-center rounded-lg border border-emerald-400/25 bg-emerald-500/10 py-1.5 text-center"
                          >
                            <Camera className="h-3 w-3 text-emerald-300" />
                            <span className="mt-1 font-mono text-[9px] text-emerald-100">
                              {shot.label}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* BullMQ runBlueprint() + scanPicks() output */}
                      <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3 text-[11px] space-y-1.5">
                        <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                          <span>runBlueprint() → scanPicks()</span>
                          <span className="text-emerald-300">
                            {blueprintRunning ? 'BullMQ Running...' : blueprintDone ? 'Complete' : 'Idle'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span>Lip · Rom&nd Bare Grape #25</span>
                          <span className="font-mono text-[#fda4b8]">96% match</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span>Base · NARS Light Reflecting L2</span>
                          <span className="font-mono text-sky-300">94% match</span>
                        </div>
                        <div className="text-[10px] text-slate-400">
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
                        className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#f16284] px-3 py-2 text-xs font-bold text-white transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {blueprintRunning
                          ? t({ zh: 'BullMQ 正在执行 8 图分析与色号扫描...', en: 'Running 8-Shot + Shade DB Scan...' })
                          : t({ zh: '重跑 MakeUp Blueprint 引擎', en: 'Run MakeUp Blueprint Job' })}
                      </button>
                    </>
                  )}

                  {mobileTab === 'center' && !centerIsBlueprint && (
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-white">
                        {t({ zh: 'My Style · 个人体型与色彩档案', en: 'My Style · SWN & Color Profile' })}
                      </div>
                      <div className="rounded-xl border border-amber-400/30 bg-amber-500/10 p-2.5 text-[11px] text-amber-100">
                        {t({
                          zh: 'CRM 已将 MakeUp Blueprint 设为 rollout=off，第 3 Tab 自动回退为 My Style！',
                          en: 'CRM set MakeUp Blueprint rollout=off — 3rd Tab automatically fell back to My Style!',
                        })}
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3 text-xs space-y-2">
                        <div className="font-semibold text-[#fda4b8]">{t(SWN_META[swnType].label)}</div>
                        <div className="text-slate-300">{t(SWN_META[swnType].season)}</div>
                        <div className="flex gap-2">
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
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">
                          {t({ zh: 'Smart Wardrobe · 胶囊衣橱', en: 'Smart Wardrobe · Capsules' })}
                        </span>
                        <span className="font-mono text-[10px] text-sky-300">
                          slot: {slots.find((s) => s.slot === 'capsule')?.model}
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
                            className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#070B14] px-3 py-2.5 text-xs"
                          >
                            <span className="text-slate-200">{cap.name}</span>
                            <span className="font-mono font-semibold text-emerald-300">{cap.score}</span>
                          </div>
                        ))}
                      </div>
                      <p className="text-[11px] text-slate-400">
                        {t({
                          zh: '基于用户已上传服饰与 SWN/色彩档案，由 capsule 槽位异步任务自动生成可复用胶囊组合。',
                          en: 'Generated asynchronously via the capsule AI slot using uploaded garments + SWN/color profile.',
                        })}
                      </p>
                    </div>
                  )}

                  {(mobileTab === 'home' || mobileTab === 'profile') && (
                    <div className="space-y-3">
                      <div className="text-xs font-bold text-white">
                        {mobileTab === 'home'
                          ? t({ zh: 'Home · 个人形象总览', en: 'Home · Personal Style Hub' })
                          : t({ zh: 'Profile · 订阅权益与账号', en: 'Profile · Entitlements & Sync' })}
                      </div>
                      <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3 text-xs space-y-2">
                        <div className="flex justify-between">
                          <span className="text-slate-400">SWN Body Type</span>
                          <span className="font-semibold text-white">{swnType}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">12-Season Color</span>
                          <span className="font-semibold text-[#fda4b8]">{t(SWN_META[swnType].season)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">OTO-2 MakeUp</span>
                          <span className="font-mono text-emerald-300">
                            {centerIsBlueprint ? 'ACTIVE' : 'HIDDEN BY CRM'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Storage</span>
                          <span className="font-mono text-sky-300">Cloudflare R2 + Postgres</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Liquid Glass 5-Tab Bottom Bar */}
                <div className="grid grid-cols-5 border-t border-white/[0.1] bg-[#131A2C]/95 px-1.5 py-2 backdrop-blur-md">
                  {(
                    [
                      { id: 'home', label: 'Home', icon: Home },
                      { id: 'outfit-check', label: 'Outfit', icon: Scan },
                      {
                        id: 'center',
                        label: centerIsBlueprint ? 'MakeUp' : 'MyStyle',
                        icon: centerIsBlueprint ? Wand2 : Palette,
                      },
                      { id: 'wardrobe', label: 'Closet', icon: Shirt },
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
                        className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-[10px] font-medium transition cursor-pointer ${
                          active ? 'bg-[#f16284]/20 text-[#fda4b8]' : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* RIGHT: Real Domain Engine Inspector (SWN × Cut Matrix & 12-Season Color Axes) */}
            <div className="flex flex-col justify-between space-y-4 lg:col-span-7">
              {/* SWN Selector */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white">
                    {t({ zh: '1. SWN 骨骼体型分类引擎 (domain/body-scan/classify-swn.ts)', en: '1. SWN Bone-Structure Engine (classify-swn.ts)' })}
                  </div>
                  <span className="font-mono text-[10px] text-[#fda4b8]">Straight / Wave / Natural</span>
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
                      className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                        swnType === type
                          ? 'border-[#f16284]/60 bg-[#f16284]/15 text-white'
                          : 'border-white/[0.08] bg-[#070B14] text-slate-300 hover:border-white/20'
                      }`}
                    >
                      <div className="text-xs font-bold">{type}</div>
                      <div className="mt-0.5 text-[10px] text-slate-400">
                        {t(SWN_META[type].season)}
                      </div>
                    </button>
                  ))}
                </div>
                <p className="text-xs leading-relaxed text-slate-300">{t(SWN_META[swnType].desc)}</p>
              </div>

              {/* Garment Cut × SWN Real Score Selector */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-white">
                    {t({ zh: '2. 真实剪裁匹配矩阵 (domain/outfit-scan/body-matcher.ts)', en: '2. Live SWN × Garment Cut Matrix (body-matcher.ts)' })}
                  </div>
                  <span className="font-mono text-[11px] text-emerald-300">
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
                        className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs transition cursor-pointer ${
                          active
                            ? 'border-[#f16284]/60 bg-[#f16284]/15 text-white'
                            : 'border-white/[0.08] bg-[#070B14] text-slate-300 hover:border-white/20'
                        }`}
                      >
                        <span className="font-medium">{t(CUT_LABELS[cut])}</span>
                        <span
                          className={`font-mono text-[11px] font-bold ${
                            score >= 80
                              ? 'text-emerald-300'
                              : score >= 65
                                ? 'text-sky-300'
                                : 'text-rose-300'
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
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Palette className="h-3.5 w-3.5 text-[#f16284]" />
                    {t({ zh: '3. 12 季色彩四轴模型 (Undertone / Value / Chroma / Contrast)', en: '3. 12-Season 4-Axis Color Model' })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {SWN_META[swnType].swatches.map((hex) => (
                      <span
                        key={hex}
                        className="h-4 w-4 rounded-full ring-1 ring-white/25"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-4 gap-2 text-center font-mono text-[11px]">
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">Undertone</div>
                    <div className="mt-0.5 font-semibold text-white">{SWN_META[swnType].axes.undertone}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">Value</div>
                    <div className="mt-0.5 font-semibold text-white">{SWN_META[swnType].axes.value}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">Chroma</div>
                    <div className="mt-0.5 font-semibold text-white">{SWN_META[swnType].axes.chroma}</div>
                  </div>
                  <div className="rounded-lg bg-white/[0.03] p-2">
                    <div className="text-[10px] text-slate-400">Contrast</div>
                    <div className="mt-0.5 font-semibold text-white">{SWN_META[swnType].axes.contrast}</div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="crm"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* LEFT: 7-Slot Dynamic AI Provider Config + Live App Feature Rollout Bridge */}
            <div className="space-y-4 lg:col-span-7">
              {/* 7-Slot AI Provider Routing */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Zap className="h-4 w-4 text-fuchsia-400" />
                      {t({ zh: '7 槽位动态 AI Provider 配置 (lib/ai-config/resolve.ts)', en: '7-Slot Dynamic AI Provider Router' })}
                    </div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                      Cascade: User Override → System Active (AES-256-GCM + 45s Redis) → Env Fallback
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleSimulateSlotOutage}
                    className="inline-flex items-center gap-1 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-200 transition hover:bg-rose-500/25 cursor-pointer"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t({ zh: '模拟该槽位超时降级', en: 'Simulate Slot Failover' })}
                  </button>
                </div>

                {/* 7 Slot Chips */}
                <div className="flex flex-wrap gap-1.5">
                  {slots.map((s) => (
                    <button
                      key={s.slot}
                      type="button"
                      onClick={() => setSelectedSlotId(s.slot)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
                        selectedSlotId === s.slot
                          ? 'border-fuchsia-400/60 bg-fuchsia-500/20 text-fuchsia-100'
                          : s.status === 'outage'
                            ? 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                            : 'border-white/[0.08] bg-[#070B14] text-slate-300 hover:text-white'
                      }`}
                    >
                      {s.slot}
                    </button>
                  ))}
                </div>

                {/* Selected Slot Detail & Provider Switcher */}
                <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div>
                      <span className="font-mono font-bold text-fuchsia-300">[{selectedSlot.slot}]</span>{' '}
                      <span className="text-slate-200">{t(selectedSlot.purpose)}</span>
                    </div>
                    <div className="flex items-center gap-2 font-mono text-[10px]">
                      <span className="rounded bg-white/[0.06] px-2 py-0.5 text-sky-300">
                        source: {selectedSlot.source}
                      </span>
                      <span className="text-emerald-300">{selectedSlot.latencyMs} ms</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {PROVIDER_CATALOG.map((cand) => {
                      const isActive = selectedSlot.model === cand.model;
                      return (
                        <button
                          key={cand.model}
                          type="button"
                          onClick={() => handleSwitchSlotProvider(cand.provider, cand.model, cand.latencyMs)}
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition cursor-pointer ${
                            isActive
                              ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                              : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
                          }`}
                        >
                          {cand.provider} · {cand.model}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      onClick={handleToggleUserOverride}
                      className={`ml-auto rounded-lg border px-2.5 py-1 font-mono text-[10px] font-semibold transition cursor-pointer ${
                        selectedSlot.source === 'user'
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-200'
                          : 'border-white/[0.1] bg-white/[0.03] text-slate-300'
                      }`}
                    >
                      User Override: {selectedSlot.source === 'user' ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
              </div>

              {/* Remote App Feature Rollout Bridge -> Controls Tab 1 Live! */}
              <div className="rounded-2xl border border-[#f16284]/30 bg-[#f16284]/[0.05] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Sliders className="h-4 w-4 text-[#f16284]" />
                    {t({ zh: 'App Features 远程灰度控制 (实时联动 Tab 1 Web App!)', en: 'Remote App Feature Rollout (Live-linked to Tab 1!)' })}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSurface('webapp');
                      setMobileTab('center');
                    }}
                    className="rounded-md border border-[#f16284]/40 bg-[#f16284]/15 px-2.5 py-1 text-[11px] font-semibold text-[#fda4b8] hover:bg-[#f16284]/25 cursor-pointer"
                  >
                    {t({ zh: '切回 Tab 1 看联动效果 →', en: 'See live effect in Tab 1 →' })}
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1.5 text-[11px] text-slate-300">
                      MakeUp Blueprint Rollout (3rd Tab)
                    </div>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(['off', 'testers', 'everyone'] as RolloutMode[]).map((mode) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => handleChangeRollout(mode)}
                          className={`rounded-lg border py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                            rollout === mode
                              ? 'border-[#f16284]/60 bg-[#f16284]/20 text-white'
                              : 'border-white/[0.08] bg-[#070B14] text-slate-400 hover:text-white'
                          }`}
                        >
                          {mode}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 text-[11px] text-slate-300">
                      beautyStrategy ({t({ zh: '渲染风格', en: 'Render Finish' })})
                    </div>
                    <select
                      value={beautyStrategy}
                      onChange={(e) => handleChangeBeautyStrategy(e.target.value as BeautyStrategy)}
                      aria-label="Beauty render strategy"
                      className="w-full rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1.5 font-mono text-xs text-white outline-none focus:border-[#f16284]/50"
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

              {/* Visual Funnel Builder + Geo-Pricing + Stripe/PayPal Vault */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <GitBranch className="h-4 w-4 text-sky-400" />
                    {t({ zh: '漏斗多币种定价 & Stripe / PayPal Vault 收单', en: 'Funnel Geo-Pricing & Stripe / PayPal Vault' })}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {(['US', 'UK', 'EU', 'AU'] as GeoRegion[]).map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setGeoRegion(reg)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-[10px] font-semibold transition cursor-pointer ${
                          geoRegion === reg
                            ? 'border-sky-400/50 bg-sky-500/20 text-sky-100'
                            : 'border-white/[0.08] bg-white/[0.03] text-slate-400'
                        }`}
                      >
                        <Globe className="h-2.5 w-2.5" />
                        {reg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 text-xs">
                  <div className="rounded-lg bg-[#070B14] p-2.5">
                    <div className="text-[10px] text-slate-400">Main Report ({GEO_PRICING[geoRegion].currency})</div>
                    <div className="mt-1 font-mono font-bold text-white">{GEO_PRICING[geoRegion].main}</div>
                  </div>
                  <div className="rounded-lg bg-[#070B14] p-2.5">
                    <div className="text-[10px] text-slate-400">Upsell Funnel</div>
                    <div className="mt-1 font-mono font-bold text-[#fda4b8]">{GEO_PRICING[geoRegion].oto2}</div>
                  </div>
                  <div className="rounded-lg bg-[#070B14] p-2.5">
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>Billing Rail</span>
                      <CreditCard className="h-3 w-3 text-emerald-400" />
                    </div>
                    <div className="mt-1 flex gap-1">
                      <button
                        type="button"
                        onClick={() => setPaymentRail('stripe')}
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] cursor-pointer ${
                          paymentRail === 'stripe' ? 'bg-indigo-500/25 text-indigo-200' : 'text-slate-400'
                        }`}
                      >
                        Stripe
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentRail('paypal-vault')}
                        className={`rounded px-1.5 py-0.5 font-mono text-[10px] cursor-pointer ${
                          paymentRail === 'paypal-vault' ? 'bg-sky-500/25 text-sky-200' : 'text-slate-400'
                        }`}
                      >
                        PayPal Vault
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* RIGHT: MCP Server Agent Tools + Live RBAC/2FA Audit Log */}
            <div className="flex flex-col space-y-4 lg:col-span-5">
              {/* MCP Server Integration */}
              <div className="rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Bot className="h-4 w-4 text-fuchsia-400" />
                    {t({ zh: '内置 MCP Server (供 AI Agent 运维)', en: 'Built-in MCP Server (AI Agent Ops)' })}
                  </div>
                  <span className="rounded bg-fuchsia-500/15 px-2 py-0.5 font-mono text-[10px] text-fuchsia-300">
                    @modelcontextprotocol/sdk
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('funnel')}
                    className="rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-fuchsia-400/50 cursor-pointer"
                  >
                    funnel_authoring
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('pricing')}
                    className="rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-fuchsia-400/50 cursor-pointer"
                  >
                    localized_pricing
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRunMcpTool('analytics')}
                    className="rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1 font-mono text-[10px] text-slate-200 hover:border-fuchsia-400/50 cursor-pointer"
                  >
                    analytics_tools
                  </button>
                </div>
                <div className="rounded-xl border border-fuchsia-400/20 bg-[#070B14] p-2.5 font-mono text-[10px] leading-relaxed text-fuchsia-200">
                  {mcpLog}
                </div>
              </div>

              {/* Live Security Audit Trail */}
              <div className="flex flex-1 flex-col rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4">
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Activity className="h-4 w-4 text-fuchsia-400" />
                    {t({ zh: 'CRM 审计与 BullMQ 事件流', en: 'CRM Audit & BullMQ Stream' })}
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="inline-flex items-center gap-1 rounded border border-emerald-400/30 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] text-emerald-300">
                      <ShieldCheck className="h-3 w-3" />
                      RBAC
                    </span>
                    <span className="inline-flex items-center gap-1 rounded border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] text-sky-300">
                      <Lock className="h-3 w-3" />
                      2FA
                    </span>
                  </div>
                </div>

                <div className="mt-3 flex-1 space-y-2 overflow-y-auto pr-1">
                  {auditLogs.map((log) => (
                    <div
                      key={log.id}
                      className={`rounded-xl border p-2.5 text-xs ${
                        log.level === 'warn'
                          ? 'border-amber-400/30 bg-amber-500/10'
                          : log.level === 'success'
                            ? 'border-emerald-400/25 bg-emerald-500/5'
                            : 'border-white/[0.06] bg-white/[0.02]'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[10px] text-slate-400">
                        <span>{log.time}</span>
                        <span className="text-slate-300">{log.role}</span>
                      </div>
                      <p className="mt-1 flex items-start gap-1.5 text-[11px] leading-relaxed text-slate-200">
                        <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-fuchsia-400" />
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
