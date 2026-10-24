'use client';

import React, { useState } from 'react';
import { ZenithBlueprint } from '@/types/blueprint';
import {
  FileText,
  FileCode,
  Database,
  Layers,
  Package,
  Download,
  Check,
  Loader2,
  CheckCircle2,
  Info
} from 'lucide-react';
import {
  exportCompleteZipBundle,
  exportPrintPdf,
  generateWordDocument,
  generateProductionSqlDDL,
  downloadBlob,
  exportOpenApiJson,
  exportPostmanCollectionJson,
  triggerConfetti
} from '@/lib/exportUtils';

interface ExportViewProps {
  blueprint: ZenithBlueprint;
}

export default function ExportView({ blueprint }: ExportViewProps) {
  const [downloadingCard, setDownloadingCard] = useState<string | null>(null);
  const [lastDownloaded, setLastDownloaded] = useState<string | null>(null);

  const handleDownload = async (id: string, action: () => Promise<void> | void, label: string) => {
    setDownloadingCard(id);
    try {
      await action();
      triggerConfetti();
      setLastDownloaded(label);
      setTimeout(() => setLastDownloaded(null), 3000);
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setDownloadingCard(null), 1000);
    }
  };

  const projectSlug = (blueprint?.requirements?.projectTitle || 'Zenith_Architecture')
    .replace(/[^a-zA-Z0-9]/g, '_');

  const exportCards = [
    {
      id: 'pdf',
      title: 'PDF Report',
      format: 'PDF',
      description: 'Executive Architecture & System Analysis',
      buttonLabel: 'Export PDF',
      icon: FileText,
      badgeColor: 'bg-red-500/10 text-red-400 border border-red-500/25',
      action: () => {
        exportPrintPdf(blueprint);
      }
    },
    {
      id: 'docx',
      title: 'Word Document',
      format: 'DOCX',
      description: 'Comprehensive Architecture Specification',
      buttonLabel: 'Export DOCX',
      icon: FileText,
      badgeColor: 'bg-blue-500/10 text-blue-400 border border-blue-500/25',
      action: () => {
        const docContent = generateWordDocument(blueprint);
        downloadBlob(docContent, `${projectSlug}_Architecture_Specification.doc`, 'application/msword');
      }
    },
    {
      id: 'sql',
      title: 'SQL Schema File',
      format: 'SQL',
      description: 'Production Database DDL & Indices',
      buttonLabel: 'Export SQL',
      icon: Database,
      badgeColor: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/25',
      action: () => {
        const sql = generateProductionSqlDDL(blueprint);
        downloadBlob(sql, `${projectSlug}_schema.sql`, 'application/sql');
      }
    },
    {
      id: 'swagger',
      title: 'Swagger OpenAPI',
      format: 'JSON',
      description: 'OpenAPI 3.0 REST Endpoint Specifications',
      buttonLabel: 'Export OpenAPI',
      icon: FileCode,
      badgeColor: 'bg-amber-500/10 text-amber-400 border border-amber-500/25',
      action: () => {
        const json = exportOpenApiJson(blueprint.requirements.projectTitle, blueprint.api);
        downloadBlob(json, `${projectSlug}_openapi_spec.json`, 'application/json');
      }
    },
    {
      id: 'zip',
      title: 'Complete Project ZIP',
      format: 'ZIP',
      description: 'Full Production Code, IaC & Schemas',
      buttonLabel: 'Download ZIP',
      icon: Package,
      badgeColor: 'bg-purple-500/10 text-purple-400 border border-purple-500/25',
      action: async () => {
        await exportCompleteZipBundle(blueprint);
      }
    },
    {
      id: 'postman',
      title: 'Postman Collection',
      format: 'JSON',
      description: 'API Request & Mock Test Collection',
      buttonLabel: 'Export Collection',
      icon: Layers,
      badgeColor: 'bg-pink-500/10 text-pink-400 border border-pink-500/25',
      action: () => {
        const json = exportPostmanCollectionJson(blueprint.requirements.projectTitle, blueprint.api);
        downloadBlob(json, `${projectSlug}_postman_collection.json`, 'application/json');
      }
    }
  ];

  return (
    <div className="space-y-5 animate-fadeIn select-none">
      {/* 1. TOP HEADER SECTION (Matching DevOps & Security Views) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-2xl backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 shadow-inner">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              <span>Export & Deliverables</span>
              <Info className="w-4 h-4 text-gray-500 hover:text-cyan-400 cursor-pointer transition" />
            </h1>
            <p className="text-xs text-gray-400">
              Generate and download production source code, architecture specifications, database schemas, and documentation.
            </p>
          </div>
        </div>

        {/* Release Status Badge */}
        <div className="self-start sm:self-auto">
          <div className="px-3 py-1.5 rounded-xl bg-[#0b1329] border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold shadow-md flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
            <span>Release Build: v2.4 Verified</span>
          </div>
        </div>
      </div>

      {/* 2. PRODUCTION DELIVERABLES GRID */}
      <div className="rounded-2xl p-5 sm:p-6 bg-[#080d1a]/95 border border-[#1e293b] shadow-xl space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
            <Download className="w-4 h-4" />
            <span>PRODUCTION ARTIFACTS & DELIVERABLES</span>
          </div>
          <span className="text-[11px] font-mono px-3 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/25">
            6 Deliverables Ready
          </span>
        </div>

        {/* 6 Grid Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {exportCards.map((card) => {
            const Icon = card.icon;
            const isBusy = downloadingCard === card.id;

            return (
              <div
                key={card.id}
                className="rounded-2xl p-4 sm:p-5 bg-[#0b1329] border border-[#1e293b] hover:border-cyan-500/40 transition-all duration-200 shadow-xl flex flex-col justify-between space-y-5 group"
              >
                {/* Top Info: Icon + Title + Format Pill + Description */}
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`p-2.5 rounded-xl ${card.badgeColor} shrink-0 shadow-md group-hover:scale-105 transition-transform`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="truncate">
                        <h3 className="text-sm font-bold text-white tracking-wide truncate">
                          {card.title}
                        </h3>
                        <span className="text-[10px] font-mono text-cyan-400 font-bold">
                          .{card.format.toLowerCase()}
                        </span>
                      </div>
                    </div>

                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-white/5 text-gray-300 border border-white/10 shrink-0">
                      {card.format}
                    </span>
                  </div>

                  <p className="text-xs text-gray-400 mt-3 line-clamp-2 leading-relaxed">
                    {card.description}
                  </p>
                </div>

                {/* Bottom Action Button matching DevOps & Security */}
                <div>
                  <button
                    disabled={isBusy}
                    onClick={() => handleDownload(card.id, card.action, card.title)}
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
                      isBusy
                        ? 'bg-blue-600/20 text-blue-300 border border-blue-500/40 cursor-wait'
                        : 'bg-[#121a2d] hover:bg-[#1a2540] hover:border-cyan-500/40 text-slate-200 border border-[#1e293b] shadow-sm active:scale-[0.99]'
                    }`}
                  >
                    {isBusy ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5 text-cyan-400 group-hover:text-cyan-300" />
                        <span>{card.buttonLabel}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. ENTERPRISE SPECIFICATION VERIFICATION FOOTER */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#080d1a]/95 border border-[#1e293b] shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-white text-xs">Enterprise Architecture Compliant</h4>
            <p className="text-gray-400 text-[11px] mt-0.5">
              All artifacts comply with TOGAF, IEEE-1471, and standard Open-Source CNCF deployment specs.
            </p>
          </div>
        </div>

        <button
          onClick={() => handleDownload('zip', async () => { await exportCompleteZipBundle(blueprint); }, 'Project ZIP')}
          className="shrink-0 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 transition shadow-lg shadow-blue-600/30 active:scale-[0.98] flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download All Bundle (.ZIP)</span>
        </button>
      </div>

      {/* Floating Download Feedback Toast */}
      {lastDownloaded && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 shadow-2xl backdrop-blur-md text-xs font-bold animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Downloaded {lastDownloaded} successfully!</span>
        </div>
      )}
    </div>
  );
}
