'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { ApiSpec, ZenithBlueprint } from '@/types/blueprint';
import {
  Code2,
  Download,
  Info,
  Search,
  ChevronDown,
  ChevronRight,
  Send,
  Lock,
  Unlock,
  Key,
  Copy,
  Check,
  Plus,
  Trash2,
  Edit2,
  X,
  FileCode,
  Clock,
  Database,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { exportOpenApiJson, downloadBlob } from '@/lib/exportUtils';
import {
  DomainApiEndpoint,
  resolveDomainApiCatalog
} from '@/utils/apiDomainCatalog';

interface ApiPlaygroundViewProps {
  data: ApiSpec;
  prompt?: string;
  projectName?: string;
  blueprint?: ZenithBlueprint;
}

export default function ApiPlaygroundView({
  data,
  prompt = '',
  projectName = '',
  blueprint
}: ApiPlaygroundViewProps) {
  // Resolve domain catalog matching the active prompt / project title (Prioritizing LIVE data from Gemini)
  const activePrompt = prompt || blueprint?.metadata?.ideaPrompt || projectName || '';
  const initialCatalog = useMemo(() => {
    if (data?.endpoints && Array.isArray(data.endpoints) && data.endpoints.length > 0) {
      const baseUrl = data.baseUrl || 'https://api.zenith.internal/v1';
      const mappedEndpoints: DomainApiEndpoint[] = data.endpoints.map((ep, idx) => {
        const id = ep.id || `ep-${idx + 1}`;
        const method = (ep.method?.toUpperCase() || 'GET') as any;
        const path = ep.path ? (ep.path.startsWith('/') ? ep.path : '/' + ep.path) : '/endpoint';
        const auth = ep.authType || (ep.authRequired ? 'Bearer JWT' : 'None');
        const headers = ep.requestHeaders || { 'Content-Type': 'application/json', 'Authorization': 'Bearer <token>' };
        const queryParams = (ep.parameters || []).filter(p => p.in === 'query').map(p => ({
          name: p.name,
          type: p.type || 'string',
          required: p.required || false,
          description: p.description || ''
        }));
        const reqBody = ep.sampleRequestBody || (method !== 'GET' ? { status: 'active' } : {});
        const resStatus = ep.sampleResponseStatus || 200;
        const resBody = ep.sampleResponseBody || { success: true, timestamp: new Date().toISOString() };
        const curl = ep.curlExample || `curl -X ${method} "${baseUrl}${path}" -H "Content-Type: application/json"`;

        return {
          id,
          method,
          path,
          tag: ep.tag || 'Core Services',
          summary: ep.summary || `${method} ${path}`,
          authType: auth as any,
          requestHeaders: headers,
          queryParams,
          sampleRequestBody: reqBody,
          sampleResponseStatus: resStatus,
          sampleResponseBody: resBody,
          curlExample: curl,
          jsSnippet: `const response = await fetch("${baseUrl}${path}", {\n  method: "${method}",\n  headers: ${JSON.stringify(headers, null, 2)},\n  body: ${method !== 'GET' ? JSON.stringify(reqBody) : 'undefined'}\n});\nconst result = await response.json();`,
          reactQuerySnippet: `const { data, isLoading } = useQuery({\n  queryKey: ['${id}'],\n  queryFn: () => fetch('${baseUrl}${path}').then(r => r.json())\n});`,
          pythonSnippet: `import requests\n\nres = requests.${method.toLowerCase()}("${baseUrl}${path}", json=${JSON.stringify(reqBody)})\nprint(res.json())`
        };
      });

      return {
        domainKey: 'live-gemini-apis',
        domainTitle: projectName || blueprint?.requirements?.projectTitle || 'API System',
        baseUrl,
        endpoints: mappedEndpoints
      };
    }

    return resolveDomainApiCatalog(activePrompt, projectName);
  }, [data, activePrompt, projectName, blueprint]);

  // Working endpoints list (supports live user editing, deleting, and adding)
  const [endpoints, setEndpoints] = useState<DomainApiEndpoint[]>(initialCatalog.endpoints);
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(initialCatalog.endpoints[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Update endpoints when catalog changes (e.g. user generated new prompt)
  useEffect(() => {
    setEndpoints(initialCatalog.endpoints);
    setSelectedEndpointId(initialCatalog.endpoints[0]?.id || '');
  }, [initialCatalog]);

  // Active selected endpoint
  const activeEndpoint = useMemo(() => {
    return endpoints.find(e => e.id === selectedEndpointId) || endpoints[0] || initialCatalog.endpoints[0];
  }, [endpoints, selectedEndpointId, initialCatalog]);

  // Execution & simulation states
  const [authType, setAuthType] = useState<string>(activeEndpoint?.authType || 'Bearer JWT');
  const [responseCode, setResponseCode] = useState<number>(activeEndpoint?.sampleResponseStatus || 200);
  const [requestTab, setRequestTab] = useState<'body' | 'headers' | 'params'>('body');
  const [bottomTab, setBottomTab] = useState<'response' | 'curl' | 'js' | 'react' | 'python'>('response');

  // Request editable fields
  const [urlInput, setUrlInput] = useState<string>(`${initialCatalog.baseUrl}${activeEndpoint?.path || ''}`);
  const [requestBodyText, setRequestBodyText] = useState<string>(
    JSON.stringify(activeEndpoint?.sampleRequestBody || {}, null, 2)
  );

  // Synchronize when active endpoint changes
  useEffect(() => {
    if (activeEndpoint) {
      setUrlInput(`${initialCatalog.baseUrl}${activeEndpoint.path}`);
      setAuthType(activeEndpoint.authType);
      setResponseCode(activeEndpoint.sampleResponseStatus || 200);
      setRequestBodyText(JSON.stringify(activeEndpoint.sampleRequestBody || {}, null, 2));
    }
  }, [activeEndpoint, initialCatalog.baseUrl]);

  // Response simulation state
  const [isSending, setIsSending] = useState<boolean>(false);
  const [responseLatency, setResponseLatency] = useState<number>(254);
  const [responseSize, setResponseSize] = useState<string>('8.4 KB');
  const [simulatedResponse, setSimulatedResponse] = useState<any>(activeEndpoint?.sampleResponseBody || {});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedResponse, setCopiedResponse] = useState<boolean>(false);

  // Modal states for Edit and Add Endpoint
  const [editingEndpoint, setEditingEndpoint] = useState<DomainApiEndpoint | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [modalForm, setModalForm] = useState<{
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
    path: string;
    summary: string;
    tag: string;
    authType: 'Bearer JWT' | 'API Key' | 'None' | 'OAuth2';
    requestBody: string;
  }>({
    method: 'POST',
    path: '/api/v1/new-resource',
    summary: 'Custom API Endpoint',
    tag: 'CUSTOM SERVICES',
    authType: 'Bearer JWT',
    requestBody: '{\n  "status": "active"\n}'
  });

  // Group endpoints by tag
  const groupedEndpoints = useMemo(() => {
    const groups: Record<string, DomainApiEndpoint[]> = {};
    const filtered = endpoints.filter(ep => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        ep.path.toLowerCase().includes(q) ||
        ep.summary.toLowerCase().includes(q) ||
        ep.tag.toLowerCase().includes(q) ||
        ep.method.toLowerCase().includes(q)
      );
    });

    filtered.forEach(ep => {
      const tag = ep.tag || 'GENERAL API';
      if (!groups[tag]) groups[tag] = [];
      groups[tag].push(ep);
    });
    return groups;
  }, [endpoints, searchQuery]);

  // Method styling helper
  const getMethodBadgeClass = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'bg-blue-500/20 text-blue-400 border-blue-500/30';
      case 'POST':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'PUT':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'DELETE':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/30';
      case 'PATCH':
        return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default:
        return 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30';
    }
  };

  // Send request simulation
  const handleSendRequest = () => {
    setIsSending(true);
    const latency = Math.floor(Math.random() * 80) + 180; // 180ms - 260ms

    setTimeout(() => {
      setResponseLatency(latency);
      setResponseSize(`${(Math.random() * 4 + 6).toFixed(1)} KB`);

      let parsedBody: any = {};
      try {
        parsedBody = JSON.parse(requestBodyText);
      } catch (e) {
        parsedBody = { raw: requestBodyText };
      }

      const generatedResponse = {
        status: responseCode >= 200 && responseCode < 300 ? 'success' : 'error',
        code: responseCode,
        message: `Request processed cleanly by Zenith API engine for ${activeEndpoint?.path || urlInput}`,
        timestamp: new Date().toISOString(),
        data: {
          id: `res_${Math.random().toString(36).substring(2, 9)}`,
          endpoint: activeEndpoint?.path || urlInput,
          method: activeEndpoint?.method || 'POST',
          authenticated: authType !== 'None',
          authHeader: authType !== 'None' ? `${authType} zenith_jwt_token_sample...` : undefined,
          result: activeEndpoint?.summary || 'Executed cleanly',
          payload_received: parsedBody
        }
      };

      setSimulatedResponse(generatedResponse);
      setIsSending(false);
      setBottomTab('response');
      setToastMessage(`Simulated request to ${activeEndpoint?.path || urlInput} (${responseCode})`);

      // Auto-hide toast after 4s
      setTimeout(() => setToastMessage(null), 4000);
    }, latency);
  };

  // Copy code helper
  const handleCopyCode = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedResponse(true);
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  // Export OpenAPI 3.0 JSON
  const handleExportOpenApi = () => {
    const openApiSchema = {
      openapi: '3.0.3',
      info: {
        title: `${projectName || initialCatalog.domainTitle} API Specification`,
        version: '2.4.0',
        description: 'Auto-synthesized Zenith API endpoints and live playground contracts.'
      },
      servers: [{ url: initialCatalog.baseUrl, description: 'Production Gateway' }],
      paths: endpoints.reduce((acc: any, ep) => {
        if (!acc[ep.path]) acc[ep.path] = {};
        acc[ep.path][ep.method.toLowerCase()] = {
          tags: [ep.tag],
          summary: ep.summary,
          responses: {
            [ep.sampleResponseStatus || 200]: {
              description: 'Successful simulation',
              content: {
                'application/json': {
                  schema: { type: 'object' },
                  example: ep.sampleResponseBody
                }
              }
            }
          }
        };
        return acc;
      }, {})
    };

    downloadBlob(
      JSON.stringify(openApiSchema, null, 2),
      `${(projectName || 'api').toLowerCase().replace(/\s+/g, '_')}_openapi3.json`,
      'application/json'
    );
  };

  // Delete endpoint handler
  const handleDeleteEndpoint = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (endpoints.length <= 1) {
      alert('You must have at least one endpoint.');
      return;
    }
    const filtered = endpoints.filter(ep => ep.id !== id);
    setEndpoints(filtered);
    if (selectedEndpointId === id) {
      setSelectedEndpointId(filtered[0]?.id || '');
    }
  };

  // Open Edit modal
  const handleOpenEditModal = (ep: DomainApiEndpoint, e: React.MouseEvent) => {
    e.stopPropagation();
    setEditingEndpoint(ep);
    setModalForm({
      method: ep.method,
      path: ep.path,
      summary: ep.summary,
      tag: ep.tag,
      authType: ep.authType,
      requestBody: JSON.stringify(ep.sampleRequestBody, null, 2)
    });
  };

  // Save Edit modal
  const handleSaveEdit = () => {
    if (!editingEndpoint) return;
    let parsedBody = {};
    try {
      parsedBody = JSON.parse(modalForm.requestBody);
    } catch {
      parsedBody = { raw: modalForm.requestBody };
    }

    setEndpoints(prev =>
      prev.map(ep => {
        if (ep.id === editingEndpoint.id) {
          return {
            ...ep,
            method: modalForm.method,
            path: modalForm.path,
            summary: modalForm.summary,
            tag: modalForm.tag,
            authType: modalForm.authType,
            sampleRequestBody: parsedBody
          };
        }
        return ep;
      })
    );
    setEditingEndpoint(null);
  };

  // Save Add modal
  const handleSaveAdd = () => {
    let parsedBody = {};
    try {
      parsedBody = JSON.parse(modalForm.requestBody);
    } catch {
      parsedBody = { status: 'ok' };
    }

    const newEndpoint: DomainApiEndpoint = {
      id: `ep-${Date.now()}`,
      method: modalForm.method,
      path: modalForm.path.startsWith('/') ? modalForm.path : `/${modalForm.path}`,
      summary: modalForm.summary,
      tag: modalForm.tag || 'CUSTOM SERVICES',
      authType: modalForm.authType,
      requestHeaders: {
        'Authorization': 'Bearer zenith_token',
        'Content-Type': 'application/json'
      },
      queryParams: [],
      sampleRequestBody: parsedBody,
      sampleResponseStatus: 200,
      sampleResponseBody: {
        status: 'success',
        code: 200,
        message: `Custom endpoint ${modalForm.path} created cleanly`,
        data: parsedBody
      },
      curlExample: `curl -X ${modalForm.method} "${initialCatalog.baseUrl}${modalForm.path}"`,
      jsSnippet: `const res = await fetch('${initialCatalog.baseUrl}${modalForm.path}', { method: '${modalForm.method}' });`,
      reactQuerySnippet: `export const useEndpoint = () => useQuery({ queryKey: ['custom'], queryFn: () => axios.${modalForm.method.toLowerCase()}('${modalForm.path}') });`,
      pythonSnippet: `requests.${modalForm.method.toLowerCase()}("${initialCatalog.baseUrl}${modalForm.path}")`
    };

    setEndpoints(prev => [...prev, newEndpoint]);
    setSelectedEndpointId(newEndpoint.id);
    setIsAddModalOpen(false);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* 1. TOP HEADER BANNER (Matching Photo 1) */}
      <div
        className="rounded-2xl p-4 sm:p-5 transition-all flex flex-wrap items-center justify-between gap-3"
        style={{
          background: 'rgba(13, 18, 32, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Code2 className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm sm:text-base font-bold text-white tracking-wide">
                API Playground &amp; Endpoints
              </h2>
              <Info className="w-3.5 h-3.5 text-gray-500 hover:text-cyan-400 cursor-pointer transition" />
            </div>
            <p className="text-[11px] text-gray-400">
              Select endpoints from the left navigation tree to test live request payloads and view multi-language SDK snippets.
            </p>
          </div>
        </div>

        {/* Export OpenAPI 3.0 JSON Button */}
        <button
          onClick={handleExportOpenApi}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm transition"
          style={{
            background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
          }}
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export OpenAPI 3.0 JSON</span>
        </button>
      </div>

      {/* 2. MAIN 2-COLUMN WORKSPACE: LEFT TREE + RIGHT RUNNER (Matching Photos 1 & 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
        {/* LEFT COLUMN: Endpoints Tree Explorer (lg:col-span-4) */}
        <div
          className="lg:col-span-4 rounded-2xl p-3.5 sm:p-4 transition-all flex flex-col justify-between h-full"
          style={{
            background: 'rgba(13, 18, 32, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div>
            {/* Search Input Bar */}
            <div className="relative mb-3">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search endpoints (e.g. /auth, /users)..."
                className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-black/40 border border-white/5 text-xs text-gray-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 font-mono transition"
              />
            </div>

            {/* Endpoints Group List */}
            <div className="space-y-3 max-h-[580px] overflow-y-auto pr-1">
              {Object.entries(groupedEndpoints).map(([tag, eps]) => (
                <div key={tag} className="space-y-1">
                  {/* Category Header */}
                  <div className="flex items-center justify-between text-[10px] font-mono font-bold text-gray-400 uppercase tracking-wider px-1 py-1">
                    <div className="flex items-center gap-1">
                      <ChevronDown className="w-3 h-3 text-cyan-400" />
                      <span>{tag}</span>
                    </div>
                    <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-white/5 text-cyan-400 font-bold border border-white/5">
                      {eps.length}
                    </span>
                  </div>

                  {/* Endpoints Pills in this Category */}
                  <div className="space-y-1 pl-1.5">
                    {eps.map(ep => {
                      const isSelected = selectedEndpointId === ep.id;

                      return (
                        <div
                          key={ep.id}
                          onClick={() => setSelectedEndpointId(ep.id)}
                          className={`group w-full flex items-center justify-between p-2 rounded-lg text-left transition cursor-pointer border ${
                            isSelected
                              ? 'bg-cyan-950/40 border-cyan-500/50 shadow-sm shadow-cyan-500/10'
                              : 'bg-white/[0.02] border-white/5 hover:border-white/15 hover:bg-white/[0.04]'
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 pr-1">
                            {/* Method Badge */}
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider border shrink-0 ${getMethodBadgeClass(
                                ep.method
                              )}`}
                            >
                              {ep.method}
                            </span>
                            {/* Path */}
                            <span
                              className={`text-[11px] font-mono truncate ${
                                isSelected ? 'text-white font-semibold' : 'text-gray-300'
                              }`}
                            >
                              {ep.path}
                            </span>
                          </div>

                          {/* Right Controls: Edit/Delete on Hover + Active Dot */}
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              onClick={(e) => handleOpenEditModal(ep, e)}
                              className="p-1 rounded text-gray-500 hover:text-cyan-400 hover:bg-white/5 transition opacity-0 group-hover:opacity-100"
                              title="Edit Endpoint"
                            >
                              <Edit2 className="w-3 h-3" />
                            </button>
                            <button
                              onClick={(e) => handleDeleteEndpoint(ep.id, e)}
                              className="p-1 rounded text-gray-500 hover:text-rose-400 hover:bg-white/5 transition opacity-0 group-hover:opacity-100"
                              title="Delete Endpoint"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                            {isSelected && (
                              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse ml-1" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bottom Action: Add Endpoint Button + Summary Info */}
          <div className="pt-3 mt-3 border-t border-white/5 flex items-center justify-between gap-2">
            <span className="text-[10px] font-mono text-gray-500">
              {endpoints.length} Routes Configured
            </span>
            <button
              onClick={() => {
                setModalForm({
                  method: 'POST',
                  path: '/api/v1/new-endpoint',
                  summary: 'New API Endpoint',
                  tag: 'CUSTOM SERVICES',
                  authType: 'Bearer JWT',
                  requestBody: '{\n  "name": "example"\n}'
                });
                setIsAddModalOpen(true);
              }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/30 hover:bg-cyan-500/20 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Endpoint</span>
            </button>
          </div>
        </div>

        {/* RIGHT COLUMN: Active Selected Route Workspace (lg:col-span-8) */}
        <div
          className="lg:col-span-8 rounded-2xl p-4 sm:p-5 transition-all flex flex-col justify-between gap-4 h-full"
          style={{
            background: 'rgba(13, 18, 32, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
          }}
        >
          <div className="space-y-3.5">
            {/* Header: Route Summary & Auth Badge */}
            <div className="flex flex-wrap items-start justify-between gap-2 pb-2 border-b border-white/5">
              <div>
                <span className="text-[9.5px] font-mono uppercase tracking-wider text-cyan-400 font-semibold block">
                  ACTIVE SELECTED ROUTE
                </span>
                <h3 className="text-sm sm:text-base font-bold text-white tracking-wide mt-0.5">
                  {activeEndpoint?.summary || 'API Endpoint'}
                </h3>
              </div>

              {/* Auth Badge */}
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/40 border border-white/5 text-[10.5px] font-mono">
                {authType !== 'None' ? (
                  <>
                    <Lock className="w-3 h-3 text-cyan-400" />
                    <span className="text-cyan-300 font-semibold">Yes ({authType})</span>
                  </>
                ) : (
                  <>
                    <Unlock className="w-3 h-3 text-gray-500" />
                    <span className="text-gray-400">Public (No Auth)</span>
                  </>
                )}
              </div>
            </div>

            {/* URL Execution Bar */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-black/50 border border-white/5">
              {/* Method Badge */}
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-mono font-bold uppercase tracking-wider border shrink-0 ${getMethodBadgeClass(
                  activeEndpoint?.method || 'POST'
                )}`}
              >
                {activeEndpoint?.method || 'POST'}
              </span>

              {/* Full URL input */}
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="flex-1 bg-transparent border-none text-xs font-mono text-gray-200 focus:outline-none px-2"
              />

              {/* Send Request Button (Gradient matching Photo 1) */}
              <button
                onClick={handleSendRequest}
                disabled={isSending}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold text-white shadow-sm transition shrink-0 active:scale-95 disabled:opacity-50"
                style={{
                  background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
                }}
              >
                {isSending ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                <span>Send Request</span>
              </button>
            </div>

            {/* Configuration Controls Row: Auth & Response Code Dropdowns */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {/* Request Authorization */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-semibold block">
                  REQUEST AUTHORIZATION
                </label>
                <select
                  value={authType}
                  onChange={(e) => setAuthType(e.target.value)}
                  className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/5 text-xs font-mono text-gray-200 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value="Bearer JWT Token">Bearer JWT Token</option>
                  <option value="API Key (X-API-KEY)">API Key (X-API-KEY)</option>
                  <option value="OAuth 2.0 Token">OAuth 2.0 Token</option>
                  <option value="None">None (Public)</option>
                </select>
              </div>

              {/* Simulated Server Response Code */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-semibold block">
                  SIMULATED SERVER RESPONSE CODE
                </label>
                <select
                  value={responseCode}
                  onChange={(e) => setResponseCode(Number(e.target.value))}
                  className="w-full px-3 py-1.5 rounded-lg bg-black/40 border border-white/5 text-xs font-mono text-gray-200 focus:outline-none focus:border-cyan-500/50"
                >
                  <option value={200}>200 OK (Success)</option>
                  <option value={201}>201 Created</option>
                  <option value={400}>400 Bad Request</option>
                  <option value={401}>401 Unauthorized</option>
                  <option value={404}>404 Not Found</option>
                  <option value={500}>500 Internal Error</option>
                </select>
              </div>
            </div>

            {/* Request Tabs Bar: Request Body (JSON), Headers, Params */}
            <div className="flex items-center gap-2 pt-1 border-b border-white/5">
              <button
                onClick={() => setRequestTab('body')}
                className={`px-3 py-1 rounded-t-lg text-xs font-medium transition ${
                  requestTab === 'body'
                    ? 'bg-cyan-500/20 text-cyan-400 border-b-2 border-cyan-400 font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Request Body (JSON)
              </button>
              <button
                onClick={() => setRequestTab('headers')}
                className={`px-3 py-1 rounded-t-lg text-xs font-medium transition ${
                  requestTab === 'headers'
                    ? 'bg-cyan-500/20 text-cyan-400 border-b-2 border-cyan-400 font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Headers ({Object.keys(activeEndpoint?.requestHeaders || {}).length || 2})
              </button>
              <button
                onClick={() => setRequestTab('params')}
                className={`px-3 py-1 rounded-t-lg text-xs font-medium transition ${
                  requestTab === 'params'
                    ? 'bg-cyan-500/20 text-cyan-400 border-b-2 border-cyan-400 font-semibold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Params (Query)
              </button>
            </div>

            {/* Request Payload Area (Editable dark code block) */}
            <div>
              {requestTab === 'body' && (
                <textarea
                  rows={4}
                  value={requestBodyText}
                  onChange={(e) => setRequestBodyText(e.target.value)}
                  className="w-full p-3 rounded-xl bg-black/60 border border-white/5 text-xs font-mono text-cyan-300 leading-relaxed focus:outline-none focus:border-cyan-500/50 resize-y"
                  placeholder="{}"
                />
              )}

              {requestTab === 'headers' && (
                <div className="p-3 rounded-xl bg-black/60 border border-white/5 text-xs font-mono space-y-1.5 max-h-[140px] overflow-y-auto">
                  {Object.entries(activeEndpoint?.requestHeaders || { 'Content-Type': 'application/json' }).map(
                    ([k, v]) => (
                      <div key={k} className="flex items-center justify-between">
                        <span className="text-gray-400 font-semibold">{k}:</span>
                        <span className="text-cyan-300">{v}</span>
                      </div>
                    )
                  )}
                </div>
              )}

              {requestTab === 'params' && (
                <div className="p-3 rounded-xl bg-black/60 border border-white/5 text-xs font-mono max-h-[140px] overflow-y-auto">
                  {activeEndpoint?.queryParams && activeEndpoint.queryParams.length > 0 ? (
                    activeEndpoint.queryParams.map(p => (
                      <div key={p.name} className="flex items-center justify-between py-1 border-b border-white/5 last:border-none">
                        <span className="text-cyan-300">{p.name} ({p.type})</span>
                        <span className="text-gray-400 text-[11px]">{p.description}</span>
                      </div>
                    ))
                  ) : (
                    <span className="text-gray-500 italic">No query parameters required for this endpoint.</span>
                  )}
                </div>
              )}
            </div>

            {/* 3. RESPONSE OUTPUT & MULTI-LANGUAGE SDK SECTION (Photo 2) */}
            <div className="pt-2 border-t border-white/5 space-y-2.5">
              {/* Output Sub-Tabs Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-white/5">
                  <button
                    onClick={() => setBottomTab('response')}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-medium transition ${
                      bottomTab === 'response'
                        ? 'bg-cyan-500/20 text-cyan-400 font-semibold'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-cyan-400" />
                    <span>Response Output</span>
                  </button>

                  <button
                    onClick={() => setBottomTab('curl')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                      bottomTab === 'curl' ? 'bg-cyan-500/20 text-cyan-400 font-semibold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    &gt;_ cURL
                  </button>

                  <button
                    onClick={() => setBottomTab('js')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                      bottomTab === 'js' ? 'bg-cyan-500/20 text-cyan-400 font-semibold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    JavaScript
                  </button>

                  <button
                    onClick={() => setBottomTab('react')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                      bottomTab === 'react' ? 'bg-cyan-500/20 text-cyan-400 font-semibold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    React Query
                  </button>

                  <button
                    onClick={() => setBottomTab('python')}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-mono transition ${
                      bottomTab === 'python' ? 'bg-cyan-500/20 text-cyan-400 font-semibold' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    Python
                  </button>
                </div>

                {/* Copy Button */}
                <button
                  onClick={() => {
                    if (bottomTab === 'response') handleCopyCode(JSON.stringify(simulatedResponse, null, 2));
                    else if (bottomTab === 'curl') handleCopyCode(activeEndpoint?.curlExample || '');
                    else if (bottomTab === 'js') handleCopyCode(activeEndpoint?.jsSnippet || '');
                    else if (bottomTab === 'react') handleCopyCode(activeEndpoint?.reactQuerySnippet || '');
                    else if (bottomTab === 'python') handleCopyCode(activeEndpoint?.pythonSnippet || '');
                  }}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-mono text-gray-300 hover:text-white bg-white/[0.04] border border-white/5 transition"
                >
                  {copiedResponse ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-400" />}
                  <span>{copiedResponse ? 'Copied!' : 'Copy Response'}</span>
                </button>
              </div>

              {/* Metadata Bar (Photo 2) */}
              <div className="flex items-center justify-between text-[10.5px] font-mono px-1">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-white/5 text-gray-400 border border-white/5">
                    ● SIMULATION MODE
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                      responseCode >= 200 && responseCode < 300
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    Status: {responseCode} {responseCode === 200 ? 'OK (Success)' : responseCode === 201 ? 'Created' : 'Error'}
                  </span>
                </div>

                <div className="flex items-center gap-3 text-gray-400">
                  <span>⏱ {responseLatency}ms</span>
                  <span>Size: {responseSize}</span>
                </div>
              </div>

              {/* Output Content Container (Photo 2) */}
              <div className="rounded-xl p-3.5 bg-black/70 border border-white/5 max-h-[220px] overflow-y-auto">
                {bottomTab === 'response' && (
                  <pre className="text-xs font-mono text-cyan-300/95 leading-relaxed overflow-x-auto">
                    {JSON.stringify(simulatedResponse, null, 2)}
                  </pre>
                )}
                {bottomTab === 'curl' && (
                  <pre className="text-xs font-mono text-amber-300/90 leading-relaxed overflow-x-auto">
                    {activeEndpoint?.curlExample}
                  </pre>
                )}
                {bottomTab === 'js' && (
                  <pre className="text-xs font-mono text-emerald-300/90 leading-relaxed overflow-x-auto">
                    {activeEndpoint?.jsSnippet}
                  </pre>
                )}
                {bottomTab === 'react' && (
                  <pre className="text-xs font-mono text-cyan-300/90 leading-relaxed overflow-x-auto">
                    {activeEndpoint?.reactQuerySnippet}
                  </pre>
                )}
                {bottomTab === 'python' && (
                  <pre className="text-xs font-mono text-blue-300/90 leading-relaxed overflow-x-auto">
                    {activeEndpoint?.pythonSnippet}
                  </pre>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. FLOATING TOAST NOTIFICATION (Photo 2 bottom right) */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2 p-3 px-4 rounded-xl bg-cyan-950/90 border border-cyan-500/50 shadow-2xl backdrop-blur-md animate-fadeIn text-xs font-mono text-cyan-200">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
          <button onClick={() => setToastMessage(null)} className="ml-2 text-gray-400 hover:text-white">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* 5. EDIT ENDPOINT MODAL */}
      {editingEndpoint && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg rounded-2xl p-5 bg-[#0d1220] border border-cyan-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Edit2 className="w-4 h-4 text-cyan-400" />
                <span>Edit API Route Specification</span>
              </h3>
              <button onClick={() => setEditingEndpoint(null)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 font-mono block mb-1">HTTP METHOD</label>
                <select
                  value={modalForm.method}
                  onChange={(e: any) => setModalForm(prev => ({ ...prev, method: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white font-mono"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">ENDPOINT PATH</label>
                <input
                  type="text"
                  value={modalForm.path}
                  onChange={(e) => setModalForm(prev => ({ ...prev, path: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white font-mono"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">SUMMARY / RESPONSIBILITY</label>
                <input
                  type="text"
                  value={modalForm.summary}
                  onChange={(e) => setModalForm(prev => ({ ...prev, summary: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">TAG / CATEGORY</label>
                <input
                  type="text"
                  value={modalForm.tag}
                  onChange={(e) => setModalForm(prev => ({ ...prev, tag: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">SAMPLE REQUEST BODY (JSON)</label>
                <textarea
                  rows={3}
                  value={modalForm.requestBody}
                  onChange={(e) => setModalForm(prev => ({ ...prev, requestBody: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-cyan-300 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
              <button
                onClick={() => setEditingEndpoint(null)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow transition"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 6. ADD ENDPOINT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-lg rounded-2xl p-5 bg-[#0d1220] border border-cyan-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-cyan-400" />
                <span>Create New API Endpoint</span>
              </h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-gray-400 font-mono block mb-1">HTTP METHOD</label>
                <select
                  value={modalForm.method}
                  onChange={(e: any) => setModalForm(prev => ({ ...prev, method: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white font-mono"
                >
                  <option value="GET">GET</option>
                  <option value="POST">POST</option>
                  <option value="PUT">PUT</option>
                  <option value="DELETE">DELETE</option>
                  <option value="PATCH">PATCH</option>
                </select>
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">ENDPOINT PATH</label>
                <input
                  type="text"
                  value={modalForm.path}
                  onChange={(e) => setModalForm(prev => ({ ...prev, path: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white font-mono"
                  placeholder="/api/v1/resource"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">SUMMARY</label>
                <input
                  type="text"
                  value={modalForm.summary}
                  onChange={(e) => setModalForm(prev => ({ ...prev, summary: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white"
                  placeholder="Describe endpoint action"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">CATEGORY TAG</label>
                <input
                  type="text"
                  value={modalForm.tag}
                  onChange={(e) => setModalForm(prev => ({ ...prev, tag: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-white"
                  placeholder="CUSTOM SERVICES"
                />
              </div>

              <div>
                <label className="text-gray-400 font-mono block mb-1">REQUEST BODY (JSON)</label>
                <textarea
                  rows={3}
                  value={modalForm.requestBody}
                  onChange={(e) => setModalForm(prev => ({ ...prev, requestBody: e.target.value }))}
                  className="w-full p-2 rounded-lg bg-black/50 border border-white/10 text-cyan-300 font-mono"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
              <button
                onClick={() => setIsAddModalOpen(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAdd}
                className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-cyan-600 hover:bg-cyan-500 shadow transition"
              >
                Add Endpoint
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
