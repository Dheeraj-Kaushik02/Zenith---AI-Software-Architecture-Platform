'use client';

import React, { useState } from 'react';
import { DevOpsSpec } from '@/types/blueprint';
import { Container, Terminal, Copy, Check, Download, Activity, RotateCcw, KeyRound } from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

interface DevOpsViewProps {
  data: DevOpsSpec;
}

export default function DevOpsView({ data }: DevOpsViewProps) {
  const [activeTab, setActiveTab] = useState<'docker' | 'compose' | 'k8s' | 'cicd'>('docker');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (content: string, key: string) => {
    navigator.clipboard.writeText(content);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const getActiveCode = () => {
    switch (activeTab) {
      case 'docker': return { title: 'Dockerfile (Multi-Stage Production)', code: data.dockerfile, filename: 'Dockerfile' };
      case 'compose': return { title: 'docker-compose.yml (Local Cluster)', code: data.dockerCompose, filename: 'docker-compose.yml' };
      case 'k8s': return { title: 'Kubernetes Manifests (Deployment & Service)', code: data.kubernetesManifest, filename: 'k8s-manifests.yaml' };
      case 'cicd': return { title: 'GitHub Actions Workflow (.github/workflows/deploy.yml)', code: data.ciCdPipeline, filename: 'github-ci.yml' };
    }
  };

  const currentCode = getActiveCode();

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Container className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              DevOps Infrastructure & Containerization Engine
            </h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Docker • Kubernetes • CI/CD
          </span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {data.summary}
        </p>
      </div>

      {/* Code Manifests Viewer */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        {/* Navigation Tabs */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-800/90 border-b border-slate-700 flex-wrap gap-2">
          <div className="flex gap-2">
            {[
              { id: 'docker', label: 'Dockerfile' },
              { id: 'compose', label: 'docker-compose.yml' },
              { id: 'k8s', label: 'Kubernetes (K8s)' },
              { id: 'cicd', label: 'GitHub CI/CD' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleCopy(currentCode.code, activeTab)}
              className="flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-lg text-slate-200 bg-slate-700 hover:bg-slate-600 transition"
            >
              {copiedKey === activeTab ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedKey === activeTab ? 'Copied' : 'Copy'}</span>
            </button>
            <button
              onClick={() => downloadBlob(currentCode.code, currentCode.filename)}
              className="flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        {/* Code Viewport */}
        <div className="p-6 overflow-x-auto max-h-[450px] font-mono text-xs text-indigo-200 leading-relaxed bg-slate-950/80">
          <pre>{currentCode.code}</pre>
        </div>
      </div>

      {/* Environment Variables & Secrets */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Environment Variables Configuration (.env.example)
            </h3>
          </div>
          <button
            onClick={() => {
              const envContent = data.environmentVariables
                .map(e => `# ${e.description}\n${e.key}=${e.sampleValue}`)
                .join('\n\n');
              downloadBlob(envContent, '.env.example');
            }}
            className="flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-lg text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-slate-800 border border-indigo-200 dark:border-indigo-800"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download .env.example</span>
          </button>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th className="py-2.5 px-3">Variable Key</th>
                <th className="py-2.5 px-3">Required</th>
                <th className="py-2.5 px-3">Scope</th>
                <th className="py-2.5 px-3">Sample Value</th>
                <th className="py-2.5 px-3">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {data.environmentVariables.map((ev, idx) => (
                <tr key={idx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  <td className="py-2 px-3 font-mono font-bold text-slate-900 dark:text-white">{ev.key}</td>
                  <td className="py-2 px-3">{ev.required ? <span className="text-rose-500 font-bold">Yes</span> : 'Optional'}</td>
                  <td className="py-2 px-3">
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] uppercase font-semibold text-slate-500">
                      {ev.environment}
                    </span>
                  </td>
                  <td className="py-2 px-3 font-mono text-slate-500">{ev.sampleValue}</td>
                  <td className="py-2 px-3 text-slate-600 dark:text-slate-400">{ev.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Monitoring & Disaster Recovery */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              Observability & Telemetry Stack
            </h4>
          </div>
          <div className="space-y-3">
            {data.monitoringStack.map((mon, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-700/60 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white mb-1">
                  <span>{mon.tool}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mb-1.5">{mon.purpose}</p>
                <div className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                  Metrics: {mon.metricsTracked.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <RotateCcw className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h4 className="text-base font-semibold text-slate-900 dark:text-white">
              Disaster Recovery & Rollback Procedure
            </h4>
          </div>
          <div className="space-y-3 text-xs">
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
              <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">Snapshot Frequency:</span>
              <p className="text-slate-600 dark:text-slate-400">{data.backupAndRollbackStrategy.backupFrequency}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">RPO:</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{data.backupAndRollbackStrategy.rpo}</span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-0.5">RTO:</span>
                <span className="font-mono text-indigo-600 dark:text-indigo-400 font-bold">{data.backupAndRollbackStrategy.rto}</span>
              </div>
            </div>
            <div className="p-3 bg-slate-950 text-indigo-200 rounded-lg font-mono">
              <span className="text-slate-400 block text-[11px] font-sans mb-1">Rollback CLI Command:</span>
              {data.backupAndRollbackStrategy.rollbackProcedure}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
