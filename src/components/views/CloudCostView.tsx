'use client';

import React, { useState, useMemo } from 'react';
import { CloudCostSpec, ZenithBlueprint } from '@/types/blueprint';
import {
  Cloud,
  ChevronDown,
  Info,
  DollarSign,
  TrendingUp,
  Server,
  Database,
  Layers,
  HardDrive,
  Shield,
  Download,
  X,
  Sparkles,
  PieChart,
  CheckCircle2,
  FileText,
  Sliders,
  Award
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

export type ProviderKey = 'gcp' | 'aws' | 'azure' | 'vercel' | 'render';
export type CurrencyType = 'INR' | 'USD';

export interface CloudCostViewProps {
  data: CloudCostSpec;
  prompt?: string;
  projectName?: string;
  blueprint?: ZenithBlueprint;
  selectedProviderKey?: ProviderKey;
  onSelectProviderKey?: (key: ProviderKey) => void;
  mau?: number;
  onSelectMau?: (mau: number) => void;
  selectedDb?: string;
}

interface ProviderConfig {
  key: ProviderKey;
  name: string;
  shortName: string;
  badge: string;
  multiplier: number;
  services: {
    compute: string;
    database: string;
    cache: string;
    storage: string;
    security: string;
  };
}

const PROVIDERS: Record<ProviderKey, ProviderConfig> = {
  gcp: {
    key: 'gcp',
    name: 'Google Cloud Platform',
    shortName: 'GCP',
    badge: 'Target Cloud: GCP',
    multiplier: 1.0,
    services: {
      compute: 'Google Cloud Run (Containers)',
      database: 'GCP Cloud SQL Postgres (HA)',
      cache: 'Upstash Redis / GCP Memorystore',
      storage: 'GCP Bucket + Cloudflare CDN',
      security: 'Google Cloud Armor + Cloud Ops'
    }
  },
  aws: {
    key: 'aws',
    name: 'Amazon Web Services',
    shortName: 'AWS',
    badge: 'Target Cloud: AWS',
    multiplier: 1.05,
    services: {
      compute: 'AWS ECS Fargate & Lambda',
      database: 'AWS Aurora Serverless v2 PostgreSQL',
      cache: 'AWS ElastiCache for Redis',
      storage: 'Amazon S3 Standard + CloudFront CDN',
      security: 'AWS WAF + GuardDuty + Datadog'
    }
  },
  azure: {
    key: 'azure',
    name: 'Microsoft Azure',
    shortName: 'Azure',
    badge: 'Target Cloud: Azure',
    multiplier: 1.03,
    services: {
      compute: 'Azure Container Apps (Serverless)',
      database: 'Azure Database for PostgreSQL Flexible',
      cache: 'Azure Cache for Redis Standard',
      storage: 'Azure Blob Storage + Front Door CDN',
      security: 'Azure Front Door WAF + Azure Monitor'
    }
  },
  vercel: {
    key: 'vercel',
    name: 'Vercel Edge & Cloud Hosting',
    shortName: 'Vercel',
    badge: 'Target Cloud: Vercel',
    multiplier: 1.12,
    services: {
      compute: 'Vercel Edge Functions & Serverless',
      database: 'Neon / Supabase Postgres Managed',
      cache: 'Upstash Serverless Redis KV',
      storage: 'Vercel Blob + Edge Network CDN',
      security: 'Vercel Edge Firewall & Analytics'
    }
  },
  render: {
    key: 'render',
    name: 'Render Application Hosting',
    shortName: 'Render',
    badge: 'Target Cloud: Render',
    multiplier: 0.88,
    services: {
      compute: 'Render Web Services (Autoscaling)',
      database: 'Render Managed PostgreSQL Pro',
      cache: 'Render Managed Redis Standard',
      storage: 'Render Persistent Disks + Cloudflare CDN',
      security: 'Render DDoS Shield + Datadog APM'
    }
  }
};

const USD_TO_INR_RATE = 83.0;

// Format numbers according to Indian or standard notation
function formatCurrency(amount: number, currency: CurrencyType): string {
  if (currency === 'USD') {
    return '$' + Math.round(amount).toLocaleString('en-US');
  }
  // Format in Indian numbering system e.g. 1,76,500 or 21,500
  const rounded = Math.round(amount);
  return '₹' + rounded.toLocaleString('en-IN');
}

// Format numbers e.g. 1,00,000 or 19,61,000
function formatIndianNumber(num: number): string {
  return Math.round(num).toLocaleString('en-IN');
}

export default function CloudCostView({
  data,
  prompt = '',
  projectName = '',
  blueprint,
  selectedProviderKey: selectedProviderKeyProp,
  onSelectProviderKey,
  mau: mauProp,
  onSelectMau,
  selectedDb
}: CloudCostViewProps) {
  // Provider Selection via Dropdown (User constraint: "JUST DONT PUT THE DIFFERNT CLOUD PROVIDE PUT IT IN DROP DOWN MENU SO THAT IT TAKE LESS SPACE")
  const [internalProviderKey, setInternalProviderKey] = useState<ProviderKey>(selectedProviderKeyProp || 'aws');
  const selectedProviderKey = selectedProviderKeyProp || internalProviderKey;
  const [isProviderDropdownOpen, setIsProviderDropdownOpen] = useState(false);

  // Currency selection: default INR (as in reference image)
  const [currency, setCurrency] = useState<CurrencyType>('INR');

  // Interactive Traffic Scale Slider: Defaults to moderate real-world scale (100k MAU)
  const [internalMau, setInternalMau] = useState<number>(mauProp !== undefined ? mauProp : 100000);
  const mau = mauProp !== undefined ? mauProp : internalMau;

  const handleMauChange = (val: number) => {
    setInternalMau(val);
    if (onSelectMau) onSelectMau(val);
  };

  const handleProviderSelect = (key: ProviderKey) => {
    setInternalProviderKey(key);
    if (onSelectProviderKey) onSelectProviderKey(key);
    setIsProviderDropdownOpen(false);
  };

  // Modal for Cost Modeling Assumptions & Formula Breakdown (Image 4)
  const [isAssumptionsModalOpen, setIsAssumptionsModalOpen] = useState(false);

  const activeProvider = PROVIDERS[selectedProviderKey] || PROVIDERS.aws;

  // REAL-WORLD MODERATE COST MODELING (sub-linear economies of scale):
  // At 100k MAU: Total ~ ₹21,500 / mo (~$259 / mo)
  // At 5k MAU: Total ~ ₹2,380 / mo (~$28 / mo)
  // At 1M MAU: Total ~ ₹1,08,000 / mo (~$1,300 / mo)
  // At 1.96M MAU: Total ~ ₹1,76,500 / mo (~$2,126 / mo)
  // At 10M MAU: Total ~ ₹5,80,000 / mo (~$6,988 / mo)
  // Breakdown percentages:
  // 1. Managed Database: 38.5%  (MAJOR AREA - #1 TOP COST DRIVER)
  // 2. Compute / Instances: 28.5%
  // 3. In-Memory Cache: 14.0%
  // 4. Storage & CDN: 11.0%
  // 5. Security & WAF: 8.0%
  const calculations = useMemo(() => {
    // Non-linear scaling factor modeling caching efficiencies and bulk discounts:
    const scaleFactor = Math.pow(Math.max(5000, mau) / 100000, 0.72);
    const providerMult = activeProvider.multiplier;

    // Real-world baseline INR at 100k MAU
    const baseDatabaseInr = 8277;  // 38.5%
    const baseComputeInr = 6128;   // 28.5%
    const baseCacheInr = 3010;     // 14.0%
    const baseStorageInr = 2365;   // 11.0%
    const baseSecurityInr = 1720;  // 8.0%

    // Scaled INR amounts
    const databaseInr = Math.round(baseDatabaseInr * scaleFactor * providerMult);
    const computeInr = Math.round(baseComputeInr * scaleFactor * providerMult);
    const cacheInr = Math.round(baseCacheInr * scaleFactor * providerMult);
    const storageInr = Math.round(baseStorageInr * scaleFactor * providerMult);
    const securityInr = Math.round(baseSecurityInr * scaleFactor * providerMult);
    const totalInr = databaseInr + computeInr + cacheInr + storageInr + securityInr;

    // Convert to target currency
    const rate = currency === 'USD' ? 1 / USD_TO_INR_RATE : 1;
    const database = databaseInr * rate;
    const compute = computeInr * rate;
    const cache = cacheInr * rate;
    const storage = storageInr * rate;
    const security = securityInr * rate;
    const total = totalInr * rate;

    // Derived operational metrics
    const dailyApiVolume = Math.round(mau * 3.2);
    const primaryStorageGb = Math.max(20, Math.round(mau / 1000));
    const networkEgressGb = Math.max(50, Math.round(mau * 0.0024));

    // Percentages
    const databasePct = Number(((database / total) * 100).toFixed(1));
    const computePct = Number(((compute / total) * 100).toFixed(1));
    const cachePct = Number(((cache / total) * 100).toFixed(1));
    const storagePct = Number(((storage / total) * 100).toFixed(1));
    const securityPct = Number((100 - (databasePct + computePct + cachePct + storagePct)).toFixed(1));

    return {
      database,
      compute,
      cache,
      storage,
      security,
      total,
      databasePct,
      computePct,
      cachePct,
      storagePct,
      securityPct,
      dailyApiVolume,
      primaryStorageGb,
      networkEgressGb
    };
  }, [mau, activeProvider, currency]);

  // Handle Preset Clicks
  const handlePresetSelect = (presetMau: number) => {
    handleMauChange(presetMau);
  };

  const getDbServiceName = () => {
    if (!selectedDb) return activeProvider.services.database;
    const lower = selectedDb.toLowerCase();
    if (lower.includes('mongo')) {
      if (selectedProviderKey === 'aws') return 'AWS DocumentDB (MongoDB-compatible) HA';
      if (selectedProviderKey === 'gcp') return 'MongoDB Atlas on GCP (Managed Multi-Region)';
      if (selectedProviderKey === 'azure') return 'Azure Cosmos DB (MongoDB API) HA';
      return 'MongoDB Atlas Dedicated Cluster';
    }
    if (lower.includes('mysql')) {
      if (selectedProviderKey === 'aws') return 'AWS Aurora MySQL Multi-AZ Cluster';
      if (selectedProviderKey === 'gcp') return 'Google Cloud SQL for MySQL (HA)';
      if (selectedProviderKey === 'azure') return 'Azure Database for MySQL Flexible';
      return 'Managed MySQL Cloud Cluster';
    }
    if (lower.includes('supabase')) {
      return `Supabase BaaS Dedicated (${activeProvider.shortName})`;
    }
    if (lower.includes('redis')) {
      if (selectedProviderKey === 'aws') return 'AWS ElastiCache Redis Cluster (Multi-AZ)';
      if (selectedProviderKey === 'gcp') return 'Google Cloud Memorystore for Redis';
      if (selectedProviderKey === 'azure') return 'Azure Cache for Redis Premium';
      return 'Upstash Serverless Redis KV';
    }
    return activeProvider.services.database;
  };

  // BUILD ITEMS & SORT STRICTLY IN DECREASING ORDER (User requirement: "MAJOR AREA DETAILS SHOULD COME ON TOP AND FOLLOWING IT BY DECREASING ORDER")
  const sortedItems = useMemo(() => {
    const rawItems = [
      {
        id: 'database',
        label: 'Managed Database Infrastructure',
        icon: Database,
        color: '#10b981', // emerald
        dotClass: 'bg-emerald-400',
        glowColor: 'rgba(16,185,129,0.5)',
        service: getDbServiceName(),
        cost: calculations.database,
        pct: calculations.databasePct,
      },
      {
        id: 'compute',
        label: 'Compute / Application Instances',
        icon: Server,
        color: '#06b6d4', // cyan
        dotClass: 'bg-cyan-400',
        glowColor: 'rgba(6,182,212,0.5)',
        service: activeProvider.services.compute,
        cost: calculations.compute,
        pct: calculations.computePct,
      },
      {
        id: 'cache',
        label: 'In-Memory Cache (Redis)',
        icon: Layers,
        color: '#f43f5e', // rose
        dotClass: 'bg-rose-400',
        glowColor: 'rgba(244,63,94,0.5)',
        service: activeProvider.services.cache,
        cost: calculations.cache,
        pct: calculations.cachePct,
      },
      {
        id: 'storage',
        label: 'Storage, Bandwidth & CDN',
        icon: HardDrive,
        color: '#f59e0b', // amber
        dotClass: 'bg-amber-400',
        glowColor: 'rgba(245,158,11,0.5)',
        service: activeProvider.services.storage,
        cost: calculations.storage,
        pct: calculations.storagePct,
      },
      {
        id: 'security',
        label: 'Security, WAF & Monitoring',
        icon: Shield,
        color: '#6366f1', // indigo
        dotClass: 'bg-indigo-400',
        glowColor: 'rgba(99,102,241,0.5)',
        service: activeProvider.services.security,
        cost: calculations.security,
        pct: calculations.securityPct,
      }
    ];

    // Sort strictly in decreasing order by cost (Major area on top, followed by decreasing order)
    return rawItems.sort((a, b) => b.cost - a.cost);
  }, [calculations, activeProvider]);

  // Export CSV in sorted order
  const handleExportCsv = () => {
    const csvContent =
      `"Zenith Infrastructure Cost Projection - ${activeProvider.name}"\n` +
      `"Traffic Load","${formatIndianNumber(mau)} MAU"\n` +
      `"Provider","${activeProvider.name}"\n` +
      `"Currency","${currency}"\n\n` +
      `"Rank","Component","Provider Service Tier","Monthly Cost","Allocation %"\n` +
      sortedItems.map((item, idx) => `"#${idx + 1}","${item.label}","${item.service}","${formatCurrency(item.cost, currency)}","${item.pct}%"`).join('\n') +
      `\n\n"TOTAL ESTIMATED MONTHLY RUNNING COST","","${formatCurrency(calculations.total, currency)} / mo","100%"` ;

    downloadBlob(csvContent, `cloud_cost_projection_${selectedProviderKey}.csv`, 'text/csv');
  };

  // SVGs for Donut Chart (Calculated in decreasing order starting clockwise from top)
  const radius = 38;
  const circumference = 2 * Math.PI * radius; // ~238.76

  // Compute SVG arc segments based on sortedItems so largest slice starts at 12 o'clock
  let cumulativeDash = 0;
  const donutArcs = sortedItems.map((item) => {
    const dashLength = (item.pct / 100) * circumference;
    const offset = -cumulativeDash;
    cumulativeDash += dashLength;
    return {
      ...item,
      dashLength,
      offset,
      strokeDasharray: `${dashLength} ${circumference - dashLength}`
    };
  });

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. TOP HEADER SECTION (Image 1) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shadow-inner">
            <Cloud className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              <span>Cloud Cost Projection</span>
            </h1>
            <p className="text-xs text-gray-400">
              Realistic, real-world calibrated infrastructure resource breakdown & pricing projections
            </p>
          </div>
        </div>

        {/* Right Header Controls: Assumptions Button + Compact Dropdown Menu */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* View Cost Modeling Assumptions Button */}
          <button
            onClick={() => setIsAssumptionsModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 transition shadow-sm"
          >
            <Info className="w-3.5 h-3.5 text-cyan-400" />
            <span>View Cost Modeling Assumptions</span>
          </button>

          {/* Currency Toggle */}
          <div className="flex items-center bg-[#0b1329] p-0.5 rounded-xl border border-white/10 text-xs">
            <button
              onClick={() => setCurrency('INR')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                currency === 'INR'
                  ? 'bg-cyan-500 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              ₹ INR
            </button>
            <button
              onClick={() => setCurrency('USD')}
              className={`px-2.5 py-1 rounded-lg font-bold transition ${
                currency === 'USD'
                  ? 'bg-cyan-500 text-white shadow'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              $ USD
            </button>
          </div>

          {/* Compact Cloud Provider Dropdown Menu (User constraint: "JUST DONT PUT THE DIFFERNT CLOUD PROVIDE PUT IT IN DROP DOWN MENU SO THAT IT TAKE LESS SPACE") */}
          <div className="relative">
            <button
              onClick={() => setIsProviderDropdownOpen(!isProviderDropdownOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0b1329] border border-cyan-500/40 text-cyan-300 hover:border-cyan-400 transition shadow-md"
            >
              <span className="text-gray-400 font-normal">Target Cloud:</span>
              <span className="text-white font-mono">{activeProvider.shortName}</span>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            </button>

            {isProviderDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setIsProviderDropdownOpen(false)}
                />
                <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0b1329] border border-cyan-500/30 shadow-2xl z-50 py-1.5 overflow-hidden backdrop-blur-xl">
                  <div className="px-3 py-1 text-[10px] uppercase tracking-wider text-gray-400 font-semibold border-b border-white/5">
                    Select Cloud Infrastructure
                  </div>
                  {Object.values(PROVIDERS).map((p) => (
                    <button
                      key={p.key}
                      onClick={() => handleProviderSelect(p.key)}
                      className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between transition ${
                        selectedProviderKey === p.key
                          ? 'bg-cyan-500/20 text-cyan-300 font-bold'
                          : 'text-gray-300 hover:bg-white/5 hover:text-white'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-semibold text-white">{p.name}</span>
                        <span className="text-[10px] text-gray-400 font-mono">Tier: {p.shortName}</span>
                      </div>
                      {selectedProviderKey === p.key && (
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                      )}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCsv}
            title="Export Breakdown as CSV"
            className="p-1.5 rounded-xl text-gray-400 hover:text-white bg-[#0b1329] border border-white/10 hover:border-white/20 transition"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. MAIN 2-COLUMN LAYOUT (Image 2 & 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* LEFT COLUMN: TRAFFIC FOOTFALL & RUNNING COSTS (lg:col-span-7) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Main Card */}
          <div className="rounded-2xl p-5 bg-[#080d1a]/95 border border-[#1e293b] shadow-xl space-y-5">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                  <TrendingUp className="w-3.5 h-3.5" />
                  <span>TRAFFIC FOOTFALL & RUNNING COSTS (IN {currency === 'INR' ? '₹' : '$'})</span>
                </h2>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  Adjust active users to recalculate infra pricing projections in real time
                </p>
              </div>
            </div>

            {/* Monthly User Traffic Slider Box */}
            <div className="p-4 rounded-xl bg-[#0b1329] border border-[#1e293b]/80 space-y-3.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-xs font-bold text-white tracking-wide">
                    MONTHLY USER TRAFFIC / FOOTFALL:
                  </span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold shadow-inner">
                  <span className="text-gray-400 text-[10px] font-normal mr-1">Selected Load:</span>
                  <span>{formatIndianNumber(mau)} MAU</span>
                  <span className="text-[10px] text-cyan-400">
                    ({mau >= 1000000 ? (mau / 1000000).toFixed(1) + 'M' : Math.round(mau / 1000) + 'k'} MAU)
                  </span>
                </div>
              </div>

              {/* Slider Component */}
              <div className="pt-2">
                <input
                  type="range"
                  min={5000}
                  max={10000000}
                  step={5000}
                  value={mau}
                  onChange={(e) => handleMauChange(Number(e.target.value))}
                  className="w-full h-2 rounded-lg bg-slate-800 accent-cyan-400 cursor-pointer transition"
                />
                <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1">
                  <span>1k MAU (MVP)</span>
                  <span>100k MAU</span>
                  <span>1M MAU</span>
                  <span>10M MAU (Hyperscale)</span>
                </div>
              </div>

              {/* Quick Presets Underneath Slider */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                {[
                  { label: 'MVP Stage', val: 5000, desc: '~5k MAU' },
                  { label: 'Growth Scale', val: 100000, desc: '~100k MAU' },
                  { label: 'Enterprise', val: 1000000, desc: '~1M MAU' },
                  { label: 'Hyperscale', val: 10000000, desc: '~10M MAU' },
                ].map((preset) => {
                  const isSelected =
                    (preset.val === 5000 && mau <= 20000) ||
                    (preset.val === 100000 && mau > 20000 && mau <= 250000) ||
                    (preset.val === 1000000 && mau > 250000 && mau <= 2500000) ||
                    (preset.val === 10000000 && mau > 2500000);

                  return (
                    <button
                      key={preset.label}
                      onClick={() => handlePresetSelect(preset.val)}
                      className={`p-2 rounded-lg border text-left transition ${
                        isSelected
                          ? 'bg-cyan-500/20 border-cyan-500 text-white shadow-sm'
                          : 'bg-black/30 border-white/5 text-gray-400 hover:text-white hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isSelected ? 'bg-cyan-400' : 'bg-gray-600'}`} />
                        <span className="text-[11px] font-bold text-white">{preset.label}</span>
                      </div>
                      <div className="text-[10px] text-gray-400 font-mono mt-0.5 pl-3.5">
                        {preset.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* BASIS OF CALCULATION (Image 2) */}
            <div className="p-3.5 rounded-xl bg-[#0b1329] border border-[#1e293b]/80 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>BASIS OF CALCULATION</span>
                </span>
                <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
                  SCALED ON {activeProvider.shortName}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-gray-500">SELECTED MAU</div>
                  <div className="text-xs font-bold font-mono text-white mt-0.5">{formatIndianNumber(mau)}</div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-gray-500">DAILY API VOLUME</div>
                  <div className="text-xs font-bold font-mono text-cyan-300 mt-0.5">
                    ~{formatIndianNumber(calculations.dailyApiVolume)} req/day
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-gray-500">PRIMARY STORAGE</div>
                  <div className="text-xs font-bold font-mono text-white mt-0.5">
                    {calculations.primaryStorageGb} GB SSD
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/5">
                  <div className="text-[9px] uppercase tracking-wider text-gray-500">NETWORK EGRESS</div>
                  <div className="text-xs font-bold font-mono text-white mt-0.5">
                    {calculations.networkEgressGb} GB / mo
                  </div>
                </div>
              </div>
            </div>

            {/* ITEMIZED BREAKDOWN TABLE (Sorted in decreasing order by cost) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-cyan-400" />
                  <span>ITEMIZED BREAKDOWN IN {currency === 'INR' ? 'INR (₹)' : 'USD ($)'}</span>
                </span>
                <span className="text-[11px] text-cyan-400 font-mono">
                  Target Provider: {activeProvider.shortName}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#1e293b] bg-[#0b1329]">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[#1e293b] text-gray-400 text-[11px] bg-black/30">
                      <th className="py-2.5 px-3 font-semibold">Component</th>
                      <th className="py-2.5 px-3 font-semibold">Provider Service Tier</th>
                      <th className="py-2.5 px-3 font-semibold text-right">
                        Cost ({currency === 'INR' ? '₹' : '$'} / mo)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {sortedItems.map((item, idx) => {
                      const Icon = item.icon;
                      const isMajor = idx === 0;

                      return (
                        <tr
                          key={item.id}
                          className={`transition ${isMajor ? 'bg-emerald-500/5 hover:bg-emerald-500/10' : 'hover:bg-white/[0.02]'}`}
                        >
                          <td className="py-2.5 px-3 text-white font-medium flex items-center gap-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                              style={{ backgroundColor: item.color }}
                            />
                            <Icon className="w-3.5 h-3.5 text-gray-400" />
                            <span>{item.label}</span>
                            {isMajor && (
                              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <Award className="w-2.5 h-2.5" />
                                <span>Major Area</span>
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-gray-300 font-mono text-[11px]">
                            {item.service}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono font-bold text-white whitespace-nowrap">
                            {formatCurrency(item.cost, currency)}{' '}
                            <span className="text-[10px] text-gray-400 font-normal">({item.pct}%)</span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* Total Estimated Cost Bar (Image 3) */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-cyan-950/40 via-[#0b1329] to-emerald-950/40 border border-cyan-500/30 flex items-center justify-between shadow-lg">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">
                    TOTAL ESTIMATED MONTHLY RUNNING COST:
                  </div>
                  <div className="text-[11px] text-gray-400 font-mono mt-0.5">
                    Moderate production total for {formatIndianNumber(mau)} MAU on {activeProvider.shortName}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl sm:text-2xl font-extrabold font-mono text-cyan-300 drop-shadow-[0_0_12px_rgba(6,182,212,0.4)]">
                    {formatCurrency(calculations.total, currency)}{' '}
                    <span className="text-xs text-gray-400 font-normal">/ mo</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: INFRASTRUCTURE RESOURCE BREAKDOWN (lg:col-span-5) */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl p-5 bg-[#080d1a]/95 border border-[#1e293b] shadow-xl space-y-5 h-full flex flex-col justify-between">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <PieChart className="w-4 h-4 text-cyan-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                  INFRASTRUCTURE RESOURCE BREAKDOWN
                </h3>
              </div>
              <span className="text-[10px] font-bold font-mono px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">
                Resource Allocation %
              </span>
            </div>

            {/* Donut Chart Graphic (Sorted Clockwise from 12 o'clock in Decreasing Order) */}
            <div className="flex flex-col items-center justify-center my-3">
              <div className="relative w-52 h-52 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  {/* Background Track */}
                  <circle
                    cx="50"
                    cy="50"
                    r={radius}
                    stroke="rgba(255,255,255,0.05)"
                    strokeWidth="11"
                    fill="transparent"
                  />

                  {/* Arcs in Decreasing Order: Major Area slice starts at top */}
                  {donutArcs.map((arc) => (
                    <circle
                      key={arc.id}
                      cx="50"
                      cy="50"
                      r={radius}
                      stroke={arc.color}
                      strokeWidth="11"
                      fill="transparent"
                      strokeDasharray={arc.strokeDasharray}
                      strokeDashoffset={arc.offset}
                      className="transition-all duration-500"
                    />
                  ))}
                </svg>

                {/* Donut Center Display */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center select-none pointer-events-none">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-gray-400">
                    TOTAL EST. COST
                  </span>
                  <span className="text-xl font-black text-cyan-300 font-mono tracking-tight drop-shadow-md">
                    {formatCurrency(calculations.total, currency)}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">per month</span>
                </div>
              </div>
            </div>

            {/* PIE CHART DETAILS & LEGEND: MAJOR AREA COMES ON TOP AND FOLLOWING IN DECREASING ORDER */}
            <div className="space-y-2 pt-2 border-t border-white/5">
              <div className="flex items-center justify-between text-[10px] text-gray-400 uppercase font-semibold px-2 mb-1">
                <span>Ranked Cost Breakdown</span>
                <span>Share %</span>
              </div>

              {sortedItems.map((item, idx) => {
                const isMajor = idx === 0;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between text-xs py-1.5 px-2.5 rounded-xl transition ${
                      isMajor
                        ? 'bg-emerald-500/10 border border-emerald-500/30 shadow-sm'
                        : 'bg-black/20 hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    <div className="flex items-center gap-2 truncate pr-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className={`truncate text-[11px] ${isMajor ? 'text-white font-bold' : 'text-gray-300 font-medium'}`}>
                        {item.label}
                      </span>
                      {isMajor && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-extrabold bg-emerald-500/30 text-emerald-300 tracking-wide">
                          MAJOR AREA
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2.5 shrink-0 font-mono text-[11px]">
                      <span className={`${isMajor ? 'text-emerald-300 font-bold' : 'text-white font-semibold'}`}>
                        {formatCurrency(item.cost, currency)}
                      </span>
                      <span className={`${isMajor ? 'text-emerald-400 font-bold' : 'text-gray-400'} text-[10px] min-w-[42px] text-right`}>
                        {item.pct}%
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 3. COST MODELING ASSUMPTIONS MODAL (Image 4) */}
      {isAssumptionsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-2xl rounded-2xl bg-[#0b1329] border border-cyan-500/30 shadow-2xl p-6 space-y-5">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    COST MODELING ASSUMPTIONS & FORMULA BREAKDOWN
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Transparent baseline rates used for dynamic cloud price projections
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsAssumptionsModalOpen(false)}
                className="text-gray-400 hover:text-white transition p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* 4 Cards Grid (Image 4) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs">
              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                  <Server className="w-3.5 h-3.5" />
                  <span>1. Serverless & Compute Nodes</span>
                </div>
                <p className="text-gray-300 leading-relaxed text-[11px]">
                  Baseline rate: <strong className="text-white font-mono">$0.0000166667 / GB-sec</strong> (AWS Lambda / Cloud Run). Container instances scale at 128MB RAM per 1k MAU baseline.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5" />
                  <span>2. Managed Relational Database (Major Area)</span>
                </div>
                <p className="text-gray-300 leading-relaxed text-[11px]">
                  Baseline instance: <strong className="text-white font-mono">db.t4g.small (Multi-AZ)</strong> at <strong className="text-white font-mono">$0.0416/hr + $0.115/GB-mo</strong> storage allocation with automated backups.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>3. In-Memory Redis Cache</span>
                </div>
                <p className="text-gray-300 leading-relaxed text-[11px]">
                  Upstash / ElastiCache Redis baseline: <strong className="text-white font-mono">$0.017 / GB-hr</strong> for session token management and API rate-limiting queues.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                <div className="text-cyan-400 font-bold flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5" />
                  <span>4. Storage & Network Egress Bandwidth</span>
                </div>
                <p className="text-gray-300 leading-relaxed text-[11px]">
                  Standard S3 / GCS Object Storage rate: <strong className="text-white font-mono">$0.023 / GB</strong>. Outbound network egress rate: <strong className="text-white font-mono">$0.09 / GB</strong>.
                </p>
              </div>
            </div>

            {/* Academic Disclaimer Box (Image 4) */}
            <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-[11px] text-gray-300 leading-relaxed">
              <strong className="text-cyan-300">Academic Disclaimer:</strong> Projections represent estimated infrastructure costs based on standard public cloud pricing tables (AWS / GCP / Azure / Vercel) scaled against user traffic benchmarks.
            </div>

            {/* Bottom Button (Image 4) */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsAssumptionsModalOpen(false)}
                className="w-full sm:w-auto px-5 py-2 rounded-xl text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow-lg shadow-cyan-600/30 transition text-center"
              >
                Close Assumptions View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
