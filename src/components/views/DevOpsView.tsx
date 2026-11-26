'use client';

import React, { useState, useMemo } from 'react';
import { DevOpsSpec, ZenithBlueprint } from '@/types/blueprint';
import {
  Server,
  GitBranch,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Terminal,
  Activity,
  Layers,
  Box,
  Code2,
  Package,
  PlayCircle,
  Zap,
  ShieldCheck,
  Info,
  CheckCheck
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';
import { resolveDevOpsCatalog, DevOpsDomainConfig } from '@/utils/devopsDomainCatalog';

interface DevOpsViewProps {
  data: DevOpsSpec;
  prompt?: string;
  projectName?: string;
  blueprint?: ZenithBlueprint;
}

type PipelineStageId = 'code' | 'build' | 'test' | 'docker' | 'deploy' | 'monitor';
type CodeTabId = 'docker' | 'k8s' | 'cicd' | 'terraform';

interface PipelineStage {
  id: PipelineStageId;
  stepNum: string;
  title: string;
  status: string;
  icon: React.ElementType;
  mappedCodeTab: CodeTabId;
}

export default function DevOpsView({
  data,
  prompt = '',
  projectName = '',
  blueprint
}: DevOpsViewProps) {
  // Resolve domain-specific devops configuration based on active prompt / project title
  const activePrompt = prompt || blueprint?.metadata?.ideaPrompt || projectName || '';
  const domainConfig: DevOpsDomainConfig = useMemo(() => {
    return resolveDevOpsCatalog(activePrompt, projectName);
  }, [activePrompt, projectName]);

  // Selected stage in the flowchart (Clicking highlights stage and switches code tab)
  const [selectedStage, setSelectedStage] = useState<PipelineStageId>('test');

  // Active code artifact tab
  const [activeCodeTab, setActiveCodeTab] = useState<CodeTabId>('docker');

  // Copy feedback state
  const [copied, setCopied] = useState<boolean>(false);

  // 6 Pipeline Stages matching images 1, 2, 3, 4
  const pipelineStages: PipelineStage[] = [
    {
      id: 'code',
      stepNum: '01',
      title: 'CODE',
      status: '✓ Completed',
      icon: Code2,
      mappedCodeTab: 'cicd'
    },
    {
      id: 'build',
      stepNum: '02',
      title: 'BUILD',
      status: '✓ Completed',
      icon: Package,
      mappedCodeTab: 'docker'
    },
    {
      id: 'test',
      stepNum: '03',
      title: 'TEST',
      status: '✓ Completed',
      icon: PlayCircle,
      mappedCodeTab: 'cicd'
    },
    {
      id: 'docker',
      stepNum: '04',
      title: 'DOCKER',
      status: '✓ Completed',
      icon: Box,
      mappedCodeTab: 'docker'
    },
    {
      id: 'deploy',
      stepNum: '05',
      title: 'DEPLOY',
      status: '● In Progress / Ready',
      icon: Zap,
      mappedCodeTab: 'k8s'
    },
    {
      id: 'monitor',
      stepNum: '06',
      title: 'MONITOR',
      status: '● Configured / Standby',
      icon: Activity,
      mappedCodeTab: 'terraform'
    }
  ];

  // Handle stage click
  const handleStageClick = (stage: PipelineStage) => {
    setSelectedStage(stage.id);
    setActiveCodeTab(stage.mappedCodeTab);
  };

  // Active code artifact details
  const activeArtifact = useMemo(() => {
    switch (activeCodeTab) {
      case 'docker':
        return {
          tabLabel: 'Dockerfile',
          filename: 'Dockerfile',
          filePath: 'Dockerfile & docker-compose.yml',
          badgeText: 'Multi-Stage Production Build',
          code: data?.dockerfile || domainConfig.dockerfile
        };
      case 'k8s':
        return {
          tabLabel: 'Kubernetes (k8s.yaml)',
          filename: 'deployment.yaml',
          filePath: 'k8s/deployment.yaml',
          badgeText: 'Kubernetes Cluster Specs & HPA',
          code: data?.kubernetesManifest || domainConfig.kubernetesYaml
        };
      case 'cicd':
        return {
          tabLabel: 'GitHub Actions (deploy.yml)',
          filename: 'deploy.yml',
          filePath: '.github/workflows/deploy.yml',
          badgeText: 'GitHub Actions Automated CI/CD',
          code: data?.ciCdPipeline || domainConfig.githubActionsYaml
        };
      case 'terraform':
        return {
          tabLabel: 'Terraform (main.tf)',
          filename: 'main.tf',
          filePath: 'terraform/main.tf',
          badgeText: 'Infrastructure as Code (IaC)',
          code: domainConfig.terraformTf
        };
    }
  }, [activeCodeTab, domainConfig, data]);

  // Copy code handler
  const handleCopyCode = () => {
    navigator.clipboard.writeText(activeArtifact.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Download code handler
  const handleDownloadFile = () => {
    downloadBlob(activeArtifact.code, activeArtifact.filename, 'text/plain');
  };

  // Split code into lines for syntax highlighting & line numbering
  const codeLines = useMemo(() => {
    return activeArtifact.code.split('\n');
  }, [activeArtifact.code]);

  return (
    <div className="space-y-5 animate-fadeIn select-none">
      {/* 1. TOP HEADER SECTION (Images 1, 2, 3) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shadow-inner">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>DevOps & Infrastructure</span>
              <Info className="w-4 h-4 text-gray-500 hover:text-cyan-400 cursor-pointer transition" />
            </h1>
            <p className="text-xs text-gray-400">
              {domainConfig.summary}
            </p>
          </div>
        </div>

        {/* Target Cloud Badge */}
        <div className="self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-[#0b1329] border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold shadow-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Target Cloud: {domainConfig.targetCloud}</span>
          </div>
        </div>
      </div>

      {/* 2. FLOWCHART & STATUS SECTION (Images 1, 2, 3, 4) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: VISUAL CI/CD WORKFLOW FLOWCHART (lg:col-span-8) */}
        <div className="lg:col-span-8 p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-xl flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between text-xs pb-3 border-b border-white/5">
            <div className="flex items-center gap-2 text-cyan-400 font-bold uppercase tracking-wider">
              <GitBranch className="w-4 h-4" />
              <span>VISUAL CI/CD WORKFLOW FLOWCHART</span>
            </div>
            <span className="text-[10px] text-gray-400 font-mono">
              Click any stage to view config
            </span>
          </div>

          {/* 6 Connected Pipeline Stage Cards - Centered Vertically */}
          <div className="flex-1 flex flex-col justify-center py-4 sm:py-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
              {pipelineStages.map((stage) => {
                const Icon = stage.icon;
                const isSelected = selectedStage === stage.id;

                return (
                  <button
                    key={stage.id}
                    onClick={() => handleStageClick(stage)}
                    className={`p-3.5 rounded-xl border text-left transition-all duration-200 flex flex-col justify-between h-32 relative ${
                      isSelected
                        ? 'bg-cyan-950/40 border-cyan-400 text-white shadow-[0_0_15px_rgba(6,182,212,0.25)] ring-1 ring-cyan-400/40'
                        : 'bg-[#0b1329] border-white/10 text-gray-400 hover:border-cyan-500/40 hover:text-white hover:bg-black/40'
                    }`}
                  >
                    {/* Top: Icon + Step Number */}
                    <div className="flex items-center justify-between w-full">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-gray-400'}`} />
                      <span className="text-[10px] font-mono font-bold text-gray-500">{stage.stepNum}</span>
                    </div>

                    {/* Middle: Title */}
                    <div className="text-xs font-bold text-white tracking-wide">
                      {stage.title}
                    </div>

                    {/* Bottom: Status */}
                    <div className="text-[10px] font-mono text-cyan-300/90 truncate">
                      {stage.status}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: DEPLOYMENT PIPELINE STATUS (lg:col-span-4) */}
        <div className="lg:col-span-4 p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-xl space-y-3.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between text-xs pb-2 border-b border-white/5">
              <div className="flex items-center gap-1.5 text-white font-bold uppercase tracking-wider">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>DEPLOYMENT PIPELINE STATUS</span>
              </div>
              <span className="text-[10px] font-bold font-mono text-emerald-400">
                Ready
              </span>
            </div>

            {/* Pipeline Checklist Items */}
            <div className="space-y-2 pt-2.5">
              {domainConfig.pipelineChecks.map((check, idx) => (
                <div key={idx} className="flex items-start gap-2 text-xs">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <div className="truncate">
                    <span className="text-white font-medium text-[11px] block truncate">{check.name}</span>
                    <span className="text-[10px] text-gray-400 font-mono block truncate">{check.detail}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Environment Status Bar */}
          <div className="pt-2.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono">
            <span className="text-gray-400 truncate pr-2">Environment: {domainConfig.environment}</span>
            <span className="text-emerald-400 font-bold shrink-0 flex items-center gap-1">
              <span>Validated</span>
              <span className="w-2 h-2 rounded-sm bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
            </span>
          </div>
        </div>
      </div>

      {/* 3. CODE CONSOLE & ARTIFACT TABS (Images 1, 2, 3, 4) */}
      <div className="rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-2xl overflow-hidden space-y-0">
        {/* Top Tab Switcher & Action Buttons Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:px-5 bg-black/40 border-b border-white/10">
          {/* 4 Code Sub-Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            {[
              { id: 'docker', label: 'Dockerfile', icon: Box },
              { id: 'k8s', label: 'Kubernetes (k8s.yaml)', icon: Layers },
              { id: 'cicd', label: 'GitHub Actions (deploy.yml)', icon: GitBranch },
              { id: 'terraform', label: 'Terraform (main.tf)', icon: Terminal }
            ].map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeCodeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveCodeTab(tab.id as CodeTabId)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                    isActive
                      ? 'bg-cyan-500 text-white shadow-md shadow-cyan-500/20'
                      : 'text-gray-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <TabIcon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <button
              onClick={handleCopyCode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#0b1329] border border-cyan-500/30 text-cyan-300 hover:border-cyan-400 hover:bg-cyan-500/10 transition shadow"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-400">Copied Code</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Copy Code</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownloadFile}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-cyan-600 hover:bg-cyan-500 text-white shadow-md shadow-cyan-600/30 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download File</span>
            </button>
          </div>
        </div>

        {/* Subtitle bar on top of code */}
        <div className="flex items-center justify-between px-5 py-2.5 bg-black/60 border-b border-white/5 text-[11px] font-mono">
          <div className="flex items-center gap-2 truncate pr-2">
            <span className="text-gray-300 font-bold">{activeArtifact.filePath}</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950/60 border border-cyan-500/30 text-cyan-300 hidden sm:inline">
              {activeArtifact.badgeText}
            </span>
          </div>
          <span className="text-gray-500 text-[10px] shrink-0 font-mono">
            Syntax Highlighted (Line-numbered)
          </span>
        </div>

        {/* Code Content with Line Numbers */}
        <div className="p-4 sm:p-5 bg-[#050811] overflow-x-auto max-h-[560px] overflow-y-auto">
          <pre className="text-xs font-mono leading-relaxed select-text flex">
            {/* Line numbers column */}
            <div className="select-none pr-4 text-right text-gray-600 border-r border-white/10 shrink-0 font-mono">
              {codeLines.map((_, i) => (
                <div key={i}>{i + 1}</div>
              ))}
            </div>

            {/* Actual code column */}
            <div className="pl-4 text-cyan-100/90 whitespace-pre font-mono flex-1">
              {codeLines.map((line, i) => {
                const isComment = line.trim().startsWith('#') || line.trim().startsWith('//');
                const isFromOrCmd = line.trim().startsWith('FROM') || line.trim().startsWith('CMD') || line.trim().startsWith('RUN') || line.trim().startsWith('COPY') || line.trim().startsWith('WORKDIR') || line.trim().startsWith('ENV') || line.trim().startsWith('EXPOSE') || line.trim().startsWith('USER');
                const isYamlKey = line.includes(':') && !isComment;

                return (
                  <div
                    key={i}
                    className={
                      isComment
                        ? 'text-gray-500 italic'
                        : isFromOrCmd
                        ? 'text-cyan-300 font-bold'
                        : isYamlKey
                        ? 'text-cyan-200'
                        : 'text-gray-300'
                    }
                  >
                    {line || '\n'}
                  </div>
                );
              })}
            </div>
          </pre>
        </div>
      </div>
    </div>
  );
}
