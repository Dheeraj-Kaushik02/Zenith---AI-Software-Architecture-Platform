'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ActiveTab, ZenithBlueprint } from '@/types/blueprint';
import UnifiedContextBar from '@/components/UnifiedContextBar';
import {
  Sparkles,
  Download,
  ChevronDown,
  Zap,
  ShoppingBag,
  CreditCard,
  HeartPulse,
  Share2,
  Car,
  Video,
  Bot,
  ArrowRight
} from 'lucide-react';

interface PromptBarProps {
  prompt: string;
  onChangePrompt: (newPrompt: string) => void;
  onGenerate: (promptToUse?: string, presetId?: string, isPreset?: boolean) => void;
  isGenerating: boolean;
  selectedPresetId?: string;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onDownloadZip: () => void;
  isDownloadingZip?: boolean;
  blueprint?: ZenithBlueprint;
}

export default function PromptBar({
  prompt,
  onChangePrompt,
  onGenerate,
  isGenerating,
  selectedPresetId,
  activeTab,
  onSelectTab,
  onDownloadZip,
  isDownloadingZip,
  blueprint
}: PromptBarProps) {
  const [showMoreQuickStart, setShowMoreQuickStart] = useState<boolean>(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [prompt]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowMoreQuickStart(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    }
  ];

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

  const handlePillClick = (pillPrompt: string, presetId: string) => {
    onChangePrompt(pillPrompt);
    onGenerate(pillPrompt, presetId, true);
  };

  return (
    <div className="space-y-2">
      {/* 1. Prompt Bar Container matching Photo 3 */}
      <div
        className="rounded-xl p-2 sm:p-2.5 transition-all"
        style={{
          background: 'rgba(13, 18, 32, 0.85)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          boxShadow: '0 8px 30px rgba(0, 0, 0, 0.35)',
        }}
      >
        <div className="flex flex-col md:flex-row items-start md:items-center gap-2 sm:gap-3">
          {/* Prompt Label with Sparkle Icon */}
          <div className="flex items-center gap-1.5 pl-1.5 shrink-0 self-start md:self-center">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="text-xs font-bold text-white tracking-wide">
              Prompt:
            </span>
          </div>

          {/* Auto-expanding multi-line text input */}
          <div className="flex-1 w-full min-w-0 flex items-center">
            <textarea
              ref={textareaRef}
              rows={1}
              value={prompt}
              onChange={(e) => onChangePrompt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  onGenerate(prompt, undefined, false);
                }
              }}
              placeholder="e.g. Build an AI-powered SaaS platform with real-time billing and Stripe integrations..."
              className="w-full bg-transparent text-xs sm:text-[13px] text-white placeholder-gray-500 focus:outline-none px-2 py-0.5 font-sans resize-none leading-relaxed transition-all overflow-y-auto max-h-24 break-words whitespace-pre-wrap"
              style={{ minHeight: '24px' }}
            />
          </div>

          {/* Action Buttons: Build System Architecture + Download ZIP */}
          <div className="flex flex-wrap items-center gap-1.5 shrink-0 w-full md:w-auto">
            {/* Build System Architecture Button */}
            <button
              onClick={() => onGenerate(prompt, undefined, false)}
              disabled={isGenerating || !prompt.trim()}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold text-xs text-white transition-all transform hover:opacity-95 active:scale-95 shrink-0 shadow-md shadow-cyan-500/20"
              style={{
                background: 'linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)',
              }}
            >
              {isGenerating ? (
                <>
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Synthesizing...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3 text-white" />
                  <span>Build System Architecture</span>
                  <ArrowRight className="w-3 h-3 text-white" />
                </>
              )}
            </button>

            {/* Download Full Project .ZIP Button */}
            <button
              onClick={onDownloadZip}
              disabled={isDownloadingZip}
              className="flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-white transition-all shrink-0 hover:bg-white/[0.08] active:scale-[0.98]"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255, 255, 255, 0.1)',
              }}
              title="Download Complete Production ZIP Bundle"
            >
              {isDownloadingZip ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-3 h-3 text-cyan-400" />
              )}
              <span className="hidden sm:inline">{isDownloadingZip ? 'Archiving...' : 'Download ZIP'}</span>
            </button>
          </div>
        </div>

        {/* Quick-Start Row matching Photo 3 */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 mt-1.5 border-t border-white/5 pl-1.5 relative">
          <div className="flex items-center gap-1 text-[10px] font-bold text-cyan-400 uppercase tracking-wider mr-1">
            <Zap className="w-3 h-3 text-cyan-400" />
            <span>QUICK-START:</span>
          </div>

          {mainQuickStartPills.map((pill) => {
            const Icon = pill.icon;
            return (
              <button
                key={pill.id}
                onClick={() => handlePillClick(pill.prompt, pill.id)}
                className="flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium text-gray-300 hover:text-white transition group border border-white/5 hover:border-cyan-500/30"
                style={{ background: 'rgba(255, 255, 255, 0.03)' }}
              >
                <Icon className="w-3 h-3 text-gray-400 group-hover:text-cyan-400 transition" />
                <span>{pill.label}</span>
              </button>
            );
          })}

          {/* More ▾ dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setShowMoreQuickStart(!showMoreQuickStart)}
              className="flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-medium text-gray-300 hover:text-white transition border border-white/10 hover:border-cyan-500/40"
              style={{
                background: showMoreQuickStart ? 'rgba(6, 182, 212, 0.15)' : 'rgba(255, 255, 255, 0.04)',
              }}
            >
              <span>More</span>
              <ChevronDown className={`w-3 h-3 text-gray-400 transition-transform ${showMoreQuickStart ? 'rotate-180 text-cyan-400' : ''}`} />
            </button>

            {showMoreQuickStart && (
              <div
                className="absolute left-0 mt-2 w-72 sm:w-80 rounded-2xl p-2 shadow-2xl z-50 animate-fadeIn"
                style={{
                  background: '#090e1d',
                  border: '1px solid rgba(59, 130, 246, 0.35)',
                  boxShadow: '0 20px 45px rgba(0, 0, 0, 0.75)',
                }}
              >
                <div className="px-3 py-2 border-b border-white/5 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
                    ADDITIONAL BLUEPRINTS
                  </span>
                  <span className="text-[10px] text-cyan-400 font-medium">5 Presets</span>
                </div>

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

      {/* 2. Top UNIFIED SYSTEM ARCHITECTURE CONTEXT Card & Tabs matching Photo 1 & Photo 3 */}
      {blueprint && (
        <UnifiedContextBar
          blueprint={blueprint}
          prompt={prompt}
          activeTab={activeTab}
          onSelectTab={onSelectTab}
        />
      )}
    </div>
  );
}
