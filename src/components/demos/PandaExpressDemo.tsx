import React, { useEffect, useRef, useState } from 'react';
import {
  AlertOctagon,
  Bluetooth,
  BluetoothOff,
  CheckCircle2,
  Cloud,
  CloudOff,
  Database,
  Download,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

interface ProbeModel {
  id: 'blue2' | 'raytemp';
  name: string;
  serial: string;
  protocol: string;
  sampleMs: number;
}

const PROBES: ProbeModel[] = [
  {
    id: 'blue2',
    name: 'Probe A · Blue2-FT',
    serial: 'B2FT-88412',
    protocol: 'GATT Notify · Thermocouple',
    sampleMs: 1200,
  },
  {
    id: 'raytemp',
    name: 'Probe B · RayTemp-BLE',
    serial: 'RTBL-30971',
    protocol: 'BLE 5.0 · Dual IR/Probe',
    sampleMs: 1100,
  },
];

interface MenuItem {
  id: string;
  name: Localized<string>;
  ruleType: 'min' | 'max';
  thresholdF: number;
  normalRange: [number, number];
  anomalyRange: [number, number];
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'orange-chicken',
    name: { zh: '陈皮鸡 Orange Chicken', en: 'Orange Chicken' },
    ruleType: 'min',
    thresholdF: 165,
    normalRange: [171, 184],
    anomalyRange: [148, 159],
  },
  {
    id: 'kung-pao',
    name: { zh: '宫保鸡丁 Kung Pao Chicken', en: 'Kung Pao Chicken' },
    ruleType: 'min',
    thresholdF: 165,
    normalRange: [169, 182],
    anomalyRange: [151, 161],
  },
  {
    id: 'cold-sauce',
    name: { zh: '冷制酱汁 Cold Prep Sauce', en: 'Cold Prep Sauce' },
    ruleType: 'max',
    thresholdF: 41,
    normalRange: [35, 39],
    anomalyRange: [44, 50],
  },
];

interface TempReading {
  id: string;
  storeId: string;
  storeName: string;
  itemId: string;
  itemName: Localized<string>;
  tempF: number;
  thresholdLabel: string;
  status: 'safe' | 'alert';
  probeName: string;
  probeSerial: string;
  operator: string;
  timestamp: string;
  syncState: 'synced' | 'offline-draft';
  correctiveAction?: Localized<string>;
}

const STORES = [
  { id: '1042', name: 'Store #1042 · Pasadena' },
  { id: '2188', name: 'Store #2188 · San Jose' },
  { id: '3091', name: 'Store #3091 · Austin' },
];

const INITIAL_READINGS: TempReading[] = [
  {
    id: 'r-101',
    storeId: '1042',
    storeName: 'Store #1042 · Pasadena',
    itemId: 'orange-chicken',
    itemName: { zh: '陈皮鸡 Orange Chicken', en: 'Orange Chicken' },
    tempF: 176.4,
    thresholdLabel: '≥ 165°F',
    status: 'safe',
    probeName: 'Probe A · Blue2-FT',
    probeSerial: 'B2FT-88412',
    operator: 'M. Chen (Shift Lead)',
    timestamp: '10:42:18',
    syncState: 'synced',
  },
  {
    id: 'r-102',
    storeId: '2188',
    storeName: 'Store #2188 · San Jose',
    itemId: 'cold-sauce',
    itemName: { zh: '冷制酱汁 Cold Prep Sauce', en: 'Cold Prep Sauce' },
    tempF: 46.8,
    thresholdLabel: '≤ 41°F',
    status: 'alert',
    probeName: 'Probe B · RayTemp-BLE',
    probeSerial: 'RTBL-30971',
    operator: 'D. Patel (Line Cook)',
    timestamp: '10:36:05',
    syncState: 'synced',
    correctiveAction: {
      zh: '已移入备用冰浴槽降温并标记批次复检，15 分钟内复测达标 (38.2°F)',
      en: 'Moved to ice bath & flagged batch for re-check; re-sampled at 38.2°F within 15 min',
    },
  },
  {
    id: 'r-103',
    storeId: '3091',
    storeName: 'Store #3091 · Austin',
    itemId: 'kung-pao',
    itemName: { zh: '宫保鸡丁 Kung Pao Chicken', en: 'Kung Pao Chicken' },
    tempF: 154.2,
    thresholdLabel: '≥ 165°F',
    status: 'alert',
    probeName: 'Probe A · Blue2-FT',
    probeSerial: 'B2FT-88412',
    operator: 'L. Garcia (Kitchen Mgr)',
    timestamp: '10:21:49',
    syncState: 'synced',
    correctiveAction: {
      zh: '已回锅复热至 174°F 以上并更新保温台设定，Okta 审计记录已签核',
      en: 'Reheated in wok above 174°F & recalibrated steam table; signed off in Okta audit trail',
    },
  },
];

// Genuine IndexedDB helpers for offline-first draft storage
const IDB_NAME = 'play_link_cv_panda_temp_log';
const IDB_STORE = 'offline_drafts';

function openTempDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = window.indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: 'id' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbPutDraft(reading: TempReading): Promise<void> {
  try {
    const db = await openTempDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(reading);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // fallback silently to React state if private browsing blocks IDB
  }
}

async function idbGetAllDrafts(): Promise<TempReading[]> {
  try {
    const db = await openTempDb();
    const list = await new Promise<TempReading[]>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).getAll();
      req.onsuccess = () => resolve((req.result as TempReading[]) ?? []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return list;
  } catch {
    return [];
  }
}

async function idbClearDrafts(): Promise<void> {
  try {
    const db = await openTempDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // ignore
  }
}

export const PandaExpressDemo: React.FC = () => {
  const { t, locale } = useI18n();
  const [selectedProbeId, setSelectedProbeId] = useState<'blue2' | 'raytemp'>('blue2');
  const [selectedItemId, setSelectedItemId] = useState<string>(MENU_ITEMS[0].id);
  const [injectAnomaly, setInjectAnomaly] = useState(false);

  // Chaos switches
  const [isOffline, setIsOffline] = useState(false);
  const [bleState, setBleState] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');
  const [bleIsolationNotice, setBleIsolationNotice] = useState<string | null>(null);

  // Live sampling state
  const [isSampling, setIsSampling] = useState(false);
  const [curvePoints, setCurvePoints] = useState<number[]>([72, 118, 152, 169, 175.8, 176.4]);
  const [liveTemp, setLiveTemp] = useState<number>(176.4);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);

  // HQ & Drafts
  const [syncedReadings, setSyncedReadings] = useState<TempReading[]>(INITIAL_READINGS);
  const [offlineDrafts, setOfflineDrafts] = useState<TempReading[]>([]);
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [selectedAnomalyId, setSelectedAnomalyId] = useState<string | null>('r-102');

  const samplingTimerRef = useRef<number | null>(null);
  const bleDisconnectedRef = useRef(false);

  // Hydrate any persisted IndexedDB drafts on mount
  useEffect(() => {
    let active = true;
    idbGetAllDrafts().then((drafts) => {
      if (active && drafts.length > 0) {
        setOfflineDrafts(drafts);
      }
    });
    return () => {
      active = false;
      if (samplingTimerRef.current) window.clearInterval(samplingTimerRef.current);
    };
  }, []);

  const selectedProbe = PROBES.find((p) => p.id === selectedProbeId) ?? PROBES[0];
  const selectedItem = MENU_ITEMS.find((i) => i.id === selectedItemId) ?? MENU_ITEMS[0];

  const handleSampleTemp = () => {
    if (isSampling || bleState !== 'connected') return;
    setBleIsolationNotice(null);
    bleDisconnectedRef.current = false;
    setIsSampling(true);

    const [minV, maxV] = injectAnomaly ? selectedItem.anomalyRange : selectedItem.normalRange;
    const targetTemp = Number((minV + Math.random() * (maxV - minV)).toFixed(1));
    const startTemp = selectedItem.ruleType === 'min' ? 76 : 64;

    const totalSteps = 8;
    let step = 0;
    const pts: number[] = [startTemp];
    setCurvePoints(pts);
    setLiveTemp(startTemp);

    samplingTimerRef.current = window.setInterval(async () => {
      step += 1;
      // Check if user triggered BLE disconnect mid-sample!
      if (bleDisconnectedRef.current) {
        if (samplingTimerRef.current) window.clearInterval(samplingTimerRef.current);
        setIsSampling(false);
        return;
      }

      const progress = step / totalSteps;
      const eased = 1 - Math.pow(1 - progress, 2.2);
      const jitter = step === totalSteps ? 0 : (Math.random() - 0.5) * 2.4;
      const val = Number((startTemp + (targetTemp - startTemp) * eased + jitter).toFixed(1));
      pts.push(val);
      setCurvePoints([...pts]);
      setLiveTemp(val);

      if (step >= totalSteps) {
        if (samplingTimerRef.current) window.clearInterval(samplingTimerRef.current);
        setIsSampling(false);

        const isSafe =
          selectedItem.ruleType === 'min'
            ? val >= selectedItem.thresholdF
            : val <= selectedItem.thresholdF;

        const newReading: TempReading = {
          id: `r-${Date.now().toString().slice(-5)}`,
          storeId: '1042',
          storeName: 'Store #1042 · Pasadena',
          itemId: selectedItem.id,
          itemName: selectedItem.name,
          tempF: val,
          thresholdLabel:
            selectedItem.ruleType === 'min'
              ? `≥ ${selectedItem.thresholdF}°F`
              : `≤ ${selectedItem.thresholdF}°F`,
          status: isSafe ? 'safe' : 'alert',
          probeName: selectedProbe.name,
          probeSerial: selectedProbe.serial,
          operator: 'J. Wu (Store PWA)',
          timestamp: new Date().toTimeString().slice(0, 8),
          syncState: isOffline ? 'offline-draft' : 'synced',
          correctiveAction: isSafe
            ? undefined
            : {
                zh: '系统已自动触发食安预警，等待值班经理执行复热/降温并签核',
                en: 'Auto-flagged for food safety alert; awaiting shift manager corrective sign-off',
              },
        };

        if (isOffline) {
          await idbPutDraft(newReading);
          setOfflineDrafts((prev) => [newReading, ...prev]);
        } else {
          setSyncedReadings((prev) => [newReading, ...prev]);
          if (!isSafe) setSelectedAnomalyId(newReading.id);
        }
      }
    }, 150);
  };

  const handleSimulateBleDisconnect = () => {
    bleDisconnectedRef.current = true;
    if (samplingTimerRef.current) {
      window.clearInterval(samplingTimerRef.current);
      samplingTimerRef.current = null;
    }
    const interruptedDuringRead = isSampling;
    setIsSampling(false);
    setBleState('disconnected');
    setBleIsolationNotice(
      interruptedDuringRead
        ? t({
            zh: '采样中断隔离已触发：检测到 BLE GATT 断连，已丢弃未稳定脏读数（不写入数据库），正在自动重连...',
            en: 'Sampling isolation triggered: BLE GATT dropped mid-read, discarded corrupted sample & auto-reconnecting...',
          })
        : t({
            zh: 'BLE 探针连接已断开：采样锁已激活（防止误写），正在执行指数退避重连...',
            en: 'BLE probe dropped: sampling mutex engaged to prevent dirty writes, running auto-reconnect...',
          }),
    );

    window.setTimeout(() => {
      setBleState('reconnecting');
    }, 900);

    window.setTimeout(() => {
      setBleState('connected');
      bleDisconnectedRef.current = false;
      setBleIsolationNotice(
        t({
          zh: `${selectedProbe.name} 自动重连成功（GATT 通道恢复），可安全发起下一次独立采样。`,
          en: `${selectedProbe.name} reconnected cleanly (GATT restored). Ready for isolated sampling.`,
        }),
      );
    }, 2300);
  };

  const handleToggleOffline = async () => {
    if (!isOffline) {
      setIsOffline(true);
      setSyncBanner(null);
    } else {
      setIsOffline(false);
      if (offlineDrafts.length > 0) {
        const count = offlineDrafts.length;
        const flushed: TempReading[] = offlineDrafts.map((d) => ({
          ...d,
          syncState: 'synced',
        }));
        await idbClearDrafts();
        setOfflineDrafts([]);
        setSyncedReadings((prev) => [...flushed, ...prev]);
        const firstAlert = flushed.find((f) => f.status === 'alert');
        if (firstAlert) setSelectedAnomalyId(firstAlert.id);
        setSyncBanner(
          t({
            zh: `Workbox 后台同步队列已完成：${count} 条 IndexedDB 离线草稿已安全入库总部大盘！`,
            en: `Workbox sync queue flushed: ${count} IndexedDB offline draft(s) committed to HQ Dashboard!`,
          }),
        );
        window.setTimeout(() => setSyncBanner(null), 4500);
      }
    }
  };

  const filteredReadings =
    storeFilter === 'all'
      ? syncedReadings
      : syncedReadings.filter((r) => r.storeId === storeFilter);

  const safeCount = filteredReadings.filter((r) => r.status === 'safe').length;
  const complianceRate =
    filteredReadings.length === 0 ? 100 : Math.round((safeCount / filteredReadings.length) * 100);
  const anomalies = filteredReadings.filter((r) => r.status === 'alert');
  const selectedAnomaly =
    anomalies.find((a) => a.id === selectedAnomalyId) ?? anomalies[0] ?? null;

  const handleExportCsv = () => {
    const header = [
      'ID',
      'Store',
      'MenuItem',
      'TempF',
      'Threshold',
      'Status',
      'Probe',
      'ProbeSerial',
      'Operator',
      'Timestamp',
    ];
    const rows = filteredReadings.map((r) => [
      r.id,
      `"${r.storeName}"`,
      `"${r.itemName[locale]}"`,
      r.tempF.toFixed(1),
      `"${r.thresholdLabel}"`,
      r.status.toUpperCase(),
      `"${r.probeName}"`,
      r.probeSerial,
      `"${r.operator}"`,
      r.timestamp,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `panda-temp-log-${storeFilter}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Build SVG polyline path for live temp curve
  const minChart = Math.min(...curvePoints, 30);
  const maxChart = Math.max(...curvePoints, 190);
  const chartCoords = curvePoints
    .map((pt, i) => {
      const x = curvePoints.length <= 1 ? 10 : 10 + (i / (curvePoints.length - 1)) * 260;
      const y = 70 - ((pt - minChart) / Math.max(1, maxChart - minChart)) * 56;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="space-y-5">
      {/* Chaos Engineering Control Strip */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#070B14] p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
          <ShieldAlert className="h-4 w-4 text-emerald-400" />
          {t({ zh: '混沌工程开关 (Chaos Switches)', en: 'Chaos Engineering Switches' })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateBleDisconnect}
            disabled={bleState !== 'connected'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400/40 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20 disabled:opacity-50 cursor-pointer"
          >
            <BluetoothOff className="h-3.5 w-3.5" />
            {t({ zh: '模拟 BLE 探针断连', en: 'Simulate BLE Disconnect' })}
          </button>

          <button
            type="button"
            onClick={handleToggleOffline}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
              isOffline
                ? 'border-rose-400/50 bg-rose-500/20 text-rose-100'
                : 'border-emerald-400/35 bg-emerald-500/10 text-emerald-200 hover:bg-emerald-500/20'
            }`}
          >
            {isOffline ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
            {isOffline
              ? t({ zh: '门店离线中 · 点击恢复网络同步', en: 'Store Offline · Click to Reconnect & Sync' })
              : t({ zh: '模拟门店断网 (IndexedDB)', en: 'Simulate Store Offline' })}
          </button>
        </div>
      </div>

      {/* Sync confirmation banner */}
      {syncBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-100">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span>{syncBanner}</span>
        </div>
      )}

      {/* Split Layout: Store PWA (Left) + HQ Ops Dashboard (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Store PWA */}
        <div className="space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-white">
                <Thermometer className="h-4 w-4 text-emerald-400" />
                {t({ zh: '门店 PWA · Store #1042', en: 'Store PWA · Store #1042' })}
              </div>
              <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                React PWA · BLE GATT · IndexedDB + Workbox
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  bleState === 'connected'
                    ? 'bg-sky-500/15 text-sky-300'
                    : bleState === 'reconnecting'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'bg-rose-500/20 text-rose-200'
                }`}
              >
                <Bluetooth className="h-3 w-3" />
                {bleState === 'connected'
                  ? 'BLE OK'
                  : bleState === 'reconnecting'
                    ? 'RECONNECTING...'
                    : 'BLE LOST'}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold ${
                  isOffline ? 'bg-amber-500/20 text-amber-200' : 'bg-emerald-500/15 text-emerald-300'
                }`}
              >
                {isOffline ? <CloudOff className="h-3 w-3" /> : <Cloud className="h-3 w-3" />}
                {isOffline ? 'OFFLINE' : 'ONLINE'}
              </span>
            </div>
          </div>

          {/* Probe Selector */}
          <div>
            <div className="mb-1.5 text-[11px] font-semibold text-slate-400">
              {t({ zh: '选择蓝牙测温探针', en: 'Select BLE Temp Probe' })}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PROBES.map((probe) => (
                <button
                  key={probe.id}
                  type="button"
                  onClick={() => setSelectedProbeId(probe.id)}
                  className={`rounded-xl border p-2.5 text-left transition cursor-pointer ${
                    selectedProbeId === probe.id
                      ? 'border-emerald-400/50 bg-emerald-500/10 text-white'
                      : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-semibold">{probe.name}</div>
                  <div className="mt-0.5 font-mono text-[10px] text-slate-400">{probe.serial}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Menu Item Selector */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-slate-400">
              <span>{t({ zh: '选择测温菜品', en: 'Select Menu Item' })}</span>
              <label className="inline-flex items-center gap-1.5 text-[11px] font-normal text-amber-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={injectAnomaly}
                  onChange={(e) => setInjectAnomaly(e.target.checked)}
                  className="accent-amber-400"
                />
                {t({ zh: '模拟超标温度', en: 'Inject Out-of-Range Temp' })}
              </label>
            </div>
            <div className="space-y-1.5">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs transition cursor-pointer ${
                    selectedItemId === item.id
                      ? 'border-emerald-400/50 bg-emerald-500/10 text-white'
                      : 'border-white/[0.06] bg-white/[0.02] text-slate-300 hover:border-white/15'
                  }`}
                >
                  <span className="font-medium">{t(item.name)}</span>
                  <span className="font-mono text-[11px] text-emerald-300">
                    {item.ruleType === 'min' ? `≥ ${item.thresholdF}°F` : `≤ ${item.thresholdF}°F`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Stabilization Curve & Sample Button */}
          <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-[11px] text-slate-400">
                {t({ zh: '实时稳定曲线', en: 'LIVE STABILIZATION CURVE' })}
              </span>
              <span className="font-display text-2xl font-bold text-white">
                {liveTemp.toFixed(1)}
                <span className="ml-0.5 text-sm font-normal text-slate-400">°F</span>
              </span>
            </div>

            <svg viewBox="0 0 280 80" className="mt-2 h-20 w-full overflow-visible">
              <defs>
                <linearGradient id="tempLine" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38BDF8" />
                  <stop offset="100%" stopColor="#34D399" />
                </linearGradient>
              </defs>
              <line x1="10" y1="22" x2="270" y2="22" stroke="rgba(52,211,153,0.22)" strokeDasharray="4 4" />
              <polyline
                fill="none"
                stroke="url(#tempLine)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartCoords}
              />
            </svg>

            {bleIsolationNotice && (
              <div className="mt-2 rounded-lg border border-amber-400/35 bg-amber-500/10 px-2.5 py-2 text-[11px] leading-relaxed text-amber-100">
                {bleIsolationNotice}
              </div>
            )}

            <button
              type="button"
              onClick={handleSampleTemp}
              disabled={isSampling || bleState !== 'connected'}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-4 py-2.5 text-xs font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-50 cursor-pointer"
            >
              {isSampling ? (
                <>
                  <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                  {t({ zh: 'BLE 探针稳定采样中...（可点上方断连测试隔离）', en: 'Sampling BLE Probe... (try BLE Disconnect!)' })}
                </>
              ) : (
                <>
                  <Thermometer className="h-3.5 w-3.5" />
                  {t({ zh: '采集温度 (Sample Temp)', en: 'Sample Temp' })}
                </>
              )}
            </button>
          </div>

          {/* IndexedDB Offline Draft Queue */}
          <div className="rounded-xl border border-amber-400/20 bg-amber-500/[0.04] p-3">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 font-semibold text-amber-200">
                <Database className="h-3.5 w-3.5 text-amber-400" />
                {t({ zh: 'IndexedDB 离线草稿队列', en: 'IndexedDB Offline Draft Queue' })}
              </span>
              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-200">
                {offlineDrafts.length} {t({ zh: '待同步', en: 'PENDING' })}
              </span>
            </div>
            {offlineDrafts.length === 0 ? (
              <p className="mt-1.5 text-[11px] text-slate-400">
                {t({
                  zh: '开启上方「模拟门店断网」后再采集温度，数据将真实写入浏览器 IndexedDB，恢复联网后自动同步至右侧总部看板。',
                  en: 'Enable "Simulate Store Offline" and sample temp to persist real IndexedDB drafts, then reconnect to flush to HQ.',
                })}
              </p>
            ) : (
              <div className="mt-2 space-y-1.5">
                {offlineDrafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="flex items-center justify-between rounded-lg border border-amber-400/30 bg-amber-500/10 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="font-medium text-amber-100">{t(draft.itemName)}</span>
                    <span className="font-mono text-amber-200">
                      {draft.tempF}°F · Offline Draft
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: HQ Ops Dashboard */}
        <div className="flex flex-col justify-between space-y-4 rounded-2xl border border-white/[0.08] bg-[#090F1D] p-4 lg:col-span-7">
          <div className="space-y-4">
            {/* HQ Header + Filter + Export CSV */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
              <div>
                <div className="text-xs font-bold text-white">
                  {t({ zh: '总部食安运维大盘 (HQ Ops Dashboard)', en: 'HQ Food Safety Ops Dashboard' })}
                </div>
                <div className="mt-0.5 font-mono text-[10px] text-slate-400">
                  .NET 10 API · SQL Server · Okta Org/Store RBAC
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                  aria-label="Filter by store"
                  className="rounded-lg border border-white/[0.1] bg-[#070B14] px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-400/50"
                >
                  <option value="all">{t({ zh: '全部门店 (All Stores)', en: 'All Stores' })}</option>
                  {STORES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-500/10 px-3 py-1.5 text-xs font-semibold text-emerald-200 transition hover:bg-emerald-500/20 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t({ zh: '导出 CSV 报表', en: 'Export CSV' })}
                </button>
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="text-[11px] text-slate-400">
                  {t({ zh: '实时合规率', en: 'Compliance Rate' })}
                </div>
                <div
                  className={`mt-1 font-display text-2xl font-bold ${
                    complianceRate >= 80 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {complianceRate}%
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
                <div className="text-[11px] text-slate-400">
                  {t({ zh: '已同步记录', en: 'Synced Readings' })}
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-white">
                  {filteredReadings.length}
                </div>
              </div>
              <div className="rounded-xl border border-rose-500/25 bg-rose-500/[0.05] p-3">
                <div className="text-[11px] text-rose-300">
                  {t({ zh: '待审异常项', en: 'Flagged Anomalies' })}
                </div>
                <div className="mt-1 font-display text-2xl font-bold text-rose-400">
                  {anomalies.length}
                </div>
              </div>
            </div>

            {/* Readings Table */}
            <div className="overflow-x-auto rounded-xl border border-white/[0.06]">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] font-mono text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-3 py-2">{t({ zh: '门店 / 菜品', en: 'Store / Item' })}</th>
                    <th className="px-3 py-2">{t({ zh: '温度', en: 'Temp' })}</th>
                    <th className="px-3 py-2">{t({ zh: '状态', en: 'Status' })}</th>
                    <th className="px-3 py-2">{t({ zh: '时间', en: 'Time' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {filteredReadings.slice(0, 6).map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => row.status === 'alert' && setSelectedAnomalyId(row.id)}
                      className={`transition ${
                        row.status === 'alert'
                          ? 'cursor-pointer bg-rose-500/[0.06] hover:bg-rose-500/[0.12]'
                          : 'hover:bg-white/[0.02]'
                      }`}
                    >
                      <td className="px-3 py-2">
                        <div className="font-medium text-slate-100">{t(row.itemName)}</div>
                        <div className="text-[10px] text-slate-400">{row.storeName}</div>
                      </td>
                      <td className="px-3 py-2 font-mono font-semibold text-white">
                        {row.tempF.toFixed(1)}°F
                        <span className="ml-1 text-[10px] font-normal text-slate-500">
                          ({row.thresholdLabel})
                        </span>
                      </td>
                      <td className="px-3 py-2">
                        {row.status === 'safe' ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                            SAFE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-semibold text-rose-200">
                            ALERT · {t({ zh: '点击下钻', en: 'Inspect' })}
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-2 font-mono text-[11px] text-slate-400">
                        {row.timestamp}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Red Anomaly Drill-Down Panel */}
          <div className="rounded-xl border border-rose-500/35 bg-rose-500/[0.07] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                <AlertOctagon className="h-4 w-4 text-rose-400" />
                {t({ zh: '异常审计下钻面板 (Anomaly Drill-Down)', en: 'Anomaly Audit Drill-Down' })}
              </div>
              {selectedAnomaly && (
                <span className="font-mono text-[10px] text-rose-300">
                  AUDIT #{selectedAnomaly.id.toUpperCase()}
                </span>
              )}
            </div>

            {selectedAnomaly ? (
              <div className="mt-2.5 space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-300">
                  <span>
                    <strong className="text-white">{t(selectedAnomaly.itemName)}</strong> (
                    {selectedAnomaly.tempF}°F vs {selectedAnomaly.thresholdLabel})
                  </span>
                  <span className="font-mono text-slate-400">
                    {selectedAnomaly.probeName} ({selectedAnomaly.probeSerial})
                  </span>
                  <span className="text-slate-400">{selectedAnomaly.operator}</span>
                </div>
                <div className="rounded-lg border border-rose-400/20 bg-black/25 px-3 py-2 text-[11px] leading-relaxed text-rose-100">
                  <strong className="text-rose-300">
                    {t({ zh: '纠正措施与审计追踪：', en: 'Corrective Action & Audit Trail: ' })}
                  </strong>
                  {selectedAnomaly.correctiveAction
                    ? t(selectedAnomaly.correctiveAction)
                    : t({ zh: '等待复检确认', en: 'Pending re-check confirmation' })}
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-400">
                {t({
                  zh: '当前筛选门店无异常记录，勾选左侧「模拟超标温度」即可测试异常下钻。',
                  en: 'No anomalies in current store filter — toggle "Inject Out-of-Range Temp" to test.',
                })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
