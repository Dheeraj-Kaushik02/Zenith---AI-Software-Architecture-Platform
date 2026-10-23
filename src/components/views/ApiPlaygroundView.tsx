'use client';

import React, { useState } from 'react';
import { ApiSpec, ApiEndpoint } from '@/types/blueprint';
import { Play, Copy, Check, Terminal, Shield, Globe, Send, Clock, Sparkles } from 'lucide-react';

interface ApiPlaygroundViewProps {
  data: ApiSpec;
}

export default function ApiPlaygroundView({ data }: ApiPlaygroundViewProps) {
  const [selectedEndpointId, setSelectedEndpointId] = useState<string>(data.endpoints[0]?.id || '');
  const [requestBodyText, setRequestBodyText] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'body' | 'params' | 'headers'>('body');
  const [isExecuting, setIsExecuting] = useState<boolean>(false);
  const [executedResponse, setExecutedResponse] = useState<{
    status: number;
    timeMs: number;
    body: Record<string, any>;
    headers: Record<string, string>;
  } | null>(null);
  const [copiedCurl, setCopiedCurl] = useState<boolean>(false);

  const activeEndpoint = data.endpoints.find(e => e.id === selectedEndpointId) || data.endpoints[0];

  // Sync request body when active endpoint changes
  React.useEffect(() => {
    if (activeEndpoint?.sampleRequestBody) {
      setRequestBodyText(JSON.stringify(activeEndpoint.sampleRequestBody, null, 2));
    } else {
      setRequestBodyText('');
    }
    setExecutedResponse(null);
  }, [selectedEndpointId, activeEndpoint]);

  const handleSendRequest = () => {
    setIsExecuting(true);
    setExecutedResponse(null);

    // Simulate realistic network roundtrip
    const simTime = Math.floor(Math.random() * 80) + 110;
    setTimeout(() => {
      let parsedBody = activeEndpoint?.sampleResponseBody || { success: true };
      
      // If user typed custom JSON, reflect in output if relevant
      try {
        if (requestBodyText && activeEndpoint.method !== 'GET') {
          const userObj = JSON.parse(requestBodyText);
          parsedBody = {
            ...parsedBody,
            _echoInput: userObj
          };
        }
      } catch (e) {
        // use default sample
      }

      setExecutedResponse({
        status: activeEndpoint?.sampleResponseStatus || 200,
        timeMs: simTime,
        body: parsedBody,
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'x-ratelimit-remaining': '98',
          'x-powered-by': 'ZENITH Virtual Gateway'
        }
      });
      setIsExecuting(false);
    }, simTime);
  };

  const handleCopyCurl = () => {
    if (!activeEndpoint) return;
    navigator.clipboard.writeText(activeEndpoint.curlExample);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const getMethodBadge = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300 border-emerald-300';
      case 'POST': return 'bg-blue-100 text-blue-800 dark:bg-blue-950/70 dark:text-blue-300 border-blue-300';
      case 'PUT': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/70 dark:text-amber-300 border-amber-300';
      case 'DELETE': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/70 dark:text-rose-300 border-rose-300';
      default: return 'bg-purple-100 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300 border-purple-300';
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              RESTful API Specifications & Live Playground
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
              Base: {data.baseUrl}
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300">
              {data.version}
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          {data.summary} • <span className="font-semibold text-slate-700 dark:text-slate-300">Auth:</span> {data.authStrategy}
        </p>
        <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/30 rounded-xl border border-indigo-100 dark:border-indigo-900/50 text-xs text-indigo-900 dark:text-indigo-300 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
            Postman-style interactive simulator. Execute real test payloads with simulated low-latency virtual responses.
          </span>
          <span className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
            {data.rateLimitPolicy}
          </span>
        </div>
      </div>

      {/* Main Split Playground */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Endpoints Sidebar */}
        <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm space-y-2 max-h-[650px] overflow-y-auto">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 px-2 block mb-2">
            Available Endpoints ({data.endpoints.length})
          </span>
          {data.endpoints.map((ep) => {
            const isSelected = selectedEndpointId === ep.id;
            return (
              <button
                key={ep.id}
                onClick={() => setSelectedEndpointId(ep.id)}
                className={`w-full text-left p-3 rounded-xl border text-xs transition flex flex-col gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-50/80 dark:bg-indigo-950/60 border-indigo-400 dark:border-indigo-700 shadow-sm'
                    : 'bg-slate-50/60 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${getMethodBadge(ep.method)}`}>
                    {ep.method}
                  </span>
                  <span className="font-mono text-xs font-medium text-slate-800 dark:text-slate-200 truncate flex-1">
                    {ep.path}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="truncate max-w-[200px]">{ep.summary}</span>
                  {ep.authRequired && (
                    <span title={`Requires ${ep.authType}`}>
                      <Shield className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Playground Execution Panel */}
        {activeEndpoint && (
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
              {/* URL Bar */}
              <div className="flex items-center gap-2 p-2 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 mb-4">
                <span className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${getMethodBadge(activeEndpoint.method)}`}>
                  {activeEndpoint.method}
                </span>
                <input
                  type="text"
                  readOnly
                  value={`${data.baseUrl}${activeEndpoint.path}`}
                  className="flex-1 bg-transparent text-xs font-mono text-slate-800 dark:text-slate-200 focus:outline-none"
                />
                <button
                  onClick={handleSendRequest}
                  disabled={isExecuting}
                  className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 transition shadow-sm"
                >
                  {isExecuting ? (
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{isExecuting ? 'Sending...' : 'Send'}</span>
                </button>
              </div>

              {/* Endpoint Meta */}
              <div className="flex items-center justify-between text-xs text-slate-500 mb-6 pb-4 border-b border-slate-100 dark:border-slate-800">
                <span>{activeEndpoint.summary}</span>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1 text-[11px]">
                    <Shield className="w-3.5 h-3.5 text-slate-400" />
                    {activeEndpoint.authRequired ? activeEndpoint.authType : 'Public (No Auth)'}
                  </span>
                  <button
                    onClick={handleCopyCurl}
                    className="flex items-center gap-1 text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                  >
                    {copiedCurl ? <Check className="w-3 h-3 text-emerald-500" /> : <Terminal className="w-3 h-3" />}
                    <span>{copiedCurl ? 'Copied' : 'Copy cURL'}</span>
                  </button>
                </div>
              </div>

              {/* Request Inspector Tabs */}
              <div className="mb-4">
                <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-2">
                  <button
                    onClick={() => setActiveTab('body')}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                      activeTab === 'body'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Request Body (JSON)
                  </button>
                  <button
                    onClick={() => setActiveTab('params')}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                      activeTab === 'params'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Parameters ({activeEndpoint.parameters?.length || 0})
                  </button>
                  <button
                    onClick={() => setActiveTab('headers')}
                    className={`px-3 py-1 text-xs font-medium rounded-lg transition ${
                      activeTab === 'headers'
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    Headers
                  </button>
                </div>

                <div className="pt-3">
                  {activeTab === 'body' && (
                    <div>
                      {activeEndpoint.method === 'GET' ? (
                        <div className="p-4 text-center text-xs text-slate-400 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                          GET requests do not contain a request payload body.
                        </div>
                      ) : (
                        <textarea
                          rows={6}
                          value={requestBodyText}
                          onChange={(e) => setRequestBodyText(e.target.value)}
                          placeholder="Enter JSON request body..."
                          className="w-full p-3 font-mono text-xs bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      )}
                    </div>
                  )}

                  {activeTab === 'params' && (
                    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                      {activeEndpoint.parameters && activeEndpoint.parameters.length > 0 ? (
                        <table className="w-full text-left text-xs">
                          <thead className="bg-slate-100 dark:bg-slate-800 font-semibold text-slate-600 dark:text-slate-300">
                            <tr>
                              <th className="py-2 px-3">Parameter</th>
                              <th className="py-2 px-3">In</th>
                              <th className="py-2 px-3">Type</th>
                              <th className="py-2 px-3">Required</th>
                              <th className="py-2 px-3">Description</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                            {activeEndpoint.parameters.map((p, idx) => (
                              <tr key={idx}>
                                <td className="py-2 px-3 font-mono font-semibold">{p.name}</td>
                                <td className="py-2 px-3 text-slate-500">{p.in}</td>
                                <td className="py-2 px-3 font-mono text-indigo-500">{p.type}</td>
                                <td className="py-2 px-3">{p.required ? <span className="text-rose-500 font-bold">Yes</span> : 'No'}</td>
                                <td className="py-2 px-3 text-slate-500">{p.description}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <div className="p-4 text-center text-xs text-slate-400">
                          No query or path parameters configured for this endpoint.
                        </div>
                      )}
                    </div>
                  )}

                  {activeTab === 'headers' && (
                    <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-700 dark:text-slate-300 space-y-1">
                      <div>Content-Type: application/json</div>
                      {activeEndpoint.authRequired && <div>Authorization: Bearer &lt;JWT_TOKEN&gt;</div>}
                    </div>
                  )}
                </div>
              </div>

              {/* Response Panel */}
              <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Live Response Output
                  </span>
                  {executedResponse && (
                    <div className="flex items-center gap-2 text-xs">
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 font-bold font-mono">
                        {executedResponse.status} OK
                      </span>
                      <span className="flex items-center gap-1 text-slate-400 font-mono">
                        <Clock className="w-3 h-3" />
                        {executedResponse.timeMs}ms
                      </span>
                    </div>
                  )}
                </div>

                {executedResponse ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto max-h-[300px]">
                    <pre>{JSON.stringify(executedResponse.body, null, 2)}</pre>
                  </div>
                ) : (
                  <div className="p-8 rounded-xl bg-slate-50 dark:bg-slate-950/40 border border-dashed border-slate-200 dark:border-slate-800 text-center">
                    <p className="text-xs text-slate-400">
                      Click the &ldquo;Send&rdquo; button above to simulate executing this API endpoint.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
