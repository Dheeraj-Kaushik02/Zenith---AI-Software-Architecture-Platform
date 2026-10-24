'use client';

import React from 'react';
import {
  Bot,
  Cpu,
  CheckCircle2,
  Loader2,
  Circle,
  Zap,
  Info,
  X,
  Sparkles
} from 'lucide-react';

export interface PipelineStage {
  id: number;
  title: string;
  specialist: string;
  description: string;
  logs: string[];
}

export const PIPELINE_STAGES: PipelineStage[] = [
  {
    id: 1,
    title: 'Requirements Extracted & Tokenized',
    specialist: 'Requirements Analyst Agent',
    description: 'Tokenizing natural language prompt, extracting functional & non-functional requirements.',
    logs: [
      'Tokenizing semantic keywords from user prompt',
      'Identifying core domain entities & business logic',
      'Mapping system constraints and throughput targets',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 2,
    title: 'Multi-Tier Architecture Generated',
    specialist: 'Systems Architect Agent',
    description: 'Deriving distributed microservices topology, message buses, and edge caching tiers.',
    logs: [
      'Synthesizing Mermaid.js interactive topology graph',
      'Establishing service boundaries & communication bus',
      'Allocating edge CDN, reverse proxy, and API gateways',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 3,
    title: 'Relational & Cache Database Designed',
    specialist: 'Database Engineering Agent',
    description: 'Generating normalized 3NF PostgreSQL DDL, foreign keys, and Redis cache strategies.',
    logs: [
      'Designing 3NF schema tables & constraints',
      'Compiling PostgreSQL & Supabase DDL scripts',
      'Establishing Redis TTL & cluster cache key maps',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 4,
    title: 'REST & GraphQL APIs Contracted',
    specialist: 'API Specialist Agent',
    description: 'Building OpenAPI 3.0 specs, Postman collections & request/response payloads.',
    logs: [
      'Analyzing: 42 API Endpoints',
      'Evaluating: 7 Authentication Handlers',
      'Formatting OpenAPI 3.0 Specification',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 5,
    title: 'Security Threat & STRIDE Analysis',
    specialist: 'Security & Compliance Agent',
    description: 'Formulating STRIDE threat vectors, RBAC access control & encryption policies.',
    logs: [
      'Evaluating Microsoft STRIDE threat categories',
      'Generating RBAC policies and token auth specs',
      'Verifying SOC2, GDPR & HIPAA data controls',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 6,
    title: 'Cloud Infrastructure Cost Modeling',
    specialist: 'FinOps Cost Modeling Agent',
    description: 'Calculating multi-tier AWS/GCP compute egress, storage sizing, and pricing models.',
    logs: [
      'Estimating compute, memory & IOPS bandwidth',
      'Benchmarking AWS vs GCP vs Azure tier costs',
      'Formulating serverless & autoscaling optimization',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  },
  {
    id: 7,
    title: 'DevOps Pipeline & Manifest Validation',
    specialist: 'DevOps Engineer Agent',
    description: 'Packaging Docker multi-stage build, Kubernetes HPA manifests, and Terraform IaC.',
    logs: [
      'Synthesizing Alpine Dockerfile',
      'Validating Kubernetes deployment.yaml',
      'Compiling Terraform HCL scripts',
      'Model Inference: Streaming structured JSON via Gemini Engine'
    ]
  }
];

interface ArchitectureLoaderProps {
  prompt: string;
  activeStageIndex: number;
  progress: number;
  presetName?: string | null;
  onCloseToast?: () => void;
  showToast?: boolean;
}

export default function ArchitectureLoader({
  prompt,
  activeStageIndex,
  progress,
  presetName,
  onCloseToast,
  showToast = false
}: ArchitectureLoaderProps) {
  const currentStage = PIPELINE_STAGES[Math.min(activeStageIndex, PIPELINE_STAGES.length - 1)];

  return (
    <div className="w-full flex-1 flex flex-col items-center justify-center py-6 px-4 animate-fadeIn relative">
      {/* Central Glass Card matching user screenshots Image 1 & 2 */}
      <div
        className="max-w-4xl w-full rounded-3xl p-6 sm:p-8 transition-all"
        style={{
          background: 'rgba(9, 14, 27, 0.95)',
          border: '1px solid rgba(59, 130, 246, 0.3)',
          boxShadow: '0 25px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(6, 182, 212, 0.12)',
          backdropFilter: 'blur(16px)',
        }}
      >
        {/* Centered Bot Icon Header */}
        <div
          className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-lg shadow-cyan-500/25"
          style={{
            background: 'rgba(6, 182, 212, 0.12)',
            border: '1px solid rgba(6, 182, 212, 0.35)',
            color: '#22d3ee',
          }}
        >
          <Bot className="w-6 h-6 text-cyan-400" />
        </div>

        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-wide uppercase text-center font-sans">
          GENERATING ARCHITECTURE BLUEPRINT
        </h2>

        {/* Subtitle with active prompt in quotes */}
        <p className="text-xs sm:text-sm text-cyan-200/80 italic text-center max-w-2xl mx-auto mt-2 leading-relaxed px-4 line-clamp-2">
          &ldquo;{prompt || 'Synthesizing high-scale cloud-native architecture blueprint...'}&rdquo;
        </p>

        {/* Engine status & Progress percentage */}
        <div className="mt-6 mb-2 flex items-center justify-between text-xs">
          <div className="flex items-center gap-1.5 font-bold text-cyan-400 font-mono">
            <Cpu className="w-3.5 h-3.5 text-cyan-400" />
            <span>Multi-Agent Engine</span>
          </div>
          <span className="font-extrabold text-cyan-400 font-mono text-sm">
            {Math.round(progress)}%
          </span>
        </div>

        {/* Glowing Gradient Progress Bar */}
        <div className="w-full bg-slate-900/90 rounded-full h-2.5 overflow-hidden border border-white/10 p-0.5">
          <div
            className="h-full rounded-full transition-all duration-300 ease-out shadow-sm shadow-cyan-500/50"
            style={{
              width: `${Math.min(100, Math.max(5, progress))}%`,
              background: 'linear-gradient(90deg, #06b6d4 0%, #3b82f6 100%)',
            }}
          />
        </div>

        {/* Two-Column Grid: Pipeline Stages (Left) & Current Agent Workflow (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-6">
          {/* Left Column (7 cols): SYNTHESIS PIPELINE STAGES */}
          <div className="lg:col-span-7 space-y-2.5">
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-gray-300 font-mono">
                SYNTHESIS PIPELINE STAGES
              </span>
              <span className="text-[10px] font-bold text-cyan-400 font-mono uppercase">
                STAGE {Math.min(7, activeStageIndex + 1)} OF 7
              </span>
            </div>

            {/* 7 Stages List */}
            <div className="space-y-1.5">
              {PIPELINE_STAGES.map((stage, idx) => {
                const isCompleted = idx < activeStageIndex;
                const isActive = idx === activeStageIndex;
                const isPending = idx > activeStageIndex;

                return (
                  <div
                    key={stage.id}
                    className={`flex items-center justify-between px-3 py-2 rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-cyan-500/10 border border-cyan-400/40 shadow-sm shadow-cyan-500/10'
                        : isCompleted
                        ? 'bg-white/[0.02] border border-white/[0.04]'
                        : 'bg-transparent border border-white/[0.02] opacity-40'
                    }`}
                  >
                    {/* Stage icon & name */}
                    <div className="flex items-center gap-2.5 min-w-0 pr-2">
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isActive ? (
                        <div className="w-4 h-4 rounded-full flex items-center justify-center shrink-0">
                          <Loader2 className="w-3.5 h-3.5 text-cyan-400 animate-spin" />
                        </div>
                      ) : (
                        <Circle className="w-3.5 h-3.5 text-gray-600 shrink-0" />
                      )}

                      <span
                        className={`text-xs truncate ${
                          isActive
                            ? 'font-bold text-white'
                            : isCompleted
                            ? 'font-medium text-gray-200'
                            : 'text-gray-400'
                        }`}
                      >
                        {stage.title}
                      </span>
                    </div>

                    {/* Status Pill Badge */}
                    <div className="shrink-0">
                      {isCompleted && (
                        <span className="text-[10px] font-bold uppercase font-mono px-2 py-0.5 rounded-md bg-white/[0.04] text-gray-400 border border-white/5">
                          COMPLETED
                        </span>
                      )}
                      {isActive && (
                        <span className="text-[10px] font-extrabold uppercase font-mono px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/40 animate-pulse">
                          ACTIVE
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (5 cols): CURRENT AGENT WORKFLOW */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl p-4 bg-white/[0.02] border border-white/5">
            <div>
              {/* Header */}
              <div className="flex items-center justify-between pb-2 mb-3 border-b border-white/5">
                <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-400 font-mono">
                  <Zap className="w-3.5 h-3.5 text-cyan-400" />
                  <span>CURRENT AGENT WORKFLOW</span>
                </div>
                <div className="flex items-center gap-1 text-[10px] text-cyan-400 font-medium">
                  <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                  <span>Live Telemetry</span>
                </div>
              </div>

              {/* Active Specialist Card */}
              <div className="p-3 rounded-xl bg-slate-900/60 border border-white/5 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono block">
                  ACTIVE SPECIALIST
                </span>
                <div className="flex items-center gap-2">
                  <Bot className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span className="text-xs font-bold text-white">
                    {currentStage.specialist}
                  </span>
                </div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  {currentStage.description}
                </p>
              </div>

              {/* Real-Time Inspection Logs */}
              <div className="mt-3.5 space-y-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 font-mono block">
                  REAL-TIME INSPECTION
                </span>
                <div className="p-3 rounded-xl bg-black/40 border border-white/5 font-mono text-[11px] space-y-1">
                  {currentStage.logs.map((log, lIdx) => (
                    <div
                      key={lIdx}
                      className={`truncate ${
                        lIdx === currentStage.logs.length - 1
                          ? 'text-cyan-400 flex items-center gap-1.5 pt-1 border-t border-white/5 font-semibold'
                          : 'text-gray-400'
                      }`}
                    >
                      {lIdx === currentStage.logs.length - 1 ? (
                        <>
                          <Sparkles className="w-3 h-3 text-cyan-400 shrink-0 animate-pulse" />
                          <span>{log}</span>
                        </>
                      ) : (
                        <span>&gt; {log}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Telemetry Status */}
            <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-400">
              <span>Status: Generating Assets...</span>
              <span className="flex items-center gap-1.5 text-emerald-400 font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Connected 📶</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast Notification matching Image 1 */}
      {showToast && presetName && (
        <div
          className="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl shadow-2xl animate-fadeIn"
          style={{
            background: '#0b1224',
            border: '1px solid rgba(59, 130, 246, 0.4)',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.7)',
          }}
        >
          <Info className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="text-xs text-gray-200">
            Loaded preset: <strong className="text-cyan-300 font-semibold">{presetName}</strong>
          </span>
          {onCloseToast && (
            <button
              onClick={onCloseToast}
              className="text-gray-400 hover:text-white ml-2 transition"
              title="Dismiss"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
