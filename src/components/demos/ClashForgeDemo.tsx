import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  ArrowsClockwise,
  Broadcast,
  CheckCircle,
  Cloud,
  Code,
  DeviceMobile,
  Globe,
  HardDrives,
  Laptop,
  Lightning,
  Play,
  Pulse,
  ShieldCheck,
  Television,
  Terminal,
  WifiHigh,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

type PolicyId = 'rule' | 'vps-cf' | 'cf-workers' | 'direct';

const EASE_WEIGHTED = [0.22, 1, 0.36, 1] as const;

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
    name: 'Mobile · Android VpnService / iOS PacketTunnel',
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
  { label: Localized<string>; group: string; activeClass: string; rttBase: number }
> = {
  rule: {
    label: { zh: '规则分流', en: 'Rule split' },
    group: 'AUTO-SELECT',
    activeClass: 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]',
    rttBase: 54,
  },
  'vps-cf': {
    label: { zh: 'VPS+CF 出口', en: 'VPS+CF exit' },
    group: 'VPS-CF-TOKYO',
    activeClass: 'border-[#4CC38A]/60 bg-[#272727] text-[#EDEDED]',
    rttBase: 42,
  },
  'cf-workers': {
    label: { zh: 'CF Workers', en: 'CF Workers' },
    group: 'CF-WORKERS-EDGE',
    activeClass: 'border-[#D9A043]/60 bg-[#272727] text-[#EDEDED]',
    rttBase: 86,
  },
  direct: {
    label: { zh: '本地直连', en: 'Direct' },
    group: 'DIRECT',
    activeClass: 'border-white/[0.24] bg-[#272727] text-[#EDEDED]',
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
    source: { zh: 'Path C · 订阅节点池', en: 'Path C · Subscription pool' },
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
    prereq: { zh: '所需凭据：Cloudflare API Token 与自定义域名', en: 'Requires: Cloudflare API Token & custom domain' },
    steps: {
      zh: [
        '校验 Cloudflare API Token 与 Account ID 权限',
        '自动部署 Workers 脚本并绑定自定义边缘域名',
        '生成 mihomo 节点配置与 Fake-IP DNS 策略',
        '热重载 OpenWrt mihomo 守护进程 · 探活 200 OK',
      ],
      en: [
        'Verify Cloudflare API Token and Account ID scopes',
        'Deploy edge Workers script and bind custom DNS record',
        'Generate mihomo egress YAML and Fake-IP DNS rules',
        'Hot reload OpenWrt mihomo daemon · Probe 200 OK',
      ],
    },
  },
  'vps-cf': {
    title: { zh: 'Path B · VPS + Cloudflare 稳定出口（推荐）', en: 'Path B · VPS + Cloudflare (Recommended)' },
    prereq: { zh: '所需凭据：Ubuntu 24.04 VPS SSH 与 Cloudflare Zone Token', en: 'Requires: Ubuntu 24.04 VPS SSH & CF Zone Token' },
    steps: {
      zh: [
        'SSH 探测 VPS 环境并配置 Cloudflare DNS A/AAAA 记录',
        '在远端 VPS 自动编排 TLS 隧道与出站代理容器',
        '写入 OpenWrt 透明代理 nftables TPROXY 与 GeoIP2 规则',
        '运行端到端延迟探针（42ms）并同步至 Web UI (:7777)',
      ],
      en: [
        'Probe VPS via SSH and provision Cloudflare DNS records',
        'Bootstrap TLS egress endpoint on Ubuntu 24.04 VPS',
        'Apply OpenWrt nftables TPROXY and GeoIP2 split rules',
        'Run E2E probe (42ms) and sync router Web UI (:7777)',
      ],
    },
  },
  subscription: {
    title: { zh: 'Path C · 第三方 Clash 订阅 URL 托管', en: 'Path C · Clash subscription URL' },
    prereq: { zh: '所需凭据：任意 Clash 兼容订阅链接', en: 'Requires: Any Clash compatible subscription URL' },
    steps: {
      zh: [
        '拉取并校验订阅 YAML 节点拓扑与定时刷新计划',
        '合并本地自定义按设备分流规则与保留网段白名单',
        '执行多节点并发延迟测速并优选低抖动出口',
        '热切换 mihomo 运行态配置（零断流）',
      ],
      en: [
        'Fetch, validate, and schedule Clash subscription refresh',
        'Merge per device routing overrides and reserved CIDR bypass',
        'Run concurrent node latency probes and select lowest jitter exit',
        'Hot swap running mihomo profile with zero connection drop',
      ],
    },
  },
};

type CliAction = 'netdiag' | 'upgrade' | 'mobile-sync' | 'ios-ci';

const CLI_OUTPUTS: Record<CliAction, string[]> = {
  netdiag: [
    '$ clashforgectl -Router 192.168.20.1 netdiag',
    '[PASS] Daemon: clashforge (Go 1.23) + mihomo active on :7777',
    '[PASS] Netfilter: nftables inet clashforge_tproxy hooks healthy (0 dropped)',
    '[PASS] DNS: Fake-IP 198.18.0.0/16 active · Zero DNS leak detected',
    '[PASS] GeoIP2: Country.mmdb verified · CN direct / Global proxy split OK',
    '[PASS] Egress RTT: VPS-CF-TOKYO 42ms | CF-WORKERS-EDGE 86ms | SUB-POOL-SG02 58ms',
  ],
  upgrade: [
    '$ clashforgectl -Router 192.168.20.1 upgrade',
    '[1/4] Fetching Router Edition release manifest (IPK / APK)',
    '[2/4] Verifying SHA256 checksum locally before SSH upload...',
    '[3/4] Uploading package to OpenWrt /tmp & executing upgrade',
    '[4/4] Service restarted · Web UI ready at http://192.168.20.1:7777',
  ],
  'mobile-sync': [
    '$ clashforgectl export-mobile --targets android,ios',
    '[OK] Bundled active egress nodes + GeoIP split rules for ClashForge Mobile',
    '[OK] Android VpnService + gomobile (MihomoBridge Go) profile ready',
    '[OK] iOS PacketTunnel Network Extension (PacketTunnel.appex) profile ready',
  ],
  'ios-ci': [
    '$ gh workflow run ci-matrix.yml (OpenWrt VM + Android E2E + iOS CI)',
    '[PASS] OpenWrt VM: Router Edition IPK/APK install + DNS leak check',
    '[PASS] Android E2E: Flutter + VpnService + gomobile tunnel smoke test',
    '[PASS] iOS CI: MihomoBridge Go xcframework + unsigned PacketTunnel.appex build',
  ],
};

function DeviceIcon({ kind }: { kind: LanDevice['kind'] }) {
  switch (kind) {
    case 'laptop':
      return <Laptop size={16} weight="regular" className="text-[#A1A1A6]" />;
    case 'tv':
      return <Television size={16} weight="regular" className="text-[#A1A1A6]" />;
    case 'mobile':
      return <DeviceMobile size={16} weight="regular" className="text-[#A1A1A6]" />;
    default:
      return <WifiHigh size={16} weight="regular" className="text-[#85858B]" />;
  }
}

export const ClashForgeDemo: React.FC = () => {
  const { t } = useI18n();
  const shouldReduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<'control-plane' | 'quickstart-ops'>('control-plane');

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
    <div className="space-y-6">
      {/* Workbench Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap gap-1 rounded-xl border border-white/[0.08] bg-[#141415] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('control-plane')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              activeTab === 'control-plane'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <HardDrives size={16} weight="regular" className={activeTab === 'control-plane' ? 'text-[#5B9BD5]' : 'text-[#85858B]'} />
            <span>{t({ zh: '路由器分流控制面 (:7777)', en: 'Router control plane (:7777)' })}</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('quickstart-ops')}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 transition-[background-color,color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              activeTab === 'quickstart-ops'
                ? 'bg-[#272727] text-[#EDEDED]'
                : 'text-[#85858B] hover:text-[#EDEDED]'
            }`}
          >
            <Terminal size={16} weight="regular" className={activeTab === 'quickstart-ops' ? 'text-[#5B9BD5]' : 'text-[#85858B]'} />
            <span>{t({ zh: 'QuickStart 编排与 netdiag CLI', en: 'QuickStart & netdiag CLI' })}</span>
          </button>
        </div>

        <span className="caption-5 inline-flex items-center gap-2 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-1 font-mono text-[#A1A1A6]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
          <span>v0.1.0-beta.65 · OpenWrt + Android</span>
        </span>
      </div>

      <div className="h-px bg-white/[0.08]" />

      <AnimatePresence mode="wait">
        {activeTab === 'control-plane' ? (
          <motion.div
            key="control-plane"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: Per-Device Routing Matrix */}
            <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div>
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <HardDrives size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '局域网按设备分流矩阵', en: 'LAN per device routing matrix' })}</span>
                  </div>
                  <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                    internal/netfilter + internal/runtimecfg · Hot reload mihomo
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowYaml((v) => !v)}
                  className={`focus-ring caption-4 inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    showYaml
                      ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                      : 'border-white/[0.10] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                  }`}
                >
                  <Code size={16} weight="regular" />
                  <span>
                    {showYaml
                      ? t({ zh: '隐藏 YAML', en: 'Hide YAML' })
                      : t({ zh: '实时 mihomo YAML', en: 'Live mihomo YAML' })}
                  </span>
                </button>
              </div>

              <div className="h-px bg-white/[0.08]" />

              <div className="space-y-2">
                {devices.map((dev) => (
                  <div
                    key={dev.id}
                    className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#181818] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#141415]">
                        <DeviceIcon kind={dev.kind} />
                      </span>
                      <div>
                        <div className="caption-3 text-[#EDEDED]">{dev.name}</div>
                        <div className="caption-5 font-mono tabular-nums text-[#85858B]">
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
                            className={`focus-ring caption-5 cursor-pointer rounded-lg border px-2 py-1 transition-colors duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              active
                                ? POLICY_META[pid].activeClass
                                : 'border-white/[0.08] bg-[#141415] text-[#85858B] hover:text-[#EDEDED]'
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
                <pre className="surface-well caption-5 overflow-x-auto rounded-xl p-3 font-mono text-[#A1A1A6]">
                  {generatedYaml}
                </pre>
              )}

              {/* Egress Nodes Health & Latency Probe */}
              <div className="surface-well rounded-xl p-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="title-5 flex items-center gap-2 text-[#EDEDED]">
                    <Globe size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '出站节点池与延迟探活', en: 'Egress nodes & latency probe' })}</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleProbeNodes}
                    disabled={probing}
                    className="focus-ring caption-4 inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/[0.10] bg-[#1F1F1F] px-2.5 py-1.5 font-mono text-[#EDEDED] transition-colors duration-300 hover:bg-[#272727] disabled:opacity-50"
                  >
                    <ArrowsClockwise size={14} weight="regular" className={probing ? 'animate-spin' : ''} />
                    <span>{t({ zh: '测速探活', en: 'Probe RTT' })}</span>
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {nodes.map((node) => (
                    <div
                      key={node.id}
                      className="rounded-lg border border-white/[0.08] bg-[#181818] p-3"
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="caption-3 font-mono text-[#EDEDED]">{node.name}</span>
                        <span className="caption-4 font-mono tabular-nums text-[#4CC38A]">
                          {node.rttMs}ms
                        </span>
                      </div>
                      <div className="caption-5 mt-1 text-[#85858B]">{t(node.source)}</div>
                      <div className="caption-5 mt-0.5 font-mono text-[#A1A1A6]">{node.protocol}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Live TPROXY & DNS Packet Route Tracer */}
            <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-5">
              <div className="space-y-4">
                <div className="pb-3">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Pulse size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: '透明代理数据包路由追踪器', en: 'TPROXY packet route tracer' })}</span>
                  </div>
                  <div className="caption-5 mt-1 text-[#85858B]">
                    {t({
                      zh: '修改左侧任意设备分流策略，再点击追踪验证实际命中路径',
                      en: 'Change any device policy on the left, then trace how packets route through OpenWrt',
                    })}
                  </div>
                </div>

                <div className="h-px bg-white/[0.08]" />

                <div className="space-y-3">
                  <div>
                    <label className="caption-4 mb-1 block text-[#A1A1A6]">
                      {t({ zh: '源局域网设备', en: 'Source LAN device' })}
                    </label>
                    <select
                      value={traceDeviceId}
                      onChange={(e) => setTraceDeviceId(e.target.value)}
                      aria-label="Source LAN device"
                      className="focus-ring caption-4 w-full rounded-lg border border-white/[0.10] bg-[#141415] px-3 py-2 text-[#EDEDED]"
                    >
                      {devices.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.ip}) — {t(POLICY_META[d.policy].label)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="caption-4 mb-1 block text-[#A1A1A6]">
                      {t({ zh: '目标域名', en: 'Target domain' })}
                    </label>
                    <input
                      type="text"
                      value={traceDomain}
                      onChange={(e) => setTraceDomain(e.target.value)}
                      className="focus-ring caption-4 w-full rounded-lg border border-white/[0.10] bg-[#141415] px-3 py-2 font-mono text-[#EDEDED]"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {DOMAIN_PRESETS.map((dom) => (
                        <button
                          key={dom}
                          type="button"
                          onClick={() => setTraceDomain(dom)}
                          className="focus-ring caption-5 cursor-pointer rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5 font-mono text-[#A1A1A6] transition-colors duration-200 hover:bg-[#272727] hover:text-[#EDEDED]"
                        >
                          {dom}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleTracePacket}
                    className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98]"
                  >
                    <Play size={16} weight="fill" />
                    <span>{t({ zh: '追踪数据包路径', en: 'Trace packet route' })}</span>
                  </button>
                </div>

                {/* 4-Hop Visual Path */}
                <div className="surface-well space-y-2 rounded-xl p-3">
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
                      title: 'mihomo DNS + GeoIP2',
                      sub: `Fake-IP ${traceResult.fakeIp} · ${traceResult.matchedRule}`,
                    },
                    {
                      step: 4,
                      title: `Egress: ${traceResult.egress}`,
                      sub: `Tunnel established · RTT ${traceResult.rttMs} ms`,
                    },
                  ].map((hop) => {
                    const active = traceStep >= hop.step;
                    return (
                      <div
                        key={hop.step}
                        className={`flex items-start gap-3 rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                          active
                            ? 'border-[#5B9BD5]/40 bg-[#181818] text-[#EDEDED]'
                            : 'border-white/[0.06] bg-[#141415] text-[#85858B]'
                        }`}
                      >
                        <span
                          className={`caption-5 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded font-mono tabular-nums ${
                            active ? 'bg-[#5B9BD5] text-[#141415]' : 'bg-[#272727] text-[#85858B]'
                          }`}
                        >
                          {hop.step}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="caption-4 truncate">{hop.title}</div>
                          <div className="caption-5 truncate font-mono text-[#85858B]">
                            {hop.sub}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="caption-5 flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#181818] p-3 text-[#A1A1A6]">
                <DeviceMobile size={16} weight="regular" className="shrink-0 text-[#4CC38A]" />
                <span>
                  {t({
                    zh: '外出脱离路由器时，自动切换至 Flutter Android VPN 客户端',
                    en: 'Away from the router, switch over to ClashForge Mobile (Flutter Android VPN)',
                  })}
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="quickstart-ops"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.3, ease: EASE_WEIGHTED }}
            className="grid grid-cols-1 gap-6 lg:grid-cols-12"
          >
            {/* Left: QuickStart 3-Path Deployment Wizard */}
            <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-6">
              <div className="pb-3">
                <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                  <Cloud size={16} weight="regular" className="text-[#85858B]" />
                  <span>{t({ zh: 'QuickStart 三路径自动化部署向导', en: 'QuickStart three path provisioning wizard' })}</span>
                </div>
                <p className="caption-5 mt-1 text-[#85858B]">
                  {t({
                    zh: 'ClashForge 不出售节点，完全由用户自带凭据并由 Go 后端端到端编排上线',
                    en: 'Bring your own infrastructure: automate egress setup from user credentials',
                  })}
                </p>
              </div>

              <div className="h-px bg-white/[0.08]" />

              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'cf-workers', label: 'Path A · CF Workers', icon: Lightning },
                    { id: 'vps-cf', label: 'Path B · VPS + CF', icon: HardDrives },
                    { id: 'subscription', label: 'Path C · Sub URL', icon: Broadcast },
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
                      className={`focus-ring caption-5 flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-3 text-center transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        selected
                          ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                          : 'border-white/[0.08] bg-[#181818] text-[#85858B] hover:text-[#EDEDED]'
                      }`}
                    >
                      <Icon size={16} weight="regular" className={selected ? 'text-[#5B9BD5]' : 'text-[#85858B]'} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="surface-well rounded-xl p-4">
                <div className="title-5 text-[#EDEDED]">{t(QUICKSTART_SPECS[qsPath].title)}</div>
                <div className="caption-5 mt-1 font-mono text-[#85858B]">
                  {t(QUICKSTART_SPECS[qsPath].prereq)}
                </div>

                <div className="mt-3 space-y-2">
                  {t(QUICKSTART_SPECS[qsPath].steps).map((stepText, idx) => {
                    const done = qsCompletedSteps > idx;
                    const active = qsRunning && qsCompletedSteps === idx;
                    return (
                      <div
                        key={idx}
                        className={`caption-4 flex items-center gap-2 rounded-lg border px-3 py-2 transition-colors duration-300 ${
                          done
                            ? 'border-[#4CC38A]/40 bg-[#181818] text-[#EDEDED]'
                            : active
                              ? 'border-[#5B9BD5]/50 bg-[#1F1F1F] text-[#EDEDED]'
                              : 'border-white/[0.06] bg-[#141415] text-[#85858B]'
                        }`}
                      >
                        {done ? (
                          <CheckCircle size={16} weight="regular" className="shrink-0 text-[#4CC38A]" />
                        ) : active ? (
                          <ArrowsClockwise size={16} weight="regular" className="shrink-0 animate-spin text-[#5B9BD5]" />
                        ) : (
                          <ArrowRight size={16} weight="regular" className="shrink-0 text-[#85858B]" />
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
                className="focus-ring button-sm flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
              >
                {qsRunning ? (
                  <>
                    <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                    <span>{t({ zh: 'Go 引擎编排执行中…', en: 'Provisioning pipeline running…' })}</span>
                  </>
                ) : (
                  <>
                    <Play size={16} weight="fill" />
                    <span>{t({ zh: '模拟运行 QuickStart 部署', en: 'Run QuickStart provisioning' })}</span>
                  </>
                )}
              </button>
            </div>

            {/* Right: clashforgectl Remote CLI & netdiag Diagnostics */}
            <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-6">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                  <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                    <Terminal size={16} weight="regular" className="text-[#85858B]" />
                    <span>{t({ zh: 'clashforgectl 远程运维与诊断终端', en: 'clashforgectl remote ops & netdiag' })}</span>
                  </div>
                  <span className="caption-5 inline-flex items-center gap-1 rounded border border-white/[0.08] bg-[#181818] px-2 py-0.5 font-mono text-[#4CC38A]">
                    <ShieldCheck size={14} weight="regular" />
                    <span>SSH / Self update</span>
                  </span>
                </div>

                <div className="h-px bg-white/[0.08]" />

                <div className="mt-3 flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'netdiag', label: 'clashforgectl netdiag' },
                      { id: 'upgrade', label: 'Router IPK/APK upgrade' },
                      { id: 'mobile-sync', label: 'Android / iOS gomobile' },
                      { id: 'ios-ci', label: 'VM / Android / iOS CI' },
                    ] as const
                  ).map((cmd) => (
                    <button
                      key={cmd.id}
                      type="button"
                      onClick={() => {
                        setLastCli(cmd.id);
                        setCliOutput(CLI_OUTPUTS[cmd.id]);
                      }}
                      className={`focus-ring caption-5 cursor-pointer rounded-lg border px-3 py-1.5 font-mono transition-colors duration-300 ${
                        lastCli === cmd.id
                          ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                          : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                      }`}
                    >
                      {cmd.label}
                    </button>
                  ))}
                </div>

                <div className="surface-well caption-5 mt-3 rounded-xl p-4 font-mono">
                  <div className="flex items-center justify-between pb-2 text-[#85858B]">
                    <span>clashforgectl · OpenWrt 192.168.20.1</span>
                    <span>Go 1.23 · ARM64</span>
                  </div>
                  <div className="mb-3 h-px bg-white/[0.08]" />
                  <div className="space-y-1.5">
                    {cliOutput.map((line, i) => (
                      <div
                        key={i}
                        className={
                          line.startsWith('[PASS]') || line.startsWith('[OK]')
                            ? 'text-[#4CC38A]'
                            : line.startsWith('$ ')
                              ? 'text-[#D9A043]'
                              : 'text-[#A1A1A6]'
                        }
                      >
                        {line}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 rounded-xl border border-white/[0.08] bg-[#181818] p-3 text-center">
                <div>
                  <div className="caption-3 font-mono text-[#EDEDED]">Go 1.23</div>
                  <div className="caption-5 mt-0.5 text-[#85858B]">
                    {t({ zh: '路由器控制面守护', en: 'Router daemon' })}
                  </div>
                </div>
                <div>
                  <div className="caption-3 font-mono text-[#EDEDED]">React 19</div>
                  <div className="caption-5 mt-0.5 text-[#85858B]">
                    {t({ zh: 'Web 管理台 (:7777)', en: 'Web UI (:7777)' })}
                  </div>
                </div>
                <div>
                  <div className="caption-3 font-mono text-[#EDEDED]">Flutter + gomobile</div>
                  <div className="caption-5 mt-0.5 text-[#85858B]">
                    {t({ zh: 'Android VpnService & iOS PacketTunnel', en: 'Android VpnService & iOS PacketTunnel' })}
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
