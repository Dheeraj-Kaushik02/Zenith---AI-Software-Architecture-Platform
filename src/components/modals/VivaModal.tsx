'use client';

import React, { useState } from 'react';
import { X, Award, GraduationCap, BookOpen, HelpCircle, CheckCircle2, ChevronRight, Sparkles, Building2, UserCheck } from 'lucide-react';

interface VivaModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function VivaModal({ isOpen, onClose }: VivaModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'viva-qna' | 'architecture'>('overview');

  if (!isOpen) return null;

  const VIVA_QUESTIONS = [
    {
      q: '1. What is the core problem that ZENITH solves compared to existing tools?',
      a: 'Existing software design workflows are fragmented across isolated drawing tools, database modelers, Postman collections, and cloud pricing calculators. When a requirement changes, architectural drift occurs because downstream artifacts must be updated manually. ZENITH creates a unified, 7-layer connected blueprint from natural language in seconds with one synchronized in-memory project context.'
    },
    {
      q: '2. Why does ZENITH not use a central database for itself?',
      a: 'As established in our research paper (Section IV, Fig. 2), ZENITH is a software planning and blueprint synthesis engine, not a persistent CMS. All blueprint artifacts are computed on-demand and held in-memory in a reactive session context, eliminating relational database connection latency, cold-starts, and sensitive design data exposure.'
    },
    {
      q: '3. How does the Dual-Engine Generation Architecture work?',
      a: 'Cloud AI APIs are prone to HTTP 429 rate limits, network timeouts, and token quotas during classroom or industrial demonstrations. ZENITH implements a resilient dual-engine architecture: it attempts live synthesis via Google GenAI (Gemini) with structured JSON schemas; if unavailable or unconfigured, it automatically switches to an independent deterministic fallback engine featuring domain templates and rule-based heuristics.'
    },
    {
      q: '4. What is the STRIDE threat modeling framework implemented in Module 6?',
      a: 'STRIDE is Microsoft\'s mnemonic threat-modeling methodology: Spoofing (identity), Tampering (data integrity), Repudiation (audit denial), Information Disclosure (data leakage), Denial of Service (availability), and Elevation of Privilege (unauthorized permissions). ZENITH maps each threat to affected components, risk severity, and concrete code mitigations.'
    },
    {
      q: '5. How is the Cloud Infrastructure Cost calculated in Module 5?',
      a: 'ZENITH applies a multi-variable cost function from our published paper: C_total = ∑_{i ∈ {compute, db, cache}} (N_i × R_i) + (V_out × R_bw) + C_base, where N_i is instance count, R_i is hourly resource rate, V_out is egress volume in GB, R_bw is outbound networking cost, and C_base represents fixed baseline networking (ALBs, NAT gateways).'
    },
    {
      q: '6. Why did you choose Next.js with React & TypeScript?',
      a: 'Next.js App Router allows unified full-stack development with zero separate backend infrastructure. Server-side API routes protect AI credentials, while TypeScript enforces strict typing between the 7 synchronized modules.'
    },
    {
      q: '7. How do the diagrams render dynamically in the browser?',
      a: 'We integrate Mermaid.js directly into the client runtime. ZENITH generates strict text-based flowchart and erDiagram specifications, which Mermaid compiles to SVG DOM trees with dynamic zoom, pan, and vector export.'
    },
    {
      q: '8. How does the API Playground simulate calls without a live backend server?',
      a: 'The API Playground implements an in-browser virtual execution engine that validates input payloads against the generated schema, simulates realistic network roundtrips (110–180ms), and returns formatted HTTP mock status responses with headers.'
    },
    {
      q: '9. How does the export engine package the blueprint into a ZIP archive?',
      a: 'We use JSZip in the browser client to assemble multiple artifacts simultaneously: Markdown report (BLUEPRINT.md), PostgreSQL schema (schema.sql), OpenAPI JSON, cloud cost CSV, Mermaid diagram sources, and Docker/Kubernetes manifests, generating a single downloadable .zip archive.'
    },
    {
      q: '10. What are the future research directions for ZENITH?',
      a: 'As outlined in Section VI of our paper: (1) One-click infrastructure provisioning via Terraform and Pulumi; (2) Automated database migrations with rollback scripts; (3) Real-time multi-user collaborative editing via WebSockets.'
    }
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/80">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
            <div>
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Academic Defense & Viva Voce Dossier
              </h3>
              <p className="text-[11px] text-slate-500">
                Panipat Institute of Engineering & Technology (PIET) • Session 2026–2027
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 pt-3 gap-4 bg-white dark:bg-slate-900">
          <button
            onClick={() => setActiveTab('overview')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'overview'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Project Identity & Group Details
          </button>
          <button
            onClick={() => setActiveTab('viva-qna')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition flex items-center gap-1.5 ${
              activeTab === 'viva-qna'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <span>Viva Voce Q&A</span>
            <span className="px-1.5 py-0.2 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[10px]">
              10
            </span>
          </button>
          <button
            onClick={() => setActiveTab('architecture')}
            className={`pb-2.5 text-xs font-semibold border-b-2 transition ${
              activeTab === 'architecture'
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            Research Paper Summary
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Institution & Team Details */}
              <div className="p-5 rounded-2xl bg-gradient-to-r from-indigo-900 to-slate-900 text-white shadow-md">
                <div className="flex items-center gap-2 mb-2 text-indigo-300 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4" /> Academic Affiliation
                </div>
                <h4 className="text-xl font-bold mb-1">
                  Panipat Institute of Engineering & Technology (PIET)
                </h4>
                <p className="text-xs text-indigo-200 mb-4">
                  Samalkha, Haryana • Affiliated to Kurukshetra University, Kurukshetra | Session 2026–2027
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-indigo-800/60">
                  <div className="bg-white/10 rounded-xl p-3.5 backdrop-blur-sm">
                    <span className="text-[11px] font-semibold text-indigo-300 uppercase block mb-1">
                      Project Team (Group G-32)
                    </span>
                    <ul className="text-xs space-y-1 font-medium text-slate-100">
                      <li>• <strong>Dheeraj Kaushik</strong> (Roll No: 2823923)</li>
                      <li>• <strong>Komal</strong> (Roll No: 2823929)</li>
                    </ul>
                  </div>
                  <div className="bg-white/10 rounded-xl p-3.5 backdrop-blur-sm">
                    <span className="text-[11px] font-semibold text-indigo-300 uppercase block mb-1">
                      Faculty Supervision
                    </span>
                    <p className="text-xs font-medium text-slate-100">
                      • <strong>Dr. Naveen / Dr. Inderpreet Kaur</strong><br />
                      <span className="text-[11px] text-indigo-200">Department of Computer Science & Engineering (AI & DS)</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Research Paper Citation */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60 text-xs space-y-2">
                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold">
                  <BookOpen className="w-4 h-4" />
                  <span>Published Research Paper</span>
                </div>
                <p className="font-semibold text-slate-800 dark:text-slate-200">
                  &ldquo;ZENITH: AI-Powered Software Architecture & Blueprint Platform&rdquo;
                </p>
                <p className="text-slate-500">
                  Authors: Dheeraj Kaushik, Komal, Dr. Inderpreet Kaur<br />
                  Published in: <em>International Journal of Innovative Research in Technology and Management (IJIRTM)</em>
                </p>
              </div>

              {/* 3 Core Highlights */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl border border-indigo-100 dark:border-indigo-900">
                  <span className="font-bold text-indigo-900 dark:text-indigo-300 block mb-1">7 Synchronized Layers</span>
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">Requirements to DevOps, without fragmented disconnected tools.</span>
                </div>
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 rounded-xl border border-emerald-100 dark:border-emerald-900">
                  <span className="font-bold text-emerald-900 dark:text-emerald-300 block mb-1">Zero Database Overhead</span>
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">All state held in-memory during active planning sessions.</span>
                </div>
                <div className="p-3 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-100 dark:border-purple-900">
                  <span className="font-bold text-purple-900 dark:text-purple-300 block mb-1">Dual-Engine Resiliency</span>
                  <span className="text-slate-600 dark:text-slate-400 text-[11px]">Instant deterministic fallback ensures 100% demo availability.</span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'viva-qna' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500 mb-2">
                Anticipated questions from the external examiner along with concise, technically rigorous defense responses:
              </p>
              {VIVA_QUESTIONS.map((item, idx) => (
                <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700/60">
                  <h5 className="font-bold text-slate-900 dark:text-white text-xs mb-2 text-indigo-600 dark:text-indigo-400">
                    {item.q}
                  </h5>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'architecture' && (
            <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                System Workflow & Stage Pipeline (From Paper Section III)
              </h4>
              <p>
                ZENITH follows a structured three-stage pipeline connecting structured user input to seven synchronized project views:
              </p>
              <div className="space-y-3 font-sans">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">Stage 1: User Input & Project Context</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">The user enters a natural-language description or selects one of six pre-loaded domain presets (E-Commerce, Fintech, SaaS, Healthcare AI, Ride Sharing, Video Streaming). An in-memory project context object is immediately initialized.</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">Stage 2: AI-Assisted Generation Engine & Fallback</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">The engine executes prompt analysis to extract functional roles, database tables, APIs, and security risks. If external AI APIs are unconfigured or rate-limited, it automatically switches to the deterministic fallback engine.</p>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border">
                  <span className="font-bold text-indigo-600 dark:text-indigo-400">Stage 3: Connected Project Views</span>
                  <p className="text-[11px] text-slate-500 mt-0.5">The synthesized blueprint is presented across the 7 connected modules: Requirements, Architecture, Database, API Playground, Cloud Cost, Security, and DevOps Export.</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-100 dark:border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 transition"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
