'use client';

import React, { useState } from 'react';
import { ApiSpec, ApiEndpoint } from '@/types/blueprint';
import {
  Shield,
  UtensilsCrossed,
  Calendar,
  Code2,
  FileCode,
  Download,
  ChevronRight,
  Search,
  ExternalLink,
  Copy,
  Check,
  Lock,
  Radio
} from 'lucide-react';
import { exportOpenApiJson, downloadBlob } from '@/lib/exportUtils';

interface ApiEndpointsViewProps {
  data: ApiSpec;
  blueprintTitle?: string;
  onOpenPlayground?: (endpointId: string) => void;
}

export default function ApiEndpointsView({ data, blueprintTitle, onOpenPlayground }: ApiEndpointsViewProps) {
  const [copiedSwagger, setCopiedSwagger] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const handleExportSwagger = () => {
    const swaggerJson = exportOpenApiJson(blueprintTitle || 'Restaurant App API', data);
    downloadBlob(swaggerJson, 'openapi-spec.json', 'application/json');
    setCopiedSwagger(true);
    setTimeout(() => setCopiedSwagger(false), 2000);
  };

  // Group endpoints by category / tag
  const categories: { name: string; subtitle: string; icon: React.ElementType; color: string; endpoints: ApiEndpoint[] }[] = [
    {
      name: 'AUTHENTICATION & USERS',
      subtitle: 'APIs to manage user authentication and profiles.',
      icon: Shield,
      color: '#a855f7', // purple
      endpoints: data.endpoints.filter(e =>
        e.tag.toUpperCase().includes('AUTH') ||
        e.path.includes('/auth') ||
        e.path.includes('/user')
      )
    },
    {
      name: 'LIVE ORDERING & MENU',
      subtitle: 'APIs to handle menu, orders and real-time kitchen updates.',
      icon: UtensilsCrossed,
      color: '#f97316', // orange
      endpoints: data.endpoints.filter(e =>
        e.tag.toUpperCase().includes('ORDER') ||
        e.tag.toUpperCase().includes('MENU') ||
        e.path.includes('/orders') ||
        e.path.includes('/menu') ||
        e.path.includes('/kitchen') ||
        e.path.includes('/cart')
      )
    },
    {
      name: 'TABLE RESERVATIONS',
      subtitle: 'APIs to handle table booking and availability.',
      icon: Calendar,
      color: '#3b82f6', // blue
      endpoints: data.endpoints.filter(e =>
        e.tag.toUpperCase().includes('TABLE') ||
        e.tag.toUpperCase().includes('RESERVATION') ||
        e.path.includes('/tables') ||
        e.path.includes('/booking')
      )
    }
  ];

  // Also include any uncategorized endpoints in an extra group if applicable
  const categorizedIds = new Set(categories.flatMap(c => c.endpoints.map(e => e.id)));
  const remainingEndpoints = data.endpoints.filter(e => !categorizedIds.has(e.id));
  if (remainingEndpoints.length > 0) {
    categories.push({
      name: 'GENERAL PLATFORM & CORE SERVICES',
      subtitle: 'Core operational endpoints and shared utilities.',
      icon: Code2,
      color: '#10b981',
      endpoints: remainingEndpoints
    });
  }

  const getMethodBadgeClass = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'bg-blue-600/15 text-blue-400 border border-blue-500/30';
      case 'POST':
        return 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/30';
      case 'PUT':
      case 'PATCH':
        return 'bg-amber-600/15 text-amber-400 border border-amber-500/30';
      case 'DELETE':
      case 'DEL':
        return 'bg-rose-600/15 text-rose-400 border border-rose-500/30';
      case 'WS':
        return 'bg-purple-600/15 text-purple-400 border border-purple-500/30';
      default:
        return 'bg-gray-600/15 text-gray-400 border border-gray-500/30';
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {categories.map((category, catIdx) => {
        const Icon = category.icon;
        const visibleEndpoints = category.endpoints.filter(e =>
          e.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
          e.summary.toLowerCase().includes(searchQuery.toLowerCase())
        );

        if (visibleEndpoints.length === 0) return null;

        return (
          <div
            key={category.name}
            className="rounded-2xl overflow-hidden"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            {/* Category Header */}
            <div
              className="px-6 py-4 flex items-center justify-between"
              style={{
                borderBottom: '1px solid var(--border-primary)',
                background: 'rgba(255, 255, 255, 0.01)',
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                  style={{
                    background: `${category.color}18`,
                    border: `1px solid ${category.color}35`,
                  }}
                >
                  <Icon className="w-4 h-4" style={{ color: category.color }} />
                </div>
                <div>
                  <h3 className="text-xs font-bold tracking-wider uppercase" style={{ color: 'var(--text-primary)' }}>
                    {category.name}
                  </h3>
                  <p className="text-[11px] text-gray-400">
                    {category.subtitle}
                  </p>
                </div>
              </div>
            </div>

            {/* Endpoints Table matching Image 2 */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr
                    style={{
                      borderBottom: '1px solid var(--border-primary)',
                      background: 'rgba(255, 255, 255, 0.01)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <th className="py-2.5 px-6 font-semibold text-[11px] w-24">METHOD</th>
                    <th className="py-2.5 px-4 font-semibold text-[11px] w-72">ENDPOINT</th>
                    <th className="py-2.5 px-4 font-semibold text-[11px]">DESCRIPTION</th>
                    <th className="py-2.5 px-4 font-semibold text-[11px] w-36">AUTH</th>
                    <th className="py-2.5 px-6 font-semibold text-[11px] w-32">RESPONSE</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleEndpoints.map((ep, idx) => {
                    const isWS = ep.path.startsWith('/ws') || ep.method === 'GET' && ep.path.includes('kitchen');
                    const displayMethod = isWS ? 'WS' : ep.method;
                    const isAuth = ep.authRequired;

                    return (
                      <tr
                        key={ep.id + idx}
                        className="transition-colors hover:bg-white/[0.02] cursor-pointer group"
                        onClick={() => onOpenPlayground && onOpenPlayground(ep.id)}
                        style={{
                          borderBottom: idx === visibleEndpoints.length - 1 ? 'none' : '1px solid rgba(255, 255, 255, 0.04)',
                        }}
                      >
                        {/* METHOD badge */}
                        <td className="py-3 px-6 whitespace-nowrap">
                          <span
                            className={`px-2.5 py-1 rounded-md font-mono text-[11px] font-bold inline-block text-center min-w-[54px] ${getMethodBadgeClass(displayMethod)}`}
                          >
                            {displayMethod}
                          </span>
                        </td>

                        {/* ENDPOINT path */}
                        <td className="py-3 px-4 font-mono text-xs font-semibold whitespace-nowrap" style={{ color: 'var(--text-primary)' }}>
                          <span className="group-hover:text-blue-400 transition-colors">
                            {ep.path}
                          </span>
                        </td>

                        {/* DESCRIPTION */}
                        <td className="py-3 px-4 text-xs text-gray-300">
                          {ep.summary}
                        </td>

                        {/* AUTH status */}
                        <td className="py-3 px-4 text-xs whitespace-nowrap">
                          {isWS ? (
                            <span className="text-gray-400">No (Socket)</span>
                          ) : isAuth ? (
                            <span className="flex items-center gap-1.5 text-amber-400 font-medium">
                              <Lock className="w-3.5 h-3.5" />
                              <span>Yes ({ep.authType || 'JWT'})</span>
                            </span>
                          ) : (
                            <span className="flex items-center gap-1.5 text-gray-400">
                              <Lock className="w-3.5 h-3.5 opacity-40" />
                              <span>No</span>
                            </span>
                          )}
                        </td>

                        {/* RESPONSE code badge */}
                        <td className="py-3 px-6 whitespace-nowrap">
                          {isWS ? (
                            <span className="text-gray-500">—</span>
                          ) : ep.sampleResponseStatus === 201 ? (
                            <span className="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold bg-emerald-600/15 text-emerald-400 border border-emerald-500/30">
                              201 Created
                            </span>
                          ) : (
                            <span className="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold bg-emerald-600/15 text-emerald-400 border border-emerald-500/30">
                              200 OK
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}

      {/* Bottom Export OpenAPI Banner matching Image 2 */}
      <button
        onClick={handleExportSwagger}
        className="w-full rounded-2xl p-4 flex items-center justify-between transition-all group"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = 'rgba(76, 110, 245, 0.5)';
          e.currentTarget.style.background = 'var(--bg-card-hover)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'var(--border-primary)';
          e.currentTarget.style.background = 'var(--bg-card)';
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
            style={{
              background: 'rgba(59, 130, 246, 0.15)',
              border: '1px solid rgba(59, 130, 246, 0.3)',
              color: '#60a5fa',
            }}
          >
            <FileCode className="w-4 h-4 text-blue-400" />
          </div>
          <span className="text-xs font-semibold text-blue-400 group-hover:text-blue-300 transition-colors">
            {copiedSwagger ? 'OpenAPI / Swagger Spec JSON Downloaded!' : 'Export OpenAPI / Swagger Spec JSON'}
          </span>
        </div>
        <ChevronRight className="w-4 h-4 text-blue-400 group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}
