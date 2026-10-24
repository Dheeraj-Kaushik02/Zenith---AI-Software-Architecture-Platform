'use client';

import React, { useState } from 'react';
import { ArchitectureSpec } from '@/types/blueprint';
import MermaidViewer from '@/components/MermaidViewer';
import {
  Layers,
  Cpu,
  ArrowRightLeft,
  Database,
  Server,
  Split,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Download,
  Share2,
  HardDrive,
  User,
  Radio,
  FileCode,
  Check
} from 'lucide-react';

interface ArchitectureViewProps {
  data: ArchitectureSpec;
  projectName?: string;
}

export default function ArchitectureView({ data, projectName }: ArchitectureViewProps) {
  const [copiedShare, setCopiedShare] = useState<boolean>(false);
  const [selectedTool, setSelectedTool] = useState<string>('service');

  const tools = [
    { id: 'service', label: 'Service', icon: Server, color: '#3b82f6' },
    { id: 'database', label: 'Database', icon: Database, color: '#10b981' },
    { id: 'cache', label: 'Cache', icon: Cpu, color: '#a855f7' },
    { id: 'queue', label: 'Queue', icon: Radio, color: '#f59e0b' },
    { id: 'storage', label: 'Storage', icon: HardDrive, color: '#06b6d4' },
    { id: 'user', label: 'User', icon: User, color: '#ec4899' }
  ];

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Controls Header matching Box 2 */}
      <div
        className="rounded-2xl p-5 space-y-4"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          <div>
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-blue-400" />
              <h2 className="text-base font-bold text-white tracking-wide">
                {projectName || 'Restaurant App'} Architecture
              </h2>
            </div>
            <p className="text-xs text-gray-400 mt-0.5">
              {data.summary}
            </p>
          </div>

          {/* Action Toolbar: Zoom, Fit, Export, Share */}
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 text-xs font-mono font-bold rounded-full bg-blue-600/15 text-blue-400 border border-blue-500/30 mr-2">
              {data.style}
            </span>

            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-gray-300 hover:text-white transition"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              {copiedShare ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5 text-gray-400" />}
              <span>{copiedShare ? 'Copied Link' : 'Share'}</span>
            </button>
          </div>
        </div>

        {/* Canvas with Left Toolbox Layout matching Box 2 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left Node Toolbox (2 cols) */}
          <div
            className="lg:col-span-2 rounded-xl p-3 flex flex-col space-y-2"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 px-1 mb-1">
              Node Toolbox
            </div>

            {tools.map(tool => {
              const Icon = tool.icon;
              const isSelected = selectedTool === tool.id;

              return (
                <button
                  key={tool.id}
                  onClick={() => setSelectedTool(tool.id)}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition ${
                    isSelected
                      ? 'bg-blue-600/20 text-white border border-blue-500/40'
                      : 'text-gray-400 hover:text-white hover:bg-white/[0.02]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" style={{ color: tool.color }} />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>

          {/* Main Visual Canvas (10 cols) */}
          <div className="lg:col-span-10">
            <MermaidViewer chart={data.diagramMermaid} title={`${data.style} Topology Diagram`} />
          </div>
        </div>
      </div>

      {/* Component Decomposition & Tiers */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-blue-400" />
          <h3 className="text-base font-bold text-white">
            Component Decomposition & Tiers
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {data.components.map((comp, idx) => (
            <div
              key={idx}
              className="rounded-xl p-4 flex flex-col justify-between transition-all"
              style={{
                background: 'var(--bg-card)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded uppercase"
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}
                  >
                    {comp.tier}
                  </span>
                  <span className="text-xs font-mono font-medium text-blue-400">
                    {comp.technology}
                  </span>
                </div>
                <h4 className="font-semibold text-sm mb-2 text-white">
                  {comp.name}
                </h4>
                <p className="text-[11px] leading-relaxed mb-3 text-gray-400">
                  {comp.responsibility}
                </p>
              </div>
              <div className="pt-2.5 text-[10px] border-t border-gray-800 text-gray-500">
                <span className="text-gray-400 font-medium">Scaling:</span> {comp.scalingStrategy}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Flow Sequence */}
      {data.dataFlowSteps && data.dataFlowSteps.length > 0 && (
        <div
          className="rounded-2xl p-5 space-y-4"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className="flex items-center gap-2">
            <ArrowRightLeft className="w-5 h-5 text-blue-400" />
            <h3 className="text-base font-bold text-white">
              End-to-End Inter-Service Data Flow
            </h3>
          </div>

          <div className="space-y-2">
            {data.dataFlowSteps.map((step) => (
              <div
                key={step.step}
                className="flex items-center gap-3 p-3 rounded-xl text-xs transition"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center font-bold font-mono text-xs text-white shrink-0"
                  style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}
                >
                  {step.step}
                </span>

                <div className="flex-1 flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-white">{step.from}</span>
                  <span className="text-gray-500 font-mono">→</span>
                  <span className="font-semibold text-white">{step.to}</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
                    {step.protocol}
                  </span>
                </div>

                <div className="text-[11px] text-gray-400 max-w-sm truncate">
                  {step.payload}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
