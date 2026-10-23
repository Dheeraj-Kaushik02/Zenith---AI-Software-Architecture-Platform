'use client';

import React, { useState } from 'react';
import { ZenithBlueprint } from '@/types/blueprint';
import { 
  Package, 
  Download, 
  FileText, 
  Database, 
  Globe, 
  DollarSign, 
  Shield, 
  Container, 
  Sparkles, 
  Copy, 
  Check, 
  Printer 
} from 'lucide-react';
import { 
  exportCompleteZipBundle, 
  generateMarkdownReport, 
  downloadBlob, 
  generateCostCsv,
  triggerConfetti 
} from '@/lib/exportUtils';

interface ExportViewProps {
  blueprint: ZenithBlueprint;
}

export default function ExportView({ blueprint }: ExportViewProps) {
  const [isPackaging, setIsPackaging] = useState<boolean>(false);
  const [copiedDoc, setCopiedDoc] = useState<boolean>(false);

  const handleDownloadZip = async () => {
    setIsPackaging(true);
    try {
      await exportCompleteZipBundle(blueprint);
    } catch (e) {
      console.error('ZIP export error:', e);
    } finally {
      setIsPackaging(false);
    }
  };

  const handleCopyMarkdown = () => {
    const md = generateMarkdownReport(blueprint);
    navigator.clipboard.writeText(md);
    setCopiedDoc(true);
    triggerConfetti();
    setTimeout(() => setCopiedDoc(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Master Download Card */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden text-center md:text-left">
        <div className="absolute -right-16 -top-16 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 relative z-10">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-3">
              <span className="px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Full 7-Layer Blueprint Packaged
              </span>
              <span className="px-3 py-1 text-xs font-semibold rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                {blueprint.metadata.institution}
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight mb-2">
              Ready for College Evaluation & Developer Handoff
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Export all synthesized specifications, production SQL schemas, interactive diagrams, OpenAPI definitions, and deployment manifests in a single comprehensive ZIP archive.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <button
              onClick={handleDownloadZip}
              disabled={isPackaging}
              className="flex items-center gap-2 px-6 py-3.5 text-sm font-bold rounded-xl text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 transition shadow-lg shadow-indigo-600/30 transform hover:-translate-y-0.5 active:translate-y-0"
            >
              {isPackaging ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <Package className="w-4 h-4" />
              )}
              <span>{isPackaging ? 'Compiling Archive...' : 'Download Full ZIP Bundle'}</span>
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-3.5 text-sm font-semibold rounded-xl text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition"
              title="Print Blueprint"
            >
              <Printer className="w-4 h-4" />
              <span>Print</span>
            </button>
          </div>
        </div>
      </div>

      {/* Individual Artifact Exporters */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
          Individual Architecture Artifacts & Files
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Markdown Report */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Complete Specification Report
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">BLUEPRINT.md</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Full 7-layer unified documentation formatted in GitHub-flavored Markdown.
              </p>
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(generateMarkdownReport(blueprint), 'BLUEPRINT.md')}
                className="flex-1 flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download .md</span>
              </button>
              <button
                onClick={handleCopyMarkdown}
                className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 transition"
                title="Copy Markdown"
              >
                {copiedDoc ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* 2. SQL Schema DDL */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Production SQL Schema DDL
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">schema.sql</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Executable PostgreSQL DDL containing CREATE TABLE, keys, constraints, and indexes.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(blueprint.database.rawSqlDDL, 'schema.sql', 'application/sql')}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 hover:bg-blue-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download schema.sql</span>
              </button>
            </div>
          </div>

          {/* 3. API Specification JSON */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    API Contract Specification
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">api_spec.json</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                RESTful endpoint schemas, path variables, request bodies, and mock status responses.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(JSON.stringify(blueprint.api, null, 2), 'api_spec.json', 'application/json')}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download api_spec.json</span>
              </button>
            </div>
          </div>

          {/* 4. Cloud Cost CSV */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Cloud Cost Breakdown CSV
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">cloud_cost.csv</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Structured spreadsheet containing Low, Medium, and High traffic resource pricing.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(generateCostCsv(blueprint), 'cloud_cost_estimate.csv', 'text/csv')}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download cost.csv</span>
              </button>
            </div>
          </div>

          {/* 5. STRIDE Security Report */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    STRIDE Threat Report
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">stride_report.json</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Full threat vector enumeration, risk levels, and mitigation policies.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(JSON.stringify(blueprint.security, null, 2), 'stride_security_report.json', 'application/json')}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 hover:bg-rose-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download security.json</span>
              </button>
            </div>
          </div>

          {/* 6. DevOps Manifests */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <div className="p-2 rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400">
                  <Container className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                    Kubernetes & Docker Manifests
                  </h4>
                  <span className="text-[11px] font-mono text-slate-400">k8s-manifests.yaml</span>
                </div>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Ready-to-apply Kubernetes deployment manifests and Docker compose definitions.
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => downloadBlob(blueprint.devOps.kubernetesManifest, 'k8s-manifests.yaml', 'application/x-yaml')}
                className="w-full flex items-center justify-center gap-1.5 py-1.5 text-xs font-semibold rounded-lg bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 transition"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download k8s.yaml</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
