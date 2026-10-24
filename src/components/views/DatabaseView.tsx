'use client';

import React, { useState } from 'react';
import { DatabaseSpec, TableDefinition } from '@/types/blueprint';
import MermaidViewer from '@/components/MermaidViewer';
import {
  Copy,
  Check,
  Download,
  Share2,
  Table as TableIcon,
  ShoppingCart,
  Bell,
  Database,
  Layers,
  ArrowRightLeft,
  Search,
  ExternalLink
} from 'lucide-react';
import { downloadBlob } from '@/lib/exportUtils';

interface DatabaseViewProps {
  data: DatabaseSpec;
}

export default function DatabaseView({ data }: DatabaseViewProps) {
  const [copiedSql, setCopiedSql] = useState<boolean>(false);
  const [showErDiagram, setShowErDiagram] = useState<boolean>(false);
  const [activeTableTab, setActiveTableTab] = useState<'primary' | 'all' | 'ddl'>('primary');

  const handleCopySql = () => {
    navigator.clipboard.writeText(data.rawSqlDDL);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2000);
  };

  const handleExportErDiagram = () => {
    setShowErDiagram(true);
  };

  // Find primary tables (e.g. users and orders)
  const usersTable = data.tables.find(t => t.name.toLowerCase() === 'users') || data.tables[0];
  const ordersTable = data.tables.find(t => t.name.toLowerCase() === 'orders') || data.tables[1] || data.tables[0];
  const otherTables = data.tables.filter(t => t.name !== usersTable?.name && t.name !== ordersTable?.name);

  // Redis keys (default fallback to restaurant keys if empty)
  const redisKeys = (data.redisCacheKeys && data.redisCacheKeys.length > 0) ? data.redisCacheKeys : [
    {
      key: 'active_table_sessions:{table_id}',
      ttl: 'TTL: 2 Hours',
      description: 'Stores real-time basket data for active table sessions',
      type: 'session' as const,
      icon: 'cart'
    },
    {
      key: 'live_order_queue',
      ttl: 'No Expiry',
      description: 'Redis Pub/Sub channel for kitchen display updates',
      type: 'pubsub' as const,
      icon: 'bell'
    }
  ];

  const renderTableSchemaCard = (table: TableDefinition) => {
    if (!table) return null;

    return (
      <div
        key={table.name}
        className="rounded-xl overflow-hidden flex flex-col"
        style={{
          background: 'var(--bg-input)',
          border: '1px solid var(--border-primary)',
        }}
      >
        {/* Table Title Bar */}
        <div
          className="px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase flex items-center justify-between"
          style={{
            borderBottom: '1px solid var(--border-primary)',
            background: 'rgba(255, 255, 255, 0.02)',
            color: 'var(--text-accent)',
          }}
        >
          <span>TABLE: {table.name}</span>
          <span className="text-[10px] text-gray-500 font-sans normal-case">
            {table.columns.length} columns
          </span>
        </div>

        {/* Column Table */}
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr
                style={{
                  borderBottom: '1px solid var(--border-primary)',
                  background: 'rgba(255, 255, 255, 0.01)',
                  color: 'var(--text-secondary)',
                }}
              >
                <th className="py-2 px-3.5 font-semibold text-[11px]">Column</th>
                <th className="py-2 px-3 font-semibold text-[11px]">Type</th>
                <th className="py-2 px-3 font-semibold text-[11px]">Constraints</th>
                <th className="py-2 px-3.5 font-semibold text-[11px]">Description</th>
              </tr>
            </thead>
            <tbody>
              {table.columns.map((col, idx) => {
                const isPK = col.isPrimary || col.name.includes('(PK)') || col.name.toLowerCase() === 'id';
                const isFK = col.isForeign || col.name.includes('(FK)') || col.name.includes('_id');

                let constraintsStr = '';
                if (isPK) constraintsStr = 'PRIMARY KEY';
                else if (isFK) constraintsStr = 'FOREIGN KEY';
                else if (!col.isNullable && col.defaultValue) constraintsStr = `NOT NULL, ${col.defaultValue}`;
                else if (!col.isNullable) constraintsStr = 'NOT NULL';
                else if (col.defaultValue) constraintsStr = col.defaultValue;
                else constraintsStr = 'NULL';

                return (
                  <tr
                    key={col.name + idx}
                    className="transition-colors hover:bg-white/[0.02]"
                    style={{
                      borderBottom: idx === table.columns.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.04)',
                    }}
                  >
                    {/* Column Name */}
                    <td className="py-2.5 px-3.5 font-mono text-[12px] whitespace-nowrap">
                      {isPK ? (
                        <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>
                          {col.name.includes('(PK)') ? col.name : `${col.name} (PK)`}
                        </span>
                      ) : isFK ? (
                        <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>
                          {col.name.includes('(FK)') ? col.name : `${col.name} (FK)`}
                        </span>
                      ) : (
                        <span style={{ color: 'var(--text-primary)' }}>{col.name}</span>
                      )}
                    </td>

                    {/* Data Type */}
                    <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">
                      <span
                        style={{
                          color: col.type.toUpperCase().includes('UUID')
                            ? 'var(--accent-green)'
                            : col.type.toUpperCase().includes('INT')
                            ? 'var(--code-number)'
                            : 'var(--text-accent)',
                        }}
                      >
                        {col.type}
                      </span>
                    </td>

                    {/* Constraints */}
                    <td className="py-2.5 px-3 font-mono text-[11px] whitespace-nowrap">
                      {isPK ? (
                        <span style={{ color: 'var(--text-secondary)' }}>PRIMARY KEY</span>
                      ) : isFK ? (
                        <span style={{ color: 'var(--accent-amber)', fontWeight: 600 }}>FOREIGN KEY</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>{constraintsStr}</span>
                      )}
                    </td>

                    {/* Description */}
                    <td className="py-2.5 px-3.5 text-[11px] text-gray-400">
                      {col.description || (isFK ? `Reference to ${col.references || 'parent table'}` : '—')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Container Card matching Image 1 */}
      <div
        className="rounded-2xl p-6 space-y-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* PostgreSQL Relational Schemas Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                background: 'rgba(59, 130, 246, 0.15)',
                border: '1px solid rgba(59, 130, 246, 0.3)',
                color: '#60a5fa',
              }}
            >
              <Database className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-base font-bold tracking-wide uppercase" style={{ color: 'var(--text-primary)' }}>
                {data.engine.toUpperCase()} RELATIONAL SCHEMAS
              </h2>
              <p className="text-xs text-gray-400">
                Normalized 3NF Data Models with UUID Primary Keys & Relational Constraints
              </p>
            </div>
          </div>

          {/* Navigation view tabs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTableTab('primary')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTableTab === 'primary'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              Primary Tables
            </button>
            <button
              onClick={() => setActiveTableTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activeTableTab === 'all'
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              All Tables ({data.tables.length})
            </button>
            <button
              onClick={() => setShowErDiagram(!showErDiagram)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                showErDiagram
                  ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/40'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              ER Diagram
            </button>
          </div>
        </div>

        {/* Side-by-Side Tables Grid (users and orders) */}
        {activeTableTab === 'primary' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {renderTableSchemaCard(usersTable)}
            {renderTableSchemaCard(ordersTable)}
          </div>
        )}

        {/* All Tables Grid */}
        {activeTableTab === 'all' && (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {data.tables.map(table => renderTableSchemaCard(table))}
          </div>
        )}

        {/* Section: REDIS IN-MEMORY CACHE KEYS */}
        <div className="pt-4 space-y-3" style={{ borderTop: '1px solid var(--border-primary)' }}>
          <div className="flex items-center gap-2.5">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                color: '#f87171',
              }}
            >
              <Database className="w-4 h-4 text-red-400" />
            </div>
            <h3 className="text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--text-primary)' }}>
              REDIS IN-MEMORY CACHE KEYS
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {redisKeys.map((item, idx) => {
              const isCart = item.icon === 'cart' || item.key.includes('session');
              const isBell = item.icon === 'bell' || item.key.includes('queue');

              return (
                <div
                  key={item.key + idx}
                  className="rounded-xl p-4 flex items-center justify-between gap-4 transition hover:border-gray-700"
                  style={{
                    background: 'var(--bg-input)',
                    border: '1px solid var(--border-primary)',
                  }}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        background: isCart ? 'rgba(16, 185, 129, 0.12)' : 'rgba(168, 85, 247, 0.12)',
                        border: isCart ? '1px solid rgba(16, 185, 129, 0.25)' : '1px solid rgba(168, 85, 247, 0.25)',
                      }}
                    >
                      {isCart ? (
                        <ShoppingCart className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Bell className="w-5 h-5 text-purple-400" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-emerald-400 truncate">
                        {item.key}
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5 line-clamp-1">
                        {item.description}
                      </div>
                    </div>
                  </div>

                  <span
                    className="text-[10px] font-mono font-medium px-2.5 py-1 rounded-md shrink-0"
                    style={{
                      background: isCart ? 'rgba(16, 185, 129, 0.1)' : 'rgba(168, 85, 247, 0.1)',
                      border: isCart ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(168, 85, 247, 0.3)',
                      color: isCart ? '#34d399' : '#c084fc',
                    }}
                  >
                    {item.ttl.startsWith('TTL') ? item.ttl : `TTL: ${item.ttl}`}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom Actions Row matching Image 1 */}
        <div
          className="pt-4 flex flex-wrap items-center gap-3"
          style={{ borderTop: '1px solid var(--border-primary)' }}
        >
          <button
            onClick={handleCopySql}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition"
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-primary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'; }}
          >
            {copiedSql ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" />
                <span className="text-emerald-400 font-semibold">SQL DDL Copied!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-gray-400" />
                <span>Copy SQL DDL</span>
              </>
            )}
          </button>

          <button
            onClick={handleExportErDiagram}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition"
            style={{
              background: 'rgba(255, 255, 255, 0.04)',
              border: '1px solid var(--border-primary)',
              color: 'var(--text-primary)',
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)'; }}
          >
            <ArrowRightLeft className="w-4 h-4 text-blue-400" />
            <span>Export ER Diagram</span>
          </button>

          <button
            onClick={() => downloadBlob(data.rawSqlDDL, 'schema.sql', 'application/sql')}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium ml-auto transition"
            style={{
              background: 'rgba(76, 110, 245, 0.1)',
              border: '1px solid rgba(76, 110, 245, 0.3)',
              color: 'var(--text-accent)',
            }}
          >
            <Download className="w-4 h-4" />
            <span>Download .sql</span>
          </button>
        </div>
      </div>

      {/* Interactive Mermaid ER Diagram Accordion */}
      {showErDiagram && (
        <div
          className="rounded-2xl p-6 animate-fadeIn space-y-4"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
          }}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Visual Entity-Relationship Diagram (ERD)</h3>
              <p className="text-xs text-gray-400">Interactive schema topology with 1:N cardinality and foreign key relationships</p>
            </div>
            <button
              onClick={() => setShowErDiagram(false)}
              className="text-xs text-gray-400 hover:text-white"
            >
              Close
            </button>
          </div>
          <MermaidViewer chart={data.diagramMermaid} title="Relational ERD Topology" />
        </div>
      )}
    </div>
  );
}
