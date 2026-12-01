import React, { useState } from 'react';
import {
  CheckCircle2,
  Coins,
  Database,
  Filter,
  Flame,
  Gauge,
  MessageSquarePlus,
  Search,
  Send,
  ShieldCheck,
  Star,
  XCircle,
  Zap,
} from 'lucide-react';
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
    label: { zh: '已购用户 5★ 好评', en: 'Verified Buyer 5★' },
    author: 'Sarah K.',
    rating: 5,
    text: {
      zh: 'Omega-3 鱼油吸收很好，无鱼腥味，配料纯净，物流 4 天直达！',
      en: 'Clean Omega-3 fish oil with zero fishy aftertaste and fast 4-day international shipping!',
    },
    verifiedPurchase: true,
    recentSubmissionsLastMin: 0,
    complianceClean: true,
  },
  {
    id: 'unverified',
    label: { zh: '未购买账号', en: 'Unverified Account' },
    author: 'Guest_9921',
    rating: 5,
    text: {
      zh: '听说这款维生素 D3 很不错，先给五星好评领个奖励。',
      en: 'Heard this Vitamin D3 is awesome, dropping 5 stars to grab the reward credit.',
    },
    verifiedPurchase: false,
    recentSubmissionsLastMin: 0,
    complianceClean: true,
  },
  {
    id: 'spam',
    label: { zh: '高频刷评脚本', en: 'High-Frequency Spam' },
    author: 'BotPromo88',
    rating: 5,
    text: {
      zh: '超值推荐！使用我的优惠码 FREE999 立减！超值推荐！',
      en: 'Great deal! Use my promo code FREE999 now! Great deal!',
    },
    verifiedPurchase: true,
    recentSubmissionsLastMin: 14,
    complianceClean: true,
  },
  {
    id: 'compliance',
    label: { zh: '医疗夸大违规词', en: 'Compliance Violation' },
    author: 'Alex M.',
    rating: 4,
    text: {
      zh: '吃了这款益生菌可以彻底治愈癌症和糖尿病，医生都惊呆了。',
      en: 'This probiotic literally cures cancer and diabetes overnight, guaranteed miracle cure!',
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
      <mark key={idx} className="rounded bg-amber-400/30 px-0.5 text-amber-100">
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

  // Chain of Responsibility state
  const [stepStates, setStepStates] = useState<[RuleStatus, RuleStatus, RuleStatus]>([
    'idle',
    'idle',
    'idle',
  ]);
  const [pipelineResult, setPipelineResult] = useState<{
    status: 'idle' | 'running' | 'approved' | 'rejected';
    reason?: Localized<string>;
  }>({ status: 'idle' });

  // MongoDB -> ES live reviews & search
  const [reviews, setReviews] = useState<IndexedReview[]>(INITIAL_ES_REVIEWS);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest' | 'helpful'>('newest');

  // RabbitMQ Async Rewards Worker
  const [rewardCredits, setRewardCredits] = useState<number>(3.0);
  const [rmqEvents, setRmqEvents] = useState<{ id: string; msg: Localized<string>; done: boolean }[]>([
    {
      id: 'q-0',
      msg: {
        zh: 'Worker 已消费 review.approved → 发放 $1.00 Rewards 至账户',
        en: 'Worker consumed review.approved → Credited $1.00 Rewards',
      },
      done: true,
    },
  ]);

  // Apollo GraphQL + Redis Cache Toggle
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

    // Step 1: Purchase Verification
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

      // Step 2: Frequency Guard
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

        // Step 3: Compliance Check
        window.setTimeout(() => {
          if (!complianceOk) {
            setStepStates(['pass', 'pass', 'fail']);
            setPipelineResult({
              status: 'rejected',
              reason: {
                zh: '规则 3 拦截 [ComplianceCheckHandler]：触发 FDA 保健品医疗宣称敏感词库（如“治愈/癌症”），禁止发布。',
                en: 'Blocked at Rule 3 [ComplianceCheckHandler]: Triggered FDA medical-claim compliance filter.',
              },
            });
            return;
          }

          // All 3 passed -> Parallel MongoDB->ES sync + RabbitMQ Reward Worker!
          setStepStates(['pass', 'pass', 'pass']);
          setPipelineResult({
            status: 'approved',
            reason: {
              zh: '责任链 3/3 全部通过！已写入 MongoDB → 同步至 Elasticsearch 检索，并投递 RabbitMQ 异步发奖。',
              en: 'All 3 Chain handlers passed! Synced MongoDB → Elasticsearch & queued RabbitMQ reward.',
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
                zh: `Queued: exchange[ugc.rewards] ← ${newRev.author} ($1.00 待异步消费...)`,
                en: `Queued: exchange[ugc.rewards] ← ${newRev.author} ($1.00 pending worker...)`,
              },
              done: false,
            },
            ...prev.slice(0, 3),
          ]);

          window.setTimeout(() => {
            setRewardCredits((c) => Number((c + 1.0).toFixed(2)));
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
                        zh: `ACK: RewardWorker 异步发放 $1.00 至 ${newRev.author}（主流程零阻塞）`,
                        en: `ACK: RewardWorker credited $1.00 to ${newRev.author} (zero main-thread blocking)`,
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

  // Live ES search + sort
  const filteredReviews = reviews
    .filter((r) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return r.text.toLowerCase().includes(q) || r.author.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      if (sortBy === 'helpful') return b.helpful - a.helpful;
      // relevance: prioritize query matches + rating + helpful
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
      title: { zh: '1. 购买核验', en: '1. Purchase Verification' },
      sub: 'OrderService gRPC',
    },
    {
      idx: 1,
      title: { zh: '2. 频控限流', en: '2. Frequency Guard' },
      sub: 'Redis Sliding Window',
    },
    {
      idx: 2,
      title: { zh: '3. 合规审计', en: '3. Compliance Check' },
      sub: 'FDA / Policy Rules',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Compact Apollo GraphQL + Redis Cache Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#070B14] p-3">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-white">
            <Gauge className="h-4 w-4 text-amber-400" />
            <span>Apollo GraphQL + Redis Cache</span>
          </div>
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${
              redisCacheOn
                ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-300'
                : 'border-rose-400/35 bg-rose-500/15 text-rose-200'
            }`}
          >
            P95: {redisCacheOn ? '11 ms (Redis HIT)' : '142 ms (Cold DB Aggregation)'}
          </span>
          <span className="hidden font-mono text-[11px] text-slate-400 md:inline">
            {redisCacheOn ? 'Cache Hit Ratio: 96.4% · Catalog + PDP Federated' : 'Origin SQL + Mongo Fan-Out'}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setRedisCacheOn((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition cursor-pointer ${
            redisCacheOn
              ? 'border-emerald-400/45 bg-emerald-500/15 text-emerald-200'
              : 'border-white/[0.12] bg-white/[0.04] text-slate-300'
          }`}
        >
          <Zap className="h-3.5 w-3.5" />
          Redis Cache: {redisCacheOn ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Main Split: Left Submission + Chain of Responsibility | Right ES Search + RabbitMQ Rewards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Review Submission + Chain of Responsibility */}
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <MessageSquarePlus className="h-4 w-4 text-amber-400" />
              {t({ zh: 'UGC 评论提交流水线', en: 'UGC Review Submission Pipeline' })}
            </div>
            <button
              type="button"
              onClick={() => setIsCustomMode((v) => !v)}
              className="rounded-md border border-white/[0.1] bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-amber-200 transition hover:border-amber-400/40 cursor-pointer"
            >
              {isCustomMode
                ? t({ zh: '切回 4 个测试预设', en: 'Use 4 Presets' })
                : t({ zh: '自定义输入评论', en: 'Write Custom Review' })}
            </button>
          </div>

          {!isCustomMode ? (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                      selectedPresetId === preset.id
                        ? 'border-amber-400/60 bg-amber-500/15 text-white'
                        : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <div className="text-xs font-semibold">{t(preset.label)}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                      {preset.author} · {preset.rating}★
                    </div>
                  </button>
                ))}
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-[#070B14] p-3 text-xs leading-relaxed text-slate-300">
                “{t(selectedPreset.text)}”
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <span>{t({ zh: '评分：', en: 'Rating:' })}</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setCustomRating(star)}
                    className="cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= customRating ? 'fill-amber-400 text-amber-400' : 'text-slate-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder={t({
                  zh: '输入任意评价（试着输入“治愈/cancer”可触发规则 3 合规拦截）...',
                  en: 'Type a review (try including "cure" or "cancer" to trigger Rule 3 compliance block)...',
                })}
                className="w-full rounded-xl border border-white/[0.1] bg-[#070B14] p-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400/50"
              />
            </div>
          )}

          <button
            type="button"
            onClick={handleSubmitReview}
            disabled={pipelineResult.status === 'running' || (isCustomMode && !customText.trim())}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
          >
            <Send className="h-3.5 w-3.5" />
            {t({ zh: '提交评论并运行责任链 (Submit Review)', en: 'Submit Review' })}
          </button>

          {/* Chain of Responsibility Stepper */}
          <div className="space-y-2.5 rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                {t({ zh: '责任链风控引擎 (Chain of Responsibility)', en: 'Chain of Responsibility Evaluators' })}
              </span>
              <span className="font-mono text-[10px] text-slate-500">ASP.NET Core Pipeline</span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {chainSteps.map((st) => {
                const status = stepStates[st.idx];
                return (
                  <div
                    key={st.idx}
                    className={`rounded-lg border p-2.5 text-center transition ${
                      status === 'pass'
                        ? 'border-emerald-400/50 bg-emerald-500/15 text-emerald-100'
                        : status === 'fail'
                          ? 'border-rose-500/60 bg-rose-500/20 text-rose-100'
                          : status === 'checking'
                            ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                            : 'border-white/[0.06] bg-white/[0.02] text-slate-400'
                    }`}
                  >
                    <div className="flex justify-center">
                      {status === 'pass' && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                      {status === 'fail' && <XCircle className="h-4 w-4 text-rose-400" />}
                      {status === 'checking' && <Flame className="h-4 w-4 animate-pulse text-amber-400" />}
                      {status === 'idle' && <Filter className="h-4 w-4 text-slate-600" />}
                    </div>
                    <div className="mt-1.5 text-[11px] font-semibold">{t(st.title)}</div>
                    <div className="mt-0.5 font-mono text-[9px] opacity-75">{st.sub}</div>
                  </div>
                );
              })}
            </div>

            {pipelineResult.reason && (
              <div
                className={`rounded-lg border px-3 py-2 text-[11px] leading-relaxed ${
                  pipelineResult.status === 'approved'
                    ? 'border-emerald-400/35 bg-emerald-500/10 text-emerald-100'
                    : 'border-rose-500/40 bg-rose-500/10 text-rose-100'
                }`}
              >
                {t(pipelineResult.reason)}
              </div>
            )}
          </div>

          {/* RabbitMQ Async Reward Queue */}
          <div className="rounded-xl border border-amber-400/25 bg-amber-500/[0.05] p-3.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
                <Coins className="h-4 w-4 text-amber-400" />
                {t({ zh: 'RabbitMQ 异步激励发奖队列', en: 'RabbitMQ Async Reward Worker' })}
              </span>
              <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 font-mono text-xs font-bold text-emerald-300">
                Rewards: ${rewardCredits.toFixed(2)}
              </span>
            </div>
            <div className="mt-2.5 space-y-1.5">
              {rmqEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center gap-2 rounded-lg bg-black/25 px-2.5 py-1.5 font-mono text-[10px] text-slate-200"
                >
                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                      ev.done ? 'bg-emerald-400' : 'animate-ping bg-amber-400'
                    }`}
                  />
                  <span className="truncate">{t(ev.msg)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT: MongoDB -> Elasticsearch Live Search & Ranking */}
        <div className="flex flex-col space-y-3 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <Database className="h-4 w-4 text-sky-400" />
              {t({ zh: 'MongoDB → Elasticsearch 实时检索与排序', en: 'MongoDB → Elasticsearch Live Search' })}
            </div>
            <span className="font-mono text-[10px] text-emerald-300">
              {filteredReviews.length} {t({ zh: '条已索引', en: 'indexed docs' })}
            </span>
          </div>

          {/* Search & Sort Controls */}
          <div className="flex flex-wrap gap-2">
            <div className="relative flex-1 min-w-[160px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t({ zh: '搜索关键词高亮 (如 Omega-3 / sleep)...', en: 'Search with keyword highlight (e.g. Omega-3)...' })}
                className="w-full rounded-xl border border-white/[0.1] bg-[#070B14] py-2 pl-8 pr-3 text-xs text-white placeholder-slate-500 outline-none focus:border-amber-400/50"
              />
            </div>

            <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#070B14] p-0.5 text-[11px]">
              {(
                [
                  { id: 'relevance', label: { zh: '相关度', en: 'Relevance' } },
                  { id: 'newest', label: { zh: '最新', en: 'Newest' } },
                  { id: 'helpful', label: { zh: '最有帮助', en: 'Helpful' } },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSortBy(opt.id)}
                  className={`rounded-lg px-2.5 py-1.5 font-medium transition cursor-pointer ${
                    sortBy === opt.id
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {t(opt.label)}
                </button>
              ))}
            </div>
          </div>

          {/* Indexed Reviews List */}
          <div className="flex-1 space-y-2.5 overflow-y-auto pr-1">
            {filteredReviews.map((rev) => (
              <div
                key={rev.id}
                className="rounded-xl border border-white/[0.07] bg-[#070B14] p-3.5 transition hover:border-amber-400/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-white">{rev.author}</span>
                    <span className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3 w-3 fill-current" />
                      ))}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[10px]">
                    {rev.rewarded && (
                      <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 text-emerald-300">
                        +$1.00
                      </span>
                    )}
                    <span className="text-slate-500">{rev.timestamp}</span>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {highlightMatch(rev.text, searchQuery)}
                </p>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>ES Index: ugc_reviews_global</span>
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
