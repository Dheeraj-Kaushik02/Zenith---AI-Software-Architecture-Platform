'use client';

import React, { useState } from 'react';
import { SecuritySpec, StrideCategory, RiskLevel } from '@/types/blueprint';
import { Shield, AlertTriangle, Lock, Key, CheckCircle, FileCheck, Info, Filter } from 'lucide-react';

interface SecurityViewProps {
  data: SecuritySpec;
}

export default function SecurityView({ data }: SecurityViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');

  const filteredThreats = selectedCategory === 'ALL'
    ? data.threats
    : data.threats.filter(t => t.category === selectedCategory);

  const getRiskBadge = (level: RiskLevel) => {
    switch (level) {
      case 'Critical': return 'bg-rose-100 text-rose-800 dark:bg-rose-950/80 dark:text-rose-300 border-rose-300';
      case 'High': return 'bg-orange-100 text-orange-800 dark:bg-orange-950/80 dark:text-orange-300 border-orange-300';
      case 'Medium': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/80 dark:text-amber-300 border-amber-300';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-950/80 dark:text-blue-300 border-blue-300';
    }
  };

  const getCategoryBadge = (cat: StrideCategory) => {
    switch (cat) {
      case 'Spoofing': return 'bg-purple-50 text-purple-700 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200';
      case 'Tampering': return 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200';
      case 'Repudiation': return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border-indigo-200';
      case 'Information Disclosure': return 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200';
      case 'Denial of Service': return 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200';
      case 'Elevation of Privilege': return 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200';
      default: return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const categories: (StrideCategory | 'ALL')[] = [
    'ALL',
    'Spoofing',
    'Tampering',
    'Repudiation',
    'Information Disclosure',
    'Denial of Service',
    'Elevation of Privilege'
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Overview Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Security Architecture & STRIDE Threat Modeling
            </h2>
          </div>
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            STRIDE Analysis • {data.threats.length} Identified Vectors
          </span>
        </div>

        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          {data.summary}
        </p>

        {/* Human Review Disclaimer Alert */}
        <div className="p-4 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 rounded-xl flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs text-amber-900 dark:text-amber-300">
            <span className="font-bold">Human Verification Required: </span>
            {data.disclaimer}
          </div>
        </div>
      </div>

      {/* STRIDE Category Filter Toolbar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-500">Filter by STRIDE Category:</span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                selectedCategory === cat
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Threat Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredThreats.map((threat) => (
          <div 
            key={threat.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${getCategoryBadge(threat.category)}`}>
                    {threat.category}
                  </span>
                  <span className="text-xs font-mono font-medium text-slate-400">
                    {threat.id}
                  </span>
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${getRiskBadge(threat.riskLevel)}`}>
                  {threat.riskLevel} Risk
                </span>
              </div>

              <h4 className="font-bold text-slate-900 dark:text-white text-sm mb-1.5">
                {threat.title}
              </h4>
              <div className="text-xs text-slate-500 mb-3">
                <span className="font-semibold text-slate-700 dark:text-slate-300">Target:</span> {threat.affectedComponent}
              </div>

              <div className="space-y-2 mb-4 text-xs">
                <div className="p-2.5 bg-rose-50/60 dark:bg-rose-950/20 border border-rose-100 dark:border-rose-900/30 rounded-lg">
                  <span className="font-bold text-rose-800 dark:text-rose-300 block mb-0.5">Attack Vector:</span>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                    {threat.attackVector}
                  </p>
                </div>
                <div className="p-2.5 bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-lg">
                  <span className="font-bold text-emerald-800 dark:text-emerald-300 block mb-0.5">Concrete Mitigation:</span>
                  <p className="text-slate-700 dark:text-slate-300 text-[11px] leading-relaxed">
                    {threat.mitigation}
                  </p>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span>Standard: {threat.complianceRef}</span>
              <span className="font-medium text-slate-600 dark:text-slate-400">Impact: {threat.impact}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Auth Policies & Rate Limiting Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Auth Policies */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Lock className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Authentication & Authorization Policies
            </h3>
          </div>
          <div className="space-y-3">
            {data.authPolicies.map((pol, idx) => (
              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-lg border border-slate-100 dark:border-slate-700/60">
                <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1">
                  {pol.name}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-300 mb-2">
                  {pol.description}
                </p>
                <div className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                  {pol.implementation}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rate Limiting & Compliance */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Key className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                API Rate Limiting Specifications
              </h3>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="text-slate-400 block">Window:</span>
                <span className="font-bold text-slate-900 dark:text-white">{data.rateLimitingSpec.window}</span>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="text-slate-400 block">Max Requests:</span>
                <span className="font-bold text-slate-900 dark:text-white">{data.rateLimitingSpec.maxRequests} reqs</span>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="text-slate-400 block">Storage:</span>
                <span className="font-bold text-slate-900 dark:text-white">{data.rateLimitingSpec.storage}</span>
              </div>
              <div className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg">
                <span className="text-slate-400 block">Action on Breach:</span>
                <span className="font-bold text-rose-600 dark:text-rose-400">{data.rateLimitingSpec.actionOnBreach}</span>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <FileCheck className="w-5 h-5 text-emerald-500" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Regulatory Compliance Mapping
              </h3>
            </div>
            <div className="space-y-2">
              {data.complianceMapping.map((comp, idx) => (
                <div key={idx} className="p-2.5 bg-slate-50 dark:bg-slate-800/60 rounded-lg flex items-start gap-2 text-xs">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400 shrink-0">
                    [{comp.standard}]:
                  </span>
                  <span className="text-slate-600 dark:text-slate-300">
                    {comp.coverageNotes}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
