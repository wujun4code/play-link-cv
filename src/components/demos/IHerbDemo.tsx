import React, { useState } from 'react';
import {
  ChatText,
  CheckCircle,
  CircleNotch,
  Coins,
  Database,
  Funnel,
  Gauge,
  Lightning,
  MagnifyingGlass,
  PaperPlaneTilt,
  ShieldCheck,
  Star,
  XCircle,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

interface ReviewPreset {
  id: string;
  label: Localized<string>;
  author: string;
  rating: number;
  text: Localized<string>;
  verifiedPurchase: boolean;
  recentSubmissionsLastMin: number;
  complianceClean: boolean;
}

const PRESETS: ReviewPreset[] = [
  {
    id: 'verified',
    label: { zh: '已购用户 5★ 好评', en: 'Verified buyer 5★' },
    author: 'Sarah K.',
    rating: 5,
    text: {
      zh: 'Omega-3 鱼油吸收很好，无鱼腥味，配料纯净，物流 4 天直达。',
      en: 'Clean Omega-3 fish oil with zero fishy aftertaste and 4 day international shipping.',
    },
    verifiedPurchase: true,
    recentSubmissionsLastMin: 0,
    complianceClean: true,
  },
  {
    id: 'unverified',
    label: { zh: '未购买账号', en: 'Unverified account' },
    author: 'Guest_9921',
    rating: 5,
    text: {
      zh: '听说这款维生素 D3 很不错，先给五星好评领个奖励。',
      en: 'Heard this Vitamin D3 is great, dropping 5 stars to collect the reward credit.',
    },
    verifiedPurchase: false,
    recentSubmissionsLastMin: 0,
    complianceClean: true,
  },
  {
    id: 'spam',
    label: { zh: '高频刷评脚本', en: 'High frequency spam' },
    author: 'BotPromo88',
    rating: 5,
    text: {
      zh: '超值推荐，使用我的优惠码 FREE999 立减，超值推荐。',
      en: 'Great deal, use my promo code FREE999 now, great deal.',
    },
    verifiedPurchase: true,
    recentSubmissionsLastMin: 14,
    complianceClean: true,
  },
  {
    id: 'compliance',
    label: { zh: '医疗夸大违规词', en: 'Compliance violation' },
    author: 'Alex M.',
    rating: 4,
    text: {
      zh: '吃了这款益生菌可以彻底治愈癌症和糖尿病。',
      en: 'This probiotic literally cures cancer and diabetes overnight, guaranteed miracle cure.',
    },
    verifiedPurchase: true,
    recentSubmissionsLastMin: 0,
    complianceClean: false,
  },
];

interface IndexedReview {
  id: string;
  author: string;
  rating: number;
  text: string;
  helpful: number;
  createdAt: number;
  timestamp: string;
  rewarded: boolean;
}

const INITIAL_ES_REVIEWS: IndexedReview[] = [
  {
    id: 'rev-1',
    author: 'Elena R.',
    rating: 5,
    text: 'Magnesium Glycinate helped my sleep quality noticeably within the first week. Gentle on the stomach.',
    helpful: 42,
    createdAt: Date.now() - 86400_000 * 3,
    timestamp: '3d ago',
    rewarded: true,
  },
  {
    id: 'rev-2',
    author: 'Kenji T.',
    rating: 4,
    text: 'Vitamin D3 + K2 softgels are tiny and easy to swallow. Packaging arrived sealed and fresh.',
    helpful: 19,
    createdAt: Date.now() - 86400_000,
    timestamp: '1d ago',
    rewarded: true,
  },
  {
    id: 'rev-3',
    author: '林女士',
    rating: 5,
    text: '这款 Omega-3 胶囊大小适中，冷链包装非常安心，复购第三瓶了。',
    helpful: 31,
    createdAt: Date.now() - 3600_000 * 5,
    timestamp: '5h ago',
    rewarded: true,
  },
];

type RuleStatus = 'idle' | 'checking' | 'pass' | 'fail';

const FORBIDDEN_PATTERNS = /(cure|cancer|miracle|治愈|癌症|根治|包治)/i;

function highlightMatch(text: string, query: string): React.ReactNode {
  if (!query.trim()) return text;
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === query.trim().toLowerCase() ? (
      <mark key={idx} className="rounded bg-[#D9A043]/30 px-0.5 text-[#EDEDED]">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

export const IHerbDemo: React.FC = () => {
  const { t, locale } = useI18n();

  const [selectedPresetId, setSelectedPresetId] = useState<string>('verified');
  const [customText, setCustomText] = useState<string>('');
  const [customRating, setCustomRating] = useState<number>(5);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  const [stepStates, setStepStates] = useState<[RuleStatus, RuleStatus, RuleStatus]>([
    'idle',
    'idle',
    'idle',
  ]);
  const [pipelineResult, setPipelineResult] = useState<{
    status: 'idle' | 'running' | 'approved' | 'rejected';
    reason?: Localized<string>;
  }>({ status: 'idle' });

  const [reviews, setReviews] = useState<IndexedReview[]>(INITIAL_ES_REVIEWS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'helpful'>('newest');

  const [rewardEventsCount, setRewardEventsCount] = useState<number>(3);
  const [activeArchView, setActiveArchView] = useState<'catalog' | 'cms'>('catalog');
  const [rmqEvents, setRmqEvents] = useState<{ id: string; msg: Localized<string>; done: boolean }[]>([
    {
      id: 'q-0',
      msg: {
        zh: 'Oplog CDC + RabbitMQ → 同步 Elasticsearch 多语言索引并触发奖励规则分发',
        en: 'Oplog CDC + RabbitMQ → Synced Elasticsearch multilingual index & dispatched reward rule',
      },
      done: true,
    },
  ]);

  const [redisCacheOn, setRedisCacheOn] = useState<boolean>(true);

  const selectedPreset = PRESETS.find((p) => p.id === selectedPresetId) ?? PRESETS[0];

  const handleSubmitReview = () => {
    if (pipelineResult.status === 'running') return;

    const textToSubmit = isCustomMode ? customText.trim() : selectedPreset.text[locale];
    if (!textToSubmit) return;

    const verifiedPurchase = isCustomMode ? true : selectedPreset.verifiedPurchase;
    const freqOk = isCustomMode ? true : selectedPreset.recentSubmissionsLastMin < 5;
    const complianceOk = isCustomMode
      ? !FORBIDDEN_PATTERNS.test(textToSubmit)
      : selectedPreset.complianceClean;

    setPipelineResult({ status: 'running' });
    setStepStates(['checking', 'idle', 'idle']);

    window.setTimeout(() => {
      if (!verifiedPurchase) {
        setStepStates(['fail', 'idle', 'idle']);
        setPipelineResult({
          status: 'rejected',
          reason: {
            zh: '规则 1 拦截 [PurchaseVerificationHandler]：未检测到该商品的已履约订单记录，拒绝入库。',
            en: 'Blocked at Rule 1 [PurchaseVerificationHandler]: No fulfilled order found for this SKU.',
          },
        });
        return;
      }
      setStepStates(['pass', 'checking', 'idle']);

      window.setTimeout(() => {
        if (!freqOk) {
          setStepStates(['pass', 'fail', 'idle']);
          setPipelineResult({
            status: 'rejected',
            reason: {
              zh: '规则 2 拦截 [FrequencyGuardHandler]：Redis 滑动窗口检测到 1 分钟内提交 14 次，判定刷评限流。',
              en: 'Blocked at Rule 2 [FrequencyGuardHandler]: Redis sliding window detected 14 req/min spam burst.',
            },
          });
          return;
        }
        setStepStates(['pass', 'pass', 'checking']);

        window.setTimeout(() => {
          if (!complianceOk) {
            setStepStates(['pass', 'pass', 'fail']);
            setPipelineResult({
              status: 'rejected',
              reason: {
                zh: '规则 3 拦截 [ComplianceCheckHandler]：触发 FDA 保健品医疗宣称敏感词库（如“治愈/癌症”），禁止发布。',
                en: 'Blocked at Rule 3 [ComplianceCheckHandler]: Triggered FDA medical claim compliance filter.',
              },
            });
            return;
          }

          setStepStates(['pass', 'pass', 'pass']);
          setPipelineResult({
            status: 'approved',
            reason: {
              zh: '责任链 3/3 全部通过。已写入 MongoDB（经 Oplog CDC + RabbitMQ 同步 Elasticsearch 多语言检索，异步分发奖励规则）。',
              en: 'All 3 chain handlers passed. Persisted to MongoDB (Oplog CDC + RabbitMQ → Elasticsearch multilingual search & async reward rule).',
            },
          });

          const newRev: IndexedReview = {
            id: `rev-${Date.now().toString().slice(-4)}`,
            author: isCustomMode ? 'You (Verified)' : selectedPreset.author,
            rating: isCustomMode ? customRating : selectedPreset.rating,
            text: textToSubmit,
            helpful: 1,
            createdAt: Date.now(),
            timestamp: locale === 'zh' ? '刚刚' : 'just now',
            rewarded: false,
          };

          setReviews((prev) => [newRev, ...prev]);

          const jobId = `rmq-${Date.now()}`;
          setRmqEvents((prev) => [
            {
              id: jobId,
              msg: {
                zh: `Oplog → RabbitMQ [ugc.rewards]: ${newRev.author} 待异步消费与 ES 索引更新…`,
                en: `Oplog → RabbitMQ [ugc.rewards]: ${newRev.author} queued for async reward & ES index…`,
              },
              done: false,
            },
            ...prev.slice(0, 3),
          ]);

          window.setTimeout(() => {
            setRewardEventsCount((c) => c + 1);
            setReviews((prev) =>
              prev.map((r) => (r.id === newRev.id ? { ...r, rewarded: true } : r)),
            );
            setRmqEvents((prev) =>
              prev.map((e) =>
                e.id === jobId
                  ? {
                      ...e,
                      done: true,
                      msg: {
                        zh: `ACK: RewardWorker 已完成 ${newRev.author} 奖励规则结算 & ES 多语言索引就绪`,
                        en: `ACK: RewardWorker settled reward rule for ${newRev.author} & ES multilingual index updated`,
                      },
                    }
                  : e,
              ),
            );
          }, 950);
        }, 420);
      }, 420);
    }, 420);
  };

  const filteredReviews = reviews
    .filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return r.text.toLowerCase().includes(q) || r.author.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      if (sortBy === 'helpful') return b.helpful - a.helpful;
      const q = searchQuery.trim().toLowerCase();
      const scoreA =
        (q && a.text.toLowerCase().includes(q) ? 50 : 0) + a.rating * 6 + a.helpful * 0.4;
      const scoreB =
        (q && b.text.toLowerCase().includes(q) ? 50 : 0) + b.rating * 6 + b.helpful * 0.4;
      return scoreB - scoreA;
    });

  const chainSteps = [
    {
      idx: 0,
      title: { zh: '1. 购买核验', en: '1. Purchase check' },
      sub: 'OrderService gRPC',
    },
    {
      idx: 1,
      title: { zh: '2. 频控限流', en: '2. Frequency guard' },
      sub: 'Redis Sliding Window',
    },
    {
      idx: 2,
      title: { zh: '3. 合规审计', en: '3. Compliance check' },
      sub: 'FDA / Policy Rules',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Catalog & PDP API (2022.11-2024.01) + Global Multi-Language CMS Strip */}
      <div className="surface-raised space-y-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveArchView('catalog')}
              className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
                activeArchView === 'catalog'
                  ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                  : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
              }`}
            >
              <Gauge size={15} weight="regular" />
              <span>{t({ zh: 'Catalog & PDP API (2022.11–2024.01)', en: 'Catalog & PDP API (2022.11–2024.01)' })}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveArchView('cms')}
              className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 transition-colors ${
                activeArchView === 'cms'
                  ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                  : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
              }`}
            >
              <Database size={15} weight="regular" />
              <span>{t({ zh: '全球多语言 CMS / 本地化流水线', en: 'Global Multi-Language CMS' })}</span>
            </button>
          </div>

          {activeArchView === 'catalog' && (
            <button
              type="button"
              onClick={() => setRedisCacheOn((v) => !v)}
              className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                redisCacheOn
                  ? 'border-[#4CC38A]/45 bg-[#272727] text-[#4CC38A]'
                  : 'border-white/[0.10] bg-[#181818] text-[#A1A1A6]'
              }`}
            >
              <Lightning size={15} weight="regular" />
              <span>Redis + Kafka: {redisCacheOn ? 'Hot' : 'Origin Fallback'}</span>
            </button>
          )}
        </div>

        {activeArchView === 'catalog' ? (
          <div className="surface-well caption-5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 font-mono text-[#A1A1A6]">
            <span>
              ASP.NET MVC/Core (Razor SSR) → Apollo GraphQL →{' '}
              <span className={redisCacheOn ? 'text-[#4CC38A]' : 'text-[#D9A043]'}>
                {redisCacheOn
                  ? 'Redis Multi-Tier Cache + Kafka Invalidation + DGraph Relations'
                  : 'Cold Origin Fan-Out (SQL Server + DGraph)'}
              </span>
            </span>
            <span className="text-[#85858B]">
              {t({ zh: '黑五峰值高并发一致性保障', en: 'Black Friday peak traffic consistency' })}
            </span>
          </div>
        ) : (
          <div className="surface-well caption-5 flex flex-wrap items-center justify-between gap-2 rounded-xl px-3 py-2 font-mono text-[#A1A1A6]">
            <span>
              ASP.NET Core → RabbitMQ → <span className="text-[#5B9BD5]">Google Translation API</span> → Review Queue → Redis Edge Publish
            </span>
            <span className="text-[#85858B]">
              {t({ zh: '事件驱动解耦翻译 / 审核 / 发布', en: 'Event-driven Translate / Review / Publish' })}
            </span>
          </div>
        )}
      </div>

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Review Submission + Chain of Responsibility */}
        <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-6">
          <div className="flex items-center justify-between gap-2 pb-3">
            <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <ChatText size={16} weight="regular" className="text-[#85858B]" />
              <span>{t({ zh: 'UGC 评论提交流水线', en: 'UGC review submission pipeline' })}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsCustomMode((v) => !v)}
              className="focus-ring caption-4 cursor-pointer rounded-lg border border-white/[0.10] bg-[#181818] px-2.5 py-1 text-[#A1A1A6] transition-colors duration-300 hover:bg-[#272727] hover:text-[#EDEDED]"
            >
              {isCustomMode
                ? t({ zh: '切回 4 个测试预设', en: 'Use 4 presets' })
                : t({ zh: '自定义输入评论', en: 'Write custom review' })}
            </button>
          </div>

          <div className="h-px bg-white/[0.08]" />

          {!isCustomMode ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`focus-ring cursor-pointer rounded-lg border p-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      selectedPresetId === preset.id
                        ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                        : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14]'
                    }`}
                  >
                    <div className="caption-3 text-[#EDEDED]">{t(preset.label)}</div>
                    <div className="caption-5 mt-1 font-mono tabular-nums text-[#85858B]">
                      {preset.author} · {preset.rating}★
                    </div>
                  </button>
                ))}
              </div>
              <div className="surface-well body-6 rounded-xl p-3 text-[#A1A1A6]">
                “{t(selectedPreset.text)}”
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="caption-4 flex items-center gap-2 text-[#A1A1A6]">
                <span>{t({ zh: '评分', en: 'Rating' })}</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCustomRating(star)}
                    className="focus-ring cursor-pointer rounded p-0.5"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      size={16}
                      weight={star <= customRating ? 'fill' : 'regular'}
                      className={star <= customRating ? 'text-[#D9A043]' : 'text-[#85858B]'}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={t({
                  zh: '输入任意评价（试着输入“治愈”或“cancer”可触发规则 3 合规拦截）',
                  en: 'Write a review (include "cure" or "cancer" to trigger Rule 3 compliance block)',
                })}
                className="focus-ring body-6 w-full rounded-xl border border-white/[0.10] bg-[#141415] p-3 text-[#EDEDED] placeholder:text-[#85858B]"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmitReview}
            disabled={pipelineResult.status === 'running' || (isCustomMode && !customText.trim())}
            className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
          >
            <PaperPlaneTilt size={16} weight="regular" />
            <span>{t({ zh: '提交评论并运行责任链', en: 'Submit review & run chain' })}</span>
          </button>

          {/* Chain of Responsibility Stepper */}
          <div className="surface-well space-y-3 rounded-xl p-4">
            <div className="caption-4 flex items-center justify-between text-[#A1A1A6]">
              <span className="flex items-center gap-2 text-[#EDEDED]">
                <ShieldCheck size={16} weight="regular" className="text-[#85858B]" />
                <span>{t({ zh: '责任链风控引擎', en: 'Chain of Responsibility evaluators' })}</span>
              </span>
              <span className="caption-5 font-mono text-[#85858B]">ASP.NET Core</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {chainSteps.map((st) => {
                const status = stepStates[st.idx];
                return (
                  <div
                    key={st.idx}
                    className={`rounded-lg border p-3 text-center transition-colors duration-300 ${
                      status === 'pass'
                        ? 'border-[#4CC38A]/50 bg-[#181818] text-[#EDEDED]'
                        : status === 'fail'
                          ? 'border-[#E5484D]/60 bg-[#181818] text-[#E5484D]'
                          : status === 'checking'
                            ? 'border-[#D9A043]/60 bg-[#1F1F1F] text-[#D9A043]'
                            : 'border-white/[0.08] bg-[#141415] text-[#85858B]'
                    }`}
                  >
                    <div className="flex justify-center">
                      {status === 'pass' && <CheckCircle size={16} weight="regular" className="text-[#4CC38A]" />}
                      {status === 'fail' && <XCircle size={16} weight="regular" className="text-[#E5484D]" />}
                      {status === 'checking' && <CircleNotch size={16} weight="regular" className="animate-spin text-[#D9A043]" />}
                      {status === 'idle' && <Funnel size={16} weight="regular" className="text-[#85858B]" />}
                    </div>
                    <div className="caption-4 mt-2">{t(st.title)}</div>
                    <div className="caption-5 mt-0.5 font-mono text-[#85858B]">{st.sub}</div>
                  </div>
                );
              })}
            </div>

            {pipelineResult.reason && (
              <div
                className={`caption-5 rounded-lg border bg-[#181818] p-3 ${
                  pipelineResult.status === 'approved'
                    ? 'border-[#4CC38A]/40 text-[#4CC38A]'
                    : 'border-[#E5484D]/40 text-[#E5484D]'
                }`}
              >
                {t(pipelineResult.reason)}
              </div>
            )}
          </div>

          {/* RabbitMQ Async Reward Queue */}
          <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="title-5 flex items-center gap-2 text-[#EDEDED]">
                <Coins size={16} weight="regular" className="text-[#D9A043]" />
                <span>{t({ zh: 'RabbitMQ 异步激励发奖队列', en: 'RabbitMQ async reward worker' })}</span>
              </span>
              <span className="caption-4 rounded bg-[#141415] px-2 py-0.5 font-mono tabular-nums text-[#4CC38A]">
                {rewardEventsCount} {t({ zh: '条规则已结算', en: 'rules settled' })}
              </span>
            </div>
            <div className="mt-3 space-y-2">
              {rmqEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="caption-5 flex items-center gap-2 rounded-lg border border-white/[0.06] bg-[#141415] px-3 py-2 font-mono text-[#A1A1A6]"
                >
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      ev.done ? 'bg-[#4CC38A]' : 'bg-[#D9A043]'
                    }`}
                  />
                  <span className="truncate">{t(ev.msg)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: MongoDB -> Elasticsearch Live Search & Ranking */}
        <div className="surface-raised flex flex-col space-y-4 rounded-2xl p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
              <Database size={16} weight="regular" className="text-[#85858B]" />
              <span>{t({ zh: 'MongoDB Oplog → Elasticsearch 多语言检索', en: 'MongoDB Oplog → Elasticsearch multilingual search' })}</span>
            </div>
            <span className="caption-5 font-mono tabular-nums text-[#4CC38A]">
              {filteredReviews.length} {t({ zh: '条已索引', en: 'indexed docs' })}
            </span>
          </div>

          <div className="h-px bg-white/[0.08]" />

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap gap-2">
            <div className="relative min-w-[160px] flex-1">
              <MagnifyingGlass
                size={16}
                weight="regular"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[#85858B]"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t({ zh: '搜索关键词高亮 (如 Omega-3 / sleep)', en: 'Search with keyword highlight' })}
                className="focus-ring caption-4 w-full rounded-lg border border-white/[0.10] bg-[#141415] py-2 pr-3 pl-9 text-[#EDEDED] placeholder:text-[#85858B]"
              />
            </div>

            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#141415] p-1">
              {(
                [
                  { id: 'relevance', label: { zh: '相关度', en: 'Relevance' } },
                  { id: 'newest', label: { zh: '最新', en: 'Newest' } },
                  { id: 'helpful', label: { zh: '有帮助', en: 'Helpful' } },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`focus-ring caption-5 cursor-pointer rounded-lg px-2.5 py-1 transition-colors duration-200 ${
                    sortBy === opt.id
                      ? 'bg-[#272727] text-[#EDEDED]'
                      : 'text-[#85858B] hover:text-[#EDEDED]'
                  }`}
                >
                  {t(opt.label)}
                </button>
              ))}
            </div>
          </div>

          {/* Indexed Reviews List */}
          <div className="flex-1 space-y-3 overflow-y-auto">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="surface-well rounded-xl p-4 transition-colors duration-200 hover:border-white/[0.14]"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="caption-3 text-[#EDEDED]">{rev.author}</span>
                    <span className="flex items-center gap-0.5 text-[#D9A043]">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} size={12} weight="fill" />
                      ))}
                    </span>
                  </div>
                  <div className="caption-5 flex items-center gap-2 font-mono tabular-nums">
                    {rev.rewarded && (
                      <span className="rounded bg-[#181818] px-1.5 py-0.5 text-[#4CC38A]">
                        {t({ zh: '规则已发奖', en: 'Rewarded' })}
                      </span>
                    )}
                    <span className="text-[#85858B]">{rev.timestamp}</span>
                  </div>
                </div>
                <p className="body-6 mt-2 text-[#A1A1A6]">
                  {highlightMatch(rev.text, searchQuery)}
                </p>
                <div className="caption-5 mt-3 flex items-center justify-between font-mono tabular-nums text-[#85858B]">
                  <span>ES index: ugc_reviews_global</span>
                  <span>
                    {rev.helpful} {t({ zh: '人觉得有帮助', en: 'helpful votes' })}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
