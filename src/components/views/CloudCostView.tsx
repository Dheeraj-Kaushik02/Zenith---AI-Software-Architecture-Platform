'use client';

import React, { useState } from 'react';
import { CloudCostSpec, TrafficTier } from '@/types/blueprint';
import {
  DollarSign,
  Cloud,
  Server,
  Database,
  Layers,
  HardDrive,
  Globe,
  Sparkles,
  Lightbulb,
  Download
} from 'lucide-react';
import { downloadBlob, generateCostCsv } from '@/lib/exportUtils';

interface CloudCostViewProps {
  data: CloudCostSpec;
}

export default function CloudCostView({ data }: CloudCostViewProps) {
  const [selectedProvider, setSelectedProvider] = useState<'aws' | 'azure' | 'gcp' | 'do'>('aws');
  const [selectedScale, setSelectedScale] = useState<'low' | 'medium' | 'high'>('low');

  // Multi-tier cost breakdown mapping
  const costTables: Record<'low' | 'medium' | 'high', {
    items: { component: string; service: string; cost: number; note?: string; icon: React.ElementType }[];
    total: number;
    donut: { label: string; pct: number; color: string }[];
  }> = {
    low: {
      total: 36.50,
      items: [
        { component: 'API Server', service: 'AWS ECS Fargate', cost: 15.00, icon: Server },
        { component: 'Database', service: 'RDS PostgreSQL', cost: 18.00, icon: Database },
        { component: 'Cache', service: 'ElastiCache Redis', cost: 0.00, note: '(Free Tier)', icon: Layers },
        { component: 'Storage', service: 'S3 Standard', cost: 3.50, icon: HardDrive },
        { component: 'CDN', service: 'CloudFront', cost: 0.00, note: '(Free Tier)', icon: Globe },
      ],
      donut: [
        { label: 'API Server', pct: 41.1, color: '#3b82f6' },
        { label: 'Database', pct: 46.7, color: '#10b981' },
        { label: 'Storage', pct: 9.6, color: '#f59e0b' },
        { label: 'Cache', pct: 1.3, color: '#a855f7' },
        { label: 'CDN', pct: 1.3, color: '#06b6d4' }
      ]
    },
    medium: {
      total: 153.00,
      items: [
        { component: 'API Server', service: 'AWS ECS Fargate (2 Tasks)', cost: 45.00, icon: Server },
        { component: 'Database', service: 'RDS PostgreSQL (Multi-AZ)', cost: 52.00, icon: Database },
        { component: 'Cache', service: 'ElastiCache Redis Cluster', cost: 24.00, icon: Layers },
        { component: 'Storage', service: 'S3 Standard (250GB)', cost: 18.00, icon: HardDrive },
        { component: 'CDN', service: 'CloudFront Data Egress', cost: 14.00, icon: Globe },
      ],
      donut: [
        { label: 'API Server', pct: 29.4, color: '#3b82f6' },
        { label: 'Database', pct: 34.0, color: '#10b981' },
        { label: 'Cache', pct: 15.7, color: '#a855f7' },
        { label: 'Storage', pct: 11.8, color: '#f59e0b' },
        { label: 'CDN', pct: 9.1, color: '#06b6d4' }
      ]
    },
    high: {
      total: 575.00,
      items: [
        { component: 'API Server', service: 'AWS ECS Fargate (8 Tasks + HPA)', cost: 180.00, icon: Server },
        { component: 'Database', service: 'Aurora PostgreSQL Serverless v2', cost: 195.00, icon: Database },
        { component: 'Cache', service: 'ElastiCache Multi-Node Cluster', cost: 75.00, icon: Layers },
        { component: 'Storage', service: 'S3 + Intelligent Tiering', cost: 60.00, icon: HardDrive },
        { component: 'CDN', service: 'CloudFront Global Edge Egress', cost: 65.00, icon: Globe },
      ],
      donut: [
        { label: 'API Server', pct: 31.3, color: '#3b82f6' },
        { label: 'Database', pct: 33.9, color: '#10b981' },
        { label: 'Cache', pct: 13.0, color: '#a855f7' },
        { label: 'Storage', pct: 10.4, color: '#f59e0b' },
        { label: 'CDN', pct: 11.4, color: '#06b6d4' }
      ]
    }
  };

  const current = costTables[selectedScale];

  const handleExportCsv = () => {
    const csvContent = "Component,Service,Estimated Cost (Monthly)\n" +
      current.items.map(i => `"${i.component}","${i.service}","$${i.cost.toFixed(2)}"`).join("\n") +
      `\n"Total","","$${current.total.toFixed(2)}"`;
    downloadBlob(csvContent, 'cloud_cost_estimate.csv', 'text/csv');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Container Card matching Box 5 */}
      <div
        className="rounded-2xl p-6 space-y-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Top Controls: Cloud Provider & Traffic Scale */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          {/* Cloud Provider Tabs */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-gray-400 mr-1">Cloud:</span>
            <button
              onClick={() => setSelectedProvider('aws')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                selectedProvider === 'aws'
                  ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              AWS (Active)
            </button>
            <button
              onClick={() => setSelectedProvider('azure')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                selectedProvider === 'azure'
                  ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Azure
            </button>
            <button
              onClick={() => setSelectedProvider('gcp')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                selectedProvider === 'gcp'
                  ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              GCP
            </button>
            <button
              onClick={() => setSelectedProvider('do')}
              className={`px-3 py-1.5 rounded-lg font-medium transition ${
                selectedProvider === 'do'
                  ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              DigitalOcean
            </button>
          </div>

          {/* Traffic Scale Pills */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="text-gray-400 mr-1">Traffic Scale:</span>
            <button
              onClick={() => setSelectedScale('low')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                selectedScale === 'low'
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              Low (&lt;10k/mo)
            </button>
            <button
              onClick={() => setSelectedScale('medium')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                selectedScale === 'medium'
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              Medium (~100k/mo)
            </button>
            <button
              onClick={() => setSelectedScale('high')}
              className={`px-3 py-1 rounded-full text-xs font-medium transition ${
                selectedScale === 'high'
                  ? 'bg-blue-600/30 text-blue-300 border border-blue-500/50'
                  : 'bg-white/5 text-gray-400 hover:text-white border border-transparent'
              }`}
            >
              High (&gt;1M/mo)
            </button>

            <button
              onClick={handleExportCsv}
              title="Export CSV"
              className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 ml-2 transition"
            >
              <Download className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* 2-Column Layout matching Box 5 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Table (7 cols) */}
          <div className="lg:col-span-7 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr
                  style={{
                    borderBottom: '1px solid var(--border-primary)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <th className="py-2.5 px-3 font-semibold text-[11px]">Component</th>
                  <th className="py-2.5 px-3 font-semibold text-[11px]">Service</th>
                  <th className="py-2.5 px-3 font-semibold text-[11px] text-right">Estimated Cost (Monthly)</th>
                </tr>
              </thead>
              <tbody>
                {current.items.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <tr
                      key={item.component}
                      className="hover:bg-white/[0.02] transition"
                      style={{
                        borderBottom: idx === current.items.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.04)',
                      }}
                    >
                      <td className="py-3 px-3 font-medium text-white flex items-center gap-2">
                        <Icon className="w-3.5 h-3.5 text-gray-400" />
                        <span>{item.component}</span>
                      </td>
                      <td className="py-3 px-3 text-gray-300 font-mono text-[11px]">
                        {item.service}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-white whitespace-nowrap">
                        ${item.cost.toFixed(2)} {item.note && <span className="text-[10px] text-gray-500 font-normal">{item.note}</span>}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Total Estimated Cost */}
            <div
              className="mt-4 pt-4 flex items-center justify-between px-3"
              style={{ borderTop: '1px solid var(--border-primary)' }}
            >
              <span className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                Total Estimated Cost
              </span>
              <span className="text-lg font-bold font-mono text-emerald-400">
                ${current.total.toFixed(2)} <span className="text-xs font-normal text-gray-400">/ month</span>
              </span>
            </div>
          </div>

          {/* Right Donut Chart & Breakdown (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center p-4 rounded-xl"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <div className="text-xs font-bold uppercase tracking-wider text-gray-300 mb-3 self-start">
              Cost Breakdown
            </div>

            {/* Circular Donut Graphic */}
            <div className="relative w-44 h-44 flex items-center justify-center my-2">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" stroke="rgba(255,255,255,0.06)" strokeWidth="12" fill="transparent" />

                {/* Segment 1: API Server (blue) */}
                <circle
                  cx="50" cy="50" r="38"
                  stroke="#3b82f6" strokeWidth="12" fill="transparent"
                  strokeDasharray="98 140" strokeDashoffset="0"
                />
                {/* Segment 2: Database (green) */}
                <circle
                  cx="50" cy="50" r="38"
                  stroke="#10b981" strokeWidth="12" fill="transparent"
                  strokeDasharray="112 126" strokeDashoffset="-98"
                />
                {/* Segment 3: Storage (amber) */}
                <circle
                  cx="50" cy="50" r="38"
                  stroke="#f59e0b" strokeWidth="12" fill="transparent"
                  strokeDasharray="23 215" strokeDashoffset="-210"
                />
              </svg>

              {/* Center Price Tag */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-lg font-extrabold text-white font-mono">
                  ${current.total.toFixed(2)}
                </span>
                <span className="text-[10px] text-gray-400">/month</span>
              </div>
            </div>

            {/* Legend with percentages */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mt-3 text-[11px] w-full px-2">
              {current.donut.map((d) => (
                <div key={d.label} className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: d.color }} />
                    <span className="text-gray-300">{d.label}</span>
                  </div>
                  <span className="text-gray-400 font-mono">{d.pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Optimization Tip matching Box 5 */}
        <div
          className="rounded-xl p-3.5 flex items-center gap-3 text-xs"
          style={{
            background: 'rgba(59, 130, 246, 0.08)',
            border: '1px solid rgba(59, 130, 246, 0.25)',
            color: '#93c5fd',
          }}
        >
          <Lightbulb className="w-4 h-4 text-blue-400 shrink-0" />
          <span>
            <strong className="text-blue-300">Optimization Tip:</strong> Use Cloudflare CDN to cache assets and save up to 43% on bandwidth costs.
          </span>
        </div>
      </div>
    </div>
  );
}
