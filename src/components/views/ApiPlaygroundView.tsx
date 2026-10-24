'use client';

import React, { useState, useEffect } from 'react';
import { ApiSpec, ApiEndpoint } from '@/types/blueprint';
import {
  Rocket,
  Copy,
  Check,
  Maximize2,
  Filter,
  Plus,
  Info,
  ChevronDown,
  Search,
  Code
} from 'lucide-react';

interface ApiPlaygroundViewProps {
  data: ApiSpec;
}

export default function ApiPlaygroundView({ data }: ApiPlaygroundViewProps) {
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(
    data.endpoints.find(e => e.path.includes('/orders/create'))?.id || data.endpoints[0]?.id || ''
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [mode, setMode] = useState<'monolith' | 'microservices'>('monolith');
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);
  const [copiedResponse, setCopiedResponse] = useState<boolean>(false);
  const [isSending, setIsSending] = useState<boolean>(false);

  // Headers and body text
  const [headerText, setHeaderText] = useState<string>('{\n  "Authorization": "Bearer token_xyz"\n}');
  const [bodyText, setBodyText] = useState<string>(
    '{\n  "item_id": "prod_101",\n  "quantity": 2\n}'
  );

  // Simulated response state
  const [responseStatus, setResponseStatus] = useState<number>(201);
  const [responseLatency, setResponseLatency] = useState<number>(42);
  const [responseData, setResponseData] = useState<any>({
    success: true,
    order_id: 'ord_99281',
    total_amount: 1499.00,
    status: 'processing'
  });

  const activeEndpoint = data.endpoints.find(e => e.id === selectedEndpointId) || data.endpoints[0];

  useEffect(() => {
    if (activeEndpoint) {
      if (activeEndpoint.sampleRequestBody) {
        setBodyText(JSON.stringify(activeEndpoint.sampleRequestBody, null, 2));
      } else {
        setBodyText('{}');
      }

      if (activeEndpoint.sampleResponseBody) {
        setResponseData(activeEndpoint.sampleResponseBody);
        setResponseStatus(activeEndpoint.sampleResponseStatus || 200);
      }
    }
  }, [selectedEndpointId, activeEndpoint]);

  const handleSendTestRequest = () => {
    setIsSending(true);
    const latency = Math.floor(Math.random() * 25) + 35; // 35ms - 60ms

    setTimeout(() => {
      setResponseLatency(latency);
      try {
        if (bodyText && bodyText.trim() !== '{}') {
          const parsed = JSON.parse(bodyText);
          setResponseData({
            success: true,
            order_id: `ord_${Math.floor(10000 + Math.random() * 90000)}`,
            total_amount: parsed.quantity ? parsed.quantity * 749.50 : 1499.00,
            status: 'processing',
            item_id: parsed.item_id || 'prod_101',
            timestamp: new Date().toISOString()
          });
        } else {
          setResponseData(activeEndpoint?.sampleResponseBody || { success: true });
        }
      } catch (err) {
        setResponseData(activeEndpoint?.sampleResponseBody || { success: true });
      }
      setIsSending(false);
    }, latency);
  };

  const handleCopyCurl = () => {
    if (!activeEndpoint) return;
    navigator.clipboard.writeText(activeEndpoint.curlExample || `curl -X ${activeEndpoint.method} ${activeEndpoint.path}`);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const handleCopyResponse = () => {
    navigator.clipboard.writeText(JSON.stringify(responseData, null, 2));
    setCopiedResponse(true);
    setTimeout(() => setCopiedResponse(false), 2000);
  };

  const filteredEndpoints = data.endpoints.filter(e =>
    e.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
    e.summary.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getMethodBadgeClass = (method: string) => {
    switch (method.toUpperCase()) {
      case 'GET':
        return 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/30';
      case 'POST':
        return 'bg-purple-600/15 text-purple-400 border border-purple-500/30';
      case 'PUT':
        return 'bg-amber-600/15 text-amber-400 border border-amber-500/30';
      case 'DEL':
      case 'DELETE':
        return 'bg-rose-600/15 text-rose-400 border border-rose-500/30';
      default:
        return 'bg-blue-600/15 text-blue-400 border border-blue-500/30';
    }
  };

  // Syntax highlighting for JSON display
  const renderHighlightedJson = (obj: any) => {
    const jsonStr = JSON.stringify(obj, null, 2);
    const lines = jsonStr.split('\n');

    return (
      <div className="font-mono text-xs leading-relaxed">
        {lines.map((line, idx) => {
          // Tokenize line
          let coloredLine = line;
          const keyMatch = line.match(/^(\s*)(".*?")(\s*:\s*)(.*)$/);

          return (
            <div key={idx} className="flex">
              <span className="w-8 select-none text-gray-600 text-right pr-4 shrink-0 font-mono text-[11px]">
                {idx + 1}
              </span>
              <span className="flex-1 whitespace-pre">
                {keyMatch ? (
                  <>
                    <span>{keyMatch[1]}</span>
                    <span className="text-amber-400">{keyMatch[2]}</span>
                    <span className="text-gray-400">{keyMatch[3]}</span>
                    <span className={
                      keyMatch[4].trim() === 'true' || keyMatch[4].trim() === 'false'
                        ? 'text-purple-400 font-semibold'
                        : !isNaN(Number(keyMatch[4].replace(',', '')))
                        ? 'text-blue-400 font-semibold'
                        : 'text-emerald-400'
                    }>
                      {keyMatch[4]}
                    </span>
                  </>
                ) : (
                  <span className="text-gray-400">{line}</span>
                )}
              </span>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Top Bar matching Image 3 */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-2">
        <div>
          <h2 className="text-base font-bold tracking-tight uppercase" style={{ color: 'var(--text-primary)' }}>
            API PLAYGROUND
          </h2>
          <p className="text-xs text-gray-400">
            Test and interact with your API endpoints in real-time
          </p>
        </div>

        {/* Mode Toggle & Info Icon */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <span>Mode:</span>
            <div
              className="p-0.5 rounded-lg flex items-center"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <button
                onClick={() => setMode('monolith')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  mode === 'monolith'
                    ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Monolith
              </button>
              <button
                onClick={() => setMode('microservices')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                  mode === 'microservices'
                    ? 'bg-blue-600/30 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                Microservices
              </button>
            </div>
          </div>

          <button
            title="Architecture mode info"
            className="w-7 h-7 rounded-full flex items-center justify-center text-gray-400 hover:text-white transition"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <Info className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 2-Column Grid matching Image 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column: ENDPOINTS LIST (4 cols) */}
        <div
          className="lg:col-span-4 rounded-2xl p-4 flex flex-col space-y-4"
          style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border-primary)',
            boxShadow: 'var(--shadow-card)',
          }}
        >
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
              ENDPOINTS LIST
            </h3>
          </div>

          {/* Search bar & filter icon */}
          <div className="flex items-center gap-2">
            <div
              className="flex-1 flex items-center gap-2 px-3 py-2 rounded-xl text-xs"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <Search className="w-3.5 h-3.5 text-gray-500" />
              <input
                type="text"
                placeholder="Search endpoints..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-transparent text-xs text-white placeholder-gray-500 focus:outline-none"
              />
            </div>
            <button
              className="p-2 rounded-xl text-gray-400 hover:text-white transition"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Endpoint Cards List */}
          <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[580px] pr-1">
            {filteredEndpoints.map((ep) => {
              const isActive = ep.id === selectedEndpointId;
              const displayMethod = ep.method === 'DELETE' ? 'DEL' : ep.method;

              return (
                <div
                  key={ep.id}
                  onClick={() => setSelectedEndpointId(ep.id)}
                  className="rounded-xl p-3 cursor-pointer transition-all relative group"
                  style={{
                    background: isActive
                      ? 'linear-gradient(135deg, rgba(76, 110, 245, 0.12), rgba(168, 85, 247, 0.08))'
                      : 'var(--bg-input)',
                    border: isActive
                      ? '1px solid #7c3aed'
                      : '1px solid var(--border-primary)',
                    boxShadow: isActive ? '0 0 12px rgba(124, 58, 237, 0.25)' : 'none',
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 ${getMethodBadgeClass(displayMethod)}`}
                      >
                        {displayMethod}
                      </span>
                      <span className="font-mono text-xs font-semibold text-white truncate">
                        {ep.path}
                      </span>
                    </div>

                    {/* Active glowing dot indicator */}
                    {isActive && (
                      <span className="w-2 h-2 rounded-full bg-purple-500 shadow-[0_0_8px_#a855f7] shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] text-gray-400 mt-1 truncate">
                    {ep.summary}
                  </p>
                </div>
              );
            })}

            {/* + Add New Endpoint dashed button matching Image 3 */}
            <button
              onClick={() => {
                const newId = `custom-ep-${Date.now()}`;
                data.endpoints.push({
                  id: newId,
                  method: 'POST',
                  path: '/api/v1/custom/endpoint',
                  summary: 'Custom developer endpoint',
                  tag: 'CUSTOM',
                  authRequired: false,
                  sampleRequestBody: { test: true },
                  sampleResponseStatus: 200,
                  sampleResponseBody: { success: true, message: 'Custom endpoint response' },
                  curlExample: 'curl -X POST /api/v1/custom/endpoint'
                });
                setSelectedEndpointId(newId);
              }}
              className="w-full py-3 rounded-xl border border-dashed border-gray-700 hover:border-purple-500/60 text-xs font-medium text-gray-400 hover:text-purple-400 transition flex items-center justify-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Endpoint</span>
            </button>
          </div>
        </div>

        {/* Right Column: Testing & Response (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* Top Panel: REQUEST TESTING PANEL */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
              REQUEST TESTING PANEL
            </h3>

            {/* Method dropdown + URL input */}
            <div
              className="flex items-center rounded-xl overflow-hidden"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              <div
                className="px-3.5 py-2.5 flex items-center gap-1.5 text-xs font-mono font-bold text-purple-400"
                style={{
                  borderRight: '1px solid var(--border-primary)',
                  background: 'rgba(168, 85, 247, 0.08)',
                }}
              >
                <span>{activeEndpoint?.method || 'POST'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <input
                type="text"
                readOnly
                value={activeEndpoint?.path || '/api/v1/orders/create'}
                className="w-full px-3.5 py-2.5 bg-transparent font-mono text-xs text-white focus:outline-none"
              />
            </div>

            {/* Headers row & code box */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-300">Headers</span>
                <span className="text-[11px] text-gray-400 font-mono flex items-center gap-1">
                  Content-Type: <span className="text-purple-400">application/json</span>
                  <ChevronDown className="w-3 h-3 text-gray-500" />
                </span>
              </div>
              <div
                className="rounded-xl p-3 font-mono text-xs"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="flex">
                  <span className="w-6 select-none text-gray-600 text-right pr-3 shrink-0">1</span>
                  <span className="text-gray-300">
                    &#123; <span className="text-amber-400">&quot;Authorization&quot;</span>: <span className="text-emerald-400">&quot;Bearer token_xyz&quot;</span> &#125;
                  </span>
                </div>
              </div>
            </div>

            {/* Body (JSON) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-gray-300">Body (JSON)</span>
                <Maximize2 className="w-3.5 h-3.5 text-gray-500 cursor-pointer hover:text-white" />
              </div>

              <div
                className="rounded-xl p-3 font-mono text-xs"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <textarea
                  value={bodyText}
                  onChange={(e) => setBodyText(e.target.value)}
                  rows={4}
                  className="w-full bg-transparent font-mono text-xs text-gray-200 focus:outline-none resize-none"
                  style={{ lineHeight: '1.6' }}
                />
              </div>
            </div>

            {/* Action buttons: Send Test Request + Copy curl */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleSendTestRequest}
                disabled={isSending}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-semibold text-white transition-all shadow-lg shadow-blue-600/20"
                style={{
                  background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
                }}
              >
                <Rocket className="w-4 h-4" />
                <span>{isSending ? 'Sending Request...' : 'Send Test Request'}</span>
              </button>

              <button
                onClick={handleCopyCurl}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-medium transition text-gray-300 hover:text-white"
                style={{
                  background: 'rgba(255, 255, 255, 0.04)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                {copiedCurl ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span className="text-emerald-400">cURL Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-gray-400" />
                    <span>Copy curl</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Bottom Panel: SIMULATED RESPONSE */}
          <div
            className="rounded-2xl p-5 space-y-4"
            style={{
              background: 'var(--bg-card)',
              border: '1px solid var(--border-primary)',
              boxShadow: 'var(--shadow-card)',
            }}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
                  SIMULATED RESPONSE
                </h3>
                <span className="text-xs font-mono font-medium text-emerald-400">
                  ({responseStatus} Created - {responseLatency}ms)
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="px-2.5 py-0.5 rounded-md font-mono text-[10px] font-bold bg-emerald-600/15 text-emerald-400 border border-emerald-500/30">
                  {responseStatus} Created
                </span>
                <span className="text-[11px] font-mono text-gray-400">
                  ⏱ {responseLatency}ms
                </span>
                <button
                  onClick={handleCopyResponse}
                  title="Copy Response JSON"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition"
                >
                  {copiedResponse ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
                <button
                  title="Fullscreen"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/5 transition"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Syntax Highlighted Response Body with Line Numbers */}
            <div
              className="rounded-xl p-4 font-mono text-xs overflow-x-auto"
              style={{
                background: 'var(--bg-input)',
                border: '1px solid var(--border-primary)',
              }}
            >
              {renderHighlightedJson(responseData)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
