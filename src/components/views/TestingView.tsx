'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Play,
  RotateCcw,
  Clock,
  ShieldAlert,
  Zap,
  Check,
  Search,
  ChevronRight
} from 'lucide-react';

export default function TestingView() {
  const [activeTab, setActiveTab] = useState<'all' | 'api' | 'load' | 'security'>('all');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [passedCount, setPassedCount] = useState<number>(230);
  const [failedCount, setFailedCount] = useState<number>(12);
  const [skippedCount, setSkippedCount] = useState<number>(14);

  const totalTests = passedCount + failedCount + skippedCount;
  const progressPercent = Math.round((passedCount / totalTests) * 100);

  const testRuns = [
    { name: 'API Test Suite', time: '2 mins ago', status: 'Passed', duration: '4.2s', passed: 124, failed: 0 },
    { name: 'Integration Suite', time: '15 mins ago', status: 'Passed', duration: '18.7s', passed: 82, failed: 0 },
    { name: 'Security Suite', time: '30 mins ago', status: 'Failed', duration: '12.1s', passed: 24, failed: 12 }
  ];

  const testCases = [
    { id: 'TC-01', suite: 'API Tests', name: 'POST /api/v1/orders/create with valid JWT', status: 'PASSED', time: '42ms' },
    { id: 'TC-02', suite: 'API Tests', name: 'POST /api/v1/orders/create with invalid JWT returns 401', status: 'PASSED', time: '18ms' },
    { id: 'TC-03', suite: 'API Tests', name: 'GET /api/v1/menu/items returns JSON list within 50ms', status: 'PASSED', time: '36ms' },
    { id: 'TC-04', suite: 'Security Tests', name: 'QR Table session token replay protection', status: 'PASSED', time: '110ms' },
    { id: 'TC-05', suite: 'Security Tests', name: 'Client side price tampering injection attack', status: 'FAILED', time: '95ms', error: 'AssertionError: Expect price override rejection, received 201' },
    { id: 'TC-06', suite: 'Load Tests', name: '2,500 concurrent WebSocket connections to KDS', status: 'PASSED', time: '1.2s' },
    { id: 'TC-07', suite: 'Load Tests', name: 'P95 latency under 10k requests/min remains < 120ms', status: 'PASSED', time: '820ms' },
  ];

  const handleRunAllTests = () => {
    setIsRunning(true);
    setTimeout(() => {
      setPassedCount(242);
      setFailedCount(0);
      setIsRunning(false);
    }, 1800);
  };

  const filteredTestCases = testCases.filter(tc => {
    if (activeTab === 'api') return tc.suite === 'API Tests';
    if (activeTab === 'load') return tc.suite === 'Load Tests';
    if (activeTab === 'security') return tc.suite === 'Security Tests';
    return true;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Main Card matching Box 7 */}
      <div
        className="rounded-2xl p-6 space-y-6"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-primary)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        {/* Top Header & Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-2" style={{ borderBottom: '1px solid var(--border-primary)' }}>
          {/* Tabs */}
          <div className="flex items-center gap-1.5 text-xs">
            {[
              { id: 'all', label: 'Test Cases' },
              { id: 'api', label: 'API Tests' },
              { id: 'load', label: 'Load Tests' },
              { id: 'security', label: 'Security Tests' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg font-medium transition ${
                  activeTab === tab.id
                    ? 'bg-blue-600/20 text-blue-400 font-bold border border-blue-500/40'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Run Tests Button */}
          <button
            onClick={handleRunAllTests}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold text-white transition shadow-md"
            style={{
              background: 'linear-gradient(135deg, #10b981, #059669)',
            }}
          >
            {isRunning ? (
              <>
                <RotateCcw className="w-3.5 h-3.5 animate-spin" />
                <span>Running Test Suite...</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Run Automated Tests</span>
              </>
            )}
          </button>
        </div>

        {/* 4 Metric Cards matching Box 7 */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div
            className="rounded-xl p-4"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Total Tests
            </span>
            <span className="text-2xl font-extrabold text-white font-mono mt-1 block">
              {totalTests}
            </span>
          </div>

          <div
            className="rounded-xl p-4"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Passed
            </span>
            <span className="text-2xl font-extrabold text-emerald-400 font-mono mt-1 block">
              {passedCount}
            </span>
          </div>

          <div
            className="rounded-xl p-4"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Failed
            </span>
            <span className="text-2xl font-extrabold text-rose-400 font-mono mt-1 block">
              {failedCount}
            </span>
          </div>

          <div
            className="rounded-xl p-4"
            style={{
              background: 'var(--bg-input)',
              border: '1px solid var(--border-primary)',
            }}
          >
            <span className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider block">
              Skipped
            </span>
            <span className="text-2xl font-extrabold text-gray-400 font-mono mt-1 block">
              {skippedCount}
            </span>
          </div>
        </div>

        {/* Test Execution Progress Bar matching Box 7 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-gray-300">Test Execution Progress</span>
            <span className="font-mono font-bold text-emerald-400">{progressPercent}%</span>
          </div>

          <div
            className="w-full h-2 rounded-full overflow-hidden"
            style={{ background: 'var(--bg-input)' }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
                background: 'linear-gradient(90deg, #10b981, #34d399)',
              }}
            />
          </div>
        </div>

        {/* Recent Test Runs Section matching Box 7 */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
            RECENT TEST RUNS
          </h3>

          <div className="space-y-2">
            {testRuns.map((run) => (
              <div
                key={run.name}
                className="rounded-xl p-3 flex items-center justify-between text-xs transition hover:bg-white/[0.02]"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-2 h-2 rounded-full ${
                      run.status === 'Passed' ? 'bg-emerald-400' : 'bg-rose-400'
                    }`}
                  />
                  <div>
                    <span className="font-semibold text-white">{run.name}</span>
                    <span className="text-gray-500 text-[11px] ml-2">({run.duration})</span>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-gray-400 text-[11px]">{run.time}</span>
                  <span
                    className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      run.status === 'Passed'
                        ? 'bg-emerald-600/15 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-600/15 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    ● {run.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Individual Test Cases Table */}
        <div className="space-y-2 pt-2">
          <h3 className="text-xs font-bold tracking-wider uppercase text-gray-300">
            ASSERTION DETAILS ({filteredTestCases.length})
          </h3>

          <div className="space-y-1.5">
            {filteredTestCases.map((tc) => (
              <div
                key={tc.id}
                className="rounded-xl p-3 flex items-center justify-between text-xs transition"
                style={{
                  background: 'var(--bg-input)',
                  border: '1px solid var(--border-primary)',
                }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="text-[11px] font-mono text-gray-500 shrink-0">{tc.id}</span>
                  <span className="text-gray-300 truncate">{tc.name}</span>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-[11px] font-mono text-gray-500">{tc.time}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      tc.status === 'PASSED'
                        ? 'bg-emerald-600/15 text-emerald-400'
                        : 'bg-rose-600/15 text-rose-400'
                    }`}
                  >
                    {tc.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
