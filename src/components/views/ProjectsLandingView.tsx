'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  ArrowRight,
  Layers,
  Database,
  Code2,
  Shield,
  Server,
  Compass,
  Zap,
  ShoppingBag,
  CreditCard,
  HeartPulse,
  Share2,
  Car,
  Video,
  Bot,
  ChevronDown
} from 'lucide-react';

interface ProjectsLandingViewProps {
  prompt: string;
  onChangePrompt: (newPrompt: string) => void;
  onGetStarted: (promptToUse?: string, presetId?: string, isPreset?: boolean) => void;
  isGenerating?: boolean;
}

export default function ProjectsLandingView({
  prompt,
  onChangePrompt,
  onGetStarted,
  isGenerating = false
}: ProjectsLandingViewProps) {
  const [showMoreQuickStart, setShowMoreQuickStart] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea so the full prompt is always displayed without cut-off
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [prompt]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowMoreQuickStart(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Quick-Start pills matching user screenshot Image 1 (E-Commerce, Fintech, SaaS Engine, Healthcare, More ▾)
  const mainQuickStartPills = [
    {
      id: 'ecommerce',
      label: 'E-Commerce',
      icon: ShoppingBag,
      prompt: 'Build a high-scale B2C/B2B Multi-Vendor E-Commerce Platform featuring elastic product catalog search, real-time distributed cart and inventory reservation, Stripe/Razorpay payment gateway integration, order orchestration state machine, vendor settlement engine, and automated logistics tracking.'
    },
    {
      id: 'fintech',
      label: 'Fintech',
      icon: CreditCard,
      prompt: 'Design a high-security Fintech Core Banking and Digital Wallet Platform featuring immutable double-entry ledger bookkeeping, ACID multi-currency transaction processing, real-time rule-based AML/fraud anomaly detection, PCI-DSS certified tokenization, and instant webhook settlements.'
    },
    {
      id: 'ai-saas',
      label: 'SaaS Engine',
      icon: Zap,
      prompt: 'Build an Autonomous AI Agent & Vector RAG Platform with sub-100ms vector search, semantic caching, rate-limited gateway, and streaming LLM token orchestration.'
    },
    {
      id: 'healthcare',
      label: 'Healthcare',
      icon: HeartPulse,
      prompt: 'Architect a HIPAA and FHIR compliant Healthcare AI and Telemedicine Platform with end-to-end encrypted WebRTC doctor consultations, patient electronic health records (EHR), automated AI-assisted diagnostic symptom triage, digital e-prescription signing, and lab integration.'
    }
  ];

  // 5 items inside the "More ▾" dropdown matching user screenshot Image 2
  const additionalBlueprints = [
    {
      id: 'healthcare',
      title: 'Healthcare AI',
      subtitle: 'HIPAA Healthcare AI Copilot',
      icon: HeartPulse,
      prompt: 'Architect a HIPAA and FHIR compliant Healthcare AI and Telemedicine Platform with end-to-end encrypted WebRTC doctor consultations, patient electronic health records (EHR), automated AI-assisted diagnostic symptom triage, digital e-prescription signing, and lab integration.'
    },
    {
      id: 'social',
      title: 'Social Network',
      subtitle: 'Real-Time Enterprise Social Feed',
      icon: Share2,
      prompt: 'Build a high-scale Real-Time Enterprise Social Feed Platform with WebSocket push notifications, distributed follower graph in Redis, media transcoding pipelines, and automated content moderation.'
    },
    {
      id: 'ridesharing',
      title: 'Ride Sharing',
      subtitle: 'Uber-Style Dispatch Engine',
      icon: Car,
      prompt: 'Architect a real-time On-Demand Ride Sharing and Logistics Dispatch System with geospatial indexing using Uber H3/PostGIS, sub-second driver-passenger proximity matching, dynamic machine-learning surge pricing, WebSockets live GPS vehicle tracking, and automated trip fare calculation.'
    },
    {
      id: 'videostreaming',
      title: 'Video Streaming',
      subtitle: 'HLS Transcoder & Content Delivery',
      icon: Video,
      prompt: 'Architect a global scale Video Streaming and Content Delivery Platform featuring HLS/DASH adaptive bitrate streaming, distributed FFmpeg video transcoding queue, edge CDN caching, DRM token licensing, and personalized recommendations.'
    },
    {
      id: 'ai-agent',
      title: 'AI Agent Platform',
      subtitle: 'Multi-Tool AI Orchestration & RAG',
      icon: Bot,
      prompt: 'Design an Autonomous Multi-Tool AI Agent System featuring dynamic tool selection, LangGraph state machine, semantic caching in Redis, Pinecone vector embeddings, and self-correcting query synthesis.'
    }
  ];

  // 5 Feature Cards - Centered icon & content as requested in Image 3
  const featureCards = [
    {
      title: 'Interactive System Flowcharts',
      description: 'Instant Mermaid.js architecture diagrams with real-time interactive component highlighting and PNG/SVG export.',
      icon: Layers,
      color: '#38bdf8',
      bgColor: 'rgba(56, 189, 248, 0.1)',
      borderColor: 'rgba(56, 189, 248, 0.25)'
    },
    {
      title: 'Multi-Engine Database DDL',
      description: 'PostgreSQL, MySQL, Supabase & MongoDB document schemas with automatic DDL SQL generation and Redis cache key mapping.',
      icon: Database,
      color: '#34d399',
      bgColor: 'rgba(52, 211, 153, 0.1)',
      borderColor: 'rgba(52, 211, 153, 0.25)'
    },
    {
      title: 'API Playground & Specs',
      description: 'RESTful endpoint definitions with live test execution, response mocking, and OpenAPI 3.0 Swagger JSON downloads.',
      icon: Code2,
      color: '#818cf8',
      bgColor: 'rgba(129, 140, 248, 0.1)',
      borderColor: 'rgba(129, 140, 248, 0.25)'
    },
    {
      title: 'STRIDE Security & Compliance',
      description: 'Automated threat matrices, RBAC access policies, data-encryption controls, and SOC2 / GDPR compliance rules.',
      icon: Shield,
      color: '#fbbf24',
      bgColor: 'rgba(251, 191, 36, 0.1)',
      borderColor: 'rgba(251, 191, 36, 0.25)'
    },
    {
      title: 'DevOps & Infrastructure Code',
      description: 'Production-ready Dockerfiles, Kubernetes manifests, GitHub Actions workflows, and Terraform HCL snippets.',
      icon: Server,
      color: '#f472b6',
      bgColor: 'rgba(244, 114, 182, 0.1)',
      borderColor: 'rgba(244, 114, 182, 0.25)'
    }
  ];

  // The 6 Core Presets (Filling the space with rich metadata & tags)
  const recommendedPresets = [
    {
      id: 'ecommerce',
      title: 'Multi-Vendor E-Commerce Platform',
      description: 'Build an AI-powered SaaS platform with real-time billing, catalog search, and Stripe payment integrations...',
      tags: ['Next.js 14', 'PostgreSQL', 'Stripe API', 'Kafka Events'],
      prompt: 'Build a high-scale B2C/B2B Multi-Vendor E-Commerce Platform featuring elastic product catalog search, real-time distributed cart and inventory reservation, Stripe/Razorpay payment gateway integration, order orchestration state machine, vendor settlement engine, and automated logistics tracking.'
    },
    {
      id: 'fintech',
      title: 'High-Freq Crypto Trading Engine',
      description: 'Fintech crypto trading engine with high-frequency order books, zero-loss ledger, and instant settlements...',
      tags: ['Go / Rust', 'WebSockets', 'Zero-Loss Ledger', 'Redis Cache'],
      prompt: 'Design a high-security Fintech Core Banking and Digital Wallet Platform featuring immutable double-entry ledger bookkeeping, ACID multi-currency transaction processing, real-time rule-based AML/fraud anomaly detection, PCI-DSS certified tokenization, and instant webhook settlements.'
    },
    {
      id: 'ai-saas',
      title: 'AI Micro-SaaS Boilerplate Engine',
      description: 'AI-powered Micro-SaaS platform with multi-tenant RAG, vector search, semantic caching, and LLM streaming...',
      tags: ['FastAPI', 'Pinecone Vector', 'RAG Pipeline', 'LLM Streaming'],
      prompt: 'Architect an Autonomous AI Agent & Vector RAG Platform with Pinecone/Milvus vector index, semantic caching, rate-limited gateway, and streaming LLM token orchestration.'
    },
    {
      id: 'healthcare',
      title: 'HIPAA Healthcare AI Copilot',
      description: 'AI Healthcare Copilot with HIPAA compliant vector search, encrypted EHR records, and FHIR interoperability...',
      tags: ['HIPAA / FHIR', 'AES-256 EHR', 'WebRTC Consults', 'PostgreSQL'],
      prompt: 'Architect a HIPAA and FHIR compliant Healthcare AI and Telemedicine Platform with end-to-end encrypted WebRTC doctor consultations, patient electronic health records (EHR), automated AI-assisted diagnostic symptom triage, digital e-prescription signing, and lab integration.'
    },
    {
      id: 'social',
      title: 'Real-Time Enterprise Social Feed',
      description: 'Social network platform with real-time WebSocket feeds, notifications, media transcoding, and CDN caching...',
      tags: ['Redis Fan-Out', 'WebSockets', 'FFmpeg Transcode', 'Graph DB'],
      prompt: 'Build a high-scale Real-Time Enterprise Social Feed Platform with WebSocket push notifications, distributed follower graph in Redis, media transcoding pipelines, and automated content moderation.'
    },
    {
      id: 'ridesharing',
      title: 'Uber-Style Dispatch Engine',
      description: 'Ride-sharing platform with real-time driver geo-location, dynamic surge pricing, and geospatial indexing...',
      tags: ['Uber H3 Hex', 'PostGIS DDL', 'ML Surge Pricing', 'Live GPS'],
      prompt: 'Architect a real-time On-Demand Ride Sharing and Logistics Dispatch System with geospatial indexing using Uber H3/PostGIS, sub-second driver-passenger proximity matching, dynamic machine-learning surge pricing, WebSockets live GPS vehicle tracking, and automated trip fare calculation.'
    }
  ];

  const handlePillClick = (pillPrompt: string, presetId: string) => {
    onChangePrompt(pillPrompt);
    onGetStarted(pillPrompt, presetId, true);
  };

  return (
    <div className="w-full min-h-[calc(100vh-100px)] flex flex-col justify-between space-y-6 sm:space-y-8 animate-fadeIn pb-6">
      {/* 1. Prompt Bar & Quick-Start Row */}
      <div
        className="rounded-2xl p-3 sm:p-3.5 transition-all"
        style={{
          background: 'rgba(13, 18, 32, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-3">
          {/* Prompt Label with Sparkle Icon */}
          <div className="flex items-center gap-2 pl-2 shrink-0 self-start md:self-center pt-1 md:pt-0">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="text-sm font-bold text-white tracking-wide">
              Prompt:
            </span>
          </div>

          {/* Auto-expanding multi-line text input ensuring full prompt visibility */}
          <div className="flex-1 w-full min-w-0 flex items-center">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(e) => onChangePrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  onGetStarted(prompt, undefined, false);
                }
              }}
              rows={1}
              placeholder="e.g. Build an AI-powered SaaS platform with real-time billing and Stripe integrations..."
              className="w-full bg-transparent text-xs sm:text-sm text-white placeholder-gray-500 focus:outline-none px-2 py-1 font-sans resize-none leading-relaxed transition-all overflow-y-auto max-h-40 break-words whitespace-pre-wrap"
              style={{ minHeight: '30px' }}
            />
          </div>

          {/* Action Button: Build System Architecture (Get Started) */}
          <button
            onClick={() => onGetStarted(prompt, undefined, false)}
            disabled={isGenerating}
            className="w-full md:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl font-bold text-xs text-white transition-all transform hover:opacity-95 active:scale-95 shrink-0 self-stretch md:self-center shadow-lg shadow-cyan-500/20"
            style={{
              background: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)',
            }}
          >
            {isGenerating ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Generating Architecture...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span>Build System Architecture</span>
                <ArrowRight className="w-3.5 h-3.5 text-white" />
              </>
            )}
          </button>
        </div>

        {/* 2. Quick-Start Row matching Image 1 */}
        <div className="flex flex-wrap items-center gap-2 pt-3 mt-2.5 border-t border-white/5 pl-2 relative">
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-400 uppercase tracking-wider mr-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            <span>QUICK-START:</span>
          </div>

          {/* Main quick-start pills */}
          {mainQuickStartPills.map((pill) => {
            const Icon = pill.icon;
            return (
              <button
                key={pill.id}
                onClick={() => handlePillClick(pill.prompt, pill.id)}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-gray-300 hover:text-white transition group border border-white/5 hover:border-cyan-500/30"
                style={{ background: 'rgba(255, 255, 255, 0.03)' }}
              >
                <Icon className="w-3.5 h-3.5 text-gray-400 group-hover:text-cyan-400 transition" />
                <span>{pill.label}</span>
              </button>
            );
          })}

          {/* "More ▾" dropdown matching user screenshot */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowMoreQuickStart(!showMoreQuickStart)}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium text-gray-300 hover:text-white transition border border-white/10 hover:border-cyan-500/40"
              style={{
                background: showMoreQuickStart ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              }}
            >
              <span>More</span>
              <ChevronDown className={`w-3.5 h-3.5 text-gray-400 transition-transform ${showMoreQuickStart ? 'rotate-180 text-cyan-400' : ''}`} />
            </button>

            {/* Dropdown Panel */}
            {showMoreQuickStart && (
              <div
                className="absolute left-0 mt-2 w-72 sm:w-80 rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn"
                style={{
                  background: '#090e1d',
                  border: '1px solid rgba(59, 130, 246, 0.35)',
                  boxShadow: '0 20px 45px rgba(0, 0, 0, 0.75)',
                }}
              >
                {/* Header: ADDITIONAL BLUEPRINTS */}
                <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    ADDITIONAL BLUEPRINTS
                  </span>
                  <span className="text-[10px] text-cyan-400 font-medium">5 Presets</span>
                </div>

                {/* 5 Dropdown Selection Items */}
                <div className="py-1 space-y-0.5">
                  {additionalBlueprints.map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setShowMoreQuickStart(false);
                          handlePillClick(item.prompt, item.id);
                        }}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-left transition-all hover:bg-white/[0.06] group"
                      >
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition group-hover:scale-105"
                          style={{
                            background: 'rgba(6, 182, 212, 0.1)',
                            border: '1px solid rgba(6, 182, 212, 0.25)',
                            color: '#22d3ee',
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-xs font-bold text-white group-hover:text-cyan-400 transition truncate">
                            {item.title}
                          </div>
                          <div className="text-[10px] text-gray-400 truncate">
                            {item.subtitle}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 3. Welcome Hero Header */}
      <div className="text-center pt-1 sm:pt-2 max-w-4xl mx-auto space-y-2.5">
        {/* Glowing Pill Badge */}
        <div
          className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold text-cyan-400 tracking-wide uppercase shadow-sm"
          style={{
            background: 'rgba(6, 182, 212, 0.1)',
            border: '1px solid rgba(6, 182, 212, 0.3)',
            boxShadow: '0 0 15px rgba(6, 182, 212, 0.15)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>WELCOME TO ZENITH SAAS PLATFORM</span>
        </div>

        {/* Big Headline */}
        <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
          What would you like to build today?
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-gray-400 max-w-2xl mx-auto leading-relaxed">
          Type an architectural idea above or select a 1-click industry preset below to generate complete
          system flowcharts, database DDLs, API specs, cloud cost estimates, security threat matrices, and DevOps code.
        </p>
      </div>

      {/* 4. Five Feature Cards - CENTERED icon & content as requested in Image 3 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {featureCards.map((feat, idx) => {
          const Icon = feat.icon;
          return (
            <div
              key={idx}
              className="rounded-2xl p-5 flex flex-col items-center text-center justify-start min-h-[160px] transition-all duration-200 hover:-translate-y-0.5"
              style={{
                background: 'rgba(13, 18, 32, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
              }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center mb-3.5 mx-auto shrink-0 shadow-sm"
                style={{
                  background: feat.bgColor,
                  border: `1px solid ${feat.borderColor}`,
                }}
              >
                <Icon className="w-5 h-5" style={{ color: feat.color }} />
              </div>
              <h3 className="text-xs font-bold text-white mb-2 leading-snug text-center">
                {feat.title}
              </h3>
              <p className="text-[11px] text-gray-400 leading-relaxed text-center">
                {feat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* 5. Recommended Presets Grid - 6 Core Presets Filling Space Richly */}
      <div className="space-y-3.5 pt-1">
        {/* Section Heading */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-gray-300">
            <Compass className="w-4 h-4 text-cyan-400" />
            <span>RECOMMENDED PRESETS TO GET STARTED</span>
          </div>
          <span className="text-[11px] text-gray-500 font-mono hidden sm:inline">
            6 Core Industry Blueprints
          </span>
        </div>

        {/* 6 Preset Cards Grid (2 rows x 3 columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-5">
          {recommendedPresets.map((preset) => (
            <div
              key={preset.id}
              onClick={() => onGetStarted(preset.prompt, preset.id, true)}
              className="group rounded-2xl p-5 sm:p-5.5 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 flex flex-col justify-between gap-3.5"
              style={{
                background: 'rgba(13, 18, 32, 0.8)',
                border: '1px solid rgba(255, 255, 255, 0.07)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'rgba(6, 182, 212, 0.4)';
                e.currentTarget.style.background = 'rgba(13, 22, 42, 0.95)';
                e.currentTarget.style.boxShadow = '0 10px 30px rgba(6, 182, 212, 0.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.07)';
                e.currentTarget.style.background = 'rgba(13, 18, 32, 0.8)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h4 className="text-xs sm:text-sm font-bold text-white group-hover:text-cyan-400 transition leading-snug">
                    {preset.title}
                  </h4>
                  {/* Circle Arrow Right Button */}
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-all group-hover:bg-cyan-500 group-hover:text-white"
                    style={{
                      background: 'rgba(6, 182, 212, 0.1)',
                      border: '1px solid rgba(6, 182, 212, 0.25)',
                      color: '#22d3ee',
                    }}
                  >
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>

                <p className="text-[11px] sm:text-xs text-gray-400 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              {/* Tech / Architectural tags */}
              <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/[0.04]">
                {preset.tags.map((tag, tIdx) => (
                  <span
                    key={tIdx}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium text-gray-400 bg-white/[0.03] border border-white/5 group-hover:border-cyan-500/20 group-hover:text-gray-300 transition"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
