'use client';

import React, { useState } from 'react';
import { DatabaseSpec } from '@/types/blueprint';
import MermaidViewer from '@/components/MermaidViewer';
import { Database, Key, Table2, Copy, Check, Download, FileCode, Search } from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

interface DatabaseViewProps {
  data: DatabaseSpec;
}

export default function DatabaseView({ data }: DatabaseViewProps) {
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [selectedTable, setSelectedTable] = useState<string>(data.tables[0]?.name || '');
  const [searchTable, setSearchTable] = useState<string>('');

  const handleCopySql = () => {
    navigator.clipboard.writeText(data.rawSqlDDL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleDownloadSql = () => {
    downloadBlob(data.rawSqlDDL, 'schema.sql', 'application/sql');
  };

  const filteredTables = data.tables.filter(t => 
    t.name.toLowerCase().includes(searchTable.toLowerCase()) ||
    t.description.toLowerCase().includes(searchTable.toLowerCase())
  );

  const activeTableData = data.tables.find(t => t.name === selectedTable) || data.tables[0];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4 pb-4 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Database className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Relational Database Design & ERD
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Normalized schema, constraints, relational keys, and production DDL
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">Engine:</span>
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {data.engine}
            </span>
            <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              {data.normalizationLevel}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          {data.summary}
        </p>

        {/* Visual Mermaid ERD */}
        <MermaidViewer chart={data.diagramMermaid} title="Entity-Relationship Diagram (ERD)" />
      </div>

      {/* Interactive Table Explorer */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Table2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Data Dictionary & Schema Catalog
            </h3>
          </div>
          <div className="relative w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search tables..."
              value={searchTable}
              onChange={(e) => setSearchTable(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Table List Sidebar */}
          <div className="space-y-1.5 max-h-[450px] overflow-y-auto pr-1">
            {filteredTables.map((t) => (
              <button
                key={t.name}
                onClick={() => setSelectedTable(t.name)}
                className={`w-full text-left p-3 rounded-xl border text-xs transition flex flex-col gap-1 ${
                  selectedTable === t.name
                    ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-900 dark:text-indigo-200'
                    : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between font-mono font-bold">
                  <span>{t.name}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border text-slate-500 font-sans">
                    {t.columns.length} cols
                  </span>
                </div>
                <span className="text-[11px] text-slate-500 line-clamp-1">
                  {t.description}
                </span>
              </button>
            ))}
          </div>

          {/* Active Table Details */}
          {activeTableData && (
            <div className="lg:col-span-3 space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 flex items-start justify-between">
                <div>
                  <h4 className="text-base font-bold font-mono text-slate-900 dark:text-white">
                    {activeTableData.name}
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {activeTableData.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  {activeTableData.relationships?.map((rel, rIdx) => (
                    <span key={rIdx} className="text-[10px] font-mono px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300">
                      {rel.type} ➔ {rel.targetTable}
                    </span>
                  ))}
                </div>
              </div>

              {/* Columns Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold border-b border-slate-200 dark:border-slate-700">
                    <tr>
                      <th className="py-2.5 px-3">Column</th>
                      <th className="py-2.5 px-3">Type</th>
                      <th className="py-2.5 px-3">Attributes</th>
                      <th className="py-2.5 px-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-sans">
                    {activeTableData.columns.map((col, cIdx) => (
                      <tr key={cIdx} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                        <td className="py-2 px-3 font-mono font-medium text-slate-900 dark:text-white flex items-center gap-1.5">
                          {col.isPrimary && (
                            <span title="Primary Key">
                              <Key className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            </span>
                          )}
                          {col.isForeign && <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" title="Foreign Key" />}
                          <span>{col.name}</span>
                        </td>
                        <td className="py-2 px-3 font-mono text-indigo-600 dark:text-indigo-400">
                          {col.type}
                        </td>
                        <td className="py-2 px-3 space-x-1">
                          {col.isPrimary && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              PK
                            </span>
                          )}
                          {col.isForeign && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                              FK {col.references ? `➔ ${col.references}` : ''}
                            </span>
                          )}
                          {!col.isNullable && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                              NOT NULL
                            </span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-slate-500 dark:text-slate-400">
                          {col.description}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Indexes */}
              {activeTableData.indexes && activeTableData.indexes.length > 0 && (
                <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-200 dark:border-slate-800 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Configured Indexes:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeTableData.indexes.map((idx, iIdx) => (
                      <span key={iIdx} className="font-mono text-[11px] px-2 py-1 rounded bg-white dark:bg-slate-900 border text-slate-600 dark:text-slate-300">
                        {idx.name} ({idx.columns.join(', ')}) [{idx.type}]
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Production SQL Schema DDL Viewer */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-lg">
        <div className="flex items-center justify-between px-6 py-4 bg-slate-800/90 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">
              Production SQL DDL Statements (PostgreSQL / MySQL)
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopySql}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-200 bg-slate-700 hover:bg-slate-600 transition"
            >
              {copiedSql ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedSql ? 'Copied' : 'Copy SQL'}</span>
            </button>
            <button
              onClick={handleDownloadSql}
              className="flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 transition"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download .sql</span>
            </button>
          </div>
        </div>
        <div className="p-6 overflow-x-auto max-h-[420px] font-mono text-xs text-indigo-200 leading-relaxed bg-slate-950/80">
          <pre>{data.rawSqlDDL}</pre>
        </div>
      </div>
    </div>
  );
}
