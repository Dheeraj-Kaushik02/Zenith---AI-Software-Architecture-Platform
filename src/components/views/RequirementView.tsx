'use client';

import React from 'react';
import { RequirementSpec } from '@/types/blueprint';
import { Users, CheckCircle2, ShieldCheck, FileText, Target, AlertCircle, Sparkles } from 'lucide-react';

interface RequirementViewProps {
  data: RequirementSpec;
}

export default function RequirementView({ data }: RequirementViewProps) {
  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Banner */}
      <div
        className="rounded-xl p-6 md:p-8 relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, var(--bg-card) 0%, #0f1a3d 50%, var(--bg-card) 100%)',
          border: '1px solid var(--border-primary)',
        }}
      >
        <div className="absolute right-0 top-0 w-80 h-80 rounded-full blur-3xl pointer-events-none"
          style={{ background: 'rgba(76, 110, 245, 0.06)' }}
        ></div>
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full"
              style={{
                background: 'var(--accent-primary-glow)',
                color: 'var(--accent-primary)',
                border: '1px solid rgba(76, 110, 245, 0.3)',
              }}
            >
              {data.domain || 'Software System'}
            </span>
            <span
              className="px-3 py-1 text-[10px] font-bold uppercase tracking-wider rounded-full flex items-center gap-1"
              style={{
                background: 'var(--accent-green-bg)',
                color: 'var(--accent-green)',
                border: '1px solid rgba(52, 211, 153, 0.3)',
              }}
            >
              <Sparkles className="w-3 h-3" /> Specification Complete
            </span>
          </div>
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2" style={{ color: 'var(--text-primary)' }}>
            {data.projectTitle}
          </h2>
          <p className="text-sm max-w-3xl leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            {data.tagline}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-6"
            style={{ borderTop: '1px solid var(--border-primary)' }}
          >
            <div className="rounded-lg p-4" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}>
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-1.5"
                style={{ color: 'var(--accent-amber)' }}
              >
                Problem Statement
              </span>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {data.problemStatement}
              </p>
            </div>
            <div className="rounded-lg p-4" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}>
              <span className="text-[10px] font-bold uppercase tracking-wider block mb-1.5"
                style={{ color: 'var(--accent-green)' }}
              >
                Proposed Solution Architecture
              </span>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {data.solutionOverview}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Target User Roles */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Users className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
          <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            Target User Roles & Access Hierarchy
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {data.targetUsers.map((user, idx) => {
            const badgeStyles =
              user.accessLevel === 'Admin'
                ? { bg: 'var(--accent-red-bg)', color: 'var(--accent-red)', border: 'rgba(248,113,113,0.3)' }
                : user.accessLevel === 'Privileged'
                ? { bg: 'var(--accent-amber-bg)', color: 'var(--accent-amber)', border: 'rgba(251,191,36,0.3)' }
                : { bg: 'var(--accent-primary-glow)', color: 'var(--accent-primary)', border: 'rgba(76,110,245,0.3)' };

            return (
              <div
                key={idx}
                className="card rounded-xl p-4 card-hover flex flex-col justify-between transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
                      {user.role}
                    </h4>
                    <span
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                      style={{
                        background: badgeStyles.bg,
                        color: badgeStyles.color,
                        border: `1px solid ${badgeStyles.border}`,
                      }}
                    >
                      {user.accessLevel}
                    </span>
                  </div>
                  <p className="text-[11px] mb-3" style={{ color: 'var(--text-muted)' }}>
                    {user.description}
                  </p>
                  <div className="space-y-1 mb-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: 'var(--text-muted)' }}>
                      Core Responsibilities:
                    </span>
                    <ul className="text-[11px] space-y-0.5 pl-3 list-disc" style={{ color: 'var(--text-secondary)' }}>
                      {user.responsibilities.map((r, rIdx) => (
                        <li key={rIdx}>{r}</li>
                      ))}
                    </ul>
                  </div>
                </div>
                <div className="pt-2.5 text-[10px]" style={{ borderTop: '1px solid var(--border-primary)', color: 'var(--text-muted)' }}>
                  <span className="font-semibold" style={{ color: 'var(--text-secondary)' }}>Auth:</span> {user.authMethod}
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
            <FileText className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-base font-bold" style={{ color: 'var(--text-primary)' }}>
              Core Functional Requirements
            </h3>
          </div>
          <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            {data.functionalRequirements.length} Specifications
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.functionalRequirements.map((fr, idx) => {
            const priorityStyle =
              fr.priority === 'Must Have'
                ? { bg: 'var(--accent-red-bg)', color: 'var(--accent-red)', border: 'rgba(248,113,113,0.3)' }
                : fr.priority === 'Should Have'
                ? { bg: 'var(--accent-amber-bg)', color: 'var(--accent-amber)', border: 'rgba(251,191,36,0.3)' }
                : { bg: 'rgba(255,255,255,0.04)', color: 'var(--text-muted)', border: 'var(--border-primary)' };

            return (
              <div key={idx} className="card rounded-xl p-4 card-hover transition-all">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded mr-2"
                      style={{
                        background: 'var(--accent-primary-glow)',
                        color: 'var(--accent-primary)',
                      }}
                    >
                      {fr.id}
                    </span>
                    <span className="text-[10px] font-medium" style={{ color: 'var(--text-muted)' }}>
                      {fr.module}
                    </span>
                  </div>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0"
                    style={{
                      background: priorityStyle.bg,
                      color: priorityStyle.color,
                      border: `1px solid ${priorityStyle.border}`,
                    }}
                  >
                    {fr.priority}
                  </span>
                </div>
                <h4 className="font-semibold text-sm mb-1.5" style={{ color: 'var(--text-primary)' }}>
                  {fr.title}
                </h4>
                <p className="text-[11px] leading-relaxed mb-2.5" style={{ color: 'var(--text-secondary)' }}>
                  {fr.description}
                </p>
                <div className="flex items-center gap-1.5 text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>Actor:</span> {fr.userRole}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Non-Functional Requirements & Constraints */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* NFR Table */}
        <div className="card rounded-xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <ShieldCheck className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
              Non-Functional Requirements (NFR SLAs)
            </h3>
          </div>
          <div className="space-y-2.5">
            {data.nonFunctionalRequirements.map((nfr, idx) => (
              <div key={idx} className="p-3 rounded-lg" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-primary)' }}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                    {nfr.category}
                  </span>
                  <span
                    className="text-[10px] font-mono font-bold px-2 py-0.5 rounded"
                    style={{
                      background: 'var(--accent-primary-glow)',
                      color: 'var(--accent-primary)',
                      border: '1px solid rgba(76,110,245,0.2)',
                    }}
                  >
                    {nfr.target}
                  </span>
                </div>
                <div className="text-[11px] mb-1" style={{ color: 'var(--text-secondary)' }}>
                  <span style={{ color: 'var(--text-muted)' }}>Metric:</span> {nfr.metric}
                </div>
                <p className="text-[10px] italic" style={{ color: 'var(--text-muted)' }}>
                  {nfr.rationale}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Assumptions & Criteria */}
        <div className="space-y-4">
          <div className="card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-5 h-5" style={{ color: 'var(--accent-green)' }} />
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Acceptance Criteria
              </h3>
            </div>
            <ul className="space-y-2">
              {data.acceptanceCriteria.map((ac, idx) => (
                <li key={idx} className="flex items-start gap-2 text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--accent-green)' }} />
                  <span>{ac}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="card rounded-xl p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-5 h-5" style={{ color: 'var(--accent-amber)' }} />
              <h3 className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>
                Constraints & Assumptions
              </h3>
            </div>
            <ul className="space-y-2">
              {data.constraints.map((c, idx) => (
                <li
                  key={idx}
                  className="text-[11px] pl-3"
                  style={{
                    borderLeft: '2px solid var(--accent-amber)',
                    color: 'var(--text-secondary)',
                  }}
                >
                  <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>Constraint:</span> {c}
                </li>
              ))}
              {data.assumptions.map((a, idx) => (
                <li
                  key={idx}
                  className="text-[11px] pl-3"
                  style={{
                    borderLeft: '2px solid var(--border-secondary)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span className="font-medium" style={{ color: 'var(--text-secondary)' }}>Assumption:</span> {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
