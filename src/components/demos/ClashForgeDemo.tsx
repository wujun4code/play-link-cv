import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cloud,
  Code2,
  Globe,
  Laptop,
  Play,
  Radio,
  RefreshCw,
  Router,
  Server,
  ShieldCheck,
  Smartphone,
  Terminal,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

type PolicyId = 'rule' | 'vps-cf' | 'cf-workers' | 'direct';

interface LanDevice {
  id: string;
  name: string;
  ip: string;
  mac: string;
  kind: 'laptop' | 'tv' | 'mobile' | 'iot';
  policy: PolicyId;
}

const INITIAL_DEVICES: LanDevice[] = [
  {
    id: 'mbp',
    name: 'MacBook Pro · Dev',
    ip: '192.168.20.104',
    mac: 'A8:66:7F:12:8B:41',
    kind: 'laptop',
    policy: 'vps-cf',
  },
  {
    id: 'atv',
    name: 'Apple TV 4K',
    ip: '192.168.20.118',
    mac: 'D0:03:4B:91:3C:10',
    kind: 'tv',
    policy: 'rule',
  },
  {
    id: 'android',
    name: 'Android · ClashForge Mobile',
    ip: '192.168.20.142',
    mac: '7C:2A:DB:45:E1:09',
    kind: 'mobile',
    policy: 'cf-workers',
  },
  {
    id: 'iot',
    name: 'Smart Home Hub',
    ip: '192.168.20.205',
    mac: '44:23:7C:88:0A:F2',
    kind: 'iot',
    policy: 'direct',
  },
];

const POLICY_META: Record<
  PolicyId,
  { label: Localized<string>; group: string; badgeClass: string; rttBase: number }
> = {
  rule: {
    label: { zh: '规则分流', en: 'Rule Split' },
    group: 'AUTO-SELECT',
    badgeClass: 'border-cyan-400/50 bg-cyan-500/15 text-cyan-200',
    rttBase: 54,
  },
  'vps-cf': {
    label: { zh: 'VPS+CF 稳定出口', en: 'VPS+CF Exit' },
    group: 'VPS-CF-TOKYO',
    badgeClass: 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200',
    rttBase: 42,
  },
  'cf-workers': {
    label: { zh: 'CF Workers 边缘', en: 'CF Workers' },
    group: 'CF-WORKERS-EDGE',
    badgeClass: 'border-amber-400/50 bg-amber-500/15 text-amber-200',
    rttBase: 86,
  },
  direct: {
    label: { zh: '本地直连', en: 'DIRECT' },
    group: 'DIRECT',
    badgeClass: 'border-slate-400/40 bg-slate-500/15 text-slate-200',
    rttBase: 14,
  },
};

const DOMAIN_PRESETS = ['api.openai.com', 'github.com', 'netflix.com', 'cn.bing.com'];

interface EgressNode {
  id: string;
  name: string;
  source: Localized<string>;
  protocol: string;
  rttMs: number;
  healthy: boolean;
}

const INITIAL_NODES: EgressNode[] = [
  {
    id: 'vps-tokyo',
    name: 'VPS-CF-TOKYO',
    source: { zh: 'Path B · VPS + Cloudflare', en: 'Path B · VPS + Cloudflare' },
    protocol: 'VLESS · TLS · WS',
    rttMs: 42,
    healthy: true,
  },
  {
    id: 'cf-edge',
    name: 'CF-WORKERS-EDGE',
    source: { zh: 'Path A · CF Workers', en: 'Path A · CF Workers' },
    protocol: 'Workers Edge · WSS',
    rttMs: 86,
    healthy: true,
  },
  {
    id: 'sub-sg',
    name: 'SUB-POOL-SG02',
    source: { zh: 'Path C · 订阅节点池', en: 'Path C · Subscription Pool' },
    protocol: 'Hysteria2 / Trojan',
    rttMs: 58,
    healthy: true,
  },
];

type QuickStartPath = 'cf-workers' | 'vps-cf' | 'subscription';

const QUICKSTART_SPECS: Record<
  QuickStartPath,
  {
    title: Localized<string>;
    prereq: Localized<string>;
    steps: Localized<string[]>;
  }
> = {
  'cf-workers': {
    title: { zh: 'Path A · Cloudflare Workers 零 VPS 快速节点', en: 'Path A · Cloudflare Workers (No VPS)' },
    prereq: { zh: '所需凭据：Cloudflare API Token + 自定义域名', en: 'Requires: Cloudflare API Token + Domain' },
    steps: {
      zh: [
        '校验 Cloudflare API Token 与 Account ID 权限',
        '自动部署 Workers 脚本并绑定自定义边缘域名',
        '生成 mihomo 节点配置与 Fake-IP DNS 策略',
        '热重载 OpenWrt mihomo 守护进程 · 探活 200 OK',
      ],
      en: [
        'Verify Cloudflare API Token & Account ID scopes',
        'Deploy edge Workers script & bind custom DNS record',
        'Generate mihomo egress YAML & Fake-IP DNS rules',
        'Hot-reload OpenWrt mihomo daemon · Probe 200 OK',
      ],
    },
  },
  'vps-cf': {
    title: { zh: 'Path B · VPS + Cloudflare 稳定出口（推荐）', en: 'Path B · VPS + Cloudflare (Recommended)' },
    prereq: { zh: '所需凭据：Ubuntu 24.04 VPS SSH + Cloudflare Zone Token', en: 'Requires: Ubuntu 24.04 VPS SSH + CF Zone Token' },
    steps: {
      zh: [
        'SSH 探测 VPS 环境并配置 Cloudflare DNS A/AAAA 记录',
        '在远端 VPS 自动编排 TLS 隧道与出站代理容器',
        '写入 OpenWrt 透明代理 nftables TPROXY 与 GeoIP2 规则',
        '运行端到端延迟探针（42ms）并同步至 Web UI (:7777)',
      ],
      en: [
        'Probe VPS via SSH & provision Cloudflare DNS records',
        'Bootstrap TLS egress endpoint on Ubuntu 24.04 VPS',
        'Apply OpenWrt nftables TPROXY & GeoIP2 split rules',
        'Run E2E probe (42ms) & sync router Web UI (:7777)',
      ],
    },
  },
  subscription: {
    title: { zh: 'Path C · 第三方 Clash 订阅 URL 托管', en: 'Path C · Clash Subscription URL' },
    prereq: { zh: '所需凭据：任意 Clash 兼容订阅链接', en: 'Requires: Any Clash-compatible subscription URL' },
    steps: {
      zh: [
        '拉取并校验订阅 YAML 节点拓扑与定时刷新计划',
        '合并本地自定义按设备分流规则与保留网段白名单',
        '执行多节点并发延迟测速并优选低抖动出口',
        '热切换 mihomo 运行态配置（零断流）',
      ],
      en: [
        'Fetch, validate & schedule Clash subscription refresh',
        'Merge per-device routing overrides & reserved CIDR bypass',
        'Run concurrent node latency probes & auto-select best exit',
        'Hot-swap running mihomo profile with zero connection drop',
      ],
    },
  },
};

type CliAction = 'netdiag' | 'upgrade' | 'mobile-sync';

const CLI_OUTPUTS: Record<CliAction, string[]> = {
  netdiag: [
    '$ clashforgectl -Router 192.168.20.1 netdiag',
    '[PASS] Daemon: clashforge v0.1.0-beta.65 (Go 1.23) + mihomo active on :7777',
    '[PASS] Netfilter: nftables inet clashforge_tproxy hooks healthy (0 dropped)',
    '[PASS] DNS: Fake-IP 198.18.0.0/16 active · Zero DNS leak detected',
    '[PASS] GeoIP2: Country.mmdb verified · CN direct / Global proxy split OK',
    '[PASS] Egress RTT: VPS-CF-TOKYO 42ms | CF-WORKERS-EDGE 86ms | SUB-POOL-SG02 58ms',
  ],
  upgrade: [
    '$ clashforgectl -Router 192.168.20.1 upgrade',
    '[1/4] Fetching release manifest: v0.1.0-beta.65 (linux_arm64.ipk)',
    '[2/4] Verifying SHA256 checksum locally before SSH upload...',
    '[3/4] Uploading IPK to OpenWrt /tmp & executing opkg upgrade',
    '[4/4] Service restarted · Web UI ready at http://192.168.20.1:7777',
  ],
  'mobile-sync': [
    '$ clashforgectl export-mobile --encrypt aes-256-gcm',
    '[OK] Bundled active egress nodes + GeoIP split rules for ClashForge Mobile',
    '[OK] Encrypted profile payload generated for Flutter Android VPN Client',
    '[OK] Android client ready for away-from-router roaming (TUN mode active)',
  ],
};

function DeviceIcon({ kind }: { kind: LanDevice['kind'] }) {
  switch (kind) {
    case 'laptop':
      return <Laptop className="h-4 w-4 text-cyan-300" />;
    case 'tv':
      return <Tv className="h-4 w-4 text-sky-300" />;
    case 'mobile':
      return <Smartphone className="h-4 w-4 text-emerald-300" />;
    default:
      return <Wifi className="h-4 w-4 text-slate-400" />;
  }
}

export const ClashForgeDemo: React.FC = () => {
  const { t } = useI18n();
  const [activeTab, setActiveTab] = useState<'control-plane' | 'quickstart-ops'>('control-plane');

  // Tab 1: Per-Device Routing + Packet Tracer + Nodes + YAML
  const [devices, setDevices] = useState<LanDevice[]>(INITIAL_DEVICES);
  const [nodes, setNodes] = useState<EgressNode[]>(INITIAL_NODES);
  const [probing, setProbing] = useState(false);
  const [showYaml, setShowYaml] = useState(false);

  const [traceDeviceId, setTraceDeviceId] = useState<string>('mbp');
  const [traceDomain, setTraceDomain] = useState<string>('api.openai.com');
  const [traceStep, setTraceStep] = useState<number>(4);
  const [traceResult, setTraceResult] = useState<{
    deviceName: string;
    deviceIp: string;
    domain: string;
    fakeIp: string;
    matchedRule: string;
    egress: string;
    rttMs: number;
  }>({
    deviceName: 'MacBook Pro · Dev',
    deviceIp: '192.168.20.104',
    domain: 'api.openai.com',
    fakeIp: '198.18.0.42',
    matchedRule: 'SRC-IP-CIDR,192.168.20.104/32 → VPS-CF-TOKYO',
    egress: 'VPS-CF-TOKYO',
    rttMs: 42,
  });

  // Tab 2: QuickStart & clashforgectl Ops
  const [qsPath, setQsPath] = useState<QuickStartPath>('vps-cf');
  const [qsCompletedSteps, setQsCompletedSteps] = useState<number>(0);
  const [qsRunning, setQsRunning] = useState<boolean>(false);
  const [cliOutput, setCliOutput] = useState<string[]>(CLI_OUTPUTS.netdiag);
  const [lastCli, setLastCli] = useState<CliAction>('netdiag');

  const handleSetPolicy = (deviceId: string, policy: PolicyId) => {
    setDevices((prev) => prev.map((d) => (d.id === deviceId ? { ...d, policy } : d)));
  };

  const handleProbeNodes = () => {
    if (probing) return;
    setProbing(true);
    window.setTimeout(() => {
      setNodes((prev) =>
        prev.map((n) => ({
          ...n,
          rttMs: Math.max(24, n.rttMs + Math.round((Math.random() - 0.5) * 14)),
        })),
      );
      setProbing(false);
    }, 650);
  };

  const handleTracePacket = () => {
    const dev = devices.find((d) => d.id === traceDeviceId) ?? devices[0];
    const cleanDomain = traceDomain.trim() || 'api.openai.com';
    const isCnDomain = cleanDomain.endsWith('.cn') || cleanDomain.includes('cn.');

    let matchedRule = '';
    let egress = '';
    let rttMs = 42;

    if (dev.policy === 'direct') {
      matchedRule = `SRC-IP-CIDR,${dev.ip}/32 → DIRECT`;
      egress = 'DIRECT (ISP WAN)';
      rttMs = 14;
    } else if (dev.policy === 'vps-cf') {
      matchedRule = `SRC-IP-CIDR,${dev.ip}/32 → VPS-CF-TOKYO`;
      egress = 'VPS-CF-TOKYO';
      rttMs = nodes[0]?.rttMs ?? 42;
    } else if (dev.policy === 'cf-workers') {
      matchedRule = `SRC-IP-CIDR,${dev.ip}/32 → CF-WORKERS-EDGE`;
      egress = 'CF-WORKERS-EDGE';
      rttMs = nodes[1]?.rttMs ?? 86;
    } else if (isCnDomain) {
      matchedRule = `GEOIP,CN → DIRECT`;
      egress = 'DIRECT (ISP WAN)';
      rttMs = 16;
    } else {
      matchedRule = `MATCH,${cleanDomain} → AUTO-SELECT (SUB-POOL-SG02)`;
      egress = 'SUB-POOL-SG02';
      rttMs = nodes[2]?.rttMs ?? 58;
    }

    const fakeIp = `198.18.0.${20 + Math.floor(Math.random() * 210)}`;
    setTraceStep(1);
    window.setTimeout(() => setTraceStep(2), 260);
    window.setTimeout(() => setTraceStep(3), 520);
    window.setTimeout(() => {
      setTraceResult({
        deviceName: dev.name,
        deviceIp: dev.ip,
        domain: cleanDomain,
        fakeIp,
        matchedRule,
        egress,
        rttMs,
      });
      setTraceStep(4);
    }, 780);
  };

  const handleRunQuickStart = () => {
    if (qsRunning) return;
    setQsRunning(true);
    setQsCompletedSteps(0);
    [1, 2, 3, 4].forEach((step, idx) => {
      window.setTimeout(() => {
        setQsCompletedSteps(step);
        if (step === 4) setQsRunning(false);
      }, (idx + 1) * 450);
    });
  };

  const generatedYaml = [
    '# Auto-generated by ClashForge Go Control Plane (:7777)',
    'mode: rule',
    'dns:',
    '  enhanced-mode: fake-ip',
    '  fake-ip-range: 198.18.0.1/16',
    'rules:',
    ...devices.map(
      (d) => `  - SRC-IP-CIDR,${d.ip}/32,${POLICY_META[d.policy].group} # ${d.name}`,
    ),
    '  - GEOIP,CN,DIRECT',
    '  - MATCH,AUTO-SELECT',
  ].join('\n');

  return (
    <div className="space-y-5">
      {/* Workbench Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
        <div className="inline-flex rounded-xl border border-white/[0.08] bg-[#070B14] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('control-plane')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'control-plane'
                ? 'bg-cyan-500/20 text-cyan-200 shadow-inner ring-1 ring-cyan-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Router className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 1 · 路由器分流控制面 (:7777)', en: 'Tab 1 · Router Control Plane (:7777)' })}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quickstart-ops')}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              activeTab === 'quickstart-ops'
                ? 'bg-cyan-500/20 text-cyan-200 shadow-inner ring-1 ring-cyan-400/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="h-3.5 w-3.5" />
            {t({ zh: 'Tab 2 · QuickStart 编排 & netdiag 诊断', en: 'Tab 2 · QuickStart & netdiag CLI' })}
          </button>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-slate-400">
          <span className="inline-flex items-center gap-1 rounded-md border border-cyan-400/25 bg-cyan-500/10 px-2 py-0.5 text-cyan-300">
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
            v0.1.0-beta.65 · OpenWrt + Android
          </span>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {activeTab === 'control-plane' ? (
          <motion.div
            key="control-plane"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Per-Device Routing Matrix */}
            <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Router className="h-4 w-4 text-cyan-400" />
                    {t({ zh: '局域网按设备分流矩阵 (Per-Device Routing)', en: 'LAN Per-Device Routing Matrix' })}
                  </div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                    internal/netfilter + internal/runtimecfg · Hot-Reload mihomo
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowYaml((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition cursor-pointer ${
                    showYaml
                      ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-100'
                      : 'border-white/[0.1] bg-white/[0.04] text-slate-300 hover:border-cyan-400/40'
                  }`}
                >
                  <Code2 className="h-3.5 w-3.5" />
                  {showYaml
                    ? t({ zh: '隐藏 YAML', en: 'Hide YAML' })
                    : t({ zh: '实时 mihomo YAML', en: 'Live mihomo YAML' })}
                </button>
              </div>

              <div className="space-y-2.5">
                {devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="flex flex-col gap-2.5 rounded-xl border border-white/[0.07] bg-[#070B14] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03]">
                        <DeviceIcon kind={dev.kind} />
                      </span>
                      <div>
                        <div className="text-xs font-semibold text-white">{dev.name}</div>
                        <div className="font-mono text-[10px] text-slate-400">
                          {dev.ip} · {dev.mac}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      {(['rule', 'vps-cf', 'cf-workers', 'direct'] as PolicyId[]).map((pid) => {
                        const active = dev.policy === pid;
                        return (
                          <button
                            key={pid}
                            type="button"
                            onClick={() => handleSetPolicy(dev.id, pid)}
                            className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                              active
                                ? POLICY_META[pid].badgeClass
                                : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
                            }`}
                          >
                            {t(POLICY_META[pid].label)}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              {showYaml && (
                <pre className="overflow-x-auto rounded-xl border border-cyan-400/25 bg-[#050A14] p-3 font-mono text-[11px] leading-relaxed text-cyan-200">
                  {generatedYaml}
                </pre>
              )}

              {/* Egress Nodes Health & Latency Probe */}
              <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-white">
                    <Globe className="h-3.5 w-3.5 text-cyan-400" />
                    {t({ zh: '出站节点池与延迟探活', en: 'Egress Nodes & Latency Probe' })}
                  </span>
                  <button
                    type="button"
                    onClick={handleProbeNodes}
                    disabled={probing}
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/35 bg-cyan-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-200 transition hover:bg-cyan-500/20 disabled:opacity-50 cursor-pointer"
                  >
                    <RefreshCw className={`h-3 w-3 ${probing ? 'animate-spin' : ''}`} />
                    {t({ zh: '测速探活', en: 'Probe RTT' })}
                  </button>
                </div>

                <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      className="rounded-lg border border-white/[0.07] bg-white/[0.02] p-2.5"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-[11px] font-bold text-white">{node.name}</span>
                        <span className="font-mono text-[11px] font-semibold text-emerald-300">
                          {node.rttMs}ms
                        </span>
                      </div>
                      <div className="mt-1 text-[10px] text-slate-400">{t(node.source)}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-cyan-300/80">{node.protocol}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Live TPROXY & DNS Packet Route Tracer */}
            <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-5">
              <div className="space-y-4">
                <div className="border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Activity className="h-4 w-4 text-cyan-400" />
                    {t({ zh: '透明代理数据包路由追踪器', en: 'TPROXY Packet Route Tracer' })}
                  </div>
                  <div className="mt-0.5 text-[11px] text-slate-400">
                    {t({
                      zh: '修改左侧任意设备分流策略，再点击追踪验证实际命中路径',
                      en: 'Change any device policy on the left, then trace how packets route through OpenWrt',
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                      {t({ zh: '源局域网设备', en: 'Source LAN Device' })}
                    </label>
                    <select
                      value={traceDeviceId}
                      onChange={(e) => setTraceDeviceId(e.target.value)}
                      aria-label="Source LAN device"
                      className="w-full rounded-xl border border-white/[0.1] bg-[#070B14] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400/50"
                    >
                      {devices.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.ip}) — {t(POLICY_META[d.policy].label)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-400">
                      {t({ zh: '目标域名', en: 'Target Domain' })}
                    </label>
                    <input
                      type="text"
                      value={traceDomain}
                      onChange={(e) => setTraceDomain(e.target.value)}
                      className="w-full rounded-xl border border-white/[0.1] bg-[#070B14] px-3 py-2 font-mono text-xs text-white outline-none focus:border-cyan-400/50"
                    />
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {DOMAIN_PRESETS.map((dom) => (
                        <button
                          key={dom}
                          type="button"
                          onClick={() => setTraceDomain(dom)}
                          className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-slate-300 hover:border-cyan-400/40 hover:text-cyan-200 cursor-pointer"
                        >
                          {dom}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTracePacket}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 cursor-pointer"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {t({ zh: '追踪数据包路径 (Trace Packet)', en: 'Trace Packet Route' })}
                  </button>
                </div>

                {/* 4-Hop Visual Path */}
                <div className="space-y-2 rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                  {[
                    {
                      step: 1,
                      title: `${traceResult.deviceName} (${traceResult.deviceIp})`,
                      sub: `GET https://${traceResult.domain}`,
                    },
                    {
                      step: 2,
                      title: 'OpenWrt nftables TPROXY',
                      sub: 'Intercepted L3/L4 → Redirected to mihomo :7893',
                    },
                    {
                      step: 3,
                      title: `mihomo DNS + GeoIP2`,
                      sub: `Fake-IP ${traceResult.fakeIp} · ${traceResult.matchedRule}`,
                    },
                    {
                      step: 4,
                      title: `Egress: ${traceResult.egress}`,
                      sub: `Tunnel Established · RTT ${traceResult.rttMs} ms`,
                    },
                  ].map((hop) => {
                    const active = traceStep >= hop.step;
                    return (
                      <div
                        key={hop.step}
                        className={`flex items-start gap-2.5 rounded-lg border px-3 py-2 transition ${
                          active
                            ? 'border-cyan-400/35 bg-cyan-500/10 text-white'
                            : 'border-white/[0.05] bg-white/[0.02] text-slate-500'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold ${
                            active ? 'bg-cyan-400 text-slate-950' : 'bg-white/[0.08] text-slate-400'
                          }`}
                        >
                          {hop.step}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="truncate text-xs font-semibold">{hop.title}</div>
                          <div className="truncate font-mono text-[10px] text-slate-300/80">
                            {hop.sub}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-emerald-400/25 bg-emerald-500/[0.06] px-3.5 py-2.5 text-[11px] text-emerald-100">
                <span className="flex items-center gap-1.5 font-medium">
                  <Smartphone className="h-3.5 w-3.5 text-emerald-400" />
                  {t({
                    zh: '外出脱离路由器时，自动切换至 Flutter Android VPN 客户端',
                    en: 'Away from router? Roam seamlessly with ClashForge Mobile (Flutter Android VPN)',
                  })}
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quickstart-ops"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: QuickStart 3-Path Deployment Wizard */}
            <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
              <div className="border-b border-white/[0.08] pb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-white">
                  <Cloud className="h-4 w-4 text-cyan-400" />
                  {t({ zh: 'QuickStart 三路径一键自动化部署向导', en: 'QuickStart 3-Path Provisioning Wizard' })}
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  {t({
                    zh: 'ClashForge 不出售节点，完全由用户自带凭据并由 Go 后端端到端编排上线',
                    en: 'BYO infrastructure: automate egress setup end-to-end from user credentials',
                  })}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'cf-workers', label: 'Path A · CF Workers', icon: Zap },
                    { id: 'vps-cf', label: 'Path B · VPS + CF', icon: Server },
                    { id: 'subscription', label: 'Path C · Sub URL', icon: Radio },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  const selected = qsPath === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setQsPath(item.id);
                        setQsCompletedSteps(0);
                      }}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center text-[11px] font-semibold transition cursor-pointer ${
                        selected
                          ? 'border-cyan-400/60 bg-cyan-500/15 text-cyan-100'
                          : 'border-white/[0.08] bg-white/[0.02] text-slate-400 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4 text-cyan-400" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                <div className="text-xs font-bold text-white">{t(QUICKSTART_SPECS[qsPath].title)}</div>
                <div className="mt-1 font-mono text-[10px] text-cyan-300">
                  {t(QUICKSTART_SPECS[qsPath].prereq)}
                </div>

                <div className="mt-3 space-y-2">
                  {t(QUICKSTART_SPECS[qsPath].steps).map((stepText, idx) => {
                    const done = qsCompletedSteps > idx;
                    const active = qsRunning && qsCompletedSteps === idx;
                    return (
                      <div
                        key={idx}
                        className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-xs transition ${
                          done
                            ? 'border-emerald-400/40 bg-emerald-500/10 text-emerald-100'
                            : active
                              ? 'border-cyan-400/50 bg-cyan-500/15 text-cyan-100'
                              : 'border-white/[0.06] bg-white/[0.02] text-slate-400'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : active ? (
                          <RefreshCw className="h-4 w-4 shrink-0 animate-spin text-cyan-400" />
                        ) : (
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-600" />
                        )}
                        <span>{stepText}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunQuickStart}
                disabled={qsRunning}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-60 cursor-pointer"
              >
                {qsRunning ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    {t({ zh: 'Go 引擎编排执行中...', en: 'Provisioning Pipeline Running...' })}
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {t({ zh: '模拟运行 QuickStart 部署', en: 'Run QuickStart Provisioning' })}
                  </>
                )}
              </button>
            </div>

            {/* Right: clashforgectl Remote CLI & netdiag Diagnostics */}
            <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-white">
                    <Terminal className="h-4 w-4 text-cyan-400" />
                    {t({ zh: 'clashforgectl 远程运维与诊断终端', en: 'clashforgectl Remote Ops & netdiag' })}
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] text-emerald-300">
                    <ShieldCheck className="h-3 w-3" />
                    SSH / Self-Update
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'netdiag', label: 'clashforgectl netdiag' },
                      { id: 'upgrade', label: 'clashforgectl upgrade' },
                      { id: 'mobile-sync', label: 'Sync Android APK Profile' },
                    ] as const
                  ).map((cmd) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        setLastCli(cmd.id);
                        setCliOutput(CLI_OUTPUTS[cmd.id]);
                      }}
                      className={`rounded-lg border px-2.5 py-1.5 font-mono text-[11px] font-semibold transition cursor-pointer ${
                        lastCli === cmd.id
                          ? 'border-cyan-400/60 bg-cyan-500/20 text-cyan-100'
                          : 'border-white/[0.1] bg-[#070B14] text-slate-300 hover:border-cyan-400/40'
                      }`}
                    >
                      {cmd.label}
                    </button>
                  ))}
                </div>

                <div className="mt-3 rounded-xl border border-cyan-500/25 bg-[#050C18] p-3.5 font-mono text-[11px] leading-relaxed">
                  <div className="mb-2 flex items-center justify-between border-b border-cyan-400/15 pb-1.5 text-[10px] text-cyan-300/75">
                    <span>clashforgectl · OpenWrt 192.168.20.1</span>
                    <span>Go 1.23 · ARM64</span>
                  </div>
                  <div className="space-y-1.5">
                    {cliOutput.map((line, i) => (
                      <div
                        key={i}
                        className={
                          line.startsWith('[PASS]') || line.startsWith('[OK]')
                            ? 'text-emerald-300'
                            : line.startsWith('$ ')
                              ? 'text-amber-200'
                              : 'text-cyan-100/90'
                        }
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-white/[0.06] bg-[#070B14] p-3 text-center">
                <div>
                  <div className="font-mono text-xs font-bold text-cyan-300">Go 1.23</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {t({ zh: '路由器控制面守护', en: 'Router Daemon' })}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-sky-300">React 19</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {t({ zh: 'Web 管理台 (:7777)', en: 'Web UI (:7777)' })}
                  </div>
                </div>
                <div>
                  <div className="font-mono text-xs font-bold text-emerald-300">Flutter</div>
                  <div className="mt-0.5 text-[10px] text-slate-400">
                    {t({ zh: '独立 Android 客户端', en: 'Android VPN Client' })}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
