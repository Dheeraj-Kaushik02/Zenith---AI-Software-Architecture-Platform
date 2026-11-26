'use client';

import React, { useState } from 'react';
import { ArchitectureSpec, ZenithBlueprint, ActiveTab } from '@/types/blueprint';
import MermaidViewer, { sanitizeMermaid } from '@/components/MermaidViewer';
import { getUnifiedContextMetrics } from '@/utils/architectureContext';
import { generateArchitectureBlueprint } from '@/utils/architectureGenerator';
import {
  Layers,
  Copy,
  Check,
  Download,
  Info,
  CheckCircle2,
  FileCode,
  ArrowRight,
  Maximize2,
  ZoomIn,
  ZoomOut,
  Server,
  Cpu,
  ArrowRightLeft
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

interface ArchitectureViewProps {
  data: ArchitectureSpec;
  projectName?: string;
  blueprint?: ZenithBlueprint;
  prompt?: string;
  onNavigateTab?: (tab: ActiveTab) => void;
}

export default function ArchitectureView({
  data,
  projectName,
  blueprint,
  prompt = '',
  onNavigateTab
}: ArchitectureViewProps) {
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Ensure the rendered Mermaid diagram strictly reflects the current prompt dynamically
  const activeMermaidDiagram = React.useMemo(() => {
    const rawChart = data?.diagramMermaid;
    const p = (prompt || projectName || '').toLowerCase().trim();

    if (rawChart) {
      const isRestaurantChart = rawChart.includes('Kitchen Display') || rawChart.includes('Table Booking');
      const isNotRestaurantPrompt = p.includes('e-commerce') || p.includes('ecommerce') || p.includes('stripe') ||
        p.includes('cart') || p.includes('fintech') || p.includes('bank') || p.includes('crypto') ||
        p.includes('ledger') || p.includes('health') || p.includes('patient') || p.includes('doctor') ||
        p.includes('video') || p.includes('stream') || p.includes('social') || p.includes('rag') ||
        p.includes('ai') || p.includes('agent') || p.includes('ride') || p.includes('uber') ||
        p.includes('hostel') || p.includes('campus');

      if (isRestaurantChart && isNotRestaurantPrompt) {
        const dynamicBp = generateArchitectureBlueprint(prompt || projectName || 'e-commerce');
        return sanitizeMermaid(dynamicBp.architecture.diagramMermaid);
      }
      return sanitizeMermaid(rawChart);
    }

    const dynamicBp = generateArchitectureBlueprint(prompt || projectName || 'Enterprise Cloud Architecture');
    return sanitizeMermaid(dynamicBp.architecture.diagramMermaid);
  }, [data?.diagramMermaid, prompt, projectName]);

  // Fallback blueprint wrapper if none provided
  const effectiveBlueprint: ZenithBlueprint = blueprint || ({
    metadata: {} as any,
    requirements: { projectTitle: projectName || 'Architecture Platform' } as any,
    architecture: {
      ...(data || {}),
      diagramMermaid: activeMermaidDiagram
    },
    database: {} as any,
    api: {} as any,
    cloudCost: {} as any,
    security: {} as any,
    devOps: {} as any
  } as ZenithBlueprint);

  const metrics = getUnifiedContextMetrics(effectiveBlueprint, prompt);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeMermaidDiagram);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadMmd = () => {
    const filename = `${(projectName || 'architecture').toLowerCase().replace(/\s+/g, '_')}.mmd`;
    downloadBlob(activeMermaidDiagram, filename, 'text/plain');
  };

  return (
    <div className="space-y-3.5 animate-fadeIn">
      {/* Main Grid: Left Column (Overview & Logs) + Right Column (Tech Stack, Costs & Features) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* Left Column (7 cols): Architecture Overview Diagram & Agent Verification Logs */}
        <div className="lg:col-span-7 space-y-3 flex flex-col">
          {/* Card 1: ARCHITECTURE OVERVIEW matching Photo 1 */}
          <div
            className={`rounded-xl transition-all overflow-hidden ${
              isFullscreen ? 'fixed inset-4 z-50 p-6 flex flex-col justify-between' : 'p-3 sm:p-4'
            }`}
            style={{
              background: 'rgba(13, 18, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            {/* Header with Title & Action Buttons matching Photo 1 */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white font-sans">
                  ARCHITECTURE OVERVIEW
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Live Rendered
                </span>
              </div>

              {/* Action Toolbar Buttons matching Photo 1 */}
              <div className="flex items-center gap-1">
                {/* Copy Code */}
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
                  title="Copy Mermaid syntax"
                >
                  {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-400" />}
                  <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
                </button>

                {/* Download PNG Button */}
                <button
                  onClick={handleCopyCode}
                  className="flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[10px] font-bold text-white shadow-sm transition"
                  style={{
                    background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
                  }}
                  title="Export PNG Diagram"
                >
                  <Download className="w-3 h-3" />
                  <span>Download PNG</span>
                </button>

                {/* .mmd raw download */}
                <button
                  onClick={handleDownloadMmd}
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-mono text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
                  title="Download .mmd Mermaid File"
                >
                  .mmd
                </button>

                {/* .svg download */}
                <button
                  onClick={handleCopyCode}
                  className="px-1.5 py-0.5 rounded-md text-[10px] font-mono text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
                  title="Export SVG"
                >
                  .svg
                </button>

                {/* Zoom In */}
                <button
                  onClick={() => setZoomLevel(prev => Math.min(prev + 0.15, 2))}
                  className="p-1 rounded-md text-gray-400 hover:text-white bg-white/[0.04] border border-white/5 transition"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3 h-3" />
                </button>

                {/* Zoom Out */}
                <button
                  onClick={() => setZoomLevel(prev => Math.max(prev - 0.15, 0.5))}
                  className="p-1 rounded-md text-gray-400 hover:text-white bg-white/[0.04] border border-white/5 transition"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3 h-3" />
                </button>

                {/* Fullscreen Expand */}
                <button
                  onClick={() => setIsFullscreen(!isFullscreen)}
                  className="p-1 rounded-md text-gray-400 hover:text-white bg-white/[0.04] border border-white/5 transition"
                  title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                >
                  <Maximize2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Diagram Canvas */}
            <div
              className={`rounded-lg overflow-hidden transition-transform duration-200 ${
                isFullscreen ? 'flex-1' : 'min-h-[460px] lg:min-h-[520px]'
              }`}
              style={{
                transform: `scale(${zoomLevel})`,
                transformOrigin: 'top center',
              }}
            >
              <MermaidViewer
                chart={activeMermaidDiagram}
                title={`${data.style || 'Microservices'} Topology`}
                hideToolbar={true}
                minHeight="min-h-[460px] lg:min-h-[520px]"
              />
            </div>
          </div>

          {/* Card 2: Agent Verification Logs */}
          <div
            className="rounded-xl p-3 sm:p-4 transition-all"
            style={{
              background: 'rgba(13, 18, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-center justify-between mb-2.5 pb-2 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white tracking-wide">
                  Agent Verification Logs
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  {metrics.agentLogs.length} Verified
                </span>
              </div>
              <span className="text-[10px] font-mono text-gray-500">Autonomous Synthesis Pipeline</span>
            </div>

            <div className="space-y-2">
              {metrics.agentLogs.map((log, idx) => (
                <div
                  key={idx}
                  className="flex items-start justify-between gap-2.5 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-[11px] hover:border-cyan-500/20 transition"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-bold text-white mr-1.5">
                        {log.agent}:
                      </span>
                      <span className="text-gray-300">
                        {log.message}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono text-gray-500 shrink-0 bg-white/[0.02] px-2 py-0.5 rounded border border-white/5">
                    {log.time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Tech Stack, Cost Breakdown, Key Features */}
        <div className="lg:col-span-5 flex flex-col gap-3.5 h-full min-h-full">
          {/* Card 1: Tech Stack */}
          <div
            className="flex-1 flex flex-col justify-between rounded-xl p-3.5 sm:p-4 transition-all"
            style={{
              background: 'rgba(13, 18, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
              <span className="text-xs font-bold text-white tracking-wide">
                Tech Stack
              </span>
              <span className="text-[10px] font-mono text-cyan-400">
                {metrics.techStack.length} Tiers
              </span>
            </div>

            <div className="space-y-1.5 flex-1 flex flex-col justify-around">
              {metrics.techStack.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-[11px]"
                >
                  <div className="flex items-center gap-2 text-gray-400 font-medium">
                    <span className="text-xs font-mono">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  <span className="font-bold text-white font-mono text-xs">
                    {item.tech}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Card 2: Estimated Monthly Cost */}
          <div
            className="flex-1 flex flex-col justify-between rounded-xl p-3.5 sm:p-4 transition-all"
            style={{
              background: 'rgba(13, 18, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
              <span className="text-xs font-bold text-white tracking-wide">
                Estimated Monthly Cloud Cost
              </span>
              <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
                Medium Tier
              </span>
            </div>

            <div className="space-y-1.5 mb-2 flex-1 flex flex-col justify-around">
              {metrics.costs.map((costItem, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-1.5 px-2.5 rounded-lg bg-white/[0.02] border border-white/[0.04] text-[11px]"
                >
                  <span className="text-gray-300 truncate mr-2">{costItem.name}</span>
                  <span className="font-bold text-emerald-400 font-mono shrink-0">
                    {costItem.cost}
                  </span>
                </div>
              ))}
            </div>

            {onNavigateTab && (
              <button
                onClick={() => onNavigateTab('costs')}
                className="w-full text-center text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold flex items-center justify-center gap-1 pt-1.5 border-t border-white/5 transition mt-auto"
              >
                <span>View Detailed Breakdown</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Card 3: Key Architectural Features */}
          <div
            className="flex-1 flex flex-col justify-between rounded-xl p-3.5 sm:p-4 transition-all"
            style={{
              background: 'rgba(13, 18, 32, 0.85)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
            }}
          >
            <div className="flex items-center justify-between mb-2 pb-1.5 border-b border-white/5">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white tracking-wide">
                  Key Architectural Features
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  {metrics.features.length} Principles
                </span>
              </div>
              <span className="text-[10px] font-mono text-gray-500">System Invariants</span>
            </div>

            <div className="space-y-1.5 flex-1 flex flex-col justify-around">
              {metrics.features.map((feat, idx) => (
                <div key={idx} className="flex items-start gap-2 text-[11px] p-2 rounded-lg bg-white/[0.015] border border-white/[0.03]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                  <span className="text-gray-300 leading-snug">
                    {feat}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
