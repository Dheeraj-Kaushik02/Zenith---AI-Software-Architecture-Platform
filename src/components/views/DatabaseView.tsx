'use client';

import React, { useState, useMemo } from 'react';
import { DatabaseSpec, ZenithBlueprint } from '@/types/blueprint';
import MermaidViewer from '@/components/MermaidViewer';
import {
  Copy,
  Check,
  Download,
  Table as TableIcon,
  Database,
  Layers,
  Code2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  FileCode,
  Zap,
  CheckCircle2,
  Server
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';
import {
  DatabaseEngine,
  DatabaseTable,
  DomainDatabaseSchema,
  DatabaseField,
  resolveDomainDatabaseSchema,
  convertToMongoFields,
  convertToMySqlFields,
  generateMongoScript
} from '@/utils/databaseDomainCatalog';

export interface DatabaseViewProps {
  data: DatabaseSpec;
  prompt?: string;
  projectName?: string;
  blueprint?: ZenithBlueprint;
  selectedEngine?: DatabaseEngine;
  onSelectEngine?: (engine: DatabaseEngine) => void;
}

export default function DatabaseView({
  data,
  prompt = '',
  projectName = '',
  blueprint,
  selectedEngine: selectedEngineProp,
  onSelectEngine
}: DatabaseViewProps) {
  // Engine selection
  const [internalEngine, setInternalEngine] = useState<DatabaseEngine>(selectedEngineProp || 'postgresql');
  const selectedEngine = selectedEngineProp || internalEngine;

  const handleEngineSelect = (engine: DatabaseEngine) => {
    setInternalEngine(engine);
    if (onSelectEngine) onSelectEngine(engine);
  };

  const [activeTab, setActiveTab] = useState<'tables' | 'erd' | 'scripts'>('tables');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Resolve active domain schema matching the prompt / project title (Prioritizing LIVE data from Gemini)
  const activePrompt = prompt || blueprint?.metadata?.ideaPrompt || projectName || '';
  const domainSchema = useMemo(() => {
    if (data?.tables && Array.isArray(data.tables) && data.tables.length > 0) {
      const mappedTables: DatabaseTable[] = data.tables.map(t => ({
        name: t.name,
        description: t.description || 'Database entity table',
        fieldsCount: t.columns?.length || 0,
        fields: (t.columns || []).map(col => ({
          name: col.name,
          datatype: col.type,
          constraint: col.isPrimary ? 'PK' : col.isForeign ? 'FK' : col.isNullable ? 'NULL' : 'NOT NULL',
          description: col.description || ''
        }))
      }));

      const rawEr = data.diagramMermaid || `erDiagram\n` + data.tables.slice(0, 6).map(t => `    ${t.name.toUpperCase()} {\n        string id PK\n    }`).join('\n');

      const schemaObj: DomainDatabaseSchema = {
        domainKey: 'live-gemini-db',
        domainTitle: projectName || blueprint?.requirements?.projectTitle || 'Database Schema',
        tables: mappedTables,
        erDiagram: rawEr,
        sqlDdl: data.rawSqlDDL || mappedTables.map(t => `CREATE TABLE ${t.name} (\n` + t.fields.map((f: DatabaseField) => `    ${f.name} ${f.datatype}`).join(',\n') + `\n);`).join('\n\n'),
        mongoScript: '',
        redisStructures: data.redisCacheKeys?.map(k => ({
          key: k.key,
          type: (k.type?.toUpperCase() || 'HASH') as any,
          ttl: k.ttl || '3600s',
          description: k.description,
          sample: JSON.stringify({ key: k.key, active: true })
        })) || [
          {
            key: 'session:user:{userId}',
            type: 'HASH' as const,
            ttl: '86400s',
            description: 'Fast User Session Cache',
            sample: '{ "userId": "usr_928", "roles": ["user"] }'
          }
        ]
      };
      schemaObj.mongoScript = generateMongoScript(schemaObj);
      return schemaObj;
    }

    return resolveDomainDatabaseSchema(activePrompt, projectName);
  }, [data, activePrompt, projectName, blueprint]);

  // Engines specification: 2 to 3 words why we choose each DB according to needs
  const engines = [
    {
      id: 'postgresql' as DatabaseEngine,
      name: 'PostgreSQL',
      tag: 'SQL',
      badgeColor: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
      reason: 'Complex ACID Transactions',
      icon: Database
    },
    {
      id: 'mysql' as DatabaseEngine,
      name: 'MySQL',
      tag: 'SQL',
      badgeColor: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
      reason: 'High-Read Throughput',
      icon: Database
    },
    {
      id: 'supabase' as DatabaseEngine,
      name: 'Supabase',
      tag: 'BaaS',
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      reason: 'Realtime & Auth',
      icon: Server
    },
    {
      id: 'mongodb' as DatabaseEngine,
      name: 'MongoDB',
      tag: 'NoSQL',
      badgeColor: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
      reason: 'Flexible Document Store',
      icon: Database
    },
    {
      id: 'redis' as DatabaseEngine,
      name: 'Redis',
      tag: 'Cache',
      badgeColor: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
      reason: 'Sub-Millisecond Caching',
      icon: Zap
    }
  ];

  // Active engine label
  const activeEngineObj = engines.find(e => e.id === selectedEngine) || engines[3];

  // Current active tables adapted to the selected engine
  const activeTables = useMemo(() => {
    return domainSchema.tables.map(table => {
      if (selectedEngine === 'mongodb') {
        const mongoFields = convertToMongoFields(table.fields);
        return {
          ...table,
          fields: mongoFields
        };
      }
      if (selectedEngine === 'mysql') {
        const mysqlFields = convertToMySqlFields(table.fields);
        return {
          ...table,
          fields: mysqlFields
        };
      }
      return table;
    });
  }, [domainSchema, selectedEngine]);

  // Current DDL / Script
  const activeScript = useMemo(() => {
    if (selectedEngine === 'mongodb') {
      return generateMongoScript(domainSchema);
    }
    if (selectedEngine === 'redis') {
      if (domainSchema.redisStructures) {
        return `# REDIS DATA STRUCTURES & TTL SPECIFICATION\n# Domain: ${domainSchema.domainTitle}\n\n` +
          domainSchema.redisStructures.map(s => 
            `# ${s.type}: ${s.description}\n# Expiry: ${s.ttl}\n${s.sample}\n`
          ).join('\n');
      }
      return `# Redis Cluster Schema\nSET session:{user_id} active EX 3600\n`;
    }
    if (selectedEngine === 'mysql') {
      return domainSchema.sqlDdl.replace(/UUID/g, 'VARCHAR(36)').replace(/gen_random_uuid\(\)/g, 'UUID()');
    }
    return domainSchema.sqlDdl;
  }, [domainSchema, selectedEngine]);

  // Handle Copy Code
  const handleCopy = (content: string) => {
    navigator.clipboard.writeText(content);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Handle Export File
  const handleExport = () => {
    let filename = `${(projectName || 'database').toLowerCase().replace(/\s+/g, '_')}`;
    let ext = '.sql';
    let mime = 'application/sql';

    if (selectedEngine === 'mongodb') {
      ext = '_schema.js';
      mime = 'application/javascript';
    } else if (selectedEngine === 'redis') {
      ext = '_cache.redis';
      mime = 'text/plain';
    }

    downloadBlob(activeScript, `${filename}${ext}`, mime);
  };

  const handleDownloadMmd = () => {
    const filename = `${(projectName || 'erd').toLowerCase().replace(/\s+/g, '_')}_erd.mmd`;
    downloadBlob(domainSchema.erDiagram, filename, 'text/plain');
  };

  // Section Banner Title
  const getBannerTitle = () => {
    switch (selectedEngine) {
      case 'mongodb':
        return 'MONGODB JSON DOCUMENT COLLECTIONS & MONGOOSE SCHEMAS';
      case 'mysql':
        return 'MYSQL RELATIONAL DDL TABLES';
      case 'supabase':
        return 'SUPABASE POSTGRESQL RLS SCHEMAS';
      case 'redis':
        return 'REDIS IN-MEMORY KEY-VALUE & CACHE DATA STRUCTURES';
      default:
        return 'POSTGRESQL RELATIONAL DDL TABLES';
    }
  };

  const getExportBtnLabel = () => {
    switch (selectedEngine) {
      case 'mongodb':
        return 'Export Schema (.js)';
      case 'redis':
        return 'Export Config (.redis)';
      default:
        return 'Export DDL (.sql)';
    }
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* 1. TOP SECTION: Database Engine & Architecture Selection (Matching Photo 1) */}
      <div
        className="rounded-2xl p-4 sm:p-5 transition-all"
        style={{
          background: 'rgba(13, 18, 32, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        {/* Header Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/5">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Database className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Database Engine & Architecture Selection
              </h2>
              <p className="text-[11px] text-gray-400">
                Select database tier to dynamically re-generate DDL schemas, ER mappings, and performance indexes
              </p>
            </div>
          </div>

          {/* Active Engine Badge */}
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-black/40 border border-cyan-500/30">
            <span className="text-[11px] text-gray-400 font-medium">Active Engine:</span>
            <span className="text-xs font-mono font-bold text-cyan-400">
              {activeEngineObj.name}
            </span>
          </div>
        </div>

        {/* 5 Compact Engine Selector Cards (Small & Efficient) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {engines.map((eng) => {
            const isSelected = selectedEngine === eng.id;
            const Icon = eng.icon;

            return (
              <button
                key={eng.id}
                onClick={() => handleEngineSelect(eng.id)}
                className={`text-left rounded-xl p-3 flex flex-col justify-between transition-all duration-200 relative group cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-950/40 border-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.22)] ring-1 ring-cyan-400/50'
                    : 'bg-white/[0.02] border-white/5 hover:border-white/20 hover:bg-white/[0.04]'
                }`}
                style={{
                  borderWidth: '1px',
                  borderStyle: 'solid'
                }}
              >
                {/* Top Row: Icon + Name + Category Tag */}
                <div className="flex items-center justify-between gap-1.5 mb-2">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <div className={`w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                      isSelected ? 'bg-cyan-500/20 text-cyan-400' : 'bg-white/5 text-gray-400 group-hover:text-white'
                    }`}>
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span className={`text-xs font-bold truncate ${isSelected ? 'text-white' : 'text-gray-200'}`}>
                      {eng.name}
                    </span>
                  </div>
                  <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-mono font-bold uppercase tracking-wider shrink-0 ${eng.badgeColor}`}>
                    {eng.tag}
                  </span>
                </div>

                {/* Bottom Row: 2 to 3 Words Reason */}
                <div className="pt-2 border-t border-white/5 flex items-center justify-between">
                  <span className={`text-[11px] leading-tight font-medium ${
                    isSelected ? 'text-cyan-300 font-semibold' : 'text-gray-300 group-hover:text-gray-200'
                  }`}>
                    {eng.reason}
                  </span>
                  {isSelected && (
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse ml-1 shrink-0" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. SUB-NAVIGATION TABS (Schema Tables, ER Diagram, SQL/DDL Scripts) */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-black/40 border border-white/5">
          <button
            onClick={() => setActiveTab('tables')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === 'tables'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-semibold shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Schema Tables</span>
          </button>

          <button
            onClick={() => setActiveTab('erd')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === 'erd'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-semibold shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>ER Diagram</span>
          </button>

          <button
            onClick={() => setActiveTab('scripts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              activeTab === 'scripts'
                ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-semibold shadow-sm'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>&lt;/&gt; SQL/DDL Scripts</span>
          </button>
        </div>

        {/* Right Counter Badge */}
        <div className="text-[11px] font-mono text-gray-400 px-2.5 py-1 rounded-lg bg-black/40 border border-white/5">
          <span>Total {selectedEngine === 'mongodb' ? 'Collections' : 'Tables'}: </span>
          <span className="font-bold text-cyan-400">{activeTables.length}</span>
        </div>
      </div>

      {/* 3. SECTION TITLE BANNER (Matching Photo 1 & 2) */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 px-4 rounded-xl bg-black/30 border border-white/5">
        <div className="flex items-center gap-2">
          <Database className="w-4 h-4 text-cyan-400" />
          <span className="text-xs font-bold uppercase tracking-wider text-white font-mono">
            {getBannerTitle()}
          </span>
        </div>

        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold text-white shadow-sm transition"
          style={{
            background: 'linear-gradient(135deg, #059669, #0d9488)',
          }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{getExportBtnLabel()}</span>
        </button>
      </div>

      {/* 4. TAB CONTENT 1: SCHEMA TABLES (2-Column Grid matching Photo 2 & 3) */}
      {activeTab === 'tables' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {activeTables.map((table) => (
            <div
              key={table.name}
              className="rounded-xl overflow-hidden transition-all flex flex-col justify-between"
              style={{
                background: 'rgba(13, 18, 32, 0.85)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
              }}
            >
              {/* Table Card Header (Photo 2 & 3) */}
              <div className="flex items-center justify-between p-3.5 pb-2.5 border-b border-white/5 bg-white/[0.01]">
                <div className="flex items-center gap-2 min-w-0">
                  <TableIcon className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                  <span className="font-mono text-xs font-bold text-white tracking-wide truncate">
                    {table.name}
                  </span>
                </div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-full border border-cyan-500/20 shrink-0">
                  {table.fields.length} Fields
                </span>
              </div>

              {/* Table Body: Column Header + Data Rows (Photo 2 & 3) */}
              <div className="p-3.5 pt-2 flex-1">
                {/* Column Headers */}
                <div className="grid grid-cols-12 text-[9.5px] font-mono text-gray-500 uppercase tracking-wider pb-2 border-b border-white/5 font-semibold">
                  <div className="col-span-5">COLUMN / FIELD</div>
                  <div className="col-span-4">DATATYPE</div>
                  <div className="col-span-3 text-right">KEY / CONSTRAINT</div>
                </div>

                {/* Field Rows */}
                <div className="divide-y divide-white/[0.03]">
                  {table.fields.map((field: any, fIdx: number) => {
                    const isPk = field.constraint === 'PK' || field.constraint.includes('_id') || field.name.includes('(PK)');
                    const isFk = field.constraint === 'FK' || field.name.includes('(FK)');

                    return (
                      <div
                        key={fIdx}
                        className="grid grid-cols-12 py-2 text-[11px] items-center hover:bg-white/[0.02] rounded px-1 transition"
                      >
                        {/* Column Name */}
                        <div className="col-span-5 font-mono text-gray-200 truncate pr-2 flex items-center gap-1.5">
                          <span className={isPk ? 'text-cyan-400 font-semibold' : isFk ? 'text-amber-400' : 'text-gray-200'}>
                            {field.name}
                          </span>
                        </div>

                        {/* Datatype */}
                        <div className="col-span-4 font-mono text-cyan-400/90 text-[10.5px] truncate">
                          {field.datatype}
                        </div>

                        {/* Constraint */}
                        <div className="col-span-3 text-right font-mono text-[10px] truncate">
                          {isPk ? (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold text-cyan-300 bg-cyan-500/20 border border-cyan-500/40">
                              PK
                            </span>
                          ) : isFk ? (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold text-amber-300 bg-amber-500/20 border border-amber-500/40">
                              FK
                            </span>
                          ) : (
                            <span className="text-gray-400">
                              {field.constraint}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. TAB CONTENT 2: ER DIAGRAM CANVAS (Matching Photo 4) */}
      {activeTab === 'erd' && (
        <div
          className={`rounded-2xl transition-all overflow-hidden ${
            isFullscreen ? 'fixed inset-4 z-50 p-6 flex flex-col justify-between' : 'p-3.5 sm:p-4'
          }`}
          style={{
            background: 'rgba(13, 18, 32, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.45)',
          }}
        >
          {/* Header Bar matching Photo 4 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                ENTITY-RELATIONSHIP (ER) DIAGRAM CANVAS
              </span>
            </div>

            <span className="text-[11px] font-mono text-cyan-400/80">
              Foreign Key Relationship Mappings
            </span>
          </div>

          {/* Action Toolbar matching Photo 4 */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-2 px-3 rounded-lg bg-black/40 border border-white/5 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-white font-mono">
                ER DIAGRAM
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Rendered
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Copy Code */}
              <button
                onClick={() => handleCopy(domainSchema.erDiagram)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-medium text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
              >
                {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-400" />}
                <span>{copiedCode ? 'Copied' : 'Copy Code'}</span>
              </button>

              {/* Download PNG Button */}
              <button
                onClick={() => handleCopy(domainSchema.erDiagram)}
                className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[10px] font-bold text-white shadow-sm transition"
                style={{
                  background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
                }}
              >
                <Download className="w-3 h-3" />
                <span>Download PNG</span>
              </button>

              {/* .mmd raw download */}
              <button
                onClick={handleDownloadMmd}
                className="px-1.5 py-1 rounded-md text-[10px] font-mono text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
                title="Download .mmd Mermaid File"
              >
                .mmd
              </button>

              {/* .svg download */}
              <button
                onClick={() => handleCopy(domainSchema.erDiagram)}
                className="px-1.5 py-1 rounded-md text-[10px] font-mono text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 hover:border-cyan-500/30 transition"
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

          {/* Mermaid ER Diagram View Canvas */}
          <div
            className={`rounded-lg transition-all duration-200 ${
              zoomLevel > 1.05 ? 'overflow-auto' : 'overflow-hidden'
            } flex items-center justify-center ${
              isFullscreen ? 'flex-1' : 'min-h-[400px] lg:min-h-[460px]'
            }`}
            style={{
              transform: `scale(${zoomLevel})`,
              transformOrigin: 'center center',
            }}
          >
            <MermaidViewer
              chart={domainSchema.erDiagram}
              title={`${domainSchema.domainTitle} ERD`}
              hideToolbar={true}
              minHeight="min-h-[400px] lg:min-h-[460px]"
            />
          </div>
        </div>
      )}

      {/* 6. TAB CONTENT 3: SQL/DDL SCRIPTS */}
      {activeTab === 'scripts' && (
        <div
          className="rounded-2xl p-4 sm:p-5 transition-all space-y-3"
          style={{
            background: 'rgba(13, 18, 32, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div className="flex items-center justify-between pb-2.5 border-b border-white/5">
            <div className="flex items-center gap-2">
              <FileCode className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-white font-mono">
                {selectedEngine.toUpperCase()} GENERATED SCHEMA DEFINITIONS
              </span>
            </div>

            <button
              onClick={() => handleCopy(activeScript)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 transition"
            >
              {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-gray-400" />}
              <span>{copiedCode ? 'Copied Script!' : 'Copy Script'}</span>
            </button>
          </div>

          <pre className="p-4 rounded-xl bg-black/50 border border-white/5 overflow-x-auto text-xs font-mono text-cyan-300/90 leading-relaxed max-h-[500px]">
            {activeScript}
          </pre>
        </div>
      )}
    </div>
  );
}
