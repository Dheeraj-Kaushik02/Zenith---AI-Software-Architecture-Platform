'use client';

import React, { useState } from 'react';
import { ZenithBlueprint } from '@/types/blueprint';
import {
  FileText,
  FileCode,
  Database,
  Layers,
  Package,
  Share2,
  Download,
  Check,
  Sparkles,
  Printer,
  FileSpreadsheet
} from 'lucide-react';
import {
  exportCompleteZipBundle,
  generateMarkdownReport,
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

  const handleDownload = async (id: string, action: () => Promise<void> | void) => {
    setDownloadingCard(id);
    try {
      await action();
      triggerConfetti();
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setDownloadingCard(null), 1500);
    }
  };

  const exportCards = [
    {
      id: 'pdf',
      title: 'PDF Report',
      description: 'Architecture & Analysis',
      buttonLabel: 'Export PDF',
      icon: FileText,
      color: '#ef4444',
      action: () => {
        window.print();
      }
    },
    {
      id: 'docx',
      title: 'Word Document',
      description: 'Detailed Documentation',
      buttonLabel: 'Export DOCX',
      icon: FileText,
      color: '#3b82f6',
      action: () => {
        const docMarkdown = generateMarkdownReport(blueprint);
        downloadBlob(docMarkdown, `${blueprint.requirements.projectTitle.replace(/\s+/g, '_')}_Blueprint.doc`, 'application/msword');
      }
    },
    {
      id: 'sql',
      title: 'SQL File',
      description: 'Database Schema',
      buttonLabel: 'Export SQL',
      icon: Database,
      color: '#10b981',
      action: () => {
        downloadBlob(blueprint.database.rawSqlDDL, 'schema.sql', 'application/sql');
      }
    },
    {
      id: 'swagger',
      title: 'Swagger JSON',
      description: 'API Documentation',
      buttonLabel: 'Export JSON',
      icon: FileCode,
      color: '#f59e0b',
      action: () => {
        const json = exportOpenApiJson(blueprint.requirements.projectTitle, blueprint.api);
        downloadBlob(json, 'swagger-spec.json', 'application/json');
      }
    },
    {
      id: 'zip',
      title: 'Project ZIP',
      description: 'Complete Source Code',
      buttonLabel: 'Download ZIP',
      icon: Package,
      color: '#8b5cf6',
      action: async () => {
        await exportCompleteZipBundle(blueprint);
      }
    },
    {
      id: 'postman',
      title: 'Postman Collection',
      description: 'API Collection',
      buttonLabel: 'Export Collection',
      icon: Layers,
      color: '#ec4899',
      action: () => {
        const json = exportPostmanCollectionJson(blueprint.requirements.projectTitle, blueprint.api);
        downloadBlob(json, 'postman-collection.json', 'application/json');
      }
    }
  ];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Container matching Box 8 */}
      <div
        className="rounded-2xl p-6 space-y-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          <div>
            <h2 className="text-base font-bold tracking-tight uppercase text-white">
              EXPORT & DOWNLOAD
            </h2>
            <p className="text-xs text-gray-400 mt-0.5">
              Generate and download production deliverables for viva defense, documentation, and engineering teams
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono px-2.5 py-1 rounded bg-blue-600/10 text-blue-400 border border-blue-500/20">
              Session 2026–2027 • PIET G-32
            </span>
          </div>
        </div>

        {/* 6 Grid Cards matching Box 8 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {exportCards.map((card) => {
            const Icon = card.icon;
            const isBusy = downloadingCard === card.id;

            return (
              <div
                key={card.id}
                className="rounded-2xl p-5 flex flex-col justify-between transition-all hover:border-gray-700"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="flex items-start gap-3.5 mb-6">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      background: `${card.color}15`,
                      border: `1px solid ${card.color}30`,
                    }}
                  >
                    <Icon className="w-5 h-5" style={{ color: card.color }} />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">
                      {card.title}
                    </h3>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {card.description}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleDownload(card.id, card.action)}
                  disabled={isBusy}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white transition-all flex items-center justify-center gap-2 shadow-sm"
                  style={{
                    background: isBusy
                      ? 'rgba(16, 185, 129, 0.2)'
                      : 'rgba(255, 255, 255, 0.05)',
                    border: isBusy
                      ? '1px solid #10b981'
                      : '1px solid var(--border-primary)',
                    color: isBusy ? '#34d399' : 'white',
                  }}
                  onMouseEnter={(e) => {
                    if (!isBusy) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.09)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isBusy) {
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    }
                  }}
                >
                  {isBusy ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Downloaded!</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>{card.buttonLabel}</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
