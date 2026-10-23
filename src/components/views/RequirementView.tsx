'use client';

import React from 'react';
import { RequirementSpec } from '@/types/blueprint';
import { Users, CheckCircle2, ShieldCheck, FileText, Target, AlertCircle, Sparkles } from 'lucide-react';

interface RequirementViewProps {
  data: RequirementSpec;
}

export default function RequirementView({ data }: RequirementViewProps) {
  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-6 md:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              {data.domain || 'Software System'}
            </span>
            <span className="px-3 py-1 text-xs font-semibold uppercase tracking-wider rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Specification Complete
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white mb-2">
            {data.projectTitle}
          </h2>
          <p className="text-base text-slate-300 max-w-3xl leading-relaxed">
            {data.tagline}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-800/80">
            <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/60">
              <span className="text-xs font-medium text-amber-400 uppercase tracking-wide block mb-1">
                Problem Statement
              </span>
              <p className="text-sm text-slate-200 leading-relaxed">
                {data.problemStatement}
              </p>
            </div>
            <div className="bg-slate-800/60 rounded-xl p-4 border border-slate-700/60">
              <span className="text-xs font-medium text-emerald-400 uppercase tracking-wide block mb-1">
                Proposed Solution Architecture
              </span>
              <p className="text-sm text-slate-200 leading-relaxed">
                {data.solutionOverview}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Target User Roles */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
            Target User Roles & Access Hierarchy
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.targetUsers.map((user, idx) => {
            const badgeColor = 
              user.accessLevel === 'Admin' ? 'bg-rose-100 text-rose-700 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800' :
              user.accessLevel === 'Privileged' ? 'bg-amber-100 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800' :
              'bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800';

            return (
              <div 
                key={idx}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:border-indigo-300 transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-slate-900 dark:text-white text-base">
                      {user.role}
                    </h4>
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${badgeColor}`}>
                      {user.accessLevel}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-3">
                    {user.description}
                  </p>
                  <div className="space-y-1 mb-4">
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Core Responsibilities:
                    </span>
                    <ul className="text-xs text-slate-600 dark:text-slate-300 space-y-1 pl-4 list-disc">
                      {user.responsibilities.map((r, rIdx) => (
                        <li key={rIdx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Auth Method:</span> {user.authMethod}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Functional Requirements */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Core Functional Requirements
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {data.functionalRequirements.length} Prioritized Specifications
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {data.functionalRequirements.map((fr, idx) => (
            <div 
              key={idx}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow transition"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/60 px-2 py-0.5 rounded mr-2">
                    {fr.id}
                  </span>
                  <span className="text-xs text-slate-400 font-medium">
                    {fr.module}
                  </span>
                </div>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${
                  fr.priority === 'Must Have' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300' :
                  fr.priority === 'Should Have' ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300' :
                  'bg-slate-50 text-slate-600 border-slate-200'
                }`}>
                  {fr.priority}
                </span>
              </div>
              <h4 className="font-semibold text-slate-900 dark:text-white text-sm mb-1.5">
                {fr.title}
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-3">
                {fr.description}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <span className="font-medium text-slate-500">Primary Actor:</span> {fr.userRole}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Non-Functional Requirements & Constraints */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* NFR Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Non-Functional Requirements (NFR SLAs)
            </h3>
          </div>
          <div className="space-y-3">
            {data.nonFunctionalRequirements.map((nfr, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700/60">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {nfr.category}
                  </span>
                  <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900 px-2 py-0.5 rounded border border-slate-200 dark:border-slate-700">
                    {nfr.target}
                  </span>
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 mb-1">
                  <span className="text-slate-400 font-medium">Metric:</span> {nfr.metric}
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 italic">
                  {nfr.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Assumptions & Criteria */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Acceptance Criteria
              </h3>
            </div>
            <ul className="space-y-2">
              {data.acceptanceCriteria.map((ac, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{ac}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                Constraints & Assumptions
              </h3>
            </div>
            <ul className="space-y-2">
              {data.constraints.map((c, idx) => (
                <li key={idx} className="text-xs text-slate-600 dark:text-slate-300 pl-3 border-l-2 border-amber-400">
                  <span className="font-semibold text-slate-700 dark:text-slate-200">Constraint:</span> {c}
                </li>
              ))}
              {data.assumptions.map((a, idx) => (
                <li key={idx} className="text-xs text-slate-500 dark:text-slate-400 pl-3 border-l-2 border-slate-300 dark:border-slate-700">
                  <span className="font-medium text-slate-600 dark:text-slate-300">Assumption:</span> {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
