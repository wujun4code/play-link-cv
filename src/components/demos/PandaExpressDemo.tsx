import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowsClockwise,
  Bluetooth,
  BluetoothSlash,
  CheckCircle,
  Cloud,
  CloudSlash,
  Database,
  DownloadSimple,
  ShieldWarning,
  Thermometer,
  WarningOctagon,
  WifiHigh,
  WifiSlash,
} from '@phosphor-icons/react';
import { useI18n } from '../../i18n/context';
import type { Localized } from '../../i18n/types';

interface ProbeModel {
  id: 'thermapen' | 'thermopro';
  name: string;
  serial: string;
  protocol: string;
  sampleMs: number;
}

const PROBES: ProbeModel[] = [
  {
    id: 'thermapen',
    name: 'Thermapen ONE Blue',
    serial: 'TP1B-88412',
    protocol: 'Web Bluetooth · GATT Notify',
    sampleMs: 1200,
  },
  {
    id: 'thermopro',
    name: 'ThermoPro P426',
    serial: 'P426-30971',
    protocol: 'Web Bluetooth · GATT Notify',
    sampleMs: 1100,
  },
];

type StoreLang = 'en' | 'es' | 'zh-TW';

const STORE_I18N: Record<StoreLang, { probeLabel: string; configLabel: string; hqTemplate: string; storeOverride: string; slotBadge: string }> = {
  en: {
    probeLabel: 'Web Bluetooth / GATT Probe',
    configLabel: 'Config model',
    hqTemplate: 'HQ Template (≥165°F / ≤41°F)',
    storeOverride: 'Store #1042 Override (+168°F Hot Hold)',
    slotBadge: 'Azure DevOps Slots · Manual Swap',
  },
  es: {
    probeLabel: 'Sonda BLE / GATT',
    configLabel: 'Modelo de config',
    hqTemplate: 'Plantilla HQ (≥165°F / ≤41°F)',
    storeOverride: 'Ajuste Tienda #1042 (+168°F)',
    slotBadge: 'Azure DevOps · Swap manual',
  },
  'zh-TW': {
    probeLabel: 'Web Bluetooth / GATT 探針',
    configLabel: '配置模型',
    hqTemplate: '總部模板（≥165°F / ≤41°F）',
    storeOverride: '門店 #1042 覆蓋（熱食 ≥168°F）',
    slotBadge: 'Azure DevOps 部署槽位 · Manual Swap',
  },
};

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
    probeName: 'Thermapen ONE Blue',
    probeSerial: 'TP1B-88412',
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
    probeName: 'ThermoPro P426',
    probeSerial: 'P426-30971',
    operator: 'D. Patel (Line Cook)',
    timestamp: '10:36:05',
    syncState: 'synced',
    correctiveAction: {
      zh: '已移入备用冰浴槽降温并标记批次复检，15 分钟内复测达标 (38.2°F)',
      en: 'Moved to ice bath and flagged batch for re check; re sampled at 38.2°F within 15 min',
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
    probeName: 'Thermapen ONE Blue',
    probeSerial: 'TP1B-88412',
    operator: 'L. Garcia (Kitchen Mgr)',
    timestamp: '10:21:49',
    syncState: 'synced',
    correctiveAction: {
      zh: '已回锅复热至 174°F 以上并更新保温台设定，Okta 审计记录已签核',
      en: 'Reheated in wok above 174°F and recalibrated steam table; signed off in Okta audit trail',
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
  const [selectedProbeId, setSelectedProbeId] = useState<'thermapen' | 'thermopro'>('thermapen');
  const [storeLang, setStoreLang] = useState<StoreLang>('en');
  const [useStoreOverride, setUseStoreOverride] = useState<boolean>(false);
  const [selectedItemId, setSelectedItemId] = useState<string>(MENU_ITEMS[0].id);
  const [injectAnomaly, setInjectAnomaly] = useState(false);

  const [isOffline, setIsOffline] = useState(false);
  const [bleState, setBleState] = useState<'connected' | 'disconnected' | 'reconnecting'>('connected');
  const [bleIsolationNotice, setBleIsolationNotice] = useState<string | null>(null);

  const [isSampling, setIsSampling] = useState(false);
  const [curvePoints, setCurvePoints] = useState<number[]>([72, 118, 152, 169, 175.8, 176.4]);
  const [liveTemp, setLiveTemp] = useState<number>(176.4);
  const [syncBanner, setSyncBanner] = useState<string | null>(null);

  const [syncedReadings, setSyncedReadings] = useState<TempReading[]>(INITIAL_READINGS);
  const [offlineDrafts, setOfflineDrafts] = useState<TempReading[]>([]);
  const [storeFilter, setStoreFilter] = useState<string>('all');
  const [selectedAnomalyId, setSelectedAnomalyId] = useState<string | null>('r-102');

  const samplingTimerRef = useRef<number | null>(null);
  const bleDisconnectedRef = useRef(false);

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
                zh: '系统已自动触发食安预警，等待值班经理执行复热或降温并签核',
                en: 'Flagged for food safety review; awaiting shift manager corrective sign off',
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
            zh: '采样中断隔离已触发：检测到 BLE GATT 断连，已丢弃未稳定脏读数（不写入数据库），正在自动重连…',
            en: 'Sampling isolation triggered: BLE GATT dropped mid read, discarded partial sample and reconnecting…',
          })
        : t({
            zh: 'BLE 探针连接已断开：采样锁已激活（防止误写），正在执行指数退避重连…',
            en: 'BLE probe dropped: sampling mutex active to prevent dirty writes, running reconnect…',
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
          zh: `${selectedProbe.name} 自动重连完成（GATT 通道恢复），可安全发起下一次独立采样。`,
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
            zh: `Workbox 后台同步队列已完成：${count} 条 IndexedDB 离线草稿已入库总部大盘。`,
            en: `Workbox sync queue flushed: ${count} IndexedDB offline draft(s) committed to HQ dashboard.`,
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
    <div className="space-y-6">
      {/* Chaos Engineering Control Strip */}
      <div className="surface-raised flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
          <ShieldWarning size={16} weight="regular" className="text-[#85858B]" />
          <span>{t({ zh: '混沌工程故障开关', en: 'Fault injection switches' })}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleSimulateBleDisconnect}
            disabled={bleState !== 'connected'}
            className="focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#D9A043]/40 bg-[#181818] px-3 py-2 text-[#D9A043] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98] disabled:opacity-50"
          >
            <BluetoothSlash size={16} weight="regular" />
            <span>{t({ zh: '模拟 BLE 探针断连', en: 'Simulate BLE disconnect' })}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleOffline}
            className={`focus-ring button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 transition-[background-color,border-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] ${
              isOffline
                ? 'border-[#E5484D]/50 bg-[#272727] text-[#E5484D]'
                : 'border-white/[0.10] bg-[#181818] text-[#EDEDED] hover:bg-[#272727]'
            }`}
          >
            {isOffline ? <WifiSlash size={16} weight="regular" /> : <WifiHigh size={16} weight="regular" className="text-[#4CC38A]" />}
            <span>
              {isOffline
                ? t({ zh: '门店离线中 · 点击恢复同步', en: 'Store offline · reconnect & sync' })
                : t({ zh: '模拟门店断网 (IndexedDB)', en: 'Simulate store offline' })}
            </span>
          </button>
        </div>
      </div>

      {syncBanner && (
        <div className="caption-4 flex items-center gap-2 rounded-xl border border-[#4CC38A]/35 bg-[#1F1F1F] px-4 py-3 text-[#4CC38A]">
          <CheckCircle size={16} weight="regular" className="shrink-0" />
          <span>{syncBanner}</span>
        </div>
      )}

      {/* Split Layout: Store PWA (Left) + HQ Ops Dashboard (Right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* LEFT: Store PWA */}
        <div className="surface-raised space-y-4 rounded-2xl p-4 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <div>
              <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                <Thermometer size={16} weight="regular" className="text-[#85858B]" />
                <span>Store PWA · Store #1042</span>
              </div>
              <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                React PWA · BLE GATT · IndexedDB
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`caption-5 inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono ${
                  bleState === 'connected'
                    ? 'text-[#5B9BD5]'
                    : bleState === 'reconnecting'
                      ? 'text-[#D9A043]'
                      : 'text-[#E5484D]'
                }`}
              >
                <Bluetooth size={14} weight="regular" />
                <span>
                  {bleState === 'connected'
                    ? 'BLE ok'
                    : bleState === 'reconnecting'
                      ? 'Reconnecting'
                      : 'BLE lost'}
                </span>
              </span>
              <span
                className={`caption-5 inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-[#141415] px-2 py-0.5 font-mono ${
                  isOffline ? 'text-[#D9A043]' : 'text-[#4CC38A]'
                }`}
              >
                {isOffline ? <CloudSlash size={14} weight="regular" /> : <Cloud size={14} weight="regular" />}
                <span>{isOffline ? 'Offline' : 'Online'}</span>
              </span>
            </div>
          </div>

          <div className="h-px bg-white/[0.08]" />

          {/* 3-Language Data-Driven UI & HQ Template + Store Override */}
          <div className="surface-well space-y-2.5 rounded-xl p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="caption-5 font-mono text-[#85858B]">
                {STORE_I18N[storeLang].configLabel}
              </span>
              <div className="inline-flex rounded-lg border border-white/[0.08] bg-[#141415] p-0.5">
                {(['en', 'es', 'zh-TW'] as StoreLang[]).map((lng) => (
                  <button
                    key={lng}
                    type="button"
                    onClick={() => setStoreLang(lng)}
                    className={`focus-ring caption-5 cursor-pointer rounded px-2 py-0.5 font-mono transition-colors ${
                      storeLang === lng
                        ? 'bg-[#272727] text-[#EDEDED]'
                        : 'text-[#85858B] hover:text-[#EDEDED]'
                    }`}
                  >
                    {lng === 'zh-TW' ? '繁中' : lng.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="caption-5 text-[#A1A1A6]">
                {useStoreOverride
                  ? STORE_I18N[storeLang].storeOverride
                  : STORE_I18N[storeLang].hqTemplate}
              </span>
              <button
                type="button"
                onClick={() => setUseStoreOverride((v) => !v)}
                className={`focus-ring caption-5 cursor-pointer rounded border px-2 py-0.5 font-mono transition-colors ${
                  useStoreOverride
                    ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                    : 'border-white/[0.10] bg-[#181818] text-[#A1A1A6] hover:text-[#EDEDED]'
                }`}
              >
                {useStoreOverride
                  ? t({ zh: '门店覆盖：开', en: 'Store override: On' })
                  : t({ zh: '总部模板', en: 'HQ template' })}
              </button>
            </div>
          </div>

          {/* Probe Selector */}
          <div>
            <div className="caption-4 mb-2 text-[#A1A1A6]">
              {STORE_I18N[storeLang].probeLabel}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {PROBES.map((probe) => (
                <button
                  key={probe.id}
                  type="button"
                  onClick={() => setSelectedProbeId(probe.id)}
                  className={`focus-ring cursor-pointer rounded-lg border p-3 text-left transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    selectedProbeId === probe.id
                      ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                      : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14]'
                  }`}
                >
                  <div className="caption-3 text-[#EDEDED]">{probe.name}</div>
                  <div className="caption-5 mt-1 font-mono text-[#85858B]">{probe.serial}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Menu Item Selector */}
          <div>
            <div className="caption-4 mb-2 flex items-center justify-between gap-2 text-[#A1A1A6]">
              <span>{t({ zh: '选择测温菜品', en: 'Select menu item' })}</span>
              <label className="caption-5 inline-flex cursor-pointer items-center gap-1.5 text-[#D9A043]">
                <input
                  type="checkbox"
                  checked={injectAnomaly}
                  onChange={(e) => setInjectAnomaly(e.target.checked)}
                  className="accent-[#D9A043]"
                />
                <span>{t({ zh: '模拟超标温度', en: 'Inject out of range temp' })}</span>
              </label>
            </div>
            <div className="space-y-2">
              {MENU_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedItemId(item.id)}
                  className={`focus-ring caption-4 flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                    selectedItemId === item.id
                      ? 'border-[#5B9BD5]/60 bg-[#272727] text-[#EDEDED]'
                      : 'border-white/[0.08] bg-[#181818] text-[#A1A1A6] hover:border-white/[0.14]'
                  }`}
                >
                  <span>{t(item.name)}</span>
                  <span className="font-mono tabular-nums text-[#4CC38A]">
                    {item.ruleType === 'min' ? `≥ ${item.thresholdF}°F` : `≤ ${item.thresholdF}°F`}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Live Stabilization Curve & Sample Button */}
          <div className="surface-well rounded-xl p-4">
            <div className="flex items-baseline justify-between">
              <span className="caption-5 font-mono text-[#85858B]">
                {t({ zh: '实时稳定曲线', en: 'Live stabilization curve' })}
              </span>
              <span className="heading-5 font-mono tabular-nums text-[#EDEDED]">
                {liveTemp.toFixed(1)}
                <span className="body-6 ml-0.5 text-[#85858B]">°F</span>
              </span>
            </div>

            <svg viewBox="0 0 280 80" className="mt-2 h-20 w-full overflow-visible" role="img" aria-label="Temperature stabilization curve">
              <line x1="10" y1="22" x2="270" y2="22" stroke="rgba(255,255,255,0.14)" strokeDasharray="4 4" />
              <line x1="10" y1="50" x2="270" y2="50" stroke="rgba(255,255,255,0.06)" />
              <polyline
                fill="none"
                stroke="#4CC38A"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={chartCoords}
              />
            </svg>

            {bleIsolationNotice && (
              <div className="caption-5 mt-3 rounded-lg border border-[#D9A043]/35 bg-[#181818] p-3 text-[#D9A043]">
                {bleIsolationNotice}
              </div>
            )}

            <button
              type="button"
              onClick={handleSampleTemp}
              disabled={isSampling || bleState !== 'connected'}
              className="focus-ring button-sm mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#EDEDED] px-3 py-2 text-[#141415] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-white active:scale-[0.98] disabled:opacity-50"
            >
              {isSampling ? (
                <>
                  <ArrowsClockwise size={16} weight="regular" className="animate-spin" />
                  <span>{t({ zh: 'BLE 探针稳定采样中…（可点击上方断连）', en: 'Sampling BLE probe…' })}</span>
                </>
              ) : (
                <>
                  <Thermometer size={16} weight="regular" />
                  <span>{t({ zh: '采集温度', en: 'Sample temperature' })}</span>
                </>
              )}
            </button>
          </div>

          {/* IndexedDB Offline Draft Queue */}
          <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="caption-3 flex items-center gap-2 text-[#EDEDED]">
                <Database size={16} weight="regular" className="text-[#D9A043]" />
                <span>{t({ zh: 'IndexedDB 离线草稿队列', en: 'IndexedDB offline draft queue' })}</span>
              </span>
              <span className="caption-5 rounded bg-[#141415] px-2 py-0.5 font-mono tabular-nums text-[#D9A043]">
                {offlineDrafts.length} {t({ zh: '待同步', en: 'pending' })}
              </span>
            </div>
            {offlineDrafts.length === 0 ? (
              <p className="caption-5 mt-2 text-[#85858B]">
                {t({
                  zh: '开启上方「模拟门店断网」后再采集温度，数据将真实写入浏览器 IndexedDB，恢复联网后自动同步至总部看板。',
                  en: 'Enable offline mode and sample a temperature to store real IndexedDB drafts, then reconnect to flush to HQ.',
                })}
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {offlineDrafts.map((draft) => (
                  <div
                    key={draft.id}
                    className="caption-5 flex items-center justify-between rounded-lg border border-[#D9A043]/30 bg-[#141415] px-3 py-2"
                  >
                    <span className="text-[#EDEDED]">{t(draft.itemName)}</span>
                    <span className="font-mono tabular-nums text-[#D9A043]">
                      {draft.tempF}°F · Offline draft
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT: HQ Ops Dashboard */}
        <div className="surface-raised flex flex-col justify-between space-y-4 rounded-2xl p-4 lg:col-span-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
              <div>
                <div className="title-4 text-[#EDEDED]">
                  {t({ zh: '总部食安运维大盘', en: 'HQ food safety ops dashboard' })}
                </div>
                <div className="caption-5 mt-0.5 font-mono text-[#85858B]">
                  .NET 10 · SQL Server · Okta OIDC Org/Store Scope · {STORE_I18N[storeLang].slotBadge}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={storeFilter}
                  onChange={(e) => setStoreFilter(e.target.value)}
                  aria-label="Filter by store"
                  className="focus-ring caption-4 rounded-lg border border-white/[0.10] bg-[#141415] px-3 py-2 text-[#EDEDED]"
                >
                  <option value="all">{t({ zh: '全部门店', en: 'All stores' })}</option>
                  {STORES.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="focus-ring btn-inset-highlight button-xsm inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/[0.10] bg-[#181818] px-3 py-2 text-[#EDEDED] transition-[background-color,transform] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#272727] active:scale-[0.98]"
                >
                  <DownloadSimple size={16} weight="regular" className="text-[#A1A1A6]" />
                  <span>{t({ zh: '导出 CSV 报表', en: 'Export CSV' })}</span>
                </button>
              </div>
            </div>

            <div className="h-px bg-white/[0.08]" />

            {/* KPI Summary Row */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-3">
                <div className="caption-5 text-[#85858B]">
                  {t({ zh: '实时合规率', en: 'Compliance rate' })}
                </div>
                <div
                  className={`heading-5 mt-1 font-mono tabular-nums ${
                    complianceRate >= 80 ? 'text-[#4CC38A]' : 'text-[#D9A043]'
                  }`}
                >
                  {complianceRate}%
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-3">
                <div className="caption-5 text-[#85858B]">
                  {t({ zh: '已同步记录', en: 'Synced readings' })}
                </div>
                <div className="heading-5 mt-1 font-mono tabular-nums text-[#EDEDED]">
                  {filteredReadings.length}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-[#181818] p-3">
                <div className="caption-5 text-[#85858B]">
                  {t({ zh: '待审异常项', en: 'Flagged anomalies' })}
                </div>
                <div className="heading-5 mt-1 font-mono tabular-nums text-[#E5484D]">
                  {anomalies.length}
                </div>
              </div>
            </div>

            {/* Readings Table */}
            <div className="overflow-x-auto rounded-xl border border-white/[0.08] bg-[#141415]">
              <table className="w-full text-left">
                <thead className="bg-[#181818] caption-5 font-mono text-[#85858B]">
                  <tr>
                    <th className="px-3 py-2 font-medium">{t({ zh: '门店与菜品', en: 'Store / Item' })}</th>
                    <th className="px-3 py-2 font-medium">{t({ zh: '温度', en: 'Temp' })}</th>
                    <th className="px-3 py-2 font-medium">{t({ zh: '状态', en: 'Status' })}</th>
                    <th className="px-3 py-2 font-medium text-right">{t({ zh: '时间', en: 'Time' })}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] caption-4">
                  {filteredReadings.slice(0, 6).map((row) => {
                    const isSelected = selectedAnomaly?.id === row.id;
                    return (
                      <tr
                        key={row.id}
                        onClick={() => row.status === 'alert' && setSelectedAnomalyId(row.id)}
                        className={`transition-colors duration-200 ${
                          row.status === 'alert'
                            ? isSelected
                              ? 'cursor-pointer bg-[#272727]'
                              : 'cursor-pointer hover:bg-[#1F1F1F]'
                            : 'hover:bg-[#181818]'
                        }`}
                      >
                        <td className="px-3 py-2">
                          <div className="text-[#EDEDED]">{t(row.itemName)}</div>
                          <div className="caption-5 text-[#85858B]">{row.storeName}</div>
                        </td>
                        <td className="px-3 py-2 font-mono tabular-nums text-[#EDEDED]">
                          {row.tempF.toFixed(1)}°F
                          <span className="caption-5 ml-1 text-[#85858B]">({row.thresholdLabel})</span>
                        </td>
                        <td className="px-3 py-2">
                          {row.status === 'safe' ? (
                            <span className="caption-5 inline-flex items-center gap-1.5 font-mono text-[#4CC38A]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#4CC38A]" />
                              <span>Safe</span>
                            </span>
                          ) : (
                            <span className="caption-5 inline-flex items-center gap-1.5 font-mono text-[#E5484D]">
                              <span className="h-1.5 w-1.5 rounded-full bg-[#E5484D]" />
                              <span>Alert · {t({ zh: '下钻', en: 'Inspect' })}</span>
                            </span>
                          )}
                        </td>
                        <td className="caption-5 px-3 py-2 text-right font-mono tabular-nums text-[#85858B]">
                          {row.timestamp}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Anomaly Drill-Down Panel */}
          <div className="rounded-xl border border-[#E5484D]/30 bg-[#181818] p-4">
            <div className="flex items-center justify-between gap-2">
              <div className="title-4 flex items-center gap-2 text-[#EDEDED]">
                <WarningOctagon size={16} weight="regular" className="text-[#E5484D]" />
                <span>{t({ zh: '异常审计下钻面板', en: 'Anomaly audit inspection' })}</span>
              </div>
              {selectedAnomaly && (
                <span className="caption-5 font-mono tabular-nums text-[#E5484D]">
                  Audit #{selectedAnomaly.id.toUpperCase()}
                </span>
              )}
            </div>

            {selectedAnomaly ? (
              <div className="mt-3 space-y-2">
                <div className="caption-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[#A1A1A6]">
                  <span>
                    <span className="font-medium text-[#EDEDED]">{t(selectedAnomaly.itemName)}</span> (
                    <span className="font-mono tabular-nums">{selectedAnomaly.tempF}°F</span> vs{' '}
                    <span className="font-mono">{selectedAnomaly.thresholdLabel}</span>)
                  </span>
                  <span className="font-mono text-[#85858B]">
                    {selectedAnomaly.probeName} ({selectedAnomaly.probeSerial})
                  </span>
                  <span className="text-[#85858B]">{selectedAnomaly.operator}</span>
                </div>
                <div className="surface-well caption-5 rounded-lg p-3 text-[#A1A1A6]">
                  <span className="font-medium text-[#EDEDED]">
                    {t({ zh: '纠正措施与审计追踪：', en: 'Corrective action & audit trail: ' })}
                  </span>
                  {selectedAnomaly.correctiveAction
                    ? t(selectedAnomaly.correctiveAction)
                    : t({ zh: '等待复检确认', en: 'Pending re check confirmation' })}
                </div>
              </div>
            ) : (
              <p className="caption-5 mt-2 text-[#85858B]">
                {t({
                  zh: '当前筛选门店无异常记录，勾选左侧「模拟超标温度」即可测试异常下钻。',
                  en: 'No anomalies in current store filter. Toggle out of range temp on the left to test.',
                })}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
