'use client';

import React from 'react';
import { ActiveTab, ZenithBlueprint } from '@/types/blueprint';
import { getUnifiedContextMetrics } from '@/utils/architectureContext';
import {
  Layers,
  Database,
  Code2,
  DollarSign,
  Shield,
  Server,
  Download,
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface UnifiedContextBarProps {
  blueprint: ZenithBlueprint;
  prompt?: string;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadZip?: () => void;
  isDownloadingZip?: boolean;
  selectedCloud?: string;
  selectedMau?: number;
  selectedDb?: string;
  theme?: 'dark' | 'light';
}

export default function UnifiedContextBar({
  blueprint,
  prompt = '',
  activeTab,
  onSelectTab,
  onDownloadZip,
  isDownloadingZip = false,
  selectedCloud,
  selectedMau,
  selectedDb,
  theme = 'dark'
}: UnifiedContextBarProps) {
  const isLight = theme === 'light';
  const metrics = getUnifiedContextMetrics(blueprint, prompt);

  // Live Database Label mapping
  const getDatabaseLabel = (db?: string) => {
    if (!db) return metrics.database;
    const lower = db.toLowerCase();
    if (lower.includes('mongo')) return 'MongoDB NoSQL';
    if (lower.includes('mysql')) return 'MySQL InnoDB';
    if (lower.includes('supabase')) return 'Supabase BaaS';
    if (lower.includes('redis')) return 'Redis In-Memory';
    if (lower.includes('postgres')) return 'PostgreSQL ACID';
    return db;
  };

  // Live Cloud Target Label mapping
  const getCloudLabel = (cloud?: string) => {
    if (!cloud) return metrics.cloudTarget;
    const lower = cloud.toLowerCase();
    if (lower === 'aws') return 'AWS Private VPC';
    if (lower === 'gcp') return 'GCP Cloud Run';
    if (lower === 'azure') return 'Azure Private VNet';
    if (lower === 'vercel') return 'Vercel Edge Network';
    if (lower === 'render') return 'Render Cloud PaaS';
    return cloud.toUpperCase();
  };

  // Live Traffic Scale Label mapping
  const getTrafficLabel = (mauVal?: number) => {
    if (mauVal === undefined) return metrics.trafficScale;
    return `${mauVal.toLocaleString('en-US')} MAU`;
  };

  const currentDatabase = getDatabaseLabel(selectedDb);
  const currentCloud = getCloudLabel(selectedCloud);
  const currentTraffic = getTrafficLabel(selectedMau);

  // Synchronization Pipeline stages serving as the primary navigation flow
  const syncStages: { id: ActiveTab; label: string; shortLabel: string; icon: React.ElementType }[] = [
    { id: 'architecture', label: 'Architecture', shortLabel: 'Arch', icon: Layers },
    { id: 'database', label: 'Database', shortLabel: 'DB', icon: Database },
    { id: 'api', label: 'API Playground', shortLabel: 'API', icon: Code2 },
    { id: 'costs', label: 'Cloud Costs', shortLabel: 'Cloud', icon: DollarSign },
    { id: 'security', label: 'Security & Compliance', shortLabel: 'Security', icon: Shield },
    { id: 'deployment', label: 'DevOps', shortLabel: 'DevOps', icon: Server },
    { id: 'export', label: 'Export Center', shortLabel: 'Export', icon: Download }
  ];

  return (
    <div className="animate-fadeIn">
      {/* UNIFIED SYSTEM ARCHITECTURE CONTEXT Card with Integrated Pipeline Navigation */}
      <div
        className="rounded-xl p-2.5 sm:p-3 transition-all"
        style={{
          background: isLight ? '#ffffff' : 'rgba(9, 14, 27, 0.9)',
          border: isLight ? '1px solid #e2e8f0' : '1px solid rgba(59, 130, 246, 0.25)',
          boxShadow: isLight
            ? '0 1px 3px rgba(0, 0, 0, 0.05), 0 10px 15px -3px rgba(0, 0, 0, 0.04)'
            : '0 8px 30px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Top Title, Pipeline Badge & Quick Export */}
        <div
          className={`flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b ${
            isLight ? 'border-slate-100' : 'border-white/5'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 shadow-sm"
              style={{
                background: isLight ? '#e0f2fe' : 'rgba(6, 182, 212, 0.12)',
                border: isLight ? '1px solid #bae6fd' : '1px solid rgba(6, 182, 212, 0.3)',
                color: isLight ? '#0284c7' : '#22d3ee',
              }}
            >
              <Layers className={`w-3.5 h-3.5 ${isLight ? 'text-cyan-600' : 'text-cyan-400'}`} />
            </div>
            <div className="min-w-0">
              <span
                className={`text-[9px] font-bold uppercase tracking-wider font-mono block leading-none ${
                  isLight ? 'text-cyan-700' : 'text-cyan-400'
                }`}
              >
                UNIFIED SYSTEM ARCHITECTURE CONTEXT
              </span>
              <h2
                className={`text-xs sm:text-sm font-extrabold tracking-tight mt-0.5 truncate ${
                  isLight ? 'text-slate-900' : 'text-white'
                }`}
              >
                {metrics.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <div
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[9px] font-semibold ${
                isLight ? 'bg-slate-100 border border-slate-200 text-slate-700' : 'bg-white/[0.04] border border-white/[0.08] text-gray-300'
              }`}
            >
              <Sparkles className="w-3 h-3 text-cyan-500" />
              <span className="hidden md:inline">Core Architecture Pipeline v1.4 &mdash; Master System Blueprint</span>
              <span className="md:hidden">Pipeline v1.4</span>
            </div>

            {onDownloadZip && (
              <button
                onClick={onDownloadZip}
                disabled={isDownloadingZip}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold text-white transition-all shrink-0 hover:opacity-90 active:scale-[0.98]"
                style={{
                  background: 'linear-gradient(135deg, #0284c7 0%, #2563eb 100%)',
                  boxShadow: '0 2px 8px rgba(37, 99, 235, 0.25)',
                }}
                title="Download Complete Production ZIP Bundle"
              >
                {isDownloadingZip ? (
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Download className="w-3 h-3 text-white" />
                )}
                <span>{isDownloadingZip ? 'Archiving...' : 'Download ZIP'}</span>
              </button>
            )}
          </div>
        </div>

        {/* 5 KPI Metric Pills (Render Live in Real Time) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-1.5 sm:gap-2 pt-2">
          {/* 1. PROJECT */}
          <button
            onClick={() => onSelectTab('projects')}
            title="Active project — Click to view presets"
            className="text-left px-2.5 py-1.5 rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
            style={{
              background: isLight ? '#f8fafc' : 'rgba(255, 255, 255, 0.02)',
              border: isLight ? '1px solid #e2e8f0' : '1px solid rgba(255, 255, 255, 0.08)',
            }}
          >
            <span
              className={`text-[8px] font-bold uppercase font-mono block leading-none transition-colors ${
                isLight ? 'text-slate-500 group-hover:text-slate-800' : 'text-gray-500 group-hover:text-gray-300'
              }`}
            >
              PROJECT
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold truncate block mt-0.5 ${
                isLight ? 'text-slate-900' : 'text-white'
              }`}
            >
              {metrics.projectShort}
            </span>
          </button>

          {/* 2. ARCHITECTURE */}
          <button
            onClick={() => onSelectTab('architecture')}
            title="System architecture style — Click to view diagram"
            className="text-left px-2.5 py-1.5 rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
            style={{
              background: isLight ? '#f0f9ff' : 'rgba(6, 182, 212, 0.05)',
              border: isLight ? '1px solid #bae6fd' : '1px solid rgba(6, 182, 212, 0.2)',
            }}
          >
            <span
              className={`text-[8px] font-bold uppercase font-mono block leading-none transition-colors ${
                isLight ? 'text-sky-600' : 'text-gray-400 group-hover:text-cyan-400'
              }`}
            >
              ARCHITECTURE
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold truncate block mt-0.5 ${
                isLight ? 'text-sky-700' : 'text-cyan-400'
              }`}
            >
              {metrics.archStyle}
            </span>
          </button>

          {/* 3. DATABASE (Live Dynamic Sync) */}
          <button
            onClick={() => onSelectTab('database')}
            title="Database tier — Click to select database engine"
            className="text-left px-2.5 py-1.5 rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
            style={{
              background: isLight ? '#f0fdf4' : 'rgba(16, 185, 129, 0.05)',
              border: isLight ? '1px solid #bbf7d0' : '1px solid rgba(16, 185, 129, 0.2)',
            }}
          >
            <span
              className={`text-[8px] font-bold uppercase font-mono block leading-none transition-colors ${
                isLight ? 'text-emerald-600' : 'text-gray-400 group-hover:text-emerald-400'
              }`}
            >
              DATABASE
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold truncate block mt-0.5 ${
                isLight ? 'text-emerald-700' : 'text-emerald-400'
              }`}
            >
              {currentDatabase}
            </span>
          </button>

          {/* 4. CLOUD TARGET (Live Dynamic Sync) */}
          <button
            onClick={() => onSelectTab('costs')}
            title="Cloud infrastructure — Click to configure cloud provider"
            className="text-left px-2.5 py-1.5 rounded-lg transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
            style={{
              background: isLight ? '#fffbeb' : 'rgba(245, 158, 11, 0.05)',
              border: isLight ? '1px solid #fde68a' : '1px solid rgba(245, 158, 11, 0.2)',
            }}
          >
            <span
              className={`text-[8px] font-bold uppercase font-mono block leading-none transition-colors ${
                isLight ? 'text-amber-600' : 'text-gray-400 group-hover:text-amber-400'
              }`}
            >
              CLOUD TARGET
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold truncate block mt-0.5 ${
                isLight ? 'text-amber-700' : 'text-amber-400'
              }`}
            >
              {currentCloud}
            </span>
          </button>

          {/* 5. TRAFFIC SCALE (Live Dynamic Sync) */}
          <button
            onClick={() => onSelectTab('costs')}
            title="Traffic scale — Click to adjust active users & capacity"
            className="text-left px-2.5 py-1.5 rounded-lg col-span-2 sm:col-span-1 transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer group"
            style={{
              background: isLight ? '#faf5ff' : 'rgba(168, 85, 247, 0.05)',
              border: isLight ? '1px solid #e9d5ff' : '1px solid rgba(168, 85, 247, 0.2)',
            }}
          >
            <span
              className={`text-[8px] font-bold uppercase font-mono block leading-none transition-colors ${
                isLight ? 'text-purple-600' : 'text-gray-400 group-hover:text-purple-400'
              }`}
            >
              TRAFFIC SCALE
            </span>
            <span
              className={`text-[11px] sm:text-xs font-bold truncate block mt-0.5 font-mono ${
                isLight ? 'text-purple-700' : 'text-purple-400'
              }`}
            >
              {currentTraffic}
            </span>
          </button>
        </div>

        {/* Synchronization Pipeline Tracker */}
        <div
          className={`w-full flex items-center justify-between gap-1 sm:gap-1.5 pt-2 mt-2 border-t text-[10px] sm:text-[11px] ${
            isLight ? 'border-slate-100' : 'border-white/5'
          }`}
        >
          {syncStages.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = activeTab === stage.id;
            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => onSelectTab(stage.id)}
                  className={`flex-1 min-w-0 flex items-center justify-center gap-1 sm:gap-1.5 py-1.5 px-1 sm:px-2 rounded-lg font-bold transition-all text-center truncate ${
                    isActive
                      ? (isLight
                          ? 'bg-blue-600 text-white shadow-sm shadow-blue-500/20'
                          : 'bg-blue-600/30 text-cyan-300 border border-cyan-500/60 shadow-sm shadow-cyan-500/20')
                      : (isLight
                          ? 'text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200'
                          : 'text-gray-400 hover:text-white bg-white/[0.02] border border-white/5 hover:border-white/10 hover:bg-white/[0.05]')
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isActive
                        ? (isLight ? 'text-white' : 'text-cyan-400')
                        : (isLight ? 'text-slate-500' : 'text-gray-500')
                    }`}
                  />
                  <span className="truncate hidden md:inline">{stage.label}</span>
                  <span className="truncate md:hidden">{stage.shortLabel}</span>
                </button>
                {idx < syncStages.length - 1 && (
                  <ArrowRight
                    className={`w-3 h-3 shrink-0 ${isLight ? 'text-slate-300' : 'text-gray-600'}`}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
