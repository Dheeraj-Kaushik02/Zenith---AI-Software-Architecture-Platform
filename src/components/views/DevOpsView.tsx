'use client';

import React, { useState } from 'react';
import { DevOpsSpec } from '@/types/blueprint';
import {
  Container,
  Server,
  Activity,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Terminal,
  Clock,
  ArrowRight,
  GitBranch,
  ShieldCheck,
  Play
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

interface DevOpsViewProps {
  data: DevOpsSpec;
}

export default function DevOpsView({ data }: DevOpsViewProps) {
  const [environment, setEnvironment] = useState<'dev' | 'staging' | 'prod'>('prod');
  const [activeCodeTab, setActiveCodeTab] = useState<'docker' | 'k8s' | 'compose' | 'cicd'>('docker');
  const [copied, setCopied] = useState<boolean>(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCodeContent = () => {
    switch (activeCodeTab) {
      case 'docker':
        return { title: 'Dockerfile (Multi-Stage Production)', code: data.dockerfile, filename: 'Dockerfile' };
      case 'k8s':
        return { title: 'Kubernetes Deployment & Service Manifests', code: data.kubernetesManifest, filename: 'k8s-deployment.yaml' };
      case 'compose':
        return { title: 'docker-compose.yml (Local Full-Stack Cluster)', code: data.dockerCompose, filename: 'docker-compose.yml' };
      case 'cicd':
        return { title: 'GitHub Actions Production CI/CD Pipeline', code: data.ciCdPipeline, filename: 'deploy.yml' };
    }
  };

  const activeCode = getCodeContent();

  const pipelineSteps = [
    { num: 1, name: 'Build', tasks: ['Install dependencies', 'Run tests'] },
    { num: 2, name: 'Docker', tasks: ['Build image', 'Push to registry'] },
    { num: 3, name: 'Deploy', tasks: ['Deploy to ECS', 'Health check'] },
    { num: 4, name: 'Monitor', tasks: ['Logs', 'Metrics', 'Alerts'] }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Container matching Box 6 */}
      <div
        className="rounded-2xl p-6 space-y-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Header with Environment Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400">Deployment:</span>
            <div
              className="p-0.5 rounded-lg flex items-center"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <button
                onClick={() => setEnvironment('dev')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  environment === 'dev'
                    ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Development
              </button>
              <button
                onClick={() => setEnvironment('staging')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  environment === 'staging'
                    ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Staging
              </button>
              <button
                onClick={() => setEnvironment('prod')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  environment === 'prod'
                    ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Production (Active)
              </button>
            </div>
          </div>

          {/* Quick Info Badges */}
          <div className="flex items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-600/10 border border-emerald-500/30 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="font-medium">All systems operational</span>
            </div>
            <div className="text-gray-400 text-[11px] font-mono">
              Last Deployment: <span className="text-gray-300">2 mins ago by dheeraj</span>
            </div>
          </div>
        </div>

        {/* Deployment Pipeline Stepper matching Box 6 */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
            DEPLOYMENT PIPELINE
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {pipelineSteps.map((step, idx) => (
              <div
                key={step.num}
                className="rounded-xl p-4 flex flex-col justify-between relative overflow-hidden"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold font-mono text-white"
                      style={{
                        background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                      }}
                    >
                      {step.num}
                    </span>
                    <span className="font-bold text-xs text-white">
                      {step.name}
                    </span>
                  </div>

                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                </div>

                <div className="space-y-1">
                  {step.tasks.map((task, tIdx) => (
                    <div key={tIdx} className="text-[11px] text-gray-400 flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-blue-400 shrink-0" />
                      <span>{task}</span>
                    </div>
                  ))}
                </div>

                {idx < 3 && (
                  <div className="hidden lg:block absolute -right-2 top-1/2 -translate-y-1/2 z-10 text-gray-600">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Code Manifests Viewer */}
        <div className="space-y-3 pt-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Tabs */}
            <div className="flex items-center gap-1.5">
              {[
                { id: 'docker', label: 'Dockerfile' },
                { id: 'k8s', label: 'Kubernetes' },
                { id: 'compose', label: 'docker-compose.yml' },
                { id: 'cicd', label: 'GitHub CI/CD' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveCodeTab(tab.id as any)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                    activeCodeTab === tab.id
                      ? 'bg-blue-600/20 text-blue-400 font-semibold border border-blue-500/40'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleCopyCode(activeCode.code)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition text-gray-300 hover:text-white"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                onClick={() => downloadBlob(activeCode.code, activeCode.filename)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white transition"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                }}
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {/* Code Body */}
          <div
            className="rounded-xl p-4 font-mono text-xs overflow-x-auto max-h-[380px]"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
              color: '#93c5fd',
              lineHeight: '1.65',
            }}
          >
            <pre>{activeCode.code}</pre>
          </div>
        </div>
      </div>
    </div>
  );
}
