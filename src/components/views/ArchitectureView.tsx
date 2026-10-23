'use client';

import React from 'react';
import { ArchitectureSpec } from '@/types/blueprint';
import MermaidViewer from '@/components/MermaidViewer';
import { Layers, Cpu, ArrowRightLeft, Database, Server, Split, HelpCircle } from 'lucide-react';

interface ArchitectureViewProps {
  data: ArchitectureSpec;
}

export default function ArchitectureView({ data }: ArchitectureViewProps) {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                System Architecture Specification
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Interactive multi-tier topology and inter-service communication model
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Pattern Style:</span>
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
              {data.style}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {data.summary}
        </p>

        {/* Visual Mermaid Diagram */}
        <MermaidViewer chart={data.diagramMermaid} title={`${data.style} Topology Diagram`} />
      </div>

      {/* Component Breakdown */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Server className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Component Decomposition & Tiers
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.components.map((comp, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-indigo-300 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 uppercase">
                    {comp.tier}
                  </span>
                  <span className="text-xs font-mono font-medium text-indigo-600 dark:text-indigo-400">
                    {comp.technology}
                  </span>
                </div>
                <h4 className="font-semibold text-slate-900 dark:text-white text-sm mb-2">
                  {comp.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                  {comp.responsibility}
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                <span className="font-medium text-slate-700 dark:text-slate-300">Scaling:</span> {comp.scalingStrategy}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Data Flow Sequence */}
      {data.dataFlowSteps && data.dataFlowSteps.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ArrowRightLeft className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              End-to-End Data Flow Sequence
            </h3>
          </div>
          <div className="space-y-3">
            {data.dataFlowSteps.map((step, idx) => (
              <div key={idx} className="flex items-start gap-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {step.step || idx + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
                    <span className="font-semibold text-slate-900 dark:text-white">{step.from}</span>
                    <span className="text-slate-400">➔</span>
                    <span className="font-semibold text-slate-900 dark:text-white">{step.to}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                      {step.protocol}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-mono bg-white dark:bg-slate-900 p-2 rounded border border-slate-200 dark:border-slate-700/60">
                    {step.payload}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tech Stack Matrix & Trade-offs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Tech Stack Choices */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Cpu className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Recommended Technology Stack
            </h3>
          </div>
          <div className="space-y-3">
            {data.techStackMatrix.map((item, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    {item.category}
                  </span>
                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {item.primaryChoice}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                  {item.justification}
                </p>
                {item.alternatives && item.alternatives.length > 0 && (
                  <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <span className="font-medium text-slate-500">Considered alternatives:</span> {item.alternatives.join(', ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Key Trade-offs */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Split className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Architectural Trade-offs & Decisions
            </h3>
          </div>
          <div className="space-y-3">
            {data.keyDesignDecisions.map((dec, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                  {dec.decision}
                </h4>
                <div className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Justification:</span> {dec.justification}
                </div>
                <div className="text-[11px] text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 p-2 rounded border border-amber-200 dark:border-amber-800/60">
                  <span className="font-semibold">Trade-off / Mitigation:</span> {dec.tradeOff}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
